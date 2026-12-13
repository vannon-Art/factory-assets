# Store-Audit — `factory-assets`

Stand: 2026-12-13. Geprüft: `vannon-Art/factory-assets` @ `main` nach dem Rebase auf `fdeb28b` (inkl. der 51 Bilder, die während des Audits auf `main` landeten). Vertragsquelle: `vannon-Art/Webkit-Factory` @ `c4625f9` plus der Store-eigene Vertrag in `MANIFEST.json` / `scripts/lib/matrix.mjs`. Kein Bild wurde erzeugt. Keine Datei wurde gelöscht.

## 0. Urteil

Der Store ist in besserem Zustand als sein Ruf und in schlechterem als sein Eingangsdokument.

- **569 Bilder, 671 getrackte Dateien, 0 doppelte Hashes.** 578 Index-Einträge für 578 Dateien in 8 Familien, 0 verwaiste Einträge.
- **`index/assets.json` war eine Lüge und ist repariert.** Committet lagen 12 Assets aus 1 Familie; jetzt stehen 578 aus 8 Familien drin, und `MANIFEST.json` sagt dasselbe.
- **Von 569 Bildern sind 406 `keep`, 16 `regenerate`, 147 `drop`.** 138 der `drop` sind `tpl-*`-Derivate, 9 sind Duplikate oder falscher Inhalt.
- **Der Vertrag hat 12 Slots (4 Figuren × 3), der Store hat 344 Cutouts.** 208 Dateien passen in keinen Slot und stehen als Notiz in `inbox/sorting-notes.md`, markiert mit `status: drop`.
- **Kein Runtime-Code liest den Store.** Webkit-Factory zeichnet 12 Cutout-Kopien aus `assets/chapter01/v2/cast/cutouts/`; 332 der 344 Store-Cutouts haben null Verbraucher.
- **Die zweite Charge ist besser als die erste.** Die 25 neuen Cutouts haben 0,0 % weißen Saum und keine abgeschnittenen Füße; die 12 offiziellen Varianten haben 11 von 12 einen Saum über 10 %.

## 1. Methode

Sechs Sub-Agenten, je ein Auftrag, parallel; Zusammenführung hier. Die Bilder wurden **angesehen**, nicht geraten: 37 Kontaktbögen (5×4 Zellen à 250×320 px, Schachbrett = Transparenz, Zellennummer als Segmentziffer) mit `sharp` gebaut, jede Zelle einer Datei zugeordnet. Zusätzlich Pixelmetriken (Alpha-Anteil, Ecken-Alpha, Bright-Edge-Anteil, Weißanteil) als Beleg, nie als Ersatz für den Blick.

| Agent | Auftrag | Ergebnis |
|---|---|---|
| Inventar | jede Datei: Pfad, Größe, Maße, Alpha, Index, Hash | 671 Dateien, 569 Bilder, 0 Hash-Duplikate |
| Qualität A | 83 Cutouts (lhytaria, lillith, shinon) | 73 keep / 6 regenerate / 4 drop |
| Qualität B | 436 Bilder (vannon, vex, morrow, tpl, backgrounds, fx, extras, props, references, inbox) | 283 keep / 10 regenerate / 142 drop |
| Sortierung | jede Datei in einen Contract-Slot | 12 / 99 / 237 / 208 nach R1–R4, kein Abbruch |
| Prüfung | `assets:index`, `assets:check`, `assets:cast`, `npm test` | alle exit 0, plus Fehlerprobe |
| Verbraucher | was Webkit-Factory wirklich zieht | 12 von 344 Cutouts, alles über Repo-Kopien |

Nach dem Rebase kam eine zweite Charge von 51 Bildern dazu, die während des Audits auf `main` gepusht wurde. Sie wurde in einem zweiten Durchgang am Kontaktbogen beurteilt und in Mapping, Index und Bericht nachgezogen.

## 2. Inventar

| Ordner | Dateien | Bilder | Bytes | Maße | Alpha |
|---|---:|---:|---:|---|---:|
| `cutouts/` | 344 | 344 | 100.68 MiB | 159 Größen, `106x400` … `890x1148` | 344/344 |
| `backgrounds/` | 28 | 28 | 6.52 MiB | `832x1248`, `880x1184` | 0/28 |
| `props/` | 3 | 3 | 0.47 MiB | `306x975`, `595x668`, `625x412` | 3/3 |
| `fx/` | 16 | 16 | 1.67 MiB | `1024x1024`, `550x740` | 16/16 |
| `palettes/` | 1 | 0 | 0.00 MiB |  | 0/0 |
| `fonts/` | 8 | 0 | 0.83 MiB |  | 0/0 |
| `references/` | 170 | 169 | 35.93 MiB | 4 Größen, `1024x1024` … `994x1608` | 0/169 |
| `extras/` | 8 | 8 | 4.24 MiB | 8 Größen, `307x1161` … `744x1072` | 8/8 |
| `cast/` | 6 | 0 | 0.19 MiB |  | 0/0 |
| `locks/` | 13 | 0 | 0.01 MiB |  | 0/0 |
| `licenses/` | 8 | 0 | 0.02 MiB |  | 0/0 |
| `inbox/` | 3 | 1 | 0.21 MiB | `1392x752` | 0/1 |
| **Summe** | **608** | **569** | **150.79 MiB** | | |

- Getrackt: 671 Dateien (`git ls-files`). Die 569 Bilder verteilen sich auf 568 Dateien in Familien + 1 in `inbox/`.
- Index: 578 Einträge in 8 Familien-Indizes, 578 Dateien auf dem Disk, **0 Einträge ohne Datei, 0 Dateien ohne Eintrag** — einzige Ausnahme: `inbox/workshop-desk-wide.jpg` (bewusst unindiziert, weil `inbox/` keine Familie ist; laut `AGENTS.md` hätte sie im selben Commit einsortiert werden müssen).
- Hash-Duplikate: **0** (`sha256sum` über alle Familien, `uniq -d` = 0 Zeilen). Die 192 `tpl-*` sind verschiedene Renders, keine Kopien; `MANIFEST.duplicates.bySha256` ist ebenfalls leer.
- Nicht-Bilder: 8 TTF, 6 Cast-Packs, 13 Locks, 8 Lizenztexte, 9 Index-/Doku-Dateien, 1 Palette-JSON, `references/sources.json`, die Audit-Notiz in `inbox/`.

## 3. Qualität — Urteil pro Datei

Kriterien: Freisteller sauber (kein Saum, kein Loch, keine verschmolzenen Finger, kein eingebackener Hintergrund), Figur vollständig, kein Text im Bild, Stil passt zum Kanon (`referenceLock` in `cast.json`), keine Doppelung mit einer besseren Datei. `regenerate` nur, wenn ein neuer Render es löst; `drop` nur bei Duplikat oder falschem Inhalt.

| Familie | Bilder | keep | regenerate | drop |
|---|---:|---:|---:|---:|
| `cutouts/` | 344 | 189 | 8 | 147 |
| `references/` | 169 | 169 | 0 | 0 |
| `backgrounds/` | 28 | 23 | 5 | 0 |
| `fx/` | 16 | 16 | 0 | 0 |
| `extras/` | 8 | 6 | 2 | 0 |
| `props/` | 3 | 3 | 0 | 0 |
| `inbox/` | 1 | 0 | 1 | 0 |

**Summe: 406 keep, 16 regenerate, 147 drop** (569 Bilder). Die vollständige Tabelle mit Begründung steht in §3.3, maschinenlesbar in `docs/store-quality.json`.

### 3.1 Belegte Defekte

| Defekt | Beleg (gemessen) | Dateien |
|---|---|---|
| Füße von der Unterkante geschnitten | unterste Pixelzeile 13–41 % opak; Kontrolle `vannon-stand-wary` 0,0 % | `lhytaria-stand-challenged`, `lhytaria-stand-embarrassed`, `lillith-stand-challenged`, `lillith-stand-embarrassed`, `shinon-stand-embarrassed`, `shinon-stand-challenged-orange` → **regenerate** |
| Weißer Saum in den offiziellen Slots | Anteil halbtransparenter Pixel über Luma 225: **11 von 12** offiziellen Varianten über 10 % (`shinon-close-concerned` 31,0 %, `vannon-desk-guarded` 25,9 %, `lillith-close-amused` 25,8 %, `shinon-terminal-neutral` 25,5 %, `lillith-challenge` 25,3 %, `shinon-command` 24,2 %, `lhytaria-arms-crossed` 22,1 %, `lhytaria-edit-focused` 21,1 %, `lillith-lean-smirk` 19,3 %, `vannon-stand-wary` 15,8 %, `vannon-close-defensive` 13,8 %; Ausnahme `lhytaria-close-skeptical` 0,0 %) | **keep**, weil der Matte-Finish-Pass im Verbraucher der Fix ist, nicht ein neuer Render |
| Saum in der zweiten Charge: **nicht vorhanden** | 25 neue Cutouts, Bright-Edge **0,0 %** in jeder Datei, unterste Pixelzeile 0 % opak (Vollfiguren) | → **keep**; der Fehler ist Altlast der ersten 12, nicht des Verfahrens |
| `tpl-*`-Close-Crops sind Streifen, keine Büsten | 96 Dateien, Breite **83–254 px**, Median **159 px**, Höhe 400 px → bei 1080er Ausgabe bis 13× Upscale | alle `tpl-*-close-*` → **drop** |
| Eingebackene Fläche in der Platte | `stairwell-night.jpg`: **79 855** reinweiße Pixel in den linken 64 Spalten (linke Kante ist eine weiße Wand); `workshop-night.jpg`: **10 541** weiße Pixel in den oberen 20 Zeilen | 2 Plates → **regenerate** |
| Hand verschmolzen | `vex-close-defensive`: Ring- und Kleinfinger bei 100 % eine Fläche — die Pose ist die Hand | → **regenerate** |
| Textur in die Hose gebacken | `vannon-stand-neutral`: Karo-/Circuit-Muster und Neon-Blau auf glattem Braun | → **regenerate** |
| Farbvariante als eigene Datei | `shinon-stand-neutral-green`, `-shocked-green`, `-embarrassed-green`: gleiche Pose, Alpha-IoU 84–89 %, grüner Stich | → **drop**, 9 mit `supersededBy` auf die bessere Datei |
| Framing frisst die Pose | `vannon-sit-close-front.png` (832 × 1209, unterste Zeile 100 % opak): eine sitzende Pose als Brustbild — das Sitzen ist nicht zu sehen | **keep** (Datei ist sauber), aber als Slot-Nachweis wertlos |
| Figur im „Hintergrund“ | `vannon-desk-night`, `vannon-street-night` zeigen Vannon | **keep** (als POV-/Requisitenplatte nutzbar, als leerer Hintergrund nicht — Lücke G-bg-figure) |
| Zweckfremde Kamera | `-tq` (Dreiviertel) existiert 3× im Store statt 1×, hat aber kein Vertragsfeld | siehe G-angle |

### 3.2 Widerspruch zwischen Store-Markierung und Audit-Urteil

Drei Dateien tragen im Index `regenerate`, das Audit sagt `keep`: `cutouts/shinon-close-concerned.png`, `cutouts/shinon-close-skeptical.png`, `cutouts/vannon-walk-neutral.png`. Grund ist der weiße Saum bzw. eine frühere Handmarkierung. Das Audit überschreibt keine strengere Markierung nach unten; die Dateien bleiben `regenerate`. Deshalb steht im Index `regenerate: 18`, im Audit-Urteil `regenerate: 16`.

### 3.3 Urteil pro Bild

<details>
<summary>569 Zeilen — Pfad, Maße, Urteil, Contract-Ziel, Begründung</summary>

