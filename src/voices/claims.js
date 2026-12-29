// What there is to say. Each topic names the pools it may use, who says it, who may hear it, and why the speaker can know it.
// Only reads the world. truth and how never leave this folder.
import { isKin } from './say.js';
import { ROWS } from './lines/small.js';
const alive = p => !p.dead && !p.gone;
const at = (w, id) => w.people[id];
const warm = (p, id) => p.ties[id]?.warmth ?? 0;

// Who may hear it. Gives a score, or null if this person is the wrong one.
export const EAR = {
  home: (s, q) => q.household === s.household ? 1 + warm(s, q.id) : null,
  close: (s, q) => q.household === s.household || warm(s, q.id) > 0.25 ? 1 + warm(s, q.id) : null,
  any: (s, q) => 0.6 + warm(s, q.id) * 0.5 + (q.block === s.block ? 0.2 : 0),
  stranger: (s, q) => q.household !== s.household && q.t.age > 12 ? 0.6 : null,
  police: (s, q) => q.post === 'police' ? 1 : null,
  post: (s, q) => q.post && q.post === s.post ? 1 : null,
  faction: (s, q) => s.faction && q.faction === s.faction ? 1 : null,
  child: (s, q) => q.t.age < 14 ? 1 + warm(s, q.id) : null,
};
const DIAL = ['scale', 'dispenser', 'gauge', 'feeder'];
// Talk about what is in the cupboard is had at home.
const INDOORS = new Set(['theft.home', 'theft.medicine.home', 'hoard', 'hoard.home', 'pawn.home', 'pawn.told', 'scavenge.home', 'going-without', 'amends.found', 'birth']);
const thing = e => { const m = /(?:sale of|parting with) (.+)$/.exec(e.label ?? ''); if (!m) return undefined; const t = m[1]; return /^(his|her) /.test(t) ? t.replace(/^(his|her) (father|mother)'s/, "my $2's").replace(/^(his|her) /, 'my ') : /'s /.test(t) ? undefined : t; };

const it = t => ({ thing: t, it: /[^s]s$/.test(t) ? 'them' : 'it' });

// What somebody is supposed to have done, in the words of the stairs.
const ABOUT = { theft: e => e.medicine ? 'the missing medicine' : 'the bread', hoard: () => 'the food under the floor', falsify: () => 'the harvest books', 'crooked-book': () => 'the harvest books', escape: () => 'the fence', strike: () => 'the strike', press: () => 'the guard on the press', 'light-crate': () => 'the short crate', join: () => 'the meetings', 'fac-meeting': () => 'the meetings', 'false-report': () => 'lying to the police', shield: () => 'lying to the police', testify: () => 'lying to the police', sicknote: () => 'a sick note', attack: () => 'the beating', sabotage: () => 'the turbine', writing: () => 'the writing on the wall', papers: () => 'false papers', speak: () => 'the shouting in the queue', outburst: () => 'the shouting', blackmail: () => 'the threats', silence: () => 'the broken scale', 'fac-move': e => e.move === 'levy-hold' ? 'the crates that stayed' : null, requisition: () => null };
const deed = e => (e && ABOUT[e.type]?.(e)) || undefined;
// The deed behind a report, or behind an arrest nobody reported.
function behind(w, e, who) { const src = e.source !== undefined ? w.ev[e.source] : null; if (src?.type === 'inform') return src.invented ? undefined : behind(w, src, who); if (src) return deed(src);
  for (const id of [...e.causes ?? []].reverse()) { const c = w.ev[id]; if (c && c.actor === who && deed(c)) return deed(c); } return undefined; }

// The world around one event, as the handlers below see it.
function around(w, e) {
  const all = w.people.filter(alive), P = id => at(w, id), out = [];
  const add = (keys, s, to, o = {}) => { if (s === undefined || s === null) return; const p = P(s); if (!p) return; out.push({ in: INDOORS.has([].concat(keys)[0]) ? /^home/ : undefined, keys: [].concat(keys), s, to, ev: e.id, w: 2, how: 'did', truth: 'true', from: 0, days: 0, ...o }); };
  const house = id => all.filter(q => q.id !== id && q.household === P(id).household).map(q => q.id);
  const family = id => all.filter(q => q.id !== id && (isKin(q, id) || q.household === P(id).household) && q.t.age > 5).map(q => q.id);
  // A few who live or work near, and are not family: for news that everybody has.
  const near = (id, r, n = 3) => { const f = new Set(family(id)), p = P(id); return all.filter(q => q.id !== id && !f.has(q.id) && !q.held && q.t.age > 14 && (q.block === p.block || q.post === p.post || q.ties[id])).map(q => [r() + (warm(q, id) > 0 ? 0.3 : 0), q.id]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); };
  const guards = all.filter(q => q.post === 'police' && !q.held).map(q => q.id);
  const some = (r, n, f = () => true) => all.filter(q => !q.held && q.t.age > 12 && f(q)).map(q => [r(), q.id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  return { w, e, P, add, house, family, near, guards, some, out, a: e.actor, t: e.target, x: e.about };
}

const DIALS = { scale: 'scale', dispenser: 'pill machine', gauge: 'pressure gauge', feeder: 'field feeder' };
const NEXT = { from: 1, days: 1 }, PUBLIC = { how: 'public', from: 1, days: 2 };
const HANDLE = {
  failing: (c, r) => { const { t, e, add, family, w } = c, x = c.P(t); add('failing.self', t, 'home', { w: 2.2, days: 3, bed: true, truth: 'lie' }); if (x.held) return; for (const i of family(t).filter(i => c.P(i).t.age > 12).slice(0, 2)) add([`failing.${e.how}`, 'failing'], i, 'close', { w: 2.4 - (e.how === 'worn' ? 0.4 : 0), from: 0, days: 4, x: t, how: 'kin', front: true }); },
  armband: (c, r) => { c.add('armband', c.t, 'home', { w: 2.8, days: 3 }); for (const i of c.near(c.t, r, 2)) c.add('armband.seen', i, 'any', { ...NEXT, days: 5, w: 2.3, x: c.t, how: 'sees' }); },
  reprimand: c => { c.add('reprimand', c.t, 'home', { w: 2.3, days: 2 }); if (c.a !== undefined && c.a !== c.t) c.add('reprimand.boss', c.a, c.t, { w: 2.3, days: 1 }); },
  confession: c => { const src = c.w.ev[c.e.source], k = src?.type === 'inform' && (src.about ?? src.target) === c.t ? 'confession.told' : src?.type === 'theft' && src.target === c.t ? 'confession.bread' : null; if (!k) return; c.add(k, c.a, c.t, { w: 3.6, days: 1 }); c.add('confession.heard', c.t, c.a, { w: 2.5, from: 1, days: 3 }); },
  wish: c => c.add('wish', c.a, 'home', { w: 1.9, days: 6 }),
  theft: (c, r) => { const { a, t, e, add, house, w } = c, med = e.medicine;
    if (e.writeoff) add('writeoff.told', a, e.about, { w: 2.6 });
    add(med ? ['theft.medicine.home'] : ['theft.home'], a, 'home', { w: 2.4, days: 1, x: house(a).filter(i => at(w, i).t.age > 9 && at(w, i).t.scruple > 0.5)[0], secret: true });
    if (r() < 0.55) { const o = w.people.find(q => alive(q) && q.post === 'depot' && q.id !== a); add('theft.lie', a, (s, q) => q.post === 'police' || q.post === 'depot' ? 1 : 0.4, { ...NEXT, w: 2.1, truth: 'lie', x: o?.id }); }
    const room = med ? 'clinic' : 'depot', out = w.people.filter(q => alive(q) && q.post === room && q.id !== a);
    if (e.type === 'theft' && !t && out[0]) add(med ? 'theft.medicine.missed' : 'theft.missed', out[Math.floor(r() * out.length)].id, 'post', { ...NEXT, w: 2, how: 'sees', cd: 3, place: room, x: med ? w.people.find(q => alive(q) && q.s.illness > 0.4)?.id : undefined }); },
  hoard: (c, r) => { c.add('hoard', c.a, 'home', { cd: 2, w: 2.1, days: 1, secret: true }); for (const i of c.house(c.a)) c.add('hoard.home', i, c.a, { ...NEXT, w: 1.8, how: 'sees', cd: 3 }); if (r() < 0.3) c.add('hoard.lie', c.a, 'stranger', { ...NEXT, days: 2, w: 2, truth: 'lie' }); },
  scavenge: c => { c.add('scavenge', c.a, 'home', { w: 2.2, days: 2, cd: 2 }); for (const i of c.house(c.a)) c.add('scavenge.home', i, c.a, { days: 1, w: 1.8, how: 'sees', cd: 3 }); },
  gift: c => { c.add('gift', c.a, c.t, { w: 2.2 }); c.add('gift.to', c.t, c.a, { w: 2.1 }); },
  loan: c => { c.add('loan', c.a, c.t, { w: 2 }); c.add('loan.ask', c.t, c.a, { w: 2.1 }); c.add('owes.after', c.a, c.t, { from: 4, days: 8, w: 2.2 }); },
  refusal: c => { c.add('refusal', c.a, c.t, { w: 2.2, slots: { n: c.house(c.a).length + 1 }, truth: c.P(c.a).stash > 0.6 ? 'lie' : 'true' }); c.add('refused.after', c.t, 'close', { ...NEXT, w: 2, x: c.a }); },
  brokenword: c => c.add('owes.after', c.t, c.a, { w: 2.2, days: 3 }),
  pawn: c => { const th = thing(c.e); if (!th) return; c.add('pawn', c.a, c.t, { w: 2.4, slots: it(th) }); c.add('pawn.home', c.house(c.a).find(i => c.P(i).t.age > 12), c.a, { ...NEXT, how: 'sees', w: 2.2, slots: it(th) }); c.add('pawn.told', c.a, 'home', { days: 1, w: 2.1, slots: it(th) }); },
  sale: c => { const th = thing(c.e); if (th && c.t === undefined) c.add('pawn', c.a, 'stranger', { w: 2.2, days: 1, slots: it(th) }); },
  childbread: c => { c.add('childbread', c.a, c.t, { w: 2.6 }); c.add('childbread.ask', c.t, c.a, { days: 1, w: 2.6 }); if (c.t !== undefined) c.add('childbread.after', c.t, 'close', { ...NEXT, w: 1.9, x: c.a, slots: { kid: c.P(c.a).name } }); },
  'going-without': c => c.add('going-without', c.a, c.t, { w: 2.1, truth: 'lie' }),
  favour: c => c.add('favour', c.a, 'home', { w: 1.8 }),
  ladle: c => { c.add('ladle', c.t, c.a, { w: 2, y: c.e.favoured }); c.add('ladle.cook', c.a, c.e.favoured, { w: 2.2 }); },
  inform: (c, r) => { const { a, t, x, e, add, guards, w } = c, about = x ?? t; if (about === undefined || about === a) return; const lie = e.invented || (e.wrong ? 'mistaken' : false);
    const why = e.claims?.find(c => c.act === 'accuse' && c.by === a)?.why, what = lie === true ? undefined : behind(w, e, about); add(what && r() < 0.6 ? ['inform.about', 'inform'] : lie === true ? ['inform.invented', 'inform'] : why && r() < 0.6 ? [`inform.${why}`, 'inform'] : ['inform'], a, 'police', { in: /^(?!queue)/, w: 3, days: 1, x: about, truth: lie === true ? 'lie' : lie || 'true', secret: true, slots: { why: what } });
    if (guards.length > 1) add('inform.police', guards.filter(g => g !== a && !c.family(about).includes(g))[Math.floor(r() * guards.length)] ?? undefined, 'police', { ...NEXT, w: 1.9, x: about, cd: 2, how: 'office' }); },
  arrest: (c, r) => { const { t, P, add, family, near, guards, w, e } = c, T = P(t), fam = family(t), src = e.source !== undefined ? w.ev[e.source] : null;
    for (const g of guards) add('arrest.police', g, t, { w: 3.4, front: true, how: 'office' }); add('arrest.taken', t, 'any', { w: 3.3, x: fam.find(i => P(i).t.age > 12), front: true, last: true });
    for (const i of fam) add('arrest.kin', i, i % 2 ? 'close' : 'any', { from: 0, days: 2, w: 3.6 + 0.5 * warm(P(i), t), x: t, how: 'kin' });
    const what = behind(w, e, t), again = w.ev.some(q => q.type === 'arrest' && q.target === t && q.id < e.id);
    for (const i of [...fam, ...near(t, r, 2)]) { add(what ? 'arrest.why' : 'arrest.why.none', i, 'any', { days: 3, w: fam.includes(i) ? 3.2 : 2.8, x: t, how: 'public', slots: { why: what } }); if (again) add('arrest.again', i, 'any', { days: 2, w: 3.5, x: t, how: 'public' }); }
    const n = w.people.filter(q => q.held && q.block === T.block).length;
    for (const i of near(t, r)) add('arrest.heard', i, 'any', { ...PUBLIC, days: 1, w: 2.3, x: t, slots: n > 1 ? { n } : {} });
    if (src && P(src.actor) !== T) { const i = src.actor, sorry = P(i).s.shame > 0.35 && P(i).t.compassion > 0.5; add(sorry ? 'inform.sorry' : 'inform.hypocrite', i, sorry ? 'close' : 'any', { from: 1, days: 3, w: 3, x: t, truth: sorry ? 'true' : 'lie' }); } },
  release: (c, r) => { const { x, add, family, near, P } = c; for (const i of family(x)) add('release', i, x, { days: 2, w: 3, how: 'kin' }); add('released', x, 'close', { days: 3, w: 3.1 }); add('released', x, 'any', { from: 3, days: 4, w: 2.6 });
    for (const i of near(x, r, 2)) add('release.heard', i, 'any', { ...PUBLIC, w: 2.1, x }); },
  questioning: c => { c.add('questioning', c.a, c.t, { w: 3 }); c.add('questioning.after', c.a, 'home', { ...NEXT, w: 2.2 }); for (const i of c.house(c.a)) c.add('questioning.home', i, c.a, { ...NEXT, w: 2.3, how: 'sees' }); },
  shield: c => { const x = c.x ?? c.t; if (x === undefined) return; c.add('shield', c.a, 'police', { w: 2.8, x, truth: 'lie', secret: true, days: 1 }); c.add('shield.told', c.a, x, { from: 1, days: 3, w: 2.4 }); },
  blackmail: c => { const what = deed(c.w.ev[c.e.claims?.[0]?.ev]); c.add(what ? ['blackmail.about', 'blackmail'] : 'blackmail', c.a, c.t, { slots: { why: what }, w: 2.9, x: c.house(c.t).find(i => c.P(i).t.age > 15) }); c.add('blackmail.after', c.t, 'home', { ...NEXT, days: 2, w: 2.3, x: c.a, truth: 'lie' }); for (const i of c.house(c.t)) c.add('blackmail.home', i, c.t, { ...NEXT, days: 2, w: 2.3, x: c.a, how: 'sees' }); },
  petition: c => { const { a, e, P, add, house, w } = c; if (e.child || P(a).t.age <= 12) { add('petition.child', a, 'any', { w: 2.6, days: 1 }); return; } const f = e.free; if (f !== undefined && f === a) return;
    add(f !== undefined ? 'petition.free' : 'petition', a, 'any', { w: 2, days: 1, cd: 1, x: f, slots: f === undefined ? { n: house(a).length + 1 } : {} }); },
  pact: c => { const out = c.e.offence > 0; c.add(out ? 'pact.out' : 'petition.joint', c.a, c.t, { w: out ? 3 : 2, secret: out }); },
  ignored: c => c.add('ignored', c.x, 'any', { days: 1, w: 1.9, cd: 1 }),
  granted: (c, r) => { const x = c.x ?? c.a; c.add('granted', x, 'close', { days: 1, w: 2.2, cd: 1 }); for (const i of c.near(x, r, 1)) if (c.P(i).t.greed > 0.45) c.add('granted.envy', i, 'any', { ...PUBLIC, w: 2, x, cd: 2 }); },
  speak: (c, r) => { const { a, add, near, some, w, e } = c; add('speak', a, 'any', { w: 3, cd: 1 }); for (const i of some(r, 5)) if (i !== a) add('speak.hush', i, a, { w: 2.3, cd: 2, how: 'saw' }); for (const i of near(a, r, 2)) add('speak.heard', i, 'any', { ...PUBLIC, days: 1, w: 2, x: a, cd: 1 }); },
  strike: (c, r) => { c.add('strike', c.a, 'post', { w: 3.4, slots: { n: c.e.n } }); for (const i of c.some(r, 3, q => q.post !== c.e.post)) c.add('strike.heard', i, 'any', { how: 'public', days: 1, w: 2.6, x: c.a }); },
  outburst: (c, r) => { const { a, t, add, near, house } = c; add('outburst', a, t ?? 'any', { w: 2.8 }); if (t !== undefined) add('outburst.after', a, t, { ...NEXT, w: 2 }); if (c.e.pub) for (const i of near(a, r, 2)) add('outburst.heard', i, 'any', { ...PUBLIC, days: 1, w: 1.8, x: a }); },
  said: c => { c.add('said', c.a, c.t, { w: 2.5 }); c.add('said.after', c.a, c.t, { ...NEXT, w: 2.1 }); c.add('said.other', c.a, 'stranger', { ...NEXT, w: 2, x: c.t }); },
  attack: (c, r) => { const { a, t, add, house, near, P } = c, m = P(a).goal; add('attack', a, t, { w: 3.5, y: m?.for !== undefined && m.for !== a && m.for !== t ? m.for : undefined }); add('attack.victim', t, a, { w: 3.4 });
    for (const i of house(t)) add('attack.after', i, t, { from: 0, days: 1, w: 2.8, how: 'sees' }); add('attack.victim.after', t, 'any', { ...NEXT, w: 2.7, truth: 'lie' }); for (const i of near(t, r, 2)) add('attack.heard', i, 'any', { ...PUBLIC, w: 2.2, x: t }); },
  amends: c => { c.add('amends', c.a, c.t, { from: 0, days: 2, w: 2.3 }); c.add('amends.found', c.t, 'home', { ...NEXT, days: 0, w: 2.1 }); },
  'hidden-cough': c => { c.add('cough', c.a, 'home', { days: 1, w: 2.2, truth: 'lie' }); for (const i of c.house(c.a)) c.add('cough.heard', i, c.a, { ...NEXT, w: 2, how: 'sees' }); },
  caught: c => c.add('caught', c.t, c.a, { days: 1, w: 2.2, how: 'did' }),
  triage: c => { const y = c.e.favoured; c.add('triage', c.a, c.t, { w: 2.8, y }); c.add('triage.after', c.t, 'close', { ...NEXT, w: 2.3, y }); },
  nodose: c => c.add('nodose', c.t, 'any', { days: 1, w: 2.2 }),
  accident: (c, r) => { const { t, add, near, some, family, P } = c; for (const i of some(r, 9)) if (i !== t) { add('accident', i, 'any', { w: 3.3, x: t, how: 'saw', front: true, place: c.e.place }); add('accident.to', i, t, { w: 3.3, how: 'saw', place: c.e.place }); }
    add('accident.hurt', t, 'any', { ...NEXT, days: 2, w: 2.6 }); for (const i of near(t, r)) add('accident.heard', i, 'any', { ...PUBLIC, days: 1, w: 2.2, x: t }); },
  death: (c, r) => { const { t, add, near, family, P, w, e } = c, T = P(t), fam = family(t);
    if (e.place === 'cells' || T.held) for (const i of [...fam, ...near(t, r, 2)]) add('death.cells', i, 'any', { days: 3, w: 4.2, x: t, how: 'public' });
    for (const i of fam) { const y = fam.find(j => j !== i && P(j).t.age > 5); add('death.here', i, 'any', { w: 3.6, x: t, y, how: 'saw', place: e.place, days: 0 }); add('death.kin', i, 'any', { from: 0, days: 3, w: 4 + 0.5 * warm(P(i), t), x: t, y, how: 'kin' }); }
    const of = { hunger: 'hunger', fever: 'the fever', illness: 'the fever', cold: 'the cold', accident: 'the machine', attack: 'the beating', beating: 'the beating', cells: 'the cells', exhaustion: 'the double shifts' }[e.how]; if (of) for (const i of [...fam, ...near(t, r, 2)]) add('death.why', i, 'any', { from: 0, days: 5, w: 3, x: t, how: 'public', slots: { why: of } });
    for (const i of near(t, r, 4)) add('death.heard', i, 'any', { ...PUBLIC, w: 2.7, x: t, y: fam.find(j => P(j).t.age > 12), slots: { n: String(T.t.age), b: T.block } }); },
  burial: (c, r) => { for (const i of c.family(c.x)) c.add('burial', i, 'any', { w: 3, x: c.x, how: 'kin', place: c.e.place }); },
  escape: (c, r) => { const x = c.x ?? c.a, { add, family, near, P, e } = c, ok = e.target !== undefined && P(x).gone; if (ok) for (const i of family(x)) add('escape.kin', i, 'home', { from: 1, days: 2, w: 3.1, x, how: 'kin' });
    for (const i of near(x, r)) add(ok ? 'escape.heard' : 'escape.failed', i, 'any', { ...PUBLIC, w: 2.5, x }); },
  misreading: c => { const slots = { dial: DIALS[c.e.dial] }; c.add(['misreading.' + c.e.dial], c.t, 'any', { days: 1, w: 2.4, truth: 'true', slots }); c.add('misreading', c.a, 'any', { slots, days: 1, w: 2, truth: 'mistaken' }); },
  understood: c => c.add('understood', c.a, 'post', { slots: { dial: DIALS[c.e.dial] }, days: 2, w: 2.2 }),
  silence: c => c.w.people.filter(q => alive(q) && q.id !== c.a && q.post === c.P(c.a).post).slice(0, 3).forEach(q => c.add('silence', c.a, q.id, { days: 2, w: 2.2, truth: 'lie' })),
  disbelieved: c => { if (c.t !== undefined) { c.add('disbelieved', c.t, c.a, { w: 2.5, truth: 'mistaken' }); c.add('disbelieved.after', c.a, 'close', { ...NEXT, w: 2.2, x: c.t }); } },
  mended: (c, r) => { c.add('mended', c.a, 'post', { days: 1, w: 2.5 }); for (const i of c.near(c.a, r, 3)) c.add('mended.heard', i, 'any', { ...PUBLIC, w: 2, x: c.a }); },
  bluff: c => c.add(['bluff.' + c.e.dial, 'bluff'], c.a, c.t, { w: 2.6, truth: 'lie' }),
  taught: c => c.add('taught', c.a, c.t, { w: 2 }), lesson: c => c.add('taught', c.a, c.t, { w: 2 }), 'kept-back': c => c.add('keptback', c.a, c.t, { w: 2 }), crutch: c => { c.add('crutch', c.a, c.t, { w: 1.9 }); c.add('crutch.to', c.t, c.a, { w: 1.9 }); },
  sabotage: (c, r) => { c.add('sabotage', c.a, 'home', { days: 1, w: 3.3, secret: true }); for (const i of c.some(r, 4, q => q.id !== c.a)) c.add('sabotage.heard', i, 'any', { ...PUBLIC, w: 2.5 }); },
  dark: (c, r) => { for (const i of c.some(r, 8, q => !c.e.block || q.block === c.e.block)) c.add('dark', i, 'any', { w: 2.3, how: 'saw', dark: true }); },
  docked: c => { c.add('docked', c.t, 'any', { days: 1, w: 2.1, x: c.a }); c.add('docked.boss', c.a, c.t, { days: 1, w: 2 }); },
  promotion: (c, r) => { const x = c.x ?? c.a; if (c.t !== undefined && c.t !== x) c.add('promotion.desk', x, 'any', { from: 0, days: 4, w: 3, y: c.t }); c.add('promotion', x, 'any', { days: 1, w: 2.2 }); for (const i of c.near(x, r, 3)) { c.add('promotion.to', i, x, { days: 1, w: 2.1, how: 'public', y: c.t }); c.add('promotion.heard', i, 'any', { ...PUBLIC, w: 1.9, x }); } },
  sicknote: c => { c.add('sicknote', c.a, c.t, { w: 2.1, truth: 'lie' }); c.add('sicknote.ask', c.t, c.a, { w: 2.1 }); }, falsify: c => c.add('falsify', c.a, 'post', { days: 1, w: 2.3 }), 'light-crate': c => c.add('light-crate', c.a, 'post', { days: 1, w: 2.2, secret: true }),
  affair: (c, r) => { const b = c.w.bonds?.find(b => b.k === 'affair' && b.ev === c.e.id), z = b && (b.a === c.a ? b.b : b.a); if (z !== undefined && z !== c.a) for (const i of c.near(c.a, r, 4)) if (i !== z) c.add('affair.seen', i, 'any', { from: 1, days: 6, w: 2.9, x: c.a, y: z, how: 'sees', secret: true }); const sp = c.w.people.find(q => alive(q) && c.P(c.a).ties[q.id]?.kind === 'spouse'); c.add('affair', c.a, c.t, { days: 6, w: 2.7, x: sp?.id }); if (sp) { c.add('affair.home', sp.id, c.a, { ...NEXT, days: 4, w: 2.4 }); c.add('affair.lie', c.a, sp.id, { ...NEXT, days: 5, w: 2.6, x: c.t, truth: 'lie' }); } },
  doorstep: c => { c.add('doorstep', c.t, c.a, { w: 3, front: true, last: true }); c.add('doorstep.guard', c.a, c.t, { w: 2.9 }); },
  'fac-meeting': (c, r) => { const f = c.e.faction, M = c.w.people.filter(q => alive(q) && q.faction === f && !q.held); for (const q of M) c.add([r() < 0.5 ? 'fac.meeting.' + f : 'fac.meeting', 'fac.meeting'], q.id, 'faction', { w: 1.9, cd: 2, x: M.find(z => z !== q)?.id, place: c.e.place }); },
  join: c => c.add('fac.join', c.a, c.t ?? 'faction', { days: 1, w: 2.1 }), 'fac-quit': c => c.add('fac.quit', c.a, (s, q) => q.faction === c.e.faction ? 1 : null, { days: 4, w: 2.3 }),
  'fac-order': c => { const x = c.t !== c.a ? c.t : undefined; c.add(c.e.obeyed ? 'fac.order' : 'fac.refused', c.a, 'faction', { w: 2.3, x }); },
  'fac-move': (c, r) => { const { e, a, t, add } = c; if (['search', 'cupboards'].includes(e.move)) { add('fac.search', a, t, { w: 2.7, in: /^home/ }); add('fac.search.after', t, 'any', { ...NEXT, w: 2.4 }); } if (e.move === 'levy-hold') { add('fac.levy', a, 'faction', { days: 1, w: 2.8 }); for (const q of c.w.people) if (alive(q) && q.faction === e.faction && q.id !== a) add('fac.levy.to', q.id, a, { days: 2, w: 2.5, cd: 2 }); } if (e.move === 'teach') add('taught', a, 'faction', { w: 1.7, cd: 4 }); },
  'fac-sides': c => c.add('fac.sides', c.a, c.t, { w: 2 }), 'fac-ultimatum': c => c.add('fac.ultimatum', c.a, c.t, { w: 2.3 }),
  'fac-doubt': c => { c.add('fac.doubt.no', c.a, c.t, { w: 2.4 }); if ((c.P(c.t)?.s.doubt ?? 0.3) < 0.45) c.add('fac.doubt.yes', c.t, c.a, { w: 2.3 }); },
  'fac-martyr': c => { for (const i of c.family(c.t)) c.add('fac.martyr', i, 'any', { ...PUBLIC, w: 2.6, x: c.t }); },
  ration: (c, r) => { c.out.replaces = /^ration/; const up = c.e.to > c.e.from; for (const i of c.some(r, 14)) c.add(up ? 'ration.up' : 'ration.down', i, 'any', { days: 1, w: 2.8, how: 'public' }); },
  claim: (c, r) => { for (const i of c.some(r, 10)) c.add('claim', i, 'any', { days: 1, w: 2.4, how: 'public' }); },
  shortage: (c, r) => { for (const i of c.some(r, 12)) c.add('shortage', i, 'any', { w: 2.7, how: 'public', doing: 'queue' }); },
  birth: c => { for (const i of [c.a, ...c.family(c.a)]) c.add('birth', i, 'close', { days: 2, w: 3, how: 'kin', slots: { name: c.e.name } }); },
  'strange-order': (c, r) => { const b = c.e.block; for (const i of c.some(r, 9, q => !b || q.block === b)) c.add(b ? 'cap.beds' : 'cap.trade', i, b ? 'home' : 'any', { days: 1, w: 2.7, how: 'public' }); doubts(c, r); },
  quota: (c, r) => { for (const i of c.some(r, 6, q => q.post === 'workshop')) c.add('cap.quota', i, 'post', { days: 1, w: 2.6, how: 'public' }); doubts(c, r); },
  oranges: (c, r) => { for (const i of c.some(r, 9)) c.add('cap.oranges', i, 'any', { days: 1, w: 2.8, how: 'public' }); doubts(c, r); },
  'labour-list': (c, r) => { for (const i of c.some(r, 8)) c.add('cap.list', i, 'any', { days: 2, w: 2.7, how: 'public' }); doubts(c, r); },
  amnesty: (c, r) => { for (const i of c.some(r, 8)) c.add('cap.amnesty', i, 'any', { days: 1, w: 2.6, how: 'public' }); },
  inspection: (c, r) => { for (const i of c.some(r, 10)) c.add('cap.inspection', i, 'any', { days: 2, w: 2.6, how: 'public' }); doubts(c, r); },
  requisition: (c, r) => { for (const i of c.some(r, 10)) c.add('cap.sacks', i, 'any', { days: 1, w: 2.8, how: 'public' }); doubts(c, r); },
  convoy: (c, r) => { for (const i of c.some(r, 6)) c.add('cap.lorries', i, 'any', { days: 0, w: 2, how: 'public' }); },
  'founders-day': (c, r) => { for (const i of c.some(r, 9)) c.add('cap.day', i, 'any', { days: 0, w: 2.6, how: 'public' }); },
  'comes-due': (c, r) => { if (/receipt/.test(c.e.label)) for (const i of c.some(r, 9)) c.add('cap.receipt', i, 'any', { days: 2, w: 2.5, how: 'public' }); doubts(c, r); },
};
// After every letter somebody says that there is nobody there, and somebody says that there must be.
function doubts(c, r) { const D = q => q.s.doubt ?? 0.3; for (const i of c.some(r, 3, q => D(q) > 0.55)) c.add('fac.doubt.no', i, 'any', { ...NEXT, days: 3, w: 2.1, how: 'view' }); for (const i of c.some(r, 3, q => D(q) < 0.25)) c.add('fac.doubt.yes', i, 'any', { ...NEXT, days: 3, w: 2.1, how: 'view' }); }

export const fromEvent = (w, e, r) => { const c = around(w, e); HANDLE[e.type]?.(c, r); return c.out; };

// Somebody has learned who did it. They can be wrong.
const TOLD = { theft: ['theft.told', 'theft.faced'], hoard: ['hoard.told'], inform: ['informer.told', 'informer.faced'] };
export function fromKnowledge(w, p, k) {
  const e = w.ev[k.ev], T = TOLD[e?.type]; if (!T || k.actor === undefined || k.actor === p.id || !alive(at(w, k.actor)) || w.day - e.day > 8) return [];
  const truth = k.actor === e.actor ? 'true' : 'mistaken', o = { ev: e.id, how: 'knows', truth, from: 0, days: 3, s: p.id }, own = at(w, k.actor).household === p.household, out = [];
  const v = e.type === 'inform' ? e.about ?? e.target : undefined; if (v !== undefined && v !== p.id && !(at(w, v))) return [];
  if (!own) out.push({ ...o, cd: 1, keys: v !== undefined && v !== p.id ? [T[0] + '.about', T[0]] : [T[0]], to: 'any', x: k.actor, w: e.type === 'inform' ? 2.8 : 2.1, secret: true, victim: e.target, v });
  if (T[1] && (p.t.bold > 0.4 || own)) out.push({ ...o, victim: e.target, v, keys: v === undefined ? [T[1]] : v === p.id ? [T[1] + '.me', T[1]] : [T[1] + '.about', T[1]], to: k.actor, w: e.type === 'inform' ? 3 : 2.3, cd: 1 });
  return out;
}

// Some things only their own diary knows. The one who wrote it speaks, or the other one in it.
const LABEL = { 'the medal': 'medal', 'the loaf too many': 'loaf', 'the place in the queue': 'queue', 'the walk across the square': 'square', 'the glove': 'glove', 'the second chair': 'chair', 'the drawing': 'trolleys', 'the desk': 'desk', 'the grey dog': 'dog', 'the knocking': 'knocks', 'the rota on the stairs': 'rota', 'the receipt for the coat': 'receipt', 'the dripping': 'tap', 'the clock on the stairs': 'clock', 'the whistling': 'whistle', 'the room with the window': 'window', 'the misspelled name': 'spelling', 'the soup': 'soup', 'the bet about the lamp': 'bet' };
export function fromDiary(w, p, d) {
  const e = d.ev === null || d.ev === undefined ? null : w.ev[d.ev], rows = e?.type === 'small' ? ROWS[LABEL[e.label]] : ROWS.pastime, row = rows?.find(r => d.text.includes(r.has) && d.text.includes(r.also)); if (!row) return null;
  const o = e?.type === 'small' ? [e.actor, e.target].find(i => i !== p.id) : w.people.find(q => q !== p && alive(q) && d.text.includes(q.name))?.id, both = row.to === 'other';
  if (both && o === undefined) return null; const s = row.back ? o : p.id, x = row.back ? p.id : o;
  const step = +row.key.split('.')[2];
  return { step: e?.type === 'small' ? step > 1 : false, only: e?.type !== 'small', who: e?.type === 'small' ? e.actor : p.id, keys: [row.key], s, to: both ? x : row.to, x: both ? undefined : x, ev: e?.id, w: e?.type === 'small' ? 2.6 : 1.9, how: 'did', truth: row.truth, from: 0, days: both ? 2 : 1, own: true, in: row.to === 'home' ? /^home/ : undefined };
}

// Things that go on for days: somebody in the cells, somebody dead, somebody ill, something kept quiet.
const SEC = { letters: 1.9, credit: 1.4, radio: 1.7, cuckoo: 1.8, reporter: 1.9, buried: 1.8, unread: 2.3, steps: 1.6, margin: 1.5, cells: 1.6, blamed: 1.6, words: 1.8 };
export function lasting(w, r) {
  const out = [], free = w.people.filter(q => alive(q) && !q.held), add = (keys, s, to, o) => out.push({ keys: [].concat(keys), s, to, w: 1.8, how: 'kin', truth: 'true', from: 0, days: 0, ...o });
  for (const x of w.people) {
    if (x.gone) continue;
    if (x.held && !x.dead && w.day - x.held.since >= 2) for (const q of free) if (isKin(q, x.id)) add('held.kin', q.id, q.post === 'police' ? 'close' : 'any', { x: x.id, w: 2.3, ev: x.held.ev, rest: 4, slots: { n: String(w.day - x.held.since) } });
    if (x.dead && w.day - x.dead >= 4 && w.day - x.dead <= 18) for (const q of free) if (isKin(q, x.id) && warm(q, x.id) > 0.1) add('mourn', q.id, 'close', { x: x.id, w: 2.2, rest: 5, slots: { n: String(free.filter(z => z.household === q.household).length + 1) } });
    if (!x.dead && !x.held && (x.s.illness > 0.35 || x.s.health < 0.25)) { add('sick', x.id, 'home', { w: 2.1, in: /^home/, rest: 5, bed: true }); for (const q of free) if (q !== x && q.household === x.household && q.t.age > 12) { add('nurse', q.id, x.id, { in: /^home/, cd: 2, w: 1.9, rest: 5 }); add('nurse.about', q.id, 'home', { w: 1.9, cd: 2, rest: 5, x: x.id, front: true }); } }
  }
  for (const t of w.sec ?? []) { if (t.done || !SEC[t.kind]) continue; const s = at(w, t.who); if (!alive(s) || s.held) continue; const o = { ev: t.ev, w: SEC[t.kind], rest: 5, how: 'did', truth: 'lie' }, other = t.other !== null ? at(w, t.other) : null;
    if (t.kind === 'letters') { if (other && alive(other) && !other.held) { add('secret.letters.gets', other.id, 'close', { ...o, truth: 'mistaken', slots: { word: t.word } }); add('secret.letters.writes', s.id, other.id, o); } }
    else if (t.kind === 'cuckoo') { const kid = at(w, t.child), h = at(w, t.husband); if (alive(kid) && alive(h)) add('secret.cuckoo', s.id, h.id, { ...o, slots: { kid: kid.name } }); }
    else if (t.kind === 'cells') { if (other) add('secret.cells', s.id, other.id, o); }
    else if (t.kind === 'blamed') add('secret.blamed', s.id, 'any', { ...o, x: t.other });
    else if (t.kind === 'words') { if (other) add('secret.words', s.id, other.id, { ...o, x: t.dead }); }
    else add('secret.' + t.kind, s.id, t.kind === 'unread' ? 'any' : 'stranger', t.kind === 'radio' ? { ...o, in: /^(home|stairs|yard)/ } : o); }
  return out;
}

// Nothing has happened, and people talk all the same.
export function idle(w, p, stay, r) {
  const out = [], add = (keys, to, o = {}) => out.push({ keys: [].concat(keys), s: p.id, to, w: 1, how: 'sees', truth: 'true', from: 0, days: 0, ...o }), at_ = stay.place, d = stay.doing, kid = p.t.age <= 12, home = at_.startsWith('home:');
  const H = w.people.filter(q => alive(q) && !q.held && q.household === p.household);
  if (kid) { if (d === 'learn') add('kid.school', 'any', { w: 1.3 }); else if (d === 'play') add('kid.play', 'child', { w: 1.3 }); else if (home) add('kid.home', 'home', { x: H.find(q => q !== p && q.t.age > 12)?.id }); if (home && w.cold > 0.5) add('home.cold', 'home'); return out; }
  if (d === 'queue') { const c = w.people.find(q => alive(q) && !q.held && q.post === 'kitchen'); add('queue', 'any', { x: c?.id, slots: { n: String(H.length) } }); if (w.ration < 0.9) add('queue.short', 'any', { w: 1.2, slots: { n: String(H.length) } }); if (w.cold > 0.5) add('queue.cold', 'any', { w: 1.1 }); }
  else if (d === 'work' && p.post === at_) { const n = 20 + Math.floor(r() * 60), m = w.people.find(q => alive(q) && q.post === p.post && q !== p); add(p.post, p.post === 'clinic' ? 'any' : 'post', { x: m?.id, slots: { n: String(n), m: String(n + 1) } }); }
  else if (d === 'wake' && home) add('wake', 'home', { x: other(H, p, r)?.id, front: true });
  else if (d === 'eat' && home) { add('eat', 'home', { x: other(H, p, r)?.id }); if (p.s.hunger > 0.35) add('home.hungry', 'home', { w: 1.3, x: H.find(q => q.t.age < 14)?.id, front: true }); if (w.cold > 0.5) add('home.cold', 'home', { w: 1.1 }); }
  else if (d === 'water') add('water', 'any', { x: other(w.people.filter(q => alive(q) && !q.held && q.block === p.block && q.household !== p.household), p, r)?.id });
  else if (d === 'talk') add('night', 'any', { w: 1.1 });
  else if (d === 'rest' && home) add(w.cold > 0.5 && r() < 0.5 ? 'home.cold' : 'rest', 'home');
  return out;
}
const other = (a, p, r) => { const b = a.filter(q => q !== p); return b[Math.floor(r() * b.length)]; };
