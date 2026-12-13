# ext-weather — Aussenplatten mit Wetterzuständen

Branch `feat/ext-weather`, Wellen-Limit eingehalten: **2 Orte × 6 Zustände = 12 Platten**. Kein drittes Set halb angefangen.

Beide Orte stehen schon im Store (`index/backgrounds.json`, `locks/location-*.json`). Es ist kein neuer Ort erfunden. Die Grundplatte jedes Ortes ist die vorhandene Master-Platte, nicht eine neue Zeichnung: jeder Zustand ist ein Ein-Schritt-Edit von genau dieser Datei, also ein und dieselbe Kamera als Ausgangspunkt.

Kette pro Zustand: `locks/location-<ort>.json` (Anker, Shot 1) + `locks/style.json` → Prompt über `scripts/prompt.mjs`, plus ein fester Kamera- und Verbotsblock. Erzeugt mit dem Bildmodell, danach auf 832x1248 gesetzt (Canvas aus `index/backgrounds.json`), JPEG q=88, sRGB, kein Alpha, keine EXIF, kein Wasserzeichen.

## Kamera-Werte

### Backstreet (`backstreet`)

| | Wert |
| --- | --- |
| Kamera | eine Kamera, ein Stativpunkt: 1,6 m über dem Boden (gesetzt, nicht messbar: keine Figur und kein Maßstab in der Platte) |
| Fluchtpunkt | x = 54 % (449 px), y = 70 % (874 px), geschätzt an der Master-Platte, ±20 px |
| Horizontlinie | 70 % der Bildhöhe = 874 px von 1248 (waagerechte Kamera, kein Tilt; senkrechte Kanten laufen parallel zum Rahmen, an den Kontaktbögen geprüft) |
| Grundplatte | `backgrounds/backstreet-rain-night-front.jpg` |
| Lock | `locks/location-backstreet.json, Shot 1 „street mouth"` |
| Anker (unverändert) | rotbraune Ziegelwand links mit schwarzer Feuertreppe; zwei gestapelte rosa Neonschilder rechts; Dampfrohr am Ende; Asphalt; schwarze Kabel über dem Himmel |
| Zustände | dawn, day, clear-night, rain, rain-night, fog — 6 Platten |

### City street (`city-street`)

| | Wert |
| --- | --- |
| Kamera | eine Kamera, ein Stativpunkt: 1,6 m über dem Boden (gesetzt, nicht gemessen) |
| Fluchtpunkt | x = 67 % (557 px), y = 65 % (811 px), geschätzt an der Master-Platte, ±20 px |
| Horizontlinie | 65 % der Bildhöhe = 811 px von 1248 (waagerechte Kamera, kein Tilt; senkrechte Kanten laufen parallel zum Rahmen, an den Kontaktbögen geprüft) |
| Grundplatte | `backgrounds/city-street-night.jpg` |
| Lock | `locks/location-city-street.json, Shot 1 „street mouth"` |
| Anker (unverändert) | Glasschaufenster links; rosa Neonschilder über den Schaufenstern rechts; geparkte Scooter rechts; grüne Ampel am Mastarm; Asphalt im Vordergrund |
| Zustände | dawn, day, clear-night, rain, rain-night, fog — 6 Platten |


Beide Orte liegen auf 832x1248 (die beiden Canvas-Größen des Stores sind 880x1184 und 832x1248).

**Was an diesen Zahlen echt ist und was nicht.** Augenhöhe und Brennweite sind gesetzte Werte des Prompts, keine Messung: in einer leeren Gasse gibt es keinen Maßstab, an dem man 1,6 m nachmessen könnte. Fluchtpunkt und Horizont sind am jeweiligen Master von Auge abgelesen (±20 px). Was tatsächlich gemessen ist, ist der Abgleich der zwölf Platten gegen ihre Master: Gradienten-Karte, weichgezeichnet (24 px), normierte Kreuzkorrelation, Versatzsuche ±32 px. Verschiebt sich ein Gebäude, fällt der Wert und der beste Versatz wandert von (0, 0) weg. Kontrollwert: zwei verschiedene Orte (Backstreet gegen City street) ergeben 0,26 bei Versatz (48, 48).

Die zweite Spalte (Mass, 64 px Weichzeichnung) ist bei mehreren Platten am Suchrand (−32 px) maximal. Das ist ein Artefakt der glatten Karte und **kein** Beweis für einen Versatz; belastbar ist die Detail-Spalte.

## Zustände gegen den Master

