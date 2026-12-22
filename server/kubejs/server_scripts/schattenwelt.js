// =====================================================================
//  EifelCraft - SCHATTENWELT (Prototyp)
//  Datei:    kubejs/server_scripts/schattenwelt.js
//  Braucht:  Datenpaket eifelcraft_schattenwelt (Dimension, Vorlagen, Beute)
//            -> world/datapacks/, wirkt erst nach einem Neustart
//            kubejs/startup_scripts/schattenwelt_bloecke.js + kubejs/assets
//            (Portalbloecke, auf Server UND allen Spielern)
//  Neu laden: /reload (nur dieses Skript, kein Neustart noetig)
//
//  Inhalt: Ringportale mit Zugangsitem, Instanzen mit zufaelligem Dungeon
//  aus dem Ring-Pool, fester Mini-Boss je Portal, Portalfenster, Sperre,
//  Cooldown je Portal und je Spieler, Resets, Graeber, Friedhof im Vorhof,
//  Altaere (Ominous Vaults als Schloss) mit Boss-Schluesseln,
//  zufaellig gebaute Labyrinth-Dungeons (schattenlabyrinth.js, seit 0.3a),
//  Abenteuermodus und Sperren in der Schattenwelt.
//
//  Regeln fuer dieses Skript (Rhino, siehe Blutmond-/Flugpferde-Protokoll):
//  - const nur auf oberster Ebene, in Funktionen nur let
//  - Deklarationen nur direkt im Funktionsrumpf, nie in Schleife/if/try
//  - Texte nur ASCII (ae, oe, ue, ss)
//  - Alle Namen beginnen mit SW_ oder sw (gemeinsamer Namensraum)
// =====================================================================

const SW_VERSION = '0.3a'

// =====================================================================
//  STELLWERTE  (nach Aenderung: /reload)
// =====================================================================

// ---- Dimensionen ----------------------------------------------------
const SW_DIM = 'eifelcraft:schattenwelt'      // aus dem Datenpaket
const SW_PORTAL_DIM = 'minecraft:overworld'   // hier liegen Ringportale und Spawn-Portal

// ---- Zeiten ---------------------------------------------------------
const SW_PORTAL_OFFEN_MIN = 10   // so lange bleibt ein geoeffnetes Portal betretbar (alle in dieselbe Instanz)
const SW_COOLDOWN_MIN = 30       // Cooldown je Portal nach Clear oder Fail
const SW_SPIELER_COOLDOWN_MIN = 30  // Cooldown je Spieler und Portal, startet beim Verlassen der Instanz (auch Spaeher, Tod)
const SW_LEER_MIN = 25           // Instanz leer, aber Spieler darin ausgeloggt: nach so vielen Minuten geloescht (ohne Cooldown)
const SW_LOGOUT_MIN = 10         // laenger in einer Instanz ausgeloggt -> beim Login auf dem Friedhof
const SW_LOGOUT_ALS_TOD = false  // true: wer zu lange weg war, verliert sein Inventar ins Grab (wie ein Tod)
const SW_AUFBAU_WARTEN_S = 3     // Wartezeit nach dem Oeffnen, bis die Chunks geladen sind
const SW_AUFBAU_VERSUCHE = 5     // so oft wird der Aufbau versucht, danach Schluessel zurueck
const SW_ARENA_LEER_S = 10       // so lange niemand lebend im Bossraum -> Boss setzt sich zurueck (Leash)
const SW_BOSS_COUNTDOWN_S = 3    // Sekunden zwischen Betreten des Bossraums und Erscheinen des Bosses

// ---- Gegenstaende (Platzhalter) --------------------------------------
const SW_ZUGANG_JE_RING = 'kubejs:dungeonschluessel_r'  // + Ringnummer: oeffnet jedes Dungeon-Portal dieses Rings
const SW_ZUGANG_ITEM = 'minecraft:trial_key'        // Test-Schluessel fuer alle Ringe (nur mit SW_TESTBEFEHLE)
const SW_ZUGANG_NAME = 'Dungeonschluessel'
const SW_SCHLUESSEL_ITEM = 'minecraft:ominous_trial_key'  // Boss-Schluessel (ab dem 2. Sieg ueber einen Mini-Boss)
const SW_SCHLUESSEL_JE_SIEG = 1  // so viele Boss-Schluessel je Sieg, je an einen zufaelligen Teilnehmer
const SW_GESPERRTE_ITEMS = [                         // in der Schattenwelt nicht benutzbar
  'minecraft:ender_pearl',
  'minecraft:chorus_fruit'
]
const SW_RUECKZUG = false         // false: raus aus einem Dungeon nur durch Sieg oder Tod (vor dem Start noch einmal entscheiden)
const SW_ELYTRA_SPERREN = true    // Gleiten wird in der Schattenwelt sofort beendet
const SW_ABENTEUER = true         // Abenteuermodus in der ganzen Schattenwelt

// ---- Pferde ----------------------------------------------------------
const SW_PFERDE = ['minecraft:horse', 'minecraft:donkey', 'minecraft:mule',
  'minecraft:skeleton_horse', 'minecraft:zombie_horse', 'minecraft:camel']
const SW_PFERD_TEXT = 'Dein Pferd wagt sich nicht in die Schatten.'
const SW_PFERD_TON = 'minecraft:entity.horse.angry'

// ---- Graeber ---------------------------------------------------------
const SW_GRAB_UEBERALL = true    // true: Grab auch ausserhalb der Schattenwelt (am Todesort)
const SW_GRAB_BLOCK = 'minecraft:player_head'

// ---- Vorhof und Friedhof (Koordinaten in der Schattenwelt) -------------
const SW_FRIEDHOF_START = false  // false: Spawn-Portal erst nach "/schattenwelt friedhof an" offen
const SW_VORHOF_VORLAGE = { vorlage: 'eifelcraft:schattenwelt/vorhof', x: -16, y: 63, z: -16 }
const SW_VORHOF_BEREICH = { min: { x: -24, y: 50, z: -24 }, max: { x: 24, y: 90, z: 60 } }
const SW_VORHOF_ANKUNFT = { x: 0.5, y: 64, z: 0.5, yaw: 0 }       // Ankunft vom Spawn-Portal
const SW_VORHOF_AUSGANG = { achse: 'x', x1: -1, x2: 1, y1: 64, y2: 67, z: -11 }  // weisses Portal zurueck zum Spawn (Innenflaeche)
const SW_FRIEDHOF_SPAWN = { x: 0.5, y: 64, z: 12.5, yaw: 0 }      // Respawn nach Tod in der Schattenwelt
const SW_FRIEDHOF_ERSTES = { x: -9, y: 64, z: 16 }                // erstes Grab
const SW_FRIEDHOF_SPALTEN = 7
const SW_FRIEDHOF_ABSTAND = 3
const SW_FRIEDHOF_BODEN = 'minecraft:soul_soil'                   // wird unter Graebern ausserhalb der Vorlage gesetzt
const SW_TRESOR = { x: -3000, y: 10, z: 0 }                       // unsichtbarer Grab-Tresor (32 x 32 Plaetze)

// ---- Portale ----------------------------------------------------------
//  Eigene Bloecke aus schattenwelt_bloecke.js. Endung _x: Portal laeuft entlang x
//  (duenn in z), _z: entlang z. Schwarz = hinein, weiss = hinaus.
const SW_BLOCK_SCHWARZ = 'kubejs:schattenportal_schwarz'
const SW_BLOCK_WEISS = 'kubejs:schattenportal_weiss'
const SW_RAHMEN_MAX = 21         // groesste Innenflaeche eines Rahmens (Breite und Hoehe)
const SW_KLICK_ABSTAND = 2.5     // so nah muss man mit dem Zugangsitem am Rahmen stehen
const SW_RUECKKEHR = { x: 0, y: 0, z: 3, yaw: 0 }  // Rueckkehrpunkt relativ zur Portalmitte, falls kein Ziel gesetzt

// ---- Instanz-Raster in der Schattenwelt --------------------------------
const SW_PLATZ_START = { x: 1024, y: 64, z: 1024 }
const SW_PLATZ_ABSTAND = 512
const SW_PLATZ_REIHE = 4
const SW_PLATZ_MAX = 16          // hoechstens so viele Instanzen gleichzeitig
const SW_PLATZ_BOX = { min: { x: -8, y: -4, z: -8 }, max: { x: 88, y: 40, z: 148 } }  // Dungeon + Arena muessen hineinpassen
const SW_ARENA_VERSATZ = { x: 16, y: 0, z: 96 }                   // Lage der Arena im Platz
const SW_TEILE_JE_TICK = 1       // so viele Bausteine je Tick setzen bzw. raeumen (kleiner = weniger Ruckeln)

// ---- Ringportale ------------------------------------------------------
//  pool: Dungeon-Pool  |  boss: fester Mini-Boss dieses Portals
//  Rahmen per "/schattenwelt setportal <id>" (im leeren Rahmen stehen),
//  Rueckkehrpunkt per "/schattenwelt setziel <id>"
const SW_PORTALE = {
  test_1: { ring: 1, pool: 'ring1', boss: 'schattenvogt' },
  test_2: { ring: 1, pool: 'ring1', boss: 'moderfuerst' }
}

// ---- Dungeon-Pools je Ring (ein Dungeon laeuft nie doppelt gleichzeitig) ---
//  'labyrinth' = jedes Mal neu gewuerfelt, passend zum Ring des Portals
const SW_POOLS = {
  ring1: ['labyrinth']
}

// ---- Dungeons ----------------------------------------------------------
//  Alle Koordinaten relativ zum Platz (= Ursprung der ersten Vorlage).
//  teile: Vorlagen (Strukturdateien, je hoechstens 48 Bloecke pro Seite beim Speichern)
//  start: Ankunft  |  rueckzug: weisses Portal zurueck zum Ringportal  |  tor: schwarzes Portal in den Bossraum
//  Portale: Innenflaeche { achse, x1..x2 (bzw. z1..z2), y1..y2, z (bzw. x) }
//  mobs: werden beim Aufbau einmal gesetzt und erscheinen nicht neu
const SW_DUNGEONS = {
  gewoelbe: {
    name: 'Das Gewoelbe',
    teile: [{ vorlage: 'eifelcraft:schattenwelt/gewoelbe', x: 0, y: 0, z: 0 }],
    start: { x: 7.5, y: 1, z: 4.5, yaw: 0 },
    rueckzug: { achse: 'x', x1: 6, x2: 8, y1: 1, y2: 3, z: 1 },
    tor: { achse: 'x', x1: 6, x2: 8, y1: 1, y2: 4, z: 44 },
    mobs: [
      { e: 'minecraft:zombie', x: 7.5, y: 1, z: 11.5 },
      { e: 'minecraft:zombie', x: 4.5, y: 1, z: 18.5 },
      { e: 'minecraft:zombie', x: 10.5, y: 1, z: 19.5 },
      { e: 'minecraft:skeleton', x: 7.5, y: 1, z: 22.5 },
      { e: 'minecraft:skeleton', x: 3.5, y: 1, z: 33.5 },
      { e: 'minecraft:skeleton', x: 11.5, y: 1, z: 33.5 },
      { e: 'minecraft:spider', x: 7.5, y: 1, z: 31.5 },
      { e: 'minecraft:zombie', x: 7.5, y: 1, z: 39.5 }
    ]
  },
  ruine: {
    name: 'Die Ruine',
    teile: [{ vorlage: 'eifelcraft:schattenwelt/ruine', x: 0, y: 0, z: 0 }],
    start: { x: 10.5, y: 1, z: 4.5, yaw: 0 },
    rueckzug: { achse: 'x', x1: 9, x2: 11, y1: 1, y2: 3, z: 1 },
    tor: { achse: 'x', x1: 9, x2: 11, y1: 1, y2: 4, z: 44 },
    mobs: [
      { e: 'minecraft:husk', x: 4.5, y: 1, z: 10.5 },
      { e: 'minecraft:husk', x: 15.5, y: 1, z: 15.5 },
      { e: 'minecraft:skeleton', x: 16.5, y: 1, z: 19.5 },
      { e: 'minecraft:skeleton', x: 4.5, y: 1, z: 25.5 },
      { e: 'minecraft:zombie', x: 10.5, y: 1, z: 27.5 },
      { e: 'minecraft:witch', x: 16.5, y: 1, z: 35.5 },
      { e: 'minecraft:husk', x: 6.5, y: 1, z: 37.5 },
      { e: 'minecraft:skeleton', x: 14.5, y: 1, z: 40.5 }
    ]
  }
}
const SW_MOB_NBT = 'PersistenceRequired:1b'   // fuer alle Dungeon-Mobs (Tags setzt das Skript)

// ---- Arenen (relativ zum Ursprung der Arena = Platz + SW_ARENA_VERSATZ) ---
//  eingang: Ankunft  |  boss: Erscheinungsort  |  ausgang: weisses Portal zurueck (fuellt sich erst nach dem Sieg)
//  bereich: Bossraum (wer hier steht, zaehlt als im Bossraum)
//  arena: 'ring' bei einem Mini-Boss nimmt die Arena in der Optik des Rings (schattenlabyrinth.js)
const SW_ARENEN = {
  arena_test: {
    teile: [{ vorlage: 'eifelcraft:schattenwelt/arena_test', x: 0, y: 0, z: 0 }],
    eingang: { x: 15.5, y: 1, z: 3.5, yaw: 0 },
    boss: { x: 15.5, y: 1, z: 18.5 },
    ausgang: { achse: 'x', x1: 14, x2: 16, y1: 1, y2: 4, z: 27 },
    bereich: { min: { x: 1, y: 0, z: 1 }, max: { x: 30, y: 14, z: 30 } }
  }
}

// ---- Mini-Bosse (Platzhalter: verstaerkte Vanilla-Mobs) -----------------
//  n = Spieler im Bossraum beim Erscheinen (danach fest):
//    Leben   = leben   * (1 + lebenJeSpieler   * (n - 1))
//    Schaden = schaden * (1 + schadenJeSpieler * (n - 1))
//    Wachen  = wachen.anzahl + floor(wachen.jeSpieler * (n - 1))
//  beute: Beutetabelle, einmal je Teilnehmer (wer zwischen Erscheinen und Tod im Bossraum war,
//         auch wenn er dabei gestorben ist; Tote nach dem Respawn, Abwesende beim Login)
const SW_MINIBOSSE = {
  schattenvogt: {
    name: 'Schattenvogt', ring: 1, arena: 'ring',
    entity: 'minecraft:vindicator',
    leben: 120, lebenJeSpieler: 0.6,
    schaden: 9, schadenJeSpieler: 0.15,
    nbt: 'HandItems:[{id:"minecraft:iron_axe",count:1},{}],HandDropChances:[0.0f,0.0f]',
    wachen: { entity: 'minecraft:skeleton', anzahl: 1, jeSpieler: 1,
      nbt: 'HandItems:[{id:"minecraft:bow",count:1},{}],HandDropChances:[0.0f,0.0f]' },
    beute: 'eifelcraft:schattenwelt/miniboss_test'
  },
  moderfuerst: {
    name: 'Moderfuerst', ring: 1, arena: 'ring',
    entity: 'minecraft:husk',
    leben: 100, lebenJeSpieler: 0.6,
    schaden: 7, schadenJeSpieler: 0.15,
    nbt: 'HandItems:[{id:"minecraft:iron_sword",count:1},{}],HandDropChances:[0.0f,0.0f],ArmorItems:[{},{},{id:"minecraft:chainmail_chestplate",count:1},{}],ArmorDropChances:[0.0f,0.0f,0.0f,0.0f]',
    wachen: { entity: 'minecraft:zombie', anzahl: 2, jeSpieler: 1, nbt: '' },
    beute: 'eifelcraft:schattenwelt/miniboss_test'
  }
}
const SW_BOSS_FARBE = 'purple'

// ---- Altaere (Ringboss-Struktur) ----------------------------------------
//  Je Mini-Boss ein Ominous Vault als Schloss. Das Skript faengt jeden Klick ab,
//  der Vault selbst gibt nie Beute.
//    versiegelt: Mini-Boss noch nie besiegt (dunkel)
//    frei:       erster Sieg geschafft, serverweit (leuchtet, zeigt den passenden Schluessel)
//    geladen:    Boss-Schluessel steckt (Schluessel schwebt ueber dem Vault)
//  Beim ersten Sieg ueber einen Mini-Boss steckt sein Schluessel von selbst.
//  Ringboss-Kampf: alle Altaere des Rings geladen, die Schluessel werden dabei verbraucht.
//  Setzen per "/schattenwelt setaltar <boss>" (Block unter den Fuessen, Front in Blickrichtung).
const SW_VAULT_FREI_RADIUS = 4    // so nah muss man stehen, damit ein freier Vault aufleuchtet

