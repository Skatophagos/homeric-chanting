# Singing Homer by the Accent

![Iliad 1.1 on the four- and seven-note scales: the probability of every note above each syllable, with the most likely melody drawn through it](homeric-chanting-card.png)

How might a Homeric verse have been sung, if the hexameter gives the rhythm and the word accents give the rises and falls? This page turns that idea into a probability model and shows, for every syllable, which notes of the lyre are possible, which are impossible, and how likely each one is. One self-contained web page, English / 中文.

**Live demo:** https://koprophagos.neocities.org/homeric-chanting

Open `index.html` in any browser to run it offline. No installation and no network access: scripts, data and fonts are all inside the file.

## What is inside

- **Scansion and accent units.** Each verse is scanned automatically (long and short syllables, synizesis, correption, mute + liquid) and cut into accent units: a word with its proclitics and enclitics. Any line can be typed in, and the feet can be forced by hand.
- **The four rules** of Danek & Hagel (1995) and Hagel (2021) tie neighbouring syllables together: no fall before the accent; a fall right after an acute or circumflex; no new rise after that fall; after a grave, no fall until the next accent. Each can be hard, soft or off. A circumflex may take a falling pair of notes.
- **Exact probabilities.** Because every rule links only neighbouring syllables, a verse is a chain: the page computes the probability of every note at every syllable (forward–backward), the most likely melody (Viterbi) and random improvisations from the same distribution. Click a cell to fix a note; everything else is recomputed under that condition. Playback with voice and lyre.
- **Two scales.** West's four-note phorminx (e f a d′) and a seven-note scale, which is a placeholder and can be replaced under Tuning.
- **Seven notated pieces** (Pöhlmann & West, *DAGM*): the two Delphic paeans of 128/7 BC (nos. 20, 21), the Seikilos song (23) and four hymns from the manuscripts (24, 25, 27, 28). Each is shown on its own scale with the notes as transcribed, editorial notes and lost notes marked, and every step checked against the four rules.
- **A step model learned from those pieces.** Each step from one syllable to the next is classed by where it stands relative to the accents (into the accent, leaving an acute, after a grave, into the next word…), and the model learns which way the melody moves in each case and, separately, how large the steps are. Under Rules → Model it can replace the hand-set rules for singing Homer.

## What the notated pieces show

Counting only notes that are actually attested (steps touching lost or editorial notes are left out):

| Rule | Steps | Agree | Level | Against |
|---|---|---|---|---|
| 1 · no fall before the accent | 279 | 270 | – | 9 |
| 2 · fall right after acute or circumflex | 260 | 196 | 53 | 11 |
| 3 · no new rise after the fall | 92 | 72 | – | 20 |
| 4 · grave: no fall until the next accent | 80 | 69 | – | 11 |
| Accent syllable is the highest in its unit | 332 | 323 | – | 9 |

- Dealing each line's attested notes out again in random order gives on average 279 steps against a rule (the melodies have 51) and 173 accent units peaking on the accent (the melodies 323); none of 1000 random orders does as well.
- Rule 3 is the weakest: after the accent the melody rises again inside the word in about one step in five.
- A step into a word that begins with its accent behaves like the approach to the accent inside a word (67% rise, 8% fall); other steps across a word boundary are close to even.
- Held out piece by piece, the learned model predicts the notes in 2.51 bits per note (5.7 choices), against 2.82 for melody alone and 2.65 for the four rules as soft constraints; the gain over melody alone is 0.31 bits per note (95% interval 0.25–0.38, resampling lines).

These are songs of the 2nd century BC to the 2nd century AD, not epic recitation. The learned model inherits their style, including the many repeated notes of the Delphic notation and of Mesomedes.

## Data

| Path | Contents |
|---|---|
| `data/lines.tsv` | DAGM 20, 21, 27, 28, transcribed line by line: one note group per syllable (`\|` between syllables), `-` for a lost or unreadable note, the editorial syllables (`sup`), synizesis (`syn`), note durations for Mesomedes, and a comment |
| `src/attested.js` | DAGM 23, 24, 25 (in the same form), the pitch table, the rule tallies, the chance baseline and the learned model |
| `data/dagm-syllables.csv`, `.json` | the same seven pieces as one row per syllable: notes, accent, position in the accent unit, step from the previous syllable, rule, verdict, context, editorial and lost notes (also downloadable from the page) |

