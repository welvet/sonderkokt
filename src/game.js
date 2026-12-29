// The only module the screen talks to (wiki: game-api). It runs in a browser. Everything it returns is a plain copy made of what the
// office could see or was told: no hidden numbers, no causes, no true names behind a report.
import { buildRules } from './kernel/rules.js'; import { DEFS } from './packs.js'; import { makeWorld, stepPart, nextPart } from './kernel/sim.js';
import { alive, atLiberty, JOB, kin } from './kernel/world.js'; import { homeOf } from './kernel/places.js'; import { insight } from './kernel/insight.js';
import { CLOSABLE, LEVY, boss } from './kernel/orders.js'; import { stream } from './kernel/rng.js'; import { PLACES } from './map.js'; import { makeVoices } from './voices/index.js';

export const DAYS = 30, RATIONS = { full: 1, short: 0.85, thin: 0.68, half: 0.5 };
const CELLS = 12, VERSION = 1, clone = x => JSON.parse(JSON.stringify(x)), Cap = s => s[0].toUpperCase() + s.slice(1);
let built = null; const allRules = () => built ??= buildRules(DEFS.map(d => ({ ...d })));

// What an eye would see. Everything the simulation calls something else falls under one of these names.
export const DOING = ['wake', 'water', 'work', 'idle', 'learn', 'play', 'rest', 'talk', 'queue', 'eat', 'sleep', 'guard', 'ill', 'mourn', 'held', 'strike', 'post', 'speak', 'arrest', 'release', 'question', 'questioned', 'search', 'carry', 'visit', 'busy'];
const AS = { steal: 'carry', scavenge: 'carry', 'light-crate': 'carry', 'hide-food': 'carry', 'skim-medicine': 'carry', share: 'carry', sell: 'carry', 'mind-pawn': 'carry', sabotage: 'busy', leave: 'busy', letter: 'post', 'sick-note': 'post', nurse: 'visit', 'mind-ritual': 'busy', 'mind-pastime': 'busy', 'make-stove': 'busy', 'mind-write-capital': 'busy', 'mind-atone': 'busy', attack: 'busy', 'go-without': 'rest', withdraw: 'rest', stray: 'idle', teach: 'learn' };
const doing = x => DOING.includes(x) ? x : AS[x] ?? 'talk';
export const SCENES = ['arrest', 'release', 'question', 'search', 'strike', 'speak', 'meeting', 'quarrel', 'fight', 'hurt', 'death', 'birth', 'mourn', 'give', 'trade', 'letter', 'carry', 'embrace', 'nurse', 'burn', 'push', 'load', 'noise', 'teach', 'visit', 'work', 'talk', 'alone'];
const SEEN = { questioned: 'question', questioning: 'question', interview: 'question', searched: 'search', attack: 'fight', accident: 'hurt', 'burst-pipe': 'noise', wreck: 'noise', burial: 'mourn', burying: 'mourn', burning: 'burn', steal: 'carry', hoard: 'carry', cache: 'carry', 'kept-back': 'carry', found: 'carry', leave: 'carry', escape: 'carry', transfer: 'load', pack: 'load', 'labour-list': 'load', convoy: 'load', 'fac-levy': 'load', press: 'work', mend: 'work', mistake: 'work', sidejob: 'work', triage: 'nurse', fever: 'nurse', sickness: 'nurse', dose: 'nurse', medicine: 'nurse', lesson: 'teach', taught: 'teach', crush: 'push', doorstep: 'visit', stranger: 'visit', oranges: 'give', granted: 'give', 'going-without': 'give', ladle: 'give', blamed: 'quarrel', blackmail: 'talk', profiteer: 'trade', 'false-trade': 'trade', 'light-crate': 'load', served: 'push', named: 'speak' };
const scene = s => SCENES.includes(s.kind) ? s.kind : SEEN[s.kind] ?? (s.people.length > 1 ? 'talk' : 'alone');

