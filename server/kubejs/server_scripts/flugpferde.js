// =====================================================================
//  FLUGPFERDE - Zucht, Level und Fliegen
//  Version 7.8
//  Dazu passend: Mod "EifelCraft Pferdeanzeige" ab 1.5.0 (Monokel, Fenster, Tasten, Herzen, Kopf-Platz)
//  Ablage:  kubejs/server_scripts/flugpferde.js
//  Fuer:    Minecraft 1.21.1, NeoForge, KubeJS 7 (2101.x)
//  Neu laden im Spiel:  /reload
// =====================================================================
//
//  Idee
//  - Jedes Pferd hat ein Level von 1 bis 100. Es gibt nur noch diesen
//    einen Wert, den frueheren Flugwert ersetzt er.
//  - Das Level steigt durch Reiten (Erfahrung nach Strecke).
//  - Das Level wird vererbt: Ein Fohlen startet beim Mittelwert der Eltern
//    plus etwas Zufall. Spezialfutter schiebt es nach oben.
//  - Jedes Level steigert Lauftempo, Flugtempo, Sprungkraft und Leben um
//    einen festen Faktor (seit 6.0).
//  - Mit 2 Gen-Kopien fliegt ein Pferd ab Level 2, die Fluegel wachsen bis
//    Level 100. Ohne 2 Kopien endet das Level bei 50.
//  - Jedes Pferd hat ein Flug-Gen mit 0, 1 oder 2 Kopien (seit 4.1).
//    Es wird vererbt und angezeigt.
//  - Neu in 4.2: Fluegel, Gleiten, Dash und Fliegen gibt es nur mit
//    2 Kopien. Ohne sie bekommt das Pferd weiter seine Bodenwerte und den
//    Fallschutz, aber keine Flugfaehigkeiten. Die Anzeige zeigt die Flugwerte
//    nur bei Pferden mit mindestens 1 Kopie.
//  - Neu in 4.3: VERERBUNG 0.8. Ein Fohlen startet bei 80 Prozent des
//    Eltern-Mittelwerts, hohe Level muessen zum Teil erritten werden.
//  - Neu in 5.0: Die Grundwerte Leben, Tempo und Sprungkraft vererbt das
//    Skript selbst aus den Grundwerten der Eltern (Vanilla-Formel). So
//    sickert der Level-Bonus nicht in die Zucht. Die Anzeige zeigt die
//    Grundwerte in einer eigenen Zeile.
//  - Neu in 5.1: Kommt ein Pferd mit neuer Kennung in die Welt (etwa durch
//    Callable Horses), zieht das Skript das Fluegel-Team nach.
//  - Neu in 5.2: Das Skript legt die Anzeigezeilen im Pferd ab
//    (pferd_anzeige), fuer die Mod "EifelCraft Pferdeanzeige".
//  - Neu in 5.3: zusaetzlich einzelne Werte (pferd_anzeige_daten) fuer die
//    Fenster der Pferdeanzeige ab Version 1.1.
//  - Neu in 5.4: Die Rute ist entfernt, ihre Chat-Ausgabe gibt es als
//    Testbefehl /pferdinfo. Kommt ein gezaehmtes Pferd in die Welt, legt das
//    Skript seine Anzeigewerte an, das Monokel wirkt dann ohne Anfassen.
//    Neue Steuerung ueber die Mod: Leertaste steigt, Strg sinkt, R loest
//    den Dash aus. Ohne Taste sinkt ein Flieger langsam. Beim Gleiten bremst
//    die Leertaste das Sinken, Strg beschleunigt es. Fehlt die Mod beim
//    Spieler, gilt fuer ihn die alte Steuerung ueber die Blickrichtung.
//  - 5.4.1: Die Mod meldet die Tasten ueber Tags am Spieler statt ueber
//    eine Java-Klasse (die konnte KubeJS nicht laden).
//  - 5.4.2: Testbefehl /pferdtasten schaltet eine Hotbar-Anzeige an und aus.
//    Sie zeigt beim Reiten, welche Tasten am Server ankommen und wie das
//    Pferd gerade steigt oder sinkt.
//  - Neu in 6.0: Neues Scaling. Jeder Wert waechst mit einem Faktor hoch
//    Level auf den Grundwert (siehe "Wachstum je Level"). Pferde mit
//    2 Gen-Kopien fliegen ab Level 2, Pferde mit weniger Kopien kommen nur
//    bis Level 50. VERERBUNG 0.5. Der Dash ist keine Level-Faehigkeit mehr,
//    die Skill-Taste ist fuer die spaeteren Skills vorbereitet.
//  - Neu in 6.1: Flugtempo x 1.01015^Level (perfektes Pferd Level 100:
//    40 Bloecke/s), Lauftempo eigener Faktor 1.000937^Level (Level 100:
//    Flugtempo / 2,5).
//  - Neu in 6.2: Lauftempo +0,1 Bloecke/s je Level, Sprung 1.002956^Level
//    (perfektes Pferd Level 100: 10 Bloecke). Koepfe als Skill-Traeger,
//    zum Testen Creeper (aktiv: Explosion) und Zombie (passiv: Beruehrung).
//  - Neu in 6.3: Der Kopf sitzt im Kopf-Platz der Ausruestung (dritter Platz
//    im Pferde-Inventar mit der Mod 1.5.0) statt per Schleichen-Klick.
//    Zombie trifft, wer den Kasten um das Pferd beruehrt. Testbefehl
//    /pferdmessen misst das Tempo am Boden und in der Luft.
//  - Neu in 6.4: Katalog der Koepfe (All the Heads) mit Arten wie Strahl,
//    Explosion, Abwurf, Effekt (siehe Einstellungen "Koepfe"). Leben
//    hoechstens LEBEN_MAX (50 Herzen).
//  - Neu in 6.5: Muster mit * fuer Kopf-Varianten (z. B. '* Sheep Head'),
//    Schaf und Pilzkuh werfen passend zur Farbe des Kopfs ab.
//  - Neu in 6.6: sichtbare Geschosse (Blaze, Ghast, Wither), echtes
//    Shulker-Geschoss und echte Lama-Spucke.
//  - 6.6.1: Rhino-Fehler "redeclaration of var" behoben (const/let in
//    Schleifen), betraf Anzeige, Strahlen und Geschosse.
//  - Neu in 6.7: Feueratem feuert 3 s, Waechter/Waerter laden auf (Taste
//    halten, Mod 1.6.1), Shulker-Geschoss fliegt, Kuh gibt Milch, Ziege mit
//    Rueckstoss, Leuchttintenfisch als wandernde Fackel, Frost zuverlaessiger.
//  - Neu in 6.8: Koepfe nach Aarons Testliste: Enderman (Teleport),
//    Silberfischchen (Graben), Spinne (Klettern), Wolf (Wache ohne Reiter),
//    Pferd (Fellfarbe), Delfin (Schwimmen), Ozelot (Tempo), Frosch (Sprung),
//    Shulker zielt per Skript, Katze stoesst Creeper weg, Toene je Kopf.
//  - Neu in 6.9: restliche Koepfe aus Aarons Liste, Schwerer Kern, Testpause
//    PAUSE_FUER_ALLE, Fallschutz nach Werten statt nur ab Level 25.
//  - Neu in 7.0: Fellzeichnungen der Pferdekoepfe, Wolf ruft Helfer, Illusionist
//    Doppelgaenger, Panda legt sich hin, Regenbogenschaf der Reihe nach,
//    Schmettern mit sicherer Landung. Braucht Mod 1.9.0.
//  - Neu in 7.1: Zombie-/Skelettpferd rufen Helfer, Riese/Kaulquappe Groesse,
//    Frosch Kaulquappen, Esel Satteltaschen, Klettern und Schwimmen in der Mod,
//    Regenbogenfarbe im Kopf gespeichert. Braucht Mod 1.10.0.
//  - Neu in 7.2: Teleport mit Reiter (ab-/aufsteigen), Enderperle im Bogen,
//    Waechter zielen sicher, Stoss als gesetzte Bewegung, Riese prueft Platz,
//    Schneespur, Unangreifbar (Wuestenzombie, Illusionist). Braucht Mod 1.11.0.
//  - Neu in 7.3: Teleport ueber Fahrzeug-Paket, Axolotl ohne Reiter, Wolfskoepfe
//    Angry/Tame, Lebensdauer der Helfer als Tag. Braucht Mod 1.12.0.
//  - Neu in 7.4: Schnueffler-Garten, Skelett- und Witherskelettkopf, Fische der
//    eigenen Art, Groesse bleibt bis zum naechsten Ausloesen. Braucht Mod 1.13.0.
//  - Neu in 7.5: Abklingzeit, Schaden und Abwurf je Level, 7 Erze zum Fuettern
//    (Hurensohnium). Braucht Mod 1.14.0.
//  - Neu in 7.6: Erze umbenannt (Aarons Liste). Braucht Mod 1.15.0.
//  - Neu in 7.7: Zombie- und Skelettpferde wie Pferde (eigene Faehigkeit ab Level 50),
//    Kopf-Stufe im Monokel, Parched/Husk-Camel/Frozen-Zombie-Kopf, Magier 3 Reihen,
//    drei Balkenfarben. Braucht Mod 1.16.0.
//  - Neu in 7.8: Gerufene Wesen zaehlen nie als Feinde, Plus im Monokel fuer Werte
//    ueber dem Balken, Frostbite-Kopf. Braucht Mod 1.17.0.
//
//  Alles, was du zum Ausprobieren aendern willst, steht im Block
//  EINSTELLUNGEN. Nach einer Aenderung: Datei speichern, /reload,
//  dann einmal neu aufsitzen.
// =====================================================================


// ------------------------- EINSTELLUNGEN -----------------------------

const LEVEL_MAX = 100

// Wilde Pferde starten auf einem Zufallslevel von 1 bis START_MAX.
const START_MAX = 3

// --- Erfahrung ---
// 1 Punkt je XP_STRECKE gerittene Bloecke. Strecke in der Luft (Gleiten,
// Fliegen) zaehlt XP_LUFT_FAKTOR-fach, weil man dort schneller vorankommt.
const XP_STRECKE = 10
const XP_LUFT_FAKTOR = 0.5

// Punkte, die ein Pferd fuer Level L insgesamt braucht:
//   XP_BASIS * (L - 1) + XP_FAKTOR * (L - 1) hoch XP_EXPONENT
// XP_BASIS bestimmt die fruehen Level, XP_FAKTOR und XP_EXPONENT die spaeten.
const XP_BASIS = 15
const XP_FAKTOR = 0.2
const XP_EXPONENT = 2.6

// Pferde mit weniger als 2 Kopien des Flug-Gens kommen nur bis hierhin.
const LEVEL_MAX_OHNE_GEN = 50

// --- Wachstum je Level (seit 6.0, Stand 6.2) ---
// Der Grundwert ist der gezuechtete Vanilla-Wert des Pferds.
//   Flugtempo:   Grundtempo x FLUG_TEMPO_FAKTOR^L      (1.01015: Level 100 = x 2,75)
//   Lauftempo:   Grundtempo + LAUF_PLUS_JE_LEVEL x L   (0.1: Level 100 = +10 Bloecke/s)
//   Sprungkraft: Grundwert x SPRUNG_FAKTOR^L           (1.002956: Level 100 = x 1,343)
//   Leben:       Grundwert x LEBEN_FAKTOR^L            (1.01212: Level 100 = x 3,336)
// Perfektes Vanilla-Pferd (Tempo 14,57 Bloecke/s, Sprung 5,9 Bloecke, 15 Herzen)
// auf Level 100: fliegt 40 Bloecke/s, laeuft 24,6 Bloecke/s, springt
// 10 Bloecke hoch, hat 50 Herzen.
// Faktor fuer einen Wunschwert Z auf Level 100: (Z / Wert perfekt) hoch 0,01.
// Beim Sprung gilt das fuer die Sprungkraft, nicht fuer die Hoehe.
const FLUG_TEMPO_FAKTOR = 1.01015
const LAUF_PLUS_JE_LEVEL = 0.1
const SPRUNG_FAKTOR = 1.002956
const LEBEN_FAKTOR = 1.01212
const LEBEN_MAX = 100            // hoechstens so viele Lebenspunkte (100 = 50 Herzen)

// Umrechnung Bewegungswert in Bloecke pro Sekunde, am Boden und in der Luft.
// In der Luft schiebt Minecraft ein Pferd nur etwa halb so stark an
// (gerechnet 20,2). Mit /pferdmessen nachmessen und hier eintragen.
const TEMPO_ZU_BLOECKEN = 43.17
const LUFT_ZU_BLOECKEN = 20.2

// --- Meilensteine ---
const LEVEL_FALLSCHUTZ = 25     // ab hier kein Fallschaden fuer Pferd und Reiter (Flieger haben ihn immer)
const LEVEL_GLEITEN = 2         // Gleiten bis LEVEL_FLUG (gleich LEVEL_FLUG = kein Gleiten)
const LEVEL_FLUG = 2            // ab hier fliegt ein Pferd mit 2 Gen-Kopien

// Fluegel: Ab diesen Leveln zeigt das Resource Pack die Fluegelgroessen 1 bis 5.
// Das Skript steckt das Pferd dafuer in das Team fluegel1 bis fluegel5.
// Eine leere Liste [] schaltet das ab.
const FLUEGEL_AB = [2, 25, 50, 75, 100]
const FLUEGEL_TEAM = 'fluegel'

// --- Gleiten und Luft ---
// Sinktempo beim Gleiten in Bloecken pro Tick (20 Ticks = 1 Sekunde).
// Es faellt von GLEIT_SINK_START bei LEVEL_GLEITEN auf GLEIT_SINK_ENDE kurz vor LEVEL_FLUG.
const GLEIT_SINK_START = 0.30
const GLEIT_SINK_ENDE = 0.12

// --- Steuerung ---
// true: Steigen, Sinken und Skill ueber Tasten (braucht die Mod ab 1.3.0 beim
// Spieler). Jeder Spieler stellt sie unter Optionen > Steuerung in der
// Gruppe "EifelCraft Pferde" ein (Vorgabe: Leertaste, linke Strg, R).
// Spieler ohne die Mod fliegen mit der alten Steuerung ueber die
// Blickrichtung. false: alle mit der alten Steuerung.
const TASTEN_STEUERUNG = true

// --- Flug ---
// Tempo in Bloecken pro Tick (mal 20 = Bloecke pro Sekunde).
const FLUG_STEIGEN = 0.35       // Steigtempo mit der Taste Steigen bei LEVEL_MAX
const FLUG_KRAFT_START = 0.7    // Anteil davon bei LEVEL_FLUG, waechst bis LEVEL_MAX auf 1
const FLUG_SINKEN = 0.5         // Sinktempo mit der Taste Sinken
const FLUG_SINKEN_LEER = 0.05   // Sinktempo ohne Taste (0.05 = 1 Block pro Sekunde, 0 = schweben)
const GLEIT_BREMSE = 0.5        // Gleiten mit Leertaste: Sinktempo mal diesen Wert
const GLEIT_SCHNELL = 2.0       // Gleiten mit Strg: Sinktempo mal diesen Wert
// Nur alte Steuerung ueber den Blick:
const FLUG_TOTZONE = 10         // Blickwinkel in Grad um die Waagerechte, in dem das Pferd schwebt
const FLUG_REGLER = 0.15        // wie hart das Pferd auf den Blick reagiert (0.05 weich, 0.25 hart)
const FLUG_SCHUB = 0.06         // staerkster Auftrieb pro Tick
const FLUG_BREMSE = 0.08        // staerkste Schwerkraft im Flug (0.08 = normal)

// Landehilfe: Ist das Pferd tiefer als FLUG_LANDEHOEHE Bloecke ueber dem Boden
// und schaut der Reiter nicht nach oben, setzt es von selbst auf (0 = aus).
const FLUG_LANDEHOEHE = 2
const FLUG_LANDESOG = 0.02      // wie kraeftig es dabei nach unten zieht
const FLUG_LANDEPAUSE = 10      // Ticks nach dem Aufsetzen, in denen der Flug nicht neu startet

// --- Dash ---
// Seit 6.0 kein Level-Faehigkeit mehr. Kommt spaeter ueber einen Sattel
// (Skill-Taste). Die Werte bleiben dafuer hier stehen.
// Schub in Blickrichtung.
// DASH_TEMPO ist das Anfangstempo in Bloecken pro Tick. Die Luft bremst es
// jeden Tick um 9 Prozent, daraus ergibt sich die Weite: etwa 11 x DASH_TEMPO.
//   1.4 = 15 Bloecke, 2.0 = 22 Bloecke, 2.7 = 30 Bloecke, 3.5 = 39 Bloecke
// Mehr als 3.9 geht nicht, das ist die Obergrenze von Minecraft.
const DASH_TEMPO = 2.0
const DASH_HUB = 0.15           // kleiner Schub nach oben
const DASH_PAUSE = 60           // Wartezeit zwischen zwei Dashes in Ticks

// --- Zucht ---
// Fohlen = Mittelwert der Eltern x VERERBUNG, plus eine Zufallszahl zwischen
// -MUTATION_MINUS und +MUTATION_PLUS, plus FUTTER_BONUS je gefuettertem Elternteil.
// VERERBUNG 1.0: Das Fohlen startet auf dem Level der Eltern.
// VERERBUNG 0.5: Das Fohlen startet bei der Haelfte und muss den Rest selbst erreiten.
//   Beispiel ohne Futter: Eltern 80 und 80 ergeben 37 bis 47.
// Die Grundwerte (Tempo, Sprung, Leben) vererbt das Skript nach der Vanilla-
// Formel aus den Grundwerten der Eltern, die Level-Boni zaehlen dabei nicht.
const VERERBUNG = 0.5
const MUTATION_MINUS = 3
const MUTATION_PLUS = 7
const FUTTER_ITEM = 'minecraft:phantom_membrane'
const FUTTER_BONUS = 5

// --- Flug-Gen ---
// Jedes Pferd hat 0, 1 oder 2 Kopien. Wilde Pferde und Pferde aus aelteren
// Fassungen haben 0. Das Fohlen bekommt von jedem Elternteil eine Kopie:
// von einem Elternteil mit 2 Kopien sicher, mit 1 Kopie zu GEN_WEITERGABE,
// mit 0 Kopien nie. Hier gibt es nichts einzustellen ausser GEN_WEITERGABE.
const GEN_WEITERGABE = 0.5

// --- Grundwerte (Zucht) ---
// Die Grundwerte Leben, Tempo und Sprungkraft vererbt das Skript selbst,
// nach der Vanilla-Formel, aber aus den Grundwerten der Eltern. Vanilla
// rechnet sonst mit den Gesamtwerten samt Level-Bonus.
//   Fohlen = Mittelwert der Eltern + Abweichung
//   Abweichung = (Abstand der Eltern + BASIS_STREUUNG x Spanne) x Zufall
//   Zufall liegt zwischen -0.5 und +0.5, meist nahe 0.
//   Was ueber die Obergrenze geht, wird nach unten gespiegelt.
// BASIS_STREUUNG 0.3 ist der Vanilla-Wert. Kleiner = Fohlen naeher an den Eltern.
const BASIS_STREUUNG = 0.3
// Obergrenzen als Anteil der Vanilla-Spanne. 1.0 = Vanilla-Maximum.
//   Tempo 1.0 = etwa 14.6 Bloecke/s, Sprung 1.0 = etwa 5.9 Bloecke hoch,
//   Leben 1.0 = 15 Herzen. Der Level-Bonus kommt jeweils noch obendrauf.
const OBERGRENZE_TEMPO = 1.0
const OBERGRENZE_SPRUNG = 1.0
const OBERGRENZE_LEBEN = 1.0

// --- Faehigkeiten der Koepfe je Level (seit 7.5) ---
// Abklingzeit-Reduktion: waechst linear bis CDR_LEVEL_MAX auf LEVEL_MAX. Mit Erz hoechstens CDR_GESAMT_MAX.
const CDR_LEVEL_MAX = 0.50
const CDR_GESAMT_MAX = 0.75
// Schaden aktiver Koepfe: Bonus = (1 + SCHADEN_LEVEL_MAX)^(L / LEVEL_MAX) - 1 (L100 = +200 %).
// Erz gibt hoechstens SCHADEN_ERZ_MAX dazu (insgesamt 100 % + 200 % + 200 % = 500 %).
const SCHADEN_LEVEL_MAX = 2.0
const SCHADEN_ERZ_MAX = 2.0
// Abwurf-Anzahl aktiver Koepfe: Grundanzahl x (DROPS_LEVEL_MAX / Grundanzahl)^(L / LEVEL_MAX) (L100 = 64).
// Mit Erz hoechstens DROPS_GESAMT_MAX.
const DROPS_LEVEL_MAX = 64
const DROPS_GESAMT_MAX = 320

// --- Erze zum Fuettern (Mod ab 1.14.0) ---
// Je Erz: Wert fuer Nugget, Barren, Block. Rechtsklick auf das Pferd fuettert eins.
//   leben  Lebenspunkte (2 = 1 Herz), ohne Grenze
//   sprung Bloecke Sprunghoehe, ohne Grenze
//   level  Anteil der Punkte bis zum naechsten Level (nicht ueber das Hoechstlevel)
//   schaden Schaden-Bonus (0.001 = 0,1 %), bis SCHADEN_ERZ_MAX
//   cdr    Abklingzeit-Reduktion, insgesamt bis CDR_GESAMT_MAX
//   xp     Erfahrungspunkte (nicht ueber das Hoechstlevel)
//   drops  Abwurf: Nugget = +10 % Chance auf 1 mehr (10 Nuggets = +1 fest), Barren +1, Block +10
const ERZ_NAMENSRAUM = 'pferdeanzeige:'
const ERZE = {
  gehaertetes_hurensohnium: { stat: 'leben', name: 'Gehaertetes Hurensohnium', werte: [0.01, 0.1, 1] },
  springendes_hurensohnium: { stat: 'sprung', name: 'Springendes Hurensohnium', werte: [0.01, 0.1, 1] },
  reines_hurensohnium: { stat: 'level', name: 'Reines Hurensohnium', werte: [0.01, 0.1, 1] },
  flammendes_hurensohnium: { stat: 'schaden', name: 'Flammendes Hurensohnium', werte: [0.001, 0.01, 0.1] },
  pulsierendes_hurensohnium: { stat: 'cdr', name: 'Pulsierendes Hurensohnium', werte: [0.0005, 0.005, 0.05] },
  unreines_hurensohnium: { stat: 'xp', name: 'Unreines Hurensohnium', werte: [1, 10, 100] },
  glaenzendes_hurensohnium: { stat: 'drops', name: 'Glaenzendes Hurensohnium', werte: [0, 1, 10] }
}
const ERZ_FORMEN = ['_nugget', '_ingot', '_block']

// --- Testbefehle ---
// Testbefehle /pferdlevel, /pferdxp, /pferdgen, /pferdinfo, /pferdtasten und /pferdmessen. Fuer den echten Server auf false stellen.
const TESTBEFEHLE = true

// --- Koepfe (seit 6.2, Kopf-Slot seit 6.3, Katalog seit 6.4) ---
// Der Kopf sitzt im dritten Platz im Pferde-Inventar, unter der Ruestung
// (braucht die Mod "EifelCraft Pferdeanzeige" ab 1.5.0), und ist am Pferd
// zu sehen. Er gibt dem Pferd einen Skill:
//   aktiv:  ausgeloest mit der Skill-Taste (Vorgabe R), danach Pause
//   passiv: wirkt von selbst, solange jemand das Pferd reitet
//
// Schluessel: Vanilla-Koepfe ueber den Gegenstand ('minecraft:zombie_head'),
// Koepfe aus All the Heads ueber den Namen ('Blaze Head', siehe ATH unten).
// Ein * steht fuer ein Wort der Variante: ATH + '* Sheep Head' passt auf
// 'Red Sheep Head', 'Light Blue Sheep Head' und 'Sheep Head'. In 'dinge'
// setzt {variante} dieses Wort ein (klein, Leerzeichen als _), z. B.
// 'minecraft:{variante}_wool'; fehlt es, gilt 'standard' aus dem Eintrag.
// Einen unbekannten Kopf nennt die Skill-Taste mit seinem Schluessel.
//
// Arten und ihre Werte (Schaden: 2 = ein Herz; Pause und Dauer in Ticks, 20 = 1 s):
//   explosion  radius, schaden, pause            Explosion um das Pferd, keine Bloecke
//   strahl     laenge, breite, weiter, schaden, typ, partikel, feuer, effekt, knall, dauer, takt, pause
//              dauer/takt: feuert dauer Ticks lang alle takt Ticks (Feueratem)
//   laden      wie strahl, dazu schadenMin, schadenMax, ladeMin, ladeMax, ton
//              Skill-Taste halten laedt auf, Loslassen feuert (braucht Mod ab 1.6.1)
//              Strahl in Blickrichtung bis zur ersten Wand. weiter: Breite waechst je Block
//              (Kegel). feuer: Sekunden Brennen. effekt: 'id stufe sekunden'. knall: Explosion
//              mit diesem Radius an jedem getroffenen Wesen.
//   geschoss   bild, groesse, tempo, flugzeit, schaden, typ, feuer, effekt, knall, partikel, pause
//              sichtbares Geschoss in Blickrichtung (bild: Gegenstand als Aussehen),
//              tempo in Bloecken pro Tick, flugzeit in Ticks, trifft das erste Wesen,
//              endet an der ersten Wand, beschaedigt keine Bloecke
//   shulker    reichweite, pause                 echtes Shulker-Geschoss, sucht das naechste Wesen
//   spucke     tempo, pause                      echte Lama-Spucke in Blickrichtung
//   naechster  reichweite, schaden, typ, partikel, effekt, pause    trifft sofort das naechste Wesen
//   dash       pause                             Schub nach vorn (wie der fruehere Dash)
//   ansturm    pause, schaden, dauer, stoss      nur am Boden: Schub nach vorn, Beruehrungsschaden, stoss: Rueckstoss
//   abwurf     dinge, pause                      wirft Gegenstaende ab: [['id', anzahl], ...], einer zufaellig
//   beruehrung schaden                           passiv: Schaden an Wesen, die das Pferd beruehrt
//   effekt     effekte, reiter                   passiv: Effekte fuers Pferd ['id stufe'], reiter: true auch fuer den Reiter
//   ruestung   wert                              passiv: Ruestung fuers Pferd
//   erfahrung  faktor                            passiv: mehr Pferde-Erfahrung
//   tropfen    dinge, takt                       passiv: wirft alle takt Ticks etwas ab
//   melkbar                                      passiv: Rechtsklick mit Eimer gibt Milch
//   schreck    arten, radius                     passiv: diese Mobs werden vom Pferd weggeschoben
//   frost      radius                            passiv: Wasser unter dem Pferd gefriert
//   licht      staerke                           passiv: das Pferd leuchtet wie eine Fackel (Lichtblock, 0 bis 15)
//   teleport   weite, pause                      aktiv: Pferd mit Reiter springt bis weite Bloecke nach vorn
//   graben     tiefe, haerte, pause              aktiv: baut 3 x 3 Bloecke vor dem Pferd ab (tiefe Bloecke tief),
//              nur Bloecke bis zur Haerte haerte, keine Truhen und andere Blockobjekte
//   klettern                                     passiv: das Pferd klettert Waende hoch, wenn es dagegen laeuft
//   wache      reichweite, schaden, takt         passiv, ohne Reiter: das Pferd beisst Feinde in der Naehe
//   fell                                         passiv: das Fell nimmt die Farbe des Pferdekopfs an
//   schwimmen                                    passiv: das Pferd treibt oben und schwimmt schnell
//   nichts                                       nur Aussehen
// Fuer alle Arten: ton = Geraeusch beim Ausloesen (z. B. 'minecraft:entity.chicken.ambient').
// Testhilfe: Pause aller aktiven Koepfe in Ticks (60 = 3 s). null = Pausen aus der Liste.
const PAUSE_FUER_ALLE = 60

const ATH = 'alltheheads:mob_head@'
const KOEPFE = {
  'minecraft:player_head': { name: 'Spieler', art: 'nichts' },
  'minecraft:zombie_head': { name: 'Zombie', art: 'beruehrung', schaden: 3 },
  'minecraft:creeper_head': { name: 'Creeper', art: 'explosion', radius: 5, schaden: 12, pause: 100 },
  'minecraft:dragon_head': { name: 'Enderdrache', art: 'strahl', laenge: 14, breite: 1.2, weiter: 0.25, schaden: 6,
    typ: 'minecraft:dragon_breath', partikel: 'minecraft:dragon_breath', dauer: 100, takt: 4, pause: 300 }
}
KOEPFE[ATH + 'Zombie Head'] = KOEPFE['minecraft:zombie_head']
KOEPFE[ATH + 'Creeper Head'] = KOEPFE['minecraft:creeper_head']
KOEPFE[ATH + 'Dragon Head'] = KOEPFE['minecraft:dragon_head']
KOEPFE[ATH + 'Charged Creeper Head'] = { name: 'Geladener Creeper', art: 'explosion', radius: 8, schaden: 24, pause: 300 }
KOEPFE[ATH + 'Blaze Head'] = { name: 'Lohe', art: 'geschoss', bild: 'minecraft:fire_charge', groesse: 0.8, tempo: 1.6,
  flugzeit: 40, schaden: 6, typ: 'minecraft:on_fire', feuer: 5, partikel: 'minecraft:flame', pause: 30 }
KOEPFE[ATH + '* Ghast Head'] = { name: 'Ghast', art: 'geschoss', bild: 'minecraft:fire_charge', groesse: 2.0, tempo: 1.2,
  flugzeit: 60, schaden: 6, typ: 'minecraft:explosion', knall: 3, partikel: 'minecraft:large_smoke', ton: 'minecraft:entity.ghast.shoot',
  pause: 100 }
KOEPFE[ATH + '* Wither Head'] = { name: 'Wither', art: 'geschoss', bild: 'minecraft:wither_skeleton_skull', groesse: 0.7,
  tempo: 1.5, flugzeit: 40, schaden: 8, typ: 'minecraft:wither_skull', effekt: 'minecraft:wither 1 6', knall: 1.5,
  partikel: 'minecraft:smoke', pause: 60 }
KOEPFE[ATH + 'Guardian Head'] = { name: 'Waechter', art: 'laden', laenge: 16, breite: 1.0, schadenMin: 4, schadenMax: 12,
  ladeMin: 10, ladeMax: 40, typ: 'minecraft:magic', partikel: 'minecraft:bubble_pop', ton: 'minecraft:entity.guardian.attack',
  laser: 'minecraft:dust{color:[0.2,0.9,1.0],scale:1.2}', zielLaser: 'minecraft:dust{color:[0.6,0.9,1.0],scale:0.5}', pause: 60 }
KOEPFE[ATH + 'Elder Guardian Head'] = { name: 'Grosser Waechter', art: 'laden', laenge: 16, breite: 1.2, schadenMin: 6,
  schadenMax: 20, ladeMin: 10, ladeMax: 50, typ: 'minecraft:magic', partikel: 'minecraft:bubble_pop',
  effekt: 'minecraft:mining_fatigue 2 10', ton: 'minecraft:entity.elder_guardian.curse',
  laser: 'minecraft:dust{color:[0.7,0.4,1.0],scale:1.5}', zielLaser: 'minecraft:dust{color:[0.8,0.6,1.0],scale:0.6}', pause: 120 }
