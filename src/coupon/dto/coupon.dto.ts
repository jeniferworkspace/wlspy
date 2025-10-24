import { ApiProperty } from '@nestjs/swagger'
import { CouponType, CouponValidity } from '../coupon.validation'

export class CouponDto {
  @ApiProperty({ example: 'SAVE20' })
  code: string

  @ApiProperty({ enum: CouponType, example: CouponType.PERCENTAGE })
  type: CouponType

  @ApiProperty({ enum: CouponValidity, example: CouponValidity.ONE_TIME })
  validity: CouponValidity

  @ApiProperty({ example: '2025-12-31T23:59:59.000Z', required: false })
  expire_date?: Date

  @ApiProperty({ example: 20.0 })
  amount: number
}

export class CouponUpdateDto {
  @ApiProperty()
  id?: number

  @ApiProperty({ required: false })
  code?: string

  @ApiProperty({ enum: CouponType, required: false })
  type?: CouponType

  @ApiProperty({ enum: CouponValidity, required: false })
  validity?: CouponValidity

  @ApiProperty({ required: false })
  expire_date?: Date

  @ApiProperty({ required: false })
  amount?: number
}
