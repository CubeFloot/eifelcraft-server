// Blutmond-Raid fuer EifelCraft
// Version 1.1 (Schritt 2): Ausloesung, eingefrorene Nacht, Wellen ohne Reiter,
// Blutmond ausserhalb des Raids, Servermeldungen, Testbefehle.
// 1.1: kein const innerhalb von Funktionen (Rhino: "redeclaration of var"),
//      Fehler-Log je Stelle begrenzt statt insgesamt.
// 1.2: eigene Uhr statt Spielzeit (Rhino wandelt Java-long mit Number() in NaN),
//      robuste Zahlumwandlung, nur noch Int-Werte gespeichert,
//      laufender Raid wird bei /reload sauber beendet.
// 1.3: Bettsperre ueber NeoForge-Ereignis und Aufwecken im Sekundentakt,
//      Teilnehmer-Radius 200, eigene Toene statt Raid-Horn, Donner und
//      Partikel waehrend der Blutnacht.
// 1.4: roter Mond und rotes Licht ueber Enhanced Celestials (Befehl setLunarEvent),
//      zusammen mit dem Datenpaket eifelcraft_blutmond (keine Zufallsmonde).
// 1.5: zusaetzliche Monster der Blutnacht verschwinden wieder normal (vorher dauerhaft,
//      sie verhinderten in den Folgenaechten das Schlafen); Blutnacht endet auch bei
//      einem Zeitsprung auf einen anderen Tag.
// 2.0: wandernde Raids: Stufe 0 Spawn, Stufe 1 bis 11 an den Portal-Strukturen der Ringe,
//      Mindestzahl Spieler, Portal-Schluessel vom Hauptmann, Podest mit Endportal-Rahmen,
//      Ringfreigabe nach Boss-Sieg (Testbefehl /blutmond boss), Zahl freier Ringe bm_ringe_frei.
// 2.1: Schattenschluessel faellt sofort beim Tod des Hauptmanns (nicht erst nach der Welle).
// 2.2: /blutmond stufe loescht den Merker "heute schon ausgeloest"; Status zeigt ihn.
// Ablage: kubejs/server_scripts/blutmond.js, neu laden mit /reload
//
// Alle Namen auf oberster Ebene beginnen mit BM_ oder bm, weil sich alle Skripte
// in server_scripts einen Namensraum teilen (sonst Konflikt mit flugpferde.js).
// Texte im Spiel nur ASCII. const nur auf oberster Ebene, in Funktionen immer let.

// ===================== EINSTELLUNGEN =====================

const BM_VERSION = '2.2'

// Ausloesung
const BM_BLUTMOND_ALLE = 7            // jede wie vielte Nacht ist Blutmond
const BM_NACHT_EINFRIEREN = true      // Zeit steht waehrend des Raids auf Mitternacht
const BM_BETTEN_SPERREN = true        // Betten ab Daemmerung des Blutmond-Tags bis zum Ende der Blutnacht gesperrt

// Raid-Platz und Teilnehmer
const BM_TEILNEHMER_RADIUS = 200      // Spawn: wer bei Nachteinbruch so nah am Platz steht, nimmt teil
const BM_TEILNEHMER_RADIUS_RING = 228 // Ringe: Umkreis um die Portal-Struktur
const BM_MIN_SPIELER = 1              // Spawn: so viele Spieler muessen im Umkreis sein, sonst kein Raid
const BM_MIN_SPIELER_RING = 1         // Ringe: dasselbe an den Portal-Strukturen (zum Testen 1)
const BM_RAID_RADIUS = 40             // aeusserer Rand, an dem Fusstruppen erscheinen
const BM_SPAWN_MIN = 28               // innerer Rand, an dem Fusstruppen erscheinen
const BM_HOEHE_TOLERANZ = 12          // Spawnpunkte hoechstens so viele Bloecke ueber/unter dem Platz
const BM_RAID_LEINE = 64              // weiter weg wird ein Gegner zurueckgesetzt
const BM_ANWESEND_RADIUS = 64         // so nah muss ein Spieler sein, damit der Platz als verteidigt gilt
const BM_ABWESEND_SEKUNDEN = 60       // so lange niemand am Platz, dann gescheitert
const BM_RAID_MAX_MINUTEN = 30        // danach gescheitert

// Wellen
const BM_START_PAUSE = 10             // Sekunden vom Raid-Start bis Welle 1
const BM_WELLEN_PAUSE = 20            // Sekunden zwischen den Wellen
const BM_LEUCHTEN_NACH = 120          // Sekunden, bis die restlichen Gegner einer Welle leuchten
const BM_ANFUEHRER_LEBEN = 80         // Lebenspunkte des Anfuehrers (2 = 1 Herz)
const BM_SPAWNS_JE_TICK = 5           // Gegner pro Tick, damit grosse Wellen nicht ruckeln

// Anzahl je Welle = basis + je * Teilnehmer, dazu die festen Gegner.
// mix: Gegnerart und Gewicht. Reiter kommen erst in Schritt 3.
const BM_WELLEN = [
  { basis: 4, je: 2, mix: [['zombie', 6], ['spinne', 4]], fest: [] },
  { basis: 5, je: 3, mix: [['zombie', 3], ['zombie_leder', 2], ['skelett', 3], ['skelett_leder', 2]], fest: [] },
  { basis: 4, je: 3, mix: [['pillager', 1], ['vindicator', 1]], fest: ['hexe'] },
  { basis: 4, je: 3, mix: [['pillager', 1], ['vindicator', 1]], fest: [] },
  { basis: 3, je: 2, mix: [['pillager', 2], ['vindicator', 3]], fest: ['anfuehrer'] }
]

// Blutmond ausserhalb des Raids
const BM_BLUTMOND_UEBERALL = true     // false schaltet mehr und staerkere Monster ab
const BM_BLUTMOND_EXTRA_SPAWN = 1.0   // zusaetzliche Monster je natuerlichem Spawn, 1.0 = doppelt so viele
const BM_BLUTMOND_LEBEN = 0.5         // +50 % Leben
const BM_BLUTMOND_SCHADEN = 0.25      // +25 % Schaden
const BM_EXTRA_NICHT = ['minecraft:creeper']   // diese Arten werden nicht verdoppelt (aber verstaerkt)
const BM_EXTRA_PUFFER = 200           // hoechstens so viele zusaetzliche Spawns in der Warteschlange

// Toene: Name, Lautstaerke, Tonhoehe. Leerer Name ('') schaltet den Ton ab.
// Lautstaerke ueber 1 vergroessert nur die Reichweite (16 Bloecke je 1.0).
const BM_TON_AUFGANG = ['minecraft:entity.elder_guardian.curse', 1.0, 0.5]   // Blutmond steigt, an alle
const BM_TON_RAID = ['minecraft:entity.wither.spawn', 1.0, 0.7]              // Raid beginnt, am Platz
const BM_TON_WELLE = ['minecraft:block.bell.resonate', 1.0, 0.8]             // jede Welle, am Platz
const BM_TON_SIEG = ['minecraft:ui.toast.challenge_complete', 1.0, 1.0]

// Enhanced Celestials: dieses Mondereignis zeigt das Skript in jeder Blutnacht ('' = aus).
// Moeglich z. B. 'enhancedcelestials:super_blood_moon' (grosser, hellroter Mond) oder
// 'enhancedcelestials:blood_moon' (normale Groesse, dunkleres Rot).
const BM_EC_EREIGNIS = 'enhancedcelestials:super_blood_moon'

// Atmosphaere waehrend der Blutnacht (fuer alle Spieler in der Oberwelt)
const BM_ATMOSPHAERE = true           // false schaltet Donner, Hoehlenklaenge und Partikel ab
const BM_DONNER_ALLE = 35             // im Schnitt alle so viele Sekunden ein ferner Donner (ohne Regen)
const BM_KLANG_ALLE = 70              // im Schnitt alle so viele Sekunden ein Hoehlenklang
const BM_PARTIKEL = 'minecraft:crimson_spore'   // roter Schwebstaub um jeden Spieler, '' = aus
const BM_PARTIKEL_ANZAHL = 12         // je Spieler und Sekunde

// Progression: Stufe 0 = Spawn-Raid, Stufe 1 bis BM_RINGE = Raid an der Portal-Struktur von Ring N.
// Spawn-Raid gewonnen -> Rahmen 1, Ring 1 frei. Raid auf Ring N gewonnen -> Portal-Schluessel.
// Boss von Ring N besiegt -> Rahmen N+1, Ring N+1 frei. Nach dem letzten Boss: alle 12 Rahmen.
const BM_RINGE = 11
const BM_RAID_WIEDERHOLEN = true      // Raid auf Ring N kommt jede Blutnacht wieder, bis der Boss faellt (falls ein Schluessel verloren geht)
const BM_KOORDINATEN_RING = false     // Koordinaten der Ring-Strukturen in Meldungen nennen (versteckt: false)
const BM_SCHLUESSEL_ITEM = 'minecraft:echo_shard'   // Grundgegenstand des Portal-Schluessels (mit Name und Merker)

// Testbefehle (start, welle, stop, nacht, zuruecksetzen, stufe, boss, schluessel). ort, podest, status gibt es immer.
const BM_TESTBEFEHLE = true

// ===================== GEGNER =====================

