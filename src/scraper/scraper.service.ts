// src/scraper/scraper.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common'
import { ApifyClient } from 'apify-client'
import { ScraperCustomDto } from './dto/scraper-custom.dto'
import { PrismaService } from '../prisma.service'
import { Prisma } from '@prisma/client'
// import { subMonths } from 'date-fns'

@Injectable()
export class ScraperService {
  private client: ApifyClient

  constructor(private readonly prisma: PrismaService) {
    this.client = new ApifyClient({
      token: process.env.APIFY_API_TOKEN,
    })
  }

  async saveScrapedAds(items: any[], searchTerms?: string[], country?: string) {
    const date = new Date()
    let count = 0
    await this.prisma.savedAd.deleteMany()
    await this.prisma.ad.deleteMany()
    for (const item of items) {
      count++
      if (item.page_name != 'Random Reading') {
        if (item.page_name != 'Fine novel reading') {
          const snapshot = item.snapshot
          if (!snapshot) continue
          try {
            const data: Prisma.AdUncheckedCreateInput = {
              // Core identification fields
              ad_archive_id: item.ad_archive_id || item.id || '',
              page_id: snapshot.page_id || item.page_id || 'unknown',
              page_name: snapshot.page_name || item.page_name || 'unknown',
              advertiser_name: snapshot.page_name || snapshot.advertiser_name || item.page_name || 'Unknown',

              // Creative content
              ad_snapshot_url: snapshot.images?.[0]?.original_image_url || snapshot.image_url || '',
              ad_creative_body: snapshot.body?.text || snapshot.text || snapshot.ad_creative_body || '',
              ad_creative_link_caption: snapshot.caption || snapshot.link_caption || null,
              ad_creative_link_description: snapshot.link_description || snapshot.description || null,
              ad_creative_link_title: snapshot.title || snapshot.link_title || null,

              // Additional creative fields
              headline: snapshot.headline || item.headline || null,
              description: snapshot.description || item.description || null,
              primary_text: snapshot.primary_text || snapshot.body?.text || null,
              caption: snapshot.caption || null,

              // Timing information
              ad_delivery_start_time: item.start_date
                ? new Date(item.start_date * 1000)
                : item.delivery_start_time
                  ? new Date(item.delivery_start_time * 1000)
                  : null,
              ad_delivery_stop_time: item.end_date
                ? new Date(item.end_date * 1000)
                : item.delivery_stop_time
                  ? new Date(item.delivery_stop_time * 1000)
                  : null,
              first_seen_date: item.first_seen ? new Date(item.first_seen * 1000) : null,
              last_seen_date: item.last_seen ? new Date(item.last_seen * 1000) : null,
              ad_creation_time: item.ad_creation_time ? new Date(item.ad_creation_time * 1000) : null,
              days_running: item.days_running || null,

              // Video-related fields
              video_url: snapshot.video?.url || snapshot.video_url || item.video_url || null,
              video_thumbnail: snapshot.video?.thumbnail || snapshot.video_thumbnail || item.video_thumbnail || null,
              video_duration: snapshot.video?.duration || item.video_duration || null,
              has_video: !!(snapshot.video || snapshot.video_url || item.video_url),
              video_play_rate: item.video_play_rate || null,
              video_completion_rate: item.video_completion_rate || null,
              videos: snapshot.videos ? (snapshot.videos.length > 0 ? JSON.stringify(snapshot.videos) : null) : null,
              // Image-related fields
              images: snapshot.images ? JSON.stringify(snapshot.images) : null,
              has_carousel: (snapshot.images?.length || 0) > 1,
              image_count: snapshot.images?.length || 1,

              // Performance metrics
              currency: item.currency || null,
              spend: item.spend || item.ad_spend || null,
              impressions: item.impressions || item.impression_count || null,
              reach: item.reach || null,
              frequency: item.frequency || null,
              clicks: item.clicks || item.click_count || null,
              cpm: item.cpm || null,
              cpc: item.cpc || null,
              ctr: item.ctr || null,
              conversion_rate: item.conversion_rate || null,
              engagement_rate: item.engagement_rate || null,
              cost_per_engagement: item.cost_per_engagement || null,

              // Targeting and distribution
              demographics: item.demographic_distribution ? JSON.stringify(item.demographic_distribution) : null,
              region_distribution: item.region_distribution ? JSON.stringify(item.region_distribution) : null,
              age_range: item.age_targeting ? JSON.stringify(item.age_targeting) : null,
              gender_targeting: item.gender_targeting ? JSON.stringify(item.gender_targeting) : null,
              location_targeting: item.location_targeting ? JSON.stringify(item.location_targeting) : null,
              interest_targeting: item.interest_targeting ? JSON.stringify(item.interest_targeting) : null,
              behavior_targeting: item.behavior_targeting ? JSON.stringify(item.behavior_targeting) : null,

              // Social engagement
              like_count: item.like_count || snapshot.reactions?.like || null,
              comment_count: item.comment_count || snapshot.comment_count || null,
              share_count: item.share_count || snapshot.share_count || null,
              reaction_count: item.reaction_count || null,
              total_engagement: item.total_engagement || null,

              // Technical details
              total: item.total || null,
              total_active_time: item.total_active_time || null,
              collation_count: item.collation_count || null,
              page_like_count: snapshot.page_like_count || item.page_likes || null,
              estimated_audience_size: item.estimated_audience_size || null,

              // Status and format
              is_active: true,
              is_profile_page: item.is_profile_page ?? null,
              display_format: snapshot.display_format || item.format || null,
              ad_format: item.ad_format || snapshot.ad_format || null,
              ad_status: item.ad_status || 'active',
              review_status: item.review_status || null,

              // Call to action
              cta_text: snapshot.cta_text || snapshot.call_to_action?.text || null,
              cta_type: snapshot.cta_type || snapshot.call_to_action?.type || null,

              // URLs and links
              url: item.url || snapshot.url || null,
              landing_page_url: snapshot.link_url || snapshot.website_url || item.destination_url || null,
              website_url: snapshot.website_url || null,
              destination_url: item.destination_url || null,
              domain: null, // Will be calculated below

              // Platform and placement
              publisher_platform: item.publisher_platform ?? item.platform ?? null,
              placement: item.placement ? JSON.stringify(item.placement) : null,
              device_targeting: item.device_targeting ? JSON.stringify(item.device_targeting) : null,

              // Page information
              page_profile_picture_url: snapshot.page_profile_picture_url || snapshot.profile_picture_url || null,
              page_profile_uri: snapshot.page_profile_uri || snapshot.page_url || null,
              page_categories: snapshot.page_categories ? JSON.stringify(snapshot.page_categories) : null,

              // Categories and classification
              categories: item.categories ? JSON.stringify(item.categories) : null,
              disclaimer_label: snapshot.disclaimer_label || item.disclaimer || null,
              brand_category: item.brand_category || null,
              industry: item.industry || null,
              business_type: item.business_type || null,

              // Geographic data
              country_code: country,
              region: item.region || null,
              languages: item.languages ? JSON.stringify(item.languages) : null,

              // Campaign information
              objective: item.objective || null,
              bid_strategy: item.bid_strategy || null,
              optimization_goal: item.optimization_goal || null,

              // Metadata
              search_terms: searchTerms ? searchTerms.join(', ') : null,
              scrape_source: 'facebook_ads_library',
              policy_issues: item.policy_issues ? JSON.stringify(item.policy_issues) : null,

              // Timestamps
              createdAt: date,
              updatedAt: date,
            }

            // Calculate domain from landing page URL
            if (data.landing_page_url) {
              try {
                const url = new URL(data.landing_page_url)
                data.domain = url.hostname
              } catch (e) {
                // Invalid URL, keep domain as null
              }
            }

            // Calculate total engagement if individual metrics exist
            if (data.like_count || data.comment_count || data.share_count || data.reaction_count) {
              data.total_engagement =
                (data.like_count || 0) +
                (data.comment_count || 0) +
                (data.share_count || 0) +
                (data.reaction_count || 0)
            }
            let sja = await this.prisma.ad.upsert({
              where: { ad_archive_id: data.ad_archive_id },
              update: {
                ...data,
                updatedAt: date, // Always update the timestamp
              },
              create: data,
            })
            console.log(sja)
          } catch (error) {
            console.error('Error saving ad:', item.ad_archive_id || item.id, error)
            // Continue processing other ads even if one fails
            continue
          }
        }
      }
    }

    return { processed: count, success: true }
  }

