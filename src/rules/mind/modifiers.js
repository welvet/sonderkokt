import { P, push, say, warm, clamp, tie, eff, home, mind, here, call, he, his, him } from './_mind.js';
// States of mind that last a few days. What happens when they end depends on who had them.
export default [
  // Pleasure at the fall of someone envied. The tender-hearted pay for it later.
  { kind: 'modifier', id: 'mind-glad', label: 'the quiet pleasure of it', days: 4, stack: 'ignore', push: { hope: 0.06, strain: -0.08 },
    end: (w, p, m) => { if (p.dead || p.gone || !m.data) return; const v = P(w, m.data.who), e = w.ev[m.data.ev]; mind(p).envied = undefined;
      if (p.t.compassion + 0.4 * p.t.scruple < 0.62 || here(v)) return;
      const left = home(w, v).filter(q => q !== p), q = left.find(x => x.t.age < 16) || left[0];
      push(p, 'shame', 0.35 + 0.3 * p.t.compassion, e.id); push(p, 'hope', -0.15, e.id); if (q) mind(p).owe = { who: q.id, ev: e.id };
      say(w, p, q ? `Stood behind ${q.name} in the bread queue. ${v.name} was not beside ${him(q)}. ${p.name} remembered how well ${he(p)} had slept the night of ${e.label}.` : `Went past ${v.name}'s door and saw the milk can still outside. ${p.name} had slept well the night of ${e.label}.`, e.id, 4); } },

  // After the last straw. What it leaves behind depends on whom it hit.
  { kind: 'modifier', id: 'mind-loose', label: 'what had been held in too long', days: 3, stack: 'ignore', trait: { bold: 1.5, scruple: 0.7 }, utility: { quarrel: 0.2, petition: 0.15, attack: 0.12, inform: -0.2 },
    end: (w, p, m) => { if (p.dead || p.gone || p.held || !m.data) return; const { ev, who, home: atHome } = m.data, q = who !== undefined ? P(w, who) : null;
      if (atHome) { if (!here(q)) return;
        if (p.t.compassion > 0.42) { push(p, 'shame', 0.35, ev); const ok = tie(q, p.id).warmth > 0.35 && eff(q, 'compassion') > 0.35; if (ok) { warm(q, p, 0.15); push(p, 'hope', 0.15, ev); }
          say(w, p, ok ? `Mended ${m.data.thing} with glue and put it back at ${call(w, p, q.id)}'s place. ${q.name} used it.` : `Mended ${m.data.thing} with glue. ${q.name} would not use it.`, ev, 3); }
        else { push(q, 'fear', 0.2, ev); say(w, q, `Learned to be in bed before ${p.name} came home.`, ev, 3); } return; }
      if (p.s.fear < 0.35 && p.s.blame > 0.42) { push(p, 'efficacy', 0.3, ev); push(p, 'fear', -0.4, ev); push(p, 'militancy', 0.12, ev); say(w, p, `Waited three days for someone to come about it. No one came.`, ev, 3); }
      else { push(p, 'fear', 0.3, ev); push(p, 'shame', 0.25, ev); push(p, 'order', 0.1, ev); say(w, p, q && here(q) ? `Went to ${q.name} before the shift, cap in hand, and offered to work Sunday.` : `Was early everywhere for the rest of the week, and spoke to no one.`, ev, 3); } } },

  // A believer who has stopped listening to himself.
  { kind: 'modifier', id: 'mind-zeal', label: 'a faith that could not be questioned', days: 8, stack: 'ignore', trait: { compassion: 0.65 }, utility: { inform: 0.3, denounce: 0.12, visit: -0.1, shield: -0.3 }, push: { belief: 0.05, excused: 0.02 } },
  // Raw after late weeping: people get in again.
  { kind: 'modifier', id: 'mind-raw', label: 'a grief that came late', days: 4, stack: 'refresh', utility: { visit: 0.2, confess: 0.15, withdraw: 0.1, inform: -0.3 }, trait: { compassion: 1.3 } },
  // Taking has become ordinary, and goes on when there is no need.
  { kind: 'modifier', id: 'mind-light-fingers', label: 'the habit of taking', days: 40, stack: 'ignore', trait: { scruple: 0.6 }, utility: { steal: 0.12 } },
  // Two of the ways of being unafraid again.
  { kind: 'modifier', id: 'mind-counting-heads', label: 'the empty doors on the stairs', days: 6, stack: 'refresh', utility: { visit: 0.18, share: 0.15, petition: 0.1 } },
  { kind: 'modifier', id: 'mind-insolent', label: 'the weeks of bowing', days: 6, stack: 'refresh', trait: { bold: 1.3, conform: 0.7 }, push: { fear: -0.08, grievance: 0.03 } },
];
