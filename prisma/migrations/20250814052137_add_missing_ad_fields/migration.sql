-- AlterTable
ALTER TABLE `ad` ADD COLUMN `ad_creation_time` DATETIME(3) NULL,
    ADD COLUMN `ad_format` VARCHAR(191) NULL,
    ADD COLUMN `ad_status` VARCHAR(191) NULL DEFAULT 'active',
    ADD COLUMN `age_range` TEXT NULL,
    ADD COLUMN `behavior_targeting` TEXT NULL,
    ADD COLUMN `bid_strategy` VARCHAR(191) NULL,
    ADD COLUMN `brand_category` VARCHAR(191) NULL,
    ADD COLUMN `business_type` VARCHAR(191) NULL,
    ADD COLUMN `clicks` INTEGER NULL,
    ADD COLUMN `comment_count` INTEGER NULL,
    ADD COLUMN `conversion_rate` DOUBLE NULL,
    ADD COLUMN `cost_per_engagement` DOUBLE NULL,
    ADD COLUMN `country_code` VARCHAR(10) NULL,
    ADD COLUMN `cpc` DOUBLE NULL,
    ADD COLUMN `cpm` DOUBLE NULL,
    ADD COLUMN `ctr` DOUBLE NULL,
    ADD COLUMN `days_running` INTEGER NULL,
    ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `destination_url` TEXT NULL,
    ADD COLUMN `device_targeting` TEXT NULL,
    ADD COLUMN `domain` VARCHAR(191) NULL,
    ADD COLUMN `engagement_rate` DOUBLE NULL,
    ADD COLUMN `estimated_audience_size` VARCHAR(191) NULL,
    ADD COLUMN `first_seen_date` DATETIME(3) NULL,
    ADD COLUMN `frequency` DOUBLE NULL,
    ADD COLUMN `gender_targeting` TEXT NULL,
    ADD COLUMN `has_carousel` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `has_video` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `headline` TEXT NULL,
    ADD COLUMN `image_count` INTEGER NULL DEFAULT 1,
    ADD COLUMN `images` TEXT NULL,
    ADD COLUMN `industry` VARCHAR(191) NULL,
    ADD COLUMN `interest_targeting` TEXT NULL,
    ADD COLUMN `landing_page_url` TEXT NULL,
    ADD COLUMN `languages` TEXT NULL,
    ADD COLUMN `last_seen_date` DATETIME(3) NULL,
    ADD COLUMN `like_count` INTEGER NULL,
    ADD COLUMN `link_description` TEXT NULL,
    ADD COLUMN `location_targeting` TEXT NULL,
    ADD COLUMN `objective` VARCHAR(191) NULL,
    ADD COLUMN `optimization_goal` VARCHAR(191) NULL,
    ADD COLUMN `placement` TEXT NULL,
    ADD COLUMN `policy_issues` TEXT NULL,
    ADD COLUMN `primary_text` TEXT NULL,
    ADD COLUMN `reach` INTEGER NULL,
    ADD COLUMN `reaction_count` INTEGER NULL,
    ADD COLUMN `region` VARCHAR(191) NULL,
    ADD COLUMN `review_status` VARCHAR(191) NULL,
    ADD COLUMN `scrape_source` VARCHAR(191) NULL DEFAULT 'facebook_ads_library',
    ADD COLUMN `search_terms` TEXT NULL,
    ADD COLUMN `share_count` INTEGER NULL,
    ADD COLUMN `total_engagement` INTEGER NULL,
    ADD COLUMN `video_completion_rate` DOUBLE NULL,
    ADD COLUMN `video_duration` INTEGER NULL,
    ADD COLUMN `video_play_rate` DOUBLE NULL,
    ADD COLUMN `video_thumbnail` TEXT NULL,
    ADD COLUMN `video_url` TEXT NULL,
    ADD COLUMN `website_url` TEXT NULL;

-- CreateTable
CREATE TABLE `Ad12` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ad_archive_id` VARCHAR(191) NOT NULL,
    `page_id` VARCHAR(191) NOT NULL,
    `page_name` VARCHAR(191) NOT NULL,
    `ad_snapshot_url` TEXT NOT NULL,
    `ad_creative_body` TEXT NOT NULL,
    `ad_creative_link_caption` TEXT NULL,
    `ad_creative_link_description` TEXT NULL,
    `ad_creative_link_title` TEXT NULL,
    `ad_delivery_start_time` DATETIME(3) NULL,
    `ad_delivery_stop_time` DATETIME(3) NULL,
    `advertiser_name` VARCHAR(191) NOT NULL,
    `currency` VARCHAR(191) NULL,
    `demographics` TEXT NULL,
    `impressions` INTEGER NULL,
    `region_distribution` TEXT NULL,
    `total` INTEGER NULL,
    `total_active_time` DOUBLE NULL,
    `collation_count` INTEGER NULL,
    `page_like_count` INTEGER NULL,
    `cta_text` TEXT NULL,
    `cta_type` TEXT NULL,
    `caption` TEXT NULL,
    `categories` TEXT NULL,
    `publisher_platform` JSON NULL,
    `disclaimer_label` TEXT NULL,
    `page_profile_uri` VARCHAR(191) NULL,
    `page_profile_picture_url` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `is_profile_page` BOOLEAN NULL,
    `display_format` VARCHAR(191) NULL,
    `page_categories` TEXT NULL,
    `spend` DOUBLE NULL,
    `url` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Ad12_ad_archive_id_key`(`ad_archive_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Ad_page_id_idx` ON `Ad`(`page_id`);

-- CreateIndex
CREATE INDEX `Ad_advertiser_name_idx` ON `Ad`(`advertiser_name`);

-- CreateIndex
CREATE INDEX `Ad_country_code_idx` ON `Ad`(`country_code`);

-- CreateIndex
CREATE INDEX `Ad_ad_delivery_start_time_idx` ON `Ad`(`ad_delivery_start_time`);

-- CreateIndex
CREATE INDEX `Ad_ad_delivery_stop_time_idx` ON `Ad`(`ad_delivery_stop_time`);

-- CreateIndex
CREATE INDEX `Ad_is_active_idx` ON `Ad`(`is_active`);

-- CreateIndex
CREATE INDEX `Ad_has_video_idx` ON `Ad`(`has_video`);

-- CreateIndex
CREATE INDEX `Ad_spend_idx` ON `Ad`(`spend`);

-- CreateIndex
CREATE INDEX `Ad_impressions_idx` ON `Ad`(`impressions`);

-- CreateIndex
CREATE INDEX `Ad_createdAt_idx` ON `Ad`(`createdAt`);

-- CreateIndex
CREATE INDEX `Ad_first_seen_date_idx` ON `Ad`(`first_seen_date`);

-- CreateIndex
CREATE INDEX `Ad_last_seen_date_idx` ON `Ad`(`last_seen_date`);