const BM_KEINE_RUESTUNG_DROP = 'ArmorDropChances:[0.0f,0.0f,0.0f,0.0f]'
const BM_GEGNER = {
  zombie: { id: 'minecraft:zombie', nbt: '' },
  zombie_leder: { id: 'minecraft:zombie', nbt: 'ArmorItems:[{id:"minecraft:leather_boots",count:1},{},{id:"minecraft:leather_chestplate",count:1},{id:"minecraft:leather_helmet",count:1}],' + BM_KEINE_RUESTUNG_DROP },
  spinne: { id: 'minecraft:spider', nbt: '' },
  skelett: { id: 'minecraft:skeleton', nbt: '' },
  skelett_leder: { id: 'minecraft:skeleton', nbt: 'ArmorItems:[{id:"minecraft:leather_boots",count:1},{},{id:"minecraft:leather_chestplate",count:1},{id:"minecraft:leather_helmet",count:1}],' + BM_KEINE_RUESTUNG_DROP },
  pillager: { id: 'minecraft:pillager', nbt: '' },
  vindicator: { id: 'minecraft:vindicator', nbt: '' },
  hexe: { id: 'minecraft:witch', nbt: '' },
  anfuehrer: {
    id: 'minecraft:vindicator',
    nbt: 'CustomName:\'{"text":"Blutmond-Hauptmann","color":"dark_red"}\',CustomNameVisible:1b,' +
      'attributes:[{id:"minecraft:generic.max_health",base:' + BM_ANFUEHRER_LEBEN + '.0}],Health:' + BM_ANFUEHRER_LEBEN + '.0f,' +
      'ArmorItems:[{id:"minecraft:iron_boots",count:1},{id:"minecraft:iron_leggings",count:1},{id:"minecraft:iron_chestplate",count:1},{id:"minecraft:iron_helmet",count:1}],' +
      'HandItems:[{id:"minecraft:iron_axe",count:1},{}],' + BM_KEINE_RUESTUNG_DROP,
    tags: ['bm_anfuehrer']
  }
}

// ===================== INTERN =====================

const BM_Component = Java.loadClass('net.minecraft.network.chat.Component')
let BM_HEIGHTMAP = null
let BM_ENEMY = null
let BM_ATTR = null

let bmTick = 0
let bmFehler = {}        // Zahl der gemeldeten Fehler je Stelle
let bmSpawnQueue = []     // Raid-Gegner, die noch erscheinen sollen
let bmExtraQueue = []     // zusaetzliche Monster der Blutnacht
let bmErsterTick = true   // erster Tick nach Laden oder /reload

function bmLog(text) { console.info('[Blutmond] ' + text) }
function bmFehlerLog(wo, e) {
  let n = bmFehler[wo] || 0
  if (n < 3) { bmFehler[wo] = n + 1; console.error('[Blutmond] Fehler in ' + wo + ': ' + e) }
}
function bmCmd(server, befehl) {
  try { server.runCommandSilent(befehl) } catch (e) { bmFehlerLog('Befehl', befehl + ' -> ' + e) }
}
// Rhino in KubeJS liefert Java-long-Werte als Objekt, Number() ergibt dann NaN.
function bmZahl(v, std) {
  let n = NaN
  try { n = Number(v) } catch (x) {}
  if (!isFinite(n)) { try { n = parseFloat(String(v)) } catch (x) {} }
  if (!isFinite(n)) { try { n = Number(v.doubleValue()) } catch (x) {} }
  return isFinite(n) ? n : std
}
function bmJson(text, farbe) { return '{"text":' + JSON.stringify(String(text)) + ',"color":"' + farbe + '"}' }

// ---- gespeicherte Daten (ueberstehen Neustarts) ----
function bmDaten(server) { return server.persistentData }
function bmI(d, k, std) { return d.contains(k) ? bmZahl(d.getInt(k), std) : std }
function bmS(d, k, std) { return d.contains(k) ? String(d.getString(k)) : std }
function bmB(d, k) { return d.contains(k) && d.getBoolean(k) == true }
function bmPhase(d) { return bmS(d, 'bm_phase', 'ruhe') }
function bmBlutnachtAktiv(d) { const p = bmPhase(d); return p === 'raid' || p === 'blutnacht' }
function bmRaidTag(d) { return 'bm_r' + bmI(d, 'bm_raid_id', 0) }

// ---- Progression ----
function bmStufe(d) { return bmI(d, 'bm_stufe', 0) }
function bmRingeFrei(d) { return bmI(d, 'bm_ringe_frei', 0) }
function bmFertig(d) { return bmStufe(d) > BM_RINGE }
function bmOrtStufe(d, stufe) {
  let k = 'bm_ort_' + stufe + '_'
  if (!d.contains(k + 'x')) return null
  return { x: bmI(d, k + 'x', 0), y: bmI(d, k + 'y', 0), z: bmI(d, k + 'z', 0) }
}
// Raid-Platz der aktuellen Stufe (nach der letzten Stufe keiner mehr)
function bmOrt(d) { return bmFertig(d) ? null : bmOrtStufe(d, bmStufe(d)) }
function bmRadius(d) { return bmStufe(d) === 0 ? BM_TEILNEHMER_RADIUS : BM_TEILNEHMER_RADIUS_RING }
function bmMinSpieler(d) { return bmStufe(d) === 0 ? BM_MIN_SPIELER : BM_MIN_SPIELER_RING }
function bmOrtName(d) { return bmStufe(d) === 0 ? 'am Spawn' : 'auf Ring ' + bmStufe(d) }
function bmOrtOeffentlich(d, ort) {
  if (bmStufe(d) > 0 && !BM_KOORDINATEN_RING) return bmOrtName(d)
  return bmOrtName(d) + ' bei ' + bmOrtText(ort)
}
// Auf Ring N gibt es einen Raid, solange der Boss nicht besiegt ist (ohne Wiederholung nur bis zum ersten Sieg)
function bmRaidMoeglich(d) {
  if (bmFertig(d)) return false
  if (bmStufe(d) === 0 || BM_RAID_WIEDERHOLEN) return true
  return !bmB(d, 'bm_schluessel_' + bmStufe(d))
}
// Daten aus 1.x uebernehmen: alter Raid-Platz wird Stufe 0, alter Sieg heisst Stufe 1
function bmUebernehmen(d) {
  if (d.contains('bm_ort_x') && !d.contains('bm_ort_0_x')) {
    d.putInt('bm_ort_0_x', bmI(d, 'bm_ort_x', 0))
    d.putInt('bm_ort_0_y', bmI(d, 'bm_ort_y', 0))
    d.putInt('bm_ort_0_z', bmI(d, 'bm_ort_z', 0))
  }
  if (!d.contains('bm_stufe')) {
    d.putInt('bm_stufe', bmB(d, 'bm_ring1') ? 1 : 0)
    d.putInt('bm_ringe_frei', bmB(d, 'bm_ring1') ? 1 : 0)
  }
}
function bmOrtText(ort) { return ort ? (ort.x + ' ' + ort.y + ' ' + ort.z) : 'nicht gesetzt' }

// ---- Zeit ----
// spiel: eigene Uhr des Skripts in Ticks (zaehlt im Sekundentakt, uebersteht Neustarts).
// ok: false, wenn die Tageszeit nicht lesbar ist; dann laeuft kein automatischer Blutmond.
function bmZeit(server) {
  let lvl = server.overworld()
  let dt = NaN
  try { dt = bmZahl(lvl.getDayTime(), NaN) } catch (e) {}
  if (!isFinite(dt)) { try { dt = bmZahl(lvl.dayTime, NaN) } catch (e) {} }
  let spiel = bmI(bmDaten(server), 'bm_uhr', 0)
  if (!isFinite(dt)) return { ok: false, tag: -1, tz: 0, spiel: spiel }
  return { ok: true, tag: Math.floor(dt / 24000), tz: ((dt % 24000) + 24000) % 24000, spiel: spiel }
}
// Tag 6 ist der Tag vor der 7. Nacht
function bmIstBlutTag(tag) { return (tag + 1) % BM_BLUTMOND_ALLE === 0 }
function bmNaechsterBlutTag(tag, tz) {
  let t = tag
  if (bmIstBlutTag(t) && tz < 13000) return t
  t++
  while (!bmIstBlutTag(t)) t++
  return t
}
function bmZeitSetzen(server, tag, tz) { bmCmd(server, 'time set ' + (tag * 24000 + tz)) }

// ---- Entities ----
function bmPos(e) {
  try { return { x: Number(e.getX()), y: Number(e.getY()), z: Number(e.getZ()) } } catch (x) { return { x: Number(e.x), y: Number(e.y), z: Number(e.z) } }
}
function bmDim(e) {
  try { return String(e.level().dimension().location()) } catch (x) {}
  try { return String(e.level.dimension) } catch (x) {}
  return ''
}
function bmImOverworld(e) { const d = bmDim(e); return d === '' || d === 'minecraft:overworld' }
function bmName(p) {
  try { return String(p.getGameProfile().getName()) } catch (x) { return String(p.username) }
}
function bmUuid(e) {
  try { return String(e.getStringUUID()) } catch (x) {}
  try { return String(e.getStringUuid()) } catch (x) {}
  return String(e.getUUID())
}
function bmTypId(e) { try { return String(e.getEncodeId()) } catch (x) { return '' } }
function bmHatTag(e, t) { try { return e.getTags().contains(t) == true } catch (x) { return false } }
function bmLebt(e) { try { return e.isAlive() == true } catch (x) { return true } }
function bmAbstandH(a, b) { const dx = a.x - b.x, dz = a.z - b.z; return Math.sqrt(dx * dx + dz * dz) }
function bmAbstand3(a, b) { const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z; return Math.sqrt(dx * dx + dy * dy + dz * dz) }