KOEPFE[ATH + 'Warden Head'] = { name: 'Waerter', art: 'laden', laenge: 15, breite: 1.5, schadenMin: 8, schadenMax: 30,
  ladeMin: 20, ladeMax: 60, typ: 'minecraft:sonic_boom', partikel: 'minecraft:sonic_boom',
  ton: 'minecraft:entity.warden.sonic_charge', pause: 300 }
KOEPFE[ATH + '* Llama Head'] = { name: 'Lama', art: 'spucke', tempo: 1.5, pause: 20 }
KOEPFE[ATH + 'Shulker Head'] = { name: 'Shulker', art: 'shulker', reichweite: 24, pause: 60 }
KOEPFE[ATH + 'Drowned Head'] = { name: 'Ertrunkener', art: 'dash', tempo: 2.8, pause: 60 }
KOEPFE[ATH + '* Enderman Head'] = { name: 'Enderman', art: 'teleport', weite: 16, pause: 100 }
KOEPFE[ATH + 'Silverfish Head'] = { name: 'Silberfischchen', art: 'graben', tiefe: 2, haerte: 5, pause: 40 }
// Klettern macht die Mod (ab 1.10.0) beim Spieler, weil dort das Pferd gesteuert wird.
KOEPFE[ATH + 'Spider Head'] = { name: 'Spinne', art: 'klettern' }
// Wolf: aktiv ruft Helfer-Woelfe; passiv (ohne Reiter) jagt das Pferd Feinde, das macht die Mod (ab 1.8.0).
KOEPFE[ATH + '* Wolf Head'] = { name: 'Wolf', art: 'beschwoeren', wesen: ['minecraft:wolf'], anzahl: 3, helfer: true,
  nbt: 'variant:"minecraft:{variante}"', varianten: ['pale', 'ashen', 'black', 'chestnut', 'rusty', 'snowy', 'spotted', 'striped',
    'woods'], standard: 'pale', vorsilben: ['angry', 'tame', 'tamed'],
  lebensdauer: 600, ton: 'minecraft:entity.wolf.howl',
  hinweis: 'Passiv: ohne Reiter laeuft das Pferd zu Feinden bis 12 Bloecke und beisst (Mod).', pause: 600 }
KOEPFE[ATH + '* Horse Head'] = { name: 'Pferd', art: 'fell' }
// Untote Pferde: Das Fell tauscht die Mod beim Zeichnen (ab 1.9.0), am Pferd aendert sich nichts.
KOEPFE[ATH + 'Zombie Horse Head'] = { name: 'Zombiepferd', art: 'beschwoeren', wesen: ['minecraft:zombie'], anzahl: 3, helfer: true,
  lebensdauer: 600, nbt: 'IsBaby:0b,CanBreakDoors:0b', ton: 'minecraft:entity.zombie_horse.ambient',
  hinweis: 'Sieht aus wie ein Zombiepferd (Mod).', pause: 600 }
// Skelette ohne Bogen schlagen nur zu, daher Bogen in die Hand (faellt nicht ab).
KOEPFE[ATH + 'Skeleton Horse Head'] = { name: 'Skelettpferd', art: 'beschwoeren', wesen: ['minecraft:skeleton'], anzahl: 3, helfer: true,
  lebensdauer: 600, nbt: 'HandItems:[{id:"minecraft:bow",count:1},{}],HandDropChances:[0.0f,0.0f]',
  ton: 'minecraft:entity.skeleton_horse.ambient', hinweis: 'Sieht aus wie ein Skelettpferd (Mod).', pause: 600 }
KOEPFE[ATH + 'Goat Head'] = { name: 'Ziege', art: 'ansturm', schaden: 8, dauer: 15, stoss: 1.8, pause: 100 }
KOEPFE[ATH + 'Chicken Head'] = { name: 'Huhn', art: 'abwurf', dinge: [['minecraft:egg', 3]], ton: 'minecraft:entity.chicken.ambient',
  pause: 1200 }
KOEPFE[ATH + 'Fox Head'] = { name: 'Fuchs', art: 'abwurf', dinge: [['minecraft:sweet_berries', 3]], ton: 'minecraft:entity.fox.ambient',
  pause: 1200 }
KOEPFE[ATH + 'Snow Fox Head'] = KOEPFE[ATH + 'Fox Head']
KOEPFE[ATH + '* Frog Head'] = { name: 'Frosch', art: 'beschwoeren', wesen: ['minecraft:tadpole'], anzahl: 3,
  ton: 'minecraft:entity.frog.ambient', pause: 200 }
KOEPFE[ATH + 'Slime Head'] = { name: 'Schleim', art: 'abwurf', dinge: [['minecraft:slime_ball', 2]], ton: 'minecraft:entity.slime.squish',
  pause: 1200 }
KOEPFE[ATH + 'Pig Head'] = { name: 'Schwein', art: 'abwurf', dinge: [['minecraft:porkchop', 1]], ton: 'minecraft:entity.pig.ambient',
  pause: 1200 }
KOEPFE[ATH + 'Squid Head'] = { name: 'Tintenfisch', art: 'abwurf', dinge: [['minecraft:ink_sac', 2]], ton: 'minecraft:entity.squid.squirt',
  pause: 1200 }
KOEPFE[ATH + '* Panda Head'] = { name: 'Panda', art: 'abwurf', dinge: [['minecraft:bamboo', 4]], ton: 'minecraft:entity.panda.eat',
  hinlegen: true, pause: 1200 }
// Schnueffler: Pflanzen als Block-Anzeigen (nicht abbaubar, nicht erntbar), wirken auf Feinde in ihrer Naehe.
KOEPFE[ATH + 'Sniffer Head'] = { name: 'Schnueffler', art: 'garten', radius: 10, dauer: 10, wirkRadius: 3,
  pflanzen: [
    { anzahl: 5, block: 'minecraft:torchflower', feuer: 3, schaden: 1, typ: 'minecraft:in_fire', partikel: 'minecraft:flame' },
    { anzahl: 5, block: 'minecraft:pitcher_plant[half=lower]', oben: 'minecraft:pitcher_plant[half=upper]',
      effekt: 'minecraft:poison 1 4', partikel: 'minecraft:dust{color:[0.35,0.7,0.2],scale:1.2}' }
  ], ton: 'minecraft:entity.sniffer.happy', pause: 600 }
KOEPFE[ATH + '* Bee Head'] = { name: 'Biene', art: 'abwurf', dinge: [['minecraft:honeycomb', 1], ['minecraft:honey_bottle', 1]],
  ton: 'minecraft:block.beehive.drip', pause: 2400 }
KOEPFE[ATH + 'Cow Head'] = { name: 'Kuh', art: 'melkbar', ton: 'minecraft:entity.cow.ambient' }
KOEPFE[ATH + 'Witch Head'] = { name: 'Hexe', art: 'erfahrung', faktor: 1.5 }
KOEPFE[ATH + 'Magma Cube Head'] = { name: 'Magmawuerfel', art: 'feld', radius: 5, schaden: 4, typ: 'minecraft:in_fire', feuer: 4,
  partikel: ['minecraft:flame', 'minecraft:lava'], partikelAnzahl: 160, ton: 'minecraft:entity.magma_cube.squish',
  passiv: ['minecraft:fire_resistance 0'], passivReiter: true,
  pause: 200 }
// dauerhaft: wirkt auch ohne Reiter auf das Pferd (Server-Tick).
KOEPFE[ATH + '* Strider Head'] = { name: 'Schreiter', art: 'effekt', effekte: ['minecraft:fire_resistance 0'], reiter: true,
  dauerhaft: true }
KOEPFE[ATH + 'Dolphin Head'] = { name: 'Delfin', art: 'schwimmen' }
KOEPFE[ATH + 'Glow Squid Head'] = { name: 'Leuchttintenfisch', art: 'licht', staerke: 15 }
KOEPFE[ATH + 'Turtle Head'] = { name: 'Schildkroete', art: 'ruestung', wert: 8 }
KOEPFE[ATH + 'Cat Head'] = { name: 'Katze', art: 'schreck', arten: ['minecraft:creeper'], radius: 10 }
KOEPFE[ATH + '* Cat Head'] = KOEPFE[ATH + 'Cat Head']
KOEPFE[ATH + 'Ocelot Head'] = { name: 'Ozelot', art: 'tempo', prozent: 15, nurBoden: false }
KOEPFE[ATH + 'Snow Golem Head'] = { name: 'Schneegolem', art: 'frost', radius: 3, schnee: true }
KOEPFE[ATH + 'Sheep Head'] = { name: 'Schaf', art: 'grasen', radius: 4, ton: 'minecraft:entity.sheep.ambient', pause: 200 }
KOEPFE[ATH + '* Sheep Head'] = { name: 'Schaf', art: 'abwurf', dinge: [['minecraft:{variante}_wool', 2]], standard: 'white',
  ton: 'minecraft:entity.sheep.ambient', pause: 1200 }
KOEPFE[ATH + '* Mooshroom Head'] = { name: 'Pilzkuh', art: 'abwurf', dinge: [['minecraft:{variante}_mushroom', 2]], standard: 'red',
  ton: 'minecraft:entity.cow.ambient', pause: 1200 }
KOEPFE[ATH + 'Piglin Head'] = { name: 'Piglin', art: 'tauschen', pause: 40 }
KOEPFE['minecraft:piglin_head'] = KOEPFE[ATH + 'Piglin Head']
KOEPFE[ATH + 'Allay Head'] = { name: 'Hilfsgeist', art: 'sammeln', radius: 8 }
KOEPFE[ATH + 'Armadillo Head'] = { name: 'Guerteltier', art: 'tarnung' }
KOEPFE[ATH + '* Axolotl Head'] = { name: 'Axolotl', art: 'effekt', effekte: ['minecraft:regeneration 0'], reiter: true,
  dauerhaft: true }
KOEPFE[ATH + 'Bat Head'] = { name: 'Fledermaus', art: 'nichts', passiv: ['minecraft:night_vision 0 15'], passivReiter: true }
KOEPFE[ATH + 'Breeze Head'] = { name: 'Breeze', art: 'wind', tempo: 1.5, pause: 40 }
KOEPFE[ATH + 'Bogged Head'] = { name: 'Sumpfskelett', art: 'pfeile', anzahl: 3, streuung: 8, tempo: 2.5, schaden: 2,
  trank: 'minecraft:poison', pause: 60 }
KOEPFE[ATH + 'Stray Head'] = { name: 'Eiswanderer', art: 'pfeile', anzahl: 3, streuung: 8, tempo: 2.5, schaden: 2,
  trank: 'minecraft:slowness', pause: 60 }
// Illusionist: Doppelgaenger-Pferd, auf das Feinde zielen (Mod ab 1.9.0), Reiter und Pferd werden unsichtbar.
KOEPFE[ATH + 'Illusioner Head'] = { name: 'Illusionist', art: 'koeder', dauer: 6, unangreifbar: 6,
  ton: 'minecraft:entity.illusioner.mirror_move', pause: 300 }
KOEPFE[ATH + 'Pillager Head'] = { name: 'Pluenderer', art: 'pfeile', anzahl: 1, tempo: 3.2, schaden: 4, durchdringen: 4, pause: 40 }
KOEPFE[ATH + 'Camel Head'] = { name: 'Kamel', art: 'tempo', prozent: 30, nurBoden: true }
KOEPFE[ATH + 'Cave Spider Head'] = { name: 'Hoehlenspinne', art: 'strahl', laenge: 6, breite: 0.8, weiter: 0.45, schaden: 2,
  typ: 'minecraft:mob_attack', partikel: ['minecraft:dust{color:[0.35,0.65,0.1],scale:1.3}', 'minecraft:sneeze'],
  effekt: 'minecraft:poison 1 5', ton: 'minecraft:entity.spider.ambient',
  pause: 60 }
KOEPFE[ATH + 'Endermite Head'] = { name: 'Endermite', art: 'geschoss', bild: 'minecraft:ender_pearl', groesse: 0.6, tempo: 1.5,
  schwerkraft: 0.03, flugzeit: 120, schaden: 0, teleport: true, partikel: 'minecraft:portal', ton: 'minecraft:entity.ender_pearl.throw', pause: 60 }
// Magier: 3 Reihen (Mitte und je eine um winkel Grad nach links und rechts)
KOEPFE[ATH + 'Evoker Head'] = { name: 'Magier', art: 'fangzaehne', anzahl: 10, reihen: 3, winkel: 20, pause: 100 }
// Groesse: Taste schaltet um (gross bzw. klein <-> normal). Attribut minecraft:generic.scale.
KOEPFE[ATH + 'Giant Head'] = { name: 'Riese', art: 'groesse', faktor: 3.0, ton: 'minecraft:entity.ravager.roar', pause: 40 }
KOEPFE[ATH + 'Phantom Head'] = { name: 'Phantom', art: 'beschwoeren', wesen: ['minecraft:phantom'], anzahl: 1, helfer: true, hoehe: 3,
  lebensdauer: 600, ton: 'minecraft:entity.phantom.ambient', pause: 600 }
KOEPFE[ATH + '* Vex Head'] = { name: 'Plagegeist', art: 'beschwoeren', wesen: ['minecraft:vex'], anzahl: 2, helfer: true, hoehe: 1,
  lebensdauer: 600, nbt: 'LifeTicks:600', ton: 'minecraft:entity.vex.charge', pause: 600 }
KOEPFE[ATH + 'Tadpole Head'] = { name: 'Kaulquappe', art: 'groesse', faktor: 0.35, ton: 'minecraft:entity.tadpole.flop', pause: 40 }
// Esel: Satteltaschen im Pferde-Inventar (Mod ab 1.10.0), Inhalt bleibt im Pferd gespeichert.
KOEPFE[ATH + 'Donkey Head'] = { name: 'Esel', art: 'nichts', hinweis: 'Satteltaschen mit 15 Plaetzen im Pferde-Inventar (Mod).' }
// Stoss: Tempo in Bloecken pro Tick, mit dem Wesen vom Reiter weg fliegen (wird gesetzt, nicht addiert).
KOEPFE[ATH + 'Hoglin Head'] = { name: 'Hoglin', art: 'rueckstoss', radius: 3, stoss: 2.2, hoch: 0.6, schaden: 2 }
KOEPFE[ATH + 'Husk Head'] = { name: 'Wuestenzombie', art: 'selbst', effekte: ['minecraft:invisibility 0 6'],
  partikel: ['minecraft:falling_dust{block_state:"minecraft:sand"}', 'minecraft:dust{color:[0.86,0.78,0.55],scale:2.0}'],
  partikelAnzahl: 250, partikelWeite: 3, unangreifbar: 6, ton: 'minecraft:entity.husk.ambient', pause: 300 }
KOEPFE[ATH + 'Iron Golem Head'] = { name: 'Eisengolem', art: 'selbst', effekte: ['minecraft:resistance 2 6'],
  partikel: 'minecraft:wax_on', ton: 'minecraft:entity.iron_golem.repair', pause: 300 }
KOEPFE[ATH + 'Mule Head'] = { name: 'Maultier', art: 'tritt', schaden: 8, typ: 'minecraft:mob_attack', stoss: 3.0, hoch: 0.8,
  ton: 'minecraft:entity.mule.angry', pause: 60 }
KOEPFE[ATH + '* Parrot Head'] = { name: 'Papagei', art: 'markieren', radius: 32, dauer: 10, ton: 'minecraft:entity.parrot.ambient',
  pause: 200 }
KOEPFE[ATH + 'Piglin Brute Head'] = { name: 'Piglin-Barbar', art: 'effekt', effekte: ['minecraft:resistance 0 10'], reiter: true }
KOEPFE[ATH + 'Polar Bear Head'] = { name: 'Eisbaer', art: 'strahl', laenge: 3.5, breite: 1.2, weiter: 0.3, schaden: 12,
  typ: 'minecraft:mob_attack', partikel: 'minecraft:sweep_attack', ton: 'minecraft:entity.polar_bear.warning', aufbaeumen: true,
  pause: 80 }
KOEPFE[ATH + 'Vindicator Head'] = { name: 'Diener', art: 'strahl', laenge: 3.5, breite: 1.5, weiter: 0.7, schaden: 7,
  typ: 'minecraft:mob_attack', partikel: 'minecraft:sweep_attack', ton: 'minecraft:entity.vindicator.ambient', pause: 60 }
// Gift toetet nie (stoppt bei einem halben Herz) und wirkt nicht auf Untote und Spinnen, daher fester Grundschaden.
KOEPFE[ATH + 'Pufferfish Head'] = { name: 'Kugelfisch', art: 'feld', radius: 5, schaden: 4, typ: 'minecraft:mob_attack',
  effekt: 'minecraft:poison 1 6', partikel: ['minecraft:dust{color:[0.9,0.85,0.2],scale:1.5}', 'minecraft:bubble_pop'],
  partikelAnzahl: 120, ton: 'minecraft:entity.puffer_fish.blow_up', pause: 100 }
KOEPFE[ATH + 'Ravager Head'] = { name: 'Verwuester', art: 'feld', radius: 5, schaden: 6, typ: 'minecraft:mob_attack',
  effekt: 'minecraft:slowness 2 4', stoss: 1.0, partikel: 'minecraft:explosion', ton: 'minecraft:entity.ravager.roar', pause: 160 }
KOEPFE[ATH + '* Rabbit Head'] = { name: 'Kaninchen', art: 'nachtreffer', effekt: 'minecraft:speed 3 1 true' }
KOEPFE[ATH + 'Zombified Piglin Head'] = { name: 'Zombifizierter Piglin', art: 'nachtreffer', effekt: 'minecraft:strength 15 0 true' }
KOEPFE[ATH + 'Zoglin Head'] = { name: 'Zoglin', art: 'abwurf', dinge: [['minecraft:leather', 1], ['minecraft:rotten_flesh', 2]],
  ton: 'minecraft:entity.zoglin.ambient', pause: 1200 }
KOEPFE['minecraft:heavy_core'] = { name: 'Schwerer Kern', art: 'schmettern', radius: 5, grund: 6, jeBlock: 1.5, max: 40, stoss: 1.5,
  typ: 'minecraft:mob_attack',
  sturz: 2.0, pause: 100 }
// Fische: ruft einen Fisch der eigenen Art. Tropenfische mit dem Vanilla-Muster ihres Namens (Variant-Zahl).
const TROPENFISCHE = {
  'Anemone': 117506305, 'Black Tang': 117899265, 'Blue Tang': 185008129, 'Butterflyfish': 117441793, 'Cichlid': 118161664,
  'Clownfish': 65536, 'Cotton Candy Betta': 50726144, 'Dottyback': 67764993, 'Emperor Red Snapper': 234882305,
  'Goatfish': 67110144, 'Moorish Idol': 117441025, 'Ornate Butterflyfish': 16778497, 'Parrotfish': 101253888,
  'Queen Angelfish': 50660352, 'Red Cichlid': 918529, 'Red Lipped Blenny': 235340288, 'Red Snapper': 918273,
  'Threadfin': 67108865, 'Tomato Clownfish': 917504, 'Triggerfish': 459008, 'Yellowtail Parrotfish': 67699456,
  'Yellow Tang': 67371009
}
KOEPFE[ATH + 'Cod Head'] = { name: 'Kabeljau', art: 'beschwoeren', wesen: ['minecraft:cod'], anzahl: 1, ton: 'minecraft:entity.fish.swim',
  pause: 200 }
KOEPFE[ATH + 'Salmon Head'] = { name: 'Lachs', art: 'beschwoeren', wesen: ['minecraft:salmon'], anzahl: 1, ton: 'minecraft:entity.fish.swim',
  pause: 200 }
Object.keys(TROPENFISCHE).forEach(fisch => {
  KOEPFE[ATH + fisch + ' Head'] = { name: fisch, art: 'beschwoeren', wesen: ['minecraft:tropical_fish'], anzahl: 1,
    nbt: 'Variant:' + TROPENFISCHE[fisch], ton: 'minecraft:entity.fish.swim', pause: 200 }
})

KOEPFE['minecraft:skeleton_skull'] = { name: 'Skelett', art: 'pfeile', anzahl: 3, streuung: 6, tempo: 2.5, schaden: 3,
  ton: 'minecraft:entity.skeleton.ambient', pause: 60 }
KOEPFE[ATH + 'Skeleton Head'] = KOEPFE['minecraft:skeleton_skull']
KOEPFE[ATH + 'Skeleton Skull'] = KOEPFE['minecraft:skeleton_skull']
KOEPFE['minecraft:wither_skeleton_skull'] = { name: 'Witherskelett', art: 'feld', radius: 6, nurFeinde: true, schaden: 2,
  typ: 'minecraft:wither', zielEffekte: ['minecraft:blindness 0 5', 'minecraft:wither 1 6'],
  partikel: ['minecraft:large_smoke', 'minecraft:squid_ink', 'minecraft:dust{color:[0.05,0.05,0.05],scale:2.0}'],
  partikelAnzahl: 300, ton: 'minecraft:entity.wither_skeleton.ambient', pause: 200 }
KOEPFE[ATH + 'Wither Skeleton Head'] = KOEPFE['minecraft:wither_skeleton_skull']
KOEPFE[ATH + 'Wither Skeleton Skull'] = KOEPFE['minecraft:wither_skeleton_skull']

// Koepfe aus der Mod (ab 1.16.0) fuer Mobs der Backport-Mods Barched und Ice Caves.
KOEPFE['pferdeanzeige:parched_head'] = { name: 'Parched', art: 'pfeile', anzahl: 3, streuung: 8, tempo: 2.5, schaden: 2,
  trank: 'minecraft:weakness', ton: 'minecraft:entity.skeleton.shoot', pause: 60 }
KOEPFE['pferdeanzeige:frozen_zombie_head'] = { name: 'Frostbite', art: 'strahl', laenge: 6, breite: 0.8, weiter: 0.45, schaden: 2,
  typ: 'minecraft:freeze', partikel: ['minecraft:snowflake', 'minecraft:dust{color:[0.75,0.92,1.0],scale:1.3}'],
  effekt: 'minecraft:slowness 1 10', ton: 'minecraft:entity.player.hurt_freeze', pause: 60 }
// Husk Camel: Wuestenkamel mit Wuestenzombie (Speer) und Parched als Reiter, alle als Helfer. {nr} = Kennung des Rufs.
KOEPFE['pferdeanzeige:husk_camel_head'] = { name: 'Wuestenkamel', art: 'beschwoeren', wesen: ['minecraft:camel_husk'], anzahl: 1,
  helfer: true, lebensdauer: 600,
  nbt: 'Passengers:[{id:"minecraft:husk",Tags:["fp_beschworen","fp_b_{nr}","flugpferd_helfer","fp_leben_600"],'
    + 'HandItems:[{id:"minecraft:iron_spear",count:1},{}],HandDropChances:[0.0f,0.0f]},'
    + '{id:"minecraft:parched",Tags:["fp_beschworen","fp_b_{nr}","flugpferd_helfer","fp_leben_600"],'
    + 'HandItems:[{id:"minecraft:bow",count:1},{}],HandDropChances:[0.0f,0.0f]}]',
  ton: 'minecraft:entity.camel.ambient', pause: 600 }

// Varianten-Woerter, die keine Farbe sind: ohne Abwurf oder mit Zufallsfarbe.
const VARIANTE_OHNE_ABWURF = ['sheared', 'geschoren']
const VARIANTE_ZUFALL = ['rainbow', 'jeb_', 'jeb']
const WOLLFARBEN = ['white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray', 'light_gray', 'cyan',
  'purple', 'blue', 'brown', 'green', 'red', 'black']
// Fellfarben fuer den Pferdekopf: Wort der Variante -> Vanilla-Fellfarbe (0 bis 6).
// Regenbogenschaf: Wollfarbe wechselt der Reihe nach alle REGENBOGEN_TAKT Ticks (Weltzeit).
// Reihenfolge und Takt muessen zur Mod passen (KopfSchicht, ab 1.9.0), sonst passt die Kopffarbe nicht zur Wolle.
const REGENBOGEN_TAKT = 60
const REGENBOGEN_FOLGE = ['blue', 'light_blue', 'cyan', 'green', 'lime', 'yellow', 'orange', 'red', 'brown', 'black', 'gray',
  'light_gray', 'white', 'pink', 'magenta', 'purple']
// Fellzeichnung am Anfang des Variantenworts (Minecraft-Zahl x 256 im Wert Variant).
const FELLZEICHNUNGEN = { white_blaze: 1, white_field: 2, white_spots: 3, black_dots: 4 }
const FELLFARBEN = { white: 0, creamy: 1, chestnut: 2, brown: 3, black: 4, gray: 5, grey: 5, dark_brown: 6 }

// Beruehrung (z. B. Zombie): getroffen wird, wessen Koerper den Kasten um
// das Pferd beruehrt, solange sich das Pferd bewegt.
const BERUEHRUNG_RAND = 0.6       // so viele Bloecke ragt der Kasten ueber das Pferd hinaus
const BERUEHRUNG_TAKT = 10        // alle wie viele Ticks geprueft wird
const BERUEHRUNG_MIN_TEMPO = 0.1  // Bloecke pro Tick, ab dem das Pferd als bewegt gilt
const BERUEHRUNG_NACHLAUF = 20    // Ticks nach der letzten Bewegung, in denen es noch wirkt
const PASSIV_TAKT = 20            // alle wie viele Ticks Effekte, Ruestung, Schreck und Frost greifen

// Wer von Skills NICHT getroffen wird: Spieler, gezaehmte Tiere und alles,
// was kein Lebewesen ist. SKILL_TRIFFT_SPIELER = true nimmt Spieler dazu.
const SKILL_TRIFFT_SPIELER = false

// --- Partikel und Ton ---
// EFFEKTE = false schaltet alles ab. Ein leerer Name ('') schaltet nur diesen
// einen Effekt ab. Hoerbar und sichtbar fuer alle in der Naehe.
const EFFEKTE = true
const EFFEKT_FLUG_PARTIKEL = 'minecraft:cloud'               // Spur beim Fliegen und Gleiten
const EFFEKT_FLUG_TAKT = 3                                   // alle wie viele Ticks eine Wolke
const EFFEKT_FLUEGEL_TON = 'minecraft:entity.phantom.flap'   // Fluegelschlag beim Flieger
const EFFEKT_FLUEGEL_TAKT = 16                               // alle wie viele Ticks ein Schlag
const EFFEKT_FLUEGEL_LAUT = 0.8
const EFFEKT_DASH_STOSS = 'minecraft:poof'                   // Wolke beim Ausloesen
const EFFEKT_DASH_SPUR = 'minecraft:firework'                // Funken hinter dem Pferd
const EFFEKT_DASH_SPUR_TICKS = 10
const EFFEKT_DASH_TON = 'minecraft:item.trident.riptide_1'
const EFFEKT_LEVEL_PARTIKEL = 'minecraft:happy_villager'
const EFFEKT_LEVEL_TON = 'minecraft:entity.player.levelup'


// ------------------------- LEVEL UND WERTE ---------------------------

const fluegelTeams = { angelegt: false }

// Punkte, die fuer jedes Level insgesamt noetig sind. Stelle 0 gehoert zu Level 1.
function baueSchwellen() {
  const liste = []
  for (let level = 1; level <= LEVEL_MAX; level++) {
    liste.push(Math.round(XP_BASIS * (level - 1) + XP_FAKTOR * Math.pow(level - 1, XP_EXPONENT)))
  }
  return liste
}

// Anteil 0 bis 1, wie weit ein Level zwischen zwei Marken liegt.
function anteil(level, von, bis) {
  if (level <= von) return 0
  if (level >= bis) return 1
  return (level - von) / (bis - von)
}

// Fluegelgroesse 0 bis 5 aus dem Level.
function fluegelFuer(level) {
  let groesse = 0
  for (let i = 0; i < FLUEGEL_AB.length; i++) {
    if (level >= FLUEGEL_AB[i]) groesse = i + 1
  }
  return groesse
}

// Zuschlag auf das Tempo in der Luft, damit das Pferd dort mit dem
// Flugtempo fliegt statt mit dem Lauftempo. grund ist der Grundwert Tempo
// des Pferds (Vanilla-Einheit), w die Werte seines Levels.
function luftZuschlag(grund, w) {
  const boden = grund + w.laufPlus / TEMPO_ZU_BLOECKEN
  return grund * w.flugFaktor * TEMPO_ZU_BLOECKEN / (LUFT_ZU_BLOECKEN * boden) - 1
}

// Alles, was ein Pferd auf einem Level kann. Die Faktoren gelten auf den
// gezuechteten Grundwert des Pferds.
//   flugFaktor:           Flugtempo = Grundtempo x flugFaktor
//   laufPlus:             Lauftempo = Grundtempo + laufPlus (Bloecke pro Sekunde)
//   sprungFaktor, lebenFaktor
//   fallschutz:           kein Fallschaden
//   sinkrate:             Sinktempo beim Gleiten, null = gleitet nicht
//   flug, flugKraft:      fliegt, und mit welchem Anteil von FLUG_STEIGEN
//   luft:                 bekommt in der Luft das Flugtempo
//   fluegel:              Fluegelgroesse 0 bis 5
//   dash, dashPause:      seit 6.0 immer aus, der Dash kommt ueber einen Sattel
function berechneWerte(level) {
  const flugFaktor = Math.pow(FLUG_TEMPO_FAKTOR, level)
  const w = { name: 'Reitpferd', flugFaktor: flugFaktor, laufPlus: LAUF_PLUS_JE_LEVEL * level,
              sprungFaktor: Math.pow(SPRUNG_FAKTOR, level), lebenFaktor: Math.pow(LEBEN_FAKTOR, level),
              fallschutz: level >= LEVEL_FALLSCHUTZ, sinkrate: null, flug: false, flugKraft: 0, luft: false,
              dash: false, dashPause: 1, fluegel: fluegelFuer(level) }

  if (level >= LEVEL_FLUG) {
    w.name = 'Flieger'
    w.flug = true
    w.fallschutz = true
    w.flugKraft = FLUG_KRAFT_START + (1 - FLUG_KRAFT_START) * anteil(level, LEVEL_FLUG, LEVEL_MAX)
    w.luft = true
  } else if (level >= LEVEL_GLEITEN) {
    w.name = 'Gleiter'
    w.fallschutz = true
    w.sinkrate = GLEIT_SINK_START + (GLEIT_SINK_ENDE - GLEIT_SINK_START) * anteil(level, LEVEL_GLEITEN, LEVEL_FLUG - 1)
    w.luft = true
  }
  return w
}

// Tabelle der Werte fuer alle Level. Stelle 0 bleibt leer.
function baueWerte() {
  const liste = [null]
  for (let level = 1; level <= LEVEL_MAX; level++) {
    liste.push(berechneWerte(level))
  }
  return liste
}

// Werte fuer Pferde ohne 2 Kopien des Flug-Gens: dieselben Bodenwerte,
// aber keine Fluegel, kein Gleiten, kein Flug.
function ohneFlug(w, level) {
  return { name: 'Reitpferd', flugFaktor: w.flugFaktor, laufPlus: w.laufPlus,
           sprungFaktor: w.sprungFaktor, lebenFaktor: w.lebenFaktor, fallschutz: level >= LEVEL_FALLSCHUTZ,
           sinkrate: null, flug: false, flugKraft: 0, luft: false,
           dash: false, dashPause: 1, fluegel: 0 }
}

function baueWerteOhneGen(mitGen) {
  const liste = [null]
  for (let level = 1; level <= LEVEL_MAX; level++) {
    liste.push(ohneFlug(mitGen[level], level))
  }
  return liste
}

const LEVEL_SCHWELLEN = baueSchwellen()
const WERTE = baueWerte()
const WERTE_OHNE_GEN = baueWerteOhneGen(WERTE)

