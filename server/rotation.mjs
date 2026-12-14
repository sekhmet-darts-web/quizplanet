const period = 15 * 86400000;
const compareIds = new Intl.Collator("fr", {numeric:true}).compare;
const validTime = value => Number.isSafeInteger(value) && value >= 0;

// Keep the rolling preview compatible with callers including a launch at "now".
export function rotationPreview(catalog, records, now) {
  if (!validTime(now)) throw new RangeError("Invalid clock");
  return groupedPreview(catalog, records, now - period, now + 1);
}

// Last fully elapsed cycle since first publication, using server timestamps in ms.
// Read only. No replacement is published and no player data is returned.
export function completedRotationPreview(catalog, {publishedAt, now, history, store}) {
  if (!validTime(publishedAt) || !validTime(now)) throw new RangeError("Invalid publication or clock");
  const elapsed = Math.floor((now - publishedAt) / period);
  if (elapsed < 1) return null;
  const until = publishedAt + elapsed * period;
  const from = until - period;
  const records = history.list();
  // Include games spanning the cutoff, even before their results enter history.
  for (const code of store.codes()) {
    const game = store.read(code)?.game;
    if (!game || game.phase === "lobby") continue;
    records.push({
      sessionId:game.sessionId,
      appearances:Object.entries(game.appearances ?? {}).map(([i,at])=>({questionId:game.ids[i],at}))
    });
  }
  return {from, until, groups:groupedPreview(catalog, records, from, until)};
}

function groupedPreview(catalog, records, from, until) {
  const counts = new Map(), seen = new Set();
  for (const record of records) {
    if (typeof record.sessionId !== "string" || !record.sessionId.trim()) continue;
    for (const a of record.appearances ?? []) {
      if (!validTime(a?.at) || a.at < from || a.at >= until) continue;
      if (!Number.isSafeInteger(a.questionId) && typeof a.questionId !== "string") continue;
      const id = String(a.questionId);
      const key = JSON.stringify([record.sessionId,id]);
      if (seen.has(key)) continue;
      seen.add(key);
      counts.set(id,(counts.get(id) ?? 0)+1);
    }
  }

  const groups = new Map(), active = new Set();
  for (const q of catalog) {
    const id = String(q.id);
    if (q.archived || active.has(id)) continue;
    active.add(id);
    const key = JSON.stringify([q.category,q.level]);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(q);
  }
  return [...groups.values()].map(questions=>{
    const {category,level} = questions[0];
    const candidates = questions
      .map(({id})=>({id,appearances:counts.get(String(id)) ?? 0}))
      .filter(q=>q.appearances > 0)
      .sort((a,b)=>b.appearances-a.appearances || compareIds(String(a.id),String(b.id)))
      .slice(0,Math.floor(questions.length/2));
    return {category,level,active:questions.length,candidates};
  });
}