function bmSpieler(server) {
  let liste
  try { liste = server.getPlayerList().getPlayers() } catch (x) { liste = server.players }
  let aus = []
  for (let i = 0; i < liste.size(); i++) aus.push(liste.get(i))
  return aus
}
function bmSpielerNahe(server, ort, radius) {
  let aus = []
  if (!ort) return aus
  let alle = bmSpieler(server)
  for (let i = 0; i < alle.length; i++) {
    let p = alle[i]
    if (bmImOverworld(p) && bmAbstandH(bmPos(p), ort) <= radius) aus.push(p)
  }
  return aus
}
function bmAlleEntities(server) {
  let aus = []
  let it = server.overworld().getAllEntities().iterator()
  while (it.hasNext()) aus.push(it.next())
  return aus
}
function bmEntitiesMitTag(server, tag1, tag2) {
  let alle = bmAlleEntities(server)
  let aus = []
  for (let i = 0; i < alle.length; i++) {
    let e = alle[i]
    if (bmHatTag(e, tag1) && (!tag2 || bmHatTag(e, tag2)) && bmLebt(e)) aus.push(e)
  }
  return aus
}
function bmEntfernen(e) {
  try { e.discard() } catch (x) { try { e.kill() } catch (y) { bmFehlerLog('Entfernen', y) } }
}
function bmZuruecksetzen(server, e, p) {
  try { e.teleportTo(p.x, p.y, p.z) } catch (x) { bmCmd(server, 'tp ' + bmUuid(e) + ' ' + p.x + ' ' + p.y + ' ' + p.z) }
  try { e.resetFallDistance() } catch (x) {}
}

// ---- Spawnpunkte ----
function bmBoden(server, x, z, ort) {
  let lvl = server.overworld()
  if (BM_HEIGHTMAP === null) BM_HEIGHTMAP = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types').MOTION_BLOCKING_NO_LEAVES
  let y = Number(lvl.getHeight(BM_HEIGHTMAP, Math.floor(x), Math.floor(z)))
  if (Math.abs(y - ort.y) > BM_HOEHE_TOLERANZ) return null   // Klippe, Loch oder Leere
  let unten = ''
  try { unten = String(lvl.getBlock(Math.floor(x), y - 1, Math.floor(z)).id) } catch (e) { return y }
  if (unten.indexOf('water') >= 0 || unten.indexOf('lava') >= 0 || unten.indexOf('leaves') >= 0 || unten.indexOf('air') >= 0) return null
  return y
}
function bmSpawnPunkt(server, ort) {
  for (let i = 0; i < 16; i++) {
    let w = Math.random() * 2 * Math.PI
    let r = BM_SPAWN_MIN + Math.random() * (BM_RAID_RADIUS - BM_SPAWN_MIN)
    let x = Math.floor(ort.x + Math.cos(w) * r) + 0.5
    let z = Math.floor(ort.z + Math.sin(w) * r) + 0.5
    let y = bmBoden(server, x, z, ort)
    if (y !== null) return { x: x, y: y, z: z }
  }
  return { x: ort.x + 0.5, y: ort.y + 1, z: ort.z + 0.5 }
}
// dauerhaft: Raid-Gegner bleiben, bis das Skript sie entfernt; Monster der Blutnacht nicht
function bmSummon(server, id, p, tags, nbt, dauerhaft) {
  let t = ''
  for (let i = 0; i < tags.length; i++) t += (i > 0 ? ',' : '') + '"' + tags[i] + '"'
  bmCmd(server, 'summon ' + id + ' ' + p.x + ' ' + p.y + ' ' + p.z + ' {Tags:[' + t + ']' + (dauerhaft ? ',PersistenceRequired:1b' : '') + (nbt ? ',' + nbt : '') + '}')
}
// Monster aus Blutnaechten vor 1.5 waren dauerhaft: wieder verschwinden lassen
function bmStarkeFreigeben(server) {
  bmCmd(server, 'execute as @e[tag=bm_stark] run data merge entity @s {PersistenceRequired:0b}')
}

// ---- Wellen ----
function bmWellenListe(welle, n, zufall) {
  let w = BM_WELLEN[welle - 1]
  let anzahl = w.basis + w.je * n
  let summe = 0
  for (let i = 0; i < w.mix.length; i++) summe += w.mix[i][1]
  let aus = []
  for (let k = 0; k < anzahl; k++) {
    let r = zufall() * summe
    let wahl = w.mix[w.mix.length - 1][0]
    for (let i = 0; i < w.mix.length; i++) { r -= w.mix[i][1]; if (r < 0) { wahl = w.mix[i][0]; break } }
    aus.push(wahl)
  }
  for (let i = 0; i < w.fest.length; i++) aus.push(w.fest[i])
  return aus
}

// ---- Meldungen ----
function bmSel(ort, r) { return '@a[x=' + ort.x + ',y=' + ort.y + ',z=' + ort.z + ',distance=..' + r + ']' }
function bmAlle(server, text) { bmCmd(server, 'tellraw @a ' + bmJson('[Blutmond] ' + text, 'red')) }
function bmNahe(server, ort, text) { bmCmd(server, 'tellraw ' + bmSel(ort, bmRadius(bmDaten(server))) + ' ' + bmJson('[Blutmond] ' + text, 'red')) }
function bmTitel(server, sel, titel, unter) {
  bmCmd(server, 'title ' + sel + ' times 10 60 20')
  if (unter) bmCmd(server, 'title ' + sel + ' subtitle ' + bmJson(unter, 'gray'))
  bmCmd(server, 'title ' + sel + ' title ' + bmJson(titel, 'dark_red'))
}
// Ton fuer alle Spieler im Ziel, jeweils an ihrer eigenen Position (immer gut hoerbar)
function bmTon(server, ziel, ton) {
  if (!ton || !ton[0]) return
  bmCmd(server, 'execute as ' + ziel + ' at @s run playsound ' + ton[0] + ' master @s ~ ~ ~ ' + ton[1] + ' ' + ton[2])
}
function bmBossbar(server, id, name, max, wert, sel) {
  bmCmd(server, 'bossbar set ' + id + ' name ' + bmJson(name, 'dark_red'))
  bmCmd(server, 'bossbar set ' + id + ' max ' + Math.max(1, Math.round(max)))
  bmCmd(server, 'bossbar set ' + id + ' value ' + Math.max(0, Math.min(Math.round(max), Math.round(wert))))
  bmCmd(server, 'bossbar set ' + id + ' players ' + sel)
}
function bmBossbarNeu(server, id, farbe) {
  bmCmd(server, 'bossbar add ' + id + ' ' + bmJson('Blutmond', 'dark_red'))
  bmCmd(server, 'bossbar set ' + id + ' color ' + farbe)
  bmCmd(server, 'bossbar set ' + id + ' visible true')
}
function bmBossbarsWeg(server) {
  bmCmd(server, 'bossbar remove blutmond:raid')
  bmCmd(server, 'bossbar remove blutmond:anfuehrer')
}

// ---- Podest mit Endportal-Rahmen ----
// 12 Rahmen um ein 3x3-Loch, Mitte = gespeicherter Punkt. Reihenfolge im Uhrzeigersinn ab Nordwesten.
function bmRahmenListe(m) {
  let l = []
  for (let i = -1; i <= 1; i++) l.push({ x: m.x + i, z: m.z - 2, f: 'south' })   // Nordseite, Blick nach Sueden
  for (let i = -1; i <= 1; i++) l.push({ x: m.x + 2, z: m.z + i, f: 'west' })    // Ostseite
  for (let i = 1; i >= -1; i--) l.push({ x: m.x + i, z: m.z + 2, f: 'north' })   // Suedseite
  for (let i = 1; i >= -1; i--) l.push({ x: m.x - 2, z: m.z + i, f: 'east' })    // Westseite
  return l
}
function bmPodest(d) {
  if (!d.contains('bm_podest_x')) return null
  return { x: bmI(d, 'bm_podest_x', 0), y: bmI(d, 'bm_podest_y', 0), z: bmI(d, 'bm_podest_z', 0) }
}
// Setzt die Rahmen 1..anzahl (nur auf freie Luft, eingesetzte Augen bleiben) und entfernt die uebrigen
function bmRahmenAbgleichen(server, anzahl) {
  let d = bmDaten(server)
  let m = bmPodest(d)
  let l = null
  let r = null
  if (!m) return false
  l = bmRahmenListe(m)
  for (let k = 0; k < l.length; k++) {
    r = l[k]
    if (k < anzahl) bmCmd(server, 'setblock ' + r.x + ' ' + m.y + ' ' + r.z + ' minecraft:end_portal_frame[facing=' + r.f + ',eye=false] keep')
    else bmCmd(server, 'execute if block ' + r.x + ' ' + m.y + ' ' + r.z + ' minecraft:end_portal_frame run setblock ' + r.x + ' ' + m.y + ' ' + r.z + ' minecraft:air')
  }
  if (anzahl < l.length) bmCmd(server, 'fill ' + (m.x - 1) + ' ' + m.y + ' ' + (m.z - 1) + ' ' + (m.x + 1) + ' ' + m.y + ' ' + (m.z + 1) + ' minecraft:air replace minecraft:end_portal')
  return true
}