| Datei | Maße | Urteil | Ziel | Begründung |
|---|---|---|---|---|
| `backgrounds/backstreet-clear-night.jpg` | 832x1248 | keep | background:backstreet | clean alley plate, no figure, no text |
| `backgrounds/backstreet-dawn.jpg` | 832x1248 | keep | background:backstreet | clean, same alley as clear-night |
| `backgrounds/backstreet-fog-night.jpg` | 832x1248 | keep | background:backstreet | clean, fog reads |
| `backgrounds/backstreet-night.jpg` | 880x1184 | keep | background:backstreet | legacy alley, already `supersededBy` backstreet-rain-night-front — keep the file, it is the Webkit-Factory master |
| `backgrounds/backstreet-rain-night-back.jpg` | 832x1248 | keep | background:backstreet | usable view; drifts from the other three views (model edit, not a measured turnaround — the index says so) |
| `backgrounds/backstreet-rain-night-front-damaged.png` | 832x1248 | keep | background:backstreet | damaged backstreet plate (832x1248, no alpha, no figure): the only state variant of the alley in the store; as a plate it reads, as a "background" it needs a state field (gap G-bg-state) |
| `backgrounds/backstreet-rain-night-front.jpg` | 832x1248 | keep | background:backstreet | master of the rain set; cleanest of the four |
| `backgrounds/backstreet-rain-night-left.jpg` | 832x1248 | keep | background:backstreet | usable view, scenery drift vs. front |
| `backgrounds/backstreet-rain-night-right.jpg` | 832x1248 | keep | background:backstreet | usable view, scenery drift vs. front |
| `backgrounds/city-street-night-legacy.jpg` | 880x1184 | keep | background:city-street | different street than city-street-night; `supersededBy` already set, content clean |
| `backgrounds/city-street-night.jpg` | 832x1248 | keep | background:city-street | clean wide street, cars, no figure |
| `backgrounds/corridor-lobby-night.jpg` | 832x1248 | keep | background:corridor-lobby | clean interior |
| `backgrounds/delivery-robot-rain.jpg` | 880x1184 | keep | background:delivery-robot | clean, robot in frame is diegetic set-dressing |
| `backgrounds/door-alley-night.jpg` | 832x1248 | keep | background:door-alley | clean |
| `backgrounds/robot-rain-night.jpg` | 832x1248 | keep | background:robot-rain | clean alley with robot arm |
| `backgrounds/rooftop-night-dusk-legacy.jpg` | 832x1248 | keep | background:rooftop-night | dusk variant, `supersededBy` set, clean |
| `backgrounds/rooftop-night.jpg` | 832x1248 | keep | background:rooftop-night | clean night rooftop |
| `backgrounds/server-room-night.jpg` | 832x1248 | keep | background:server-room | clean rack corridor |
| `backgrounds/server-room-rack.jpg` | 880x1184 | keep | background:server-room | single rack, clean |
| `backgrounds/service-door-night.jpg` | 880x1184 | keep | background:service-door | the white rectangle is a taped paper note and the Korean neon sign is diegetic; usable, but there is no clean caption area on the door |
| `backgrounds/stairwell-night-legacy.jpg` | 880x1184 | regenerate | background:stairwell | already marked; visibly soft/upscaled |
| `backgrounds/stairwell-night.jpg` | 832x1248 | regenerate | background:stairwell | a 64 px wide pure-white column runs down the left edge (measured `leftWhiteCols 64`); baked frame, shows as a white bar in any full-bleed use |
| `backgrounds/vannon-desk-night-v2.jpg` | 832x1248 | keep | background:vannon-desk | clean plate, no figure |
| `backgrounds/vannon-desk-night.jpg` | 880x1184 | regenerate | background:vannon-desk | contains a seated character — a character shot, not a plate; already marked |
| `backgrounds/vannon-street-night.jpg` | 880x1184 | regenerate | background:vannon-street | contains a standing character with headphones — not a plate; already marked |
| `backgrounds/window-apartment-night.jpg` | 832x1248 | keep | background:window-apartment | clean bedroom/window plate |
| `backgrounds/workshop-desk-close.jpg` | 880x1184 | keep | background:workshop | clean desk plate; no white border (measured 0 / 0) |
| `backgrounds/workshop-night.jpg` | 832x1248 | regenerate | background:workshop | baked white frame: 14 white rows at the top and 13 white columns at the left edge (measured) |
| `cutouts/lhytaria-arms-crossed.png` | 377x1175 | keep | slot:lhytaria:action | Official action slot; figure complete, cel style matches lhytaria; measured white fringe 21.7% of semi pixels (fixed by the consumer matte-finish pass, not by a new render). |
| `cutouts/lhytaria-challenge-full-front.png` | 362x1148 | keep | cast:lhytaria:action | new full-body render (362x1148), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-close-afraid.png` | 832x1194 | keep | cast:lhytaria:dialogue | Clean bust, wide eyes and raised brows read afraid; zero fringe, zero neutral residue. |
| `cutouts/lhytaria-close-challenged.png` | 824x1196 | keep | cast:lhytaria:dialogue | Clean bust, lowered brows; bust bleeds off the bottom on purpose (cornerRule bleed). |
| `cutouts/lhytaria-close-concerned.png` | 832x1181 | keep | cast:lhytaria:dialogue | Clean bust, soft brows; distinct from close-afraid by mouth and eye tension. |
| `cutouts/lhytaria-close-defensive-tq.png` | 778x1230 | keep | cast:lhytaria:dialogue | Only 3/4 view in the whole store; clean cutout, but the `-tq` token has no contract field (see report). |
| `cutouts/lhytaria-close-desk-focused.png` | 832x1187 | keep | cast:lhytaria:dialogue | Clean, but the desk top is baked into the alpha; usable only at a desk scene. |
| `cutouts/lhytaria-close-desk-neutral.png` | 832x1179 | keep | cast:lhytaria:dialogue | Clean desk bust; same baked-desk limit as the other close-desk files. |
| `cutouts/lhytaria-close-desk-wary-v2.png` | 832x1165 | keep | cast:lhytaria:dialogue | Better of the two wary desk renders: 3/4 glance, sharper face edge, no cast. |
| `cutouts/lhytaria-close-desk-wary.png` | 832x1155 | keep | cast:lhytaria:dialogue | Different render of the same slot as -v2, not a duplicate (alpha IoU 87.2%); frontal with hand on desk. |
| `cutouts/lhytaria-close-focused.png` | 832x1182 | keep | cast:lhytaria:dialogue | Clean bust, neutral mouth, eyes on camera. |
| `cutouts/lhytaria-close-hero-heroic.png` | 832x1210 | keep | cast:lhytaria:dialogue | Clean bust, chin up; heroic read comes from the brow, not from a new costume. |
| `cutouts/lhytaria-close-neutral.png` | 832x1158 | keep | cast:lhytaria:dialogue | Clean bust; near-identical face shape to close-focused (alpha IoU 97.3%) but a different render. |
| `cutouts/lhytaria-close-shocked.png` | 832x1183 | keep | cast:lhytaria:dialogue | Clean bust, open mouth; the strongest mouth shape in this family. |
| `cutouts/lhytaria-close-skeptical.png` | 832x1101 | keep | slot:lhytaria:dialogue | Official dialogue slot; clean, measured fringe 0.0% (the new renders were cut with a better matte than the 12 official ones). |
| `cutouts/lhytaria-close-wary.png` | 832x1197 | keep | cast:lhytaria:dialogue | Clean bust, side glance. |
| `cutouts/lhytaria-command-full-front.png` | 377x1167 | keep | cast:lhytaria:action | new full-body render (377x1167), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-edit-focused.png` | 567x1170 | keep | slot:lhytaria:establishing | Official establishing slot; figure complete; measured fringe 20.7% (matte-finish handles it). |
| `cutouts/lhytaria-guard-full-front.png` | 391x1127 | keep | cast:lhytaria:action | new full-body render (391x1127), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-hero-heroic.png` | 529x1164 | keep | cast:lhytaria:action | Full body, coat flare, clean silhouette; distinct pose from close-hero-heroic. |
| `cutouts/lhytaria-lean-full-front.png` | 379x1133 | keep | cast:lhytaria:action | new full-body render (379x1133), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-sit-focused.png` | 458x1168 | keep | cast:lhytaria:establishing | Clean, but a steel chair is baked into the cutout; no hand anchor exists, so the chair cannot be replaced at compose time. |
| `cutouts/lhytaria-stand-afraid.png` | 496x1170 | keep | cast:lhytaria:action | Full body with feet inside the frame; hands readable. |
| `cutouts/lhytaria-stand-angry.png` | 417x1199 | keep | cast:lhytaria:action | Full body, feet in frame, clean edge. |
| `cutouts/lhytaria-stand-challenged.png` | 711x1216 | regenerate | cast:lhytaria:action | Feet are cut by the bottom edge (bottom row 17.7% opaque, 0 px padding); the figure is incomplete. |
| `cutouts/lhytaria-stand-embarrassed.png` | 431x1216 | regenerate | cast:lhytaria:action | Legs run out of the bottom edge (43.4% opaque bottom row, 0 px padding); no feet. |
| `cutouts/lhytaria-stand-full-back.png` | 295x1124 | keep | cast:lhytaria:action | new full-body render (295x1124), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-stand-full-profile.png` | 239x1147 | keep | cast:lhytaria:action | new full-body render (239x1147), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-stand-full-three-quarter.png` | 340x1137 | keep | cast:lhytaria:action | new full-body render (340x1137), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-stand-neutral.png` | 327x1190 | keep | cast:lhytaria:action | Full body with both shoes inside the frame; the reference full-body for this character. |
| `cutouts/lhytaria-stand-shocked.png` | 391x1168 | keep | cast:lhytaria:action | Full body, one shoe partly touching the bottom edge (below the 5% threshold); readable. |
| `cutouts/lhytaria-walk-full-front-v2.png` | 461x1144 | keep | cast:lhytaria:action | new full-body render (461x1144), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lhytaria-walk-full-front.png` | 363x1151 | drop | cast:lhytaria:action | second render of the same slot; MANIFEST.duplicates names cutouts/lhytaria-walk-full-front-v2.png the winner |
| `cutouts/lillith-arms-crossed-full-front.png` | 325x1155 | keep | cast:lillith:action | new full-body render (325x1155), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lillith-challenge.png` | 681x1142 | keep | slot:lillith:action | Official action slot; measured fringe 24.49% of semi pixels, which reproduces the repo figure of 24.5% in docs/post-polish-perspectives.md exactly. |
| `cutouts/lillith-close-amused.png` | 876x1206 | keep | slot:lillith:dialogue | Official dialogue slot; clean geometry, fringe 25.1% (matte-finish target). |
| `cutouts/lillith-close-angry.png` | 832x1196 | keep | cast:lillith:dialogue | Clean bust, hard brows; no fringe. |
| `cutouts/lillith-close-challenged.png` | 832x1215 | keep | cast:lillith:dialogue | Clean bust, chin down; distinct from close-angry. |
| `cutouts/lillith-close-defensive.png` | 832x1214 | keep | cast:lillith:dialogue | Clean bust, shoulders up. |
| `cutouts/lillith-close-desk-focused.png` | 832x1182 | keep | cast:lillith:dialogue | Clean desk bust; desk baked into alpha. |
| `cutouts/lillith-close-desk-neutral.png` | 832x1210 | keep | cast:lillith:dialogue | Clean desk bust; desk baked into alpha. |
| `cutouts/lillith-close-desk-wary-v2.png` | 832x1187 | keep | cast:lillith:dialogue | Sharper of the two desk-wary renders, no cast. |
| `cutouts/lillith-close-desk-wary.png` | 832x1167 | keep | cast:lillith:dialogue | Separate render from -v2 (alpha IoU 83.7%), keeps the same desk; usable. |
| `cutouts/lillith-close-focused.png` | 832x1204 | keep | cast:lillith:dialogue | Clean bust; face close to close-skeptical but a different render. |
| `cutouts/lillith-close-hero-heroic.png` | 832x1184 | keep | cast:lillith:dialogue | Clean bust, chin up; chain and coat closure match the reference lock. |
| `cutouts/lillith-close-neutral.png` | 832x1202 | keep | cast:lillith:dialogue | Clean bust, the plain dialogue neutral. |
| `cutouts/lillith-close-skeptical.png` | 832x1198 | keep | cast:lillith:dialogue | Clean bust, one brow up. |
| `cutouts/lillith-close-wary.png` | 832x1196 | keep | cast:lillith:dialogue | Clean bust, side glance. |
| `cutouts/lillith-command-full-front.png` | 335x1145 | keep | cast:lillith:action | new full-body render (335x1145), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lillith-guard-defensive.png` | 485x1197 | keep | cast:lillith:action | Full body, coat open, feet visible; clean edge. |
| `cutouts/lillith-hero-heroic.png` | 687x1192 | keep | cast:lillith:action | Full body, arms out; silhouette still reads at 250 px. |
| `cutouts/lillith-lean-amused-v2.png` | 556x1215 | keep | cast:lillith:establishing | Clean lean against nothing; the figure is isolated and reusable. |
| `cutouts/lillith-lean-amused.png` | 715x1248 | drop | cast:lillith:establishing | A grey wall is baked into the alpha as part of the cutout, and the clean v2 of the same pose exists; supersededBy lillith-lean-amused-v2.png. File stays on disk. |
| `cutouts/lillith-lean-smirk.png` | 408x1168 | keep | slot:lillith:establishing | Official establishing slot; fringe 18.7%; the crossed-arm silhouette survives at full body. |
| `cutouts/lillith-sit-full-front.png` | 406x1071 | keep | cast:lillith:establishing | new full-body render (406x1071), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lillith-stand-afraid.png` | 482x1186 | keep | cast:lillith:action | Full body, feet in frame. |
| `cutouts/lillith-stand-angry.png` | 500x1175 | keep | cast:lillith:action | Full body, feet in frame; clean. |
| `cutouts/lillith-stand-challenged.png` | 754x1186 | regenerate | cast:lillith:action | Legs cut by the bottom edge (13.4% opaque bottom row, 0 px padding). |
| `cutouts/lillith-stand-embarrassed.png` | 453x1185 | regenerate | cast:lillith:action | Legs cut by the bottom edge (34.2% opaque bottom row, 0 px padding). |
| `cutouts/lillith-stand-full-three-quarter.png` | 313x1157 | keep | cast:lillith:action | new full-body render (313x1157), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/lillith-stand-neutral.png` | 387x1167 | keep | cast:lillith:action | Full body with both boots in frame; the reference neutral. |
| `cutouts/lillith-stand-shocked.png` | 476x1161 | keep | cast:lillith:action | Full body, feet in frame; mouth shape readable. |
| `cutouts/lillith-walk-focused.png` | 651x1170 | keep | cast:lillith:action | Full body, walking stride; one frame of a cycle that has no loop (F9), still a valid single pose. |
| `cutouts/lillith-walk-neutral.png` | 392x1167 | keep | cast:lillith:action | Second walk state; pose differs from walk-focused, so not a duplicate. |
| `cutouts/morrow-stand-tense.png` | 478x1159 | keep | inbox | single file for a store-only character, no contract entry; content is clean, alpha closed |
| `cutouts/shinon-arms-crossed-full-front.png` | 263x1150 | keep | cast:shinon:action | new full-body render (263x1150), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-close-arms-crossed-focused.png` | 778x1228 | keep | cast:shinon:dialogue | Arms crossed inside a close framing, fingers separate and readable at 1:1 — the best hand geometry in this family. |
| `cutouts/shinon-close-challenged.png` | 832x1248 | keep | cast:shinon:dialogue | Clean bust, smirk; no fringe. |
| `cutouts/shinon-close-concerned-v2.png` | 832x1211 | keep | cast:shinon:dialogue | Face reads angry (brows down, mouth flat), not concerned; the cutout itself is clean; better edge than close-concerned. |
| `cutouts/shinon-close-concerned.png` | 846x1190 | keep | slot:shinon:dialogue | Official dialogue slot; highest fringe in the whole set at 30.7% of semi pixels — the strongest case for the matte-finish pass. |
| `cutouts/shinon-close-desk-focused.png` | 832x1196 | keep | cast:shinon:dialogue | Clean desk bust; desk baked into alpha. |
| `cutouts/shinon-close-desk-neutral.png` | 832x1183 | keep | cast:shinon:dialogue | Clean desk bust; desk baked into alpha. |
| `cutouts/shinon-close-desk-wary-v2.png` | 832x1132 | keep | cast:shinon:dialogue | Clean; the grey bar at the right cell edge in the contact sheet is the baked desk, not a matte error (checked at 1:1). |
| `cutouts/shinon-close-desk-wary.png` | 832x1193 | keep | cast:shinon:dialogue | Separate render from -v2 (alpha IoU 75.9%); same desk limit. |
| `cutouts/shinon-close-focused-red.png` | 832x1236 | keep | cast:shinon:dialogue | Clean bust with a red key light baked in; no neutral sibling exists for this emotion, so it is the only version. |
| `cutouts/shinon-close-hero-heroic.png` | 832x1228 | keep | cast:shinon:dialogue | Clean bust, chin up. |
| `cutouts/shinon-close-neutral-red.png` | 832x1222 | keep | cast:shinon:dialogue | Clean bust with red key; the only neutral close for shinon. |
| `cutouts/shinon-close-skeptical-v2.png` | 832x1220 | keep | cast:shinon:dialogue | Sharper of the two skeptical renders (alpha IoU 95.1%), no cast. |
| `cutouts/shinon-close-skeptical.png` | 832x1248 | keep | cast:shinon:dialogue | Separate render, softer edge; usable. |
| `cutouts/shinon-close-wary-red.png` | 832x1215 | keep | cast:shinon:dialogue | Clean bust with red key; only wary close. |
| `cutouts/shinon-command-focused.png` | 384x1193 | keep | cast:shinon:action | Full body, arm raised, feet in frame; clean. |
| `cutouts/shinon-command.png` | 426x1172 | keep | slot:shinon:action | Official action slot; full body pointing up; fringe 23.5%. |
| `cutouts/shinon-guard-wary.png` | 342x1181 | keep | cast:shinon:action | Full body guard stance, feet in frame. |
| `cutouts/shinon-hero-heroic.png` | 671x1208 | keep | cast:shinon:action | Full body with cape flare; clean silhouette. |
| `cutouts/shinon-lean-full-front.png` | 311x1139 | keep | cast:shinon:action | new full-body render (311x1139), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-sit-full-front.png` | 325x1130 | keep | cast:shinon:establishing | new full-body render (325x1130), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-stand-afraid-green.png` | 515x1172 | keep | cast:shinon:action | Green key baked in, but the pose differs from stand-afraid (alpha IoU 49.2%) — a second afraid pose, not a duplicate. |
| `cutouts/shinon-stand-afraid.png` | 313x1176 | keep | cast:shinon:action | Full body, hands up at the chest; feet in frame. |
| `cutouts/shinon-stand-angry.png` | 367x1182 | keep | cast:shinon:action | Full body, fists down; clean. |
| `cutouts/shinon-stand-challenged-orange.png` | 732x1220 | regenerate | cast:shinon:action | Feet cut by the bottom edge (14.2% opaque bottom row, 0 px padding); also the only challenged stand, so it cannot be dropped. |
| `cutouts/shinon-stand-challenged-red.png` | 698x1207 | keep | cast:shinon:action | Full body with red key light; separate render from the orange one (alpha IoU 64.3%), feet in frame. |
| `cutouts/shinon-stand-embarrassed-green.png` | 403x1213 | drop | cast:shinon:action | Same pose as shinon-stand-embarrassed.png (alpha IoU 83.8%) with a green cast and the feet cut; the neutral file is the better copy. supersededBy shinon-stand-embarrassed.png. |
| `cutouts/shinon-stand-embarrassed.png` | 417x1221 | regenerate | cast:shinon:action | Blush and hand at the chest read well, but the legs run out of the bottom edge (36.5% opaque bottom row, 0 px padding). |
| `cutouts/shinon-stand-full-back.png` | 304x1138 | keep | cast:shinon:action | new full-body render (304x1138), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-stand-full-profile.png` | 219x1096 | keep | cast:shinon:action | new full-body render (219x1096), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-stand-full-three-quarter.png` | 270x1148 | keep | cast:shinon:action | new full-body render (270x1148), bright-edge 0.0 %, feet inside the frame, real camera angle |
| `cutouts/shinon-stand-neutral-green.png` | 317x1172 | drop | cast:shinon:action | Same pose as shinon-stand-neutral.png (alpha IoU 88.7%), green cast, no contract axis for colour. supersededBy shinon-stand-neutral.png. |
| `cutouts/shinon-stand-neutral.png` | 351x1209 | keep | cast:shinon:action | Full body, both boots in frame; reference neutral. |
| `cutouts/shinon-stand-shocked-green.png` | 379x1189 | drop | cast:shinon:action | Same pose as shinon-stand-shocked.png (alpha IoU 87.4%), green cast. supersededBy shinon-stand-shocked.png. |
| `cutouts/shinon-stand-shocked.png` | 380x1177 | keep | cast:shinon:action | Full body, open mouth; feet in frame. |
| `cutouts/shinon-terminal-neutral.png` | 289x1151 | keep | slot:shinon:establishing | Official establishing slot; the pose is standing with clasped hands, not sitting at a terminal — the id promises a set the picture does not show. Fringe 24.7%. |
| `cutouts/shinon-walk-neutral.png` | 357x1192 | keep | cast:shinon:action | Full body walking; one state of an unlooped cycle. |
| `cutouts/shinon-walk-wary.png` | 455x1202 | keep | cast:shinon:action | Second walk state, different stride from walk-neutral. |
| `cutouts/tpl-lhytaria-critical-standard-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-standard-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-standard-full-a.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` |
| `cutouts/tpl-lhytaria-critical-standard-full-b.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-critical-strong-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-strong-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-strong-full-a.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` |
| `cutouts/tpl-lhytaria-critical-strong-full-b.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-critical-subtle-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-subtle-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-arms-crossed.png |
| `cutouts/tpl-lhytaria-critical-subtle-full-a.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` |
| `cutouts/tpl-lhytaria-critical-subtle-full-b.png` | 205x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-arms-crossed.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-standard-close-a.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-standard-close-b.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-standard-full-a.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-standard-full-b.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-strong-close-a.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-strong-close-b.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-strong-full-a.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-strong-full-b.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-subtle-close-a.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-subtle-close-b.png` | 159x400 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-focused-subtle-full-a.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` |
| `cutouts/tpl-lhytaria-focused-subtle-full-b.png` | 310x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-edit-focused.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-neutral-derived-standard-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-standard-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-standard-full-a.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-neutral-derived-standard-full-b.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-neutral-derived-strong-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-strong-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-strong-full-a.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-neutral-derived-strong-full-b.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-close-a.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-close-b.png` | 106x400 | drop | inbox | R2 opaque crop, backdrop baked in |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-full-a.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-full-b.png` | 205x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lhytaria-skeptical-standard-close-a.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-standard-close-b.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-standard-full-a.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` |
| `cutouts/tpl-lhytaria-skeptical-standard-full-b.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-skeptical-strong-close-a.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-strong-close-b.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-strong-full-a.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` |
| `cutouts/tpl-lhytaria-skeptical-strong-full-b.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` + R3 mirrored |
| `cutouts/tpl-lhytaria-skeptical-subtle-close-a.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-subtle-close-b.png` | 251x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lhytaria-close-skeptical.png |
| `cutouts/tpl-lhytaria-skeptical-subtle-full-a.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` |
| `cutouts/tpl-lhytaria-skeptical-subtle-full-b.png` | 489x640 | drop | inbox | R1 derivative of `cutouts/lhytaria-close-skeptical.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-standard-close-a.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-standard-close-b.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-standard-full-a.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-standard-full-b.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-strong-close-a.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-strong-close-b.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-strong-full-a.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-strong-full-b.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-subtle-close-a.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-subtle-close-b.png` | 196x400 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-aggressive-subtle-full-a.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` |
| `cutouts/tpl-lillith-aggressive-subtle-full-b.png` | 382x640 | drop | inbox | R1 derivative of `cutouts/lillith-challenge.png` + R3 mirrored |
| `cutouts/tpl-lillith-amused-standard-close-a.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-standard-close-b.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-standard-full-a.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` |
| `cutouts/tpl-lillith-amused-standard-full-b.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` + R3 mirrored |
| `cutouts/tpl-lillith-amused-strong-close-a.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-strong-close-b.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-strong-full-a.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` |
| `cutouts/tpl-lillith-amused-strong-full-b.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` + R3 mirrored |
| `cutouts/tpl-lillith-amused-subtle-close-a.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-subtle-close-b.png` | 238x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-close-amused.png |
| `cutouts/tpl-lillith-amused-subtle-full-a.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` |
| `cutouts/tpl-lillith-amused-subtle-full-b.png` | 465x640 | drop | inbox | R1 derivative of `cutouts/lillith-close-amused.png` + R3 mirrored |
| `cutouts/tpl-lillith-mocking-derived-standard-close-a.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-standard-close-b.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-standard-full-a.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-standard-full-b.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-strong-close-a.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-strong-close-b.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-strong-full-a.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-strong-full-b.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-subtle-close-a.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-subtle-close-b.png` | 196x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-subtle-full-a.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-mocking-derived-subtle-full-b.png` | 382x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-lillith-smug-standard-close-a.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-standard-close-b.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-standard-full-a.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` |
| `cutouts/tpl-lillith-smug-standard-full-b.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` + R3 mirrored |
| `cutouts/tpl-lillith-smug-strong-close-a.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-strong-close-b.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-strong-full-a.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` |
| `cutouts/tpl-lillith-smug-strong-full-b.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` + R3 mirrored |
| `cutouts/tpl-lillith-smug-subtle-close-a.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-subtle-close-b.png` | 115x400 | drop | inbox | R2 opaque crop, backdrop baked in; master lillith-lean-smirk.png |
| `cutouts/tpl-lillith-smug-subtle-full-a.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` |
| `cutouts/tpl-lillith-smug-subtle-full-b.png` | 224x640 | drop | inbox | R1 derivative of `cutouts/lillith-lean-smirk.png` + R3 mirrored |
| `cutouts/tpl-shinon-alert-derived-standard-close-a.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-standard-close-b.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-standard-full-a.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-standard-full-b.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-strong-close-a.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-strong-close-b.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-strong-full-a.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-strong-full-b.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-subtle-close-a.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-subtle-close-b.png` | 120x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-subtle-full-a.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-alert-derived-subtle-full-b.png` | 233x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-shinon-calm-standard-close-a.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-standard-close-b.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-standard-full-a.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` |
| `cutouts/tpl-shinon-calm-standard-full-b.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` + R3 mirrored |
| `cutouts/tpl-shinon-calm-strong-close-a.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-strong-close-b.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-strong-full-a.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` |
| `cutouts/tpl-shinon-calm-strong-full-b.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` + R3 mirrored |
| `cutouts/tpl-shinon-calm-subtle-close-a.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-subtle-close-b.png` | 83x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-terminal-neutral.png |
| `cutouts/tpl-shinon-calm-subtle-full-a.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` |
| `cutouts/tpl-shinon-calm-subtle-full-b.png` | 161x640 | drop | inbox | R1 derivative of `cutouts/shinon-terminal-neutral.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-standard-close-a.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-standard-close-b.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-standard-full-a.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-standard-full-b.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-strong-close-a.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-strong-close-b.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-strong-full-a.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-strong-full-b.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-subtle-close-a.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-subtle-close-b.png` | 120x400 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-commanding-subtle-full-a.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` |
| `cutouts/tpl-shinon-commanding-subtle-full-b.png` | 233x640 | drop | inbox | R1 derivative of `cutouts/shinon-command.png` + R3 mirrored |
| `cutouts/tpl-shinon-concerned-standard-close-a.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-standard-close-b.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-standard-full-a.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` |
| `cutouts/tpl-shinon-concerned-standard-full-b.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` + R3 mirrored |
| `cutouts/tpl-shinon-concerned-strong-close-a.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-strong-close-b.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-strong-full-a.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` |
| `cutouts/tpl-shinon-concerned-strong-full-b.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` + R3 mirrored |
| `cutouts/tpl-shinon-concerned-subtle-close-a.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-subtle-close-b.png` | 234x400 | drop | inbox | R2 opaque crop, backdrop baked in; master shinon-close-concerned.png |
| `cutouts/tpl-shinon-concerned-subtle-full-a.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` |
| `cutouts/tpl-shinon-concerned-subtle-full-b.png` | 455x640 | drop | inbox | R1 derivative of `cutouts/shinon-close-concerned.png` + R3 mirrored |
| `cutouts/tpl-vannon-calm-derived-standard-close-a.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-standard-close-b.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-standard-full-a.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-standard-full-b.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-strong-close-a.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-strong-close-b.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-strong-full-a.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-strong-full-b.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-subtle-close-a.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-subtle-close-b.png` | 112x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-subtle-full-a.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-calm-derived-subtle-full-b.png` | 217x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-defensive-standard-close-a.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-standard-close-b.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-standard-full-a.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` |
| `cutouts/tpl-vannon-defensive-standard-full-b.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` + R3 mirrored |
| `cutouts/tpl-vannon-defensive-strong-close-a.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-strong-close-b.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-strong-full-a.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` |
| `cutouts/tpl-vannon-defensive-strong-full-b.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` + R3 mirrored |
| `cutouts/tpl-vannon-defensive-subtle-close-a.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-subtle-close-b.png` | 254x400 | drop | inbox | R2 opaque crop, backdrop baked in; master vannon-close-defensive.png |
| `cutouts/tpl-vannon-defensive-subtle-full-a.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` |
| `cutouts/tpl-vannon-defensive-subtle-full-b.png` | 496x640 | drop | inbox | R1 derivative of `cutouts/vannon-close-defensive.png` + R3 mirrored |
| `cutouts/tpl-vannon-tired-guarded-standard-close-a.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-standard-close-b.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-standard-full-a.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-standard-full-b.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-strong-close-a.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-strong-close-b.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-strong-full-a.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-strong-full-b.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-subtle-close-a.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-subtle-close-b.png` | 167x400 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-subtle-full-a.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-tired-guarded-subtle-full-b.png` | 324x640 | keep | inbox | R4 derived emotion, no official master, sheet is the only copy of this grade; but it is a cell sheet and belongs in `references/` |
| `cutouts/tpl-vannon-wary-standard-close-a.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-standard-close-b.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/tpl-vannon-wary-standard-full-a.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-standard-full-b.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/tpl-vannon-wary-strong-close-a.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-strong-close-b.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/tpl-vannon-wary-strong-full-a.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-strong-full-b.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/tpl-vannon-wary-subtle-close-a.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-subtle-close-b.png` | 112x400 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/tpl-vannon-wary-subtle-full-a.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` |
| `cutouts/tpl-vannon-wary-subtle-full-b.png` | 217x640 | drop | inbox | R1 derivative of `cutouts/vannon-stand-wary.png` + R3 mirrored |
| `cutouts/vannon-arms-crossed-close-front.png` | 749x1223 | keep | cast:vannon:dialogue | new bust render (749x1223), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-close-angry-v2.png` | 832x1230 | keep | cast:vannon:dialogue | sharpest of the two angry busts, clean alpha |
| `cutouts/vannon-close-angry.png` | 832x1225 | drop | cast:vannon:dialogue | near-identical twin of `-v2` (same framing, same expression, softer jaw); superseded by `vannon-close-angry-v2.png` |
| `cutouts/vannon-close-challenged.png` | 832x1193 | keep | cast:vannon:dialogue | distinct brow/mouth, clean edge |
| `cutouts/vannon-close-concerned.png` | 832x1216 | keep | cast:vannon:dialogue | distinct expression, clean alpha |
| `cutouts/vannon-close-defensive.png` | 890x1148 | keep | slot:vannon:dialogue | canon dialogue slot (framing close, emotion defensive) |
| `cutouts/vannon-close-desk-focused-v2.png` | 832x1190 | keep | cast:vannon:dialogue | desk slab included on purpose (seated pose), edge soft but closed |
| `cutouts/vannon-close-desk-focused.png` | 832x1214 | drop | cast:vannon:dialogue | duplicate of `-v2`, same pose and grade; superseded by `vannon-close-desk-focused-v2.png` |
| `cutouts/vannon-close-desk-neutral.png` | 832x1216 | keep | cast:vannon:dialogue | clean, face readable |
| `cutouts/vannon-close-desk-wary.png` | 832x1189 | keep | cast:vannon:dialogue | clean, distinct from desk-neutral |
| `cutouts/vannon-close-focused.png` | 832x1217 | keep | cast:vannon:dialogue | clean bust |
| `cutouts/vannon-close-hero-heroic.png` | 832x1204 | keep | cast:vannon:dialogue | only heroic close-up for vannon |
| `cutouts/vannon-close-neutral.png` | 832x1205 | keep | cast:vannon:dialogue | neutral reference face |
| `cutouts/vannon-close-skeptical.png` | 832x1223 | keep | cast:vannon:dialogue | clean |
| `cutouts/vannon-close-wary.png` | 832x1193 | keep | cast:vannon:dialogue | clean |
| `cutouts/vannon-command-close-front.png` | 799x1194 | keep | cast:vannon:dialogue | new bust render (799x1194), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-command-focused.png` | 521x1200 | keep | cast:vannon:action | pointing pose, no other command shot for vannon |
| `cutouts/vannon-desk-guarded.png` | 588x1163 | keep | slot:vannon:establishing | canon establishing slot; stool is part of the seated pose |
| `cutouts/vannon-guard-close-front.png` | 832x1203 | keep | cast:vannon:dialogue | new bust render (832x1203), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-hero-heroic.png` | 596x1190 | keep | cast:vannon:action | coat flare reads, alpha clean |
| `cutouts/vannon-lean-close-front.png` | 688x1170 | keep | cast:vannon:dialogue | new bust render (688x1170), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-sit-close-front.png` | 832x1209 | keep | cast:vannon:dialogue | new bust render (832x1209), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-stand-afraid.png` | 501x1195 | keep | cast:vannon:action | IoU 0.93 vs source; hands readable |
| `cutouts/vannon-stand-angry.png` | 362x1162 | keep | cast:vannon:action | clean |
| `cutouts/vannon-stand-challenged.png` | 724x1180 | keep | cast:vannon:action | clean |
| `cutouts/vannon-stand-defensive.png` | 476x1201 | keep | cast:vannon:action | raised hand reads; fingers separate at 600 px |
| `cutouts/vannon-stand-embarrassed.png` | 383x1198 | keep | cast:vannon:action | hand-to-head reads |
| `cutouts/vannon-stand-neutral.png` | 359x1178 | regenerate | cast:vannon:action | plaid/circuit texture and neon-blue trouser stripes are burned into the file; source raw is plain brown jacket (index already marks it regenerate) |
| `cutouts/vannon-stand-shocked.png` | 368x1172 | keep | cast:vannon:action | clean, distinct silhouette |
| `cutouts/vannon-stand-wary.png` | 400x1182 | keep | slot:vannon:action | canon action slot |
| `cutouts/vannon-walk-close-front.png` | 825x1213 | keep | cast:vannon:dialogue | new bust render (825x1213), bright-edge 0.0 %, feet inside the frame; the close framing hides the pose (a seated "sit-close-front" cannot show sitting) |
| `cutouts/vannon-walk-focused-v2.png` | 380x1150 | keep | cast:vannon:action | clean walking pose |
| `cutouts/vannon-walk-focused.png` | 401x1168 | drop | cast:vannon:action | same walking pose as `-v2`, only the grade differs; superseded by `vannon-walk-focused-v2.png` |
| `cutouts/vannon-walk-neutral.png` | 392x1185 | keep | cast:vannon:action | walk cycle state, arm position differs from walk-focused |
| `cutouts/vex-close-amused.png` | 832x1162 | keep | inbox | distinct grin, clean alpha |
| `cutouts/vex-close-angry.png` | 832x1186 | keep | inbox | distinct frown |
| `cutouts/vex-close-challenged.png` | 832x1196 | keep | inbox | brow raised, distinct |
| `cutouts/vex-close-defensive-tq.png` | 832x1171 | keep | inbox | only 3/4 view in the store; shoulders bleed, cornerRule-style crop is plausible |
| `cutouts/vex-close-defensive.png` | 832x1206 | regenerate | inbox | at 100 % the ring and little finger merge into one mass; the hand is the whole point of the pose |
| `cutouts/vex-close-neutral.png` | 832x1209 | keep | inbox | reference face, clean |
| `cutouts/vex-close-skeptical.png` | 832x1184 | keep | inbox | visually close to neutral (see contract gap), but clean |
| `cutouts/vex-close-wary.png` | 832x1204 | keep | inbox | visually close to neutral, clean |
| `cutouts/vex-command-challenged.png` | 511x1194 | keep | inbox | only pointing shot for vex |
| `cutouts/vex-stand-cold-v2.png` | 382x1188 | keep | inbox | clean full body |
| `cutouts/vex-stand-cold.png` | 393x1155 | drop | inbox | arms-crossed twin of `-v2`; superseded by `vex-stand-cold-v2.png` |
| `cutouts/vex-stand-defensive.png` | 438x1204 | keep | inbox | clean |
| `cutouts/vex-stand-neutral.png` | 392x1175 | keep | inbox | clean, but hands are stubby at 100 % |
| `cutouts/vex-walk-challenged.png` | 657x1176 | keep | inbox | coat flare reads |
| `cutouts/vex-walk-wary.png` | 451x1185 | keep | inbox | clean |
| `extras/animal-crow-perched.png` | 710x869 | keep | extra:animal-crow-perched | clean alpha, crow reads |
| `extras/animal-dog-stray.png` | 671x1082 | keep | extra:animal-dog-stray | clean |
| `extras/extra-cat-stray.png` | 744x1072 | regenerate | extra:extra-cat-stray | green grass/moss residue around the paws; already marked |
| `extras/extra-courier-phone.png` | 399x1162 | keep | extra:extra-courier-phone | narrow crop, clean |
| `extras/extra-guard-cap.png` | 363x1151 | keep | extra:extra-guard-cap | clean |
| `extras/extra-oldman-cane.png` | 436x1117 | keep | extra:extra-oldman-cane | clean |
| `extras/extra-salaryman-umbrella.png` | 562x1154 | regenerate | extra:extra-salaryman-umbrella | umbrella handle merges with the hand and a dark band runs across the left arm; already marked |
| `extras/extra-woman-jacket.png` | 307x1161 | keep | extra:extra-woman-jacket | clean |
| `fx/dust-motes.png` | 1024x1024 | keep | fx:dust-motes | white specks, real alpha; very sparse (1.4 % semi-transparent pixels), weak at 1024 downscaled |
| `fx/fog-vignette.png` | 1024x1024 | keep | fx:fog-vignette | fog concentrated at the edges — reads as a frame, usable as a vignette |
| `fx/fx-fog.png` | 550x740 | keep | fx:fog | soft fog wisp; 550x740 legacy, `supersededBy` fog-vignette — keep the file |
| `fx/fx-glow-door.png` | 550x740 | keep | fx:glow-door | warm door glow; 550x740 legacy, `supersededBy` neon-bloom |
| `fx/fx-rain.png` | 550x740 | keep | fx:rain | diagonal rain; 550x740 legacy, `supersededBy` rain-heavy |
| `fx/fx-sparks.png` | 550x740 | keep | fx:sparks | few warm specks; 550x740 legacy, `supersededBy` sparks |
| `fx/halftone-dots.png` | 1024x1024 | keep | fx:halftone-dots | regular dot grid, tileable |
| `fx/neon-bloom.png` | 1024x1024 | keep | fx:neon-bloom | a small hard point glow, not a soft bloom — usable as a light, wrong for a bloom pass (see contract gap) |
| `fx/rain-fine.png` | 1024x1024 | keep | fx:rain-fine | fine vertical rain |
| `fx/rain-heavy.png` | 1024x1024 | keep | fx:rain-heavy | dense diagonal rain, strongest rain overlay |
| `fx/scanlines.png` | 1024x1024 | keep | fx:scanlines | horizontal lines, tileable |
| `fx/sparks.png` | 1024x1024 | keep | fx:sparks | spark burst, real alpha |
| `fx/speed-lines-horizontal.png` | 1024x1024 | keep | fx:speed-lines-horizontal | short horizontal dashes |
| `fx/speed-lines-radial.png` | 1024x1024 | keep | fx:speed-lines-radial | radial burst, best action overlay in the set |
| `fx/steam-plume.png` | 1024x1024 | keep | fx:steam-plume | two soft plumes |
| `fx/window-glare.png` | 1024x1024 | keep | fx:window-glare | diagonal light streak |
| `inbox/workshop-desk-wide.jpg` | 1392x752 | regenerate | background:workshop | 1392x752 landscape with baked black letterbox bar at the bottom and white margins; not keyed, not indexed, no plate canvas. It is an unsorted drop — the inbox README calls that a broken promise, not a backlog |
| `props/badge.png` | 306x975 | keep | prop:badge | blank card face on purpose (`hasText:false`), clean alpha |
| `props/data-drive.png` | 625x412 | keep | prop:data-drive | clean, object reads |
| `props/door-handle.png` | 595x668 | keep | prop:door-handle | clean |
| `references/animal-crow-perched.jpg` | 832x1248 | keep | reference:source-for:extras/animal-crow-perched.png | chroma-green (or red/orange) source for the keyer |
| `references/animal-dog-stray.jpg` | 832x1248 | keep | reference:source-for:extras/animal-dog-stray.png | chroma-green (or red/orange) source for the keyer |
| `references/badge.jpg` | 1024x1024 | keep | reference:source-for:props/badge.png | chroma-green (or red/orange) source for the keyer |
| `references/chapter01-contact-sheet.jpg` | 994x1608 | keep | reference:contact-sheet | montage of the 12 cast source sheets (994x1608, own canvas) |
| `references/data-drive.jpg` | 1024x1024 | keep | reference:source-for:props/data-drive.png | chroma-green (or red/orange) source for the keyer |
| `references/door-handle.jpg` | 1024x1024 | keep | reference:source-for:props/door-handle.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-cat-stray.jpg` | 832x1248 | keep | reference:source-for:extras/extra-cat-stray.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-courier-phone.jpg` | 832x1248 | keep | reference:source-for:extras/extra-courier-phone.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-guard-cap.jpg` | 832x1248 | keep | reference:source-for:extras/extra-guard-cap.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-oldman-cane.jpg` | 832x1248 | keep | reference:source-for:extras/extra-oldman-cane.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-salaryman-umbrella.jpg` | 832x1248 | keep | reference:source-for:extras/extra-salaryman-umbrella.png | chroma-green (or red/orange) source for the keyer |
| `references/extra-woman-jacket.jpg` | 832x1248 | keep | reference:source-for:extras/extra-woman-jacket.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-arms-crossed-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lhytaria-arms-crossed.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lhytaria-challenge-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-challenge-full-front.png | green-screen raw source for cutouts/lhytaria-challenge-full-front.png; provenance, not a page asset |
| `references/lhytaria-close-afraid.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-concerned.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-concerned.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-defensive-tq.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-defensive-tq.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-desk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-desk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-desk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-desk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-desk-wary-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-desk-wary-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-desk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-desk-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-shocked.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-skeptical-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lhytaria-close-skeptical.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lhytaria-close-skeptical.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-skeptical.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-close-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-close-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-command-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-command-full-front.png | green-screen raw source for cutouts/lhytaria-command-full-front.png; provenance, not a page asset |
| `references/lhytaria-edit-focused-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lhytaria-edit-focused.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lhytaria-guard-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-guard-full-front.png | green-screen raw source for cutouts/lhytaria-guard-full-front.png; provenance, not a page asset |
| `references/lhytaria-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-lean-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-lean-full-front.png | green-screen raw source for cutouts/lhytaria-lean-full-front.png; provenance, not a page asset |
| `references/lhytaria-portrait.jpg` | 880x1184 | keep | reference:portrait:lhytaria | painterly portrait, earlier generation — provenance only, no consumer, off the current cel style |
| `references/lhytaria-sit-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-sit-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-afraid.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-embarrassed.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-embarrassed.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-full-back.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-full-back.png | green-screen raw source for cutouts/lhytaria-stand-full-back.png; provenance, not a page asset |
| `references/lhytaria-stand-full-profile.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-full-profile.png | green-screen raw source for cutouts/lhytaria-stand-full-profile.png; provenance, not a page asset |
| `references/lhytaria-stand-full-three-quarter.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-full-three-quarter.png | green-screen raw source for cutouts/lhytaria-stand-full-three-quarter.png; provenance, not a page asset |
| `references/lhytaria-stand-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-stand-shocked.jpg` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-stand-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/lhytaria-walk-full-front-v2.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-walk-full-front-v2.png | green-screen raw source for cutouts/lhytaria-walk-full-front-v2.png; provenance, not a page asset |
| `references/lhytaria-walk-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lhytaria-walk-full-front.png | green-screen raw source for cutouts/lhytaria-walk-full-front.png; provenance, not a page asset |
| `references/lillith-arms-crossed-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lillith-arms-crossed-full-front.png | green-screen raw source for cutouts/lillith-arms-crossed-full-front.png; provenance, not a page asset |
| `references/lillith-challenge-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lillith-challenge.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lillith-close-amused-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lillith-close-amused.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lillith-close-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-defensive.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-defensive.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-desk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-desk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-desk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-desk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-desk-wary-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-desk-wary-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-desk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-desk-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-skeptical.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-skeptical.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-close-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-close-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-command-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lillith-command-full-front.png | green-screen raw source for cutouts/lillith-command-full-front.png; provenance, not a page asset |
| `references/lillith-guard-defensive.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-guard-defensive.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-lean-amused-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-lean-amused-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-lean-amused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-lean-amused.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-lean-smirk-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/lillith-lean-smirk.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/lillith-portrait.jpg` | 880x1184 | keep | reference:portrait:lillith | painterly portrait, earlier generation — provenance only, no consumer, off the current cel style |
| `references/lillith-sit-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/lillith-sit-full-front.png | green-screen raw source for cutouts/lillith-sit-full-front.png; provenance, not a page asset |
| `references/lillith-stand-afraid.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-stand-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-stand-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-stand-embarrassed.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-embarrassed.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-stand-full-three-quarter.png` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-full-three-quarter.png | green-screen raw source for cutouts/lillith-stand-full-three-quarter.png; provenance, not a page asset |
| `references/lillith-stand-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-stand-shocked.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-stand-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-walk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-walk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/lillith-walk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/lillith-walk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/morrow-stand-tense.jpg` | 832x1248 | keep | reference:source-for:cutouts/morrow-stand-tense.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-arms-crossed-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-arms-crossed-full-front.png | green-screen raw source for cutouts/shinon-arms-crossed-full-front.png; provenance, not a page asset |
| `references/shinon-close-arms-crossed-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-arms-crossed-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-concerned-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/shinon-close-concerned.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-close-concerned-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-concerned-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-desk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-desk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-desk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-desk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-desk-wary-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-desk-wary-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-desk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-desk-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-focused-red.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-focused-red.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-close-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-neutral-red.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-neutral-red.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-close-skeptical-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-skeptical-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-skeptical.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-skeptical.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-close-wary-red.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-close-wary-red.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-command-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-command-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-command-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/shinon-command.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-guard-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-guard-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-lean-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-lean-full-front.png | green-screen raw source for cutouts/shinon-lean-full-front.png; provenance, not a page asset |
| `references/shinon-portrait.jpg` | 880x1184 | keep | reference:portrait:shinon | painterly portrait, earlier generation — provenance only, no consumer, off the current cel style |
| `references/shinon-sit-full-front.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-sit-full-front.png | green-screen raw source for cutouts/shinon-sit-full-front.png; provenance, not a page asset |
| `references/shinon-stand-afraid-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-afraid.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-angry-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-challenged-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-challenged-orange.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-stand-challenged-red.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-challenged-red.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-stand-embarrassed-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-embarrassed.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-embarrassed.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-embarrassed.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-full-back.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-full-back.png | green-screen raw source for cutouts/shinon-stand-full-back.png; provenance, not a page asset |
| `references/shinon-stand-full-profile.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-full-profile.png | green-screen raw source for cutouts/shinon-stand-full-profile.png; provenance, not a page asset |
| `references/shinon-stand-full-three-quarter.png` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-full-three-quarter.png | green-screen raw source for cutouts/shinon-stand-full-three-quarter.png; provenance, not a page asset |
| `references/shinon-stand-neutral-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-shocked-orange.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-stand-shocked.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-stand-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-terminal-neutral-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/shinon-terminal-neutral.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/shinon-walk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-walk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/shinon-walk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/shinon-walk-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-arms-crossed-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-arms-crossed-close-front.png | green-screen raw source for cutouts/vannon-arms-crossed-close-front.png; provenance, not a page asset |
| `references/vannon-close-angry-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-angry-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-concerned.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-concerned.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-defensive-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/vannon-close-defensive.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/vannon-close-desk-focused-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-desk-focused-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-desk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-desk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-desk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-desk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-desk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-desk-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-skeptical.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-skeptical.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-close-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-close-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-command-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-command-close-front.png | green-screen raw source for cutouts/vannon-command-close-front.png; provenance, not a page asset |
| `references/vannon-command-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-command-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-desk-guarded-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/vannon-desk-guarded.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/vannon-guard-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-guard-close-front.png | green-screen raw source for cutouts/vannon-guard-close-front.png; provenance, not a page asset |
| `references/vannon-hero-heroic.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-hero-heroic.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-lean-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-lean-close-front.png | green-screen raw source for cutouts/vannon-lean-close-front.png; provenance, not a page asset |
| `references/vannon-portrait.jpg` | 880x1184 | keep | reference:portrait:vannon | painterly portrait, earlier generation — provenance only, no consumer, off the current cel style |
| `references/vannon-sit-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-sit-close-front.png | green-screen raw source for cutouts/vannon-sit-close-front.png; provenance, not a page asset |
| `references/vannon-stand-afraid.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-afraid.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-defensive.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-defensive.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-embarrassed.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-embarrassed.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-shocked.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-stand-shocked.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-stand-wary-raw.jpg` | 880x1184 | keep | reference:source-for:cutouts/vannon-stand-wary.png | source on plain WHITE, not chroma green (cannot be re-keyed by a green-only keyer) |
| `references/vannon-walk-close-front.png` | 832x1248 | keep | reference:source-for:cutouts/vannon-walk-close-front.png | green-screen raw source for cutouts/vannon-walk-close-front.png; provenance, not a page asset |
| `references/vannon-walk-focused-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-walk-focused-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-walk-focused.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-walk-focused.png | chroma-green (or red/orange) source for the keyer |
| `references/vannon-walk-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vannon-walk-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-amused.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-amused.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-angry.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-angry.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-defensive-tq.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-defensive-tq.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-defensive.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-defensive.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-skeptical.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-skeptical.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-close-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-close-wary.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-command-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-command-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-stand-cold-v2.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-stand-cold-v2.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-stand-cold.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-stand-cold.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-stand-defensive.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-stand-defensive.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-stand-neutral.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-stand-neutral.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-walk-challenged.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-walk-challenged.png | chroma-green (or red/orange) source for the keyer |
| `references/vex-walk-wary.jpg` | 832x1248 | keep | reference:source-for:cutouts/vex-walk-wary.png | chroma-green (or red/orange) source for the keyer |

