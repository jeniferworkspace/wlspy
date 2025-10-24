import { Body, Controller, Delete, Get, Param, Post, Put, Query, UsePipes } from '@nestjs/common'
import { CouponService } from './coupon.service'
import { CouponDto, CouponUpdateDto } from './dto/coupon.dto'
import { JoiValidationPipe } from '../core/pipes/validation/validation.pipe'
import { couponValidationSchema, couponUpdateValidationSchema } from './coupon.validation'
import { ApiQuery, ApiTags } from '@nestjs/swagger'
import { query } from 'express'
// import { Roles } from '../core/decorators/role.decorator'
// import { Role } from '../core/utils/roles'

@ApiTags('coupon')
@Controller('api/v1/coupon')
export class CouponController {
  constructor(private couponService: CouponService) {}

  @Get('/')
  getAllCoupons() {
    return this.couponService.findAllCoupons()
  }

  @Get('/validate/:code')
  @ApiQuery({ name: 'user_id', required: false, type: Number })
  @ApiQuery({ name: 'plan_id', required: false, type: Number })
  validateCoupon(@Param('code') code: string, @Query() query: any) {
    return this.couponService.validateCoupon(code, query)
  }

  @Get('/:id')
  getCouponById(@Param('id') id: number) {
    return this.couponService.findCouponById(Number(id))
  }

  @Post('/')
  @UsePipes(new JoiValidationPipe(couponValidationSchema))
  // @Roles(Role.admin) // Uncomment if only admins can create coupons
  addCoupon(@Body() coupon: CouponDto) {
    return this.couponService.addCoupon(coupon)
  }

  @Put('/:id')
  @UsePipes(new JoiValidationPipe(couponUpdateValidationSchema))
  // @Roles(Role.admin)
  updateCoupon(@Body() coupon: CouponUpdateDto, @Param('id') id: number) {
    return this.couponService.updateCoupon(coupon, Number(id))
  }

  @Delete('/delete/:id')
  // @Roles(Role.admin)
  deleteCoupon(@Param('id') id: number) {
    return this.couponService.deleteCoupon(Number(id))
  }
}
