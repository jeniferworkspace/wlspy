import { ApiProperty } from '@nestjs/swagger'
import { PlanType, BillingCycle } from '../subscriptionPlan.validation'

export class SubscriptionPlanDto {
  @ApiProperty({ example: 'Premium Plan' })
  name: string

  @ApiProperty({ example: 'Access to all premium features' })
  description: string

  @ApiProperty({ example: 'Access to all premium features' })
  currency_code: string

  @ApiProperty({ enum: PlanType, example: PlanType.PREMIUM })
  plan_type: PlanType

  @ApiProperty({ enum: BillingCycle, example: BillingCycle.MONTHLY })
  billing_cycle: BillingCycle

  @ApiProperty({ example: 99.99 })
  price: number

  @ApiProperty({ required: false })
  duration_days?: number

  @ApiProperty({ required: false })
  discount?: number

  @ApiProperty()
  features?: string

  @ApiProperty({ example: true, required: false, default: true })
  is_active?: boolean
}

export class SubscriptionPlanUpdateDto {
  @ApiProperty({ required: false })
  id?: number

  @ApiProperty({ required: false })
  name?: string

  @ApiProperty({ required: false })
  currency_code?: string

  @ApiProperty({ required: false })
  description?: string

  @ApiProperty({ enum: PlanType, required: false })
  plan_type?: PlanType

  @ApiProperty({ required: false })
  duration_days?: number

  @ApiProperty({ required: false })
  discount?: number

  @ApiProperty({ enum: BillingCycle, required: false })
  billing_cycle?: BillingCycle

  @ApiProperty({ required: false })
  price?: number

  @ApiProperty({ required: false })
  features?: string

  @ApiProperty({ required: false })
  is_active?: boolean
}