</details>

### 3.4 Zweite Charge (51 Bilder aus `main`)

50 `keep`, 1 `drop`: `cutouts/lhytaria-walk-full-front.png` ist ein zweiter Render desselben Slots, und `MANIFEST.duplicates` nennt `cutouts/lhytaria-walk-full-front-v2.png` den Gewinner. Die 25 Referenz-Raws sind grüne Key-Bilder ohne Weißsaum; die 25 Cutouts sind daraus gekeyt und sauber. Die einzige echte Schwäche ist die Benennung: siehe G-naming und G-emotion-missing.

## 4. Sortierung

Regeln in dieser Reihenfolge, jede Datei bekommt genau ein Ziel:

| Regel | Bedeutung | Dateien |
|---|---|---:|
| R1 | Dateiname ist eine der 12 `cast.json`-Varianten → `slot:<figur>:<slot>` | 12 |
| R2 | Cast-Anatomie `<figur>-<pose>-<framing>-<angle>` mit Vertragsfigur → `cast:<figur>:<slot>`, Slot aus Framing + Pose | 124 |
| R3 | Nicht-Cast-Familie behält ihr Familienziel (background/fx/prop/extra/font/palette/reference/lock/license/cast-pack) | 264 |
| R4 | kein ehrlicher Slot → `inbox` mit Notiz | 208 |

