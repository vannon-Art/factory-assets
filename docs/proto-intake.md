# Prototypen-Aufnahme: die Repo-Bilder ohne Store-Entsprechung

Arbeitsliste: `Webkit-Factory/docs/store-gaps.md` und `docs/store-inventory.json`
dort, Stand `9faf680` (Merge #35). Store-Basis der Prüfung: `main` = `945556ae`,
621 Dateien. Der Store ist während der Arbeit weitergezogen (`7e874e6`, Merge #47,
627 Dateien); die Aufnahme ist darauf rebased und dort erneut geprüft.

Alle Zahlen hier sind gemessen: jede Datei wurde gelesen, gehasht und gegen den
Store-Index geprüft. Kein Bild wurde erzeugt, keines gelöscht, in
`Webkit-Factory` wurde nichts geschrieben.

## Ergebnis

| | vorher | nachher |
|---|---:|---:|
| Repo-Bilder in `Webkit-Factory` | 391 | 391 |
| davon ohne Store-Entsprechung | 191 | **0** |
| Dateien im Store | 621 (Prüfstand) | 754 (627 + 127) |
| Familien im Store | 8 | 9 (`proto`) |

Geprüft: **191** Dateien aus der Lücke-Liste. Übernommen: **127** (einmal pro
Inhalt). Übersprungen: **64**, alle mit demselben Grund: byte-identische
Zweitkopie einer bereits übernommenen Datei. Kaputt: **0**. Unlesbar: **0**.
Ohne Commit-Herkunft: **0**.

## Prüfung pro Datei, nicht pro Liste

Die Liste wurde nicht geglaubt, sondern nachgerechnet: für jede der 191 Dateien
wurde der sha256 frisch aus den Bytes gebildet und gegen alle 621 Einträge des
Store-Index gehalten.

- Treffer: **0**. Keine der 191 Dateien liegt byte-identisch im Store; die Liste
  war zum Store-Stand `945556ae` korrekt.
- Ein Fast-Treffer, der die Prüfung braucht:
  `assets/chapter01/v2/cast/cutouts/lhytaria-close-skeptical.png` heißt im Store
  genauso (`cutouts/lhytaria-close-skeptical.png`), ist aber **nicht** dieselbe
  Datei: Store 832x1101, Repo 904x1182, verschiedene Hashes. Der Store hat dort
  einen anderen Ausschnitt. Eine Namensgleichheit ist also keine Entsprechung;
  nur der Hash ist eine. Die Repo-Fassung liegt jetzt als
  `proto/proto-cast-lhytaria-close-skeptical.png` daneben.

## Freistellen: nicht nötig, gemessen

`lhytaria-close-skeptical.png` ist die einzige Datei der Liste, die als Cutout
gebraucht wird. Sie ist bereits freigestellt: PNG, Farbtyp 6 (RGBA),
278 362 transparente Pixel, alle vier Ecken `[0,0,0,0]`. Damit fällt die
Bedingung „nicht freigestellt und als Cutout gebraucht" für **0** Dateien an.
Es wurde nichts gekeyt; ein zweiter Key hätte nur einen sauberen Rand erneut
durch den Keyer geschickt.

Die 7 `amb-*.png` (Arbeitsausschnitte von Platten) und die 24 `states/*.png`,
34 `agent-*.png` und 5 `*-stylefill.png` (Referenzblätter, 384x384, ohne Alpha)
sind Prototypen, keine Cutouts. Sie bleiben, wie sie sind.

## Die Ablage: Familie `proto`

Die 191 Dateien liegen in keiner gepflegten Familie. Sie sind Prototypen und
Einzelstücke; `backgrounds/` und `cutouts/` wären dadurch verwässert.

- **Ordner:** `proto/`, eine Ebene, wie jede Familie.
- **Name:** `proto-<area>-<slug>.<ext>`, `<area>` = `cast` (113) oder `bg` (14).
  Beispiele: `proto-bg-ad-face.jpg`, `proto-cast-agent-harvest.png`,
  `proto-bg-amb-workshop.png`. Der Präfix steht in jedem Dateinamen, nicht nur im
  Ordner: eine Datei, die irgendwo gezeigt wird, zeigt sich selbst als Prototyp.
- **Status:** Index-Eintrag `"status": "prototype"`. Nicht `keep`, nicht
  `drop`, nicht `regenerate`: ein Kandidat ist keine Wertung. `keep` und
  `regenerate` bleiben den gepflegten Familien vorbehalten.
- **Canvas:** jeder Eintrag trägt `"canvas": "own"`. Eine Prototyp-Ablage hat
  keinen Familien-Canvas; die Größen sind 384x384 (90 Dateien), 550x740 (7),
  880x1184 (6), 512x512 (5), 520x700 (4), fünf WebP-Banner ohne messbare Maße
  und neun Einzelgrößen. Ohne `canvas: "own"` würde 384x384 als Standard
  gelten und 37 echte Einzelstücke als Verstoß melden.
- **Herkunft:** jeder Eintrag trägt `fromRepo` (`vannon-Art/Webkit-Factory`),
  `fromPath` (der Repo-Pfad), `fromCommit` (der letzte Commit, der die Datei
  berührt hat) und daneben `origin` als Satz.
- **Lizenz:** `CC-BY-4.0` in jedem Eintrag, wie `LICENSING.md` es für Bilder
  verlangt. `assets:check` prüft das und würde jede andere Lizenz ablehnen.

Keine Stack-Rolle liest `proto`. Ein Vertrag, der eine Prototyp-ID nennt, bricht
die Validierung, statt einen Prototyp als Asset zu zeichnen; so steht es in
`Webkit-Factory/AGENTS.md`, und `store-catalog` kennt die Familie nicht.

## Übernommen: 127

| Bereich | Dateien | Herkunft im Repo |
|---|---:|---|
| `bg` | 14 | 7 Platten `assets/chapter01/*.jpg` und 7 Arbeitsausschnitte `assets/templates/ambiente/amb-*.png` |
| `cast` | 113 | `cast30/`, `portraits-sorted/`, `legacy-*`, Banner, `lhytaria-close-skeptical.png` |

Die vollständige Zuordnung Store-Datei -> Repo-Pfad -> Commit steht in
`index/proto.json`; `npm run assets:index` hat sie nach `index/assets.json`
übernommen (754 Assets, 9 Familien).

## Übersprungen: 64, Grund: Duplikat

Jede dieser Dateien ist byte-identisch mit einer anderen Datei der Liste
(gleicher sha256). Die Bytes liegen also im Store, nur einmal. Keine Datei ist
kaputt, keine ist unbenutzt; es gibt keinen zweiten Grund.

| Repo-Pfad (nicht importiert) | Grund | Entsprechung im Store |
|---|---|---|
| `assets/templates/references/portraits-sorted/usable/agent-atomizer-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-atomizer-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-atomizer.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-atomizer.png` |
| `assets/templates/references/portraits-sorted/usable/agent-basher-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-basher-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-basher.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-basher.png` |
| `assets/templates/references/portraits-sorted/usable/agent-code-researcher-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-code-researcher-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-code-researcher.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-code-researcher.png` |
| `assets/templates/references/portraits-sorted/usable/agent-code-searcher-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-code-searcher-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-code-searcher.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-code-searcher.png` |
| `assets/templates/references/portraits-sorted/usable/agent-compress-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-compress-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-compress.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-compress.png` |
| `assets/templates/references/portraits-sorted/usable/agent-department-manager-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-department-manager-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-department-manager.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-department-manager.png` |
| `assets/templates/references/portraits-sorted/usable/agent-distill-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-distill-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-distill.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-distill.png` |
| `assets/templates/references/portraits-sorted/usable/agent-export-mapper-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-export-mapper-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-export-mapper.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-export-mapper.png` |
| `assets/templates/references/portraits-sorted/usable/agent-file-picker-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-file-picker-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-file-picker.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-file-picker.png` |
| `assets/templates/references/portraits-sorted/usable/agent-function-mapper-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-function-mapper-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-function-mapper.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-function-mapper.png` |
| `assets/templates/references/portraits-sorted/usable/agent-gate-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-gate-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-gate.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-gate.png` |
| `assets/templates/references/portraits-sorted/usable/agent-harden-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-harden-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-harden.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-harden.png` |
| `assets/templates/references/portraits-sorted/usable/agent-harvest-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-harvest-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-harvest.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-harvest.png` |
| `assets/templates/references/portraits-sorted/usable/agent-jenova-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-jenova-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-jenova.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-jenova.png` |
| `assets/templates/references/portraits-sorted/usable/agent-kontext-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-kontext-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-kontext.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-kontext.png` |
| `assets/templates/references/portraits-sorted/usable/agent-lhytaria-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-lhytaria-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-lhytaria.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-lhytaria.png` |
| `assets/templates/references/portraits-sorted/usable/agent-lillith-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-lillith-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-lillith.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-lillith.png` |
| `assets/templates/references/portraits-sorted/usable/agent-post-commit-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-post-commit-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-post-commit.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-post-commit.png` |
| `assets/templates/references/portraits-sorted/usable/agent-preflight-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-preflight-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-preflight.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-preflight.png` |
| `assets/templates/references/portraits-sorted/usable/agent-publish-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-publish-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-publish.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-publish.png` |
| `assets/templates/references/portraits-sorted/usable/agent-reason-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-reason-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-reason.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-reason.png` |
| `assets/templates/references/portraits-sorted/usable/agent-red-team-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-red-team-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-red-team.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-red-team.png` |
| `assets/templates/references/portraits-sorted/usable/agent-runner-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-runner-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-runner.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-runner.png` |
| `assets/templates/references/portraits-sorted/usable/agent-shinon-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-shinon-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-shinon.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-shinon.png` |
| `assets/templates/references/portraits-sorted/usable/agent-static-analyst-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-static-analyst-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-static-analyst.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-static-analyst.png` |
| `assets/templates/references/portraits-sorted/usable/agent-synthesize-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-synthesize-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-synthesize.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-synthesize.png` |
| `assets/templates/references/portraits-sorted/usable/agent-team-lead-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-team-lead-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-team-lead.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-team-lead.png` |
| `assets/templates/references/portraits-sorted/usable/agent-test-agent-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-test-agent-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-test-agent.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-test-agent.png` |
| `assets/templates/references/portraits-sorted/usable/agent-thinker-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-thinker-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-thinker.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-thinker.png` |
| `assets/templates/references/portraits-sorted/usable/agent-vannon-cut.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-vannon-cut.png` |
| `assets/templates/references/portraits-sorted/usable/agent-vannon.png` | Duplikat, byte-identisch | `proto/proto-cast-agent-vannon.png` |
| `assets/templates/references/portraits-sorted/usable/legacy-lhytaria-photo.png` | Duplikat, byte-identisch | `proto/proto-cast-legacy-lhytaria-photo.png` |
| `assets/templates/references/portraits-sorted/usable/legacy-lillith-photo.png` | Duplikat, byte-identisch | `proto/proto-cast-legacy-lillith-photo.png` |
| `assets/templates/references/portraits-sorted/usable/legacy-shinon-photo.png` | Duplikat, byte-identisch | `proto/proto-cast-legacy-shinon-photo.png` |
| `assets/templates/references/portraits-sorted/usable/legacy-vannon-photo.png` | Duplikat, byte-identisch | `proto/proto-cast-legacy-vannon-photo.png` |

## Exit codes

| Befehl | Exit | Ausgabe |
|---|---:|---|
| `npm run assets:index` | 0 | `754 asset(s) from 9 family(ies)` |
| `npm run assets:manifest` | 0 | `754 file(s), 6105 gap(s), 18 doubled slot(s), 18 superseded` |
| `npm run assets:gallery` | 0 | `README.md rebuilt from the indexes` |
| `npm run assets:check` | 0 | `0 violation(s)`, 26 Platten, 26 pass |
| `npm test` | 0 | `tests 94, pass 94, fail 0` |

Die Zahl der Slots (6105 Lücken) ist die Cast-Matrix und hat mit dieser Aufnahme
nichts zu tun: `proto` füllt keinen Cast-Slot, auch wenn ein Dateiname wie
`agent-harvest` klingt. Das ist Absicht.

## Was offen bleibt

- **`Webkit-Factory/docs/store-gaps.md` sagt weiter 191.** Diese Aufnahme hat
  dort nichts geschrieben; erst der nächste `npm run store:inventory` misst 0 und
  leert die Liste. Bis dahin ist die Datei dort veraltet, nicht falsch gemessen.
- **Die Repo-Kopien liegen weiter im Repo.** Die Regel in `Webkit-Factory/AGENTS.md`
  verbietet das Löschen ohne Store-Kopie; jetzt gibt es eine, das Aufräumen ist
  ein eigener Job mit eigener Quittung (`migrated` in `store-inventory.json`).
- **Ein Prototyp wird befördert, nicht umbenannt.** Wer aus
  `proto-cast-agent-harvest.png` ein Cast-Asset macht, legt eine neue Datei unter
  `cutouts/` mit neuem Hash an und löscht den `proto`-Eintrag. Der Prototyp
  bleibt als Beleg seiner selbst.
- **`proto` ist keine gepflegte Familie.** Kein Canvas, kein Slot, keine
  Master-Prüfung. Wer dort Qualität erzwingen will, baut eine echte Familie.
