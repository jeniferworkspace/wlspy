import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma.module'
import { PaymentController } from './supscriptionPayment.controller'
import { UserModule } from '../user/user.module'
import { PaymentService } from './supscriptionPayment.service'
import { CustomLoggerModule } from '../core/utils/logger.service'

@Module({
  imports: [PrismaModule, CustomLoggerModule, UserModule],
  controllers: [PaymentController],
  providers: [PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