// ---- Toene --------------------------------------------------------------
const SW_TON_PORTAL = 'minecraft:block.respawn_anchor.charge'
const SW_TON_EINTRITT = 'minecraft:block.portal.travel'
const SW_TON_BOSS = 'minecraft:entity.wither.spawn'
const SW_TON_SIEG = 'minecraft:ui.toast.challenge_complete'
const SW_TON_ALTAR = 'minecraft:block.end_portal_frame.fill'
const SW_TON_GRAB = 'minecraft:block.soul_sand.break'

const SW_TESTBEFEHLE = true      // false schaltet oeffnen/reset/boss/schluessel/... ab

// =====================================================================
//  AB HIER CODE
// =====================================================================

const SW_LUFT = ['minecraft:air', 'minecraft:cave_air', 'minecraft:void_air']

// 41 Inventarplaetze: [Befehlsname, Inventarindex]
const SW_SLOTS = (function () {
  let a = []
  let i = 0
  for (i = 0; i < 9; i++) a.push(['hotbar.' + i, i])
  for (i = 0; i < 27; i++) a.push(['inventory.' + i, 9 + i])
  a.push(['armor.feet', 36])
  a.push(['armor.legs', 37])
  a.push(['armor.chest', 38])
  a.push(['armor.head', 39])
  a.push(['weapon.offhand', 40])
  return a
})()

let swS = null          // gespeicherter Zustand (JSON in den Serverdaten)
let swServer = null
let swDirty = false
let swTicks = 0
let swFehler = {}
let swWarte = []        // [{tick, fn}]
let swLetzterTp = {}    // name -> tick
let swLetzterHinweis = {}
let swLetzterKlick = {}
let swBoden = {}        // uuid -> letzte Bodenposition {dim,x,y,z}
let swZoneAlt = {}      // name -> Zone bei der letzten Pruefung
let swLevelCache = {}

// ---------------------------------------------------------------------
//  Grundfunktionen
// ---------------------------------------------------------------------

function swLog(m) {
  console.info('[Schattenwelt] ' + m)
}

function swErr(stelle, e) {
  if (!swFehler[stelle]) swFehler[stelle] = 0
  swFehler[stelle]++
  if (swFehler[stelle] <= 3) console.error('[Schattenwelt] Fehler in ' + stelle + ': ' + e)
}

function swNum(v) {
  let n = Number(v)
  if (isNaN(n)) n = Number(String(v))
  if (isNaN(n)) {
    try { n = Number(v.doubleValue()) } catch (e) { n = 0 }
  }
  if (isNaN(n)) n = 0
  return n
}

function swCmd(c) {
  try {
    swServer.runCommandSilent(c)
  } catch (e) {
    swErr('befehl', e + ' :: ' + c)
  }
}

function swIn(dim, c) {
  return 'execute in ' + dim + ' run ' + c
}

function swJ(t, farbe) {
  return '{"text":' + JSON.stringify(String(t)) + ',"color":"' + (farbe || 'gray') + '"}'
}

function swTell(name, t, farbe) {
  swCmd('tellraw ' + name + ' ' + swJ(t, farbe))
}

function swAlle(t, farbe) {
  swCmd('tellraw @a ' + swJ(t, farbe))
}

function swLeiste(name, t, farbe) {
  swCmd('title ' + name + ' actionbar ' + swJ(t, farbe))
}

function swTitel(name, t, unter, farbe) {
  swCmd('title ' + name + ' times 10 50 20')
  if (unter) swCmd('title ' + name + ' subtitle ' + swJ(unter, 'gray'))
  swCmd('title ' + name + ' title ' + swJ(t, farbe || 'dark_purple'))
}

function swTon(name, ton, hoehe) {
  if (!ton) return
  swCmd('execute at ' + name + ' run playsound ' + ton + ' master ' + name + ' ~ ~ ~ 1 ' + (hoehe || 1))
}

function swHinweis(name, t, farbe) {
  // Leistenhinweis hoechstens alle 3 Sekunden je Spieler
  if (swLetzterHinweis[name] && swTicks - swLetzterHinweis[name] < 60) return
  swLetzterHinweis[name] = swTicks
  swLeiste(name, t, farbe)
}

function swSpaeter(ticks, fn) {
  swWarte.push({ tick: swTicks + ticks, fn: fn })
}

function swF(v) {
  // Zahl fuer Befehle, hoechstens 2 Nachkommastellen
  return String(Math.round(swNum(v) * 100) / 100)
}

function swPos(p) {
  return swF(p.x) + ' ' + swF(p.y) + ' ' + swF(p.z)
}

function swAbs(o, rel) {
  return { x: o.x + rel.x, y: o.y + rel.y, z: o.z + rel.z, yaw: rel.yaw || 0, r: rel.r || 0 }
}

function swTp(name, dim, ziel) {
  swLetzterTp[name] = swTicks
  swCmd(swIn(dim, 'tp ' + name + ' ' + swPos(ziel) + ' ' + swF(ziel.yaw || 0) + ' 0'))
}

function swImBereich(x, y, z, min, max) {
  return x >= min.x && x < max.x && y >= min.y && y < max.y && z >= min.z && z < max.z
}

function swNah(info, zone, r) {
  let dx = info.x - zone.x
  let dz = info.z - zone.z
  let rad = r || zone.r || 1.3
  return dx * dx + dz * dz <= rad * rad && Math.abs(info.y - zone.y) <= 1.6
}

function swMin(sek) {
  return Math.max(1, Math.ceil(sek / 60))
}

// ---------------------------------------------------------------------
//  Zugriff auf Minecraft (abgefangen)
// ---------------------------------------------------------------------

function swPlayers() {
  let out = []
  let list = null
  let i = 0
  try { list = swServer.players } catch (e) { list = null }
  if (list === null || list === undefined) {
    try { list = swServer.getPlayerList().getPlayers() } catch (e2) { return out }
  }
  try {
    for (i = 0; i < list.size(); i++) out.push(list.get(i))
  } catch (e3) {
    try {
      for (i = 0; i < list.length; i++) out.push(list[i])
    } catch (e4) { swErr('spielerliste', e4) }
  }
  return out
}

function swName(p) {
  let n = ''
  try { n = String(p.username) } catch (e) { n = '' }
  if (!n || n === 'undefined' || n === 'null') {
    try { n = String(p.getGameProfile().getName()) } catch (e2) { n = 'unbekannt' }
  }
  return n
}

function swUuid(p) {
  let u = ''
  try { u = String(p.getStringUuid()) } catch (e) { u = '' }
  if (!u || u === 'undefined' || u === 'null') {
    try { u = String(p.getUUID()) } catch (e2) { u = '' }
  }
  return u
}

function swDimStr(d) {
  let s = String(d)
  let i = s.lastIndexOf(' / ')
  if (i >= 0) s = s.substring(i + 3)
  if (s.length > 0 && s.charAt(s.length - 1) === ']') s = s.substring(0, s.length - 1)
  return s
}

function swDimOf(e) {
  let d = null
  try { d = e.level.dimension } catch (err) { d = null }
  if (d === null || d === undefined) {
    try { d = e.level().dimension() } catch (err2) { d = '' }
  }
  return swDimStr(d)
}

function swLebt(p) {
  let a = true
  try { a = p.isAlive() } catch (e) { a = true }
  return a === true || String(a) === 'true'
}

function swHatTag(e, t) {
  let r = false
  try { r = e.getTags().contains(t) } catch (err) { r = false }
  return r === true || String(r) === 'true'
}

function swKreativ(p) {
  let k = false
  try { k = p.isCreative() || p.isSpectator() } catch (e) { k = false }
  return k === true || String(k) === 'true'
}

function swLevel(dim) {
  let lv = null
  let it = null
  let x = null
  if (swLevelCache[dim]) return swLevelCache[dim]
  try { lv = swServer.getLevel(dim) } catch (e) { lv = null }
  if (!lv) {
    try {
      it = swServer.getAllLevels().iterator()
      while (it.hasNext()) {
        x = it.next()
        if (swLevelDim(x) === dim) lv = x
      }
    } catch (e2) { swErr('level', e2) }
  }
  if (lv) swLevelCache[dim] = lv
  return lv
}

function swLevelDim(lv) {
  let d = null
  try { d = lv.dimension } catch (e) { d = null }
  if (d === null || d === undefined || typeof d === 'function') {
    try { d = lv.dimension() } catch (e2) { d = '' }
  }
  return swDimStr(d)
}

function swBlockId(dim, x, y, z) {
  // null = unbekannt
  let lv = swLevel(dim)
  let id = null
  if (!lv) return null
  try { id = String(lv.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)).id) } catch (e) { id = null; swErr('blockid', e) }
  return id
}

function swIstLuft(id) {
  return id !== null && SW_LUFT.indexOf(id) >= 0
}

function swSlotLeer(p, idx) {
  // true/false, null = unbekannt
  let inv = null
  let r = null
  try { inv = p.inventory } catch (e) { inv = null }
  if (!inv) {
    try { inv = p.getInventory() } catch (e2) { inv = null }
  }
  if (!inv) return null
  try { r = inv.getItem(idx).isEmpty() } catch (e3) { r = null; swErr('inventar', e3) }
  if (r === null) return null
  return r === true || String(r) === 'true'
}

function swZaehleSpieler(p) {
  let n = 0
  let i = 0
  let leer = null
  for (i = 0; i < 41; i++) {
    leer = swSlotLeer(p, i)
    if (leer === null) return -1
    if (!leer) n++
  }
  return n
}

function swZaehleFass(x, y, z) {
  let lv = swLevel(SW_DIM)
  let be = null
  let n = 0
  let i = 0
  let st = null
  if (!lv) return -1
  try {
    be = lv.getBlock(x, y, z).getEntity()
    if (!be) return -1
    for (i = 0; i < 27; i++) {
      st = be.getItem(i)
      if (!(st.isEmpty() === true || String(st.isEmpty()) === 'true')) n++
    }
  } catch (e) {
    swErr('tresor', e)
    return -1
  }
  return n
}

function swXp(p) {
  // ok = false: Erfahrung nicht lesbar, dann bleibt sie unangetastet (normale Kugeln)
  let l = 0
  let f = 0
  let ok = true
  try {
    l = Number(p.experienceLevel)
    f = Number(p.experienceProgress)
  } catch (e) { ok = false }
  if (isNaN(l) || isNaN(f)) ok = false
  if (!ok) return { l: 0, p: 0, ok: false }
  return { l: Math.max(0, Math.floor(l)), p: Math.max(0, Math.floor(f * swXpBedarf(l))), ok: true }
}

function swXpBedarf(l) {
  if (l >= 30) return 112 + (l - 30) * 9
  if (l >= 15) return 37 + (l - 15) * 5
  return 7 + l * 2
}

function swAmBoden(p) {
  let b = false
  try { b = p.onGround() } catch (e) {
    try { b = p.isOnGround() } catch (e2) { b = false }
  }
  return b === true || String(b) === 'true'
}

function swUuidInts(u) {
  let h = String(u).replace(/-/g, '')
  let out = []
  let i = 0
  let v = 0
  for (i = 0; i < 4; i++) {
    v = parseInt(h.substring(i * 8, i * 8 + 8), 16)
    if (isNaN(v)) v = 0
    if (v > 2147483647) v = v - 4294967296
    out.push(v)
  }
  return out
}

function swMinY(dim) {
  let lv = swLevel(dim)
  let m = -64
  if (!lv) return m
  try { m = swNum(lv.getMinBuildHeight()) } catch (e) { m = -64 }
  return m
}

// ---------------------------------------------------------------------
//  Zustand
// ---------------------------------------------------------------------

function swStandard() {
  return {
    v: 3, uhr: 0,
    friedhof: SW_FRIEDHOF_START, vorhof: false, tresor: false,
    spawn: { pos: null, ziel: null, zellen: null, achse: null },
    portale: {}, instanzen: {}, plaetze: {}, naechsteInstanz: 1,
    spielerCd: {}, ausstehend: {},
    altar: {}, altarStand: {}, ersteSiege: {}, geladen: {}, ringbossSiege: {}, ringGemeldet: {},
    graeber: {}, naechstesGrab: 1, tresorBelegt: {}, friedhofBelegt: {},
    logout: {}, zumFriedhof: {}
  }
}

function swLaden() {
  let raw = ''
  let d = null
  let k = null
  let std = swStandard()
  try { raw = String(swServer.persistentData.getString('sw_state')) } catch (e) { raw = '' }
  if (raw && raw.length > 2 && raw !== 'null') {
    try { d = JSON.parse(raw) } catch (e2) { d = null; swErr('laden', e2) }
  }
  if (!d) d = std
  for (k in std) {
    if (d[k] === undefined) d[k] = std[k]
  }
  for (k in SW_PORTALE) {
    if (!d.portale[k]) d.portale[k] = { pos: null, ziel: null, inst: null, cdEnde: 0, zellen: null, achse: null }
  }
  // Uebernahme aus 0.1: Portale ohne Rahmen muessen neu gesetzt werden, Sockel werden zu Vaults
  if (d.v < 2) {
    for (k in d.portale) {
      if (!d.portale[k].zellen) d.portale[k].zellen = null
    }
    for (k in d.altar) {
      if (!d.altar[k].facing) d.altar[k].facing = 'north'
    }
    d.v = 2
  }
  swS = d
  if (d.v < 3) {
    // 0.2 -> 0.3: Platzgroesse und Dungeons haben sich geaendert, laufende Instanzen verfallen
    for (k in d.instanzen) d.plaetze[String(d.instanzen[k].platz)] = 'raeumt'
    d.instanzen = {}
    for (k in d.portale) d.portale[k].inst = null
    for (k in d.ersteSiege) {
      if (!d.ringbossSiege[String(SW_MINIBOSSE[k] ? SW_MINIBOSSE[k].ring : 0)]) d.geladen[k] = d.uhr
    }
    d.v = 3
  }
  for (k in d.plaetze) {
    if (d.plaetze[k] === 'raeumt') swPlatzRaeumen(Number(k))
  }
  swDirty = true
}

function swSpeichern() {
  if (!swDirty || !swS) return
  try {
    swServer.persistentData.putString('sw_state', JSON.stringify(swS))
    swDirty = false
  } catch (e) {
    swErr('speichern', e)
  }
}

// ---------------------------------------------------------------------
//  Instanzen
// ---------------------------------------------------------------------

function swPlatzOrigin(platz) {
  return {
    x: SW_PLATZ_START.x + (platz % SW_PLATZ_REIHE) * SW_PLATZ_ABSTAND,
    y: SW_PLATZ_START.y,
    z: SW_PLATZ_START.z + Math.floor(platz / SW_PLATZ_REIHE) * SW_PLATZ_ABSTAND
  }
}

function swArenaOrigin(inst) {
  return swAbs(inst.o, SW_ARENA_VERSATZ)
}

function swBossDef(inst) {
  return SW_MINIBOSSE[SW_PORTALE[inst.portal] ? SW_PORTALE[inst.portal].boss : ''] || null
}

function swRingVon(inst) {
  if (inst.lab) return Number(String(inst.lab).split('|')[0])
  return SW_PORTALE[inst.portal] ? SW_PORTALE[inst.portal].ring : 1
}

let swDefCache = {}   // gepacktes Labyrinth -> Beschreibung

function swDungeonDef(inst) {
  if (!inst.lab) return SW_DUNGEONS[inst.dungeon]
  if (!swDefCache[inst.lab]) swDefCache[inst.lab] = slDefinition(inst.lab)
  return swDefCache[inst.lab]
}

let swArenaCache = {}

function swArenaDef(inst) {
  let mb = swBossDef(inst)
  let ring = 0
  if (!mb) return null
  if (mb.arena === 'ring') {
    ring = swRingVon(inst)
    if (!swArenaCache[ring]) swArenaCache[ring] = slArena(ring)
    return swArenaCache[ring]
  }
  return SW_ARENEN[mb.arena] || null
}

function swInstanzBei(x, y, z) {
  let k = null
  let inst = null
  let lo = null
  let hi = null
  for (k in swS.instanzen) {
    inst = swS.instanzen[k]
    lo = swAbs(inst.o, SW_PLATZ_BOX.min)
    hi = swAbs(inst.o, SW_PLATZ_BOX.max)
    if (swImBereich(x, y, z, lo, hi)) return inst
  }
  return null
}

