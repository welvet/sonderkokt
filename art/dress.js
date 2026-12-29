// What someone wears: from their work, age, family and one visible sign. The same person always looks the same.
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; };
const of = (list, key) => list[hash(key) % list.length];
export function dress(p) {
  const { name, age, sex, post } = p, last = name.split(' ').at(-1), man = sex === 'm', old = age > 58, coat = of(['coatOlive', 'coatBrown', 'coatGrey', 'coatNavy', 'coatBone', 'coatGrey'], name + 'coat');
  const d = { id: p.id, skin: of(['skin1', 'skin2', 'skin3', 'skin1', 'skin3'], last), hairColor: old ? 'hairGrey' : of(['hairDark', 'hairFair', 'hairRed', 'hairDark'], last + 'hair'), hair: man ? 'short' : of(['long', 'bun', 'short', 'bun'], name + 'cut'), hat: 'none', top: coat, legs: of(['trousers', 'trousers2'], name), skirt: man ? 0.38 : 0.52, wide: 0.92 + (hash(name + 'w') % 5) * 0.05, size: (man ? 1.03 : 0.97) - (old ? 0.04 : 0) + (hash(name + 's') % 5) * 0.014 };
  if (age < 16) { const y = Math.max(0, Math.min(1, (age - 5) / 11)); return { ...d, top: of(['childA', 'childB', 'childC', 'coatOlive'], name + 'k'), size: 0.62 + 0.28 * y, head: 1.35 - 0.25 * y, wide: 0.98, skirt: 0.4, hair: man ? 'short' : of(['braids', 'long', 'braids'], name), hat: of(['none', 'beanie', 'hood', 'none'], name + 'hat'), hatColor: of(['shawl', 'scarf', 'coatNavy'], name), neck: hash(name) % 2 ? 'scarf' : undefined }; } // a coat with room to grow into
  if (post === 'police') Object.assign(d, { top: 'uniform', legs: 'uniform', skirt: 0.5, belt: 'black', strap: 'black', shoulders: 'signalDark', hat: 'guard', hair: man ? 'short' : 'bun', glove: 'black', wide: d.wide + 0.08, size: d.size + 0.02 });
  else if (post === 'power') Object.assign(d, { top: 'coverallBlue', legs: 'coverallBlue', skirt: 0.1, belt: 'black', hat: 'helmet', glove: 'glove' });
  else if (post === 'depot') Object.assign(d, { top: 'coverall', legs: 'coverall', skirt: 0.12, belt: 'black', hat: 'flat', hatColor: 'trousers', glove: 'glove' });
  else if (post === 'workshop') Object.assign(d, { apron: 'leather', skirt: 0.12, rolled: hash(name) % 2 === 0, hat: man ? of(['flat', 'none', 'beanie'], name) : 'scarf', hatColor: of(['coatGrey', 'shawl', 'coatNavy'], name) });
  else if (post === 'kitchen') Object.assign(d, { top: 'coatBone', apron: 'apron', skirt: 0.3, hat: 'cook', rolled: true });
  else if (post === 'clinic') Object.assign(d, { top: 'medic', legs: 'coverallBlue', skirt: 0.55, belt: 'coverallBlue' });
  else Object.assign(d, { hat: man ? of(['flat', 'beanie', 'hood'], name + 'h') : of(['scarf', 'none', 'hood'], name + 'h'), hatColor: of(['shawl', 'coatGrey', 'scarf', 'coatBrown'], name + 'c'), neck: hash(name + 'n') % 3 ? undefined : of(['scarf', 'shawl'], last) });
  if (post === 'farm') { d.legs = 'trousers2'; if (hash(name) % 2) d.pack = 'sack'; } if (d.hat === 'hood') d.hatColor = d.top;
  if (man && age > 24 && hash(name + 'b') % 3 === 0) d.beard = d.hairColor; if (old && man && d.hat === 'none') d.hat = 'bald'; if (age > 66) d.holds = 'cane';
  if ((p.signs || []).some(s => s.includes('shirtsleeves'))) Object.assign(d, { top: 'shirt', rolled: true, skirt: 0.06, neck: undefined, pack: undefined }); // the coat has been sold
  return d;
}
