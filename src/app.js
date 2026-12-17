(function () {
  'use strict';
  const E = window.HomerEngine;
  const AT = window.HomerAttested;

  // ---------------- data ----------------
  const PRESETS = {
    il1: {
      label: { en: 'Iliad 1.1–7', zh: '《伊利亚特》1.1–7' }, ref: 'Il. 1.', first: 1,
      lines: [
        'μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος',
        'οὐλομένην, ἣ μυρί᾽ Ἀχαιοῖς ἄλγε᾽ ἔθηκε,',
        'πολλὰς δ᾽ ἰφθίμους ψυχὰς Ἄϊδι προΐαψεν',
        'ἡρώων, αὐτοὺς δὲ ἑλώρια τεῦχε κύνεσσιν',
        'οἰωνοῖσί τε πᾶσι, Διὸς δ᾽ ἐτελείετο βουλή,',
        'ἐξ οὗ δὴ τὰ πρῶτα διαστήτην ἐρίσαντε',
        'Ἀτρεΐδης τε ἄναξ ἀνδρῶν καὶ δῖος Ἀχιλλεύς.'
      ]
    },
    od1: {
      label: { en: 'Odyssey 1.1–2', zh: '《奥德赛》1.1–2' }, ref: 'Od. 1.', first: 1,
      lines: [
        'ἄνδρα μοι ἔννεπε, Μοῦσα, πολύτροπον, ὃς μάλα πολλὰ',
        'πλάγχθη, ἐπεὶ Τροίης ἱερὸν πτολίεθρον ἔπερσε·'
      ]
    }
  };

  const T = {
    en: {
      sub: 'The hexameter fixes which syllables are long and short; the word accents say where the voice rises and falls. This page turns those accent rules into a probability model and asks, for every syllable, which notes of the lyre are possible, which are impossible, and how likely each one is.',
      passage: 'Passage', custom: 'Your own verses', likely: 'Most likely', impro: 'Improvise', reroll: 'New improvisation',
      play: '▶ Play passage', stop: '■ Stop', clear: 'Release fixed notes', copy: 'Copy melody', copied: 'Copied.', copyFail: 'Copy failed: select the text below.',
      rules: 'Rules', weights: 'Preferences', sound: 'Sound', scale: 'Tuning',
      s4: '4-note phorminx', s4sub: 'e f a d′ · West 1981; Danek & Hagel 1995',
      s7: '7-note lyre', s7sub: 'e f g a b♭ c′ d′ · stand-in tuning',
      sC: 'Custom tuning', sCsub: 'edit under Tuning',
      perSyl: 'choices per syllable', of: 'of', keep: 'hard rules keep about 1 in {x} melodies per verse',
      legendP: 'probability of the note', legendZ: 'ruled out', legendM: 'melody shown', legendF: 'fixed by you', legendC: 'main caesura',
      hard: 'Hard', soft: 'Soft', off: 'Off',
      r1: '1 · No fall before the accent', r1h: 'Inside an accent unit the voice may rise or stay level up to the accent, never fall.',
      r2: '2 · Fall right after acute or circumflex', r2h: 'The fall after the accented syllable is what marks the accent; a rise to it is optional.',
      r3: '3 · No new rise after the fall', r3h: 'Once the melody has fallen, it stays or keeps falling until the next unit begins.',
      r4: '4 · Grave: no fall until the next accent', r4h: 'A grave ends its word on a high-ish note and the line keeps rising or level to the next accent.',
      melisma: 'Circumflex may fall inside its syllable (two notes)',
      oxy: 'Oxytone at verse end', oxyAuto: 'Auto: names high, others low', oxyHigh: 'High clausula', oxyLow: 'Low',
      wArch: 'Verse arches: fall to caesura and verse end', wAnchor: 'Anchor notes e and a', wLeap: 'Penalty for leaps',
      wAcc: 'Accent peaks sit higher', wName: 'Proper names raised', wCad: 'Verse ends on e', wViol: 'Cost of breaking a Soft rule',
      Tt: 'Temperature (how free the improvisation is)',
      tempo: 'Short syllable', pitch: 'Pitch of e', lyre: 'Lyre doubles the voice', interlude: 'Lyre strum between verses',
      scaleHint: 'Write notes as name:cents above the lowest note. * marks an anchor. The lowest note is the final.',
      apply: 'Apply', scaleBad: 'Could not read this tuning. Example: e:0*, f:90, a:498*, d′:996',
      customHint: 'One hexameter per line, polytonic Greek. Elision marks (᾽ or ’) and punctuation are used.',
      analyze: 'Analyze these verses',
      endAuto: 'Auto', endEnd: 'Verse end falls', endWeak: 'Weak enjambment', endStrong: 'Strong enjambment (ends high)',
      feet: 'Feet', feetTitle: 'Five letters D or S for feet 1–5, e.g. DDSDD. Leave empty for automatic scansion.',
      playLine: '▶', reroll1: '↻', reroll1t: 'Improvise this verse again', playLinet: 'Play this verse',
      stats: '{n} syllables · hard rules allow {a} of {b} melodies ({p}) · ≈{x} choices per syllable of {N}',
      statsL: '{n} syllables · learned model · ≈{x} choices per syllable of {N}',
      infeasible: 'No melody satisfies all Hard rules here. Set a rule to Soft or release a fixed note.',
      noscan: 'Could not scan this as a hexameter ({n} vowels found). Type the five feet (e.g. DDSDD) to force a scansion.',
      inspEmpty: 'Point at a syllable or a cell. Click a cell to fix that note; the probabilities of every other syllable are recomputed under that condition. With the grid focused, use ← → to move, ↑ ↓ to fix a note, Delete to release it.',
      quantity: 'Quantity', long: 'long', short: 'short', accent: 'Accent', unit: 'Accent unit', fromPrev: 'From previous', toNext: 'To next', probs: 'Probability of each note',
      acute: 'acute (peak)', grave: 'grave', circ: 'circumflex (peak, then fall)', none: 'none', part0: 'first half', part1: 'second half',
      foot: 'foot', fixedTo: 'Fixed to {n}. Click it again to release.',
      rel: {
        'nondec-r1': 'no fall before the accent (rise or stay)', 'nondec-r4': 'after a grave: no fall until the next accent',
        'fall-r2': 'must fall: this fall marks the accent', 'noninc-r3': 'after the fall: stay or fall, no new rise',
        free: 'free: a new accent unit begins', circAB: 'circumflex: second half the same or lower', circNext: 'if the circumflex did not fall inside, it must fall here',
        pause: 'pause between verses'
      },
      notes: { synizesis: 'synizesis', correption: 'epic correption', 'mcl-long': 'long before mute + liquid', 'mcl-short': 'short before mute + liquid', lengthening: 'metrical lengthening' },
      aboutH1: 'How the model works',
      about1: 'Each verse is scanned automatically (long and short syllables, synizesis, correption, mute + liquid) and cut into accent units: a word together with its proclitics and enclitics. Every syllable is a slot that takes one note of the scale; a circumflex may take two. Four rules from Danek & Hagel (1995) and Hagel (2021) tie neighbouring slots together. Softer preferences shape the whole line: a high start and a fall to the main caesura, a second, lower arch to the verse end, an ending on e, the anchor notes e and a, and small steps rather than leaps.',
      about2: 'Because every rule links only neighbouring syllables, the verse is a chain, and the exact probability of every note at every syllable can be computed (forward–backward), together with the single most likely melody (Viterbi) and random improvisations drawn from the same distribution. This is close to how a language model picks the next token under constraints. By default the weights are set by hand from the theory; under Rules → Model they can instead be learned from the notated pieces.',
      aboutH2: 'What the rhythm does not tell',
      about3: 'The feet do not decide pitch. In Greek rhythmic theory arsis and thesis are the raising and lowering of the foot or hand when beating time, and Danek & Hagel stress that quantity and word accent are independent. The pitch information comes from the accents: where the voice peaks, and where it must fall.',
      about4: 'The 7-note tuning here is a placeholder. Hagel’s later performances use a seven-string lyre in what may have been an archaic “Aeolian” tuning, but none of the sources consulted gives its notes. Replace it under Tuning. The 4-note scale is a subset of the 7-note one, so the two can be compared directly.',
      aboutH3: 'Sources',
      srcNote: 'Rules 1–3 follow Hagel’s wording in Peek 2021; rule 4 and the treatment of circumflex, oxytone clausula and enjambment follow Danek & Hagel 1995; the arches follow their statistics as summarized in 1995 and 1999.',
      codeNote: 'Code and transcriptions (MIT licence), made with the help of Claude (Anthropic):',
    },
    zh: {
      sub: '六音步决定哪些音节长、哪些短；词重音决定声音在哪里升、在哪里降。这个页面把重音规则写成概率模型，对每一个音节问：里拉琴上的哪些音可能、哪些不可能、各有多大概率。',
      passage: '段落', custom: '自己输入的诗行', likely: '最可能旋律', impro: '即兴', reroll: '再即兴一次',
      play: '▶ 播放整段', stop: '■ 停止', clear: '解除固定的音', copy: '复制旋律', copied: '已复制。', copyFail: '复制失败：请手动选取下方文字。',
      rules: '规则', weights: '倾向', sound: '声音', scale: '调弦',
      s4: '四音 phorminx', s4sub: 'e f a d′ · West 1981；Danek & Hagel 1995',
      s7: '七音里拉', s7sub: 'e f g a b♭ c′ d′ · 暂代调弦',
      sC: '自定调弦', sCsub: '在“调弦”里修改',
      perSyl: '每音节的选择数', of: '／', keep: '每行硬规则约只留下 1/{x} 的旋律',
      legendP: '该音的概率', legendZ: '被排除', legendM: '当前旋律', legendF: '你固定的音', legendC: '主停顿',
      hard: '硬', soft: '软', off: '关',
      r1: '1 · 重音前不降', r1h: '在一个重音单位里，到重音为止声音可升可平，不能降。',
      r2: '2 · 锐音、长音符之后立刻下降', r2h: '标出重音的是重音音节之后的下降；升上去不是必须的。',
      r3: '3 · 降后不再上升', r3h: '旋律一旦下降，在下一个单位开始之前只能持平或继续下降。',
      r4: '4 · 钝音（grave）到下一重音前不降', r4h: 'grave 让词尾停在偏高处，此后一路持平或上升，直到下一个重音。',
      melisma: '长音符可在音节内下降（两个音）',
      oxy: '行末的尾重音词（oxytone）', oxyAuto: '自动：专名升高，其余低收', oxyHigh: '升高收束', oxyLow: '低收',
      wArch: '诗行弧线：降到行中停顿和行末', wAnchor: '骨干音 e 与 a', wLeap: '跳进惩罚',
      wAcc: '重音峰偏高', wName: '专名抬高', wCad: '行末落在 e', wViol: '违反“软”规则的代价',
      Tt: '温度（即兴的自由度）',
      tempo: '短音节时值', pitch: 'e 的音高', lyre: '里拉琴与人声齐奏', interlude: '诗行之间的琴声过门',
      scaleHint: '格式为 音名:音分（相对最低音）。* 标记骨干音。最低音即收束音。',
      apply: '应用', scaleBad: '无法读取这个调弦。例：e:0*, f:90, a:498*, d′:996',
      customHint: '每行一个六音步，用多调符希腊文。省音符（᾽ 或 ’）和标点都会被使用。',
      analyze: '分析这些诗行',
      endAuto: '自动', endEnd: '行末下降', endWeak: '弱跨行', endStrong: '强跨行（行末升高）',
      feet: '音步', feetTitle: '为第 1–5 音步填 D 或 S，例如 DDSDD。留空则自动扫描。',
      playLine: '▶', reroll1: '↻', reroll1t: '这一行再即兴一次', playLinet: '播放这一行',
      stats: '{n} 个音节 · 硬规则允许 {b} 种旋律中的 {a} 种（{p}）· 每音节约 {x} 种选择（共 {N} 音）',
      statsL: '{n} 个音节 · 学得的模型 · 每音节约 {x} 种选择（共 {N} 音）',
      infeasible: '这一行没有旋律能同时满足所有“硬”规则。把某条规则改成“软”，或解除一个固定的音。',
      noscan: '无法把这一行扫描成六音步（找到 {n} 个元音）。请输入五个音步（如 DDSDD）强制扫描。',
      inspEmpty: '把指针移到音节或格子上。点击格子可固定该音，其余所有音节的概率会在这个条件下重新计算。聚焦网格后，← → 移动，↑ ↓ 固定音，Delete 解除。',
      quantity: '音长', long: '长', short: '短', accent: '重音', unit: '重音单位', fromPrev: '与前一音节', toNext: '与后一音节', probs: '各音的概率',
      acute: '锐音（峰）', grave: '钝音 grave', circ: '长音符（先峰后降）', none: '无', part0: '前半', part1: '后半',
      foot: '音步', fixedTo: '已固定为 {n}。再点一次解除。',
      rel: {
        'nondec-r1': '重音前不降（可升可平）', 'nondec-r4': 'grave 之后，到下一个重音前不降',
        'fall-r2': '必须下降：这个下降标出重音', 'noninc-r3': '降过之后：可平可降，不再上升',
        free: '自由：新的重音单位开始', circAB: '长音符：后半持平或下降', circNext: '长音符若没在音节内下降，这里必须降',
        pause: '诗行之间的停顿'
      },
      notes: { synizesis: '合音 synizesis', correption: '元音缩短 correptio epica', 'mcl-long': '塞音+流音前算长', 'mcl-short': '塞音+流音前算短', lengthening: '格律性延长' },
      aboutH1: '模型怎么运作',
      about1: '每一行先自动扫描（长短音节、合音、元音缩短、塞音+流音），再切成重音单位：一个词连同它的前倚词和后倚词。每个音节是一个槽，从音阶里取一个音；长音符可以取两个音。Danek & Hagel（1995）和 Hagel（2021）的四条规则把相邻的槽连起来。较软的倾向塑造整行：开头高、降到主停顿，第二道较低的弧线降到行末，收在 e 上，偏好骨干音 e 与 a，偏好级进而不是跳进。',
      about2: '因为每条规则只连接相邻音节，整行是一条链，所以可以精确算出每个音节上每个音的概率（前向–后向算法），也能求出最可能的一条旋律（Viterbi），并从同一分布中随机抽出即兴旋律。这和语言模型在约束下选下一个 token 很像。默认的权重是按理论手工设定的；在“规则 → 模型”里也可以改用从有谱曲子学来的权重。',
      aboutH2: '节奏不能告诉我们的',
      about3: '音步不决定音高。在希腊节奏理论里，arsis 和 thesis 是打拍时手或脚的抬起与落下；Danek & Hagel 也强调音长和词重音彼此独立。音高的信息来自重音：声音在哪里到达峰顶，又在哪里必须下降。',
      about4: '这里的七音调弦只是暂代。Hagel 后来的演唱用七弦里拉，调成“可能是古风版的 Aeolian”，但所查资料都没有给出具体音高。可以在“调弦”里替换。四音音阶是七音音阶的子集，两者可以直接比较。',
      aboutH3: '来源',
      srcNote: '规则 1–3 依 Hagel 在 Peek 2021 中的表述；规则 4 以及长音符、行末尾重音词、跨行的处理依 Danek & Hagel 1995；弧线依他们 1995、1999 年概述的统计结果。',
      codeNote: '代码与转录（MIT 许可），在 Claude（Anthropic）协助下制作：',
    }
  };

  Object.assign(T.en, {
    att: 'Notated',
    attSum1: 'Accent rules against notated melodies',
    attSum1sub: 'DAGM 20, 21, 23–25, 27, 28 · {l} lines · {s} syllables · {g} steps where a rule applies, attested notes only',
    colRule: 'Rule', colN: 'Steps', colAgree: 'Agrees', colLevel: 'Level', colAgainst: 'Against',
    phRow: 'Accent syllable is the highest in its unit',
    asPrinted: 'As printed, with the editors’ supplements: {g} steps where a rule applies, {x} against.',
    attSum2: 'Which way the melody moves',
    attSum2sub: 'every step between neighbouring syllables whose notes are both attested, by where it stands relative to the accents',
    cx: {
      pre: 'Before the accent, inside the word', toAccent: 'Into an acute or circumflex', toGrave: 'Into a grave',
      fromAcute: 'Leaving an acute', fromCirc: 'Leaving a circumflex sung to one note', fromFell: 'Leaving an accent that already fell inside its syllable',
      fromAccPause: 'Leaving an accent before punctuation', fromGrave: 'Leaving a grave', post: 'After the accent, inside the word',
      bndAccent: 'Into a word that starts with its accent', boundary: 'Other steps into the next word', pause: 'Across punctuation', noaccent: 'In a unit without accent'
    },
    colRise: 'Rises', colHold: 'Level', colFall: 'Falls',
    baseTxt: 'Chance check: dealing each line’s attested notes out again in random order gives {m} steps against a rule on average, against {o} in the melodies; the accent syllable is the highest in its unit {pm} times on average, against {po}. {q} of {n} random orders did as well.',
    circTxt: 'Circumflex syllables: {f} of {t} carry a falling figure of two or three notes, {s} a single note, {r} a rising figure.',
    learnH: 'Learning the melody from the notes',
    learnSub: 'Each piece in turn is held out; the models learn from the others and predict its notes ({n} attested steps in all). Lower is better.',
    colModel: 'Model', colBits: 'bits per note', colChoices: 'choices per note',
    mdl: { M0: 'Any note of the piece’s scale', M1: 'Melody alone: direction and step size, no accents', M2: 'The four accent rules, as soft constraints', M3: 'Learned: direction by accent context' },
    learnTxt: 'Learning from the notes saves {g1} bits per note over melody alone (95% interval {a1}–{b1}) and {g2} over the hand-set rules ({a2}–{b2}).',
    learnUse: 'To sing Homer with it, set Rules → Model to “Learned from notated pieces”.',
    dlCsv: 'Syllables as CSV', dlJson: 'as JSON', dlHint: 'one row per syllable: notes, accent, step, rule, context, editorial and lost notes',
    dlSaved: 'Saved.', dlBusy: 'Another save is still waiting; try again in a moment.', dlHost: 'This app cannot save files; open the page in a browser to save it.',
    attStats: 'Notated melody: {a} of {t} rule-governed steps agree · {l} level where rule 2 expects a fall · {x} against',
    vLevel: 'level, rule', vAgainst: 'against rule',
    legAtt: 'notated melody', legSup: 'editorial note', legLost: 'note lost', legLvl: 'level where a fall is expected', legBad: 'step against a rule',
    notated: 'Notated', editorial: 'editorial', lost: 'lost',
    pieceScale: 'This piece is shown on its own scale: {s}.',
    r2level: 'After the accent the melody may also stay level',
    r2levelH: 'The notated pieces often hold the note after the accent. With this on, rule 2 only forbids a rise.',
    modelLbl: 'Model', modelRules: 'Hand-set rules', modelLearned: 'Learned from notated pieces',
    modelLearnedH: 'Each step between syllables follows how the notated pieces move in the same accent position ({n} attested steps). The four rules and the accent weights are not used.',
    keepLearned: 'learned from {n} attested steps in seven notated pieces',
    aboutH4: 'What the notated pieces show',
    about5: 'Seven pieces that survive with their notes are checked against the same four rules, step by step, counting only notes that are actually attested: the two Delphic paeans of 128/7 BC (DAGM 20, 21), the Seikilos song (23) and four hymns transmitted in manuscripts (24, 25, 27, 28; at least three of them by Mesomedes). {a}% of the {g} rule-governed steps agree, {l}% hold the note after the accent where rule 2 expects a fall, and {x}% go against a rule. Rule 3, no new rise after the fall, is the weakest. Counts published for the Delphic paeans point the same way: Gunkel (2021) finds about 70% of steps moving with the accent, about 30% level and none against it, and Cosgrove & Meyer (2006) show by simulation that the match is not chance.',
    about6: 'The same notes can also teach the model instead of only testing it. Each step is classed by where it stands relative to the accents, and the model learns which way the melody moves in each case, and separately how large the steps are. Held out piece by piece, the learned model predicts the notes better than melody alone ({m1} → {m3} bits per note) and better than the four rules as hand-set constraints ({m2}). Two limits remain. These are songs of the 2nd century BC to the 2nd century AD, not epic recitation ({s} syllables in all). And the Epidaurus hymn (DAGM 19), a hexameter inscription, has notes over its first line only; Pöhlmann & West take that as a sign that one melody served for every line. Sung that way, a hexameter melody could not follow the accents of each line.'
  });
  Object.assign(T.zh, {
    att: '原谱',
    attSum1: '用有谱的旋律检验重音规则',
    attSum1sub: 'DAGM 20、21、23–25、27、28 · {l} 行 · {s} 个音节 · {g} 个受规则约束的衔接（只计原谱实有的音）',
    colRule: '规则', colN: '衔接数', colAgree: '相符', colLevel: '持平', colAgainst: '相反',
    phRow: '重音音节是所在单位里最高的',
    asPrinted: '按校本印出的样子（含校勘者补入的音）：{g} 个受规则约束的衔接，{x} 个相反。',
    attSum2: '旋律往哪个方向走',
    attSum2sub: '相邻音节、两边的音都实有的衔接，按它相对重音的位置分类',
    cx: {
      pre: '重音之前（词内）', toAccent: '进入锐音或长音符', toGrave: '进入钝音',
      fromAcute: '离开锐音', fromCirc: '离开只配一个音的长音符', fromFell: '离开音节内已经下降的重音',
      fromAccPause: '离开标点前的重音', fromGrave: '离开钝音', post: '重音之后（词内）',
      bndAccent: '进入以重音开头的下一个词', boundary: '其他跨词衔接', pause: '跨标点', noaccent: '无重音单位内'
    },
    colRise: '上行', colHold: '持平', colFall: '下行',
    baseTxt: '随机对照：把每行原谱实有的音随机重排，平均有 {m} 处违反规则（原谱 {o} 处）；重音音节在单位里最高的平均 {pm} 次（原谱 {po} 次）。{n} 次随机重排中有 {q} 次做到同样好。',
    circTxt: '长音符音节：{t} 个里有 {f} 个配了下行的两三个音，{s} 个只配一个音，{r} 个配上行音型。',
    learnH: '从原谱学旋律',
    learnSub: '每次留出一首，用其余几首学习，再预测它的音（总共 {n} 个原谱衔接）。数值越低越好。',
    colModel: '模型', colBits: '每音比特', colChoices: '每音可选数',
    mdl: { M0: '音阶里任意一个音', M1: '只看旋律：方向与音程大小，不看重音', M2: '四条重音规则（软约束）', M3: '学出来的：按重音位置决定方向' },
    learnTxt: '从原谱学到的模型比只看旋律每个音少 {g1} 比特（95% 区间 {a1}–{b1}），比手设规则少 {g2} 比特（{a2}–{b2}）。',
    learnUse: '要用它唱荷马，在“规则”里把“模型”切换为“从原谱学来”。',
    dlCsv: '音节表 CSV', dlJson: 'JSON', dlHint: '每个音节一行：音、重音、衔接、规则、位置分类、校补与缺失的音',
    dlSaved: '已保存。', dlBusy: '另一个保存还在等待，请稍后再试。', dlHost: '这个应用不能保存文件，请在浏览器里打开本页再保存。',
    attStats: '原谱旋律：{t} 个受规则约束的衔接中 {a} 个相符 · {l} 个在规则 2 要求下降处持平 · {x} 个相反',
    vLevel: '持平，规则', vAgainst: '违反规则',
    legAtt: '原谱旋律', legSup: '校勘者补入或改订的音', legLost: '缺失的音', legLvl: '该降而持平', legBad: '违反规则的衔接',
    notated: '原谱', editorial: '校补', lost: '缺失',
    pieceScale: '这首曲子用它自己的音阶显示：{s}。',
    r2level: '重音之后旋律也可以持平',
    r2levelH: '有谱的曲子在重音之后常常保持同一个音。打开后，规则 2 只禁止上行。',
    modelLbl: '模型', modelRules: '手设规则', modelLearned: '从原谱学来',
    modelLearnedH: '音节之间的每一步，都照有谱曲子在同样重音位置上的走法（{n} 个原谱衔接）。下面四条规则和重音权重不起作用。',
    keepLearned: '由七首有谱曲子的 {n} 个原谱衔接学得',
    aboutH4: '有谱的曲子说明了什么',
    about5: '七首带乐谱流传下来的曲子用同样的四条规则逐个衔接地检验，只计原谱实有的音：公元前 128/7 年的两首德尔斐颂歌（DAGM 20、21）、Seikilos 墓碑歌（23），以及抄本流传的四首颂歌（24、25、27、28，其中至少三首出自 Mesomedes）。{g} 个受规则约束的衔接中，{a}% 相符，{l}% 在规则 2 要求下降的地方保持同音，{x}% 与规则相反。最弱的是规则 3（降了之后不再升）。德尔斐颂歌已发表的统计方向相同：Gunkel（2021）得到约 70% 与重音同向、约 30% 持平、没有反向；Cosgrove & Meyer（2006）用模拟说明这种吻合不是偶然。',
    about6: '同样的音也可以拿来教模型，而不只是检验它。每个衔接按它相对重音的位置分类，模型从原谱学出每一类里旋律往哪边走，音程大小另外学。逐首留出检验时，学出来的模型预测原谱比只看旋律好（每音 {m1} → {m3} 比特），也比把四条规则当作手设约束好（{m2}）。仍有两点限制。这些是公元前 2 世纪到公元 2 世纪的歌曲，不是史诗吟诵（共 {s} 个音节）。另外，Epidaurus 颂歌（DAGM 19）是六音步碑刻，只有第一行上方有音符；Pöhlmann & West 认为这表示每一行都用同一条旋律。如果六音步是这样唱的，旋律就不可能跟着每一行的重音走。'
  });
  AT.PIECES.forEach(P => { PRESETS[P.id] = { label: P.label, attested: P }; });
  const attPiece = () => (PRESETS[state.preset] && PRESETS[state.preset].attested) || null;
  let attEval = null;
  const getEval = () => attEval || (attEval = AT.evaluate(E, { nPerm: 0 }));
  let attBase = null, attLopo = null, kernel = null;
  const getBase = () => attBase || (attBase = AT.evaluate(E, { nPerm: 600 }).base);
  const getLopo = () => attLopo || (attLopo = AT.lopo(E));
  const getKernel = () => kernel || (kernel = AT.learn(E));
  // the parameters handed to the engine: the learned kernel replaces the rules when chosen
  const engineParams = () => (state.params.model === 'learned' ? Object.assign({}, state.params, { kernel: getKernel() }) : state.params);
  const SOURCES = [
    ['M. L. West, “The Singing of Homer and the Modes of Early Greek Music”, Journal of Hellenic Studies 101 (1981) 113–129.', 'https://www.jstor.org/stable/629848'],
    ['G. Danek & S. Hagel, “Homer-Singen”, Wiener Humanistische Blätter 37 (1995) 5–20.', 'https://www.oeaw.ac.at/kal/sh/'],
    ['G. Danek & S. Hagel, “Das Geheimnis der Lieder Homers – mit dem Computer entschlüsselt”, Kremser Humanistische Blätter 3 (1999) 47–55.', null],
    ['S. Hagel, “Singing Ancient Greek”, guest feature in P. S. Peek, Ancient Greek I: A 21st Century Approach (Open Book Publishers 2021) 53–57.', 'https://doi.org/10.11647/OBP.0264.07'],
    ['The Open University, “Introducing Homer’s Iliad”, 3.3 Homeric music (Hagel singing with a seven-string lyre).', 'https://www.open.edu/openlearn/history-the-arts/introducing-homers-iliad/content-section-3.3'],
    ['E. Pöhlmann & M. L. West, Documents of Ancient Greek Music (Oxford 2001), nos. 19–21, 23–25, 27–28.', null],
    ['C. H. Cosgrove & M. C. Meyer, “Melody and Word Accent Relationships in Ancient Greek Musical Documents: The Pitch Height Rule”, Journal of Hellenic Studies 126 (2006) 66–81.', 'https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/melody-and-word-accent-relationships-in-ancient-greek-musical-documents-the-pitch-height-rule/343D08585DE0A7027149ACDD369AAC36'],
    ['D. Gunkel, “Musical evidence for low boundary tones in ancient Greek”, CHS Research Bulletin 9 (2021).', 'https://research-bulletin.chs.harvard.edu/?p=13463']
  ];

  // ---------------- state ----------------
  const state = {
    lang: (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en',
    preset: 'il1', customText: '', scaleId: 'four', customScaleText: 'e:0*, f:90.22, g:294.13, a:498.04*, b♭:588.27, c′:792.18, d′:996.09',
    customScale: null, params: Object.assign({}, E.DEFAULTS), mode: 'likely',
    tempo: 210, pitchOffset: 0, lyre: true, interlude: true,
    lines: [], hover: null, cursor: {}
  };
  const hot = window.claude && window.claude.hot;

  const $ = s => document.querySelector(s);
  const tr = k => T[state.lang][k];
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function scale() {
    const AP = attPiece();
    if (AP) return AT.pieceScale(AP);
    if (state.scaleId === 'custom' && state.customScale) return state.customScale;
    return E.SCALES[state.scaleId === 'custom' ? 'seven' : state.scaleId];
  }
  function rngFrom(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ---------------- lines ----------------
  function loadLines(texts, ref, first) {
    state.lines = texts.map((text, i) => ({
      text, ref: ref ? ref + (first + i) : String(i + 1), feet: '', endChoice: 'auto', clamp: {}, seed: 1000 + i * 7919
    }));
    state.lines.forEach(analyze);
  }
  function loadPiece(P) {
    state.lines = P.lines.map((ln, i) => ({ text: ln.text, ref: 'DAGM ' + ln.ref, feet: '', endChoice: 'auto', clamp: {}, seed: 1000 + i * 7919, att: ln }));
    state.lines.forEach(analyze);
  }
  function analyze(L) {
    const free = L.att && !L.att.hex;
    const A = free ? E.analyzeFree(L.text, L.att.sylDur, L.att.syn) : E.analyzeLine(L.text, { feet: /^[DS]{5}$/.test(L.feet) ? L.feet : null });
    if (!A.error) E.buildUnits(A);
    L.A = A;
    L.check = null;
    if (L.att && !A.error && A.syls.length === L.att.groups.length) {
      L.check = E.checkAttested(A, L.att.groups.map(g => g.map(k => (k === null ? null : AT.NOTES[k].st))));
    }
  }
  function autoEnd(A) {
    const last = A.syls[A.syls.length - 1];
    if (last.punct) return 'end';
    const u = A.units[last.unit];
    if (u.type === 'grave' && u.peak === A.syls.length - 1) return 'strong';
    return 'weak';
  }
  function endType(i) {
    const L = state.lines[i];
    if (!L || !L.A || L.A.error) return 'end';
    return L.endChoice === 'auto' ? autoEnd(L.A) : L.endChoice;
  }
  function startType(i) {
    if (i === 0) return 'normal';
    const e = endType(i - 1);
    return e === 'end' ? 'normal' : e;
  }

  function clampFor(L, model, sc) {
    const out = {};
    model.slots.forEach((sl, k) => {
      const key = sl.syl + ':' + (sl.part === null ? 's' : sl.part);
      let name = L.clamp[key];
      if (name === undefined && sl.part === 0) name = L.clamp[sl.syl + ':s'];
      if (name === undefined && sl.part === null) name = L.clamp[sl.syl + ':0'];
      if (name !== undefined) {
        const idx = sc.notes.findIndex(n => n.n === name);
        if (idx >= 0) out[k] = idx;
      }
    });
    return out;
  }
  function slotKey(sl) { return sl.syl + ':' + (sl.part === null ? 's' : sl.part); }

  function compute(i, sc) {
    const L = state.lines[i];
    L.gIdx = null;
    if (!L.A || L.A.error) { L.model = null; return; }
    const opts = { startType: startType(i), endType: endType(i) };
    const EP = engineParams();
    const probe = E.buildModel(L.A, sc, EP, opts);
    opts.clamp = clampFor(L, probe, sc);
    const model = Object.keys(opts.clamp).length ? E.buildModel(L.A, sc, EP, opts) : probe;
    const fb = E.forwardBackward(model);
    L.model = model; L.fb = fb;
    L.feasible = fb.logZ > -Infinity;
    L.likely = L.feasible ? E.viterbi(model) : null;
    L.impro = L.feasible ? E.sample(model, fb, rngFrom(L.seed)) : null;
    L.melody = state.mode === 'impro' ? L.impro : L.likely;
    if (L.att && L.check) L.gIdx = L.att.groups.map(g => g.map(k => (k === null ? -1 : sc.notes.findIndex(n => n.key === k))));
    L.count = E.countValid(L.A, sc, state.params);
    L.scaleN = sc.notes.length;
  }
  function computeAll() { const sc = scale(); state.lines.forEach((_, i) => compute(i, sc)); }

  function summaryFor(sc) {
    let H = 0, n = 0, lf = 0, m = 0;
    state.lines.forEach((L, i) => {
      if (!L.A || L.A.error) return;
      const model = E.buildModel(L.A, sc, engineParams(), { startType: startType(i), endType: endType(i) });
      const fb = E.forwardBackward(model);
      if (!(fb.logZ > -Infinity)) return;
      H += fb.H; n += L.A.syls.length;
      const c = E.countValid(L.A, sc, state.params);
      if (c.logCount > -Infinity) { lf += c.logCount - c.logTotal; m++; }
    });
    return { perp: n ? Math.exp(H / n) : NaN, inX: m ? Math.exp(-lf / m) : NaN, N: sc.notes.length };
  }

  // ---------------- formatting ----------------
  function nf(x, digits) {
    const loc = state.lang === 'zh' ? 'zh-CN' : 'en';
    if (!isFinite(x)) return '–';
    if (x >= 1e5) return new Intl.NumberFormat(loc, { notation: 'compact', maximumSignificantDigits: 2 }).format(x);
    return new Intl.NumberFormat(loc, { maximumSignificantDigits: digits || 3 }).format(x);
  }
  function pct(x) {
    if (!isFinite(x)) return '–';
    if (x >= 0.01) return (x * 100).toFixed(x >= 0.1 ? 0 : 1) + '%';
    return (x * 100).toPrecision(2) + '%';
  }

  // ---------------- rendering: verses ----------------
  const UNIT = 24, GUT = 38, PADT = 6;
  function rowH(N) { return N <= 4 ? 26 : N <= 7 ? 20 : 16; }

  function slotGeom(model) {
    const xs = []; let x = GUT;
    model.slots.forEach(sl => { xs.push(x); x += sl.dur * UNIT; });
    return { xs, end: x };
  }

  function renderGrid(L, li) {
    const sc = scale();
    const N = sc.notes.length, RH = rowH(N);
    const A = L.A, model = L.model;
    const { xs, end } = slotGeom(model);
    const gridH = N * RH;
    const yQ = PADT + gridH + 17, ySyl = yQ + 21, yU = ySyl + 10, H = yU + 16;
    const W = end + 8;
    const parts = [];
    parts.push(`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" data-li="${li}" role="group" aria-label="${esc(L.ref + ' ' + L.text)}">`);
    parts.push(`<defs><pattern id="hatch${li}" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" class="hatch"/></pattern></defs>`);
    // row labels and lines
    for (let n = 0; n < N; n++) {
      const y = PADT + (N - 1 - n) * RH;
      parts.push(`<text class="notelab${sc.notes[n].anchor ? ' anchor' : ''}" x="${GUT - 6}" y="${y + RH / 2 + 4}" text-anchor="end">${esc(sc.notes[n].n)}</text>`);
      parts.push(`<line class="rowline" x1="${GUT}" x2="${end}" y1="${y + RH}" y2="${y + RH}"/>`);
    }
    const marg = L.feasible ? L.fb.marg : null;
    const cl = clampFor(L, model, sc);
    // hover column highlight
    if (state.hover && state.hover.li === li) {
      const k = state.hover.k; const sl = model.slots[k];
      if (sl) parts.push(`<rect class="colhl" x="${xs[k]}" y="${PADT}" width="${sl.dur * UNIT}" height="${gridH}"/>`);
    }
    // cells
    model.slots.forEach((sl, k) => {
      const w = sl.dur * UNIT;
      for (let n = 0; n < N; n++) {
        const y = PADT + (N - 1 - n) * RH;
        const p = marg ? marg[k][2 * n] + marg[k][2 * n + 1] : 0;
        const x = xs[k] + 1.5, cw = w - 3, ch = RH - 3;
        if (p > 1e-9) parts.push(`<rect class="cell" x="${x}" y="${y + 1.5}" width="${cw}" height="${ch}" rx="2" fill-opacity="${(0.06 + 0.84 * Math.pow(p, 0.6)).toFixed(3)}"/>`);
        else parts.push(`<rect class="cell zero" x="${x}" y="${y + 1.5}" width="${cw}" height="${ch}" rx="2" fill="url(#hatch${li})"/>`);
        parts.push(`<rect class="hit" x="${xs[k]}" y="${y}" width="${w}" height="${RH}" data-li="${li}" data-k="${k}" data-n="${n}"/>`);
      }
    });
    // feet and caesura lines
    let prevFoot = -1;
    A.syls.forEach((s, i) => {
      if (s.foot !== prevFoot && i > 0) {
        const k = model.slots.findIndex(sl => sl.syl === i);
        parts.push(`<line class="footline" x1="${xs[k]}" x2="${xs[k]}" y1="${PADT}" y2="${yQ + 4}"/>`);
      }
      prevFoot = s.foot;
    });
    const caesAt = A.caesura ? A.caesura.at : -1;
    if (caesAt >= 0) {
      const k = model.slots.findIndex(sl => sl.syl === caesAt + 1);
      parts.push(`<line class="caes" x1="${xs[k]}" x2="${xs[k]}" y1="${PADT - 2}" y2="${yQ + 4}"/>`);
    }
    // melody
    if (state.mode === 'attested' && L.gIdx) {
      parts.push(drawAttested(L, xs, N, RH));
    } else if (L.melody) {
      const pts = [];
      model.slots.forEach((sl, k) => {
        const n = L.melody[k];
        const y = PADT + (N - 1 - n) * RH + RH / 2;
        const x0 = xs[k] + 4, x1 = xs[k] + sl.dur * UNIT - 4;
        pts.push([x0, y, x1]);
        const fixed = cl[k] !== undefined;
        parts.push(`<rect class="notebar${fixed ? ' fixed' : ''}" x="${x0}" y="${y - 3}" width="${x1 - x0}" height="6" rx="3"/>`);
        if (fixed) parts.push(`<rect class="fixring" x="${xs[k] + 1}" y="${y - RH / 2 + 1}" width="${sl.dur * UNIT - 2}" height="${RH - 2}" rx="3"/>`);
      });
      for (let k = 1; k < pts.length; k++) parts.push(`<line class="link" x1="${pts[k - 1][2]}" y1="${pts[k - 1][1]}" x2="${pts[k][0]}" y2="${pts[k][1]}"/>`);
    }
    // cursor
    const cur = state.cursor[li];
    if (cur !== undefined && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.li == li && model.slots[cur]) {
      parts.push(`<rect class="cursor" x="${xs[cur] + 0.5}" y="${PADT - 1}" width="${model.slots[cur].dur * UNIT - 1}" height="${gridH + 2}" rx="3"/>`);
    }
    parts.push(`<rect class="playhead" id="ph${li}" x="0" y="${PADT}" width="0" height="${gridH}"/>`);
    // quantity marks, syllables, units
    A.syls.forEach((s, i) => {
      const ks = model.slots.map((sl, k) => sl.syl === i ? k : -1).filter(k => k >= 0);
      const x0 = xs[ks[0]], x1 = xs[ks[ks.length - 1]] + model.slots[ks[ks.length - 1]].dur * UNIT;
      const cx = (x0 + x1) / 2;
      const q = i === A.syls.length - 1 ? '×' : (s.q === 'L' ? '—' : '∪');
      parts.push(`<text class="qm" x="${cx}" y="${yQ}" text-anchor="middle">${q}</text>`);
      const isPeak = A.units[s.unit].peak === i;
      parts.push(`<text class="syl${isPeak ? ' acc' : ''}" x="${cx}" y="${ySyl}" text-anchor="middle">${esc(s.text)}</text>`);
      parts.push(`<rect class="hit" x="${x0}" y="${PADT + gridH}" width="${x1 - x0}" height="${H - PADT - gridH}" data-li="${li}" data-k="${ks[0]}"/>`);
    });
    if (caesAt >= 0) {
      const k = model.slots.findIndex(sl => sl.syl === caesAt + 1);
      parts.push(`<text class="qm caesm" x="${xs[k]}" y="${yQ}" text-anchor="middle">‖</text>`);
    }
    A.units.forEach(u => {
      const kFirst = model.slots.findIndex(sl => sl.syl === u.syl[0]);
      let kLast = -1; model.slots.forEach((sl, k) => { if (sl.syl === u.syl[u.syl.length - 1]) kLast = k; });
      const x0 = xs[kFirst] + 3, x1 = xs[kLast] + model.slots[kLast].dur * UNIT - 3;
      parts.push(`<line class="unitline" x1="${x0}" x2="${x1}" y1="${yU}" y2="${yU}"/>`);
      if (u.peak !== null) {
        const kp = model.slots.findIndex(sl => sl.syl === u.peak);
        const sp = model.slots[kp];
        const span = sp.circ ? 2 * sp.dur * UNIT : sp.dur * UNIT;
        const glyph = u.type === 'acute' ? '´' : u.type === 'grave' ? '`' : '῀';
        parts.push(`<text class="unitpeak" x="${xs[kp] + span / 2}" y="${yU + 13}" text-anchor="middle">${glyph}</text>`);
      }
    });
    parts.push('</svg>');
    return parts.join('');
  }

  function attNotes(L, xs) { // one entry per notated note, with its place on the grid
    const out = [];
    L.gIdx.forEach((g, i) => {
      let k0 = -1, k1 = -1;
      L.model.slots.forEach((sl, k) => { if (sl.syl === i) { if (k0 < 0) k0 = k; k1 = k; } });
      const x0 = xs[k0], x1 = xs[k1] + L.model.slots[k1].dur * UNIT;
      const nd = L.att.noteDurs ? L.att.noteDurs[i] : g.map(() => 1);
      const tot = nd.reduce((a, b) => a + b, 0);
      let acc = 0;
      g.forEach((n, j) => {
        out.push({ syl: i, j, n, lost: n < 0, x0: x0 + (x1 - x0) * acc / tot, x1: x0 + (x1 - x0) * (acc + nd[j]) / tot,
          dur: (x1 - x0) / UNIT * nd[j] / tot, sup: L.att.sup.indexOf(i) >= 0 });
        acc += nd[j];
      });
    });
    return out;
  }
  function drawAttested(L, xs, N, RH) {
    const notes = attNotes(L, xs), parts = [], marks = [];
    notes.forEach((t, q) => {
      if (t.lost) {
        const cx = (t.x0 + t.x1) / 2, cy = PADT + N * RH / 2;
        parts.push(`<text class="lostq" x="${cx}" y="${cy + 4}" text-anchor="middle">?</text>`);
        return;
      }
      t.y = PADT + (N - 1 - t.n) * RH + RH / 2;
      if (q > 0 && !notes[q - 1].lost) {
        const p = notes[q - 1];
        let cls = 'link';
        if (p.syl !== t.syl) {
          const s = L.check.steps[p.syl];
          if (s && (s.verdict === 'against' || s.verdict === 'level')) {
            cls = s.verdict === 'against' ? 'link bad' : 'link lvl';
            marks.push(`<circle class="mk ${s.verdict === 'against' ? 'bad' : 'lvl'}" cx="${t.x0}" cy="${(p.y + t.y) / 2}" r="4"/>`);
          }
        }
        parts.push(`<line class="${cls}" x1="${p.x1 - 4}" y1="${p.y}" x2="${t.x0 + 4}" y2="${t.y}"/>`);
      }
      parts.push(`<rect class="notebar${t.sup ? ' sup' : ''}" x="${t.x0 + 4}" y="${t.y - 3}" width="${Math.max(3, t.x1 - t.x0 - 8)}" height="6" rx="3"/>`);
    });
    return parts.join('') + marks.join('');
  }
  function attStatsHTML(L) {
    let a = 0, l = 0, x = 0, t = 0;
    const chips = [];
    L.check.steps.forEach(s => {
      if (!s || !s.rel.rule) return;
      t++;
      if (s.verdict === 'agree') { a++; return; }
      if (s.verdict === 'level') l++; else x++;
      chips.push(`<span class="chip ${s.verdict === 'level' ? 'lvl' : 'bad'}">${esc(tr(s.verdict === 'level' ? 'vLevel' : 'vAgainst'))} ${s.rel.rule.slice(1)}: <span lang="grc">${esc(L.A.syls[s.i].text)} → ${esc(L.A.syls[s.i + 1].text)}</span></span>`);
    });
    return `<div class="vstats"><span>${esc(fmt(tr('attStats'), { a, t, l, x }))}</span>${chips.join(' ')}</div>`;
  }
  function seqFor(L) { // what playback sings for this line in the current mode
    if (!L.model) return null;
    const { xs } = slotGeom(L.model);
    if (state.mode === 'attested' && L.gIdx) return attNotes(L, xs).map(t => ({ n: t.lost ? null : t.n, dur: t.dur, newSyl: t.j === 0, x: t.x0, w: t.x1 - t.x0 }));
    if (!L.melody) return null;
    return L.model.slots.map((sl, k) => ({ n: L.melody[k], dur: sl.dur, newSyl: sl.part !== 1, x: xs[k], w: sl.dur * UNIT }));
  }

  function verseHTML(L, li) {
    const sc = scale();
    const ends = ['auto', 'end', 'weak', 'strong'];
    const autoLbl = L.A && !L.A.error ? tr({ end: 'endEnd', weak: 'endWeak', strong: 'endStrong' }[autoEnd(L.A)]) : '';
    const sel = `<select data-act="end" data-li="${li}" aria-label="${esc(tr('endAuto'))}">` + ends.map(e => {
      const lbl = e === 'auto' ? tr('endAuto') + ': ' + autoLbl : tr({ end: 'endEnd', weak: 'endWeak', strong: 'endStrong' }[e]);
      return `<option value="${e}"${L.endChoice === e ? ' selected' : ''}>${esc(lbl)}</option>`;
    }).join('') + '</select>';
    const feetVal = L.feet || (L.A && !L.A.error ? L.A.feet : '');
    const feetIn = `<label class="lbl" for="feet${li}">${tr('feet')}</label><input class="feet" id="feet${li}" type="text" maxlength="5" data-act="feet" data-li="${li}" value="${esc(feetVal)}" title="${esc(tr('feetTitle'))}" spellcheck="false">`;
    const btns = `<button type="button" class="btn small" data-act="playline" data-li="${li}" title="${esc(tr('playLinet'))}" aria-label="${esc(tr('playLinet'))}">${tr('playLine')}</button>` +
      `<button type="button" class="btn small" data-act="reroll" data-li="${li}" title="${esc(tr('reroll1t'))}" aria-label="${esc(tr('reroll1t'))}">${tr('reroll1')}</button>`;
    let body = '';
    if (!L.A || L.A.error) {
      body = `<p class="err">${esc(fmt(tr('noscan'), { n: L.A ? L.A.nSyll : 0 }))}</p>`;
    } else {
      body = `<div class="gridbox">${renderGrid(L, li)}</div>`;
      const c = L.count;
      const allowed = Math.exp(c.logCount), total = Math.exp(c.logTotal);
      const perp = L.feasible ? Math.exp(L.fb.H / L.A.syls.length) : NaN;
      const notes = L.A.scanNotes.map(n => `<span class="chip">${esc(T[state.lang].notes[n.type])}: ${esc(L.A.syls[n.i].text)}</span>`).join(' ');
      if (state.mode === 'attested' && L.check) body += attStatsHTML(L);
      else {
        const sk = state.params.model === 'learned' ? 'statsL' : 'stats';
        body += `<div class="vstats"><span>${esc(fmt(tr(sk), { n: L.A.syls.length, a: nf(allowed), b: nf(total), p: pct(allowed / total), x: nf(perp, 2), N: sc.notes.length }))}</span>${notes}</div>`;
        if (!L.feasible) body += `<div class="vstats"><span class="warn">${esc(tr('infeasible'))}</span></div>`;
      }
    }
    return `<article class="verse" id="verse${li}"><div class="vhead"><span class="vref">${esc(L.ref)}</span><span class="vtext" lang="grc">${esc(L.text)}</span>` +
      `<span class="vctl">${L.att && !L.att.hex ? '' : sel + feetIn}${btns}</span></div>${body}</article>`;
  }

  function renderVerses() {
    const keepFocus = document.activeElement && document.activeElement.tagName === 'svg' ? document.activeElement.dataset.li : null;
    $('#verses').innerHTML = state.lines.map(verseHTML).join('');
    if (keepFocus !== null) { const s = document.querySelector(`svg[data-li="${keepFocus}"]`); if (s) s.focus({ preventScroll: true }); }
  }
  function renderVerse(li) {
    const el = document.getElementById('verse' + li);
    if (!el) return renderVerses();
    const focused = document.activeElement && document.activeElement.tagName === 'svg' && document.activeElement.dataset.li == li;
    el.outerHTML = verseHTML(state.lines[li], li);
    if (focused) { const s = document.querySelector(`svg[data-li="${li}"]`); if (s) s.focus({ preventScroll: true }); }
  }

  // ---------------- rendering: summary, inspector, panels ----------------
  function renderAttSummary() {
    const R = getEval(), S = R.strict, A = R.all, B = getBase(), LO = getLopo();
    const row = (label, n, agree, level, against) => `<tr><td>${esc(label)}</td><td>${n}</td><td>${agree}</td><td>${level}</td><td${against ? ' class="hot"' : ''}>${against}</td></tr>`;
    const rules = ['r1', 'r2', 'r3', 'r4'].map(r => row(tr(r), S.rules[r].n, S.rules[r].agree, r === 'r2' ? S.rules[r].level : '–', S.rules[r].against)).join('');
    const ph = row(tr('phRow'), S.ph.n, S.ph.ok, '–', S.ph.n - S.ph.ok);
    const P = (a, n) => (n ? Math.round(100 * a / n) + '%' : '–');
    const cxRows = E.CONTEXTS.filter(c => S.cx[c].rise + S.cx[c].level + S.cx[c].fall).map(c => {
      const d = S.cx[c], n = d.rise + d.level + d.fall;
      return `<tr><td>${esc(tr('cx')[c])}</td><td>${n}</td><td>${P(d.rise, n)}</td><td>${P(d.level, n)}</td><td>${P(d.fall, n)}</td></tr>`;
    }).join('');
    const circN = S.circ.fall + S.circ.level + S.circ.rise + S.circ.single;
    const b = LO.bits, dec = (x, d) => (isFinite(x) ? Number(x).toFixed(d) : '–');
    const f2 = x => dec(x, 2);
    const mrow = m => `<tr${m === 'M3' ? ' class="best"' : ''}><td>${esc(tr('mdl')[m])}</td><td>${dec(b[m], 2)}</td><td>${dec(Math.pow(2, b[m]), 1)}</td></tr>`;
    $('#summary').innerHTML =
      `<div class="tile static"><span class="t1">${esc(tr('attSum1'))}</span><span class="t3">${esc(fmt(tr('attSum1sub'), { l: R.nLines, s: R.nSyl, g: S.governed }))}</span>` +
      `<table class="vt"><thead><tr><th>${esc(tr('colRule'))}</th><th>${esc(tr('colN'))}</th><th>${esc(tr('colAgree'))}</th><th>${esc(tr('colLevel'))}</th><th>${esc(tr('colAgainst'))}</th></tr></thead><tbody>${rules}${ph}</tbody></table>` +
      `<span class="t3">${esc(fmt(tr('asPrinted'), { g: A.governed, x: A.against }))}</span>` +
      `<span class="t3">${esc(fmt(tr('baseTxt'), { m: nf(B.meanAgainst, 3), o: S.against, pm: nf(B.meanPh, 3), po: S.ph.ok, q: Math.round(B.pAgainst * B.nPerm), n: nf(B.nPerm) }))}</span></div>` +
      `<div class="tile static"><span class="t1">${esc(tr('attSum2'))}</span><span class="t3">${esc(tr('attSum2sub'))}</span>` +
      `<table class="vt"><thead><tr><th></th><th>${esc(tr('colN'))}</th><th>${esc(tr('colRise'))}</th><th>${esc(tr('colHold'))}</th><th>${esc(tr('colFall'))}</th></tr></thead><tbody>${cxRows}</tbody></table>` +
      `<span class="t3">${esc(fmt(tr('circTxt'), { f: S.circ.fall, t: circN, s: S.circ.single, r: S.circ.rise }))}</span></div>` +
      `<div class="tile static"><span class="t1">${esc(tr('learnH'))}</span><span class="t3">${esc(fmt(tr('learnSub'), { n: LO.n }))}</span>` +
      `<table class="vt"><thead><tr><th>${esc(tr('colModel'))}</th><th>${esc(tr('colBits'))}</th><th>${esc(tr('colChoices'))}</th></tr></thead><tbody>${['M0', 'M1', 'M2', 'M3'].map(mrow).join('')}</tbody></table>` +
      `<span class="t3">${esc(fmt(tr('learnTxt'), { g1: f2(LO.gain31), a1: f2(LO.ci31[0]), b1: f2(LO.ci31[1]), g2: f2(LO.gain32), a2: f2(LO.ci32[0]), b2: f2(LO.ci32[1]) }))}</span>` +
      `<span class="t3">${esc(tr('learnUse'))}</span>` +
      (canSave() ? `<span class="t3 dl"><button type="button" class="btn small" data-act="dl-csv">${esc(tr('dlCsv'))}</button> <button type="button" class="btn small" data-act="dl-json">${esc(tr('dlJson'))}</button> <span>${esc(tr('dlHint'))}</span></span><span class="t3" id="dl-msg" aria-live="polite"></span>` : '') + `</div>`;
    $('#legend').innerHTML = `<span><span class="sw" style="background:var(--accent);opacity:.75"></span>${esc(tr('legendP'))}</span>` +
      `<span><span class="sw" style="background:var(--ink);height:5px"></span>${esc(tr('legAtt'))}</span>` +
      `<span><span class="sw" style="background:var(--surface);height:6px;border:1.4px solid var(--ink)"></span>${esc(tr('legSup'))}</span>` +
      `<span><span class="lostq" style="font-weight:700">?</span> ${esc(tr('legLost'))}</span>` +
      `<span><svg width="12" height="12" aria-hidden="true"><circle class="mk lvl" cx="6" cy="6" r="4"/></svg> ${esc(tr('legLvl'))}</span>` +
      `<span><svg width="12" height="12" aria-hidden="true"><circle class="mk bad" cx="6" cy="6" r="4"/></svg> ${esc(tr('legBad'))}</span>`;
  }

  // the syllable table for corpus use; files are offered through the viewer's downloads capability,
  // and the buttons stay hidden where that is not available
  let saver = null;
  const inViewer = !!(window.claude && typeof window.claude.use === 'function');
  try {
    if (inViewer) window.claude.use('downloads').then(ns => { saver = ns || null; if (saver && attPiece()) renderSummary(); }, () => {});
  } catch (e) { /* no viewer around the page */ }
  // inside Claude's viewer files go through its downloads capability; opened from disk or a static host,
  // an ordinary download link does the job
  const canSave = () => !!saver || !inViewer;
  async function download(kind) {
    if (!canSave()) return;
    const rows = AT.exportRows(E);
    let data, name;
    if (kind === 'json') {
      data = JSON.stringify({ source: 'Pöhlmann & West, Documents of Ancient Greek Music (2001), nos. 20, 21, 23, 24, 25, 27, 28; transcribed syllable by syllable', rows }, null, 1);
      name = 'dagm-syllables.json';
    } else {
      const cols = Object.keys(rows[0]);
      const q = v => { const t = String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
      data = '﻿' + [cols.join(',')].concat(rows.map(r => cols.map(c => q(r[c])).join(','))).join('\n');
      name = 'dagm-syllables.csv';
    }
    if (!saver) {
      const blob = new Blob([data], { type: kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return;
    }
    const msg = document.getElementById('dl-msg');
    const say = k => { if (msg) msg.textContent = k ? tr(k) : ''; };
    try {
      const r = await saver.save({ filename: name, data });
      say(r && r.status === 'saved' ? 'dlSaved' : null);
    } catch (e) {
      const code = e && e.code;
      if (code === 'declined') say(null);
      else if (code === 'rate_limited') say('dlBusy');
      else if (code === 'host_unavailable') say('dlHost');
      else { saver = null; renderSummary(); }
    }
  }

  function renderSummary() {
    const AP = attPiece();
    if (AP) renderAttSummary();
    if (AP && state.mode === 'attested') return;
    const items = [['four', E.SCALES.four, tr('s4'), tr('s4sub')], ['seven', state.scaleId === 'custom' && state.customScale ? null : E.SCALES.seven, tr('s7'), tr('s7sub')]];
    if (state.scaleId === 'custom' && state.customScale) items[1] = ['custom', state.customScale, tr('sC'), state.customScale.notes.map(n => n.n).join(' ')];
    if (!AP) $('#summary').innerHTML = items.map(([id, sc, t1, t2]) => {
      const s = summaryFor(sc);
      return `<button type="button" class="tile" data-scale="${id}" aria-pressed="${state.scaleId === id}"><span class="t1">${esc(t1)}</span><span class="t2">${esc(t2)}</span>` +
        `<span class="big"><b>${nf(s.perp, 2)}</b> ${esc(tr('of'))} ${s.N} · ${esc(tr('perSyl'))}</span>` +
        `<span class="t2">${esc(state.params.model === 'learned' ? fmt(tr('keepLearned'), { n: getKernel().nSteps }) : fmt(tr('keep'), { x: nf(s.inX, 2) }))}</span></button>`;
    }).join('');
    $('#legend').innerHTML = `<span><span class="sw" style="background:var(--accent);opacity:.75"></span>${esc(tr('legendP'))}</span>` +
      `<span><svg width="14" height="10" aria-hidden="true"><defs><pattern id="hl" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" class="hatch" style="stroke-opacity:.6"/></pattern></defs><rect width="14" height="10" fill="url(#hl)" rx="2"/></svg> ${esc(tr('legendZ'))}</span>` +
      `<span><span class="sw" style="background:var(--ink);height:5px"></span>${esc(tr('legendM'))}</span>` +
      `<span><span class="sw" style="background:var(--mark);height:5px"></span>${esc(tr('legendF'))}</span>` +
      `<span style="color:var(--mark);font-weight:700">‖</span><span style="margin-left:-10px">${esc(tr('legendC'))}</span>`;
  }

  function relText(rel) {
    if (!rel) return tr('rel').pause;
    const R = tr('rel');
    if (rel.type === 'circAB') return R.circAB;
    if (rel.type === 'circNext') return R.circNext;
    if (rel.type === 'free') return R.free;
    return R[rel.type + '-' + rel.rule] || rel.type;
  }

  function renderInspector() {
    const box = $('#inspector');
    const h = state.hover;
    const L = h && state.lines[h.li];
    if (!L || !L.model || !L.model.slots[h.k]) { box.innerHTML = `<h2>${state.lang === 'zh' ? '检视' : 'Inspector'}</h2><p class="hint" style="font-size:13px">${esc(tr('inspEmpty'))}</p>`; return; }
    const sc = scale();
    const sl = L.model.slots[h.k], s = L.A.syls[sl.syl], u = L.A.units[s.unit];
    const accName = u.peak === sl.syl ? tr(s.acc === 'circ' ? 'circ' : s.acc) : (s.acc ? tr(s.acc) : tr('none'));
    const part = sl.part === null ? '' : ' · ' + tr(sl.part === 0 ? 'part0' : 'part1');
    const prevRel = h.k > 0 ? L.model.rels[h.k - 1] : null;
    const nextRel = h.k < L.model.rels.length ? L.model.rels[h.k] : null;
    const marg = L.feasible ? L.fb.marg[h.k] : null;
    const cur = L.melody ? L.melody[h.k] : -1;
    const fixed = L.clamp[slotKey(sl)];
    let bars = '';
    for (let n = sc.notes.length - 1; n >= 0; n--) {
      const p = marg ? marg[2 * n] + marg[2 * n + 1] : 0;
      bars += `<div class="b${n === cur ? ' cur' : ''}${p < 1e-9 ? ' zero' : ''}"><span>${esc(sc.notes[n].n)}</span><span class="track"><span class="fill" style="display:block;width:${(p * 100).toFixed(1)}%"></span></span><span>${p < 1e-9 ? '0' : pct(p)}</span></div>`;
    }
    box.innerHTML = `<h2>${state.lang === 'zh' ? '检视' : 'Inspector'} · ${esc(L.ref)}</h2>` +
      `<div class="insp-syl" lang="grc">${esc(s.text)}<span class="lbl" style="font-family:var(--ui);font-size:13px">${esc(part)}</span></div>` +
      `<dl class="insp-dl"><dt>${tr('quantity')}</dt><dd>${tr(s.q === 'L' ? 'long' : 'short')}${s.foot === undefined ? '' : ' · ' + tr('foot') + ' ' + (s.foot + 1)}</dd>` +
      `<dt>${tr('accent')}</dt><dd>${esc(accName)}</dd>` +
      `<dt>${tr('unit')}</dt><dd lang="grc" style="font-family:var(--greek)">${esc(u.words.join(' '))}</dd>` +
      (L.gIdx ? `<dt>${tr('notated')}</dt><dd>${esc(L.gIdx[sl.syl].map(n => (n < 0 ? '? (' + tr('lost') + ')' : sc.notes[n].n)).join(' '))}${L.att.sup.indexOf(sl.syl) >= 0 ? ' (' + esc(tr('editorial')) + ')' : ''}</dd>` : '') +
      `<dt>${tr('fromPrev')}</dt><dd>${esc(h.k === 0 ? tr('rel').pause : relText(prevRel))}</dd>` +
      `<dt>${tr('toNext')}</dt><dd>${esc(relText(nextRel))}</dd></dl>` +
      (fixed !== undefined ? `<p class="hint" style="color:var(--mark)">${esc(fmt(tr('fixedTo'), { n: fixed }))}</p>` : '') +
      `<div class="lbl" style="margin:6px 0 4px">${tr('probs')}</div><div class="bars">${bars}</div>`;
  }

  function segHTML(name, val) {
    return `<div class="seg" role="group" aria-label="${esc(tr(name))}">` + ['hard', 'soft', 'off'].map(m =>
      `<button type="button" data-rule="${name}" data-val="${m}" aria-pressed="${val === m}">${tr(m)}</button>`).join('') + '</div>';
  }
  function renderPanels() {
    const P = state.params;
    const learned = P.model === 'learned';
    $('#rules').innerHTML = `<div class="rule-row"><span>${esc(tr('modelLbl'))}</span><div class="seg" role="group" aria-label="${esc(tr('modelLbl'))}">` +
      [['rules', 'modelRules'], ['learned', 'modelLearned']].map(([v, k]) => `<button type="button" data-model="${v}" aria-pressed="${(P.model || 'rules') === v}">${esc(tr(k))}</button>`).join('') + '</div>' +
      (learned ? `<span class="hint">${esc(fmt(tr('modelLearnedH'), { n: getKernel().nSteps }))}</span>` : '') + '</div>' +
      `<div class="${learned ? 'dimmed' : ''}">` +
      ['r1', 'r2', 'r3', 'r4'].map(r => `<div class="rule-row"><span>${esc(tr(r))}</span>${segHTML(r, P[r])}<span class="hint">${esc(tr(r + 'h'))}</span></div>`).join('') +
      `<label class="check"><input type="checkbox" id="c-r2level"${P.r2level ? ' checked' : ''}> ${esc(tr('r2level'))}</label><p class="hint" style="margin:-2px 0 9px 24px">${esc(tr('r2levelH'))}</p></div>` +
      `<label class="check"><input type="checkbox" id="c-melisma"${P.melisma ? ' checked' : ''}> ${esc(tr('melisma'))}</label>` +
      `<div class="field" style="flex-wrap:wrap"><label for="s-oxy">${esc(tr('oxy'))}</label><select id="s-oxy">` +
      [['auto', 'oxyAuto'], ['high', 'oxyHigh'], ['low', 'oxyLow']].map(([v, k]) => `<option value="${v}"${P.oxyEnd === v ? ' selected' : ''}>${esc(tr(k))}</option>`).join('') + '</select></div>';
    const sl = (id, min, max, step, val) => `<div class="slider"><label for="w-${id}">${esc(tr(id === 'T' ? 'Tt' : id))}</label><output id="o-${id}">${val}</output><input type="range" id="w-${id}" data-w="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
    $('#weights').innerHTML = sl('wArch', 0, 5, 0.1, P.wArch) + sl('wAnchor', 0, 2, 0.05, P.wAnchor) + sl('wLeap', 0, 3, 0.05, P.wLeap) +
      sl('wAcc', 0, 2, 0.05, P.wAcc) + sl('wName', 0, 2, 0.05, P.wName) + sl('wCad', 0, 5, 0.1, P.wCad) + sl('wViol', 0.5, 8, 0.1, P.wViol) + sl('T', 0.3, 3, 0.05, P.T);
    $('#sound').innerHTML = `<div class="slider"><label for="snd-tempo">${esc(tr('tempo'))}</label><output id="o-tempo">${state.tempo} ms</output><input type="range" id="snd-tempo" min="110" max="420" step="10" value="${state.tempo}"></div>` +
      `<div class="slider"><label for="snd-pitch">${esc(tr('pitch'))}</label><output id="o-pitch">${pitchLabel()}</output><input type="range" id="snd-pitch" min="-9" max="9" step="1" value="${state.pitchOffset}"></div>` +
      `<label class="check"><input type="checkbox" id="snd-lyre"${state.lyre ? ' checked' : ''}> ${esc(tr('lyre'))}</label>` +
      `<label class="check"><input type="checkbox" id="snd-inter"${state.interlude ? ' checked' : ''}> ${esc(tr('interlude'))}</label>`;
    $('#scalebox').innerHTML = (attPiece() ? `<p class="hint" style="margin:0 0 8px;color:var(--mark)">${esc(fmt(tr('pieceScale'), { s: scale().notes.map(n => n.n).join(' ') }))}</p>` : '') + `<div class="seg" role="group" aria-label="${esc(tr('scale'))}" style="margin-bottom:8px">` +
      [['four', 's4'], ['seven', 's7'], ['custom', 'sC']].map(([id, k]) => `<button type="button" data-scale="${id}" aria-pressed="${state.scaleId === id}">${esc(tr(k))}</button>`).join('') + '</div>' +
      `<label class="lbl" for="scale-text">${esc(tr('sC'))}</label><input class="scale" type="text" id="scale-text" value="${esc(state.customScaleText)}" spellcheck="false">` +
      `<p class="hint">${esc(tr('scaleHint'))}</p><button type="button" class="btn small" id="scale-apply" style="margin-top:6px">${esc(tr('apply'))}</button><p class="hint" id="scale-msg"></p>`;
    $('#custombox').innerHTML = `<label class="lbl" for="custom-text">${esc(tr('customHint'))}</label><textarea id="custom-text" lang="grc" spellcheck="false">${esc(state.customText || state.lines.map(l => l.text).join('\n'))}</textarea>` +
      `<button type="button" class="btn small" id="custom-go" style="margin-top:6px">${esc(tr('analyze'))}</button>`;
  }

  function attShare() {
    const R = getEval(), S = R.strict, LO = getLopo();
    const pc = v => Math.round(100 * v / S.governed);
    const f2 = x => nf(x, 3);
    return { a: pc(S.governed - S.against - S.level), l: pc(S.level), x: pc(S.against), s: R.nSyl, g: S.governed,
      m1: f2(LO.bits.M1), m2: f2(LO.bits.M2), m3: f2(LO.bits.M3) };
  }
  function renderStatic() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hans' : 'en';
    $('#t-title').innerHTML = (state.lang === 'zh' ? '依重音唱荷马' : 'Singing Homer by the Accent') + '<span class="gr" lang="grc">μῆνιν ἄειδε θεά</span>';
    $('#t-sub').textContent = tr('sub');
    $('#lang-en').setAttribute('aria-pressed', state.lang === 'en');
    $('#lang-zh').setAttribute('aria-pressed', state.lang === 'zh');
    $('#t-passage').textContent = tr('passage');
    const sel = $('#sel-passage');
    sel.innerHTML = Object.keys(PRESETS).map(k => `<option value="${k}"${state.preset === k ? ' selected' : ''}>${esc(PRESETS[k].label[state.lang])}</option>`).join('') +
      `<option value="custom"${state.preset === 'custom' ? ' selected' : ''}>${esc(tr('custom'))}</option>`;
    $('#b-likely').textContent = tr('likely'); $('#b-impro').textContent = tr('impro');
    $('#b-att').textContent = tr('att'); $('#b-att').hidden = !attPiece();
    $('#b-reroll').textContent = tr('reroll');
    $('#b-play').textContent = audio.playing ? tr('stop') : tr('play');
    $('#b-clear').textContent = tr('clear'); $('#b-copy').textContent = tr('copy');
    $('#seg-mode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === state.mode));
    $('#t-rules').textContent = tr('rules'); $('#t-weights').textContent = tr('weights'); $('#t-sound').textContent = tr('sound');
    $('#t-scale').textContent = tr('scale'); $('#t-custom').textContent = tr('custom');
    $('#about').innerHTML = `<div><h2>${esc(tr('aboutH1'))}</h2><p>${esc(tr('about1'))}</p><p>${esc(tr('about2'))}</p></div>` +
      `<div><h2>${esc(tr('aboutH2'))}</h2><p>${esc(tr('about3'))}</p><p>${esc(tr('about4'))}</p></div>` +
      `<div><h2>${esc(tr('aboutH4'))}</h2><p>${esc(fmt(tr('about5'), attShare()))}</p><p>${esc(fmt(tr('about6'), attShare()))}</p></div>` +
      `<div><h2>${esc(tr('aboutH3'))}</h2><ol>${SOURCES.map(([t, u]) => `<li>${esc(t)}${u ? ` <a href="${u}" target="_blank" rel="noopener">${esc(u.length > 70 ? u.replace(/^https?:\/\//, '').split('/')[0] : u.replace(/^https?:\/\//, ''))}</a>` : ''}</li>`).join('')}</ol><p class="hint">${esc(tr('srcNote'))}</p><p class="hint">${esc(tr('codeNote'))} <a href="https://github.com/Skatophagos/homeric-chanting" target="_blank" rel="noopener">github.com/Skatophagos/homeric-chanting</a></p></div>`;
  }

  function refresh(opts) {
    opts = opts || {};
    computeAll();
    if (!opts.keepStatic) renderStatic();
    renderSummary();
    renderVerses();
    renderInspector();
    if (!opts.keepPanels) renderPanels();
    snapshot();
  }

  // ---------------- audio ----------------
  const audio = { ctx: null, playing: false, nodes: [], events: [], raf: 0, cache: new Map(), master: null };
  function baseFreq() { return 185.0 * Math.pow(2, state.pitchOffset / 12); }
  function pitchLabel() {
    const f = baseFreq();
    const midi = Math.round(69 + 12 * Math.log2(f / 440));
    const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    return `≈ ${names[(midi % 12 + 12) % 12]}${Math.floor(midi / 12) - 1} · ${f.toFixed(0)} Hz`;
  }
  function freqOf(sc, n) { return baseFreq() * Math.pow(2, (sc.notes[n].c - sc.notes[0].c) / 1200); }
  function ksBuffer(f) {
    const ctx = audio.ctx, sr = ctx.sampleRate;
    const key = Math.round(f * 10);
    if (audio.cache.has(key)) return audio.cache.get(key);
    const len = Math.floor(sr * 1.8), P = Math.max(2, Math.round(sr / f - 0.5));
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const ring = new Float32Array(P);
    let prev = 0;
    for (let i = 0; i < P; i++) { const r = Math.random() * 2 - 1; prev = 0.6 * r + 0.4 * prev; ring[i] = prev; }
    let idx = 0;
    for (let i = 0; i < len; i++) {
      const nx = (idx + 1) % P;
      const v = ring[idx];
      d[i] = v * 0.8;
      ring[idx] = 0.9965 * 0.5 * (v + ring[nx]);
      idx = nx;
    }
    audio.cache.set(key, buf);
    return buf;
  }
  function pluck(f, t, gain) {
    const ctx = audio.ctx;
    const src = ctx.createBufferSource(); src.buffer = ksBuffer(f);
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(g); g.connect(audio.master);
    src.start(t); src.stop(t + 1.8);
    audio.nodes.push(src);
  }
  function stopAudio() {
    audio.nodes.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } });
    audio.nodes = []; audio.events = [];
    cancelAnimationFrame(audio.raf);
    audio.playing = false;
    document.querySelectorAll('.playhead').forEach(r => r.setAttribute('width', 0));
    document.querySelectorAll('.verse.playing').forEach(v => v.classList.remove('playing'));
    $('#b-play').textContent = tr('play');
  }
  function play(which) {
    try {
      if (!audio.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audio.ctx = new AC();
        const comp = audio.ctx.createDynamicsCompressor();
        audio.master = audio.ctx.createGain(); audio.master.gain.value = 0.7;
        audio.master.connect(comp); comp.connect(audio.ctx.destination);
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
    } catch (e) { return; }
    stopAudio();
    const ctx = audio.ctx, sc = scale();
    const unit = state.tempo / 1000;
    const idxs = which === 'all' ? state.lines.map((_, i) => i) : [which];
    let t = ctx.currentTime + 0.12;
    idxs.forEach((li, pos) => {
      const L = state.lines[li];
      const seq = seqFor(L);
      if (!seq) return;
      if (pos > 0 && state.interlude) {
        const fin = sc.notes.findIndex(n => n.final), anc = sc.notes.map((n, i) => n.anchor ? i : -1).filter(i => i >= 0);
        const a2 = anc.find(i => i !== fin);
        [fin, a2 !== undefined ? a2 : fin, fin].forEach((n, j) => pluck(freqOf(sc, n), t + j * unit * 0.9, 0.28));
        t += unit * 3.2;
      }
      // voice
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'triangle'; o2.detune.value = 6;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.8;
      const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 700; bp.gain.value = 6; bp.Q.value = 1.2;
      const g = ctx.createGain(); g.gain.value = 0;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.3; lg.gain.value = 9;
      lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune);
      const m2 = ctx.createGain(); m2.gain.value = 0.5;
      o1.connect(lp); o2.connect(m2); m2.connect(lp); lp.connect(bp); bp.connect(g); g.connect(audio.master);
      let ts = t;
      let sounded = false;
      seq.forEach((ev, q) => {
        if (ev.n === null) { // lost note: silence
          g.gain.setTargetAtTime(0, ts, 0.015);
          audio.events.push({ t: ts, li, x: ev.x, w: ev.w, dur: ev.dur * unit });
          ts += ev.dur * unit; return;
        }
        const f = freqOf(sc, ev.n);
        const after = q > 0 && seq[q - 1].n === null;
        if (!sounded) { o1.frequency.setValueAtTime(f, ts); o2.frequency.setValueAtTime(f, ts); sounded = true; }
        else { o1.frequency.setTargetAtTime(f, ts, after ? 0.002 : 0.012); o2.frequency.setTargetAtTime(f, ts, after ? 0.002 : 0.012); }
        if (ev.newSyl || after) {
          g.gain.setTargetAtTime(0.05, Math.max(t, ts - 0.025), 0.008);
          g.gain.setTargetAtTime(0.2, ts, 0.018);
        }
        const changed = q === 0 || ev.n !== seq[q - 1].n || ev.newSyl;
        if (state.lyre && changed) pluck(f, ts, ev.newSyl ? 0.32 : 0.2);
        audio.events.push({ t: ts, li, x: ev.x, w: ev.w, dur: ev.dur * unit });
        ts += ev.dur * unit;
      });
      g.gain.setTargetAtTime(0, ts - 0.02, 0.05);
      [o1, o2, lfo].forEach(o => { o.start(t); o.stop(ts + 0.4); audio.nodes.push(o); });
      t = ts + unit * 2.2;
    });
    audio.playing = true;
    $('#b-play').textContent = tr('stop');
    const endT = t;
    let lastLi = -1;
    const tick = () => {
      if (!audio.playing) return;
      const now = ctx.currentTime;
      if (now > endT) { stopAudio(); return; }
      let ev = null;
      for (const e of audio.events) { if (e.t <= now && now < e.t + e.dur) { ev = e; break; } }
      document.querySelectorAll('.playhead').forEach(r => r.setAttribute('width', 0));
      if (ev) {
        const ph = document.getElementById('ph' + ev.li);
        if (ph) { ph.setAttribute('x', ev.x); ph.setAttribute('width', ev.w); }
        if (ev.li !== lastLi) {
          document.querySelectorAll('.verse.playing').forEach(v => v.classList.remove('playing'));
          const v = document.getElementById('verse' + ev.li);
          if (v) { v.classList.add('playing'); if (which === 'all') v.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
          lastLi = ev.li;
        }
      }
      audio.raf = requestAnimationFrame(tick);
    };
    audio.raf = requestAnimationFrame(tick);
  }

  // ---------------- events ----------------
  function setClamp(li, k, n) {
    const L = state.lines[li], sl = L.model.slots[k], key = slotKey(sl), sc = scale();
    if (n === null) delete L.clamp[key];
    else L.clamp[key] = sc.notes[n].n;
    compute(li, sc);
    renderVerse(li); renderInspector(); renderSummary(); snapshot();
  }

  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-act],[data-scale],[data-rule],[data-mode],[data-model],.hit,#lang-en,#lang-zh,#b-reroll,#b-play,#b-clear,#b-copy,#scale-apply,#custom-go');
    if (!t) return;
    if (t.classList && t.classList.contains('hit') && t.dataset.n !== undefined) {
      const li = +t.dataset.li, k = +t.dataset.k, n = +t.dataset.n;
      const L = state.lines[li];
      const key = slotKey(L.model.slots[k]);
      const sc = scale();
      state.hover = { li, k }; state.cursor[li] = k;
      setClamp(li, k, L.clamp[key] === sc.notes[n].n ? null : n);
      return;
    }
    if (t.id === 'lang-en' || t.id === 'lang-zh') { state.lang = t.id === 'lang-zh' ? 'zh' : 'en'; refresh(); return; }
    if (t.dataset.mode) { state.mode = t.dataset.mode; refresh({ keepPanels: true }); return; }
    if (t.dataset.scale) { switchScale(t.dataset.scale); return; }
    if (t.dataset.rule) { state.params[t.dataset.rule] = t.dataset.val; refresh(); return; }
    if (t.dataset.model) { state.params.model = t.dataset.model; refresh(); return; }
    if (t.id === 'b-reroll') { state.lines.forEach(L => { L.seed = (L.seed * 48271 + 12345) % 2147483647; }); state.mode = 'impro'; refresh({ keepPanels: true }); return; }
    if (t.id === 'b-play') { if (audio.playing) stopAudio(); else play('all'); return; }
    if (t.id === 'b-clear') { state.lines.forEach(L => { L.clamp = {}; }); refresh({ keepPanels: true }); return; }
    if (t.id === 'b-copy') { copyMelody(); return; }
    if (t.id === 'scale-apply') {
      state.customScaleText = $('#scale-text').value;
      const s = E.parseScale(state.customScaleText);
      if (!s) { $('#scale-msg').textContent = tr('scaleBad'); return; }
      state.customScale = s; switchScale('custom'); return;
    }
    if (t.id === 'custom-go') {
      state.customText = $('#custom-text').value;
      const texts = state.customText.split('\n').map(s => s.trim()).filter(Boolean);
      if (!texts.length) return;
      state.preset = 'custom'; if (state.mode === 'attested') state.mode = 'likely';
      loadLines(texts, '', 1); state.hover = null; state.cursor = {}; refresh(); return;
    }
    const act = t.dataset.act;
    if (act === 'dl-csv' || act === 'dl-json') { download(act === 'dl-json' ? 'json' : 'csv'); return; }
    if (act === 'playline') { play(+t.dataset.li); return; }
    if (act === 'reroll') { const L = state.lines[+t.dataset.li]; L.seed = (L.seed * 48271 + 999) % 2147483647; state.mode = 'impro'; refresh({ keepPanels: true }); return; }
  });

  function switchScale(id) {
    if (id === 'custom' && !state.customScale) {
      const s = E.parseScale(state.customScaleText);
      if (!s) return;
      state.customScale = s;
    }
    state.scaleId = id;
    refresh();
  }

  document.addEventListener('change', ev => {
    const t = ev.target;
    if (t.id === 'sel-passage') {
      const v = t.value;
      if (v === 'custom') { const d = $('#custom-panel'); d.open = true; $('#custom-text').focus(); return; }
      state.preset = v; const P = PRESETS[v];
      if (P.attested) { loadPiece(P.attested); state.mode = 'attested'; }
      else { loadLines(P.lines, P.ref, P.first); if (state.mode === 'attested') state.mode = 'likely'; }
      state.hover = null; state.cursor = {}; refresh(); return;
    }
    if (t.dataset.act === 'end') { state.lines[+t.dataset.li].endChoice = t.value; refresh({ keepPanels: true }); return; }
    if (t.dataset.act === 'feet') {
      const L = state.lines[+t.dataset.li];
      const v = t.value.toUpperCase().replace(/[^DS]/g, '');
      L.feet = v.length === 5 ? v : ''; L.clamp = {};
      analyze(L); refresh({ keepPanels: true }); return;
    }
    if (t.id === 'c-melisma') { state.params.melisma = t.checked; refresh({ keepPanels: true }); return; }
    if (t.id === 'c-r2level') { state.params.r2level = t.checked; refresh({ keepPanels: true }); return; }
    if (t.id === 's-oxy') { state.params.oxyEnd = t.value; refresh({ keepPanels: true }); return; }
    if (t.id === 'snd-lyre') state.lyre = t.checked;
    if (t.id === 'snd-inter') state.interlude = t.checked;
  });

  let inputTimer = 0;
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.dataset.w) {
      state.params[t.dataset.w] = parseFloat(t.value);
      $('#o-' + t.dataset.w).textContent = t.value;
      clearTimeout(inputTimer); inputTimer = setTimeout(() => refresh({ keepPanels: true, keepStatic: true }), 40);
    }
    if (t.id === 'snd-tempo') { state.tempo = +t.value; $('#o-tempo').textContent = t.value + ' ms'; }
    if (t.id === 'snd-pitch') { state.pitchOffset = +t.value; $('#o-pitch').textContent = pitchLabel(); }
  });

  document.addEventListener('pointerover', ev => {
    const t = ev.target.closest && ev.target.closest('.hit');
    if (!t) return;
    const li = +t.dataset.li, k = +t.dataset.k;
    if (state.hover && state.hover.li === li && state.hover.k === k) return;
    const prev = state.hover;
    state.hover = { li, k };
    renderInspector();
    updateColHL(prev); updateColHL(state.hover);
  });
  function updateColHL(h) {
    if (!h) return;
    const svg = document.querySelector(`svg[data-li="${h.li}"]`);
    if (!svg) return;
    svg.querySelectorAll('.colhl').forEach(r => r.remove());
    if (!state.hover || state.hover.li !== h.li) return;
    const L = state.lines[h.li]; const { xs } = slotGeom(L.model); const sl = L.model.slots[state.hover.k];
    const N = scale().notes.length, RH = rowH(N);
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('class', 'colhl'); r.setAttribute('x', xs[state.hover.k]); r.setAttribute('y', PADT);
    r.setAttribute('width', sl.dur * UNIT); r.setAttribute('height', N * RH);
    svg.insertBefore(r, svg.querySelector('.cell, .hit'));
  }

  document.addEventListener('keydown', ev => {
    const svg = ev.target;
    if (!svg || svg.tagName !== 'svg' || svg.dataset.li === undefined) return;
    const li = +svg.dataset.li, L = state.lines[li];
    if (!L.model) return;
    const K = L.model.slots.length, N = scale().notes.length;
    let k = state.cursor[li] !== undefined ? state.cursor[li] : 0;
    const key = slotKey(L.model.slots[k]);
    const curName = L.clamp[key];
    const curN = curName !== undefined ? scale().notes.findIndex(n => n.n === curName) : (L.melody ? L.melody[k] : 0);
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      k = Math.max(0, Math.min(K - 1, k + (ev.key === 'ArrowRight' ? 1 : -1)));
      state.cursor[li] = k; state.hover = { li, k }; renderVerse(li); renderInspector(); ev.preventDefault();
    } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      const n = Math.max(0, Math.min(N - 1, curN + (ev.key === 'ArrowUp' ? 1 : -1)));
      state.cursor[li] = k; state.hover = { li, k }; setClamp(li, k, n); ev.preventDefault();
    } else if (ev.key === 'Delete' || ev.key === 'Backspace' || ev.key === 'Escape') {
      state.hover = { li, k }; setClamp(li, k, null); ev.preventDefault();
    }
  });
  document.addEventListener('focusin', ev => {
    const svg = ev.target;
    if (svg && svg.tagName === 'svg' && svg.dataset.li !== undefined) {
      const li = +svg.dataset.li;
      if (state.cursor[li] === undefined) state.cursor[li] = 0;
      if (!state.hover || state.hover.li !== li) { state.hover = { li, k: state.cursor[li] }; renderInspector(); }
    }
  });

  function copyMelody() {
    const sc = scale();
    const txt = state.lines.map(L => {
      if (state.mode === 'attested' && L.gIdx) return L.ref + '  ' + L.A.syls.map((s, i) => s.text + '(' + L.gIdx[i].map(n => (n < 0 ? '?' : sc.notes[n].n)).join('-') + ')').join(' ');
      if (!L.model || !L.melody) return L.ref + '  –';
      const bySyl = L.A.syls.map((s, i) => {
        const ns = L.model.slots.map((sl, k) => sl.syl === i ? sc.notes[L.melody[k]].n : null).filter(Boolean);
        const uniq = ns.length === 2 && ns[0] === ns[1] ? [ns[0]] : ns;
        return s.text + '(' + uniq.join('-') + ')';
      });
      return L.ref + '  ' + bySyl.join(' ');
    }).join('\n');
    const msg = $('#copy-msg');
    const done = ok => { msg.textContent = ok ? tr('copied') : tr('copyFail'); if (!ok) { const ta = $('#custom-text'); $('#custom-panel').open = true; ta.value = txt; ta.select(); } setTimeout(() => { msg.textContent = ''; }, 2500); };
    try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch (e) { done(false); }
  }

  function snapshot() {
    if (!hot || !hot.snapshot) return;
    try {
      hot.snapshot(() => ({
        lang: state.lang, preset: state.preset, scaleId: state.scaleId, customScaleText: state.customScaleText, params: state.params,
        mode: state.mode, tempo: state.tempo, pitchOffset: state.pitchOffset, lyre: state.lyre, interlude: state.interlude,
        lines: state.lines.map(L => ({ text: L.text, ref: L.ref, feet: L.feet, endChoice: L.endChoice, clamp: L.clamp, seed: L.seed }))
      }));
    } catch (e) { /* viewer without hot reload */ }
  }

  function start(data) {
    data = data || {};
    if (data.lines && data.lines.length) {
      Object.assign(state, { lang: data.lang || state.lang, preset: data.preset || 'il1', scaleId: data.scaleId || 'four', customScaleText: data.customScaleText || state.customScaleText,
        params: Object.assign({}, E.DEFAULTS, data.params || {}), mode: data.mode || 'likely', tempo: data.tempo || 210, pitchOffset: data.pitchOffset || 0,
        lyre: data.lyre !== false, interlude: data.interlude !== false });
      if (state.scaleId === 'custom') state.customScale = E.parseScale(state.customScaleText);
      const AP = attPiece();
      if (AP) loadPiece(AP);
      else {
        if (state.mode === 'attested') state.mode = 'likely';
        state.lines = data.lines.map(l => Object.assign({}, l));
        state.lines.forEach(analyze);
      }
    } else {
      const P = PRESETS.il1; loadLines(P.lines, P.ref, P.first);
    }
    refresh();
  }
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
})();

