# PaukBär – Lernkarten Master WI

Kostenlose Karteikarten-Web-App (PWA) fürs Studium. Läuft offline und lässt sich auf dem iPhone über Safari → Teilen → „Zum Home-Bildschirm“ installieren.

- **Fächer** stehen in `data/faecher.json`, die Karten pro Fach in `data/<fach>.json`.
- **Lernfortschritt** wird nur lokal im Browser gespeichert (localStorage).
- **PaukBär:** Sein Trainingsfortschritt steigt pro Trainingstag (Tagesziel: 15 Minuten Lernzeit am Tag, alle Fächer zusammen) um 1, bis er nach 22 Tagen voll entwickelt ist. Ein verpasster Tag kostet 3 (nicht unter 0), danach 1 pro Tag bis -10 (dann ist er krank). Dazu gibt es eine goldene Sonnenbrille bei der Hälfte grüner Pakete und eine Goldkette, wenn alle Pakete grün sind. Der **Trainingskalender** zeigt trainierte und verpasste Tage.
- **Schwerpunkte und Fehler-Test:** Falsche Begriffe kommen in den Karteikarten öfter dran, die Seite „Schwerpunkte“ listet sie pro Paket, der Fehler-Test fragt nur sie ab.
- **Bilder** sind in `bilder.js` als SVG gezeichnet. Eine Karte zeigt ein Bild, wenn sie das Feld `bild` hat.
- **Vorlesungen für die Klausur** (`vorlesungen.js`): Im Fach Logistik gibt es pro Vorlesung Lernziele mit drei Schritten: Verstehen, Lernkarten, Aufgaben. „Wiederholen“ zeigt Karten nach 1, 4 und 10 Tagen wieder.
- **Karten** haben optional ein Feld `frage` (was vorne steht, z. B. nur die Abkürzung) und `mc` (schwere Wissensfrage: `frage`, `optionen` mit der richtigen Antwort an erster Stelle, `erklaerung`).

Ein neues Fach anlegen: eine neue JSON-Datei nach dem Muster von `data/logistik.json` anlegen und in `data/faecher.json` eintragen.

## Neue Vorlesung ergänzen

1. `data/logistik-vl06.json` nach dem Muster von `data/logistik-vl05.json` anlegen.
2. Die Datei in `data/logistik.json` unter `vorlesungen` eintragen.
3. Die Datei in `sw.js` unter `DATEIEN` eintragen und `CACHE` hochzählen.

Jedes Lernziel hat `verstehen` (Text, Bild aus `bilder.js`, Denkfrage, Antwort), `karten` und `aufgaben`. Diese Aufgabentypen gibt es:

| `typ` | Was man tut | Wichtige Felder |
|---|---|---|
| `ordnen` | Einträge einer Gruppe zuordnen | `gruppen`, `eintraege`: [Text, Nummer der Gruppe ab 0] |
| `mehrere` | mehrere richtige Antworten wählen | `optionen`: [Text, true/false] |
| `auswahl` | eine richtige Antwort wählen | `optionen`: [Text, Begründung], richtige zuerst |
| `reihenfolge` | Begriffe sortieren | `eintraege` in der richtigen Reihenfolge |
| `rechnen` | Zahlen eintragen | `felder`: `name`, `einheit`, `ergebnis`, `toleranz` |
| `offen` | selbst schreiben, dann Punkte ankreuzen | `punkte`, `musterloesung`, `raster`: [Text, Punkte] |
| `zufall` | Aufgabe mit immer neuen Zahlen | `name` einer Funktion aus `ZUFALL` in `touren.js` |
| `netz` | Tour auf einer festen Karte planen | `netz`, `verfahren`, `lager`, beim Sweep `erster` |

**Wichtig:** Neue Karten und Aufgaben immer hinten anhängen. Der Lernfortschritt hängt an der Position, z. B. `vl2-3-k1` = VL 2, Lernziel 3, Karte 1.