  // Updated scraper function to pass search terms
  async scrapeFacebookAdsCustom(input: ScraperCustomDto) {
    try {
      const urls = input.urls?.length
        ? input.urls
        : input.searchTerms.map(
            (term) =>
              `https://www.facebook.com/ads/library/?active_status=${input.activeStatus}` +
              `&ad_type=${input.adType}` +
              `&country=${input.country}` +
              `&q=${encodeURIComponent(term)}` +
              `&search_type=${input.searchMode}_unordered` +
              `&media_type=${input.mediaType}`
          )

      const actorInput = {
        ...input,
        scrapeAdDetails: input.scrapeAdDetails,
        count: input.count > 0 ? input.count : 10,
        'scrapePageAds.activeStatus': input.activeStatus,
        'scrapePageAds.countryCode': input.country,
        urls: urls.map((url) => ({ url })),
      }
      console.log(actorInput)
      const run = await this.client.actor('curious_coder/facebook-ads-library-scraper').call(actorInput)
      const { items } = await this.client.dataset(run.defaultDatasetId).listItems()
      // Pass search terms to save function
      console.log(items, 'itemsitemsitemsitems')
      let data = await this.saveScrapedAds(items, input.searchTerms, input.country)
      if (data.processed > 0) {
        return {
          datasetUrl: `https://console.apify.com/storage/datasets/${run.defaultDatasetId}`,
          results: items,
          processed: data.processed, // items.length,
        }
      } else {
        return {
          success: false,
          message: 'No records found',
        }
      }
    } catch (err) {
      console.error('Error in custom scrape:', err)
      throw new InternalServerErrorException('Failed to run custom scraper')
    }
  }

