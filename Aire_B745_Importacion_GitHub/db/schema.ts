import {sqliteTable,text,integer,primaryKey,index,uniqueIndex,blob} from "drizzle-orm/sqlite-core";
export const diaries=sqliteTable('diaries',{uid:text('uid').primaryKey(),body:text('body').notNull(),rev:integer('rev').notNull(),operationId:text('operation_id'),operationHash:text('operation_hash')})
export const notes=sqliteTable('notes',{uid:text('uid').primaryKey(),message:text('message').notNull()})
// One immediate preceding version, not yet the full history planned for B6.3.
export const diaryRecovery=sqliteTable('diary_recovery',{uid:text('uid').primaryKey(),body:text('body').notNull(),rev:integer('rev').notNull()})
export const diaryOperations=sqliteTable('diary_operations',{uid:text('uid').notNull(),operationId:text('operation_id').notNull(),digest:text('digest').notNull(),baseRev:integer('base_rev').notNull(),rev:integer('rev').notNull()},t=>[primaryKey({columns:[t.uid,t.operationId]})])
// B6.3a: immutable snapshots of earlier revisions, plus a protected migration baseline.
export const diaryRevisions=sqliteTable('diary_revisions',{
 uid:text('uid').notNull(),rev:integer('rev').notNull(),body:text('body').notNull(),
 capturedAt:integer('captured_at').notNull(),reason:text('reason').notNull(),
 bodyHash:text('body_hash'),protected:integer('protected').notNull()
},t=>[primaryKey({columns:[t.uid,t.rev]})])

// B6.3b.2. No backfill on deployment. All identities and content scoped to uid.
const tenant=()=>({uid:text('uid').notNull()})
const generation=()=>({...tenant(),gen:text('gen').notNull()})
const entity=()=>({...generation(),kind:text('kind').notNull(),k:text('k').notNull()})
const descriptors=()=>({...entity(),parent:text('parent').notNull(),rank:integer('rank').notNull(),day:text('day'),digest:text('digest').notNull(),body:text('body').notNull(),size:integer('size').notNull(),rev:integer('rev').notNull()})
export const heads=sqliteTable('aire_heads',{uid:text('uid').primaryKey(),gen:text('gen').notNull(),rev:integer('rev').notNull()})
export const generations=sqliteTable('aire_generations',{...generation(),base:integer('base').notNull(),sourceRev:integer('source_rev'),origin:text('origin').notNull(),manifest:text('manifest').notNull(),mapping:text('mapping').notNull(),count:integer('count').notNull(),progress:integer('progress').notNull(),state:text('state').notNull(),mode:text('mode').notNull(),created:integer('created').notNull()},t=>[primaryKey({columns:[t.uid,t.gen]})])
export const commits=sqliteTable('aire_commits',{...generation(),rev:integer('rev').notNull(),op:text('op').notNull(),digest:text('digest').notNull(),reason:text('reason').notNull(),created:integer('created').notNull()},t=>[primaryKey({columns:[t.uid,t.rev]}),uniqueIndex('aire_receipt').on(t.uid,t.op)])
export const current=sqliteTable('aire_current',descriptors(),t=>[primaryKey({columns:[t.uid,t.gen,t.kind,t.k]}),index('aire_by_day').on(t.uid,t.gen,t.kind,t.parent,t.day,t.k),uniqueIndex('aire_by_rank').on(t.uid,t.gen,t.kind,t.parent,t.rank)])
export const versions=sqliteTable('aire_versions',{...descriptors(),removed:integer('removed').notNull()},t=>[primaryKey({columns:[t.uid,t.gen,t.kind,t.k,t.rev]})])
export const refs=sqliteTable('aire_refs',{...entity(),target:text('target').notNull(),dest:text('dest').notNull(),role:text('role').notNull()},t=>[primaryKey({columns:[t.uid,t.gen,t.kind,t.k,t.target,t.dest,t.role]}),index('aire_inverse').on(t.uid,t.gen,t.target,t.dest,t.kind,t.k)])
const payload=()=>({...tenant(),digest:text('digest').notNull()})
export const payloads=sqliteTable('aire_payloads',{...payload(),bytes:integer('bytes').notNull(),parts:integer('parts').notNull()},t=>[primaryKey({columns:[t.uid,t.digest]})])
export const chunks=sqliteTable('aire_chunks',{...payload(),seq:integer('seq').notNull(),data:blob('data').notNull()},t=>[primaryKey({columns:[t.uid,t.digest,t.seq]})])

// B6.3b.4.3: proposal inbox is independent of diary revisions. Decisions are
// append-only, and structured approvals commit with the diary transaction.
export const proposals=sqliteTable('aire_proposals',{uid:text('uid').notNull(),id:text('id').notNull(),gen:text('gen').notNull(),baseRev:integer('base_rev').notNull(),body:text('body').notNull(),digest:text('digest').notNull(),created:integer('created').notNull()},t=>[primaryKey({columns:[t.uid,t.id]}),index('aire_proposal_inbox').on(t.uid,t.created,t.id)])
export const proposalDecisions=sqliteTable('aire_proposal_decisions',{uid:text('uid').notNull(),id:text('id').notNull(),decision:text('decision').notNull(),selection:text('selection').notNull(),digest:text('digest').notNull(),operationId:text('operation_id'),commandDigest:text('command_digest'),rev:integer('rev'),created:integer('created').notNull()},t=>[primaryKey({columns:[t.uid,t.id]})])
