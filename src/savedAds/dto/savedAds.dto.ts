import { ApiProperty } from '@nestjs/swagger'

export class GetSavedAdsQueryDto {
  @ApiProperty({
    required: false,
    default: 0,
    // description: 'Pagination offset (0-based)',
  })
  offset?: number = 0

  @ApiProperty({
    required: false,
    default: 20,
    // description: 'Number of saved ads per page (max 100)',
  })
  limit?: number = 20

  @ApiProperty({
    required: false,
    // description: 'Search in page name, advertiser name, or ad content',
  })
  search?: string

  @ApiProperty({ required: false })
  date?: string

  @ApiProperty({ required: false })
  minAdsets?: number

  @ApiProperty({ required: false })
  maxAdsets?: number

  @ApiProperty({
    required: false,
    // description: 'Filter by country code (e.g., US, GB, IN). Multiple countries separated by comma',
  })
  country?: string

  @ApiProperty({
    required: false,
    enum: ['image', 'video', 'all'],
    default: 'all',
    // description: 'Filter by media type',
  })
  mediaType?: 'image' | 'video' | 'all' = 'all'

  @ApiProperty({
    required: false,
    enum: ['asc', 'desc'],
    default: 'desc',
    // description: 'Sort order by saved date (asc = oldest first, desc = newest first)',
  })
  sortBy?: 'asc' | 'desc' = 'desc'
  @ApiProperty({
    // description: 'Number of saved ads per page (max 100)',
  })
  userId: number
}

export class SaveAdDto {
  @ApiProperty({
    description: 'ID of the ad to save',
    example: 123,
  })
  adId: number
}

// src/saved-ads/dto/save-ad-response.dto.ts
export interface SaveAdResponseDto {
  success: boolean
  message: string
  data?: {
    id: number
    user_id: number
    ad_id: number
    saved_at: Date
    ad: {
      id: number
      ad_archive_id: string
      page_name: string
      advertiser_name: string
      ad_creative_body: string
      ad_snapshot_url: string
      video_url?: string
      has_video: boolean
    }
  }
}

// src/saved-ads/dto/unsave-ad-response.dto.ts
export interface UnsaveAdResponseDto {
  success: boolean
  message: string
}

// src/saved-ads/dto/saved-ads-list-response.dto.ts
export interface SavedAdsListResponseDto {
  success: boolean
  data: Array<{
    id: number
    user_id: number
    ad_id: number
    saved_at: Date
    ad: {
      id: number
      ad_archive_id: string
      page_id: string
      page_name: string
      advertiser_name: string
      ad_creative_body: string
      ad_creative_link_title?: string
      ad_creative_link_description?: string
      ad_snapshot_url: string
      video_url?: string
      video_thumbnail?: string
      video_duration?: number
      has_video: boolean
      images: any[]
      has_carousel: boolean
      image_count?: number
      ad_delivery_start_time?: Date
      ad_delivery_stop_time?: Date
      spend?: number
      impressions?: number
      total_active_time?: number
      total_active_time_formatted: string
      reach?: number
      clicks?: number
      ctr?: number
      cpm?: number
      currency?: string
      country_code?: string
      ad_format?: string
      placement?: any
      page_like_count?: number
      page_profile_picture_url?: string
      landing_page_url?: string
      domain?: string
      first_seen_date?: Date
      last_seen_date?: Date
      days_running?: number
      estimated_audience_size?: string
      demographics?: any
      age_range?: any
      gender_targeting?: any
      location_targeting?: any
      objective?: string
      createdAt: Date
      updatedAt: Date
    }
  }>
  pagination: {
    total: number
    offset: number
    limit: number
    hasMore: boolean
  }
  filters: {
    search?: string
    country?: string
    mediaType?: string
    sortBy?: string
  }
}

// src/saved-ads/dto/check-saved-response.dto.ts
export interface CheckSavedResponseDto {
  success: boolean
  isSaved: boolean
  savedAt?: Date
  error?: string
}

// src/saved-ads/dto/saved-ads-count-response.dto.ts
export interface SavedAdsCountResponseDto {
  success: boolean
  count: number
  error?: string
}