// ---- Portal-Schluessel ----
function bmSchluesselNbt(ring) {
  return '{id:"' + BM_SCHLUESSEL_ITEM + '",count:1,components:{' +
    '"minecraft:custom_name":\'{"text":"Schattenschluessel Ring ' + ring + '","color":"dark_purple","italic":false}\',' +
    '"minecraft:lore":[\'{"text":"Oeffnet das Portal der Struktur auf Ring ' + ring + '","color":"gray","italic":false}\'],' +
    '"minecraft:enchantment_glint_override":true,' +
    '"minecraft:custom_data":{eifelcraft_schluessel:' + ring + '}}}'
}
// als Gegenstand in die Welt: verschwindet nicht und verbrennt nicht
function bmSchluesselFallen(server, ring, p) {
  bmCmd(server, 'summon minecraft:item ' + p.x + ' ' + (p.y + 0.5) + ' ' + p.z + ' {Item:' + bmSchluesselNbt(ring) + ',Age:-32768s,Invulnerable:1b,PickupDelay:20s,Glowing:1b}')
}

// Hauptmann gefallen: Schluessel sofort an seiner Stelle. Liegt die Stelle weit unter dem
// Raid-Platz (Leere, Schlucht), faellt er in der Mitte des Platzes.
function bmHauptmannTot(server, e) {
  let d = bmDaten(server)
  let stufe = bmI(d, 'bm_raid_stufe', bmStufe(d))
  let p = bmPos(e)
  let ort = bmOrtStufe(d, stufe)
  if (bmPhase(d) !== 'raid' || !bmHatTag(e, bmRaidTag(d))) return
  if (stufe < 1 || bmB(d, 'bm_raid_schluessel')) return
  if (ort && p.y < ort.y - 16) p = { x: ort.x + 0.5, y: ort.y + 1, z: ort.z + 0.5 }
  d.putBoolean('bm_raid_schluessel', true)
  d.putBoolean('bm_schluessel_' + stufe, true)
  bmSchluesselFallen(server, stufe, p)
  bmAlle(server, 'Der Hauptmann ist gefallen und hinterlaesst einen Schattenschluessel. Das Portal auf Ring ' + stufe + ' kann geoeffnet werden.')
  bmLog('Hauptmann gefallen, Schluessel Ring ' + stufe + ' bei ' + Math.floor(p.x) + ' ' + Math.floor(p.y) + ' ' + Math.floor(p.z))
}

// ---- Stufe abschliessen ----
// Boss von Ring N besiegt (spaeter vom Boss-Ereignis aufgerufen, jetzt ueber /blutmond boss)
function bmBossBesiegt(server, ring) {
  let d = bmDaten(server)
  let neu = 0
  if (ring !== bmStufe(d) || ring < 1 || ring > BM_RINGE) return false
  neu = ring + 1
  d.putInt('bm_stufe', neu)
  d.putInt('bm_ringe_frei', Math.min(BM_RINGE, neu))
  bmRahmenAbgleichen(server, neu)
  if (ring < BM_RINGE) bmAlle(server, 'Der Waechter von Ring ' + ring + ' ist gefallen. Das Licht reicht nun bis Ring ' + neu + '. Ein weiterer Rahmen erscheint am Podest.')
  else bmAlle(server, 'Der letzte Waechter ist gefallen. Alle zwoelf Rahmen stehen am Podest. Setzt die Augen ein.')
  bmTon(server, '@a', BM_TON_SIEG)
  bmLog('Boss von Ring ' + ring + ' besiegt, Stufe ' + neu + ', Ringe frei ' + Math.min(BM_RINGE, neu))
  return true
}

// ---- Bettsperre ----
function bmBettGesperrt(server) {
  if (!BM_BETTEN_SPERREN) return false
  let d = bmDaten(server)
  if (bmBlutnachtAktiv(d)) return true
  let z = bmZeit(server)
  return z.ok && bmIstBlutTag(z.tag) && z.tz >= 12000 && z.tz < 23000
}
function bmBettMeldung(p) {
  try { p.setStatusMessage(BM_Component.literal('Der Blutmond laesst dich nicht schlafen.')) } catch (x) {}
}
// Rueckfall: wer trotzdem liegt, wird geweckt, bevor die Nacht uebersprungen werden kann (100 Ticks)
function bmAufwecken(server) {
  if (!bmBettGesperrt(server)) return
  let alle = bmSpieler(server)
  let p = null
  let schlaeft = false
  for (let i = 0; i < alle.length; i++) {
    p = alle[i]
    schlaeft = false
    try { schlaeft = p.isSleeping() == true } catch (x) {}
    if (schlaeft) {
      try { p.stopSleepInBed(true, true) } catch (x) {
        try { p.stopSleeping() } catch (y) { bmFehlerLog('Aufwecken', y) }
      }
      bmBettMeldung(p)
    }
  }
}

// ---- Enhanced Celestials ----
// Der Befehl setzt das Ereignis fuer die laufende Nacht. Am Tag wuerde er die Zeit auf den Abend
// springen lassen, deshalb nur nachts und eine Sekunde nach dem Setzen der Zeit (dann weiss
// Minecraft sicher, dass Nacht ist).
function bmEcPruefen(server, d, z) {
  if (!bmB(d, 'bm_ec_offen')) return
  if (!BM_EC_EREIGNIS || !bmBlutnachtAktiv(d)) { d.putBoolean('bm_ec_offen', false); return }
  if (!z.ok || z.tz < 13000 || z.tz >= 23000) return
  if (d.contains('bm_ec_bereit') && bmI(d, 'bm_ec_bereit', 0) > z.spiel) return
  d.putBoolean('bm_ec_offen', false)
  bmCmd(server, 'enhancedcelestials setLunarEvent ' + BM_EC_EREIGNIS)
  bmLog('Mondereignis gesetzt: ' + BM_EC_EREIGNIS)
}
function bmEcStarten(d, z) {
  d.putBoolean('bm_ec_offen', true)
  d.putInt('bm_ec_bereit', z.spiel + 20)
}
function bmEcBeenden(server) {
  if (!BM_EC_EREIGNIS) return
  let d = bmDaten(server)
  let z = bmZeit(server)
  d.putBoolean('bm_ec_offen', false)
  if (z.ok && z.tz >= 13000 && z.tz < 23000) bmCmd(server, 'enhancedcelestials setLunarEvent enhancedcelestials:default')
}

// ---- Atmosphaere ----
function bmAtmosphaere(server) {
  if (!BM_ATMOSPHAERE) return
  let donner = BM_DONNER_ALLE > 0 && Math.random() < 1 / BM_DONNER_ALLE
  let klang = BM_KLANG_ALLE > 0 && Math.random() < 1 / BM_KLANG_ALLE
  let alle = bmSpieler(server)
  let p = null, name = '', pos = null, w = 0, r = 0, x = '', z = ''
  for (let i = 0; i < alle.length; i++) {
    p = alle[i]
    if (!bmImOverworld(p)) continue
    name = bmName(p)
    pos = bmPos(p)
    if (BM_PARTIKEL) {
      bmCmd(server, 'particle ' + BM_PARTIKEL + ' ' + pos.x.toFixed(1) + ' ' + (pos.y + 2).toFixed(1) + ' ' + pos.z.toFixed(1) + ' 8 3 8 0 ' + BM_PARTIKEL_ANZAHL + ' normal ' + name)
    }
    if (donner) {
      // ferner Donner aus zufaelliger Richtung, 60 bis 100 Bloecke weit, ohne Regen und ohne Blitz
      w = Math.random() * 2 * Math.PI
      r = 60 + Math.random() * 40
      x = (pos.x + Math.cos(w) * r).toFixed(1)
      z = (pos.z + Math.sin(w) * r).toFixed(1)
      bmCmd(server, 'playsound minecraft:entity.lightning_bolt.thunder weather ' + name + ' ' + x + ' ' + (pos.y + 20).toFixed(1) + ' ' + z + ' 12 ' + (0.6 + Math.random() * 0.3).toFixed(2) + ' 0.3')
    }
    if (klang) bmCmd(server, 'execute as ' + name + ' at @s run playsound minecraft:ambient.cave ambient @s ~ ~ ~ 1 ' + (0.5 + Math.random() * 0.3).toFixed(2))
  }
}

// ===================== ABLAUF =====================

