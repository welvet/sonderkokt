// Which lines belong to whose story, and when one may be said. A story is a person: what they did, what was done to them, how it ended.
// Nothing here is shown. Everything is worked out from what has been said so far and from the world of today.
import { isKin } from './say.js';
import { makeAbsence } from './absence.js';
import { makeHidden } from './hidden.js';
import { makeChains } from './chains.js';
const alive = p => !p.dead && !p.gone;

// key or the start of one: [what it is, whose story, what has to have been heard first]
//   open: may begin a story.  mid: only after its cause.  A pool that is not here, and is not free, is never used.
const TROUBLE = /^(arrest|theft|hoard|inform|escape|questioning|petition\.free|shield)/, BODY = /^(failing|sick|nurse|cough|accident|triage)/, TAKEN = /^arrest/, DEAD = /^death/;
const RULES = {
  'gone.known': ['mid', 'x', /^(escape|lea|eco)/],
  'petition.nothing': ['mid', 's', /^petition/],
  'eco.out': ['mid', 'x', /^escape/], 'eco.wire': ['mid', 'x', /^escape/],
  'theft.home': ['open', 's'], 'theft.medicine.home': ['open', 's'], 'theft.lie': ['mid', 's', /^theft/], 'theft.told': ['open', 'x'], 'theft.faced': ['mid', 'to', /^theft/], 'theft.quiet': ['mid', 's', /^theft/],
  'hoard.home': ['mid', 'to', /^hoard/], 'hoard.lie': ['mid', 's', /^hoard/], 'hoard.told': ['open', 'x'], hoard: ['open', 's'],
       
   
  'arrest.police': ['open', 'to'], 'arrest.taken': ['open', 's'], 'arrest.why': ['mid', 'x', TAKEN], 'arrest.kin': ['open', 'x'], 'arrest.heard': ['open', 'x'], 'arrest.again': ['mid', 'x', TAKEN],
  'release.heard': ['mid', 'x', TAKEN], release: ['mid', 'to', TAKEN], released: ['mid', 's', TAKEN], questioning: ['mid', 'to', TAKEN],
  'shield.told': ['mid', 'to', /^shield/], shield: ['open', 'x'],   
  'petition.free': ['mid', 'x', TAKEN], 'petition.child': ['open', 's'], petition: ['open', 's'], ignored: ['mid', 's', /^petition$/], 'granted.envy': ['mid', 'x', /^granted/], granted: ['mid', 's', /^petition$/],
   'escape.kin': ['open', 'x'], 'escape.heard': ['open', 'x'], 'escape.failed': ['open', 'x'], 
       
  'pawn.home': ['mid', 'to', /^pawn/], 'pawn.told': ['mid', 's', /^pawn/], pawn: ['open', 's'], 'childbread.after': ['mid', 'x', /^childbread/], 'childbread.ask': ['open', 'to'], childbread: ['open', 's'], 'going-without': ['open', 's'],
  attack: ['open', 'to'], 'attack.victim.after': ['mid', 's', /^attack/], 'attack.victim': ['mid', 's', /^attack/], 'attack.after': ['mid', 'to', /^attack/], 'attack.heard': ['open', 'x'], 'attack.quiet': ['mid', 's', /^attack/],
  'accident.hurt': ['mid', 's', /^accident/], 'accident.to': ['mid', 'to', /^accident/], 'accident.heard': ['open', 'x'], accident: ['open', 'x'],
  'failing.self': ['mid', 's', BODY], failing: ['open', 'x'], sick: ['mid', 's', BODY], 'nurse.about': ['open', 'x'], nurse: ['mid', 'to', BODY], 'cough.heard': ['open', 'to'], cough: ['mid', 's', BODY], better: ['mid', 'x', BODY], 'better.self': ['mid', 's', BODY], caught: ['mid', 's', BODY],
  'triage.after': ['mid', 's', /^triage/], triage: ['open', 'to'], nodose: ['mid', 's', BODY],
  'death.cells': ['open', 'x'], 'death.here': ['open', 'x'], 'death.kin': ['open', 'x'], 'death.heard': ['open', 'x'], burial: ['mid', 'x', DEAD],
  'said.after': ['mid', 's', /^said$/], 'said.other': ['mid', 's', /^said$/], said: ['mid', 'to', BODY], 'outburst.after': ['mid', 's', /^outburst/], 'outburst.heard': ['mid', 'x', /^outburst/], outburst: ['open', 's'],
  'amends.found': ['mid', 's', TROUBLE], amends: ['mid', 'to', TROUBLE],   
  'speak.hush': ['mid', 'to', /^speak/], 'speak.heard': ['open', 'x'], speak: ['open', 's'], 'strike.heard': ['mid', 'x', /^strike/], strike: ['open', 's'],
   'death.why': ['mid', 'x', DEAD],    docked: ['open', 's'], 'docked.boss': ['mid', 'to', /^docked/],
  'promotion.to': ['mid', 'to', /^promotion/], 'promotion.heard': ['open', 'x'], 'promotion.desk': ['mid', 's', /^promotion/], promotion: ['open', 's'], 'armband.seen': ['open', 'x'], armband: ['open', 's'], reprimand: ['open', 's'], 'reprimand.boss': ['open', 'to'],
  'doorstep.guard': ['mid', 'to', TAKEN], doorstep: ['mid', 's', TAKEN], 
  'fac.martyr': ['mid', 'x', DEAD], sent: ['open', 'x'], 'last.': ['mid', 'who', /./], 'miss.': ['mid', 'who', /^(arrest|death|escape|sent)/],
};
// Talk that needs no story around it.
const FREE = /^(ration|claim$|shortage|cap\.|dark|sabotage\.heard|fac\.doubt|misreading|understood|mended$)/;
const NAMES = Object.keys(RULES).sort((a, b) => b.length - a.length), KNOWN = {};
const ruleOf = k => KNOWN[k] ??= (RULES[k] ?? RULES[NAMES.find(n => k.startsWith(n.endsWith('.') ? n : n + '.'))] ?? 'none');
// News: whoever was told, or told it, does not hear it again. The fact each of these states.
const TELLS = /^(arrest\.(heard|again|why)|death\.(heard|cells|why)|escape\.(heard|failed)|accident\.heard|release\.heard|attack\.heard|theft\.told|hoard\.told|informer\.told|promotion\.heard|armband\.seen|speak\.heard|affair\.seen|strike\.heard|fetched\.heard)$/, ONCE = /^(theft|hoard|informer|affair|promotion|armband)/;
const factOf = (t, first) => { const k = t.keys[0], x = t.x ?? t.s, f = k.split('.')[0]; if (t.step_ === 'taken') return `arrest:${x}:${t.ev}`; if (t.chain) return null; if (k === 'arrest.why.none') return null; if (!TELLS.test(k) && !(first && /^(arrest|death|escape)\./.test(k))) return null; return /\.why$/.test(k) ? `why:${f}:${x}:${t.ev}` : ONCE.test(k) ? `${f}:${x}` : `${f}:${x}:${t.ev}`; };
const TIMES = { 'arrest.heard': 1, 'death.heard': 2, released: 2, better: 1 };

