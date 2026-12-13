# Ersatz 1 — zehn Ausschussplatten raus, Schichtensätze rein

Stand: 2026-12-13. Branch `feat/replacement-1`. Store `vannon-Art/factory-assets`.
Quellen: `MANIFEST.json`, `docs/store-audit.md` (§3.3 Urteil pro Bild), `index/backgrounds.json`,
`index/props.json`.

## Regel des Eigentümers

Immer zehn Bilder auswählen, die nicht in das Schichtensystem passen, sie löschen, und als Ersatz
die Schichtversionen generieren. Kein Bild ohne Ersatz im selben Commit. Der Ersatz ist ein
Schichtensatz, kein einzelnes neues Bild.

## Was ein Schichtensatz hier ist

| Schicht | Pfad | Datei |
|---|---|---|
| Raumplatte | `backgrounds/` | `room-<place>-<detail>.jpg` — kein Mensch, kein eingebackener Ausblick |
| Fensteröffnung | `props/` | `opening-<place>-<window-wide oder window-narrow>.png` — Rahmen opak, Glasfläche exakt `#00ff00` |
| Möbel / Requisite | `props/` | `prop-<place>-<object>.png` — ein Objekt, kein Boden, keine Wand, exakt `#00ff00` |
| Ausblick | `backgrounds/` | `ext-<place>-<weather>.jpg` — Himmel oder Straße ohne Rahmen |

Der Rahmen bleibt im Opakbereich der Öffnung. Die Glasfläche trägt dieselbe Farbe wie der
Hintergrund, also `#00ff00`: ein Keyer schneidet sie heraus, und dahinter hängt das Wetter.
Der Keyer ist `scripts/key.mjs` mit `green`, hue 120, `clear 0.55`, `solid 0.28`.

## Die zehn Auswahlgründe

Jede Datei trägt mehrere Ebenen in einem Bild: Raum, Möbel, Figuren oder Ausblick. Eine einzelne
Schicht lässt sich daraus nicht mehr ziehen, ohne den Rest zu beschädigen.

### 1. `backgrounds/vannon-desk-night.jpg`

- Warum nicht: Vannon sitzt im Bild. Dazu Schreibtisch, drei Monitore, Stuhl und Raum in einer
  Datei. Kein anderer Cast kann dort sitzen. Stand schon auf `regenerate`.
- Ersatz: `backgrounds/room-vannon-desk-night.jpg` (leeres Büro, Fensterband opak schwarz),
  `props/opening-vannon-desk-window-wide.png`, `props/prop-vannon-desk-desk.png`.
- Im Store bleibt `backgrounds/vannon-desk-night-v2.jpg` als saubere Platte ohne Figur.

### 2. `backgrounds/vannon-street-night.jpg`

- Warum nicht: Vannon steht mit Tablet und Kopfhörern in der Straße. Figur und Umgebung sind ein
  Bild. Von keiner Datei referenziert.
- Ersatz: `backgrounds/room-vannon-street-night.jpg` (leere Regenstraße, Schilder ohne Schrift).

### 3. `backgrounds/delivery-robot-rain.jpg`

- Warum nicht: Der Lieferroboter ist in die Platte gemalt. Er ist damit keine Requisite, sondern
  Teil des Hintergrunds: kein Roboter ohne Straße, keine Straße ohne Roboter.
- Ersatz: `backgrounds/room-delivery-robot-rain.jpg`, `props/prop-delivery-robot-robot.png`.

### 4. `backgrounds/robot-rain-night.jpg`

- Warum nicht: Derselbe Fehler im Nachtlicht. Der defekte Servo-Roboter hängt fest in der Gasse.
- Ersatz: `backgrounds/room-robot-rain-night.jpg`, `props/prop-robot-rain-robot.png`.

### 5. `backgrounds/window-apartment-night.jpg`

- Warum nicht: Das Fenster trägt den gemalten Skyline-Ausblick. Dazu Bett, Kommode, TV und Lampe
  in derselben Datei. Wetter oder Tageszeit lässt sich nicht tauschen.
