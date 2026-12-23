# Änderungsprotokoll

Neueste Änderungen stehen oben.

## 2026-12-23 – BPM / MSIM: kleine Kopfrechnungen
- Neue Datei `kopfrechnen.js`: 20 kleine Kopfrechnungen mit immer neuen, runden Zahlen, z. B. Break-even, FIFO, Leverage. Neuer Aufgabentyp `kopf`, in `data/bpm-msim-bN.json` jeweils hinten angehängt. Der Lernfortschritt bleibt.
- `vorlesungen.js`: `fertigeAufgabe` holt die Kopfrechnungen. `sw.js`: neue Datei offline, Cache-Version auf v21.
- Warum: Nils möchte in PaukBär kleine Rechnungen behalten, aber nichts, wofür man Taschenrechner oder Blatt braucht.

## 2026-12-23 – Logistik: keine Aufgaben mehr für Taschenrechner und Papier
- `data/logistik-vl01.json` bis `vl05.json`: 14 Aufgaben sind raus, weil man dafür Taschenrechner oder Papier braucht: Kostenanteil, Transportleistung, Preis je Incoterm, Verbindungen, Sankey, D-I-Diagramm mit Zahlen und alle Touren. Dafür gibt es 14 kurze neue: Kopfrechnen, Schritte sortieren, Verfahren erkennen. Eine offene Frage in VL 4 braucht keine Skizze mehr.
- An der Stelle einer gelöschten Aufgabe steht `{ "typ": "entfernt" }`. Dadurch behalten alle anderen Aufgaben ihre Nummer und der Lernfortschritt passt weiter (`vorlesungen.js`).
- `touren.js` ist gelöscht, dazu die Aufgabentypen `tour`, `netz` und `zufall` in `aufgaben.js` und ihr Stil in `style.css`. Wer sie wieder braucht, findet sie in Git im Commit `080ea96`.
- `sw.js`: Cache-Version auf v20. `README.md` und `CLAUDE.md`: Die Regel steht jetzt für alle Klausurfächer drin.
- Warum: Nils will in PaukBär auswendig lernen. Große Rechnungen übt er getrennt, kleine im Kopf bleiben drin.

## 2026-12-23 – BPM / MSIM: der Auswendig-Teil für die Klausur am 21.01.2027
- Neues Fach „BPM / MSIM“ mit 9 Blöcken, 40 Lernzielen, 138 Lernkarten und 55 kurzen Merkaufgaben (`data/bpm-msim.json`, `data/bpm-msim-b1.json` bis `b9.json`). Es enthält nur Begriffe, Formeln und Schemata, die man auswendig können muss. Die Reihenfolge ist chronologisch wie in den Unterlagen, so wollte Nils es: BPM Kapitel 1 bis 6, dann MSIM Teil A, B und C.
- Texte, Zahlen und Bilder sind selbst erstellt und mit den Folien abgeglichen (gleiche Wortfolgen ab 5 Wörtern). Kapitel 1 und drei MSIM-Module liegen nur als Bild vor und konnten nicht automatisch verglichen werden.
- Neu bei den Karten: „🧠 Eselsbrücke“ (Feld `merke`). Neu bei den Lernzielen: 🎯 zeigt, wo das Thema in einer alten Klausur vorkam. Der Knopf „Nur Themen aus alten Klausuren“ sammelt diese Lernziele.
- Rechenaufgaben gibt es in diesem Fach absichtlich nicht. Nils übt das Rechnen getrennt.
- `vorlesungen.js` kann jetzt mehrere Klausurfächer. Jedes hat in `data/faecher.json` ein `kuerzel` (Logistik `vl`, BPM / MSIM `bm`), das Adresse und Kennungen bestimmt. Für Logistik ändert sich nichts, der Lernfortschritt bleibt.
- `app.js`: Die Startseite zählt die Lernziele aller Klausurfächer. Brille und Goldkette gibt es, sobald ein Fach weit genug ist, damit durch das neue Fach nichts verloren geht.
- `bilder.js`: 7 neue Bilder (Namen beginnen mit `bm_`). `style.css`: Stil für die Eselsbrücke. `sw.js`: neue Dateien offline, Cache-Version auf v19. `README.md` und `CLAUDE.md` angepasst.
- Warum: Die BPM/MSIM-Klausur ist Nils' erste. Auswendiglernen fällt ihm schwer, deshalb steht bei jeder Karte das Warum und bei 91 von 138 Karten eine Eselsbrücke.