function swInArena(inst, info) {
  let ad = swArenaDef(inst)
  let ao = null
  if (!ad) return false
  ao = swArenaOrigin(inst)
  return swImBereich(info.x, info.y, info.z, swAbs(ao, ad.bereich.min), swAbs(ao, ad.bereich.max))
}

function swImVorhof(info) {
  return info.dim === SW_DIM && swImBereich(info.x, info.y, info.z, SW_VORHOF_BEREICH.min, SW_VORHOF_BEREICH.max)
}

function swDungeonBelegt(d) {
  let k = null
  for (k in swS.instanzen) {
    if (d !== 'labyrinth' && swS.instanzen[k].dungeon === d) return true
  }
  return false
}

function swFreierPlatz() {
  let i = 0
  for (i = 0; i < SW_PLATZ_MAX; i++) {
    if (swS.plaetze[String(i)] === undefined) return i
  }
  return -1
}

function swPortalStatus(pid) {
  let p = swS.portale[pid]
  let inst = null
  if (!p) return 'unbekannt'
  if (p.inst !== null && p.inst !== undefined) {
    inst = swS.instanzen[String(p.inst)]
    if (inst) {
      if (inst.phase === 'laden') return 'baut'
      if (swS.uhr <= inst.fensterEnde) return 'offen'
      return 'gesperrt'
    }
    p.inst = null
  }
  if (p.cdEnde > swS.uhr) return 'cooldown'
  return 'frei'
}

function swPortalZiel(pid) {
  let p = (pid === 'spawn') ? swS.spawn : swS.portale[pid]
  if (!p || !p.pos) return null
  if (p.ziel) return p.ziel
  return swAbs(p.pos, SW_RUECKKEHR)
}

function swForceload(lo, hi, an) {
  swCmd(swIn(SW_DIM, 'forceload ' + (an ? 'add ' : 'remove ') +
    Math.floor(lo.x) + ' ' + Math.floor(lo.z) + ' ' + Math.floor(hi.x) + ' ' + Math.floor(hi.z)))
}

// ---------------------------------------------------------------------
//  Portalflaechen
//  Eine Flaeche ist eine Liste von Zellen [x, y, z] plus Achse:
//  'x' = Portal laeuft entlang x (duenn in z), 'z' = entlang z (duenn in x).
// ---------------------------------------------------------------------

function swRectZellen(r, o) {
  // Innenflaeche aus einer Vorlagen-Angabe (relativ zu o)
  let out = []
  let a = 0
  let y = 0
  let ox = o ? o.x : 0
  let oy = o ? o.y : 0
  let oz = o ? o.z : 0
  if (r.achse === 'z') {
    for (a = r.z1; a <= r.z2; a++) {
      for (y = r.y1; y <= r.y2; y++) out.push([ox + r.x, oy + y, oz + a])
    }
  } else {
    for (a = r.x1; a <= r.x2; a++) {
      for (y = r.y1; y <= r.y2; y++) out.push([ox + a, oy + y, oz + r.z])
    }
  }
  return out
}

function swImPortal(info, zellen, achse) {
  // true, wenn Fuesse oder Kopf in einer Zelle stecken. In der duennen Richtung
  // wird 0,3 Bloecke Toleranz gegeben, damit schnelles Durchlaufen nicht verpasst wird.
  let i = 0
  let j = 0
  let c = null
  let fy = 0
  let hy = 0
  let off = [0, 0.3, -0.3]
  let bx = 0
  let bz = 0
  if (!zellen || zellen.length === 0) return false
  fy = Math.floor(info.y + 0.01)
  hy = Math.floor(info.y + 1.2)
  for (j = 0; j < off.length; j++) {
    bx = Math.floor(info.x + (achse === 'z' ? off[j] : 0))
    bz = Math.floor(info.z + (achse === 'z' ? 0 : off[j]))
    for (i = 0; i < zellen.length; i++) {
      c = zellen[i]
      if (c[0] === bx && c[2] === bz && (c[1] === fy || c[1] === hy)) return true
    }
  }
  return false
}

function swNahPortal(info, zellen, abstand) {
  let i = 0
  let c = null
  let dx = 0
  let dy = 0
  let dz = 0
  if (!zellen) return false
  for (i = 0; i < zellen.length; i++) {
    c = zellen[i]
    dx = info.x - (c[0] + 0.5)
    dy = info.y + 1 - (c[1] + 0.5)
    dz = info.z - (c[2] + 0.5)
    if (dx * dx + dy * dy + dz * dz <= abstand * abstand) return true
  }
  return false
}

function swPortalMitte(zellen) {
  let i = 0
  let sx = 0
  let sz = 0
  let miny = 99999
  for (i = 0; i < zellen.length; i++) {
    sx += zellen[i][0] + 0.5
    sz += zellen[i][2] + 0.5
    if (zellen[i][1] < miny) miny = zellen[i][1]
  }
  return { x: Math.round(sx / zellen.length * 100) / 100, y: miny, z: Math.round(sz / zellen.length * 100) / 100 }
}

function swPortalBlock(farbe, achse) {
  return farbe + '_' + (achse === 'z' ? 'z' : 'x')
}

function swPortalFuellen(dim, zellen, achse, farbe, an) {
  let i = 0
  let c = null
  let b = swPortalBlock(farbe, achse)
  for (i = 0; i < zellen.length; i++) {
    c = zellen[i]
    if (an) swCmd(swIn(dim, 'setblock ' + c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + b + ' keep'))
    else swCmd(swIn(dim, 'fill ' + c[0] + ' ' + c[1] + ' ' + c[2] + ' ' + c[0] + ' ' + c[1] + ' ' + c[2] + ' minecraft:air replace ' + b))
  }
}

function swRahmenFinden(dim, x, y, z) {
  // Sucht die Innenflaeche eines geschlossenen Rahmens um (x, y, z).
  // Rueckgabe { zellen, achse } oder einen Fehlertext.
  let achsen = ['x', 'z']
  let ai = 0
  let besteZ = null
  let besteA = null
  let res = null
  for (ai = 0; ai < achsen.length; ai++) {
    res = swFlaecheFuellen(dim, x, y, z, achsen[ai])
    if (res === 'lesefehler') return 'Bloecke nicht lesbar'
    if (res && (!besteZ || res.length < besteZ.length)) {
      besteZ = res
      besteA = achsen[ai]
    }
  }
  if (!besteZ) return 'Kein geschlossener Rahmen gefunden (Innenflaeche hoechstens ' + SW_RAHMEN_MAX + ' x ' + SW_RAHMEN_MAX + ').'
  return { zellen: besteZ, achse: besteA }
}

function swFlaecheFuellen(dim, x, y, z, achse) {
  // Flutfuellung in der Ebene; null, wenn die Flaeche offen oder zu gross ist
  let start = [Math.floor(x), Math.floor(y), Math.floor(z)]
  let offen = [start]
  let gesehen = {}
  let out = []
  let c = null
  let id = null
  let nb = null
  let j = 0
  let minA = 0
  let maxA = 0
  let minY = 0
  let maxY = 0
  let a = 0
  let schritte = achse === 'x' ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] : [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
  gesehen[start.join('|')] = true
  minA = achse === 'x' ? start[0] : start[2]
  maxA = minA
  minY = start[1]
  maxY = start[1]
  while (offen.length > 0) {
    c = offen.pop()
    id = swBlockId(dim, c[0], c[1], c[2])
    if (id === null) return 'lesefehler'
    if (!swIstLuft(id) && id.indexOf(SW_BLOCK_SCHWARZ) !== 0 && id.indexOf(SW_BLOCK_WEISS) !== 0) {
      if (c === start) return null
      continue
    }
    out.push(c)
    a = achse === 'x' ? c[0] : c[2]
    if (a < minA) minA = a
    if (a > maxA) maxA = a
    if (c[1] < minY) minY = c[1]
    if (c[1] > maxY) maxY = c[1]
    if (maxA - minA >= SW_RAHMEN_MAX || maxY - minY >= SW_RAHMEN_MAX) return null
    for (j = 0; j < schritte.length; j++) {
      nb = [c[0] + schritte[j][0], c[1] + schritte[j][1], c[2] + schritte[j][2]]
      if (!gesehen[nb.join('|')]) {
        gesehen[nb.join('|')] = true
        offen.push(nb)
      }
    }
  }
  return out.length > 0 ? out : null
}

function swSpielerCd(uuid, pid) {
  // verbleibende Sekunden des Spieler-Cooldowns an diesem Portal (0 = keiner)
  let c = swS.spielerCd[uuid]
  if (!c || !c[pid]) return 0
  return Math.max(0, c[pid] - swS.uhr)
}

function swSpielerCdSetzen(uuid, pid) {
  if (!swS.spielerCd[uuid]) swS.spielerCd[uuid] = {}
  swS.spielerCd[uuid][pid] = swS.uhr + SW_SPIELER_COOLDOWN_MIN * 60
  swDirty = true
}

function swOeffnen(pid, wer, themaRing) {
  let p = swS.portale[pid]
  let def = SW_PORTALE[pid]
  let pool = null
  let frei = []
  let i = 0
  let d = null
  let platz = -1
  let inst = null
  let id = 0
  let lab = null
  if (!p || !def) return 'unbekannt'
  if (swPortalStatus(pid) !== 'frei') return swPortalStatus(pid)
  if (!swBossDef({ portal: pid }) || !swArenaDef({ portal: pid })) return 'konfig'
  pool = SW_POOLS[def.pool] || []
  for (i = 0; i < pool.length; i++) {
    if ((pool[i] === 'labyrinth' || SW_DUNGEONS[pool[i]]) && !swDungeonBelegt(pool[i])) frei.push(pool[i])
  }
  if (frei.length === 0) return 'voll'
  platz = swFreierPlatz()
  if (platz < 0) return 'platz'
  d = frei[Math.floor(Math.random() * frei.length)]
  if (d === 'labyrinth') {
    lab = slErzeugen(themaRing || def.ring)
    if (!lab) return 'labyrinth'
    lab = slPacken(lab)
  }
  id = swS.naechsteInstanz
  swS.naechsteInstanz = id + 1
  inst = {
    id: id, portal: pid, dungeon: d, lab: lab, platz: platz, o: swPlatzOrigin(platz),
    phase: 'laden', seit: swS.uhr, versuche: 0,
    fensterEnde: swS.uhr + SW_PORTAL_OFFEN_MIN * 60, fensterGemeldet: false,
    betreten: false, tod: false,
    boss: 'warten', bossN: 0, bossSeit: 0, getoetet: false, arenaLeerSeit: -1,
    leerSeit: -1, oeffner: wer, drin: {}, teilnehmer: {}, ausgangOffen: false
  }
  swS.instanzen[String(id)] = inst
  swS.plaetze[String(platz)] = id
  p.inst = id
  swForceload(swAbs(inst.o, SW_PLATZ_BOX.min), swAbs(inst.o, SW_PLATZ_BOX.max), true)
  swDirty = true
  swLog('Instanz ' + id + ' geoeffnet: Portal ' + pid + ', Dungeon ' + d + ', Platz ' + platz + ' (' + wer + ')')
  return 'ok'
}

// Bauarbeiten laufen ueber mehrere Ticks, ein Baustein je Schritt
let swBau = []        // [{ id, liste: [fn], fertig: fn }]

function swBauTick() {
  let n = 0
  let j = null
  while (swBau.length > 0 && n < SW_TEILE_JE_TICK) {
    j = swBau[0]
    if (j.liste.length > 0) {
      j.liste.shift()()
      n++
    } else {
      swBau.shift()
      if (j.fertig) j.fertig()
    }
  }
}

function swBauLaeuft(id) {
  let i = 0
  for (i = 0; i < swBau.length; i++) {
    if (swBau[i].id === id) return true
  }
  return false
}

function swRaeumListe(o) {
  // Platz in Scheiben leeren (hoechstens 32768 Bloecke je Befehl)
  let lo = swAbs(o, SW_PLATZ_BOX.min)
  let hi = swAbs(o, SW_PLATZ_BOX.max)
  let sel = '@e[type=!minecraft:player,x=' + lo.x + ',y=' + lo.y + ',z=' + lo.z + ',dx=' + (hi.x - lo.x) + ',dy=' + (hi.y - lo.y) + ',dz=' + (hi.z - lo.z) + ']'
  let out = []
  let z = 0
  let tun = function (c) { return function () { swCmd(swIn(SW_DIM, c)) } }
  out.push(tun('kill ' + sel))
  for (z = lo.z; z < hi.z; z += 4) {
    out.push(tun('fill ' + lo.x + ' ' + lo.y + ' ' + z + ' ' + (hi.x - 1) + ' ' + (hi.y - 1) + ' ' + Math.min(hi.z - 1, z + 3) + ' minecraft:air'))
  }
  out.push(tun('kill ' + sel))
  return out
}

function swPlatzRaeumen(platz) {
  // Leert einen Platz im Hintergrund und gibt ihn danach frei
  let o = swPlatzOrigin(platz)
  swS.plaetze[String(platz)] = 'raeumt'
  swDirty = true
  swForceload(swAbs(o, SW_PLATZ_BOX.min), swAbs(o, SW_PLATZ_BOX.max), true)
  swBau.push({ id: 'platz' + platz, liste: swRaeumListe(o), fertig: function () {
    swForceload(swAbs(o, SW_PLATZ_BOX.min), swAbs(o, SW_PLATZ_BOX.max), false)
    delete swS.plaetze[String(platz)]
    swDirty = true
    swLog('Platz ' + platz + ' ist geraeumt')
  } })
}

function swVorlagenSetzen(o, teile) {
  let i = 0
  let t = null
  for (i = 0; i < teile.length; i++) {
    t = teile[i]
    swCmd(swIn(SW_DIM, 'place template ' + t.vorlage + ' ' + (o.x + t.x) + ' ' + (o.y + t.y) + ' ' + (o.z + t.z)))
  }
}

function swBauListe(inst) {
  let dd = swDungeonDef(inst)
  let ad = swArenaDef(inst)
  let out = []
  let i = 0
  let tun = function (c) { return function () { swCmd(swIn(SW_DIM, c)) } }
  if (inst.lab) {
    for (i = 0; i < dd.lab.teile.length; i++) out.push(tun(slBefehl(dd.lab.teile[i], dd.ordner, inst.o)))
  } else out.push(function () { swVorlagenSetzen(inst.o, dd.teile) })
  out.push(function () { swVorlagenSetzen(swArenaOrigin(inst), ad.teile) })
  return out
}

function swBodenDa(dim, punkt) {
  // true = fester Block unter dem Punkt (oder Pruefung nicht moeglich)
  let id = swBlockId(dim, punkt.x, punkt.y - 1, punkt.z)
  if (id === null) return true
  return !swIstLuft(id)
}

function swAufbauSchritt(inst) {
  if (inst.phase !== 'laden' || swBauLaeuft('inst' + inst.id)) return
  if (swS.uhr - inst.seit < SW_AUFBAU_WARTEN_S + inst.versuche * 2) return
  inst.versuche++
  swDirty = true
  swBau.push({ id: 'inst' + inst.id, liste: swBauListe(inst), fertig: function () { swAufbauFertig(inst) } })
}

function swAufbauFertig(inst) {
  let dd = swDungeonDef(inst)
  let ad = swArenaDef(inst)
  let ok = false
  if (swS.instanzen[String(inst.id)] !== inst) return
  ok = swBodenDa(SW_DIM, swAbs(inst.o, dd.start)) && swBodenDa(SW_DIM, swAbs(swArenaOrigin(inst), ad.eingang))
  swDirty = true
  if (ok) {
    inst.phase = 'bereit'
    swPortalFuellen(SW_DIM, swRectZellen(dd.tor, inst.o), dd.tor.achse, SW_BLOCK_SCHWARZ, true)
    swMobsSetzen(inst)
    swUmPortal(inst.portal, 'Das Portal ist offen: ' + dd.name + '. Noch ' + swMin(inst.fensterEnde - swS.uhr) + ' Min.', 'light_purple')
    swLog('Instanz ' + inst.id + ' aufgebaut (Versuch ' + inst.versuche + ')' + (inst.lab ? ', ' + dd.lab.teile.length + ' Bausteine, ' + dd.mobs.length + ' Gegnerplaetze' : ''))
    return
  }
  if (inst.versuche >= SW_AUFBAU_VERSUCHE) {
    swLog('Instanz ' + inst.id + ': Aufbau gescheitert, Schluessel zurueck an ' + inst.oeffner)
    if (inst.oeffner && inst.oeffner !== 'Befehl') swCmd('give ' + inst.oeffner + ' ' + (inst.schluessel || SW_ZUGANG_ITEM) + ' 1')
    swUmPortal(inst.portal, 'Das Portal flackert und erlischt. Der Schluessel ist zurueck.', 'red')
    swInstanzEntfernen(inst, 'fehler')
  }
}

