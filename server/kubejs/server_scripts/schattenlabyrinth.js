// =====================================================================
//  EifelCraft - SCHATTENWELT: Labyrinth-Dungeons
//  Datei:   kubejs/server_scripts/schattenlabyrinth.js
//  Braucht: schattenlabyrinth_daten.js (erzeugt), Vorlagen im Datenpaket
//
//  Setzt Bausteine (16 x 16 x 16) nach dem Prinzip des verrueckten
//  Labyrinths zufaellig zusammen: zwei Ebenen, verbunden ueber einen
//  Treppenturm. Start unten, Bosstor in der entferntesten Sackgasse oben.
//  Der Weg zum Boss ist immer vorhanden (Baum + geprueft).
//
//  Regeln (Rhino): const nur oben, let direkt im Funktionsrumpf, nur ASCII,
//  Namen mit SL_ / sl.
// =====================================================================

// ---- Stellwerte --------------------------------------------------------
const SL_BREITE = 5            // Raster je Ebene (5 x 5 Bausteine)
const SL_RAEUME_UNTEN = 7      // Raeume auf der unteren Ebene in Ring 1
const SL_RAEUME_OBEN = 6       // Raeume auf der oberen Ebene in Ring 1
const SL_RAEUME_JE_RING = 0.4  // je weiterer Ring und Ebene so viele Raeume mehr
const SL_VERZWEIGUNG = 0.6    // 0 = lange Schlaeuche, 1 = stark verzweigt
const SL_RUNDWEGE = 0.3        // Chance auf eine zusaetzliche Verbindung (Rundweg)
const SL_FALLEN_MAX = 0.3      // hoechstens dieser Anteil der Raeume sind Fallen
const SL_MOB_CHANCE = 0.7      // so viele der vorgesehenen Gegner werden gesetzt

const SL_DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]   // N O S W, Bit = 1 << Index
const SL_ROT = ['none', 'clockwise_90', '180', 'counterclockwise_90']

function slBits(m) {
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1)
}

