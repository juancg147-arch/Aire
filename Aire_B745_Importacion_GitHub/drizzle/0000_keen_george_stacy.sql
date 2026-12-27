CREATE TABLE `diaries` (
	`uid` text PRIMARY KEY NOT NULL,
	`body` text NOT NULL,
	`rev` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notes` (
	`uid` text PRIMARY KEY NOT NULL,
	`message` text NOT NULL
);
