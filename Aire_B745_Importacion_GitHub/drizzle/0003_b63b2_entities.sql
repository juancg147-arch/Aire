CREATE TABLE `aire_chunks` (
	`uid` text NOT NULL,
	`digest` text NOT NULL,
	`seq` integer NOT NULL,
	`data` blob NOT NULL,
	PRIMARY KEY(`uid`, `digest`, `seq`)
);
--> statement-breakpoint
CREATE TABLE `aire_commits` (
	`uid` text NOT NULL,
	`gen` text NOT NULL,
	`rev` integer NOT NULL,
	`op` text NOT NULL,
	`digest` text NOT NULL,
	`reason` text NOT NULL,
	`created` integer NOT NULL,
	PRIMARY KEY(`uid`, `rev`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `aire_receipt` ON `aire_commits` (`uid`,`op`);--> statement-breakpoint
CREATE TABLE `aire_current` (
	`uid` text NOT NULL,
	`gen` text NOT NULL,
	`kind` text NOT NULL,
	`k` text NOT NULL,
	`parent` text NOT NULL,
	`rank` integer NOT NULL,
	`day` text,
	`digest` text NOT NULL,
	`body` text NOT NULL,
	`size` integer NOT NULL,
	`rev` integer NOT NULL,
	PRIMARY KEY(`uid`, `gen`, `kind`, `k`)
);
--> statement-breakpoint
CREATE INDEX `aire_by_day` ON `aire_current` (`uid`,`gen`,`kind`,`parent`,`day`,`k`);--> statement-breakpoint
CREATE UNIQUE INDEX `aire_by_rank` ON `aire_current` (`uid`,`gen`,`kind`,`parent`,`rank`);--> statement-breakpoint
CREATE TABLE `aire_generations` (
	`uid` text NOT NULL,
	`gen` text NOT NULL,
	`base` integer NOT NULL,
	`source_rev` integer,
	`origin` text NOT NULL,
	`manifest` text NOT NULL,
	`mapping` text NOT NULL,
	`count` integer NOT NULL,
	`progress` integer NOT NULL,
	`state` text NOT NULL,
	`mode` text NOT NULL,
	`created` integer NOT NULL,
	PRIMARY KEY(`uid`, `gen`)
);
--> statement-breakpoint
CREATE TABLE `aire_heads` (
	`uid` text PRIMARY KEY NOT NULL,
	`gen` text NOT NULL,
	`rev` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `aire_payloads` (
	`uid` text NOT NULL,
	`digest` text NOT NULL,
	`bytes` integer NOT NULL,
	`parts` integer NOT NULL,
	PRIMARY KEY(`uid`, `digest`)
);
--> statement-breakpoint
CREATE TABLE `aire_refs` (
	`uid` text NOT NULL,
	`gen` text NOT NULL,
	`kind` text NOT NULL,
	`k` text NOT NULL,
	`target` text NOT NULL,
	`dest` text NOT NULL,
	`role` text NOT NULL,
	PRIMARY KEY(`uid`, `gen`, `kind`, `k`, `target`, `dest`, `role`)
);
--> statement-breakpoint
CREATE INDEX `aire_inverse` ON `aire_refs` (`uid`,`gen`,`target`,`dest`,`kind`,`k`);--> statement-breakpoint
CREATE TABLE `aire_versions` (
	`uid` text NOT NULL,
	`gen` text NOT NULL,
	`kind` text NOT NULL,
	`k` text NOT NULL,
	`parent` text NOT NULL,
	`rank` integer NOT NULL,
	`day` text,
	`digest` text NOT NULL,
	`body` text NOT NULL,
	`size` integer NOT NULL,
	`rev` integer NOT NULL,
	`removed` integer NOT NULL,
	PRIMARY KEY(`uid`, `gen`, `kind`, `k`, `rev`)
);

--> statement-breakpoint
CREATE TRIGGER aire_lock_v1_insert BEFORE INSERT ON diaries
WHEN EXISTS(SELECT 1 FROM aire_heads WHERE uid=NEW.uid)
BEGIN SELECT RAISE(ABORT,'Aire v2 active'); END;
--> statement-breakpoint
CREATE TRIGGER aire_lock_v1_update BEFORE UPDATE ON diaries
WHEN EXISTS(SELECT 1 FROM aire_heads WHERE uid IN (OLD.uid,NEW.uid))
BEGIN SELECT RAISE(ABORT,'Aire v2 active'); END;
--> statement-breakpoint
CREATE TRIGGER aire_lock_v1_delete BEFORE DELETE ON diaries
WHEN EXISTS(SELECT 1 FROM aire_heads WHERE uid=OLD.uid)
BEGIN SELECT RAISE(ABORT,'Aire v2 active'); END;
--> statement-breakpoint
CREATE TRIGGER aire_job_transition BEFORE UPDATE ON aire_generations
WHEN OLD.state!='preparing' OR NEW.state NOT IN ('preparing','sealed')
 OR NEW.progress<OLD.progress OR NEW.progress>OLD.count
 OR (NEW.state='sealed' AND NEW.progress!=OLD.count)
BEGIN SELECT RAISE(ABORT,'Invalid preparation state'); END;