function slDrehMaske(m, r) {
  let i = 0
  for (i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15
  return m
}

function slZufall(n) {
  return Math.floor(Math.random() * n)
}

function slKey(x, e, z) {
  return x + ',' + e + ',' + z
}

function slImRaster(x, z) {
  return x >= 0 && z >= 0 && x < SL_BREITE && z < SL_BREITE
}

function slWachsen(raum, start, anzahl) {
  // Wachsender Baum auf der Ebene von start. Der Startraum behaelt nur eine Oeffnung, wenn start.nurEine gesetzt ist.
  let aktiv = [start]
  let gebaut = 1
  let i = 0
  let c = null
  let d = 0
  let k = 0
  let frei = []
  let nx = 0
  let nz = 0
  let n = null
  while (gebaut < anzahl && aktiv.length > 0) {
    i = Math.random() < SL_VERZWEIGUNG ? slZufall(aktiv.length) : aktiv.length - 1
    c = aktiv[i]
    frei = []
    for (d = 0; d < 4; d++) {
      nx = c.x + SL_DIR[d][0]
      nz = c.z + SL_DIR[d][1]
      if (slImRaster(nx, nz) && !raum[slKey(nx, c.e, nz)]) frei.push(d)
    }
    if (frei.length === 0 || (c.nurEine && slBits(c.m) >= 1)) {
      aktiv.splice(i, 1)
      continue
    }
    k = frei[slZufall(frei.length)]
    n = { x: c.x + SL_DIR[k][0], e: c.e, z: c.z + SL_DIR[k][1], m: 1 << ((k + 2) % 4), typ: '' }
    c.m = c.m | (1 << k)
    raum[slKey(n.x, n.e, n.z)] = n
    aktiv.push(n)
    gebaut++
  }
  return gebaut
}

function slAbstaende(raum, start) {
  // Breitensuche ueber die Oeffnungen, inklusive Treppe
  let dist = {}
  let q = [start]
  let c = null
  let d = 0
  let n = null
  let kc = ''
  let kn = ''
  dist[slKey(start.x, start.e, start.z)] = 0
  while (q.length > 0) {
    c = q.shift()
    kc = slKey(c.x, c.e, c.z)
    for (d = 0; d < 4; d++) {
      if (!(c.m & (1 << d))) continue
      kn = slKey(c.x + SL_DIR[d][0], c.e, c.z + SL_DIR[d][1])
      n = raum[kn]
      if (!n || !(n.m & (1 << ((d + 2) % 4))) || dist[kn] !== undefined) continue
      dist[kn] = dist[kc] + 1
      q.push(n)
    }
    if (c.typ === 'treppe') {
      kn = slKey(c.x, 1 - c.e, c.z)
      if (dist[kn] === undefined) {
        dist[kn] = dist[kc] + 1
        q.push(raum[kn])
      }
    }
  }
  return dist
}

function slWaehle(maske, rollen) {
  // Baustein nach Gewicht, passend zur Zahl und Lage der Oeffnungen. Rueckgabe {name, r}
  let k = null
  let r = 0
  let liste = []
  let summe = 0
  let w = 0
  let i = 0
  for (k in SL_MODULE) {
    if (rollen.indexOf(SL_MODULE[k].rolle) < 0) continue
    for (r = 0; r < 4; r++) {
      if (slDrehMaske(SL_MODULE[k].maske, r) === maske) {
        liste.push({ name: k, r: r, w: Math.max(1, SL_MODULE[k].gewicht) })
        // gerade Gaenge und Kreuzungen passen mehrfach: Drehung wuerfeln
        if (slBits(maske) === 1 || slBits(maske) === 3 || maske % 5 !== 0) break
      }
    }
  }
  for (i = 0; i < liste.length; i++) summe += liste[i].w
  w = Math.random() * summe
  for (i = 0; i < liste.length; i++) {
    w -= liste[i].w
    if (w < 0) return liste[i]
  }
  return liste.length > 0 ? liste[liste.length - 1] : null
}

function slVersuch(ring) {
  let raum = {}
  let extra = Math.floor((ring - 1) * SL_RAEUME_JE_RING)
  let n1 = Math.min(18, SL_RAEUME_UNTEN + extra)
  let n2 = Math.min(18, SL_RAEUME_OBEN + extra)
  let start = { x: slZufall(SL_BREITE), e: 0, z: slZufall(SL_BREITE), m: 0, typ: 'start', nurEine: true }
  let dist = null
  let kand = []
  let k = null
  let c = null
  let d = 0
  let t = null
  let oben = null
  let blatt = []
  let teile = []
  let w = null
  let fallen = 0
  let zahl = 0
  let i = 0
  let rollen = null
  let kn = ''
  raum[slKey(start.x, 0, start.z)] = start
  if (slWachsen(raum, start, n1) < n1) return null
  // Treppe: moeglichst weit weg vom Start
  dist = slAbstaende(raum, start)
  for (k in raum) {
    c = raum[k]
    if (c.typ === 'start') continue
    for (d = 0; d < 4; d++) {
      if (!slImRaster(c.x + 2 * SL_DIR[d][0], c.z + 2 * SL_DIR[d][1])) continue
      if (raum[slKey(c.x + SL_DIR[d][0], 0, c.z + SL_DIR[d][1])]) continue
      kand.push({ c: c, d: d, w: dist[k] + Math.random() })
    }
  }
  if (kand.length === 0) return null
  kand.sort(function (a, b) { return b.w - a.w })
  t = kand[0]
  c = t.c
  d = t.d
  c.m = c.m | (1 << d)
  raum[slKey(c.x + SL_DIR[d][0], 0, c.z + SL_DIR[d][1])] = { x: c.x + SL_DIR[d][0], e: 0, z: c.z + SL_DIR[d][1], m: 1 << ((d + 2) % 4), typ: 'treppe', r: (d + 2) % 4 }
  raum[slKey(c.x + SL_DIR[d][0], 1, c.z + SL_DIR[d][1])] = { x: c.x + SL_DIR[d][0], e: 1, z: c.z + SL_DIR[d][1], m: 1 << d, typ: 'treppe', r: (d + 2) % 4 }
  oben = { x: c.x + 2 * SL_DIR[d][0], e: 1, z: c.z + 2 * SL_DIR[d][1], m: 1 << ((d + 2) % 4), typ: '' }
  raum[slKey(oben.x, 1, oben.z)] = oben
  if (slWachsen(raum, oben, n2) < n2) return null
  // Bosstor in die entfernteste Sackgasse oben, Schatzkammer in die naechste
  dist = slAbstaende(raum, start)
  for (k in raum) {
    c = raum[k]
    zahl++
    if (dist[k] === undefined) return null
    if (c.typ === '' && slBits(c.m) === 1) blatt.push({ c: c, w: dist[k] + (c.e === 1 ? 100 : 0) })
  }
  blatt.sort(function (a, b) { return b.w - a.w })
  if (blatt.length < 2 || blatt[0].c.e !== 1) return null
  blatt[0].c.typ = 'tor'
  blatt[1].c.typ = 'schatz'
  // Rundwege nur zwischen Raeumen, die schon mindestens zwei Oeffnungen haben
  for (k in raum) {
    c = raum[k]
    if (c.typ !== '' || slBits(c.m) < 2) continue
    for (d = 1; d < 3; d++) {
      kn = slKey(c.x + SL_DIR[d][0], c.e, c.z + SL_DIR[d][1])
      if (!raum[kn] || raum[kn].typ !== '' || slBits(raum[kn].m) < 2 || (c.m & (1 << d)) || Math.random() >= SL_RUNDWEGE) continue
      c.m = c.m | (1 << d)
      raum[kn].m = raum[kn].m | (1 << ((d + 2) % 4))
    }
  }
  for (k in raum) {
    c = raum[k]
    if (c.typ === 'treppe') {
      if (c.e === 0) teile.push({ m: 'treppe', x: c.x, e: 0, z: c.z, r: c.r })
      continue
    }
    if (c.typ !== '') w = slWaehle(c.m, [c.typ])
    else {
      rollen = slBits(c.m) === 1 ? ['ende'] : ['weg', 'kampf']
      if (slBits(c.m) === 2 && dist[k] > 1 && fallen < Math.floor(zahl * SL_FALLEN_MAX)) rollen.push('falle')
      w = slWaehle(c.m, rollen)
      if (w && SL_MODULE[w.name].rolle === 'falle') fallen++
    }
    if (!w) return null
    teile.push({ m: w.name, x: c.x, e: c.e, z: c.z, r: w.r })
  }
  return { ring: ring, teile: teile }
}

function slErzeugen(ring) {
  let i = 0
  let l = null
  for (i = 0; i < 300; i++) {
    l = slVersuch(ring)
    if (l) return l
  }
  return null
}

// ---- Kurzform fuer die Serverdaten -------------------------------------

function slPacken(l) {
  let out = []
  let i = 0
  let t = null
  for (i = 0; i < l.teile.length; i++) {
    t = l.teile[i]
    out.push(t.m + ',' + t.x + ',' + t.e + ',' + t.z + ',' + t.r)
  }
  return l.ring + '|' + out.join(';')
}

function slEntpacken(s) {
  let a = String(s).split('|')
  let b = a[1].split(';')
  let out = []
  let i = 0
  let t = null
  for (i = 0; i < b.length; i++) {
    t = b[i].split(',')
    out.push({ m: t[0], x: Number(t[1]), e: Number(t[2]), z: Number(t[3]), r: Number(t[4]) })
  }
  return { ring: Number(a[0]), teile: out }
}

function slPunkt(t, p) {
  // Punkt eines Bausteins (Blockkoordinate) nach Drehung und Lage im Dungeon
  let x = p.x
  let z = p.z
  if (t.r === 1) {
    x = 15 - p.z
    z = p.x
  } else if (t.r === 2) {
    x = 15 - p.x
    z = 15 - p.z
  } else if (t.r === 3) {
    x = p.z
    z = 15 - p.x
  }
  return { x: t.x * 16 + x, y: t.e * 16 + p.y, z: t.z * 16 + z }
}

function slBefehl(t, ordner, o) {
  // /place template dreht um die Ecke, der Versatz gleicht das aus
  let x = o.x + t.x * 16 + (t.r === 1 || t.r === 2 ? 15 : 0)
  let z = o.z + t.z * 16 + (t.r === 2 || t.r === 3 ? 15 : 0)
  return 'place template eifelcraft:labyrinth/' + ordner + '/' + t.m + ' ' + x + ' ' + (o.y + t.e * 16) + ' ' + z + ' ' + SL_ROT[t.r]
}

function slDefinition(gepackt) {
  // Beschreibung im selben Format wie SW_DUNGEONS
  let l = slEntpacken(gepackt)
  let ri = SL_RINGE[String(l.ring)]
  let def = { name: ri.titel, ring: l.ring, ordner: ri.ordner, lab: l, start: null, rueckzug: null, tor: null, mobs: [] }
  let i = 0
  let j = 0
  let t = null
  let mk = null
  let p = null
  let zellen = []
  let art = null
  let xs = []
  let zs = []
  for (i = 0; i < l.teile.length; i++) {
    t = l.teile[i]
    mk = SL_MODULE[t.m].marken
    for (j = 0; j < mk.length; j++) {
      p = slPunkt(t, mk[j])
      if (mk[j].a === 'start') def.start = { x: p.x + 0.5, y: p.y, z: p.z + 0.5, yaw: ((mk[j].yaw || 0) + 90 * t.r) % 360 }
      else if (mk[j].a === 'tor') {
        zellen.push(p)
        art = t.r % 2 === 0 ? 'x' : 'z'
      } else def.mobs.push({ art: mk[j].a, x: p.x + 0.5, y: p.y, z: p.z + 0.5 })
    }
  }
  for (i = 0; i < zellen.length; i++) {
    xs.push(zellen[i].x)
    zs.push(zellen[i].z)
  }
  if (art === 'x') def.tor = { achse: 'x', x1: Math.min.apply(null, xs), x2: Math.max.apply(null, xs), y1: zellen[0].y, y2: zellen[0].y + 4, z: zs[0] }
  else def.tor = { achse: 'z', z1: Math.min.apply(null, zs), z2: Math.max.apply(null, zs), y1: zellen[0].y, y2: zellen[0].y + 4, x: xs[0] }
  return def
}

function slGegner(ring, art) {
  let ri = SL_RINGE[String(ring)]
  if (art === 'stark') return 'minecraft:' + ri.stark
  if (art === 'fern') return 'minecraft:' + ri.fern[slZufall(ri.fern.length)]
  return 'minecraft:' + ri.nah[slZufall(ri.nah.length)]
}

function slArena(ring) {
  return {
    teile: [{ vorlage: 'eifelcraft:labyrinth/' + SL_RINGE[String(ring)].ordner + '/arena', x: 0, y: 0, z: 0 }],
    eingang: { x: 23.5, y: 4, z: 6.5, yaw: 0 },
    boss: { x: 23.5, y: 4, z: 26.5 },
    ausgang: { achse: 'x', x1: 21, x2: 25, y1: 4, y2: 8, z: 44 },
    bereich: { min: { x: 1, y: 2, z: 1 }, max: { x: 46, y: 22, z: 46 } }
  }
}
