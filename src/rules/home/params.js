const bell = r => Math.max(0, Math.min(1, (r() + r() + r()) / 3 * 1.5 - 0.25));
export default [
  // Who would rather go hungry, or cough into a sleeve, than let those at home see it.
  { kind: 'param', id: 'guarded', trait: true, seen: 'never', gen: (p, r) => bell(r) },
  // The load of looking after other people.
  { kind: 'param', id: 'burden', base: 0, tau: 9, seen: 'sign' },
  // The weight of something kept from those at home.
  { kind: 'param', id: 'unsaid', base: 0, tau: 10, seen: 'never' },
  { kind: 'link', id: 'burden->fatigue', from: 'burden', to: 'fatigue', weight: 0.12, over: 0.25 },
  { kind: 'link', id: 'burden->strain', from: 'burden', to: 'strain', weight: 0.08, over: 0.3, gain: p => 1.4 - p.t.compassion * 0.8 },
  { kind: 'link', id: 'burden->efficacy', from: 'burden', to: 'efficacy', weight: 0.05, over: 0.2, gain: p => p.t.age < 16 ? 2 : 0.3 },   // being needed makes a child capable
  { kind: 'link', id: 'unsaid->strain', from: 'unsaid', to: 'strain', weight: 0.1, over: 0.3, gain: p => 0.5 + p.t.scruple },
  { kind: 'link', id: 'unsaid->shame', from: 'unsaid', to: 'shame', weight: 0.08, over: 0.35, gain: p => 0.4 + p.t.compassion },
  { kind: 'link', id: 'guarded->shame', from: 'guarded', to: 'shame', weight: 0.06, over: 0.55, when: (w, p) => p.s.hunger > 0.4 },
  { kind: 'line', id: 'burden-child', param: 'burden', above: 0.42, ok: p => p.t.age < 15, text: p => `Had stopped playing. Counted the spoons after supper and locked the door at night.`, weight: 4 },
  { kind: 'line', id: 'burden-adult', param: 'burden', above: 0.55, ok: p => p.t.age > 18, text: p => `Sat on the stairs for an hour before going in. Told them the queue had been long.`, weight: 3 },
  { kind: 'line', id: 'unsaid-high', param: 'unsaid', above: 0.55, ok: p => p.t.age > 15, text: p => `Had begun to answer questions at home before they were asked.`, weight: 3 },
  { kind: 'sign', id: 'sign-burden', when: p => p.s.burden > 0.45, text: p => 'buys for two and eats for none' },
  { kind: 'sign', id: 'sign-coat', when: p => p.mods?.some(m => m.id === 'no-coat'), text: p => 'queues in the cold in shirtsleeves' },
];
