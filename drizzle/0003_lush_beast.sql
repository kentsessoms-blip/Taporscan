CREATE TABLE `competitors` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`name` varchar(160) NOT NULL,
	`website` varchar(255),
	`city` varchar(120),
	`state` varchar(40),
	`notes` text,
	`ratings` json,
	`visibility_score` int,
	`last_checked_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `competitors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`code` varchar(40) NOT NULL,
	`title` varchar(160) NOT NULL,
	`description` varchar(500),
	`discount_type` enum('PERCENT','FIXED') NOT NULL DEFAULT 'PERCENT',
	`discount_value` decimal(10,2) NOT NULL,
	`terms` varchar(500),
	`starts_at` timestamp,
	`ends_at` timestamp,
	`active` boolean NOT NULL DEFAULT true,
	`redemptions` int NOT NULL DEFAULT 0,
	`max_redemptions` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_business_code_unique` UNIQUE(`business_id`,`code`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(190),
	`phone` varchar(40),
	`message` text,
	`source` enum('PROFILE','CONTACT_FORM','QR','CARD','MANUAL') NOT NULL DEFAULT 'PROFILE',
	`status` enum('NEW','CONTACTED','QUALIFIED','WON','CLOSED') NOT NULL DEFAULT 'NEW',
	`consent` boolean NOT NULL DEFAULT false,
	`assigned_to` varchar(32),
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `monthly_reports` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`period` varchar(7) NOT NULL,
	`metrics` json,
	`summary` text,
	`status` enum('DRAFT','GENERATED','SENT') NOT NULL DEFAULT 'GENERATED',
	`generated_at` timestamp NOT NULL DEFAULT (now()),
	`sent_at` timestamp,
	CONSTRAINT `monthly_reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `monthly_reports_business_period_unique` UNIQUE(`business_id`,`period`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32),
	`user_id` varchar(32),
	`channel` enum('EMAIL','SMS','IN_APP') NOT NULL,
	`kind` enum('REVIEW_ALERT','INVITATION','REPORT','LEAD_ALERT') NOT NULL,
	`recipient` varchar(190) NOT NULL,
	`subject` varchar(200),
	`body` text NOT NULL,
	`status` enum('PENDING','SENT','FAILED') NOT NULL DEFAULT 'PENDING',
	`provider` varchar(40),
	`provider_id` varchar(120),
	`error` varchar(500),
	`sent_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_integrations` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`platform` varchar(40) NOT NULL,
	`status` enum('NOT_CONNECTED','PENDING','CONNECTED','ERROR') NOT NULL DEFAULT 'NOT_CONNECTED',
	`account_name` varchar(160),
	`account_url` varchar(500),
	`access_token_enc` text,
	`refresh_token_enc` text,
	`token_expires_at` timestamp,
	`scopes` text,
	`last_synced_at` timestamp,
	`sync_error` varchar(500),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_integrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_integrations_business_platform_unique` UNIQUE(`business_id`,`platform`)
);
--> statement-breakpoint
CREATE TABLE `review_invitations` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`created_by` varchar(32),
	`customer_name` varchar(120) NOT NULL,
	`customer_email` varchar(190),
	`customer_phone` varchar(40),
	`channel` enum('EMAIL','SMS','LINK') NOT NULL DEFAULT 'LINK',
	`status` enum('CREATED','SENT','FAILED','COMPLETED','EXPIRED') NOT NULL DEFAULT 'CREATED',
	`token` varchar(48) NOT NULL,
	`review_id` varchar(32),
	`last_error` varchar(500),
	`sent_at` timestamp,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_invitations_id` PRIMARY KEY(`id`),
	CONSTRAINT `review_invitations_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
ALTER TABLE `businesses` ADD `parent_business_id` varchar(32);--> statement-breakpoint
ALTER TABLE `businesses` ADD `location_label` varchar(100);--> statement-breakpoint
ALTER TABLE `businesses` ADD `is_demo` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `is_demo` boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX `competitors_business_idx` ON `competitors` (`business_id`);--> statement-breakpoint
CREATE INDEX `coupons_business_idx` ON `coupons` (`business_id`);--> statement-breakpoint
CREATE INDEX `leads_business_status_idx` ON `leads` (`business_id`,`status`);--> statement-breakpoint
CREATE INDEX `leads_created_idx` ON `leads` (`created_at`);--> statement-breakpoint
CREATE INDEX `notifications_business_idx` ON `notifications` (`business_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `notifications_status_idx` ON `notifications` (`status`);--> statement-breakpoint
CREATE INDEX `review_invitations_business_idx` ON `review_invitations` (`business_id`,`created_at`);