## 2026-12-23 – Vokabeltest entfernt, Logistik ist jetzt nur noch Klausur
- `app.js`: Der Kurztest vom 27.11.2026 ist weg: Pakete, Karteikarten mit Tippen, Quiz, Probetest, Schwerpunkte und Fehler-Test. Die Datei ist dadurch weniger als halb so lang.
- `data/logistik.json`: Die 92 Begriffe sind entfernt, übrig ist die Liste der Vorlesungen. Wer die Begriffe wieder braucht, findet sie in Git im Commit `f21588d`.
- `vorlesungen.js`: Neue Startseite für Logistik mit Tagen bis zur Klausur, „Wiederholen“ und „Weiter“ oben und allen Vorlesungen darunter (`weiterKasten`, `uebersicht`).
- Bär: Statt „Pakete grün“ zeigt die Startseite geschaffte Lernziele. Brille gibt es für die Hälfte der Lernziele, Goldkette für alle. Was im Kurztest schon verdient war, bleibt (`KURZTEST_PAKETE`). Ist das Tagesziel geschafft, sagt der Bär das jetzt immer.
- Lernfortschritt: Auf dem Gerät wird nichts gelöscht, Serie und Trainingstage bleiben.
- `bilder.js`: Die alten Zeichnungen bleiben, sie passen zu späteren Vorlesungen (z. B. Lager). `style.css`: nicht mehr benutzte Stile entfernt. `sw.js`: Cache-Version auf v18. `README.md` und `CLAUDE.md` angepasst.
- Warum: Der Vokabeltest ist vorbei, Nils bereitet sich jetzt auf die Logistik-Klausur vor.

## 2026-12-23 – Tagesziel: 15 Minuten lernen, egal in welchem Fach
- `app.js`: Neuer Abschnitt „Lernzeit“. Die App misst die Lernzeit pro Tag über alle Fächer zusammen. Ab `TAGESZIEL_MINUTEN` = 15 zählt der Tag als Trainingstag. Das ersetzt die alte Regel „10 richtige Karten“.
- Gezählt wird auf allen Lernseiten (auch auf neuen, ohne Zusatzcode). Nicht gezählt wird auf den Übersichten (`OHNE_LERNZEIT`), wenn die App im Hintergrund oder das Handy gesperrt ist und wenn `PAUSE_NACH_MINUTEN` = 5 lang nichts getippt oder gescrollt wurde. Die Grenze ist großzügig, damit Rechnen auf Papier zählt.
- Früherer Fortschritt bleibt: Tage bis zur Umstellung zählen weiter auch mit 10 richtigen Karten (`TAGESZIEL_ALT`, Datum steht in `umstellung`).
- Die Lernzeit liegt in einem eigenen Speicherplatz (`paukbaer-lernzeit`), damit das ständige Speichern keinen Kartenfortschritt aus einem anderen offenen Fenster überschreibt.
- Anzeige: oben rechts beim Lernen (z. B. „🎯 7/15 min“), auf der Startseite und im Trainingskalender in Minuten.
- `python.js`: Texte auf Lernzeit umgestellt. `style.css`: Stil `.lernzeit`. `README.md` angepasst. `sw.js`: Cache-Version auf v16.
- Warum: Nils möchte, dass 15 Minuten Lernen als Tagesziel zählen, egal mit welchem Thema.