// What is heard of one kind in a whole month, so that no month is only about the queue or the forms.
const MOST = { speak: 3, petition: 2, granted: 1, ignored: 2, misreading: 3, understood: 2, mended: 1, sabotage: 2, fac: 5, claim: 3, shortage: 2, dark: 1, going: 1, docked: 2, reprimand: 2, promotion: 6, hoard: 5, theft: 14, cap: 12, ration: 6 };
// The first line of these is said plainly.
const FIRST = [[/^arrest\.(kin|heard)$/, 'arrest.first'], [/^death\.(kin|heard)$/, 'death.first'], [/^escape\.(kin|heard)$/, 'escape.first'], [/^accident\.heard$/, 'accident.first'], [/^attack\.heard$/, 'attack.first'], [/^theft\.home$/, 'theft.first'], [/^theft\.told$/, 'theft.told.first'], [/^hoard$/, 'hoard.first'], [/^loan\.ask$/, 'loan.first'], [/^promotion$/, 'promotion.first'], [/^petition$/, 'petition.first']];

// How many homes and people a run follows. Few enough that nobody is lost from sight.
const HOMES = 4, CAST = 5, QUIET = 3, OFTEN = { want: 2, well: 3, nothing: 3, asked: 1, stayed: 3, hurt: 2, sore: 3 };

