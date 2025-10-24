-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,
    `password` VARCHAR(191) NULL,
    `role` ENUM('ADMIN', 'USER') NOT NULL DEFAULT 'USER',

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Post` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` VARCHAR(191) NULL,
    `published` BOOLEAN NULL DEFAULT false,
    `authorId` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ad` (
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
    `is_active` BOOLEAN NULL,
    `is_profile_page` BOOLEAN NULL,
    `display_format` VARCHAR(191) NULL,
    `page_categories` TEXT NULL,
    `spend` DOUBLE NULL,
    `url` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Ad_ad_archive_id_key`(`ad_archive_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Post` ADD CONSTRAINT `Post_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
