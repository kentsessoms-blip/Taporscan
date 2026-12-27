CREATE TABLE `review_alerts` (
  `id` varchar(32) NOT NULL,
  `review_id` varchar(32) NOT NULL,
  `business_id` varchar(32) NOT NULL,
  `priority` enum('CRITICAL','URGENT','NORMAL') NOT NULL,
  `topic` varchar(24) NOT NULL,
  `summary` text,
  `draft` text,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  PRIMARY KEY (`id`),
  UNIQUE KEY `review_alert_once` (`review_id`),
  KEY `review_alert_business` (`business_id`,`created_at`)
);
--> statement-breakpoint
ALTER TABLE `business_members` ADD `alert_phone` varchar(16), ADD `alert_consent_at` timestamp NULL;
