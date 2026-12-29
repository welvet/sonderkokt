import { clamp, pick, push, eff, tie, kin, free, alive, fit, FACTIONS, P, he, his, him, Cap, event, say, loss, learn, turn, die, phrase, causeIds, call, deed, witnesses, homeOf, meetingPlace, present, canBe, whereIs } from '../../api.js';

const ties = (w, p, f = () => true) => Object.entries(p.ties).map(([id, t]) => ({ q: P(w, id), t })).filter(({ q, t }) => !q.dead && !q.gone && !q.held && f(q, t));
const best = (a, f) => a.reduce((m, x) => (f(x) > (m ? f(m) : -Infinity) ? x : m), null);
// Where to wait for somebody: at their own door, or, if they have gone out for the night, wherever they are outside other people's homes.
const open = (w, q, own) => { const at = whereIs(w, q); return canBe(w, q, own) || !at || at.startsWith('home') || at === 'police' || at === 'cells' ? own : at; };
const adult = p => p.t.age >= 16;
const depHunger = (w, p) => Math.max(0, ...w.people.filter(q => !q.dead && !q.gone && q !== p && q.household === p.household).map(q => q.s.hunger));

const sin = (p, ev, victim) => { (p.sins ??= []).push({ ev, victim }); };

// Being robbed is personal: someone in the block did it, and nobody says who.
const robbed = (w, q, e, r) => { push(q, 'anger', 0.35, e.id); push(q, 'fear', 0.1, e.id); push(q, 'grievance', 0.1 * q.s.blame, e.id); if (q.t.age < 16) return;
  q.mem.push({ ev: e.id, victim: q.id, blamed: 'unknown', strength: 0.35, day: w.day }); if (!['avenge', 'free', 'truth'].includes(q.goal?.kind) && (q.t.volatile > 0.7 || q.t.greed > 0.6)) q.goal = { kind: 'truth', ev: e.id, for: q.id };
  say(w, q, `Found that someone had been at the food ${he(q)} had put by. The door had not been forced.`, e.id, 3); };

// A petition is about something that happened, never about the last petition.
const subject = (w, p) => { const e = causeIds(p, 'grievance', 5).map(i => w.ev[i]).find(e => !['ignored', 'petition'].includes(e.type) && !(e.actor === p.id)); return e ? e.about === p.id && e.mine ? e.mine : e.target === p.id && !e.mine ? 'the rations' : e.label : 'the rations'; };

