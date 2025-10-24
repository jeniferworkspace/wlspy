import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma.module'
import { SubscriptionPlanController } from './subscriptionPlan.controller'
import { SubscriptionPlanService } from './subscriptionPlan.service'
import { CustomLoggerModule } from '../core/utils/logger.service'

@Module({
  imports: [PrismaModule, CustomLoggerModule],
  controllers: [SubscriptionPlanController],
  providers: [SubscriptionPlanService],
  exports: [SubscriptionPlanService],
})
export class SubscriptionPlanModule {}
