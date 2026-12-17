/* Homeric melody engine: scansion, accentual units, and a linear-chain melody model.
   Works in the browser (window.HomerEngine) and in Node (module.exports). */
(function (global) {
  'use strict';

  // ---------- Unicode helpers ----------
  const M = {
    GRAVE: '̀', ACUTE: '́', CIRC: '͂', DIAER: '̈',
    SMOOTH: '̓', ROUGH: '̔', IOTA: 'ͅ', MACRON: '̄', BREVE: '̆'
  };
  const ELISION = new Set(['’', '᾽', 'ʼ', "'", '᾿', '̓']);
  const PUNCT = new Set([',', '.', '·', '·', ';', ';', '!', ':', '—', '–']);
  const STRONG_PUNCT = new Set(['.', '·', '·', ';', ';', '!', ':']);
  const VOWELS = new Set('αεηιουω');
  const DOUBLE = { 'ζ': 2, 'ξ': 2, 'ψ': 2 };
  const STOPS = new Set('πβφτδθκγχ');
  const LIQUIDS = new Set('λρμν');
  const DIPH = new Set(['αι', 'ει', 'οι', 'υι', 'αυ', 'ευ', 'ηυ', 'ου', 'ωυ']);
  const ENCLITICS = new Set(('τε τοι μοι σοι μιν νιν σφιν σφισι σφισιν σφι σφε περ γε κε κεν ρα θην νυ νυν ' +
    'που πω πωσ ποτε ποθι ποθεν τισ τι τινα τινοσ τινι τινεσ τινων τισι τινασ ' +
    'εστι εστιν ειμι εισι εισιν εσσι εστον φημι φησι φησιν φασι φασιν').split(' '));

  function isMark(ch) { return /\p{M}/u.test(ch); }
  function isLetter(ch) { return /\p{L}/u.test(ch); }
  function bareLower(s) {
    return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
  }

  // ---------- Parsing ----------
  function parseWords(text) {
    const nfd = text.normalize('NFD');
    const words = [];
    let cur = null;
    const flush = () => { if (cur && cur.letters.length) words.push(cur); cur = null; };
    const chars = Array.from(nfd);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (isMark(ch)) {
        // a lone smooth-breathing used as an apostrophe after a consonant
        if (cur && cur.letters.length) {
          const last = cur.letters[cur.letters.length - 1];
          if (ch === M.SMOOTH && !VOWELS.has(last.l) && last.l !== 'ρ') { cur.elided = true; cur.raw += '᾽'; flush(); continue; }
          last.marks.add(ch); last.raw += ch; cur.raw += ch;
        }
        continue;
      }
      if (isLetter(ch)) {
        if (!cur) cur = { letters: [], raw: '', elided: false, punct: '' };
        const lower = ch.toLowerCase();
        cur.letters.push({ l: lower === 'ς' ? 'σ' : lower, upper: ch !== lower, marks: new Set(), raw: ch });
        cur.raw += ch;
        continue;
      }
      if (ELISION.has(ch)) {
        if (cur) { cur.elided = true; cur.raw += '᾽'; }
        flush();
        continue;
      }
      if (PUNCT.has(ch)) {
        if (cur) { cur.punct += ch; flush(); }
        else if (words.length) words[words.length - 1].punct += ch;
        continue;
      }
      flush(); // whitespace or anything else
    }
    flush();
    words.forEach((w, i) => {
      w.index = i;
      w.raw = w.raw.normalize('NFC');
      w.bare = bareLower(w.raw).replace(/᾽/g, '');
      w.cap = w.letters[0].upper;
      w.hasAccent = w.letters.some(L => L.marks.has(M.ACUTE) || L.marks.has(M.GRAVE) || L.marks.has(M.CIRC));
    });
    return words;
  }

  function accentOf(L) {
    if (L.marks.has(M.CIRC)) return 'circ';
    if (L.marks.has(M.ACUTE)) return 'acute';
    if (L.marks.has(M.GRAVE)) return 'grave';
    return null;
  }

  // Build nuclei (vowel / diphthong) across the whole line.
  function buildNuclei(words) {
    const stream = []; // {w, li, L}
    words.forEach((w, wi) => w.letters.forEach((L, li) => stream.push({ w: wi, li, L })));
    const nuclei = [];
    for (let i = 0; i < stream.length; i++) {
      const s = stream[i];
      if (!VOWELS.has(s.L.l)) continue;
      const nx = stream[i + 1];
      let len = 1;
      if (nx && nx.w === s.w && VOWELS.has(nx.L.l) && DIPH.has(s.L.l + nx.L.l) &&
          !nx.L.marks.has(M.DIAER) && !s.L.marks.has(M.IOTA) &&
          !(accentOf(s.L) || s.L.marks.has(M.SMOOTH) || s.L.marks.has(M.ROUGH))) len = 2;
      const parts = stream.slice(i, i + len);
      const acc = parts.map(p => accentOf(p.L)).find(a => a) || null;
      let nat;
      const v = s.L.l;
      if (len === 2) nat = 'L';
      else if (s.L.marks.has(M.CIRC) || s.L.marks.has(M.IOTA) || s.L.marks.has(M.MACRON) || v === 'η' || v === 'ω') nat = 'L';
      else if (s.L.marks.has(M.BREVE) || v === 'ε' || v === 'ο') nat = 'S';
      else nat = 'A';
      nuclei.push({ start: i, end: i + len - 1, w: s.w, acc, nat, vowel: parts.map(p => p.L.l).join(''), diaer: s.L.marks.has(M.DIAER) });
      i += len - 1;
    }
    // consonant clusters between nuclei
    for (let k = 0; k < nuclei.length; k++) {
      const a = nuclei[k], b = nuclei[k + 1];
      if (!b) { a.after = null; continue; }
      const cons = [];
      for (let j = a.end + 1; j < b.start; j++) cons.push(stream[j]);
      let count = 0;
      cons.forEach(c => { count += DOUBLE[c.L.l] || 1; });
      const letters = cons.map(c => c.L.l);
      let mcl = false;
      if (cons.length === 2 && STOPS.has(letters[0]) && LIQUIDS.has(letters[1]) && cons[0].w === cons[1].w) mcl = true;
      a.after = { count, mcl, cross: a.w !== b.w, letters: letters.join('') };
    }
    // word-final flag
    for (let k = 0; k < nuclei.length; k++) {
      const nx = nuclei[k + 1];
      nuclei[k].wordFinal = !nx || nx.w !== nuclei[k].w;
    }
    return { stream, nuclei };
  }

  // Display chunks: orthographic syllables, word by word.
  function displayChunks(words, stream, nuclei) {
    const chunk = nuclei.map(() => '');
    const owner = new Array(stream.length).fill(-1);
    nuclei.forEach((n, k) => { for (let j = n.start; j <= n.end; j++) owner[j] = k; });
    // per word
    const byWord = {};
    nuclei.forEach((n, k) => { (byWord[n.w] = byWord[n.w] || []).push(k); });
    let pending = ''; // text of nucleus-less words (δ᾽) to prefix to next
    for (let wi = 0; wi < words.length; wi++) {
      const ks = byWord[wi];
      const idxs = stream.map((s, j) => s.w === wi ? j : -1).filter(j => j >= 0);
      if (!ks) { pending += words[wi].raw; continue; }
      for (const j of idxs) {
        if (owner[j] >= 0) continue;
        // consonant: find previous and next nucleus within the word
        let prev = -1, next = -1;
        for (const k of ks) { if (nuclei[k].end < j) prev = k; if (nuclei[k].start > j && next < 0) next = k; }
        if (prev < 0) owner[j] = next;
        else if (next < 0) owner[j] = prev;
        else {
          const between = [];
          for (let t = nuclei[prev].end + 1; t < nuclei[next].start; t++) between.push(t);
          const pos = between.indexOf(j);
          const lets = between.map(t => stream[t].L.l);
          let split; // number of consonants going to the previous syllable
          if (between.length <= 1) split = 0;
          else if (between.length === 2 && STOPS.has(lets[0]) && LIQUIDS.has(lets[1])) split = 0;
          else split = 1;
          owner[j] = pos < split ? prev : next;
        }
      }
      for (const j of idxs) chunk[owner[j]] += stream[j].L.raw;
      const firstK = ks[0], lastK = ks[ks.length - 1];
      if (pending) { chunk[firstK] = pending + chunk[firstK]; pending = ''; }
      if (words[wi].elided) chunk[lastK] += '᾽';
    }
    return chunk.map(c => c.normalize('NFC'));
  }

  // ---------- Scansion ----------
  const INF = Infinity;
  function optionCosts(syl, allowLengthening) {
    // returns {L: cost, S: cost}
    const af = syl.after;
    const closed = af && af.count >= 2 && !af.mcl;
    const mcl = af && af.count === 2 && af.mcl;
    const hiatus = af && af.count === 0;
    if (syl.nat === 'L') {
      let S = INF;
      if (hiatus && syl.wordFinal) S = 0.6;            // epic correption
      else if (hiatus && !syl.wordFinal) S = 2.5;       // internal correption
      return { L: 0, S };
    }
    if (closed) return { L: 0, S: INF };
    if (mcl) return { L: 0, S: 0.8 };
    if (syl.nat === 'S') return { L: allowLengthening ? 4 : INF, S: 0 };
    return { L: 0.05, S: 0 }; // ambiguous α ι υ, open
  }

  function patternSeq(mask) {
    const seq = [], feet = [];
    for (let f = 0; f < 5; f++) {
      const dact = !((mask >> f) & 1);
      feet.push(dact ? 'D' : 'S');
      if (dact) seq.push(['L', f, 'L'], ['S', f, 'S1'], ['S', f, 'S2']);
      else seq.push(['L', f, 'L'], ['L', f, 'L2']);
    }
    seq.push(['L', 5, 'L'], ['X', 5, 'X']);
    return { seq, feet };
  }

  function mergeSynizesis(nuclei, set) {
    const out = [];
    for (let k = 0; k < nuclei.length; k++) {
      const n = nuclei[k];
      if (set.has(k)) {
        const m = nuclei[k + 1];
        out.push(Object.assign({}, n, {
          end: m.end, nat: 'L', acc: n.acc || m.acc, after: m.after, wordFinal: m.wordFinal,
          vowel: n.vowel + m.vowel, synizesis: true, merged: [k, k + 1]
        }));
        k++;
      } else out.push(Object.assign({}, n, { merged: [k] }));
    }
    return out;
  }

  function scanLine(nuclei, forcedFeet) {
    // synizesis candidates: ε + vowel in hiatus inside a word, ε unaccented
    const cands = [];
    for (let k = 0; k < nuclei.length - 1; k++) {
      const a = nuclei[k], b = nuclei[k + 1];
      if (a.w === b.w && a.after && a.after.count === 0 && a.vowel === 'ε' && !a.acc && !b.diaer) cands.push(k);
    }
    const subsets = [new Set()];
    cands.forEach(c => { subsets.slice().forEach(s => { if (s.size < 2 && !s.has(c - 1)) { const t = new Set(s); t.add(c); subsets.push(t); } }); });
    let best = null;
    for (const allowL of [false, true]) {
      for (const sub of subsets) {
        const syls = mergeSynizesis(nuclei, sub);
        for (let mask = 0; mask < 32; mask++) {
          const { seq, feet } = patternSeq(mask);
          if (forcedFeet && feet.join('') !== forcedFeet) continue;
          if (seq.length !== syls.length) continue;
          let cost = sub.size * 2 + (feet[4] === 'S' ? 0.15 : 0);
          const quants = [];
          for (let i = 0; i < seq.length && cost < INF; i++) {
            const req = seq[i][0];
            if (req === 'X') { quants.push(syls[i].nat === 'S' && !(syls[i].after && syls[i].after.count >= 2) ? 'S' : 'L'); continue; }
            const oc = optionCosts(syls[i], allowL);
            cost += oc[req];
            quants.push(req);
          }
          if (cost < INF && (!best || cost < best.cost - 1e-9)) best = { cost, syls, seq, feet, quants, sub };
        }
      }
      if (best) break;
    }
    if (!best) return null;
    const notes = [];
    best.syls.forEach((s, i) => {
      const q = best.quants[i];
      s.q = q; s.foot = best.seq[i][1]; s.role = best.seq[i][2];
      if (best.seq[i][0] === 'X') return;
      if (s.synizesis) notes.push({ type: 'synizesis', i });
      const oc = optionCosts(s, true);
      if (s.nat === 'L' && q === 'S') notes.push({ type: 'correption', i });
      if (s.after && s.after.mcl && s.after.count === 2) notes.push({ type: q === 'L' ? 'mcl-long' : 'mcl-short', i });
      if (s.nat === 'S' && q === 'L' && !(s.after && s.after.count >= 2)) notes.push({ type: 'lengthening', i });
      void oc;
    });
    return { syls: best.syls, feet: best.feet.join(''), cost: best.cost, notes };
  }

  // ---------- Line analysis ----------
  function analyzeLine(text, opts) {
    opts = opts || {};
    const words = parseWords(text);
    if (!words.length) return { error: 'empty' };
    const { stream, nuclei } = buildNuclei(words);
    const chunks = displayChunks(words, stream, nuclei);
    nuclei.forEach((n, k) => { n.text = chunks[k]; });
    const scan = scanLine(nuclei, opts.feet || null);
    if (!scan) return { error: 'noscan', words, nSyll: nuclei.length, text };
    const syls = scan.syls.map(s => {
      const text = s.merged.map(k => nuclei[k].text).join('');
      return Object.assign(s, { text });
    });
    // word ends after syllable i
    syls.forEach((s, i) => {
      const nx = syls[i + 1];
      s.wordEnd = !nx || nx.w !== s.w;
      const w = words[s.w];
      s.punct = s.wordEnd ? w.punct : '';
      // nucleus-less words between (e.g. δ᾽) carry no punctuation in practice
    });
    // caesurae
    const posOf = (foot, role) => syls.findIndex(s => s.foot === foot && s.role === role);
    const lastOfFoot = f => { let r = -1; syls.forEach((s, i) => { if (s.foot === f) r = i; }); return r; };
    const P = posOf(2, 'L'), T = scan.feet[2] === 'D' ? posOf(2, 'S1') : -1, H = posOf(3, 'L'), B = lastOfFoot(3);
    const we = i => i >= 0 && syls[i].wordEnd;
    const cands = [];
    if (we(P)) cands.push({ kind: 'P', at: P });
    if (we(T)) cands.push({ kind: 'T', at: T });
    let main = cands.find(c => syls[c.at].punct) || cands.find(c => c.kind === 'P') || cands.find(c => c.kind === 'T');
    if (!main && we(H)) main = { kind: 'H', at: H };
    const bucolic = (scan.feet[3] === 'D' && we(B)) ? { kind: 'B', at: B } : null;
    return { text, words, syls, feet: scan.feet, scanNotes: scan.notes, caesura: main || null, bucolic };
  }

  // ---------- Accentual units ----------
  function buildUnits(line) {
    const { words, syls } = line;
    const wordSyl = {}; // word index -> syllable indices
    syls.forEach((s, i) => { (wordSyl[s.w] = wordSyl[s.w] || []).push(i); });
    const wIdx = Object.keys(wordSyl).map(Number).sort((a, b) => a - b);
    // decide host for clitics
    const host = {};
    wIdx.forEach((wi, pos) => {
      const w = words[wi];
      const sylAcc = wordSyl[wi].some(i => syls[i].acc);
      if (sylAcc) { host[wi] = wi; return; }
      const encl = ENCLITICS.has(w.bare);
      let target = encl ? wIdx[pos - 1] : wIdx[pos + 1];
      if (target === undefined) target = encl ? wIdx[pos + 1] : wIdx[pos - 1];
      host[wi] = target === undefined ? wi : target;
      w.clitic = encl ? 'enclitic' : 'proclitic';
    });
    // resolve chains (proclitic -> proclitic -> host)
    const root = wi => { let r = wi, guard = 0; while (host[r] !== r && guard++ < 10) r = host[r]; return r; };
    // groups in order
    const groups = [];
    syls.forEach((s, i) => {
      const g = root(s.w);
      const last = groups[groups.length - 1];
      if (last && last.root === g) last.syl.push(i);
      else groups.push({ root: g, syl: [i] });
    });
    // split groups at secondary accents
    const units = [];
    groups.forEach(g => {
      const accIdx = g.syl.filter(i => syls[i].acc);
      if (accIdx.length <= 1) { units.push({ syl: g.syl, peak: accIdx[0] !== undefined ? accIdx[0] : null, root: g.root }); return; }
      let start = 0;
      for (let a = 1; a < accIdx.length; a++) {
        const cut = g.syl.indexOf(accIdx[a]);
        units.push({ syl: g.syl.slice(start, cut), peak: accIdx[a - 1], root: g.root });
        start = cut;
      }
      units.push({ syl: g.syl.slice(start), peak: accIdx[accIdx.length - 1], root: g.root });
    });
    units.forEach((u, ui) => {
      u.type = u.peak !== null ? syls[u.peak].acc : null;
      u.name = words[u.root].cap;
      u.words = Array.from(new Set(u.syl.map(i => syls[i].w))).map(wi => words[wi].raw);
      u.syl.forEach(i => { syls[i].unit = ui; });
      u.prepositive = u.type === 'grave' && u.syl.length === 1;
    });
    line.units = units;
    return units;
  }

  // ---------- Scales ----------
  const SCALES = {
    four: {
      id: 'four',
      notes: [
        { n: 'e', c: 0, anchor: true, final: true },
        { n: 'f', c: 90.22 },
        { n: 'a', c: 498.04, anchor: true },
        { n: 'd′', c: 996.09 }
      ]
    },
    seven: {
      id: 'seven',
      notes: [
        { n: 'e', c: 0, anchor: true, final: true },
        { n: 'f', c: 90.22 },
        { n: 'g', c: 294.13 },
        { n: 'a', c: 498.04, anchor: true },
        { n: 'b♭', c: 588.27 },
        { n: 'c′', c: 792.18 },
        { n: 'd′', c: 996.09 }
      ]
    }
  };

  function parseScale(str) {
    // "e:0*, f:90.2, a:498*, d':996"  (* = anchor, first note = final)
    const notes = str.split(/[,;\n]+/).map(t => t.trim()).filter(Boolean).map(t => {
      const m = t.match(/^(.+?)\s*[:=]\s*(-?[\d.]+)\s*(\*?)$/);
      if (!m) return null;
      return { n: m[1].trim(), c: parseFloat(m[2]), anchor: !!m[3] };
    });
    if (notes.some(x => !x) || notes.length < 2 || notes.length > 12) return null;
    notes.sort((a, b) => a.c - b.c);
    notes[0].final = true;
    return { id: 'custom', notes };
  }

  // ---------- Melody model ----------
  const DEFAULTS = {
    r1: 'hard', r2: 'hard', r3: 'soft', r4: 'hard',
    melisma: true, r2level: false, oxyEnd: 'auto',
    wArch: 2.0, wAnchor: 0.4, wLeap: 0.8, wCad: 2.0, wName: 0.8, wAcc: 0.5, wViol: 3.0, T: 1.0
  };

  // targets for the verse-melody (colon arches)
  function colonTargets(line, startType, endType) {
    const syls = line.syls;
    const n = syls.length;
    const bounds = []; // {at, kind}
    if (line.caesura) bounds.push({ at: line.caesura.at, kind: 'main' });
    if (line.bucolic && (!line.caesura || line.bucolic.at > line.caesura.at + 1)) bounds.push({ at: line.bucolic.at, kind: 'minor' });
    syls.forEach((s, i) => {
      if (i < n - 1 && s.punct && !bounds.some(b => b.at === i)) bounds.push({ at: i, kind: STRONG_PUNCT.has(s.punct.slice(-1)) ? 'strong' : 'punct' });
    });
    // a punctuation mark at a caesura makes it at least as strong
    bounds.sort((a, b) => a.at - b.at);
    // leading segment for enjambment handling
    let lead = -1;
    if (startType !== 'normal' && n) {
      const firstUnitEnd = line.units && line.units.length ? line.units[0].syl[line.units[0].syl.length - 1] : 0;
      const earlyPunct = bounds.find(b => b.at <= 5 && (b.kind === 'punct' || b.kind === 'strong'));
      lead = earlyPunct ? earlyPunct.at : firstUnitEnd;
      if (!bounds.some(b => b.at === lead)) bounds.push({ at: lead, kind: 'lead' });
      bounds.sort((a, b) => a.at - b.at);
    }
    const segs = [];
    let s0 = 0;
    bounds.forEach(b => { if (b.at >= s0 && b.at < n - 1) { segs.push({ from: s0, to: b.at, endKind: b.kind }); s0 = b.at + 1; } });
    segs.push({ from: s0, to: n - 1, endKind: 'verse' });
    const target = new Array(n).fill(0.5);
    let afterMain = false;
    segs.forEach((g, gi) => {
      let hi, lo;
      const prevKind = gi === 0 ? 'start' : segs[gi - 1].endKind;
      if (gi === 0 && startType === 'weak') { hi = 0.15; lo = 0.1; }
      else if (gi === 0 && startType === 'strong') { hi = 0.9; lo = 0.15; }
      else if (prevKind === 'start' || prevKind === 'lead') hi = 0.8;
      else if (prevKind === 'main') hi = 0.72;
      else if (prevKind === 'strong') hi = 0.78;
      else if (prevKind === 'punct') hi = afterMain ? 0.62 : 0.75;
      else hi = 0.52; // minor
      if (g.endKind === 'main') { lo = 0.25; }
      else if (g.endKind === 'minor') lo = 0.35;
      else if (g.endKind === 'punct') lo = 0.22;
      else if (g.endKind === 'strong') lo = 0.12;
      else if (g.endKind === 'lead') lo = lo === undefined ? 0.15 : lo;
      else lo = endType === 'strong' ? 0.9 : 0.0;
      if (g.endKind === 'verse' && endType === 'strong') hi = Math.min(hi, 0.5);
      // duration-weighted position
      let tot = 0; for (let i = g.from; i <= g.to; i++) tot += syls[i].q === 'S' ? 1 : 2;
      let acc = 0;
      for (let i = g.from; i <= g.to; i++) {
        const d = syls[i].q === 'S' ? 1 : 2;
        const t = tot > d ? (acc + d / 2) / tot : 0.5;
        target[i] = hi + (lo - hi) * t;
        acc += d;
      }
      if (g.endKind === 'main') afterMain = true;
    });
    return { target, segs };
  }

  // Build slots and relations for one line.
  function buildChain(line, params) {
    const syls = line.syls, units = line.units;
    const slots = [];
    syls.forEach((s, i) => {
      const u = units[s.unit];
      const isPeak = u.peak === i;
      const circ = isPeak && s.acc === 'circ' && params.melisma;
      const dur = s.dur || (s.q === 'S' ? 1 : 2);
      if (circ) { slots.push({ syl: i, part: 0, dur: dur / 2, circ: true }); slots.push({ syl: i, part: 1, dur: dur / 2, circ: true, circB: true }); }
      else slots.push({ syl: i, part: null, dur });
    });
    // relation for transition slot k -> k+1
    const rels = [];
    for (let k = 0; k < slots.length - 1; k++) {
      const A = slots[k], B = slots[k + 1];
      const i = A.syl, j = B.syl;
      if (i === j) { rels.push({ type: 'circAB', cx: 'inside' }); continue; }
      const ua = units[syls[i].unit], ub = units[syls[j].unit];
      const peakA = ua.peak;
      let base; // relation as if A had been a single note
      if (ua === ub) {
        if (peakA === null) base = { type: 'nondec', rule: 'r1' };
        else if (i < peakA) base = { type: 'nondec', rule: 'r1' };
        else if (i === peakA) base = syls[i].acc === 'grave' ? { type: 'nondec', rule: 'r4' } : { type: 'fall', rule: 'r2' };
        else base = { type: 'noninc', rule: 'r3' };
      } else {
        if (peakA === i && syls[i].acc === 'grave') base = { type: 'nondec', rule: 'r4' };
        else if (peakA === i) base = { type: 'fall', rule: 'r2' };
        else if (peakA === null) base = { type: 'nondec', rule: 'r1' };
        else base = { type: 'free' };
      }
      base.cx = stepContext(line, i, false);
      if (A.circB) {
        // after a circumflex: if the fall already happened inside the syllable, continue as post-accent
        const fell = ua === ub ? { type: 'noninc', rule: 'r3' } : { type: 'free' };
        fell.cx = 'fromFell';
        rels.push({ type: 'circNext', fell, notFell: base });
      } else rels.push(base);
    }
    return { slots, rels };
  }

  function relScore(rel, a, b, params) {
    // returns 0, -Inf or -penalty
    const mode = rel.rule ? params[rel.rule] : 'off';
    let ok;
    switch (rel.type) {
      case 'free': return 0;
      case 'nondec': ok = b >= a; break;
      case 'noninc': ok = b <= a; break;
      case 'fall': ok = params.r2level ? b <= a : b < a; break;
      default: return 0;
    }
    if (ok || mode === 'off') return 0;
    return mode === 'hard' ? -Infinity : -params.wViol;
  }

  function lse(arr) {
    let m = -Infinity; for (const x of arr) if (x > m) m = x;
    if (m === -Infinity) return -Infinity;
    let s = 0; for (const x of arr) s += Math.exp(x - m);
    return m + Math.log(s);
  }

  // Build potentials; states = note*2 + flag
  function buildModel(line, scale, params, opts) {
    opts = opts || {};
    const N = scale.notes.length;
    const S = 2 * N;
    const maxC = scale.notes[N - 1].c - scale.notes[0].c || 1;
    const pitch = scale.notes.map(x => (x.c - scale.notes[0].c) / maxC);
    const { slots, rels } = buildChain(line, params);
    const { target } = colonTargets(line, opts.startType || 'normal', opts.endType || 'end');
    const syls = line.syls, units = line.units;
    const T = params.T || 1;
    const lastSyl = syls.length - 1;
    const lastUnit = units[syls[lastSyl].unit];
    let oxyHigh = false;
    if (lastUnit.peak === lastSyl && syls[lastSyl].acc === 'acute') {
      oxyHigh = params.oxyEnd === 'high' || (params.oxyEnd === 'auto' && lastUnit.name);
    }
    const clamp = opts.clamp || {};
    // learned mode: transitions come from the kernel fitted to the notated melodies
    const kern = params.kernel ? kernelFor(params.kernel, scale.notes.map(x => Math.round((x.c - scale.notes[0].c) / 100))) : null;
    const wAcc = kern ? 0 : params.wAcc, wName = kern ? 0 : params.wName;
    const unary = slots.map((sl, k) => {
      const s = syls[sl.syl];
      const u = units[s.unit];
      const row = new Array(S).fill(-Infinity);
      for (let nIdx = 0; nIdx < N; nIdx++) {
        let sc = 0;
        const p = pitch[nIdx];
        sc -= params.wArch * 4 * Math.pow(p - target[sl.syl], 2);
        if (scale.notes[nIdx].anchor) sc += params.wAnchor;
        const isPeakSlot = u.peak === sl.syl && sl.part !== 1;
        if (isPeakSlot && u.type !== 'grave') sc += wAcc * p;
        if (isPeakSlot && u.name) sc += wName * p;
        if (sl.syl === lastSyl && (sl.part === null || sl.part === 1)) {
          if (oxyHigh) sc += params.wCad * p;
          else if ((opts.endType || 'end') !== 'strong') { if (scale.notes[nIdx].final) sc += params.wCad; }
        }
        sc /= T;
        if (clamp[k] !== undefined && clamp[k] !== nIdx) continue;
        row[nIdx * 2] = sl.circB ? sc : sc; // flag 0
        if (sl.circB) row[nIdx * 2 + 1] = sc; // flag 1 only meaningful on circB slots
      }
      return row;
    });
    // oxytone at verse end before pause with 'low': nothing extra (cadence handles it)
    const pair = rels.map((rel, k) => {
      const mat = [];
      for (let a = 0; a < S; a++) {
        const row = new Array(S).fill(-Infinity);
        const na = a >> 1, fa = a & 1;
        for (let b = 0; b < S; b++) {
          const nb = b >> 1, fb = b & 1;
          if (unary[k + 1][b] === -Infinity) continue;
          let sc = 0;
          const leap = Math.abs(nb - na);
          const soft = -params.wLeap * Math.max(0, leap - 1);
          if (kern) {
            if (rel.type === 'circAB') {
              if (fb !== (nb < na ? 1 : 0)) continue;
              sc = kern.inside(na, nb);
            } else if (rel.type === 'circNext') sc = kern.step(fa ? rel.fell.cx : rel.notFell.cx, na, nb);
            else sc = kern.step(rel.cx, na, nb);
            row[b] = sc / T;
            continue;
          }
          if (rel.type === 'circAB') {
            if (nb > na) continue;          // circumflex never rises inside the syllable
            if (fb !== (nb < na ? 1 : 0)) continue;
            sc = soft;
          } else if (rel.type === 'circNext') {
            const r = fa ? rel.fell : rel.notFell;
            const rs = relScore(r, na, nb, params);
            if (rs === -Infinity) continue;
            sc = soft + rs;
          } else {
            const rs = relScore(rel, na, nb, params);
            if (rs === -Infinity) continue;
            sc = soft + rs;
          }
          row[b] = sc / T;
        }
        mat.push(row);
      }
      return mat;
    });
    return { N, S, slots, rels, unary, pair, pitch, target, oxyHigh };
  }

  function forwardBackward(model) {
    const { S, unary, pair } = model;
    const K = unary.length;
    const alpha = [], beta = new Array(K);
    alpha[0] = unary[0].slice();
    for (let k = 1; k < K; k++) {
      const row = new Array(S);
      for (let b = 0; b < S; b++) {
        if (unary[k][b] === -Infinity) { row[b] = -Infinity; continue; }
        const terms = [];
        for (let a = 0; a < S; a++) if (alpha[k - 1][a] > -Infinity && pair[k - 1][a][b] > -Infinity) terms.push(alpha[k - 1][a] + pair[k - 1][a][b]);
        row[b] = unary[k][b] + lse(terms);
      }
      alpha.push(row);
    }
    beta[K - 1] = new Array(S).fill(0);
    for (let k = K - 2; k >= 0; k--) {
      const row = new Array(S);
      for (let a = 0; a < S; a++) {
        const terms = [];
        for (let b = 0; b < S; b++) if (pair[k][a][b] > -Infinity && unary[k + 1][b] > -Infinity) terms.push(pair[k][a][b] + unary[k + 1][b] + beta[k + 1][b]);
        row[a] = lse(terms);
      }
      beta[k] = row;
    }
    const logZ = lse(alpha[K - 1]);
    const marg = alpha.map((row, k) => row.map((x, s) => (x === -Infinity || beta[k][s] === -Infinity || logZ === -Infinity) ? 0 : Math.exp(x + beta[k][s] - logZ)));
    // entropy
    let H = NaN;
    if (logZ > -Infinity) {
      let E = 0;
      for (let k = 0; k < K; k++) for (let s = 0; s < S; s++) if (marg[k][s] > 0) E += marg[k][s] * unary[k][s];
      for (let k = 0; k < K - 1; k++) for (let a = 0; a < S; a++) {
        if (alpha[k][a] === -Infinity) continue;
        for (let b = 0; b < S; b++) {
          const p = pair[k][a][b];
          if (p === -Infinity || unary[k + 1][b] === -Infinity) continue;
          const xi = Math.exp(alpha[k][a] + p + unary[k + 1][b] + beta[k + 1][b] - logZ);
          if (xi > 0) E += xi * p;
        }
      }
      H = logZ - E;
    }
    return { alpha, beta, logZ, marg, H };
  }

  function viterbi(model) {
    const { S, unary, pair } = model;
    const K = unary.length;
    const delta = [unary[0].slice()], back = [];
    for (let k = 1; k < K; k++) {
      const row = new Array(S).fill(-Infinity), bp = new Array(S).fill(-1);
      for (let b = 0; b < S; b++) {
        if (unary[k][b] === -Infinity) continue;
        for (let a = 0; a < S; a++) {
          const v = delta[k - 1][a] + pair[k - 1][a][b];
          if (v > row[b]) { row[b] = v; bp[b] = a; }
        }
        row[b] += unary[k][b];
      }
      delta.push(row); back.push(bp);
    }
    let best = -1, bv = -Infinity;
    delta[K - 1].forEach((v, s) => { if (v > bv) { bv = v; best = s; } });
    if (best < 0) return null;
    const path = [best];
    for (let k = K - 1; k > 0; k--) { best = back[k - 1][best]; path.unshift(best); }
    return path.map(s => s >> 1);
  }

  function sample(model, fb, rng) {
    rng = rng || Math.random;
    const { S, pair } = model;
    const { alpha, logZ } = fb;
    const K = alpha.length;
    if (logZ === -Infinity) return null;
    const draw = logw => {
      const m = Math.max(...logw);
      const w = logw.map(x => x === -Infinity ? 0 : Math.exp(x - m));
      const tot = w.reduce((a, b) => a + b, 0);
      let r = rng() * tot;
      for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0 && w[i] > 0) return i; }
      return w.findIndex(x => x > 0);
    };
    const path = new Array(K);
    path[K - 1] = draw(alpha[K - 1]);
    for (let k = K - 2; k >= 0; k--) {
      const lw = new Array(S);
      for (let a = 0; a < S; a++) lw[a] = alpha[k][a] + pair[k][a][path[k + 1]];
      path[k] = draw(lw);
    }
    return path.map(s => s >> 1);
  }

  // number of melodies (one note per syllable) allowed by the hard rules only
  function countValid(line, scale, params) {
    const p2 = Object.assign({}, params, {
      melisma: false, wArch: 0, wAnchor: 0, wLeap: 0, wCad: 0, wName: 0, wAcc: 0, T: 1,
      r1: params.r1 === 'hard' ? 'hard' : 'off', r2: params.r2 === 'hard' ? 'hard' : 'off',
      r3: params.r3 === 'hard' ? 'hard' : 'off', r4: params.r4 === 'hard' ? 'hard' : 'off'
    });
    const m = buildModel(line, scale, p2, { startType: 'normal', endType: 'end' });
    // remove the flag duplicate (flag states only exist on circB slots, which are off here)
    const fb = forwardBackward(m);
    const n = line.syls.length;
    return { logCount: fb.logZ, logTotal: n * Math.log(scale.notes.length), n };
  }

  // relation description for UI
  function describeRel(rel) {
    if (!rel) return null;
    if (rel.type === 'circAB') return 'circAB';
    if (rel.type === 'circNext') return 'circNext';
    return rel.type;
  }

  // ---------- Lines that are not hexameters (durations supplied) ----------
  function analyzeFree(text, durs, syn) {
    const words = parseWords(text);
    if (!words.length) return { error: 'empty' };
    const { stream, nuclei } = buildNuclei(words);
    const chunks = displayChunks(words, stream, nuclei);
    nuclei.forEach((n, k) => { n.text = chunks[k]; });
    const base = syn && syn.length ? mergeSynizesis(nuclei, new Set(syn)).map(n => Object.assign(n, {
      text: n.merged.map(k => nuclei[k].text).join('')
    })) : nuclei.map(n => Object.assign({}, n, { merged: [n] }));
    const syls = base.map((n, k) => {
      const af = n.after;
      const closed = af && af.count >= 2 && !af.mcl;
      const d = durs && durs[k] ? durs[k] : ((n.nat === 'L' || closed) ? 2 : 1);
      return Object.assign({}, n, { dur: d, q: d <= 1 ? 'S' : 'L', role: null });
    });
    syls.forEach((s, i) => {
      const nx = syls[i + 1];
      s.wordEnd = !nx || nx.w !== s.w;
      s.punct = s.wordEnd ? words[s.w].punct : '';
    });
    return { text, words, syls, feet: null, scanNotes: [], caesura: null, bucolic: null, free: true };
  }

  // Finer context of the step from syllable i to i+1, used by the model learned from notated melodies.
  // circFell: the accented syllable i already fell inside it (a circumflex, or an acute sung to a falling melisma).
  function stepContext(line, i, circFell) {
    const syls = line.syls, units = line.units;
    const j = i + 1;
    const ua = units[syls[i].unit], ub = units[syls[j].unit];
    const pa = ua.peak;
    const pause = !!(syls[i].wordEnd && syls[i].punct);
    if (pa === i) {
      const a = syls[i].acc;
      if (a === 'grave') return 'fromGrave';
      if (a === 'circ' && circFell) return 'fromFell';
      if (pause) return 'fromAccPause';
      return a === 'circ' ? 'fromCirc' : 'fromAcute';
    }
    if (ua === ub) {
      if (pa === null) return 'noaccent';
      if (j === pa) return syls[j].acc === 'grave' ? 'toGrave' : 'toAccent';
      return j < pa ? 'pre' : 'post';
    }
    if (pa === null) return 'noaccent';
    if (pause) return 'pause';
    if (ub.peak === j && syls[j].acc !== 'grave') return 'bndAccent';
    return 'boundary';
  }
  const CONTEXTS = ['pre', 'toAccent', 'toGrave', 'fromAcute', 'fromCirc', 'fromFell', 'fromAccPause', 'fromGrave', 'post', 'bndAccent', 'boundary', 'pause', 'noaccent'];

  // Learned transition kernel: log P(next note | previous note, context) on a given scale.
  // table = { dir: {ctx: {rise, level, fall}}, bin: {rise: [s, m, l], fall: [s, m, l]}, inside: {rise, level, fall} }
  // Interval sizes in semitones: s = 1–2, m = 3–5, l = 6 or more.
  function sizeBin(d) { const a = Math.abs(d); return a === 0 ? -1 : a <= 2 ? 0 : a <= 5 ? 1 : 2; }
  function kernelFor(table, semis) {
    const N = semis.length;
    const cell = (a, b) => { const d = semis[b] - semis[a]; return { dir: d > 0 ? 'rise' : d < 0 ? 'fall' : 'level', bin: sizeBin(d) }; };
    // how many notes of the scale lie in each (direction, size) cell, seen from each note
    const count = [];
    for (let a = 0; a < N; a++) {
      const c = { level: 0, rise: [0, 0, 0], fall: [0, 0, 0] };
      for (let b = 0; b < N; b++) { const x = cell(a, b); if (x.dir === 'level') c.level++; else c[x.dir][x.bin]++; }
      count.push(c);
    }
    function logp(pd, a, b) {
      // first the direction, among those the scale allows from note a; then the size, among the sizes
      // the scale offers in that direction; then any note of that size
      const c = count[a];
      const avail = { level: c.level > 0, rise: c.rise.some(x => x > 0), fall: c.fall.some(x => x > 0) };
      let zd = 0; ['rise', 'level', 'fall'].forEach(d => { if (avail[d]) zd += pd[d]; });
      const x = cell(a, b);
      if (x.dir === 'level') return Math.log(pd.level / zd / c.level);
      let zb = 0; for (let k = 0; k < 3; k++) if (c[x.dir][k]) zb += table.bin[x.dir][k];
      return Math.log(pd[x.dir] / zd * table.bin[x.dir][x.bin] / zb / c[x.dir][x.bin]);
    }
    const cache = {};
    return {
      step(ctx, a, b) {
        const pd = table.dir[ctx] || table.dir._all;
        const key = ctx + ':' + a + ':' + b;
        if (cache[key] === undefined) cache[key] = logp(pd, a, b);
        return cache[key];
      },
      inside(a, b) { return logp(table.inside, a, b); }
    };
  }

  // relation the accent rules impose between syllable i and i+1 (one note per syllable)
  function sylRelation(line, i) {
    const syls = line.syls, units = line.units;
    const ua = units[syls[i].unit], ub = units[syls[i + 1].unit];
    const peakA = ua.peak;
    if (ua === ub) {
      if (peakA === null || i < peakA) return { type: 'nondec', rule: 'r1' };
      if (i === peakA) return syls[i].acc === 'grave' ? { type: 'nondec', rule: 'r4' } : { type: 'fall', rule: 'r2' };
      return { type: 'noninc', rule: 'r3' };
    }
    if (peakA === i && syls[i].acc === 'grave') return { type: 'nondec', rule: 'r4' };
    if (peakA === i) return { type: 'fall', rule: 'r2' };
    if (peakA === null) return { type: 'nondec', rule: 'r1' };
    return { type: 'free' };
  }

  // Compare a notated melody with the accent rules.
  // groups[i] = pitches (any numeric scale, higher = higher) sung on syllable i.
  // A note given as null is lost: steps that need it are left out.
  function checkAttested(line, groups) {
    const syls = line.syls, units = line.units;
    const known = x => typeof x === 'number' && isFinite(x);
    const full = g => !!(g && g.length && g.every(known));
    const dirOf = d => (d > 0 ? 'rise' : d < 0 ? 'fall' : 'level');
    const steps = [];
    for (let i = 0; i < syls.length - 1; i++) {
      const g = groups[i], h = groups[i + 1];
      if (!g || !h || !g.length || !h.length || !known(g[g.length - 1]) || !known(h[0])) { steps.push(null); continue; }
      const u = units[syls[i].unit], ub = units[syls[i + 1].unit];
      let rel = sylRelation(line, i);
      let circFell = false;
      if (u.peak === i && (syls[i].acc === 'circ' || syls[i].acc === 'acute') && g.length > 1) {
        if (!full(g)) { steps.push(null); continue; } // cannot tell whether the accent fell inside its syllable
        if (g[g.length - 1] < g[0]) {
          circFell = true; // the fall happened inside the syllable
          rel = ub === u ? { type: 'noninc', rule: 'r3' } : { type: 'free' };
        }
      }
      const d = h[0] - g[g.length - 1];
      const dir = dirOf(d);
      let verdict = 'free';
      if (rel.type === 'nondec') verdict = dir === 'fall' ? 'against' : 'agree';
      else if (rel.type === 'noninc') verdict = dir === 'rise' ? 'against' : 'agree';
      else if (rel.type === 'fall') verdict = dir === 'fall' ? 'agree' : (dir === 'level' ? 'level' : 'against');
      let ctx = 'boundary';
      if (u === ub) {
        if (u.peak === null) ctx = 'noaccent';
        else if (i + 1 === u.peak) ctx = 'toAccent';
        else if (i === u.peak) ctx = 'fromAccent';
        else ctx = i + 1 < u.peak ? 'before' : 'after';
      }
      steps.push({ i, rel, d, dir, verdict, ctx, cx: stepContext(line, i, circFell), circFell });
    }
    const within = [];
    syls.forEach((s, i) => {
      const g = groups[i];
      if (!g || g.length < 2 || !known(g[0]) || !known(g[g.length - 1])) return;
      const u = units[s.unit];
      within.push({ i, acc: u.peak === i ? s.acc : null, shape: dirOf(g[g.length - 1] - g[0]) });
    });
    const ph = [];
    units.forEach((u, ui) => {
      if (u.peak === null || u.syl.length < 2) return;
      if (u.syl.some(i => !full(groups[i]))) return;
      const top = Math.max.apply(null, groups[u.peak]);
      const other = Math.max.apply(null, u.syl.filter(i => i !== u.peak).map(i => Math.max.apply(null, groups[i])));
      ph.push({ unit: ui, ok: top >= other });
    });
    return { steps, within, ph };
  }

  const API = {
    parseWords, analyzeLine, buildUnits, buildChain, buildModel, forwardBackward, viterbi, sample,
    countValid, colonTargets, SCALES, parseScale, DEFAULTS, describeRel, bareLower,
    analyzeFree, sylRelation, checkAttested, stepContext, CONTEXTS, kernelFor, sizeBin
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else global.HomerEngine = API;
})(typeof window !== 'undefined' ? window : globalThis);

