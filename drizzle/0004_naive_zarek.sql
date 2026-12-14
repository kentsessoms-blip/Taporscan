ALTER TABLE `cities` ADD `country` varchar(80) DEFAULT 'United States' NOT NULL;--> statement-breakpoint
ALTER TABLE `cities` ADD `country_code` varchar(2) DEFAULT 'US' NOT NULL;