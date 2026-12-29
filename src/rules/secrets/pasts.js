import * as hidden from './_hidden.js';
export default Object.entries(hidden).filter(([, d]) => d.init).map(([id, d]) => ({ kind: 'past', id, ...d }));
