// Checks the notated pieces and prints the numbers shown on the page:
// rule tallies (attested notes only, and as printed), the chance baseline, direction by context,
// and the leave-one-piece-out comparison of the step models.
//   node test/notated.js
const E = require('../src/engine.js'), AT = require('../src/attested.js');
let bad = 0;
AT.PIECES.forEach(P => P.lines.forEach(ln => {
  const r = AT.analyzeLine(E, ln);
  if (r.error) { bad++; console.log('SYLLABLE MISMATCH', ln.ref, r.error, 'notes', r.want, 'syllables', r.got); }
}));
if (bad) { console.log(bad, 'lines do not match their notes'); process.exit(1); }
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) + '%' : '-');
const R = AT.evaluate(E, { nPerm: 1000 });
console.log('lines', R.nLines, '· syllables', R.nSyl, '· pieces', R.pieces.map(p => p.id + ' (' + p.notes + ' notes)').join(', '));
['strict', 'all'].forEach(k => {
  const T = R[k];
  console.log('\n' + (k === 'strict' ? 'Attested notes only' : 'As printed, with editorial notes') + ': steps', T.steps, '· governed', T.governed, '· against', T.against, pct(T.against, T.governed), '· level after accent', T.level);
  Object.keys(T.rules).forEach(r => { const x = T.rules[r]; console.log('  ', r, 'n', x.n, 'agree', x.agree, 'level', x.level, 'against', x.against, pct(x.against, x.n)); });
  console.log('   pitch-height rule', T.ph.ok + '/' + T.ph.n, pct(T.ph.ok, T.ph.n), '· circumflex', JSON.stringify(T.circ));
  if (k === 'strict') Object.keys(T.cx).forEach(c => { const x = T.cx[c], n = x.rise + x.level + x.fall; if (n) console.log('     ', c.padEnd(13), String(n).padStart(4), ' rise', pct(x.rise, n).padStart(6), ' level', pct(x.level, n).padStart(6), ' fall', pct(x.fall, n).padStart(6)); });
});
const B = R.base;
console.log('\nChance baseline (' + B.nPerm + ' shuffles): against', B.meanAgainst.toFixed(1), 'p', B.pAgainst, '· pitch-height', B.meanPh.toFixed(1), 'p', B.pPh);
const L = AT.lopo(E);
console.log('\nLeave one piece out,', L.n, 'steps:');
Object.keys(L.bits).forEach(m => console.log('  ', m, 'bits/note', L.bits[m].toFixed(3), '· choices per note', Math.pow(2, L.bits[m]).toFixed(2)));
console.log('   M3 over M1', L.gain31.toFixed(3), L.ci31.map(x => x.toFixed(3)).join('–'), '· M3 over M2', L.gain32.toFixed(3), L.ci32.map(x => x.toFixed(3)).join('–'));
L.ids.forEach(id => { const r = L.per[id]; console.log('    ', id.padEnd(7), 'n', String(r.n).padStart(4), ['M0', 'M1', 'M2', 'M3'].map(m => m + ' ' + r[m].toFixed(2)).join('  ')); });