  async getAllAds(query: {
    offset?: number
    limit?: number
    search?: string
    country?: string
    mediaType?: 'all' | 'image' | 'video'
    date?: string
    sortBy?: 'asc' | 'desc'
    minAdsets?: number
    maxAdsets?: number
    userId?: number
  }) {
    const {
      offset = 1,
      limit = 20,
      search,
      country,
      mediaType = 'all',
      date,
      sortBy = 'desc',
      minAdsets,
      maxAdsets,
      userId,
    } = query
    const conditions: string[] = []
    const params: any[] = []

    // Base condition for active ads
    conditions.push(`is_active = true`)
    if (search) {
      conditions.push(
        `(page_name LIKE ? OR ad_creative_link_title LIKE ? OR ad_creative_link_caption LIKE ? OR ad_creative_link_description LIKE ? OR ad_creative_body LIKE ?)`
      )
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (country) {
      const parsedCountries = JSON.parse(country)
      const countries = parsedCountries.map((c) => `'${c.trim().toUpperCase()}'`)
      conditions.push(`country_code IN (${countries.join(',')})`)
    }
    // Video filter
    if (mediaType !== undefined && mediaType !== 'all') {
      const valuew = mediaType == 'video' ? 'VIDEO' : mediaType == 'image' ? 'IMAGE' : ''
      valuew != '' && conditions.push(`display_format = ?`)
      valuew != '' && params.push(valuew)
    }

    if (date) {
      conditions.push(`DATE(ad_delivery_start_time) = DATE(?)`)
      params.push(date)
    }
    if (minAdsets !== undefined) {
      conditions.push(`total_active_time >= ?`)
      params.push(minAdsets)
    }

    if (maxAdsets !== undefined) {
      conditions.push(`total_active_time <= ?`)
      params.push(maxAdsets)
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    // Sorting logic
    let orderByClause = 'ORDER BY id DESC'
    switch (sortBy) {
      case 'asc':
        orderByClause = 'ORDER BY id ASC'
        break
      default:
        orderByClause = 'ORDER BY id DESC'
    }

    const countQuery = `
      SELECT COUNT(*) as count FROM ad
      ${whereClause}
    `

    // Select only the essential fields for UI performance
    const dataQuery = `
      SELECT 
        a.id,
         CASE 
          WHEN total_active_time IS NULL OR total_active_time = 0 THEN '0s'
          WHEN total_active_time >= 86400 THEN 
            CONCAT(
              FLOOR(total_active_time / 86400), 'd ',
              FLOOR((total_active_time % 86400) / 3600), 'h ',
              FLOOR((total_active_time % 3600) / 60), 'm ',
              (total_active_time % 60), 's'
            )
          WHEN total_active_time >= 3600 THEN 
            CONCAT(
              FLOOR(total_active_time / 3600), 'h ',
              FLOOR((total_active_time % 3600) / 60), 'm ',
              (total_active_time % 60), 's'
            )
          WHEN total_active_time >= 60 THEN 
            CONCAT(
              FLOOR(total_active_time / 60), 'm ',
              (total_active_time % 60), 's'
            )
          ELSE CONCAT(total_active_time, 's')
        END as total_active_time_formatted,
        ad_archive_id,
        page_id,
        page_name,
        advertiser_name,
        ad_creative_body,
        ad_creative_link_title,
        ad_creative_link_description,
        ad_snapshot_url,
        videos,
        images,
        display_format,
        page_profile_uri,
        video_url,
        video_thumbnail,
        video_duration,
        has_video,
        images,
        has_carousel,
        image_count,
        ad_delivery_start_time,
        ad_delivery_stop_time,
        spend,
        impressions,
        total_active_time,
        reach,
        clicks,
        ctr,
        cpm,
        currency,
        country_code,
        ad_format,
        placement,
        page_like_count,
        page_profile_picture_url,
        landing_page_url,
        domain,
        first_seen_date,
        last_seen_date,
        days_running,
        estimated_audience_size,
        demographics,
        age_range,
        gender_targeting,
        location_targeting,
        objective,
        is_active,
        createdAt,
        updatedAt,
        s_ad.user_id,
        CASE 
      WHEN s_ad.user_id IS NOT NULL THEN '1' 
      ELSE '0' 
    END as is_saved_ad 
      FROM ad a left join saved_ad s_ad on a.id = s_ad.ad_id and s_ad.user_id = ${userId}
      ${whereClause}
      ${orderByClause}
      LIMIT ? OFFSET ?
    `
    // console.log(dataQuery)
    const finalParams = [...params, limit, offset]
    try {
      const [countResult]: any = await this.prisma.$queryRawUnsafe(countQuery, ...params)
      const data: any[] = await this.prisma.$queryRawUnsafe(dataQuery, ...finalParams)
      // Process the data to parse JSON fields
      const processedData = data.map((ad) => ({
        ...ad,
        images: ad.images ? JSON.parse(ad.images) : [],
        demographics: ad.demographics ? JSON.parse(ad.demographics) : null,
        age_range: ad.age_range ? JSON.parse(ad.age_range) : null,
        gender_targeting: ad.gender_targeting ? JSON.parse(ad.gender_targeting) : null,
        location_targeting: ad.location_targeting ? JSON.parse(ad.location_targeting) : null,
        placement: ad.placement ? JSON.parse(ad.placement) : null,
      }))

      return {
        success: true,
        data: processedData,
        pagination: {
          total: Number(countResult.count),
          offset,
          limit,
        },
        filters: {
          search,
          country,
          mediaType,
          date,
          sortBy,
          minAdsets,
          maxAdsets,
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
        },
      }
    }
  }

  async getAdById(id: number) {
    let data = await this.prisma.ad.findUnique({
      where: { id },
    })
    if (!data) {
      return {
        success: false,
        message: 'Data not found',
      }
    }
    data = {
      ...data,
      images: data.images ? JSON.parse(data.images) : [],
      demographics: data.demographics ? JSON.parse(data.demographics) : null,
      age_range: data.age_range ? JSON.parse(data.age_range) : null,
      gender_targeting: data.gender_targeting ? JSON.parse(data.gender_targeting) : null,
      location_targeting: data.location_targeting ? JSON.parse(data.location_targeting) : null,
      placement: data.placement ? JSON.parse(data.placement) : null,
    }
    return {
      success: true,
      data,
    }
  }
}
