import { IsOptional, IsString } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class GetAdsQueryDto {
  @ApiProperty({ required: false, default: 1 })
  offset?: number

  @ApiProperty({ required: false, default: 20, description: 'Number of ads per page' })
  limit?: number = 20

  @ApiProperty({ required: false, description: 'Search in page name, advertiser name, or ad content' })
  search?: string

  @ApiProperty({ required: false, description: 'Filter by country code (e.g., US, GB, IN)' })
  country?: string

  @ApiProperty({ required: false, enum: ['image', 'video', 'all'] })
  mediaType?: 'image' | 'video' | 'all'

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  date?: string

  @ApiProperty({
    required: false,
    enum: ['asc', 'desc'],
    description: 'Sort order for results',
  })
  @IsOptional()
  sortBy?: 'asc' | 'desc'

  @ApiProperty({ required: false })
  @IsOptional()
  minAdsets?: number

  @ApiProperty({ required: false })
  @IsOptional()
  maxAdsets?: number

  @ApiProperty({ required: false })
  @IsOptional()
  userId?: number
}