export function makeThreads() {
  const count = {}, fam = k => k.split('.')[0], full = k => (count[fam(k)] ?? 0) >= (MOST[fam(k)] ?? 99);
  const mids = {}; // how often somebody has come back to one matter
  const all = new Map(), knows = {}, named = {}, absence = makeAbsence(), hidden = makeHidden(), chains = makeChains(), learn = (id, f) => (knows[id] ??= new Set()).add(f);
  const get = id => all.get(id), subject = t => t.free ? null : t.own ? t.who : ({ s: t.s, x: t.x, to: typeof t.to === 'number' ? t.to : undefined, victim: t.victim, who: t.who })[ruleOf(t.keys[0])[1]];
  const kin = (w, a, b) => a !== undefined && b !== undefined && w.people[a] && (a === b || isKin(w.people[a], b) || w.people[a].household === w.people[b].household);
  const cast = () => new Set([...all.keys(), ...chains.people(), ...hidden.people()]), follows = (w, id) => all.has(id) || absence.carries(id) || chains.people().includes(id) || hidden.people().includes(id);
  const crowded = (w, id) => { const homes = new Set([...all.keys()].map(i => w.people[i].household)); return homes.size >= HOMES && !homes.has(w.people[id].household); };
  // Something small may bring in somebody new in the first days, something big a little longer. After that a run stays with the people it has.
  let quiet_ = false; // a month in which little is heard lets more people in
  const near = (w, id) => quiet_ || cast().size < 4 || (all.size < 5 && w.day > 5) || [...cast()].some(c => kin(w, c, id) || (w.people[c].ties[id]?.warmth ?? 0) > 0.45);
  const room = (w, t, who) => { if (/^escape\.(kin|heard|first)/.test(t.keys[0]) && w.people[who]?.gone && w.day < 30) return true; // who got out is always spoken of
    if ((t.own && !quiet_) || !near(w, who)) return false; if (w.day > 24 && !/^(arrest|death|escape|failing|sick)/.test(t.keys[0])) return false;  if (crowded(w, who)) return false; const c = cast(), big = t.w >= 2.9; if (quiet_ && w.day < 24 && (big || t.w >= 2.1 || w.day < 9) && all.size < CAST) return true; if (all.size >= CAST && !(big && all.size < CAST + 2 && (chains.wants(who) || [...all.keys()].some(id => kin(w, id, who))))) return false; if (c.has(who)) return w.day < 29 && (big || all.size < 6); if (c.size >= CAST + 3) return false; const quiet = w.day < 20 && all.size < 4; if (t.own) return quiet || w.day < 8 && [...all.values()].filter(x => x.small).length < 2; return quiet || (big ? w.day < 22 && c.size < CAST + 1 : w.day < 4 && c.size < 5); };
  // null: not to be said. Otherwise how much it matters.
  function weigh(w, t) {
    const k = t.keys[0]; if (t.news) return { who: t.x, plus: 0, news: true }; if (t.mid) return { mid: true, plus: 0 }; if (t.keep) return t.keep.done?.has(t.step_) || t.keep.last === w.day ? null : { chain: true, plus: 0.6 }; if (t.room) return t.room.done.has(t.step_) || (!t.must && t.room.last === w.day) ? null : { chain: true, plus: 0.6, ...(t.must && get(t.x) ? { who: t.x } : {}) }; if (t.chain) return chains.allow(w, t) && (t.chain.on || !crowded(w, t.who)) ? { chain: true, who: t.who, plus: 0.6 } : null; if (t.ev !== undefined && chains.owns(t.ev)) return null; if (t.hid) return hidden.still(t) ? { hid: true, plus: 0.6 } : null; if (full(k) && !t.idle && !t.close) return null; if (t.free || FREE.test(k)) return { free: true, plus: 0 };
    const rule = t.own ? [t.step ? 'mid' : 'open', '', null] : ruleOf(k); if (rule === 'none') return null;
    const who = subject(t); if (t.only && !get(who)) return null; if (who === undefined || who === null || !w.people[who]) return null; const th = get(who);
    if (!th) return rule[0] === 'open' && room(w, t, who) ? { who, plus: [...all.keys()].some(id => kin(w, id, who)) ? 0.9 : 0, begins: true, first: firstOf(w, t, null) } : null;
    if (th.heard.some(h => h.key.startsWith('last.')) && !/^(death|escape|release)/.test(k)) return null; // after that only news
    const X = w.people[who]; if (X.dead && !/^(death|burial|fac\.martyr|last|miss|inform)/.test(k)) return null; if (X.held && /^(attack|better|nurse|failing|accident|theft\.told|promotion|speak|release)/.test(k)) return null;
    if (/^(inform(\.about|\.hypocrite|\.police|\.duty|\.spite|\.invented|\.sorry)?|theft\.told|shield)$/.test(k) && th.heard.some(h => TAKEN.test(h.key))) return null; // nobody reports or gossips about what the police have already acted on
    if (/^(ignored|petition\.nothing|granted)$/.test(k) && th.heard.some(h => h.day === w.day && /^petition/.test(h.key))) return null; // asked today, so no answer yet
    if (t.own && t.step && !th.heard.some(h => h.ev === t.ev)) return null;
    if (rule[0] === 'mid' && rule[2]) { const h = th.heard.filter(h => rule[2].test(h.key) && (rule[3] !== 'by' || h.s === t.s)); if (!h.length) return null; }
    if (/^informer/.test(k)) { const named = t.x ?? t.to; if (th.blamed !== undefined && th.blamed !== named) return null; } // the stairs settle on one name
    const taken = th.heard.filter(h => TAKEN.test(h.key)); if (/^arrest\.(kin|heard|why)/.test(k) && taken.length && !taken.some(h => h.ev === t.ev && !/police|taken/.test(h.key)) && taken.some(h => h.ev !== t.ev)) return null; // a second arrest is told as a second one
    if (k === 'arrest.police' && taken.some(h => h.ev === t.ev)) return null;
    if (/^arrest\.(kin|heard|why)/.test(k) && w.ev[t.ev]?.actor === t.s) return null; // the guard who did it does not wonder about it
    if (k === 'arrest.why.none' && knows[t.s]?.has(`why:arrest:${t.x}:${t.ev}`)) return null; // they have been told why
    const same = th.heard.filter(h => h.key === k && h.ev === t.ev).length; if (same >= (TIMES[k] ?? 1)) return null;
    const today = th.heard.filter(h => h.day === w.day).length; if (t.w >= 2.9) th.big = true; if (today >= 3 || (today === 2 && t.w < 2.9)) return null;
    const quiet = w.day - th.last; return { first: firstOf(w, t, th), who, plus: (chains.led(who) ? 1.2 : 0.4) + Math.min(2.4, quiet * 0.24) + (th.voices.has(t.s) ? 0.5 : 0) - today * 0.5 };
  }
  const firstOf = (w, t, th) => { const f = FIRST.find(f => f[0].test(t.keys[0]))?.[1]; if (!f || th?.plain.has(f)) return null; if (!/^(arrest|death)/.test(f) || !kin(w, t.s, t.x)) return [f];
    const e = w.ev[t.ev], bed = f === 'death.first' && ['hunger', 'illness', 'grief', 'wasting'].includes(e?.how) && w.people[t.s].household === w.people[t.x].household; return [bed ? 'death.first.bed' : f + '.kin', f]; };
  // Does this listener need to hear it?
  const news = (w, t, l, first) => { const f = factOf(t, first); if (!f) return true; const x = t.x ?? t.s; if (knows[l.id]?.has(f)) return false; return first && kin(w, t.s, x) ? w.people[x].household !== l.household || w.ev[t.ev]?.day === w.day : !kin(w, l.id, x); };
  // Somebody not named lately, to this pair, has to be named again.
  const fresh = (w, x, s, l) => { const n = named[x]; return !!n && w.day - n.day <= 1 && (n.s === s || n.l === s) && (!l || n.s === l || n.l === l); };
  function hear(w, t, s, l, text, who, pool, inside, place) {
    if (t.mid) { const k = `${t.keys[0].slice(4)}${s.id}`; mids[k] = (mids[k] ?? 0) + 1; }
    count[fam(t.keys[0])] = (count[fam(t.keys[0])] ?? 0) + 1;
    if (t.x !== undefined && t.x !== null && text.includes(w.people[t.x].name)) named[t.x] = { day: w.day, s: s.id, l: l.id };
    const f = factOf(t, /\.first/.test(pool)); if (f) for (const p of [s, l]) learn(p.id, f); absence.heard(w, t, s, l, pool); hidden.heard(w, t); chains.heard(w, t, s, l, inside);
    if (who === undefined) return; if (!all.has(who)) all.set(who, { who, small: t.own, big: t.w >= 2.9, heard: [], plain: new Set(), voices: new Set(), began: w.day, last: w.day }); const th = get(who), k = t.keys[0];
    th.heard.push({ key: k, ev: t.ev, s: s.id, l: l.id, day: w.day, x: t.x, home: inside && /^home/.test(place ?? 'home') }); if (/^informer/.test(k)) th.blamed = t.x ?? t.to; th.plain.add(pool.replace(/\.first.*/, '.first')); if (/^arrest\.(heard|again|why)/.test(k)) th.plain.add('arrest.first'); if (/^death\.(heard|cells|why)/.test(k)) th.plain.add('death.first'); th.last = w.day; th.voices.add(s.id); th.voices.add(l.id);
  }

  // What has come to an end without an event of its own: got well, never found out, never came back. And in the last days, everybody once more.
  function settle(w, gap = () => 0) {
    const out = [], P = id => w.people[id], add = (key, s, to, o) => { if (P(s) && alive(P(s)) && !P(s).held) out.push({ keys: [].concat(key), s, to, w: 2.6, how: 'sees', truth: 'true', from: 0, days: 0, ...o }); };
    for (const th of all.values()) { // somebody got out, or nearly, and it was only ever said at home
      const got = th.heard.filter(h => /^(escape|eco)/.test(h.key)); if (got.length && got.every(h => h.home) && w.day > got[0].day && w.day - got[0].day < 9) for (const q of w.people) if (q.id !== th.who && (kin(w, q.id, th.who) || th.voices.has(q.id)) && q.t.age > 12) add(P(th.who).gone ? 'eco.out' : 'eco.wire', P(th.who).held ? -1 : q.id, 'any', { x: th.who, ev: got[0].ev, out: true, w: 4.6, from: 0 });
    }
    for (const th of all.values()) {
      const X = P(th.who), x = th.who, last = re => th.heard.filter(h => re.test(h.key)).at(-1), first = re => th.heard.find(h => re.test(h.key)), ago = h => h ? w.day - h.day : -1;
      const near = () => { const b = absence.by(x); if (b !== undefined) return [b]; const f = w.people.filter(q => alive(q) && !q.held && q.id !== x && q.t.age > 12 && kin(w, q.id, x)).map(q => q.id); return f.length ? f : [...th.voices].filter(i => i !== x); };
      // Asked, and no answer heard: whatever the office did with it is said, if it is late.
      const asked = last(/^petition(\.first|\.joint)?$/); if (asked && ago(asked) >= 4 && alive(X) && !X.held && Number.isInteger(asked.ev) && !last(/^(granted|ignored)/)) { const yes = w.ev.some(e => e.type === 'granted' && e.causes?.includes(asked.ev)); add(yes ? 'granted' : 'petition.nothing', x, 'any', { close: true, ev: asked.ev, who: x, w: 3.6 }); }
      // Got away: a few days later somebody left behind says what is known, or that nobody knows.
      const out_ = X.gone && first(/^(escape|lea\.(one|two|without)|eco\.out)/); if (out_ && w.day - Math.max(X.gone, out_.day) >= 2 && !last(/^gone/)) for (const s of near()) add('gone.known', s, 'any', { x, who: x, ev: out_.ev, loose: true, w: 4.4 });
      const ill = last(BODY), well = last(/^better/), theft = last(/^theft/), took = last(TAKEN);
      if (alive(X) && !X.held && ill && ago(ill) >= 3 && !well && (!took || took.day < ill.day - 2) && !last(/^released?/) && X.s.illness < 0.25 && X.s.health > 0.35) { for (const s of near()) add('better', s, 'any', { x, ev: ill.ev }); add('better.self', x, 'close', { ev: ill.ev }); }
      if (alive(X) && !X.held && theft && ago(theft) >= 6 && !last(/^(arrest|theft\.quiet)/) && P(x).id === theft.s) add('theft.quiet', x, 'home', { ev: theft.ev });
      const hit = first(/^attack/); if (hit && ago(hit) >= 4 && hit.ev !== undefined) { const e = w.ev[hit.ev]; if (e?.actor !== undefined && e.target === x) add('attack.quiet', x, 'close', { x: e.actor, ev: hit.ev, who: x }); }
      if (w.day >= 27 && (th.heard.length > 2 || th.heard.some(h => /^(small|theft|hoard|petition)/.test(h.key))) && !last(/^last/)) {
        const o = { x, who: x, ev: 'last', w: 5 + (w.day - 27) * 0.7 }, me = { ...o, x: undefined };
        if (X.dead || X.gone || X.held) continue; // the one who misses them speaks
        if (absence.carries(x)) me.w -= 0.8;
        if (X.t.age <= 12) add('last.child', x, 'any', me);
        else {
          const small = th.heard.filter(h => /^small\.(?!pastime)/.test(h.key) && h.key).at(-1)?.key.split('.')[1], did = re => th.heard.some(h => re.test(h.key));
          if (X.s.illness > 0.4 || X.s.health < 0.3) add('last.ill', x, 'any', me); else if (took) add('last.back', x, 'any', me);
          else if (small) add(`last.${small}`, x, 'any', me); else if (did(/^promotion/)) add('last.boss', x, 'any', me); else if (did(/^(theft|hoard)/)) add('last.taker', x, 'home', me);
          add(X.s.hunger > 0.45 ? 'last.hungry' : 'last.plain', x, 'any', { ...me, w: me.w - 1 }); }
      }
    }
    // Somebody we have not heard of for some days: what happened to them is still there.
    const quiet = id => Number.isInteger(id) && P(id) && alive(P(id)) && !P(id).held && gap(id) >= QUIET, closed = id => !!get(id)?.heard.some(h => h.key.startsWith('last.')), still = (key, s, x, o = {}) => { if (!closed(s) && !closed(x) && (quiet(s) || quiet(x)) && P(s).t.age > 12 && (mids[`${key}${s}`] ?? 0) < (OFTEN[key] ?? 3)) add(`mid.${key}`, s, 'any', { x, who: s, ev: `mid${key}${s}`, mid: true, loose: true, w: 3.2, rest: 3, ...o }); };
    const ago_ = (x, re) => w.day - (get(x)?.heard.filter(h => re.test(h.key)).at(-1)?.day ?? -99);
    for (const c of chains.list()) { if (!c.on) continue; const { a, b, k } = c, there = id => P(id) && alive(P(id));
      if ((k === 'name' || k === 'cells') && P(b).held && get(b)?.heard.some(h => TAKEN.test(h.key))) still('guilt', a, b);
      if (k === 'leave' && !c.bond && !c.over && there(a) && P(a).wish) still('want', a, undefined); if (k === 'name' && c.done.has('nothing') && there(b) && !P(b).held) still('nothing', a, b);
      if (k === 'leave' && c.bond) for (const q of [a, b]) { if (!c.bond.shut) still('leave', q, undefined, { secret: true }); else if (c.bond.on && w.day > c.bond.on && there(q)) still('stayed', q, undefined, { secret: true }); }
      if (k === 'debt') { if (!c.bond.shut) still('owing', a, b); else if (c.bond.shut === 'broken' && there(a)) still('sore', b, a); }
      if (k === 'refused' && there(b)) still('sore', a, b); if ((k === 'blamed' && c.done.has('face') || k === 'price') && there(a)) still('sore', b, a); }
    for (const th of all.values()) { const x = th.who, X = P(x), by = absence.by(x), did = re => th.heard.some(h => re.test(h.key)), other = w.people.find(q => alive(q) && !q.held && q.id !== x && q.t.age > 12 && q.household === X.household)?.id;
      if (by !== undefined && X.held && did(TAKEN)) still('held', by, x); if (by !== undefined && X.dead && did(DEAD)) still('grief', by, x); if (!alive(X) || X.held) continue;
      if (did(/^released?/)) { still('back', x); if (other !== undefined) still('back.seen', other, x); } else if (did(/^better/) && ago_(x, /^better/) < 12) still('well', x); else if (did(/^petition(\.first)?$/)) still('asked', x);
      if (th.heard.some(h => /^(theft|hoard)/.test(h.key) && h.s === x && h.key !== 'theft.told')) still('taker', x); if (did(/^attack/) && w.ev[th.heard.find(h => /^attack/.test(h.key)).ev]?.target === x) still('hurt', x); }
    chains.topics(w, add, id => !!get(id)?.heard.some(h => TAKEN.test(h.key)), id => cast().has(id)); absence.topics(w, [...all.values()], add, id => follows(w, id)); hidden.topics(w, add, cast());
    return out;
  }
  return { thin: v => { quiet_ = v; }, weigh, hear, settle, news, fresh, get, hidden: hidden.what, chains: chains.list, ids: () => [...all.keys()], known: follows, leads: id => all.has(id) || chains.led(id), list: () => [...all.values()] };
}
export { alive };
