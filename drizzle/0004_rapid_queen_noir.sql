CREATE TABLE `aire_proposal_decisions` (
	`uid` text NOT NULL,
	`id` text NOT NULL,
	`decision` text NOT NULL,
	`selection` text NOT NULL,
	`digest` text NOT NULL,
	`operation_id` text,
	`command_digest` text,
	`rev` integer,
	`created` integer NOT NULL,
	PRIMARY KEY(`uid`, `id`)
);
--> statement-breakpoint
CREATE TABLE `aire_proposals` (
	`uid` text NOT NULL,
	`id` text NOT NULL,
	`gen` text NOT NULL,
	`base_rev` integer NOT NULL,
	`body` text NOT NULL,
	`digest` text NOT NULL,
	`created` integer NOT NULL,
	PRIMARY KEY(`uid`, `id`)
);
--> statement-breakpoint
CREATE INDEX `aire_proposal_inbox` ON `aire_proposals` (`uid`,`created`,`id`);