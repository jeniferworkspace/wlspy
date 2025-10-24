import { ApiProperty } from '@nestjs/swagger'

export class UserDto {
  @ApiProperty()
  id?: number

  @ApiProperty()
  email: string

  @ApiProperty()
  name: string

  @ApiProperty()
  password: string

  @ApiProperty()
  role: string
}

export class AuthDto {
  @ApiProperty()
  email: string

  @ApiProperty()
  password: string

  @ApiProperty()
  user_type: string
}

export class ForgotPasswordDto {
  @ApiProperty()
  email: string
  @ApiProperty()
  user_type: string
}
export class ResetPasswordDto {
  @ApiProperty()
  token: string
  @ApiProperty()
  password: string
  @ApiProperty()
  confirmPassword: string
}
export class ContactUsDto {
  @ApiProperty()
  name: string
  @ApiProperty()
  email: string
  @ApiProperty()
  subject: string
  @ApiProperty()
  message: string
}
