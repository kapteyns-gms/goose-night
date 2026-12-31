// Prints every sentence the host says aloud, one JSON object per line: language, file name, text.
require('../data.js'); require('../questions.js');
const id = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); };
const seen = {}, out = (lang, kind, t) => { const k = lang + '/' + id(t); if (seen[k] && seen[k] !== t) throw new Error('same name: ' + t); if (!seen[k]) { seen[k] = t; console.log(JSON.stringify({ lang, kind, id: id(t), t })); } };
for (const lang of ['pl', 'en']) {
  const d = DATA[lang];
  for (const k in d.host) d.host[k].forEach(x => out(lang, k, x.split('||').pop()));
  QUESTIONS.forEach(q => { const x = q[lang === 'pl' ? 1 : 2]; out(lang, 'q', x[0]); out(lang, 'fact', x[2]); });
  d.likely.forEach(x => out(lang, 'likelyq', (lang === 'pl' ? 'Kto najpewniej ' : 'Who is most likely to ') + x));
  d.spyQuestions.forEach(x => out(lang, 'spyq', x));
}