const NIGHT = {
  rest: { place: 'here', can: () => ({}), terms: () => [[0.27]], do: (w, p) => push(p, 'fatigue', -0.1, 'life') },

  visit: { cd: 1, can: (w, p) => best(ties(w, p, (q, t) => t.warmth > 0.3 && q.household !== p.household), ({ q, t }) => t.warmth + q.s.grief + q.s.illness * 0.5),
    terms: (w, p, { q, t }) => [[0.08], [0.25 * eff(p, 'compassion')], [0.4 * q.s.grief * t.warmth], [0.15 * q.s.illness], [-0.2 * p.s.fatigue], [-0.3 * p.s.repute]],
    do: (w, p, { q, t }) => { const g = q.s.grief; push(q, 'grief', -0.12, 'life'); push(q, 'hope', 0.12, 'life'); push(p, 'hope', 0.05, 'life'); t.warmth = clamp(t.warmth + 0.05, -1, 1); const u = tie(q, p.id); u.warmth = clamp(u.warmth + 0.08, -1, 1); u.trust = clamp(u.trust + 0.05);
      if (g > 0.5) { const why = phrase(w, q, 'grief'); say(w, p, `Sat with ${q.name}${why ? ` after ${why}` : ''}.`, null, 2); say(w, q, `${p.name} came and sat with ${him(q)}.`, null, 2); } } },

  share: { cd: 1, can: (w, p) => p.stash > 0.6 ? best(ties(w, p, (q, t) => t.warmth > 0.2 && q.household !== p.household && q.s.hunger > 0.3 && q.s.hunger > p.s.hunger), ({ q, t }) => q.s.hunger + t.warmth) : null,
    terms: (w, p, { q, t }) => [[0.1], [0.6 * eff(p, 'compassion')], [0.35 * q.s.hunger], [0.2 * t.warmth], [-0.45 * p.t.greed], [-0.3 * p.s.hunger]],
    do: (w, p, { q }) => { p.stash -= 0.6; q.stash += 0.6; const e = event(w, 'gift', { actor: p.id, target: q.id, about: q.id, label: `${p.name}'s kindness` }); push(q, 'hope', 0.2, e.id); push(p, 'standing', 0.08, e.id); const u = tie(q, p.id); u.warmth = clamp(u.warmth + 0.15, -1, 1); u.owes++;
      say(w, p, `Gave ${q.name} food.`, e.id, 1.5); say(w, q, `${p.name} gave ${him(q)} food when there was none.`, e.id, 2); } },

  steal: { place: (w, p, { q }) => q ? homeOf(w, q) : { farm: 'fields', kitchen: 'kitchen' }[p.post] ?? 'depot', cd: 1, can: (w, p) => { if (!adult(p)) return null; const q = w.food > 4 && (p.post === 'depot' || p.post === 'kitchen' || p.post === 'farm') ? null : best(w.people.filter(q => !q.dead && !q.gone && q.block === p.block && q.household !== p.household && q.stash > 1 && !(p.ties[q.id]?.warmth > 0.4)), q => q.stash); return { q, access: !q && ['depot', 'kitchen', 'farm'].includes(p.post) }; },
    terms: (w, p, { q, access }) => [[-0.02], [0.65 * p.s.hunger, 'hunger'], [0.4 * depHunger(w, p) * p.t.compassion, 'hunger'], [0.45 * (p.t.greed - 0.4)], [access ? 0.18 : q ? 0.05 : -0.15], [-0.45 * eff(p, 'scruple')], [-0.35 * p.s.fear], [w.policies.searches ? -0.1 : 0], [0.2 * (0.5 - w.grip)]],
    do: (w, p, { q }, r, causes) => { let n = 1 + r() * 2; n = Math.min(n, q ? q.stash : w.food); if (n <= 0) return; p.stash += n; if (q) q.stash -= n; else w.food -= n;
      const from = q ? q.name : p.post === 'farm' ? 'the fields' : p.post === 'kitchen' ? 'the kitchen' : 'the depot', dep = depHunger(w, p) > 0.4;
      const e = event(w, 'theft', { actor: p.id, target: q?.id, offence: 0.35, causes, label: `the theft from ${from}`, did: v => `stolen from ${q && v ? v : from}` });
      const first = !p.did.steal; push(p, 'shame', 0.3 * p.t.scruple, e.id); if (q) { sin(p, e.id, q.id); robbed(w, q, e, r); }
      const why = p.s.hunger > 0.4 ? phrase(w, p, 'hunger') : null;
      say(w, p, `Stole food from ${from}${dep ? `, for the ones at home` : why ? `, because of ${why}` : ''}.${first && p.t.scruple > 0.55 ? ` ${Cap(he(p))} had never stolen before.` : ''}`, e.id, first ? 3 : 1);
      if (r() < 0.1 + (w.policies.searches ? 0.15 : 0)) { e.pub = true; push(p, 'file', 0.4, e.id); push(p, 'standing', -0.1, e.id); say(w, p, `Was seen, and it was written down.`, e.id, 3); } witnesses(w, p, e, r); } },

  // The police pay for a name once: an offence already reported is no longer news.
  // What happened in the street is no news to them either.
  inform: { place: 'police', cd: 8, can: (w, p) => { if (!adult(p)) return null; const o = p.knows.map(k => ({ k, e: w.ev[k.ev], q: P(w, k.actor) })).filter(o => o.e.offence && !o.e.pub && !o.q.dead && !o.q.gone && !o.q.held && !o.e.reported?.[o.q.id] && !p.told?.[o.k.ev] && o.e.target !== o.q.id); return best(o, o => o.e.offence - (p.ties[o.q.id]?.warmth || 0)); },
    terms: (w, p, { q, e, k }) => { const x = p.ties[q.id]?.warmth || 0; return [[k.from === null ? -0.26 : -0.38], [0.2 * (w.grip - 0.6)], [0.45 * p.t.conform * p.s.belief, 'belief'], [e.offence < 0.3 && x > -0.2 ? -0.2 : 0], [0.12 * p.s.hunger, 'hunger'], [0.35 * p.s.fear, 'fear'], [x < 0 ? -0.5 * x : -0.75 * x], [p.informer ? 0.12 : 0], [0.2 * e.offence], [-0.3 * eff(p, 'compassion')], [p.goal?.kind === 'avenge' && p.goal.who === q.id ? 0.4 : 0, p.goal?.ev]]; },
    do: (w, p, { q, e, k }, r, causes) => { (e.reported ??= {})[q.id] = 1; (p.told ??= {})[k.ev] = 1; const f = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, source: e.id, causes, wrong: e.actor !== q.id, label: `the report against ${q.name}`, did: n => `informed on ${n}` });
      push(q, 'file', 0.18 + 0.5 * e.offence, f.id); if (!p.informer) { p.informer = true; } const pay = Math.min(0.8, w.food); p.stash += pay; w.food -= pay; sin(p, f.id, q.id); const x = p.ties[q.id]?.warmth || 0; push(p, 'shame', 0.35 * p.t.compassion + (x > 0.2 ? 0.3 * x : 0), f.id);
      say(w, p, `Reported ${call(w, p, q.id)} to the police for having ${deed(w, p, e)}.${f.wrong ? ` It was not true, though ${he(p)} believed it.` : ''} They gave ${him(p)} extra bread.`, f.id, 4); witnesses(w, p, f, r, 0.05); } },

  denounce: { place: 'police', cd: 6, can: (w, p) => { if (!adult(p)) return null; const g = p.goal?.kind === 'avenge' && P(w, p.goal.who); if (g && !g.dead && !g.gone && !g.held && !p.hurt?.[g.id]) return { q: g, av: 1 }; const o = p.t.volatile + p.t.greed > 0.95 && best(ties(w, p, (q, t) => adult(q) && t.warmth < -0.4 && q.s.file < 0.5 && !p.hurt?.[q.id]), ({ t }) => -t.warmth); return o ? { q: o.q, av: 0 } : null; },
    terms: (w, p, { q, av }) => [[-0.24], [-0.25 * (p.did.denounce || 0)], [0.4 * p.s.anger, 'anger'], [0.4 * av, p.goal?.ev], [0.3 * -(p.ties[q.id]?.warmth || 0)], [0.2 * p.s.hunger, 'hunger'], [-0.45 * eff(p, 'scruple')], [-0.2 * eff(p, 'bold')]],
    do: (w, p, { q, av }, r, causes) => { const f = event(w, 'inform', { actor: p.id, target: q.id, about: q.id, invented: true, causes, label: `the denunciation of ${q.name}`, did: n => `denounced ${n}` });
      push(q, 'file', 0.36, f.id); sin(p, f.id, q.id); (p.hurt ??= {})[q.id] = 1; const about = av && w.ev[p.goal.ev].label; if (av) p.goal = { kind: 'quiet' }; push(p, 'shame', 0.35 * p.t.scruple, f.id);
      say(w, p, `Went to the police and accused ${q.name} of something ${he(q)} had not done${av ? `, in payment for ${about}` : ''}.`, f.id, 4); witnesses(w, p, f, r, 0.08); } },

  attack: { place: (w, p, { q }) => open(w, q, `yard:${q.block}`), meet: true, cd: 5, can: (w, p) => { if (p.t.age < 15 || eff(p, 'bold') + 0.7 * p.t.volatile < 0.85) return null; const g = p.goal?.kind === 'avenge' && P(w, p.goal.who); if (g && !g.dead && !g.gone && !g.held) return { q: g, av: 1 }; const o = p.s.anger > 0.5 && best(ties(w, p, (q, t) => adult(q) && t.warmth < -0.4), ({ t }) => -t.warmth); return o ? { q: o.q, av: 0 } : null; },
    terms: (w, p, { av }) => [[-0.39], [0.5 * p.s.anger, 'anger'], [0.4 * eff(p, 'bold'), 'grief'], [0.4 * av, p.goal?.ev], [0.4 * p.s.militancy, 'militancy'], [-0.4 * eff(p, 'scruple')], [-0.3 * p.s.fear]],
    do: (w, p, { q, av }, r, causes) => { const bad = r() < 0.1, e = event(w, 'attack', { actor: p.id, target: q.id, about: q.id, offence: 0.7, pub: true, causes, label: `the beating of ${q.name}`, mine: 'the beating', fate: 'was beaten in the street', did: n => `beaten ${n}` });
      (p.hurt ??= {})[q.id] = 1; push(p, 'file', 0.55, e.id); sin(p, e.id, q.id); push(p, 'anger', -0.6, e.id); push(p, 'shame', 0.5 * p.t.scruple, e.id);
      say(w, p, `Waited for ${q.name} after dark and beat ${him(q)}${av ? ` for ${w.ev[p.goal.ev].label}` : ''}.`, e.id, 5); if (p.t.scruple < 0.4) turn(w, p, e.id, 'blood');
      if (av) { p.goal = { kind: 'quiet' }; push(p, 'hope', -0.1, e.id); }
      if (bad) die(w, q, 'attack', { culprit: p.id, source: e.id, causes: [e.id] });
      else { push(q, 'health', -0.35, e.id); push(q, 'fear', 0.4, e.id); push(q, 'anger', 0.5, e.id); tie(q, p.id).warmth = -0.9; say(w, q, `${p.name} beat ${him(q)} badly after dark.`, e.id, 4); loss(w, e, q, 0.4, { culprit: p.id }); }
      for (const o of free(w)) if (o !== p) { if (o.block === p.block) { push(o, 'fear', 0.12 * (1 - o.s.numb), e.id); push(o, 'numb', 0.03, e.id); } } witnesses(w, p, e, r, 0.6); } },

  // After a wrecked turbine the plant is watched for a week.
  sabotage: { place: 'power', cd: 5, can: (w, p) => adult(p) && p.s.militancy > 0.3 ? {} : null,
    terms: (w, p) => [[-0.25], [w.wrecked && w.day - w.wrecked < 8 ? -0.35 : 0], [0.75 * p.s.militancy, 'militancy'], [0.4 * p.s.grievance, 'grievance'], [0.25 * eff(p, 'bold')], [['power', 'workshop'].includes(p.post) ? 0.12 : 0], [p.faction === 'door' ? 0.1 : 0], [-0.35 * p.s.fear], [-0.25 * eff(p, 'scruple')]],
    do: (w, p, _, r, causes) => { const e = event(w, 'sabotage', { actor: p.id, offence: 0.9, pub: true, causes, label: 'the wrecked turbine', did: n => n && n !== p.name ? `wrecked the machine that hurt ${n}` : 'wrecked the turbine' }); w.condition = clamp(w.condition * 0.78); w.wrecked = w.day;
      say(w, p, `Broke into the plant at night and wrecked a turbine${(x => x ? `. It had begun with ${x}` : '')(phrase(w, p, 'militancy'))}.`, e.id, 5);
      const v = r() < 0.7 && pick(r, present(w, 'power').filter(q => q !== p && q.post === 'power').concat(null));
      if (v) { sin(p, e.id, v.id); push(p, 'shame', 0.3 + 0.5 * p.t.scruple, e.id); const t = p.ties[v.id];
        if (r() < 0.4) { say(w, p, `${v.name} had been on shift.${t?.warmth > 0.3 ? ` ${Cap(he(p))} had not known ${he(v)} would be there.` : ''}`, e.id, 5); die(w, v, 'accident', { mystery: true, source: e.id, culprit: null, causes: [e.id] }); }
        else { push(v, 'health', -0.4, e.id); say(w, v, `Was burned when the turbine failed.`, e.id, 4); e.fate = 'was burned when the turbine failed'; loss(w, e, v, 0.45, { mystery: true }); } }
      witnesses(w, p, e, r, 0.08); } },

  recruit: { place: (w, p) => meetingPlace(p.faction), meet: true, scene: 'meeting', cd: 2, can: (w, p) => p.faction && p.s.commitment > 0.25 ? best(ties(w, p, (q, t) => adult(q) && !q.faction && t.warmth > 0.15 && t.trust > 0.3), ({ q, t }) => t.warmth + fit(q, p.faction) + q.s.grievance) : null,
    terms: (w, p, { t }) => [[0.0], [0.5 * p.s.commitment, 'commitment'], [0.2 * p.s.standing], [0.15 * t.trust], [-0.3 * p.s.fear]],
    do: (w, p, { q }, r) => { const shared = q.mem.some(m => m.strength > 0.3) && p.mem.some(m => m.strength > 0.3), u = tie(q, p.id), y = 0.4 * u.trust + 0.45 * fit(q, p.faction) + 0.4 * q.s.grievance + (shared ? 0.18 : 0) - 0.3 * q.s.fear;
      if (y > 0.42 + r() * 0.16) { const causes = causeIds(q, 'grievance'), e = event(w, 'join', { actor: q.id, target: p.id, about: q.id, causes, offence: p.faction === 'door' ? 0.4 : 0, label: `${q.name} joining ${FACTIONS[p.faction]}`, did: () => `joined ${FACTIONS[p.faction]}` }); q.faction = p.faction; push(q, 'commitment', 0.35, e.id); push(q, 'hope', 0.2, e.id); push(q, 'efficacy', 0.15, e.id); push(p, 'commitment', 0.08, e.id);
        const F = FACTIONS[p.faction], why = phrase(w, q, 'grievance'); e.did = () => `joined ${F}`; say(w, q, `${p.name} brought ${him(q)} to a meeting of ${FACTIONS[p.faction]}${shared ? '; they had both lost someone' : ''}. ${Cap(he(q))} joined${q.s.grievance > 0.3 && why ? `, because of ${why}` : ''}.`, e.id, 4); say(w, p, `Brought ${q.name} into ${FACTIONS[p.faction]}.`, e.id, 2); witnesses(w, q, e, r, 0.05); }
      else { u.trust = clamp(u.trust - 0.1); push(p, 'hope', -0.05, 'life'); } } },

  petition: { place: (w, p) => canBe(w, p, 'square') ? 'square' : 'here', doing: 'post', cd: 6, can: (w, p) => !adult(p) ? null : p.goal?.kind === 'free' && P(w, p.goal.who).held ? { q: P(w, p.goal.who) } : p.s.grievance > (p.did.petition ? 0.35 : 0.2) || p.s.hunger > (p.did.petition ? 0.45 : 0.36) ? {} : null,
    // Asking again takes more than asking once.
    terms: (w, p, { q }) => [[-0.08], [q ? 0 : -0.3 * (p.did.petition || 0)], [0.4 * p.s.grievance, 'grievance'], [q ? 0.4 : 0, p.goal?.ev], [0.35 * p.s.efficacy], [0.3 * p.s.trust], [-0.3 * p.s.fear]],
    do: (w, p, { q }, r, causes) => { const e = event(w, 'petition', { actor: p.id, pub: true, causes, label: `${p.name}'s petition`, free: q?.id }); (w.petitions ??= []).push(e.id); say(w, p, q ? `Petitioned the office to release ${call(w, p, q.id)}.` : `Petitioned the office about ${subject(w, p)}.`, e.id, 3); } },

  ask: { cd: 1, can: (w, p) => p.goal?.kind === 'truth' ? best(ties(w, p, (q, t) => adult(q) && t.trust > 0.2 && !(p.asked ??= {})[p.goal.ev + ':' + q.id]), ({ q, t }) => t.trust + 0.3 * q.s.standing) : null,
    terms: (w, p) => [[0.35], [0.3 * p.s.anger, 'anger'], [0.25 * eff(p, 'bold')], [0.2 * p.s.grief, 'grief'], [-0.3 * p.s.fear]],
    do: (w, p, { q }, r) => { p.asked[p.goal.ev + ':' + q.id] = 1; const e = w.ev[p.goal.ev], src = e.source !== undefined && w.ev[e.source] ? w.ev[e.source] : null;
      if (!src || src.actor === undefined) { say(w, p, `Asked ${q.name} what had really happened. ${q.name} did not know.`, null, 1.5); return; }
      if (src.actor === q.id) { say(w, p, `Asked ${q.name} who had done it. ${q.name} looked away and said ${he(q)} had no idea. It had been ${q.name}.`, src.id, 5); push(q, 'fear', 0.3, src.id); push(q, 'shame', 0.35, src.id); say(w, q, `${p.name} came and asked who had ${deed(w, q, src, p.goal.for)}. ${Cap(he(q))} said ${he(q)} did not know.`, src.id, 5); return; }
      const k = q.knows.find(k => k.ev === src.id); if (k) { learn(w, p, k, q.id); return; }
      // No one knows. Suspicion settles on whoever looks right.
      const sus = best(free(w).filter(x => x !== p && x !== q && adult(x) && x.id !== p.goal.for), x => x.s.repute * 1.2 - (q.ties[x.id]?.warmth || 0) * 0.5 - (p.ties[x.id]?.warmth || 0) * 0.5 + (x.informer ? 0.1 : 0) + (x.post === 'police' ? 0.15 : 0) + r() * 0.35);
      if (sus && r() < 0.38) learn(w, p, { ev: src.id, actor: sus.id }, q.id); else say(w, p, `Asked ${q.name} who had done it. ${q.name} did not know.`, null, 1.5); } },

  gossip: { cd: 1, can: (w, p) => { const ks = p.knows.filter(k => !P(w, k.actor).dead && (p.ties[k.actor]?.warmth || 0) < 0.4); if (!ks.length) return null; const o = best(ties(w, p, (q, t) => adult(q) && t.warmth > 0.2 && ks.some(k => q.id !== k.actor && !q.knows.some(x => x.ev === k.ev))), ({ t }) => t.warmth); return o && { ...o, k: ks.find(k => o.q.id !== k.actor && !o.q.knows.some(x => x.ev === k.ev)) }; },
    terms: (w, p, { t }) => [[0.14], [0.2 * p.t.volatile], [0.2 * p.s.anger], [0.15 * t.trust], [-0.3 * p.s.fear]],
    do: (w, p, { q, k }, r) => { let actor = k.actor; const foe = Object.entries(p.ties).find(([id, t]) => t.warmth < -0.4 && +id !== q.id && !P(w, id).dead); if (r() < 0.15 && foe && w.ev[k.ev].type !== 'attack') actor = +foe[0]; if (r() < 0.4 + 0.5 * tie(q, p.id).trust) learn(w, q, { ev: k.ev, actor }, p.id); } },

  confess: { cd: 9, can: (w, p) => { if (p.s.shame < 0.55 || !p.sins?.length) return null; for (const s of [...p.sins].reverse()) { const v = P(w, s.victim); if (s.told) continue; const to = !v.dead && !v.held && !v.gone ? v : best(alive(w).filter(q => q !== p && !q.held && kin(q.ties[v.id] || {})), q => q.ties[v.id].warmth); if (to && to !== p) return { s, v, q: to }; } return null; },
    terms: (w, p) => [[-0.2], [0.75 * p.s.shame, 'shame'], [0.4 * p.t.scruple], [-0.2 * p.s.fear], [p.past?.kind === 'wasting' ? 0.15 : 0]],
    do: (w, p, { s, v, q }) => { s.told = true; const src = w.ev[s.ev]; push(p, 'shame', -0.7, src.id); say(w, p, `Went to ${q.name} and confessed: it was ${he(p)} who had ${src.did(v === q ? him(q) : v.name)}.`, src.id, 5);
      const kind = eff(q, 'compassion') + 0.3 * tie(q, p.id).warmth - 0.6 * q.s.anger - 0.3 * q.s.grief > 0.45;
      if (kind) { say(w, q, `${p.name} came and confessed to having ${src.did(v === q ? him(q) : v.name)}. ${Cap(he(q))} let ${him(p)} sit down.`, src.id, 5); say(w, p, `${q.name} forgave ${him(p)}.`, src.id, 4); push(p, 'hope', 0.4, src.id); tie(q, p.id).warmth = 0.4; if (q.goal?.kind === 'avenge' || q.goal?.kind === 'truth') q.goal = { kind: 'quiet' }; }
      else { say(w, q, `${p.name} came and confessed to having ${src.did(v === q ? him(q) : v.name)}. ${Cap(he(q))} told ${him(p)} to get out.`, src.id, 5); if (!learn(w, q, { ev: src.id, actor: p.id }, p.id) || q.goal?.kind !== 'avenge') { tie(q, p.id).warmth = -0.8; push(q, 'anger', 0.5, src.id); } } } },

  forgive: { place: 'home', cd: 9, can: (w, p) => p.goal?.kind === 'avenge' && p.s.anger < 0.25 && w.day - w.ev[p.goal.ev].day > 4 && !P(w, p.goal.who).dead ? { q: P(w, p.goal.who) } : null,
    terms: (w, p) => [[-0.05], [0.6 * eff(p, 'compassion')], [0.25 * p.t.scruple], [-0.5 * p.s.anger], [0.15 * p.s.fatigue]],
    do: (w, p, { q }) => { p.goal = { kind: 'quiet' }; tie(p, q.id).warmth = -0.1; push(p, 'grievance', -0.3, 'life'); say(w, p, `Had meant to make ${q.name} answer for ${w.ev[p.mem.find(m => m.blamed === q.id)?.ev]?.label || 'it'}. Saw ${him(q)} in the bread queue, and found ${he(p)} no longer wanted to.`, null, 5); } },

  blackmail: { place: (w, p, { q }) => open(w, q, `stairs:${q.block}`), meet: true, cd: 7, can: (w, p) => { if (!adult(p)) return null; const o = p.knows.map(k => ({ e: w.ev[k.ev], q: P(w, k.actor) })).filter(o => o.e.offence && o.e.target !== p.id && o.e.about !== p.id && !p.priced?.[o.e.id] && !o.q.dead && !o.q.held && !o.q.gone && o.q.stash > 0.5 && (p.ties[o.q.id]?.warmth || 0) < 0.3); return best(o, o => o.q.stash); },
    terms: (w, p) => [[-0.08], [0.6 * p.t.greed], [0.35 * p.s.hunger, 'hunger'], [-0.5 * eff(p, 'scruple')], [0.15 * eff(p, 'bold')], [-0.2 * p.s.fear]],
    do: (w, p, { q, e }) => { (p.priced ??= {})[e.id] = 1; const n = Math.min(q.stash, 1.5); q.stash -= n; p.stash += n; const b = event(w, 'blackmail', { actor: p.id, target: q.id, about: q.id, offence: 0.3, label: `${p.name}'s threats`, did: v => `threatened ${v}` }); sin(p, b.id, q.id); push(q, 'fear', 0.35, b.id); push(q, 'anger', 0.4, b.id); tie(q, p.id).warmth = clamp(tie(q, p.id).warmth - 0.6, -1, 1); q.knows.push({ ev: b.id, actor: p.id, day: w.day, from: null });
      say(w, p, `Told ${q.name} ${he(p)} knew ${he(q)} had ${deed(w, p, e)}, and named a price.`, b.id, 4); say(w, q, `${p.name} knew ${he(q)} had ${deed(w, q, e)}, and made ${him(q)} pay for silence.`, b.id, 4); } },

  // One lie per friend: the police do not believe the second.
  shield: { place: 'police', cd: 6, can: (w, p) => adult(p) ? best(ties(w, p, (q, t) => t.warmth > (kin(t) ? 0.5 : 0.7) && q.s.file > 0.45 && !p.lied?.[q.id]), ({ q, t }) => q.s.file + t.warmth) : null,
    terms: (w, p, { q, t }) => [[-0.14], [0.35 * eff(p, 'compassion')], [0.45 * t.warmth * (kin(t) ? 1 : 0.7)], [0.2 * q.s.file], [-0.4 * p.s.fear], [-0.25 * p.t.conform], [p.post === 'police' ? 0.15 : 0]],
    do: (w, p, { q }, r) => { (p.lied ??= {})[q.id] = 1; const e = event(w, 'shield', { actor: p.id, target: q.id, about: q.id, offence: 0.4, label: `the lie ${p.name} told`, did: n => `lied to the police for ${q.name}` }); push(q, 'file', -0.45, e.id); push(p, 'file', 0.12, e.id); push(p, 'fear', 0.2, e.id); const u = tie(q, p.id); u.warmth = clamp(u.warmth + 0.3, -1, 1); u.owes++; say(w, p, p.post === 'police' ? `Took a page out of ${call(w, p, q.id)}'s file and burned it.` : `Lied to the police to protect ${call(w, p, q.id)}.`, e.id, 4); say(w, q, `${p.name} lied to the police for ${him(q)}.`, e.id, 3); witnesses(w, p, e, r, 0.03); } },

  court: { cd: 5, can: (w, p) => w.day > 3 && p.t.age >= 19 && !Object.values(p.ties).some(t => t.kind === 'spouse' || t.kind === 'partner') ? best(ties(w, p, (q, t) => t.kind === 'friend' && t.warmth > 0.5 && q.t.age >= 19 && Math.abs(q.t.age - p.t.age) < 11 && (q.ties[p.id]?.warmth || 0) > 0.45 && !Object.values(q.ties).some(x => x.kind === 'spouse' || x.kind === 'partner')), ({ t }) => t.warmth) : null,
    terms: (w, p, { t }) => [[-0.1], [0.45 * t.warmth], [0.3 * p.s.hope], [0.2 * eff(p, 'bold')], [-0.3 * p.s.grief]],
    do: (w, p, { q, t }) => { t.kind = 'partner'; tie(q, p.id).kind = 'partner'; t.warmth = clamp(t.warmth + 0.25); q.ties[p.id].warmth = clamp(q.ties[p.id].warmth + 0.25); for (const [a, b] of [[p, q], [q, p]]) { push(a, 'hope', 0.4, 'life'); const riv = a.faction && b.faction && a.faction !== b.faction; say(w, a, `${b.name} and ${he(a)} became lovers.${riv ? ` ${b.name} belonged to ${FACTIONS[b.faction]}; ${he(a)} belonged to ${FACTIONS[a.faction]}. Neither said so.` : ''}`, null, 4); } } },

  withdraw: { place: 'home', cd: 0, can: (w, p) => p.s.grief > 0.45 && p.s.efficacy < 0.4 ? {} : null,
    terms: (w, p) => [[0.0], [0.45 * p.s.grief, 'grief'], [0.4 * (1 - p.s.efficacy)], [-0.25 * p.s.hope]],
    do: (w, p) => { push(p, 'reserves', 0.09, 'grief'); push(p, 'health', -0.05, 'grief'); if ((p.did.withdraw || 0) % 4 === 0) say(w, p, `Did not eat, and did not answer the door.`, null, 3); } },

  leave: { place: 'grate', cd: 8, can: (w, p) => adult(p) && w.day > 4 && eff(p, 'bold') > 0.4 && (p.goal?.kind === 'leave' || p.s.file > 0.5) ? {} : null,
    // After someone has tried it, the seal is watched.
    terms: (w, p) => [[-0.28], [w.ev.findLast(e => e.type === 'escape' && w.day - e.day < 9) ? -0.25 : 0], [0.45 * eff(p, 'bold')], [p.goal?.kind === 'leave' ? 0.3 : 0], [0.25 * p.s.grievance, 'grievance'], [0.35 * p.s.file, 'file'], [0.3 * p.s.strain, 'strain'], [-0.3 * p.s.hope], [-0.3 * Math.max(0, ...ties(w, p, (q, t) => kin(t)).map(x => x.t.warmth))]],
    do: (w, p, _, r, causes) => { if (r() < 0.45) { const e = event(w, 'escape', { actor: p.id, target: p.id, about: p.id, pub: true, causes, label: `${p.name}'s disappearance`, fate: 'was gone in the morning', did: () => 'gone' }); say(w, p, `Went through the old drainage tunnel under the seal and did not come back.`, e.id, 5); p.gone = w.day; loss(w, e, p, 0.6); }
      else { const e = event(w, 'escape', { actor: p.id, about: p.id, pub: true, offence: 0.8, causes, label: `${p.name}'s attempt to leave`, mine: 'the failed escape', did: () => 'tried to leave' }); push(p, 'file', 0.8, e.id); push(p, 'efficacy', -0.2, e.id); say(w, p, `Tried to get out through the seal, and was turned back by the lights.`, e.id, 5); } } },

  quarrel: { cd: 3, can: (w, p) => p.s.anger > 0.3 ? best(ties(w, p, (q, t) => q.t.age > 13 && t.warmth < 0.75), ({ q, t }) => (q.household === p.household ? 0.3 : 0) - t.warmth) : null,
    terms: (w, p) => [[-0.05], [0.5 * p.s.anger, 'anger'], [0.25 * p.t.volatile], [-0.2 * eff(p, 'compassion')]],
    do: (w, p, { q, t }) => { t.warmth = clamp(t.warmth - 0.15, -1, 1); const u = tie(q, p.id); u.warmth = clamp(u.warmth - 0.2, -1, 1); push(p, 'anger', -0.2, 'life'); push(q, 'anger', 0.2, 'life'); const why = phrase(w, p, 'anger'); say(w, p, `Quarrelled with ${call(w, p, q.id)}${why ? `; it was really about ${why}` : ''}.`, null, 1.5); } },
};
export default Object.entries(NIGHT).map(([id, a]) => ({ kind: 'action', id, ...a }));