function swMobsSetzen(inst) {
  let dd = swDungeonDef(inst)
  let i = 0
  let m = null
  let pos = null
  let e = ''
  for (i = 0; i < dd.mobs.length; i++) {
    m = dd.mobs[i]
    if (inst.lab && m.art !== 'stark' && Math.random() > SL_MOB_CHANCE) continue
    e = inst.lab ? slGegner(dd.ring, m.art) : m.e
    pos = swAbs(inst.o, m)
    swCmd(swIn(SW_DIM, 'summon ' + e + ' ' + swPos(pos) + ' {' + SW_MOB_NBT +
      ',Tags:["sw_mob","sw_i' + inst.id + '"]' + swMobAusruestung(e) + (m.nbt ? ',' + m.nbt : '') + '}'))
  }
}

const SW_WAFFEN = {   // per Befehl gerufene Wesen kommen sonst mit leeren Haenden
  'minecraft:skeleton': 'bow', 'minecraft:stray': 'bow', 'minecraft:bogged': 'bow', 'minecraft:pillager': 'crossbow',
  'minecraft:wither_skeleton': 'stone_sword', 'minecraft:vindicator': 'iron_axe', 'minecraft:piglin_brute': 'golden_axe', 'minecraft:zombified_piglin': 'golden_sword'
}

function swMobAusruestung(e) {
  let n = ''
  if (SW_WAFFEN[e]) n += ',HandItems:[{id:"minecraft:' + SW_WAFFEN[e] + '",count:1},{}],HandDropChances:[0.0f,0.0f]'
  if (e === 'minecraft:piglin_brute') n += ',IsImmuneToZombification:1b'
  if (e === 'minecraft:magma_cube' || e === 'minecraft:slime') n += ',Size:1'
  return n
}

function swUmPortal(pid, t, farbe) {
  // Meldung an alle Spieler im Umkreis von 24 Bloecken um das Portal
  let p = swS.portale[pid]
  let infos = null
  let i = 0
  if (!p || !p.pos) return
  infos = swInfos()
  for (i = 0; i < infos.length; i++) {
    if (infos[i].dim === SW_PORTAL_DIM && swNah(infos[i], { x: p.pos.x, y: infos[i].y, z: p.pos.z }, 24)) swTell(infos[i].name, t, farbe)
  }
}

function swInstanzEntfernen(inst, grund) {
  let p = swS.portale[inst.portal]
  let infos = swInfos()
  let ziel = swPortalZiel(inst.portal)
  let i = 0
  let u = null
  // Spieler, die noch drin sind (nur bei Befehl oder Fehler), zurueck zum Portal
  for (i = 0; i < infos.length; i++) {
    if (infos[i].inst && infos[i].inst.id === inst.id) {
      if (ziel) swTp(infos[i].name, SW_PORTAL_DIM, ziel)
      else swTp(infos[i].name, SW_DIM, SW_FRIEDHOF_SPAWN)
      swTell(infos[i].name, 'Die Schatten haben sich zurueckgezogen.', 'gray')
    }
  }
  // Wer noch als drin gilt (ausgeloggt), bekommt seinen Spieler-Cooldown jetzt
  if (grund !== 'befehl' && grund !== 'fehler' && grund !== 'konfig') {
    for (u in inst.drin) swSpielerCdSetzen(u, inst.portal)
  }
  swCmd('bossbar remove eifelcraft:sw_b' + inst.id)
  swCmd('tag @a remove sw_ba' + inst.id)
  swCmd('tag @e[tag=sw_boss_' + inst.id + '] remove sw_boss')
  delete swS.instanzen[String(inst.id)]
  swPlatzRaeumen(inst.platz)
  if (p && p.inst === inst.id) {
    p.inst = null
    if (grund === 'clear' || grund === 'fail') p.cdEnde = swS.uhr + SW_COOLDOWN_MIN * 60
    else p.cdEnde = 0
  }
  swDirty = true
  swLog('Instanz ' + inst.id + ' zurueckgesetzt (' + grund + ')' +
    ((grund === 'clear' || grund === 'fail') ? ', Cooldown ' + SW_COOLDOWN_MIN + ' Min.' : ', kein Cooldown'))
}

function swOfflineIn(id) {
  let k = null
  let n = 0
  for (k in swS.logout) {
    if (swS.logout[k].inst === id) n++
  }
  return n
}

function swInstanzSekunde(inst, infos) {
  let drin = []
  let arena = []
  let i = 0
  let dd = swDungeonDef(inst)
  if (!dd || !swArenaDef(inst)) {
    swInstanzEntfernen(inst, 'konfig')
    return
  }
  if (inst.phase === 'laden') {
    swAufbauSchritt(inst)
    return
  }
  for (i = 0; i < infos.length; i++) {
    if (infos[i].inst && infos[i].inst.id === inst.id && infos[i].lebt) {
      drin.push(infos[i])
      if (infos[i].arena) arena.push(infos[i])
      if (!inst.drin[infos[i].uuid]) {
        inst.drin[infos[i].uuid] = infos[i].name
        swDirty = true
      }
    } else if (inst.drin[infos[i].uuid]) {
      // online, aber nicht mehr (lebend) drin: verlassen, gestorben, gesiegt -> Spieler-Cooldown
      delete inst.drin[infos[i].uuid]
      swSpielerCdSetzen(infos[i].uuid, inst.portal)
    }
  }
  // Fenster schliesst sich
  if (!inst.fensterGemeldet && swS.uhr > inst.fensterEnde) {
    inst.fensterGemeldet = true
    swDirty = true
    for (i = 0; i < drin.length; i++) swTell(drin[i].name, 'Das Portal hinter euch hat sich geschlossen.', 'dark_purple')
  }
  // Bosskampf
  swBossSekunde(inst, arena)
  if (inst.getoetet && !inst.ausgangOffen) {
    inst.ausgangOffen = true
    swDirty = true
    swPortalFuellen(SW_DIM, swRectZellen(swArenaDef(inst).ausgang, swArenaOrigin(inst)), swArenaDef(inst).ausgang.achse, SW_BLOCK_WEISS, true)
  }
  // Belegung
  if (drin.length > 0) {
    if (!inst.betreten || inst.leerSeit >= 0) swDirty = true
    inst.betreten = true
    inst.leerSeit = -1
    return
  }
  if (!inst.betreten) {
    if (swS.uhr > inst.fensterEnde) swInstanzEntfernen(inst, 'unbenutzt')
    return
  }
  if (inst.getoetet) {
    swInstanzEntfernen(inst, 'clear')
    return
  }
  if (swOfflineIn(inst.id) > 0) {
    if (inst.leerSeit < 0) {
      inst.leerSeit = swS.uhr
      swDirty = true
    }
    if (swS.uhr - inst.leerSeit >= SW_LEER_MIN * 60) swInstanzEntfernen(inst, 'leer')
    return
  }
  if (swS.uhr <= inst.fensterEnde && !inst.tod) {
    swInstanzEntfernen(inst, 'spaeher')
    return
  }
  swInstanzEntfernen(inst, 'fail')
}

// ---------------------------------------------------------------------
//  Mini-Boss
// ---------------------------------------------------------------------

function swBossSekunde(inst, arena) {
  let i = 0
  let ad = swArenaDef(inst)
  let ao = swArenaOrigin(inst)
  let lo = swAbs(ao, ad.bereich.min)
  let hi = swAbs(ao, ad.bereich.max)
  let bp = swAbs(ao, ad.boss)
  let mb = swBossDef(inst)
  if (inst.boss === 'warten') {
    if (arena.length > 0) {
      inst.boss = 'countdown'
      inst.bossSeit = swS.uhr
      swDirty = true
      for (i = 0; i < arena.length; i++) swTitel(arena[i].name, mb.name, 'erwacht ...', 'dark_purple')
    }
    return
  }
  if (inst.boss === 'countdown') {
    if (arena.length === 0) {
      inst.boss = 'warten'
      swDirty = true
    } else if (swS.uhr - inst.bossSeit >= SW_BOSS_COUNTDOWN_S) {
      swBossSpawnen(inst, arena)
    }
    return
  }
  if (inst.boss !== 'kampf') return
  // Wer waehrend des Kampfes im Bossraum ist, wird Teilnehmer
  for (i = 0; i < arena.length; i++) {
    if (!inst.teilnehmer[arena[i].uuid]) {
      inst.teilnehmer[arena[i].uuid] = arena[i].name
      swDirty = true
    }
  }
  // Bossleiste nur fuer Spieler im Bossraum
  swCmd('tag @a remove sw_ba' + inst.id)
  for (i = 0; i < arena.length; i++) swCmd('tag ' + arena[i].name + ' add sw_ba' + inst.id)
  swCmd('bossbar set eifelcraft:sw_b' + inst.id + ' players @a[tag=sw_ba' + inst.id + ']')
  swCmd('execute store result bossbar eifelcraft:sw_b' + inst.id + ' value run data get entity @e[tag=sw_boss_' + inst.id + ',limit=1] Health')
  // Leine: Boss bleibt im Bossraum
  swCmd(swIn(SW_DIM, 'execute as @e[tag=sw_boss_' + inst.id + '] unless entity @s[x=' + lo.x + ',y=' + lo.y + ',z=' + lo.z +
    ',dx=' + (hi.x - lo.x) + ',dy=' + (hi.y - lo.y) + ',dz=' + (hi.z - lo.z) + '] run tp @s ' + swPos(bp)))
  // Niemand mehr im Bossraum -> Boss setzt sich zurueck
  if (arena.length === 0) {
    if (inst.arenaLeerSeit < 0) {
      inst.arenaLeerSeit = swS.uhr
      swDirty = true
    } else if (swS.uhr - inst.arenaLeerSeit >= SW_ARENA_LEER_S) {
      swBossZuruecksetzen(inst)
    }
  } else if (inst.arenaLeerSeit >= 0) {
    inst.arenaLeerSeit = -1
    swDirty = true
  }
}

function swBossWerte(mb, n) {
  let k = Math.max(1, n) - 1
  return {
    leben: Math.round(mb.leben * (1 + mb.lebenJeSpieler * k)),
    schaden: Math.round(mb.schaden * (1 + mb.schadenJeSpieler * k) * 10) / 10,
    wachen: mb.wachen ? mb.wachen.anzahl + Math.floor(mb.wachen.jeSpieler * k) : 0
  }
}

function swBossSpawnen(inst, arena) {
  let mb = swBossDef(inst)
  let ad = swArenaDef(inst)
  let ao = swArenaOrigin(inst)
  let bp = swAbs(ao, ad.boss)
  let w = swBossWerte(mb, arena.length)
  let i = 0
  let wp = null
  let winkel = 0
  let bar = 'eifelcraft:sw_b' + inst.id
  inst.boss = 'kampf'
  inst.bossN = arena.length
  inst.arenaLeerSeit = -1
  inst.teilnehmer = {}
  for (i = 0; i < arena.length; i++) inst.teilnehmer[arena[i].uuid] = arena[i].name
  swDirty = true
  swCmd(swIn(SW_DIM, 'summon ' + mb.entity + ' ' + swPos(bp) + ' {PersistenceRequired:1b,CustomNameVisible:1b,' +
    'CustomName:\'{"text":' + JSON.stringify(mb.name) + ',"color":"dark_purple"}\',DeathLootTable:"minecraft:empty",' +
    'Health:' + w.leben + 'f,attributes:[{id:"minecraft:generic.max_health",base:' + w.leben + '},' +
    '{id:"minecraft:generic.attack_damage",base:' + w.schaden + '},{id:"minecraft:generic.knockback_resistance",base:0.5},' +
    '{id:"minecraft:generic.follow_range",base:48}],Tags:["sw_boss","sw_boss_' + inst.id + '","sw_i' + inst.id + '"]' +
    (mb.nbt ? ',' + mb.nbt : '') + '}'))
  for (i = 0; i < w.wachen; i++) {
    winkel = (i / Math.max(1, w.wachen)) * Math.PI * 2
    wp = { x: bp.x + Math.cos(winkel) * 3, y: bp.y, z: bp.z + Math.sin(winkel) * 3 }
    swCmd(swIn(SW_DIM, 'summon ' + mb.wachen.entity + ' ' + swPos(wp) + ' {PersistenceRequired:1b,DeathLootTable:"minecraft:empty",' +
      'Tags:["sw_wache","sw_bw_' + inst.id + '","sw_i' + inst.id + '"]' + (mb.wachen.nbt ? ',' + mb.wachen.nbt : '') + '}'))
  }
  swCmd('bossbar add ' + bar + ' ' + swJ(mb.name, 'dark_purple'))
  swCmd('bossbar set ' + bar + ' color ' + SW_BOSS_FARBE)
  swCmd('bossbar set ' + bar + ' max ' + w.leben)
  swCmd('bossbar set ' + bar + ' value ' + w.leben)
  for (i = 0; i < arena.length; i++) {
    swCmd('tag ' + arena[i].name + ' add sw_ba' + inst.id)
    swTon(arena[i].name, SW_TON_BOSS, 0.8)
  }
  swCmd('bossbar set ' + bar + ' players @a[tag=sw_ba' + inst.id + ']')
  swLog('Instanz ' + inst.id + ': ' + mb.name + ' erscheint fuer ' + arena.length + ' Spieler (Leben ' + w.leben +
    ', Schaden ' + w.schaden + ', Wachen ' + w.wachen + ')')
}

function swBossZuruecksetzen(inst) {
  swCmd('tag @e[tag=sw_boss_' + inst.id + '] remove sw_boss')
  swCmd('kill @e[tag=sw_boss_' + inst.id + ']')
  swCmd('kill @e[tag=sw_bw_' + inst.id + ']')
  swCmd('bossbar remove eifelcraft:sw_b' + inst.id)
  swCmd('tag @a remove sw_ba' + inst.id)
  inst.boss = 'warten'
  inst.arenaLeerSeit = -1
  inst.teilnehmer = {}
  swDirty = true
  swLog('Instanz ' + inst.id + ': Bossraum leer, Boss zurueckgesetzt')
}

function swBossBesiegt(inst, bx, by, bz) {
  let mb = swBossDef(inst)
  let def = SW_PORTALE[inst.portal]
  let infos = swInfos()
  let teil = []
  let u = null
  let i = 0
  let n = 0
  let traeger = null
  let namen = []
  if (inst.getoetet) return
  inst.getoetet = true
  inst.boss = 'besiegt'
  swDirty = true
  swCmd('kill @e[tag=sw_bw_' + inst.id + ']')
  swCmd('bossbar remove eifelcraft:sw_b' + inst.id)
  swCmd('tag @a remove sw_ba' + inst.id)
  for (u in inst.teilnehmer) teil.push({ uuid: u, name: inst.teilnehmer[u] })
  // Persoenliche Beute fuer jeden Teilnehmer, auch Tote und Abwesende
  for (i = 0; i < teil.length; i++) {
    if (mb.beute) swAuftrag(teil[i].uuid, teil[i].name, 'loot', mb.beute, 'Beute: ' + mb.name)
    namen.push(teil[i].name)
  }
  for (i = 0; i < infos.length; i++) {
    if (infos[i].inst && infos[i].inst.id === inst.id && infos[i].lebt) {
      swTitel(infos[i].name, mb.name + ' ist besiegt', 'Der Weg zurueck ist offen', 'gold')
      swTon(infos[i].name, SW_TON_SIEG, 1)
    }
  }
  // Schloss im Altar bzw. Boss-Schluessel
  if (!swS.ersteSiege[def.boss]) {
    swS.ersteSiege[def.boss] = swS.uhr
    swS.geladen[def.boss] = swS.uhr
    swAltarSetzen(def.boss)
    swAlle('Das Schloss des ' + mb.name + ' im Altar von Ring ' + mb.ring + ' ist erwacht, sein Schluessel steckt.', 'light_purple')
    swCmd('execute as @a at @s run playsound ' + SW_TON_ALTAR + ' master @s ~ ~ ~ 1 0.7')
    swLog('Erster Sieg ueber ' + mb.name + ' (Instanz ' + inst.id + ')')
    swRingPruefen(mb.ring)
  } else if (teil.length > 0) {
    for (n = 0; n < SW_SCHLUESSEL_JE_SIEG; n++) {
      traeger = teil[Math.floor(Math.random() * teil.length)]
      swAuftrag(traeger.uuid, traeger.name, 'give', swSchluesselItem(def.boss) + ' 1', 'Schluessel: ' + mb.name)
      for (i = 0; i < infos.length; i++) {
        if (inst.teilnehmer[infos[i].uuid]) swTell(infos[i].name, traeger.name + ' erhaelt den Schluessel des ' + mb.name + '.', 'light_purple')
      }
    }
  }
  swAusliefern(infos)
  swLog('Instanz ' + inst.id + ': ' + mb.name + ' besiegt, Teilnehmer: ' + namen.join(', '))
}

