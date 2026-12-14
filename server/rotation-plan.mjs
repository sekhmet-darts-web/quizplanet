import {completedRotationPreview} from "./rotation.mjs";
import {validReview} from "../js/question-review.js";

// UTC calendar months. Clamp the original day to the last day of the target month.
function eligibleAt(at) {
  if (!Number.isSafeInteger(at) || at < 0) return NaN;
  const date = new Date(at);
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + 7, 0);
  date.setUTCDate(Math.min(day, date.getUTCDate()));
  return date.getTime();
}

function idKey(id) {
  if (typeof id === "string" && id.trim() === id && id) return id;
  if (Number.isSafeInteger(id) && id >= 0) return String(id);
  throw new TypeError("Invalid question id");
}

// Server-side simulation only. Reserve is an explicit editorial selection of
// inactive catalog entries, never the entire archive. No partial plan is usable.
export function planRotation(catalog, reserve, context) {
  const entries = new Map();
  for (const q of catalog) {
    const key = idKey(q.id);
    if (entries.has(key)) throw new Error("Duplicate catalog id");
    if (typeof q.category !== "string" || !q.category.trim() ||
        !Number.isInteger(q.level) || q.level < 1 || q.level > 5) throw new Error("Invalid category or level");
    entries.set(key, q);
  }
  const preview = completedRotationPreview(catalog, context);
  if (!preview) return null;
  const stock = new Map(), seen = new Set();
  for (const id of reserve) {
    const key = idKey(id);
    if (seen.has(key)) throw new Error("Duplicate reserve id");
    seen.add(key);
    const q = entries.get(key);
    if (q?.archived !== true || !validReview(q.review)) continue;
    if (Date.parse(q.review.checkedAt) > context.now) continue;
    // A missing withdrawal date is not evidence that an item is new.
    if (q.withdrawnAt !== null && !(eligibleAt(q.withdrawnAt) <= context.now)) continue;
    const group = JSON.stringify([q.category,q.level]);
    if (!stock.has(group)) stock.set(group, []);
    stock.get(group).push(q.id);
  }

  const shortages = [], changes = [];
  for (const {category,level,candidates} of preview.groups) {
    const available = stock.get(JSON.stringify([category,level])) ?? [];
    if (available.length < candidates.length) {
      shortages.push({category,level,needed:candidates.length,available:available.length,
        missing:candidates.length-available.length});
      continue;
    }
    candidates.forEach(({id,appearances},i)=>{
      changes.push({category,level,remove:id,add:available[i],appearances});
    });
  }
  return {
    from:preview.from, until:preview.until,
    status:shortages.length ? "blocked" : changes.length ? "ready" : "empty",
    shortages, changes:shortages.length ? [] : changes
  };
}
