// =====================================================================
//  EifelCraft - SCHATTENSPLITTER UND DUNGEONSCHLUESSEL
//  Datei:    kubejs/server_scripts/schattensplitter.js   (nur Server)
//  Braucht:  blutmond.js (Tageszeit, Blutnacht), kubejs/startup_scripts/schattensplitter_items.js + Assets
//  Neu laden: /reload
//
//  Monster auf einem freien Ring lassen Splitter dieses Rings fallen, wenn
//  ein Spieler sie toetet. 4 Splitter + 1 Ringmaterial = 1 Dungeonschluessel,
//  der jedes Dungeon-Portal dieses Rings oeffnet.
//
//  Regeln (Rhino): const nur oben, let direkt im Funktionsrumpf, nur ASCII,
//  Namen mit SP_ / sp.
// =====================================================================

const SP_CHANCE = 0.05          // je getoetetem Monster
const SP_CHANCE_BLUTMOND = 0.15 // waehrend Blutnacht oder Raid
const SP_TAGESMAX = 8           // je Spieler und Minecraft-Tag (gegen Mobfarmen)
const SP_JE_SCHLUESSEL = 4      // Splitter je Schluessel
const SP_MATERIAL = {           // VORSCHLAG, Ringe 7-11 vorlaeufig bis ihre Inhalte stehen
  '1': 'minecraft:cocoa_beans', '2': 'minecraft:cactus', '3': 'minecraft:kelp', '4': 'minecraft:blue_ice',
  '5': 'minecraft:nether_wart_block', '6': 'minecraft:soul_sand', '7': 'minecraft:amethyst_shard', '8': 'minecraft:bone_block',
  '9': 'minecraft:deepslate', '10': 'minecraft:gunpowder', '11': 'minecraft:feather'
}
const SP_RING_INNEN = 510       // Innenradius = 510 + 1500 x Ring, Breite 800 (wie skyrings)
const SP_RING_ABSTAND = 1500
const SP_RING_BREITE = 800
const SP_RAND = 100             // so weit neben dem Ringband zaehlt es noch

let spFehler = 0

function spRing(x, z) {
  // Ringnummer am Ort, 0 = kein Ring
  let r = Math.sqrt(x * x + z * z)
  let n = Math.floor((r + SP_RAND - SP_RING_INNEN) / SP_RING_ABSTAND)
  let innen = SP_RING_INNEN + SP_RING_ABSTAND * n
  if (n < 1 || n > 11 || r > innen + SP_RING_BREITE + SP_RAND) return 0
  return n
}

function spZaehlen(server, uuid) {
  // true, wenn der Spieler heute noch Splitter bekommen darf; zaehlt mit
  let d = server.persistentData
  let tag = bmZeit(server).tag
  let s = null
  try { s = JSON.parse(String(d.getString('sp_tag'))) } catch (e) { s = null }
  if (!s || s.t !== tag) s = { t: tag, n: {} }
  if ((s.n[uuid] || 0) >= SP_TAGESMAX) return false
  s.n[uuid] = (s.n[uuid] || 0) + 1
  d.putString('sp_tag', JSON.stringify(s))
  return true
}

function spTod(event) {
  let e = event.entity
  let t = null
  let ring = 0
  let server = null
  let chance = SP_CHANCE
  if (!e || (e.isPlayer && e.isPlayer())) return
  if (String(e.level.dimension) !== 'minecraft:overworld') return
  ring = spRing(Number(e.x), Number(e.z))
  if (ring === 0) return
  t = event.source ? event.source.getEntity() : null
  if (!t || !t.isPlayer || !t.isPlayer() || !bmIstMonster(e)) return
  server = e.getServer()
  if (bmBlutnachtAktiv(server.persistentData)) chance = SP_CHANCE_BLUTMOND
  if (Math.random() >= chance || !spZaehlen(server, String(t.getStringUuid()))) return
  server.runCommandSilent('execute in minecraft:overworld run summon minecraft:item ' + Number(e.x).toFixed(2) + ' ' + (Number(e.y) + 0.5).toFixed(2) + ' ' + Number(e.z).toFixed(2) + ' {Item:{id:"kubejs:schattensplitter_r' + ring + '",count:1},PickupDelay:10}')
}

EntityEvents.death(event => {
  try { spTod(event) } catch (e) {
    spFehler++
    if (spFehler <= 3) console.error('[Splitter] Fehler: ' + e)
  }
})

ServerEvents.recipes(event => {
  let n = 0
  let zutaten = null
  let i = 0
  for (n = 1; n <= 11; n++) {
    zutaten = [SP_MATERIAL[String(n)]]
    for (i = 0; i < SP_JE_SCHLUESSEL; i++) zutaten.push('kubejs:schattensplitter_r' + n)
    event.shapeless('kubejs:dungeonschluessel_r' + n, zutaten).id('eifelcraft:dungeonschluessel_r' + n)
  }
})