// ---------------------------------------------------------------------
//  Auslieferung (Beute und Schluessel fuer Tote und Abwesende)
// ---------------------------------------------------------------------

function swAuftrag(uuid, name, art, wert, text) {
  if (!swS.ausstehend[uuid]) swS.ausstehend[uuid] = { name: name, liste: [] }
  swS.ausstehend[uuid].liste.push({ a: art, v: wert, t: text })
  swDirty = true
}

function swAusliefern(infos) {
  let i = 0
  let j = 0
  let a = null
  let info = null
  for (i = 0; i < infos.length; i++) {
    info = infos[i]
    a = swS.ausstehend[info.uuid]
    if (!a || !info.lebt) continue
    for (j = 0; j < a.liste.length; j++) {
      if (a.liste[j].a === 'loot') swCmd('loot give ' + info.name + ' loot ' + a.liste[j].v)
      else swCmd('give ' + info.name + ' ' + a.liste[j].v)
      swTell(info.name, 'Erhalten: ' + a.liste[j].t, 'gold')
    }
    delete swS.ausstehend[info.uuid]
    swDirty = true
  }
}

// ---------------------------------------------------------------------
//  Boss-Schluessel und Altaere (Ominous Vaults als Schloss)
// ---------------------------------------------------------------------

function swSchluesselDaten(bid) {
  return '{sw_schluessel:"' + bid + '"}'
}

function swSchluesselItem(bid) {
  let mb = SW_MINIBOSSE[bid]
  return SW_SCHLUESSEL_ITEM + '[minecraft:custom_name=\'' + swJ('Schluessel: ' + mb.name, 'light_purple').replace('}', ',"italic":false}') + '\',' +
    'minecraft:lore=[\'' + swJ('Passt in den Altar von Ring ' + mb.ring, 'gray') + '\'],' +
    'minecraft:custom_data=' + swSchluesselDaten(bid) + ']'
}

function swSchluesselTest(bid) {
  return SW_SCHLUESSEL_ITEM + '[minecraft:custom_data=' + swSchluesselDaten(bid) + ']'
}

function swAltarSetzen(bid) {
  let a = swS.altar[bid]
  let frei = !!swS.ersteSiege[bid]
  let r = frei ? SW_VAULT_FREI_RADIUS : 0.1
  if (!a) return
  swCmd(swIn(a.dim, 'setblock ' + a.x + ' ' + a.y + ' ' + a.z + ' minecraft:vault[facing=' + a.facing + ',ominous=true,vault_state=inactive]' +
    '{config:{key_item:{id:"minecraft:barrier",count:1,components:{"minecraft:custom_data":{sw_kein_schluessel:1b}}},' +
    'loot_table:"minecraft:empty",activation_range:' + r + 'd,deactivation_range:' + (r + 0.5) + 'd' +
    (frei ? ',override_loot_table_to_display:"eifelcraft:schattenwelt/anzeige/' + bid + '"' : '') + '}} replace'))
  swS.altarStand[bid] = frei ? 'frei' : 'versiegelt'
  swDirty = true
  swAltarAnzeige(bid)
}

function swAltarAnzeige(bid) {
  // schwebender Schluessel ueber einem geladenen Vault
  let a = swS.altar[bid]
  if (!a) return
  if (swS.geladen[bid]) {
    swCmd(swIn(a.dim, 'execute unless entity @e[type=minecraft:item_display,tag=sw_vkey_' + bid + '] run summon minecraft:item_display ' +
      (a.x + 0.5) + ' ' + (a.y + 1.4) + ' ' + (a.z + 0.5) + ' {item:{id:"' + SW_SCHLUESSEL_ITEM + '",count:1},billboard:"vertical",' +
      'brightness:{sky:15,block:15},Tags:["sw_vkey","sw_vkey_' + bid + '"]}'))
  } else {
    swCmd('kill @e[type=minecraft:item_display,tag=sw_vkey_' + bid + ']')
  }
}

function swAltarPflegen(infos) {
  // Vault fehlt oder falscher Zustand -> neu setzen (nur wenn jemand in der Naehe ist)
  let k = null
  let a = null
  let id = null
  for (k in swS.altar) {
    a = swS.altar[k]
    if (!swAltarNah(k, infos)) continue
    id = swBlockId(a.dim, a.x, a.y, a.z)
    if (id === null) continue
    if (id !== 'minecraft:vault' || swS.altarStand[k] !== (swS.ersteSiege[k] ? 'frei' : 'versiegelt')) swAltarSetzen(k)
    else swAltarAnzeige(k)
  }
}

function swAltarBei(dim, x, y, z) {
  let k = null
  let a = null
  for (k in swS.altar) {
    a = swS.altar[k]
    if (a.dim === dim && a.x === x && a.y === y && a.z === z) return k
  }
  return null
}

function swAltarKlick(info, bid) {
  let mb = SW_MINIBOSSE[bid]
  let ok = false
  let st = null
  if (!mb) return
  if (!swS.ersteSiege[bid]) {
    swLeiste(info.name, 'Dieses Schloss ist versiegelt. Besiegt den ' + mb.name + '.', 'gray')
    return
  }
  if (swS.geladen[bid]) {
    swLeiste(info.name, 'Hier steckt bereits der Schluessel des ' + mb.name + '.', 'gray')
    return
  }
  swCmd('execute if items entity ' + info.name + ' weapon.mainhand ' + swSchluesselTest(bid) + ' run tag ' + info.name + ' add sw_key_ok')
  ok = swHatTag(info.p, 'sw_key_ok')
  swCmd('tag ' + info.name + ' remove sw_key_ok')
  if (!ok) {
    swLeiste(info.name, 'Hier passt nur der Schluessel des ' + mb.name + '.', 'gray')
    return
  }
  swCmd('clear ' + info.name + ' ' + swSchluesselTest(bid) + ' 1')
  swS.geladen[bid] = swS.uhr
  swDirty = true
  swAltarAnzeige(bid)
  swCmd(swIn(info.dim, 'playsound ' + SW_TON_ALTAR + ' master @a[x=' + swS.altar[bid].x + ',y=' + swS.altar[bid].y + ',z=' + swS.altar[bid].z + ',distance=..24] ' +
    swS.altar[bid].x + ' ' + swS.altar[bid].y + ' ' + swS.altar[bid].z + ' 1 0.8'))
  st = swRingStatus(mb.ring)
  swLeiste(info.name, 'Der Schluessel rastet ein (' + st.geladen + ' von ' + st.gesamt + ').', 'light_purple')
  swRingPruefen(mb.ring)
}

// ---------------------------------------------------------------------
//  Ringboss-Zugang (der Ringboss selbst kommt spaeter)
// ---------------------------------------------------------------------

function swRingBosse(ring) {
  let out = []
  let k = null
  for (k in SW_MINIBOSSE) {
    if (SW_MINIBOSSE[k].ring === ring) out.push(k)
  }
  return out
}

function swRingStatus(ring) {
  let b = swRingBosse(ring)
  let i = 0
  let r = { gesamt: b.length, frei: 0, geladen: 0, erstsieg: !!swS.ringbossSiege[String(ring)], bereit: false }
  for (i = 0; i < b.length; i++) {
    if (swS.ersteSiege[b[i]]) r.frei++
    if (swS.geladen[b[i]]) r.geladen++
  }
  if (r.gesamt > 0) r.bereit = r.geladen === r.gesamt
  return r
}

function swRingPruefen(ring) {
  // Meldet einmal, wenn der Ringboss zugaenglich wird
  let st = swRingStatus(ring)
  let key = String(ring)
  let art = st.erstsieg ? 'schluessel' : 'erst'
  if (!st.bereit) {
    if (swS.ringGemeldet[key] === art) {
      delete swS.ringGemeldet[key]
      swDirty = true
    }
    return
  }
  if (swS.ringGemeldet[key] === art) return
  swS.ringGemeldet[key] = art
  swDirty = true
  if (art === 'erst') swAlle('Alle Schloesser von Ring ' + ring + ' sind erwacht. Der Ringboss erwartet euch.', 'dark_purple')
  else swAlle('Alle Schluessel von Ring ' + ring + ' stecken. Der Weg zum Ringboss ist offen.', 'dark_purple')
  swLog('Ringboss Ring ' + ring + ' bereit (' + art + ')')
}

function swRingbossBereit(ring) {
  return swRingStatus(ring).bereit
}

function swRingbossOeffnen(ring) {
  // Verbraucht die Schluessel, auch beim ersten Kampf. Rueckgabe false = nicht bereit.
  let st = swRingStatus(ring)
  let b = swRingBosse(ring)
  let i = 0
  if (!st.bereit) return false
  for (i = 0; i < b.length; i++) {
    delete swS.geladen[b[i]]
    swAltarAnzeige(b[i])
  }
  delete swS.ringGemeldet[String(ring)]
  swDirty = true
  return true
}

function swRingbossBesiegt(ring) {
  if (!swS.ringbossSiege[String(ring)]) swS.ringbossSiege[String(ring)] = swS.uhr
  delete swS.ringGemeldet[String(ring)]
  swDirty = true
}

// ---------------------------------------------------------------------
//  Graeber
// ---------------------------------------------------------------------

function swTresorPos(idx) {
  return { x: SW_TRESOR.x + (idx % 32), y: SW_TRESOR.y, z: SW_TRESOR.z + Math.floor(idx / 32) }
}

function swFreierTresor() {
  let i = 0
  for (i = 0; i < 1024; i++) {
    if (swS.tresorBelegt[String(i)] === undefined) return i
  }
  return -1
}

function swFreierFriedhof() {
  let i = 0
  for (i = 0; i < 1000; i++) {
    if (swS.friedhofBelegt[String(i)] === undefined) return i
  }
  return -1
}

function swFriedhofPos(idx) {
  return {
    x: SW_FRIEDHOF_ERSTES.x + (idx % SW_FRIEDHOF_SPALTEN) * SW_FRIEDHOF_ABSTAND,
    y: SW_FRIEDHOF_ERSTES.y,
    z: SW_FRIEDHOF_ERSTES.z + Math.floor(idx / SW_FRIEDHOF_SPALTEN) * SW_FRIEDHOF_ABSTAND
  }
}

function swGrabOrt(p, dim, x, y, z) {
  // Freier Platz fuer ein Grab ausserhalb der Schattenwelt, null = keiner
  let bx = Math.floor(x)
  let by = Math.floor(y)
  let bz = Math.floor(z)
  let k = 0
  let id = null
  let b = swBoden[swUuid(p)]
  let minY = swMinY(dim)
  if (by < minY + 1 && b && b.dim === dim) {
    bx = b.x
    by = b.y
    bz = b.z
  }
  if (by < minY + 1) return null
  for (k = 0; k < 10; k++) {
    id = swBlockId(dim, bx, by + k, bz)
    if (id === null) return null
    if (swIstLuft(id)) return { x: bx, y: by + k, z: bz }
  }
  if (b && b.dim === dim) {
    id = swBlockId(dim, b.x, b.y, b.z)
    if (swIstLuft(id)) return { x: b.x, y: b.y, z: b.z }
  }
  return null
}

function swGrabAnlegen(p, todDim, inst) {
  let name = swName(p)
  let uuid = swUuid(p)
  let px = swNum(p.x)
  let py = swNum(p.y)
  let pz = swNum(p.z)
  let vor = -1
  let nach = 0
  let t = -1
  let v = null
  let i = 0
  let s = null
  let xp = null
  let g = null
  let ort = null
  let fi = -1
  let dim = SW_DIM
  let n1 = 0
  let n2 = 0
  let licht = null
  if (!swS.tresor) {
    swLog('Kein Grab fuer ' + name + ': Tresor noch nicht aufgebaut (/schattenwelt aufbauen)')
    return null
  }
  if (todDim !== SW_DIM && !SW_GRAB_UEBERALL) return null
  vor = swZaehleSpieler(p)
  xp = swXp(p)
  if (vor < 0) {
    swLog('Kein Grab fuer ' + name + ': Inventar nicht lesbar, normale Drops')
    return null
  }
  if (vor === 0 && xp.l === 0 && xp.p === 0) return null
  if (todDim === SW_DIM) {
    fi = swFreierFriedhof()
    if (fi < 0) return null
    ort = swFriedhofPos(fi)
  } else {
    licht = (typeof dkGrabOrt === 'function') ? dkGrabOrt(uuid, todDim, px, pz) : null
    if (licht === 'friedhof') ort = null
    else if (licht) ort = swGrabOrt(p, todDim, licht.x, licht.y, licht.z)
    else ort = swGrabOrt(p, todDim, px, py, pz)
    dim = todDim
    if (!ort) {
      // Kein Platz am Todesort: Grab auf den Friedhof
      fi = swFreierFriedhof()
      if (fi < 0) return null
      ort = swFriedhofPos(fi)
      dim = SW_DIM
    }
  }
  t = swFreierTresor()
  if (t < 0) return null
  v = swTresorPos(t)
  swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + v.y + ' ' + v.z + ' minecraft:barrel replace'))
  swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + (v.y + 1) + ' ' + v.z + ' minecraft:barrel replace'))
  for (i = 0; i < SW_SLOTS.length; i++) {
    s = SW_SLOTS[i]
    swCmd(swIn(SW_DIM, 'item replace block ' + v.x + ' ' + (v.y + Math.floor(i / 27)) + ' ' + v.z +
      ' container.' + (i % 27) + ' from entity ' + name + ' ' + s[0]))
  }
  n1 = swZaehleFass(v.x, v.y, v.z)
  n2 = swZaehleFass(v.x, v.y + 1, v.z)
  nach = (n1 < 0 || n2 < 0) ? -1 : n1 + n2
  if (nach !== vor) {
    swLog('Kein Grab fuer ' + name + ': Pruefung fehlgeschlagen (' + vor + ' Stapel, im Tresor ' + nach + '), normale Drops')
    swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + v.y + ' ' + v.z + ' minecraft:air replace'))
    swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + (v.y + 1) + ' ' + v.z + ' minecraft:air replace'))
    return null
  }
  swCmd('clear ' + name)
  if (xp.ok) {
    swCmd('xp set ' + name + ' 0 points')
    swCmd('xp set ' + name + ' 0 levels')
  } else {
    swLog('Erfahrung von ' + name + ' nicht lesbar, sie faellt normal')
  }
  g = {
    id: swS.naechstesGrab, owner: uuid, name: name, dim: dim, x: ort.x, y: ort.y, z: ort.z,
    tresor: t, fi: fi, xpL: xp.l, xpP: xp.p, inst: inst ? inst.id : null,
    stapel: vor, uhr: swS.uhr, wo: inst ? swDungeonDef(inst).name : ''
  }
  swS.naechstesGrab = g.id + 1
  swS.graeber[String(g.id)] = g
  swS.tresorBelegt[String(t)] = g.id
  if (fi >= 0) swS.friedhofBelegt[String(fi)] = g.id
  swDirty = true
  swGrabMarke(g)
  swLog('Grab ' + g.id + ' fuer ' + name + ': ' + vor + ' Stapel, ' + xp.l + ' Level, ' + dim + ' ' + g.x + ' ' + g.y + ' ' + g.z)
  return g
}

function swGrabMarke(g) {
  let text = g.name + (g.wo ? '\\\\nGefallen: ' + g.wo : '')
  if (g.dim === SW_DIM && g.fi >= 0) {
    swCmd(swIn(SW_DIM, 'setblock ' + g.x + ' ' + (g.y - 1) + ' ' + g.z + ' ' + SW_FRIEDHOF_BODEN + ' keep'))
  }
  swCmd(swIn(g.dim, 'setblock ' + g.x + ' ' + g.y + ' ' + g.z + ' ' + SW_GRAB_BLOCK + '[rotation=8]{profile:{name:"' + g.name + '"}} replace'))
  swCmd(swIn(g.dim, 'kill @e[type=minecraft:text_display,tag=sw_grab_' + g.id + ']'))
  swCmd(swIn(g.dim, 'summon minecraft:text_display ' + (g.x + 0.5) + ' ' + (g.y + 1.1) + ' ' + (g.z + 0.5) +
    ' {billboard:"center",see_through:0b,text:\'{"text":"' + text + '","color":"gray"}\',Tags:["sw_grab","sw_grab_' + g.id + '"]}'))
}

