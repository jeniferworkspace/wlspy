import { Controller, Get, Post, Delete, Param, ParseIntPipe, Query, Request, UseGuards } from '@nestjs/common'
import { SavedAdsService } from './savedAds.service'
import { ApiTags, ApiQuery, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { GetSavedAdsQueryDto } from './dto/savedAds.dto'
// Import your auth guard - adjust the import path as needed
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@ApiTags('saved-ads')
@Controller('api/v1/saved_ads')
// @UseGuards(JwtAuthGuard) // Enable when you have authentication
@ApiBearerAuth()
export class SavedAdsController {
  constructor(private readonly savedAdsService: SavedAdsService) {}

  @Post(':userId/:adId')
  @ApiOperation({ summary: 'Save an ad for the current user' })
  @ApiResponse({ status: 201, description: 'Ad saved successfully' })
  @ApiResponse({ status: 404, description: 'Ad not found' })
  @ApiResponse({ status: 409, description: 'Ad already saved' })
  async saveAd(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('adId', ParseIntPipe) adId: number,
    @Request() req: any // Replace with your user type from request
  ) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    return this.savedAdsService.saveAd(userId, adId)
  }

  @Delete(':userId/:adId')
  @ApiOperation({ summary: 'Unsave an ad for the current user' })
  @ApiResponse({ status: 200, description: 'Ad unsaved successfully' })
  @ApiResponse({ status: 404, description: 'Saved ad not found' })
  async unsaveAd(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('adId', ParseIntPipe) adId: number,
    @Request() req: any
  ) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    return this.savedAdsService.unsaveAd(userId, adId)
  }

  @Get()
  @ApiOperation({ summary: 'Get all saved ads for the current user' })
  @ApiQuery({ name: 'offset', required: false, type: Number, description: 'Pagination offset' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in ad content' })
  @ApiQuery({ name: 'country', required: false, type: String, description: 'Filter by country code' })
  @ApiQuery({ name: 'mediaType', required: false, enum: ['image', 'video', 'all'] })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['asc', 'desc'] })
  @ApiQuery({ name: 'userId', type: Number })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'minAdsets', required: false, type: Number })
  @ApiQuery({ name: 'maxAdsets', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Saved ads retrieved successfully' })
  async getSavedAds(@Query() query: any /* GetSavedAdsQueryDto */, @Request() req: any) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    return this.savedAdsService.getSavedAds(query)
  }

  /* @Get('check/:adId')
  @ApiOperation({ summary: 'Check if an ad is saved by the current user' })
  @ApiResponse({ status: 200, description: 'Check result returned' })
  async checkIfAdSaved(@Param('adId', ParseIntPipe) adId: number, @Request() req: any) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    const userId = req.user?.id || 1 // Temporary fallback
    return this.savedAdsService.isAdSaved(userId, adId)
  } */

  /*  @Get('count')
  @ApiOperation({ summary: 'Get total count of saved ads for the current user' })
  @ApiResponse({ status: 200, description: 'Count retrieved successfully' })
  async getSavedAdsCount(@Request() req: any) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    const userId = req.user?.id || 1 // Temporary fallback
    return this.savedAdsService.getSavedAdsCount(userId)
  } */

  /*  @Get('basic')
  @ApiOperation({ summary: 'Get basic info of recently saved ads (for sidebar/quick access)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Max items to return' })
  @ApiResponse({ status: 200, description: 'Basic saved ads info retrieved' })
  async getSavedAdsBasic(@Query('limit', ParseIntPipe) limit: number = 10, @Request() req: any) {
    // For now using hardcoded user ID - replace with req.user.id when auth is implemented
    const userId = req.user?.id || 1 // Temporary fallback
    return this.savedAdsService.getSavedAdsBasic(userId, limit)
  } */
}
