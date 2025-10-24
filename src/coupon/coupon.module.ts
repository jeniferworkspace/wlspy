import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma.module'
import { CouponController } from './coupon.controller'
import { CouponService } from './coupon.service'
import { CustomLoggerModule } from '../core/utils/logger.service'

@Module({
  imports: [PrismaModule, CustomLoggerModule],
  controllers: [CouponController],
  providers: [CouponService],
  exports: [CouponService],
})
export class CouponModule {}
