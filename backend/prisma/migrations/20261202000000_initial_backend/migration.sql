CREATE TABLE `professionals` (
  `id` VARCHAR(191) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `email` VARCHAR(160) NULL,
  `business_name` VARCHAR(120) NULL,
  `address` VARCHAR(255) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `clients` (
  `id` VARCHAR(191) NOT NULL,
  `professional_id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `notes` TEXT NULL,
  `active` BOOLEAN NOT NULL DEFAULT true,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,
  INDEX `clients_professional_id_active_idx` (`professional_id`, `active`),
  PRIMARY KEY (`id`),
  CONSTRAINT `clients_professional_id_fkey` FOREIGN KEY (`professional_id`) REFERENCES `professionals` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `services` (
  `id` VARCHAR(191) NOT NULL,
  `professional_id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category` VARCHAR(80) NULL,
  `duration_minutes` INTEGER NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `active` BOOLEAN NOT NULL DEFAULT true,
  INDEX `services_professional_id_active_idx` (`professional_id`, `active`),
  PRIMARY KEY (`id`),
  CONSTRAINT `services_professional_id_fkey` FOREIGN KEY (`professional_id`) REFERENCES `professionals` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `appointments` (
  `id` VARCHAR(191) NOT NULL,
  `professional_id` VARCHAR(191) NOT NULL,
  `client_id` VARCHAR(191) NOT NULL,
  `service_id` VARCHAR(191) NOT NULL,
  `date` DATE NOT NULL,
  `start_time` VARCHAR(5) NOT NULL,
  `end_time` VARCHAR(5) NOT NULL,
  `duration_minutes` INTEGER NOT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'Confirmado',
  `notes` TEXT NULL,
  `contracted_price` DECIMAL(10,2) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `appointments_professional_id_date_status_idx` (`professional_id`, `date`, `status`),
  INDEX `appointments_client_id_idx` (`client_id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `appointments_professional_id_fkey` FOREIGN KEY (`professional_id`) REFERENCES `professionals` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `appointments_client_id_fkey` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `appointments_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `availabilities` (
  `id` VARCHAR(191) NOT NULL,
  `professional_id` VARCHAR(191) NOT NULL,
  `day_of_week` INTEGER NOT NULL,
  `start_time` VARCHAR(5) NOT NULL,
  `end_time` VARCHAR(5) NOT NULL,
  `break_start` VARCHAR(5) NULL,
  `break_end` VARCHAR(5) NULL,
  UNIQUE INDEX `availabilities_professional_id_day_of_week_key` (`professional_id`, `day_of_week`),
  PRIMARY KEY (`id`),
  CONSTRAINT `availabilities_professional_id_fkey` FOREIGN KEY (`professional_id`) REFERENCES `professionals` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
