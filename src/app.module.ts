import { AuthModule } from './auth/auth.module'
import { UserModule } from './user/user.module'
import { PrismaModule } from './prisma.module'
import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { ConfigModule } from '@nestjs/config'
import { ENV_VALIDATION_SCHEMA } from './core/config/env.config'
import { TerminusModule } from '@nestjs/terminus'
import { APP_GUARD } from '@nestjs/core'
import { JwtAuthGuard } from './core/guards/jwt-auth.guard'
import { RolesGuard } from './core/guards/roles.guard'
import { ScraperModule } from './scraper/scraper.module'
import { CouponModule } from './coupon/coupon.module'
import { SavedAdsModule } from './savedAds/savedAds.module'
import { PaymentModule } from './supscriptionPayment/supscriptionPayment.module'
import { SubscriptionPlanModule } from './supscriptionPlans/subscriptionPlan.module'

@Module({
  imports: [
    AuthModule,
    UserModule,
    PrismaModule,
    TerminusModule,
    ScraperModule,
    SavedAdsModule,
    CouponModule,
    PaymentModule,
    SubscriptionPlanModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env`,
      validationSchema: ENV_VALIDATION_SCHEMA,
    }),
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