function swGrabBei(dim, x, y, z) {
  let k = null
  let g = null
  for (k in swS.graeber) {
    g = swS.graeber[k]
    if (g.dim === dim && g.x === x && g.y === y && g.z === z) return g
  }
  return null
}

function swGrabEinsammeln(info, g) {
  let p = info.p
  let v = swTresorPos(g.tresor)
  let i = 0
  let s = null
  let leer = null
  let ints = swUuidInts(info.uuid)
  let quelle = ''
  for (i = 0; i < SW_SLOTS.length; i++) {
    s = SW_SLOTS[i]
    quelle = ' from block ' + v.x + ' ' + (v.y + Math.floor(i / 27)) + ' ' + v.z + ' container.' + (i % 27)
    leer = swSlotLeer(p, s[1])
    if (leer === true) {
      swCmd(swIn(SW_DIM, 'item replace entity ' + info.name + ' ' + s[0] + quelle))
    } else {
      // Platz belegt (oder unbekannt): als Gegenstand vor die Fuesse, nur fuer den Besitzer aufhebbar
      swCmd(swIn(info.dim, 'summon minecraft:item ' + swPos(info) + ' {Item:{id:"minecraft:stone",count:1},PickupDelay:0,Age:-6000,' +
        'Owner:[I;' + ints.join(',') + '],Tags:["sw_tmp"]}'))
      swCmd(swIn(SW_DIM, 'item replace entity @e[type=minecraft:item,tag=sw_tmp,limit=1]' + ' contents' + quelle))
      swCmd('tag @e[type=minecraft:item,tag=sw_tmp] remove sw_tmp')
    }
  }
  if (g.xpL > 0) swCmd('xp add ' + info.name + ' ' + g.xpL + ' levels')
  if (g.xpP > 0) swCmd('xp add ' + info.name + ' ' + g.xpP + ' points')
  swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + v.y + ' ' + v.z + ' minecraft:air replace'))
  swCmd(swIn(SW_DIM, 'setblock ' + v.x + ' ' + (v.y + 1) + ' ' + v.z + ' minecraft:air replace'))
  swGrabWeg(g)
  swTon(info.name, SW_TON_GRAB, 0.8)
  swLeiste(info.name, 'Du hast dein Grab eingesammelt.', 'gray')
  swLog('Grab ' + g.id + ' von ' + g.name + ' eingesammelt')
}

function swGrabWeg(g) {
  swCmd(swIn(g.dim, 'setblock ' + g.x + ' ' + g.y + ' ' + g.z + ' minecraft:air replace'))
  swCmd(swIn(g.dim, 'kill @e[type=minecraft:text_display,tag=sw_grab_' + g.id + ']'))
  delete swS.graeber[String(g.id)]
  delete swS.tresorBelegt[String(g.tresor)]
  if (g.fi >= 0) delete swS.friedhofBelegt[String(g.fi)]
  swDirty = true
}

function swBlockKlick(event, abbau) {
  // Rueckgabe true = Ereignis abbrechen (event.cancel() beendet den Handler sofort,
  // deshalb ruft der Handler cancel() erst ganz am Ende und ausserhalb von try auf)
  let p = event.player
  let info = null
  let b = null
  let g = null
  let bx = 0
  let by = 0
  let bz = 0
  let altar = null
  if (!p || !swS) return false
  try { b = event.block } catch (e) { b = null }
  if (!b) return false
  info = swInfoVon(p)
  bx = swNum(b.x)
  by = swNum(b.y)
  bz = swNum(b.z)
  altar = swAltarBei(info.dim, bx, by, bz)
  if (altar) {
    if (abbau) {
      swLeiste(info.name, 'Der Altar laesst sich nicht abbauen (/schattenwelt setaltar versetzt ihn).', 'gray')
      return true
    }
    if (swLetzterKlick[info.name] && swTicks - swLetzterKlick[info.name] < 10) return true
    swLetzterKlick[info.name] = swTicks
    swAltarKlick(info, altar)
    return true
  }
  g = swGrabBei(info.dim, bx, by, bz)
  if (!g) return false
  if (swLetzterKlick[info.name] && swTicks - swLetzterKlick[info.name] < 10) return true
  swLetzterKlick[info.name] = swTicks
  if (g.owner === info.uuid) swGrabEinsammeln(info, g)
  else swLeiste(info.name, 'Hier ruht ' + g.name + '.', 'gray')
  return true
}

function swGraeberPflegen(infos) {
  // Fehlende Grab-Koepfe neu setzen, wenn ein Spieler in der Naehe ist (Chunk geladen)
  let k = null
  let g = null
  let i = 0
  let nah = false
  let id = null
  for (k in swS.graeber) {
    g = swS.graeber[k]
    nah = false
    for (i = 0; i < infos.length; i++) {
      if (infos[i].dim === g.dim && swNah(infos[i], { x: g.x + 0.5, y: infos[i].y, z: g.z + 0.5 }, 48)) nah = true
    }
    if (!nah) continue
    id = swBlockId(g.dim, g.x, g.y, g.z)
    if (id !== null && id !== SW_GRAB_BLOCK) swGrabMarke(g)
  }
}

// ---------------------------------------------------------------------
//  Spieler
// ---------------------------------------------------------------------

function swInfoVon(p) {
  let inf = {
    p: p, name: swName(p), uuid: swUuid(p), dim: swDimOf(p),
    x: swNum(p.x), y: swNum(p.y), z: swNum(p.z), lebt: swLebt(p), inst: null, arena: false
  }
  if (inf.dim === SW_DIM && swS) {
    inf.inst = swInstanzBei(inf.x, inf.y, inf.z)
    if (inf.inst) inf.arena = swInArena(inf.inst, inf)
  }
  return inf
}

function swInfos() {
  let ps = swPlayers()
  let out = []
  let i = 0
  for (i = 0; i < ps.length; i++) out.push(swInfoVon(ps[i]))
  return out
}

function swRegelnDurchsetzen(info) {
  let p = info.p
  let adv = swHatTag(p, 'sw_adv')
  let fliegt = false
  if (info.dim === SW_DIM) {
    if (SW_ABENTEUER && !adv && !swKreativ(p)) {
      swCmd('gamemode adventure ' + info.name)
      swCmd('tag ' + info.name + ' add sw_adv')
    }
    if (SW_ELYTRA_SPERREN) {
      try { fliegt = p.isFallFlying() } catch (e) { fliegt = false }
      if (fliegt === true || String(fliegt) === 'true') {
        try { p.stopFallFlying() } catch (e2) { swErr('elytra', e2) }
      }
    }
  } else {
    if (adv) {
      if (!swKreativ(p)) swCmd('gamemode survival ' + info.name)
      swCmd('tag ' + info.name + ' remove sw_adv')
    }
    if (info.lebt && swAmBoden(p)) {
      swBoden[info.uuid] = { dim: info.dim, x: Math.floor(info.x), y: Math.floor(info.y), z: Math.floor(info.z) }
    }
  }
}

function swZumFriedhof(name) {
  swTp(name, SW_DIM, SW_FRIEDHOF_SPAWN)
}

function swLogin(p) {
  let info = swInfoVon(p)
  let rec = swS.logout[info.uuid]
  let ok = false
  delete swS.logout[info.uuid]
  swDirty = true
  if (info.dim !== SW_DIM) return
  if (swImVorhof(info)) return
  if (info.inst && info.inst.phase === 'bereit') {
    if (!rec) ok = true
    else if (rec.inst === info.inst.id && swS.uhr - rec.seit <= SW_LOGOUT_MIN * 60) ok = true
  }
  if (ok) {
    swTell(info.name, 'Du bist zurueck in den Schatten.', 'dark_purple')
    return
  }
  if (SW_LOGOUT_ALS_TOD && info.inst) swGrabAnlegen(p, SW_DIM, null)
  swZumFriedhof(info.name)
  swTell(info.name, 'Du warst zu lange fort. Die Schatten haben dich auf den Friedhof gespuckt.', 'gray')
}

// ---------------------------------------------------------------------
//  Zonen (alle 5 Ticks)
// ---------------------------------------------------------------------

function swEintreten(info, pid) {
  let inst = swS.instanzen[String(swS.portale[pid].inst)]
  let dd = swDungeonDef(inst)
  let reitet = false
  try { reitet = info.p.isPassenger() } catch (e) { reitet = false }
  if (reitet === true || String(reitet) === 'true') {
    swCmd('ride ' + info.name + ' dismount')
    swLeiste(info.name, SW_PFERD_TEXT, 'gray')
    swCmd('execute at ' + info.name + ' run playsound ' + SW_PFERD_TON + ' master @a[distance=..16] ~ ~ ~ 1 0.8')
  }
  swTp(info.name, SW_DIM, swAbs(inst.o, dd.start))
  swTitel(info.name, dd.name, 'Ring ' + swRingVon(inst), 'dark_purple')
  swTon(info.name, SW_TON_EINTRITT, 1.4)
  swSpaeter(60, function () {
    if (swS.instanzen[String(inst.id)] && swS.uhr <= inst.fensterEnde) {
      swLeiste(info.name, 'Das Portal bleibt noch ' + swMin(inst.fensterEnde - swS.uhr) + ' Min. offen.', 'gray')
    }
  })
}

function swZoneVon(info) {
  // Portal, in dem der Spieler steht: {key, typ, pid} oder null.
  // Der Schluessel enthaelt beim Ringportal den Status, damit ein Wechsel von
  // "baut" auf "offen" auch fuer wartende Spieler als neues Betreten zaehlt.
  let k = null
  let p = null
  let inst = null
  let dd = null
  let ad = null
  let ao = null
  if (info.dim === SW_PORTAL_DIM) {
    if (swS.spawn.zellen && swImPortal(info, swS.spawn.zellen, swS.spawn.achse)) {
      return { key: 'spawn:' + ((swS.friedhof && swS.vorhof) ? 'offen' : 'zu'), typ: 'spawn', pid: 'spawn' }
    }
    for (k in swS.portale) {
      p = swS.portale[k]
      if (p.zellen && SW_PORTALE[k] && swImPortal(info, p.zellen, p.achse)) return { key: 'portal:' + k + ':' + swPortalStatus(k), typ: 'portal', pid: k }
    }
    return null
  }
  if (info.dim !== SW_DIM) return null
  if (swImPortal(info, swRectZellen(SW_VORHOF_AUSGANG, null), SW_VORHOF_AUSGANG.achse)) return { key: 'vorhof', typ: 'vorhof', pid: 'spawn' }
  inst = info.inst
  if (!inst || inst.phase !== 'bereit') return null
  dd = swDungeonDef(inst)
  ad = swArenaDef(inst)
  ao = swArenaOrigin(inst)
  if (SW_RUECKZUG && dd.rueckzug && swImPortal(info, swRectZellen(dd.rueckzug, inst.o), dd.rueckzug.achse)) return { key: 'rueckzug:' + inst.id, typ: 'rueckzug', pid: inst.portal }
  if (swImPortal(info, swRectZellen(dd.tor, inst.o), dd.tor.achse)) return { key: 'tor:' + inst.id, typ: 'tor', pid: inst.portal }
  if (inst.getoetet && swImPortal(info, swRectZellen(ad.ausgang, ao), ad.ausgang.achse)) return { key: 'ausgang:' + inst.id, typ: 'ausgang', pid: inst.portal }
  return null
}

function swZonen() {
  // Portale loesen nur beim Hineingehen aus. Wer in einem Portal erscheint
  // (Respawn, Login, Serverstart), muss es erst verlassen.
  let infos = swInfos()
  let i = 0
  let info = null
  let z = null
  let key = ''
  let alt = null
  let neu = false
  let st = ''
  let p = null
  let ziel = null
  let cd = 0
  for (i = 0; i < infos.length; i++) {
    info = infos[i]
    if (!info.lebt) {
      swZoneAlt[info.name] = '#tot'
      continue
    }
    // kurz nach einem Teleport nichts ausloesen (und die Zone noch nicht merken)
    if (swLetzterTp[info.name] && swTicks - swLetzterTp[info.name] < 40) continue
    z = swZoneVon(info)
    key = z ? z.key : ''
    alt = swZoneAlt[info.name]
    swZoneAlt[info.name] = key
    if (alt === undefined || alt === '#tot' || !z) continue
    neu = key !== alt
    if (z.typ === 'spawn') {
      if (swS.friedhof && swS.vorhof) {
        if (neu) {
          swTp(info.name, SW_DIM, SW_VORHOF_ANKUNFT)
          swTon(info.name, SW_TON_EINTRITT, 0.8)
        }
      } else {
        swHinweis(info.name, 'Der Weg in die Schatten ist noch versiegelt.', 'gray')
      }
    } else if (z.typ === 'portal') {
      st = swPortalStatus(z.pid)
      p = swS.portale[z.pid]
      cd = swSpielerCd(info.uuid, z.pid)
      if (st === 'offen' && cd > 0) swHinweis(info.name, 'Die Schatten dieses Portals lassen dich noch nicht ein. Noch ' + swMin(cd) + ' Min.', 'gray')
      else if (st === 'offen') {
        if (neu) swEintreten(info, z.pid)
      } else if (st === 'baut') swHinweis(info.name, 'Die Schatten formen den Weg ...', 'dark_purple')
      else if (st === 'gesperrt') swHinweis(info.name, 'Eine Gruppe ist in den Schatten. Das Portal ist versiegelt.', 'gray')
      else if (st === 'cooldown') swHinweis(info.name, 'Die Schatten sammeln sich. Noch ' + swMin(p.cdEnde - swS.uhr) + ' Min.', 'gray')
      else swHinweis(info.name, 'Ein ' + SW_ZUGANG_NAME + ' oeffnet dieses Portal (Rechtsklick).', 'gray')
    } else if (!neu) {
      continue
    } else if (z.typ === 'vorhof') {
      ziel = swPortalZiel('spawn')
      if (ziel) swTp(info.name, SW_PORTAL_DIM, ziel)
      else {
        swLetzterTp[info.name] = swTicks
        swCmd('execute in ' + SW_PORTAL_DIM + ' run tp ' + info.name + ' ' + swWeltSpawn())
      }
    } else if (z.typ === 'rueckzug') {
      ziel = swPortalZiel(z.pid)
      if (ziel) swTp(info.name, SW_PORTAL_DIM, ziel)
      else swZumFriedhof(info.name)
      swTell(info.name, 'Du ziehst dich aus den Schatten zurueck.', 'gray')
    } else if (z.typ === 'tor') {
      swTp(info.name, SW_DIM, swAbs(swArenaOrigin(info.inst), swArenaDef(info.inst).eingang))
      swTon(info.name, SW_TON_EINTRITT, 0.6)
    } else if (z.typ === 'ausgang') {
      ziel = swPortalZiel(z.pid)
      if (ziel) swTp(info.name, SW_PORTAL_DIM, ziel)
      else swZumFriedhof(info.name)
      swTon(info.name, SW_TON_EINTRITT, 1.2)
    }
  }
}

function swWeltSpawn() {
  let bp = null
  try {
    bp = swServer.overworld().getSharedSpawnPos()
    return swNum(bp.getX()) + ' ' + (swNum(bp.getY()) + 1) + ' ' + swNum(bp.getZ())
  } catch (e) {
    return '0 100 0'
  }
}

// ---------------------------------------------------------------------
//  Partikel (jede Sekunde, nur bei Spielern in der Naehe)
// ---------------------------------------------------------------------

function swSpielerNah(infos, dim, pos, r) {
  let i = 0
  for (i = 0; i < infos.length; i++) {
    if (infos[i].dim === dim && swNah(infos[i], { x: pos.x, y: infos[i].y, z: pos.z }, r)) return true
  }
  return false
}

function swPortaleAktualisieren(infos) {
  // Fuellt Ringportale (offen) und das Spawn-Portal (Friedhof offen) mit schwarzen
  // Portalbloecken bzw. leert sie wieder. Nur wenn jemand in der Naehe ist (Chunk geladen).
  let k = null
  let p = null
  let soll = false
  let id = null
  let c = null
  let ziel = ''
  let liste = []
  for (k in swS.portale) {
    if (SW_PORTALE[k]) liste.push({ p: swS.portale[k], soll: swPortalStatus(k) === 'offen' })
  }
  liste.push({ p: swS.spawn, soll: swS.friedhof && swS.vorhof })
  for (k = 0; k < liste.length; k++) {
    p = liste[k].p
    soll = liste[k].soll
    if (!p.zellen || !p.pos || !swSpielerNah(infos, SW_PORTAL_DIM, p.pos, 96)) continue
    c = p.zellen[0]
    id = swBlockId(SW_PORTAL_DIM, c[0], c[1], c[2])
    if (id === null) continue
    ziel = swPortalBlock(SW_BLOCK_SCHWARZ, p.achse)
    if (soll && id !== ziel) swPortalFuellen(SW_PORTAL_DIM, p.zellen, p.achse, SW_BLOCK_SCHWARZ, true)
    else if (!soll && id === ziel) swPortalFuellen(SW_PORTAL_DIM, p.zellen, p.achse, SW_BLOCK_SCHWARZ, false)
  }
}