function bmNachtBeginn(server, d, z) {
  let ort = bmOrt(d)
  bmTon(server, '@a', BM_TON_AUFGANG)
  bmEcStarten(d, z)
  let teilnehmer = []
  if (!bmRaidMoeglich(d)) {
    d.putString('bm_phase', 'blutnacht')
    bmAlle(server, 'Der Blutmond steigt. Die Monster sind verstaerkt.')
    bmLog('Blutnacht ohne Raid: auf dieser Stufe kein Raid')
    return
  }
  if (!ort) {
    d.putString('bm_phase', 'blutnacht')
    bmAlle(server, 'Der Blutmond steigt, aber fuer ' + (bmStufe(d) === 0 ? 'den Spawn' : 'Ring ' + bmStufe(d)) + ' ist kein Raid-Platz gesetzt. Die Monster sind verstaerkt.')
    bmLog('Blutnacht ohne Raid: kein Raid-Platz fuer Stufe ' + bmStufe(d))
    return
  }
  teilnehmer = bmSpielerNahe(server, ort, bmRadius(d))
  if (teilnehmer.length < bmMinSpieler(d)) {
    d.putString('bm_phase', 'blutnacht')
    if (bmStufe(d) === 0 && teilnehmer.length === 0) bmAlle(server, 'Der Blutmond steigt. Niemand verteidigt den Spawn: Die Nacht verlaeuft normal, die Monster sind aber verstaerkt.')
    else bmAlle(server, 'Der Blutmond steigt. ' + (bmStufe(d) === 0 ? 'Am Spawn' : 'Auf Ring ' + bmStufe(d)) + ' sind zu wenige Verteidiger (' + teilnehmer.length + ' von ' + bmMinSpieler(d) + '). Die Monster sind verstaerkt.')
    bmLog('Blutnacht ohne Raid: ' + teilnehmer.length + ' von ' + bmMinSpieler(d) + ' Spielern am Platz')
    return
  }
  bmRaidStart(server, d, z, ort, teilnehmer)
}

function bmRaidStart(server, d, z, ort, teilnehmer) {
  let rid = bmI(d, 'bm_raid_id', 0) + 1
  let n = Math.max(1, teilnehmer.length)
  let namen = ''
  for (let i = 0; i < teilnehmer.length; i++) namen += (i > 0 ? ',' : '') + bmName(teilnehmer[i])
  d.putInt('bm_raid_id', rid)
  d.putString('bm_phase', 'raid')
  d.putInt('bm_welle', 0)
  d.putInt('bm_n', n)
  d.putString('bm_namen', namen)
  d.putInt('bm_start', z.spiel)
  d.putInt('bm_anwesend', z.spiel)
  d.putInt('bm_pause_bis', z.spiel + BM_START_PAUSE * 20)
  d.putInt('bm_welle_max', 1)
  d.putBoolean('bm_leuchten', false)
  bmSpawnQueue = []
  bmErsterTick = false
  if (BM_NACHT_EINFRIEREN && z.ok) {
    bmZeitSetzen(server, z.tag, 18000)
    bmCmd(server, 'gamerule doDaylightCycle false')
    d.putBoolean('bm_zeit_gestoppt', true)
  }
  bmBossbarsWeg(server)
  bmBossbarNeu(server, 'blutmond:raid', 'red')
  bmBossbar(server, 'blutmond:raid', 'Blutmond - Welle 1 in ' + BM_START_PAUSE + ' s', 1, 1, bmSel(ort, 96))
  d.putInt('bm_raid_stufe', bmStufe(d))
  d.remove('bm_hm_x')
  d.putBoolean('bm_raid_schluessel', false)
  bmAlle(server, 'Der Blutmond-Raid ' + bmOrtOeffentlich(d, ort) + ' hat begonnen: ' + n + ' Verteidiger. Die Nacht endet erst, wenn er besiegt ist.')
  bmTitel(server, bmSel(ort, bmRadius(d)), 'Blutmond', 'Haltet den Platz')
  bmTon(server, bmSel(ort, bmRadius(d)), bmI(d, 'bm_welle', 0) > 0 ? BM_TON_WELLE : BM_TON_RAID)
  bmLog('Raid ' + rid + ' gestartet, Teilnehmer ' + n + ': ' + namen)
}

function bmWelleStart(server, d, z, welle) {
  let ort = bmOrt(d)
  let n = bmI(d, 'bm_n', 1)
  let rid = bmRaidTag(d)
  let liste = bmWellenListe(welle, n, Math.random)
  d.putInt('bm_welle', welle)
  d.putInt('bm_pause_bis', 0)
  d.putInt('bm_welle_start', z.spiel)
  d.putInt('bm_welle_max', liste.length)
  d.putBoolean('bm_leuchten', false)
  for (let i = 0; i < liste.length; i++) bmSpawnQueue.push({ key: liste[i], rid: rid })
  bmBossbar(server, 'blutmond:raid', 'Blutmond - Welle ' + welle + ' von ' + BM_WELLEN.length, liste.length, liste.length, bmSel(ort, 96))
  bmTitel(server, bmSel(ort, bmRadius(d)), 'Welle ' + welle + ' von ' + BM_WELLEN.length, liste.length + ' Gegner')
  bmTon(server, bmSel(ort, bmRadius(d)), bmI(d, 'bm_welle', 0) > 0 ? BM_TON_WELLE : BM_TON_RAID)
  if (welle === BM_WELLEN.length) {
    bmAlle(server, 'Die letzte Welle greift ' + (bmStufe(d) === 0 ? 'den Spawn' : 'auf Ring ' + bmStufe(d)) + ' an.')
    bmBossbarNeu(server, 'blutmond:anfuehrer', 'purple')
    bmBossbar(server, 'blutmond:anfuehrer', 'Blutmond-Hauptmann', BM_ANFUEHRER_LEBEN, BM_ANFUEHRER_LEBEN, bmSel(ort, 96))
  } else {
    bmNahe(server, ort, 'Welle ' + welle + ' von ' + BM_WELLEN.length + ': ' + liste.length + ' Gegner.')
  }
  bmLog('Welle ' + welle + ' mit ' + liste.length + ' Gegnern')
}

function bmRaidTick(server, d, z) {
  let ort = bmOrt(d)
  if (!ort) { bmRaidEnde(server, 'abgebrochen', 'kein Raid-Platz'); return }
  if (bmSpieler(server).length === 0) { bmRaidEnde(server, 'abgebrochen', 'alle Spieler offline'); return }

  let nah = bmSpielerNahe(server, ort, BM_ANWESEND_RADIUS)
  if (nah.length > 0) d.putInt('bm_anwesend', z.spiel)
  else if (z.spiel - bmI(d, 'bm_anwesend', z.spiel) > BM_ABWESEND_SEKUNDEN * 20) { bmRaidEnde(server, 'gescheitert', 'niemand am Platz'); return }
  if (z.spiel - bmI(d, 'bm_start', z.spiel) > BM_RAID_MAX_MINUTEN * 1200) { bmRaidEnde(server, 'gescheitert', 'Zeit abgelaufen'); return }

  let sel = bmSel(ort, 96)
  let welle = bmI(d, 'bm_welle', 0)
  let pauseBis = bmI(d, 'bm_pause_bis', 0)
  if (pauseBis > 0) {
    if (z.spiel >= pauseBis) bmWelleStart(server, d, z, welle + 1)
    else bmBossbar(server, 'blutmond:raid', 'Blutmond - Welle ' + (welle + 1) + ' in ' + Math.ceil((pauseBis - z.spiel) / 20) + ' s', 1, 1, sel)
    return
  }
  if (bmSpawnQueue.length > 0) return

  let rid = bmRaidTag(d)
  let gegner = bmEntitiesMitTag(server, 'bm_aktiv', rid)
  let anfuehrer = null
  for (let i = 0; i < gegner.length; i++) {
    let e = gegner[i]
    let p = bmPos(e)
    if (bmAbstand3(p, ort) > BM_RAID_LEINE) bmZuruecksetzen(server, e, bmSpawnPunkt(server, ort))
    if (bmHatTag(e, 'bm_anfuehrer')) {
      anfuehrer = e
      d.putInt('bm_hm_x', Math.floor(p.x)); d.putInt('bm_hm_y', Math.floor(p.y)); d.putInt('bm_hm_z', Math.floor(p.z))
    }
  }
  if (!bmB(d, 'bm_leuchten') && z.spiel - bmI(d, 'bm_welle_start', z.spiel) > BM_LEUCHTEN_NACH * 20 && gegner.length > 0) {
    d.putBoolean('bm_leuchten', true)
    bmCmd(server, 'effect give @e[tag=bm_aktiv,tag=' + rid + '] minecraft:glowing infinite 0 true')
    bmNahe(server, ort, 'Die restlichen Gegner leuchten jetzt.')
  }
  if (welle === BM_WELLEN.length) {
    if (anfuehrer) {
      let hp = BM_ANFUEHRER_LEBEN
      try { hp = Number(anfuehrer.getHealth()) } catch (x) {}
      bmBossbar(server, 'blutmond:anfuehrer', 'Blutmond-Hauptmann', BM_ANFUEHRER_LEBEN, Math.ceil(hp), sel)
    } else bmCmd(server, 'bossbar remove blutmond:anfuehrer')
  }
  bmBossbar(server, 'blutmond:raid', 'Blutmond - Welle ' + welle + ' von ' + BM_WELLEN.length + ' - ' + gegner.length + ' Gegner', bmI(d, 'bm_welle_max', 1), gegner.length, sel)

  // Welle nur werten, wenn jemand am Platz ist (sonst sind die Gegner evtl. nicht geladen)
  if (gegner.length === 0 && nah.length > 0) {
    if (welle >= BM_WELLEN.length) { bmRaidEnde(server, 'geschafft', ''); return }
    d.putInt('bm_pause_bis', z.spiel + BM_WELLEN_PAUSE * 20)
    bmTitel(server, bmSel(ort, bmRadius(d)), 'Welle ' + welle + ' geschafft', 'Naechste Welle in ' + BM_WELLEN_PAUSE + ' s')
    bmLog('Welle ' + welle + ' geschafft')
  }
}

