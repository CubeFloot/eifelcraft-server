# EifelCraft: Vorschläge zur Bestätigung

Stand: 22. Dezember 2026. A bis C sind nicht eingebaut und warten auf Aarons Ja oder Nein je Punkt. D ist im Testpaket 1 vorläufig aktiv und lässt sich leicht zurücknehmen.

## A. Mods

Das Pack ServerTestv0.4 mit allen Mods aus A1 und ohne die aus A2 lief auf dem automatischen Testserver: Start ohne Absturz, Schattenwelt funktioniert. Nicht geprüft sind Client, Optik, Leistung und Spielgefühl. Mod-Ordner heute 165 MB, danach 241 MB (Serverseite).

### A1. Neu ins Pack

| Mod | Wofür | Warum genau diese | Eingriff ins Spielsystem |
|---|---|---|---|
| Biomes O' Plenty 21.1.0.14 und Regions Unexplored 0.6.3 (mit GlitchCore, TerraBlender, Lithostitched) | Landschaften der Ringe 5 bis 11 | zusammen rund 145 Biome, dazu passende Nether- und Höhlenbiome | gering: SkyRings bestimmt, wo welches Biom liegt. Neue Holzarten und Blumen |
| Modern Foundry 4.1.6 und Hilt | Tinkers-Stufen 5 bis 10 | derselbe Port, mit dem das Material „Test“ schon lief (damals 1.6.1). Die Materialien müssen auf 4.1.6 neu geprüft werden | groß, aber schon beschlossen |
| Lootr | jeder Spieler bekommt eigene Beute aus jeder Kiste | verhindert Streit und leere Dungeons für Nachzügler | mittel: mehr Beute im Umlauf, in den Tabellen einrechnen |
| Artifacts | seltene Schmuckstücke mit Sonderfähigkeit | gibt den Inhalts-Ringen einen Grund, im Dungeon zu suchen | mittel: Funde nur in unseren Beutetabellen, zu starke Stücke gesperrt |
| Apothic Enchanting (mit Placebo, Apothic Attributes) | Verzauberungen über Stufe 30 | Stärke-Schritt für Ring 6 bis 8, in der Progressionstabelle schon vorgesehen | mittel: höchste Stufen erst mit Ringmaterial |
| Pufferfish's Skills und Attributes | Skill-Tree, Abschnitt B | reine Baukasten-Mod, bringt selbst keine Skills mit | siehe B |
| JEI | Rezepte nachschlagen | ohne sie findet niemand die Tinkers- und Schlüsselrezepte | keiner |

### A2. Raus aus dem Pack

| Mod | Grund |
|---|---|
| YUNG's Better Dungeons, Better Jungle Temples, API | eigene Dungeons machen sie überflüssig; ihre Kisten umgehen die Beute je Ring |
| Dungeon Crawl | wie oben |
| Graveyard Galore und Just Utilities | der Friedhof wird selbst gebaut |

FTB Chunks ist schon im Pack und übernimmt die Claims.

### A3. Biome je Ring

| Ring | Oberfläche | Höhlen |
|---|---|---|
| 5 Nether I | Vanilla-Biome wie geplant, dazu Crystalline Chasm, Undergrowth, Glistering Meadow, Mycotoxic Undergrowth | – |
| 6 Nether II | Vanilla-Biome wie geplant, dazu Withered Abyss, Erupting Inferno, Visceral Heap, Blackstone Basin, Infernal Holt | Redstone Abyss |
| 7 Fantasy | Mystic Grove, Ominous Woods, Lavender Field, Jacaranda Glade, Wisteria Grove, Magnolia Woodland, Mauve Hills | Glowing Grotto |
| 8 Dinosaurier | Redwood, Redwood Plains, Sulphur Springs, Grassy Plains, Burnt Forest (Jurassic Saga), Ancient Delta, Rainforest, Bayou | normale Höhlen |
| 9 Underground | karge Hülle aus Stein, Leben nur innen | Bioshroom Caves, Prismachasm, Redstone Caves, Scorching Caves, Spider Nest |
| 10 Wastelands | Wasteland, Wasteland Steppe, Volcanic Plains, Volcano, Dead Forest, Ashen Woodland, Arid Mountains | normale Höhlen |
| 11 Heaven | Cherry Grove, Silver Birch Forest, Golden Boreal Taiga, Aspen Glade, Chalk Cliffs, Towering Cliffs, Jade Cliffs | keine |