// A death nobody reported: the office still counts them.
const gone = p => (p.dead && !p.kept) || p.gone, status = p => p.kept ? 'free' : p.dead ? 'dead' : p.gone ? 'missing' : p.held ? 'in custody' : 'free', living = w => w.people.filter(p => !gone(p));
const full = p => `${p.name} ${p.last}`;
// Public events the office hears of by itself, in the words of a short note.
const NOTE = { death: (w, p) => `${full(p)} is dead.`, birth: (w, p, e) => `${Cap(e.label)}.`, accident: (w, p) => `${p.name} is hurt.`, attack: (w, p) => `${p.name} was beaten.`, crush: (w, p) => `${p.name} was hurt in the crowd.`, arrest: (w, p) => `${p.name} is in the cells.`, escape: (w, p) => p.gone ? `${p.name} is not at home.` : `${p.name} was stopped at the grate.`, transfer: (w, p) => `${p.name} is gone. Signed for.`, strike: (w, p, e) => `${PLACES[e.post]?.name ?? 'A post'}: they are sitting down.`, shortage: () => 'The depot is empty.', theft: (w, p, e) => `Something is gone from the ${(PLACES[e.place]?.kind === 'home' ? 'block' : PLACES[e.place]?.name ?? 'depot').replace(/^The /, '').toLowerCase()}.`, speak: (w, p) => `${p.name} was loud in the queue.` };
for (const k of ['burial', 'misreading', 'dark', 'no-convoy', 'receipt', 'outburst', 'promotion', 'inspection', 'outage', 'convoy', 'stranger', 'verdict', 'sabotage', 'fever', 'mended', 'shortfall', 'strange-order', 'audit', 'fac-levy', 'correction', 'photograph', 'quota', 'oranges', 'burst-pipe', 'remains', 'labour-list', 'founders-day', 'sickness', 'requisition', 'amnesty', 'certificate', 'taken-in', 'infant-death']) NOTE[k] = (w, p, e) => `${Cap(e.label)}.`;
const DESK = { farm: 'farm', workshop: 'workshop', power: 'power', depot: 'depot', kitchen: 'kitchen', clinic: 'clinic', hall: 'clinic', plantyard: 'power', fields: 'farm' };

// The way out is no secret any more once a text the player was shown names it, or an arrest is seen there.
const NAMES_IT = /\bgrat(e|es|ing)\b|\btunnel\b|\bthe (old )?drain\b/i;

