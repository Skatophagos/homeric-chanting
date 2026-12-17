// Assembles index.html, one self-contained file (styles, scripts, data and fonts all inlined),
// from src/ and fonts/. It can be opened from disk or put on any static host.
//   node data/make.js   (only after editing data/lines.tsv)
//   node build.js
const fs = require('fs'), path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, p), 'utf8');
const strip = s => s.replace(/\n+$/, '');
const fonts = R('fonts/fonts.css').replace(/url\(([^)]+\.woff2)\)/g, (m, f) =>
  'url(data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64') + ')');
const html = R('src/template.html')
  .replace('/*FONTS*/', () => strip(fonts))
  .replace('/*ENGINE*/', () => strip(R('src/engine.js')))
  .replace('/*DATA*/', () => strip(R('src/data.js')))
  .replace('/*ATTESTED*/', () => strip(R('src/attested.js')))
  .replace('/*APP*/', () => strip(R('src/app.js')));
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html', Math.round(html.length / 1024), 'KB');
