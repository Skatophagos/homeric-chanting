// Writes the syllable table (one row per syllable of the seven notated pieces) as CSV and JSON.
//   node data/export.js
const fs = require('fs'), path = require('path');
const E = require('../src/engine.js'), AT = require('../src/attested.js');
const rows = AT.exportRows(E), cols = Object.keys(rows[0]);
const q = v => { const t = String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
fs.writeFileSync(path.join(__dirname, 'dagm-syllables.csv'), '\ufeff' + [cols.join(',')].concat(rows.map(r => cols.map(c => q(r[c])).join(','))).join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'dagm-syllables.json'), JSON.stringify({ source: 'Pöhlmann & West, Documents of Ancient Greek Music (2001), nos. 20, 21, 23, 24, 25, 27, 28; transcribed syllable by syllable', columns: cols, rows }, null, 1) + '\n');
console.log(rows.length, 'syllables written to data/dagm-syllables.csv and .json');
