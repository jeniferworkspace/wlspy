import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  RawBodyRequest,
  Req,
  UseGuards,
  Query,
  BadRequestException,
  Put,
} from '@nestjs/common'
import { PaymentService } from './supscriptionPayment.service'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { Public } from '../core/decorators/public.decorator'
interface CreatePaymentDto {
  amount: number
  currency?: string
  plan_name: string
  subscription_start?: string
  subscription_end?: string
  user_id: number
}
interface UpdatePaymentDto {
  status: string
  session_id?: string
  user_id: number
}

interface AuthUser {
  id: number
  email: string
  user_type: string
}

@ApiTags('payment')
@Controller('api/v1/payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Step 1: Create Stripe Checkout Session and return URL
   * Frontend calls this API to initiate payment
   */
  @Public()
  @Post('create_payment')
  @ApiOperation({ summary: 'Create payment and get Stripe checkout URL' })
  /* @ApiResponse({
    status: 201,
    description: 'Payment created successfully',
    schema: {
      properties: {
        success: { type: 'boolean' },
        message: { type: 'string' },
        data: {
          type: 'object',
          properties: {
            payment_id: { type: 'string' },
            checkout_url: { type: 'string' },
            session_id: { type: 'string' },
            amount: { type: 'number' },
            currency: { type: 'string' },
            plan_name: { type: 'string' },
          },
        },
      },
    },
  }) */
  async createPayment(@Body() createPaymentDto: CreatePaymentDto /* user: AuthUser */) {
    try {
      // Validate input
      /*   if (!createPaymentDto.amount || createPaymentDto.amount <= 0) {
        throw new BadRequestException('Invalid amount')
      }

      if (!createPaymentDto.plan_name) {
        throw new BadRequestException('Plan name is required')
      } */

      // Create payment and get Stripe checkout URL
      const result = await this.paymentService.createPaymentAndSession({
        ...createPaymentDto,
        // user_id: user.id,
      })

      return {
        success: true,
        message: 'Payment created successfully. Redirect to checkout URL.',
        data: result,
      }
    } catch (error) {
      console.error('Create payment error:', error)
      return {
        success: false,
        message: error.message || 'Failed to create payment',
      }
    }
  }

  /**
   * Step 2: Webhook handler - Stripe calls this when payment status changes
   * This updates payment status and intent details in database
   */
  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Handle Stripe webhooks for payment updates' })
  async handleWebhook(@Req() req: RawBodyRequest<Request>) {
    try {
      console.log(req.body)

      const result = await this.paymentService.handleStripeWebhook(req.body)

      return {
        success: true,
        message: 'Webhook processed successfully',
        data: result,
      }
    } catch (error) {
      console.error('Webhook error:', error)
      return {
        success: false,
        message: error.message || 'Webhook processing failed',
      }
    }
  }

  /**
   * Step 3: Get payment status (optional - for frontend to check status)
   */
  @Public()
  @Get('payment_status/:paymentId')
  @ApiOperation({ summary: 'Get payment status by payment ID' })
  async getPaymentStatus(
    @Query('paymentId') paymentId: string,
    @Query('sessionId') sessionId: string /* user: AuthUser */
  ) {
    try {
      // if (!paymentId) {
      //   throw new BadRequestException('Payment ID is required')
      // }

      const result = await this.paymentService.getPaymentStatus(paymentId, sessionId /* user.id */)

      return {
        success: true,
        data: result,
      }
    } catch (error) {
      console.error('Get payment status error:', error)
      return {
        success: false,
        message: error.message || 'Failed to get payment status',
      }
    }
  }

  /**
   * Get user's payment history
   */
  @Public()
  @Get('payment_history')
  @ApiOperation({ summary: 'Get user payment history' })
  async getPaymentHistory(
    @Query('user_id') user_id: number = 5,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10'
  ) {
    try {
      const pageNum = parseInt(page)
      const limitNum = parseInt(limit)
      // const user_id = parseInt(user_id)

      if (pageNum < 1 || limitNum < 1 || limitNum > 50) {
        throw new BadRequestException('Invalid pagination parameters')
      }

      const result = await this.paymentService.getUserPaymentHistory(user_id, pageNum, limitNum)

      return {
        success: true,
        data: result,
      }
    } catch (error) {
      console.error('Get payment history error:', error)
      return {
        success: false,
        message: error.message || 'Failed to get payment history',
      }
    }
  }

  @Public()
  @Put('update_payment')
  @ApiOperation({ summary: 'Update payment ' })
  async updatePaymentStatus(@Body() updatePaymentDto: UpdatePaymentDto) {
    try {
      if (!updatePaymentDto.user_id) {
        throw new BadRequestException('user id is required')
      }

      if (!updatePaymentDto.session_id) {
        throw new BadRequestException('session id is required')
      }

      if (!updatePaymentDto.status) {
        throw new BadRequestException('status is required')
      }
      // Create payment and get Stripe checkout URL
      const result = await this.paymentService.updatePaymnetStatus({
        ...updatePaymentDto,
      })

      return {
        success: true,
        message: 'Payment updated successfully.',
        data: result,
      }
    } catch (error) {
      console.error('Update payment error:', error)
      return {
        success: false,
        message: error.message || 'Failed to update payment',
      }
    }
  }
}
