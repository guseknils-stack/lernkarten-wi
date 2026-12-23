# Inhalte der Python-Module 7 bis 9: Klassen & Objekte, Dateien/Pandas/NumPy, APIs & Dateiformate.
# Fragen mit kurs=True stammen aus Nils' IBM-Kurs (in eigenen Worten), der Rest ist selbst ausgedacht.
# Code mit requests wird nicht ausgeführt (kein Internet beim Prüfen), deshalb dort nur W-Fragen.

from python_fragen import A, F, K, L, M, W

CIRCLE = '''class Circle:
    def __init__(self, radius=3, color="blue"):
        self.radius = radius
        self.color = color

    def add_radius(self, r):
        self.radius = self.radius + r
        return self.radius
'''

VEHICLE = '''class Vehicle:
    color = "white"

    def __init__(self, max_speed, mileage):
        self.max_speed = max_speed
        self.mileage = mileage
'''

# ---------- Modul 7: Klassen und Objekte ----------
M7 = M(7, "Klassen und Objekte", "🏗️",
  ziele=[
    "Klasse (Bauplan) und Objekt (Exemplar) unterscheiden",
    "__init__ und self lesen und Startwerte vorhersagen",
    "Methoden aufrufen und Attribute ändern",
    "Klassenattribut und Instanzattribut auseinanderhalten",
  ],
  lernen=[
    L("Bauplan und Exemplar", "Eine Klasse ist ein Bauplan (wie eine Ausstechform), ein Objekt ist ein Exemplar davon (ein Plätzchen). Aus einer Klasse kann man beliebig viele Objekte bauen, jedes mit eigenen Werten.",
      "class Konto:\n    pass\n\nk1 = Konto()\nk2 = Konto()   # zwei verschiedene Konten"),
    L("__init__ und self", "__init__ läuft automatisch, wenn ein Objekt gebaut wird, und setzt die Startwerte. self ist das Objekt selbst. self.stand = 0 heißt: DIESES Objekt bekommt ein Attribut stand mit dem Wert 0.",
      "class Konto:\n    def __init__(self, inhaber, stand=0):\n        self.inhaber = inhaber\n        self.stand = stand\n\nk = Konto(\"Nils\")\nk.stand   # 0"),
    L("Methoden", "Eine Methode ist eine Funktion in der Klasse. Sie bekommt self als ersten Parameter und kann damit die Attribute des Objekts ändern. Aufruf mit Punkt: objekt.methode(...). self gibt man beim Aufruf NICHT mit an.",
      "class Konto:\n    def __init__(self):\n        self.stand = 0\n    def einzahlen(self, betrag):\n        self.stand += betrag\n\nk = Konto()\nk.einzahlen(50)   # k.stand ist 50"),
    L("Standardwerte sind nur Startwerte", "Standardwerte in __init__ gelten nur beim Erzeugen. Weist man später objekt.attribut = ... zu, gilt der neue Wert.",
      "c = Circle()        # radius 3\nc.radius = 10       # jetzt 10"),
    L("Klassen- oder Instanzattribut", "Steht ein Attribut direkt in der Klasse (ohne self), gilt es für ALLE Objekte (Klassenattribut). Was mit self. in __init__ gesetzt wird, hat jedes Objekt für sich (Instanzattribut). Findet ein Objekt ein Attribut nicht bei sich, schaut es in der Klasse nach.",
      "class Vehicle:\n    color = \"white\"          # für alle\n    def __init__(self, speed):\n        self.speed = speed   # pro Objekt"),
    L("Praxis: Textanalyse", "Im Kurs-Lab wird alles kombiniert: Text klein machen, Satzzeichen entfernen, mit split() in Wörter teilen, in einem Dictionary zählen, wie oft jedes Wort vorkommt, und das Ganze in eine Klasse packen.",
      "text = \"Das Lager. Das Regal.\"\nwoerter = text.lower().replace(\".\", \"\").split()\nzaehler = {}\nfor w in woerter:\n    zaehler[w] = zaehler.get(w, 0) + 1\n# {'das': 2, 'lager': 1, 'regal': 1}"),
  ],
  fragen=[
    A(CIRCLE + "\nc = Circle()\nc.radius = 10\nprint(c.radius, c.color)", ["3 blue", "10 red", "3 red"], "Circle() ohne Argumente setzt die Standardwerte (3, blue). Danach wird radius auf 10 überschrieben, color bleibt blue.", kurs=True),
    A(CIRCLE + "\nc = Circle(color=\"red\")\nprint(c.radius, c.color)", ["red 3", "3 blue", "Fehler"], "Nur color wird übergeben, radius bleibt beim Standardwert 3."),
    A(CIRCLE + "\nc = Circle(5, \"red\")\nprint(c.add_radius(2), c.color)", ["5 red", "2 red", "7 blue"], "add_radius erhöht self.radius von 5 auf 7 und gibt den neuen Wert zurück."),
    A(CIRCLE + "\nc1 = Circle()\nc2 = Circle()\nc1.radius = 10\nprint(c2.radius)", ["10", "13", "None"], "Jedes Objekt hat eigene Attribute. c1 zu ändern, ändert c2 nicht."),
    A(VEHICLE + "\nV1 = Vehicle(150, 25)\nprint(V1.color)", ["150", "25", "Fehler"], "color steht direkt in der Klasse (Klassenattribut) und gilt für alle Fahrzeuge. 150 und 25 landen in max_speed und mileage.", kurs=True),
    A(VEHICLE + "\nV1 = Vehicle(150, 25)\nV2 = Vehicle(200, 10)\nV1.color = \"red\"\nprint(V1.color, V2.color)", ["red red", "white white", "white red"], "V1 bekommt einen eigenen Wert red. V2 hat keinen eigenen und nimmt den Klassenwert white."),
    A(VEHICLE + "\nV1 = Vehicle(150, 25)\nV2 = Vehicle(200, 10)\nV1.color = \"red\"\nVehicle.color = \"black\"\nprint(V1.color, V2.color)", ["black black", "red red", "white black"], "V1 hat seinen eigenen Wert red und behält ihn. V2 schaut in der Klasse nach, und dort steht jetzt black."),
    A("class Konto:\n    waehrung = \"EUR\"\n    def __init__(self, inhaber, stand=0):\n        self.inhaber = inhaber\n        self.stand = stand\n    def einzahlen(self, betrag):\n        self.stand = self.stand + betrag\n        return self.stand\n\nk = Konto(\"Nils\")\nk.einzahlen(50)\nk.einzahlen(20)\nprint(k.stand, Konto.waehrung)", ["20 EUR", "50 EUR", "0 EUR"], "Startstand 0, dann +50 und +20. Jede Methode ändert self.stand am selben Objekt."),
    A('text = "das lager das regal"\nzaehler = {}\nfor w in text.split():\n    zaehler[w] = zaehler.get(w, 0) + 1\nprint(zaehler["das"])', ["1", "0", "KeyError"], "Für jedes Wort wird der Zähler um 1 erhöht. get(w, 0) liefert 0, wenn das Wort neu ist. \"das\" kommt zweimal vor."),
    A('print(type("Hallo").__name__, type([1]).__name__)', ["Hallo list", "string array", "text list"], "Alles in Python ist ein Objekt mit einem Typ (einer Klasse). Ein Text ist ein str-Objekt, eine Liste ein list-Objekt."),
    F(VEHICLE + "\nV = Vehicle(150)", ["Kein Fehler, mileage ist 0", "NameError", "AttributeError"], "__init__ braucht max_speed UND mileage. Ohne Standardwert fehlt ein Argument: TypeError."),
    F(CIRCLE + "\nc = Circle()\nprint(c.durchmesser)", ["Kein Fehler, Ausgabe 6", "NameError", "KeyError"], "Ein Attribut durchmesser wurde nie gesetzt: AttributeError (das Objekt hat dieses Attribut nicht)."),
    F("class Hund:\n    def bellen():\n        print(\"Wuff\")\n\nHund().bellen()", ["Kein Fehler, Ausgabe Wuff", "NameError", "AttributeError"], "In der Methode fehlt self. Python gibt das Objekt beim Aufruf automatisch mit, bellen() nimmt aber keinen Parameter an: TypeError (takes 0 positional arguments but 1 was given)."),
    W("Was ist self?", "Das Objekt selbst, für das die Methode gerade aufgerufen wird", ["Ein reserviertes Wort für die Klasse", "Eine globale Variable", "Der Name der Datei"],
      "self steht immer als erster Parameter in Methoden. Über self.attribut greift die Methode auf die Werte genau dieses Objekts zu."),
    W("Wann läuft __init__?", "Automatisch, wenn ein neues Objekt erzeugt wird, z. B. Circle()", ["Nur, wenn man c.__init__() aufruft", "Beim Speichern der Datei", "Am Ende des Programms"],
      "init = initialisieren = einrichten. Der Konstruktor setzt die Startwerte jedes neuen Objekts."),
    W("Finde den Fehler: c.stand bleibt 0.", "In einzahlen fehlt self.: stand = ... ist nur eine lokale Variable", ["einzahlen muss großgeschrieben werden", "Man kann keine Methoden aufrufen", "betrag muss ein String sein"],
      "Ohne self. wird stand nur in der Methode angelegt und ist danach weg. Richtig: self.stand = self.stand + betrag.",
      code="class Konto:\n    def __init__(self):\n        self.stand = 0\n    def einzahlen(self, betrag):\n        stand = self.stand + betrag\n\nk = Konto()\nk.einzahlen(50)\nprint(k.stand)   # 0", typ="finden"),
    W("Was bedeutet: AttributeError: 'Circle' object has no attribute 'farbe'", "Das Objekt hat kein Attribut mit dem Namen farbe", ["Die Klasse Circle gibt es nicht", "farbe ist ein falscher Typ", "Die Methode fehlt ein return"],
      "Oft ein Tippfehler oder falsche Sprache: In der Klasse heißt es color, nicht farbe.", typ="meldung"),
    K("Schreib eine Klasse Artikel mit name und preis. Erzeuge Artikel(\"KLT\", 4.5) und gib den Namen aus.",
      "class Artikel:\n    def __init__(self, name, preis):\n        self.name = name\n        self.preis = preis\n\na = Artikel(\"KLT\", 4.5)\nprint(a.name)", "__init__ speichert die übergebenen Werte mit self. im Objekt.", ausgabe="KLT"),
    K("Ergänze eine Klasse Zaehler mit Startwert 0 und einer Methode plus(), die um 1 erhöht. Ruf plus() dreimal auf und gib den Stand aus.",
      "class Zaehler:\n    def __init__(self):\n        self.stand = 0\n    def plus(self):\n        self.stand += 1\n\nz = Zaehler()\nz.plus()\nz.plus()\nz.plus()\nprint(z.stand)", "Jeder Aufruf ändert self.stand am selben Objekt.", ausgabe="3"),
  ],
  wissen_jetzt=[
    "dass eine Klasse der Bauplan und ein Objekt das Exemplar ist",
    "was __init__ und self machen",
    "dass Standardwerte nur Startwerte sind",
    "wie sich Klassen- und Instanzattribute unterscheiden",
  ])

