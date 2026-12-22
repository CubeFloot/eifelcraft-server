// =====================================================================
//  EifelCraft - DARKNESS-GRENZE
//  Datei:    kubejs/server_scripts/darkness.js   (nur Server)
//  Neu laden: /reload
//
//  Sperrt alle Ringe, die noch nicht freigeschaltet sind. Die Zahl der
//  freien Ringe kommt aus blutmond.js (Serverdaten "bm_ringe_frei").
//  Wer die Grenze ueberschreitet: Dunkelheit, Hinweis "ins Licht zurueck",
//  nach einer Schonfrist Schaden, der mit der Zeit und der Tiefe steigt.
//  Gilt fuer den Spieler selbst, also auch im Flug und auf dem Pferd.
//  Milch hilft nicht, die Wirkung wird jede Sekunde neu gesetzt.
//
//  Regeln fuer dieses Skript (Rhino): const nur auf oberster Ebene, in
//  Funktionen let direkt im Rumpf, nur ASCII, Namen mit DK_ / dk.
// =====================================================================

const DK_VERSION = '1.0'

// ---- Stellwerte (nach Aenderung /reload) ------------------------------
const DK_AN = true
const DK_DIM = 'minecraft:overworld'
const DK_RINGE = 11
// Grenze = Mitte der Leere hinter dem letzten freien Ring (aus build.py, Ringabstand 1500)
const DK_GRENZE_SPAWN = 1835        // kein Ring frei
const DK_GRENZE_RING1 = 3160        // nur Ring 1 frei
const DK_RINGABSTAND = 1500         // je weiterer freier Ring
const DK_WARNUNG = 60               // so viele Bloecke vor der Grenze kommt der erste Hinweis
const DK_SCHONFRIST = 10            // Sekunden in der Dunkelheit ohne Schaden
const DK_STUFE_ALLE = 10            // danach alle so viele Sekunden eine Stufe mehr
const DK_TIEFE_JE_STUFE = 150       // je so viele Bloecke hinter der Grenze eine Stufe mehr
const DK_SCHADEN = [1, 2, 3, 5, 8]  // Schaden je Sekunde und Stufe (2 = ein Herz)
const DK_ERHOLUNG = 3               // im Licht sinkt der Zaehler je Sekunde um so viel
const DK_WAND = true                // dunkle Schwaden an der Grenze
const DK_WAND_SICHT = 48            // ab dieser Naehe sichtbar
const DK_NETHER_SPERREN = true      // Nether-Portale bleiben zu (der Nether liegt in Ring 5 und 6)
const DK_TESTBEFEHLE = true

const DK_TEXT_WARNUNG = 'Vor dir endet das Licht.'
const DK_TEXT_DUNKEL = 'Kehre zurueck ins Licht!'
const DK_TEXT_NETHER = 'Die Schatten halten dieses Tor verschlossen.'
const DK_TON_EINTRITT = 'minecraft:entity.warden.heartbeat'
const DK_TON_STUFE = 'minecraft:ambient.soul_sand_valley.mood'

// ---- Zustand (nur im Speicher) ----------------------------------------
let dkServer = null
let dkTicks = 0
let dkAn = DK_AN
let dkZeit = {}       // uuid -> Sekunden in der Dunkelheit
let dkLicht = {}      // uuid -> letzter fester Boden im Licht {dim,x,y,z}
let dkImDunkeln = {}  // uuid -> true
let dkFehler = {}

function dkErr(stelle, e) {
  dkFehler[stelle] = (dkFehler[stelle] || 0) + 1
  if (dkFehler[stelle] <= 3) console.error('[Darkness] Fehler in ' + stelle + ': ' + e)
}

function dkNum(v) {
  let n = Number(v)
  if (isNaN(n)) n = Number(String(v))
  return isNaN(n) ? 0 : n
}

function dkCmd(c) {
  try { dkServer.runCommandSilent(c) } catch (e) { dkErr('befehl', e + ' :: ' + c) }
}

function dkWahr(v) {
  return v === true || String(v) === 'true'
}

