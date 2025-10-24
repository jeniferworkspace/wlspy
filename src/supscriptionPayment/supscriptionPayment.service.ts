import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common'
import { CustomLoggerService } from '../core/utils/logger.service'
import { PrismaService } from '../prisma.service'
import { UserService } from '../user/user.service'
import Stripe from 'stripe'
import { randomBytes } from 'crypto'

interface CreatePaymentDto {
  amount: number
  currency?: string
  plan_name: string
  user_id: number
  subscription_period_months?: number
  subscription_start?: string
  subscription_end?: string
}

@Injectable()
export class PaymentService {
  private stripe: Stripe
  private logger = this.loggerService.getLogger('PaymentService')

  constructor(
    private prisma: PrismaService,
    private loggerService: CustomLoggerService,
    private userService: UserService
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-07-30.basil',
    })
  }

  /**
   * STEP 1: Create payment record in DB and Stripe checkout session
   * Returns checkout URL for frontend to navigate
   */
  async createPaymentAndSession(createPaymentDto: CreatePaymentDto) {
    try {
      let {
        amount = 2.0,
        currency = 'usd',
        plan_name = 'test',
        user_id = 5,
        subscription_period_months = 1,
        subscription_start = '2025-08-22',
        subscription_end = '2025-09-22',
      } = createPaymentDto
      createPaymentDto = {
        amount: 2.0,
        currency: 'usd',
        plan_name: 'test',
        user_id: 5,
        subscription_period_months: 1,
        subscription_start: '2025-08-22',
        subscription_end: '2025-09-22',
      }
      console.log(createPaymentDto, 'createPaymentDto')
      // this.logger.log('createPaymentAndSession', `Creating payment for user ${user_id}, plan: ${plan_name}`)

      // 1. Get user details
      const user = await this.userService.getUserById(user_id)
      if (!user) {
        throw new BadRequestException('User not found')
      }

      // 2. Calculate subscription dates
      // const subscription_start = new Date()
      // const subscription_end = new Date()
      // subscription_end.setMonth(subscription_end.getMonth() + subscription_period_months)

      // 3. Create payment record in database FIRST (status: pending)

      const payment = await this.prisma.payment.create({
        data: {
          stripe_payment_intent_id: randomBytes(6).toString('hex'), // create dynamic text
          user_id,
          plan_name,
          amount,
          currency,
          status: 'pending',
          subscription_period_start: new Date(subscription_start),
          subscription_period_end: new Date(subscription_end),
        },
      })

      // this.logger.log('createPaymentAndSession', `Payment record created with ID: ${payment.id}`)

      // 4. Create or get Stripe customer
      let stripeCustomer = await this.getOrCreateStripeCustomer(user)

      // 5. Create Stripe Checkout Session
      const checkoutSession = await this.stripe.checkout.sessions.create({
        customer: stripeCustomer.id,
        payment_method_types: ['card'],
        ui_mode: 'embedded', // 👈 REQUIRED for embedded checkout
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency,
              product_data: {
                name: plan_name,
                description: `${subscription_period_months} month${subscription_period_months > 1 ? 's' : ''} subscription`,
                metadata: {
                  plan_name,
                  user_id,
                  subscription_months: subscription_period_months.toString(),
                },
              },
              unit_amount: Math.round(amount * 100), // cents
            },
            quantity: 1,
          },
        ],
        metadata: {
          user_id: user_id.toString(),
          payment_id: payment.id,
          plan_name,
          subscription_period_months: subscription_period_months.toString(),
        },
        return_url: `${process.env.FRONTEND_URL}/app/subscription/payment/result?session_id={CHECKOUT_SESSION_ID}`, //`https://wlspy.efficient-works.com/`,
        // success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}&payment_id=${payment.id}`,
        // cancel_url: `${process.env.FRONTEND_URL}/payment/cancel?session_id={CHECKOUT_SESSION_ID}&payment_id=${payment.id}`,
        // expires_at: Math.floor(Date.now() / 1000) + 30 * 60, // 30 minutes expiry
      })

      // Return both values
      // 6. Update payment record with Stripe session ID
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          stripe_payment_intent_id: checkoutSession.id, // Store session ID initially
          session_id: checkoutSession.id,
        },
      })

      // this.logger.log('createPaymentAndSession', `Stripe session created: ${checkoutSession.id}`)

      // 7. Return checkout URL and payment details
      console.log({
        payment_id: payment.id,
        session_id: checkoutSession.id,
        checkout_url: checkoutSession.url, // Frontend will navigate to this URL
        amount,
        currency,
        plan_name,
        subscription_period_end: subscription_end,
        expires_at: new Date((checkoutSession.expires_at || 0) * 1000),
      })
      console.log(checkoutSession.url, 'checkoutSession.url')
      return {
        payment_id: payment.id,
        session_id: checkoutSession.id,
        client_secret: checkoutSession.client_secret, // 👈 you need this for Embedded Checkout
        checkout_url: checkoutSession.url, // still useful for redirect flow
        amount,
        currency,
        plan_name,
        // subscription_period_end,
        expires_at: checkoutSession.expires_at,
        // payment_id: payment.id,
        // session_id: checkoutSession.id,
        // checkout_url: checkoutSession.url, // Frontend will navigate to this URL
        // amount,
        // currency,
        // plan_name,
        // subscription_period_end: subscription_end,
        // expires_at: new Date((checkoutSession.expires_at || 0) * 1000),
      }
    } catch (error) {
      this.logger.error('createPaymentAndSession', 'Failed to create payment and session', error)
      if (error instanceof BadRequestException) {
        throw error
      }
      throw new InternalServerErrorException('Failed to create payment session')
    }
  }

  /**
   * STEP 2: Handle Stripe webhooks - Updates payment status and intent details
   */
  async handleStripeWebhook(payload) {
    let event /*  Stripe.Event */
    console.log(payload, 'event.typeevent.typeevent.typeevent.type')
    try {
      event = payload /* as Stripe.Event */
      console.log(`Received webhook event: ${event.type}`)

      // Validate the event has required data
      if (!event.data || !event.data.object) {
        throw new Error('Invalid webhook event: missing data object')
      }
    } catch (error) {
      this.logger.error('handleStripeWebhook', 'Webhook signature verification failed', error)
      throw new BadRequestException('Webhook signature verification failed')
    }

    try {
      // event = payload as Stripe.Event

      // console.log(`Received webhook event: ${event.type}`)
      // Handle different webhook events
      switch (event.type) {
        case 'payment_intent.created':
          await this.handlePaymentIntentCreated(event.data.object /* as Stripe.PaymentIntent */)
          break

        case 'payment_intent.requires_action':
          await this.handlePaymentIntentRequiresAction(event.data.object /* as Stripe.PaymentIntent */)
          break

        case 'checkout.session.completed':
          await this.handleCheckoutSessionCompleted(event.data.object /* as Stripe.Checkout.Session */)
          break

        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(event.data.object /* as Stripe.PaymentIntent */)
          break

        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(event.data.object /*  as Stripe.PaymentIntent */)
          break

        case 'checkout.session.expired':
          await this.handleCheckoutSessionExpired(event.data.object /* as Stripe.Checkout.Session */)
          break

        default:
        // this.logger.log('handleStripeWebhook', `Unhandled event type: ${event.type}`)
      }

      return {
        event_type: event.type,
        processed: true,
      }
    } catch (error) {
      this.logger.error('handleStripeWebhook', `Error handling webhook ${event.type}`, error)
      throw new InternalServerErrorException('Webhook handling failed')
    }
  }
  // Helper method to validate and retrieve payment intent safely
  private async validateAndRetrievePaymentIntent(paymentIntentId: string) /* : Promise<Stripe.PaymentIntent | null> */ {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId)
      return paymentIntent
    } catch (error) {
      if (error.code === 'resource_missing') {
        // this.logger.warn(
        //   'validatePaymentIntent',
        //   `Payment intent not found: ${paymentIntentId}. This might be from a different environment or already deleted.`
        // )
        return null
      }
      this.logger.error('validatePaymentIntent', `Error retrieving payment intent ${paymentIntentId}:`, error)
      throw error
    }
  }
  // Helper method to find payment by various identifiers
  private async findPaymentRecord(
    identifier: string,
    type: 'session' | 'payment_intent' | 'payment_id' = 'payment_intent'
  ) {
    try {
      let whereClause: any

      switch (type) {
        case 'session':
          whereClause = { session_id: identifier }
          break
        case 'payment_intent':
          whereClause = { stripe_payment_intent_id: identifier }
          break
        case 'payment_id':
          whereClause = { id: identifier }
          break
      }

      return await this.prisma.payment.findFirst({
        where: whereClause,
      })
    } catch (error) {
      this.logger.error('findPaymentRecord', `Error finding payment by ${type}: ${identifier}`, error)
      return null
    }
  }
  /**
   * Handle payment intent created event
   */
  private async handlePaymentIntentCreated(paymentIntent /* : Stripe.PaymentIntent */) {
    try {
      // this.logger.log('handlePaymentIntentCreated', `Payment intent created: ${paymentIntent.id}`)

      // Validate the payment intent exists in Stripe
      const validatedPI = await this.validateAndRetrievePaymentIntent(paymentIntent.id)
      if (!validatedPI) {
        // this.logger.warn(
        //   'handlePaymentIntentCreated',
        //   `Skipping processing - payment intent ${paymentIntent.id} not found`
        // )
        return
      }

      // Check if we already have a payment record for this intent
      let existingPayment = await this.findPaymentRecord(paymentIntent.id, 'payment_intent')

      if (!existingPayment) {
        // This might be a payment intent created outside our checkout session
        // this.logger.log('handlePaymentIntentCreated', `No existing payment record found for ${paymentIntent.id}`)

        // Try to find by customer metadata if available
        if (paymentIntent.metadata?.user_id) {
          const userId = parseInt(paymentIntent.metadata.user_id)

          // Create a payment record for tracking
          const payment = await this.prisma.payment.create({
            data: {
              stripe_payment_intent_id: paymentIntent.id,
              user_id: userId,
              plan_name: paymentIntent.metadata.plan_name || 'Unknown',
              amount: paymentIntent.amount / 100, // Convert from cents
              currency: paymentIntent.currency,
              status: 'pending',
              subscription_period_start: new Date(),
              subscription_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
            },
          })

          // this.logger.log(
          //   'handlePaymentIntentCreated',
          //   `Created payment record ${payment.id} for intent ${paymentIntent.id}`
          // )
        }
      } else {
        // Update existing payment record with the real payment intent ID
        await this.prisma.payment.update({
          where: { id: existingPayment.id },
          data: {
            stripe_payment_intent_id: paymentIntent.id,
            status: 'pending',
          },
        })

        // this.logger.log(
        //   'handlePaymentIntentCreated',
        //   `Updated existing payment record ${existingPayment.id} with intent ${paymentIntent.id}`
        // )
      }
    } catch (error) {
      this.logger.error(
        'handlePaymentIntentCreated',
        `Error handling payment_intent.created for ${paymentIntent.id}`,
        error
      )
      // Don't throw - just log the error so webhook doesn't fail
    }
  }

  /**
   * Handle payment intent requires action event
   */
  private async handlePaymentIntentRequiresAction(paymentIntent /* : Stripe.PaymentIntent */) {
    try {
      // Validate the payment intent exists in Stripe
      const validatedPI = await this.validateAndRetrievePaymentIntent(paymentIntent.id)
      if (!validatedPI) {
        return
      }

      // Find existing payment record
      const existingPayment = await this.findPaymentRecord(paymentIntent.id, 'payment_intent')

      if (existingPayment) {
        // Update payment status to requires_action
        await this.prisma.payment.update({
          where: { id: existingPayment.id },
          data: {
            status: 'pending',
          },
        })

        console.log(
          'handlePaymentIntentRequiresAction',
          `Updated payment ${existingPayment.id} status to requires_action`
        )

        // Log what action is required
        if (paymentIntent.next_action) {
          console.log(
            'handlePaymentIntentRequiresAction',
            `Action required: ${paymentIntent.next_action.type} for payment ${paymentIntent.id}`
          )
        }
      } else {
        console.log(
          'handlePaymentIntentRequiresAction',
          `No payment record found for payment intent ${paymentIntent.id}`
        )
      }
    } catch (error) {
      this.logger.error(
        'handlePaymentIntentRequiresAction',
        `Error handling requires_action for ${paymentIntent.id}`,
        error
      )
      // Don't throw - just log the error
    }
  }

  async updatePaymnetStatus(params) {
    try {
      const updatedPayment = await this.prisma.payment.updateMany({
        where: { session_id: params.session_id },
        data: {
          status: 'succeeded',
        },
      })

      // Update user subscription status
      if (params.user_id) {
        await this.userService.updateSubscriptionStatus(params.user_id, true)
        // this.logger.log('handleCheckoutSessionCompleted', `Updated subscription for user: ${userId}`)
      }
      return updatedPayment
    } catch (error) {
      this.logger.error('updatePaymentStatus', 'update Payment Status', error)
      throw new BadRequestException('update Payment Status')
    }
  }

  /**
   * Get payment status by payment ID
   */
  async getPaymentStatus(paymentId: string, sessionId: string /* userId: number */) {
    try {
      let payment
      if (sessionId) {
        payment = await this.prisma.payment.findFirst({
          where: {
            session_id: paymentId,
            // user_id: userId,
          },
        })
      } else {
        payment = await this.prisma.payment.findFirst({
          where: {
            id: paymentId,
            // user_id: userId,
          },
        })
      }

      if (!payment) {
        throw new BadRequestException('Payment not found')
      }

      return {
        payment_id: payment.id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        plan_name: payment.plan_name,
        subscription_period_start: payment.subscription_period_start,
        subscription_period_end: payment.subscription_period_end,
        created_at: payment.created_at,
        stripe_payment_intent_id: payment.stripe_payment_intent_id,
      }
    } catch (error) {
      this.logger.error('getPaymentStatus', 'Failed to get payment status', error)
      if (error instanceof BadRequestException) {
        throw error
      }
      throw new InternalServerErrorException('Failed to get payment status')
    }
  }

  /**
   * Get user payment history
   */
  async getUserPaymentHistory(userId: number, page: number = 1, limit: number = 10) {
    try {
      const skip = (page - 1) * limit
      console.log(userId, 'userIduserIduserIduserIduserId')
      const [payments, total] = await Promise.all([
        this.prisma.payment.findMany({
          where: { user_id: userId },
          orderBy: { created_at: 'desc' },
          skip,
          take: limit,
        }),
        this.prisma.payment.count({ where: { user_id: userId } }),
      ])

      return {
        payments,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      }
    } catch (error) {
      this.logger.error('getUserPaymentHistory', 'Failed to get payment history', error)
      throw new InternalServerErrorException('Failed to get payment history')
    }
  }
  private async getOrCreateStripeCustomer(user: any) /* : Promise<Stripe.Customer>  */ {
    try {
      // Check if customer already exists in Stripe
      const existingCustomers = await this.stripe.customers.list({
        email: user.email,
        limit: 1,
      })

      if (existingCustomers.data.length > 0) {
        return existingCustomers.data[0]
      }

      // Create new customer
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email,
        metadata: {
          user_id: user.id.toString(),
          user_type: user.user_type,
        },
      })

      // this.logger.log('getOrCreateStripeCustomer', `Created new Stripe customer: ${customer.id}`)
      return customer
    } catch (error) {
      this.logger.error('getOrCreateStripeCustomer', 'Failed to get/create Stripe customer', error)
      throw new InternalServerErrorException('Failed to create customer')
    }
  }

  /**
   * Handle successful checkout session completion
   */
  private async handleCheckoutSessionCompleted(session /* : Stripe.Checkout.Session */) {
    try {
      const paymentId = session.metadata?.payment_id
      const userId = parseInt(session.metadata?.user_id || '0')

      if (!paymentId) {
        this.logger.error('handleCheckoutSessionCompleted', 'No payment_id in session metadata')
        return
      }

      // this.logger.log('handleCheckoutSessionCompleted', `Processing session: ${session.id}, payment: ${paymentId}`)

      // Update payment record with success status and payment intent ID
      const updatedPayment = await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'succeeded',
          stripe_payment_intent_id: (session.payment_intent as string) || session.id,
        },
      })

      // Update user subscription status
      if (userId) {
        await this.userService.updateSubscriptionStatus(userId, true)
        // this.logger.log('handleCheckoutSessionCompleted', `Updated subscription for user: ${userId}`)
      }

      // this.logger.log('handleCheckoutSessionCompleted', `Payment completed successfully: ${paymentId}`)
    } catch (error) {
      this.logger.error('handleCheckoutSessionCompleted', 'Error handling checkout session completion', error)
    }
  }

  /**
   * Handle successful payment intent
   */
  private async handlePaymentIntentSucceeded(paymentIntent /* : Stripe.PaymentIntent */) {
    try {
      // this.logger.log('handlePaymentIntentSucceeded', `Payment intent succeeded: ${paymentIntent.id}`)

      // Update payment record with real payment intent ID
      await this.prisma.payment.updateMany({
        where: {
          stripe_payment_intent_id: paymentIntent.id,
        },
        data: {
          status: 'succeeded',
        },
      })

      // Update user subscription if metadata exists
      const userId = parseInt(paymentIntent.metadata?.user_id || '0')
      if (userId) {
        await this.userService.updateSubscriptionStatus(userId, true)
      }
    } catch (error) {
      this.logger.error('handlePaymentIntentSucceeded', 'Error handling payment intent success', error)
    }
  }

  /**
   * Handle failed payment intent
   */
  private async handlePaymentIntentFailed(paymentIntent /* : Stripe.PaymentIntent */) {
    try {
      // this.logger.log('handlePaymentIntentFailed', `Payment intent failed: ${paymentIntent.id}`)

      // Update payment record with failed status
      await this.prisma.payment.updateMany({
        where: {
          stripe_payment_intent_id: paymentIntent.id,
        },
        data: {
          status: 'failed',
        },
      })
    } catch (error) {
      this.logger.error('handlePaymentIntentFailed', 'Error handling payment intent failure', error)
    }
  }

  /**
   * Handle expired checkout session
   */
  private async handleCheckoutSessionExpired(session /* : Stripe.Checkout.Session */) {
    try {
      const paymentId = session.metadata?.payment_id

      if (!paymentId) {
        return
      }

      // this.logger.log('handleCheckoutSessionExpired', `Session expired: ${session.id}, payment: ${paymentId}`)

      // Update payment record with cancelled status
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'cancelled',
        },
      })
    } catch (error) {
      this.logger.error('handleCheckoutSessionExpired', 'Error handling session expiry', error)
    }
  }
}
