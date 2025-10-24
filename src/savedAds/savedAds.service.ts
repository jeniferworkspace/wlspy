// src/saved-ads/saved-ads.service.ts
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { PrismaService } from '../prisma.service'

@Injectable()
export class SavedAdsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Save an ad for a user
   */
  async saveAd(userId: number, adId: number) {
    try {
      // Check if ad exists
      const adExists = await this.prisma.ad.findUnique({
        where: { id: adId },
        select: { id: true },
      })

      if (!adExists) {
        throw new NotFoundException('Ad not found')
      }

      // Check if already saved
      const existingSavedAd = await this.prisma.savedAd.findUnique({
        where: {
          user_id_ad_id: {
            user_id: userId,
            ad_id: adId,
          },
        },
      })

      if (existingSavedAd) {
        // throw new ConflictException('Ad is already saved')
        return {
          success: false,
          message: 'Ad is already saved',
          error: 'Conflict',
          statusCode: 409,
        }
      }

      const savedAd = await this.prisma.savedAd.create({
        data: {
          user_id: userId,
          ad_id: adId,
        },
        include: {
          ad: {
            select: {
              id: true,
              ad_archive_id: true,
              page_name: true,
              advertiser_name: true,
              ad_creative_body: true,
              ad_snapshot_url: true,
              video_url: true,
              has_video: true,
            },
          },
        },
      })

      return {
        success: true,
        message: 'Ad saved successfully',
        data: savedAd,
      }
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error
      }

      throw new Error('Failed to save ad')
    }
  }

  /**
   * Unsave (remove) an ad for a user
   */
  async unsaveAd(userId: number, adId: number) {
    try {
      const savedAd = await this.prisma.savedAd.findUnique({
        where: {
          user_id_ad_id: {
            user_id: userId,
            ad_id: adId,
          },
        },
      })

      if (!savedAd) {
        throw new NotFoundException('Saved ad not found')
      }

      await this.prisma.savedAd.delete({
        where: {
          id: savedAd.id,
        },
      })

      return {
        success: true,
        message: 'Ad unsaved successfully',
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error
      }

      throw new Error('Failed to unsave ad')
    }
  }

  /**
   * Get all saved ads for a user with pagination and filters
   */
  async getSavedAds(query: {
    offset?: any
    limit?: any
    search?: string
    country?: string
    date?: string
    mediaType?: 'all' | 'image' | 'video'
    sortBy?: 'asc' | 'desc'
    userId: any
    minAdsets: number
    maxAdsets: number
  }) {
    const {
      offset = 0,
      limit = 20,
      search,
      country,
      mediaType = 'all',
      sortBy = 'desc',
      userId,
      date,
      minAdsets,
      maxAdsets,
    } = query
    //    GetSavedAdsQueryDto {
    //   offset: '0',
    //   limit: '10',
    //   mediaType: 'image',
    //   sortBy: 'Descending',
    //   country: '["AW"]',
    //   minAdsets: '2',
    //   maxAdsets: '42640',
    //   userId: '21'
    // }
    // {
    //   user_id: 21,
    //   ad: { is_active: true, country_code: { in: [Array] }, has_video: false }
    // } whereConditionswhereConditions
    try {
      // Build where conditions
      const whereConditions: any = {
        user_id: parseInt(userId),
        ad: {
          is_active: true,
        },
      }

      // Add search filter
      if (search) {
        whereConditions.ad.OR = [
          { page_name: { contains: search } },
          { ad_creative_link_caption: { contains: search } },
          // { ad_creative_body: { contains: search, mode: 'insensitive' } },
          { ad_creative_link_title: { contains: search } },
        ]
      }

      // Add country filter
      if (country) {
        const parsedCountries = JSON.parse(country)
        const countries = parsedCountries.map((c) => `${c.trim().toUpperCase()}`)
        console.log(countries, 'countriescountries')
        whereConditions.ad.country_code = { in: countries }
      }

      // Add media type filter
      if (mediaType !== undefined && mediaType !== 'all') {
        const valuew = mediaType == 'video' ? 'VIDEO' : mediaType == 'image' ? 'IMAGE' : ''
        whereConditions.ad.display_format = valuew
      }
      if (date) {
        whereConditions.ad.date = date
      }
      if (minAdsets !== undefined) {
        whereConditions.ad.total_active_time >= minAdsets
      }
      if (maxAdsets !== undefined) {
        whereConditions.ad.total_active_time <= maxAdsets
      }
      // Get total count
      const total = await this.prisma.savedAd.count({
        where: whereConditions,
      })
      console.log(whereConditions, 'whereConditionswhereConditions') //{ user_id: 21, ad: { is_active: true } } whereConditionswhereConditions
      // Get saved ads with related ad data
      const savedAds = await this.prisma.savedAd.findMany({
        where: whereConditions,
        include: {
          ad: {
            select: {
              id: true,
              ad_archive_id: true,
              page_id: true,
              page_name: true,
              advertiser_name: true,
              ad_creative_body: true,
              ad_creative_link_title: true,
              ad_creative_link_description: true,
              ad_snapshot_url: true,
              video_url: true,
              video_thumbnail: true,
              video_duration: true,
              has_video: true,
              images: true,
              has_carousel: true,
              image_count: true,
              ad_delivery_start_time: true,
              ad_delivery_stop_time: true,
              spend: true,
              impressions: true,
              total_active_time: true,
              reach: true,
              clicks: true,
              ctr: true,
              cpm: true,
              currency: true,
              country_code: true,
              ad_format: true,
              placement: true,
              page_like_count: true,
              page_profile_picture_url: true,
              landing_page_url: true,
              domain: true,
              first_seen_date: true,
              last_seen_date: true,
              days_running: true,
              estimated_audience_size: true,
              demographics: true,
              age_range: true,
              gender_targeting: true,
              location_targeting: true,
              objective: true,
              createdAt: true,
              updatedAt: true,
              videos: true,
              display_format: true,
              page_profile_uri: true,
              is_active: true,
            },
          },
        },
        orderBy: {
          id: sortBy === 'asc' ? 'asc' : 'desc',
        },
        skip: parseInt(offset),
        take: parseInt(limit),
      })

      // Process the data to parse JSON fields and format total_active_time
      const processedData = savedAds.map((savedAd) => {
        const ad = savedAd.ad

        // Format total_active_time
        const formatTotalActiveTime = (seconds: number | null) => {
          if (!seconds || seconds === 0) return '0s'

          if (seconds >= 86400) {
            const days = Math.floor(seconds / 86400)
            const hours = Math.floor((seconds % 86400) / 3600)
            const minutes = Math.floor((seconds % 3600) / 60)
            const secs = seconds % 60
            return `${days}d ${hours}h ${minutes}m ${secs}s`
          } else if (seconds >= 3600) {
            const hours = Math.floor(seconds / 3600)
            const minutes = Math.floor((seconds % 3600) / 60)
            const secs = seconds % 60
            return `${hours}h ${minutes}m ${secs}s`
          } else if (seconds >= 60) {
            const minutes = Math.floor(seconds / 60)
            const secs = seconds % 60
            return `${minutes}m ${secs}s`
          } else {
            return `${seconds}s`
          }
        }

        return {
          ...savedAd,
          ad: {
            ...ad,
            total_active_time_formatted: formatTotalActiveTime(ad.total_active_time),
            images: ad.images ? JSON.parse(ad.images as string) : [],
            demographics: ad.demographics ? JSON.parse(ad.demographics as string) : null,
            age_range: ad.age_range ? JSON.parse(ad.age_range as string) : null,
            gender_targeting: ad.gender_targeting ? JSON.parse(ad.gender_targeting as string) : null,
            location_targeting: ad.location_targeting ? JSON.parse(ad.location_targeting as string) : null,
            placement: ad.placement ? JSON.parse(ad.placement as string) : null,
          },
        }
      })

      return {
        success: true,
        data: processedData,
        pagination: {
          total,
          offset,
          limit,
          hasMore: offset + limit < total,
        },
        filters: {
          search,
          country,
          mediaType,
          sortBy,
        },
      }
    } catch (error) {
      console.log(error)
      return {
        success: false,
        error: error.message,
        data: [],
        pagination: {
          total: 0,
          offset,
          limit,
          hasMore: false,
        },
      }
    }
  }

  /**
   * Check if an ad is saved by a user
   */
  async isAdSaved(userId: number, adId: number) {
    try {
      const savedAd = await this.prisma.savedAd.findUnique({
        where: {
          user_id_ad_id: {
            user_id: userId,
            ad_id: adId,
          },
        },
      })

      return {
        success: true,
        isSaved: !!savedAd,
        savedAt: savedAd?.saved_at || null,
      }
    } catch (error) {
      return {
        success: false,
        isSaved: false,
        error: error.message,
      }
    }
  }

  /**
   * Get saved ads count for a user
   */
  async getSavedAdsCount(userId: number) {
    try {
      const count = await this.prisma.savedAd.count({
        where: {
          user_id: userId,
          ad: {
            is_active: true,
          },
        },
      })

      return {
        success: true,
        count,
      }
    } catch (error) {
      return {
        success: false,
        count: 0,
        error: error.message,
      }
    }
  }

  /**
   * Get user's saved ads with basic info (for quick access/sidebar)
   */
  async getSavedAdsBasic(userId: number, limit: number = 10) {
    try {
      const savedAds = await this.prisma.savedAd.findMany({
        where: {
          user_id: userId,
          ad: {
            is_active: true,
          },
        },
        include: {
          ad: {
            select: {
              id: true,
              ad_archive_id: true,
              page_name: true,
              advertiser_name: true,
              ad_snapshot_url: true,
              video_url: true,
              has_video: true,
              spend: true,
              impressions: true,
              country_code: true,
            },
          },
        },
        orderBy: {
          saved_at: 'desc',
        },
        take: limit,
      })

      return {
        success: true,
        data: savedAds,
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.message,
      }
    }
  }
}