// So viele Gen-Kopien braucht ein Pferd fuer Fluegel und Flugfaehigkeiten.
const GEN_FUER_FLUG = 2

// Hoechstes Level fuer ein Pferd mit diesem Gen.
function levelMaxFuer(gen) {
  if (gen >= GEN_FUER_FLUG) return LEVEL_MAX
  return Math.min(LEVEL_MAX, LEVEL_MAX_OHNE_GEN)
}

// Werte eines Pferds aus Level und Gen. null, wenn das Level ungueltig ist.
function werteFuer(level, gen) {
  if (level < 1 || level > LEVEL_MAX) return null
  if (gen >= GEN_FUER_FLUG) return WERTE[level]
  return WERTE_OHNE_GEN[level]
}

// Was sich mit diesem Level aendert, als Text fuer die Meldung.
function levelText(level, gen) {
  const mitFlug = gen >= GEN_FUER_FLUG
  let text = 'Tempo, Sprungkraft und Leben steigen.'
  if (level >= levelMaxFuer(gen)) {
    if (level >= LEVEL_MAX) return text + ' Hoechstes Level erreicht.'
    return text + ' Hoechstes Level ohne 2 Kopien des Flug-Gens.'
  }
  if (mitFlug && level === LEVEL_FLUG) text += ' Neu: Fliegen. Abheben durch Springen.'
  else if (mitFlug && level === LEVEL_GLEITEN && LEVEL_GLEITEN < LEVEL_FLUG) text += ' Neu: Gleiten.'
  if (level === LEVEL_FALLSCHUTZ && !werteFuer(level, gen).flug) text += ' Neu: Trittsicher, kein Fallschaden mehr.'
  if (mitFlug && fluegelFuer(level) > fluegelFuer(level - 1)) {
    text += fluegelFuer(level - 1) === 0 ? ' Die Fluegel spriessen.' : ' Die Fluegel wachsen.'
  }
  return text
}


// ------------------------- HILFSFUNKTIONEN ---------------------------

// Gilt das Skript fuer dieses Tier? Pferde, seit 7.7 auch Zombie- und Skelettpferde.
const ZUCHT_ARTEN = ['horse', 'zombie_horse', 'skeleton_horse']
function istZuchtpferd(tier) {
  if (tier == null) return false
  const art = String(tier.type)
  return ZUCHT_ARTEN.some(a => art === 'minecraft:' + a || art === 'entity.minecraft.' + a)
}

// Untote Pferde haben ab EIGEN_AB_LEVEL ihre eigene Kopf-Faehigkeit, solange sie keinen Kopf tragen.
const EIGEN_AB_LEVEL = 50
function eigenerKopf(pferd) {
  const art = String(pferd.type)
  let schluessel = ''
  if (art.indexOf('zombie_horse') >= 0) schluessel = ATH + 'Zombie Horse Head'
  else if (art.indexOf('skeleton_horse') >= 0) schluessel = ATH + 'Skeleton Horse Head'
  if (schluessel === '' || holeLevel(pferd) < EIGEN_AB_LEVEL) return null
  const w = KOEPFE[schluessel]
  return { schluessel: schluessel, name: w.name, art: w.art, w: w, variante: '', eigen: true }
}

// Eindeutige Kennung des Tiers fuer Befehle. KubeJS nennt die Methode
// getStringUuid, Vanilla nennt sie getStringUUID.
function holeKennung(tier) {
  if (tier.getStringUuid) return String(tier.getStringUuid())
  if (tier.getStringUUID) return String(tier.getStringUUID())
  return String(tier.getUuid())
}

function begrenzeLevel(wert) {
  return Math.max(1, Math.min(LEVEL_MAX, Math.round(wert)))
}

// Level aus den Erfahrungspunkten.
function levelFuer(xp) {
  let level = 1
  for (let i = 0; i < LEVEL_SCHWELLEN.length; i++) {
    if (xp >= LEVEL_SCHWELLEN[i]) level = i + 1
  }
  return level
}

// Liest die Erfahrungspunkte. Ein Pferd ohne Punkte bekommt einen Startwert:
// Pferde aus aelteren Fassungen behalten ihren Flugwert als Level,
// alle anderen starten zufaellig auf Level 1 bis START_MAX.
function holeXp(pferd) {
  const daten = pferd.persistentData
  let start = 1
  if (!daten.contains('pferd_xp')) {
    if (daten.contains('flugwert')) {
      start = begrenzeLevel(daten.getInt('flugwert'))
    } else {
      start = 1 + Math.floor(Math.random() * START_MAX)
    }
    daten.putInt('pferd_xp', LEVEL_SCHWELLEN[start - 1])
  }
  return daten.getInt('pferd_xp')
}

// Level eines Pferds aus seinen Punkten, begrenzt durch sein Gen.
function levelVon(pferd, xp) {
  return Math.min(levelFuer(xp), levelMaxFuer(holeGen(pferd)))
}

function holeLevel(pferd) {
  return levelVon(pferd, holeXp(pferd))
}

// Vererbung. zufall ist eine Zahl von 0 bis 1 (im Spiel: Math.random()).
function berechneKindLevel(levelA, levelB, futterA, futterB, zufall) {
  const mittel = (levelA + levelB) / 2 * VERERBUNG
  const mutation = -MUTATION_MINUS + zufall * (MUTATION_MINUS + MUTATION_PLUS)
  let bonus = 0
  if (futterA) bonus += FUTTER_BONUS
  if (futterB) bonus += FUTTER_BONUS
  return begrenzeLevel(mittel + mutation + bonus)
}

// --- Flug-Gen ---

// Zahl der Kopien, immer 0, 1 oder 2. Fehlt der Eintrag, sind es 0.
function begrenzeGen(wert) {
  const zahl = Math.round(Number(wert))
  if (isNaN(zahl)) return 0
  return Math.max(0, Math.min(2, zahl))
}

function holeGen(pferd) {
  return begrenzeGen(pferd.persistentData.getInt('flug_gen'))
}

function setzeGen(pferd, gen) {
  pferd.persistentData.putInt('flug_gen', begrenzeGen(gen))
}

// Kopie, die ein Elternteil weitergibt: 1 oder 0.
// zufall ist eine Zahl von 0 bis 1 (im Spiel: Math.random()).
function kopieVon(gen, zufall) {
  if (gen >= 2) return 1
  if (gen <= 0) return 0
  return zufall < GEN_WEITERGABE ? 1 : 0
}

function berechneKindGen(genA, genB, zufallA, zufallB) {
  return kopieVon(genA, zufallA) + kopieVon(genB, zufallB)
}

function genText(gen) {
  if (gen >= 2) return 'Flug-Gen: 2 Kopien'
  if (gen === 1) return 'Flug-Gen: 1 Kopie (Traeger)'
  return 'Flug-Gen: keins'
}

// --- Grundwerte ---
//  Grundwert = der Wert ohne Zuschlaege. Die Level-Boni des Skripts sind
//  Zuschlaege und bleiben davon getrennt.

// Vanilla-Spannen der drei Grundwerte.
const GRUNDWERTE = [
  { schluessel: 'leben',  min: 15,     max: 30,     obergrenze: OBERGRENZE_LEBEN },
  { schluessel: 'tempo',  min: 0.1125, max: 0.3375, obergrenze: OBERGRENZE_TEMPO },
  { schluessel: 'sprung', min: 0.4,    max: 1.0,    obergrenze: OBERGRENZE_SPRUNG }
]

// Zugriff auf die Minecraft-Werte. Wird beim ersten Gebrauch geladen.
const grundwertZugriff = { geladen: false, kaputt: false, holder: {}, fehler: 0 }

// Schreibt Fehler zu den Grundwerten nur die ersten 5 Male ins Log.
function grundwertFehler(text) {
  grundwertZugriff.fehler++
  if (grundwertZugriff.fehler <= 5) console.error('[Flugpferd] ' + text)
}

function ladeGrundwertZugriff() {
  let klasse = null
  if (grundwertZugriff.geladen || grundwertZugriff.kaputt) return
  try {
    klasse = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')
    grundwertZugriff.holder.leben = klasse.MAX_HEALTH
    grundwertZugriff.holder.tempo = klasse.MOVEMENT_SPEED
    grundwertZugriff.holder.sprung = klasse.JUMP_STRENGTH
    grundwertZugriff.geladen = true
  } catch (fehlerZugriff) {
    grundwertZugriff.kaputt = true
    console.error('[Flugpferd] Grundwerte nicht verfuegbar: ' + fehlerZugriff)
  }
}

// Grundwert eines Pferds, oder null, wenn er sich nicht lesen laesst.
function holeGrundwert(pferd, wert) {
  let zahl = NaN
  ladeGrundwertZugriff()
  if (!grundwertZugriff.geladen) return null
  try {
    zahl = Number(pferd.getAttributeBaseValue(grundwertZugriff.holder[wert.schluessel]))
  } catch (fehlerLesen) {
    grundwertFehler('Grundwert ' + wert.schluessel + ' nicht lesbar: ' + fehlerLesen)
    return null
  }
  if (isNaN(zahl)) return null
  return zahl
}

// Setzt einen Grundwert. Liefert true, wenn es geklappt hat.
function setzeGrundwert(pferd, wert, zahl) {
  ladeGrundwertZugriff()
  if (!grundwertZugriff.geladen) return false
  try {
    pferd.getAttribute(grundwertZugriff.holder[wert.schluessel]).setBaseValue(zahl)
    return true
  } catch (fehlerSetzen) {
    grundwertFehler('Grundwert ' + wert.schluessel + ' nicht gesetzt: ' + fehlerSetzen)
    return false
  }
}

function obergrenzeVon(wert) {
  return wert.min + (wert.max - wert.min) * Math.max(0, Math.min(1, wert.obergrenze))
}

// Vanilla-Formel, aber mit den Grundwerten der Eltern.
// z1, z2, z3 sind Zahlen von 0 bis 1 (im Spiel: Math.random()).
function berechneKindGrundwert(a, b, wert, z1, z2, z3) {
  const oben = obergrenzeVon(wert)
  const unten = wert.min
  const elternA = Math.max(unten, Math.min(oben, a))
  const elternB = Math.max(unten, Math.min(oben, b))
  const breite = Math.abs(elternA - elternB) + BASIS_STREUUNG * (wert.max - wert.min)
  const zufall = (z1 + z2 + z3) / 3 - 0.5
  let kind = (elternA + elternB) / 2 + breite * zufall
  if (kind > oben) kind = oben - (kind - oben)
  if (kind < unten) kind = unten + (unten - kind)
  return Math.max(unten, Math.min(oben, kind))
}

// Rechnet die Grundwerte des Fohlens aus den Grundwerten der Eltern und
// setzt sie. Liefert die neuen Werte oder null, wenn etwas nicht ging.
// Bei null bleiben die Werte, die Vanilla berechnet hat.
function vererbeGrundwerte(elternA, elternB, fohlen) {
  const ergebnis = {}
  let i = 0
  let wert = null
  let a = null
  let b = null
  for (i = 0; i < GRUNDWERTE.length; i++) {
    wert = GRUNDWERTE[i]
    a = holeGrundwert(elternA, wert)
    b = holeGrundwert(elternB, wert)
    if (a == null || b == null) return null
    ergebnis[wert.schluessel] = berechneKindGrundwert(a, b, wert, Math.random(), Math.random(), Math.random())
  }
  for (i = 0; i < GRUNDWERTE.length; i++) {
    wert = GRUNDWERTE[i]
    if (!setzeGrundwert(fohlen, wert, ergebnis[wert.schluessel])) return null
  }
  return ergebnis
}


// Sprunghoehe in Bloecken aus der Sprungkraft (Schwerkraft 0.08, Luftwiderstand 0.98).
function sprungHoehe(kraft) {
  let hoehe = 0
  let tempo = kraft
  let t = 0
  for (t = 0; t < 200 && tempo > 0; t++) {
    hoehe += tempo
    tempo = (tempo - 0.08) * 0.98
  }
  return hoehe
}

function anteilText(zahl, wert) {
  return Math.round((zahl - wert.min) / (wert.max - wert.min) * 100) + ' %'
}

// Zeile mit den Grundwerten fuer die Chat-Ausgabe.
function grundwertText(pferd) {
  const leben = holeGrundwert(pferd, GRUNDWERTE[0])
  const tempo = holeGrundwert(pferd, GRUNDWERTE[1])
  const sprung = holeGrundwert(pferd, GRUNDWERTE[2])
  if (leben == null || tempo == null || sprung == null) return 'Grundwerte nicht lesbar, siehe Log.'
  return 'Grundwerte: Tempo ' + (tempo * TEMPO_ZU_BLOECKEN).toFixed(1) + ' Bloecke/s (' + anteilText(tempo, GRUNDWERTE[1])
    + '), Sprung ' + sprungHoehe(sprung).toFixed(1) + ' Bloecke (' + anteilText(sprung, GRUNDWERTE[2])
    + '), Leben ' + (leben / 2).toFixed(1) + ' Herzen (' + anteilText(leben, GRUNDWERTE[0]) + ').'
}

// Steckt das Pferd in das Team zu seiner Fluegelgroesse. Die Teams werden
// beim ersten Aufruf angelegt.
function setzeFluegelTeam(pferd, server, ziel, neu) {
  const daten = pferd.persistentData
  const alt = daten.getInt('flug_fluegel')

  if (FLUEGEL_AB.length === 0) return
  if (!fluegelTeams.angelegt) {
    for (let i = 1; i <= FLUEGEL_AB.length; i++) {
      server.runCommandSilent('team add ' + FLUEGEL_TEAM + i)
    }
    fluegelTeams.angelegt = true
  }
  if (neu > 0) {
    server.runCommandSilent('team join ' + FLUEGEL_TEAM + neu + ' ' + ziel)
  } else if (alt > 0) {
    server.runCommandSilent('team leave ' + ziel)
  }
  daten.putInt('flug_fluegel', neu)
  daten.putString('flug_kennung', ziel)
}

// --- Pferde mit neuer Kennung (z. B. Callable Horses) ---
//  Callable Horses baut ein gerufenes Pferd unter Umstaenden neu, mit allen
//  Daten, aber mit einer neuen Kennung (UUID). Die Fluegel haengen ueber die
//  Kennung am Team. Kommt ein Pferd in die Welt, vergleicht das Skript
//  deshalb die gespeicherte Kennung mit der aktuellen und stellt das Team
//  richtig: alte Kennung raus, neue rein.

function pruefeKennung(pferd) {
  const server = pferd.getServer()
  const daten = pferd.persistentData
  const neu = holeKennung(pferd)
  let alt = ''
  let groesse = 0
  if (server == null) return
  if (daten.contains('flug_kennung')) alt = String(daten.getString('flug_kennung'))
  if (alt === neu) return
  groesse = daten.getInt('flug_fluegel')
  if (alt !== '') server.runCommandSilent('team leave ' + alt)
  if (groesse > 0) server.runCommandSilent('team join ' + FLUEGEL_TEAM + groesse + ' ' + neu)
  daten.putString('flug_kennung', neu)
  if (alt !== '') console.info('[Flugpferd] Pferd mit neuer Kennung, Fluegel-Team nachgezogen: ' + neu)
}

function istGezaehmt(tier) {
  try {
    return tier.isTamed() == true
  } catch (fehlerZahm) {
    return false
  }
}

// Kommt ein Pferd in die Welt (Laden, Callable Horses, Geburt):
// - mit Fluegeln: Kennung pruefen und Fluegel-Team nachziehen
// - gezaehmt: Werte abgleichen und Anzeigewerte fuer das Monokel anlegen
// Laeuft einen Tick spaeter, wenn das Pferd sicher in der Welt ist.
function behandleErscheinen(tier) {
  const server = istZuchtpferd(tier) ? tier.getServer() : null
  if (server == null) return
  if (tier.persistentData.getInt('flug_fluegel') <= 0 && !istGezaehmt(tier)) return
  server.scheduleInTicks(1, () => {
    try {
      if (tier.persistentData.getInt('flug_fluegel') > 0) pruefeKennung(tier)
      if (istGezaehmt(tier)) {
        gleicheWerteAb(tier)
        speichereAnzeige(tier)
        beobachteWennNoetig(tier)
      }
    } catch (fehlerKennung) {
      console.error('[Flugpferd] Fehler beim Erscheinen eines Pferds: ' + fehlerKennung)
    }
  })
}

// Merkt sich ein Pferd mit Leucht- oder Wachkopf, auch ohne Reiter.
function beobachteWennNoetig(pferd) {
  const kopf = holeKopf(pferd)
  if (kopf != null && !kopf.unbekannt && (kopf.art === 'licht' || kopf.art === 'wache' || istRegenbogen(kopf) || kopf.w.dauerhaft)) beobachte(pferd)
}

// Setzt einen dauerhaften Zuschlag auf einen Wert des Pferds. wert 0 entfernt ihn.
function setzeDauerwert(server, ziel, attribut, id, wert, operation) {
  server.runCommandSilent('attribute ' + ziel + ' ' + attribut + ' modifier remove ' + id)
  if (wert !== 0) {
    server.runCommandSilent('attribute ' + ziel + ' ' + attribut + ' modifier add ' + id + ' '
      + wert.toFixed(4) + ' ' + operation)
  }
}

// Stellt Lauftempo, Sprungkraft, Leben und Fluegel passend zu Level und Gen ein.
// Laeuft ueber den Vanilla-Befehl /attribute. Die Aenderung wird mit dem
// Pferd gespeichert und bleibt nach einem Neustart erhalten.
function wendeWerteAn(pferd) {
  const level = holeLevel(pferd)
  const server = pferd.getServer()
  if (server == null) return level

  const ziel = holeKennung(pferd)
  const w = werteFuer(level, holeGen(pferd))

  // Lauftempo: fester Zuschlag. Sprung und Leben: Faktor x = Zuschlag (x - 1) auf die Basis.
  setzeDauerwert(server, ziel, 'minecraft:generic.movement_speed', 'flugpferd:tempo', w.laufPlus / TEMPO_ZU_BLOECKEN, 'add_value')
  setzeDauerwert(server, ziel, 'minecraft:generic.jump_strength', 'flugpferd:sprung', w.sprungFaktor - 1, 'add_multiplied_base')
  setzeDauerwert(server, ziel, 'minecraft:generic.max_health', 'flugpferd:leben', lebenFaktorFuer(pferd, w) - 1, 'add_multiplied_base')
  // Erz: Lebenspunkte und Sprunghoehe obendrauf
  setzeDauerwert(server, ziel, 'minecraft:generic.max_health', 'flugpferd:erz_leben', erzWert(pferd, 'erz_leben'), 'add_value')
  setzeDauerwert(server, ziel, 'minecraft:generic.jump_strength', 'flugpferd:erz_sprung', erzSprungKraft(pferd, w), 'add_value')

  // Reste aus aelteren Fassungen entfernen.
  setzeDauerwert(server, ziel, 'minecraft:generic.gravity', 'flugpferd:schwerkraft', 0, 'add_value')
  setzeDauerwert(server, ziel, 'minecraft:generic.movement_speed', 'flugpferd:skill_tempo', 0, 'add_value')

  setzeFluegelTeam(pferd, server, ziel, w.fluegel)
  migriereKopf(pferd)

  pferd.persistentData.putInt('pferd_level', level)
  speichereAnzeige(pferd)
  return level
}

// Zusaetzliche Sprungkraft, damit das Pferd erz_sprung Bloecke hoeher springt.
function erzSprungKraft(pferd, w) {
  const bonus = erzWert(pferd, 'erz_sprung')
  const grund = holeGrundwert(pferd, GRUNDWERTE[2])
  if (bonus <= 0 || grund == null) return 0
  const kraft = grund * w.sprungFaktor
  const ziel = sprungHoehe(kraft) + bonus
  let unten = kraft
  let oben = 32
  let mitte = 0
  for (let i = 0; i < 40; i++) {
    mitte = (unten + oben) / 2
    if (sprungHoehe(mitte) < ziel) unten = mitte
    else oben = mitte
  }
  return oben - kraft
}

// --- Faehigkeiten je Level und Erz ---
function erzWert(pferd, schluessel) {
  const daten = pferd.persistentData
  return daten.contains(schluessel) ? Number(daten.getDouble(schluessel)) : 0
}

function cdrLevel(level) {
  return CDR_LEVEL_MAX * Math.min(level, LEVEL_MAX) / LEVEL_MAX
}

function cdrVon(pferd) {
  return Math.min(CDR_GESAMT_MAX, cdrLevel(holeLevel(pferd)) + erzWert(pferd, 'erz_cdr'))
}

function schadenLevel(level) {
  return Math.pow(1 + SCHADEN_LEVEL_MAX, Math.min(level, LEVEL_MAX) / LEVEL_MAX) - 1
}

// Faktor auf den Schaden aktiver Koepfe (1 = Grundschaden).
function schadenFaktorVon(pferd) {
  return 1 + schadenLevel(holeLevel(pferd)) + Math.min(SCHADEN_ERZ_MAX, erzWert(pferd, 'erz_schaden'))
}

function dropsLevel(grund, level) {
  if (grund <= 0) return 0
  if (grund >= DROPS_LEVEL_MAX) return grund
  return Math.round(grund * Math.pow(DROPS_LEVEL_MAX / grund, Math.min(level, LEVEL_MAX) / LEVEL_MAX))
}

// Anzahl fuer einen Abwurf mit Grundanzahl grund, mit Erz-Bonus und Nugget-Chance.
function dropsVon(pferd, grund) {
  const daten = pferd.persistentData
  let anzahl = dropsLevel(grund, holeLevel(pferd)) + daten.getInt('erz_drops')
  if (Math.random() < daten.getInt('erz_drop_nuggets') * 0.1) anzahl++
  return Math.min(DROPS_GESAMT_MAX, anzahl)
}

// Pause eines aktiven Kopfs mit Abklingzeit-Reduktion.
function pauseFuer(pferd, w) {
  return Math.max(1, Math.round(pauseVon(w) * (1 - cdrVon(pferd))))
}

// Schaden aktiver Koepfe: der Faktor gilt, solange ein aktiver Skill laeuft (sonst 1).
const kampf = { faktor: 1 }
function sch(wert) {
  return Math.round(Number(wert) * kampf.faktor * 10) / 10
}

// Lebensfaktor, begrenzt auf LEBEN_MAX Lebenspunkte.
function lebenFaktorFuer(pferd, w) {
  const grund = holeGrundwert(pferd, GRUNDWERTE[0])
  if (grund == null || grund <= 0) return w.lebenFaktor
  return Math.min(w.lebenFaktor, Math.max(1, LEBEN_MAX / grund))
}

// Wendet die Werte nur an, wenn Level oder Fluegel nicht mehr passen.
// Die Fluegel haengen am Gen, deshalb faellt hier auch eine Gen-Aenderung auf.
function gleicheWerteAb(pferd) {
  const daten = pferd.persistentData
  const soll = holeLevel(pferd)
  const w = werteFuer(soll, holeGen(pferd))
  if (daten.contains('pferd_level') && daten.getInt('pferd_level') === soll
      && daten.getInt('flug_fluegel') === w.fluegel) return soll
  return wendeWerteAn(pferd)
}

// Setzt ein Pferd genau auf den Anfang eines Levels.
function setzeLevel(pferd, level) {
  const ziel = Math.min(begrenzeLevel(level), levelMaxFuer(holeGen(pferd)))
  pferd.persistentData.putInt('pferd_xp', LEVEL_SCHWELLEN[ziel - 1])
  return wendeWerteAn(pferd)
}

// Gibt dem Pferd Erfahrung und prueft, ob es im Level steigt. Jedes neue
// Level wird im Chat und ueber der Hotbar gemeldet. Bei grossen Spruengen
// werden nur die letzten drei Level einzeln gemeldet.
function gibErfahrung(spieler, pferd, menge) {
  const daten = pferd.persistentData
  const altXp = holeXp(pferd)
  const neuXp = Math.max(0, Math.min(LEVEL_SCHWELLEN[levelMaxFuer(holeGen(pferd)) - 1], altXp + menge))
  const altLevel = levelVon(pferd, altXp)
  const neuLevel = levelVon(pferd, neuXp)

  daten.putInt('pferd_xp', neuXp)
  if (neuLevel === altLevel) {
    speichereAnzeige(pferd)
    return
  }
  wendeWerteAn(pferd)
  if (neuLevel > altLevel) {
    for (let level = Math.max(altLevel + 1, neuLevel - 2); level <= neuLevel; level++) {
      melde(spieler, '[Flugpferd] Level ' + level + '. ' + levelText(level, holeGen(pferd)))
    }
    zeigeLevelEffekt(pferd)
  }
}

// Meldung nur im Chat.
function meldeChat(spieler, text) {
  if (spieler == null) return
  try {
    spieler.tell(text)
  } catch (fehlerA) {
    try {
      spieler.sendSystemMessage(Text.of(text))
    } catch (fehlerB) {
      console.error('[Flugpferd] Chat-Meldung fehlgeschlagen: ' + fehlerB)
    }
  }
}

// Meldung im Chat und ueber der Hotbar (zum Testen beides).
function melde(spieler, text) {
  if (spieler == null) return

  // Chat
  meldeChat(spieler, text)

  // Ueber der Hotbar
  try {
    spieler.setStatusMessage(text)
  } catch (fehlerC) {
    try {
      spieler.displayClientMessage(Text.of(text), true)
    } catch (fehlerD) {
      console.error('[Flugpferd] Hotbar-Meldung fehlgeschlagen: ' + fehlerD)
    }
  }
}

// Erste Zeile der Anzeige: Level, Punkte und Bodenwerte.
function beschreibe(pferd) {
  const xp = holeXp(pferd)
  const level = levelVon(pferd, xp)
  const gen = holeGen(pferd)
  const w = werteFuer(level, gen)
  const max = levelMaxFuer(gen)
  let text = 'Level ' + level + ' von ' + max + ' (' + w.name + ')'
  if (level < max) {
    text += ', ' + (xp - LEVEL_SCHWELLEN[level - 1]) + ' von ' + (LEVEL_SCHWELLEN[level] - LEVEL_SCHWELLEN[level - 1])
      + ' Punkten bis Level ' + (level + 1)
  }
  text += '. Auf die Grundwerte: Lauftempo +' + w.laufPlus.toFixed(1) + ' Bloecke/s'
  if (w.flug || w.sinkrate != null) text += ', Flugtempo x' + w.flugFaktor.toFixed(2)
  text += ', Sprungkraft x' + w.sprungFaktor.toFixed(2) + ', Leben x' + w.lebenFaktor.toFixed(2)
  return text
}

// Der Regler erreicht etwa 88 Prozent der eingestellten Steig- und Sinkwerte
// (siehe Protokoll). Die Anzeige rechnet deshalb mit diesem Anteil.
const REGLER_ANTEIL = 0.88

// Bloecke pro Tick in tatsaechliche Bloecke pro Sekunde, als Text.
function proSekunde(proTick) {
  return (proTick * 20 * REGLER_ANTEIL).toFixed(1)
}

// Naechstes Level, auf dem die Fluegel wachsen. 0, wenn keins mehr kommt.
function naechsteFluegelStufe(level) {
  for (let k = 0; k < FLUEGEL_AB.length; k++) {
    if (FLUEGEL_AB[k] > level) return FLUEGEL_AB[k]
  }
  return 0
}

// Flugtempo in Bloecken pro Sekunde, null wenn der Grundwert nicht lesbar ist.
function flugTempo(pferd, w) {
  const tempo = holeGrundwert(pferd, GRUNDWERTE[1])
  if (tempo == null) return null
  return tempo * TEMPO_ZU_BLOECKEN * w.flugFaktor
}

// Zweite Zeile der Anzeige: Flug-Gen und Flugwerte. Leer bei Pferden ohne Gen.
function flugText(pferd) {
  const gen = holeGen(pferd)
  const level = holeLevel(pferd)
  const w = WERTE[level]
  const naechste = naechsteFluegelStufe(level)
  const tempo = flugTempo(pferd, w)
  let text = ''
  if (gen <= 0) return ''
  if (gen < GEN_FUER_FLUG) return genText(gen) + '. Fliegt nicht, gibt das Gen aber weiter.'

  text = genText(gen) + '. '
  if (!w.flug && w.sinkrate == null) return text + 'Fliegt ab Level ' + Math.min(LEVEL_GLEITEN, LEVEL_FLUG) + '.'

  text += 'Fluegel Groesse ' + w.fluegel + ' von ' + FLUEGEL_AB.length
  if (tempo != null) text += ', fliegt etwa ' + tempo.toFixed(1) + ' Bloecke/s'
  if (w.flug) {
    text += ', steigt bis etwa ' + proSekunde(FLUG_STEIGEN * w.flugKraft) + ' Bloecke/s'
  } else {
    text += ', sinkt beim Gleiten etwa ' + proSekunde(w.sinkrate) + ' Bloecke/s, fliegt ab Level ' + LEVEL_FLUG
  }
  if (naechste > 0) text += ', Fluegel wachsen ab Level ' + naechste
  return text + '.'
}

// Legt die Anzeigezeilen im Pferd ab (Schluessel pferd_anzeige). Die Mod
// "EifelCraft Pferdeanzeige" liest sie und zeigt sie beim Anschauen mit dem
// Monokel an. Ein Fehler hier darf nie das Leveln oder die Zucht stoppen.
const anzeigeZaehler = { fehler: 0 }

function speichereAnzeige(pferd) {
  let zeilen = []
  let flug = ''
  try {
    zeilen = [beschreibe(pferd), grundwertText(pferd)]
    flug = flugText(pferd)
    if (flug !== '') zeilen.push(flug)
    pferd.persistentData.putString('pferd_anzeige', zeilen.join('\n'))
    pferd.persistentData.putString('pferd_anzeige_daten', anzeigeDaten(pferd).join('\n'))
  } catch (fehlerAnzeige) {
    anzeigeZaehler.fehler++
    if (anzeigeZaehler.fehler <= 5) console.error('[Flugpferd] Anzeige nicht gespeichert: ' + fehlerAnzeige)
  }
}

// Anteil 0 bis 1, auf drei Stellen gerundet.
function anteilZahl(wert) {
  return (Math.round(Math.max(0, Math.min(1, wert)) * 1000) / 1000).toString()
}

// Zwei Balkenteile fuer die Mod: name_grund und name_bonus, Anteil an voll.
function balken(daten, name, grund, gesamt, voll) {
  daten.push(name + '_grund=' + anteilZahl(Math.min(grund, gesamt) / voll))
  daten.push(name + '_bonus=' + anteilZahl(Math.max(0, gesamt - grund) / voll))
}

// Faehigkeiten: kein Zuchtanteil, gruen = Level, blau = Erz.
function balken3(daten, name, level, gesamt, voll) {
  daten.push(name + '_grund=0')
  daten.push(name + '_bonus=' + anteilZahl(Math.min(level, gesamt) / voll))
  daten.push(name + '_erz=' + anteilZahl(Math.max(0, gesamt - level) / voll))
}

