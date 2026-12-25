CREATE TABLE `claim_requests` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`user_id` varchar(32) NOT NULL,
	`channel` enum('EMAIL','PHONE','DOMAIN') NOT NULL,
	`proof_value` varchar(255) NOT NULL,
	`token_hash` varchar(64),
	`token_expires_at` timestamp,
	`attempts` int NOT NULL DEFAULT 0,
	`status` enum('PENDING','VERIFIED','APPROVED','REJECTED','EXPIRED','CANCELLED') NOT NULL DEFAULT 'PENDING',
	`delivery_status` enum('NOT_SENT','SENT','FAILED','NOT_REQUIRED') NOT NULL DEFAULT 'NOT_SENT',
	`proof_verified_at` timestamp,
	`reviewed_at` timestamp,
	`reviewed_by` varchar(32),
	`notes` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `claim_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `google_business_connections` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`connected_by` varchar(32) NOT NULL,
	`status` enum('AUTHORIZED','CONNECTED','ERROR','DISCONNECTED') NOT NULL DEFAULT 'AUTHORIZED',
	`account_resource` varchar(80),
	`account_name` varchar(200),
	`location_resource` varchar(160),
	`location_title` varchar(200),
	`access_token_enc` text NOT NULL,
	`refresh_token_enc` text,
	`token_expires_at` timestamp NOT NULL,
	`scopes` text NOT NULL,
	`last_synced_at` timestamp,
	`sync_error` varchar(500),
	`review_count` int NOT NULL DEFAULT 0,
	`average_rating` decimal(3,2),
	`sync_started_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `google_business_connections_id` PRIMARY KEY(`id`),
	CONSTRAINT `google_connections_business_unique` UNIQUE(`business_id`)
);
--> statement-breakpoint
CREATE TABLE `google_review_cache` (
	`id` varchar(32) NOT NULL,
	`connection_id` varchar(32) NOT NULL,
	`review_resource` varchar(500) NOT NULL,
	`review_id` varchar(200) NOT NULL,
	`payload_enc` text NOT NULL,
	`fetched_at` timestamp NOT NULL DEFAULT (now()),
	`expires_at` timestamp NOT NULL,
	CONSTRAINT `google_review_cache_id` PRIMARY KEY(`id`),
	CONSTRAINT `google_cache_review_unique` UNIQUE(`connection_id`,`review_resource`)
);
--> statement-breakpoint
CREATE INDEX `claims_business_idx` ON `claim_requests` (`business_id`,`status`);--> statement-breakpoint
CREATE INDEX `claims_user_idx` ON `claim_requests` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `claims_token_idx` ON `claim_requests` (`token_hash`);--> statement-breakpoint
CREATE INDEX `google_cache_expiry_idx` ON `google_review_cache` (`expires_at`);