- Ersatz: `backgrounds/room-window-apartment-night.jpg` (Glas opak grau),
  `props/opening-window-apartment-window-wide.png`, `backgrounds/ext-window-apartment-night.jpg`.
- Der Ausblick ist jetzt austauschbar: `ext-window-apartment-<weather>.jpg` danebenlegen, fertig.

### 6. `backgrounds/workshop-desk-close.jpg`

- Warum nicht: Detailplatte. Monitorstapel, Kabel und Regal sind eingebacken, das Fenster trägt
  den Regen. Ein Requisitentausch ist unmöglich.
- Ersatz: `backgrounds/room-workshop-desk.jpg`, `props/opening-workshop-window-narrow.png`,
  `props/prop-workshop-monitors.png`.

### 7. `backgrounds/workshop-night.jpg`

- Warum nicht: Werkbank, Regale, Motor und der Blick auf die nächtliche Straße in einem Bild.
  Der Motor ist kein Requisit, sondern Wand.
- Ersatz: `backgrounds/room-workshop-night.jpg`, `props/opening-workshop-window-wide.png`,
  `props/prop-workshop-bench.png`, `backgrounds/ext-workshop-night.jpg`.

### 8. `backgrounds/corridor-lobby-night.jpg`

- Warum nicht: Die Glasfront trägt die Straße samt Auto. Dazu Aufzugstüren und Boden. Ein
  Tageszeitwechsel ist nicht möglich.
- Ersatz: `backgrounds/room-corridor-lobby-night.jpg` (Glas opak),
  `props/opening-corridor-lobby-window-wide.png`, `backgrounds/ext-corridor-lobby-night.jpg`.

### 9. `backgrounds/service-door-night.jpg`

- Warum nicht: Lesbare Schrift im Bild — das koreanische Neonschild — plus der leere Zettel und
  die eingebackene Stahltür. Schrift in der Platte ist im Schichtensystem nicht übersetzbar.
- Ersatz: `backgrounds/room-service-door-night.jpg` (nackte Ziegelwand, keine Schrift),
  `props/prop-service-door-door.png`.

### 10. `backgrounds/door-alley-night.jpg`

- Warum nicht: Poster mit Schrift auf dem Ziegel, Mülltonnen fest im Boden.
- Ersatz: `backgrounds/room-door-alley-night.jpg` (keine Poster, keine Schrift),
  `props/prop-door-alley-dumpster.png`.

## Was entstanden ist

25 neue Dateien in diesem Commit: 13 Platten und 12 Schichtdateien.

| Familie | Dateien |
|---|---|
| `backgrounds/` | `room-vannon-desk-night`, `room-vannon-street-night`, `room-delivery-robot-rain`, `room-robot-rain-night`, `room-window-apartment-night`, `room-workshop-desk`, `room-workshop-night`, `room-corridor-lobby-night`, `room-service-door-night`, `room-door-alley-night`, `ext-window-apartment-night`, `ext-workshop-night`, `ext-corridor-lobby-night` |
| `props/` | `opening-vannon-desk-window-wide`, `opening-window-apartment-window-wide`, `opening-workshop-window-narrow`, `opening-workshop-window-wide`, `opening-corridor-lobby-window-wide`, `prop-vannon-desk-desk`, `prop-delivery-robot-robot`, `prop-robot-rain-robot`, `prop-workshop-monitors`, `prop-workshop-bench`, `prop-service-door-door`, `prop-door-alley-dumpster` |

Alle Maße und Hashes im Index sind gemessen, nicht getippt (`scripts/new-entry.mjs`).
Lizenz jedes neuen Eintrags: `CC-BY-4.0`.

## Löschung und Index

Die zehn Dateien sind aus `backgrounds/` **und** aus `index/backgrounds.json` entfernt, nicht als
`drop` markiert. `index/props.json` hat 12 neue Einträge, `index/assets.json` und `MANIFEST.json`
sind neu gebaut.