// Einzelne Werte fuer die Fenster der Mod, eine Zeile je Wert: name=wert.
// Die Mod rechnet nichts selbst, sie zeichnet nur.
function anzeigeDaten(pferd) {
  const xp = holeXp(pferd)
  const level = levelVon(pferd, xp)
  const gen = holeGen(pferd)
  const w = werteFuer(level, gen)
  const daten = []
  let leben = null
  let tempo = null
  let sprung = null
  let hinweis = ''

  daten.push('name=' + w.name)
  daten.push('level=' + level)
  daten.push('level_max=' + levelMaxFuer(gen))
  if (level < levelMaxFuer(gen)) {
    daten.push('xp=' + (xp - LEVEL_SCHWELLEN[level - 1]))
    daten.push('xp_bis=' + (LEVEL_SCHWELLEN[level] - LEVEL_SCHWELLEN[level - 1]))
  }
  daten.push('gen=' + gen)
  // Kopf-Stufe: T1 ab Level 10 ... T5 ab Level 50 (Mod ab 1.16.0 prueft beim Einsetzen)
  const stufe = Math.min(5, Math.floor(level / 10))
  daten.push('stufe=' + stufe)
  if (stufe < 5) daten.push('stufe_naechste=' + ((stufe + 1) * 10))
  if (holeKopf(pferd) != null && holeKopf(pferd).eigen) daten.push('kopf_eigen=1')
  if (holeKopf(pferd) != null) {
    daten.push('kopf=' + holeKopf(pferd).name)
    daten.push('kopf_text=' + (holeKopf(pferd).unbekannt ? 'Unbekannter Kopf: ' + holeKopf(pferd).schluessel : skillText(holeKopf(pferd))))
  }

  // Grundwerte: Gesamtwert, Anteil des gezuechteten Grundwerts an der
  // Vanilla-Spanne und Anteil des Level-Bonus an derselben Spanne.
  leben = holeGrundwert(pferd, GRUNDWERTE[0])
  tempo = holeGrundwert(pferd, GRUNDWERTE[1])
  sprung = holeGrundwert(pferd, GRUNDWERTE[2])
  if (leben != null && tempo != null && sprung != null) {
    daten.push('grundwerte=1')
    // Balken: voll = perfektes Pferd auf Level 100. Grau der Grundwert,
    // gruen der Level-Bonus (nur wenn der Wert ueber dem Grundwert liegt).
    balken(daten, 'tempo', tempo * TEMPO_ZU_BLOECKEN, tempo * TEMPO_ZU_BLOECKEN + w.laufPlus,
      GRUNDWERTE[1].max * TEMPO_ZU_BLOECKEN + WERTE[LEVEL_MAX].laufPlus)
    daten.push('tempo=' + (tempo * TEMPO_ZU_BLOECKEN + w.laufPlus).toFixed(1))
    if (tempo * TEMPO_ZU_BLOECKEN + w.laufPlus > (GRUNDWERTE[1].max * TEMPO_ZU_BLOECKEN + WERTE[LEVEL_MAX].laufPlus) * 1.001) daten.push('tempo_ueber=1')
    balken(daten, 'sprung', sprung, sprung * w.sprungFaktor, GRUNDWERTE[2].max * WERTE[LEVEL_MAX].sprungFaktor)
    // Erz-Anteil (blau) als zusaetzliche Sprungkraft, gemessen an derselben Skala
    daten.push('sprung_erz=' + anteilZahl(erzSprungKraft(pferd, w) / (GRUNDWERTE[2].max * WERTE[LEVEL_MAX].sprungFaktor)))
    daten.push('sprung=' + (sprungHoehe(sprung * w.sprungFaktor) + erzWert(pferd, 'erz_sprung')).toFixed(1))
    // Ueber dem Balken (seit 7.8): die Mod zeigt dann ein kleines Plus hinter dem Balken.
    if (sprung * w.sprungFaktor + erzSprungKraft(pferd, w) > GRUNDWERTE[2].max * WERTE[LEVEL_MAX].sprungFaktor * 1.001) daten.push('sprung_ueber=1')
    balken(daten, 'leben', leben, leben * lebenFaktorFuer(pferd, w), LEBEN_MAX)
    daten.push('leben_erz=' + anteilZahl(erzWert(pferd, 'erz_leben') / LEBEN_MAX))
    if (leben * lebenFaktorFuer(pferd, w) + erzWert(pferd, 'erz_leben') > LEBEN_MAX * 1.001) daten.push('leben_ueber=1')
    daten.push('leben=' + ((leben * lebenFaktorFuer(pferd, w) + erzWert(pferd, 'erz_leben')) / 2).toFixed(1))
  } else {
    daten.push('grundwerte=0')
  }

  // Faehigkeiten: Wert gesamt, Balken grau = Level-Anteil, gruen = Erz-Anteil (voll = Hoechstwert).
  const cdrL = cdrLevel(level)
  const cdrG = cdrVon(pferd)
  daten.push('cdr=' + Math.round(cdrG * 1000) / 10)
  balken3(daten, 'cdr', cdrL, cdrG, CDR_GESAMT_MAX)
  const schL = schadenLevel(level)
  const schG = schadenFaktorVon(pferd) - 1
  daten.push('schaden=' + Math.round(schG * 1000) / 10)
  balken3(daten, 'schaden', schL, schG, SCHADEN_LEVEL_MAX + SCHADEN_ERZ_MAX)
  const dropL = dropsLevel(1, level)
  const dropG = Math.min(DROPS_GESAMT_MAX, dropL + pferd.persistentData.getInt('erz_drops'))
  daten.push('drops=' + dropG)
  daten.push('drops_chance=' + pferd.persistentData.getInt('erz_drop_nuggets') * 10)
  balken3(daten, 'drops', dropL, dropG, DROPS_GESAMT_MAX)

  // Flugfenster nur ab 1 Gen-Kopie.
  if (gen <= 0) return daten
  if (gen < GEN_FUER_FLUG) {
    daten.push('flug_art=traeger')
    daten.push('hinweis=Traeger: fliegt nicht, gibt das Gen aber weiter')
    return daten
  }
  if (!w.flug && w.sinkrate == null) {
    daten.push('flug_art=keine')
    daten.push('hinweis=Naechster Meilenstein: Fliegen ab Level ' + Math.min(LEVEL_GLEITEN, LEVEL_FLUG))
    return daten
  }
  daten.push('fluegel=' + w.fluegel)
  daten.push('fluegel_max=' + FLUEGEL_AB.length)
  if (w.flug) {
    daten.push('flug_art=fliegen')
    daten.push('flug_wert=' + proSekunde(FLUG_STEIGEN * w.flugKraft))
  } else {
    daten.push('flug_art=gleiten')
    daten.push('flug_wert=' + proSekunde(w.sinkrate))
  }
  if (tempo != null) daten.push('flugtempo=' + (tempo * TEMPO_ZU_BLOECKEN * w.flugFaktor).toFixed(1))

  if (!w.flug) hinweis = 'Fliegen ab Level ' + LEVEL_FLUG
  else if (naechsteFluegelStufe(level) > 0) hinweis = 'Fluegel wachsen ab Level ' + naechsteFluegelStufe(level)
  if (hinweis !== '') daten.push('hinweis=Naechster Meilenstein: ' + hinweis)
  return daten
}

// Ganze Anzeige: erste Zeile im Chat und ueber der Hotbar, Grundwerte und
// Flugzeile nur im Chat.
function zeigeInfo(spieler, pferd, vorspann, anhang) {
  const flug = flugText(pferd)
  const kopf = holeKopf(pferd)
  melde(spieler, '[Flugpferd] ' + vorspann + beschreibe(pferd) + anhang)
  meldeChat(spieler, '[Flugpferd] ' + grundwertText(pferd))
  if (kopf != null && kopf.unbekannt) meldeChat(spieler, '[Flugpferd] Kopf unbekannt, Schluessel fuer KOEPFE: ' + kopf.schluessel)
  else if (kopf != null) meldeChat(spieler, '[Flugpferd] Kopf: ' + kopf.name + '. ' + skillText(kopf))
  if (flug !== '') meldeChat(spieler, '[Flugpferd] ' + flug)
}


// ------------------------- KOEPFE ------------------------------------
//  Der Kopf liegt im Kopf-Platz der Ausruestung des Pferds (wie ein Helm).
//  Die Mod zeigt diesen Platz im Pferde-Inventar und zeichnet ihn am Pferd.

const kopfZugriff = { geladen: false, kaputt: false, slot: null, profil: null, gemeldet: {} }

function ladeKopfZugriff() {
  if (kopfZugriff.geladen) return
  kopfZugriff.geladen = true
  try {
    kopfZugriff.slot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot').HEAD
  } catch (fehlerSlot) {
    kopfZugriff.kaputt = true
    console.error('[Flugpferd] Kopf-Platz nicht lesbar, Koepfe abgeschaltet: ' + fehlerSlot)
  }
  try {
    kopfZugriff.profil = Java.loadClass('net.minecraft.core.component.DataComponents').PROFILE
  } catch (fehlerProfil) {
    console.info('[Flugpferd] Spielerkopf-Profile nicht lesbar: ' + fehlerProfil)
  }
}

// Gegenstand im Kopf-Platz, null wenn leer.
function kopfGegenstand(pferd) {
  let stack = null
  ladeKopfZugriff()
  if (kopfZugriff.kaputt) return null
  try {
    stack = pferd.getItemBySlot(kopfZugriff.slot)
  } catch (fehlerKopf) {
    kopfZugriff.kaputt = true
    console.error('[Flugpferd] Kopf-Platz nicht lesbar, Koepfe abgeschaltet: ' + fehlerKopf)
    return null
  }
  if (stack == null || stack.isEmpty()) return null
  return stack
}

// Moegliche Schluessel fuer KOEPFE, der genaueste zuerst.
function kopfSchluessel(stack) {
  const id = String(stack.id)
  const liste = []
  let profil = null
  let name = ''
  try {
    if (kopfZugriff.profil != null) profil = stack.get(kopfZugriff.profil)
    if (profil != null && profil.name().isPresent()) liste.push(id + '#' + String(profil.name().get()))
  } catch (fehlerProfil) {
    // ohne Profil weiter
  }
  try {
    name = String(stack.getHoverName().getString())
    if (name !== '') liste.push(id + '@' + name)
  } catch (fehlerName) {
    // ohne Namen weiter
  }
  liste.push(id)
  // Koepfe anderer Mods mit gleichem Namen wie bei All the Heads (z. B. "Enderman Head").
  if (name !== '' && id + '@' !== ATH) liste.push(ATH + name)
  return liste
}

// Muster mit * aus KOEPFE, einmal in regulaere Ausdruecke uebersetzt.
const kopfMuster = { liste: null }
function sucheMuster(schluessel) {
  if (kopfMuster.liste == null) {
    kopfMuster.liste = []
    Object.keys(KOEPFE).forEach(k => {
      if (k.indexOf('*') < 0) return
      const teile = k.split('*').map(t => t.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      // '* ' am Anfang des Namens: Variante darf fehlen.
      let ausdruck = teile.join('(.*?)')
      ausdruck = ausdruck.replace('@(.*?) ', '@(?:(.+?) )?')
      kopfMuster.liste.push({ re: new RegExp('^' + ausdruck + '$'), w: KOEPFE[k] })
    })
  }
  let m = null
  for (let i = 0; i < kopfMuster.liste.length; i++) {
    m = kopfMuster.liste[i].re.exec(schluessel)
    if (m != null) return { w: kopfMuster.liste[i].w, variante: m[1] || '' }
  }
  return null
}

// Wort der Variante als Teil einer ID: 'Light Blue' -> 'light_blue'.
function varianteId(kopf) {
  const wort = kopf.variante !== '' ? kopf.variante : (kopf.w.standard || '')
  return String(wort).toLowerCase().trim().replace(/ +/g, '_')
}

// Kopf des Pferds: { schluessel, name, skill } oder { unbekannt: true, schluessel }
// oder null ohne Kopf.
function holeKopf(pferd) {
  const stack = kopfGegenstand(pferd)
  let liste = []
  if (stack == null) return eigenerKopf(pferd)
  liste = kopfSchluessel(stack)
  for (let i = 0; i < liste.length; i++) {
    if (KOEPFE[liste[i]] != null) {
      return { schluessel: liste[i], name: KOEPFE[liste[i]].name, art: KOEPFE[liste[i]].art, w: KOEPFE[liste[i]], variante: '' }
    }
  }
  let treffer = null
  for (let i = 0; i < liste.length; i++) {
    treffer = sucheMuster(liste[i])
    if (treffer != null) {
      return { schluessel: liste[i], name: treffer.w.name, art: treffer.w.art, w: treffer.w, variante: treffer.variante }
    }
  }
  if (kopfZugriff.gemeldet[liste[0]] !== true) {
    kopfZugriff.gemeldet[liste[0]] = true
    console.info('[Flugpferd] Unbekannter Kopf, Schluessel fuer KOEPFE: ' + liste.join(' oder '))
  }
  return { unbekannt: true, schluessel: liste[0], name: 'Unbekannt', art: '', w: {} }
}

// Koepfe aus 6.2 (im Pferd gespeichert) wandern in den Kopf-Platz.
function migriereKopf(pferd) {
  const alt = String(pferd.persistentData.getString('pferd_kopf'))
  const server = pferd.getServer()
  if (alt === '' || server == null) return
  if (kopfGegenstand(pferd) == null) {
    server.runCommandSilent('item replace entity ' + holeKennung(pferd) + ' armor.head with ' + alt)
  }
  pferd.persistentData.putString('pferd_kopf', '')
}

function zusatzText(w) {
  let t = ''
  if (w.passiv) t += ' Passiv: ' + w.passiv.map(e => e.split(' ')[0].replace('minecraft:', '')).join(', ') + '.'
  if (w.hinlegen) t += ' Das Pferd legt sich hin, bis es sich bewegt.'
  if (w.hinweis) t += ' ' + w.hinweis
  return t
}

// Beschreibung eines Kopfs fuer Chat und Anzeige.
function skillText(kopf) {
  const w = kopf.w
  const sek = t => (t / 20).toFixed(t % 20 === 0 ? 0 : 1)
  const herzen = x => (x / 2).toString()
  if (kopf.art === 'explosion') return 'Aktiv: Explosion, ' + herzen(w.schaden) + ' Herzen im Umkreis von ' + w.radius + ' Bloecken, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'strahl') return 'Aktiv: Strahl ' + w.laenge + ' Bloecke, ' + herzen(w.schaden) + ' Herzen' + (w.dauer ? ' je Stoss, ' + sek(w.dauer) + ' s lang' : '') + ', alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'geschoss') return 'Aktiv: Geschoss, ' + herzen(w.schaden) + ' Herzen beim Treffer' + (w.knall ? ', Explosion' : '') + ', alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'shulker') return 'Aktiv: Shulker-Geschoss auf das naechste Wesen bis ' + w.reichweite + ' Bloecke, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'spucke') return 'Aktiv: Spucke in Blickrichtung, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'naechster') return 'Aktiv: trifft das naechste Wesen bis ' + w.reichweite + ' Bloecke, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'dash') return 'Aktiv: Dash nach vorn, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'ansturm') return 'Aktiv (am Boden): Ansturm, ' + herzen(w.schaden) + ' Herzen an allem, was im Weg steht, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'abwurf') return 'Aktiv: wirft ' + w.dinge.map(d => d[1] + ' ' + d[0].replace('minecraft:', '').replace('{variante}_', '')).join(' oder ') + ' ab, alle ' + sek(pauseVon(w)) + ' s.' + zusatzText(w)
  if (kopf.art === 'beruehrung') return 'Passiv: ' + herzen(w.schaden) + ' Herzen an Wesen, die das Pferd beim Reiten beruehrt.'
  if (kopf.art === 'effekt') return 'Passiv: ' + w.effekte.map(e => e.split(' ')[0].replace('minecraft:', '') + ' ' + (Number(e.split(' ')[1]) + 1)).join(', ') + (w.reiter ? ' fuer Pferd und Reiter.' : ' fuer das Pferd.')
  if (kopf.art === 'ruestung') return 'Passiv: Ruestung +' + w.wert + ' fuer das Pferd.'
  if (kopf.art === 'erfahrung') return 'Passiv: Pferde-Erfahrung x' + w.faktor + ' (+' + Math.round((w.faktor - 1) * 100) + ' %).'
  if (kopf.art === 'tropfen') return 'Passiv: wirft beim Reiten alle ' + sek(w.takt) + ' s ' + w.dinge.map(d => d[0].replace('minecraft:', '')).join(' oder ') + ' ab.'
  if (kopf.art === 'melkbar') return 'Passiv: Rechtsklick mit Eimer gibt Milch.'
  if (kopf.art === 'schreck') return 'Passiv: ' + w.arten.map(a => a.replace('minecraft:', '')).join(', ') + ' halten Abstand.'
  if (kopf.art === 'frost') return 'Passiv: Wasser unter dem Pferd gefriert.'
  if (kopf.art === 'licht') return 'Passiv: das Pferd leuchtet wie eine Fackel.'
  if (kopf.art === 'laden') return 'Aktiv: Skill-Taste halten laedt auf (bis ' + sek(w.ladeMax) + ' s), Loslassen feuert, ' + herzen(w.schadenMin) + ' bis ' + herzen(w.schadenMax) + ' Herzen.'
  if (kopf.art === 'teleport') return 'Aktiv: Teleport bis ' + w.weite + ' Bloecke nach vorn, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'graben') return 'Aktiv: baut 3 x 3 Bloecke vor dem Pferd ab, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'klettern') return 'Passiv: klettert Waende hoch, wenn das Pferd dagegen laeuft (Mod).'
  if (kopf.art === 'wache') return 'Passiv: ohne Reiter greift das Pferd Feinde bis ' + w.reichweite + ' Bloecke an.'
  if (kopf.art === 'fell') return 'Passiv: Fell in der Farbe des Kopfs.'
  if (kopf.art === 'schwimmen') return 'Passiv: treibt oben und schwimmt schnell.'
  if (kopf.art === 'feld') return 'Aktiv: wirkt im Umkreis von ' + w.radius + ' Bloecken' + (w.schaden ? ', ' + herzen(w.schaden) + ' Herzen' : '') + (w.effekt ? ', ' + w.effekt.split(' ')[0].replace('minecraft:', '') : '') + (w.stoss ? ', stoesst weg' : '') + ', alle ' + sek(pauseVon(w)) + ' s.' + zusatzText(w)
  if (kopf.art === 'tritt') return 'Aktiv: Tritt nach hinten, ' + herzen(w.schaden) + ' Herzen, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'markieren') return 'Aktiv: Feinde bis ' + w.radius + ' Bloecke leuchten ' + w.dauer + ' s, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'selbst') return 'Aktiv: ' + w.effekte.map(e => e.split(' ')[0].replace('minecraft:', '') + ' ' + (Number(e.split(' ')[1]) + 1) + ' fuer ' + e.split(' ')[2] + ' s').join(', ') + ', alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'pfeile') return 'Aktiv: ' + (w.anzahl || 1) + ' Pfeil(e)' + (w.trank ? ' mit ' + w.trank.replace('minecraft:', '') : '') + (w.durchdringen ? ', durchschlagend' : '') + ', alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'wind') return 'Aktiv: Windladung, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'fangzaehne') return 'Aktiv: ' + w.anzahl + ' Fangzaehne in Blickrichtung, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'beschwoeren') return 'Aktiv: ruft ' + (w.anzahl || 1) + ' ' + w.wesen.map(x => x.replace('minecraft:', '')).join('/') + (w.helfer ? ' als Helfer' : '') + ', alle ' + sek(pauseVon(w)) + ' s.' + zusatzText(w)
  if (kopf.art === 'groesse') return 'Aktiv: Pferd ' + (w.faktor > 1 ? 'riesig' : 'winzig') + ' (x' + w.faktor + ') und zurueck. Die Groesse bleibt auch ohne Kopf, bis du wieder ausloest.'
  if (kopf.art === 'garten') return 'Aktiv: ' + w.pflanzen.map(pf => pf.anzahl + ' ' + pf.block.replace('minecraft:', '').replace(/\[.*\]/, '')).join(' und ') + ' fuer ' + w.dauer + ' s. Fackellilien setzen Feinde in Brand, Kannenpflanzen vergiften.'
  if (kopf.art === 'koeder') return 'Aktiv: Doppelgaenger lenkt Feinde ab, Reiter und Pferd ' + w.dauer + ' s unsichtbar, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'tauschen') return 'Aktiv: tauscht einen Goldbarren aus der Hand wie ein Piglin, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'grasen') return 'Aktiv: frisst das Gras im Umkreis von ' + w.radius + ' Bloecken, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'schmettern') return 'Aktiv (in der Luft): stuerzt zu Boden, ' + herzen(w.grund) + ' Herzen plus ' + herzen(w.jeBlock) + ' je Block Fallhoehe, alle ' + sek(pauseVon(w)) + ' s.'
  if (kopf.art === 'tempo') return 'Passiv: +' + w.prozent + ' % Tempo' + (w.nurBoden ? ' am Boden.' : '.')
  if (kopf.art === 'sammeln') return 'Passiv: zieht Gegenstaende bis ' + w.radius + ' Bloecke heran.'
  if (kopf.art === 'tarnung') return 'Passiv: unsichtbar, solange das Pferd steht.'
  if (kopf.art === 'rueckstoss') return 'Passiv: stoesst Feinde in der Naehe weg.'
  if (kopf.art === 'nachtreffer') return 'Passiv: nach einem Treffer ' + w.effekt.split(' ')[0].replace('minecraft:', '') + '.'
  if (kopf.art === 'nichts') return 'Nur Aussehen.' + zusatzText(w)
  return ''
}

// Filter fuer Skill-Ziele: keine Spieler, keine gezaehmten Tiere, keine
// Gegenstaende. Pferd und Reiter tragen beim Ausloesen kurz den Tag
// flugpferd_quelle und werden so ausgenommen.
function zielFilter() {
  let filter = 'tag=!flugpferd_quelle,type=!minecraft:item,type=!minecraft:experience_orb'
    + ',type=!minecraft:armor_stand,type=!minecraft:item_frame,type=!minecraft:glow_item_frame,type=!minecraft:painting'
    + ',nbt=!{Tame:1b}'
  if (!SKILL_TRIFFT_SPIELER) filter += ',type=!minecraft:player'
  return filter
}

// Fuehrt einen Schadensbefehl aus, waehrend Pferd und Reiter markiert sind.
// auswahl: 'positioned ... as @e[...]' oder 'as @e[...]', jeweils am Pferd.
function skillBefehl(pferd, auswahl, schaden, art) {
  const server = pferd.getServer()
  const ziel = holeKennung(pferd)
  if (server == null) return
  server.runCommandSilent('tag ' + ziel + ' add flugpferd_quelle')
  server.runCommandSilent('execute as ' + ziel + ' on passengers run tag @s add flugpferd_quelle')
  server.runCommandSilent('execute at ' + ziel + ' ' + auswahl + ' run damage @s ' + sch(schaden) + ' ' + art)
  server.runCommandSilent('execute as ' + ziel + ' on passengers run tag @s remove flugpferd_quelle')
  server.runCommandSilent('tag ' + ziel + ' remove flugpferd_quelle')
}

// Schaden an allen Wesen im Umkreis (Abstand der Fuesse zum Pferd).
function skillSchaden(pferd, radius, schaden, art) {
  skillBefehl(pferd, 'as @e[distance=..' + radius + ',' + zielFilter() + ']', schaden, art)
}

// Befehl an allen Wesen, deren Koerper den Kasten um das Pferd beruehrt.
function skillKasten(pferd, rand, wirkung) {
  let breite = 1.4
  let hoehe = 1.6
  try {
    breite = Number(pferd.getBbWidth())
    hoehe = Number(pferd.getBbHeight())
  } catch (fehlerMasse) {
    // Vanilla-Masse eines Pferds
  }
  const halb = breite / 2 + rand
  const d = 2 * halb - 1
  const dy = hoehe + 2 * rand - 1
  const server = pferd.getServer()
  const ziel = holeKennung(pferd)
  if (server == null) return
  server.runCommandSilent('tag ' + ziel + ' add flugpferd_quelle')
  server.runCommandSilent('execute as ' + ziel + ' on passengers run tag @s add flugpferd_quelle')
  server.runCommandSilent('execute at ' + ziel + ' positioned ~-' + halb.toFixed(2) + ' ~-' + rand.toFixed(2) + ' ~-' + halb.toFixed(2)
    + ' as @e[dx=' + d.toFixed(2) + ',dy=' + dy.toFixed(2) + ',dz=' + d.toFixed(2) + ',' + zielFilter() + '] run ' + wirkung)
  server.runCommandSilent('execute as ' + ziel + ' on passengers run tag @s remove flugpferd_quelle')
  server.runCommandSilent('tag ' + ziel + ' remove flugpferd_quelle')
}

// Schaden an allen Wesen, deren Koerper den Kasten um das Pferd beruehrt.
function skillSchadenKasten(pferd, rand, schaden, art) {
  let breite = 1.4
  let hoehe = 1.6
  try {
    breite = Number(pferd.getBbWidth())
    hoehe = Number(pferd.getBbHeight())
  } catch (fehlerMasse) {
    // Vanilla-Masse eines Pferds
  }
  const halb = breite / 2 + rand
  const d = 2 * halb - 1
  const dy = hoehe + 2 * rand - 1
  skillBefehl(pferd, 'positioned ~-' + halb.toFixed(2) + ' ~-' + rand.toFixed(2) + ' ~-' + halb.toFixed(2)
    + ' as @e[dx=' + d.toFixed(2) + ',dy=' + dy.toFixed(2) + ',dz=' + d.toFixed(2) + ',' + zielFilter() + ']', schaden, art)
}

// --- aktive Skills ----------------------------------------------------

const AKTIVE_ARTEN = ['explosion', 'strahl', 'geschoss', 'shulker', 'spucke', 'naechster', 'dash', 'ansturm', 'abwurf', 'teleport',
  'graben', 'feld', 'tritt', 'markieren', 'selbst', 'pfeile', 'wind', 'fangzaehne', 'beschwoeren', 'tauschen', 'grasen', 'schmettern', 'koeder',
  'groesse', 'garten']

function pauseVon(w) {
  if (PAUSE_FUER_ALLE != null) return PAUSE_FUER_ALLE
  return w.pause || 60
}

function pauseVorbei(spieler, z, name) {
  if (z.takt >= z.skillAb) return true
  meldeHotbar(spieler, name + ' bereit in ' + Math.ceil((z.skillAb - z.takt) / 20) + ' s')
  return false
}

function befehl(pferd, text) {
  const server = pferd.getServer()
  if (server != null) server.runCommandSilent(text)
}

function zahl3(x) {
  return Number(x).toFixed(3)
}

// Zusatzwirkung an getroffenen Wesen: Brennen und Effekt.
function trefferExtras(w) {
  const extras = []
  let e = null
  if (w.feuer) extras.push('data merge entity @s {Fire:' + Math.round(w.feuer * 20) + 's}')
  if (w.effekt) {
    e = w.effekt.split(' ')
    extras.push('effect give @s ' + e[0] + ' ' + e[2] + ' ' + e[1])
  }
  if (w.zielEffekte) {
    w.zielEffekte.forEach(z => {
      const t = z.split(' ')
      extras.push('effect give @s ' + t[0] + ' ' + t[2] + ' ' + t[1])
    })
  }
  return extras
}

// Ist an dieser Stelle ein fester Block? Fehler gelten als frei.
const blockZugriff = { klasse: null, kaputt: false }
function istFest(pferd, x, y, z) {
  let zustand = null
  if (blockZugriff.kaputt) return false
  try {
    if (blockZugriff.klasse == null) blockZugriff.klasse = Java.loadClass('net.minecraft.core.BlockPos')
    zustand = pferd.getLevel().getBlockState(blockZugriff.klasse.containing(x, y, z))
    return !zustand.isAir() && zustand.blocksMotion()
  } catch (fehlerBlock) {
    blockZugriff.kaputt = true
    console.info('[Flugpferd] Bloecke fuer Strahlen nicht pruefbar, Strahlen gehen durch Waende: ' + fehlerBlock)
    return false
  }
}

// Strahl aus den Augen des Reiters in Blickrichtung, bis zur ersten Wand.
function skillStrahl(spieler, pferd, w) {
  if (w.laser && EFFEKTE) laserLinie(spieler, pferd, w)
  const gier = holeGier(spieler) * Math.PI / 180
  const neigung = holeBlickwinkel(spieler) * Math.PI / 180
  const rx = -Math.sin(gier) * Math.cos(neigung)
  const ry = -Math.sin(neigung)
  const rz = Math.cos(gier) * Math.cos(neigung)
  const ax = Number(spieler.getX())
  const ay = augenY(spieler)
  const az = Number(spieler.getZ())
  const extras = trefferExtras(w)
  const ziel = holeKennung(pferd)
  befehl(pferd, 'tag ' + ziel + ' add flugpferd_quelle')
  befehl(pferd, 'execute as ' + ziel + ' on passengers run tag @s add flugpferd_quelle')
  let x = 0
  let y = 0
  let zz = 0
  let breite = 0
  let ort = ''
  let wer = ''
  for (let d = 1.5; d <= w.laenge; d += 1.5) {
    x = ax + rx * d
    y = ay + ry * d
    zz = az + rz * d
    if (istFest(pferd, x, y, zz)) break
    breite = (w.breite || 1) + (w.weiter || 0) * d
    ort = 'execute positioned ' + zahl3(x) + ' ' + zahl3(y) + ' ' + zahl3(zz)
    wer = ' as @e[distance=..' + breite.toFixed(2) + ',' + zielFilter() + ']'
    if (EFFEKTE && w.partikel) {
      ;[].concat(w.partikel).forEach(pt => befehl(pferd, ort + ' run particle ' + pt + ' ~ ~ ~ ' + (breite / 3).toFixed(2) + ' '
        + (breite / 3).toFixed(2) + ' ' + (breite / 3).toFixed(2) + ' 0 ' + (w.partikelJeSchritt || 6) + ' force'))
    }
    befehl(pferd, ort + wer + ' run damage @s ' + sch(w.schaden) + ' ' + (w.typ || 'minecraft:generic'))
    extras.forEach(e => befehl(pferd, ort + wer + ' run ' + e))
    if (w.knall) {
      befehl(pferd, ort + ' if entity @e[distance=..' + breite.toFixed(2) + ',' + zielFilter() + '] run particle minecraft:explosion ~ ~ ~ 0.5 0.5 0.5 0 3 force')
      befehl(pferd, ort + ' if entity @e[distance=..' + breite.toFixed(2) + ',' + zielFilter() + '] as @e[distance=..' + w.knall + ',' + zielFilter() + '] run damage @s ' + sch(w.schaden) + ' minecraft:explosion')
    }
  }
  befehl(pferd, 'execute as ' + ziel + ' on passengers run tag @s remove flugpferd_quelle')
  befehl(pferd, 'tag ' + ziel + ' remove flugpferd_quelle')
}

// Augenhoehe des Reiters.
function augenY(spieler) {
  try {
    return Number(spieler.getEyeY())
  } catch (fehlerAuge) {
    return Number(spieler.getY()) + 1.62
  }
}

// Blickrichtung des Reiters als Einheitsvektor.
function blick(spieler) {
  const gier = holeGier(spieler) * Math.PI / 180
  const neigung = holeBlickwinkel(spieler) * Math.PI / 180
  return { x: -Math.sin(gier) * Math.cos(neigung), y: -Math.sin(neigung), z: Math.cos(gier) * Math.cos(neigung) }
}

// --- Geschosse --------------------------------------------------------
//  Ein Geschoss ist ein Anzeige-Gegenstand (item_display), den das Skript
//  jeden Tick ein Stueck weiterschiebt. Es prueft dabei Waende und Wesen
//  und loest beim ersten Treffer Schaden aus. Bloecke bleiben heil.

const geschossZugriff = { aabb: null, lebewesen: null, kaputt: false }
let geschossNr = 0