function swPartikel(infos) {
  let k = null
  let p = null
  let st = ''
  let m = null
  for (k in swS.portale) {
    p = swS.portale[k]
    if (!p.pos || !p.zellen || !SW_PORTALE[k]) continue
    if (!swSpielerNah(infos, SW_PORTAL_DIM, p.pos, 32)) continue
    st = swPortalStatus(k)
    m = swF(p.pos.x) + ' ' + swF(p.pos.y + 1.5) + ' ' + swF(p.pos.z)
    if (st === 'offen') swCmd(swIn(SW_PORTAL_DIM, 'particle minecraft:reverse_portal ' + m + ' 0.6 1.2 0.6 0.03 30'))
    else if (st === 'baut') swCmd(swIn(SW_PORTAL_DIM, 'particle minecraft:portal ' + m + ' 0.6 1.2 0.6 0.5 40'))
    else if (st === 'frei') swCmd(swIn(SW_PORTAL_DIM, 'particle minecraft:ash ' + m + ' 0.7 1.2 0.7 0 20'))
    else swCmd(swIn(SW_PORTAL_DIM, 'particle minecraft:smoke ' + m + ' 0.5 1 0.5 0.01 6'))
  }
}

// ---------------------------------------------------------------------
//  Jede Sekunde
// ---------------------------------------------------------------------

function swSekunde() {
  let infos = swInfos()
  let k = null
  let ids = []
  let i = 0
  let inst = null
  swS.uhr++
  swDirty = true
  for (i = 0; i < infos.length; i++) {
    swRegelnDurchsetzen(infos[i])
    if (swS.zumFriedhof[infos[i].uuid] && infos[i].lebt) {
      delete swS.zumFriedhof[infos[i].uuid]
      swZumFriedhof(infos[i].name)
      swLeiste(infos[i].name, 'Du erwachst auf dem Friedhof der Schatten.', 'dark_purple')
    }
  }
  for (k in swS.instanzen) ids.push(k)
  for (i = 0; i < ids.length; i++) {
    inst = swS.instanzen[ids[i]]
    if (inst) swInstanzSekunde(inst, infos)
  }
  swAusliefern(infos)
  swPortaleAktualisieren(infos)
  if (swS.uhr % 5 === 0) {
    swGraeberPflegen(infos)
    swAltarPflegen(infos)
  }
  swPartikel(infos)
}

function swAltarNah(bid, infos) {
  let a = swS.altar[bid]
  let i = 0
  if (!a) return false
  for (i = 0; i < infos.length; i++) {
    if (infos[i].dim === a.dim && swNah(infos[i], { x: a.x + 0.5, y: infos[i].y, z: a.z + 0.5 }, 32)) return true
  }
  return false
}

// ---------------------------------------------------------------------
//  Ereignisse
// ---------------------------------------------------------------------

ServerEvents.tick(event => {
  let i = 0
  let jetzt = []
  let rest = []
  if (!swServer) swServer = event.server
  if (!swS) {
    swLaden()
    swLog('Skript Version ' + SW_VERSION + ' geladen')
  }
  swTicks++
  if (swWarte.length > 0) {
    for (i = 0; i < swWarte.length; i++) {
      if (swWarte[i].tick <= swTicks) jetzt.push(swWarte[i])
      else rest.push(swWarte[i])
    }
    swWarte = rest
    for (i = 0; i < jetzt.length; i++) {
      try { jetzt[i].fn() } catch (e) { swErr('warteschlange', e) }
    }
  }
  if (swBau.length > 0) {
    try { swBauTick() } catch (e4) { swErr('bau', e4) }
  }
  if (swTicks % 2 === 0) {
    try { swZonen() } catch (e2) { swErr('zonen', e2) }
  }
  if (swTicks % 20 === 0) {
    try { swSekunde() } catch (e3) { swErr('sekunde', e3) }
    swSpeichern()
  }
})

EntityEvents.death(event => {
  let e = event.entity
  let grab = null
  let dim = ''
  let k = null
  let inst = null
  let info = null
  try {
    if (!swS || !e) return
    if (swHatTag(e, 'sw_boss')) {
      for (k in swS.instanzen) {
        if (swHatTag(e, 'sw_boss_' + k)) inst = swS.instanzen[k]
      }
      if (inst) swBossBesiegt(inst, swNum(e.x), swNum(e.y), swNum(e.z))
      return
    }
    if (!e.isPlayer()) return
    info = swInfoVon(e)
    dim = info.dim
    if (dim === SW_DIM) {
      if (info.inst) {
        info.inst.tod = true
        swDirty = true
      }
      swS.zumFriedhof[info.uuid] = 1
    }
    grab = swGrabAnlegen(e, dim, dim === SW_DIM ? info.inst : null)
    if (grab) {
      swSpaeter(30, function () {
        if (grab.dim === SW_DIM) swTell(info.name, 'Dein Grab liegt auf dem Friedhof der Schatten.', 'gray')
        else swTell(info.name, 'Dein Grab: ' + grab.x + ' ' + grab.y + ' ' + grab.z, 'gray')
      })
    }
  } catch (err) {
    swErr('tod', err)
  }
})

EntityEvents.spawned(event => {
  let e = event.entity
  let typ = ''
  let u = ''
  try {
    if (!swS || !e) return
    if (swDimOf(e) !== SW_DIM) return
    try { typ = String(e.type) } catch (e1) { typ = '' }
    if (SW_PFERDE.indexOf(typ) < 0) return
    u = String(e.getStringUuid())
    swSpaeter(2, function () {
      let ziel = swPortalZiel('spawn')
      let rueck = ziel ? swPos(ziel) : swWeltSpawn()
      swCmd(swIn(SW_DIM, 'execute at ' + u + ' run title @a[distance=..24] actionbar ' + swJ(SW_PFERD_TEXT, 'gray')))
      swCmd(swIn(SW_DIM, 'execute at ' + u + ' run playsound ' + SW_PFERD_TON + ' master @a[distance=..24] ~ ~ ~ 1 0.8'))
      swCmd('execute in ' + SW_PORTAL_DIM + ' run tp ' + u + ' ' + rueck)
      swLog('Pferd ' + typ + ' aus der Schattenwelt zurueckgeschickt')
    })
  } catch (err) {
    swErr('pferd', err)
  }
})

PlayerEvents.loggedIn(event => {
  let p = event.player
  try { delete swZoneAlt[swName(p)] } catch (e0) { swErr('login', e0) }
  if (!swS) return
  swSpaeter(10, function () {
    try { swLogin(p) } catch (e) { swErr('login', e) }
  })
})

PlayerEvents.loggedOut(event => {
  let info = null
  try {
    if (!swS) return
    info = swInfoVon(event.player)
    if (info.dim === SW_DIM && info.inst) {
      swS.logout[info.uuid] = { inst: info.inst.id, seit: swS.uhr }
      swDirty = true
      swSpeichern()
    }
  } catch (e) {
    swErr('logout', e)
  }
})

function swItemKlick(event) {
  // Rueckgabe true = Ereignis abbrechen
  let p = event.player
  let id = ''
  let info = null
  let k = null
  let pp = null
  let st = ''
  let r = ''
  if (!swS || !p) return false
  id = String(event.item.id)
  info = swInfoVon(p)
  if (info.dim === SW_DIM && SW_GESPERRTE_ITEMS.indexOf(id) >= 0) {
    swHinweis(info.name, 'Die Schatten verschlucken diesen Gegenstand.', 'gray')
    return true
  }
  if (info.dim !== SW_PORTAL_DIM || (id.indexOf(SW_ZUGANG_JE_RING) !== 0 && !(SW_TESTBEFEHLE && id === SW_ZUGANG_ITEM))) return false
  for (k in swS.portale) {
    pp = swS.portale[k]
    if (!pp.zellen || !SW_PORTALE[k] || !swNahPortal(info, pp.zellen, SW_KLICK_ABSTAND)) continue
    if (swLetzterKlick[info.name] && swTicks - swLetzterKlick[info.name] < 10) return true
    swLetzterKlick[info.name] = swTicks
    if (id !== SW_ZUGANG_ITEM && id !== SW_ZUGANG_JE_RING + SW_PORTALE[k].ring) {
      swLeiste(info.name, 'Dieser Schluessel gehoert zu einem anderen Ring.', 'gray')
      return true
    }
    if (swSpielerCd(info.uuid, k) > 0) {
      // Schluessel bleibt im Inventar
      swLeiste(info.name, 'Die Schatten dieses Portals lassen dich noch nicht ein. Noch ' + swMin(swSpielerCd(info.uuid, k)) + ' Min.', 'gray')
      return true
    }
    st = swPortalStatus(k)
    if (st !== 'frei') {
      if (st === 'cooldown') swLeiste(info.name, 'Die Schatten sammeln sich. Noch ' + swMin(pp.cdEnde - swS.uhr) + ' Min.', 'gray')
      else swLeiste(info.name, 'Dieses Portal ist schon offen oder versiegelt.', 'gray')
      return true
    }
    r = swOeffnen(k, info.name)
    if (r === 'ok') {
      swS.instanzen[String(pp.inst)].schluessel = id
      if (!swKreativ(p)) {
        try { event.item.shrink(1) } catch (e1) { swCmd('clear ' + info.name + ' ' + id + ' 1') }
      }
      swTon(info.name, SW_TON_PORTAL, 0.7)
      swUmPortal(k, 'Das Portal erwacht. Es bleibt ' + SW_PORTAL_OFFEN_MIN + ' Minuten offen.', 'light_purple')
    } else if (r === 'voll') swLeiste(info.name, 'Alle Wege dieses Rings sind belegt. Versuch es spaeter.', 'gray')
    else if (r === 'platz') swLeiste(info.name, 'Die Schattenwelt ist voll. Versuch es spaeter.', 'gray')
    else swLeiste(info.name, 'Das Portal reagiert nicht (' + r + ').', 'red')
    return true
  }
  return false
}

ItemEvents.rightClicked(event => {
  let abbrechen = false
  try { abbrechen = swItemKlick(event) } catch (e) { swErr('rechtsklick', e) }
  if (abbrechen) event.cancel()
})

BlockEvents.rightClicked(event => {
  let abbrechen = false
  try { abbrechen = swBlockKlick(event, false) } catch (e) { swErr('blockklick', e) }
  if (abbrechen) event.cancel()
})

BlockEvents.broken(event => {
  let abbrechen = false
  try { abbrechen = swBlockKlick(event, true) } catch (e) { swErr('blockabbau', e) }
  if (abbrechen) event.cancel()
})

// ---------------------------------------------------------------------
//  Befehle (nur Operatoren)
// ---------------------------------------------------------------------

function swExec(fn, arg) {
  return function (ctx) {
    let r = 0
    try {
      if (!swServer) swServer = ctx.getSource().getServer()
      if (!swS) swLaden()
      r = fn(ctx, arg)
    } catch (e) {
      swErr('befehl ' + arg, e)
      r = 0
    }
    return r ? 1 : 0
  }
}

function swQuelle(ctx) {
  let p = null
  try { p = ctx.getSource().getPlayer() } catch (e) { p = null }
  return p
}

function swAntwort(ctx, t, farbe) {
  let p = swQuelle(ctx)
  if (p) swTell(swName(p), t, farbe || 'gray')
  else swLog(t)
}

function swBefStatus(ctx) {
  let k = null
  let p = null
  let inst = null
  let st = ''
  let z = ''
  let n = 0
  let q = swQuelle(ctx)
  let uuid = q ? swUuid(q) : ''
  let ringe = swRingListe()
  let i = 0
  let rs = null
  swAntwort(ctx, 'Schattenwelt ' + SW_VERSION + ' | Uhr ' + swS.uhr + ' s | Vorhof ' + (swS.vorhof ? 'ja' : 'NEIN') +
    ' | Tresor ' + (swS.tresor ? 'ja' : 'NEIN') + ' | Friedhof ' + (swS.friedhof ? 'offen' : 'versiegelt') +
    ' | Dimension ' + (swLevel(SW_DIM) ? 'da' : 'FEHLT'), 'light_purple')
  swAntwort(ctx, 'Spawn-Portal: ' + (swS.spawn.zellen ? swPos(swS.spawn.pos) + ', ' + swS.spawn.zellen.length + ' Bloecke' : 'kein Rahmen gesetzt'))
  for (k in SW_PORTALE) {
    p = swS.portale[k]
    st = swPortalStatus(k)
    z = k + ': ' + st + (p.zellen ? ' @ ' + swPos(p.pos) + ' (' + p.zellen.length + ' Bloecke)' : ' (kein Rahmen)')
    if (st === 'cooldown') z += ', noch ' + swMin(p.cdEnde - swS.uhr) + ' Min.'
    if (uuid && swSpielerCd(uuid, k) > 0) z += ', dein Cooldown ' + swMin(swSpielerCd(uuid, k)) + ' Min.'
    inst = (p.inst !== null && p.inst !== undefined) ? swS.instanzen[String(p.inst)] : null
    if (inst) {
      z += ' | Instanz ' + inst.id + ' ' + swDungeonDef(inst).name + ' Platz ' + inst.platz + ' Boss ' + inst.boss +
        (swS.uhr <= inst.fensterEnde ? ', Fenster ' + swMin(inst.fensterEnde - swS.uhr) + ' Min.' : '') +
        (inst.leerSeit >= 0 ? ', leer seit ' + (swS.uhr - inst.leerSeit) + ' s' : '')
    }
    swAntwort(ctx, z)
  }
  for (k in swS.graeber) n++
  swAntwort(ctx, 'Graeber: ' + n)
  for (i = 0; i < ringe.length; i++) {
    rs = swRingStatus(ringe[i])
    z = 'Ring ' + ringe[i] + ': ' + rs.frei + '/' + rs.gesamt + ' frei, ' + rs.geladen + '/' + rs.gesamt + ' geladen, Ringboss ' +
      (rs.erstsieg ? 'schon besiegt' : 'noch nie besiegt') + (rs.bereit ? ', BEREIT' : '') + ' |'
    for (k in SW_MINIBOSSE) {
      if (SW_MINIBOSSE[k].ring !== ringe[i]) continue
      z += ' ' + k + (swS.ersteSiege[k] ? (swS.geladen[k] ? ' (geladen)' : ' (frei)') : ' (versiegelt)') + (swS.altar[k] ? '' : ' [kein Altar]')
    }
    swAntwort(ctx, z)
  }
  return 1
}

function swRingListe() {
  let out = []
  let k = null
  for (k in SW_MINIBOSSE) {
    if (out.indexOf(SW_MINIBOSSE[k].ring) < 0) out.push(SW_MINIBOSSE[k].ring)
  }
  return out
}

function swBefAufbauen(ctx) {
  swForceload(SW_VORHOF_BEREICH.min, SW_VORHOF_BEREICH.max, true)
  swForceload(SW_TRESOR, { x: SW_TRESOR.x + 31, z: SW_TRESOR.z + 31 }, true)
  swAntwort(ctx, 'Lade Vorhof und Tresor ...', 'light_purple')
  swSpaeter(SW_AUFBAU_WARTEN_S * 20, function () {
    let ok = false
    swVorlagenSetzen({ x: SW_VORHOF_VORLAGE.x, y: SW_VORHOF_VORLAGE.y, z: SW_VORHOF_VORLAGE.z },
      [{ vorlage: SW_VORHOF_VORLAGE.vorlage, x: 0, y: 0, z: 0 }])
    ok = swBodenDa(SW_DIM, SW_VORHOF_ANKUNFT) && swLevel(SW_DIM) !== null
    swS.vorhof = ok
    swS.tresor = swLevel(SW_DIM) !== null
    swDirty = true
    swAntwort(ctx, ok ? 'Vorhof und Friedhof stehen, Tresor bereit.' : 'Aufbau fehlgeschlagen. Datenpaket geladen? Neustart?', ok ? 'green' : 'red')
  })
  return 1
}