## 2026-12-23 – Logistik: Vorlesung 1 bis 5 für die Klausur
- Neue Datei `vorlesungen.js`: Im Fach Logistik steht oben jetzt „Klausur: Vorlesung 1 bis 5“ mit 25 Lernzielen. Jedes Lernziel geht in drei Schritten: Verstehen (Erklärung und Denkfrage), Lernkarten mit „Warum?“, Aufgaben. Dazu „Wiederholen“, „Gemischt üben“ und „Nachschlagen“ mit Suche. Adressen: `#vl/...`.
- Neue Datei `aufgaben.js`: sieben Aufgabentypen (zuordnen, mehrere richtige, eine richtige, Reihenfolge, rechnen, offene Frage mit Punkteraster wie in der Klausur, Tour auf der Karte planen).
- Neue Datei `touren.js`: Rechenaufgaben mit immer neuen Zahlen und die Verfahren Nächster Nachfolger, Sweep und Savings mit Lösungsweg.
- Neue Dateien `data/logistik-vl01.json` bis `vl05.json`: 55 Lernkarten und 56 Aufgaben. Texte selbst formuliert, Übungen und Zahlen selbst erstellt, weil die Seite öffentlich ist. Mit den Folien abgeglichen: Zu ähnliche Sätze sind umformuliert, nur Fachbegriffe stehen gleich da.
- `bilder.js`: 12 neue, selbst entworfene Bilder zu den Lernzielen (Namen beginnen mit `vl_`).
- `app.js`: Vorlesungen angebunden, Fachseite zeigt sie über den Paketen. `data/faecher.json`: Logistik zählt jetzt bis zur Klausur am 29.01.2027. Der Kurztest mit allen 92 Begriffen bleibt unverändert darunter.
- Lernfortschritt: Alte Daten bleiben, wie sie sind. Neue Karten stehen unter `logistik:vl…` im selben Speicher, dazu kommt ein eigener Teil `vorlesung` (gelesen, Datum der letzten Antwort, eigene Texte).
- `sw.js`: neue Dateien offline gespeichert, Cache-Version auf v17 (v16 gehört zur Lernzeit). `README.md`: Anleitung, wie man eine neue Vorlesung ergänzt.
- Warum: Nils will den Klausurstoff der Reihe nach in PaukBär lernen, erst verstehen, dann üben.

## 2026-12-23 – Python-Grundlagen als neues Fach
- Neue Datei `python.js`: eigener Python-Bereich mit 9 Modulen wie eine Vorlesung (Modulziele, Lernkarten, Üben mit Erklärung, Modultest, „Sie wissen jetzt …“). Das nächste Modul wird erst freigeschaltet, wenn der Modultest bestanden ist (8 von 10). Danach Abschlusstest mit 30 Fragen.
- Zum Fitbleiben: „Tagesmix“ (10 Fragen, unsichere zuerst) und „Fehler-Training“. Jede richtige Python-Antwort zählt fürs tägliche Trainingsziel des Bären.
- Fragearten: Was gibt der Code aus?, Was passiert? (welcher Fehler), Finde den Fehler, Fehlermeldung verstehen, Welcher Code passt?, Wissen und „Schreib den Code“-Karten. Fragen aus Nils' Kurs sind mit „aus deinem Kurs“ markiert.
- Neue Datei `data/python.json` (199 Fragen, 54 Lernkarten, 77 Vokabeln). Sie wird mit `werkzeuge/python_fragen.py` aus `werkzeuge/inhalte_1-3.py` und `werkzeuge/vokabeln.py` erzeugt. Das Skript führt jede Code-Frage in Python aus und nimmt die echte Ausgabe als richtige Antwort, damit keine falsche Lösung in die App kommt.
- Neue Seite „Nachschlagen“: Python-Vokabelliste mit Suche und Filter.
- `app.js`: Python-Bereich angebunden (`pythonEinrichten`, Adressen `#py/...`), Fächer ohne Testdatum zeigen ihren Hinweis statt „Test am …“. `data/faecher.json`: Python ist kein Platzhalter mehr.
- `style.css`: Code-Blöcke, Code-Antworten, Filter-Knöpfe. `sw.js`: `python.js` und `data/python.json` offline speichern, Cache-Version auf v15.
- Warum: Nils möchte am Handy bei den Python-Grundlagen fit bleiben. Schwerpunkt auf Code lesen und Fehler finden statt Pauken (sein Wunsch vom 17.11.2026).

## 2026-11-20 – Jede Frage hat 5 Antworten wie im echten Kurztest
- `data/logistik.json`: Alle 85 Wissensfragen und 18 Eigenschaftsfragen haben eine 5. falsche Antwort bekommen (die richtige steht weiterhin an erster Stelle).
- `app.js`: Neue Einstellungen `ANTWORTEN = 5` und `FALSCHE`. Bedeutungs-, Begriffs-, Bild- und Bereichsfragen ziehen jetzt 4 statt 3 falsche Antworten. Antworten heißen A bis E.
- `app.js`: Die Kategorie-Frage ist aus `QUIZ_GEWICHTE` herausgenommen, weil es nur 3 Kategorien gibt und 5 Antworten damit nicht möglich sind. Die Funktion bleibt im Code.
- `sw.js`: Cache-Version auf v14.
- Warum: Nils weiß jetzt, dass im Kurztest jede Aufgabe Multiple Choice mit 5 Optionen und genau einer richtigen Antwort ist.