function ladeGeschossZugriff() {
  if (geschossZugriff.aabb != null || geschossZugriff.kaputt) return
  try {
    geschossZugriff.aabb = Java.loadClass('net.minecraft.world.phys.AABB')
    geschossZugriff.lebewesen = Java.loadClass('net.minecraft.world.entity.LivingEntity')
  } catch (fehlerGeschoss) {
    geschossZugriff.kaputt = true
    console.error('[Flugpferd] Geschosse nicht verfuegbar: ' + fehlerGeschoss)
  }
}

// Darf ein Geschoss dieses Wesen treffen?
function istGeschossZiel(wesen, pferd, spieler) {
  const typ = String(wesen.type)
  if (wesen === pferd || wesen === spieler) return false
  if (holeKennung(wesen) === holeKennung(pferd) || holeKennung(wesen) === holeKennung(spieler)) return false
  if (typ === 'minecraft:armor_stand') return false
  if (typ === 'minecraft:player' && !SKILL_TRIFFT_SPIELER) return false
  try {
    if (typeof wesen.isTame === 'function' && wesen.isTame()) return false
    if (typeof wesen.isTamed === 'function' && wesen.isTamed()) return false
  } catch (fehlerZahm) {
    // als wild behandeln
  }
  return wesen.isAlive()
}

// Erstes Wesen an dieser Stelle, null wenn keins.
function wesenBei(g, x, y, z) {
  const r = 0.6
  const liste = g.welt.getEntitiesOfClass(geschossZugriff.lebewesen, new geschossZugriff.aabb(x - r, y - r, z - r, x + r, y + r, z + r))
  for (let i = 0; i < liste.size(); i++) {
    if (istGeschossZiel(liste.get(i), g.pferd, g.spieler)) return liste.get(i)
  }
  return null
}

function starteGeschoss(spieler, pferd, z, w) {
  const b = blick(spieler)
  const g = { nr: ++geschossNr, w: w, pferd: pferd, spieler: spieler, welt: pferd.getLevel(),
              x: Number(spieler.getX()) + b.x * 2, y: augenY(spieler) + b.y * 2 - 0.3, z: Number(spieler.getZ()) + b.z * 2,
              dx: b.x * w.tempo, dy: b.y * w.tempo, dz: b.z * w.tempo, rest: w.flugzeit, faktor: kampf.faktor }
  const s = (w.groesse || 1).toFixed(2)
  ladeGeschossZugriff()
  if (geschossZugriff.kaputt) return false
  befehl(pferd, 'summon minecraft:item_display ' + zahl3(g.x) + ' ' + zahl3(g.y) + ' ' + zahl3(g.z)
    + ' {Tags:["fp_geschoss","fp_g_' + g.nr + '"],item:{id:"' + w.bild + '",count:1},billboard:"center",teleport_duration:1,'
    + 'transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:[' + s + 'f,' + s + 'f,' + s + 'f]}}')
  z.geschosse.push(g)
  return true
}

function trifft(g, wesen, x, y, z) {
  const w = g.w
  const ziel = holeKennung(wesen)
  if (w.schaden) befehl(g.pferd, 'damage ' + ziel + ' ' + sch(w.schaden) + ' ' + (w.typ || 'minecraft:generic'))
  trefferExtras(w).forEach(e => befehl(g.pferd, 'execute as ' + ziel + ' run ' + e))
  if (w.knall) knall(g, x, y, z)
}

function knall(g, x, y, z) {
  const ort = 'execute positioned ' + zahl3(x) + ' ' + zahl3(y) + ' ' + zahl3(z)
  const pferd = holeKennung(g.pferd)
  befehl(g.pferd, ort + ' run particle minecraft:explosion ~ ~ ~ 0.3 0.3 0.3 0 3 force')
  befehl(g.pferd, ort + ' run playsound minecraft:entity.generic.explode neutral @a[distance=..32] ~ ~ ~ 1 1.2')
  befehl(g.pferd, 'tag ' + pferd + ' add flugpferd_quelle')
  befehl(g.pferd, 'execute as ' + pferd + ' on passengers run tag @s add flugpferd_quelle')
  befehl(g.pferd, ort + ' as @e[distance=..' + g.w.knall + ',' + zielFilter() + '] run damage @s ' + sch(g.w.schaden) + ' minecraft:explosion')
  befehl(g.pferd, 'execute as ' + pferd + ' on passengers run tag @s remove flugpferd_quelle')
  befehl(g.pferd, 'tag ' + pferd + ' remove flugpferd_quelle')
}

// Prueft den Weg eines Geschosses in diesem Tick. true, wenn es endet.
function fliegeGeschoss(g) {
  const schritte = Math.max(1, Math.ceil(Math.sqrt(g.dx * g.dx + g.dy * g.dy + g.dz * g.dz) / 0.5))
  g.frei = g.frei || [g.x, g.y, g.z]
  let x = 0
  let y = 0
  let zz = 0
  let wesen = null
  let s = 1
  try {
    for (s = 1; s <= schritte; s++) {
      x = g.x + g.dx * s / schritte
      y = g.y + g.dy * s / schritte
      zz = g.z + g.dz * s / schritte
      if (istFest(g.pferd, x, y, zz)) {
        if (g.w.knall) knall(g, x, y, zz)
        return true
      }
      g.frei = [x, y, zz]
      wesen = wesenBei(g, x, y, zz)
      if (wesen != null) {
        trifft(g, wesen, x, y, zz)
        return true
      }
    }
  } catch (fehlerFlug) {
    console.error('[Flugpferd] Geschoss-Fehler: ' + fehlerFlug)
    return true
  }
  return false
}

// Bewegt alle Geschosse dieses Reiters einen Tick weiter.
// Achtung Rhino: in Schleifen kein const/let, sonst "redeclaration of var".
function bewegeGeschosse(z) {
  const bleiben = []
  let g = null
  let fertig = false
  for (let k = 0; k < z.geschosse.length; k++) {
    g = z.geschosse[k]
    kampf.faktor = g.faktor || 1
    fertig = fliegeGeschoss(g)
    kampf.faktor = 1
    g.x += g.dx
    g.y += g.dy
    g.z += g.dz
    if (g.w.schwerkraft) {
      g.dx *= 0.99
      g.dy = (g.dy - g.w.schwerkraft) * 0.99
      g.dz *= 0.99
    }
    g.rest--
    if (fertig || g.rest <= 0) {
      befehl(g.pferd, 'kill @e[type=minecraft:item_display,tag=fp_g_' + g.nr + ']')
      if (g.w.teleport && g.frei) {
        teleportiere(g.spieler, g.pferd, g.frei[0], g.frei[1] - 0.5, g.frei[2])
        ton(g.pferd, 'minecraft:entity.enderman.teleport', 1, 1)
      }
      continue
    }
    befehl(g.pferd, 'tp @e[type=minecraft:item_display,tag=fp_g_' + g.nr + ',limit=1] ' + zahl3(g.x) + ' ' + zahl3(g.y) + ' ' + zahl3(g.z))
    if (EFFEKTE && g.w.partikel) befehl(g.pferd, 'particle ' + g.w.partikel + ' ' + zahl3(g.x) + ' ' + zahl3(g.y) + ' ' + zahl3(g.z) + ' 0.1 0.1 0.1 0 2 force')
    bleiben.push(g)
  }
  z.geschosse = bleiben
}

// UUID-Text als Zahlenfeld fuer NBT ([I;a,b,c,d]).
function uuidFeld(text) {
  const hex = String(text).replace(/-/g, '')
  const teile = []
  for (let i = 0; i < 4; i++) teile.push(parseInt(hex.substr(i * 8, 8), 16) | 0)
  return '[I;' + teile.join(',') + ']'
}

// Naechstes gueltiges Lebewesen um das Pferd, null wenn keins.
function naechstesZiel(spieler, pferd, reichweite, nurFeinde) {
  const g = { welt: pferd.getLevel(), pferd: pferd, spieler: spieler }
  const r = reichweite
  let liste = null
  let bestes = null
  let abstand = 0
  let kandidat = null
  let d = 0
  ladeGeschossZugriff()
  if (geschossZugriff.kaputt) return null
  liste = g.welt.getEntitiesOfClass(geschossZugriff.lebewesen, new geschossZugriff.aabb(
    pferd.getX() - r, pferd.getY() - r, pferd.getZ() - r, pferd.getX() + r, pferd.getY() + r, pferd.getZ() + r))
  for (let i = 0; i < liste.size(); i++) {
    kandidat = liste.get(i)
    if (!istGeschossZiel(kandidat, pferd, spieler)) continue
    if (nurFeinde && !istFeind(kandidat)) continue
    d = Math.pow(kandidat.getX() - pferd.getX(), 2) + Math.pow(kandidat.getY() - pferd.getY(), 2) + Math.pow(kandidat.getZ() - pferd.getZ(), 2)
    if (d > r * r) continue
    if (bestes == null || d < abstand) {
      bestes = kandidat
      abstand = d
    }
  }
  return bestes
}

const feindZugriff = { klasse: null, kaputt: false }
// Gerufene Wesen gehoeren zum Spieler und sind nie Feinde (seit 7.8).
const VERBUENDET_TAGS = ['flugpferd_helfer', 'fp_beschworen', 'flugpferd_koeder']
function istVerbuendet(wesen) {
  let tags = null
  try {
    tags = wesen.getTags()
    return VERBUENDET_TAGS.some(t => tags.contains(t))
  } catch (fehlerTags) {
    return false
  }
}

function istFeind(wesen) {
  if (feindZugriff.kaputt) return false
  if (istVerbuendet(wesen)) return false
  try {
    if (feindZugriff.klasse == null) feindZugriff.klasse = Java.loadClass('net.minecraft.world.entity.monster.Enemy')
    return wesen instanceof feindZugriff.klasse
  } catch (fehlerFeind) {
    feindZugriff.kaputt = true
    console.error('[Flugpferd] Feinde nicht erkennbar: ' + fehlerFeind)
    return false
  }
}

// Echtes Shulker-Geschoss, das das naechste Wesen verfolgt.
function skillShulker(spieler, pferd, w) {
  const ziel = naechstesZiel(spieler, pferd, w.reichweite, false)
  const b = blick(spieler)
  if (ziel == null) {
    meldeHotbar(spieler, 'Shulker: kein Ziel in Reichweite')
    return false
  }
  befehl(pferd, 'summon minecraft:shulker_bullet ' + zahl3(Number(spieler.getX()) + b.x * 2) + ' ' + zahl3(augenY(spieler) + b.y * 2)
    + ' ' + zahl3(Number(spieler.getZ()) + b.z * 2) + ' {Steps:1,Target:' + uuidFeld(holeKennung(ziel)) + ',Owner:'
    + uuidFeld(holeKennung(pferd)) + '}')
  return true
}

// Echte Lama-Spucke in Blickrichtung.
function skillSpucke(spieler, pferd, w) {
  const b = blick(spieler)
  const x = Number(spieler.getX()) + b.x * 2
  const y = augenY(spieler) + b.y * 2 - 0.2
  const z = Number(spieler.getZ()) + b.z * 2
  befehl(pferd, 'summon minecraft:llama_spit ' + zahl3(x) + ' ' + zahl3(y) + ' ' + zahl3(z) + ' {Tags:["fp_neu"],Motion:['
    + zahl3(b.x * w.tempo) + 'd,' + zahl3(b.y * w.tempo) + 'd,' + zahl3(b.z * w.tempo) + 'd]}')
  befehl(pferd, 'data modify entity @e[type=minecraft:llama_spit,tag=fp_neu,limit=1] Owner set from entity ' + holeKennung(pferd) + ' UUID')
  befehl(pferd, 'tag @e[type=minecraft:llama_spit,tag=fp_neu] remove fp_neu')
}

// Trifft das naechste Wesen im Umkreis.
function skillNaechster(spieler, pferd, w) {
  const ziel = holeKennung(pferd)
  const wer = 'as @e[distance=..' + w.reichweite + ',' + zielFilter() + ',sort=nearest,limit=1]'
  befehl(pferd, 'tag ' + ziel + ' add flugpferd_quelle')
  befehl(pferd, 'execute as ' + ziel + ' on passengers run tag @s add flugpferd_quelle')
  befehl(pferd, 'execute at ' + ziel + ' ' + wer + ' at @s run particle ' + (w.partikel || 'minecraft:crit') + ' ~ ~1 ~ 0.3 0.5 0.3 0.02 20 force')
  befehl(pferd, 'execute at ' + ziel + ' ' + wer + ' run damage @s ' + sch(w.schaden) + ' ' + (w.typ || 'minecraft:generic'))
  trefferExtras(w).forEach(e => befehl(pferd, 'execute at ' + ziel + ' ' + wer + ' run ' + e))
  befehl(pferd, 'execute as ' + ziel + ' on passengers run tag @s remove flugpferd_quelle')
  befehl(pferd, 'tag ' + ziel + ' remove flugpferd_quelle')
}

// Teleport mit Reiter. Ein gerittenes Pferd steuert der Spieler selbst: Ein reines tp kommt bei ihm
// nicht an, er schickt die alte Lage zurueck und das Pferd springt zurueck. Darum nach dem tp die
// neue Lage als Fahrzeug-Paket an den Reiter (wie Minecraft selbst bei Korrekturen), und zur
// Sicherheit 2 und 6 Ticks spaeter noch einmal (Pakete, die schon unterwegs waren).
const fahrzeugZugriff = { klasse: null, kaputt: false }

function sendeFahrzeugLage(spieler, pferd) {
  if (fahrzeugZugriff.klasse == null && !fahrzeugZugriff.kaputt) {
    try {
      fahrzeugZugriff.klasse = Java.loadClass('net.minecraft.network.protocol.game.ClientboundMoveVehiclePacket')
    } catch (fehlerFahrzeug) {
      fahrzeugZugriff.kaputt = true
      console.error('[Flugpferd] Fahrzeug-Paket nicht verfuegbar, Teleport mit Absteigen: ' + fehlerFahrzeug)
    }
  }
  if (fahrzeugZugriff.kaputt) return false
  try {
    spieler.connection.send(new fahrzeugZugriff.klasse(pferd))
    return true
  } catch (fehlerSenden) {
    fahrzeugZugriff.kaputt = true
    console.error('[Flugpferd] Fahrzeug-Paket fehlgeschlagen: ' + fehlerSenden)
    return false
  }
}

function teleportiere(spieler, pferd, x, y, z) {
  const pf = holeKennung(pferd)
  const ort = zahl3(x) + ' ' + zahl3(y) + ' ' + zahl3(z)
  befehl(pferd, 'tp ' + pf + ' ' + ort)
  if (spieler == null) return
  if (sendeFahrzeugLage(spieler, pferd)) {
    try {
      pferd.getServer().scheduleInTicks(2, () => sendeFahrzeugLage(spieler, pferd))
      pferd.getServer().scheduleInTicks(6, () => sendeFahrzeugLage(spieler, pferd))
    } catch (fehlerPlan) {
      // einmal gesendet reicht meist
    }
    return
  }
  // Ersatz: absteigen, beide teleportieren, 3 Ticks spaeter wieder aufsteigen.
  const sp = holeKennung(spieler)
  befehl(pferd, 'ride ' + sp + ' dismount')
  befehl(pferd, 'tp ' + pf + ' ' + ort)
  befehl(pferd, 'tp ' + sp + ' ' + zahl3(x) + ' ' + zahl3(y + 1) + ' ' + zahl3(z))
  try {
    pferd.getServer().scheduleInTicks(3, () => befehl(pferd, 'ride ' + sp + ' mount ' + pf))
  } catch (fehlerPlan2) {
    befehl(pferd, 'ride ' + sp + ' mount ' + pf)
  }
}

// Teleport (Enderman): springt bis weite Bloecke nach vorn auf den weitesten freien Platz.
function skillTeleport(spieler, pferd, w) {
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  const dx = b.x / laenge
  const dz = b.z / laenge
  const px = Number(pferd.getX())
  const py = Number(pferd.getY())
  const pz = Number(pferd.getZ())
  let x = 0
  let z = 0
  let y = 0
  let ziel = null
  let d = 0
  let h = 0
  for (d = w.weite; d >= 2; d--) {
    x = px + dx * d
    z = pz + dz * d
    for (h = 0; h <= 2 && ziel == null; h++) {
      y = py + h
      if (!istFest(pferd, x, y + 0.1, z) && !istFest(pferd, x, y + 1.1, z) && !istFest(pferd, x, y + 2.1, z)) ziel = [x, y, z]
    }
    if (ziel != null) break
  }
  if (ziel == null) {
    meldeHotbar(spieler, 'Enderman: kein Platz')
    return false
  }
  partikel(pferd, 'minecraft:portal', 1, 0.6, 0.5, 40)
  ton(pferd, 'minecraft:entity.enderman.teleport', 1, 1)
  teleportiere(spieler, pferd, ziel[0], ziel[1], ziel[2])
  befehl(pferd, 'execute positioned ' + zahl3(ziel[0]) + ' ' + zahl3(ziel[1] + 1) + ' ' + zahl3(ziel[2])
    + ' run particle minecraft:portal ~ ~ ~ 0.6 0.6 0.6 0.5 40 force')
  return true
}

// Graben (Silberfischchen): baut 3 x 3 Bloecke vor dem Pferd ab.
const grabZugriff = { pos: null, kaputt: false }
function skillGraben(spieler, pferd, w) {
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  const dx = b.x / laenge
  const dz = b.z / laenge
  const welt = pferd.getLevel()
  let pos = null
  let zustand = null
  let haerte = 0
  let anzahl = 0
  let x = 0
  let y = 0
  let z = 0
  let d = 0
  let q = 0
  let h = 0
  if (grabZugriff.kaputt) return false
  try {
    if (grabZugriff.pos == null) grabZugriff.pos = Java.loadClass('net.minecraft.core.BlockPos')
    // Tunnel: 3 x 3 um das Pferd und w.tiefe Bloecke nach vorn, durchgehend.
    for (d = -1; d <= w.tiefe; d++) {
      for (q = -1; q <= 1; q++) {
        for (h = 0; h <= 2; h++) {
          x = Number(pferd.getX()) + dx * d - dz * q
          y = Number(pferd.getY()) + h
          z = Number(pferd.getZ()) + dz * (d + 0.8) + dx * q
          pos = grabZugriff.pos.containing(x, y, z)
          zustand = welt.getBlockState(pos)
          if (zustand.isAir() || zustand.hasBlockEntity()) continue
          haerte = Number(zustand.getDestroySpeed(welt, pos))
          if (haerte < 0 || haerte > w.haerte) continue
          welt.destroyBlock(pos, true)
          anzahl++
        }
      }
    }
  } catch (fehlerGraben) {
    grabZugriff.kaputt = true
    console.error('[Flugpferd] Graben nicht moeglich: ' + fehlerGraben)
    return false
  }
  ton(pferd, 'minecraft:entity.silverfish.ambient', 1, 1)
  meldeHotbar(spieler, 'Silberfischchen: ' + anzahl + ' Bloecke')
  return true
}

// --- weitere aktive Skills (seit 6.9) --------------------------------

// Lebewesen im Umkreis eines Punkts, ohne Pferd, Reiter, Spieler und Zahme.
function wesenUm(pferd, spieler, cx, cy, cz, r, nurFeinde) {
  const treffer = []
  let liste = null
  let wesen = null
  ladeGeschossZugriff()
  if (geschossZugriff.kaputt) return treffer
  liste = pferd.getLevel().getEntitiesOfClass(geschossZugriff.lebewesen, new geschossZugriff.aabb(cx - r, cy - r, cz - r, cx + r, cy + r, cz + r))
  for (let i = 0; i < liste.size(); i++) {
    wesen = liste.get(i)
    if (!istGeschossZiel(wesen, pferd, spieler)) continue
    if (nurFeinde && !istFeind(wesen)) continue
    if (Math.pow(wesen.getX() - cx, 2) + Math.pow(wesen.getY() - cy, 2) + Math.pow(wesen.getZ() - cz, 2) > r * r) continue
    treffer.push(wesen)
  }
  return treffer
}

// Stoesst ein Wesen von einem Punkt weg (staerke waagerecht, hoch senkrecht).
// Setzt die Bewegung (Motion) direkt, damit der Stoss nicht von Reibung oder vorheriger Bewegung geschluckt wird.
function stosse(wesen, vonX, vonZ, staerke, hoch) {
  const dx = wesen.getX() - vonX
  const dz = wesen.getZ() - vonZ
  const laenge = Math.sqrt(dx * dx + dz * dz) || 1
  const mx = dx / laenge * staerke
  const mz = dz / laenge * staerke
  try {
    wesen.setDeltaMovement(mx, hoch, mz)
    wesen.hurtMarked = true
  } catch (fehlerStoss) {
    befehl(wesen, 'data merge entity ' + holeKennung(wesen) + ' {Motion:[' + zahl3(mx) + 'd,' + zahl3(hoch) + 'd,' + zahl3(mz) + 'd]}')
  }
}

// Wirkung an einem Wesen: Schaden, Brennen, Effekt.
function wirkeAuf(pferd, wesen, w) {
  const ziel = holeKennung(wesen)
  if (w.schaden) befehl(pferd, 'damage ' + ziel + ' ' + sch(w.schaden) + ' ' + (w.typ || 'minecraft:generic'))
  trefferExtras(w).forEach(e => befehl(pferd, 'execute as ' + ziel + ' run ' + e))
}

// Feld: Wirkung im Umkreis des Pferds (Kugelfisch, Verwuester, Magmawuerfel, Fledermaus).
function skillFeld(spieler, pferd, w) {
  const x = Number(pferd.getX())
  const y = Number(pferd.getY()) + 0.8
  const z = Number(pferd.getZ())
  wesenUm(pferd, spieler, x, y, z, w.radius, w.nurFeinde === true).forEach(wesen => {
    wirkeAuf(pferd, wesen, w)
    if (w.stoss) stosse(wesen, x, z, w.stoss, 0.35)
  })
  if (EFFEKTE && w.partikel) partikel(pferd, w.partikel, 0.8, w.radius / 2, 0.05, w.partikelAnzahl || 40)
}

// Tritt (Maultier): trifft alles hinter dem Pferd.
function skillTritt(spieler, pferd, w) {
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  const x = Number(pferd.getX()) - b.x / laenge * 2
  const z = Number(pferd.getZ()) - b.z / laenge * 2
  wesenUm(pferd, spieler, x, Number(pferd.getY()) + 0.8, z, 2, false).forEach(wesen => {
    wirkeAuf(pferd, wesen, w)
    stosse(wesen, Number(spieler.getX()), Number(spieler.getZ()), w.stoss || 1.5, w.hoch || 0.5)
  })
  befehl(pferd, 'particle minecraft:sweep_attack ' + zahl3(x) + ' ' + zahl3(Number(pferd.getY()) + 1) + ' ' + zahl3(z) + ' 0.5 0.3 0.5 0 3 force')
}

// Markieren (Papagei): Feinde im Umkreis leuchten.
function skillMarkieren(spieler, pferd, w) {
  const liste = wesenUm(pferd, spieler, Number(pferd.getX()), Number(pferd.getY()), Number(pferd.getZ()), w.radius, true)
  liste.forEach(wesen => befehl(pferd, 'effect give ' + holeKennung(wesen) + ' minecraft:glowing ' + w.dauer + ' 0'))
  meldeHotbar(spieler, 'Papagei: ' + liste.length + ' Feinde markiert')
}

// Selbst: Effekte fuer Pferd und Reiter (Eisengolem, Wuestenzombie).
// Unangreifbar: Tag flugpferd_unsichtbar an Reiter und Pferd; die Mod (ab 1.11.0) laesst Feinde sie nicht
// anvisieren. Feinde, die sie schon im Visier haben, verlieren das Ziel.
function macheUnangreifbar(spieler, pferd, sekunden) {
  const ids = [holeKennung(spieler), holeKennung(pferd)]
  ids.forEach(id => befehl(pferd, 'tag ' + id + ' add flugpferd_unsichtbar'))
  wesenUm(pferd, spieler, Number(pferd.getX()), Number(pferd.getY()), Number(pferd.getZ()), 32, true).forEach(wesen => {
    let ziel = null
    try {
      ziel = wesen.getTarget()
      if (ziel != null && ids.indexOf(holeKennung(ziel)) >= 0) wesen.setTarget(null)
    } catch (fehlerZiel) {
      // kein Mob mit Ziel
    }
  })
  try {
    pferd.getServer().scheduleInTicks(sekunden * 20, () => ids.forEach(id => befehl(pferd, 'tag ' + id + ' remove flugpferd_unsichtbar')))
  } catch (fehlerPlan) {
    console.error('[Flugpferd] Unangreifbar ohne Ende: ' + fehlerPlan)
  }
}

function skillSelbst(spieler, pferd, w) {
  w.effekte.forEach(e => {
    const t = e.split(' ')
    befehl(pferd, 'effect give ' + holeKennung(pferd) + ' ' + t[0] + ' ' + t[2] + ' ' + t[1] + ' true')
    befehl(pferd, 'effect give ' + holeKennung(spieler) + ' ' + t[0] + ' ' + t[2] + ' ' + t[1] + ' true')
  })
  if (EFFEKTE && w.partikel) partikel(pferd, w.partikel, 1, w.partikelWeite || 2, 0.05, w.partikelAnzahl || 80)
}

// Pfeile (Bogged, Eiswanderer, Illusionist, Pluenderer): mehrere Pfeile in Blickrichtung.
function skillPfeile(spieler, pferd, w) {
  const b = blick(spieler)
  const anzahl = w.anzahl || 1
  const streuung = (w.streuung || 0) * Math.PI / 180
  const ax = Number(spieler.getX()) + b.x * 1.8
  const ay = augenY(spieler) + b.y * 1.8
  const az = Number(spieler.getZ()) + b.z * 1.8
  // Besitzer ist das Pferd: Mit einem Spieler als Besitzer macht Minecraft Pfeile wieder aufhebbar.
  const besitzer = uuidFeld(holeKennung(pferd))
  let winkel = 0
  let rx = 0
  let rz = 0
  let nbt = ''
  for (let i = 0; i < anzahl; i++) {
    winkel = anzahl > 1 ? (i / (anzahl - 1) - 0.5) * 2 * streuung : 0
    rx = b.x * Math.cos(winkel) - b.z * Math.sin(winkel)
    rz = b.x * Math.sin(winkel) + b.z * Math.cos(winkel)
    nbt = '{Motion:[' + zahl3(rx * w.tempo) + 'd,' + zahl3(b.y * w.tempo + 0.05) + 'd,' + zahl3(rz * w.tempo) + 'd],pickup:0b,life:1160s,Owner:' + besitzer
    if (w.schaden) nbt += ',damage:' + sch(w.schaden) + 'd'
    if (w.durchdringen) nbt += ',PierceLevel:' + w.durchdringen + 'b,ShotFromCrossbow:1b'
    if (w.trank) nbt += ',item:{id:"minecraft:tipped_arrow",count:1,components:{"minecraft:potion_contents":{potion:"' + w.trank + '"}}}'
    if (w.leuchten) nbt += ',Duration:' + w.leuchten
    befehl(pferd, 'summon ' + (w.pfeil || 'minecraft:arrow') + ' ' + zahl3(ax) + ' ' + zahl3(ay) + ' ' + zahl3(az) + ' ' + nbt + '}')
  }
  ton(pferd, w.durchdringen ? 'minecraft:item.crossbow.shoot' : 'minecraft:entity.skeleton.shoot', 1, 1)
}

// Windladung (Breeze).
function skillWind(spieler, pferd, w) {
  const b = blick(spieler)
  befehl(pferd, 'summon minecraft:wind_charge ' + zahl3(Number(spieler.getX()) + b.x * 2.5) + ' ' + zahl3(augenY(spieler) + b.y * 2.5)
    + ' ' + zahl3(Number(spieler.getZ()) + b.z * 2.5) + ' {Motion:[' + zahl3(b.x * w.tempo) + 'd,' + zahl3(b.y * w.tempo) + 'd,'
    + zahl3(b.z * w.tempo) + 'd],acceleration_power:0.1d,Owner:' + uuidFeld(holeKennung(spieler)) + '}')
  ton(pferd, 'minecraft:entity.breeze.shoot', 1, 1)
}

// Fangzaehne (Magier): eine Reihe in Blickrichtung.
function skillFangzaehne(spieler, pferd, w) {
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  const besitzer = uuidFeld(holeKennung(pferd))
  const reihen = w.reihen || 1
  let winkel = 0
  let rx = 0
  let rz = 0
  let i = 0
  for (let r = 0; r < reihen; r++) {
    winkel = (r - (reihen - 1) / 2) * (w.winkel || 0) * Math.PI / 180
    rx = (b.x * Math.cos(winkel) - b.z * Math.sin(winkel)) / laenge
    rz = (b.x * Math.sin(winkel) + b.z * Math.cos(winkel)) / laenge
    for (i = 1; i <= w.anzahl; i++) {
      befehl(pferd, 'summon minecraft:evoker_fangs ' + zahl3(Number(pferd.getX()) + rx * (i * 1.25 + 1)) + ' '
        + zahl3(Math.floor(Number(pferd.getY()))) + ' ' + zahl3(Number(pferd.getZ()) + rz * (i * 1.25 + 1))
        + ' {Warmup:' + (i * 2) + ',Owner:' + besitzer + '}')
    }
  }
  ton(pferd, 'minecraft:entity.evoker.prepare_attack', 1, 1)
}

// Beschwoeren: Wesen neben dem Pferd. helfer = kaempft fuer den Reiter (braucht Mod ab 1.8.0),
// verschwindet nach lebensdauer Ticks.
function skillBeschwoeren(spieler, pferd, z, w, kopf) {
  const b = blick(spieler)
  let variante = kopf != null ? varianteId(kopf) : ''
  // "Angry Black" und "Tame Black" wie "Black"
  if (w.vorsilben) {
    w.vorsilben.forEach(v => {
      if (variante === v) variante = ''
      if (variante.indexOf(v + '_') === 0) variante = variante.substring(v.length + 1)
    })
  }
  if (w.varianten && w.varianten.indexOf(variante) < 0) variante = w.standard || w.varianten[0]
  const nbtVorlage = w.nbt ? w.nbt.replace('{variante}', variante) : ''
  let nbt = ''
  let art = ''
  let nr = 0
  for (let i = 0; i < (w.anzahl || 1); i++) {
    art = w.wesen[Math.floor(Math.random() * w.wesen.length)]
    nr = ++geschossNr
    nbt = nbtVorlage.split('{nr}').join(String(nr))
    befehl(pferd, 'summon ' + art + ' ' + zahl3(Number(pferd.getX()) + b.x * 2 + (Math.random() - 0.5) * 3) + ' '
      + zahl3(Number(pferd.getY()) + (w.hoehe || 0)) + ' ' + zahl3(Number(pferd.getZ()) + b.z * 2 + (Math.random() - 0.5) * 3)
      + ' {Tags:["fp_beschworen","fp_b_' + nr + '"' + (w.helfer ? ',"flugpferd_helfer"' : '')
      + (w.lebensdauer ? ',"fp_leben_' + w.lebensdauer + '"' : '') + ']' + (nbt ? ',' + nbt : '') + '}')
    if (w.lebensdauer) z.beschworen.push({ nr: nr, bis: z.takt + w.lebensdauer, pferd: pferd })
  }
  if (EFFEKTE) partikel(pferd, 'minecraft:poof', 1, 1.5, 0.05, 20)
}

