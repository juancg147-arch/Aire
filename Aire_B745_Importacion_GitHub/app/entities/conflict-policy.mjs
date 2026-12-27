// Resolve only existing, reviewed simple records on the same generation.
// Plans, sessions, movements and multi-operation branches require review
// and can be preserved in the archive; no implicit last-writer-wins.
const simple=new Set(['day','activity','exercisePref','methodPref'])
const sameIdentity=(a,b)=>a&&b&&a.kind===b.kind&&a.key===b.key&&a.parent===b.parent&&a.rank===b.rank&&a.payload.date===b.payload.date
export function canKeepLocal(review,entry){
 return !!(review.queue.length===1&&review.queue[0].status==='conflict'&&review.queue[0].command.generation===review.head.generation&&simple.has(entry.kind)&&
  sameIdentity(entry.before,entry.desired)&&sameIdentity(entry.server,entry.desired))
}