export function newGame(seed, { voices = makeVoices, rules = allRules(), knows = null } = {}) {
  seed = String(seed); const w = makeWorld(seed, rules, { urgent: true }), log = [], voice = voices?.(w) ?? null;
  let queue = [], answers = {}, done = 0, over = null, n = 0, reports = [], idle = 0, asked = [], numbers = count();
  const person = id => Number.isInteger(id) ? w.people[id] : undefined, next = () => { const part = nextPart(w); return { day: part === 'morning' ? w.day + 1 : w.day, part }; };

  // knows: after how many parts the player had heard of the grate. A saved run brings it along, in case the voices say other things now.
  const closable = () => Object.keys(CLOSABLE).filter(k => k !== 'grate' || (knows !== null && done >= knows));
  const notice = p => { if ((knows === null || done < knows) && (p.scenes.some(s => s.place === 'grate' && s.kind === 'arrest') || [...p.reports, ...p.lines, ...p.sheet, ...p.letters, ...p.urgent.flatMap(u => [u.line, ...u.options])].some(x => NAMES_IT.test(x.text)))) knows = done;
    // Until then a report from there says nothing about where.
    if (knows === null || done < knows) for (const r of [...p.reports, ...reports]) if (r.place === 'grate') r.place = null; return p; };

  // --- what the office is told ---
  function count() { // each figure as the person who signs it gives it
    const ill = living(w).filter(p => p.s.illness > 0.35).length, by = post => boss(w, post)?.id ?? null, m = boss(w, 'clinic'), skim = w.work?.skim, hides = skim && m && w.ev[skim.ev]?.actor === m.id && w.day - skim.day < 8;
    const c = boss(w, 'workshop'), short = w.due ? Math.max(0, 1 - (w.paidShown ?? 0) / w.due) : 0;
    return [['food', Math.round(w.bookFood), 'rations', by('depot')], ['harvest', w.claimed === undefined ? null : Math.round(w.claimed), 'rations', by('farm')], ['medicine', w.work ? Math.floor(w.work.meds) + (hides ? 1 : 0) : null, 'doses', by('clinic')],
      ['levy', w.day ? Math.round(100 * (1 - short)) : null, '%', c?.id ?? null], ['fuel', Math.round(100 * w.fuel / 12), '%', by('power')], ['ill', w.day ? Math.max(0, ill - (m && m.s.fear > 0.6 ? 2 : 0)) : null, 'people', by('clinic')]].map(([key, value, unit, by]) => ({ key, value, unit, by }));
  }
  function hear() { // what reached the office in the part that was just played
    const out = [], put = (text, o) => { if (text.length <= 100 && !out.some(r => r.text === text)) out.push({ day: w.day, part: w.part, text, place: null, person: null, by: null, ...o }); };
    for (const r of w.office ?? []) put(r.text, { place: r.place, person: r.person, by: r.by }); w.office = []; const told = new Set(out.map(r => r.person).filter(x => x !== null));
    for (const e of w.ev.slice(w.partFrom)) { const f = NOTE[e.type]; if (!e.pub || !f) continue; const id = e.target ?? e.about ?? e.actor, p = person(id) ?? null; if (p?.kept || (['escape', 'transfer', 'accident', 'arrest'].includes(e.type) && told.has(id))) continue; if (!p && ['death', 'accident', 'attack', 'crush', 'arrest', 'escape', 'transfer', 'speak'].includes(e.type)) continue;
      const by = boss(w, e.type === 'death' ? 'clinic' : DESK[e.place] ?? 'police'); put(f(w, p, e), { place: e.place ?? null, person: p?.id ?? null, by: by && by !== p ? by.id : null }); }
    return out;
  }
  const line = u => { const l = voice?.urgent?.(w, { kind: u.kind, who: u.who, about: u.people.find(p => p !== u.who), n: u.data.n }); return l?.text ? { who: l.speaker ?? u.who, text: String(l.text) } : { who: u.who, text: u.text }; };
  const show = u => clone({ id: u.id, kind: u.kind, day: u.day, part: u.part, until: u.until, place: u.place, people: u.people, line: u.line ??= line(u), options: u.options, silent: u.silent, answer: answers[u.id] ?? null });
  const card = p => { const i = insight(w, p), home = +homeOf(w, p).slice(5), c = { id: p.id, name: full(p), first: p.name, sex: p.sex, age: p.t.age, job: p.post ? JOB[p.post][p.rank] : p.t.age < 16 ? 'child' : 'no post', post: p.post, block: p.block, household: p.household, home: `home:${home}`, family: Object.entries(p.ties).filter(([id, t]) => kin(t) && (t.kind !== 'partner')).map(([id, t]) => ({ id: +id, kind: t.kind })), status: status(p), file: i.file, signs: gone(p) || p.kept ? [] : i.signs }; return c; };
  function warnings() { const L = [], add = (kind, text) => L.push({ kind, text }); if ((w.unpaid ?? 0) >= 2) add('replaced', (w.debts ?? 0) >= 3 ? `The carts went up light for ${w.unpaid} days. They will send somebody.` : `The carts went up light for ${w.unpaid} days. They will take people instead.`); if (w.crowded) add('stormed', `The square is full for the ${['first', 'second', 'third'][w.crowded - 1] ?? 'last'} night. There are ${atLiberty(w).filter(p => p.post === 'police').length} guards.`); if (living(w).length <= 39) add('empty', `${living(w).length} names left on the list.`); if (idle) add('stopped', 'More than half the posts stood empty today.'); return L; }

  // --- orders ---
  const guards = () => atLiberty(w).filter(p => p.post === 'police').length, sends = ['question', 'arrest', 'search'], used = () => queue.filter(o => sends.includes(o.type)).length;
  // null if the order can be given, or one short line that says why not
  function refuse(o) {
    if (over) return 'It is over.'; if (!o || typeof o !== 'object') return 'No such order.'; const p = 'person' in o ? person(o.person) : null, same = q => q.type === o.type && q.person === o.person && q.home === o.home && q.place === o.place; if ('person' in o && !p) return 'Nobody has that name.';
    if (p) { if (gone(p)) return p.dead ? `${p.name} is dead.` : `${p.name} is gone.`; if (o.type !== 'medicine' && p.t.age < 14) return `${p.name} is ${p.t.age} years old.`; }
    if (sends.includes(o.type)) { if (queue.some(same)) return 'That order has been given.'; if (used() >= guards()) return 'No guard is free.'; }
    switch (o.type) {
      case 'ration': return !Object.hasOwn(RATIONS, o.to) ? 'No such ration.' : w.ration === RATIONS[o.to] ? 'That is the ration now.' : null;
      case 'levy': return !Object.hasOwn(LEVY, o.to) ? 'No such order.' : (w.send ?? 1) === LEVY[o.to] ? 'That is the order now.' : null;
      case 'announce': return w.lastClaim !== undefined && w.day - w.lastClaim < 4 ? 'They heard it this week.' : null;
      case 'patrols': return !!w.policies.searches === !!o.on ? (o.on ? 'They are walking already.' : 'Nobody is walking.') : null;
      case 'close': return !closable().includes(o.place) ? 'That cannot be closed.' : w.closed?.[o.place] !== undefined ? 'It is closed.' : null;
      case 'open': return !closable().includes(o.place) ? 'That cannot be closed.' : w.closed?.[o.place] === undefined ? 'It is open.' : null;
      case 'question': return p ? null : 'Question whom?';
      case 'arrest': return !p ? 'Arrest whom?' : p.held ? `${p.name} is in the cells.` : w.people.filter(q => q.held).length + queue.filter(q => q.type === 'arrest').length >= CELLS ? 'The cells are full.' : null;
      case 'release': return !p ? 'Release whom?' : !p.held ? `${p.name} is not in the cells.` : null;
      case 'search': return PLACES[o.home]?.kind !== 'home' || !living(w).some(q => homeOf(w, q) === o.home) ? 'Nobody lives there.' : null;
      case 'move': return !p ? 'Move whom?' : p.held ? `${p.name} is in the cells.` : p.t.age < 16 ? `${p.name} is ${p.t.age} years old.` : !Object.hasOwn(JOB, o.post) ? 'There is no such post.' : p.post === o.post ? `${p.name} works there now.` : null;
      case 'medicine': return !p ? 'For whom?' : (numbers.find(n => n.key === 'medicine').value ?? 0) <= queue.filter(q => q.type === 'medicine').length ? 'There is no dose left.' : null;
      case 'petition': return !w.petitions?.includes(o.id) ? 'There is no such petition.' : typeof o.yes !== 'boolean' ? 'Yes or no?' : null;
      default: return 'No such order.'; }
  }
  const FIELDS = { ration: ['to'], levy: ['to'], announce: [], patrols: ['on'], close: ['place'], open: ['place'], question: ['person'], arrest: ['person'], release: ['person'], search: ['home'], move: ['person', 'post'], medicine: ['person'], petition: ['id', 'yes'] };
  // A new order about the same thing takes the place of the old one.
  const about = o => ({ ration: 'ration', levy: 'levy', announce: 'announce', patrols: 'patrols', close: 'place ' + o.place, open: 'place ' + o.place, move: 'move ' + o.person, release: 'release ' + o.person, medicine: 'medicine ' + o.person, petition: 'petition ' + o.id })[o.type];
  function compile() {
    const last = t => queue.findLast(o => o.type === t), ids = t => queue.filter(o => o.type === t).map(o => o.person), o = { patient: true, replied: queue.some(q => q.type === 'petition'), answers, arrest: ids('arrest'), release: ids('release'), actions: [], grant: (_, e) => queue.find(q => q.type === 'petition' && q.id === e.id)?.yes };
    if (last('ration')) o.ration = RATIONS[last('ration').to]; if (last('patrols')) o.searches = !!last('patrols').on; if (last('announce')) o.claim = 1;
    o.actions = queue.filter(q => ['levy', 'close', 'open', 'question', 'search', 'move', 'medicine'].includes(q.type)).map(({ ref, ...q }) => q); return o;
  }

  function play() {
    if (over) return null; const orders = compile(); const at = {}; if (queue.length) at.orders = queue.map(({ ref, ...o }) => o); if (Object.keys(answers).length) at.answers = { ...answers }; if (queue.length || at.answers) log.push({ at: done, ...at });
    const named = [...queue.map(o => o.person), ...queue.filter(o => o.home).map(o => living(w).find(p => homeOf(w, p) === o.home)?.id), ...(w.urgent?.open ?? []).flatMap(u => u.people)].filter(Number.isInteger); asked.push(...named); if (orders.claim) w.lastClaim = w.day; const sent = w.sent ?? 0;
    queue = []; answers = {}; stepPart(w, orders); done++; const part = w.part; if (part === 'work') w.paidShown = w.sent - sent;
    if (part === 'morning' || part === 'work' || w.day === 1) numbers = count();
    if (part === 'work') { const posts = w.people.filter(p => p.post && !p.dead && !p.gone).length, on = Object.entries(w.actions).filter(([k]) => ['work', 'slack', 'double'].includes(k)).reduce((s, [, v]) => s + v, 0); idle = on < 0.5 * Math.max(posts, 32) ? idle + 1 : 0; }
    const heard = hear(); reports = [...reports, ...heard].filter(r => r.day > w.day - 3);
    if (living(w).length < 35) over = { kind: 'empty', day: w.day }; else if ((w.crowded ?? 0) >= 4) over = { kind: 'stormed', day: w.day }; else if (idle >= 3) over = { kind: 'stopped', day: w.day }; else if ((w.unpaid ?? 0) >= 8) over = { kind: 'replaced', day: w.day }; else if (w.day === DAYS && part === 'sleep') over = { kind: 'done', day: w.day };
    if (over) for (const u of w.urgent?.open ?? []) u.shut = true;
    return notice(clone({ day: w.day, part, stays: w.today.stays.filter(s => s.part === part).map(s => ({ person: s.person, place: s.place, doing: doing(s.doing), with: s.with })), scenes: w.today.scenes.filter(s => s.part === part).map(s => ({ id: s.id, place: s.place, people: s.people, kind: scene(s), weight: s.weight })).sort((a, b) => b.weight - a.weight),
      dark: w.today.dark[part] ?? [], lines: lines(), sheet: part === 'morning' ? papers(voice?.report?.(w)) : [], letters: papers(voice?.letters?.(w)), urgent: over ? [] : (w.urgent?.new ?? []).map(show), reports: heard, over }));
  }
  const lines = () => (voice?.hear(w) ?? []).map(l => ({ who: l.speaker ?? null, to: l.listener ?? null, text: String(l.text), place: l.place ?? null, scene: l.scene ?? null }));
  const papers = L => (L ?? []).filter(l => !w.people.some(p => p.kept && l.text.includes(p.name))).map(l => ({ who: l.speaker ?? null, text: String(l.text) }));

  function told() {
    const held = queue.map(({ ref, ...o }) => ({ id: ref, ...o }));
    return clone({ day: w.day, part: w.part ?? null, over, next: over ? null : next(), people: w.people.map(card), numbers, rules: { ration: Object.keys(RATIONS).find(k => RATIONS[k] === w.ration) ?? 'full', levy: Object.keys(LEVY).find(k => LEVY[k] === (w.send ?? 1)), patrols: !!w.policies.searches, closed: Object.keys(w.closed ?? {}), closable: closable() },
      petitions: (w.petitions ?? []).map(id => w.ev[id]).filter(e => !gone(w.people[e.actor])).map(e => ({ id: e.id, person: e.actor, day: e.day, free: e.free ?? null })), urgent: over ? [] : (w.urgent?.open ?? []).map(show), orders: held, reports, warnings: warnings() });
  }
  function end() { // facts only. The people are those the office had to do with, then the dead and the missing.
    const S = w.people.map(p => [p, status(p)]), c = s => S.filter(x => x[1] === s).length, first = (p, t) => w.ev.find(e => e.type === t && (e.target === p.id || e.about === p.id))?.day ?? null, order = [...new Set([...asked.slice().reverse(), ...S.filter(x => ['dead', 'missing', 'in custody'].includes(x[1])).map(x => x[0].id), ...w.people.map(p => p.id)])];
    const last = p => { const s = status(p), i = insight(w, p); if (s === 'dead') return `Died on day ${first(p, 'death') ?? p.dead}.`; if (s === 'missing') return w.ev.some(e => e.type === 'transfer' && e.target === p.id) ? `Sent for on day ${p.gone}.` : `Not seen since day ${p.gone}.`; if (s === 'in custody') return `In the cells since day ${p.held.since}.`; if (p.kept) return 'Collects a ration.'; return i.signs[0] && i.signs[0].length <= 60 ? Cap(i.signs[0]).replace(/\.?$/, '.') : p.post ? 'Went to work.' : 'At home.'; };
    return clone({ over, days: w.day, counts: { living: c('free') + c('in custody'), held: c('in custody'), dead: c('dead'), missing: c('missing'), levySent: Math.round(w.sent ?? 0), levyDue: Math.round(w.owed ?? 0), arrests: w.ev.filter(e => e.type === 'arrest').length },
      people: order.slice(0, 6).map(id => w.people[id]).map(p => ({ id: p.id, name: full(p), status: status(p), day: p.kept ? null : p.dead || p.gone || p.held?.since || null, last: last(p) })), lines: (over && voice?.ending?.(w) || []).map(l => ({ who: l.speaker ?? null, text: String(l.text) })) });
  }
  // Tells two versions of the rules apart.
  const sum = () => Math.floor(stream(...w.people.flatMap(p => [p.s.hunger, p.s.fear, p.stash]), w.food, w.ev.length)() * 2 ** 32);
  return {
    seed, told, play, end,
    can(o) { const why = refuse(o); return why ? { ok: false, why } : { ok: true }; },
    order(o) { const why = refuse(o); if (why) return { ok: false, why }; const x = { type: o.type }; for (const k of FIELDS[o.type]) x[k] = k === 'on' ? !!o[k] : o[k]; const a = about(x); if (a) queue = queue.filter(q => about(q) !== a); x.ref = ++n; queue.push(x); return { ok: true, id: n }; },
    cancel(id) { const was = queue.length; queue = queue.filter(o => o.ref !== id); return { ok: queue.length < was }; },
    answer(id, option) { const u = !over && w.urgent?.open.find(u => u.id === id); if (!u) return { ok: false, why: 'It is too late.' }; if (!u.options.some(o => o.id === option)) return { ok: false, why: 'That was not offered.' }; answers[id] = option; return { ok: true }; },
    save: () => clone({ v: VERSION, seed, done, sum: sum(), knows, log, now: { orders: queue.map(({ ref, ...o }) => o), answers } }), sum,
  };
}
// Plays the saved orders again from the first morning.
export function restore(save, opts) {
  const old = () => new Error('This run was saved with other rules and cannot be continued.'); if (save?.v !== VERSION) throw old(); const g = newGame(save.seed, { ...opts, knows: save.knows ?? null }), by = new Map(save.log.map(l => [l.at, l]));
  const give = l => { for (const o of l?.orders ?? []) if (!g.order(o).ok) throw old(); for (const [id, a] of Object.entries(l?.answers ?? {})) if (!g.answer(id, a).ok) throw old(); };
  for (let i = 0; i < save.done; i++) { give(by.get(i)); if (!g.play()) throw old(); } if (g.sum() !== save.sum) throw old(); give(save.now); return g;
}
