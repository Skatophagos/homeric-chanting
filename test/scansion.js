const E = require('../src/engine.js');
const lines = [
  ['μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος', 'DDSDD'],
  ['οὐλομένην, ἣ μυρί᾽ Ἀχαιοῖς ἄλγε᾽ ἔθηκε,', 'DSDSD'],
  ['πολλὰς δ᾽ ἰφθίμους ψυχὰς Ἄϊδι προΐαψεν', 'SSSDD'],
  ['ἡρώων, αὐτοὺς δὲ ἑλώρια τεῦχε κύνεσσιν', 'SSDDD'],
  ['οἰωνοῖσί τε πᾶσι, Διὸς δ᾽ ἐτελείετο βουλή,', 'SDDDD'],
  ['ἐξ οὗ δὴ τὰ πρῶτα διαστήτην ἐρίσαντε', 'SSDSD'],
  ['Ἀτρεΐδης τε ἄναξ ἀνδρῶν καὶ δῖος Ἀχιλλεύς.', 'DDSSD'],
  ['ἄνδρα μοι ἔννεπε, Μοῦσα, πολύτροπον, ὃς μάλα πολλὰ', 'DDDDD'],
  ['πλάγχθη, ἐπεὶ Τροίης ἱερὸν πτολίεθρον ἔπερσε·', 'DSDDD'],
];
let ok = 0;
for (const [t, exp] of lines) {
  const L = E.analyzeLine(t);
  if (L.error) { console.log('ERR', L.error, t, L.nSyll); continue; }
  E.buildUnits(L);
  const q = L.syls.map(s => s.q === 'L' ? '—' : '∪').join('');
  const good = L.feet === exp;
  if (good) ok++;
  console.log((good ? 'OK ' : 'BAD') + ' ' + L.feet + ' (exp ' + exp + ')  ' + L.syls.map(s => s.text).join('·'));
  console.log('    ' + q + '  caes=' + (L.caesura ? L.caesura.kind + '@' + L.caesura.at : '-') + ' buc=' + (L.bucolic ? L.bucolic.at : '-') +
    '  notes=' + L.scanNotes.map(n => n.type + ':' + L.syls[n.i].text).join(','));
  console.log('    units: ' + L.units.map(u => '[' + u.syl.map(i => L.syls[i].text).join('') + (u.type ? ' ' + u.type[0] + '@' + L.syls[u.peak].text : ' -') + ']').join(' '));
}
console.log(ok + '/' + lines.length);

// model test
const L = E.analyzeLine(lines[0][0]); E.buildUnits(L);
for (const sc of ['four', 'seven']) {
  const scale = E.SCALES[sc];
  const m = E.buildModel(L, scale, E.DEFAULTS, {});
  const fb = E.forwardBackward(m);
  const v = E.viterbi(m);
  console.log(sc, 'logZ', fb.logZ.toFixed(2), 'H', fb.H.toFixed(2), 'slots', m.slots.length);
  console.log('  viterbi', v.map((n, k) => L.syls[m.slots[k].syl].text + ':' + scale.notes[n].n).join(' '));
  const smp = E.sample(m, fb);
  console.log('  sample ', smp.map((n, k) => scale.notes[n].n).join(' '));
  const cv = E.countValid(L, scale, E.DEFAULTS);
  console.log('  valid', Math.exp(cv.logCount).toFixed(0), 'of', Math.exp(cv.logTotal).toFixed(0), 'frac', Math.exp(cv.logCount - cv.logTotal).toExponential(2));
  // marginals sanity
  const sums = fb.marg.map(r => r.reduce((a, b) => a + b, 0).toFixed(3));
  console.log('  marg sums', sums.join(','));
}
