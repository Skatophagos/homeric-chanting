// Turns data/lines.tsv (the transcriptions read from DAGM) into src/data.js.
//   node data/make.js
const fs = require('fs'), path = require('path');
const META = {
  '20': { id: 'dagm20', dagm: '20', order: 1, final: 'g', anchors: ['ab', 'eb1'],
    label: { en: 'Notated · DAGM 20 Delphic paean (Athenaios)', zh: '有谱 · DAGM 20 德尔斐颂歌（Athenaios）' },
    date: { en: '128/7 BC, inscription at Delphi', zh: '公元前 128/7 年，德尔斐碑刻' } },
  '21': { id: 'dagm21', dagm: '21', order: 2, final: 'e', anchors: ['e', 'a', 'e1'],
    label: { en: 'Notated · DAGM 21 Delphic paean and prosodion (Limenios)', zh: '有谱 · DAGM 21 德尔斐颂歌与行进歌（Limenios）' },
    date: { en: '128/7 BC, inscription at Delphi', zh: '公元前 128/7 年，德尔斐碑刻' } },
  '27': { id: 'dagm27', dagm: '27', order: 6, final: 'a', anchors: ['e', 'a', 'e1'],
    label: { en: 'Notated · DAGM 27 Mesomedes, Hymn to the Sun', zh: '有谱 · DAGM 27 Mesomedes《太阳颂》' },
    date: { en: '2nd century AD, Mesomedes, manuscripts', zh: '公元 2 世纪，Mesomedes，抄本' } },
  '28': { id: 'dagm28', dagm: '28', order: 7, final: 'c1', anchors: ['f', 'c1', 'f1'],
    label: { en: 'Notated · DAGM 28 Mesomedes, Hymn to Nemesis', zh: '有谱 · DAGM 28 Mesomedes《涅墨西斯颂》' },
    date: { en: '2nd century AD, Mesomedes, manuscripts', zh: '公元 2 世纪，Mesomedes，抄本' } }
};
const rows = fs.readFileSync(path.join(__dirname, 'lines.tsv'), 'utf8').split('\n').filter(r => r && !r.startsWith('#'));
const nums = s => (s || '').split(',').map(t => t.trim()).filter(Boolean).map(Number);
const lines = rows.map(r => {
  const [piece, ref, text, notes, sup, syn, comment, durs] = r.split('\t');
  const ln = { piece, ref, text, notes: notes.trim() };
  if (nums(sup).length) ln.sup = nums(sup);
  if (nums(syn).length) ln.syn = nums(syn);
  if (durs) ln.durs = durs.split('|').map(t => t.trim()).join(' | ');
  if (comment) ln.comment = comment;
  return ln;
});
const D = { pieces: META, lines };
const js = '/* Transcriptions read from E. Pöhlmann & M. L. West, Documents of Ancient Greek Music (Oxford 2001),\n' +
  '   nos. 20, 21, 27, 28: one note group per syllable, "-" = note lost or unreadable; sup = notes that are\n' +
  '   editorial (supplied, emended, moved, or a reading at the edge of a gap). Generated from data/lines.tsv. */\n' +
  '(function (global) {\n  const D = ' + JSON.stringify(D) + ';\n' +
  "  if (typeof module !== 'undefined' && module.exports) module.exports = D;\n  else global.HomerData = D;\n" +
  "})(typeof window !== 'undefined' ? window : globalThis);\n";
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data.js'), js);
console.log('src/data.js:', lines.length, 'lines,', js.length, 'bytes');
