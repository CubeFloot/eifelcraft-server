// =====================================================================
//  EifelCraft - SCHATTENWELT: Portalbloecke
//  Datei: kubejs/startup_scripts/schattenwelt_bloecke.js
//  Muss auf dem Server UND bei jedem Spieler liegen (neue Bloecke),
//  dazu die Texturen und Modelle unter kubejs/assets/kubejs/.
//  Wirkt erst nach einem Neustart (Server und Spiel).
//
//  Vier Bloecke, Aussehen wie ein Netherportal, aber ohne eigene Teleport-
//  logik (die macht schattenwelt.js):
//    schattenportal_schwarz_x / _z   Weg in die Schattenwelt
//    schattenportal_weiss_x  / _z    Weg aus der Schattenwelt
//  _x = Flaeche laeuft entlang x (duenn in z), _z = entlang z.
// =====================================================================

const SWB_BLOECKE = [
  { id: 'schattenportal_schwarz_x', name: 'Schattenportal', licht: 6, x: true },
  { id: 'schattenportal_schwarz_z', name: 'Schattenportal', licht: 6, x: false },
  { id: 'schattenportal_weiss_x', name: 'Lichtportal', licht: 12, x: true },
  { id: 'schattenportal_weiss_z', name: 'Lichtportal', licht: 12, x: false }
]

function swbVersuch(name, fn) {
  // Einzelne Einstellung, deren Name sich zwischen KubeJS-Fassungen unterscheiden kann
  try {
    fn()
  } catch (e) {
    console.warn('[Schattenwelt] Blockeinstellung ' + name + ' nicht verfuegbar: ' + e)
  }
}

StartupEvents.registry('block', event => {
  let i = 0
  let d = null
  let b = null
  for (i = 0; i < SWB_BLOECKE.length; i++) {
    d = SWB_BLOECKE[i]
    b = event.create(d.id)
    b.displayName(d.name)
    swbBauen(b, d)
  }
  console.info('[Schattenwelt] Portalbloecke registriert')
})

function swbBauen(b, d) {
  swbVersuch('noCollision', () => b.noCollision())
  swbVersuch('notSolid', () => b.notSolid())
  swbVersuch('renderType', () => b.renderType('translucent'))
  swbVersuch('lightLevel', () => b.lightLevel(d.licht))
  swbVersuch('unbreakable', () => b.unbreakable())
  swbVersuch('noDrops', () => b.noDrops())
  swbVersuch('noItem', () => b.noItem())
  swbVersuch('noValidSpawns', () => b.noValidSpawns(true))
  swbVersuch('suffocating', () => b.suffocating(false))
  swbVersuch('viewBlocking', () => b.viewBlocking(false))
  swbVersuch('redstoneConductor', () => b.redstoneConductor(false))
  swbVersuch('soundType', () => b.soundType('glass'))
  if (d.x) swbVersuch('box', () => b.box(0, 0, 6, 16, 16, 10, true))
  else swbVersuch('box', () => b.box(6, 0, 0, 10, 16, 16, true))
}
