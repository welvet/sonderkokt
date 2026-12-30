// A chain is one thing somebody wants, what they do for it, what it costs and how it turns out, between four people at most.
// The simulation has them (src/rules/bonds, police, petitions). This file only reads how far one has come, and says which step may be heard next.
// A few are chosen for a run. Nothing is invented: a step without an event or a page in a diary behind it is not here.
import { stream } from '../kernel/rng.js';
const here = p => !!p && !p.dead && !p.gone, free = p => here(p) && !p.held, warm = (p, id) => p.ties[id]?.warmth ?? 0;
const SMALL = 14, ACTIVE = 3, EVER = 6, BETRAYED = 3;
// How much each sort is wanted, and how often in one run.
const WANT = { paper: 2.4, price: 1.2, crumbs: 1.1, name: 1.2, cells: 1.4, hush: 1.1, blamed: 1, leave: 1, tin: 1, ward: 0.9, plea: 0.8, debt: 0.7, refused: 0.8, affair: 0.7 }, TWICE = new Set(['name', 'leave', 'debt']);

// It has come to something.
const DONE = new Set(['torn', 'stands', 'understood', 'kept', 'too-late', 'arrested', 'refuse', 'seen', 'day', 'clear', 'own', 'lied', 'faced', 'out', 'caught', 'stood', 'without', 'neither', 'stuck', 'alone', 'unpack', 'paid', 'broke', 'echo', 'shamed', 'grave', 'found', 'face', 'tell', 'hit', 'back', 'yes', 'letx', 'told', 'whole', 'lie', 'says', 'meet', 'pumpend', 'stays', 'left', 'two', 'end', 'nothing', 'knock', 'door']);
// These begin only among people we know.
const LOOSE = new Set(['crumbs', 'tin', 'ward', 'blamed', 'refused', 'debt', 'plea', 'affair', 'price', 'hush']);
// These need a night in between.
const SLOW = new Set(['yes', 'guess', 'no', 'again', 'end', 'after', 'near', 'asked', 'found', 'knows', 'who', 'kind', 'night', 'bread']);

// What the story turns on. It is better said outside or at work. If it was said behind a wall, somebody who was in it comes back to it outside: [pool, who, about whom].
export const TURN = new Set(['lands', 'owned', 'torn', 'stands', 'more', 'refuse', 'seen', 'day', 'clear', 'own', 'lied', 'faced', 'ask', 'out', 'caught', 'stood', 'door', 'alone', 'without', 'stuck', 'paid', 'broke', 'knock', 'no', 'found', 'face', 'tell', 'taken', 'yes', 'told', 'late', 'whole', 'lie', 'says', 'count', 'left', 'stays', 'two', 'pumpend', 'meet', 'back', 'home', 'give', 'grave', 'beaten']);
const ECHO = {
  leave: { ask: c => ['eco.ask', c.a, undefined, c.b], yes: c => ['eco.going', c.b, undefined, c.a], no: c => ['eco.staying', c.a, undefined, c.b], caught: c => ['eco.caught', c.a], stood: (c, s) => ['eco.stood', s.id, s.id === c.a ? c.b : c.a], alone: (c, s) => ['eco.stood', s.id, s.id === c.a ? c.b : c.a], stuck: (c, s) => ['eco.stuck', s.id, s.id === c.a ? c.b : c.a], out: (c, s, t) => ['eco.out', s.id, t.x], without: (c, s, t) => ['eco.out', s.id, t.x] },
  debt: { ask: c => ['eco.lent', c.b, c.a], paid: c => ['eco.paid', c.b, c.a], late: c => ['eco.owed', c.b, c.a], broke: c => ['eco.owed', c.b, c.a], knock: c => ['eco.owed', c.b, c.a], grave: (c, s, t) => ['eco.grave', s.id, t.y] },
  refused: { no: c => ['eco.refused', c.a, c.b], grave: (c, s, t) => ['eco.grave', s.id, t.y] },
  name: { found: (c, s) => ['eco.found', s.id, c.a, null, c.b], face: (c, s) => ['eco.face', s.id, c.a, null, c.b], tell: (c, s, t, l) => ['eco.tell', l.id, c.a, null, c.b], home: c => ['eco.home', c.b] },
  plea: { ask: c => ['eco.plea', c.a, c.b], yes: c => ['eco.yes', c.a, c.b] },
  hush: { ask: c => ['eco.hush', c.a, c.b], told: c => ['eco.told', c.c, c.b], late: c => ['eco.late', c.c, c.b] },
  tin: { give: c => ['eco.tin', c.a, c.b], whole: c => ['eco.whole', c.b, c.a], told: c => ['eco.tintold', c.b, c.a], lie: c => ['eco.lie', c.b, c.a] },
  ward: { pumpend: (c, s, t) => ['eco.pump', c.b, c.c], meet: c => ['eco.ward', c.b, c.a] },
  blamed: { count: c => ['eco.count', c.b], face: c => ['eco.blamed', c.b, c.a] },
  affair: { left: c => ['eco.left', c.c, c.a], stays: c => ['eco.stays', c.c, c.a], two: c => ['eco.stays', c.c, c.a] },
};
Object.assign(ECHO, { price: { ask: c => ['eco.price', c.b, c.a], more: c => ['eco.price', c.b, c.a], refuse: c => ['eco.price.no', c.b, c.a] }, crumbs: { ask: c => ['eco.crumbs', c.b, c.a], seen: c => ['eco.crumbs', c.b, c.a] } });
ECHO.paper = { lands: c => ['eco.paper', c.b, c.a] };
ECHO.cells = { ...ECHO.name, give: c => ['eco.gave', c.guard, c.a] };

