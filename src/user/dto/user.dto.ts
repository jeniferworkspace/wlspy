import { ApiProperty } from '@nestjs/swagger'

export class UserDto {
  @ApiProperty()
  first_name: string

  @ApiProperty()
  last_name: string

  @ApiProperty()
  email: string

  @ApiProperty()
  business_name: string

  @ApiProperty()
  password: string

  @ApiProperty()
  street: string

  @ApiProperty()
  house_number: string

  @ApiProperty()
  zip_code: string

  @ApiProperty()
  state: string

  @ApiProperty()
  country: string

  @ApiProperty()
  company_reg_number: string

  @ApiProperty()
  tax_number: string

  @ApiProperty()
  affiliate_code: string

  @ApiProperty()
  iban: string

  @ApiProperty()
  coupon_code: string

  @ApiProperty()
  address: string

  @ApiProperty()
  ip_address1: string

  @ApiProperty()
  ip_address2: string

  @ApiProperty()
  ip_address3: string

  @ApiProperty()
  revenue: number

  @ApiProperty()
  user_type: string
}
export class UserUpdateDto {
  @ApiProperty()
  id: number

  @ApiProperty()
  first_name: string

  @ApiProperty()
  last_name: string

  @ApiProperty()
  business_name: string

  @ApiProperty()
  street: string

  @ApiProperty()
  house_number: string

  @ApiProperty()
  zip_code: string

  @ApiProperty()
  state: string

  @ApiProperty()
  country: string

  @ApiProperty()
  company_reg_number: string

  @ApiProperty()
  tax_number: string

  @ApiProperty()
  affiliate_code: string

  @ApiProperty()
  iban: string

  @ApiProperty()
  coupon_code: string

  @ApiProperty()
  address: string

  @ApiProperty()
  ip_address1: string

  @ApiProperty()
  ip_address2: string

  @ApiProperty()
  ip_address3: string

  @ApiProperty()
  revenue: number

  @ApiProperty()
  user_type: string

  // Add profile image URL field
  @ApiProperty()
  profile_image_url?: string
}

export class AuthDto {
  @ApiProperty()
  email: string

  @ApiProperty()
  password: string
}
export class UserFilterDto {
  @ApiProperty({ enum: ['wlspy', 'affiliate'] })
  user_type: string

  @ApiProperty()
  page?: number = 1

  @ApiProperty()
  limit?: number = 10
}
