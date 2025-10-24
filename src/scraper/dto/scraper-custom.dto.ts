// src/scraper/dto/scraper-custom.dto.ts

import { IsArray, IsString, IsNumber, IsOptional, IsIn, ArrayMinSize, Min, Max } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class ScraperCustomDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one search term is required' })
  @IsString({ each: true, message: 'Each search term must be a string' })
  @ApiProperty({
    description: 'Array of search terms to scrape ads for',
    example: ['real estate', 'roofing', 'online courses'],
    type: [String],
  })
  searchTerms: string[]

  @IsString()
  @IsIn(['keyword', 'phrase', 'exact'], {
    message: 'searchMode must be one of: keyword, phrase, exact',
  })
  @ApiProperty({
    description: 'Search mode for the terms',
    example: 'keyword',
    enum: ['keyword', 'phrase', 'exact'],
  })
  searchMode: string

  @IsString()
  @ApiProperty({
    description: 'Country code for targeting ads',
    example: 'IN',
  })
  country: string

  @IsString()
  @IsIn(['all', 'text', 'image', 'video', 'carousel'], {
    message: 'adType must be one of: all, text, image, video, carousel',
  })
  @ApiProperty({
    description: 'Type of ads to scrape',
    example: 'all',
    enum: ['all', 'text', 'image', 'video', 'carousel'],
  })
  adType: string

  @ApiProperty({
    description: 'Is need scrap add details',
  })
  scrapeAdDetails: boolean

  @ApiProperty({
    description: 'status of ads to scrape',
    enum: ['all', 'Active', 'Inactive'],
  })
  activeStatus: boolean

  @IsString()
  @IsIn(['all', 'image', 'video'], {
    message: 'mediaType must be one of: all, image, video',
  })
  @ApiProperty({
    description: 'Media type filter for ads',
    example: 'all',
    enum: ['all', 'image', 'video'],
  })
  mediaType: string

  @IsNumber({}, { message: 'count must be a number' })
  @Min(1, { message: 'count must be at least 1' })
  @Max(1000, { message: 'count cannot exceed 1000' })
  @Transform(({ value }) => parseInt(value))
  @ApiProperty({
    description: 'Total number of ads to scrape',
    example: 50,
    minimum: 1,
    maximum: 1000,
  })
  count: number

  @IsOptional()
  @IsNumber({}, { message: 'maxItemsPerKeyword must be a number' })
  @Min(1, { message: 'maxItemsPerKeyword must be at least 1' })
  @Max(100, { message: 'maxItemsPerKeyword cannot exceed 100' })
  @Transform(({ value }) => (value ? parseInt(value) : value))
  @ApiPropertyOptional({
    description: 'Maximum number of ads to scrape per keyword',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  maxItemsPerKeyword?: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: 'Each URL must be a string' })
  @ApiPropertyOptional({
    description: 'Optional array of specific URLs to scrape',
    example: [],
    type: [String],
  })
  urls?: string[]
}
