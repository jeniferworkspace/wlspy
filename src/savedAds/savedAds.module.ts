import { Module } from '@nestjs/common'
import { SavedAdsController } from './savedAds.controller'
import { SavedAdsService } from './savedAds.service'
import { PrismaModule } from '../prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [SavedAdsController],
  providers: [SavedAdsService],
})
export class SavedAdsModule {}