function dkRingeFrei() {
  let d = null
  let n = 0
  try {
    d = dkServer.persistentData
    if (d.contains('bm_ringe_frei')) n = dkNum(d.getInt('bm_ringe_frei'))
  } catch (e) { dkErr('ringe', e) }
  return Math.max(0, Math.min(DK_RINGE, Math.floor(n)))
}

function dkGrenze(frei) {
  // Abstand zur Weltmitte, ab dem es dunkel wird; -1 = keine Grenze
  if (frei >= DK_RINGE) return -1
  if (frei <= 0) return DK_GRENZE_SPAWN
  return DK_GRENZE_RING1 + (frei - 1) * DK_RINGABSTAND
}

function dkStufe(sek, tiefe) {
  // -1 = noch Schonfrist, sonst Index in DK_SCHADEN
  let s = 0
  if (sek <= DK_SCHONFRIST) return -1
  s = Math.floor((sek - DK_SCHONFRIST - 1) / DK_STUFE_ALLE) + Math.floor(Math.max(0, tiefe) / DK_TIEFE_JE_STUFE)
  return Math.min(DK_SCHADEN.length - 1, s)
}

function dkName(p) {
  let n = ''
  try { n = String(p.username) } catch (e) { n = '' }
  if (!n || n === 'undefined') {
    try { n = String(p.getGameProfile().getName()) } catch (e2) { n = '' }
  }
  return n
}

function dkUuid(p) {
  let u = ''
  try { u = String(p.getStringUuid()) } catch (e) { u = '' }
  if (!u || u === 'undefined') u = dkName(p)
  return u
}

function dkDim(p) {
  let s = ''
  let i = 0
  try { s = String(p.level.dimension) } catch (e) {
    try { s = String(p.level().dimension().location()) } catch (e2) { s = '' }
  }
  i = s.lastIndexOf(' / ')
  if (i >= 0) s = s.substring(i + 3).replace(']', '')
  return s
}

function dkFrei(p) {
  // Kreativ, Zuschauer und Tote sind ausgenommen
  let r = false
  try { r = dkWahr(p.isCreative()) || dkWahr(p.isSpectator()) || !dkWahr(p.isAlive()) } catch (e) { r = false }
  return r
}

function dkAmBoden(p) {
  let b = false
  try { b = p.onGround() } catch (e) { b = false }
  return dkWahr(b)
}

function dkLeiste(name, t, farbe) {
  dkCmd('title ' + name + ' actionbar {"text":' + JSON.stringify(t) + ',"color":"' + farbe + '"}')
}

function dkTon(name, ton, hoehe) {
  if (ton) dkCmd('execute at ' + name + ' run playsound ' + ton + ' master ' + name + ' ~ ~ ~ 1 ' + hoehe)
}

function dkSpieler() {
  let out = []
  let l = null
  let i = 0
  try { l = dkServer.players } catch (e) { l = null }
  if (!l) return out
  try {
    for (i = 0; i < l.size(); i++) out.push(l.get(i))
  } catch (e2) {
    for (i = 0; i < l.length; i++) out.push(l[i])
  }
  return out
}

// Fuer schattenwelt.js: Grab nicht in der Dunkelheit, sondern am letzten Boden im Licht.
// Rueckgabe null = Todesort liegt im Licht, 'friedhof' = kein Lichtpunkt bekannt.
function dkGrabOrt(uuid, dim, x, z) {
  let g = 0
  if (!dkAn || dim !== DK_DIM || !dkServer) return null
  g = dkGrenze(dkRingeFrei())
  if (g < 0 || Math.sqrt(x * x + z * z) <= g) return null
  if (dkLicht[uuid]) return dkLicht[uuid]
  return 'friedhof'
}

function dkVerlassen(uuid, name) {
  dkImDunkeln[uuid] = false
  dkCmd('effect clear ' + name + ' minecraft:darkness')
  dkCmd('effect clear ' + name + ' minecraft:wither')
  dkCmd('tag @e[tag=dk_r_' + uuid + '] remove dk_r_' + uuid)
}

