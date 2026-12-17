/* Notated melodies used to test the accent rules and to learn how melodies move around the accents.
   Read from E. Pöhlmann & M. L. West, Documents of Ancient Greek Music (Oxford 2001): nos. 23, 24, 25 below,
   nos. 20, 21, 27, 28 in data.js. Note signs and their pitches as given there, alignment as in their
   transcriptions. Only the ancient texts and note values are recorded here. */
(function (global) {
  'use strict';

  // st = semitones above e (used for comparing heights); c = cents for playback (Pythagorean stand-in)
  const NOTES = {
    eb: { n: 'e♭', st: -1, c: -113.69 }, e: { n: 'e', st: 0, c: 0 }, f: { n: 'f', st: 1, c: 90.22 },
    fs: { n: 'f♯', st: 2, c: 203.91 }, g: { n: 'g', st: 3, c: 294.13 }, ab: { n: 'a♭', st: 4, c: 384.36 },
    a: { n: 'a', st: 5, c: 498.04 }, bb: { n: 'b♭', st: 6, c: 588.27 }, b: { n: 'b', st: 7, c: 701.96 },
    c1: { n: 'c′', st: 8, c: 792.18 }, cs1: { n: 'c♯′', st: 9, c: 905.87 }, db1: { n: 'd♭′', st: 9, c: 882.40 },
    d1: { n: 'd′', st: 10, c: 996.09 }, eb1: { n: 'e♭′', st: 11, c: 1086.31 }, e1: { n: 'e′', st: 12, c: 1200 },
    f1: { n: 'f′', st: 13, c: 1290.22 }, fs1: { n: 'f♯′', st: 14, c: 1403.91 }, gb1: { n: 'g♭′', st: 14, c: 1380.44 },
    g1: { n: 'g′', st: 15, c: 1494.13 }, ab1: { n: 'a♭′', st: 16, c: 1584.36 }, a1: { n: 'a′', st: 17, c: 1698.04 },
    bb1: { n: 'b♭′', st: 18, c: 1788.27 }
  };
  const LYD = ['e', 'f', 'g', 'a', 'bb', 'c1', 'cs1', 'd1', 'e1', 'f1'];

  const PIECES = [
    {
      id: 'dagm23', dagm: '23', order: 3,
      label: { en: 'Notated · DAGM 23 Seikilos', zh: '有谱 · DAGM 23 Seikilos 墓碑歌' },
      date: { en: '2nd century AD, inscription', zh: '公元 2 世纪，碑刻' },
      scale: ['e', 'fs', 'g', 'a', 'b', 'cs1', 'd1', 'e1'], final: 'e', anchors: ['e', 'a', 'e1'],
      lines: [
        { ref: '23 · 1', text: 'ὅσον ζῇς φαίνου,', notes: 'a | e1 | e1 | cs1 d1 e1 | d1', durs: '1 | 2 | 3 | 1 1 1 | 3' },
        { ref: '23 · 2', text: 'μηδὲν ὅλως σὺ λυποῦ·', notes: 'cs1 | d1 | e1 | d1 cs1 | b | a | b g', durs: '2 | 1 | 1 | 1 1 | 1 | 2 | 1 2' },
        { ref: '23 · 3', text: 'πρὸς ὀλίγον ἐστὶ τὸ ζῆν,', notes: 'a | cs1 | e1 | d1 | cs1 d1 | cs1 | a | b g', durs: '1 | 1 | 1 | 1 | 1 1 | 1 | 2 | 1 2' },
        { ref: '23 · 4', text: 'τὸ τέλος ὁ χρόνος ἀπαιτεῖ.', notes: 'a | cs1 | b | d1 | e1 | cs1 | a | a | a fs e', durs: '1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 1 1' }
      ]
    },
    {
      id: 'dagm24', dagm: '24', order: 4,
      label: { en: 'Notated · DAGM 24 Invocation of the Muse', zh: '有谱 · DAGM 24 缪斯祷词' },
      date: { en: '2nd century AD (Mesomedes?), manuscripts', zh: '公元 2 世纪（Mesomedes？），抄本' },
      scale: LYD, final: 'a', anchors: ['e', 'a', 'e1'],
      lines: [
        { ref: '24 · 1', text: 'ἄειδε Μοῦσά μοι φίλη,', notes: 'a | e1 | e1 | g | g | g | a | a', durs: '1 | 2 | 1 | 2 | 1 | 2 | 1 | 2' },
        // no signs over μολπῆς; one sign (I) for ἐμῆς: the first three syllables are editorial continuations
        { ref: '24 · 2', text: 'μολπῆς δ᾽ ἐμῆς κατάρχου,', notes: 'a | a | d1 | d1 | g | c1 | c1', durs: '2 | 2 | 1 | 2 | 1 | 2 | 3', sup: [0, 1, 2] },
        { ref: '24 · 3', text: 'αὔρη δὲ σῶν ἀπ᾽ ἀλσέων', notes: 'e1 | e1 | e1 | f1 e1 | cs1 | cs1 | d1 | d1', durs: '2 | 2 | 1 | 1 1 | 1 | 2 | 1 | 2' },
        { ref: '24 · 4', text: 'ἐμὰς φρένας δονείτω.', notes: 'c1 | e1 cs1 | d1 | g a | bb | c1 | g a', durs: '1 | 1 1 | 1 | 1 1 | 1 | 2 | 1 2' }
      ]
    },
    {
      id: 'dagm25', dagm: '25', order: 5,
      label: { en: 'Notated · DAGM 25 Calliope and Apollo (hexameters)', zh: '有谱 · DAGM 25 Calliope 与 Apollo（六音步）' },
      date: { en: '2nd century AD, Mesomedes, manuscripts', zh: '公元 2 世纪，Mesomedes，抄本' },
      scale: LYD, final: 'a', anchors: ['e', 'a', 'e1'],
      lines: [
        { ref: '25 · 5–6', hex: true, text: 'Καλλιόπεια σοφά, Μουσῶν προκαθαγέτι τερπνῶν,',
          notes: 'a | bb | c1 | bb | a | g | a | g | cs1 a | a | a | a | a | e | f | g' },
        // Δή-: the manuscripts' Γ is emended to I (d′) in DAGM, after Reinach
        { ref: '25 · 7–8', hex: true, text: 'καὶ σοφὲ μυστοδότα, Λατοῦς γόνε, Δήλιε Παιάν,',
          notes: 'f | g | a | bb | c1 | d1 | c1 | c1 | d1 | f1 | e1 | d1 | c1 | bb | a | c1 d1', sup: [11] },
        { ref: '25 · 9', text: 'εὐμενεῖς πάρεστέ μοι.', notes: 'c1 | d1 | e1 c1 | d1 | g | a | a', durs: '2 | 1 | 1 1 | 2 | 1 | 2 | 3' }
      ]
    }
  ];

  // the larger pieces, transcribed into data/lines.tsv
  const DATA = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : global.HomerData;
  if (DATA) {
    Object.keys(DATA.pieces).forEach(k => {
      const M = DATA.pieces[k];
      const lines = DATA.lines.filter(l => l.piece === k).map(l => Object.assign({}, l));
      const used = new Set();
      lines.forEach(l => l.notes.split(/[|\s]+/).forEach(t => { if (NOTES[t]) used.add(t); }));
      const scale = Array.from(used).sort((a, b) => NOTES[a].c - NOTES[b].c);
      PIECES.push({ id: M.id, dagm: M.dagm, order: M.order, label: M.label, date: M.date, scale,
        final: M.final, anchors: M.anchors.filter(a => used.has(a)), lines });
    });
  }
  PIECES.sort((a, b) => a.order - b.order);

  // "-" (or "?") = a note that is lost or unreadable
  PIECES.forEach(P => P.lines.forEach(ln => {
    ln.groups = ln.notes.split('|').map(t => t.trim().split(/\s+/).map(k => {
      if (k === '-' || k === '?') return null;
      if (!NOTES[k]) throw new Error('unknown note ' + k + ' in ' + ln.ref);
      return k;
    }));
    ln.noteDurs = ln.durs ? ln.durs.split('|').map(t => t.trim().split(/\s+/).map(Number)) : null;
    ln.sylDur = ln.noteDurs ? ln.noteDurs.map(d => d.reduce((a, b) => a + b, 0)) : null;
    ln.sup = ln.sup || [];
    ln.pieceId = P.id;
  }));

  function pieceScale(P) {
    if (!P._scale) {
      P._scale = { id: 'piece', notes: P.scale.map(k => ({ n: NOTES[k].n, c: NOTES[k].c, key: k, anchor: P.anchors.indexOf(k) >= 0, final: P.final === k })) };
    }
    return P._scale;
  }

  function analyzeLine(E, ln) {
    const A = ln.hex ? E.analyzeLine(ln.text) : E.analyzeFree(ln.text, ln.sylDur, ln.syn);
    if (A.error) return { A, error: A.error };
    E.buildUnits(A);
    if (A.syls.length !== ln.groups.length) return { A, error: 'count', want: ln.groups.length, got: A.syls.length };
    const st = ln.groups.map(g => g.map(k => (k === null ? null : NOTES[k].st)));
    return { A, st, check: E.checkAttested(A, st) };
  }

  function tally(E, lines, stOverride) {
    // stOverride(lineIndex) may supply permuted pitch groups for the baseline
    const rules = { r1: z(), r2: z(), r3: z(), r4: z() };
    const dirs = { toAccent: d(), fromAccent: d(), before: d(), after: d() };
    const cx = {}; E.CONTEXTS.forEach(c => { cx[c] = d(); });
    const ph = { ok: 0, n: 0 };
    const circ = { fall: 0, level: 0, rise: 0, single: 0 };
    let against = 0, level = 0, governed = 0, nSteps = 0;
    function z() { return { n: 0, agree: 0, level: 0, against: 0 }; }
    function d() { return { rise: 0, level: 0, fall: 0 }; }
    const skipped = (ln, i) => !!(ln._skip && ln._skip[i]);
    lines.forEach((ln, li) => {
      const r = ln._an;
      const st = stOverride ? stOverride(li) : r.st;
      const chk = stOverride ? E.checkAttested(r.A, st) : r.check;
      chk.steps.forEach(s => {
        if (!s) return;
        if (skipped(ln, s.i) || skipped(ln, s.i + 1)) return;
        nSteps++;
        if (s.rel.rule) {
          const R = rules[s.rel.rule]; R.n++; R[s.verdict]++; governed++;
          if (s.verdict === 'against') against++;
          if (s.verdict === 'level') level++;
        }
        if (dirs[s.ctx]) dirs[s.ctx][s.dir]++;
        if (cx[s.cx]) cx[s.cx][s.dir]++;
      });
      chk.ph.forEach(p => {
        if (r.A.units[p.unit].syl.some(i => skipped(ln, i))) return;
        ph.n++; if (p.ok) ph.ok++;
      });
      r.A.units.forEach(u => {
        if (u.type !== 'circ' || skipped(ln, u.peak)) return;
        const g = st[u.peak];
        if (!g || !g.length || g.some(x => x === null)) return;
        if (g.length < 2) circ.single++;
        else circ[g[g.length - 1] < g[0] ? 'fall' : (g[g.length - 1] > g[0] ? 'rise' : 'level')]++;
      });
    });
    return { rules, dirs, cx, ph, circ, against, level, governed, steps: nSteps };
  }

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function analyzedLines(E) {
    const lines = [];
    PIECES.forEach(P => P.lines.forEach(ln => {
      if (!ln._an) ln._an = analyzeLine(E, ln);
      ln._skip = null;
      if (!ln._an.error) lines.push(ln);
    }));
    return lines;
  }
  function setStrict(lines, on) {
    lines.forEach(ln => {
      ln._skip = null;
      if (on) { ln._skip = {}; ln.sup.forEach(i => { ln._skip[i] = true; }); }
    });
  }

  // Everything the page needs: per-line analysis, totals (attested notes only, and as printed with the
  // editors' supplements), and a chance baseline in which each line's attested note groups are dealt out
  // again in random order (lost and editorial notes stay where they are).
  function evaluate(E, opts) {
    opts = opts || {};
    const lines = analyzedLines(E);
    const all = tally(E, lines);
    setStrict(lines, true);
    const strict = tally(E, lines);
    const nPerm = opts.nPerm || 1000;
    const rand = rng(opts.seed || 20011);
    let leAgainst = 0, geAgree = 0, gePh = 0, sumAgainst = 0, sumPh = 0, sumAgree = 0;
    const obsAgree = strict.governed - strict.against - strict.level;
    const movable = lines.map(ln => ln._an.st.map((g, i) => (!ln._skip[i] && g.length && g.every(x => x !== null) ? i : -1)).filter(i => i >= 0));
    for (let t = 0; t < nPerm; t++) {
      const perm = lines.map((ln, li) => {
        const st = ln._an.st.slice(), pos = movable[li], vals = pos.map(i => st[i]);
        for (let i = vals.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const x = vals[i]; vals[i] = vals[j]; vals[j] = x; }
        pos.forEach((p, k) => { st[p] = vals[k]; });
        return st;
      });
      const r = tally(E, lines, li => perm[li]);
      const ag = r.governed - r.against - r.level;
      sumAgainst += r.against; sumPh += r.ph.ok; sumAgree += ag;
      if (r.against <= strict.against) leAgainst++;
      if (ag >= obsAgree) geAgree++;
      if (r.ph.ok >= strict.ph.ok) gePh++;
    }
    setStrict(lines, false);
    const base = { nPerm, meanAgainst: sumAgainst / nPerm, meanPh: sumPh / nPerm, meanAgree: sumAgree / nPerm,
      pAgainst: leAgainst / nPerm, pAgree: geAgree / nPerm, pPh: gePh / nPerm };
    const pieces = PIECES.map(P => ({ id: P.id, dagm: P.dagm, lines: P.lines.filter(l => l._an && !l._an.error).length,
      syl: P.lines.reduce((a, l) => a + l.groups.length, 0),
      notes: P.lines.reduce((a, l) => a + l.groups.reduce((b, g) => b + g.filter(x => x !== null).length, 0), 0) }));
    return { all, strict, base, nLines: lines.length, nSyl: lines.reduce((a, ln) => a + ln.groups.length, 0), pieces };
  }

  // ---------- A step model learned from the notated melodies ----------
  // Each step from one syllable to the next is described by its context (where it stands relative to the
  // accents) and by its interval. The model: P(direction | context) x P(size | direction), the size shared by
  // all contexts. Only attested notes are used (lost and editorial notes are left out).
  const DIRS = ['rise', 'level', 'fall'];
  function collectSteps(E, lines) {
    setStrict(lines, true);
    const steps = [], inside = [];
    lines.forEach(ln => {
      const r = ln._an, P = PIECES.find(p => p.id === ln.pieceId);
      r.check.steps.forEach(s => {
        if (!s || ln._skip[s.i] || ln._skip[s.i + 1]) return;
        const g = r.st[s.i], h = r.st[s.i + 1];
        steps.push({ piece: P.id, ref: ln.ref, cx: s.cx, rel: s.rel.type, a: g[g.length - 1], b: h[0] });
      });
      r.A.units.forEach(u => {
        if (u.type !== 'circ' || ln._skip[u.peak]) return;
        const g = r.st[u.peak];
        if (!g.length || g.some(x => x === null)) return;
        const d = g[g.length - 1] - g[0];
        inside.push({ piece: P.id, dir: d > 0 ? 'rise' : d < 0 ? 'fall' : 'level' });
      });
    });
    setStrict(lines, false);
    return { steps, inside };
  }
  function dirOf(d) { return d > 0 ? 'rise' : d < 0 ? 'fall' : 'level'; }
  function fit(E, steps, inside, alpha) {
    alpha = alpha === undefined ? 2 : alpha;
    const pool = { rise: 1, level: 1, fall: 1 }, byCx = {}, bins = { rise: [1, 1, 1], fall: [1, 1, 1] };
    steps.forEach(s => {
      const d = s.b - s.a, dir = dirOf(d);
      pool[dir]++;
      (byCx[s.cx] = byCx[s.cx] || { rise: 0, level: 0, fall: 0 })[dir]++;
      if (dir !== 'level') bins[dir][E.sizeBin(d)]++;
    });
    const norm = o => { const t = DIRS.reduce((a, k) => a + o[k], 0); const r = {}; DIRS.forEach(k => { r[k] = o[k] / t; }); return r; };
    const all = norm(pool);
    const dir = { _all: all }, n = {};
    Object.keys(byCx).forEach(c => {
      const o = byCx[c]; n[c] = o.rise + o.level + o.fall;
      dir[c] = norm({ rise: o.rise + alpha * all.rise, level: o.level + alpha * all.level, fall: o.fall + alpha * all.fall });
    });
    const bin = {}; ['rise', 'fall'].forEach(k => { const t = bins[k][0] + bins[k][1] + bins[k][2]; bin[k] = bins[k].map(x => x / t); });
    const ins = { rise: 1, level: 1, fall: 1 }; (inside || []).forEach(x => { ins[x.dir]++; });
    return { dir, bin, inside: norm(ins), n, counts: byCx, nSteps: steps.length };
  }
  // the four rules as the page's generator uses them when set to "soft": a disallowed direction is e^-3 times
  // as likely as an allowed one
  function ruleTable(bin) {
    const e = Math.exp(-3), mk = w => { const t = w.rise + w.level + w.fall; return { rise: w.rise / t, level: w.level / t, fall: w.fall / t }; };
    return { bin, inside: mk({ rise: e, level: 1, fall: 1 }), dir: {
      nondec: mk({ rise: 1, level: 1, fall: e }), noninc: mk({ rise: e, level: 1, fall: 1 }),
      fall: mk({ rise: e, level: e, fall: 1 }), free: mk({ rise: 1, level: 1, fall: 1 }), _all: mk({ rise: 1, level: 1, fall: 1 }) } };
  }

  // Leave one piece out: fit on the other pieces, then ask how well each model predicts the held-out
  // piece's notes, in bits per note (lower is better; perplexity = 2^bits = "choices per note").
  // M0 any note of the piece's scale; M1 melody only (direction and size, no accents);
  // M2 the four accent rules (soft); M3 learned from the other pieces' notes.
  function lopo(E) {
    const lines = analyzedLines(E);
    const { steps, inside } = collectSteps(E, lines);
    const ids = PIECES.map(P => P.id).filter(id => steps.some(s => s.piece === id));
    const MODELS = ['M0', 'M1', 'M2', 'M3'];
    const tot = { M0: 0, M1: 0, M2: 0, M3: 0 }, per = {}, lineDiff = {};
    let n = 0;
    ids.forEach(id => {
      const P = PIECES.find(p => p.id === id);
      const semis = P.scale.map(k => NOTES[k].st), idx = st => semis.indexOf(st);
      const train = steps.filter(s => s.piece !== id), test = steps.filter(s => s.piece === id);
      const T3 = fit(E, train, inside.filter(x => x.piece !== id));
      const k1 = E.kernelFor({ dir: { _all: T3.dir._all }, bin: T3.bin, inside: T3.inside }, semis);
      const k2 = E.kernelFor(ruleTable(T3.bin), semis);
      const k3 = E.kernelFor(T3, semis);
      const row = { n: test.length, M0: 0, M1: 0, M2: 0, M3: 0 };
      test.forEach(s => {
        const a = idx(s.a), b = idx(s.b);
        const lp = { M0: -Math.log(semis.length), M1: k1.step('_all', a, b), M2: k2.step(s.rel, a, b), M3: k3.step(s.cx, a, b) };
        MODELS.forEach(m => { row[m] -= lp[m] / Math.LN2; });
        const key = id + '|' + s.ref;
        (lineDiff[key] = lineDiff[key] || { d31: 0, d32: 0 });
        lineDiff[key].d31 += (lp.M3 - lp.M1) / Math.LN2; lineDiff[key].d32 += (lp.M3 - lp.M2) / Math.LN2;
      });
      MODELS.forEach(m => { tot[m] += row[m]; });
      n += row.n;
      MODELS.forEach(m => { row[m] /= row.n || 1; });
      per[id] = row;
    });
    const bits = {}; MODELS.forEach(m => { bits[m] = tot[m] / n; });
    // how sure is the gain of M3 over M1 and over M2? resample whole lines (bootstrap, 2000 rounds)
    const L = Object.keys(lineDiff).map(k => lineDiff[k]);
    const rand = rng(4242), ci = key => {
      const reps = [];
      for (let t = 0; t < 2000; t++) { let s = 0; for (let i = 0; i < L.length; i++) s += L[Math.floor(rand() * L.length)][key]; reps.push(s / n); }
      reps.sort((x, y) => x - y);
      return [reps[50], reps[1949]];
    };
    return { n, bits, per, ids, gain31: (tot.M1 - tot.M3) / n, gain32: (tot.M2 - tot.M3) / n, ci31: ci('d31'), ci32: ci('d32') };
  }

  // the model fitted to all the notated pieces, for the Homer generator's "learned" mode
  function learn(E) {
    const lines = analyzedLines(E);
    const { steps, inside } = collectSteps(E, lines);
    return fit(E, steps, inside);
  }

  // one row per syllable, for corpus use (CSV / JSON)
  function exportRows(E) {
    const lines = analyzedLines(E), rows = [];
    lines.forEach(ln => {
      const P = PIECES.find(p => p.id === ln.pieceId), r = ln._an, A = r.A;
      A.syls.forEach((sy, i) => {
        const u = A.units[sy.unit], g = ln.groups[i], st = r.st[i];
        const prev = i > 0 ? r.check.steps[i - 1] : null;
        rows.push({
          piece: 'DAGM ' + P.dagm, ref: ln.ref, line_text: ln.text, syl_index: i, syllable: sy.text,
          word_end: !!sy.wordEnd, punct_after: sy.punct || '', quantity: sy.q || '',
          accent: u.peak === i ? (sy.acc || '') : '',
          position: u.peak === null ? 'unaccented unit' : (i < u.peak ? 'before accent' : i === u.peak ? 'accent' : 'after accent'),
          notes: g.map(k => (k === null ? '-' : NOTES[k].n)).join(' '),
          semitones_above_e: st.map(x => (x === null ? '' : x)).join(' '),
          editorial: ln.sup.indexOf(i) >= 0, lost: g.some(k => k === null),
          step_from_previous: prev ? prev.d : '', direction: prev ? prev.dir : '', context: prev ? prev.cx : '',
          rule: prev && prev.rel.rule ? prev.rel.rule : '', verdict: prev && prev.rel.rule ? prev.verdict : ''
        });
      });
    });
    return rows;
  }

  const API = { NOTES, PIECES, pieceScale, analyzeLine, evaluate, lopo, learn, exportRows, collectSteps, analyzedLines };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else global.HomerAttested = API;
})(typeof window !== 'undefined' ? window : globalThis);

