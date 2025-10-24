/*
  Warnings:

  - You are about to drop the `ad12` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE `ad12`;

-- CreateTable
CREATE TABLE `saved_ad` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `ad_id` INTEGER NOT NULL,
    `saved_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `saved_ad_user_id_idx`(`user_id`),
    INDEX `saved_ad_ad_id_idx`(`ad_id`),
    INDEX `saved_ad_saved_at_idx`(`saved_at`),
    UNIQUE INDEX `saved_ad_user_id_ad_id_key`(`user_id`, `ad_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `saved_ad` ADD CONSTRAINT `saved_ad_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saved_ad` ADD CONSTRAINT `saved_ad_ad_id_fkey` FOREIGN KEY (`ad_id`) REFERENCES `ad`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_ad_archive_id_key` TO `ad_ad_archive_id_key`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_ad_delivery_start_time_idx` TO `ad_ad_delivery_start_time_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_ad_delivery_stop_time_idx` TO `ad_ad_delivery_stop_time_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_advertiser_name_idx` TO `ad_advertiser_name_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_country_code_idx` TO `ad_country_code_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_createdAt_idx` TO `ad_createdAt_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_first_seen_date_idx` TO `ad_first_seen_date_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_has_video_idx` TO `ad_has_video_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_impressions_idx` TO `ad_impressions_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_is_active_idx` TO `ad_is_active_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_last_seen_date_idx` TO `ad_last_seen_date_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_page_id_idx` TO `ad_page_id_idx`;

-- RenameIndex
ALTER TABLE `ad` RENAME INDEX `Ad_spend_idx` TO `ad_spend_idx`;