R4 ist kein Abfall, sondern die dokumentierte Entscheidung: 208 Dateien = 192 `tpl-*` (falscher Namensraum, Ableitungen von 12 Mastern), 15 `vex-*` und 1 `morrow-*` (Figuren außerhalb der 4-Vertrags-Casten). Die Notiz je Datei liegt in `inbox/sorting-notes.md`, das Mapping mit Regel, Pose, Framing, Emotion und Winkel in `docs/store-sort.json`.

**Slot-Tiefe** (R1 + R2, also alles, was eine Vertragsfigur in einen Vertrags-Slot bringt):

| Figur | establishing | action | dialogue | Summe |
|---|---:|---:|---:|---:|
| lhytaria | 2 | 17 | 14 | 33 |
| lillith | 4 | 14 | 13 | 31 |
| shinon | 2 | 22 | 14 | 38 |
| vannon | 1 | 13 | 20 | 34 |

Das ist der eigentliche Befund der Sortierung: **establishing ist mit 9 Dateien fast leer**, dialogue und action tragen den Store. Die neue Charge hat das nicht geheilt — sie hat 25 Vollfiguren und 6 Brustbilder gebracht, aber 0 Establishing-Motive (kein „Figur am Schreibtisch, Figur in der Tür“). Ein Web-Novel, der Establishing-Shots braucht, hat dafür neun Bilder — für vier Figuren.

### 4.1 Mapping pro Datei

<details>
<summary>608 Zeilen — Pfad, Regel, Ziel, Slot, Pose, Framing, Emotion, Winkel, ersetzt</summary>