function pflegeBeschworene(z) {
  const bleiben = []
  let e = null
  for (let i = 0; i < z.beschworen.length; i++) {
    e = z.beschworen[i]
    if (z.takt < e.bis) {
      bleiben.push(e)
      continue
    }
    befehl(e.pferd, 'execute as @e[tag=fp_b_' + e.nr + '] at @s run particle minecraft:poof ~ ~1 ~ 0.3 0.5 0.3 0.02 10 force')
    befehl(e.pferd, 'tp @e[tag=fp_b_' + e.nr + '] ~ -200 ~')
    befehl(e.pferd, 'kill @e[tag=fp_b_' + e.nr + ']')
  }
  z.beschworen = bleiben
}

// Tauschen (Piglin): Goldbarren in der Hand gegen Piglin-Tauschware.
function skillTauschen(spieler, pferd, w) {
  const hand = spieler.getMainHandItem()
  const name = String(spieler.getName().getString())
  if (String(hand.id) !== 'minecraft:gold_ingot') {
    meldeHotbar(spieler, 'Piglin: Goldbarren in die Hand nehmen')
    return false
  }
  if (!spieler.isCreative()) hand.count--
  // Abwurf-Anzahl nach Level und Erz = Anzahl der Tauschwuerfe
  const wuerfe = dropsVon(pferd, 1)
  for (let i = 0; i < wuerfe; i++) befehl(pferd, 'loot give ' + name + ' loot minecraft:gameplay/piglin_bartering')
  ton(pferd, 'minecraft:entity.piglin.admiring_item', 1, 1)
  return true
}

// Grasen (Schaf ohne Farbe): Gras um das Pferd wird zu Erde.
function skillGrasen(spieler, pferd, w) {
  const x = Math.floor(Number(pferd.getX()))
  const y = Math.floor(Number(pferd.getY()))
  const z = Math.floor(Number(pferd.getZ()))
  const r = w.radius
  let halb = 0
  // Kreis: je Spalte dx eine Reihe von -halb bis +halb (Mitte der Bloecke, r + 0.5 fuer runde Raender).
  for (let dx = -r; dx <= r; dx++) {
    halb = Math.floor(Math.sqrt(Math.max(0, (r + 0.5) * (r + 0.5) - dx * dx)))
    befehl(pferd, 'fill ' + (x + dx) + ' ' + (y - 2) + ' ' + (z - halb) + ' ' + (x + dx) + ' ' + y + ' ' + (z + halb)
      + ' minecraft:dirt replace minecraft:grass_block')
  }
  if (EFFEKTE) partikel(pferd, 'minecraft:happy_villager', 0, w.radius / 2, 0, 20)
}

// Groesse (Riese, Kaulquappe): schaltet zwischen normal und w.faktor um. Gemerkt im Pferd (kopf_groesse in Prozent).
const MOD_GROESSE = 'flugpferd:kopf_groesse'
const ATTR_GROESSE = 'minecraft:generic.scale'

// Die Groesse bleibt, auch wenn der Kopf abgenommen wird, bis Riese oder Kaulquappe wieder ausgeloest wird:
// gleiche Groesse aktiv -> normal, andere Groesse aktiv -> neue Groesse.
function skillGroesse(spieler, pferd, w) {
  const daten = pferd.persistentData
  const an = daten.getInt('kopf_groesse') === Math.round(w.faktor * 100)
  if (an) {
    entferneFlugModifier(pferd, ATTR_GROESSE, MOD_GROESSE)
    daten.remove('kopf_groesse')
  } else {
    if (w.faktor > 1 && !hatPlatz(pferd, w.faktor)) {
      meldeHotbar(spieler, 'Zu wenig Platz zum Wachsen')
      return
    }
    setzeFlugModifier(pferd, ATTR_GROESSE, MOD_GROESSE, w.faktor - 1, 'add_multiplied_base')
    daten.putInt('kopf_groesse', Math.round(w.faktor * 100))
  }
  if (EFFEKTE) partikel(pferd, 'minecraft:poof', 1, 1.5, 0.05, 30)
  meldeHotbar(spieler, (an ? 'Normale Groesse' : (w.faktor > 1 ? 'Riesig' : 'Winzig')))
}

// Ist um das Pferd Platz fuer die Groesse faktor (Breite und Hoehe mal faktor, plus Reiter)?
function hatPlatz(pferd, faktor) {
  // Masse ohne die aktuelle Kopf-Groesse (das Pferd kann gerade winzig sein)
  const jetzt = pferd.persistentData.contains('kopf_groesse') ? pferd.persistentData.getInt('kopf_groesse') / 100 : 1
  const breite = Number(pferd.getBbWidth()) / jetzt * faktor
  const hoehe = Number(pferd.getBbHeight()) / jetzt * faktor + 1.0
  const x0 = Number(pferd.getX())
  const y0 = Number(pferd.getY())
  const z0 = Number(pferd.getZ())
  const halb = breite / 2
  const schritte = Math.max(1, Math.ceil(breite))
  let x = 0
  let z = 0
  let k = 0
  for (let i = 0; i <= schritte; i++) {
    x = x0 - halb + breite * i / schritte
    for (k = 0; k <= schritte; k++) {
      z = z0 - halb + breite * k / schritte
      if (!saeuleFrei(pferd, x, y0, z, hoehe)) return false
    }
  }
  return true
}

function saeuleFrei(pferd, x, y0, z, hoehe) {
  for (let h = 0.2; h < hoehe; h += 0.9) {
    if (istFest(pferd, x, y0 + h, z)) return false
  }
  return !istFest(pferd, x, y0 + hoehe, z)
}


// Garten (Schnueffler): Pflanzen als block_display auf dem Boden im Umkreis. Sie wirken alle 10 Ticks auf Feinde
// im wirkRadius und verschwinden nach dauer Sekunden (auch ohne Reiter ueber scheduleInTicks).
function skillGarten(spieler, pferd, z, w) {
  const nr = ++geschossNr
  const tag = 'fp_garten_' + nr
  const orte = []
  let ort = null
  w.pflanzen.forEach(pf => {
    for (let i = 0; i < pf.anzahl; i++) {
      ort = bodenOrt(pferd, w.radius)
      if (ort == null) continue
      setzeAnzeige(pferd, tag, pf.block, ort.x, ort.y, ort.z)
      if (pf.oben) setzeAnzeige(pferd, tag, pf.oben, ort.x, ort.y + 1, ort.z)
      orte.push({ x: ort.x + 0.5, y: ort.y, z: ort.z + 0.5, pf: pf })
    }
  })
  if (orte.length === 0) {
    meldeHotbar(spieler, 'Schnueffler: kein Boden in der Naehe')
    return
  }
  z.gaerten.push({ tag: tag, orte: orte, bis: z.takt + w.dauer * 20, w: w, pferd: pferd, spieler: spieler, faktor: kampf.faktor })
  try {
    pferd.getServer().scheduleInTicks(w.dauer * 20 + 5, () => befehl(pferd, 'kill @e[type=minecraft:block_display,tag=' + tag + ']'))
  } catch (fehlerPlan) {
    // pflegeGaerten raeumt auf
  }
}

function setzeAnzeige(pferd, tag, block, x, y, z) {
  const name = block.split('[')[0]
  const zustand = block.indexOf('[') >= 0 ? block.substring(block.indexOf('[') + 1, block.length - 1) : ''
  let eigenschaften = ''
  if (zustand !== '') {
    eigenschaften = ',Properties:{' + zustand.split(',').map(kv => kv.split('=')[0] + ':"' + kv.split('=')[1] + '"').join(',') + '}'
  }
  befehl(pferd, 'summon minecraft:block_display ' + x + ' ' + y + ' ' + z + ' {Tags:["fp_garten","' + tag + '"],block_state:{Name:"'
    + name + '"' + eigenschaften + '}}')
}

// Freier Platz auf festem Boden im Umkreis (bis 8 Versuche), Blockkoordinaten oder null.
function bodenOrt(pferd, radius) {
  let x = 0
  let z = 0
  let y = 0
  let h = 0
  const py = Math.floor(Number(pferd.getY()))
  for (let versuch = 0; versuch < 8; versuch++) {
    x = Math.floor(Number(pferd.getX()) + (Math.random() * 2 - 1) * radius)
    z = Math.floor(Number(pferd.getZ()) + (Math.random() * 2 - 1) * radius)
    for (h = 3; h >= -5; h--) {
      y = py + h
      if (istFest(pferd, x + 0.5, y - 0.5, z + 0.5) && !istFest(pferd, x + 0.5, y + 0.5, z + 0.5) && !istFest(pferd, x + 0.5, y + 1.5, z + 0.5)) {
        return { x: x, y: y, z: z }
      }
    }
  }
  return null
}

function pflegeGaerten(z) {
  const bleiben = []
  let g = null
  for (let i = 0; i < z.gaerten.length; i++) {
    g = z.gaerten[i]
    if (z.takt >= g.bis) {
      befehl(g.pferd, 'kill @e[type=minecraft:block_display,tag=' + g.tag + ']')
      continue
    }
    if (z.takt % 10 === 0) {
      kampf.faktor = g.faktor || 1
      wirkeGarten(g)
      kampf.faktor = 1
    }
    bleiben.push(g)
  }
  z.gaerten = bleiben
}

function wirkeGarten(g) {
  g.orte.forEach(o => {
    wesenUm(g.pferd, g.spieler, o.x, o.y + 0.5, o.z, g.w.wirkRadius, true).forEach(wesen => wirkeAuf(g.pferd, wesen, o.pf))
    if (EFFEKTE && o.pf.partikel) {
      befehl(g.pferd, 'particle ' + o.pf.partikel + ' ' + zahl3(o.x) + ' ' + zahl3(o.y + 0.6) + ' ' + zahl3(o.z) + ' 0.3 0.4 0.3 0.01 4 force')
    }
  })
}

// Illusionist: Doppelgaenger-Pferd mit gleichem Fell. Die Mod (ab 1.9.0) lenkt Feinde in der Naehe auf ihn.
function skillKoeder(spieler, pferd, z, w) {
  const b = blick(spieler)
  const nr = ++geschossNr
  const fell = fellVariante(pferd)
  // seitlich versetzt (quer zur Blickrichtung)
  const x = Number(pferd.getX()) - b.z * 2.5
  const zz = Number(pferd.getZ()) + b.x * 2.5
  befehl(pferd, 'summon minecraft:horse ' + zahl3(x) + ' ' + zahl3(Number(pferd.getY())) + ' ' + zahl3(zz)
    + ' {Tags:["fp_beschworen","fp_b_' + nr + '","flugpferd_koeder"],Health:200f,'
    + 'attributes:[{id:"minecraft:generic.max_health",base:200d}],Tame:1b,PersistenceRequired:1b'
    + (fell >= 0 ? ',Variant:' + fell : '') + ',SaddleItem:{id:"minecraft:saddle",count:1}}')
  z.beschworen.push({ nr: nr, bis: z.takt + w.dauer * 20, pferd: pferd })
  befehl(pferd, 'effect give ' + holeKennung(spieler) + ' minecraft:invisibility ' + w.dauer + ' 0 true')
  befehl(pferd, 'effect give ' + holeKennung(pferd) + ' minecraft:invisibility ' + w.dauer + ' 0 true')
  if (EFFEKTE) {
    partikel(pferd, 'minecraft:poof', 1, 1, 0.05, 30)
    befehl(pferd, 'particle minecraft:poof ' + zahl3(x) + ' ' + zahl3(Number(pferd.getY()) + 1) + ' ' + zahl3(zz) + ' 0.5 0.8 0.5 0.05 30 force')
  }
}

// Haltung des Pferds (Hinlegen beim Panda). Pose wird an alle Spieler geschickt, die Mod (ab 1.9.0) zeichnet sie.
const haltungZugriff = { geladen: false, kaputt: false, pose: null }

function setzeHaltung(pferd, liegen) {
  if (!haltungZugriff.geladen) {
    haltungZugriff.geladen = true
    try {
      haltungZugriff.pose = Java.loadClass('net.minecraft.world.entity.Pose')
    } catch (fehlerPose) {
      haltungZugriff.kaputt = true
      console.error('[Flugpferd] Pose nicht verfuegbar, Hinlegen aus: ' + fehlerPose)
    }
  }
  if (haltungZugriff.kaputt) return false
  try {
    pferd.setPose(liegen ? haltungZugriff.pose.SITTING : haltungZugriff.pose.STANDING)
    return true
  } catch (fehlerHaltung) {
    haltungZugriff.kaputt = true
    console.error('[Flugpferd] Hinlegen fehlgeschlagen: ' + fehlerHaltung)
    return false
  }
}

function baeumeAuf(pferd) {
  try {
    pferd.setStanding(true)
  } catch (fehlerAufbaeumen) {
    console.error('[Flugpferd] Aufbaeumen fehlgeschlagen: ' + fehlerAufbaeumen)
  }
}

// Schmettern (Schwerer Kern): stuerzt zu Boden, Schaden waechst mit der Fallhoehe.
function skillSchmettern(spieler, pferd, z, w) {
  if (istAmBoden(pferd)) {
    meldeHotbar(spieler, 'Schwerer Kern: nur in der Luft')
    z.skillAb = z.takt
    return
  }
  z.schmettern = { w: w, startY: Number(pferd.getY()), bis: z.takt + 200, faktor: kampf.faktor }
  sendeBewegung(spieler, pferd, 0, -w.sturz, 0)
  ton(pferd, 'minecraft:item.mace.smash_air', 1, 1)
}

function pruefeSchmettern(spieler, pferd, z, amBoden) {
  const s = z.schmettern
  let hoehe = 0
  let schaden = 0
  if (z.takt > s.bis) {
    z.schmettern = null
    return
  }
  // Gelandet: am Boden, oder fester Block direkt unter den Hufen, oder seit 3 Ticks keine Hoehe mehr verloren.
  const y = Number(pferd.getY())
  const steht = s.letztesY != null && Math.abs(s.letztesY - y) < 0.01
  s.ruhig = steht ? (s.ruhig || 0) + 1 : 0
  s.letztesY = y
  const unten = amBoden || istFest(pferd, Number(pferd.getX()), y - 0.3, Number(pferd.getZ())) || s.ruhig >= 3
  if (!unten) {
    if (z.takt % 2 === 0) sendeBewegung(spieler, pferd, 0, -s.w.sturz, 0)
    return
  }
  hoehe = Math.max(0, s.startY - y)
  schaden = Math.round(Math.min(s.w.max, s.w.grund + hoehe * s.w.jeBlock) * (s.faktor || 1) * 10) / 10
  const ziele = wesenUm(pferd, spieler, Number(pferd.getX()), y + 0.5, Number(pferd.getZ()), s.w.radius, false)
  ziele.forEach(wesen => {
    befehl(pferd, 'damage ' + holeKennung(wesen) + ' ' + schaden + ' ' + (s.w.typ || 'minecraft:mob_attack'))
    stosse(wesen, Number(pferd.getX()), Number(pferd.getZ()), s.w.stoss, 0.6)
  })
  console.info('[Flugpferd] Schmettern: ' + Math.round(hoehe) + ' Bloecke, ' + schaden + ' Schaden, ' + ziele.length + ' Ziele')
  partikel(pferd, 'minecraft:explosion', 0.2, s.w.radius / 2, 0, 6)
  befehl(pferd, 'execute at ' + holeKennung(pferd) + ' run particle minecraft:block{block_state:"minecraft:stone"} ~ ~ ~ ' + (s.w.radius / 2) + ' 0.2 ' + (s.w.radius / 2) + ' 0.2 80 force')
  ton(pferd, 'minecraft:item.mace.smash_ground_heavy', 1, 1)
  meldeHotbar(spieler, 'Schwerer Kern: ' + Math.round(hoehe) + ' Bloecke, ' + (schaden / 2) + ' Herzen, ' + ziele.length + ' getroffen')
  z.schmettern = null
}

// Feind mit dem kleinsten Winkel zur Blickrichtung (hoechstens winkel Grad), freie Sicht, bis laenge Bloecke.
function zielImBlick(spieler, pferd, laenge, winkel) {
  const b = blick(spieler)
  const ax = Number(spieler.getX())
  const ay = augenY(spieler)
  const az = Number(spieler.getZ())
  const grenze = Math.cos(winkel * Math.PI / 180)
  let bestes = null
  let besterWert = grenze
  wesenUm(pferd, spieler, ax, ay, az, laenge, false).forEach(wesen => {
    const tx = Number(wesen.getX()) - ax
    const ty = Number(wesen.getY()) + Number(wesen.getBbHeight()) / 2 - ay
    const tz = Number(wesen.getZ()) - az
    const d = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1
    const wert = (tx * b.x + ty * b.y + tz * b.z) / d
    if (wert > besterWert && freieSicht(pferd, ax, ay, az, tx, ty, tz, d)) {
      bestes = wesen
      besterWert = wert
    }
  })
  return bestes
}

function freieSicht(pferd, ax, ay, az, tx, ty, tz, d) {
  for (let s = 1; s < d - 0.5; s += 0.5) {
    if (istFest(pferd, ax + tx * s / d, ay + ty * s / d, az + tz * s / d)) return false
  }
  return true
}

// Laserlinie von den Augen des Reiters zu einem Punkt.
function laserZu(spieler, pferd, laser, x, y, z) {
  const ax = Number(spieler.getX())
  const ay = augenY(spieler) - 0.3
  const az = Number(spieler.getZ())
  const d = Math.sqrt((x - ax) * (x - ax) + (y - ay) * (y - ay) + (z - az) * (z - az)) || 1
  for (let s = 1.5; s <= d; s += 0.3) {
    befehl(pferd, 'particle ' + laser + ' ' + zahl3(ax + (x - ax) * s / d) + ' ' + zahl3(ay + (y - ay) * s / d) + ' '
      + zahl3(az + (z - az) * s / d) + ' 0 0 0 0 1 force')
  }
}

// Laser (Waechter): dichte Partikellinie in Blickrichtung bis zur ersten Wand.
function laserLinie(spieler, pferd, w) {
  const b = blick(spieler)
  const ax = Number(spieler.getX())
  const ay = augenY(spieler) - 0.3
  const az = Number(spieler.getZ())
  let x = 0
  let y = 0
  let z = 0
  for (let d = 1.5; d <= w.laenge; d += 0.3) {
    x = ax + b.x * d
    y = ay + b.y * d
    z = az + b.z * d
    if (istFest(pferd, x, y, z)) break
    befehl(pferd, 'particle ' + w.laser + ' ' + zahl3(x) + ' ' + zahl3(y) + ' ' + zahl3(z) + ' 0 0 0 0 1 force')
  }
}

// Aktuelle Regenbogenfarbe des Pferds. Das Skript zaehlt sie weiter und schreibt sie in den Kopf
// (custom_data fp_farbe), die Mod zeichnet den Kopf in dieser Farbe. So passen Wolle und Kopf immer.
function regenbogenFarbe(pferd) {
  return REGENBOGEN_FOLGE[pferd.persistentData.getInt('regenbogen_nr') % REGENBOGEN_FOLGE.length]
}

function istRegenbogen(kopf) {
  return kopf != null && !kopf.unbekannt && kopf.w.dinge != null && VARIANTE_ZUFALL.indexOf(varianteId(kopf)) >= 0
    && kopf.w.dinge.some(d => d[0].indexOf('{variante}') >= 0)
}

function naechsteRegenbogenFarbe(pferd) {
  const nr = (pferd.persistentData.getInt('regenbogen_nr') + 1) % REGENBOGEN_FOLGE.length
  pferd.persistentData.putInt('regenbogen_nr', nr)
  befehl(pferd, 'data modify entity ' + holeKennung(pferd) + ' ArmorItems[3].components."minecraft:custom_data".fp_farbe set value "'
    + REGENBOGEN_FOLGE[nr] + '"')
}

// Wirft einen zufaelligen Gegenstand aus der Liste neben dem Pferd ab.
function wirfAb(pferd, dinge, variante) {
  const ding = dinge[Math.floor(Math.random() * dinge.length)]
  let wort = variante || ''
  if (ding[0].indexOf('{variante}') >= 0 && VARIANTE_OHNE_ABWURF.indexOf(wort) >= 0) return
  if (ding[0].indexOf('{variante}') >= 0 && VARIANTE_ZUFALL.indexOf(wort) >= 0) wort = regenbogenFarbe(pferd)
  const id = ding[0].replace('{variante}', wort)
  // Anzahl nach Level und Erz, in Stapeln zu hoechstens 16 (passt fuer alle Gegenstaende).
  let rest = dropsVon(pferd, ding[1])
  let stapel = 0
  while (rest > 0) {
    stapel = Math.min(16, rest)
    befehl(pferd, 'execute at ' + holeKennung(pferd) + ' run summon minecraft:item ~ ~1 ~ {Item:{id:"' + id + '",count:' + stapel + '},PickupDelay:10s}')
    rest -= stapel
  }
}

// Aktiver Skill ueber die Skill-Taste.
function loeseSkillAus(spieler, pferd, z) {
  const kopf = holeKopf(pferd)
  const amBoden = istAmBoden(pferd)
  let w = null
  if (kopf == null) {
    meldeHotbar(spieler, 'Kein Skill: Dieses Pferd traegt keinen Kopf')
    return
  }
  if (kopf.unbekannt) {
    meldeHotbar(spieler, 'Unbekannter Kopf: ' + kopf.schluessel)
    return
  }
  w = kopf.w
  if (AKTIVE_ARTEN.indexOf(kopf.art) < 0) {
    meldeHotbar(spieler, kopf.name + ': kein aktiver Skill')
    return
  }
  if (kopf.art === 'ansturm' && !amBoden) {
    meldeHotbar(spieler, kopf.name + ': Ansturm nur am Boden')
    return
  }
  if (!pauseVorbei(spieler, z, kopf.name)) return
  z.skillAb = z.takt + pauseFuer(pferd, w)
  kampf.faktor = schadenFaktorVon(pferd)
  try {
    fuehreSkillAus(spieler, pferd, z, kopf, w)
  } catch (fehlerSkill) {
    meldeHotbar(spieler, kopf.name + ': Fehler, siehe Log')
    console.error('[Flugpferd] Skill ' + kopf.name + ' fehlgeschlagen: ' + fehlerSkill)
  }
  kampf.faktor = 1
}

function fuehreSkillAus(spieler, pferd, z, kopf, w) {
  if (w.ton) ton(pferd, w.ton, 1, 1)
  if (kopf.art === 'feld') {
    skillFeld(spieler, pferd, w)
  } else if (kopf.art === 'tritt') {
    skillTritt(spieler, pferd, w)
  } else if (kopf.art === 'markieren') {
    skillMarkieren(spieler, pferd, w)
    return
  } else if (kopf.art === 'selbst') {
    skillSelbst(spieler, pferd, w)
  } else if (kopf.art === 'pfeile') {
    skillPfeile(spieler, pferd, w)
  } else if (kopf.art === 'wind') {
    skillWind(spieler, pferd, w)
  } else if (kopf.art === 'fangzaehne') {
    skillFangzaehne(spieler, pferd, w)
  } else if (kopf.art === 'beschwoeren') {
    skillBeschwoeren(spieler, pferd, z, w, kopf)
  } else if (kopf.art === 'tauschen') {
    if (!skillTauschen(spieler, pferd, w)) {
      z.skillAb = z.takt
      return
    }
  } else if (kopf.art === 'grasen') {
    skillGrasen(spieler, pferd, w)
  } else if (kopf.art === 'schmettern') {
    skillSchmettern(spieler, pferd, z, w)
    return
  } else if (kopf.art === 'teleport') {
    if (!skillTeleport(spieler, pferd, w)) z.skillAb = z.takt + 10
  } else if (kopf.art === 'graben') {
    skillGraben(spieler, pferd, w)
  } else if (kopf.art === 'geschoss') {
    if (starteGeschoss(spieler, pferd, z, w) && !w.ton) ton(pferd, 'minecraft:entity.blaze.shoot', 1, 1)
  } else if (kopf.art === 'shulker') {
    if (skillShulker(spieler, pferd, w)) ton(pferd, 'minecraft:entity.shulker.shoot', 1, 1)
    else z.skillAb = z.takt + 10
  } else if (kopf.art === 'spucke') {
    skillSpucke(spieler, pferd, w)
    ton(pferd, 'minecraft:entity.llama.spit', 1, 1)
  } else if (kopf.art === 'explosion') {
    skillSchaden(pferd, w.radius, w.schaden, 'minecraft:explosion')
    partikel(pferd, w.radius >= 7 ? 'minecraft:explosion_emitter' : 'minecraft:explosion', 0.5, w.radius / 3, 0, w.radius >= 7 ? 3 : 8)
    ton(pferd, 'minecraft:entity.generic.explode', 1, 1)
  } else if (kopf.art === 'strahl') {
    skillStrahl(spieler, pferd, w)
    if (w.dauer) {
      z.kanal = { w: w, bis: z.takt + w.dauer, naechster: z.takt + (w.takt || 4) }
      ton(pferd, 'minecraft:entity.ender_dragon.growl', 1, 1)
    } else {
      ton(pferd, 'minecraft:entity.blaze.shoot', 1, 1)
    }
  } else if (kopf.art === 'naechster') {
    skillNaechster(spieler, pferd, w)
    ton(pferd, 'minecraft:entity.shulker.shoot', 1, 1)
  } else if (kopf.art === 'dash' || kopf.art === 'ansturm') {
    try {
      if (!sendeSchub(spieler, pferd, w.tempo)) return
    } catch (fehlerSchub) {
      console.error('[Flugpferd] Schub fehlgeschlagen: ' + fehlerSchub)
      return
    }
    z.spurBis = z.takt + EFFEKT_DASH_SPUR_TICKS
    if (kopf.art === 'ansturm') {
      z.ansturmBis = z.takt + (w.dauer || 15)
      z.ansturmKopf = w
      z.ansturmFaktor = kampf.faktor
      partikel(pferd, EFFEKT_DASH_STOSS, 0.8, 0.5, 0.08, 20)
      ton(pferd, 'minecraft:entity.goat.prepare_ram', 1, 1)
    } else {
      zeigeDashEffekt(pferd)
    }
  } else if (kopf.art === 'abwurf') {
    wirfAb(pferd, w.dinge, varianteId(kopf))
    ton(pferd, 'minecraft:entity.chicken.egg', 1, 1)
  } else if (kopf.art === 'koeder') {
    skillKoeder(spieler, pferd, z, w)
  } else if (kopf.art === 'groesse') {
    skillGroesse(spieler, pferd, w)
    return
  } else if (kopf.art === 'garten') {
    skillGarten(spieler, pferd, z, w)
  }
  if (w.unangreifbar) macheUnangreifbar(spieler, pferd, w.unangreifbar)
  if (w.aufbaeumen && istAmBoden(pferd)) {
    baeumeAuf(pferd)
    z.aufbaeumBis = z.takt + 12
  }
  if (w.hinlegen && istAmBoden(pferd) && setzeHaltung(pferd, true)) z.liegt = true
  meldeHotbar(spieler, kopf.name)
}

// Feueratem: feuert nach dem Ausloesen noch dauer Ticks lang weiter.
function pruefeKanal(spieler, pferd, z) {
  const k = z.kanal
  if (z.takt >= k.bis) {
    z.kanal = null
    return
  }
  if (z.takt < k.naechster) return
  k.naechster = z.takt + (k.w.takt || 4)
  kampf.faktor = schadenFaktorVon(pferd)
  skillStrahl(spieler, pferd, k.w)
  kampf.faktor = 1
  if (z.takt % 12 === 0) ton(pferd, 'minecraft:entity.ender_dragon.shoot', 0.8, 1)
}

// Aufladen (Waechter, Waerter): Halten laedt, Loslassen feuert.
function pruefeLaden(spieler, pferd, z, kopf, tasten) {
  const w = kopf.w
  let ziel = null
  let anteil = 0
  let wert = null
  if (tasten.halten) {
    if (z.laden === 0) {
      if (z.takt < z.skillAb) {
        if (z.takt % 10 === 0) meldeHotbar(spieler, kopf.name + ' bereit in ' + Math.ceil((z.skillAb - z.takt) / 20) + ' s')
        return
      }
      ton(pferd, w.ton || 'minecraft:entity.guardian.attack', 1, 1)
    }
    z.laden = Math.min(w.ladeMax, z.laden + 1)
    if (z.takt % 5 === 0) {
      meldeHotbar(spieler, kopf.name + ': laedt ' + Math.round(z.laden / w.ladeMax * 100) + ' %')
      partikel(pferd, w.partikel || 'minecraft:enchant', 1.6, 0.6, 0.02, 6)
      if (w.zielLaser && EFFEKTE) laserLinie(spieler, pferd, { laenge: w.laenge, laser: w.zielLaser })
    }
    return
  }
  if (z.laden === 0) return
  if (z.laden < w.ladeMin) {
    meldeHotbar(spieler, kopf.name + ': zu kurz geladen')
    z.laden = 0
    return
  }
  anteil = (z.laden - w.ladeMin) / Math.max(1, w.ladeMax - w.ladeMin)
  wert = { laenge: w.laenge, breite: w.breite, weiter: w.weiter, typ: w.typ, partikel: w.partikel, effekt: w.effekt,
           feuer: w.feuer, knall: w.knall, laser: w.laser, schaden: Math.round(w.schadenMin + (w.schadenMax - w.schadenMin) * anteil) }
  z.laden = 0
  z.skillAb = z.takt + pauseFuer(pferd, w)
  kampf.faktor = schadenFaktorVon(pferd)
  try {
    // Sicher treffen: Feind im Blickkegel (w.zielWinkel Grad) mit freier Sicht wird direkt getroffen.
    ziel = zielImBlick(spieler, pferd, w.laenge, w.zielWinkel || 12)
    if (ziel != null) {
      wirkeAuf(pferd, ziel, wert)
      if (EFFEKTE && w.laser) laserZu(spieler, pferd, w.laser, Number(ziel.getX()), Number(ziel.getY()) + Number(ziel.getBbHeight()) / 2,
        Number(ziel.getZ()))
    } else {
      skillStrahl(spieler, pferd, wert)
    }
  } catch (fehlerLaden) {
    console.error('[Flugpferd] Skill ' + kopf.name + ' fehlgeschlagen: ' + fehlerLaden)
  }
  ton(pferd, kopf.schluessel.indexOf('Warden') >= 0 ? 'minecraft:entity.warden.sonic_boom' : 'minecraft:entity.guardian.attack', 1, 1.4)
  meldeHotbar(spieler, kopf.name + ': ' + (sch(wert.schaden) / 2) + ' Herzen')
  kampf.faktor = 1
}

// Ansturm (Ziege): Schaden und Rueckstoss an allem vor dem Pferd.
function ansturmTreffer(spieler, pferd, w) {
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  const stoss = w.stoss || 1.5
  const mx = b.x / laenge * stoss
  const mz = b.z / laenge * stoss
  skillSchadenKasten(pferd, BERUEHRUNG_RAND, w.schaden || 6, 'minecraft:mob_attack')
  skillKasten(pferd, BERUEHRUNG_RAND, 'data merge entity @s {Motion:[' + zahl3(mx) + 'd,0.6d,' + zahl3(mz) + 'd]}')
  if (EFFEKTE) befehl(pferd, 'execute at ' + holeKennung(pferd) + ' if entity @e[distance=..2.5,' + zielFilter() + '] run playsound minecraft:entity.goat.ram_impact neutral @a[distance=..24] ~ ~ ~ 1 1')
}