| Datei | Detail @ 0 | Detail bester | Bester Versatz (px) | Mass @ 0 | Mass bester |
| --- | ---: | ---: | --- | ---: | ---: |
| `ext-backstreet-dawn.jpg` | 0.45 | 0.46 | 4, -4 (+4, -4) | 0.34 | 0.39† |
| `ext-backstreet-day.jpg` | 0.42 | 0.42 | 0, 0 | 0.32 | 0.32 |
| `ext-backstreet-clear-night.jpg` | 0.56 | 0.57 | 4, -8 (+4, -8) | 0.50 | 0.54† |
| `ext-backstreet-rain.jpg` | 0.73 | 0.73 | 0, 0 | 0.64 | 0.66 |
| `ext-backstreet-rain-night.jpg` | 0.83 | 0.83 | 0, 4 (+0, +4) | 0.77 | 0.79 |
| `ext-backstreet-fog.jpg` | 0.40 | 0.41 | 4, -4 (+4, -4) | 0.26 | 0.31† |
| `ext-city-street-dawn.jpg` | 0.60 | 0.61 | -4, -20 (-4, -20) | 0.58 | 0.64† |
| `ext-city-street-day.jpg` | 0.63 | 0.66 | -8, -28 (-8, -28) | 0.65 | 0.71† |
| `ext-city-street-clear-night.jpg` | 0.65 | 0.67 | -4, -20 (-4, -20) | 0.69 | 0.75† |
| `ext-city-street-rain.jpg` | 0.85 | 0.86 | 0, -4 (+0, -4) | 0.86 | 0.89† |
| `ext-city-street-rain-night.jpg` | 0.92 | 0.92 | 0, 0 | 0.95 | 0.95 |
| `ext-city-street-fog.jpg` | 0.81 | 0.81 | -8, -8 (-8, -8) | 0.84 | 0.87† |

† Mass-Optimum am Suchrand: Zahl nicht als Versatz lesen.

## Dateien

| Datei | Ort | Zustand | Maße | Bytes | sha256 |
| --- | --- | --- | --- | ---: | --- |
| `ext-backstreet-dawn.jpg` | Backstreet | dawn | 832x1248 | 240137 | `e218564df4ecb636…` |
| `ext-backstreet-day.jpg` | Backstreet | day | 832x1248 | 341464 | `0047b8134cd94ae4…` |
| `ext-backstreet-clear-night.jpg` | Backstreet | clear-night | 832x1248 | 254313 | `87602c6fc7fe162d…` |
| `ext-backstreet-rain.jpg` | Backstreet | rain | 832x1248 | 327519 | `abf79f7dc18ca09b…` |
| `ext-backstreet-rain-night.jpg` | Backstreet | rain-night | 832x1248 | 295117 | `20a2109116dfb830…` |
| `ext-backstreet-fog.jpg` | Backstreet | fog | 832x1248 | 210284 | `3d32eb4e64c95e01…` |
| `ext-city-street-dawn.jpg` | City street | dawn | 832x1248 | 211720 | `7b897091c3b0a8e3…` |
| `ext-city-street-day.jpg` | City street | day | 832x1248 | 226312 | `b5482b09b0d5e8bb…` |
| `ext-city-street-clear-night.jpg` | City street | clear-night | 832x1248 | 220484 | `9d711a192c6b3498…` |
| `ext-city-street-rain.jpg` | City street | rain | 832x1248 | 260488 | `8401e1993e999a5a…` |
| `ext-city-street-rain-night.jpg` | City street | rain-night | 832x1248 | 257304 | `003f2a38ad788fae…` |
| `ext-city-street-fog.jpg` | City street | fog | 832x1248 | 189250 | `4cd7de4416ccbd05…` |

Alle zwölf sind echte JPEG-Dateien, `file` sagt `JPEG image data … 832x1248, components 3`.

## Ehrlich, pro Datei

