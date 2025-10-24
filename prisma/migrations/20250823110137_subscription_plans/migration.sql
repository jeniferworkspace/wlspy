/*
  Warnings:

  - You are about to drop the column `is_popular` on the `subscription_plans` table. All the data in the column will be lost.
  - You are about to drop the column `original_price` on the `subscription_plans` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `subscription_plans` table. All the data in the column will be lost.
  - The values [MONTHLY,QUARTERLY,ANNUAL,WEEKLY,LIFETIME] on the enum `subscription_plans_billing_cycle` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `subscription_plans` DROP COLUMN `is_popular`,
    DROP COLUMN `original_price`,
    DROP COLUMN `type`,
    ADD COLUMN `currency_code` VARCHAR(191) NOT NULL DEFAULT 'jk',
    ADD COLUMN `plan_type` ENUM('normal', 'special_offer', 'most_chosen') NOT NULL DEFAULT 'normal',
    MODIFY `billing_cycle` ENUM('days', 'monthly', 'quarterly', 'annual') NOT NULL;