function dkSpielerSekunde(p, frei, grenze) {
  let name = dkName(p)
  let uuid = dkUuid(p)
  let dim = dkDim(p)
  let x = dkNum(p.x)
  let y = dkNum(p.y)
  let z = dkNum(p.z)
  let r = Math.sqrt(x * x + z * z)
  let st = 0
  let l = null
  if (!name) return
  if (dim === 'minecraft:the_nether' && DK_NETHER_SPERREN && !dkFrei(p)) {
    l = dkLicht[uuid]
    if (l) dkCmd('execute in ' + DK_DIM + ' run tp ' + name + ' ' + (l.x + 0.5) + ' ' + l.y + ' ' + (l.z + 0.5))
    else dkCmd('execute in ' + DK_DIM + ' run tp ' + name + ' ' + dkSpawn())
    dkLeiste(name, DK_TEXT_NETHER, 'dark_purple')
    return
  }
  if (dim !== DK_DIM || grenze < 0 || dkFrei(p) || r <= grenze) {
    if (dkImDunkeln[uuid]) dkVerlassen(uuid, name)
    if (dkZeit[uuid]) dkZeit[uuid] = Math.max(0, dkZeit[uuid] - DK_ERHOLUNG)
    if (dim !== DK_DIM || grenze < 0 || dkFrei(p)) return
    if (dkAmBoden(p)) dkLicht[uuid] = { dim: dim, x: Math.floor(x), y: Math.floor(y), z: Math.floor(z) }
    if (r > grenze - DK_WARNUNG) dkLeiste(name, DK_TEXT_WARNUNG, 'gray')
    if (DK_WAND && r > grenze - DK_WAND_SICHT) dkWand(name, x, y, z, grenze)
    return
  }
  // in der Dunkelheit
  if (!dkImDunkeln[uuid]) {
    dkImDunkeln[uuid] = true
    dkTon(name, DK_TON_EINTRITT, 0.6)
  }
  dkZeit[uuid] = (dkZeit[uuid] || 0) + 1
  st = dkStufe(dkZeit[uuid], r - grenze)
  dkCmd('effect give ' + name + ' minecraft:darkness 6 0 true')
  dkCmd('execute as ' + name + ' on vehicle run tag @s add dk_r_' + uuid)
  if (st < 0) {
    dkLeiste(name, DK_TEXT_DUNKEL, 'dark_purple')
    return
  }
  // Der Wither-Effekt ist nur Anzeige (schwarze Herzen). Jede Sekunde neu gesetzt
  // schadet er selbst nicht, der Schaden kommt gezielt ueber /damage.
  dkCmd('effect give ' + name + ' minecraft:wither 3 0 true')
  dkCmd('damage ' + name + ' ' + DK_SCHADEN[st] + ' minecraft:wither')
  dkLeiste(name, DK_TEXT_DUNKEL, st >= 2 ? 'dark_red' : 'red')
  if (dkZeit[uuid] % DK_STUFE_ALLE === 1) dkTon(name, DK_TON_STUFE, 0.6)
}

function dkWand(name, x, y, z, grenze) {
  // Schwaden auf dem Kreisbogen vor dem Spieler, nur fuer ihn sichtbar
  let w = Math.atan2(z, x)
  let i = 0
  let a = 0
  for (i = -4; i <= 4; i++) {
    a = w + (i * 6) / grenze
    dkCmd('execute in ' + DK_DIM + ' run particle minecraft:squid_ink ' + (Math.cos(a) * (grenze + 1)).toFixed(1) + ' ' + (y + 2).toFixed(1) + ' ' +
      (Math.sin(a) * (grenze + 1)).toFixed(1) + ' 1.5 3 1.5 0.01 12 force ' + name)
  }
}

function dkSpawn() {
  let b = null
  try {
    b = dkServer.overworld().getSharedSpawnPos()
    return dkNum(b.getX()) + ' ' + (dkNum(b.getY()) + 1) + ' ' + dkNum(b.getZ())
  } catch (e) { return '0 400 0' }
}

