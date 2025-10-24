import { Body, Controller, Get, Param, ParseIntPipe, Post, Query, Request } from '@nestjs/common'
import { ScraperService } from './scraper.service'
import { ScraperCustomDto } from './dto/scraper-custom.dto'
import { Public } from '../core/decorators/public.decorator'
import { ApiTags, ApiQuery } from '@nestjs/swagger'
import { GetAdsQueryDto } from './dto/get-ads-query.dto'

@ApiTags('scraper')
@Controller('api/v1/winning_products')
export class ScraperController {
  constructor(private readonly scraperService: ScraperService) {}

  /* scrape facebook ads and save to database */
  @Post('scrape_ads')
  async runScraperCustom(@Body() input: ScraperCustomDto) {
    return this.scraperService.scrapeFacebookAdsCustom(input)
  }

  /*  get all products (ads) */
  @Get()
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'country', required: false, type: String })
  @ApiQuery({ name: 'mediaType', required: false, enum: ['image', 'video', 'all'] })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'minAdsets', required: false, type: Number })
  @ApiQuery({ name: 'maxAdsets', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: Number })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['asc', 'desc'],
  })
  async getAllAds(@Query() query: GetAdsQueryDto, @Request() req: any) {
    console.log(query.userId, ' req.user.id req.user.id')
    return this.scraperService.getAllAds(query)
  }

  /* get product or ads by id */
  @Get(':id')
  async getAdById(@Param('id', ParseIntPipe) id: number) {
    return this.scraperService.getAdById(id)
  }
}
