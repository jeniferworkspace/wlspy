import { Body, Controller, Post, UsePipes } from '@nestjs/common'
import { AuthService } from './auth.service'
import { ApiTags } from '@nestjs/swagger'
import { JoiValidationPipe } from '../core/pipes/validation/validation.pipe'
import {
  authValidationSchema,
  contactUsValidationSchema,
  forgotPasswordValidationSchema,
  resetPasswordValidationSchema,
} from './auth.validation'
import { AuthDto, ContactUsDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.interface'
import { Public } from '../core/decorators/public.decorator'

@ApiTags('Auth')
@Controller()
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('api/auth/login')
  @UsePipes(new JoiValidationPipe(authValidationSchema))
  login(@Body() user: AuthDto) {
    return this.authService.login(user)
  }

  @Public()
  @Post('api/auth/forgot_password')
  @UsePipes(new JoiValidationPipe(forgotPasswordValidationSchema))
  forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto)
  }
  @Public()
  @Post('api/auth/reset_password')
  @UsePipes(new JoiValidationPipe(resetPasswordValidationSchema))
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto)
  }

  @Public()
  @Post('api/auth/contact_us')
  @UsePipes(new JoiValidationPipe(contactUsValidationSchema))
  contact_us(@Body() contactUsDto: ContactUsDto) {
    return this.authService.contactUs(contactUsDto)
  }
}