## 2026-11-08 – Falsche Begriffe öfter, Schwerpunkte, Fehler-Test
- `app.js` Karteikarten: Begriffe, die schon einmal falsch waren und noch nicht grün sind, stecken zweimal im Stapel (zweites Mal in der zweiten Hälfte). Eine in der Runde falsch beantwortete Karte kommt nach 3 anderen Karten wieder (`NOCHMAL_ABSTAND`) und am Ende der Runde noch einmal.
- `app.js`: Neue Seite „Schwerpunkte“ (`#schwerpunkte/<fach>`): pro Paket alle Begriffe, die schon einmal falsch waren, mit Fehlerzahl, rot/grün und aufklappbarer Lösung.
- `app.js`: Neuer „Fehler-Test“ (`#probetest/<fach>/fehler`): wie der Probetest (Zeitlimit, gemischte Fragearten), aber nur mit den Begriffen mit der höchsten Fehlerquote (max. `FEHLERTEST_MAX` = 30).
- `app.js`: Fachseite mit Knöpfen zu Schwerpunkten und Fehler-Test und einem Lerntipp (jedes Paket einmal, dann weiter, später von vorne). Bei Bilderfragen steht in der Fehlerliste jetzt „Bild: Begriff“ statt einer leeren Zeile.
- `style.css`: Stil für die Schwerpunkte-Liste. `sw.js`: Cache-Version auf v13.
- Warum: Nils will Fehler gezielt wiederholen. Lernmethode: Spacing und Interleaving statt eine Gruppe dreimal direkt hintereinander.

## 2026-11-08 – Eigenschaftsfragen, Probetest mit 30 Fragen, Dunkelmodus
- `data/logistik.json`: Neues Feld `eigenschaften` bei 11 wichtigen Gegenständen (KLT, GiBo, Euro-Palette, Industriepalette, CHEP, 20'/40'-Container, Big Bag, IBC, EAN), insgesamt 18 Fragen zu Material, Maßen, Farbe, Aufbau oder Volumen. Die richtige Antwort steht an erster Stelle.
- `app.js`: Neuer Fragetyp `eigenschaft`. Im Quiz bekommen diese Gegenstände eine dritte Frage, im Probetest kommt sie per Zufall (Gewicht in `QUIZ_GEWICHTE`).
- `app.js`: `PROBETEST_FRAGEN` von 20 auf 30 (die Zeit bleibt 20 Minuten wie im echten Kurztest).
- `style.css`, `index.html`, `manifest.webmanifest`: Die App ist jetzt immer dunkel, egal wie das iPhone eingestellt ist. Knopftext dunkel auf hellgrün, damit er gut lesbar ist.
- `sw.js`: Cache-Version auf v11, dann v12 (Eigenschaften ohne Folienbeleg in der Erklärung markiert).
- Warum: Nils' Wünsche nach dem Vergleich mit der App eines Kommilitonen.

## 2026-11-08 – Gezeichnete Bilder und Bilderfrage
- Neue Datei `bilder.js`: 31 einfache, selbst gezeichnete SVG-Bilder für greifbare Begriffe (z. B. KLT, GLT, GiBo, Ameise, Container, Curtainsider, Cross-Docking, Milkrun). Jedes Bild zeigt nur die Merkmale, an denen man den Gegenstand erkennt, mit kurzer Beschriftung.
- `data/logistik.json`: Feld `bild` bei 31 Karten (Name aus `BILDER` in `bilder.js`). Abstrakte Begriffe (z. B. SLA, Forecast) haben bewusst kein Bild, weil ein Bild dort nichts erklären würde.
- `app.js`: Das Bild erscheint in der Lösung der Karteikarte und in der Erklärung nach jeder Quizfrage. Neuer Fragetyp „Was zeigt das Bild?“: Bild ohne Beschriftung (sonst stünde die Lösung drin), gesucht ist der Begriff.
- `style.css`: Stil `.bild`, und `.ohne-text .bt` blendet Beschriftungen aus.
- `sw.js`: `bilder.js` wird offline gespeichert, Cache-Version auf v10.
- Warum: Nils möchte Bilder, auf denen die wichtigsten Merkmale eindeutig zu erkennen sind, damit das Lernen leichter fällt.