| Datei | Regel | Ziel | Slot | Pose | Framing | Emotion | Winkel | ersetzt |
|---|---|---|---|---|---|---|---|---|
| `backgrounds/backstreet-clear-night.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-dawn.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-fog-night.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-night.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-rain-night-back.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-rain-night-front-damaged.png` | R3 | background:backstreet |  |  |  |  | front |  |
| `backgrounds/backstreet-rain-night-front.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-rain-night-left.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/backstreet-rain-night-right.jpg` | R3 | background:backstreet |  |  |  |  |  |  |
| `backgrounds/city-street-night-legacy.jpg` | R3 | background:city-street |  |  |  |  |  |  |
| `backgrounds/city-street-night.jpg` | R3 | background:city-street |  |  |  |  |  |  |
| `backgrounds/corridor-lobby-night.jpg` | R3 | background:corridor-lobby |  |  |  |  |  |  |
| `backgrounds/delivery-robot-rain.jpg` | R3 | background:delivery-robot |  |  |  |  |  |  |
| `backgrounds/door-alley-night.jpg` | R3 | background:door-alley |  |  |  |  |  |  |
| `backgrounds/robot-rain-night.jpg` | R3 | background:robot-rain |  |  |  |  |  |  |
| `backgrounds/rooftop-night-dusk-legacy.jpg` | R3 | background:rooftop-night |  |  |  |  |  |  |
| `backgrounds/rooftop-night.jpg` | R3 | background:rooftop-night |  |  |  |  |  |  |
| `backgrounds/server-room-night.jpg` | R3 | background:server-room |  |  |  |  |  |  |
| `backgrounds/server-room-rack.jpg` | R3 | background:server-room |  |  |  |  |  |  |
| `backgrounds/service-door-night.jpg` | R3 | background:service-door |  |  |  |  |  |  |
| `backgrounds/stairwell-night-legacy.jpg` | R3 | background:stairwell |  |  |  |  |  |  |
| `backgrounds/stairwell-night.jpg` | R3 | background:stairwell |  |  |  |  |  |  |
| `backgrounds/vannon-desk-night-v2.jpg` | R3 | background:vannon-desk |  |  |  |  |  |  |
| `backgrounds/vannon-desk-night.jpg` | R3 | background:vannon-desk |  |  |  |  |  |  |
| `backgrounds/vannon-street-night.jpg` | R3 | background:vannon-street |  |  |  |  |  |  |
| `backgrounds/window-apartment-night.jpg` | R3 | background:window-apartment |  |  |  |  |  |  |
| `backgrounds/workshop-desk-close.jpg` | R3 | background:workshop |  |  |  |  |  |  |
| `backgrounds/workshop-night.jpg` | R3 | background:workshop |  |  |  |  |  |  |
| `cast/lhytaria.json` | R3 | store:cast-pack:lhytaria |  |  |  |  |  |  |
| `cast/lillith.json` | R3 | store:cast-pack:lillith |  |  |  |  |  |  |
| `cast/morrow.json` | R3 | store:cast-pack:morrow |  |  |  |  |  |  |
| `cast/shinon.json` | R3 | store:cast-pack:shinon |  |  |  |  |  |  |
| `cast/vannon.json` | R3 | store:cast-pack:vannon |  |  |  |  |  |  |
| `cast/vex.json` | R3 | store:cast-pack:vex |  |  |  |  |  |  |
| `cutouts/lhytaria-arms-crossed.png` | R1 | slot:lhytaria:action | action | arms-crossed | full | critical | unknown |  |
| `cutouts/lhytaria-challenge-full-front.png` | R2 | cast:lhytaria:action | action | challenge | full |  | front |  |
| `cutouts/lhytaria-close-afraid.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | afraid | front |  |
| `cutouts/lhytaria-close-challenged.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | challenged | front |  |
| `cutouts/lhytaria-close-concerned.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | concerned | front |  |
| `cutouts/lhytaria-close-defensive-tq.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | defensive | three-quarter |  |
| `cutouts/lhytaria-close-desk-focused.png` | R2 | cast:lhytaria:dialogue | dialogue | desk | close | focused | front |  |
| `cutouts/lhytaria-close-desk-neutral.png` | R2 | cast:lhytaria:dialogue | dialogue | desk | close | neutral | front |  |
| `cutouts/lhytaria-close-desk-wary-v2.png` | R2 | cast:lhytaria:dialogue | dialogue | desk | close | wary | front |  |
| `cutouts/lhytaria-close-desk-wary.png` | R2 | cast:lhytaria:dialogue | dialogue | desk | close | wary | front | `cutouts/lhytaria-close-desk-wary-v2.png` |
| `cutouts/lhytaria-close-focused.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | focused | front |  |
| `cutouts/lhytaria-close-hero-heroic.png` | R2 | cast:lhytaria:dialogue | dialogue | hero | close | heroic | front |  |
| `cutouts/lhytaria-close-neutral.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | neutral | front |  |
| `cutouts/lhytaria-close-shocked.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | shocked | front |  |
| `cutouts/lhytaria-close-skeptical.png` | R1 | slot:lhytaria:dialogue | dialogue | close | close | skeptical | front |  |
| `cutouts/lhytaria-close-wary.png` | R2 | cast:lhytaria:dialogue | dialogue | stand | close | wary | front |  |
| `cutouts/lhytaria-command-full-front.png` | R2 | cast:lhytaria:action | action | command | full |  | front |  |
| `cutouts/lhytaria-edit-focused.png` | R1 | slot:lhytaria:establishing | establishing | edit-focused | full | focused | unknown |  |
| `cutouts/lhytaria-guard-full-front.png` | R2 | cast:lhytaria:action | action | guard | full |  | front |  |
| `cutouts/lhytaria-hero-heroic.png` | R2 | cast:lhytaria:action | action | hero | full | heroic | front |  |
| `cutouts/lhytaria-lean-full-front.png` | R2 | cast:lhytaria:action | action | lean | full |  | front |  |
| `cutouts/lhytaria-sit-focused.png` | R2 | cast:lhytaria:establishing | establishing | sit | full | focused | front |  |
| `cutouts/lhytaria-stand-afraid.png` | R2 | cast:lhytaria:action | action | stand | full | afraid | front |  |
| `cutouts/lhytaria-stand-angry.png` | R2 | cast:lhytaria:action | action | stand | full | angry | front |  |
| `cutouts/lhytaria-stand-challenged.png` | R2 | cast:lhytaria:action | action | stand | full | challenged | front |  |
| `cutouts/lhytaria-stand-embarrassed.png` | R2 | cast:lhytaria:action | action | stand | full | embarrassed | front |  |
| `cutouts/lhytaria-stand-full-back.png` | R2 | cast:lhytaria:action | action | stand | full |  | back |  |
| `cutouts/lhytaria-stand-full-profile.png` | R2 | cast:lhytaria:action | action | stand | full |  | profile |  |
| `cutouts/lhytaria-stand-full-three-quarter.png` | R2 | cast:lhytaria:action | action | stand | full |  | three-quarter |  |
| `cutouts/lhytaria-stand-neutral.png` | R2 | cast:lhytaria:action | action | stand | full | neutral | front |  |
| `cutouts/lhytaria-stand-shocked.png` | R2 | cast:lhytaria:action | action | stand | full | shocked | front |  |
| `cutouts/lhytaria-walk-full-front-v2.png` | R2 | cast:lhytaria:action | action | walk | full |  | front |  |
| `cutouts/lhytaria-walk-full-front.png` | R2 | cast:lhytaria:action | action | walk | full |  | front |  |
| `cutouts/lillith-arms-crossed-full-front.png` | R2 | cast:lillith:action | action | arms-crossed | full |  | front |  |
| `cutouts/lillith-challenge.png` | R1 | slot:lillith:action | action | challenge | full | aggressive | unknown |  |
| `cutouts/lillith-close-amused.png` | R1 | slot:lillith:dialogue | dialogue | close | close | amused | unknown |  |
| `cutouts/lillith-close-angry.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | angry | front |  |
| `cutouts/lillith-close-challenged.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | challenged | front |  |
| `cutouts/lillith-close-defensive.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | defensive | front |  |
| `cutouts/lillith-close-desk-focused.png` | R2 | cast:lillith:dialogue | dialogue | desk | close | focused | front |  |
| `cutouts/lillith-close-desk-neutral.png` | R2 | cast:lillith:dialogue | dialogue | desk | close | neutral | front |  |
| `cutouts/lillith-close-desk-wary-v2.png` | R2 | cast:lillith:dialogue | dialogue | desk | close | wary | front |  |
| `cutouts/lillith-close-desk-wary.png` | R2 | cast:lillith:dialogue | dialogue | desk | close | wary | front | `cutouts/lillith-close-desk-wary-v2.png` |
| `cutouts/lillith-close-focused.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | focused | front |  |
| `cutouts/lillith-close-hero-heroic.png` | R2 | cast:lillith:dialogue | dialogue | hero | close | heroic | front |  |
| `cutouts/lillith-close-neutral.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | neutral | front |  |
| `cutouts/lillith-close-skeptical.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | skeptical | front |  |
| `cutouts/lillith-close-wary.png` | R2 | cast:lillith:dialogue | dialogue | stand | close | wary | front |  |
| `cutouts/lillith-command-full-front.png` | R2 | cast:lillith:action | action | command | full |  | front |  |
| `cutouts/lillith-guard-defensive.png` | R2 | cast:lillith:action | action | guard | full | defensive | front |  |
| `cutouts/lillith-hero-heroic.png` | R2 | cast:lillith:action | action | hero | full | heroic | front |  |
| `cutouts/lillith-lean-amused-v2.png` | R2 | cast:lillith:establishing | establishing | lean | full | amused | three-quarter |  |
| `cutouts/lillith-lean-amused.png` | R2 | cast:lillith:establishing | establishing | lean | full | amused | three-quarter | `cutouts/lillith-lean-amused-v2.png` |
| `cutouts/lillith-lean-smirk.png` | R1 | slot:lillith:establishing | establishing | lean | full | smug | unknown |  |
| `cutouts/lillith-sit-full-front.png` | R2 | cast:lillith:establishing | establishing | sit | full |  | front |  |
| `cutouts/lillith-stand-afraid.png` | R2 | cast:lillith:action | action | stand | full | afraid | front |  |
| `cutouts/lillith-stand-angry.png` | R2 | cast:lillith:action | action | stand | full | angry | front |  |
| `cutouts/lillith-stand-challenged.png` | R2 | cast:lillith:action | action | stand | full | challenged | front |  |
| `cutouts/lillith-stand-embarrassed.png` | R2 | cast:lillith:action | action | stand | full | embarrassed | front |  |
| `cutouts/lillith-stand-full-three-quarter.png` | R2 | cast:lillith:action | action | stand | full |  | three-quarter |  |
| `cutouts/lillith-stand-neutral.png` | R2 | cast:lillith:action | action | stand | full | neutral | front |  |
| `cutouts/lillith-stand-shocked.png` | R2 | cast:lillith:action | action | stand | full | shocked | front |  |
| `cutouts/lillith-walk-focused.png` | R2 | cast:lillith:action | action | walk | full | focused | front |  |
| `cutouts/lillith-walk-neutral.png` | R2 | cast:lillith:action | action | walk | full | neutral | front |  |
| `cutouts/morrow-stand-tense.png` | R4 | inbox |  | stand | full | tense | front |  |
| `cutouts/shinon-arms-crossed-full-front.png` | R2 | cast:shinon:action | action | arms-crossed | full |  | front |  |
| `cutouts/shinon-close-arms-crossed-focused.png` | R2 | cast:shinon:dialogue | dialogue | arms-crossed | close | focused | front |  |
| `cutouts/shinon-close-challenged.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | challenged | front |  |
| `cutouts/shinon-close-concerned-v2.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | concerned | front |  |
| `cutouts/shinon-close-concerned.png` | R1 | slot:shinon:dialogue | dialogue | close | close | concerned | unknown | `cutouts/shinon-close-concerned-v2.png` |
| `cutouts/shinon-close-desk-focused.png` | R2 | cast:shinon:dialogue | dialogue | desk | close | focused | front |  |
| `cutouts/shinon-close-desk-neutral.png` | R2 | cast:shinon:dialogue | dialogue | desk | close | neutral | front |  |
| `cutouts/shinon-close-desk-wary-v2.png` | R2 | cast:shinon:dialogue | dialogue | desk | close | wary | front |  |
| `cutouts/shinon-close-desk-wary.png` | R2 | cast:shinon:dialogue | dialogue | desk | close | wary | front | `cutouts/shinon-close-desk-wary-v2.png` |
| `cutouts/shinon-close-focused-red.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | focused | front |  |
| `cutouts/shinon-close-hero-heroic.png` | R2 | cast:shinon:dialogue | dialogue | hero | close | heroic | front |  |
| `cutouts/shinon-close-neutral-red.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | neutral | front |  |
| `cutouts/shinon-close-skeptical-v2.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | skeptical | front |  |
| `cutouts/shinon-close-skeptical.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | skeptical | front | `cutouts/shinon-close-skeptical-v2.png` |
| `cutouts/shinon-close-wary-red.png` | R2 | cast:shinon:dialogue | dialogue | stand | close | wary | front |  |
| `cutouts/shinon-command-focused.png` | R2 | cast:shinon:action | action | command | full | focused | front |  |
| `cutouts/shinon-command.png` | R1 | slot:shinon:action | action | command | full | commanding | unknown |  |
| `cutouts/shinon-guard-wary.png` | R2 | cast:shinon:action | action | guard | full | wary | front |  |
| `cutouts/shinon-hero-heroic.png` | R2 | cast:shinon:action | action | hero | full | heroic | front |  |
| `cutouts/shinon-lean-full-front.png` | R2 | cast:shinon:action | action | lean | full |  | front |  |
| `cutouts/shinon-sit-full-front.png` | R2 | cast:shinon:establishing | establishing | sit | full |  | front |  |
| `cutouts/shinon-stand-afraid-green.png` | R2 | cast:shinon:action | action | stand | full | afraid | front | `cutouts/shinon-stand-afraid.png` |
| `cutouts/shinon-stand-afraid.png` | R2 | cast:shinon:action | action | stand | full | afraid | front |  |
| `cutouts/shinon-stand-angry.png` | R2 | cast:shinon:action | action | stand | full | angry | front |  |
| `cutouts/shinon-stand-challenged-orange.png` | R2 | cast:shinon:action | action | stand | full | challenged | front | `cutouts/shinon-stand-challenged-red.png` |
| `cutouts/shinon-stand-challenged-red.png` | R2 | cast:shinon:action | action | stand | full | challenged | front |  |
| `cutouts/shinon-stand-embarrassed-green.png` | R2 | cast:shinon:action | action | stand | full | embarrassed | front | `cutouts/shinon-stand-embarrassed.png` |
| `cutouts/shinon-stand-embarrassed.png` | R2 | cast:shinon:action | action | stand | full | embarrassed | front |  |
| `cutouts/shinon-stand-full-back.png` | R2 | cast:shinon:action | action | stand | full |  | back |  |
| `cutouts/shinon-stand-full-profile.png` | R2 | cast:shinon:action | action | stand | full |  | profile |  |
| `cutouts/shinon-stand-full-three-quarter.png` | R2 | cast:shinon:action | action | stand | full |  | three-quarter |  |
| `cutouts/shinon-stand-neutral-green.png` | R2 | cast:shinon:action | action | stand | full | neutral | front | `cutouts/shinon-stand-neutral.png` |
| `cutouts/shinon-stand-neutral.png` | R2 | cast:shinon:action | action | stand | full | neutral | front |  |
| `cutouts/shinon-stand-shocked-green.png` | R2 | cast:shinon:action | action | stand | full | shocked | front | `cutouts/shinon-stand-shocked.png` |
| `cutouts/shinon-stand-shocked.png` | R2 | cast:shinon:action | action | stand | full | shocked | front |  |
| `cutouts/shinon-terminal-neutral.png` | R1 | slot:shinon:establishing | establishing | stand-neutral | full | calm | unknown |  |
| `cutouts/shinon-walk-neutral.png` | R2 | cast:shinon:action | action | walk | full | neutral | front |  |
| `cutouts/shinon-walk-wary.png` | R2 | cast:shinon:action | action | walk | full | wary | front |  |
| `cutouts/tpl-lhytaria-critical-standard-close-a.png` | R4 | inbox |  |  | close | critical | a |  |
| `cutouts/tpl-lhytaria-critical-standard-close-b.png` | R4 | inbox |  |  | close | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-critical-standard-full-a.png` | R4 | inbox |  |  | full | critical | a |  |
| `cutouts/tpl-lhytaria-critical-standard-full-b.png` | R4 | inbox |  |  | full | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-critical-strong-close-a.png` | R4 | inbox |  |  | close | critical | a |  |
| `cutouts/tpl-lhytaria-critical-strong-close-b.png` | R4 | inbox |  |  | close | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-critical-strong-full-a.png` | R4 | inbox |  |  | full | critical | a |  |
| `cutouts/tpl-lhytaria-critical-strong-full-b.png` | R4 | inbox |  |  | full | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-critical-subtle-close-a.png` | R4 | inbox |  |  | close | critical | a |  |
| `cutouts/tpl-lhytaria-critical-subtle-close-b.png` | R4 | inbox |  |  | close | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-critical-subtle-full-a.png` | R4 | inbox |  |  | full | critical | a |  |
| `cutouts/tpl-lhytaria-critical-subtle-full-b.png` | R4 | inbox |  |  | full | critical | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-standard-close-a.png` | R4 | inbox |  |  | close | focused | a |  |
| `cutouts/tpl-lhytaria-focused-standard-close-b.png` | R4 | inbox |  |  | close | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-standard-full-a.png` | R4 | inbox |  |  | full | focused | a |  |
| `cutouts/tpl-lhytaria-focused-standard-full-b.png` | R4 | inbox |  |  | full | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-strong-close-a.png` | R4 | inbox |  |  | close | focused | a |  |
| `cutouts/tpl-lhytaria-focused-strong-close-b.png` | R4 | inbox |  |  | close | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-strong-full-a.png` | R4 | inbox |  |  | full | focused | a |  |
| `cutouts/tpl-lhytaria-focused-strong-full-b.png` | R4 | inbox |  |  | full | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-subtle-close-a.png` | R4 | inbox |  |  | close | focused | a |  |
| `cutouts/tpl-lhytaria-focused-subtle-close-b.png` | R4 | inbox |  |  | close | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-focused-subtle-full-a.png` | R4 | inbox |  |  | full | focused | a |  |
| `cutouts/tpl-lhytaria-focused-subtle-full-b.png` | R4 | inbox |  |  | full | focused | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-standard-close-a.png` | R4 | inbox |  |  | close | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-standard-close-b.png` | R4 | inbox |  |  | close | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-standard-full-a.png` | R4 | inbox |  |  | full | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-standard-full-b.png` | R4 | inbox |  |  | full | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-strong-close-a.png` | R4 | inbox |  |  | close | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-strong-close-b.png` | R4 | inbox |  |  | close | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-strong-full-a.png` | R4 | inbox |  |  | full | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-strong-full-b.png` | R4 | inbox |  |  | full | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-close-a.png` | R4 | inbox |  |  | close | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-close-b.png` | R4 | inbox |  |  | close | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-full-a.png` | R4 | inbox |  |  | full | neutral-derived | a |  |
| `cutouts/tpl-lhytaria-neutral-derived-subtle-full-b.png` | R4 | inbox |  |  | full | neutral-derived | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-standard-close-a.png` | R4 | inbox |  |  | close | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-standard-close-b.png` | R4 | inbox |  |  | close | skeptical | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-standard-full-a.png` | R4 | inbox |  |  | full | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-standard-full-b.png` | R4 | inbox |  |  | full | skeptical | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-strong-close-a.png` | R4 | inbox |  |  | close | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-strong-close-b.png` | R4 | inbox |  |  | close | skeptical | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-strong-full-a.png` | R4 | inbox |  |  | full | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-strong-full-b.png` | R4 | inbox |  |  | full | skeptical | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-subtle-close-a.png` | R4 | inbox |  |  | close | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-subtle-close-b.png` | R4 | inbox |  |  | close | skeptical | mirror-b |  |
| `cutouts/tpl-lhytaria-skeptical-subtle-full-a.png` | R4 | inbox |  |  | full | skeptical | a |  |
| `cutouts/tpl-lhytaria-skeptical-subtle-full-b.png` | R4 | inbox |  |  | full | skeptical | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-standard-close-a.png` | R4 | inbox |  |  | close | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-standard-close-b.png` | R4 | inbox |  |  | close | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-standard-full-a.png` | R4 | inbox |  |  | full | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-standard-full-b.png` | R4 | inbox |  |  | full | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-strong-close-a.png` | R4 | inbox |  |  | close | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-strong-close-b.png` | R4 | inbox |  |  | close | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-strong-full-a.png` | R4 | inbox |  |  | full | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-strong-full-b.png` | R4 | inbox |  |  | full | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-subtle-close-a.png` | R4 | inbox |  |  | close | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-subtle-close-b.png` | R4 | inbox |  |  | close | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-aggressive-subtle-full-a.png` | R4 | inbox |  |  | full | aggressive | a |  |
| `cutouts/tpl-lillith-aggressive-subtle-full-b.png` | R4 | inbox |  |  | full | aggressive | mirror-b |  |
| `cutouts/tpl-lillith-amused-standard-close-a.png` | R4 | inbox |  |  | close | amused | a |  |
| `cutouts/tpl-lillith-amused-standard-close-b.png` | R4 | inbox |  |  | close | amused | mirror-b |  |
| `cutouts/tpl-lillith-amused-standard-full-a.png` | R4 | inbox |  |  | full | amused | a |  |
| `cutouts/tpl-lillith-amused-standard-full-b.png` | R4 | inbox |  |  | full | amused | mirror-b |  |
| `cutouts/tpl-lillith-amused-strong-close-a.png` | R4 | inbox |  |  | close | amused | a |  |
| `cutouts/tpl-lillith-amused-strong-close-b.png` | R4 | inbox |  |  | close | amused | mirror-b |  |
| `cutouts/tpl-lillith-amused-strong-full-a.png` | R4 | inbox |  |  | full | amused | a |  |
| `cutouts/tpl-lillith-amused-strong-full-b.png` | R4 | inbox |  |  | full | amused | mirror-b |  |
| `cutouts/tpl-lillith-amused-subtle-close-a.png` | R4 | inbox |  |  | close | amused | a |  |
| `cutouts/tpl-lillith-amused-subtle-close-b.png` | R4 | inbox |  |  | close | amused | mirror-b |  |
| `cutouts/tpl-lillith-amused-subtle-full-a.png` | R4 | inbox |  |  | full | amused | a |  |
| `cutouts/tpl-lillith-amused-subtle-full-b.png` | R4 | inbox |  |  | full | amused | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-standard-close-a.png` | R4 | inbox |  |  | close | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-standard-close-b.png` | R4 | inbox |  |  | close | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-standard-full-a.png` | R4 | inbox |  |  | full | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-standard-full-b.png` | R4 | inbox |  |  | full | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-strong-close-a.png` | R4 | inbox |  |  | close | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-strong-close-b.png` | R4 | inbox |  |  | close | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-strong-full-a.png` | R4 | inbox |  |  | full | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-strong-full-b.png` | R4 | inbox |  |  | full | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-subtle-close-a.png` | R4 | inbox |  |  | close | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-subtle-close-b.png` | R4 | inbox |  |  | close | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-mocking-derived-subtle-full-a.png` | R4 | inbox |  |  | full | mocking-derived | a |  |
| `cutouts/tpl-lillith-mocking-derived-subtle-full-b.png` | R4 | inbox |  |  | full | mocking-derived | mirror-b |  |
| `cutouts/tpl-lillith-smug-standard-close-a.png` | R4 | inbox |  |  | close | smug | a |  |
| `cutouts/tpl-lillith-smug-standard-close-b.png` | R4 | inbox |  |  | close | smug | mirror-b |  |
| `cutouts/tpl-lillith-smug-standard-full-a.png` | R4 | inbox |  |  | full | smug | a |  |
| `cutouts/tpl-lillith-smug-standard-full-b.png` | R4 | inbox |  |  | full | smug | mirror-b |  |
| `cutouts/tpl-lillith-smug-strong-close-a.png` | R4 | inbox |  |  | close | smug | a |  |
| `cutouts/tpl-lillith-smug-strong-close-b.png` | R4 | inbox |  |  | close | smug | mirror-b |  |
| `cutouts/tpl-lillith-smug-strong-full-a.png` | R4 | inbox |  |  | full | smug | a |  |
| `cutouts/tpl-lillith-smug-strong-full-b.png` | R4 | inbox |  |  | full | smug | mirror-b |  |
| `cutouts/tpl-lillith-smug-subtle-close-a.png` | R4 | inbox |  |  | close | smug | a |  |
| `cutouts/tpl-lillith-smug-subtle-close-b.png` | R4 | inbox |  |  | close | smug | mirror-b |  |
| `cutouts/tpl-lillith-smug-subtle-full-a.png` | R4 | inbox |  |  | full | smug | a |  |
| `cutouts/tpl-lillith-smug-subtle-full-b.png` | R4 | inbox |  |  | full | smug | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-standard-close-a.png` | R4 | inbox |  |  | close | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-standard-close-b.png` | R4 | inbox |  |  | close | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-standard-full-a.png` | R4 | inbox |  |  | full | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-standard-full-b.png` | R4 | inbox |  |  | full | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-strong-close-a.png` | R4 | inbox |  |  | close | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-strong-close-b.png` | R4 | inbox |  |  | close | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-strong-full-a.png` | R4 | inbox |  |  | full | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-strong-full-b.png` | R4 | inbox |  |  | full | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-subtle-close-a.png` | R4 | inbox |  |  | close | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-subtle-close-b.png` | R4 | inbox |  |  | close | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-alert-derived-subtle-full-a.png` | R4 | inbox |  |  | full | alert-derived | a |  |
| `cutouts/tpl-shinon-alert-derived-subtle-full-b.png` | R4 | inbox |  |  | full | alert-derived | mirror-b |  |
| `cutouts/tpl-shinon-calm-standard-close-a.png` | R4 | inbox |  |  | close | calm | a |  |
| `cutouts/tpl-shinon-calm-standard-close-b.png` | R4 | inbox |  |  | close | calm | mirror-b |  |
| `cutouts/tpl-shinon-calm-standard-full-a.png` | R4 | inbox |  |  | full | calm | a |  |
| `cutouts/tpl-shinon-calm-standard-full-b.png` | R4 | inbox |  |  | full | calm | mirror-b |  |
| `cutouts/tpl-shinon-calm-strong-close-a.png` | R4 | inbox |  |  | close | calm | a |  |
| `cutouts/tpl-shinon-calm-strong-close-b.png` | R4 | inbox |  |  | close | calm | mirror-b |  |
| `cutouts/tpl-shinon-calm-strong-full-a.png` | R4 | inbox |  |  | full | calm | a |  |
| `cutouts/tpl-shinon-calm-strong-full-b.png` | R4 | inbox |  |  | full | calm | mirror-b |  |
| `cutouts/tpl-shinon-calm-subtle-close-a.png` | R4 | inbox |  |  | close | calm | a |  |
| `cutouts/tpl-shinon-calm-subtle-close-b.png` | R4 | inbox |  |  | close | calm | mirror-b |  |
| `cutouts/tpl-shinon-calm-subtle-full-a.png` | R4 | inbox |  |  | full | calm | a |  |
| `cutouts/tpl-shinon-calm-subtle-full-b.png` | R4 | inbox |  |  | full | calm | mirror-b |  |
| `cutouts/tpl-shinon-commanding-standard-close-a.png` | R4 | inbox |  |  | close | commanding | a |  |
| `cutouts/tpl-shinon-commanding-standard-close-b.png` | R4 | inbox |  |  | close | commanding | mirror-b |  |
| `cutouts/tpl-shinon-commanding-standard-full-a.png` | R4 | inbox |  |  | full | commanding | a |  |
| `cutouts/tpl-shinon-commanding-standard-full-b.png` | R4 | inbox |  |  | full | commanding | mirror-b |  |
| `cutouts/tpl-shinon-commanding-strong-close-a.png` | R4 | inbox |  |  | close | commanding | a |  |
| `cutouts/tpl-shinon-commanding-strong-close-b.png` | R4 | inbox |  |  | close | commanding | mirror-b |  |
| `cutouts/tpl-shinon-commanding-strong-full-a.png` | R4 | inbox |  |  | full | commanding | a |  |
| `cutouts/tpl-shinon-commanding-strong-full-b.png` | R4 | inbox |  |  | full | commanding | mirror-b |  |
| `cutouts/tpl-shinon-commanding-subtle-close-a.png` | R4 | inbox |  |  | close | commanding | a |  |
| `cutouts/tpl-shinon-commanding-subtle-close-b.png` | R4 | inbox |  |  | close | commanding | mirror-b |  |
| `cutouts/tpl-shinon-commanding-subtle-full-a.png` | R4 | inbox |  |  | full | commanding | a |  |
| `cutouts/tpl-shinon-commanding-subtle-full-b.png` | R4 | inbox |  |  | full | commanding | mirror-b |  |
| `cutouts/tpl-shinon-concerned-standard-close-a.png` | R4 | inbox |  |  | close | concerned | a |  |
| `cutouts/tpl-shinon-concerned-standard-close-b.png` | R4 | inbox |  |  | close | concerned | mirror-b |  |
| `cutouts/tpl-shinon-concerned-standard-full-a.png` | R4 | inbox |  |  | full | concerned | a |  |
| `cutouts/tpl-shinon-concerned-standard-full-b.png` | R4 | inbox |  |  | full | concerned | mirror-b |  |
| `cutouts/tpl-shinon-concerned-strong-close-a.png` | R4 | inbox |  |  | close | concerned | a |  |
| `cutouts/tpl-shinon-concerned-strong-close-b.png` | R4 | inbox |  |  | close | concerned | mirror-b |  |
| `cutouts/tpl-shinon-concerned-strong-full-a.png` | R4 | inbox |  |  | full | concerned | a |  |
| `cutouts/tpl-shinon-concerned-strong-full-b.png` | R4 | inbox |  |  | full | concerned | mirror-b |  |
| `cutouts/tpl-shinon-concerned-subtle-close-a.png` | R4 | inbox |  |  | close | concerned | a |  |
| `cutouts/tpl-shinon-concerned-subtle-close-b.png` | R4 | inbox |  |  | close | concerned | mirror-b |  |
| `cutouts/tpl-shinon-concerned-subtle-full-a.png` | R4 | inbox |  |  | full | concerned | a |  |
| `cutouts/tpl-shinon-concerned-subtle-full-b.png` | R4 | inbox |  |  | full | concerned | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-standard-close-a.png` | R4 | inbox |  |  | close | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-standard-close-b.png` | R4 | inbox |  |  | close | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-standard-full-a.png` | R4 | inbox |  |  | full | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-standard-full-b.png` | R4 | inbox |  |  | full | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-strong-close-a.png` | R4 | inbox |  |  | close | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-strong-close-b.png` | R4 | inbox |  |  | close | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-strong-full-a.png` | R4 | inbox |  |  | full | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-strong-full-b.png` | R4 | inbox |  |  | full | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-subtle-close-a.png` | R4 | inbox |  |  | close | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-subtle-close-b.png` | R4 | inbox |  |  | close | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-calm-derived-subtle-full-a.png` | R4 | inbox |  |  | full | calm-derived | a |  |
| `cutouts/tpl-vannon-calm-derived-subtle-full-b.png` | R4 | inbox |  |  | full | calm-derived | mirror-b |  |
| `cutouts/tpl-vannon-defensive-standard-close-a.png` | R4 | inbox |  |  | close | defensive | a |  |
| `cutouts/tpl-vannon-defensive-standard-close-b.png` | R4 | inbox |  |  | close | defensive | mirror-b |  |
| `cutouts/tpl-vannon-defensive-standard-full-a.png` | R4 | inbox |  |  | full | defensive | a |  |
| `cutouts/tpl-vannon-defensive-standard-full-b.png` | R4 | inbox |  |  | full | defensive | mirror-b |  |
| `cutouts/tpl-vannon-defensive-strong-close-a.png` | R4 | inbox |  |  | close | defensive | a |  |
| `cutouts/tpl-vannon-defensive-strong-close-b.png` | R4 | inbox |  |  | close | defensive | mirror-b |  |
| `cutouts/tpl-vannon-defensive-strong-full-a.png` | R4 | inbox |  |  | full | defensive | a |  |
| `cutouts/tpl-vannon-defensive-strong-full-b.png` | R4 | inbox |  |  | full | defensive | mirror-b |  |
| `cutouts/tpl-vannon-defensive-subtle-close-a.png` | R4 | inbox |  |  | close | defensive | a |  |
| `cutouts/tpl-vannon-defensive-subtle-close-b.png` | R4 | inbox |  |  | close | defensive | mirror-b |  |
| `cutouts/tpl-vannon-defensive-subtle-full-a.png` | R4 | inbox |  |  | full | defensive | a |  |
| `cutouts/tpl-vannon-defensive-subtle-full-b.png` | R4 | inbox |  |  | full | defensive | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-standard-close-a.png` | R4 | inbox |  |  | close | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-standard-close-b.png` | R4 | inbox |  |  | close | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-standard-full-a.png` | R4 | inbox |  |  | full | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-standard-full-b.png` | R4 | inbox |  |  | full | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-strong-close-a.png` | R4 | inbox |  |  | close | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-strong-close-b.png` | R4 | inbox |  |  | close | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-strong-full-a.png` | R4 | inbox |  |  | full | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-strong-full-b.png` | R4 | inbox |  |  | full | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-subtle-close-a.png` | R4 | inbox |  |  | close | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-subtle-close-b.png` | R4 | inbox |  |  | close | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-tired-guarded-subtle-full-a.png` | R4 | inbox |  |  | full | tired-guarded | a |  |
| `cutouts/tpl-vannon-tired-guarded-subtle-full-b.png` | R4 | inbox |  |  | full | tired-guarded | mirror-b |  |
| `cutouts/tpl-vannon-wary-standard-close-a.png` | R4 | inbox |  |  | close | wary | a |  |
| `cutouts/tpl-vannon-wary-standard-close-b.png` | R4 | inbox |  |  | close | wary | mirror-b |  |
| `cutouts/tpl-vannon-wary-standard-full-a.png` | R4 | inbox |  |  | full | wary | a |  |
| `cutouts/tpl-vannon-wary-standard-full-b.png` | R4 | inbox |  |  | full | wary | mirror-b |  |
| `cutouts/tpl-vannon-wary-strong-close-a.png` | R4 | inbox |  |  | close | wary | a |  |
| `cutouts/tpl-vannon-wary-strong-close-b.png` | R4 | inbox |  |  | close | wary | mirror-b |  |
| `cutouts/tpl-vannon-wary-strong-full-a.png` | R4 | inbox |  |  | full | wary | a |  |
| `cutouts/tpl-vannon-wary-strong-full-b.png` | R4 | inbox |  |  | full | wary | mirror-b |  |
| `cutouts/tpl-vannon-wary-subtle-close-a.png` | R4 | inbox |  |  | close | wary | a |  |
| `cutouts/tpl-vannon-wary-subtle-close-b.png` | R4 | inbox |  |  | close | wary | mirror-b |  |
| `cutouts/tpl-vannon-wary-subtle-full-a.png` | R4 | inbox |  |  | full | wary | a |  |
| `cutouts/tpl-vannon-wary-subtle-full-b.png` | R4 | inbox |  |  | full | wary | mirror-b |  |
| `cutouts/vannon-arms-crossed-close-front.png` | R2 | cast:vannon:dialogue | dialogue | arms-crossed | close |  | front |  |
| `cutouts/vannon-close-angry-v2.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | angry | front |  |
| `cutouts/vannon-close-angry.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | angry | front | `cutouts/vannon-close-angry-v2.png` |
| `cutouts/vannon-close-challenged.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | challenged | front |  |
| `cutouts/vannon-close-concerned.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | concerned | front |  |
| `cutouts/vannon-close-defensive.png` | R1 | slot:vannon:dialogue | dialogue | close-defensive | close | defensive | unknown |  |
| `cutouts/vannon-close-desk-focused-v2.png` | R2 | cast:vannon:dialogue | dialogue | desk | close | focused | front |  |
| `cutouts/vannon-close-desk-focused.png` | R2 | cast:vannon:dialogue | dialogue | desk | close | focused | front | `cutouts/vannon-close-desk-focused-v2.png` |
| `cutouts/vannon-close-desk-neutral.png` | R2 | cast:vannon:dialogue | dialogue | desk | close | neutral | front |  |
| `cutouts/vannon-close-desk-wary.png` | R2 | cast:vannon:dialogue | dialogue | desk | close | wary | front |  |
| `cutouts/vannon-close-focused.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | focused | front |  |
| `cutouts/vannon-close-hero-heroic.png` | R2 | cast:vannon:dialogue | dialogue | hero | close | heroic | front |  |
| `cutouts/vannon-close-neutral.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | neutral | front |  |
| `cutouts/vannon-close-skeptical.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | skeptical | front |  |
| `cutouts/vannon-close-wary.png` | R2 | cast:vannon:dialogue | dialogue | stand | close | wary | front |  |
| `cutouts/vannon-command-close-front.png` | R2 | cast:vannon:dialogue | dialogue | command | close |  | front |  |
| `cutouts/vannon-command-focused.png` | R2 | cast:vannon:action | action | command | full | focused | front |  |
| `cutouts/vannon-desk-guarded.png` | R1 | slot:vannon:establishing | establishing | sit-guarded | full | tired-guarded | unknown |  |
| `cutouts/vannon-guard-close-front.png` | R2 | cast:vannon:dialogue | dialogue | guard | close |  | front |  |
| `cutouts/vannon-hero-heroic.png` | R2 | cast:vannon:action | action | hero | full | heroic | front |  |
| `cutouts/vannon-lean-close-front.png` | R2 | cast:vannon:dialogue | dialogue | lean | close |  | front |  |
| `cutouts/vannon-sit-close-front.png` | R2 | cast:vannon:dialogue | dialogue | sit | close |  | front |  |
| `cutouts/vannon-stand-afraid.png` | R2 | cast:vannon:action | action | stand | full | afraid | front |  |
| `cutouts/vannon-stand-angry.png` | R2 | cast:vannon:action | action | stand | full | angry | front |  |
| `cutouts/vannon-stand-challenged.png` | R2 | cast:vannon:action | action | stand | full | challenged | front |  |
| `cutouts/vannon-stand-defensive.png` | R2 | cast:vannon:action | action | stand | full | defensive | front |  |
| `cutouts/vannon-stand-embarrassed.png` | R2 | cast:vannon:action | action | stand | full | embarrassed | front |  |
| `cutouts/vannon-stand-neutral.png` | R2 | cast:vannon:action | action | stand | full | neutral | front |  |
| `cutouts/vannon-stand-shocked.png` | R2 | cast:vannon:action | action | stand | full | shocked | front |  |
| `cutouts/vannon-stand-wary.png` | R1 | slot:vannon:action | action | stand-wary | full | wary | unknown |  |
| `cutouts/vannon-walk-close-front.png` | R2 | cast:vannon:dialogue | dialogue | walk | close |  | front |  |
| `cutouts/vannon-walk-focused-v2.png` | R2 | cast:vannon:action | action | walk | full | focused | front |  |
| `cutouts/vannon-walk-focused.png` | R2 | cast:vannon:action | action | walk | full | focused | front | `cutouts/vannon-walk-focused-v2.png` |
| `cutouts/vannon-walk-neutral.png` | R2 | cast:vannon:action | action | walk | full | neutral | front |  |
| `cutouts/vex-close-amused.png` | R4 | inbox |  | stand | close | amused | front |  |
| `cutouts/vex-close-angry.png` | R4 | inbox |  | stand | close | angry | front |  |
| `cutouts/vex-close-challenged.png` | R4 | inbox |  | stand | close | challenged | front |  |
| `cutouts/vex-close-defensive-tq.png` | R4 | inbox |  | stand | close | defensive | three-quarter |  |
| `cutouts/vex-close-defensive.png` | R4 | inbox |  | stand | close | defensive | front |  |
| `cutouts/vex-close-neutral.png` | R4 | inbox |  | stand | close | neutral | front |  |
| `cutouts/vex-close-skeptical.png` | R4 | inbox |  | stand | close | skeptical | front |  |
| `cutouts/vex-close-wary.png` | R4 | inbox |  | stand | close | wary | front |  |
| `cutouts/vex-command-challenged.png` | R4 | inbox |  | command | full | challenged | front |  |
| `cutouts/vex-stand-cold-v2.png` | R4 | inbox |  | stand | full | cold | front |  |
| `cutouts/vex-stand-cold.png` | R4 | inbox |  | stand | full | cold | front | `cutouts/vex-stand-cold-v2.png` |
| `cutouts/vex-stand-defensive.png` | R4 | inbox |  | stand | full | defensive | front |  |
| `cutouts/vex-stand-neutral.png` | R4 | inbox |  | stand | full | neutral | front |  |
| `cutouts/vex-walk-challenged.png` | R4 | inbox |  | walk | full | challenged | three-quarter |  |
| `cutouts/vex-walk-wary.png` | R4 | inbox |  | walk | full | wary | front |  |
| `extras/animal-crow-perched.png` | R3 | extra:animal-crow-perched |  |  |  |  |  |  |
| `extras/animal-dog-stray.png` | R3 | extra:animal-dog-stray |  |  |  |  |  |  |
| `extras/extra-cat-stray.png` | R3 | extra:extra-cat-stray |  |  |  |  |  |  |
| `extras/extra-courier-phone.png` | R3 | extra:extra-courier-phone |  |  |  |  |  |  |
| `extras/extra-guard-cap.png` | R3 | extra:extra-guard-cap |  |  |  |  |  |  |
| `extras/extra-oldman-cane.png` | R3 | extra:extra-oldman-cane |  |  |  |  |  |  |
| `extras/extra-salaryman-umbrella.png` | R3 | extra:extra-salaryman-umbrella |  |  |  |  |  |  |
| `extras/extra-woman-jacket.png` | R3 | extra:extra-woman-jacket |  |  |  |  |  |  |
| `fonts/bangers-regular.ttf` | R3 | font:bangers |  |  |  |  |  |  |
| `fonts/barlow-condensed-extrabold.ttf` | R3 | font:barlow |  |  |  |  |  |  |
| `fonts/barlow-italic.ttf` | R3 | font:barlow |  |  |  |  |  |  |
| `fonts/barlow-medium.ttf` | R3 | font:barlow |  |  |  |  |  |  |
| `fonts/barlow-regular.ttf` | R3 | font:barlow |  |  |  |  |  |  |
| `fonts/barlow-semibold.ttf` | R3 | font:barlow |  |  |  |  |  |  |
| `fonts/courier-prime.ttf` | R3 | font:courier-prime |  |  |  |  |  |  |
| `fonts/libre-baskerville.ttf` | R3 | font:libre-baskerville |  |  |  |  |  |  |
| `fx/dust-motes.png` | R3 | fx:dust-motes |  |  |  |  |  |  |
| `fx/fog-vignette.png` | R3 | fx:fog-vignette |  |  |  |  |  |  |
| `fx/fx-fog.png` | R3 | fx:fog |  |  |  |  |  |  |
| `fx/fx-glow-door.png` | R3 | fx:glow-door |  |  |  |  |  |  |
| `fx/fx-rain.png` | R3 | fx:rain |  |  |  |  |  |  |
| `fx/fx-sparks.png` | R3 | fx:sparks |  |  |  |  |  |  |
| `fx/halftone-dots.png` | R3 | fx:halftone-dots |  |  |  |  |  |  |
| `fx/neon-bloom.png` | R3 | fx:neon-bloom |  |  |  |  |  |  |
| `fx/rain-fine.png` | R3 | fx:rain-fine |  |  |  |  |  |  |
| `fx/rain-heavy.png` | R3 | fx:rain-heavy |  |  |  |  |  |  |
| `fx/scanlines.png` | R3 | fx:scanlines |  |  |  |  |  |  |
| `fx/sparks.png` | R3 | fx:sparks |  |  |  |  |  |  |
| `fx/speed-lines-horizontal.png` | R3 | fx:speed-lines-horizontal |  |  |  |  |  |  |
| `fx/speed-lines-radial.png` | R3 | fx:speed-lines-radial |  |  |  |  |  |  |
| `fx/steam-plume.png` | R3 | fx:steam-plume |  |  |  |  |  |  |
| `fx/window-glare.png` | R3 | fx:window-glare |  |  |  |  |  |  |
| `inbox/README.md` | R3 | store:inbox-readme |  |  |  |  |  |  |
| `inbox/sorting-notes.md` | R3 | store:inbox-note |  |  |  |  |  |  |
| `inbox/workshop-desk-wide.jpg` | R3 | background:workshop |  |  |  |  |  |  |
| `licenses/fonts.md` | R3 | store:license:fonts |  |  |  |  |  |  |
| `licenses/fx.md` | R3 | store:license:fx |  |  |  |  |  |  |
| `licenses/ofl-bangers.txt` | R3 | store:license:ofl-bangers |  |  |  |  |  |  |
| `licenses/ofl-barlow.txt` | R3 | store:license:ofl-barlow |  |  |  |  |  |  |
| `licenses/ofl-courier-prime.txt` | R3 | store:license:ofl-courier-prime |  |  |  |  |  |  |
| `licenses/ofl-libre-baskerville.txt` | R3 | store:license:ofl-libre-baskerville |  |  |  |  |  |  |
| `licenses/README.md` | R3 | store:license-readme |  |  |  |  |  |  |
| `licenses/references.md` | R3 | store:license:references |  |  |  |  |  |  |
| `locks/characters.json` | R3 | store:lock:characters |  |  |  |  |  |  |
| `locks/crowd.json` | R3 | store:lock:crowd |  |  |  |  |  |  |
| `locks/location-backstreet.json` | R3 | store:lock:location-backstreet |  |  |  |  |  |  |
| `locks/location-city-street.json` | R3 | store:lock:location-city-street |  |  |  |  |  |  |
| `locks/location-corridor-lobby.json` | R3 | store:lock:location-corridor-lobby |  |  |  |  |  |  |
| `locks/location-door-alley.json` | R3 | store:lock:location-door-alley |  |  |  |  |  |  |
| `locks/location-robot-rain.json` | R3 | store:lock:location-robot-rain |  |  |  |  |  |  |
| `locks/location-rooftop-night.json` | R3 | store:lock:location-rooftop-night |  |  |  |  |  |  |
| `locks/location-server-room.json` | R3 | store:lock:location-server-room |  |  |  |  |  |  |
| `locks/location-stairwell.json` | R3 | store:lock:location-stairwell |  |  |  |  |  |  |
| `locks/location-window-apartment.json` | R3 | store:lock:location-window-apartment |  |  |  |  |  |  |
| `locks/location-workshop.json` | R3 | store:lock:location-workshop |  |  |  |  |  |  |
| `locks/style.json` | R3 | store:lock:style |  |  |  |  |  |  |
| `palettes/chapter01-pov.json` | R3 | palette:chapter01-pov |  |  |  |  |  |  |
| `props/badge.png` | R3 | prop:badge |  |  | object |  | front |  |
| `props/data-drive.png` | R3 | prop:data-drive |  |  | object |  | front |  |
| `props/door-handle.png` | R3 | prop:door-handle |  |  | object |  | front |  |
| `references/animal-crow-perched.jpg` | R3 | reference:source-for:extras/animal-crow-perched.png |  |  |  |  |  |  |
| `references/animal-dog-stray.jpg` | R3 | reference:source-for:extras/animal-dog-stray.png |  |  |  |  |  |  |
| `references/badge.jpg` | R3 | reference:source-for:props/badge.png |  |  |  |  |  |  |
| `references/chapter01-contact-sheet.jpg` | R3 | reference:contact-sheet |  |  |  |  |  |  |
| `references/data-drive.jpg` | R3 | reference:source-for:props/data-drive.png |  |  |  |  |  |  |
| `references/door-handle.jpg` | R3 | reference:source-for:props/door-handle.png |  |  |  |  |  |  |
| `references/extra-cat-stray.jpg` | R3 | reference:source-for:extras/extra-cat-stray.png |  |  |  |  |  |  |
| `references/extra-courier-phone.jpg` | R3 | reference:source-for:extras/extra-courier-phone.png |  |  |  |  |  |  |
| `references/extra-guard-cap.jpg` | R3 | reference:source-for:extras/extra-guard-cap.png |  |  |  |  |  |  |
| `references/extra-oldman-cane.jpg` | R3 | reference:source-for:extras/extra-oldman-cane.png |  |  |  |  |  |  |
| `references/extra-salaryman-umbrella.jpg` | R3 | reference:source-for:extras/extra-salaryman-umbrella.png |  |  |  |  |  |  |
| `references/extra-woman-jacket.jpg` | R3 | reference:source-for:extras/extra-woman-jacket.png |  |  |  |  |  |  |
| `references/lhytaria-arms-crossed-raw.jpg` | R3 | reference:source-for:cutouts/lhytaria-arms-crossed.png |  |  |  |  |  |  |
| `references/lhytaria-challenge-full-front.png` | R3 | reference:source-for:cutouts/lhytaria-challenge-full-front.png |  |  |  |  |  |  |
| `references/lhytaria-close-afraid.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-afraid.png |  |  |  |  |  |  |
| `references/lhytaria-close-challenged.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-challenged.png |  |  |  |  |  |  |
| `references/lhytaria-close-concerned.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-concerned.png |  |  |  |  |  |  |
| `references/lhytaria-close-defensive-tq.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-defensive-tq.png |  |  |  |  |  |  |
| `references/lhytaria-close-desk-focused.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-desk-focused.png |  |  |  |  |  |  |
| `references/lhytaria-close-desk-neutral.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-desk-neutral.png |  |  |  |  |  |  |
| `references/lhytaria-close-desk-wary-v2.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-desk-wary-v2.png |  |  |  |  |  |  |
| `references/lhytaria-close-desk-wary.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-desk-wary.png |  |  |  |  |  |  |
| `references/lhytaria-close-focused.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-focused.png |  |  |  |  |  |  |
| `references/lhytaria-close-hero-heroic.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-hero-heroic.png |  |  |  |  |  |  |
| `references/lhytaria-close-neutral.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-neutral.png |  |  |  |  |  |  |
| `references/lhytaria-close-shocked.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-shocked.png |  |  |  |  |  |  |
| `references/lhytaria-close-skeptical-raw.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-skeptical.png |  |  |  |  |  |  |
| `references/lhytaria-close-skeptical.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-skeptical.png |  |  |  |  |  |  |
| `references/lhytaria-close-wary.jpg` | R3 | reference:source-for:cutouts/lhytaria-close-wary.png |  |  |  |  |  |  |
| `references/lhytaria-command-full-front.png` | R3 | reference:source-for:cutouts/lhytaria-command-full-front.png |  |  |  |  |  |  |
| `references/lhytaria-edit-focused-raw.jpg` | R3 | reference:source-for:cutouts/lhytaria-edit-focused.png |  |  |  |  |  |  |
| `references/lhytaria-guard-full-front.png` | R3 | reference:source-for:cutouts/lhytaria-guard-full-front.png |  |  |  |  |  |  |
| `references/lhytaria-hero-heroic.jpg` | R3 | reference:source-for:cutouts/lhytaria-hero-heroic.png |  |  |  |  |  |  |
| `references/lhytaria-lean-full-front.png` | R3 | reference:source-for:cutouts/lhytaria-lean-full-front.png |  |  |  |  |  |  |
| `references/lhytaria-portrait.jpg` | R3 | reference:portrait:lhytaria |  |  |  |  |  |  |
| `references/lhytaria-sit-focused.jpg` | R3 | reference:source-for:cutouts/lhytaria-sit-focused.png |  |  |  |  |  |  |
| `references/lhytaria-stand-afraid.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-afraid.png |  |  |  |  |  |  |
| `references/lhytaria-stand-angry.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-angry.png |  |  |  |  |  |  |
| `references/lhytaria-stand-challenged.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-challenged.png |  |  |  |  |  |  |
| `references/lhytaria-stand-embarrassed.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-embarrassed.png |  |  |  |  |  |  |
| `references/lhytaria-stand-full-back.png` | R3 | reference:source-for:cutouts/lhytaria-stand-full-back.png |  |  |  |  |  |  |
| `references/lhytaria-stand-full-profile.png` | R3 | reference:source-for:cutouts/lhytaria-stand-full-profile.png |  |  |  |  |  |  |
| `references/lhytaria-stand-full-three-quarter.png` | R3 | reference:source-for:cutouts/lhytaria-stand-full-three-quarter.png |  |  |  |  |  |  |
| `references/lhytaria-stand-neutral.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-neutral.png |  |  |  |  |  |  |
| `references/lhytaria-stand-shocked.jpg` | R3 | reference:source-for:cutouts/lhytaria-stand-shocked.png |  |  |  |  |  |  |
| `references/lhytaria-walk-full-front-v2.png` | R3 | reference:source-for:cutouts/lhytaria-walk-full-front-v2.png |  |  |  |  |  |  |
| `references/lhytaria-walk-full-front.png` | R3 | reference:source-for:cutouts/lhytaria-walk-full-front.png |  |  |  |  |  |  |
| `references/lillith-arms-crossed-full-front.png` | R3 | reference:source-for:cutouts/lillith-arms-crossed-full-front.png |  |  |  |  |  |  |
| `references/lillith-challenge-raw.jpg` | R3 | reference:source-for:cutouts/lillith-challenge.png |  |  |  |  |  |  |
| `references/lillith-close-amused-raw.jpg` | R3 | reference:source-for:cutouts/lillith-close-amused.png |  |  |  |  |  |  |
| `references/lillith-close-angry.jpg` | R3 | reference:source-for:cutouts/lillith-close-angry.png |  |  |  |  |  |  |
| `references/lillith-close-challenged.jpg` | R3 | reference:source-for:cutouts/lillith-close-challenged.png |  |  |  |  |  |  |
| `references/lillith-close-defensive.jpg` | R3 | reference:source-for:cutouts/lillith-close-defensive.png |  |  |  |  |  |  |
| `references/lillith-close-desk-focused.jpg` | R3 | reference:source-for:cutouts/lillith-close-desk-focused.png |  |  |  |  |  |  |
| `references/lillith-close-desk-neutral.jpg` | R3 | reference:source-for:cutouts/lillith-close-desk-neutral.png |  |  |  |  |  |  |
| `references/lillith-close-desk-wary-v2.jpg` | R3 | reference:source-for:cutouts/lillith-close-desk-wary-v2.png |  |  |  |  |  |  |
| `references/lillith-close-desk-wary.jpg` | R3 | reference:source-for:cutouts/lillith-close-desk-wary.png |  |  |  |  |  |  |
| `references/lillith-close-focused.jpg` | R3 | reference:source-for:cutouts/lillith-close-focused.png |  |  |  |  |  |  |
| `references/lillith-close-hero-heroic.jpg` | R3 | reference:source-for:cutouts/lillith-close-hero-heroic.png |  |  |  |  |  |  |
| `references/lillith-close-neutral.jpg` | R3 | reference:source-for:cutouts/lillith-close-neutral.png |  |  |  |  |  |  |
| `references/lillith-close-skeptical.jpg` | R3 | reference:source-for:cutouts/lillith-close-skeptical.png |  |  |  |  |  |  |
| `references/lillith-close-wary.jpg` | R3 | reference:source-for:cutouts/lillith-close-wary.png |  |  |  |  |  |  |
| `references/lillith-command-full-front.png` | R3 | reference:source-for:cutouts/lillith-command-full-front.png |  |  |  |  |  |  |
| `references/lillith-guard-defensive.jpg` | R3 | reference:source-for:cutouts/lillith-guard-defensive.png |  |  |  |  |  |  |
| `references/lillith-hero-heroic.jpg` | R3 | reference:source-for:cutouts/lillith-hero-heroic.png |  |  |  |  |  |  |
| `references/lillith-lean-amused-v2.jpg` | R3 | reference:source-for:cutouts/lillith-lean-amused-v2.png |  |  |  |  |  |  |
| `references/lillith-lean-amused.jpg` | R3 | reference:source-for:cutouts/lillith-lean-amused.png |  |  |  |  |  |  |
| `references/lillith-lean-smirk-raw.jpg` | R3 | reference:source-for:cutouts/lillith-lean-smirk.png |  |  |  |  |  |  |
| `references/lillith-portrait.jpg` | R3 | reference:portrait:lillith |  |  |  |  |  |  |
| `references/lillith-sit-full-front.png` | R3 | reference:source-for:cutouts/lillith-sit-full-front.png |  |  |  |  |  |  |
| `references/lillith-stand-afraid.jpg` | R3 | reference:source-for:cutouts/lillith-stand-afraid.png |  |  |  |  |  |  |
| `references/lillith-stand-angry.jpg` | R3 | reference:source-for:cutouts/lillith-stand-angry.png |  |  |  |  |  |  |
| `references/lillith-stand-challenged.jpg` | R3 | reference:source-for:cutouts/lillith-stand-challenged.png |  |  |  |  |  |  |
| `references/lillith-stand-embarrassed.jpg` | R3 | reference:source-for:cutouts/lillith-stand-embarrassed.png |  |  |  |  |  |  |
| `references/lillith-stand-full-three-quarter.png` | R3 | reference:source-for:cutouts/lillith-stand-full-three-quarter.png |  |  |  |  |  |  |
| `references/lillith-stand-neutral.jpg` | R3 | reference:source-for:cutouts/lillith-stand-neutral.png |  |  |  |  |  |  |
| `references/lillith-stand-shocked.jpg` | R3 | reference:source-for:cutouts/lillith-stand-shocked.png |  |  |  |  |  |  |
| `references/lillith-walk-focused.jpg` | R3 | reference:source-for:cutouts/lillith-walk-focused.png |  |  |  |  |  |  |
| `references/lillith-walk-neutral.jpg` | R3 | reference:source-for:cutouts/lillith-walk-neutral.png |  |  |  |  |  |  |
| `references/morrow-stand-tense.jpg` | R3 | reference:source-for:cutouts/morrow-stand-tense.png |  |  |  |  |  |  |
| `references/shinon-arms-crossed-full-front.png` | R3 | reference:source-for:cutouts/shinon-arms-crossed-full-front.png |  |  |  |  |  |  |
| `references/shinon-close-arms-crossed-focused.jpg` | R3 | reference:source-for:cutouts/shinon-close-arms-crossed-focused.png |  |  |  |  |  |  |
| `references/shinon-close-challenged.jpg` | R3 | reference:source-for:cutouts/shinon-close-challenged.png |  |  |  |  |  |  |
| `references/shinon-close-concerned-raw.jpg` | R3 | reference:source-for:cutouts/shinon-close-concerned.png |  |  |  |  |  |  |
| `references/shinon-close-concerned-v2.jpg` | R3 | reference:source-for:cutouts/shinon-close-concerned-v2.png |  |  |  |  |  |  |
| `references/shinon-close-desk-focused.jpg` | R3 | reference:source-for:cutouts/shinon-close-desk-focused.png |  |  |  |  |  |  |
| `references/shinon-close-desk-neutral.jpg` | R3 | reference:source-for:cutouts/shinon-close-desk-neutral.png |  |  |  |  |  |  |
| `references/shinon-close-desk-wary-v2.jpg` | R3 | reference:source-for:cutouts/shinon-close-desk-wary-v2.png |  |  |  |  |  |  |
| `references/shinon-close-desk-wary.jpg` | R3 | reference:source-for:cutouts/shinon-close-desk-wary.png |  |  |  |  |  |  |
| `references/shinon-close-focused-red.jpg` | R3 | reference:source-for:cutouts/shinon-close-focused-red.png |  |  |  |  |  |  |
| `references/shinon-close-hero-heroic.jpg` | R3 | reference:source-for:cutouts/shinon-close-hero-heroic.png |  |  |  |  |  |  |
| `references/shinon-close-neutral-red.jpg` | R3 | reference:source-for:cutouts/shinon-close-neutral-red.png |  |  |  |  |  |  |
| `references/shinon-close-skeptical-v2.jpg` | R3 | reference:source-for:cutouts/shinon-close-skeptical-v2.png |  |  |  |  |  |  |
| `references/shinon-close-skeptical.jpg` | R3 | reference:source-for:cutouts/shinon-close-skeptical.png |  |  |  |  |  |  |
| `references/shinon-close-wary-red.jpg` | R3 | reference:source-for:cutouts/shinon-close-wary-red.png |  |  |  |  |  |  |
| `references/shinon-command-focused.jpg` | R3 | reference:source-for:cutouts/shinon-command-focused.png |  |  |  |  |  |  |
| `references/shinon-command-raw.jpg` | R3 | reference:source-for:cutouts/shinon-command.png |  |  |  |  |  |  |
| `references/shinon-guard-wary.jpg` | R3 | reference:source-for:cutouts/shinon-guard-wary.png |  |  |  |  |  |  |
| `references/shinon-hero-heroic.jpg` | R3 | reference:source-for:cutouts/shinon-hero-heroic.png |  |  |  |  |  |  |
| `references/shinon-lean-full-front.png` | R3 | reference:source-for:cutouts/shinon-lean-full-front.png |  |  |  |  |  |  |
| `references/shinon-portrait.jpg` | R3 | reference:portrait:shinon |  |  |  |  |  |  |
| `references/shinon-sit-full-front.png` | R3 | reference:source-for:cutouts/shinon-sit-full-front.png |  |  |  |  |  |  |
| `references/shinon-stand-afraid-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-afraid.png |  |  |  |  |  |  |
| `references/shinon-stand-afraid.jpg` | R3 | reference:source-for:cutouts/shinon-stand-afraid.png |  |  |  |  |  |  |
| `references/shinon-stand-angry-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-angry.png |  |  |  |  |  |  |
| `references/shinon-stand-challenged-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-challenged-orange.png |  |  |  |  |  |  |
| `references/shinon-stand-challenged-red.jpg` | R3 | reference:source-for:cutouts/shinon-stand-challenged-red.png |  |  |  |  |  |  |
| `references/shinon-stand-embarrassed-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-embarrassed.png |  |  |  |  |  |  |
| `references/shinon-stand-embarrassed.jpg` | R3 | reference:source-for:cutouts/shinon-stand-embarrassed.png |  |  |  |  |  |  |
| `references/shinon-stand-full-back.png` | R3 | reference:source-for:cutouts/shinon-stand-full-back.png |  |  |  |  |  |  |
| `references/shinon-stand-full-profile.png` | R3 | reference:source-for:cutouts/shinon-stand-full-profile.png |  |  |  |  |  |  |
| `references/shinon-stand-full-three-quarter.png` | R3 | reference:source-for:cutouts/shinon-stand-full-three-quarter.png |  |  |  |  |  |  |
| `references/shinon-stand-neutral-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-neutral.png |  |  |  |  |  |  |
| `references/shinon-stand-neutral.jpg` | R3 | reference:source-for:cutouts/shinon-stand-neutral.png |  |  |  |  |  |  |
| `references/shinon-stand-shocked-orange.jpg` | R3 | reference:source-for:cutouts/shinon-stand-shocked.png |  |  |  |  |  |  |
| `references/shinon-stand-shocked.jpg` | R3 | reference:source-for:cutouts/shinon-stand-shocked.png |  |  |  |  |  |  |
| `references/shinon-terminal-neutral-raw.jpg` | R3 | reference:source-for:cutouts/shinon-terminal-neutral.png |  |  |  |  |  |  |
| `references/shinon-walk-neutral.jpg` | R3 | reference:source-for:cutouts/shinon-walk-neutral.png |  |  |  |  |  |  |
| `references/shinon-walk-wary.jpg` | R3 | reference:source-for:cutouts/shinon-walk-wary.png |  |  |  |  |  |  |
| `references/sources.json` | R3 | store:reference-manifest |  |  |  |  |  |  |
| `references/vannon-arms-crossed-close-front.png` | R3 | reference:source-for:cutouts/vannon-arms-crossed-close-front.png |  |  |  |  |  |  |
| `references/vannon-close-angry-v2.jpg` | R3 | reference:source-for:cutouts/vannon-close-angry-v2.png |  |  |  |  |  |  |
| `references/vannon-close-angry.jpg` | R3 | reference:source-for:cutouts/vannon-close-angry.png |  |  |  |  |  |  |
| `references/vannon-close-challenged.jpg` | R3 | reference:source-for:cutouts/vannon-close-challenged.png |  |  |  |  |  |  |
| `references/vannon-close-concerned.jpg` | R3 | reference:source-for:cutouts/vannon-close-concerned.png |  |  |  |  |  |  |
| `references/vannon-close-defensive-raw.jpg` | R3 | reference:source-for:cutouts/vannon-close-defensive.png |  |  |  |  |  |  |
| `references/vannon-close-desk-focused-v2.jpg` | R3 | reference:source-for:cutouts/vannon-close-desk-focused-v2.png |  |  |  |  |  |  |
| `references/vannon-close-desk-focused.jpg` | R3 | reference:source-for:cutouts/vannon-close-desk-focused.png |  |  |  |  |  |  |
| `references/vannon-close-desk-neutral.jpg` | R3 | reference:source-for:cutouts/vannon-close-desk-neutral.png |  |  |  |  |  |  |
| `references/vannon-close-desk-wary.jpg` | R3 | reference:source-for:cutouts/vannon-close-desk-wary.png |  |  |  |  |  |  |
| `references/vannon-close-focused.jpg` | R3 | reference:source-for:cutouts/vannon-close-focused.png |  |  |  |  |  |  |
| `references/vannon-close-hero-heroic.jpg` | R3 | reference:source-for:cutouts/vannon-close-hero-heroic.png |  |  |  |  |  |  |
| `references/vannon-close-neutral.jpg` | R3 | reference:source-for:cutouts/vannon-close-neutral.png |  |  |  |  |  |  |
| `references/vannon-close-skeptical.jpg` | R3 | reference:source-for:cutouts/vannon-close-skeptical.png |  |  |  |  |  |  |
| `references/vannon-close-wary.jpg` | R3 | reference:source-for:cutouts/vannon-close-wary.png |  |  |  |  |  |  |
| `references/vannon-command-close-front.png` | R3 | reference:source-for:cutouts/vannon-command-close-front.png |  |  |  |  |  |  |
| `references/vannon-command-focused.jpg` | R3 | reference:source-for:cutouts/vannon-command-focused.png |  |  |  |  |  |  |
| `references/vannon-desk-guarded-raw.jpg` | R3 | reference:source-for:cutouts/vannon-desk-guarded.png |  |  |  |  |  |  |
| `references/vannon-guard-close-front.png` | R3 | reference:source-for:cutouts/vannon-guard-close-front.png |  |  |  |  |  |  |
| `references/vannon-hero-heroic.jpg` | R3 | reference:source-for:cutouts/vannon-hero-heroic.png |  |  |  |  |  |  |
| `references/vannon-lean-close-front.png` | R3 | reference:source-for:cutouts/vannon-lean-close-front.png |  |  |  |  |  |  |
| `references/vannon-portrait.jpg` | R3 | reference:portrait:vannon |  |  |  |  |  |  |
| `references/vannon-sit-close-front.png` | R3 | reference:source-for:cutouts/vannon-sit-close-front.png |  |  |  |  |  |  |
| `references/vannon-stand-afraid.jpg` | R3 | reference:source-for:cutouts/vannon-stand-afraid.png |  |  |  |  |  |  |
| `references/vannon-stand-angry.jpg` | R3 | reference:source-for:cutouts/vannon-stand-angry.png |  |  |  |  |  |  |
| `references/vannon-stand-challenged.jpg` | R3 | reference:source-for:cutouts/vannon-stand-challenged.png |  |  |  |  |  |  |
| `references/vannon-stand-defensive.jpg` | R3 | reference:source-for:cutouts/vannon-stand-defensive.png |  |  |  |  |  |  |
| `references/vannon-stand-embarrassed.jpg` | R3 | reference:source-for:cutouts/vannon-stand-embarrassed.png |  |  |  |  |  |  |
| `references/vannon-stand-neutral.jpg` | R3 | reference:source-for:cutouts/vannon-stand-neutral.png |  |  |  |  |  |  |
| `references/vannon-stand-shocked.jpg` | R3 | reference:source-for:cutouts/vannon-stand-shocked.png |  |  |  |  |  |  |
| `references/vannon-stand-wary-raw.jpg` | R3 | reference:source-for:cutouts/vannon-stand-wary.png |  |  |  |  |  |  |
| `references/vannon-walk-close-front.png` | R3 | reference:source-for:cutouts/vannon-walk-close-front.png |  |  |  |  |  |  |
| `references/vannon-walk-focused-v2.jpg` | R3 | reference:source-for:cutouts/vannon-walk-focused-v2.png |  |  |  |  |  |  |
| `references/vannon-walk-focused.jpg` | R3 | reference:source-for:cutouts/vannon-walk-focused.png |  |  |  |  |  |  |
| `references/vannon-walk-neutral.jpg` | R3 | reference:source-for:cutouts/vannon-walk-neutral.png |  |  |  |  |  |  |
| `references/vex-close-amused.jpg` | R3 | reference:source-for:cutouts/vex-close-amused.png |  |  |  |  |  |  |
| `references/vex-close-angry.jpg` | R3 | reference:source-for:cutouts/vex-close-angry.png |  |  |  |  |  |  |
| `references/vex-close-challenged.jpg` | R3 | reference:source-for:cutouts/vex-close-challenged.png |  |  |  |  |  |  |
| `references/vex-close-defensive-tq.jpg` | R3 | reference:source-for:cutouts/vex-close-defensive-tq.png |  |  |  |  |  |  |
| `references/vex-close-defensive.jpg` | R3 | reference:source-for:cutouts/vex-close-defensive.png |  |  |  |  |  |  |
| `references/vex-close-neutral.jpg` | R3 | reference:source-for:cutouts/vex-close-neutral.png |  |  |  |  |  |  |
| `references/vex-close-skeptical.jpg` | R3 | reference:source-for:cutouts/vex-close-skeptical.png |  |  |  |  |  |  |
| `references/vex-close-wary.jpg` | R3 | reference:source-for:cutouts/vex-close-wary.png |  |  |  |  |  |  |
| `references/vex-command-challenged.jpg` | R3 | reference:source-for:cutouts/vex-command-challenged.png |  |  |  |  |  |  |
| `references/vex-stand-cold-v2.jpg` | R3 | reference:source-for:cutouts/vex-stand-cold-v2.png |  |  |  |  |  |  |
| `references/vex-stand-cold.jpg` | R3 | reference:source-for:cutouts/vex-stand-cold.png |  |  |  |  |  |  |
| `references/vex-stand-defensive.jpg` | R3 | reference:source-for:cutouts/vex-stand-defensive.png |  |  |  |  |  |  |
| `references/vex-stand-neutral.jpg` | R3 | reference:source-for:cutouts/vex-stand-neutral.png |  |  |  |  |  |  |
| `references/vex-walk-challenged.jpg` | R3 | reference:source-for:cutouts/vex-walk-challenged.png |  |  |  |  |  |  |
| `references/vex-walk-wary.jpg` | R3 | reference:source-for:cutouts/vex-walk-wary.png |  |  |  |  |  |  |

</details>

## 5. Contract-Lücken

Der Vertrag ist an keiner Stelle geändert worden. Jede Lücke ist dokumentiert, und die Sortierung lief mit der nächstbesten belegten Regel weiter — kein Abbruch.

### 5.1 Was der Vertrag wirklich festlegt

Es sind jetzt zwei Verträge, und sie decken sich nicht:

- **Webkit-Factory:** `cast.json` (4 Figuren × 3 Slots, je `pose`/`emotion`/`framing`/`anchors`), `templates.json` (`emotions` 16, `states` 3, `framings` 2, `angles` `a|b`), Rezept-Sprache (`shot` ∈ wide/medium/close, `view` ∈ front/left/right/back).
- **Store:** `MANIFEST.json` (generiert aus `scripts/lib/matrix.mjs`): 6 Figuren, 10 Posen, 2 Framings, 13 Emotionen, 4 Winkel (`front|three-quarter|profile|back`), Slot-Grammatik `<character>-<pose>-<framing>-<emotion>-<angle>`, `requiredSlots: 6240`, `filled: 124`, `gaps: 6116`.

124 von 6240 Slots sind gefüllt (2,0 %). Das ist keine Panne, das ist der Vertrag, der größer ist als das Lager — und der Grund, warum die 12 Webkit-Slots funktionieren und alles andere Handarbeit ist.

### 5.2 Die Lücken aus der Sortierung

| ID | Lücke | Beispiele |
|---|---|---|
| `G-bg-view` | background files carry no view token, but the contract names a view (front/left/right/back) per panel | `backgrounds/backstreet-clear-night.jpg`, `backgrounds/backstreet-dawn.jpg`, `backgrounds/backstreet-fog-night.jpg` |
| `G-bg-variant` | suffixes legacy/v2/rack/desk-close are versions, not contract views or times; the contract has no field for them | `backgrounds/city-street-night-legacy.jpg`, `backgrounds/rooftop-night-dusk-legacy.jpg`, `backgrounds/server-room-rack.jpg` |
| `G-bg-scene` | the file matches no locks/location-*.json scene id; mapped to a scene by name only | `backgrounds/delivery-robot-rain.jpg`, `backgrounds/service-door-night.jpg`, `backgrounds/vannon-desk-night-v2.jpg` |
| `G-index-blind` | index/cutouts.json leaves pose/framing/emotion "unknown" on 8 of the 12 official slot files | `cutouts/lhytaria-arms-crossed.png`, `cutouts/lhytaria-edit-focused.png`, `cutouts/lillith-challenge.png` |
| `G-hero-pose` | pose "hero" exists in 8 cutouts and in cast/*.json but in no contract slot; splash vs action is undefined | `cutouts/lhytaria-close-hero-heroic.png`, `cutouts/lhytaria-hero-heroic.png`, `cutouts/lillith-close-hero-heroic.png` |
| `G-cast-scope` | the contract has 4 characters; the store ships 6 (vex 15 files, morrow 1) with their own cast packs | `cutouts/morrow-stand-tense.png`, `cutouts/vex-close-amused.png`, `cutouts/vex-close-angry.png` |
| `G-namespace` | tpl-* derivatives live in cutouts/ and carry their own axis string (emotion-state-framing-angle) that matches no contract field set | `cutouts/tpl-lhytaria-critical-standard-close-a.png`, `cutouts/tpl-lhytaria-critical-standard-close-b.png`, `cutouts/tpl-lhytaria-critical-standard-full-a.png` |
| `G-extra-slot` | extras have role and view but no contract slot; the contract has no crowd/side-character layer | `extras/animal-crow-perched.png`, `extras/animal-dog-stray.png`, `extras/extra-cat-stray.png` |
| `G-fx-namespace` | two naming styles in one family (fx-rain vs rain-fine) and effect ids that do not match the composer vocabulary | `fx/dust-motes.png`, `fx/fog-vignette.png`, `fx/fx-fog.png` |
| `G-inbox-stale` | inbox holds an unindexed image that has a family; assets:check only walks families, so inbox is never checked | `inbox/workshop-desk-wide.jpg` |
| `G-palette-scope` | the contract names a POV colour per character but has no asset id for a palette; one store file serves all four | `palettes/chapter01-pov.json` |
| `G-prop-hand` | props have no hand anchor and no contract slot that binds a prop to a figure; the contract only has cast slots | `props/badge.png`, `props/data-drive.png`, `props/door-handle.png` |
| `G-emotion-missing` | the new batch names no emotion, but the MANIFEST slot grammar requires one | `cutouts/lhytaria-challenge-full-front.png`, `cutouts/shinon-stand-full-back.png` |
| `G-bg-state` | time, weather and damage live in the file name, the contract has no field for them | `backgrounds/backstreet-rain-night-front-damaged.png`, `backgrounds/backstreet-fog-night.jpg` |
| `G-license-drift` | **geschlossen:** LICENSING.md sagt CC BY 4.0, der Index sagt jetzt dasselbe; `assets:check` erzwingt es | `index/cutouts.json`, `index/references.json` |

### 5.3 Die Lücken, die erst beim Hinsehen sichtbar wurden

**G-naming — die Dateinamen-Grammatik ist nicht eindeutig.** Gefordert ist `<character>-<pose>-<framing>-<emotion>-<angle>`. Real: 2 bis 5 Hyphen-Tokens, und Werte enthalten selbst Hyphens (`arms-crossed`, `three-quarter`). `lhytaria-stand-full-three-quarter.png` hat 5 Tokens, aber kein Emotionsfeld; `shinon-arms-crossed-full-front.png` hat 5 Tokens, weil die Pose zwei braucht. Aus dem Namen ist nicht entscheidbar, welches Token welches Feld ist. Folge: `scripts/lib/matrix.mjs` rät und lässt 66 von 344 Cutouts `unfiled`.

**G-emotion-missing — die neue Charge lässt das Emotionsfeld weg.** 20 der 25 neuen Cutouts tragen 4 Tokens (`<figur>-<pose>-<framing>-<angle>`), 5 tragen 5. Keiner nennt eine Emotion. `MANIFEST.contract.slot` verlangt sie. Die Dateien sind also nach der eigenen Regel nicht benannt — und ein Beat mit `emotion.to` kann sie nicht auswählen.

**G-framing-boundary — „close“ hat keine Grenze.** Es gibt keine Pixeldefinition. Die einzige Zahl im Repo ist `CLOSE_FRAC` (36 % × 44 %) in `scripts/build-templates.mjs:38`, und die gilt für die Template-Matrix, nicht für den Vertrag. Ergebnis: „close“ reicht von einer 83 px breiten Streifenkopie (`tpl-*`) über 749 × 1223 (`vannon-arms-crossed-close-front`, Brustbild) bis zu 832 × 1101 (`lhytaria-close-skeptical`, Kopf). Ein Konsument kann daraus keine Skalierung ableiten.

**G-angle — drei Winkelsysteme, eins davon erst seit heute in Dateinamen.** `templates.json`: `a|b` (b = Spiegel). `matrix.mjs` / `MANIFEST`: `front|three-quarter|profile|back`. `cast.json`: **gar kein** Winkelfeld. Real: 25 neue Dateien tragen `front`, `back`, `profile` oder `three-quarter`; 3 alte tragen `-tq`; 192 `tpl-*` tragen `-a`/`-b`. Der Konsument (Webkit) kann keinen dieser drei Werte lesen.

**G-emotion-vocabulary — drei Emotionslisten.** `templates.json` 16 offizielle (4 je Figur), `matrix.mjs`/`MANIFEST` 13, Dateinamen ~17 freie Tokens (`afraid`, `angry`, `challenged`, `embarrassed`, `heroic`, `smirk`, `cold`, `tense` …). Keine Liste ist gegen die anderen abgeglichen. Ein Beat mit `emotion.to = "entsetzt"` kann keine Datei auswählen.

**G-shot-vs-framing — „wide/medium/full/close“ mischen zwei Achsen.** Das Rezept verlangt `slot.shot ∈ wide|medium|close`; `cast.json`, `templates.json` und `MANIFEST` kennen nur `full|close`. „medium“ und „wide“ haben keine Datei, `full` hat keinen Slot-Wert.

**G-slot-orthogonality — die 3 Slots sind keine Achse, sondern eine Ableitung.** In allen 12 offiziellen Varianten ist `dialogue` = framing close, `establishing` = full + sitzend/Editor, `action` = alles andere. Damit ist „Slot“ aus Pose + Framing ableitbar — und 124 Store-Dateien lassen sich nur über diese Ableitung zuordnen, nicht über den Vertrag. Wer eine sitzende Figur im Dialog braucht, hat keinen Slot.

**G-gaze — Blickrichtung existiert nirgends.** `cast.json`: 0 Treffer für `gaze`; die Store-Indizes führen `gaze: "unknown"`. Das README nennt das korrigiert, der Vertrag hat es nie gehabt.

**G-bg-state — Zeit und Wetter sind kein Feld.** `backstreet-dawn`, `-fog-night`, `-rain-night-front…right`, `backstreet-rain-night-front-damaged` liegen alle als „background“ im Index, ohne Feld für Zustand, View oder Schaden. Das Rezept kennt nur `{scene, view}`. Die Plates sind damit vorhanden und nicht adressierbar.

**G-bg-figure — „Hintergrund“ ist nicht als „leer“ definiert.** Zwei Plates enthalten die Figur, 9 von 28 sind byte-identisch mit Repo-Platten unter anderem Namen, 23 tragen keinen View-Token. Ein Rezept kann `{scene, view}` nennen, der Store kann es nicht garantieren.

**G-template-family — die 192 Matrix-Slots haben keine Familie.** Sie liegen als `kind: "reference"` in `index/cutouts.json` (192 von 344 Einträgen), also in der falschen Familie, und ihr Achsen-String (emotion-state-framing-angle) passt auf kein Vertragsfeld. Das Store-README behauptet „192 Slots = 192 Varianten“; im Audit sind es 96 Streifen-Crops und 96 Vollfiguren, 0 mit Vertragsanker.

**G-consumer-bridge — es gibt keinen Pfad vom Store in die Pipeline.** Webkit `AGENTS.md` sagt „the sync step is not built yet“; `grep -rn "factory-assets" --include='*.mjs'` = 0 Treffer. Der Vertrag beschreibt logical ids (`cast/vannon-stand-wary`), aber kein Code löst sie auf. Die Sortierung ist heute eine Fleißarbeit ohne Abnehmer — der Abnehmer muss erst gebaut werden.

**G-license-drift — geschlossen.** `LICENSING.md` stellt alle Bilder unter CC BY 4.0; 570 von 578 Index-Einträgen trugen `license: "internal"`, 8 tragen `OFL-1.1`. Die 570 sind auf `CC-BY-4.0` umgestellt, `licenses/fx.md` und `licenses/references.md` behaupten es nicht mehr anders, und `assets:check` lässt nur noch `CC-BY-4.0` und `OFL-1.1` durch. Der Test `an entry with license internal fails the check` hält die Regel offen.

## 6. Zahlen

Alle Befehle im Klon, Node v24.22.1, npm 11.19.1. Exit-Code jeweils direkt nach dem Befehl abgelesen.

**Vor dem Audit (`71ec4a3`, unverändert auf `main`):**

| Befehl | Ergebnis | Exit |
|---|---|---:|
| `npm run assets:check` | `0 violation(s) in 527 file(s), 8 family(ies)` | 0 |
| `npm test` | 79 Tests, 79 pass, 0 fail | 0 |
| `npm run assets:cast` | 6 Packs aus 319 Cutout-Einträgen, 100 unfiled | 0 |
| `npm run assets:index` | schreibt 527 Assets / 8 Familien — **committet lagen 12 / 1** | 0 |

**Fehlerprobe:** in einer Kopie einen Index-Eintrag entfernt → `violation fx/neon-bloom.png: file has no entry in its family index`, `1 violation(s)`, Exit 1, zweiter Lauf identisch. Der Check ist keine Gummistempel-Maschine.

**Was der Check nicht prüft:** die Größenregel. `familyStandard()` (`scripts/check.mjs:92`) nimmt den häufigsten Canvas nur, wenn er mindestens die Hälfte der Familie stellt. `cutouts/` hat 135 verschiedene Größen, der häufigste Canvas ist 12 von 344 (3,5 %) — also `null`, also keine Größenprüfung für Cutouts. Das ist der Grund, warum die 96 Streifen-Crops (83–254 px breit) grün durchlaufen.

**Nach dem Audit (dieser Branch):**

| Befehl | Ergebnis | Exit |
|---|---|---:|
| `npm run assets:index` | `index/assets.json: 578 asset(s) from 8 family(ies)` + `MANIFEST.json: 578 file(s), 6116 gap(s), 15 doubled slot(s), 15 superseded` | 0 |
| `npm run assets:check` | `0 violation(s) in 578 file(s), 8 family(ies)` — mit 147 `drop`-Markierungen im Index | 0 |
| `npm run assets:cast` | 6 Packs aus 344 Cutout-Einträgen; unfiled **100 → 66**, weil `drop`/`supersededBy` nicht mehr als Cast-Material zählen | 0 |
| `npm run assets:gallery` | `README.md rebuilt from the indexes`: Cutouts 204 → 344, Plates 9 → 28, Effekte 4 → 16, Referenzen 18 → 170 | 0 |
| `npm test` | 81 Tests, 81 pass, 0 fail | 0 |

Index-Status nach dem Audit: `keep 413`, `regenerate 18`, `drop 147` (Summe 578). `MANIFEST.counts.byStatus` bucketed anders (`keep 409`, `regenerate 16`, `drop 138`, `superseded 15`): es zählt `supersededBy` vor dem Status.

## 7. Verbraucher

Gemessen als Namensabgleich: kommt der Dateiname (ohne Endung) irgendwo in Webkit-Factory vor (.mjs/.js/.json/.md/.html/.yml)? Das ist kein Nachweis, dass niemand eine Datei liest — es ist der Nachweis, dass der Name nirgends auftaucht. Der echte Read ist zusätzlich geprüft: `grep -rn "factory-assets" --include='*.mjs'` = **0 Treffer**, und die Loader zeigen auf Repo-Pfade.

| Familie | Dateien | Runtime-Verbraucher | nie genannt | ungenutzt |
|---|---:|---:|---:|---:|
| `cutouts/` | 344 | 12 (über Repo-Kopien) | 331 | 96,5 % |
| `backgrounds/` | 28 | 0 (9 sind Byte-Quelle für Repo-Platten) | 10 | 100 % |
| `fx/` | 16 | 0 (Composer kennt 5 prozedurale IDs; die 16 Treffer sind Namenskollisionen) | 0 | 100 % |
| `props/` | 3 | 0 (3 Namens-Treffer in Referenz-Notizen, kein Read) | 0 | 100 % |
| `extras/` | 8 | 0 | 8 | 100 % |
| `fonts/` | 8 | 0 Store-Reads (Repo hat eigene Kopien) | — | 100 % |
| `references/` | 170 | 0 | 164 | 100 % |
| `palettes/` | 1 | 0 | — | 100 % |
| `cast/` | 6 | 0 | — | 100 % |
| `locks/` | 13 | 0 | — | 100 % |

Belege: `chapter01/v2/composer-layers.mjs:95-106` löst `image(rel)` gegen `ROOT` = Webkit-Factory auf; `chapter01/v2/cast.mjs:8-10` liest `assets/chapter01/v2/cast/cutouts/`; `chapter01/v2/effects.mjs:219-223` kennt nur `speedlines, wind, bulb, mechanical, rim`, alle prozedural; `chapter01/v2/composer.mjs:22` nimmt `assets/fonts`.

## 8. Widersprüche: Behauptung gegen Messung

| Behauptung | Ort | Messung |
|---|---|---|
| „`index/assets.json` — the one sorted list“ | Store `AGENTS.md` (alt) | committet 12 Assets / 1 Familie; Builder schreibt 527 / 8 (`git diff` = 1 Datei, 10 958 Einfügungen) → in diesem Branch repariert |
| „319 file(s)“ in `cutouts` | Store `README.md`, Rebuild aus PR #36 | 344 auf der Platte — der Rebuild lief vor der zweiten Charge |
| „27 file(s)“ in `backgrounds` | Store `README.md` | 28 |
| „145 file(s)“ in `references` | Store `README.md` | 170 |
| `cast/<character>/<character>-<pose>.png` | Webkit `AGENTS.md` | `cast/` enthält 6 `<char>.json`-Packs, keine Bilder |
| „27 Plates / 16 Effekte fehlen im Index“ | Webkit `docs/bestandsliste-webnovel.md` | seit `main` falsch: beide sind vollständig indiziert |
| „`assets.json` kennt 12 von ≥83 Cutouts“ | Webkit `docs/bestandsliste-webnovel.md` | der Builder kennt 344; nur die committete Datei war alt |
| „192 Slots = 192 Varianten“ | Store `scripts/gallery-template.md` | 96 Close-Streifen (83–254 px breit) + 96 Vollfiguren, 0 mit Vertragsanker, 12 offiziell |
| `MANIFEST.contract.slot` = 5 Felder mit Emotion | Store `MANIFEST.json` | 20 von 25 neuen Cutouts haben 4 Tokens, keine Emotion |
| Bilder stehen unter CC BY 4.0 | Store `LICENSING.md` | 570 von 578 Index-Einträgen sagten `license: "internal"` — behoben, jetzt `CC-BY-4.0` in allen 570 |

## 9. Grenzen dieser Prüfung

- Geprüft wurde bei 250 × 320 px pro Zelle plus gezielte 1:1-Messungen. Ein Saum von 1–2 px ist auf dem Kontaktbogen nicht sichtbar; die Bright-Edge-Zahl deckt ihn ab, das Auge nicht.
- Die zweite Charge (51 Bilder) wurde nach dem Rebase angesehen, aber nicht mit derselben Tiefe wie die ersten 518 (keine 1:1-Nachmessung jeder Datei, nur Metriken für die 25 Cutouts).
- Kein Bild wurde im Browser gerendert. Ausgesagt ist die Qualität der Datei, nicht die der komponierten Seite.
- Lizenzen wurden nicht juristisch geprüft. `LICENSING.md` und `LICENSE` sagen CC BY 4.0 für Bilder, OFL für Schriften, AGPL für Code; der Index sagt jetzt dasselbe (G-license-drift geschlossen). Ob das für eine Veröffentlichung reicht, ist eine Entscheidung, keine Messung.
- `inbox/workshop-desk-wide.jpg` ist unindiziert, 1392 × 752, mit eingebrannten Letterbox-Balken; beurteilt (`regenerate`), aber nicht einsortiert, weil `inbox/` keine Familie ist.

## 10. Arbeitsliste

`regenerate` (16 Dateien — der Auftrag an den nächsten Render-Lauf):

- `backgrounds/stairwell-night-legacy.jpg` — already marked; visibly soft/upscaled
- `backgrounds/stairwell-night.jpg` — a 64 px wide pure-white column runs down the left edge (measured `leftWhiteCols 64`); baked frame, shows as a white bar in any full-bleed use
- `backgrounds/vannon-desk-night.jpg` — contains a seated character — a character shot, not a plate; already marked
- `backgrounds/vannon-street-night.jpg` — contains a standing character with headphones — not a plate; already marked
- `backgrounds/workshop-night.jpg` — baked white frame: 14 white rows at the top and 13 white columns at the left edge (measured)
- `cutouts/lhytaria-stand-challenged.png` — Feet are cut by the bottom edge (bottom row 17.7% opaque, 0 px padding); the figure is incomplete.
- `cutouts/lhytaria-stand-embarrassed.png` — Legs run out of the bottom edge (43.4% opaque bottom row, 0 px padding); no feet.
- `cutouts/lillith-stand-challenged.png` — Legs cut by the bottom edge (13.4% opaque bottom row, 0 px padding).
- `cutouts/lillith-stand-embarrassed.png` — Legs cut by the bottom edge (34.2% opaque bottom row, 0 px padding).
- `cutouts/shinon-stand-challenged-orange.png` — Feet cut by the bottom edge (14.2% opaque bottom row, 0 px padding); also the only challenged stand, so it cannot be dropped.
- `cutouts/shinon-stand-embarrassed.png` — Blush and hand at the chest read well, but the legs run out of the bottom edge (36.5% opaque bottom row, 0 px padding).
- `cutouts/vannon-stand-neutral.png` — plaid/circuit texture and neon-blue trouser stripes are burned into the file; source raw is plain brown jacket (index already marks it regenerate)
- `cutouts/vex-close-defensive.png` — at 100 % the ring and little finger merge into one mass; the hand is the whole point of the pose
- `extras/extra-cat-stray.png` — green grass/moss residue around the paws; already marked
- `extras/extra-salaryman-umbrella.png` — umbrella handle merges with the hand and a dark band runs across the left arm; already marked
- `inbox/workshop-desk-wide.jpg` — 1392x752 landscape with baked black letterbox bar at the bottom and white margins; not keyed, not indexed, no plate canvas. It is an unsorted drop — the inbox README calls that a broken promise, not a backlog

`drop` (147 Dateien, keine gelöscht; 138 `tpl-*`, 9 Duplikate/falscher Inhalt):

- `cutouts/lhytaria-walk-full-front.png` → ersetzt durch `cutouts/lhytaria-walk-full-front-v2.png` — second render of the same slot; MANIFEST.duplicates names cutouts/lhytaria-walk-full-front-v2.png the winner
- `cutouts/lillith-lean-amused.png` → ersetzt durch `cutouts/lillith-lean-amused-v2.png` — A grey wall is baked into the alpha as part of the cutout, and the clean v2 of the same pose exists; supersededBy lillith-lean-amused-v2.png. File stays on disk.
- `cutouts/shinon-stand-embarrassed-green.png` → ersetzt durch `cutouts/shinon-stand-embarrassed.png` — Same pose as shinon-stand-embarrassed.png (alpha IoU 83.8%) with a green cast and the feet cut; the neutral file is the better copy. supersededBy shinon-stand-embarrassed.png.
- `cutouts/shinon-stand-neutral-green.png` → ersetzt durch `cutouts/shinon-stand-neutral.png` — Same pose as shinon-stand-neutral.png (alpha IoU 88.7%), green cast, no contract axis for colour. supersededBy shinon-stand-neutral.png.
- `cutouts/shinon-stand-shocked-green.png` → ersetzt durch `cutouts/shinon-stand-shocked.png` — Same pose as shinon-stand-shocked.png (alpha IoU 87.4%), green cast. supersededBy shinon-stand-shocked.png.
- `cutouts/vannon-close-angry.png` → ersetzt durch `cutouts/vannon-close-angry-v2.png` — near-identical twin of `-v2` (same framing, same expression, softer jaw); superseded by `vannon-close-angry-v2.png`
- `cutouts/vannon-close-desk-focused.png` → ersetzt durch `cutouts/vannon-close-desk-focused-v2.png` — duplicate of `-v2`, same pose and grade; superseded by `vannon-close-desk-focused-v2.png`
- `cutouts/vannon-walk-focused.png` → ersetzt durch `cutouts/vannon-walk-focused-v2.png` — same walking pose as `-v2`, only the grade differs; superseded by `vannon-walk-focused-v2.png`
- `cutouts/vex-stand-cold.png` → ersetzt durch `cutouts/vex-stand-cold-v2.png` — arms-crossed twin of `-v2`; superseded by `vex-stand-cold-v2.png`
- die 138 `cutouts/tpl-*` — Ableitungen von 12 Mastern im falschen Namensraum; vollständige Liste in `inbox/sorting-notes.md`