// Lichtblock am Pferd (Leuchttintenfisch), wandert mit.
function setzeLicht(pferd, z, staerke) {
  const ort = Math.floor(Number(pferd.getX())) + ' ' + Math.floor(Number(pferd.getY()) + 1) + ' ' + Math.floor(Number(pferd.getZ()))
  if (z.licht === ort) return
  if (z.licht != null) loescheLicht(pferd, z)
  befehl(pferd, 'execute if block ' + ort + ' minecraft:air run setblock ' + ort + ' minecraft:light[level=' + staerke + ']')
  befehl(pferd, 'execute if block ' + ort + ' minecraft:cave_air run setblock ' + ort + ' minecraft:light[level=' + staerke + ']')
  z.licht = ort
}

function loescheLicht(pferd, z) {
  befehl(pferd, 'execute if block ' + z.licht + ' minecraft:light run setblock ' + z.licht + ' minecraft:air')
  z.licht = null
}

// --- passive Skills, Hilfen --------------------------------------------

// true: Creeper fliehen ueber die Mod (ab 1.8.0), false: das Skript stoesst sie weg.
const SCHRECK_MIT_MOD = true

// Schreck (Katze): Creeper in der Naehe hoeren auf zu zischen und fliehen.
function schrecke(spieler, pferd, w) {
  const r = w.radius
  let liste = null
  let wesen = null
  let dx = 0
  let dz = 0
  let laenge = 0
  ladeGeschossZugriff()
  if (geschossZugriff.kaputt) return
  liste = pferd.getLevel().getEntitiesOfClass(geschossZugriff.lebewesen, new geschossZugriff.aabb(
    pferd.getX() - r, pferd.getY() - r, pferd.getZ() - r, pferd.getX() + r, pferd.getY() + r, pferd.getZ() + r))
  for (let i = 0; i < liste.size(); i++) {
    wesen = liste.get(i)
    if (w.arten.indexOf(String(wesen.type)) < 0) continue
    dx = wesen.getX() - pferd.getX()
    dz = wesen.getZ() - pferd.getZ()
    laenge = Math.sqrt(dx * dx + dz * dz) || 1
    try {
      // Fliehen uebernimmt die Mod (ab 1.8.0). Das Skript stoppt nur das Zischen.
      if (typeof wesen.setSwellDir === 'function') wesen.setSwellDir(-1)
      if (!SCHRECK_MIT_MOD) {
        wesen.push(dx / laenge * 0.8, 0.15, dz / laenge * 0.8)
        wesen.hurtMarked = true
      }
    } catch (fehlerSchreck) {
      console.error('[Flugpferd] Schreck fehlgeschlagen: ' + fehlerSchreck)
    }
  }
}

// Tarnung (Guerteltier): unsichtbar, solange das Pferd steht.
function tarne(spieler, pferd, z) {
  const steht = z.takt > z.bewegtBis + 10
  if (steht) {
    befehl(pferd, 'effect give ' + holeKennung(pferd) + ' minecraft:invisibility 2 0 true')
    befehl(pferd, 'effect give ' + holeKennung(spieler) + ' minecraft:invisibility 2 0 true')
    z.getarnt = true
  } else if (z.getarnt) {
    enttarne(spieler, pferd, z)
  }
}

function enttarne(spieler, pferd, z) {
  befehl(pferd, 'effect clear ' + holeKennung(pferd) + ' minecraft:invisibility')
  befehl(pferd, 'effect clear ' + holeKennung(spieler) + ' minecraft:invisibility')
  z.getarnt = false
}

// Klettern (Spinne): laeuft das Pferd gegen eine Wand, geht es nach oben.
// true: Klettern und Schwimmen rechnet die Mod (ab 1.10.0) beim Spieler, das Skript gibt nur Delfinsgunst.
const KOERPER_MIT_MOD = true

function klettere(spieler, pferd) {
  if (KOERPER_MIT_MOD) return
  const b = blick(spieler)
  const laenge = Math.sqrt(b.x * b.x + b.z * b.z) || 1
  if (pferd.horizontalCollision != true) return
  sendeBewegung(spieler, pferd, b.x / laenge * 0.1, 0.35, b.z / laenge * 0.1)
}

// Schwimmen (Delfin): im Wasser treibt das Pferd nach oben, dazu Delfinsgunst.
const MOD_SCHWIMMEN = 'flugpferd:schwimmen'
function schwimme(spieler, pferd, z) {
  let unten = false
  if (!istImWasser(pferd)) {
    if (z.schwimmt) beendeSchwimmen(pferd, z)
    return
  }
  try {
    unten = pferd.isUnderWater() == true
  } catch (fehlerWasser) {
    unten = false
  }
  if (z.takt % PASSIV_TAKT === 0) befehl(pferd, 'effect give ' + holeKennung(pferd) + ' minecraft:dolphins_grace 3 0 true')
  if (KOERPER_MIT_MOD) {
    if (z.schwimmt) beendeSchwimmen(pferd, z)
    return
  }
  // Springen aus dem Wasser: Taste Steigen (oder Springen ohne Mod) an der Oberflaeche.
  if (!unten && z.takt >= z.wasserSprungAb && ((z.tasten != null && z.tasten.hoch) || istAufgebaeumt(pferd))) {
    z.wasserSprungAb = z.takt + 15
    sendeBewegung(spieler, pferd, 0, 0.75, 0)
  }
  if (z.schwimmt === (unten ? 'hoch' : 'oben')) return
  z.schwimmt = unten ? 'hoch' : 'oben'
  setzeFlugModifier(pferd, ATTR_SCHWERKRAFT, MOD_SCHWIMMEN, unten ? -0.12 : -0.08, 'add_value')
}

function beendeSchwimmen(pferd, z) {
  z.schwimmt = null
  entferneFlugModifier(pferd, ATTR_SCHWERKRAFT, MOD_SCHWIMMEN)
}

// Fell (Pferdekopf): Fellfarbe nach dem Kopf, die alte wird im Pferd gemerkt.
function fellVariante(pferd) {
  try {
    return Number(pferd.getNbt().getInt('Variant'))
  } catch (fehlerFell) {
    return -1
  }
}

// Variant-Wert aus dem Variantenwort, z. B. white_field_black = Farbe schwarz + Zeichnung weisses Feld.
// Ohne Zeichnung im Wort bleibt die Zeichnung des Pferds (zeichnung -1).
function fellAusWort(wort) {
  let zeichnung = -1
  let rest = wort
  Object.keys(FELLZEICHNUNGEN).forEach(k => {
    if (rest.indexOf(k + '_') === 0) {
      zeichnung = FELLZEICHNUNGEN[k]
      rest = rest.substring(k.length + 1)
    }
  })
  const farbe = FELLFARBEN[rest]
  if (farbe == null) return null
  return { farbe: farbe, zeichnung: zeichnung }
}

function setzeFell(pferd, kopf) {
  const fell = fellAusWort(varianteId(kopf))
  const daten = pferd.persistentData
  const alt = fellVariante(pferd)
  if (fell == null || alt < 0) return
  if (!daten.contains('fell_alt')) daten.putInt('fell_alt', alt)
  const neu = (fell.zeichnung >= 0 ? fell.zeichnung * 256 : (alt & ~255)) | fell.farbe
  if (alt === neu) return
  befehl(pferd, 'data merge entity ' + holeKennung(pferd) + ' {Variant:' + neu + '}')
}

function stelleFellZurueck(pferd) {
  const daten = pferd.persistentData
  if (!daten.contains('fell_alt')) return
  befehl(pferd, 'data merge entity ' + holeKennung(pferd) + ' {Variant:' + daten.getInt('fell_alt') + '}')
  daten.remove('fell_alt')
}

// --- Pferde ohne Reiter (Licht, Wache) ---------------------------------
//  Pferde mit Leucht- oder Wachkopf werden gemerkt und auch ohne Reiter
//  versorgt: Das Licht wandert mit, der Wolf beisst Feinde.

const beobachtet = {}
// true: Das Pferd jagt Feinde selbst (KI aus der Mod ab 1.8.0), false: Biss-Zone aus dem Skript.
const WACHE_MIT_MOD = true

function beobachte(pferd) {
  const kennung = holeKennung(pferd)
  if (beobachtet[kennung] == null) beobachtet[kennung] = { pferd: pferd, licht: null, takt: 0 }
  else beobachtet[kennung].pferd = pferd
}

function pflegeBeobachtete() {
  Object.keys(beobachtet).forEach(kennung => {
    const e = beobachtet[kennung]
    const pferd = e.pferd
    let kopf = null
    e.takt += 2
    try {
      if (pferd.isRemoved() || !pferd.isAlive()) {
        if (e.licht != null) loescheLicht(pferd, e)
        delete beobachtet[kennung]
        return
      }
      kopf = holeKopf(pferd)
      if (kopf == null || (kopf.art !== 'licht' && kopf.art !== 'wache' && !istRegenbogen(kopf) && !kopf.w.dauerhaft)) {
        if (e.licht != null) loescheLicht(pferd, e)
        delete beobachtet[kennung]
        return
      }
      if (kopf.art === 'licht') setzeLicht(pferd, e, kopf.w.staerke)
      if (istRegenbogen(kopf) && e.takt % REGENBOGEN_TAKT === 0) naechsteRegenbogenFarbe(pferd)
      if (kopf.w.dauerhaft && e.takt % PASSIV_TAKT === 0) {
        kopf.w.effekte.forEach(ef => befehl(pferd, 'effect give ' + kennung + ' ' + ef.split(' ')[0] + ' 5 ' + ef.split(' ')[1] + ' true'))
      }
      if (kopf.art === 'wache' && !WACHE_MIT_MOD && !pferd.isVehicle() && e.takt % kopf.w.takt === 0) wacheBeisst(pferd, kopf.w)
    } catch (fehlerBeobachten) {
      console.error('[Flugpferd] Pferd ohne Reiter: ' + fehlerBeobachten)
      delete beobachtet[kennung]
    }
  })
}

function wacheBeisst(pferd, w) {
  const ziel = naechstesZiel(pferd, pferd, w.reichweite, true)
  if (ziel == null) return
  befehl(pferd, 'damage ' + holeKennung(ziel) + ' ' + w.schaden + ' minecraft:mob_attack by ' + holeKennung(pferd))
  befehl(pferd, 'execute at ' + holeKennung(ziel) + ' run particle minecraft:crit ~ ~1 ~ 0.3 0.4 0.3 0.1 10 force')
  ton(pferd, 'minecraft:entity.wolf.growl', 1, 1)
}

try {
  ServerEvents.tick(event => {
    try {
      if (event.server.getTickCount() % 2 === 0) pflegeBeobachtete()
    } catch (fehlerTick) {
      console.error('[Flugpferd] Fehler im Server-Tick: ' + fehlerTick)
    }
  })
} catch (fehlerTickAnmelden) {
  console.error('[Flugpferd] Server-Tick nicht verfuegbar, Licht und Wache nur beim Reiten: ' + fehlerTickAnmelden)
}

// --- passive Skills ---------------------------------------------------

function setzeKopfRuestung(pferd, wert) {
  const server = pferd.getServer()
  if (server == null) return
  setzeDauerwert(server, holeKennung(pferd), 'minecraft:generic.armor', 'flugpferd:kopf_ruestung', wert, 'add_value')
}

// Passive Skills, jeden Tick waehrend des Ritts.
function pruefePassivSkill(spieler, pferd, z) {
  const kopf = holeKopf(pferd)
  const art = kopf == null ? '' : kopf.art
  const w = kopf == null ? {} : kopf.w
  const ziel = holeKennung(pferd)
  const ruestung = art === 'ruestung' ? w.wert : 0
  const tempo = art === 'tempo' && (!w.nurBoden || istAmBoden(pferd)) ? w.prozent / 100 : 0
  if (z.waagerecht >= BERUEHRUNG_MIN_TEMPO) z.bewegtBis = z.takt + BERUEHRUNG_NACHLAUF

  // Ruestung nur bei Aenderung setzen.
  if (z.kopfRuestung !== ruestung) {
    z.kopfRuestung = ruestung
    setzeKopfRuestung(pferd, ruestung)
  }
  if (z.kopfTempo !== tempo) {
    z.kopfTempo = tempo
    setzeFlugModifier(pferd, ATTR_TEMPO, 'flugpferd:kopf_tempo', tempo, 'add_multiplied_total')
    if (tempo === 0) entferneFlugModifier(pferd, ATTR_TEMPO, 'flugpferd:kopf_tempo')
  }
  if (art !== 'tarnung' && z.getarnt) enttarne(spieler, pferd, z)
  if (art !== 'schwimmen' && z.schwimmt) beendeSchwimmen(pferd, z)
  if (art !== 'fell') stelleFellZurueck(pferd)
  if (z.aufbaeumBis && z.takt >= z.aufbaeumBis) {
    z.aufbaeumBis = 0
    try {
      pferd.setStanding(false)
    } catch (fehlerStehen) {
      console.error('[Flugpferd] Aufbaeumen beenden fehlgeschlagen: ' + fehlerStehen)
    }
  }
  // Liegendes Pferd steht auf, sobald es sich bewegt oder abhebt.
  if (z.liegt && (z.waagerecht >= 0.05 || !istAmBoden(pferd))) {
    setzeHaltung(pferd, false)
    z.liegt = false
  }
  if (kopf == null || kopf.unbekannt) return

  if (art === 'beruehrung' && z.takt % BERUEHRUNG_TAKT === 0 && z.takt < z.bewegtBis) {
    skillSchadenKasten(pferd, BERUEHRUNG_RAND, w.schaden, 'minecraft:generic')
  }
  if (z.takt < z.ansturmBis && z.takt % 2 === 0 && z.ansturmKopf != null) {
    kampf.faktor = z.ansturmFaktor || 1
    ansturmTreffer(spieler, pferd, z.ansturmKopf)
    kampf.faktor = 1
  }
  if (z.kanal != null) pruefeKanal(spieler, pferd, z)
  if (art === 'tropfen' && z.takt % w.takt === 0 && z.takt > 0) wirfAb(pferd, w.dinge, varianteId(kopf))
  if (art === 'frost' && z.takt % 2 === 0) {
    befehl(pferd, 'execute at ' + ziel + ' run fill ~-' + w.radius + ' ~-1 ~-' + w.radius + ' ~' + w.radius + ' ~-1 ~' + w.radius
      + ' minecraft:frosted_ice replace minecraft:water[level=0]')
    // Schneespur: eine Schneeschicht auf festem Boden unter den Hufen (nur am Boden).
    if (w.schnee && istAmBoden(pferd)) {
      befehl(pferd, 'execute at ' + ziel + ' if block ~ ~ ~ minecraft:air unless block ~ ~-1 ~ #minecraft:snow_layer_cannot_survive_on'
        + ' unless block ~ ~-1 ~ minecraft:air unless block ~ ~-1 ~ minecraft:water run setblock ~ ~ ~ minecraft:snow')
    }
  }
  if (art === 'klettern' && z.takt % 2 === 0) klettere(spieler, pferd)
  if (art === 'schwimmen') schwimme(spieler, pferd, z)
  if (art === 'sammeln' && z.takt % 5 === 0) {
    befehl(pferd, 'execute at ' + holeKennung(spieler) + ' run tp @e[type=minecraft:item,distance=..' + w.radius + '] ' + holeKennung(spieler))
    befehl(pferd, 'execute at ' + holeKennung(spieler) + ' run tp @e[type=minecraft:experience_orb,distance=..' + w.radius + '] ' + holeKennung(spieler))
  }
  if (art === 'tarnung' && z.takt % 10 === 0) tarne(spieler, pferd, z)
  if (art === 'rueckstoss' && z.takt % 10 === 0) {
    wesenUm(pferd, spieler, Number(pferd.getX()), Number(pferd.getY()) + 0.8, Number(pferd.getZ()), w.radius, true).forEach(wesen => {
      stosse(wesen, Number(spieler.getX()), Number(spieler.getZ()), w.stoss, w.hoch || 0.3)
      if (w.schaden) befehl(pferd, 'damage ' + holeKennung(wesen) + ' ' + w.schaden + ' minecraft:mob_attack')
    })
  }
  if (art === 'licht' || art === 'wache' || istRegenbogen(kopf) || w.dauerhaft) beobachte(pferd)
  if (z.takt % PASSIV_TAKT !== 0) return

  // Zusaetzliche Dauereffekte (auch bei aktiven Koepfen): passiv: ['id stufe'], passivReiter
  if (w.passiv) {
    w.passiv.forEach(e => {
      const t = e.split(' ')
      befehl(pferd, 'effect give ' + ziel + ' ' + t[0] + ' ' + (t[2] || 3) + ' ' + t[1] + ' true')
      if (w.passivReiter) befehl(pferd, 'effect give ' + holeKennung(spieler) + ' ' + t[0] + ' ' + (t[2] || 3) + ' ' + t[1] + ' true')
    })
  }
  if (art === 'effekt') {
    w.effekte.forEach(e => {
      const t = e.split(' ')
      befehl(pferd, 'effect give ' + ziel + ' ' + t[0] + ' 3 ' + t[1] + ' true')
      if (w.reiter) befehl(pferd, 'effect give ' + holeKennung(spieler) + ' ' + t[0] + ' 3 ' + t[1] + ' true')
    })
  } else if (art === 'schreck') {
    schrecke(spieler, pferd, w)
  } else if (art === 'fell') {
    setzeFell(pferd, kopf)
  }
}

// Erfahrungsfaktor durch den Kopf (Hexe).
function kopfErfahrung(pferd) {
  const kopf = holeKopf(pferd)
  if (kopf != null && kopf.art === 'erfahrung') return kopf.w.faktor
  return 1
}

// Rechtsklick mit Eimer auf ein Pferd mit melkbarem Kopf. true, wenn verbraucht.
function behandleMelken(spieler, pferd, item, itemId) {
  const kopf = holeKopf(pferd)
  if (itemId !== 'minecraft:bucket' || kopf == null || kopf.art !== 'melkbar') return false
  const name = String(spieler.getName().getString())
  if (spieler.isCreative()) {
    befehl(pferd, 'give ' + name + ' minecraft:milk_bucket 1')
  } else if (item.count <= 1) {
    befehl(pferd, 'item replace entity ' + name + ' weapon.mainhand with minecraft:milk_bucket')
  } else {
    item.count--
    befehl(pferd, 'give ' + name + ' minecraft:milk_bucket 1')
  }
  ton(pferd, 'minecraft:entity.cow.milk', 1, 1)
  return true
}


// ------------------------- RECHTSKLICK AUF PFERD ---------------------

ItemEvents.entityInteracted(event => {
  const pferd = event.target
  if (!istZuchtpferd(pferd)) return

  const spieler = event.player
  const item = event.item
  const itemId = String(item.id)
  const daten = pferd.persistentData

  // Bei jedem Kontakt pruefen, ob die Werte noch zu Level und Gen passen.
  gleicheWerteAb(pferd)

  beobachteWennNoetig(pferd)

  // Melken (Kopf Kuh).
  if (behandleMelken(spieler, pferd, item, itemId)) {
    event.cancel()
    return
  }

  // Erze (Mod): Werte dauerhaft steigern.
  if (fuettereErz(spieler, pferd, item, itemId)) {
    event.cancel()
    return
  }

  // Spezialfutter: merkt sich das Pferd bis zur naechsten Paarung.
  if (itemId === FUTTER_ITEM) {
    if (daten.getBoolean('flug_futter')) {
      melde(spieler, '[Flugpferd] Dieses Pferd ist schon gefuettert.')
    } else {
      daten.putBoolean('flug_futter', true)
      if (!spieler.isCreative()) item.count--
      melde(spieler, '[Flugpferd] Gefuettert. Das naechste Fohlen bekommt ' + FUTTER_BONUS + ' Level extra.')
    }
    event.cancel()
  }
})


// ------------------------- ERZE ---------------------------------------

// Rechtsklick mit einem Erz-Gegenstand. true, wenn es ein Erz war (dann kein Aufsitzen).
function fuettereErz(spieler, pferd, item, itemId) {
  if (itemId.indexOf(ERZ_NAMENSRAUM) !== 0) return false
  const rest = itemId.substring(ERZ_NAMENSRAUM.length)
  let form = -1
  let name = ''
  for (let i = 0; i < ERZ_FORMEN.length; i++) {
    if (rest.length > ERZ_FORMEN[i].length && rest.substring(rest.length - ERZ_FORMEN[i].length) === ERZ_FORMEN[i]) {
      form = i
      name = rest.substring(0, rest.length - ERZ_FORMEN[i].length)
    }
  }
  const erz = form >= 0 ? ERZE[name] : null
  if (erz == null) return false
  const text = wendeErzAn(spieler, pferd, erz, form)
  if (text == null) return true
  if (!spieler.isCreative()) item.count--
  ton(pferd, 'minecraft:entity.horse.eat', 1, 1)
  partikel(pferd, 'minecraft:happy_villager', 1.5, 0.6, 0, 8)
  meldeHotbar(spieler, erz.name + ': ' + text)
  speichereAnzeige(pferd)
  return true
}

function plusDouble(pferd, schluessel, wert) {
  const neu = erzWert(pferd, schluessel) + wert
  pferd.persistentData.putDouble(schluessel, neu)
  return neu
}

function prozent(wert) {
  return (Math.round(wert * 1000) / 10) + ' %'
}

// Wendet eine Portion Erz an. Text fuer die Hotbar, oder null, wenn nichts mehr geht (Gegenstand bleibt).
function wendeErzAn(spieler, pferd, erz, form) {
  const wert = erz.werte[form]
  const daten = pferd.persistentData
  const level = holeLevel(pferd)
  const max = levelMaxFuer(holeGen(pferd))
  let neu = 0
  if (erz.stat === 'leben') {
    neu = plusDouble(pferd, 'erz_leben', wert)
    wendeWerteAn(pferd)
    return '+' + wert + ' Leben (Erz gesamt +' + (Math.round(neu * 100) / 100) + ')'
  }
  if (erz.stat === 'sprung') {
    neu = plusDouble(pferd, 'erz_sprung', wert)
    wendeWerteAn(pferd)
    return '+' + wert + ' Bloecke Sprung (Erz gesamt +' + (Math.round(neu * 100) / 100) + ')'
  }
  if (erz.stat === 'level' || erz.stat === 'xp') {
    if (level >= max) {
      meldeHotbar(spieler, erz.name + ': Hoechstlevel ' + max + ' erreicht')
      return null
    }
    neu = erz.stat === 'xp' ? wert : Math.max(1, Math.round((LEVEL_SCHWELLEN[level] - LEVEL_SCHWELLEN[level - 1]) * wert))
    gibErfahrung(spieler, pferd, neu)
    return '+' + neu + ' Punkte'
  }
  if (erz.stat === 'schaden') {
    if (erzWert(pferd, 'erz_schaden') >= SCHADEN_ERZ_MAX - 1e-9) {
      meldeHotbar(spieler, erz.name + ': Schaden-Bonus voll (+' + prozent(SCHADEN_ERZ_MAX) + ')')
      return null
    }
    neu = Math.min(SCHADEN_ERZ_MAX, erzWert(pferd, 'erz_schaden') + wert)
    daten.putDouble('erz_schaden', neu)
    return 'Schaden +' + prozent(neu) + ' durch Erz'
  }
  if (erz.stat === 'cdr') {
    if (erzWert(pferd, 'erz_cdr') >= CDR_GESAMT_MAX - CDR_LEVEL_MAX - 1e-9) {
      meldeHotbar(spieler, erz.name + ': Abklingzeit-Bonus voll')
      return null
    }
    neu = Math.min(CDR_GESAMT_MAX - CDR_LEVEL_MAX, erzWert(pferd, 'erz_cdr') + wert)
    daten.putDouble('erz_cdr', neu)
    return 'Abklingzeit -' + prozent(cdrVon(pferd)) + ' gesamt'
  }
  if (erz.stat === 'drops') {
    if (daten.getInt('erz_drops') >= DROPS_GESAMT_MAX - DROPS_LEVEL_MAX) {
      meldeHotbar(spieler, erz.name + ': Abwurf-Bonus voll')
      return null
    }
    if (form === 0) {
      daten.putInt('erz_drop_nuggets', daten.getInt('erz_drop_nuggets') + 1)
      if (daten.getInt('erz_drop_nuggets') >= 10) {
        daten.putInt('erz_drop_nuggets', 0)
        daten.putInt('erz_drops', daten.getInt('erz_drops') + 1)
      }
    } else {
      daten.putInt('erz_drops', Math.min(DROPS_GESAMT_MAX - DROPS_LEVEL_MAX, daten.getInt('erz_drops') + wert))
    }
    return 'Abwurf +' + daten.getInt('erz_drops') + (daten.getInt('erz_drop_nuggets') > 0 ? ', ' + (daten.getInt('erz_drop_nuggets') * 10) + ' % Chance auf 1 mehr' : '')
  }
  return null
}

// ------------------------- ZUCHT -------------------------------------

const $BabyEntitySpawnEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.BabyEntitySpawnEvent')

function behandleGeburt(event) {
  const fohlen = event.getChild()
  if (!istZuchtpferd(fohlen)) return

  const elternA = event.getParentA()
  const elternB = event.getParentB()
  if (!istZuchtpferd(elternA) || !istZuchtpferd(elternB)) return

  const levelA = holeLevel(elternA)
  const levelB = holeLevel(elternB)
  const futterA = elternA.persistentData.getBoolean('flug_futter')
  const futterB = elternB.persistentData.getBoolean('flug_futter')

  const genA = holeGen(elternA)
  const genB = holeGen(elternB)

  const kindGen = berechneKindGen(genA, genB, Math.random(), Math.random())
  const kindLevel = Math.min(berechneKindLevel(levelA, levelB, futterA, futterB, Math.random()), levelMaxFuer(kindGen))
  fohlen.persistentData.putInt('pferd_xp', LEVEL_SCHWELLEN[kindLevel - 1])
  setzeGen(fohlen, kindGen)

  // Grundwerte aus den Grundwerten der Eltern, ohne deren Level-Bonus.
  const grundwerte = vererbeGrundwerte(elternA, elternB, fohlen)
  if (grundwerte == null) console.error('[Flugpferd] Grundwerte des Fohlens nicht neu berechnet, Vanilla-Werte bleiben')

  // Futter ist mit dieser Paarung verbraucht.
  elternA.persistentData.putBoolean('flug_futter', false)
  elternB.persistentData.putBoolean('flug_futter', false)

  // Das Fohlen ist in diesem Moment noch nicht in der Welt.
  // Seine Werte werden deshalb einen Tick spaeter gesetzt.
  const server = elternA.getServer()
  if (server != null) {
    server.scheduleInTicks(1, () => {
      try {
        wendeWerteAn(fohlen)
      } catch (fehler) {
        console.error('[Flugpferd] Fehler beim Fohlen: ' + fehler)
      }
      // Volle Gesundheit nach den neuen Grundwerten und dem Level-Bonus.
      try {
        fohlen.setHealth(fohlen.getMaxHealth())
      } catch (fehlerLeben) {
        console.error('[Flugpferd] Gesundheit des Fohlens nicht gesetzt: ' + fehlerLeben)
      }
    })
  }

  // Das Gen wird nur genannt, wenn ein Elternteil es traegt.
  let text = '[Flugpferd] Fohlen geboren: Level ' + kindLevel + ' (' + werteFuer(kindLevel, kindGen).name
    + '), Eltern Level ' + levelA + ' und ' + levelB
  if (genA > 0 || genB > 0) {
    text += '. ' + genText(kindGen) + ', Eltern ' + genA + ' und ' + genB + ' Kopien'
  }
  melde(event.getCausedByPlayer(), text)
  console.info(text)
}

// WICHTIG: Ein Fehler in einem NativeEvents-Ereignis laesst den Server
// abstuerzen. Deshalb wird hier jeder Fehler abgefangen und nur ins Log
// geschrieben. Das gilt auch fuer den Fallschaden weiter unten.
NativeEvents.onEvent($BabyEntitySpawnEvent, event => {
  try {
    behandleGeburt(event)
  } catch (fehler) {
    console.error('[Flugpferd] Fehler bei der Zucht: ' + fehler)
  }
})


// ------------------------- FALLSCHADEN -------------------------------

const $LivingIncomingDamageEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent')

// Erkennt Fallschaden am Namen der Schadensquelle: "DamageSource (fall)".
function istFallschaden(quelle) {
  return String(quelle).indexOf('(fall)') >= 0
}

function behandleSchaden(event) {
  if (!istFallschaden(event.getSource())) {
    behandleTreffer(event)
    return
  }

  // Betroffen ist entweder das Pferd selbst oder sein Reiter.
  const opfer = event.getEntity()
  const reittier = opfer.getVehicle()
  let pferd = null
  if (istZuchtpferd(opfer)) {
    pferd = opfer
  } else if (istZuchtpferd(reittier)) {
    pferd = reittier
  }
  if (pferd == null) return

  if (werteFuer(holeLevel(pferd), holeGen(pferd)).fallschutz) {
    event.setCanceled(true)
  }
}

// Nach einem Treffer (Kaninchen, Zombifizierter Piglin): Effekt fuer Reiter und Pferd.
function behandleTreffer(event) {
  const opfer = event.getEntity()
  const reittier = opfer.getVehicle()
  const pferd = istZuchtpferd(opfer) ? opfer : (istZuchtpferd(reittier) ? reittier : null)
  let kopf = null
  if (pferd == null) return
  kopf = holeKopf(pferd)
  if (kopf == null || kopf.art !== 'nachtreffer') return
  befehl(pferd, 'effect give ' + holeKennung(pferd) + ' ' + kopf.w.effekt)
  befehl(pferd, 'execute as ' + holeKennung(pferd) + ' on passengers run effect give @s ' + kopf.w.effekt)
}

NativeEvents.onEvent($LivingIncomingDamageEvent, event => {
  try {
    behandleSchaden(event)
  } catch (fehler) {
    console.error('[Flugpferd] Fehler beim Fallschaden: ' + fehler)
  }
})


// ------------------------- GLEITEN UND FLIEGEN -----------------------
//  Laeuft einmal pro Tick fuer jeden Spieler. Sitzt der Spieler auf einem
//  Gleiter oder Flieger und ist das Pferd in der Luft, wird dessen
//  Schwerkraft laufend nachgestellt. Diese Werte gelten nur waehrend des
//  Ritts und werden nicht gespeichert.

const ATTR_SCHWERKRAFT = 'minecraft:generic.gravity'
const ATTR_TEMPO = 'minecraft:generic.movement_speed'
const MOD_FLUG_G = 'flugpferd:flug_g'
const MOD_FLUG_TEMPO = 'flugpferd:flug_tempo'
const ATTR_SPRUNG = 'minecraft:generic.jump_strength'
const MOD_SPRUNGSPERRE = 'flugpferd:sprungsperre'
const SPRUNGSPERRE_TICKS = 6
const NORMALE_SCHWERKRAFT = 0.08

// weg: 0 = noch offen, 1 = Werte direkt setzen, 2 = Werte per Befehl setzen
const laufzeit = { weg: 0, tickFehler: 0, bodenCheck: true }

// Merkt sich je Spieler das gerittene Pferd und dessen Bewegung.
const reiterZustand = {}

function setzeFlugModifierPerBefehl(pferd, attribut, id, wert, operation) {
  const server = pferd.getServer()
  const ziel = holeKennung(pferd)
  if (server == null) return
  server.runCommandSilent('attribute ' + ziel + ' ' + attribut + ' modifier remove ' + id)
  server.runCommandSilent('attribute ' + ziel + ' ' + attribut + ' modifier add ' + id + ' '
    + wert.toFixed(4) + ' ' + operation)
}

function entferneFlugModifierPerBefehl(pferd, attribut, id) {
  const server = pferd.getServer()
  const ziel = holeKennung(pferd)
  if (server == null) return
  server.runCommandSilent('attribute ' + ziel + ' ' + attribut + ' modifier remove ' + id)
}