function dkSekunde() {
  let ps = dkSpieler()
  let frei = dkRingeFrei()
  let g = dkGrenze(frei)
  let i = 0
  for (i = 0; i < ps.length; i++) dkSpielerSekunde(ps[i], frei, g)
}

ServerEvents.tick(event => {
  if (!dkServer) {
    dkServer = event.server
    console.info('[Darkness] Skript Version ' + DK_VERSION + ' geladen')
  }
  dkTicks++
  if (!dkAn || dkTicks % 20 !== 10) return
  try { dkSekunde() } catch (e) { dkErr('sekunde', e) }
})

EntityEvents.death(event => {
  let e = event.entity
  let uuid = ''
  let l = null
  let ziel = ''
  try {
    if (!e || !e.isPlayer() || !dkServer) return
    uuid = dkUuid(e)
    l = dkLicht[uuid]
    // Das Pferd nicht ueber der Leere zuruecklassen
    if (dkImDunkeln[uuid]) {
      ziel = l ? (l.x + 0.5) + ' ' + l.y + ' ' + (l.z + 0.5) : dkSpawn()
      dkCmd('execute in ' + DK_DIM + ' run tp @e[tag=dk_r_' + uuid + ',limit=1] ' + ziel)
      dkCmd('tag @e[tag=dk_r_' + uuid + '] remove dk_r_' + uuid)
    }
    dkZeit[uuid] = 0
    dkImDunkeln[uuid] = false
  } catch (err) { dkErr('tod', err) }
})

// Nether-Portale gar nicht erst entstehen lassen
if (DK_NETHER_SPERREN) {
  try {
    NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.level.BlockEvent$PortalSpawnEvent'), event => {
      try { event.setCanceled(true) } catch (e) { dkErr('portal', e) }
    })
  } catch (e0) {
    dkErr('portalereignis', e0)
  }
}

// ---- Befehle -----------------------------------------------------------

function dkAntwort(ctx, t) {
  let p = null
  try { p = ctx.getSource().getPlayer() } catch (e) { p = null }
  if (p) dkCmd('tellraw ' + dkName(p) + ' {"text":' + JSON.stringify(t) + ',"color":"light_purple"}')
  else console.info('[Darkness] ' + t)
}

function dkBefehl(was) {
  return function (ctx) {
    let p = null
    let g = 0
    let r = 0
    let t = ''
    try {
      dkServer = ctx.getSource().getServer()
      if (was === 'an' || was === 'aus') dkAn = was === 'an'
      if (was === 'hin') {
        // Teleport 20 Bloecke vor die aktuelle Grenze (Test)
        g = dkGrenze(dkRingeFrei())
        p = ctx.getSource().getPlayer()
        if (p && g > 0) dkCmd('execute in ' + DK_DIM + ' run tp ' + dkName(p) + ' ' + (g - 20) + ' 420 0')
      }
      g = dkGrenze(dkRingeFrei())
      t = 'Darkness ' + DK_VERSION + ' ' + (dkAn ? 'an' : 'AUS') + ', freie Ringe: ' + dkRingeFrei() + ', Grenze: ' + (g < 0 ? 'keine' : g + ' Bloecke')
      try { p = ctx.getSource().getPlayer() } catch (e1) { p = null }
      if (p) {
        r = Math.sqrt(dkNum(p.x) * dkNum(p.x) + dkNum(p.z) * dkNum(p.z))
        t += ', du: ' + Math.round(r)
      }
      dkAntwort(ctx, t)
    } catch (e) {
      dkErr('befehl ' + was, e)
      return 0
    }
    return 1
  }
}

ServerEvents.commandRegistry(event => {
  let C = event.commands
  let root = C.literal('darkness').requires(src => src.hasPermission(2))
  root = root.then(C.literal('status').executes(dkBefehl('status')))
  root = root.then(C.literal('an').executes(dkBefehl('an'))).then(C.literal('aus').executes(dkBefehl('aus')))
  if (DK_TESTBEFEHLE) root = root.then(C.literal('hin').executes(dkBefehl('hin')))
  event.register(root)
})
