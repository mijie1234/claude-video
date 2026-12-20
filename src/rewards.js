// Stars, badges, world unlocking.
import { state } from './state.js';
import { WORLDS } from './data.js';

export function worldDone(i) {
  const w = WORLDS[i];
  return !!w && w.missions.every((m) => state.data.missionStars[m.id] > 0);
}
export function worldUnlocked(i) { return i === 0 || worldDone(i - 1); }
export function worldStars(i) { return WORLDS[i].missions.reduce((a, m) => a + (state.data.missionStars[m.id] || 0), 0); }
export function missionUnlocked(wi, mi) {
  if (!worldUnlocked(wi)) return false;
  return mi === 0 || state.data.missionStars[WORLDS[wi].missions[mi - 1].id] > 0;
}
export function currentWorldIndex() {
  for (let i = 0; i < WORLDS.length; i++) if (!worldDone(i)) return i;
  return WORLDS.length - 1;
}
export function worldsCompleted() { return WORLDS.filter((_, i) => worldDone(i)).length; }
export function missionsCompleted() { return Object.values(state.data.missionStars).filter((s) => s > 0).length; }

/** Check badge conditions and return newly earned badge ids. */
export function checkBadges() {
  const d = state.data;
  const has = new Set(d.badges);
  const earned = [];
  const give = (id, cond) => { if (cond && !has.has(id)) { has.add(id); earned.push(id); } };
  const total = state.totalStars();
  give('firstStar', total >= 1);
  give('abc', d.stats.abcRounds >= 3);
  give('math', d.stats.mathRounds >= 3);
  give('artist', (d.stats.artSaved || 0) >= 1);
  WORLDS.forEach((w, i) => give(w.id, worldDone(i)));
  give('stars50', total >= 50);
  give('super', WORLDS.every((_, i) => worldDone(i)));
  if (earned.length) { d.badges = [...has]; state.save(); }
  return earned;
}

export function awardPractice(kind, stars) {
  const d = state.data;
  d.practiceStars += stars;
  if (kind === 'abc') d.stats.abcRounds++;
  else d.stats.mathRounds++;
  state.save();
  return checkBadges();
}

/** Returns {badges, worldJustCompleted} */
export function awardMission(worldIndex, missionId, stars) {
  const d = state.data;
  const wasDone = worldDone(worldIndex);
  const prev = d.missionStars[missionId] || 0;
  if (!prev) d.stats.missions = (d.stats.missions || 0) + 1;
  d.missionStars[missionId] = Math.max(prev, stars);
  const nowDone = worldDone(worldIndex);
  const worldJustCompleted = !wasDone && nowDone;
  state.save();
  return { badges: checkBadges(), worldJustCompleted };
}