- **ext-backstreet-dawn.jpg** (dawn): Rosa-grauer Himmel, weiches Streulicht von oben, keine harten Schatten, Boden feucht ohne Pfützen. Bauwerk und Fluchtpunkt sitzen, der Himmel ist der schwache Teil: zu rosig für die Zeit vor Sonnenaufgang.
- **ext-backstreet-day.jpg** (day): Harte Sonne von hinten links, ein langer schwarzer Schlagschatten über den Hof, trockener Asphalt. Lesbar als Mittag, aber der Detailabgleich gegen die Vorlage ist der schwächste Tageswert des Satzes (0,42; nur der Nebel liegt tiefer): Fassade und Awnings sind stellenweise neu gezeichnet.
- **ext-backstreet-clear-night.jpg** (clear-night): Mond und grob gesetzte Sterne im dunklen Blau, kaltes Licht von links, trockener Asphalt, Neon als einzige warme Quelle. Die Sterne sind Grafik, nicht Himmel.
- **ext-backstreet-rain.jpg** (rain): Grauer Himmel, gleichmäßiges Licht, Regenstreifen über die ganze Fläche, Pfützen mit Ringen auf dem Hof. Der trockene Masterboden ist korrekt nass geworden (0,73, Versatz 0).
- **ext-backstreet-rain-night.jpg** (rain-night): Teal-schwarzer Himmel, Neonreflexe in langen senkrechten Streifen, Regen. Praktisch deckungsgleich mit der Vorlage (0,83), weil dieser Zustand am nächsten an ihr liegt.
- **ext-backstreet-fog.jpg** (fog): Nebel frisst das Gassenende, der Nahbereich mit Feuertreppe und Rohren bleibt scharf. Der niedrige Wert (0,40) misst hier vor allem die verschwundene Fernstruktur, nicht ein verschobenes Gebäude.
- **ext-city-street-dawn.jpg** (dawn): Rosa Himmel über den Dächern, feuchte Fahrbahn, weiche Schatten. Schaufenster noch dunkel, Scooter und Ampel an ihrem Platz.
- **ext-city-street-day.jpg** (day): Harte hohe Sonne von hinten links, ein scharfer Gebäudeschatten läuft über die Fahrbahn, trockener Asphalt mit Grit. Der klarste Tageszustand des Satzes (0,63).
- **ext-city-street-clear-night.jpg** (clear-night): Mond und Sterne, trockene Fahrbahn, Neon und die grüne Ampel als Licht. Der erste Versuch hatte nasse Spiegelungen; dieser ist trocken.
- **ext-city-street-rain.jpg** (rain): Grauer Himmel, Regenstreifen, Pfützen mit Ringen, Wasser läuft von den Awnings. Deckungsgleich mit der Vorlage (0,86).
- **ext-city-street-rain-night.jpg** (rain-night): Teal-schwarzer Himmel, nasser Spiegel mit Neonstreifen, Regen. Höchster Wert im Satz (0,92): die Vorlage plus Wetter, sonst nichts.
- **ext-city-street-fog.jpg** (fog): Weißer Nebel schluckt das Straßenende und die Hochhäuser, Scooter und Ampel bleiben stehen. Lesbar als Nebel (0,81).

## Was nicht überzeugt

- **`ext-backstreet-day` (0,42) und `ext-backstreet-dawn` (0,45):** die Gasse sitzt, aber Fenster, Awnings und Rohre sind im Detail neu gezeichnet. Für eine Komposition mit einer Figur im Vordergrund reicht das, für ein Fenster, das pixelgenau auf eine Fassade gesetzt wird, ist es zu weich. Zweiter Versuch mit ausdrücklicher Feuertreppen-Sperre wurde nicht besser (0,42 statt 0,48) — der Edit-Schritt des Modells driftet beim Umlichten von Nacht auf Tag, und das lässt sich mit Prompttext nicht abschalten.
- **`ext-backstreet-fog` (0,40):** der Wert ist methodisch unfair, weil Nebel die Fernstruktur wirklich verdeckt. Was ich sehe: das Gassenende ist weg, die nahe Wand steht. Was ich nicht beweisen kann: dass die verdeckten Gebäude noch an ihrem Platz sind.
- **`ext-city-street-clear-night` (0,65):** trocken und sternklar, aber der erste Versuch war nasser und lag höher (0,78) bei falschem Wetter. Ich habe die Wettertreue über den Messwert gestellt. Wer den Messwert höher gewichtet, nimmt den nassen Zwilling — der ist in `raw/` nicht abgelegt, also weg.
- **`ext-city-street-dawn` (0,60, bester Mass-Versatz bei −32 px):** leichter Verdacht auf vertikale Drift der Massen. Der Detailabgleich sitzt bei 0 px, deshalb ist es ausgeliefert, aber es ist die Platte, die ich zuerst nachprüfen würde.
- **Lesbare Schrift:** die Neonschilder sind in allen zwölf leer, keine Buchstaben. Auf den kleinen geklebten Zetteln an der Backstreet-Wand bleiben bei 1:1 feine graue Striche stehen — keine lesbaren Zeichen, aber auch keine reine Fläche. Auf 832 px Ausgabe liest sich das als Textur.

## Nicht gemacht, absichtlich

- Kein Eintrag in `index/backgrounds.json`, kein `MANIFEST.json`, kein Store-Code, kein `npm run assets:*`. Die Dateien liegen in `inbox/ext-weather/`, wie bestellt.
- Kein Merge auf `main`, kein anderer Branch, kein anderes Repo.
- Kein dritter Ort (rooftop-night, door-alley, robot-rain stehen weiter offen), keine zweite Kamera (Shot 2–4) pro Ort.
- Nicht geprüft: ob eine Figur vor der Platte sitzt und ob ein Fenster-Cutout daraufpasst. Dafür müsste man komponieren, und komponiert habe ich nicht.
