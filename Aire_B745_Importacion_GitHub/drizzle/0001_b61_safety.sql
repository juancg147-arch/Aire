CREATE TABLE `diary_operations` (
	`uid` text NOT NULL,
	`operation_id` text NOT NULL,
	`digest` text NOT NULL,
	`base_rev` integer NOT NULL,
	`rev` integer NOT NULL,
	PRIMARY KEY(`uid`, `operation_id`)
);
--> statement-breakpoint
CREATE TABLE `diary_recovery` (
	`uid` text PRIMARY KEY NOT NULL,
	`body` text NOT NULL,
	`rev` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `diaries` ADD `operation_id` text;--> statement-breakpoint
ALTER TABLE `diaries` ADD `operation_hash` text;
--> statement-breakpoint
-- Preserve the immediately preceding diary in the SAME statement transaction.
CREATE TRIGGER diary_recovery_before_change
BEFORE UPDATE OF rev ON diaries
WHEN NEW.rev = OLD.rev + 1
BEGIN
 INSERT INTO diary_recovery(uid, body, rev) VALUES(OLD.uid, OLD.body, OLD.rev)
 ON CONFLICT(uid) DO UPDATE SET body=excluded.body, rev=excluded.rev;
END;
--> statement-breakpoint
CREATE TRIGGER diary_receipt_create
AFTER INSERT ON diaries
WHEN NEW.operation_id IS NOT NULL
BEGIN
 INSERT INTO diary_operations(uid,operation_id,digest,base_rev,rev)
 VALUES(NEW.uid,NEW.operation_id,NEW.operation_hash,NEW.rev-1,NEW.rev);
END;
--> statement-breakpoint
CREATE TRIGGER diary_receipt_update
AFTER UPDATE OF rev ON diaries
WHEN NEW.rev = OLD.rev + 1 AND NEW.operation_id IS NOT NULL
BEGIN
 INSERT INTO diary_operations(uid,operation_id,digest,base_rev,rev)
 VALUES(NEW.uid,NEW.operation_id,NEW.operation_hash,NEW.rev-1,NEW.rev);
 -- The CAS still rejects old replays after the retention window.
 DELETE FROM diary_operations WHERE uid=NEW.uid AND rev<=NEW.rev-256;
END;