// ergebnis: geschafft, gescheitert, abgebrochen
function bmRaidEnde(server, ergebnis, grund) {
  let d = bmDaten(server)
  let ort = bmOrtStufe(d, bmI(d, 'bm_raid_stufe', bmStufe(d)))
  let stufe = 0
  let hm = null
  let reste = bmEntitiesMitTag(server, 'blutmond', null)
  for (let i = 0; i < reste.length; i++) bmEntfernen(reste[i])
  bmSpawnQueue = []
  bmBossbarsWeg(server)
  if (bmB(d, 'bm_zeit_gestoppt')) {
    bmCmd(server, 'gamerule doDaylightCycle true')
    d.putBoolean('bm_zeit_gestoppt', false)
  }
  let z = bmZeit(server)
  d.putString('bm_phase', (z.ok && z.tz >= 13000 && z.tz < 23000) ? 'blutnacht' : 'ruhe')
  d.putInt('bm_welle', 0)
  d.putInt('bm_pause_bis', 0)

  if (ergebnis === 'geschafft') {
    d.putInt('bm_siege', bmI(d, 'bm_siege', 0) + 1)
    bmAlle(server, 'Der Blutmond ist besiegt. Die Nacht geht weiter.')
    stufe = bmI(d, 'bm_raid_stufe', bmStufe(d))
    if (stufe === 0 && bmStufe(d) === 0) {
      d.putInt('bm_stufe', 1)
      d.putInt('bm_ringe_frei', 1)
      d.putBoolean('bm_ring1', true)
      bmRahmenAbgleichen(server, 1)
      bmAlle(server, 'Das Licht reicht nun bis Ring 1. Ring 1 ist frei, und am Podest erscheint der erste Rahmen.')
    } else if (stufe >= 1 && !bmB(d, 'bm_raid_schluessel')) {
      // Rueckfall, falls der Hauptmann ohne Tod verschwand (z. B. /blutmond welle)
      d.putBoolean('bm_raid_schluessel', true)
      d.putBoolean('bm_schluessel_' + stufe, true)
      hm = d.contains('bm_hm_x') ? { x: bmI(d, 'bm_hm_x', 0) + 0.5, y: bmI(d, 'bm_hm_y', 0), z: bmI(d, 'bm_hm_z', 0) + 0.5 } : (ort ? { x: ort.x + 0.5, y: ort.y + 1, z: ort.z + 0.5 } : null)
      if (hm) bmSchluesselFallen(server, stufe, hm)
      bmAlle(server, 'Der Hauptmann hinterlaesst einen Schattenschluessel. Das Portal auf Ring ' + stufe + ' kann geoeffnet werden.')
    }
    if (ort) {
      bmTitel(server, bmSel(ort, bmRadius(d)), 'Sieg', 'Der Blutmond weicht')
      bmTon(server, bmSel(ort, bmRadius(d)), BM_TON_SIEG)
    }
  } else {
    bmAlle(server, 'Der Blutmond zieht ab. Die Nacht geht weiter.')
    if (ort && ergebnis === 'gescheitert') bmTitel(server, bmSel(ort, bmRadius(d)), 'Niederlage', grund)
  }
  bmLog('Raid ' + bmI(d, 'bm_raid_id', 0) + ' ' + ergebnis + (grund ? ' (' + grund + ')' : '') + ', ' + reste.length + ' Gegner entfernt')
}

function bmSekunde(server) {
  let d = bmDaten(server)
  let z = bmZeit(server)
  let phase = bmPhase(d)
  let ort = bmOrt(d)
  if (!z.ok) bmFehlerLog('Zeit', 'Tageszeit nicht lesbar, kein automatischer Blutmond')

  if (z.ok && bmIstBlutTag(z.tag) && phase !== 'raid') {
    if (z.tz < 13000 && bmI(d, 'bm_warn1', -1) !== z.tag) {
      d.putInt('bm_warn1', z.tag)
      if (bmRaidMoeglich(d) && ort) bmAlle(server, 'Heute Nacht steigt der Blutmond. Der Raid trifft ' + (bmStufe(d) === 0 ? 'den Spawn bei ' + bmOrtText(ort) : (BM_KOORDINATEN_RING ? 'die Struktur auf Ring ' + bmStufe(d) + ' bei ' + bmOrtText(ort) : 'die verborgene Struktur auf Ring ' + bmStufe(d))) + '.')
      else bmAlle(server, 'Heute Nacht steigt der Blutmond.')
      bmTitel(server, '@a', 'Blutmond', 'heute Nacht')
    }
    if (z.tz >= 11000 && z.tz < 13000 && bmI(d, 'bm_warn2', -1) !== z.tag) {
      d.putInt('bm_warn2', z.tag)
      if (bmRaidMoeglich(d) && ort) bmAlle(server, 'Die Sonne sinkt. Sammelt euch ' + bmOrtOeffentlich(d, ort) + ' (mindestens ' + bmMinSpieler(d) + ' Spieler). Ab der Abenddaemmerung sind Betten gesperrt.')
      else bmAlle(server, 'Die Sonne sinkt. Ab der Abenddaemmerung sind Betten gesperrt.')
    }
    if (z.tz >= 13000 && z.tz < 22000 && bmI(d, 'bm_start_tag', -1) !== z.tag) {
      d.putInt('bm_start_tag', z.tag)
      bmNachtBeginn(server, d, z)
      return
    }
  }
  bmAufwecken(server)
  bmEcPruefen(server, d, z)
  if (bmBlutnachtAktiv(d)) bmAtmosphaere(server)
  if (phase === 'raid') bmRaidTick(server, d, z)
  else if (phase === 'blutnacht' && z.ok && (z.tz >= 23000 || z.tz < 13000 || z.tag !== bmI(d, 'bm_start_tag', z.tag))) {
    d.putString('bm_phase', 'ruhe')
    bmStarkeFreigeben(server)
    bmAlle(server, 'Der Blutmond geht unter.')
    bmLog('Blutnacht vorbei')
  }
}

function bmQueuesAbarbeiten(server) {
  if (bmSpawnQueue.length > 0) {
    let d = bmDaten(server)
    let ort = bmOrt(d)
    let rid = bmRaidTag(d)
    for (let i = 0; i < BM_SPAWNS_JE_TICK && bmSpawnQueue.length > 0; i++) {
      let s = bmSpawnQueue.shift()
      if (!ort || bmPhase(d) !== 'raid' || s.rid !== rid) continue
      let g = BM_GEGNER[s.key]
      let tags = ['blutmond', 'bm_aktiv', s.rid].concat(g.tags || [])
      bmSummon(server, g.id, bmSpawnPunkt(server, ort), tags, g.nbt, true)
    }
  }
  for (let i = 0; i < 10 && bmExtraQueue.length > 0; i++) {
    let s = bmExtraQueue.shift()
    bmSummon(server, s.id, s, ['bm_stark'], '', false)
  }
}

// ===================== BLUTNACHT: STAERKERE MONSTER =====================

function bmIstMonster(e) {
  try {
    if (BM_ENEMY === null) BM_ENEMY = Java.loadClass('net.minecraft.world.entity.monster.Enemy')
    return e instanceof BM_ENEMY
  } catch (x) {}
  try { return String(e.getType().getCategory().getName()) === 'monster' } catch (x) { return false }
}

function bmVerstaerken(e) {
  e.addTag('bm_stark_ok')
  if (BM_ATTR === null) {
    let RL = Java.loadClass('net.minecraft.resources.ResourceLocation')
    BM_ATTR = {
      a: Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes'),
      Mod: Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier'),
      op: Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation').ADD_MULTIPLIED_BASE,
      leben: RL.fromNamespaceAndPath('kubejs', 'blutmond_leben'),
      schaden: RL.fromNamespaceAndPath('kubejs', 'blutmond_schaden')
    }
  }
  let paare = [[BM_ATTR.a.MAX_HEALTH, BM_ATTR.leben, BM_BLUTMOND_LEBEN], [BM_ATTR.a.ATTACK_DAMAGE, BM_ATTR.schaden, BM_BLUTMOND_SCHADEN]]
  for (let i = 0; i < paare.length; i++) {
    if (paare[i][2] <= 0) continue
    let inst = e.getAttribute(paare[i][0])
    if (inst && !inst.hasModifier(paare[i][1])) inst.addPermanentModifier(new BM_ATTR.Mod(paare[i][1], paare[i][2], BM_ATTR.op))
  }
  e.setHealth(e.getMaxHealth())
}

