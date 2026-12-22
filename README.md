# EifelCraft Server

Alles, was auf den Server gehört, an einem Ort. NeoForge 1.21.1.

| Ordner | Inhalt |
|---|---|
| `server/` | Skripte, Datenpakete und eigene Mods, Aufbau wie im Serverordner |
| `generator/` | erzeugt Labyrinth-Bausteine (`labyrinth/bau.py`), Beutetabellen (`beute.py`) und Gegenstandstexturen (`gegenstaende.py`) |
| `testserver/` | automatischer Testserver: Modliste, Einstellungen, Testbefehle, Logik-Tests |
| `dokumente/` | Vorschläge an Aaron |

Jede Änderung startet über GitHub Actions einen echten Server, lädt alles und führt die Testbefehle aus. Das Protokoll liegt danach im Zweig `ergebnis`.
