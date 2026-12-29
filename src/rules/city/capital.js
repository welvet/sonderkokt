// What the Capital asks for, and what it sends. It reads the figures, never the bins.
import { attach, has, detach, event, loss, arrest, release, phrase, relation, he, his, him, Cap, call } from '../../api.js';
import { S, plan, planned, due, take, room, head, adult, adults, recent, mean, most, tell, near, dearest, foe, kids, boss, warm, sin, holds, giveName, vary, home, pushDoubt, twoMinds, clamp, push, eff, kin, alive, free, P, learn, pick } from './_lib.js';

const INSPECTORS = ['Haas', 'Orlow', 'Brenner', 'Castell', 'Madsen', 'Reuter'];
const gap = w => (w.bookFood - w.food) / Math.max(30, w.bookFood);
const promote = (w, post, not) => { const q = most(w, adults(w).filter(p => p.post === post && p !== not && p.t.age >= 25), p => p.t.ambition + p.s.standing); if (q) { q.rank = 1; push(q, 'standing', 0.25, 'life'); } return q; };

export default [
  // A full ledger is noticed. The lorries take what is written down, not what is there.
  { kind: 'event', id: 'requisition', place: 'gate', part: 'work', bring: 'event', cast: w => [boss(w, 'depot'), boss(w, 'farm')], scope: 'capital', cooldown: 10,
    chance: w => w.bookFood > 140 && w.food > 60 ? room(w) * Math.min(0.2, 0.03 + (w.bookFood - 140) / 500) : 0,
    run(w) {
      const g = gap(w), n = Math.min(w.food * 0.45, w.bookFood * 0.32), lie = recent(w, 'falsify', 12);
      const e = head(w, 'requisition', { causes: lie ? [lie.id] : [], label: 'the requisition', sacks: n });
      w.food -= n; w.bookFood -= n;
      for (const p of alive(w)) { push(p, 'hope', -0.06, e.id); push(p, 'grievance', 0.07 * p.s.blame, e.id); }
      if (g > 0.1 && !w.cityPack.inspector && !planned(w, 'inspector')) plan(w, 'inspector', 3, { why: e.id });
      plan(w, 'due:receipt', 5, { ev: e.id }); w.levyMiss *= 0.5;
      const f = boss(w, 'farm'), mine = f && w.ev.findLast(x => x.type === 'falsify' && x.actor === f.id);
      if (mine) { push(f, 'shame', 0.35 * (0.4 + f.t.scruple), e.id); push(f, 'fear', 0.25, e.id); tell(w, f, `Watched the Capital's lorries load the sacks ${he(f)} had written down. Some of them had only ever existed in ${his(f)} book, so real ones went in their place.`, e, 4); }
      else if (f && f.t.ambition > 0.5) { push(f, 'standing', 0.12, e.id); push(f, 'hope', 0.15, e.id); tell(w, f, `The driver had a printed sheet with ${f.name}'s name on it, spelled correctly. ${Cap(he(f))} helped load the lorries ${him(f)}self.`, e, 3); }
      const c = boss(w, 'depot');
      if (c) {
        if (c.t.greed > 0.5 && eff(c, 'scruple') < 0.5) { c.stash += 1.4; const t = event(w, 'theft', { actor: c.id, offence: 0.35, causes: [e.id], label: 'the sack missing from the requisition', did: () => 'kept back a sack from the requisition' }); push(c, 'shame', 0.2 * c.t.scruple, t.id); tell(w, c, `Counted the sacks out loud for the Capital's driver, and miscounted by one. That one went home under ${his(c)} coat.`, t, 4);
          const s = adults(w).find(q => q !== c && q.post === 'depot'); if (s) learn(w, s, { ev: t.id, actor: c.id }); }
        else { push(c, 'strain', 0.12, e.id); push(c, 'trust', -0.08, e.id); tell(w, c, `${vary(w, 'sheet', ['The sheet from the Capital asked for the harvest of Field Nine, to the kilo. There was no Field Nine.', 'The sheet from the Capital added up its own column and got it wrong by four sacks, against the district.'])} ${c.t.conform > 0.5 ? `Signed, and made it up from the rest.` : `Said so. The driver turned the sheet round to show that it was printed.`}`, e, 3); }
      }
      const h = most(w, adults(w).filter(p => p !== f && p !== c && p.past?.kind === 'famine'), p => 1);
      if (h) { push(h, 'fear', 0.35, e.id); tell(w, h, `Counted the lorries from the window: ${3 + Math.round(n / 25)}. The last hunger had begun with fewer.`, e, 4); }
      const b = most(w, adults(w).filter(p => p !== f && p !== c && p !== h), p => (p.s.belief > 0.65 ? p.s.belief : 0) + 0.3 * p.t.conform, 0.75);
      const m = most(w, adults(w).filter(p => p !== f && p !== c && p !== h && p !== b && kids(w, p).length), p => p.s.blame + p.t.volatile + p.s.hunger, 0.9);
      if (b) { push(b, 'belief', 0.08, e.id); push(b, 'hope', 0.15, e.id); pushDoubt(b, -0.08, e); tell(w, b, vary(w, 'hat', [`Took off ${his(b)} hat as the lorries went by, and told the boy next to ${him(b)} that somewhere people hungrier than they were would eat tonight.`, `Swept the road before the lorries came, so that the drivers would think well of the district.`, `Heard someone curse the lorries, and answered that the Capital must have its reasons. Said it again at home, to no one.`]), e, 3); }
      if (m) { push(m, 'anger', 0.35, e.id); push(m, 'grievance', 0.12, e.id); pushDoubt(m, 0.08, e); tell(w, m, vary(w, 'lorries', [`Held ${kids(w, m)[0].name} up to see the lorries, saw what was on them, and took ${him(kids(w, m)[0])} down again.`, `Followed the last lorry to the seal with a cup, for what fell off. ${kids(w, m)[0].name} had thirty-one grains with supper.`, `${kids(w, m)[0].name} waved at the lorries. ${Cap(he(m))} held the hand down.`]), e, 3); }
    } },

  // Doing well has a price, and somebody in particular earned it for everyone.
  { kind: 'event', id: 'quota-raised', place: 'workshop', part: 'work', bring: 'event', scope: 'capital', cooldown: 14, chance: w => w.levyMiss < 0.05 && w.goods > 25 && w.day > 4 && !has(w, 'city', 'higher-quota') ? room(w) * 0.06 : 0,
    run(w) {
      const e = head(w, 'quota', { label: 'the new quota' }); attach(w, 'city', 'higher-quota', { cause: e.id }); plan(w, 'due:quota', 10, { ev: e.id });
      const F = boss(w, 'workshop'), team = adults(w).filter(p => p.post === 'workshop'), h = most(w, team.filter(p => p !== F && (p.did.double || 0) > 1), p => p.did.double);
      for (const p of team) { push(p, 'strain', 0.1, e.id); push(p, 'expect', -0.02, e.id); }
      const fed = most(w, team.filter(p => p !== F && p !== h), p => kids(w, p).length + p.s.hunger); if (fed) tell(w, fed, `The new quota came with a slice more bread a day for every machinist. ${kids(w, fed)[0] ? `${kids(w, fed)[0].name} had it before ${he(fed)} had taken ${his(fed)} coat off` : `Ate it on the way home, so as not to have to decide about it`}.`, e, 3);
      if (F) { if (F.t.ambition > F.t.compassion) { push(F, 'standing', 0.12, e.id); push(F, 'hope', 0.15, e.id); tell(w, F, vary(w, 'quota', [`Read out the new quota as though it were a medal. The Capital wanted half as much again.`, `Chalked the new quota on the board in figures as tall as a hand, and stood beside it.`]), e, 3); }
        else { push(F, 'shame', 0.2, e.id); tell(w, F, `Pinned up the new quota after the others had gone home, so as not to be there when they read it.`, e, 3); } for (const p of team) if (p !== F) warm(p, F, -0.08); }
      if (h) { push(h, 'shame', 0.2 * h.t.compassion + 0.08, e.id); push(h, 'anger', 0.2 * h.s.blame, e.id); tell(w, h, `Had worked ${h.did.double} double shifts for the extra bread. The Capital's sheet took ${his(h)} best day and made it everyone's.`, e, 4);
        const u = most(w, team.filter(p => p !== F && p !== h && p !== fed), p => p.t.volatile + p.s.fatigue - (p.ties[h.id]?.warmth || 0)); if (u) { warm(u, h, -0.3); warm(h, u, -0.15); tell(w, u, `Put ${his(u)} tools down in front of ${h.name} and asked whether ${he(h)} was tired yet.`, e, 3); } }
    } },
  // Orders nobody can explain. Some turn out to have been wise, or it only looks that way.
  { kind: 'event', id: 'strange-order', scope: 'capital', cooldown: 9, chance: w => w.day > 2 ? room(w) * 0.09 : 0,
    run(w, r) {
      const beds = vary(w, 'order', [true, false]), A = adults(w), used = [];
      if (beds) {
        const b = pick(r, w.blocks), M = A.filter(p => p.block === b); if (M.length < 3) return;
        const e = head(w, 'strange-order', { block: b, label: 'the order about the north wall' }), no = most(w, M, p => eff(p, 'bold') - p.t.conform + p.s.blame), yes = most(w, M.filter(p => p !== no && p.household !== no.household), p => p.t.conform + 0.5 * p.s.belief + (home(w, p.household).some(q => q.t.age > 60 || q.t.age < 12) ? 0.5 : 0));
        for (const p of M) if (p !== no) push(p, 'fatigue', 0.1, e.id); if (no) { used.push(no); push(no, 'efficacy', 0.05, e.id); tell(w, no, `A printed order came: every bed in Block ${b} was to be moved away from the north wall by evening. It gave no reason. Left ${his(no)} where it was.`, e, 3); }
        if (yes) { used.push(yes); tell(w, yes, `Moved every bed in the household away from the north wall, as the order said, and ${home(w, yes.household).length > 1 ? `put ${(home(w, yes.household).filter(q => q !== yes).sort((x, y) => y.t.age - x.t.age)[0]).name}'s by the door, where there was room` : 'slept in the draught by the door'}.`, e, 3); }
        plan(w, 'due:beds', 4, { ev: e.id, block: b, no: no?.id, yes: yes?.id });
      } else {
        const V = A.filter(p => !p.rank && p.post !== 'police'), v = most(w, V, p => p.t.greed + eff(p, 'bold') * 0.5 + p.s.hunger - eff(p, 'scruple') + (kids(w, p).length ? 0.2 : 0)); if (!v) return;
        const e = head(w, 'strange-order', { label: 'the order for a glassblower' }), x = event(w, 'false-trade', { actor: v.id, offence: 0.25, causes: [e.id], label: 'the glassblower who was not one', did: () => 'signed on as a glassblower without being one' }); used.push(v); v.stash += 1.6; push(v, 'fear', 0.1, x.id);
        tell(w, v, `The Capital's sheet asked the district for one glassblower, at double rations. Nobody had the trade. ${Cap(he(v))} put up ${his(v)} hand.`, x, 4);
        const s = most(w, A.filter(p => p !== v && (p.post === v.post || p.block === v.block)), p => p.t.scruple + p.s.fatigue + 0.3 * p.t.volatile); if (s) { used.push(s); push(s, 'fatigue', 0.25, x.id); push(s, 'anger', 0.12, x.id); warm(s, v, -0.15); learn(w, s, { ev: x.id, actor: v.id }); tell(w, s, `Took over ${v.name}'s work, now that ${v.name} was a glassblower.`, x, 3); }
        twoMinds(w, e, used, a => `Thought about the glassblower all evening. Somewhere, then, they were putting in windows.`, null); plan(w, 'due:trade', 6, { ev: x.id, who: v.id });
      }
    } },
  // What an order cost and what it saved is seldom clear on the day.
  { kind: 'event', id: 'comes-due', scope: 'capital', chance: w => Object.keys(S(w).plans).some(k => k.startsWith('due:') && due(w, k)) ? 1 : 0,
    run(w, r) {
      const key = Object.keys(S(w).plans).find(k => k.startsWith('due:') && due(w, k)), d = take(w, key), ok = id => { const p = id !== undefined && P(w, id); return p && !p.dead && !p.gone && !p.held ? p : null; }, F = free(w);
      if (key === 'due:quota') { if (w.levyMiss < 0.12) plan(w, 'oranges', 1, d); else if (!S(w).inspector && !planned(w, 'inspector')) plan(w, 'inspector', 2, { why: d.ev }); return; }
      const e = event(w, 'comes-due', { causes: [d.ev], label: { 'due:receipt': 'the receipt for the sacks', 'due:beds': 'the north wall', 'due:trade': 'the order for glass', 'due:oranges': 'the bill for the oranges' }[key] });
      if (key === 'due:receipt') {
        const b = pick(r, w.blocks), warmed = most(w, F.filter(p => p.block === b), p => p.s.illness + p.s.chill + (p.t.age > 60 ? 0.3 : 0)), hungry = most(w, F.filter(p => p.block !== b), p => p.s.hunger + p.s.reserves + (p.post === 'farm' ? 0.2 : 0));
        for (const p of F) if (p.block === b) { push(p, 'chill', -0.35, e.id); push(p, 'illness', -0.15, e.id); }
        if (warmed) tell(w, warmed, `For the sacks, the Capital sent a receipt and a load of coal, all of it marked for Block ${b}. No one could say why Block ${b}. ${warmed.s.illness > 0.2 ? `${Cap(he(warmed))} stopped coughing that week` : `${Cap(he(warmed))} slept without ${his(warmed)} coat for the first time since the frost`}.`, e, 3);
        if (hungry) { push(hungry, 'strain', 0.12, e.id); tell(w, hungry, `Went to look at the bin the Capital's sacks had come out of. ${vary(w, 'bin', ['The floor under them was black with damp, and nothing left there would have kept till spring. It was still a very empty bin.', 'There were nine sacks in it. The receipt thanked the district for leaving forty.'])}`, e, 3); }
        twoMinds(w, e, [warmed, hungry], a => `Read the receipt where it was pinned up. It said that the district was not forgotten. Copied that out for ${his(a)} own wall.`, b => `Read the receipt where it was pinned up. It said that the district was not forgotten. It had said so last year, with the comma in the same wrong place.`);
      } else if (key === 'due:beds') {
        const no = ok(d.no), yes = ok(d.yes), fell = r() < 0.5;
        if (fell) { if (no) { push(no, 'health', -0.2, e.id); push(no, 'chill', 0.3, e.id); pushDoubt(no, -0.25, e); tell(w, no, `The pipe in the north wall split in the night, over the one bed still standing against it. Scalded ${his(no)} shoulder. Asked everyone how the Capital could have known.`, e, 4); }
          if (yes) { push(yes, 'belief', 0.1, e.id); pushDoubt(yes, -0.2, e); push(yes, 'trust', 0.1, e.id); tell(w, yes, `Heard the pipe go behind the north wall, and lay in the bed by the door, dry. The same order had come nine years ago, someone said, and nothing had happened.`, e, 3); } }
        else { const o = yes && home(w, yes.household).filter(q => q !== yes && !q.held).sort((x, y) => y.t.age - x.t.age)[0]; if (o) { push(o, 'illness', 0.4, e.id); push(o, 'chill', 0.2, e.id); tell(w, o, `Caught a chill in the bed by the door.`, e, 2); }
          if (yes) { push(yes, 'shame', o ? 0.2 : 0.05, e.id); pushDoubt(yes, 0.12, e); tell(w, yes, `Nothing had happened to the north wall. ${o ? `${o.name} was coughing from the draught. ` : ''}Did not move the beds back, because no order had come about that.`, e, 4); }
          if (no) { push(no, 'standing', 0.08, e.id); pushDoubt(no, 0.12, e); tell(w, no, `Slept well against the north wall, and knocked on it for the neighbours every morning.`, e, 3); } }
      } else if (key === 'due:trade') {
        const v = ok(d.who); if (!v) return; if (v.skill > 0.6) { push(v, 'efficacy', 0.2, e.id); push(v, 'standing', 0.15, e.id); const s = most(w, F.filter(p => p !== v), p => p.s.illness + (p.t.age < 14 ? 0.1 : 0)); tell(w, v, `The first order for glass came: one pane, forty by sixty. Burned both hands learning how. It came out green and full of bubbles, and nobody ever sent for it.`, e, 4); push(v, 'health', -0.08, e.id); if (s) { push(s, 'illness', -0.2, e.id); push(s, 'chill', -0.2, e.id); tell(w, s, `There had been a board over the clinic window all winter. Now there was glass in it, forty by sixty, and it fitted.`, e, 3); } }
        else { push(v, 'file', 0.35, e.id); push(v, 'fear', 0.25, e.id); v.stash = Math.max(0, v.stash - 0.8); tell(w, v, `The first order for glass came. ${Cap(he(v))} sent a window from ${his(v)} own room and nailed a blanket over the hole. The sheet that came back thanked ${him(v)} and doubled the order.`, e, 4); push(v, 'chill', 0.3, e.id); }
      } else if (key === 'due:oranges') {
        const k = ok(d.child), m = k && (near(w, k, (q, t) => t.kind === 'parent' && !q.held)[0]?.q ?? dearest(w, k)), c = ok(d.clerk); w.food = Math.max(0, w.food - 6); w.bookFood = Math.max(0, w.bookFood - 6);
        if (m) { m.stash = Math.max(0, m.stash - 0.6); push(m, 'anger', 0.2, e.id); warm(m, c ?? m, -0.2); tell(w, m, `Flour was held back that week, one ration for every orange. The list of who had eaten them was very exact. ${k.name} was the fourth name.`, e, 4); } if (c) { push(c, 'shame', 0.25, e.id); tell(w, c, `The Capital asked for the list of names, and took the oranges out of the flour. Had made the list so that everything would be fair.`, e, 4); }
      }
    } },

  // A crate of something good, and not enough of it. Who gets one says who is holding the crate.
  { kind: 'event', id: 'oranges', place: 'depot', bring: 'event', cast: w => [boss(w, 'depot')], scope: 'capital', cooldown: 20, chance: w => due(w, 'oranges') ? 1 : w.day > 6 && w.levyMiss < 0.05 ? room(w) * 0.012 : 0,
    run(w, r) {
      const d = take(w, 'oranges'), c = boss(w, 'depot') ?? boss(w, 'kitchen'); if (!c) return;
      const e = head(w, 'oranges', { causes: d.ev !== undefined ? [d.ev] : [], label: 'the oranges' }), A = free(w), love = dearest(w, c, q => q.household !== c.household || q.t.age < 16) ?? dearest(w, c);
      const secret = near(w, c, (q, t) => t.kind === 'secret child')[0]?.q, child = most(w, A.filter(p => p.t.age < 14), p => p.s.hunger + (14 - p.t.age) / 14), ill = most(w, A.filter(p => p.t.age > 45 && p !== c), p => p.s.illness + p.s.reserves + p.t.age / 150);
      const got = (p, t, wt = 3) => { push(p, 'hope', 0.35, e.id); push(p, 'hunger', -0.3, e.id); if (t) tell(w, p, t, e, wt); };
      if (c.t.greed > 0.5 && eff(c, 'scruple') < 0.55) {
        c.stash += 1.5; const t = event(w, 'theft', { actor: c.id, offence: 0.3, causes: [e.id], label: 'the crate of oranges', did: () => 'kept the oranges' }); push(c, 'shame', 0.25 * c.t.scruple, t.id);
        tell(w, c, `A crate of oranges came from the Capital, twenty-two of them, for a district of fifty. ${Cap(he(c))} wrote down that they had arrived spoiled.`, t, 4);
        const s = most(w, adults(w).filter(q => q !== c && (q.block === c.block || q.post === c.post)), q => q.t.volatile + r() * 0.5); if (s) { learn(w, s, { ev: t.id, actor: c.id }); push(s, 'anger', 0.2, t.id); tell(w, s, `Smelled orange peel burning in ${c.name}'s stove.`, t, 3); }
      } else if (c.t.scruple > 0.5 || c.t.compassion > 0.55) {
        for (const p of A) if (p.t.age < 14) got(p); push(c, 'standing', 0.12, e.id); tell(w, c, `A crate came from the Capital with twenty-two oranges in it and a printed card thanking the district for the fish. There was no fish. Gave the oranges to the children and wrote down every name.`, e, 3); if (child) plan(w, 'due:oranges', 4, { ev: e.id, child: child.id, clerk: c.id });
        if (child) got(child, `Was given an orange, and bit into it with the skin on. No one had said.`); if (ill) { push(ill, 'grievance', 0.05, e.id); tell(w, ill, `Stood in line for an orange and was told, kindly, that they were for the children. Stayed a little longer for the smell.`, e, 3); }
      } else {
        const to = secret ?? love; tell(w, c, `Twenty-two oranges came from the Capital. The police had theirs, then the foremen. ${to ? `The last was not on the list: ${he(c)} had put it aside for ${to.name}.` : `Ate the last one alone, standing up.`}`, e, 3);
        for (const p of A) if (p.rank || p.post === 'police') got(p); if (to) { warm(to, c, 0.15); got(to, `${c.name} gave ${him(to)} an orange${secret ? `, and would not say why it was ${him(to)}` : ''}.`); }
        const m = most(w, adults(w).filter(p => kids(w, p).length && !p.rank), p => p.s.blame + p.s.hunger); if (m) { push(m, 'anger', 0.25, e.id); push(m, 'trust', -0.1, e.id); warm(m, c, -0.2); tell(w, m, `${kids(w, m)[0].name} asked what the guards were eating. ${Cap(he(m))} said it was medicine.`, e, 3); }
      }
      if (r() < 0.7) twoMinds(w, e, [c, child, ill], a => `The card on the crate thanked the district for its fish. Said that somebody up there must have a great many districts to thank, and was tired.`, b => `The card on the crate thanked the district for its fish. Asked in the queue when anyone had last seen a fish. A few people laughed, and then stopped.`);
    } },

  // Someone comes to look. He arrives for a reason, and leaves with whatever people told him.
  { kind: 'event', id: 'inspector-arrives', place: 'gate', part: 'work', bring: 'event', cast: w => [boss(w, 'police')], scope: 'capital', cooldown: 13,
    chance: w => S(w).inspector ? 0 : due(w, 'inspector') ? 1 : room(w) * (0.004 + 0.2 * w.levyMiss + (recent(w, 'strike', 4) ? 0.1 : 0) + (recent(w, 'sabotage', 4) ? 0.12 : 0) + (recent(w, 'escape', 3) ? 0.03 : 0) + (w.day > 5 && gap(w) > 0.12 ? 0.06 : 0)),
    run(w, r) {
      const d = take(w, 'inspector'), c = d.why !== undefined ? w.ev[d.why] : recent(w, 'sabotage', 5) ?? recent(w, 'strike', 5) ?? recent(w, 'falsify', 12) ?? null, name = 'Inspector ' + pick(r, INSPECTORS);
      const e = head(w, 'inspection', { causes: c ? [c.id] : [], label: 'the inspection' }); S(w).inspector = { name, ev: e.id, seen: {}, named: [], truth: 0, praise: 0, freeId: null, lied: null };
      attach(w, 'city', 'inspection', { cause: e.id }); plan(w, 'verdict', 5);
      const f = boss(w, 'farm'); if (f && w.ev.some(x => x.type === 'falsify' && x.actor === f.id)) { push(f, 'fear', 0.35, e.id); push(f, 'fatigue', 0.2, e.id); tell(w, f, `${name} came with a printed letter of appointment to compare the books with the bins. Sat up all night with the books.`, e, 4); }
      const p = most(w, adults(w).filter(p => p.past?.kind === 'papers'), () => 1); if (p) { push(p, 'fear', 0.4, e.id); tell(w, p, vary(w, 'cards', [`${name} asked for the residence cards of everyone who had come in the year of the fires. ${p.name}'s was in the second box.`, `${name} had brought a list of the dead from the old registry, to have it checked against the living. It was in alphabetical order.`]), e, 4); }
      const g = most(w, adults(w).filter(q => q !== p && q !== f), q => q.s.belief + q.t.conform + 0.3 * q.t.ambition, 1.4); if (g) { push(g, 'hope', 0.2, e.id); tell(w, g, vary(w, 'step', [`Scrubbed the step and both sides of the door before ${name} came down the street.`, `Learned the figures for the last harvest by heart, in case ${name} should ask. They were the printed ones.`, `Wished ${name} good morning, and walked round the block so as to do it again.`]), e, 2); }
      twoMinds(w, e, [p, f, g], ...vary(w, 'orders', [[a => `Asked ${name} what the Capital was like. He had never been sent for. His orders had come by post for twenty-six years and had not once been late. Found that a comfort.`, b => `Heard that ${name} had never seen the Capital. His orders had come by post for twenty-six years, and had not once been late. ${Cap(he(b))} asked if they had ever once been early.`], [a => `Saw the signature on ${name}'s letter of appointment. It was a firm, plain hand, the same as on the ration notices. Thought it must belong to a careful man.`, b => `Saw the signature on ${name}'s letter of appointment. It was the same as on ${his(b)} own first work card, stroke for stroke${b.t.age > 30 ? ', all those years apart' : ''}.`]]));
    } },
  { kind: 'event', id: 'interview', place: 'police', bring: 'event', scope: 'capital', chance: w => S(w).inspector && !due(w, 'verdict') && w.day > w.ev[S(w).inspector.ev].day ? 0.7 : 0,
    run(w, r) {
      const I = S(w).inspector, e0 = I.ev, heldKin = p => near(w, p, (q, t) => q.held && (kin(t) || t.kind === 'secret child'))[0]?.q, isLiar = p => p.post === 'farm' && w.ev.some(x => x.type === 'falsify' && x.actor === p.id);
      const p = most(w, adults(w).filter(p => !I.seen[p.id]), p => (heldKin(p) && I.freeId === null ? 0.7 : 0) + (isLiar(p) ? 0.9 : 0) + (p.past?.kind === 'papers' ? 0.5 : 0) + (holds(w, p) ? 0.35 : 0) + 0.6 * p.s.grievance + 0.4 * p.s.hunger + 0.3 * Math.abs(p.t.bold - 0.5) + r() * 0.6); if (!p) return;
      I.seen[p.id] = 1; const n = I.name, k = holds(w, p), love = k && (p.ties[k.q.id]?.warmth || 0) > 0.3, kinHeld = I.freeId === null ? heldKin(p) : null; let x;
      const e = event(w, 'interview', { actor: p.id, causes: [e0], label: `what ${p.name} told the inspector` });
      if (isLiar(p)) {
        if (eff(p, 'scruple') > 0.4 + 0.4 * p.s.fear) { I.truth += 2; I.confessed = p.id; push(p, 'shame', -0.6, e.id); push(p, 'file', 0.3, e.id); tell(w, p, `Before ${n} had opened the harvest book, told him which figures in it were false. All of them were in ${his(p)} own hand.`, e, 5); }
        else { x = most(w, adults(w).filter(q => q !== p && q.post === 'farm'), q => -(p.ties[q.id]?.warmth || 0) - 0.3 * q.s.standing);
          if (!x) return; const f = giveName(w, p, x, { causes: [e0], file: 0.55 }); I.named.push(f.id); push(p, 'shame', 0.35 * p.t.scruple + 0.1, f.id); tell(w, p, `${n} laid the harvest book open and waited. Said that ${x.name} did the counting.`, f, 5); }
      } else if (p.past?.kind === 'papers') {
        push(p, 'fear', 0.35, e.id); const bad = p.s.fear > 0.6 && p.t.bold < 0.45; if (bad) push(p, 'file', 0.35, e.id);
        tell(w, p, `${n} asked where ${he(p)} had gone to school. ${bad ? `Gave the name of the town, and then a different one.` : `Told him about a stove, a map and a teacher with one glove. None of it was ${p.sex === 'f' ? 'hers' : 'his'}, and all of it was good.`}`, e, 4);
      } else if (kinHeld) {
        if (eff(p, 'bold') + 0.5 * (p.ties[kinHeld.id].warmth) > 0.65) { I.freeId = kinHeld.id; I.asker = p.id; push(p, 'hope', 0.25, e.id); push(p, 'file', 0.1, e.id); tell(w, p, vary(w, 'cuff', [`${n} asked about the bread. ${p.name} asked him about ${kinHeld.name}. He wrote the name on his cuff.`, `Answered none of ${n}'s questions until he had written down ${kinHeld.name}'s name. He had run out of form, and used his cuff.`]), e, 4); }
        else { push(p, 'shame', 0.3, e.id); tell(w, p, `${n} asked if everyone in the household was well. Said yes. ${Cap(call(w, p, kinHeld.id))} was in the cells, two streets away.`, e, 4); }
      } else if (k && love) { const u = event(w, 'shield', { actor: p.id, target: k.q.id, about: k.q.id, offence: 0.4, causes: [e0], label: `the lie ${p.name} told`, did: () => `lied to the inspector for ${k.q.name}` }); warm(p, k.q, 0.1); push(p, 'fear', 0.25, u.id); tell(w, p, `Knew that ${call(w, p, k.q.id)} had ${k.e.did(k.e.target !== undefined ? P(w, k.e.target).name : undefined)}. ${n} asked twice. ${Cap(he(p))} said ${he(p)} had been asleep.`, u, 4);
      } else if (k && 0.5 * p.t.conform + 0.4 * p.s.belief + 0.3 * p.s.fear - 0.35 * eff(p, 'compassion') > 0.3) {
        const f = giveName(w, p, k.q, { known: k, causes: [e0], file: 0.25 + 0.4 * k.e.offence }); I.named.push(f.id); push(p, 'shame', 0.3 * p.t.compassion, f.id); p.stash += 0.5;
        tell(w, p, `Had only meant to answer the questions. By the end of the hour ${n} knew that ${k.q.name} had ${k.e.did(k.e.target !== undefined ? P(w, k.e.target).name : undefined)}.${f.wrong ? ' It was not true.' : ''}`, f, 4);
      } else if (eff(p, 'bold') + 0.8 * p.s.grievance + 0.4 * p.s.hunger - 0.5 * p.s.belief - 0.4 * p.s.fear > 0.24) {
        I.truth++; I.teller = p.id; push(p, 'file', 0.28, e.id); push(p, 'efficacy', 0.12, e.id); push(p, 'standing', 0.12, e.id); const y = phrase(w, p, 'grievance');
        tell(w, p, `Took ${n} by the sleeve and showed him ${p.s.hunger > 0.3 ? `the bread, and what was in it` : p.s.chill > 0.25 ? `the ice on the inside of the wall` : ['power', 'workshop'].includes(p.post) ? `the gauge everyone wrote down and nobody could read` : `the clinic shelf, and how much of it was empty boxes`}.${y ? ` Then told him about ${y}.` : ''}`, e, 4);
      } else if (p.s.belief > 0.55) { I.praise++; push(p, 'standing', 0.05, e.id); push(p, 'belief', 0.05, e.id); tell(w, p, p.s.hunger > 0.3 ? `Told ${n} the rations were ample. ${Cap(he(p))} had to sit down to say it.` : `Told ${n} that the district wanted for nothing, and believed it.`, e, 3);
      } else { I.praise++; push(p, 'shame', 0.12 * (1 + p.t.scruple), e.id); push(p, 'efficacy', -0.05, e.id); tell(w, p, `Was asked eleven questions by ${n} from a printed form. Two of them were the same. Gave the same answer to all of them.`, e, 2); }
    } },
  { kind: 'event', id: 'verdict', scope: 'capital', chance: w => S(w).inspector && due(w, 'verdict') ? 1 : 0,
    run(w, r) {
      take(w, 'verdict'); const I = S(w).inspector, n = I.name; S(w).inspector = null; detach(w, 'city', 'inspection');
      const e = head(w, 'verdict', { causes: [I.ev], label: `the inspector's report` });
      if (I.freeId !== null && P(w, I.freeId).held) { release(w, P(w, I.freeId), e.id); tell(w, P(w, I.asker), `${n} left on the morning train of lorries. He had copied one name from his cuff into his report, and that evening the cell was opened.`, e, 4); if (!I.named.length) { const x = most(w, adults(w).filter(q => q.s.file > 0.2 && q.id !== I.asker && q.id !== I.freeId && !(q.ties[I.freeId]?.warmth > 0.5)), q => q.s.file); if (x) { tell(w, x, `The inspector's report gave the number of prisoners in the district, and the number had to be right. ${P(w, I.freeId).name} went out at six. They came for ${x.name} at seven.`, e, 5); arrest(w, x); } } }
      const f = I.named.map(i => w.ev[i]).filter(x => { const q = P(w, x.target); return !q.dead && !q.gone && !q.held; }).sort((a, b) => P(w, b.target).s.file - P(w, a.target).s.file)[0]; if (f) arrest(w, P(w, f.target));
      if (I.confessed !== undefined) { const c = P(w, I.confessed); if (!c.dead && !c.gone) { c.rank = 0; const q = promote(w, 'farm', c); push(c, 'standing', -0.35, e.id); push(c, 'hope', 0.15, e.id); if (q) { tell(w, c, `Lost the foreman's desk to ${q.name}, and slept through the night for the first time since the harvest.`, e, 4); tell(w, q, `Was made foreman because ${c.name} had told the truth. The first form on the desk asked for sixty tonnes.`, e, 4); } } }
      if (I.truth > 0) { attach(w, 'city', 'eased-levy', { cause: e.id }); 
        const t = I.teller !== undefined && P(w, I.teller); if (t && !t.dead && !t.gone && !t.held) { push(t, 'efficacy', 0.2, e.id); push(t, 'hope', 0.2, e.id); tell(w, t, `The Capital took a third off the levy, and a fifth off the coal. ${n}'s report gave ${t.name}'s full name and address as its source.`, e, 4); push(t, 'file', 0.2, e.id); } }
      else if (I.praise > 1 && w.levyMiss < 0.25) plan(w, 'photograph', 2, { ev: e.id });
      else if (w.levyMiss > 0.15 || recent(w, 'strike', 10) || recent(w, 'sabotage', 10)) plan(w, 'list', 2, { ev: e.id });
    } },

  // A picture for the paper. Good news, unless you are not who you say you are.
  { kind: 'event', id: 'photograph', place: 'square', part: 'work', bring: 'event', scope: 'capital', cooldown: 15, chance: w => due(w, 'photograph') ? 1 : w.day > 4 ? room(w) * 0.04 : 0,
    run(w, r) {
      const d = take(w, 'photograph'), p = most(w, adults(w).filter(p => ['farm', 'workshop', 'power'].includes(p.post) && !p.rank), p => ((p.did.work || 0) + 2 * (p.did.double || 0)) / (w.day + 4) + (p.past?.kind === 'papers' ? 0.3 : 0) + r() * 0.3); if (!p) return;
      const e = head(w, 'photograph', { about: p.id, causes: d.ev !== undefined ? [d.ev] : [], label: `${p.name}'s picture in the paper`, mine: 'the picture in the paper' }); push(p, 'standing', 0.2, e.id);
      if (p.past?.kind === 'papers') { push(p, 'fear', 0.4, e.id); plan(w, 'recognised', 4, { who: p.id, ev: e.id }); tell(w, p, `Was chosen as the district's model worker, and could not refuse. Moved ${his(p)} head as the shutter closed. The picture came out sharp.`, e, 5); }
      else if (p.t.ambition > 0.5) { push(p, 'hope', 0.3, e.id); push(p, 'belief', 0.06, e.id); tell(w, p, `Was photographed for the paper with a loaf under ${his(p)} arm. Cut the picture out and kept it in ${his(p)} cap.`, e, 3); }
      else { push(p, 'trust', -0.15, e.id); push(p, 'shame', 0.2 * p.t.scruple + 0.05, e.id); push(p, 'belief', -0.08, e.id); tell(w, p, `Was photographed for the paper holding a white loaf. When the picture was taken they asked for the loaf back.`, e, 4); }
      const v = foe(w, p, q => adult(q) && !q.held) ?? most(w, adults(w).filter(q => q !== p && q.post === p.post), q => q.t.ambition); if (v) { push(v, 'anger', 0.2, e.id); warm(v, p, -0.15); tell(w, v, `${p.name}'s face was on the wall by the bread queue. Turned ${his(v)} back to it, and found it on the other wall.`, e, 2); }
    } },
  { kind: 'event', id: 'recognised', scope: 'capital', chance: w => due(w, 'recognised') ? 1 : 0,
    run(w, r) { const d = take(w, 'recognised'), p = P(w, d.who); if (p.dead || p.gone || p.past?.ev === undefined) return;
      const q = most(w, adults(w).filter(q => q !== p && q.t.age > 38 && !q.knows.some(k => k.ev === p.past.ev)), q => q.t.age / 100 + r() * 0.4 - (p.ties[q.id] ? 0 : 0.1)); if (!q) return;
      learn(w, q, { ev: p.past.ev, actor: p.id }); const e = event(w, 'recognised', { actor: q.id, target: p.id, about: p.id, causes: [d.ev], label: 'the face in the paper' });
      tell(w, q, `Had been at school with a ${p.name} ${p.last}. Looked for a long time at the picture in the paper. It was someone else.`, e, 4); push(p, 'fear', 0.3, e.id); tell(w, p, `${q.name} stopped ${him(p)} on the stairs and said ${he(p)} had not changed at all. ${Cap(he(p))} had never met ${him(q)}.`, e, 4); } },

  // Two names, three days.
  { kind: 'event', id: 'labour-list', place: 'square', bring: 'event', scope: 'capital', cooldown: 12, chance: w => due(w, 'list') ? 1 : w.day > 6 && !S(w).inspector && !planned(w, 'list') ? room(w) * (0.012 + 0.12 * w.levyMiss) : 0,
    run(w, r) {
      const d = take(w, 'list'), cap = boss(w, 'police'), A = adults(w).filter(p => p !== cap && p.t.age < 62 && !p.rank); if (A.length < 8) return;
      const e = head(w, 'labour-list', { actor: cap?.id, offence: 0, causes: d.ev !== undefined ? [d.ev] : [], label: 'the list for the northern works', did: n => `put ${n} on the list for the north` });
      const score = p => 0.8 * p.s.file + (p.post ? 0 : 0.25) - 0.5 * p.s.standing - 0.5 * (cap?.ties[p.id]?.warmth || 0) + r() * 0.5, L = [...A].map(p => [score(p), p]).sort((a, b) => b[0] - a[0]).map(x => x[1]); const two = [L[0], L.find(p => p !== L[0] && p.household !== L[0].household)].filter(Boolean);
      for (const p of two) { attach(w, p, 'on-the-list', { cause: e.id }); const t = cap?.ties[p.id]?.warmth ?? 0;
        if (p.goal?.kind === 'leave') { push(p, 'hope', 0.35, e.id); tell(w, p, `Found ${his(p)} name on the list for the northern works. Read it twice and had to look at the floor, so that nobody would see ${him(p)} smile.`, e, 4); }
        else { push(p, 'fear', 0.35, e.id); push(p, 'grievance', 0.15, e.id); tell(w, p, `Found ${his(p)} name on the list for the northern works. Lorries in three days.${t < -0.2 ? ` ${cap.name} had drawn it up, and had underlined that one.` : p.s.file > 0.3 ? ` The other names had files too.` : vary(w, 'misprint', [' It had been printed with the wrong trade beside it.', ' The age beside it was eleven years out. The clerk said the list was correct.'])}`, e, 5); }
        const k = near(w, p, (q, t) => kin(t) && !q.held && q.t.age > 9).sort((a, b) => b.t.warmth - a.t.warmth)[0]?.q; if (k) { push(k, 'fear', 0.3, e.id); push(k, 'grief', 0.2, e.id); tell(w, k, `${Cap(call(w, k, p.id))} was on the list. ${k.t.age < 16 ? `Asked how far north it was, and nobody answered.` : vary(w, 'three', [`Counted out three days' bread and put it on the table, and then all of the rest.`, `Unpicked ${his(k)} own winter coat to line ${p.name}'s.`, `Went to the police post, stood in the doorway, and could not think what there was to offer.`])}`, e, 3); } }
      if (cap) { const spared = dearest(w, cap, q => A.includes(q) && !two.includes(q) && q.s.file > 0.2); push(cap, 'shame', 0.25 * cap.t.compassion, e.id); tell(w, cap, `The Capital wanted two names for the northern works by noon. Wrote ${two.map(p => p.name).join(' and ')}.${spared ? ` ${spared.name}'s file had been thicker.` : ''}`, e, 4); }
      plan(w, 'lorries', 3, { ids: two.map(p => p.id), ev: e.id });
    } },
  { kind: 'event', id: 'lorries', place: 'gate', bring: 'event', cast: w => [boss(w, 'police')], scope: 'capital', chance: w => due(w, 'lorries') ? 1 : 0,
    run(w, r) {
      const d = take(w, 'lorries'), cap = boss(w, 'police'), used = new Set(d.ids);
      const send = (p, how, src = d.ev) => { const e = head(w, 'transfer', { target: p.id, about: p.id, source: src, causes: [src], label: `${p.name} being sent north`, mine: 'the northern works', fate: 'was sent to the northern works', did: n => `sent ${n} north` }); say_(w, p, how, e, 5); p.gone = w.day; loss(w, e, p, 0.65, { office: true }); const k = home(w, p.household).filter(q => adult(q) && !q.held)[0]; if (k) { k.stash += 2.2; push(k, 'shame', 0.15 * k.t.compassion, e.id); say_(w, k, `A sack of white flour came for the household, one for each name, as the sheet had promised. ${k.t.scruple > 0.55 ? `Left it by the door for three days, and then baked.` : `Baked the same night.`}`, e, 4); } plan(w, 'letter:' + p.id, 7, { from: p.id, ev: e.id, north: true }); return e; }, say_ = tell;
      for (const id of d.ids) { const p = P(w, id); if (p.dead || p.gone || p.held) continue;
        if (cap && cap !== p && p.stash > 1.5 && cap.t.greed + 0.3 * cap.s.hunger > 0.5 && eff(p, 'scruple') < 0.6) {
          const x = most(w, adults(w).filter(q => q !== p && q !== cap && !q.rank && q.t.age < 60 && !used.has(q.id) && q.household !== p.household), q => -(cap.ties[q.id]?.warmth || 0) - q.s.standing + r() * 0.5); if (!x) continue; used.add(x.id);
          const got = p.stash * 0.8, b = event(w, 'bribe', { actor: p.id, target: x.id, about: x.id, offence: 0.6, causes: [d.ev], label: `the name that was changed`, did: n => `paid to have ${n} sent north instead` }); p.stash -= got; cap.stash += got; sin(p, b.id, x.id); push(p, 'shame', 0.45 * (0.3 + p.t.scruple), b.id); learn(w, cap, { ev: b.id, actor: p.id });
          tell(w, p, `Took everything hidden under the floor to ${cap.name} in a pillowcase. In the morning the list said ${x.name}.`, b, 5); send(x, `Was woken at five and told there had been a mistake in the list, and that the mistake had been corrected. It was ${his(x)} name now.`, b.id);
          const kn = dearest(w, x, q => adult(q) && !q.held, 0.45); if (kn && r() < 0.4) learn(w, kn, { ev: b.id, actor: p.id }, cap.id); continue; }
        const v = most(w, near(w, p, (q, t) => adult(q) && !q.held && q.t.age < 68 && !used.has(q.id) && (q.ties[p.id]?.warmth || 0) > 0.7 && !kids(w, q).length).map(x => x.q), q => q.ties[p.id].warmth + eff(q, 'compassion') * 0.5 + eff(q, 'bold') * 0.5 + (kids(w, p).length ? 0.25 : 0) + (q.past?.kind === 'wasting' ? 0.5 : 0) - 0.3 * q.s.fear, 1.35);
        if (v && p.goal?.kind !== 'leave') { used.add(v.id); const e = send(v, `Went to the lorry at four in the morning wearing ${call(w, v, p.id)}'s coat, and answered to ${his(p)} name.${v.past?.kind === 'wasting' ? ` ${Cap(he(v))} had not had long in any case, and had told no one.` : ''}`); push(p, 'shame', 0.5, e.id); push(p, 'grief', 0.2, e.id); tell(w, p, `Woke late on the morning of the lorries. ${Cap(his(p))} coat was gone from the hook, and so was ${v.name}.`, e, 5); for (const q of home(w, p.household)) if (q !== p && kin(p.ties[q.id] || {}) && q.t.age > 9) say_(w, q, `${Cap(call(w, q, p.id))} did not go north after all. ${v.name} had gone, in the same coat.`, e, 4); continue; }
        send(p, p.goal?.kind === 'leave' ? `Climbed onto the lorry for the north before ${his(p)} name was called. It was the only road out of the district that anyone was allowed to take.` : `Was put on the lorry for the northern works with one bag. ${kids(w, p)[0] ? `${kids(w, p)[0].name} ran beside it as far as the seal.` : dearest(w, p) ? `${dearest(w, p).name} was not let through to the kerb.` : `Nobody had come to the kerb.`}`);
      } } },

  // Freedom for a signature, and a name on the line below it.
  { kind: 'event', id: 'amnesty', scope: 'capital', cooldown: 12, chance: w => { const n = w.people.filter(p => p.held && !p.dead && w.day > p.held.since).length; return n >= 2 ? room(w) * (0.04 + 0.02 * n) : 0; },
    run(w, r) {
      const H = w.people.filter(p => p.held && !p.dead && w.day > p.held.since).slice(0, 6), e = head(w, 'amnesty', { label: 'the amnesty' }); let told = 0; const taken = new Set();
      for (const p of H) { const loud = told < 3, tl = (t, x, wt) => { if (loud || wt > 4) { tell(w, p, t, x, wt); told++; } };
        const pull = kids(w, p).length ? 0.25 : 0; if (0.5 * eff(p, 'bold') + 0.5 * eff(p, 'scruple') - 0.3 * p.t.conform + 0.3 * p.s.militancy - pull > 0.42) { push(p, 'standing', 0.25, e.id); push(p, 'efficacy', 0.1, e.id); tl(vary(w, 'refuse', [`The amnesty was one page, with a line for a name at the bottom. Handed it back blank, and heard the others go home.`, `Asked the clerk what the last line of the amnesty was for. Went back to the cell without being told to.`, `Wrote ${his(p)} own name on the last line of the amnesty, where another was wanted, and was kept.`]), e, 5); const q = dearest(w, p, x => adult(x) && !x.held); if (q) { push(q, 'grief', 0.15, e.id); push(q, 'standing', 0.05, e.id); tell(w, q, vary(w, 'gate', [`Waited at the gate with a coat for ${p.name}. The others came out. ${Cap(he(p))} would not sign.`, `Heard about the amnesty and heated water for ${p.name} to wash in. It was cold again by the time someone came to say ${he(p)} had not signed.`]), e, 4); } continue; }
        const gone = w.people.filter(q => q.dead && q.t.age >= 16).at(-1);
        if (gone && eff(p, 'scruple') + eff(p, 'compassion') > 0.95) { tl(`Signed the amnesty, and on the line for a name wrote ${gone.name} ${gone.last}, who had been dead ${w.day - gone.dead < 2 ? 'since yesterday' : `for ${w.day - gone.dead} days`}. The clerk stamped it.`, e, 4); release(w, p, e.id); if (gone.ties && dearest(w, p)?.ties[gone.id]) push(p, 'shame', 0.1, e.id); continue; }
        const k = holds(w, p, o => (p.ties[o.q.id]?.warmth || 0) < 0.4), q = k?.q ?? foe(w, p, x => adult(x) && !x.held && !taken.has(x.id)) ?? most(w, adults(w).filter(x => x.household !== p.household && !taken.has(x.id)), x => -(p.ties[x.id]?.warmth || 0) + 0.4 * (x.block === p.block) + r() * 0.3); if (!q) { release(w, p, e.id); continue; } taken.add(q.id);
        const f = giveName(w, p, q, { known: k, causes: [e.id], file: 0.4 }); push(p, 'shame', 0.3 * (p.t.scruple + p.t.compassion) + (k ? 0 : 0.1), f.id);
        tl(k ? `Signed the amnesty. There was a line for a name at the bottom, and ${he(p)} wrote ${q.name}'s.` : vary(w, 'sign', [`Signed the amnesty. There was a line for a name at the bottom, and ${he(p)} wrote ${q.name}'s, because it was the first that came.`, `The clerk would not take the amnesty with the last line empty. Wrote ${q.name}'s name there and blotted it carefully. ${q.name} had done nothing.`, `Was home from the cells in time for supper, and could not eat it. The price had been one name, and ${he(p)} had given ${q.name}'s.`]), f, 5); release(w, p, e.id); } } },

  // A day off, bread, and a warden with a notebook.
  { kind: 'event', id: 'founders-day', place: 'square', bring: 'event', scope: 'capital', once: true, chance: w => w.day > 9 && w.food > 50 ? room(w) * 0.13 : 0,
    run(w, r) {
      const e = head(w, 'founders-day', { label: `Founders' Day` }), A = free(w), used = new Set(); w.food = Math.max(0, w.food - 10); w.bookFood = Math.max(0, w.bookFood - 10);
      for (const p of A) { push(p, 'hunger', -0.35, e.id); push(p, 'fatigue', -0.2, e.id); push(p, 'hope', 0.1 * (0.4 + p.s.belief), e.id); push(p, 'expect', 0.1, e.id); }
      const go = (p, t, wt = 3) => { if (p) { used.add(p.id); tell(w, p, t, e, wt); } }, left = f => A.filter(p => !used.has(p.id) && f(p));
      const g = most(w, left(p => adult(p) && p.s.grief > 0.2), p => p.s.grief + p.s.grievance, 0.2) ?? most(w, left(p => adult(p)), p => p.s.blame - p.s.belief + (p.faction === 'door' ? 0.4 : 0), 0.45);
      if (g) { push(g, 'file', 0.22, e.id); go(g, `Put no lamp in the window for Founders' Day${g.s.grief > 0.2 && phrase(w, g, 'grief') ? `, after ${phrase(w, g, 'grief')}` : ''}. The warden stood in the street and wrote down which windows were dark.`, 4); }
      const c = most(w, left(p => p.t.age < 15), p => (near(w, p, (q, t) => t.kind === 'parent' && q.held).length ? 1 : 0) + p.t.conform + r() * 0.3); if (c) { const j = near(w, c, (q, t) => t.kind === 'parent' && q.held)[0]?.q, m = near(w, c, (q, t) => t.kind === 'parent' && !q.held)[0]?.q; push(c, 'hope', 0.2, e.id); go(c, `Sang the second verse alone on the platform. ${j ? `${Cap(his(c))} ${j.sex === 'f' ? 'mother' : 'father'} could hear it from the cells.` : `No one had told ${him(c)} that nobody knew the second verse any more, so nobody knew that some of it was made up.`}`, 4);
        if (m) { push(m, j ? 'grief' : 'hope', 0.2, e.id); if (j) go(m, `${c.name} sang for the Founders in borrowed shoes. Everyone clapped. ${Cap(he(m))} clapped too.`, 4); } }
      const pr = left(p => adult(p)).flatMap(p => near(w, p, (q, t) => A.includes(q) && !used.has(q.id) && adult(q) && ((t.kind === 'friend' && t.warmth > 0.45 && q.ties[p.id]?.warmth > 0.35 && q.sex !== p.sex) || t.kind === 'partner')).map(({ q, t }) => [p, q, t])).sort((a, b) => b[2].warmth - a[2].warmth)[0];
      if (pr) { const [p, q] = pr; warm(p, q, 0.12); warm(q, p, 0.12); push(q, 'hope', 0.2, e.id); push(p, 'hope', 0.2, e.id); const sp = near(w, p, (x, t) => t.kind === 'spouse' && !x.held)[0]?.q; go(p, `The band had three tunes. Danced to all three of them with ${q.name}, twice.${sp ? ` ${sp.name} held the coats.` : ''}`, 3); if (sp) { warm(sp, p, -0.15); warm(sp, q, -0.3); push(sp, 'anger', 0.15, e.id); } }
      const b = most(w, left(p => p.sins?.some(s => !s.told)), p => p.s.shame + r() * 0.2); if (b) { const s = b.sins.findLast(s => !s.told), v = P(w, s.victim); if (v && !v.dead && !v.gone && v !== b) { push(b, 'shame', 0.3, s.ev); go(b, `${v.held ? `There was an empty place on the bench where ${v.name} would have sat. Ate the holiday bread beside it.` : `${v.name} broke the holiday bread and gave ${him(b)} the bigger half.`}`, 4); } }
    } },
  // Whoever got out, or was sent, is not quite gone.
  { kind: 'reaction', id: 'someone-got-out', on: 'escape', run(w, e, r) { const p = P(w, e.actor); if (p.gone) plan(w, 'letter:' + p.id, 5 + Math.floor(r() * 4), { from: p.id, ev: e.id }); } },
  { kind: 'event', id: 'letter', scope: 'capital', chance: w => !has(w, 'city', 'no-convoy') && Object.keys(S(w).plans).some(k => k.startsWith('letter:') && due(w, k)) ? 0.6 : 0,
    run(w) {
      const d = take(w, Object.keys(S(w).plans).find(k => k.startsWith('letter:') && due(w, k))), a = P(w, d.from), p = alive(w).filter(q => !q.held && q.t.age > 9 && (q.ties[a.id]?.warmth || 0) > 0.3).sort((x, y) => y.ties[a.id].warmth - x.ties[a.id].warmth)[0]; if (!p) return;
      const e = event(w, 'letter', { target: p.id, about: a.id, causes: [d.ev], label: `${a.name}'s letter` }), who = call(w, p, a.id), opened = w.policies.searches || S(w).inspector || p.s.file > 0.35;
      push(p, 'grief', -0.5, e.id);
      if (d.north) { pushDoubt(p, S(w).card !== undefined ? 0.15 : -0.1, e); push(p, 'hope', 0.15, e.id); push(p, 'blame', 0.08, e.id); tell(w, p, `A printed card came from the northern works. ${a.name} was well fed and in good spirits. Only the signature was in ${his(a)} hand, and ${he(a)} had signed with a name nobody but ${p.name} called ${him(a)}.${S(w).card !== undefined && S(w).card !== p.id && alive(w).includes(P(w, S(w).card)) ? ` ${P(w, S(w).card).name} had a card too. Apart from the names they were the same.` : ''}`, e, 4); S(w).card = p.id; }
      else { push(p, 'hope', 0.4, e.id); push(p, 'belief', -0.12, e.id); const go = adult(p) && eff(p, 'bold') > 0.5 && !kids(w, p).length; tell(w, p, `The driver left a letter from ${who} inside a coal sack. It said that there were lights on in the hills, and which side of the tunnel to keep to.${go ? ` Learned it by heart and burned it.` : ` Put it in the stove without reading it to anyone.`}`, e, 5); if (go) { p.goal = { kind: 'leave' }; push(p, 'efficacy', 0.15, e.id); }
        if (opened) { push(p, 'file', 0.3, e.id); push(p, 'fear', 0.25, e.id); tell(w, p, `The envelope had been steamed open and glued shut again, neatly.`, e, 3); } }
    } },
];