function bmNatuerlicherSpawn(ev) {
  if (!BM_BLUTMOND_UEBERALL) return
  if (String(ev.getSpawnType()) !== 'NATURAL') return
  let e = ev.getEntity()
  if (!bmIstMonster(e) || !bmImOverworld(e)) return
  let server = e.getServer()
  if (!server) return
  let d = bmDaten(server)
  if (!bmBlutnachtAktiv(d)) return
  let p = { x: Number(ev.getX()), y: Number(ev.getY()), z: Number(ev.getZ()) }
  let ort = bmOrt(d)
  if (bmPhase(d) === 'raid' && ort && bmAbstandH(p, ort) < BM_RAID_RADIUS + 16) return
  e.addTag('bm_stark')
  let id = bmTypId(e)
  if (id === '' || BM_EXTRA_NICHT.indexOf(id) >= 0) return
  let extra = Math.floor(BM_BLUTMOND_EXTRA_SPAWN)
  if (Math.random() < BM_BLUTMOND_EXTRA_SPAWN - extra) extra++
  for (let i = 0; i < extra && bmExtraQueue.length < BM_EXTRA_PUFFER; i++) bmExtraQueue.push({ id: id, x: p.x, y: p.y, z: p.z })
}

// ===================== BEFEHLE =====================

function bmAntwort(src, text) {
  try { src.sendSystemMessage(BM_Component.literal('[Blutmond] ' + text)) } catch (e) { bmLog(text) }
}
function bmSpielerVon(src) { try { return src.getPlayer() } catch (e) { return null } }

// stufe -1 = aktuelle Stufe
function bmBefehlOrt(src, stufe) {
  let p = bmSpielerVon(src)
  let d = null
  let pos = null
  let k = ''
  if (!p) { bmAntwort(src, 'Nur im Spiel moeglich.'); return 0 }
  if (!bmImOverworld(p)) { bmAntwort(src, 'Der Raid-Platz muss in der Oberwelt liegen.'); return 0 }
  d = bmDaten(src.getServer())
  bmUebernehmen(d)
  if (bmPhase(d) === 'raid') { bmAntwort(src, 'Waehrend eines Raids nicht moeglich.'); return 0 }
  if (stufe < 0) stufe = Math.min(bmStufe(d), BM_RINGE)
  pos = bmPos(p)
  k = 'bm_ort_' + stufe + '_'
  d.putInt(k + 'x', Math.floor(pos.x))
  d.putInt(k + 'y', Math.floor(pos.y))
  d.putInt(k + 'z', Math.floor(pos.z))
  bmAntwort(src, 'Raid-Platz fuer ' + (stufe === 0 ? 'den Spawn (Stufe 0)' : 'Ring ' + stufe) + ' gesetzt: ' + bmOrtText(bmOrtStufe(d, stufe)))
  bmLog('Raid-Platz Stufe ' + stufe + ' gesetzt: ' + bmOrtText(bmOrtStufe(d, stufe)))
  return 1
}

function bmBefehlPodest(src) {
  let p = bmSpielerVon(src)
  let server = src.getServer()
  let d = bmDaten(server)
  let pos = null
  if (!p) { bmAntwort(src, 'Nur im Spiel moeglich.'); return 0 }
  bmUebernehmen(d)
  pos = bmPos(p)
  d.putInt('bm_podest_x', Math.floor(pos.x))
  d.putInt('bm_podest_y', Math.floor(pos.y))
  d.putInt('bm_podest_z', Math.floor(pos.z))
  bmRahmenAbgleichen(server, Math.min(12, bmStufe(d)))
  bmAntwort(src, 'Podest gesetzt: Mitte ' + bmOrtText(bmPodest(d)) + ', Rahmen gesetzt: ' + Math.min(12, bmStufe(d)) + ' von 12. Die 12 Rahmen liegen auf deiner Fusshoehe um ein 3x3-Loch.')
  return 1
}

function bmBefehlStufe(src, stufe) {
  let server = src.getServer()
  let d = bmDaten(server)
  if (bmPhase(d) === 'raid') { bmAntwort(src, 'Erst den Raid beenden: /blutmond stop'); return 0 }
  bmUebernehmen(d)
  d.putInt('bm_stufe', stufe)
  d.putInt('bm_ringe_frei', Math.min(BM_RINGE, stufe))
  d.putBoolean('bm_ring1', stufe >= 1)
  // damit ein Blutmond am selben Tag erneut ausloest (Tests)
  d.remove('bm_start_tag'); d.remove('bm_warn1'); d.remove('bm_warn2')
  bmRahmenAbgleichen(server, Math.min(12, stufe))
  bmAntwort(src, 'Stufe ' + stufe + ' gesetzt, Ringe frei: ' + Math.min(BM_RINGE, stufe) + ', Rahmen: ' + Math.min(12, stufe) + (bmPodest(d) ? '' : ' (kein Podest gesetzt)'))
  return 1
}

function bmBefehlBoss(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  let ring = bmStufe(d)
  if (ring < 1 || ring > BM_RINGE) { bmAntwort(src, ring === 0 ? 'Stufe 0: Erst den Spawn-Raid gewinnen.' : 'Alle Bosse sind besiegt.'); return 0 }
  bmBossBesiegt(server, ring)
  bmAntwort(src, 'Boss von Ring ' + ring + ' als besiegt gezaehlt.')
  return 1
}

function bmBefehlSchluessel(src) {
  let p = bmSpielerVon(src)
  let d = bmDaten(src.getServer())
  let ring = Math.max(1, Math.min(BM_RINGE, bmStufe(d)))
  let pos = null
  if (!p) { bmAntwort(src, 'Nur im Spiel moeglich.'); return 0 }
  pos = bmPos(p)
  bmSchluesselFallen(src.getServer(), ring, { x: pos.x, y: pos.y, z: pos.z })
  bmAntwort(src, 'Schattenschluessel fuer Ring ' + ring + ' fallen gelassen.')
  return 1
}

function bmBefehlStart(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  bmUebernehmen(d)
  let ort = bmOrt(d)
  if (bmFertig(d)) { bmAntwort(src, 'Alle Stufen sind abgeschlossen, es gibt keinen Raid mehr.'); return 0 }
  if (!ort) { bmAntwort(src, 'Erst den Raid-Platz fuer diese Stufe setzen: /blutmond ort'); return 0 }
  if (bmPhase(d) === 'raid') { bmAntwort(src, 'Es laeuft schon ein Raid.'); return 0 }
  let z = bmZeit(server)
  let teilnehmer = bmSpielerNahe(server, ort, bmRadius(d))
  let p = bmSpielerVon(src)
  if (teilnehmer.length === 0 && p) teilnehmer = [p]
  d.putInt('bm_start_tag', z.tag)
  bmRaidStart(server, d, z, ort, teilnehmer)
  bmEcStarten(d, z)
  return 1
}

function bmBefehlWelle(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  if (bmPhase(d) !== 'raid') { bmAntwort(src, 'Es laeuft kein Raid.'); return 0 }
  let z = bmZeit(server)
  let welle = bmI(d, 'bm_welle', 0)
  if (bmI(d, 'bm_pause_bis', 0) > 0) {
    d.putInt('bm_pause_bis', z.spiel)
    bmAntwort(src, 'Pause uebersprungen, Welle ' + (welle + 1) + ' startet.')
    return 1
  }
  bmSpawnQueue = []
  let gegner = bmEntitiesMitTag(server, 'bm_aktiv', bmRaidTag(d))
  for (let i = 0; i < gegner.length; i++) bmEntfernen(gegner[i])
  if (welle >= BM_WELLEN.length) { bmRaidEnde(server, 'geschafft', 'uebersprungen'); return 1 }
  d.putInt('bm_pause_bis', z.spiel + 20)
  bmAntwort(src, 'Welle ' + welle + ' beendet (' + gegner.length + ' Gegner entfernt), Welle ' + (welle + 1) + ' startet.')
  return 1
}

function bmBefehlStop(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  let phase = bmPhase(d)
  if (phase === 'raid') bmRaidEnde(server, 'abgebrochen', 'Befehl')
  if (bmPhase(d) === 'blutnacht') bmAlle(server, 'Der Blutmond geht unter.')
  if (phase !== 'ruhe') bmEcBeenden(server)
  d.putString('bm_phase', 'ruhe')
  bmAntwort(src, phase === 'ruhe' ? 'Es lief nichts.' : 'Beendet. Kein Blutmond mehr aktiv.')
  return 1
}

function bmBefehlNacht(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  if (bmPhase(d) === 'raid') { bmAntwort(src, 'Es laeuft ein Raid.'); return 0 }
  let z = bmZeit(server)
  if (z.ok && (z.tz < 13000 || z.tz >= 23000)) bmZeitSetzen(server, z.tag, 13000)
  d.putInt('bm_start_tag', z.tag)
  d.putString('bm_phase', 'blutnacht')
  bmEcStarten(d, z)
  bmAlle(server, 'Blutnacht ohne Raid (Test): Die Monster sind verstaerkt.')
  bmAntwort(src, 'Blutnacht laeuft bis zum Morgen. Ende vorher mit /blutmond stop.')
  return 1
}