## B. Skill-Tree statt Berufe-Mod

Ein Baum mit sechs Ästen. Jeder Ast ist ein Beruf. Wer sich spezialisiert, wird in seinem Bereich merklich besser, aber niemand wird unersetzlich.

| Ast | Erfahrung durch | Richtung der Skills | Meisterschaft (letzter Skill) |
|---|---|---|---|
| Bergmann | Erze abbauen | schneller abbauen, Chance auf doppeltes Erz, sicherer in Höhlen | abgebaute Erze zeigen kurz die nächste Ader derselben Sorte |
| Klinge | Nahkampf | Nahkampfschaden, Rüstung, Leben | kurzer Schadensschub nach einem Kill |
| Schütze | Fernkampf | Pfeilschaden, Pfeile sparen, Tempo beim Spannen | jeder fünfte Treffer markiert das Ziel für alle |
| Reiter | Reiten, Fliegen, Züchten | weniger Ausdauerverbrauch, mehr Pferde-Erfahrung, weniger Fallschaden | Pferd fängt den Reiter einmal je Flug nach einem Absturz ab |
| Schattengänger | Dungeons, Mini-Bosse | mehr Splitter, weniger Fallenschaden, Schleichen | eine zusätzliche Wiederbelebung je Dungeon für die Gruppe |
| Versorger | Ernten, Kochen, Brauen | bessere Ernte, längere Tränke, sättigendere Nahrung | Essen gibt nahen Mitspielern einen Teil der Wirkung |

Regeln:

- 12 Skills je Ast, zusammen 72. Höchstens 40 Punkte je Spieler: 28 durch Level, 12 durch den Spawn-Raid und die elf Ringbosse. Das reicht für gut drei Äste.
- Höchstens zwei Meisterschaften. So unterscheiden sich die Spieler.
- Obergrenzen: Schaden +15 %, Leben +4 Herzen, Abbautempo +25 %. Jeder Boss bleibt ohne Skills schaffbar.
- Nur Vorteile, keine exklusiven Rezepte oder Rohstoffe.
- Umlernen jederzeit gegen Erfahrungslevel.
- Schmieden bekommt keinen eigenen Ast, weil Tinkers schon ein eigenes Fortschrittssystem hat.

Einfache Boni laufen über die Mod. Pferde, Splitter und Meisterschaften löst ein eigenes KubeJS-Skript aus.

## C. Vier Mini-Bosse für Ring 1

Bisher stehen nur Platzhalter. Alle vier nutzen vorhandene Tiere und Monster mit eigenen Fähigkeiten per Skript, keine zusätzliche Mod.

| Mini-Boss | Grundlage | Idee des Kampfes | Eigene Beute |
|---|---|---|---|
| Wurzelschamane | Magier | lässt Wurzeln aus dem Boden schießen und heilt sich an zwei Moostotems, die man zuerst zerstören muss | Wurzelstab: hält Gegner kurz fest |
| Sporenmutter | große Höhlenspinne | Giftwolken, bei 66 % und 33 % Leben schlüpfen kleine Spinnen | Sporendrüse: Zutat für Gegengift |
| Moderfürst | großer Wüstenzombie | stürmt geradeaus; prallt er gegen eine Säule, ist er kurz betäubt und nimmt mehr Schaden | Moderpanzer: Brustplatte mit Rückstoßschutz |
| Schattenvogt | Diener mit Axt | teilt sich bei halbem Leben in drei Abbilder, nur eines ist echt | Schattenklinge: Bonus gegen Monster im Dunkeln |

## D. Kleinere Punkte

| Nr. | Vorschlag | Grund |
|---|---|---|
| D1 | Nether-Dimension bleibt gesperrt (in der Darkness-Grenze schon aktiv, per Stellwert abschaltbar) | Sonst holt man Lohenruten und Netherit ab Tag 1 und überspringt Ring 5 und 6 |
| D2 | Material für den Dungeonschlüssel je Ring: Kakaobohnen, Kaktus, Seetang, Blaueis, Netherwarzenblock, Seelensand; Ringe 7 bis 11 folgen mit den Ringmaterialien | kommt nur oder vor allem auf dem jeweiligen Ring vor |
| D3 | Beutetabellen der Ringe 2 bis 11 nach dem Muster von Aarons Ring-1-Tabelle, bis die Ringmaterialien feststehen | Dungeons aller Ringe sind damit testbar |