How the transcriptions were made: from the staff transcriptions in *DAGM*, checked sign by sign against its diplomatic sign lines for which syllables carry a sign and where the gaps are. Alignment follows *DAGM*. On the Delphic stones a syllable without a sign repeats the previous note, and a doubled vowel carries two notes on one syllable. Marked editorial: notes supplied, emended or moved by editors, a sign at the edge of a gap whose syllable is an editor's choice, syllables added by the editor, and fills copied from other lines. Dotted (damaged but legible) signs count as attested. Left out as too fragmentary: 20.29–34, 21.30, 21.40. This is not a fresh reading of the stones or the manuscripts: check *DAGM* before citing a note.

## Build

`index.html` is generated. To change the page, edit `src/` or `data/` and run:

```
node data/make.js      # only after editing data/lines.tsv: writes src/data.js
node build.js          # writes index.html, with the fonts inlined
```

| Path | Contents |
|---|---|
| `src/template.html` | page and styles |
| `src/engine.js` | scansion, accent units, the chain model (forward–backward, Viterbi, sampling), the rule check for notated melodies and the learned step kernel |
| `src/app.js` | interface, drawing, playback, English and Chinese text |
| `src/data.js` | generated from `data/lines.tsv` |
| `fonts/` | subsets of GFS Didot, Gentium Book Plus, IBM Plex Sans and IBM Plex Mono (from Fontsource), with `OFL.txt` |
| `test/scansion.js` | scansion of Il. 1.1–7 and Od. 1.1–2 against known feet, and the model's sanity checks |
| `test/notated.js` | the numbers above: tallies, baseline, contexts, leave-one-piece-out comparison |
| `test/browser.py` | opens the built page in Chrome (Playwright) and goes through every passage, the downloads and the learned model |
| `tools/card.py` | draws `homeric-chanting-card.png` from the page |

`node test/scansion.js` and `node test/notated.js` need only Node.

## References

- West, Martin L. 1981. “The Singing of Homer and the Modes of Early Greek Music.” *Journal of Hellenic Studies* 101: 113–29. https://www.jstor.org/stable/629848
- Danek, Georg, and Stefan Hagel. 1995. “Homer-Singen.” *Wiener Humanistische Blätter* 37: 5–20.
- Danek, Georg, and Stefan Hagel. 1999. “Das Geheimnis der Lieder Homers – mit dem Computer entschlüsselt.” *Kremser Humanistische Blätter* 3: 47–55.
- Hagel, Stefan. 2021. “Singing Ancient Greek.” In Philip S. Peek, *Ancient Greek I: A 21st Century Approach*, 53–57. Cambridge: Open Book Publishers. https://doi.org/10.11647/OBP.0264.07
- Pöhlmann, Egert, and Martin L. West. 2001. *Documents of Ancient Greek Music: The Extant Melodies and Fragments*. Oxford: Oxford University Press. Nos. 19–21, 23–25, 27–28.
- Cosgrove, Charles H., and Mary C. Meyer. 2006. “Melody and Word Accent Relationships in Ancient Greek Musical Documents: The Pitch Height Rule.” *Journal of Hellenic Studies* 126: 66–81.
- Gunkel, Dieter. 2021. “Musical Evidence for Low Boundary Tones in Ancient Greek.” *CHS Research Bulletin* 9. https://research-bulletin.chs.harvard.edu/?p=13463

## Citing

See `CITATION.cff` (GitHub shows it as “Cite this repository”).

## Licence

Code: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `fonts/OFL.txt`). The transcriptions record only the ancient texts and the note values read from *DAGM*; nothing else from the book is reproduced.

Built with the help of Claude (Anthropic).

---

### 中文簡介

依重音唱荷馬：如果六音步給出節奏、詞重音給出升降，荷馬詩行可能怎麼唱？本頁把這個想法做成概率模型，逐個音節算出里拉琴上哪些音可能、哪些不可能、各有多大機率，並可求出最可能的旋律、隨機即興和播放。音階有 West 的四音與暫代的七音兩種。另收七首有譜的曲子（DAGM 20、21、23、24、25、27、28），逐個銜接檢驗 Danek & Hagel 的四條規則，只計原譜實有的音；也可以改用從這些曲子學出來的模型來唱荷馬。`index.html` 是單一檔案，下載後用瀏覽器開啟即可，不需要網路，也可以直接放上 Neocities 等靜態網站。
