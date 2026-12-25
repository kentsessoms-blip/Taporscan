CREATE TABLE `claim_business_locks` (
	`business_id` varchar(32) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `claim_business_locks_business_id` PRIMARY KEY(`business_id`)
);