`index/backgrounds.json` deklariert neu drei Leinwände: `880x1184`, `832x1248` und `832x624`.
`832x624` ist die Leinwand der ext-Schicht. Ohne den Eintrag würde `assets:check` jede ext-Datei
an der Plattengröße scheitern lassen.

## Locks

Fünf Szenenlocks zeigen in `plate` auf eine gelöschte Datei. Sie zeigen jetzt auf die Raumplatte.
Der Test `the ten scene locks are flat, five anchors and four shots each` prüft, dass die Platte
existiert; er war der einzige Test, der die Löschung zuerst bemerkt hat.

| Lock | vorher | jetzt |
|---|---|---|
| `location-corridor-lobby.json` | `backgrounds/corridor-lobby-night.jpg` | `backgrounds/room-corridor-lobby-night.jpg` |
| `location-door-alley.json` | `backgrounds/door-alley-night.jpg` | `backgrounds/room-door-alley-night.jpg` |
| `location-robot-rain.json` | `backgrounds/robot-rain-night.jpg` | `backgrounds/room-robot-rain-night.jpg` |
| `location-window-apartment.json` | `backgrounds/window-apartment-night.jpg` | `backgrounds/room-window-apartment-night.jpg` |
| `location-workshop.json` | `backgrounds/workshop-night.jpg` | `backgrounds/room-workshop-night.jpg` |

Die Anker der Locks sind unverändert. Sie beschreiben die komponierte Szene, nicht die einzelne
Datei: „a glass entrance onto a night street" bleibt wahr, weil Öffnung und ext-Schicht sie liefern.

## Schutzregeln

| Regel | Prüfung | Ergebnis |
|---|---|---|
| Nie die letzte Datei eines Slots | Szenen vor und nach dem Commit | jede der zehn Szenen hat im selben Commit eine `room-*`-Platte; `vannon-desk` behält zusätzlich `vannon-desk-night-v2.jpg` |
| Nichts löschen, was die Story benutzt | `grep` über `Webkit-Factory` (`chapter01/`, `story/`, `docs/`, alle `.mjs`/`.json`/`.md`) nach den zehn Basisnamen, nur lesend | 0 Treffer in Story oder Code. Treffer nur in Doku (`docs/store-sortierung.md`, `docs/gap-queue.md`, `docs/bestandsliste-webnovel.md`) |
| Kein `keep`-Bild ohne Ersatz | Ersatzdateien im selben Commit | alle zehn haben ihren Satz |
| Fremde Branches, fremdes Repo | nur `feat/replacement-1` in `factory-assets` | nichts anderes geschrieben |

## Grenzen dieser Runde

- Die Raumplatten sind generierte Bilder, keine gemessene 360°-Rekonstruktion. Die Perspektive der
  Öffnung und die der Platte sind nicht auf den Pixel abgestimmt. Der Kompositor muss die Öffnung
  skalieren und setzen, nicht einpassen.
- `ext-corridor-lobby-night.jpg` trägt am linken Rand noch eine dunkle Kante. Die äußeren 6 % sind
  beschnitten; ein Rest der gemalten Fenstereinfassung bleibt sichtbar. Das ist ein Defekt, kein
  Feature, und gehört in die nächste Runde.
- Der Keyer prüft die Glasfläche nicht. `assets:check` prüft kein Bild auf `#00ff00`, es gibt
  kein Gate für die Schichtfarbe. Gemessen mit `sharp` auf den zwölf Dateien: exakter Anteil
  `#00ff00` 3,5 % bis 89,4 %. Die fünf Öffnungen liegen bei 61,7 % bis 72,5 % (Rahmen opak, Glas
  grün), die Requisiten bei 3,5 % (`prop-service-door-door`, Tür füllt den Rahmen) bis 89,4 %
  (`prop-door-alley-dumpster`). Grund für den niedrigen Wert bei der Tür: der Zuschnitt auf die
  Inhaltsbox schneidet den Hintergrund weg, nicht die Farbe.