function bmBefehlZuruecksetzen(src) {
  let d = bmDaten(src.getServer())
  if (bmPhase(d) === 'raid') { bmAntwort(src, 'Erst den Raid beenden: /blutmond stop'); return 0 }
  let keys = ['bm_ring1', 'bm_siege', 'bm_warn1', 'bm_warn2', 'bm_start_tag']
  for (let i = 0; i < keys.length; i++) d.remove(keys[i])
  for (let r = 1; r <= BM_RINGE; r++) d.remove('bm_schluessel_' + r)
  d.putInt('bm_stufe', 0)
  d.putInt('bm_ringe_frei', 0)
  bmRahmenAbgleichen(src.getServer(), 0)
  bmAntwort(src, 'Zurueck auf Stufe 0: Ringe gesperrt, Rahmen entfernt, Siege und Ankuendigungen geloescht. Raid-Plaetze und Podest bleiben.')
  return 1
}

function bmBefehlStatus(src) {
  let server = src.getServer()
  let d = bmDaten(server)
  let z = bmZeit(server)
  let phase = bmPhase(d)
  bmUebernehmen(d)
  bmAntwort(src, 'Version ' + BM_VERSION + ', Phase: ' + phase + ', Stufe ' + bmStufe(d) + (bmFertig(d) ? ' (alle abgeschlossen)' : ' (' + (bmStufe(d) === 0 ? 'Spawn' : 'Ring ' + bmStufe(d)) + ')') +
    ', Raid-Platz: ' + bmOrtText(bmOrt(d)) + ', Umkreis ' + bmRadius(d) + ', mindestens ' + bmMinSpieler(d) + ' Spieler')
  if (z.ok) {
    let naechster = bmNaechsterBlutTag(z.tag, z.tz)
    bmAntwort(src, 'Nacht ' + (z.tag + 1) + ', Uhrzeit ' + z.tz + ', naechster Blutmond in Nacht ' + (naechster + 1) +
      (naechster === z.tag ? ' (heute)' : ' (in ' + (naechster - z.tag) + ' Tagen)') +
      (bmI(d, 'bm_start_tag', -1) === z.tag ? ', heute schon ausgeloest (erneut nur nach /blutmond stufe oder zuruecksetzen)' : ''))
  } else bmAntwort(src, 'Tageszeit nicht lesbar: kein automatischer Blutmond, bitte Log schicken')
  bmAntwort(src, 'Ringe frei: ' + bmRingeFrei(d) + ' von ' + BM_RINGE + ', Rahmen: ' + Math.min(12, bmStufe(d)) + ' von 12, Podest: ' + bmOrtText(bmPodest(d)) +
    ', Schluessel Ring ' + bmStufe(d) + ': ' + (bmB(d, 'bm_schluessel_' + bmStufe(d)) ? 'erbeutet' : 'nein') + ', Siege: ' + bmI(d, 'bm_siege', 0))
  if (phase === 'raid') {
    let gegner = bmEntitiesMitTag(server, 'bm_aktiv', bmRaidTag(d)).length
    let min = Math.floor((z.spiel - bmI(d, 'bm_start', z.spiel)) / 1200)
    bmAntwort(src, 'Raid ' + bmI(d, 'bm_raid_id', 0) + ': Welle ' + bmI(d, 'bm_welle', 0) + ' von ' + BM_WELLEN.length +
      (bmI(d, 'bm_pause_bis', 0) > 0 ? ' (Pause)' : '') + ', Gegner uebrig ' + gegner + ', noch zu spawnen ' + bmSpawnQueue.length +
      ', Teilnehmer ' + bmI(d, 'bm_n', 0) + ' (' + bmS(d, 'bm_namen', '') + '), seit ' + min + ' min')
  }
  return 1
}

// eigene Funktion je Zahl, damit jede Unterbefehl-Zahl ihren eigenen Wert behaelt (Rhino)
function bmOrtBefehlFuer(n) { return ctx => bmBefehl(ctx, src => bmBefehlOrt(src, n)) }
function bmStufeBefehlFuer(n) { return ctx => bmBefehl(ctx, src => bmBefehlStufe(src, n)) }

function bmBefehl(ctx, fn) {
  try { return fn(ctx.source) } catch (e) { bmFehlerLog('Befehl', e); bmAntwort(ctx.source, 'Fehler: ' + e); return 0 }
}

ServerEvents.commandRegistry(event => {
  let C = event.commands
  let ort = C.literal('ort').executes(ctx => bmBefehl(ctx, src => bmBefehlOrt(src, -1)))
  let stufe = C.literal('stufe')
  for (let i = 0; i <= BM_RINGE + 1; i++) {
    if (i <= BM_RINGE) ort = ort.then(C.literal(String(i)).executes(bmOrtBefehlFuer(i)))
    stufe = stufe.then(C.literal(String(i)).executes(bmStufeBefehlFuer(i)))
  }
  let root = C.literal('blutmond').requires(s => s.hasPermission(2))
    .then(ort)
    .then(C.literal('podest').executes(ctx => bmBefehl(ctx, bmBefehlPodest)))
    .then(C.literal('status').executes(ctx => bmBefehl(ctx, bmBefehlStatus)))
  if (BM_TESTBEFEHLE) {
    root = root
      .then(C.literal('start').executes(ctx => bmBefehl(ctx, bmBefehlStart)))
      .then(C.literal('welle').executes(ctx => bmBefehl(ctx, bmBefehlWelle)))
      .then(C.literal('stop').executes(ctx => bmBefehl(ctx, bmBefehlStop)))
      .then(C.literal('nacht').executes(ctx => bmBefehl(ctx, bmBefehlNacht)))
      .then(C.literal('zuruecksetzen').executes(ctx => bmBefehl(ctx, bmBefehlZuruecksetzen)))
      .then(stufe)
      .then(C.literal('boss').executes(ctx => bmBefehl(ctx, bmBefehlBoss)))
      .then(C.literal('schluessel').executes(ctx => bmBefehl(ctx, bmBefehlSchluessel)))
  }
  event.register(root)
})

// ===================== EREIGNISSE =====================

ServerEvents.tick(event => {
  try {
    let server = event.server
    if (bmErsterTick) {
      bmErsterTick = false
      bmUebernehmen(bmDaten(server))
      // Nach /reload sind die Warteschlangen leer: ein laufender Raid wird sauber beendet.
      if (bmPhase(bmDaten(server)) === 'raid') bmRaidEnde(server, 'abgebrochen', 'Skript neu geladen')
      if (!bmBlutnachtAktiv(bmDaten(server))) bmStarkeFreigeben(server)
    }
    bmQueuesAbarbeiten(server)
    bmTick++
    if (bmTick % 20 === 0) {
      let d = bmDaten(server)
      d.putInt('bm_uhr', bmI(d, 'bm_uhr', 0) + 20)
      bmSekunde(server)
    }
  } catch (e) { bmFehlerLog('Tick', e) }
})

ServerEvents.loaded(event => {
  try {
    let d = bmDaten(event.server)
    if (bmPhase(d) === 'raid') bmRaidEnde(event.server, 'abgebrochen', 'Neustart')
  } catch (e) { bmFehlerLog('Serverstart', e) }
})

// Raid-Gegner aus alten oder abgebrochenen Raids nicht wieder auftauchen lassen,
// Monster der Blutnacht verstaerken.
EntityEvents.death(event => {
  let e = null
  try {
    e = event.entity
    if (bmHatTag(e, 'bm_anfuehrer')) bmHauptmannTot(e.getServer(), e)
  } catch (x) { bmFehlerLog('Tod', x) }
})

EntityEvents.spawned(event => {
  try {
    let e = event.entity
    if (bmHatTag(e, 'blutmond')) {
      let server = e.getServer()
      let d = bmDaten(server)
      if (bmPhase(d) !== 'raid' || !bmHatTag(e, bmRaidTag(d))) { event.cancel(); return }
    }
    if (bmHatTag(e, 'bm_stark') && !bmHatTag(e, 'bm_stark_ok')) bmVerstaerken(e)
  } catch (x) { bmFehlerLog('Spawn', x) }
})

BlockEvents.rightClicked(event => {
  if (!BM_BETTEN_SPERREN) return
  try {
    let id = String(event.block.id)
    if (id.indexOf('_bed') < 0) return
    if (!bmBettGesperrt(event.player.getServer())) return
    bmBettMeldung(event.player)
    event.cancel()
  } catch (x) { bmFehlerLog('Bett', x) }
})

// Natuerliche Spawns erkennen. Fehler hier wuerden den Server abstuerzen lassen,
// deshalb wird alles abgefangen.
NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.living.FinalizeSpawnEvent'), ev => {
  try { bmNatuerlicherSpawn(ev) } catch (x) { bmFehlerLog('FinalizeSpawn', x) }
})

// Schlafen verhindern: NeoForge fragt vor dem Hinlegen, ob der Spieler schlafen darf.
let BM_SCHLAF_PROBLEM = null
try {
  NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.entity.player.CanPlayerSleepEvent'), ev => {
    let p = null
    try {
      p = ev.getEntity()
      if (!bmBettGesperrt(p.getServer())) return
      if (BM_SCHLAF_PROBLEM === null) BM_SCHLAF_PROBLEM = Java.loadClass('net.minecraft.world.entity.player.Player$BedSleepingProblem').OTHER_PROBLEM
      ev.setProblem(BM_SCHLAF_PROBLEM)
      bmBettMeldung(p)
    } catch (x) { bmFehlerLog('Schlaf', x) }
  })
} catch (x) { bmFehlerLog('Schlaf-Ereignis', x) }

console.info('[Blutmond] Skript Version ' + BM_VERSION + ' geladen')
