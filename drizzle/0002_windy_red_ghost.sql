CREATE TABLE `visibility_scans` (
	`id` varchar(32) NOT NULL,
	`user_id` varchar(32),
	`business_id` varchar(32),
	`business_name` varchar(160) NOT NULL,
	`website` varchar(255),
	`city` varchar(120),
	`state` varchar(40),
	`score` int NOT NULL DEFAULT 0,
	`grade` varchar(40) NOT NULL,
	`report` json,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `visibility_scans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `visibility_scans_created_idx` ON `visibility_scans` (`created_at`);