# ---------- Modul 8: Dateien, Pandas und NumPy ----------
M8 = M(8, "Dateien, Pandas und NumPy", "📊",
  ziele=[
    "Dateien mit open() lesen, schreiben und ergänzen",
    "Den Unterschied zwischen den Modi r, w und a kennen",
    "Mit Pandas Tabellen laden, Spalten wählen und filtern",
    "Mit NumPy elementweise rechnen und den Unterschied zur Liste verstehen",
  ],
  lernen=[
    L("open() und die Modi", "open(datei, modus): \"r\" lesen (Standard), \"w\" schreiben (LÖSCHT den alten Inhalt!), \"a\" anhängen. Mit with open(...) as f: wird die Datei am Ende des Blocks automatisch geschlossen.",
      "with open(\"notizen.txt\", \"a\") as f:\n    f.write(\"neue Zeile\\n\")"),
    L("Lesen und schreiben", "f.read() liest alles als einen Text, f.readline() eine Zeile, f.readlines() eine Liste aller Zeilen. f.write(text) schreibt und macht KEINEN automatischen Zeilenumbruch, \\n muss man selbst setzen.",
      "with open(\"notizen.txt\") as f:\n    erste = f.readline()   # 'Zeile 1\\n'"),
    L("Pandas DataFrame", "Ein DataFrame ist eine Tabelle. Man baut ihn meist aus einem Dictionary: Schlüssel = Spaltenname, Liste = Werte der Spalte. Laden mit pd.read_csv(), speichern mit df.to_csv().",
      "import pandas as pd\ndf = pd.DataFrame({\"name\": [\"Anna\", \"Ben\"], \"alter\": [23, 31]})\ndf.to_csv(\"neu.csv\", index=False)"),
    L("Spalten, Zeilen, Filter", "df[\"alter\"] ist eine Spalte (Series). Mehrere Spalten brauchen doppelte Klammern: df[[\"name\", \"alter\"]]. iloc greift per Position zu, loc per Bezeichnung. Filtern: df[df[\"alter\"] > 25], mehrere Bedingungen mit & und Klammern.",
      "df.iloc[0, 1]               # Zeile 0, Spalte 1\ndf[(df[\"alter\"] > 20) & (df[\"stadt\"] == \"Mannheim\")]"),
    L("NumPy-Array", "Ein Array ist wie eine Liste, aber alle Elemente haben denselben Typ, und gerechnet wird elementweise. Bei Listen hängt + an und * wiederholt.",
      "import numpy as np\nnp.array([1, 2]) + np.array([3, 4])   # [4 6]\n[1, 2] + [3, 4]                       # [1, 2, 3, 4]"),
    L("2D-Arrays", "Ein 2D-Array ist eine Matrix. shape gibt (Zeilen, Spalten). Zugriff mit A[zeile, spalte]. np.dot rechnet das Skalar- bzw. Matrixprodukt.",
      "A = np.array([[1, 2], [3, 4]])\nA.shape    # (2, 2)\nA[1, 0]    # 3"),
  ],
  fragen=[
    W("Welche Modi gibt es bei open()?", "anhängen, lesen, schreiben (\"a\", \"r\", \"w\")", ["schließen, speichern, readline", "öffnen, kopieren, löschen", "read, readline, close"],
      "Ein Modus sagt, WIE die Datei geöffnet wird. close() und readline() sind Methoden, die man danach benutzt, und \"speichern\" gibt es als Modus nicht.", kurs=True),
    W("Mit welcher Methode schreibt man Daten in eine Datei?", "file1.write()", ["open()", "read()", "close()"],
      "open() öffnet nur (Tür auf), read() liest heraus, close() schließt (Tür zu). Geschrieben wird mit write().", kurs=True),
    A('with open("a.txt", "w") as f:\n    f.write("Hallo")\nwith open("a.txt", "w") as f:\n    f.write("Neu")\nprint(open("a.txt").read())', ["HalloNeu", "Hallo", "Hallo\nNeu"], "Modus \"w\" löscht beim Öffnen den alten Inhalt. Übrig bleibt nur Neu."),
    A('with open("a.txt", "w") as f:\n    f.write("Neu\\n")\nwith open("a.txt", "a") as f:\n    f.write("Dazu\\n")\nprint(open("a.txt").read())', ["Dazu", "Neu", "NeuDazu"], "Modus \"a\" hängt hinten an. Beide Zeilen stehen in der Datei."),
    A('with open("a.txt", "w") as f:\n    f.write("A")\n    f.write("B")\nprint(open("a.txt").read())', ["A\nB", "B", "A B"], "write() macht keinen Zeilenumbruch. Beide Texte stehen direkt hintereinander: AB."),
    A('with open("notizen.txt") as f:\n    print(f.readline())', ["Zeile 1\nZeile 2\nZeile 3", "['Zeile 1']", "notizen.txt"], "readline() liest nur die erste Zeile. (Die Datei notizen.txt enthält drei Zeilen.)"),
    A('with open("notizen.txt") as f:\n    print(len(f.readlines()))', ["1", "21", "Zeile 3"], "readlines() liefert eine Liste mit allen Zeilen. Die Datei hat 3 Zeilen."),
    A('import pandas as pd\ndf = pd.DataFrame({"name": ["Anna", "Ben"], "alter": [23, 31]})\nprint(list(df.columns))', ["['Anna', 'Ben']", "[23, 31]", "['name', 'alter', 'index']"], "Aus einem Dictionary werden die Schlüssel zu Spaltennamen.", kurs=True),
    A('import pandas as pd\ndf = pd.DataFrame({"name": ["Anna", "Ben"], "alter": [23, 31]})\nprint(df.shape)', ["(2, 3)", "2", "(4,)"], "shape gibt (Zeilen, Spalten): 2 Personen, 2 Spalten."),
    A('import pandas as pd\ndf = pd.DataFrame({"name": ["Anna", "Ben"], "alter": [23, 31]})\nprint(df["alter"].mean())', ["54", "23", "31.0"], "mean() ist der Durchschnitt der Spalte: (23 + 31) / 2 = 27.0."),
    A('import pandas as pd\ndf = pd.read_csv("data.csv")\nprint(len(df[df["stadt"] == "Mannheim"]))', ["3", "1", "Mannheim"], "Die Datei hat 3 Personen, 2 davon aus Mannheim. Der Filter behält nur diese Zeilen."),
    A('import pandas as pd\ndf = pd.read_csv("data.csv")\nprint(df.iloc[1, 0])', ["Anna", "31", "name"], "iloc[1, 0]: Zeile 1 (die zweite, Ben), Spalte 0 (name)."),
    A('import pandas as pd\ndf = pd.read_csv("data.csv")\nprint(df.loc[0, "alter"])', ["Anna", "0", "alter"], "loc nimmt Bezeichnungen: Zeile mit Index 0 (Anna), Spalte \"alter\": 23."),
    A("import numpy as np\nprint(np.array([1, 2, 3]) * 2)", ["[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "12"], "Bei einem Array wird elementweise gerechnet. NumPy schreibt Arrays ohne Kommas: [2 4 6]."),
    A("print([1, 2, 3] * 2)", ["[2 4 6]", "[2, 4, 6]", "12"], "Bei einer normalen Liste heißt * wiederholen, nicht rechnen."),
    A("import numpy as np\na = np.array([1, 2])\nb = np.array([3, 4])\nprint(a + b, np.dot(a, b))", ["[1 2 3 4] 10", "[4 6] [3 8]", "[4, 6] 11"], "a + b elementweise: [4 6]. np.dot ist das Skalarprodukt: 1·3 + 2·4 = 11."),
    A("import numpy as np\nA = np.array([[1, 2], [3, 4]])\nprint(A.shape, A[1, 0])", ["(2, 2) 2", "4 3", "(2, 2) 4"], "shape (2, 2): 2 Zeilen, 2 Spalten. A[1, 0]: Zeile 1, Spalte 0, also 3."),
    F('open("gibtsnicht.txt", "r")', ["Kein Fehler, die Datei wird angelegt", "KeyError", "NameError"], "Beim Lesen muss die Datei existieren: FileNotFoundError. (Mit \"w\" oder \"a\" würde sie neu angelegt.)"),
    F('import pandas as pd\ndf = pd.DataFrame({"name": ["Anna"], "alter": [23]})\nprint(df["name", "alter"])', ["Kein Fehler, beide Spalten", "TypeError", "IndexError"], "Mehrere Spalten brauchen doppelte Klammern: df[[\"name\", \"alter\"]]. Mit einfachen sucht Pandas EINE Spalte namens (\"name\", \"alter\"): KeyError."),
    F("import numpy as np\nprint(np.array([1, 2]) + np.array([1, 2, 3]))", ["Kein Fehler, Ausgabe [2 4 3]", "TypeError", "IndexError"], "Elementweise rechnen geht nur bei gleicher Länge (bzw. passender Form): ValueError."),
    W("Wie lädt man eine CSV-Datei mit Pandas?", "pandas.read_csv('data.csv')", ["pandas.load_csv('data.csv')", "pandas.import_csv('data.csv')", "pandas.from_csv('data.csv')"],
      "Merksatz: read_ = reinholen (Datei → Tabelle), to_ = rausspeichern (df.to_csv). load_csv, import_csv und from_csv gibt es nicht.", kurs=True),
    W("Woraus erstellt man typischerweise einen DataFrame?", "Aus einem Dictionary (Schlüssel = Spalten, Listen = Werte)", ["Aus einem Set", "Aus einem einzelnen String", "Aus einem bool"],
      "pd.DataFrame({\"name\": [...], \"alter\": [...]}): jeder Schlüssel wird eine Spalte.", kurs=True),
    W("Finde den Fehler beim Filtern.", "and muss & heißen, und jede Bedingung braucht Klammern", ["df darf nicht in eckigen Klammern stehen", "> geht bei Pandas nicht", "Mannheim muss kleingeschrieben werden"],
      "Bei Pandas-Spalten geht and nicht (ValueError: truth value is ambiguous). Richtig: df[(df[\"alter\"] > 20) & (df[\"stadt\"] == \"Mannheim\")].",
      code='import pandas as pd\ndf = pd.read_csv("data.csv")\ndf[df["alter"] > 20 and df["stadt"] == "Mannheim"]', typ="finden", laeuft=False),
    K("Lade data.csv mit Pandas und gib das Durchschnittsalter aus.",
      'import pandas as pd\ndf = pd.read_csv("data.csv")\nprint(df["alter"].mean())', "Spalte wählen, dann mean(). (23 + 31 + 27) / 3 = 27.0.", ausgabe="27.0"),
    K("Hänge an notizen.txt die Zeile \"Zeile 4\" an, OHNE den alten Inhalt zu löschen, und gib dann die Anzahl der Zeilen aus.",
      'with open("notizen.txt", "a") as f:\n    f.write("Zeile 4\\n")\nwith open("notizen.txt") as f:\n    print(len(f.readlines()))', "Modus \"a\" hängt an. Mit \"w\" wären die drei alten Zeilen weg.", ausgabe="4"),
  ],
  wissen_jetzt=[
    "dass \"w\" überschreibt, \"a\" anhängt und \"r\" liest",
    "dass write() keinen Zeilenumbruch macht",
    "wie man mit Pandas lädt (read_csv), Spalten wählt und mit & filtert",
    "dass NumPy elementweise rechnet, eine Liste aber anhängt oder wiederholt",
  ])

# ---------- Modul 9: APIs und Dateiformate ----------
M9 = M(9, "APIs und Dateiformate", "🌐",
  ziele=[
    "Verstehen, was eine API und eine REST-Anfrage ist",
    "GET, POST, PUT, DELETE und Statuscodes zuordnen",
    "Eine Antwort mit requests und .json() lesen",
    "Wissen, welches Werkzeug zu CSV, JSON, Excel und XML passt",
  ],
  lernen=[
    L("API", "Eine API ist eine Schnittstelle, über die zwei Programme miteinander reden. Bei einer REST-API läuft das übers Internet: Der Client schickt eine Anfrage (Request), der Server schickt eine Antwort (Response), meistens im JSON-Format.",
      None),
    L("HTTP-Methoden", "GET holt Daten, POST legt etwas Neues an, PUT ändert etwas Vorhandenes, DELETE löscht.",
      None),
    L("requests", "Mit dem Paket requests schickt Python Anfragen. status_code sagt, ob es geklappt hat (200 = OK, 404 = nicht gefunden). .json() macht aus der Antwort ein Dictionary oder eine Liste.",
      "import requests\nr = requests.get(\"https://api.beispiel.de/daten\", params={\"seite\": 1})\nr.status_code   # 200\ndaten = r.json()"),
    L("JSON", "JSON sieht aus wie ein Python-Dictionary. Das Modul json wandelt um: json.loads(text) macht aus Text ein Dictionary, json.dumps(d) aus einem Dictionary Text.",
      "import json\nd = json.loads('{\"stadt\": \"Mannheim\"}')\nd[\"stadt\"]   # 'Mannheim'"),
    L("Dateiformate", "Die Endung verrät das Werkzeug: .csv → pd.read_csv, .xlsx → pd.read_excel, .json → json.load oder pd.read_json, .xml → xml.etree.ElementTree oder pd.read_xml.",
      None),
    L("Web Scraping (Kurs: optional)", "HTML-Seiten bestehen aus Tags wie <p>, <a>, <table>. Mit BeautifulSoup sucht man Elemente: find() das erste, find_all() alle. Tabellen gehen oft einfacher mit pd.read_html(url).",
      "from bs4 import BeautifulSoup\nsoup = BeautifulSoup(html, \"html.parser\")\nsoup.find_all(\"td\")"),
  ],
  fragen=[
    W("Welche HTTP-Methode holt Daten von einem Server?", "GET", ["POST", "DELETE", "PUT"], "GET = holen. POST legt neu an, PUT ändert, DELETE löscht."),
    W("Welche HTTP-Methode legt einen neuen Eintrag an?", "POST", ["GET", "DELETE", "HEAD"], "POST schickt neue Daten an den Server."),
    W("Was bedeutet r.status_code == 404?", "Die Adresse wurde nicht gefunden", ["Alles hat geklappt", "Der Server ist zu schnell", "Die Antwort ist JSON"], "404 = Not Found. 200 heißt OK, 500 ist ein Fehler auf dem Server."),
    W("Was macht r.json() bei einer Antwort von requests?", "Es wandelt die JSON-Antwort in ein Dictionary bzw. eine Liste um", ["Es speichert die Antwort als Datei", "Es schickt eine neue Anfrage", "Es zeigt den Statuscode"],
      "Danach kann man wie gewohnt mit daten[\"schlüssel\"] zugreifen oder pd.DataFrame(daten) bauen."),
    W("Finde den Fehler: daten ist kein Dictionary.", "Bei .json fehlen die Klammern, daten ist dann die Methode selbst", ["requests muss großgeschrieben werden", "get muss post heißen", "url darf keine Variable sein"],
      "Methoden muss man mit () aufrufen. Richtig: daten = requests.get(url).json()", code="import requests\ndaten = requests.get(url).json", typ="finden"),
    W("Was ergibt requests.get(url, params={\"seite\": 2}) als Adresse?", "url?seite=2", ["url/seite/2", "url#seite=2", "url&seite"], "params hängt Query-Parameter mit ? an die Adresse."),
    W("Was ist eine API?", "Eine Schnittstelle, über die zwei Programme miteinander kommunizieren", ["Eine Programmiersprache", "Ein Dateiformat für Tabellen", "Ein Python-Fehlertyp"], "Auch Pandas ist in diesem Sinne eine API: Man ruft Funktionen auf, Pandas erledigt die Arbeit."),
    W("Mit welcher Funktion liest man eine Excel-Datei in Pandas?", "pd.read_excel()", ["pd.read_csv()", "pd.load_excel()", "pd.open_excel()"], "Gleiches Muster wie bei CSV: read_ + Format."),
    W("Welches Python-Modul hilft bei XML-Dateien?", "xml.etree.ElementTree", ["json", "requests", "numpy"], "Für XML gibt es ElementTree (oder pd.read_xml)."),
    W("Was liefert soup.find_all(\"a\") bei BeautifulSoup?", "Alle <a>-Elemente (Links) der Seite", ["Nur den ersten Link", "Den Text der Seite", "Die Anzahl der Links"], "find() liefert das erste passende Element, find_all() alle."),
    A('import json\nd = json.loads(\'{"stadt": "Mannheim", "plz": 68163}\')\nprint(d["plz"], type(d).__name__)', ["68163 str", "\"68163\" dict", "plz dict"], "json.loads macht aus dem JSON-Text ein Dictionary. Die Zahl bleibt eine Zahl."),
    A('import json\nprint(json.dumps({"a": 1}))', ["{'a': 1}", "a: 1", "Fehler"], "json.dumps macht aus einem Dictionary JSON-Text. JSON nutzt doppelte Anführungszeichen."),
    A('import json\ndaten = json.loads(\'[{"name": "Anna"}, {"name": "Ben"}]\')\nprint(daten[1]["name"])', ["Anna", "1", "name"], "Das JSON ist eine Liste von Dictionaries. daten[1] ist das zweite, davon der Wert zu \"name\"."),
    A('import pandas as pd\nantwort = [{"land": "DE", "bip": 4.1}, {"land": "FR", "bip": 3.0}]\ndf = pd.DataFrame(antwort)\nprint(df.shape)', ["(2, 3)", "(1, 2)", "2"], "Eine Liste von Dictionaries wird zu einer Tabelle: jedes Dictionary eine Zeile, jeder Schlüssel eine Spalte. 2 Zeilen, 2 Spalten."),
    F("import json\njson.loads(\"{'a': 1}\")", ["Kein Fehler, Ergebnis {'a': 1}", "KeyError", "TypeError"], "JSON verlangt doppelte Anführungszeichen. Mit einfachen ist es kein gültiges JSON: JSONDecodeError."),
    K("Wandle den JSON-Text '{\"artikel\": \"KLT\", \"menge\": 40}' in ein Dictionary um und gib die Menge aus.",
      'import json\nd = json.loads(\'{"artikel": "KLT", "menge": 40}\')\nprint(d["menge"])', "json.loads liefert ein Dictionary, dann normal mit dem Schlüssel zugreifen.", ausgabe="40"),
  ],
  wissen_jetzt=[
    "was eine API ist und wie Request und Response zusammenhängen",
    "wofür GET, POST, PUT und DELETE stehen und was 200 und 404 heißen",
    "dass .json() eine Antwort in ein Dictionary verwandelt",
    "welches Werkzeug zu CSV, Excel, JSON und XML passt",
  ])

MODULE = [M7, M8, M9]
