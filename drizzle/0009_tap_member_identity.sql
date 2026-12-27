CREATE TABLE `tap_member_ids` (
  `user_id` varchar(32) NOT NULL,
  `member_id` varchar(35) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `tap_member_ids_user_id` PRIMARY KEY(`user_id`),
  CONSTRAINT `tap_member_ids_member_unique` UNIQUE(`member_id`)
);
--> statement-breakpoint
CREATE TABLE `scan_tag_activations` (
  `tag_id` varchar(32) NOT NULL,
  `state` enum('PENDING','CLAIMED','LOST') NOT NULL,
  `secret_hash` varchar(64),
  `claimed_by` varchar(32),
  `claimed_at` timestamp NULL,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `scan_tag_activations_tag_id` PRIMARY KEY(`tag_id`)
);