function setzeFlugModifier(pferd, attribut, id, wert, operation) {
  if (laufzeit.weg !== 2) {
    try {
      pferd.modifyAttribute(attribut, id, wert, operation)
      if (laufzeit.weg === 0) {
        laufzeit.weg = 1
        console.info('[Flugpferd] Flugwerte werden direkt gesetzt')
      }
      return
    } catch (fehlerDirekt) {
      laufzeit.weg = 2
      console.info('[Flugpferd] Flugwerte werden per Befehl gesetzt: ' + fehlerDirekt)
    }
  }
  setzeFlugModifierPerBefehl(pferd, attribut, id, wert, operation)
}

function entferneFlugModifier(pferd, attribut, id) {
  if (laufzeit.weg !== 2) {
    try {
      pferd.removeAttribute(attribut, id)
      return
    } catch (fehlerEntfernen) {
      laufzeit.weg = 2
      console.info('[Flugpferd] Flugwerte werden per Befehl gesetzt: ' + fehlerEntfernen)
    }
  }
  entferneFlugModifierPerBefehl(pferd, attribut, id)
}

function meldeHotbar(spieler, text) {
  try {
    spieler.setStatusMessage(text)
  } catch (fehlerHotbarA) {
    try {
      spieler.displayClientMessage(Text.of(text), true)
    } catch (fehlerHotbarB) {
      console.error('[Flugpferd] Hotbar-Meldung fehlgeschlagen: ' + fehlerHotbarB)
    }
  }
}

// Blickwinkel des Reiters in Grad: negativ = nach oben, positiv = nach unten.
function holeBlickwinkel(spieler) {
  if (typeof spieler.getPitch === 'function') return Number(spieler.getPitch())
  return Number(spieler.getXRot())
}

function istAmBoden(tier) {
  if (typeof tier.onGround === 'function') return tier.onGround() == true
  return tier.onGround == true
}

function istImWasser(tier) {
  if (typeof tier.isInWater === 'function') return tier.isInWater() == true
  return false
}

// Gewuenschtes Steig- oder Sinktempo aus dem Blickwinkel. kraft ist der
// Anteil von FLUG_STEIGEN, den das Pferd auf seinem Level schafft.
function zielAusBlick(winkel, kraft) {
  if (winkel < -FLUG_TOTZONE) return FLUG_STEIGEN * kraft * Math.min(1, (-winkel - FLUG_TOTZONE) / 50)
  if (winkel > FLUG_TOTZONE) return -FLUG_SINKEN * Math.min(1, (winkel - FLUG_TOTZONE) / 50)
  return 0
}

// Stellt die Schwerkraft so, dass das Pferd auf das Zieltempo zulaeuft.
function regleSchwerkraft(z, pferd, zielTempo, untergrenze) {
  let g = FLUG_REGLER * (z.vy - zielTempo)
  g = Math.max(untergrenze, Math.min(FLUG_BREMSE, g))
  g = Math.round(g / 0.004) * 0.004
  if (z.g !== null && Math.abs(g - z.g) < 0.0001) return
  z.g = g
  setzeFlugModifier(pferd, ATTR_SCHWERKRAFT, MOD_FLUG_G, g - NORMALE_SCHWERKRAFT, 'add_value')
}

// Prueft, ob unter dem Pferd innerhalb von FLUG_LANDEHOEHE Bloecken Boden ist.
function istBodenNah(pferd) {
  let welt = null
  let ort = null
  let nah = false
  if (FLUG_LANDEHOEHE <= 0 || laufzeit.bodenCheck !== true) return false
  try {
    welt = pferd.getLevel()
    ort = pferd.blockPosition()
    for (let i = 1; i <= FLUG_LANDEHOEHE; i++) {
      if (!welt.getBlockState(ort.below(i)).isAir()) nah = true
    }
  } catch (fehlerBoden) {
    laufzeit.bodenCheck = false
    console.error('[Flugpferd] Landehilfe abgeschaltet: ' + fehlerBoden)
    return false
  }
  return nah
}

// Kleinste Schwerkraft, die der Regler gerade stellen darf. In Bodennaehe
// ohne Blick nach oben gibt es keinen Auftrieb mehr, das Pferd setzt auf.
function untergrenzeFuer(pferd, zielTempo) {
  if (zielTempo <= 0 && istBodenNah(pferd)) return FLUG_LANDESOG
  return -FLUG_SCHUB
}

// --- Sprungsperre ------------------------------------------------------
//  Minecraft merkt sich einen Sprung, der in der Luft gedrueckt wurde, und
//  fuehrt ihn bei der Landung aus. Damit das Pferd dann nicht hochhuepft,
//  wird seine Sprungkraft bis kurz nach der Landung auf null gesetzt.

function sperreSprung(z, pferd) {
  if (!z.sprungSperre) {
    setzeFlugModifier(pferd, ATTR_SPRUNG, MOD_SPRUNGSPERRE, -1, 'add_multiplied_total')
    z.sprungSperre = true
  }
  z.sperreEnde = -1
}

function loeseSprungSperre(z, pferd) {
  if (z.sprungSperre && pferd != null) entferneFlugModifier(pferd, ATTR_SPRUNG, MOD_SPRUNGSPERRE)
  z.sprungSperre = false
  z.sperreEnde = -1
}

function pflegeSprungSperre(z, pferd, amBoden) {
  if (!z.sprungSperre) return
  if (!amBoden) {
    z.sperreEnde = -1
    return
  }
  if (z.sperreEnde < 0) {
    z.sperreEnde = z.takt + SPRUNGSPERRE_TICKS
    return
  }
  if (z.takt >= z.sperreEnde) loeseSprungSperre(z, pferd)
}

// Beendet Gleiten oder Flug und stellt die normalen Werte wieder her.
function verlasseLuft(z) {
  if (z.inLuft && z.pferd != null) {
    entferneFlugModifier(z.pferd, ATTR_SCHWERKRAFT, MOD_FLUG_G)
    entferneFlugModifier(z.pferd, ATTR_TEMPO, MOD_FLUG_TEMPO)
  }
  z.inLuft = false
  z.faellt = false
  z.g = null
}

// --- Partikel und Ton ---------------------------------------------------
//  Laeuft ueber die Vanilla-Befehle /particle und /playsound an der Stelle
//  des Pferds.

function effektBefehl(pferd, befehl) {
  const server = pferd.getServer()
  if (!EFFEKTE || server == null) return
  server.runCommandSilent('execute at ' + holeKennung(pferd) + ' run ' + befehl)
}

// art: Partikelname, hoehe: Bloecke ueber den Hufen, breite: Streuung,
// tempo: Eigenbewegung der Partikel, anzahl: Stueck
function partikel(pferd, art, hoehe, breite, tempo, anzahl) {
  if (Array.isArray(art)) {
    art.forEach(a => partikel(pferd, a, hoehe, breite, tempo, Math.ceil(anzahl / art.length)))
    return
  }
  if (art === '') return
  effektBefehl(pferd, 'particle ' + art + ' ~ ~' + hoehe + ' ~ ' + breite + ' ' + (breite / 2) + ' ' + breite
    + ' ' + tempo + ' ' + anzahl)
}

// name: Tonname, laut: Lautstaerke, tonhoehe: 0.5 tief bis 2 hoch
function ton(pferd, name, laut, tonhoehe) {
  if (name === '') return
  effektBefehl(pferd, 'playsound ' + name + ' neutral @a[distance=..24] ~ ~ ~ ' + laut + ' ' + tonhoehe)
}

function zeigeFlugEffekte(z, pferd, fliegt) {
  if (!EFFEKTE) return
  if (z.takt % EFFEKT_FLUG_TAKT === 0) partikel(pferd, EFFEKT_FLUG_PARTIKEL, 0.2, 0.3, 0.01, 2)
  if (fliegt && z.takt % EFFEKT_FLUEGEL_TAKT === 0) {
    ton(pferd, EFFEKT_FLUEGEL_TON, EFFEKT_FLUEGEL_LAUT, z.vy > 0.1 ? 1.1 : 0.9)
  }
}

function zeigeDashEffekt(pferd) {
  partikel(pferd, EFFEKT_DASH_STOSS, 0.8, 0.5, 0.08, 20)
  ton(pferd, EFFEKT_DASH_TON, 1, 1.2)
}

function zeigeLevelEffekt(pferd) {
  partikel(pferd, EFFEKT_LEVEL_PARTIKEL, 1.2, 0.6, 0, 15)
  ton(pferd, EFFEKT_LEVEL_TON, 0.8, 1)
}

// --- Dash -------------------------------------------------------------
//  Seit 6.0 keine Level-Faehigkeit mehr. Die Funktionen bleiben fuer den
//  spaeteren Dash-Sattel (Skill-Taste) erhalten.

const dashKlassen = { paket: null, vektor: null, kaputt: false }

function ladeDashKlassen() {
  if (dashKlassen.paket != null || dashKlassen.kaputt) return
  try {
    dashKlassen.paket = Java.loadClass('net.minecraft.network.protocol.game.ClientboundSetEntityMotionPacket')
    dashKlassen.vektor = Java.loadClass('net.minecraft.world.phys.Vec3')
  } catch (fehlerKlassen) {
    dashKlassen.kaputt = true
    console.error('[Flugpferd] Dash nicht verfuegbar: ' + fehlerKlassen)
  }
}

// Blickrichtung des Reiters in Grad um die Hochachse.
function holeGier(spieler) {
  if (typeof spieler.getYaw === 'function') return Number(spieler.getYaw())
  return Number(spieler.getYRot())
}

function istAufgebaeumt(pferd) {
  if (typeof pferd.isStanding === 'function') return pferd.isStanding() == true
  return pferd.standing == true
}

// Schickt dem Reiter ein neues Tempo fuer sein Pferd. Der Rechner des
// Reiters steuert das Pferd, deshalb muss das Tempo dorthin.
function sendeSchub(spieler, pferd, tempo) {
  const t = tempo || DASH_TEMPO
  const gier = holeGier(spieler) * Math.PI / 180
  const neigung = holeBlickwinkel(spieler) * Math.PI / 180
  const vx = -Math.sin(gier) * Math.cos(neigung) * t
  const vz = Math.cos(gier) * Math.cos(neigung) * t
  const vy = Math.max(-0.5, Math.min(0.5, -Math.sin(neigung) * t)) + DASH_HUB
  return sendeBewegung(spieler, pferd, vx, vy, vz)
}

// Schickt dem Reiter ein neues Tempo fuer sein Pferd (Bloecke pro Tick).
function sendeBewegung(spieler, pferd, vx, vy, vz) {
  ladeDashKlassen()
  if (dashKlassen.kaputt) return false
  spieler.connection.send(new dashKlassen.paket(pferd.getId(), new dashKlassen.vektor(vx, vy, vz)))
  return true
}

function versucheDash(spieler, pferd, z, werte) {
  if (!werte.dash) return
  if (z.takt < z.dashAb) {
    meldeHotbar(spieler, 'Dash bereit in ' + Math.ceil((z.dashAb - z.takt) / 20) + ' s')
    return
  }
  try {
    if (sendeSchub(spieler, pferd)) {
      z.dashAb = z.takt + Math.round(DASH_PAUSE * werte.dashPause)
      z.spurBis = z.takt + EFFEKT_DASH_SPUR_TICKS
      zeigeDashEffekt(pferd)
      meldeHotbar(spieler, 'Dash')
    }
  } catch (fehlerDash) {
    z.dashAb = z.takt + 40
    meldeHotbar(spieler, 'Dash fehlgeschlagen, siehe Log')
    console.error('[Flugpferd] Dash fehlgeschlagen: ' + fehlerDash)
  }
}

// Laesst der Reiter in der Luft die Sprungtaste los, gilt das Pferd kurz als
// "aufgebaeumt" und wuerde bei der Landung springen. Das wird hier
// abgefangen: Merker loeschen und den Sprung bis zur Landung sperren.
function pruefeAufbaeumen(z, pferd, amBoden) {
  if (amBoden || !istAufgebaeumt(pferd)) return
  pferd.setStanding(false)
  sperreSprung(z, pferd)
}

// --- Tasten ----------------------------------------------------------
//  Die Mod "EifelCraft Pferdeanzeige" ab 1.2.1 setzt beim Reiten Tags am
//  Spieler (wie mit /tag): flugpferd_mod alle halbe Sekunde als Lebenszeichen,
//  flugpferd_hoch und flugpferd_runter solange die Taste gedrueckt ist,
//  flugpferd_dash bei jedem Druck auf die Dash-Taste. Das Skript loescht
//  flugpferd_mod und flugpferd_dash nach dem Lesen. Kommt TASTEN_FRIST Ticks
//  lang kein Lebenszeichen, gilt fuer den Spieler die alte Steuerung.

const TAG_MOD = 'flugpferd_mod'
const TAG_HOCH = 'flugpferd_hoch'
const TAG_RUNTER = 'flugpferd_runter'
const TAG_SKILL = 'flugpferd_skill'
const TAG_HALTEN = 'flugpferd_skill_halten'
const TASTEN_FRIST = 30
const tastenQuelle = { kaputt: false, gemeldet: {} }

function hatTag(tags, name) {
  return tags.contains(name) == true
}

function holeTasten(spieler, z) {
  let tags = null
  let skill = false
  if (!TASTEN_STEUERUNG || tastenQuelle.kaputt) return null
  try {
    tags = spieler.getTags()
    if (hatTag(tags, TAG_MOD)) {
      spieler.removeTag(TAG_MOD)
      z.tastenBis = z.takt + TASTEN_FRIST
      if (tastenQuelle.gemeldet[z.kennung] !== true) {
        tastenQuelle.gemeldet[z.kennung] = true
        console.info('[Flugpferd] Tastensteuerung aktiv fuer ' + spieler.getName().getString())
      }
    }
    skill = hatTag(tags, TAG_SKILL)
    if (skill) spieler.removeTag(TAG_SKILL)
    if (z.takt >= z.tastenBis) return null
    return { hoch: hatTag(tags, TAG_HOCH), runter: hatTag(tags, TAG_RUNTER), skill: skill, halten: hatTag(tags, TAG_HALTEN) }
  } catch (fehlerTasten) {
    tastenQuelle.kaputt = true
    console.error('[Flugpferd] Tastensteuerung abgeschaltet, Steuerung ueber den Blick: ' + fehlerTasten)
    return null
  }
}

// Steig- oder Sinktempo des Fliegers aus den Tasten.
function zielAusTasten(tasten, kraft) {
  if (tasten.hoch && tasten.runter) return 0
  if (tasten.hoch) return FLUG_STEIGEN * kraft
  if (tasten.runter) return -FLUG_SINKEN
  return -FLUG_SINKEN_LEER
}

// Sinktempo des Gleiters aus den Tasten.
function gleitSinkrate(tasten, sinkrate) {
  if (tasten == null || tasten.hoch === tasten.runter) return sinkrate
  if (tasten.hoch) return sinkrate * GLEIT_BREMSE
  return sinkrate * GLEIT_SCHNELL
}

// Skill-Taste: Die Mod setzt bei jedem Druck den Tag flugpferd_skill.
// Welcher Skill ausgeloest wird, entscheidet der Kopf des Pferds.
function pruefeSkillTaste(spieler, pferd, z, amBoden, werte, tasten) {
  const kopf = holeKopf(pferd)
  if (kopf != null && kopf.art === 'laden') {
    pruefeLaden(spieler, pferd, z, kopf, tasten)
    return
  }
  if (!tasten.skill) return
  loeseSkillAus(spieler, pferd, z)
}

// Spieler, die mit /pferdtasten die Tastenanzeige eingeschaltet haben.
const tastenAnzeige = {}

function zeigeTastenAnzeige(spieler, z, tasten, werte, ziel) {
  let text = ''
  if (tasten == null) {
    text = 'Keine Tastenmeldung'
  } else {
    text = 'Steigen ' + (tasten.hoch ? 'AN' : 'aus') + ', Sinken ' + (tasten.runter ? 'AN' : 'aus')
  }
  text += ' | waagerecht ' + (z.waagerecht * 20).toFixed(1)
  text += ' | senkrecht Ziel ' + (ziel * 20).toFixed(1) + ' ist ' + (z.vy * 20).toFixed(1) + ' Bl/s'
  text += ' | g ' + (z.g == null ? '-' : z.g.toFixed(3))
  text += z.inLuft ? (werte.flug === true ? ' | Flug' : ' | Gleiten') : ' | Boden'
  meldeHotbar(spieler, text)
}

// --- Tempo messen (/pferdmessen) ---------------------------------------
//  Misst das waagerechte Tempo am Boden und in der Luft, sobald es 2 s lang
//  gleichmaessig ist, und nennt die passenden Umrechnungswerte
//  TEMPO_ZU_BLOECKEN und LUFT_ZU_BLOECKEN fuer die Einstellungen.

const messung = {}
const MESS_TICKS = 40

function messe(spieler, pferd, z, amBoden, werte) {
  const schluessel = holeKennung(spieler)
  let m = messung[schluessel]
  let art = ''
  let liste = null
  let min = 0
  let max = 0
  let mittel = 0
  let grund = null
  let wert = 0
  if (m == null || m.an !== true) return
  if (z.takt < m.pauseBis) return
  art = amBoden ? 'boden' : (z.inLuft && werte.luft ? 'luft' : '')
  if (art === '' || z.waagerecht < 0.05) {
    m.boden = []
    m.luft = []
    return
  }
  liste = m[art]
  liste.push(z.waagerecht)
  if (art === 'boden') m.luft = []
  else m.boden = []
  if (liste.length < MESS_TICKS) return
  min = Math.min.apply(null, liste)
  max = Math.max.apply(null, liste)
  mittel = liste.reduce((a, b) => a + b, 0) / liste.length
  liste.shift()
  if (min < 0.9 * max) return

  grund = holeGrundwert(pferd, GRUNDWERTE[1])
  if (grund == null) {
    meldeChat(spieler, '[Flugpferd] Messung: Grundtempo nicht lesbar.')
    return
  }
  wert = grund + werte.laufPlus / TEMPO_ZU_BLOECKEN
  if (art === 'boden') {
    meldeChat(spieler, '[Flugpferd] Messung Boden: ' + (mittel * 20).toFixed(1) + ' Bloecke/s, Bewegungswert '
      + wert.toFixed(4) + ' -> TEMPO_ZU_BLOECKEN = ' + (mittel * 20 / wert).toFixed(2) + ' (eingestellt ' + TEMPO_ZU_BLOECKEN + ')')
  } else {
    wert = wert * (1 + luftZuschlag(grund, werte))
    meldeChat(spieler, '[Flugpferd] Messung Luft: ' + (mittel * 20).toFixed(1) + ' Bloecke/s (Soll '
      + (grund * TEMPO_ZU_BLOECKEN * werte.flugFaktor).toFixed(1) + '), Bewegungswert ' + wert.toFixed(4)
      + ' -> LUFT_ZU_BLOECKEN = ' + (mittel * 20 / wert).toFixed(2) + ' (eingestellt ' + LUFT_ZU_BLOECKEN + ')')
  }
  m.boden = []
  m.luft = []
  m.pauseBis = z.takt + 100
}

// --- Reiter-Tick ------------------------------------------------------

function tickeReiter(spieler) {
  const schluessel = holeKennung(spieler)
  const pferd = spieler.getVehicle()
  let z = reiterZustand[schluessel]
  let id = ''
  let x = 0
  let y = 0
  let w = 0
  let schritt = 0
  let amBoden = false
  let werte = null
  let ziel = 0
  let tasten = null
  let grundTempo = 0

  if (z == null) {
    z = { id: '', pferd: null, x: 0, y: 0, w: 0, vy: 0, g: null, inLuft: false, faellt: false,
          strecke: 0, takt: 0, dashAb: 0, bodenSprung: false,
          sprungSperre: false, sperreEnde: -1, flugAb: 0, spurBis: 0, tastenBis: 0, kennung: schluessel, waagerecht: 0, skillAb: 0, bewegtBis: 0, ansturmBis: 0, kopfRuestung: -1, geschosse: [],
          ansturmKopf: null, kanal: null, laden: 0, licht: null, schwimmt: null,
          kopfTempo: 0, getarnt: false, beschworen: [], gaerten: [], schmettern: null, tasten: null, wasserSprungAb: 0 }
    reiterZustand[schluessel] = z
  }
  z.takt++
  if (z.geschosse.length > 0) bewegeGeschosse(z)
  if (z.beschworen.length > 0) pflegeBeschworene(z)
  if (z.gaerten.length > 0) pflegeGaerten(z)

  // Kein Pferd unter dem Spieler: aufraeumen und fertig.
  if (!istZuchtpferd(pferd)) {
    if (z.pferd != null) {
      verlasseLuft(z)
      loeseSprungSperre(z, z.pferd)
      if (z.schwimmt) beendeSchwimmen(z.pferd, z)
      z.kanal = null
      z.laden = 0
    }
    z.id = ''
    z.pferd = null
    return
  }

  id = holeKennung(pferd)
  x = pferd.getX()
  y = pferd.getY()
  w = pferd.getZ()

  // Gerade aufgestiegen: Werte neu anwenden, alte Flugwerte entfernen.
  if (z.id !== id) {
    if (z.pferd != null) {
      verlasseLuft(z)
      loeseSprungSperre(z, z.pferd)
    }
    z.id = id
    z.x = x
    z.y = y
    z.w = w
    z.vy = 0
    z.strecke = 0
    z.bodenSprung = false
    wendeWerteAn(pferd)
    entferneFlugModifier(pferd, ATTR_SCHWERKRAFT, MOD_FLUG_G)
    entferneFlugModifier(pferd, ATTR_TEMPO, MOD_FLUG_TEMPO)
    entferneFlugModifier(pferd, ATTR_SPRUNG, MOD_SPRUNGSPERRE)
    z.sprungSperre = false
    z.sperreEnde = -1
    z.flugAb = 0
  }
  z.pferd = pferd

  // Bewegung seit dem letzten Tick. vy ist das senkrechte Tempo, leicht geglaettet.
  schritt = Math.sqrt((x - z.x) * (x - z.x) + (w - z.w) * (w - z.w))
  z.waagerecht = schritt
  z.vy = 0.5 * z.vy + 0.5 * (y - z.y)
  z.x = x
  z.y = y
  z.w = w

  // Erfahrung nach Strecke. Spruenge ueber 5 Bloecke pro Tick sind Teleports.
  if (schritt < 5) {
    z.strecke += (z.inLuft ? schritt * XP_LUFT_FAKTOR : schritt) * kopfErfahrung(pferd)
    if (z.strecke >= XP_STRECKE) {
      z.strecke -= XP_STRECKE
      gibErfahrung(spieler, pferd, 1)
    }
  }

  werte = werteFuer(pferd.persistentData.getInt('pferd_level'), holeGen(pferd))
  if (werte == null) return
  amBoden = istAmBoden(pferd)
  tasten = holeTasten(spieler, z)
  z.tasten = tasten
  const anzeigen = tastenAnzeige[schluessel] === true && z.takt % 5 === 0
  messe(spieler, pferd, z, amBoden, werte)
  if (z.schmettern != null) pruefeSchmettern(spieler, pferd, z, amBoden)
  pruefeAufbaeumen(z, pferd, amBoden)
  if (tasten != null) pruefeSkillTaste(spieler, pferd, z, amBoden, werte, tasten)
  pruefePassivSkill(spieler, pferd, z)
  pflegeSprungSperre(z, pferd, amBoden)
  if (z.takt < z.spurBis) partikel(pferd, EFFEKT_DASH_SPUR, 0.8, 0.25, 0.02, 4)

  // Gerade aufgesetzt: Der Flug startet erst nach einer kurzen Pause neu.
  if (amBoden && z.inLuft) z.flugAb = z.takt + FLUG_LANDEPAUSE

  // Ab hier nur noch Gleiter und Flieger in der Luft.
  if ((werte.flug !== true && werte.sinkrate == null) || amBoden || istImWasser(pferd) || z.takt < z.flugAb) {
    if (z.inLuft) verlasseLuft(z)
    if (anzeigen) zeigeTastenAnzeige(spieler, z, tasten, werte, 0)
    return
  }

  if (!z.inLuft) {
    z.inLuft = true
    z.faellt = false
    z.g = null
    if (werte.luft) {
      grundTempo = holeGrundwert(pferd, GRUNDWERTE[1])
      if (grundTempo == null) grundTempo = (GRUNDWERTE[1].min + GRUNDWERTE[1].max) / 2
      setzeFlugModifier(pferd, ATTR_TEMPO, MOD_FLUG_TEMPO, luftZuschlag(grundTempo, werte), 'add_multiplied_total')
    }
    if (werte.flug === true && tasten != null) {
      meldeHotbar(spieler, 'Flug: Tasten Steigen und Sinken')
    } else if (werte.flug === true) {
      meldeHotbar(spieler, 'Flug: Blick hoch steigt, Blick runter sinkt')
    } else if (tasten != null) {
      meldeHotbar(spieler, 'Gleiten: Steigen bremst, Sinken beschleunigt')
    } else {
      meldeHotbar(spieler, 'Gleiten')
    }
  }

  if (werte.flug === true) {
    if (tasten != null) {
      ziel = zielAusTasten(tasten, werte.flugKraft)
    } else {
      ziel = zielAusBlick(holeBlickwinkel(spieler), werte.flugKraft)
    }
    regleSchwerkraft(z, pferd, ziel, untergrenzeFuer(pferd, ziel))
    zeigeFlugEffekte(z, pferd, true)
    if (anzeigen) zeigeTastenAnzeige(spieler, z, tasten, werte, ziel)
    return
  }

  // Gleiter: erst bremsen, wenn der Sprung seinen Scheitel hinter sich hat.
  if (!z.faellt && z.vy < -0.02) z.faellt = true
  if (z.faellt) {
    ziel = -gleitSinkrate(tasten, werte.sinkrate)
    regleSchwerkraft(z, pferd, ziel, untergrenzeFuer(pferd, ziel))
    zeigeFlugEffekte(z, pferd, false)
  }
  if (anzeigen) zeigeTastenAnzeige(spieler, z, tasten, werte, ziel)
}

try {
  EntityEvents.spawned(event => {
    try {
      behandleErscheinen(event.entity)
    } catch (fehlerErscheinen) {
      console.error('[Flugpferd] Fehler beim Erscheinen eines Pferds: ' + fehlerErscheinen)
    }
  })
} catch (fehlerAnmelden) {
  console.error('[Flugpferd] Pruefung neuer Kennungen nicht verfuegbar: ' + fehlerAnmelden)
}

PlayerEvents.tick(event => {
  try {
    tickeReiter(event.player)
  } catch (fehlerTick) {
    laufzeit.tickFehler++
    if (laufzeit.tickFehler <= 5) console.error('[Flugpferd] Fehler im Flug: ' + fehlerTick)
  }
})


// ------------------------- TEST-BEFEHLE ------------------------------
//  /pferdlevel 60   setzt das Level des Pferds, auf dem du sitzt.
//  /flugwert 60     dasselbe unter dem alten Namen.
//  /pferdxp 50      gibt dem Pferd, auf dem du sitzt, 50 Erfahrungspunkte.
//  /pferdgen 2      setzt das Flug-Gen des Pferds, auf dem du sitzt (0, 1 oder 2).
//  /pferdinfo       zeigt Level, Werte und Flugwerte des Pferds, auf dem du sitzt.
//  Nur fuer Operatoren. Abschalten ueber TESTBEFEHLE = false.

// Prueft Rechte und Pferd. Liefert das Pferd oder null.
function testPferd(spieler) {
  if (spieler == null) return null
  if (!spieler.hasPermissions(2)) {
    melde(spieler, '[Flugpferd] Nur fuer Operatoren.')
    return null
  }
  const pferd = spieler.getVehicle()
  if (!istZuchtpferd(pferd)) {
    melde(spieler, '[Flugpferd] Setz dich zuerst auf ein Pferd.')
    return null
  }
  return pferd
}

function befehlLevel(event) {
  const spieler = event.player
  const pferd = testPferd(spieler)
  const eingabe = parseInt(String(event.input), 10)
  if (pferd == null) return
  if (isNaN(eingabe)) {
    melde(spieler, '[Flugpferd] Beispiel: /pferdlevel 60')
    return
  }
  setzeLevel(pferd, eingabe)
  zeigeInfo(spieler, pferd, 'Gesetzt: ', '.')
}

function befehlXp(event) {
  const spieler = event.player
  const pferd = testPferd(spieler)
  const eingabe = parseInt(String(event.input), 10)
  if (pferd == null) return
  if (isNaN(eingabe)) {
    melde(spieler, '[Flugpferd] Beispiel: /pferdxp 50')
    return
  }
  gibErfahrung(spieler, pferd, eingabe)
  zeigeInfo(spieler, pferd, '', '.')
}

function befehlGen(event) {
  const spieler = event.player
  const pferd = testPferd(spieler)
  const eingabe = parseInt(String(event.input), 10)
  if (pferd == null) return
  if (isNaN(eingabe) || eingabe < 0 || eingabe > 2) {
    melde(spieler, '[Flugpferd] Beispiel: /pferdgen 2 (erlaubt sind 0, 1 und 2)')
    return
  }
  setzeGen(pferd, eingabe)
  wendeWerteAn(pferd)
  zeigeInfo(spieler, pferd, 'Gesetzt: ' + genText(eingabe) + '. ', '.')
}

function befehlInfo(event) {
  const spieler = event.player
  const pferd = testPferd(spieler)
  let anhang = '.'
  if (pferd == null) return
  wendeWerteAn(pferd)
  if (pferd.persistentData.getBoolean('flug_futter')) anhang = '. Gefuettert.'
  zeigeInfo(spieler, pferd, '', anhang)
}

function befehlTasten(event) {
  const spieler = event.player
  const schluessel = holeKennung(spieler)
  if (!spieler.hasPermissions(2)) {
    melde(spieler, '[Flugpferd] Nur fuer Operatoren.')
    return
  }
  tastenAnzeige[schluessel] = tastenAnzeige[schluessel] !== true
  melde(spieler, '[Flugpferd] Tastenanzeige ' + (tastenAnzeige[schluessel] ? 'an' : 'aus') + '.')
}

function befehlMessen(event) {
  const spieler = event.player
  const schluessel = holeKennung(spieler)
  if (!spieler.hasPermissions(2)) {
    melde(spieler, '[Flugpferd] Nur fuer Operatoren.')
    return
  }
  if (messung[schluessel] != null && messung[schluessel].an === true) {
    messung[schluessel].an = false
    melde(spieler, '[Flugpferd] Messung aus.')
    return
  }
  messung[schluessel] = { an: true, boden: [], luft: [], pauseBis: 0 }
  melde(spieler, '[Flugpferd] Messung an. Mit voller Taste W geradeaus reiten oder fliegen, '
    + 'nach 2 s gleichmaessigem Tempo kommt das Ergebnis.')
}

if (TESTBEFEHLE) {
  ServerEvents.basicCommand('pferdlevel', event => befehlLevel(event))
  ServerEvents.basicCommand('flugwert', event => befehlLevel(event))
  ServerEvents.basicCommand('pferdxp', event => befehlXp(event))
  ServerEvents.basicCommand('pferdgen', event => befehlGen(event))
  ServerEvents.basicCommand('pferdinfo', event => befehlInfo(event))
  ServerEvents.basicCommand('pferdtasten', event => befehlTasten(event))
  ServerEvents.basicCommand('pferdmessen', event => befehlMessen(event))
}

console.info('[Flugpferd] Skript Version 7.8 geladen')