## 2026-11-08 – Neue Fragetypen in Quiz und Probetest
- `data/logistik.json`: Jede Karte hat jetzt ein Feld `bereich` (ein oder mehrere Themenbereiche, z. B. „Ladungsträger & Verpackung“). Die Liste aller 10 Bereiche steht oben in `bereiche`.
- `app.js`: Drei neue Fragetypen: „Welcher Begriff passt?“ (Beschreibung gegeben, Begriff gesucht), „Themenbereich“ und „Kategorie in der Begriffsliste“ (Intralogistik / Logistik / SCM). Die umgekehrte Frage wird bei Brutto/Netto/Tara, HALB/INT und EAN weggelassen, weil die Antwort den Begriff verrät.
- `app.js`: `FRAGETYPEN` und `zufallsTyp()` wählen pro Karte zufällig eine Frageart. Wie oft welche Art kommt, steht oben in `QUIZ_GEWICHTE`. Quiz: pro Karte die Wissensfrage + eine zufällige andere Art. Probetest: eine zufällige Art pro Karte.
- `sw.js`: Cache-Version auf v9.
- Warum: Nils will verschiedene Fragestellungen wie im echten Test (Idee aus der App eines Kommilitonen).

## 2026-11-04 – Ameise-Frage korrigiert
- `data/logistik.json`, Karte 7: Die Wissensfrage fragte, was die Ameise „kann“. Das ist unsauber, weil man im Alltag auch den elektrischen Niederhubwagen (ohne Stapeln) „Ameise“ nennt. Neue Frage: Wie ordnet VL 7 die Ameise ein? (Stapelgerät, VL 7, S. 22 wörtlich). Hinweis auf den Alltagsgebrauch in Erklärung ergänzt.
- `sw.js`: Cache-Version auf v8.
- Warum: Nils hat die alte Frage zu Recht angezweifelt.

## 2026-11-04 – Wissensfragen, Trainingsziel mit richtigen Antworten, Trainingskalender
- `data/logistik.json`: 85 von 92 Karten haben jetzt eine schwere Multiple-Choice-Frage (Feld `mc`), gebaut aus den Folien und dem Skript (z. B. „Wie wird ein GLT bewegt?“, Rechenaufgaben zu TEU, Lademeter, OTIF). Bei 7 Begriffen (RM, FP, Senke, SC, Lead Time, Shelf life, End-to-End) gab es keine sinnvolle schwere Frage, sie bleiben ohne. Die richtige Antwort steht in der Datei an erster Stelle und wird in der App gemischt. Ich habe außerdem darauf geachtet, dass die richtige Antwort nicht fast immer die längste ist.
- `data/logistik.json`: Kitting (Nr. 11) steht doch ausführlich in den Folien (VL 8, S. 39). Quelle und Markierung korrigiert.
- `app.js` Karteikarten: Nach dem Tippen oder Umdrehen kommt als Teil 2 die Wissensfrage. Die Karte zählt nur als richtig, wenn beide Teile stimmen.
- `app.js` Quiz: pro Karte die Bedeutungsfrage und danach die Wissensfrage. Probetest: pro Karte zufällig eine der beiden Fragearten.
- `app.js`: Ein Trainingstag zählt jetzt erst ab 10 RICHTIG beantworteten Karten (neuer Speicher `richtigTage`). Auf der Startseite steht „Tägliches Trainingsziel: x von 10 Karten richtig“. Achtung: Richtige Antworten von vor diesem Update wurden nicht extra gespeichert, sie zählen deshalb nicht.
- `app.js` + `style.css`: Neue Seite „Trainingskalender“ (Knopf auf der Startseite): Monatskalender mit ✓ trainiert / ✗ verpasst, Stand x/22, wie viele Trainingstage bis zur Bestform fehlen, und eine Liste der letzten 14 Tage mit +1/−3/−1.
- `app.js`: Die Berechnung des Trainingsfortschritts steckt jetzt in `trainingsVerlauf()`, damit Bär und Kalender dieselbe Rechnung benutzen.
- `sw.js`: Cache-Version auf v7.
- Warum: Nils will schwierigere Fragen auf Test-Niveau, ein Trainingsziel, das nur mit richtigen Antworten zählt, und einen Überblick über seine Trainingstage.