// Words of one page a person wrote about one event, on a day not long ago.
const wrote = (w, p, ev, re, ago = 2) => p.diary.find(d => d.ev === ev && w.day - d.day <= ago && re.test(d.text));
const homeOf = (w, p) => w.people.filter(q => q !== p && free(q) && q.household === p.household);
const mates = (w, p) => homeOf(w, p).filter(q => q.t.age >= SMALL);

export function makeChains() {
  const list = [], echoes = [], P = w => id => w.people[id]; let evs = 0, bonds = 0, secs = 0;
  const make = (w, k, a, b, o = {}) => list.push({ id: list.length, k, a, b, people: [...new Set([a, b, ...(o.with ?? [])].filter(Number.isInteger))], done: new Set(), born: w.day, last: w.day, on: false, over: false, ...o });

  // What may become a chain, seen on the day it begins.
  function find(w) {
    const p = P(w);
    for (; evs < w.ev.length; evs++) { const e = w.ev[evs];
      if (e.type === 'wish') make(w, 'leave', e.actor, undefined, { wish: p(e.actor).wish, days: 6 });
      if (e.type === 'inform') { const v = e.about ?? e.target, cells = w.ev[e.causes?.at(-1)]?.type === 'questioning' && e.causes.at(-1); if (v === undefined || v === e.actor) continue; const V = p(v), k = mates(w, V).sort((x, y) => warm(y, v) - warm(x, v)).find(q => q.id !== e.actor)?.id;
        if (cells) make(w, 'cells', e.actor, v, { ev: e.id, guard: w.ev[cells].actor, kin: k, with: [k], days: 99 }); else make(w, 'name', e.actor, v, { ev: e.id, kin: k, with: [k], days: 99 }); }
      if (e.type === 'questioning' && !w.ev.some(q => q.type === 'inform' && q.causes?.includes(e.id))) { const c = list.find(c => c.on && !c.over && c.people.includes(e.target)); if (c) c.held = { ev: e.id, guard: e.actor, who: e.target }; }
      if ((e.type === 'petition' && e.free !== undefined && e.free !== e.actor) || e.type === 'standin') { const v = e.type === 'standin' ? e.target : e.free; let c = list.find(c => c.k === 'plea' && c.a === e.actor && c.b === v && !c.over); if (!c) { make(w, 'plea', e.actor, v, { ev: e.id, asked: [], days: 2 }); c = list.at(-1); } if (e.type === 'standin') c.stand = e.id; else c.asked.push(e.id); }
      if (e.type === 'signed' || (e.type === 'inform' && e.unread)) { make(w, 'paper', e.actor, e.target ?? e.about, { ev: e.id, days: 14 }); continue; }
      if (e.type === 'blackmail') make(w, 'price', e.actor, e.target, { ev: e.id, days: 1 });
      if (e.type === 'noticed' && ['lied', 'told', 'shared', 'refused'].includes(e.end)) make(w, 'crumbs', e.target, e.actor, { ev: e.id, days: 1 });
      if (e.type === 'refusal') { const t = w.bonds?.find(t => t.k === 'slight' && t.ev === e.id && t.bread); if (t) make(w, 'refused', e.target, e.actor, { ev: e.id, bond: t, days: 1 }); }
    }
    for (; bonds < (w.bonds?.length ?? 0); bonds++) { const t = w.bonds[bonds];
      if (t.k === 'pact' && t.out) { const c = list.find(c => c.k === 'leave' && !c.over && !c.bond && [t.a, t.b].includes(c.a)); if (c && c.on) { c.bond = t; c.b = c.a === t.a ? t.b : t.a; if (!c.people.includes(c.b)) c.people.push(c.b); } else { if (c) c.over = true; make(w, 'leave', t.a, t.b, { bond: t, days: 1, wish: P(w)(t.a).wish }); } }
      if (t.k === 'loan' && !t.heir) make(w, 'debt', t.a, t.b, { bond: t, ev: t.ev, days: 1 });
      if (t.k === 'hush') make(w, 'hush', t.a, t.b, { bond: t, ev: t.ev, c: t.c, with: [t.c], days: 2 });
      if (t.k === 'tin') make(w, 'tin', t.a, t.b, { bond: t, ev: t.ev, days: 2 });
      if (t.k === 'ward') make(w, 'ward', t.a, t.b, { bond: t, ev: t.ev, c: t.who, with: [t.who], days: 3 });
      if (t.k === 'story') { const c = list.find(c => c.k === 'ward' && c.b === t.v && c.c === t.b && !c.over); if (c) c.story = t; else make(w, 'ward', t.a, t.v, { story: t, ev: t.ev, c: t.b, with: [t.b], days: 2 }); }
      if (t.k === 'affair') make(w, 'affair', t.a, t.b, { bond: t, ev: t.ev, c: t.s, with: [t.s], days: 3 }); }
    for (; secs < (w.sec?.length ?? 0); secs++) { const t = w.sec[secs]; if (t.kind === 'blamed' && t.blameEv !== undefined) make(w, 'blamed', t.who, t.other, { sec: t, ev: t.blameEv, days: 2 }); }
  }

  // The steps. say(name, pools, who, to whom, more). to: an id, 'home' (somebody of the same home) or 'any' (somebody this person trusts).
  const STEPS = {
    leave(w, c, p, say) { const a = p(c.a), b = p(c.b), t = c.bond, day = t?.on;
      if (c.wish && a.wish && c.done.has('want')) { // what became of the thing they carried
        const word = { slots: { word: c.wish }, must: true, w: 5 }, e = w.ev.findLast(e => e.type === 'escape' && (e.actor === c.a || e.about === c.a)), lost = a.gone || (a.dead && !a.kept ? a.dead : 0);
        if (lost && w.day > lost && w.day - lost < 9 && (a.dead || e)) for (const q of w.people) if (free(q) && q.t.age > 12 && (q.household === a.household || (a.gone && warm(q, c.a) > 0.4))) say('kept', a.dead ? 'lea.found' : 'lea.took', q.id, 'any', { x: c.a, ev: e?.id, ...word });
        if (here(a) && e && w.day > e.day && w.day - e.day < 6) say('kept', 'lea.pocket', c.a, 'any', { ev: e.id, ...word }); }
      if (!t) { say('want', `lea.want.${c.wish}`, c.a, 'any', { open: true });
        const e = w.ev.findLast(e => e.type === 'escape' && (e.actor === c.a || e.about === c.a)); if (e && w.day - e.day <= 3) { if (a.gone) for (const q of w.people) if (free(q) && (q.household === a.household || warm(q, c.a) > 0.4)) say('out', 'lea.one', q.id, 'any', { x: c.a, end: !c.wish || c.done.has('kept'), ev: e.id }); if (!a.gone) say('caught', 'lea.caught', c.a, 'any', { ev: e.id }); } }
      else { const at = { ev: t.ev, open: true }; say('ask', 'lea.ask', t.a, t.b, { ...at, n: t.due - t.day, must: true });
        if (!t.shut) { if (w.day > t.day && w.day < t.due) { say('yes', 'lea.yes', b.id, a.id, { w: 5 }); if (c.done.has('ask')) for (const [z, o] of [[b, a], [a, b]]) say(z === b ? 'cost' : 'cost.a', 'lea.cost', z.id, 'home', { not: o.id, w: 4.6 }); }
          if (w.day >= t.due - 2 && w.day <= t.due) for (const [z, o] of [[b, a], [a, b]]) for (const q of homeOf(w, z)) if (q !== o && q.t.age > 12) say('guess', 'lea.guess', q.id, z.id, { w: 4.8 }); if (w.day >= t.due - 1 && w.day <= t.due) for (const q of [a, b]) say('pack', 'lea.pack', q.id, 'home', { not: q === a ? c.b : c.a }); }
        const next = w.ev.find(e => e.type === 'day-after' && [t.a, t.b].includes(e.actor) && [t.a, t.b].includes(e.target) && w.day - e.day < 4); if (next && next.end) say('day', next.end === 'forgiven' ? 'lea.day.kept' : next.end === 'cut' ? 'lea.day.cut' : 'lea.day.lie', next.actor, next.target, { ev: next.id, w: 6 });
        if (day && w.day - day <= 4) { const both = [[a, b], [b, a]], none = w.ev.find(e => e.type === 'brokenword' && e.causes.includes(t.ev));
          if (a.gone === day && b.gone === day) for (const q of w.people) { if (free(q) && [a, b].some(z => z.household === q.household || warm(q, z.id) > 0.4)) say('out', 'lea.two', q.id, 'any', { x: c.a, y: c.b, end: true }); }
          else if (none) { const no = p(none.actor), yes = p(none.target); if (here(yes)) { say('stood', 'lea.stood', yes.id, no.id, { ev: none.id }); if (w.day > day && !c.done.has('stood')) say('alone', 'lea.alone', yes.id, 'any', { x: no.id, not: no.id, ev: none.id }); say('door', 'lea.door', no.id, 'any', { x: yes.id, not: yes.id, ev: none.id }); } else if (yes.gone) say('without', 'lea.without', no.id, 'any', { x: yes.id, end: true, ev: none.id }); }
          for (const [x, y] of both) { const f = re => wrote(w, x, t.ev, re, 4); if (w.ev.some(e => e.type === 'escape' && e.about === x.id && e.target === undefined && e.day === day)) say('caught', 'lea.caught', x.id, 'any', { not: y.id });
            if (f(/^Did not go to|^Stayed in on the evening/)) say('neither', 'lea.neither', x.id, y.id); if (f(/^Could not come/)) say('stuck', 'lea.stuck', x.id, 'home', { x: y.id }); if (f(/waited until the lamps were cut/)) say('alone', 'lea.alone', x.id, 'any', { x: y.id }); if (f(/Unpacked the bag/)) say('unpack', 'lea.unpack', x.id, 'any', { x: y.id }); } }
        // The two of them about that night, if they do not come to it by themselves. One waited, or both stayed.
        if (day && w.day > day && w.day - day < 9 && !c.done.has('day') && free(a) && free(b) && (!next || w.day - day > 2)) { const none = w.ev.find(e => e.type === 'brokenword' && e.causes.includes(t.ev)); if (none) say('night', 'lea.night.stood', none.target, none.actor, { ev: none.id, w: 6, must: true }); else for (const [x, y] of [[a, b], [b, a]]) if (!x.diary.some(d => d.day === day && /lamps were cut/.test(d.text))) say('night', 'lea.night.neither', x.id, y.id, { w: 6, must: true }); }
        if (day && w.day - day > 3 && c.done.has('stood')) { const none = w.ev.find(e => e.type === 'brokenword' && e.causes.includes(t.ev)); say('after', 'lea.after', none.actor, 'any', { x: none.target, not: none.target }); } }
      if (w.day >= 28 && here(a) && c.wish && w.people[c.a].wish) say('end', 'last.leave', c.a, 'any', { end: true }); },
    debt(w, c, p, say) { const t = c.bond, a = c.a, b = c.b, x = { x: b }, y = { x: a }, shut = re => wrote(w, p(a), t.ev, re, 3);
      say('ask', 'deb.ask', a, b, { open: true, n: t.due - t.day, day0: true }); if (w.day - t.day < 3) say('lend', 'deb.lend', b, 'home', { ...y, n: t.due - t.day });
      if (!t.shut && w.day >= t.due - 1 && !t.late) say('due', 'deb.due', a, 'home', x);
      if (t.late && !t.shut) { say('late', 'deb.late', b, 'home', y); say('late.a', 'deb.late.a', a, 'home', x); }
      if (t.shut === 'paid') { if (shut(/no other bread/)) say('paid', 'deb.paid.last', a, 'home', { ...x, end: true }); else if (shut(/pushed it back/)) say('paid', 'deb.paid.back', a, 'home', { ...x, end: true }); else say('paid', 'deb.paid', a, b, { end: true }); const back = w.ev.findLast(e => e.causes?.includes(t.ev) && e.day >= t.day && e.type !== 'loan')?.day ?? w.day; if (w.day - Math.max(back, c.last) > 1) say('paid', 'eco.paid', b, 'any', { ...y, not: a, end: true }); }
      if (t.shut === 'broken') { say('broke', wrote(w, p(b), w.ev.find(e => e.type === 'brokenword' && e.causes.includes(t.ev))?.id, /whole stairway/, 9) ? 'deb.broke' : 'deb.broke.quiet', b, wrote(w, p(b), w.ev.find(e => e.type === 'brokenword' && e.causes.includes(t.ev))?.id, /whole stairway/, 9) ? a : 'home', y);
        const u = w.bonds.find(q => q.k === 'unpaid' && q.a === a && q.b === b); if (u?.asked && w.day - u.asked < 4) { if (u.shut === 'late') say('give', 'deb.last', b, 'home', { ...y, end: true }); else { say('knock', 'deb.knock', b, 'home', y); say('lamp', 'deb.lamp', a, 'home', x); } }
        grave(w, c, p, say, u, a, b); if (w.day >= 28) say('end', 'last.debt', a, 'any', { ...x, end: true, not: b }); } },
    refused(w, c, p, say) { const t = c.bond, a = c.a, b = c.b; say('no', 'deb.no', a, b, { open: true, day0: true, truth: 'lie' }); if (w.day - t.day < 3) say('stove', 'deb.stove', b, 'home', { x: a });
      const e = w.ev.findLast(e => (e.type === 'refusal' || e.type === 'loan') && e.actor === a && e.target === b); if (t.shut === 'echoed' && e) say('echo', 'deb.echo', a, b, { end: true }); if (t.shut === 'shamed' && e) say('shamed', 'deb.shamed', a, b, { end: true }); grave(w, c, p, say, t, b, a); },
    name(w, c, p, say) { const I = w.ev[c.ev], { a: i, b: v } = c, A = p(i), V = p(v), ar = w.ev.find(e => e.type === 'arrest' && e.target === v && e.id > I.id), x = { x: v, ev: I.id }, why = I.claims?.find(q => q.act === 'accuse')?.why;
      const before = (!ar || w.day <= ar.day) && !heardOf(v), after = heardOf(v) || c.done.has('taken'), known_ = w.ev.some(e => ['confession', 'faced'].includes(e.type) && e.source === I.id);
      // The act is heard while it still sounds like nothing. Who sent the police stays open until somebody in the district could know it.
      if (c.k === 'cells') { say('give', 'nam.cells', c.guard, i, { ...x, open: true, cells: true, day0: true }); if (before && free(A) && w.day - I.day < 6) say('sense', 'nam.sense.cells', i, 'any', { ...x, not: v, open: true, must: true, truth: 'lie' }); if (after && known_ && free(A)) say('sorry', 'nam.sorry', i, 'home', { ...x, not: v }); }
      else { const how = ['nam.sense.spell', 'nam.sense.door']; if (V.s.file > 0.3 && before && w.day - I.day < 3) say('sense', c.id % 2 ? how : how.reverse(), i, 'any', { ...x, not: v, open: true, must: true, truth: 'lie' }); if (after && !I.invented && V.held && w.day - I.day < 6) say('bread', 'nam.bread', i, 'home', { turn: true, not: v }); }
      if (!ar) { if (w.day - I.day > 5) { if (c.on) c.closing = true; else if (w.day - I.day > 7) c.over = true; } return; }
      const know = [v, c.kin, ...c.people].filter(Number.isInteger).map(p).filter(q => q !== A && q.knows.some(k => k.ev === I.id && k.actor === i)), K = p(c.kin), told = w.ev.find(e => e.type === 'confession' && e.source === I.id), hit = w.ev.find(e => e.type === 'attack' && e.target === i && c.people.includes(e.actor) && e.id > ar.id);
      if (K && free(K) && V.held && w.day - ar.day < 4 && !heardOf(v)) say('taken', ['arrest.first.kin', 'arrest.kin'], K.id, 'any', { ...x, ev: ar.id, not: i, w: 5, must: true });
            if (!know.length && !told) { if (K && free(K) && w.day - ar.day > 1) { if (K.asked?.[`${ar.id}:${i}`]) say('asked', 'nam.asked', K.id, i, x); else if (K.goal?.kind === 'truth') say('who', 'nam.who', K.id, 'any', { ...x, not: i }); if (A.household !== V.household && V.held && w.day - ar.day < 7) say('kind', 'nam.kind', i, K.id, { ...x, truth: 'lie' }); } if (here(V) && !V.held) say('home', 'nam.home', v, i); }
      const out = c.done.has('face') || c.done.has('tell'); for (const q of out ? [] : know) { const me = q === V; if (!me && V.held) say('found', 'nam.found', q.id, 'any', { x: i, v, not: i }); say('face', me ? 'nam.face.me' : 'nam.face', q.id, i, { v, w: 6 }); }
      for (const e of w.ev) if (e.type === 'attack' && e.id > ar.id && e.target !== i && c.people.includes(e.actor) && w.ev[p(e.actor).mem.find(m => m.blamed === e.target)?.ev]?.id === ar.id && p(e.target).dead === undefined) say('beaten', 'nam.beaten', i, 'home', { x: e.target });
      if (hit && w.day === hit.day) { say('hit', 'attack', hit.actor, i, { day0: true }); }
      for (const f of w.ev) if (f.type === 'faced' && f.source === I.id && w.day - f.day < 5 && f.end) { if (f.target === i && f.actor !== i && NAMED.has(f.end) && free(p(f.actor))) say('faced', `nam.${f.end}`, f.actor, 'any', { x: i, v, not: i, ev: f.id, w: 6, end: true }); if (f.target !== i && free(p(f.target))) say('wrong', 'nam.wrong', f.target, 'any', { x: f.actor, not: f.actor, ev: f.id }); }
      const rests = w.ev.find(e => e.type === 'stops-asking' && e.actor === v && e.id > ar.id && w.day - e.day < 6); if (rests && !out && free(V)) say('end', 'noe.name', v, 'any', { v, ev: rests.id, end: true });
      const back = w.ev.find(e => e.type === 'inform' && (e.about ?? e.target) === i && c.people.includes(e.actor) && e.id > ar.id); if (back && w.day - back.day < 2) say('back', back.actor === v ? 'nam.back.me' : 'nam.back', back.actor, 'police', { x: i, ev: back.id });
      if (told && !c.done.has('face') && w.day - told.day < 3 && p(told.target)) { const q = told.target; say('tell', q === v ? 'nam.tell.me' : 'nam.tell', i, q, { v }); if (c.done.has('tell')) { const ok = told.claims?.find(z => z.by === q && z.act !== 'confess'); if (ok) say('answer', ok.act === 'tell' ? 'nam.sit' : 'nam.out', q, i, { end: true }); } }
      if (w.day >= 28 && free(A)) say('end', know.length ? 'last.plain' : 'last.name', i, 'home', { ...x, end: true, not: v }); },
    plea(w, c, p, say) { const k = c.a, v = c.b, V = p(v), K = p(k), x = { x: v }, L = K.mind?.letters?.who === v ? K.mind.letters : null, out = w.ev.find(e => e.type === 'release' && e.about === v && e.id > c.ev), n = String(c.asked.length);
      if (!c.done.size && V.held && !heardOf(v)) say('taken', ['arrest.first.kin', 'arrest.kin'], k, 'any', { ...x, open: true, ev: V.held.ev }); if (c.asked.length && V.held) say('ask', 'ple.ask', k, 'any', { ...x, open: true });
      if (V.held && c.asked.some(i => w.ev.some(e => e.type === 'ignored' && e.causes.includes(i)))) say('no', 'ple.no', k, 'any', x); if (V.held && c.asked.length > 1) say('again', 'ple.again', k, 'any', { ...x, n });
      if (c.stand) { say('me', 'ple.me', k, 'police', { ...x, truth: 'lie' }); if (free(V)) say('door', 'ple.door', v, 'any', { x: k }); }
      else if (out && free(V) && w.day - out.day < 5 && out.causes.some(i => c.asked.includes(i))) say('yes', 'ple.yes', k, v, { n: c.asked.length > 1 ? n : undefined, end: true });
      const who = w.ev.find(e => e.type === 'who-asked' && e.actor === k && e.target === v && w.day - e.day < 4); if (who && free(V)) say('yes', 'ple.who', k, v, { ev: who.id, end: true });
      if (L) { if (w.day - L.last < 3) say('let1', 'let.1', k, 'any', x); if (L.n >= 3 && w.day - L.last < 3) say('let3', 'let.3', k, 'any', x); if (L.done && w.day - L.done < 6) { const d = re => K.diary.some(z => z.ev === L.ev && z.day === L.done && re.test(z.text)); if (d(/in the drawer/)) say('letx', 'let.drawer', k, 'home', { ...x, end: true }); if (d(/light the stove/)) say('letx', 'let.stove', k, 'any', { ...x, end: true }); if (d(/copy of each/)) say('letx', 'let.kept', k, 'any', { ...x, end: true }); if (d(/to thank them|mentioned a letter/)) if (here(V)) say('letx', 'let.thanks', k, free(V) ? v : 'any', { ...x, end: true }); } } },
    hush(w, c, p, say) { const a = c.a, b = c.b, s = c.c, t = c.bond, x = { x: b }; say('ask', 'hus.ask', b, a, { x: s, open: true });
      if (t.passed) say('asked', 'hus.asked', s, a, x); if (t.shut === 'told') { say('told', 'hus.told', a, s, x); if (c.done.has('told')) say('knows', 'hus.knows', s, b); }
      if (p(b).dead) say('late', c.done.has('told') ? 'death.first.kin' : 'hus.late', s, c.done.has('told') ? 'any' : a, { ...x, n: Math.max(2, p(b).dead - t.day), end: true }); if (p(b).dead && w.day - p(b).dead > 1 && !c.done.has('told')) say('late', 'hus.late.any', s, 'any', { ...x, not: a, end: true }); if (w.day >= 28 && here(p(b)) && !c.done.has('told')) say('end', 'last.hush', a, 'any', { ...x, not: s, end: true }); },
    tin(w, c, p, say) { const q = c.a, o = c.b, t = c.bond; say('give', 'tin.give', o, q, { open: true }); if (t.opened) say('open', 'tin.open', q, 'home', { x: o });
      const day = p(q).diary.concat(p(o).diary).find(d => /came for the tin|Came for the tin|for the tin\. It|Went for the tin|searchers had found the tin/.test(d.text) && w.day - d.day < 4); if (t.shut !== 'claimed' || !day) return; const f = re => p(o).diary.some(d => re.test(d.text));
      if (f(/searchers had been/)) { say('lie', 'tin.lie', o, q); if (c.done.has('lie')) say('after', f(/crumbs on the shelf/) ? 'tin.crumbs' : 'tin.fooled', o, 'any', { x: q, not: q, end: true }); } else if (f(/lid off and said/)) say('told', 'tin.told', o, q, { end: true }); else say('whole', 'tin.whole', o, q, { end: true }); },
    ward(w, c, p, say) { const g = c.a, v = c.b, k = c.c, t = c.bond, s = c.story, V = p(v), x = { x: k };
      if (s) { const m = s.a; if (V.held) say('pump', 'tell.pump', m, k, { x: v, open: true, truth: 'lie', must: true, w: 9 }); if (s.shut === 'home') say('pumpend', 'pum.home', k, v); if (s.shut === 'known') say('pumpend', 'pum.known', k, m); }
      if (!t) return; if (t.yes) { say('come', 'war.come', g, k, { x: v, open: true }); say('cost', 'war.cost', g, 'home', x); } if (t.no > 1 && t.no > t.yes) say('not', 'war.not', g, 'home', x);
      if (t.shut === 'reckoned' && free(V)) { const good = t.yes >= t.no; say('often', good ? 'war.often' : 'war.never', v, k, { x: g }); if (t.yes + t.no) say('meet', good ? 'war.thanks' : 'war.cold', v, g, { ...x, end: true }); } },
    blamed(w, c, p, say) { const a = c.a, b = c.b, t = c.sec, k = p(b).knows.some(z => z.ev === t.ev && z.actor === a) || t.done; say('count', 'bla.count', b, 'any', { open: true, not: a }); say('by', 'bla.by', a, 'home', { x: b, open: true, not: b });
      const own = w.ev.find(e => ['owned-up', 'asked-to-face'].includes(e.type) && e.source === t.ev && [e.actor, e.target].includes(a) && w.day - e.day < 4); if (own?.end === 'desk') say('clear', 'bla.clear', b, 'any', { x: a, not: a, ev: own.id, end: true }); else if (own?.end === 'lied') say('lied', 'bla.lied', b, a, { ev: own.id }); else if (own?.end) say('own', own.end === 'cut' ? 'bla.own.cut' : 'bla.own', a, b, { ev: own.id, end: true });
      if (!k && w.day - c.born > 2) say('near', 'bla.near', b, a); if (k) say('face', 'bla.face', b, a, { end: true }); else if (w.day >= 28) say('end', 'last.blamed', a, 'home', { x: b, end: true, not: b }); },
    affair(w, c, p, say) { const a = c.a, b = c.b, s = c.c, t = c.bond, W = re => wrote(w, p(a), t.ev, re, 3); say('agree', 'aff.agree', b, a, { open: true }); if (w.day - t.day < 6 && !t.shut) say('late', 'aff.late', s, a);
      if (t.shut === 'found') { if (W(/three steps behind/)) { say('stays', 'aff.stays', s, a); say('window', 'aff.window', b, 'any', { x: a, not: a }); if (w.day >= 28) say('end', 'last.affair', s, 'any', { x: a, not: a, end: true }); } else if (W(/did not go home/)) say('left', 'aff.left', s, 'any', { x: a, y: b, end: true }); }
      if (t.hid && !t.shut) say('two', 'aff.two', s, a); },
  };
  // Paid for silence, and asked again. The payer is b.
  STEPS.price = (w, c, p, say) => { const x = { x: c.a }, last = w.ev.findLast(e => e.type === 'demand' && e.actor === c.a && e.target === c.b && e.id > c.ev), over = w.ev.find(e => e.type === 'price-ends' && e.actor === c.b && e.target === c.a && e.id > c.ev);
    say('ask', 'pri.ask', c.a, c.b, { open: true, day0: true }); if (!over) say('cost', 'pri.home', c.b, 'home', { ...x, not: c.a }); if (last && last.day === w.day) say('more', 'pri.more', c.a, c.b, { ev: last.id });
    if (!over || w.day - over.day > 5) return; const o = { ...x, ev: over.id, not: c.a, end: true }; if (over.end === 'refused' && w.day === over.day) say('refuse', 'pri.no', c.b, c.a, { ev: over.id, end: true }); if (PRICE.has(over.end)) say('refuse', `pri.${over.end}`, c.b, 'any', o); };
  // Somebody has more bread than they should, and is asked. b is the one who asks.
  STEPS.crumbs = (w, c, p, say) => { const e = w.ev[c.ev], after = w.ev.find(q => ['seen-through', 'swallowed'].includes(q.type) && q.actor === c.b && q.target === c.a && q.id > c.ev);
    say('ask', `cru.${e.end}`, c.b, c.a, { open: true, day0: true, truth: 'true' }); if (after && w.day - after.day < 6) say('seen', `cru.${after.type}`, c.b, 'any', { x: c.a, not: c.a, ev: after.id, end: true }); };
  const PRICE = new Set(['confessed', 'refused', 'told-on', 'beaten', 'let-be', 'went-in', 'dried-up']);
  // Signed by a, who cannot read; it falls on b. What a says when the paper is held up is in the event.
  STEPS.paper = (w, c, p, say) => { const { a, b } = c, of = (t, x = c.ev) => w.ev.find(e => e.type === t && e.source === x), lands = of('paper-lands'), owned = of('paper-owned'), over = of('paper-ends'), near = (e, n = 5) => !!e && w.day - e.day < n;
    if (!lands && !over) say('sign', 'pap.sign', a, 'any', { open: true, truth: 'true' });
    if (near(lands)) say('lands', `pap.${lands.paper}`, b, a, { ev: lands.id, open: true, w: 7, reply: lands.end === 'lied' ? 'pap.lied' : 'pap.owned' });
    if (c.done.has('lands') && lands.end !== 'lied' && near(lands, 7)) say('answer', lands.end === 'not-believed' ? 'pap.unbelieved' : 'pap.known', b, a, { ev: lands.id, w: 6 });
    if (near(owned) && c.done.has('lands')) say('owned', 'pap.took-back', a, b, { ev: owned.id, w: 6.5, reply: owned.end === 'not-believed' ? 'pap.unbelieved' : 'pap.known' });
    if (near(over, 7)) { const k = over.end, o = { ev: over.id, w: 6, end: true }; if (k === 'torn' || k === 'stands') say(k, `pap.${k}`, b, 'any', { ...o, x: a }); if (k === 'understood') say(k, 'pap.understood', b, a, o); if (k === 'kept') say(k, 'pap.kept', b, 'any', { ...o, x: a, not: a }); if (k === 'too-late') say(k, 'pap.too-late', a, 'any', { ...o, x: b, open: true }); } };
  STEPS.cells = STEPS.name;
  // Nothing more came of it, and somebody says so: [pool, who, about whom, more], the first who is there to say it.
  const NOTHING = {
    leave: c => c.bond ? [['noe.leave', c.a, c.b, {}, 'here'], ['noe.leave', c.b, c.a, {}, 'here'], ['noe.leave.lost', c.b, c.a, {}, 'lost'], ['noe.leave.lost', c.a, c.b, {}, 'lost']] : [['last.leave', c.a, undefined, {}]],
    debt: c => [['last.debt', c.a, c.b, {}, 'here'], ['noe.debt', c.b, c.a], ['noe.debt.lost', c.a, c.b, {}, 'lost']],
    refused: c => [['noe.refused', c.a, c.b, {}, 'here'], ['noe.refused.lost', c.b, c.a, {}, 'lost']],
    name: (c, w) => named(w, c) ? [['noe.name', c.b, undefined, {}, '', c.b], ['noe.name.kin', c.kin, c.b, {}, '', c.b], ['last.name', c.a, c.b]] : [['inform.nothing', c.a, c.b]],
    plea: c => [['noe.plea', c.a, c.b]], hush: c => [['last.hush', c.a, c.b, {}, 'here'], ['noe.hush', c.a, c.b, {}, 'lost'], ['noe.hush', c.c, c.b, {}, 'lost']],
    tin: c => [['noe.tin', c.a, c.b], ['noe.tin.own', c.b, c.a]],
    ward: c => [['noe.ward', c.a, c.c]], blamed: c => [['last.blamed', c.a, c.b, {}, 'here'], ['noe.blamed', c.b]], price: c => [['noe.price', c.b, c.a, {}, 'here'], ['noe.price.lost', c.b, c.a, {}, 'lost']], crumbs: (c, w) => [[w.ev[c.ev].end === 'told' ? 'noe.crumbs.told' : 'noe.crumbs', c.b, c.a]], affair: c => [['noe.affair', c.c, c.a, {}, 'here'], ['noe.affair.lost', c.b, c.a, {}, 'lost']],
  };
  NOTHING.paper = c => [['pap.sign', c.a]];
  NOTHING.cells = NOTHING.name;
  const named = (w, c) => w.ev.some(e => e.type === 'arrest' && e.target === c.b && e.id > c.ev);
  function nothing(w, c, p, say) { for (const [pool, s, x, slots, when, v] of NOTHING[c.k](c, w)) { if (!Number.isInteger(s) || !free(p(s)) || (pool.startsWith('last.') && w.day < 25) || (c.k === 'debt' && w.day <= c.bond.due && !c.bond.shut)) continue; if (when === 'here' && !here(p(x)) || when === 'lost' && here(p(x))) continue; say('nothing', pool, s, 'any', { x, v, not: x, slots, end: true, w: 5 + (w.day > 27 ? 1 : 0) }); return; } }
  // A death in the house that was refused, or never paid.
  function grave(w, c, p, say, t, a, b) { if (t?.shut !== 'too late') return; const y = w.people.find(q => q.dead && w.day - q.dead < 5 && q.household === p(b).household); if (y) say('grave', 'deb.grave', a, 'home', { x: b, y: y.id, end: true }); }

  // Outside, a day or more later.
  function again(w, add) { for (let i = echoes.length - 1; i >= 0; i--) { const e = echoes[i], p = P(w); if (w.day > e.until || !free(p(e.s)) || (e.x !== undefined && e.gone !== !here(p(e.x))) || (e.key === 'eco.stood' && p(e.x).held)) { echoes.splice(i, 1); continue; } if (w.day < e.from) continue;
    const S = p(e.s), ear = e.to ?? ((z, q) => q.t.age < 13 || q.id === e.x || q.id === e.v || q.id === e.not || !(q.household === S.household || e.c.people.includes(q.id) || (S.post && q.post === S.post) || warm(S, q.id) > 0.15) ? null : (e.c.people.includes(q.id) ? 1.2 : 0.6) + warm(S, q.id) * 0.5);
    add([e.key], e.s, ear, { how: 'sees', truth: 'true', who: e.c.a, x: e.x, v: e.v, ev: e.ev, loose: true, chain: e.c, step_: e.step, echo: e, out: true, w: 5.4 }); } }
  const ended = c => [...c.done].some(d => DONE.has(d)) || (c.k === 'refused' && c.done.has('stove'));
  const alive = c => c.on && !c.over, busy = (w, c) => alive(c) && w.day - c.last < 6 && !(c.k === 'leave' && !c.bond), taken = id => list.filter(c => alive(c) && c.people.includes(id)).length;
  // A lie told to a child whose home we know is heard when it is told, however much else is going on.
  const fib = (w, c) => !c.on && c.story && w.day - w.ev[c.story.ev].day <= 1 && [c.a, c.b, c.c].some(i => follows(i));
  let heardOf = () => false, follows = () => true;
  function topics(w, add, arrests, known) {
    heardOf = arrests; follows = known; find(w); again(w, add); const cast = list.filter(c => c.on).flatMap(c => c.people), now = list.filter(c => busy(w, c)).length, ever = list.filter(c => c.on && !(c.k === 'leave' && !c.bond)).length, p = P(w), r = stream(w.seed, w.day, w.part, 'voices-chains');
    for (const c of list) { if (c.over) continue; if (fib(w, c)) {} else if (!c.on && c.k === 'paper') { if (w.day - c.born > c.days) { c.over = true; continue; } } else if (!c.on && (c.k === 'name' || c.k === 'cells')) { if (w.day - c.born > 6 || w.day > 23) { c.over = true; continue; } if (list.filter(q => q.on && q.k === c.k).length >= BETRAYED || (w.day > 14 && !follows(c.a) && !follows(c.b))) continue; } else if (!c.on) { if (c.k === 'leave' && !c.bond && list.filter(q => q.on && q.k === 'leave' && !q.bond).length >= 2) continue; if (w.day - c.born > c.days || ever >= EVER || now >= ACTIVE || w.day > 21 || list.some(q => q !== c && q.on && q.k === c.k && (busy(w, q) || !TWICE.has(c.k)))) { if (w.day - c.born > c.days) c.over = true; continue; } if (list.some(q => q.on && q.a === c.a && q.b === c.b)) continue; if (LOOSE.has(c.k) && cast.length > 5 && !c.people.some(i => cast.includes(i))) continue; }
      else if (w.day - c.last > 9 && !ended(c) && !(w.day < 25 && ((c.k === 'debt' && c.bond.shut !== 'broken') || (c.k === 'hush' && !P(w)(c.b).dead)))) { c.closing = true; }
      const start = c.on ? 0 : c.k === 'leave' && !c.bond ? -1.6 : WANT[c.k] + 0.5 * c.people.filter(i => list.some(q => q.on && q.people.includes(i))).length - c.people.length * 0.05 + (w.day < 5 ? 0.6 : 0);
      const say = (step, keys, s, to, o = {}) => { if (c.done.has(step) || (c.on && c.last === w.day && SLOW.has(step)) || (!c.on && !o.open) || s === undefined || s === null || to === undefined || to === null || !keys) return;
        const { open, end, not, n, slots, day0, w: more, must, ...rest } = o; if (day0 && w.ev[c.ev ?? c.bond?.ev]?.day !== w.day && step !== 'hit') return; if (typeof to === 'number' && !here(p(to))) return;
        const S = p(s), ear = typeof to === 'number' || to === 'police' ? to : (z, q) => q.id === not || q.t.age < 13 || (to === 'home' && q.household !== S.household) || (!c.people.includes(q.id) && (c.people.length > 3 || !(q.household === S.household || warm(S, q.id) > 0.3))) || q.id === rest.x ? null : (c.people.includes(q.id) ? 1.6 : 0.6) + warm(S, q.id) * 0.5 + (taken(q.id) ? 0.4 : 0);
        add(keys, s, ear, { how: 'sees', ...rest, who: c.on && step !== 'taken' ? c.a : rest.x ?? c.a, x: rest.x, ev: rest.ev ?? c.ev ?? c.bond?.ev, loose: true, chain: c, step_: step, end, must: must || (c.on && TURN.has(step)), w: (more ?? 4) + (c.on ? 0.6 + (end ? 0.6 : 0) : start) + r() * 0.2, slots: { ...(n === undefined ? {} : { n: String(n) }), ...slots } }); };
      STEPS[c.k](w, c, p, say); if (c.on && !ended(c) && !(c.k === 'leave' && c.bond && !c.bond.shut && w.day < 28) && (c.closing || (w.day >= 25 && w.day - c.last > 1))) nothing(w, c, p, say); if (c.held && w.ev[c.held.ev].day === w.day) say('no', 'nam.cells.no', c.held.guard, c.held.who, { cells: true, ev: c.held.ev }); }
  }
  // Still to be said, and still a place for it?
  const NAMED = new Set(['let-go', 'cut', 'unmoved', 'denied']);
  const allow = (w, t) => { const c = t.chain; if (t.echo) return echoes.includes(t.echo); return !c.over && !c.done.has(t.step_) && (c.on || fib(w, c) || c.k === 'paper' || c.k === 'name' || c.k === 'cells' || list.filter(q => busy(w, q)).length < ACTIVE); };
  function heard(w, t, s, l, inside) { const c = t.chain; if (!c) return; if (t.echo) { for (let i = echoes.length - 1; i >= 0; i--) if (echoes[i].c === c) echoes.splice(i, 1); return; }
    const e = inside && ECHO[c.k]?.[t.step_]?.(c, s, t, l); if (e) { for (let i = echoes.length - 1; i >= 0; i--) if (echoes[i].c === c) echoes.splice(i, 1); echoes.push({ c, key: e[0], s: e[1], x: e[2], to: e[3] ?? undefined, v: e[4], ev: t.ev, step: `again.${t.step_}`, from: w.day + 1, until: w.day + 6, gone: e[2] !== undefined && !here(P(w)(e[2])) }); } c.on = true; c.last = w.day; c.done.add(t.step_); for (const q of [s.id, l.id]) if (!c.people.includes(q) && t.to !== 'police' && c.people.length < 4) c.people.push(q); if (t.end) { c.over = true; c.ended = w.day; } }
  // Two sides of the same thing: a chain tells it, so nobody else does.
  const owns = ev => list.some(c => c.on && (c.ev === ev || c.bond?.ev === ev));
  const led = id => list.some(c => c.on && (c.a === id || c.b === id) && (c.k !== 'leave' || c.bond));
  return { topics, allow, heard, led, owns, people: () => list.filter(c => c.on).flatMap(c => c.people), wants: id => list.some(c => alive(c) && (c.a === id || c.b === id) && (c.k !== 'leave' || c.bond)), list: () => list };
}
