import { Module } from '@nestjs/common'
import { ScraperController } from './scraper.controller'
import { ScraperService } from './scraper.service'
import { PrismaModule } from '../prisma.module'

@Module({
  imports: [PrismaModule],
  controllers: [ScraperController],
  providers: [ScraperService],
})
export class ScraperModule {}
