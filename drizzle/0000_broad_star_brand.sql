CREATE TABLE `ad_campaigns` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`name` varchar(160) NOT NULL,
	`headline` varchar(180) NOT NULL,
	`body` varchar(400) NOT NULL,
	`image_url` varchar(500),
	`cta_url` varchar(500) NOT NULL,
	`budget_cents` int NOT NULL DEFAULT 0,
	`spent_cents` int NOT NULL DEFAULT 0,
	`starts_at` timestamp,
	`ends_at` timestamp,
	`status` enum('DRAFT','ACTIVE','PAUSED','ENDED') NOT NULL DEFAULT 'DRAFT',
	`impressions` int NOT NULL DEFAULT 0,
	`clicks` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ad_campaigns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ad_events` (
	`id` varchar(32) NOT NULL,
	`campaign_id` varchar(32) NOT NULL,
	`type` enum('IMPRESSION','CLICK') NOT NULL,
	`session_id` varchar(64),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ad_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ai_searches` (
	`id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`query` text NOT NULL,
	`answer` text,
	`filters` json,
	`business_ids` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ai_searches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`action` varchar(80) NOT NULL,
	`entity` varchar(60) NOT NULL,
	`entity_id` varchar(32),
	`details` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `business_members` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`user_id` varchar(32) NOT NULL,
	`role` enum('OWNER','STAFF') NOT NULL DEFAULT 'OWNER',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `business_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `business_members_unique` UNIQUE(`business_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `business_views` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`session_id` varchar(64),
	`source` varchar(40) NOT NULL DEFAULT 'direct',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `business_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `businesses` (
	`id` varchar(32) NOT NULL,
	`slug` varchar(190) NOT NULL,
	`name` varchar(160) NOT NULL,
	`tagline` varchar(220),
	`description` text,
	`category_id` varchar(32) NOT NULL,
	`city_id` varchar(32) NOT NULL,
	`address` varchar(255) NOT NULL,
	`postal_code` varchar(20),
	`phone` varchar(40),
	`email` varchar(190),
	`website` varchar(255),
	`booking_url` varchar(255),
	`logo_url` varchar(500),
	`cover_url` varchar(500),
	`gallery` json,
	`hours` json,
	`services` json,
	`social_links` json,
	`directory_links` json,
	`license_number` varchar(80),
	`license_type` varchar(80),
	`license_state` varchar(40),
	`insurance_carrier` varchar(120),
	`insurance_expiry` date,
	`years_in_business` int,
	`employees` varchar(40),
	`service_area` varchar(255),
	`verified` boolean NOT NULL DEFAULT false,
	`verification_level` enum('NONE','BASIC','LICENSED','INSURED','FULL') NOT NULL DEFAULT 'NONE',
	`status` enum('DRAFT','PENDING','ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
	`plan` enum('FREE','PRO','BUSINESS') NOT NULL DEFAULT 'FREE',
	`stripe_customer_id` varchar(120),
	`stripe_subscription_id` varchar(120),
	`subscription_status` varchar(40),
	`featured` boolean NOT NULL DEFAULT false,
	`rating_avg` decimal(2,1) NOT NULL DEFAULT '0.0',
	`review_count` int NOT NULL DEFAULT 0,
	`tap_score` int NOT NULL DEFAULT 0,
	`response_rate` int NOT NULL DEFAULT 0,
	`avg_response_hours` int,
	`views` int NOT NULL DEFAULT 0,
	`claimed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `businesses_id` PRIMARY KEY(`id`),
	CONSTRAINT `businesses_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` varchar(32) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text,
	`icon` varchar(60) NOT NULL DEFAULT 'Building2',
	`image_url` varchar(500),
	`featured` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `cities` (
	`id` varchar(32) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`name` varchar(120) NOT NULL,
	`state` varchar(80) NOT NULL,
	`state_code` varchar(4) NOT NULL,
	`description` text,
	`image_url` varchar(500),
	`lat` decimal(9,6),
	`lng` decimal(9,6),
	`featured` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cities_id` PRIMARY KEY(`id`),
	CONSTRAINT `cities_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `digital_cards` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`slug` varchar(190) NOT NULL,
	`headline` varchar(180),
	`bio` text,
	`phone` varchar(40),
	`email` varchar(190),
	`website` varchar(255),
	`social_links` json,
	`theme` varchar(30) NOT NULL DEFAULT 'blue',
	`views` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `digital_cards_id` PRIMARY KEY(`id`),
	CONSTRAINT `digital_cards_business_unique` UNIQUE(`business_id`),
	CONSTRAINT `digital_cards_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32),
	`user_id` varchar(32),
	`key` varchar(255) NOT NULL,
	`url` varchar(500) NOT NULL,
	`mime` varchar(80) NOT NULL,
	`size` int NOT NULL,
	`width` int,
	`height` int,
	`alt` varchar(200),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` varchar(32) NOT NULL,
	`order_id` varchar(32) NOT NULL,
	`product_id` varchar(32),
	`product_name` varchar(160) NOT NULL,
	`quantity` int NOT NULL,
	`unit_price_cents` int NOT NULL,
	`variant` varchar(80),
	CONSTRAINT `order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`email` varchar(190) NOT NULL,
	`name` varchar(120) NOT NULL,
	`status` enum('PENDING','PAID','SHIPPED','CANCELLED') NOT NULL DEFAULT 'PENDING',
	`total_cents` int NOT NULL,
	`stripe_session_id` varchar(120),
	`shipping_address` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`business_id` varchar(32),
	`kind` enum('SUBSCRIPTION','AD','MERCH') NOT NULL,
	`stripe_session_id` varchar(120),
	`stripe_payment_intent_id` varchar(120),
	`stripe_subscription_id` varchar(120),
	`amount_cents` int NOT NULL DEFAULT 0,
	`currency` varchar(8) NOT NULL DEFAULT 'usd',
	`status` varchar(40) NOT NULL DEFAULT 'pending',
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` varchar(32) NOT NULL,
	`slug` varchar(160) NOT NULL,
	`name` varchar(160) NOT NULL,
	`description` text,
	`price_cents` int NOT NULL,
	`image_url` varchar(500),
	`category` enum('APPAREL','ACCESSORIES','SIGNAGE','CARDS') NOT NULL DEFAULT 'APPAREL',
	`variants` json,
	`inventory` int NOT NULL DEFAULT 100,
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `review_helpful` (
	`id` varchar(32) NOT NULL,
	`review_id` varchar(32) NOT NULL,
	`user_id` varchar(32) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_helpful_id` PRIMARY KEY(`id`),
	CONSTRAINT `review_helpful_unique` UNIQUE(`review_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `review_reports` (
	`id` varchar(32) NOT NULL,
	`review_id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`reason` varchar(80) NOT NULL,
	`details` text,
	`status` enum('OPEN','RESOLVED','DISMISSED') NOT NULL DEFAULT 'OPEN',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `review_responses` (
	`id` varchar(32) NOT NULL,
	`review_id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`body` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `review_responses_id` PRIMARY KEY(`id`),
	CONSTRAINT `review_responses_review_unique` UNIQUE(`review_id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`author_name` varchar(120) NOT NULL,
	`author_email` varchar(190),
	`rating` tinyint NOT NULL,
	`title` varchar(180),
	`body` text NOT NULL,
	`photos` json,
	`job_type` varchar(80),
	`source` enum('TAPORSCAN','GOOGLE','YELP','FACEBOOK','BING') NOT NULL DEFAULT 'TAPORSCAN',
	`source_url` varchar(500),
	`verified_visit` boolean NOT NULL DEFAULT false,
	`visited_at` date,
	`status` enum('PUBLISHED','PENDING','HIDDEN','REMOVED') NOT NULL DEFAULT 'PUBLISHED',
	`helpful_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`),
	CONSTRAINT `reviews_business_user_unique` UNIQUE(`business_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `scan_events` (
	`id` varchar(32) NOT NULL,
	`tag_id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`session_id` varchar(64),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scan_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scan_tags` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`label` varchar(120) NOT NULL,
	`type` enum('QR','NFC') NOT NULL DEFAULT 'QR',
	`code` varchar(24) NOT NULL,
	`destination` enum('PROFILE','REVIEW','CARD') NOT NULL DEFAULT 'PROFILE',
	`scans` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scan_tags_id` PRIMARY KEY(`id`),
	CONSTRAINT `scan_tags_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` varchar(80) NOT NULL,
	`value` text NOT NULL,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `stripe_events` (
	`id` varchar(120) NOT NULL,
	`type` varchar(120) NOT NULL,
	`processed_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stripe_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tap_score_snapshots` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`score` int NOT NULL,
	`breakdown` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tap_score_snapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(190) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`role` enum('USER','ADMIN') NOT NULL DEFAULT 'USER',
	`avatar_url` varchar(500),
	`status` enum('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification_records` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`type` enum('IDENTITY','LICENSE','INSURANCE','ADDRESS','EMAIL','PHONE') NOT NULL,
	`status` enum('PENDING','VERIFIED','REJECTED','EXPIRED') NOT NULL DEFAULT 'PENDING',
	`evidence_url` varchar(500),
	`reference_number` varchar(120),
	`issuer` varchar(160),
	`issued_at` date,
	`expires_at` date,
	`verified_at` timestamp,
	`verified_by` varchar(32),
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `verification_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `ad_campaigns_business_idx` ON `ad_campaigns` (`business_id`);--> statement-breakpoint
CREATE INDEX `ad_events_campaign_idx` ON `ad_events` (`campaign_id`,`type`);--> statement-breakpoint
CREATE INDEX `ai_searches_created_idx` ON `ai_searches` (`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_created_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `business_members_user_idx` ON `business_members` (`user_id`);--> statement-breakpoint
CREATE INDEX `business_views_business_idx` ON `business_views` (`business_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `businesses_category_idx` ON `businesses` (`category_id`);--> statement-breakpoint
CREATE INDEX `businesses_city_idx` ON `businesses` (`city_id`);--> statement-breakpoint
CREATE INDEX `businesses_status_idx` ON `businesses` (`status`);--> statement-breakpoint
CREATE INDEX `businesses_rating_idx` ON `businesses` (`rating_avg`);--> statement-breakpoint
CREATE INDEX `media_business_idx` ON `media` (`business_id`);--> statement-breakpoint
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `orders_user_idx` ON `orders` (`user_id`);--> statement-breakpoint
CREATE INDEX `payments_business_idx` ON `payments` (`business_id`);--> statement-breakpoint
CREATE INDEX `review_reports_status_idx` ON `review_reports` (`status`);--> statement-breakpoint
CREATE INDEX `review_responses_business_idx` ON `review_responses` (`business_id`);--> statement-breakpoint
CREATE INDEX `reviews_business_status_idx` ON `reviews` (`business_id`,`status`);--> statement-breakpoint
CREATE INDEX `reviews_created_idx` ON `reviews` (`created_at`);--> statement-breakpoint
CREATE INDEX `scan_events_business_idx` ON `scan_events` (`business_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `scan_tags_business_idx` ON `scan_tags` (`business_id`);--> statement-breakpoint
CREATE INDEX `tap_score_business_idx` ON `tap_score_snapshots` (`business_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `verification_business_idx` ON `verification_records` (`business_id`);--> statement-breakpoint
CREATE INDEX `verification_status_idx` ON `verification_records` (`status`);