function swBefSetPortal(ctx, pid) {
  // Im leeren Rahmen stehen: die Innenflaeche wird gesucht und gespeichert
  let p = swQuelle(ctx)
  let info = null
  let r = null
  let ziel = null
  let alt = null
  if (!p) return 0
  info = swInfoVon(p)
  if (info.dim !== SW_PORTAL_DIM) {
    swAntwort(ctx, 'Portale liegen in ' + SW_PORTAL_DIM + '.', 'red')
    return 0
  }
  r = swRahmenFinden(SW_PORTAL_DIM, info.x, info.y + 0.01, info.z)
  if (typeof r === 'string') {
    swAntwort(ctx, r + ' Stell dich unten in den leeren Rahmen.', 'red')
    return 0
  }
  ziel = (pid === 'spawn') ? swS.spawn : swS.portale[pid]
  alt = ziel.zellen ? { z: ziel.zellen, a: ziel.achse } : null
  if (alt) swPortalFuellen(SW_PORTAL_DIM, alt.z, alt.a, SW_BLOCK_SCHWARZ, false)
  ziel.zellen = r.zellen
  ziel.achse = r.achse
  ziel.pos = swPortalMitte(r.zellen)
  swDirty = true
  swAntwort(ctx, 'Portal ' + pid + ' gesetzt: ' + r.zellen.length + ' Bloecke, Achse ' + r.achse + ', Mitte ' + swPos(ziel.pos) +
    '. Rueckkehrpunkt mit /schattenwelt setziel ' + pid, 'green')
  return 1
}

function swBefSetZiel(ctx, pid) {
  let p = swQuelle(ctx)
  let info = null
  let yaw = 0
  let ziel = null
  if (!p) return 0
  info = swInfoVon(p)
  try { yaw = swNum(p.getYaw()) } catch (e) {
    try { yaw = swNum(p.yRot) } catch (e2) { yaw = 0 }
  }
  ziel = { x: Math.floor(info.x) + 0.5, y: Math.floor(info.y), z: Math.floor(info.z) + 0.5, yaw: Math.round(yaw) }
  if (pid === 'spawn') swS.spawn.ziel = ziel
  else swS.portale[pid].ziel = ziel
  swDirty = true
  swAntwort(ctx, 'Rueckkehrpunkt fuer ' + pid + ' gesetzt (Blickrichtung wird uebernommen).', 'green')
  return 1
}

function swBefSetAltar(ctx, bid) {
  // Vault auf den Block unter den Fuessen, Front in Blickrichtung
  let p = swQuelle(ctx)
  let info = null
  let yaw = 0
  let f = 'north'
  let alt = null
  if (!p) return 0
  info = swInfoVon(p)
  try { yaw = swNum(p.getYaw()) } catch (e) {
    try { yaw = swNum(p.yRot) } catch (e2) { yaw = 0 }
  }
  yaw = ((yaw % 360) + 360) % 360
  if (yaw >= 45 && yaw < 135) f = 'west'
  else if (yaw >= 135 && yaw < 225) f = 'north'
  else if (yaw >= 225 && yaw < 315) f = 'east'
  else f = 'south'
  alt = swS.altar[bid]
  if (alt) {
    swCmd(swIn(alt.dim, 'setblock ' + alt.x + ' ' + alt.y + ' ' + alt.z + ' minecraft:air replace'))
    swCmd('kill @e[type=minecraft:item_display,tag=sw_vkey_' + bid + ']')
  }
  swS.altar[bid] = { dim: info.dim, x: Math.floor(info.x), y: Math.floor(info.y) - 1, z: Math.floor(info.z), facing: f }
  swDirty = true
  swAltarSetzen(bid)
  swAntwort(ctx, 'Altar (Vault) fuer ' + SW_MINIBOSSE[bid].name + ' gesetzt, Front nach ' + f + '.', 'green')
  return 1
}

function swBefFriedhof(ctx, an) {
  swS.friedhof = an === 'an'
  swDirty = true
  swAntwort(ctx, 'Friedhof ' + (swS.friedhof ? 'offen: Spawn-Portal fuehrt in den Vorhof.' : 'versiegelt.'), 'green')
  if (swS.friedhof && !swS.vorhof) swAntwort(ctx, 'Vorhof fehlt noch: /schattenwelt aufbauen', 'red')
  return 1
}

function swBefOeffnen(ctx, pid) {
  let r = swOeffnen(pid, 'Befehl')
  swAntwort(ctx, 'Portal ' + pid + ': ' + r, r === 'ok' ? 'green' : 'red')
  return r === 'ok' ? 1 : 0
}

function swBefLabyrinth(ctx, ring) {
  // Test: baut ein Labyrinth in der Optik eines Rings (ueber test_1) und bringt dich hinein
  let p = swQuelle(ctx)
  let r = ''
  let id = 0
  let name = p ? swName(p) : ''
  let warten = null
  if (swS.portale.test_1.inst !== null && swS.instanzen[String(swS.portale.test_1.inst)]) swInstanzEntfernen(swS.instanzen[String(swS.portale.test_1.inst)], 'befehl')
  swS.portale.test_1.cdEnde = 0
  r = swOeffnen('test_1', 'Befehl', ring)
  swAntwort(ctx, 'Labyrinth Ring ' + ring + ': ' + (r === 'ok' ? 'wird gebaut ...' : r), r === 'ok' ? 'light_purple' : 'red')
  if (r !== 'ok') return 0
  id = swS.portale.test_1.inst
  warten = function () {
    let inst = swS.instanzen[String(id)]
    if (!inst || !name) return
    if (inst.phase !== 'bereit') {
      swSpaeter(10, warten)
      return
    }
    swTp(name, SW_DIM, swAbs(inst.o, swDungeonDef(inst).start))
    swTitel(name, swDungeonDef(inst).name, 'Ring ' + ring, 'dark_purple')
  }
  swSpaeter(20, warten)
  return 1
}

function swFest(lvl, m, x, y, z) {
  let k = x + ',' + y + ',' + z
  let v = m[k]
  if (v === undefined) {
    v = lvl.getBlock(x, y, z).blockState.blocksMotion() ? 1 : 0
    m[k] = v
  }
  return v === 1
}

function swWegPruefen(inst) {
  // Laeuft im wirklich gebauten Dungeon alle begehbaren Stellen ab (Stufe hoch 1, runter 3).
  // Rueckgabe: { tor: Schritte bis zum Bosstor oder -1, stellen: Zahl, raeume: Zahl }
  let lvl = swServer.getLevel(SW_DIM)
  let dd = swDungeonDef(inst)
  let a = swAbs(inst.o, dd.start)
  let q = [[Math.floor(a.x), Math.floor(a.y), Math.floor(a.z), 0]]
  let i = 0
  let c = null
  let d = 0
  let h = 0
  let nx = 0
  let nz = 0
  let ny = 0
  let m = {}
  let da = {}
  let tor = {}
  let zellen = swRectZellen(dd.tor, inst.o)
  let out = { tor: -1, stellen: 0, raeume: 0 }
  let raum = {}
  for (i = 0; i < zellen.length; i++) tor[zellen[i][0] + ',' + zellen[i][1] + ',' + zellen[i][2]] = true
  da[q[0][0] + ',' + q[0][1] + ',' + q[0][2]] = true
  i = 0
  while (i < q.length && i < 20000) {
    c = q[i]
    i++
    if (tor[c[0] + ',' + c[1] + ',' + c[2]] && out.tor < 0) out.tor = c[3]
    raum[Math.floor((c[0] - inst.o.x) / 16) + ',' + Math.floor((c[1] - inst.o.y) / 16) + ',' + Math.floor((c[2] - inst.o.z) / 16)] = true
    for (d = 0; d < 4; d++) {
      nx = c[0] + SL_DIR[d][0]
      nz = c[2] + SL_DIR[d][1]
      for (h = 1; h >= -3; h--) {
        ny = c[1] + h
        if (swFest(lvl, m, nx, ny, nz) || swFest(lvl, m, nx, ny + 1, nz) || !swFest(lvl, m, nx, ny - 1, nz)) continue
        if (h === 1 && swFest(lvl, m, c[0], c[1] + 2, c[2])) continue
        if (h < 0 && swFest(lvl, m, nx, c[1] + 1, nz)) continue
        if (!da[nx + ',' + ny + ',' + nz]) {
          da[nx + ',' + ny + ',' + nz] = true
          q.push([nx, ny, nz, c[3] + 1])
        }
        break
      }
    }
  }
  out.stellen = q.length
  out.raeume = Object.keys(raum).length
  return out
}

function swBefPruefen(ctx) {
  // Test: ist jeder Raum des Labyrinths an test_1 zu Fuss erreichbar?
  let inst = swS.portale.test_1.inst === null ? null : swS.instanzen[String(swS.portale.test_1.inst)]
  let w = null
  let soll = 0
  if (!inst || !inst.lab || inst.phase === 'laden') {
    swAntwort(ctx, 'An test_1 steht kein fertiges Labyrinth.', 'red')
    return 0
  }
  try { w = swWegPruefen(inst) } catch (e) {
    swErr('pruefen', e)
    return 0
  }
  soll = swDungeonDef(inst).lab.teile.length + 1
  swAntwort(ctx, 'Pruefung ' + swDungeonDef(inst).name + ': Bosstor ' + (w.tor < 0 ? 'NICHT ERREICHBAR' : 'nach ' + w.tor + ' Schritten') + ', Raeume ' + w.raeume + ' von ' + soll + (w.raeume < soll ? ' FEHLT' : ' ok') + ', ' + w.stellen + ' Stellen', w.tor < 0 ? 'red' : 'green')
  return 1
}

function swBefReset(ctx, pid) {
  let k = null
  let ids = []
  let i = 0
  let inst = null
  let u = null
  for (k in swS.portale) {
    if (pid === 'alle' || pid === k) ids.push(k)
  }
  for (i = 0; i < ids.length; i++) {
    k = ids[i]
    inst = (swS.portale[k].inst !== null && swS.portale[k].inst !== undefined) ? swS.instanzen[String(swS.portale[k].inst)] : null
    if (inst) swInstanzEntfernen(inst, 'befehl')
    swS.portale[k].inst = null
    swS.portale[k].cdEnde = 0
    for (u in swS.spielerCd) delete swS.spielerCd[u][k]
  }
  swDirty = true
  swAntwort(ctx, 'Zurueckgesetzt: ' + ids.join(', ') + ' (ohne Cooldown, auch die Spieler-Cooldowns).', 'green')
  return 1
}

function swBefSchluessel(ctx) {
  let p = swQuelle(ctx)
  if (!p) return 0
  swCmd('give ' + swName(p) + ' ' + SW_ZUGANG_ITEM + ' 1')
  return 1
}

function swBefBoss(ctx) {
  let p = swQuelle(ctx)
  let info = null
  if (!p) return 0
  info = swInfoVon(p)
  if (!info.inst || info.inst.boss !== 'kampf') {
    swAntwort(ctx, 'Kein laufender Bosskampf in deiner Instanz.', 'red')
    return 0
  }
  swCmd('kill @e[tag=sw_boss_' + info.inst.id + ']')
  return 1
}

function swBefVorhof(ctx) {
  let p = swQuelle(ctx)
  if (!p) return 0
  swTp(swName(p), SW_DIM, SW_VORHOF_ANKUNFT)
  return 1
}

function swBefGrab(ctx) {
  let p = swQuelle(ctx)
  let info = null
  let k = null
  let liste = []
  let i = 0
  if (!p) return 0
  info = swInfoVon(p)
  for (k in swS.graeber) {
    if (swS.graeber[k].owner === info.uuid) liste.push(swS.graeber[k])
  }
  for (i = 0; i < liste.length; i++) swGrabEinsammeln(info, liste[i])
  swAntwort(ctx, liste.length + ' Grab/Graeber eingesammelt.', 'green')
  return 1
}

function swBefAltarReset(ctx) {
  let k = null
  swS.ersteSiege = {}
  swS.geladen = {}
  swS.ringbossSiege = {}
  swS.ringGemeldet = {}
  swDirty = true
  for (k in swS.altar) swAltarSetzen(k)
  swAntwort(ctx, 'Altaere zurueckgesetzt: alle Mini-Bosse und Ringbosse gelten als unbesiegt, keine Schluessel geladen.', 'green')
  return 1
}

function swBefBossSchluessel(ctx, bid) {
  let p = swQuelle(ctx)
  if (!p) return 0
  swCmd('give ' + swName(p) + ' ' + swSchluesselItem(bid) + ' 1')
  return 1
}

function swBefRingboss(ctx, arg) {
  let teile = String(arg).split(':')
  let ring = Number(teile[0])
  let was = teile[1]
  let st = null
  if (was === 'oeffnen') {
    if (swRingbossOeffnen(ring)) swAntwort(ctx, 'Ring ' + ring + ': Ringboss-Portal wuerde sich jetzt oeffnen' + ', Schluessel verbraucht.', 'green')
    else swAntwort(ctx, 'Ring ' + ring + ': nicht bereit.', 'red')
    return 1
  }
  if (was === 'sieg') {
    swRingbossBesiegt(ring)
    swAntwort(ctx, 'Ring ' + ring + ': Ringboss gilt als besiegt. Weitere Kaempfe brauchen jetzt alle Schluessel.', 'green')
    return 1
  }
  st = swRingStatus(ring)
  swAntwort(ctx, 'Ring ' + ring + ': ' + st.frei + '/' + st.gesamt + ' frei, ' + st.geladen + '/' + st.gesamt + ' geladen, bereit: ' + (st.bereit ? 'ja' : 'nein'))
  return 1
}

ServerEvents.commandRegistry(event => {
  let C = event.commands
  let root = C.literal('schattenwelt').requires(src => src.hasPermission(2))
  let k = null
  let setp = C.literal('setportal').then(C.literal('spawn').executes(swExec(swBefSetPortal, 'spawn')))
  let setz = C.literal('setziel').then(C.literal('spawn').executes(swExec(swBefSetZiel, 'spawn')))
  let alt = C.literal('setaltar')
  let oef = C.literal('oeffnen')
  let res = C.literal('reset').then(C.literal('alle').executes(swExec(swBefReset, 'alle')))
  let bschl = C.literal('bossschluessel')
  let rb = C.literal('ringboss')
  let ringe = []
  let i = 0
  let laby = C.literal('labyrinth')
  for (i = 1; i <= 11; i++) laby = laby.then(C.literal(String(i)).executes(swExec(swBefLabyrinth, i)))
  for (k in SW_PORTALE) {
    setp = setp.then(C.literal(k).executes(swExec(swBefSetPortal, k)))
    setz = setz.then(C.literal(k).executes(swExec(swBefSetZiel, k)))
    oef = oef.then(C.literal(k).executes(swExec(swBefOeffnen, k)))
    res = res.then(C.literal(k).executes(swExec(swBefReset, k)))
  }
  for (k in SW_MINIBOSSE) {
    alt = alt.then(C.literal(k).executes(swExec(swBefSetAltar, k)))
    bschl = bschl.then(C.literal(k).executes(swExec(swBefBossSchluessel, k)))
  }
  ringe = swRingListe()
  for (i = 0; i < ringe.length; i++) {
    rb = rb.then(C.literal(String(ringe[i])).executes(swExec(swBefRingboss, ringe[i] + ':status'))
      .then(C.literal('oeffnen').executes(swExec(swBefRingboss, ringe[i] + ':oeffnen')))
      .then(C.literal('sieg').executes(swExec(swBefRingboss, ringe[i] + ':sieg'))))
  }
  root = root.then(C.literal('status').executes(swExec(swBefStatus, 'status')))
  root = root.then(C.literal('aufbauen').executes(swExec(swBefAufbauen, 'aufbauen')))
  root = root.then(setp).then(setz).then(alt)
  root = root.then(C.literal('friedhof').then(C.literal('an').executes(swExec(swBefFriedhof, 'an')))
    .then(C.literal('aus').executes(swExec(swBefFriedhof, 'aus'))))
  root = root.then(C.literal('vorhof').executes(swExec(swBefVorhof, 'vorhof')))
  if (SW_TESTBEFEHLE) {
    root = root.then(oef).then(res).then(laby)
    root = root.then(C.literal('pruefen').executes(swExec(swBefPruefen, 'pruefen')))
    root = root.then(C.literal('schluessel').executes(swExec(swBefSchluessel, 'schluessel')))
    root = root.then(C.literal('boss').executes(swExec(swBefBoss, 'boss')))
    root = root.then(C.literal('grab').executes(swExec(swBefGrab, 'grab')))
    root = root.then(C.literal('altarreset').executes(swExec(swBefAltarReset, 'altarreset')))
    root = root.then(bschl).then(rb)
  }
  event.register(root)
})
