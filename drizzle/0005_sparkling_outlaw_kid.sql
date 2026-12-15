ALTER TABLE `businesses` ADD `lat` decimal(9,6);--> statement-breakpoint
ALTER TABLE `businesses` ADD `lng` decimal(9,6);--> statement-breakpoint
ALTER TABLE `cities` ADD `postal_code` varchar(20);--> statement-breakpoint
ALTER TABLE `cities` ADD `status` enum('PENDING','ACTIVE','REJECTED') DEFAULT 'ACTIVE' NOT NULL;--> statement-breakpoint
CREATE INDEX `businesses_geo_idx` ON `businesses` (`lat`,`lng`);--> statement-breakpoint
CREATE INDEX `cities_status_idx` ON `cities` (`status`);