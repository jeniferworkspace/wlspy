/*
  Warnings:

  - Made the column `is_active` on table `ad` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `ad` MODIFY `is_active` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `is_active` BOOLEAN NOT NULL DEFAULT true;