## 2026-11-04 – Abkürzungen ohne Langform auf der Karte
- `data/logistik.json`: Neues Feld `frage` = das, was auf der Vorderseite steht. Gesetzt bei 5 Karten, deren Begriff in Seifermanns Liste die Langform schon enthält: GiBo (6), lm / Ldm (34), HU (36), Safety Stock (80), OOS (83). Die Langform steht jetzt am Anfang der Antwort, damit man sie eintippen kann.
- `app.js`: Neue Hilfsfunktion `vorne(k)` nimmt `frage`, wenn vorhanden, sonst `begriff`. Sie wird überall genutzt, wo ein Begriff angezeigt wird (Paketliste, Karteikarte, Quiz, Probetest, Fehlerliste).
- `sw.js`: Cache-Version auf v6.
- Warum: Nils fiel bei „GiBo / Gitterbox“ auf, dass die Lösung schon auf der Karte steht.

## 2026-11-04 – Trainingsfortschritt statt Muskeln
- `app.js`: Anzeige heißt jetzt „Training“ mit Skala -10 bis 22 (vorher „Muskeln“ 0–10). +1 pro Lerntag, voll entwickelt nach 22 Lerntagen. Verpasster Tag: -3, solange der Wert über 0 ist (nicht unter 0), danach -1 pro Tag bis -10.
- `app.js`: Die Stimmung hängt jetzt am Fortschritt: -1 bis -3 müde, -4 bis -6 zerzaust, -7 bis -10 krank.
- Neue Einstellungen oben in `app.js`: `FORTSCHRITT_MAX`, `FORTSCHRITT_MIN`, `MINUS_POSITIV`, `MINUS_NEGATIV`.
- `bear.js`: Die Zeichnung bleibt bei 10 Stufen. app.js rechnet 0–22 darauf um, dadurch wächst der Bär in kleineren Schritten.
- `sw.js`: Cache-Version auf v5.
- Warum: Nils wollte kleinere Schritte über etwa einen Monat und eine spürbare, aber nicht zu harte Strafe (-3 als Mittelweg).

## 2026-11-04 – Tipp-Modus und keine Symbole als Hinweis
- `app.js`: Bei den Karteikarten kann man die Antwort jetzt eintippen und auf „Prüfen“ tippen. Die App bewertet selbst (neue Funktion `bewerten`: erlaubt kleine Tippfehler und vergleicht Schlüsselwörter). Mit „Ich lag doch richtig/falsch“ kann man das Urteil korrigieren. Wer nicht tippen will, tippt wie bisher auf „Umdrehen“ und bewertet sich selbst.
- `app.js`: Die Symbole (z. B. 🧺) erscheinen erst bei der Lösung, nicht mehr auf der Vorderseite, in der Quizfrage oder in der Paketliste.
- `style.css`: Stil für das Eingabefeld und das Urteil.
- `sw.js`: Cache-Version auf v4.
- Warum: Symbole gaben bei Abkürzungen Hinweise auf die Lösung. Das Eintippen trainiert aktives Erinnern, was beim Lernen mehr bringt als nur Wiedererkennen.

## 2026-11-04 – Regeln für nachvollziehbaren Code
- `CLAUDE.md` mit Code-Regeln angelegt (deutsche Kommentare, Datei-Kopfkommentare, Änderungsprotokoll).
- Jede Datei hat jetzt einen Kopfkommentar, der erklärt, wofür sie da ist.
- Warum: Nils und andere sollen den Code auch später nachvollziehen können.

## 2026-11-04 – Bär neu gezeichnet
- `bear.js`: weichere Formen, Schattierung (Farbverläufe), Brustmuskeln, Sixpack, Bizeps-Pose ab 4 Muskeln.
- Kranker Bär: Thermometer entfernt (sah wie eine Zigarette aus), stattdessen 🤒.
- `sw.js`: Cache-Version auf v2, damit das Update auf dem Handy ankommt.

## 2026-11-04 – Version 1
- Startseite mit PaukBär (Muskeln, Sonnenbrille, Goldkette, Stimmungen), Tages-Serie und Fächer-Buttons.
- Logistik: 92 Begriffe in 9 Paketen, Karteikarten (gemischt), Quiz mit Erklärung, Ampel pro Paket, Probetest (20 Fragen, 20 Min).
- Offline-Funktion und Home-Bildschirm-Symbol.
