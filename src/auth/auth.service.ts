import { Injectable } from '@nestjs/common'
import { UserService } from '../user/user.service'
import { JwtService } from '@nestjs/jwt'
import { AuthDto, ContactUsDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.interface'
import { CustomLoggerService } from '../core/utils/logger.service'
import { randomBytes } from 'crypto'
import { EmailService } from '../email/email.service'
import { CouponService } from '../coupon/coupon.service'
@Injectable()
export class AuthService {
  private logger = this.loggerService.getLogger('Auth')
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
    private loggerService: CustomLoggerService,
    private emailService: EmailService,
    private couponService: CouponService
  ) {}

  async login(user: AuthDto) {
    try {
      console.log(user)
      const checkUser = await this.validateUser(user)
      let coupon: any
      let user_access: any
      console.log(checkUser)
      if (checkUser) {
        if (user.user_type === 'wlspy') {
          try {
            coupon = await this.couponService.findCouponByCode(checkUser[0].coupon_code)
          } catch (error) {
            coupon = {
              error: error,
            }
          }
          if (coupon) {
            coupon = !coupon.error
              ? {
                  validity: coupon.validity,
                  type: coupon.type,
                  amount: coupon.amount,
                  expire_date: new Date(coupon.expire_date),
                  is_active: true,
                }
              : coupon.error.message
          }
          const validationResult = await this.validateWlspyUser(checkUser[0])
          console.log(validationResult)
          if (!validationResult.isValid) {
            user_access = {
              success: true,
              is_valid: validationResult.isValid,
              message: validationResult.message,
              error_code: validationResult.errorCode,
              subscription_required: validationResult.subscriptionRequired,
            }
          } else {
            user_access = {
              success: true,
              is_valid: validationResult.isValid,
              message: validationResult.message,
              error_code: validationResult.errorCode,
              subscription_required: validationResult.subscriptionRequired,
            }
          }
        }
        const payload = {
          id: checkUser[0].id,
          email: checkUser[0].email,
          user_type: checkUser[0].user_type,
          is_active: checkUser[0].is_active,
          first_name: checkUser[0].first_name,
          last_name: checkUser[0].last_name,
        }
        return {
          success: true,
          message: 'Login Success',
          user: {
            id: checkUser[0].id,
            email: checkUser[0].email,
            user_type: checkUser[0].user_type,
            is_active: checkUser[0].is_active,
            first_name: checkUser[0].first_name,
            last_name: checkUser[0].last_name,
            coupon,
          },
          user_access: user_access,
          access_token: this.jwtService.sign(payload),
        }
      } else {
        return {
          status: false,
          message: 'Invalid email or password.',
        }
      }
    } catch (error) {
      this.logger.error('login', 'Failed to login', error)
    }
  }

  private async validateUser(userData) {
    const user: any = await this.usersService.getUserByEmail(userData)
    if (user && user.length > 0 && user[0].password === userData.password) {
      const { ...result } = user
      return result
    } else {
      return null
    }
  }

  private async validateWlspyUser(userData: any) {
    // for client confirmation need
    /*   if (!userData.ip_address1 && !userData.ip_address2 && !userData.ip_address3) {
      return {
        isValid: false,
        message:
          'Your IP address is not whitelisted for this account. Please Register for a new account or Change your primary IP',
        errorCode: 'IP_NOT_WHITELISTED',
        subscriptionRequired: false,
      }
    } */
    const subscriptionStatus = await this.hasActiveSubscription(userData.id)

    if (!subscriptionStatus.hasActive) {
      return {
        isValid: false,
        message: subscriptionStatus.message,
        errorCode: subscriptionStatus.errorCode,
        subscriptionRequired: true,
      }
    }

    return {
      isValid: true,
      message: 'Validation passed',
      subscriptionRequired: false,
    }
  }
  /**
   * Check if user has an active subscription based on Payment records
   */
  private async hasActiveSubscription(userId: number) {
    try {
      // First check the has_active_subscription flag
      const user = await this.usersService.getUserById(userId)

      if (!user) {
        return {
          hasActive: false,
          message: 'User not found',
          errorCode: 'USER_NOT_FOUND',
        }
      }

      // If the flag is false, no need to check further
      if (!user.has_active_subscription) {
        return {
          hasActive: false,
          message: 'You are not subscribed yet, please select a plan and check out',
          errorCode: 'NO_ACTIVE_SUBSCRIPTION',
        }
      }

      // Get the latest successful payment to verify subscription period
      const latestPayment = await this.usersService.getLatestActivePayment(userId)

      if (!latestPayment) {
        // Update the flag since no payment exists
        await this.usersService.updateSubscriptionStatus(userId, false)
        return {
          hasActive: false,
          message: 'No active subscription found. Please subscribe to continue.',
          errorCode: 'NO_PAYMENT_RECORD',
        }
      }

      // Check if the subscription period is still valid
      const currentDate = new Date()

      if (latestPayment.subscription_period_end && latestPayment.subscription_period_end < currentDate) {
        // Subscription has expired, update the flag
        await this.usersService.updateSubscriptionStatus(userId, false)
        return {
          hasActive: false,
          message: 'Your subscription has expired. Please renew to continue accessing the service.',
          errorCode: 'SUBSCRIPTION_EXPIRED',
        }
      }

      // Check payment status
      if (latestPayment.status !== 'succeeded') {
        return {
          hasActive: false,
          message: 'Your latest payment was not successful. Please update your payment method.',
          errorCode: 'PAYMENT_FAILED',
        }
      }

      return {
        hasActive: true,
        message: 'Active subscription found',
        subscriptionEnd: latestPayment.subscription_period_end,
      }
    } catch (error) {
      this.logger.error('hasActiveSubscription', 'Failed to check subscription status', error)
      return {
        hasActive: false,
        message: 'Error checking subscription status. Please try again later.',
        errorCode: 'SUBSCRIPTION_CHECK_ERROR',
      }
    }
  }
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    try {
      const { email, user_type } = forgotPasswordDto

      // Check if user exists with the given email and user_type
      const user = await this.usersService.getUserByEmail({ email, user_type })

      if (!user || user.length === 0) {
        return {
          success: false,
          message: 'No account found with this email address.',
        }
      }

      const userData = user[0]

      // Generate reset token
      const resetToken = randomBytes(32).toString('hex')
      const resetTokenExpiry = new Date(Date.now() + 3600000) // 1 hour from now

      // Store reset token in database (you'll need to add these fields to your user table)
      await this.usersService.updatePasswordResetToken(userData.id, resetToken, resetTokenExpiry)

      // Here you would typically send an email with the reset link
      // For now, we'll return the token (remove this in production)
      const resetUrl = `${process.env.FRONTEND_URL}/change-password?token=${resetToken}&email=${email}`

      // TODO: Send email with reset link
      await this.emailService.sendPasswordResetEmail(email, resetUrl)

      return {
        success: true,
        message: 'Password reset link has been sent to your email address.',
        // Remove this in production - only for development/testing
        resetToken: resetToken,
        resetUrl: resetUrl,
      }
    } catch (error) {
      this.logger.error('forgotPassword', 'Failed to process forgot password request', error)
      return {
        success: false,
        message: 'An error occurred while processing your request. Please try again later.',
      }
    }
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    try {
      const { token, password } = resetPasswordDto

      // Find user by reset token
      const user = await this.usersService.getUserByResetToken(token)

      if (!user) {
        return {
          success: false,
          message: 'Invalid or expired reset token.',
        }
      }

      // Update password and clear reset token
      await this.usersService.updatePassword(user.id, password)

      return {
        success: true,
        message: 'Password has been reset successfully. You can now login with your new password.',
      }
    } catch (error) {
      this.logger.error('resetPassword', 'Failed to reset password', error)
      return {
        success: false,
        message: 'An error occurred while resetting your password. Please try again later.',
      }
    }
  }
  async contactUs(resetPasswordDto: ContactUsDto) {
    try {
      await this.emailService.sendContactUsEmail(resetPasswordDto)

      return {
        success: true,
        message: 'our request has been submitted successfully. We will get back to you shortly.',
      }
    } catch (error) {
      this.logger.error('contact us', 'Failed to send mail', error)
      return {
        success: false,
        message: 'An error occurred while sending mail.',
      }
    }
  }
}
