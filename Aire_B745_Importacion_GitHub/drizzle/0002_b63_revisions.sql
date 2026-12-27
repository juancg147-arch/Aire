CREATE TABLE `diary_revisions` (
	`uid` text NOT NULL,
	`rev` integer NOT NULL,
	`body` text NOT NULL,
	`captured_at` integer NOT NULL,
	`reason` text NOT NULL,
	`body_hash` text,
	`protected` integer NOT NULL,
	PRIMARY KEY(`uid`, `rev`)
);
--> statement-breakpoint
-- Preserve exact active bytes before introducing the revision catalogue.
-- No active diary, receipt or previous-revision row is modified.
INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,body_hash,protected)
 SELECT uid,rev,body,unixepoch(),'migration',
   CASE WHEN EXISTS(SELECT 1 FROM diary_operations o WHERE o.uid=diaries.uid AND o.rev=diaries.rev AND o.operation_id=diaries.operation_id AND o.digest=diaries.operation_hash) THEN operation_hash ELSE NULL END,
   1 FROM diaries WHERE rev>0;
--> statement-breakpoint
INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,body_hash,protected)
 SELECT r.uid,r.rev,r.body,unixepoch(),'previous',
   (SELECT o.digest FROM diary_operations o WHERE o.uid=r.uid AND o.rev=r.rev LIMIT 1),0
 FROM diary_recovery r JOIN diaries d ON d.uid=r.uid
 WHERE r.rev>0 AND r.rev<d.rev;
--> statement-breakpoint
-- Capture and prune in the same statement transaction as the CAS and receipt.
-- An unexpectedly different body at an already captured revision aborts.
CREATE TRIGGER diary_revisions_before_change
BEFORE UPDATE OF rev ON diaries
WHEN NEW.rev = OLD.rev + 1
BEGIN
 SELECT CASE WHEN EXISTS(
  SELECT 1 FROM diary_revisions h WHERE h.uid=OLD.uid AND h.rev=OLD.rev AND h.body!=OLD.body
 ) THEN RAISE(ABORT,'Conflicting recovery snapshot') END;
 INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,body_hash,protected)
 VALUES(OLD.uid,OLD.rev,OLD.body,unixepoch(),'automatic',
   CASE WHEN EXISTS(SELECT 1 FROM diary_operations o WHERE o.uid=OLD.uid AND o.rev=OLD.rev AND o.operation_id=OLD.operation_id AND o.digest=OLD.operation_hash) THEN OLD.operation_hash ELSE NULL END,
   0)
 ON CONFLICT(uid,rev) DO NOTHING;
 -- Keep the latest 12 recoverable versions, latest captured revision per UTC
 -- day of the last 14 days, and all protected migration baselines.
 DELETE FROM diary_revisions
 WHERE uid=OLD.uid AND protected=0
 AND rev NOT IN (SELECT rev FROM diary_revisions WHERE uid=OLD.uid ORDER BY rev DESC LIMIT 12)
 AND rev NOT IN (
  SELECT MAX(rev) FROM diary_revisions
  WHERE uid=OLD.uid AND captured_at>=unixepoch('now','start of day','-13 days')
  GROUP BY date(captured_at,'unixepoch')
 );
END;
