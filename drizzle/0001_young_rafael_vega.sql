CREATE TABLE `review_clicks` (
	`id` varchar(32) NOT NULL,
	`business_id` varchar(32) NOT NULL,
	`platform` varchar(60) NOT NULL,
	`source` varchar(40) NOT NULL DEFAULT 'PROFILE',
	`user_id` varchar(32),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_clicks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `review_clicks_business_idx` ON `review_clicks` (`business_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `review_clicks_platform_idx` ON `review_clicks` (`platform`);