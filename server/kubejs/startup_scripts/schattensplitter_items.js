// =====================================================================
//  EifelCraft - Schattensplitter und Dungeonschluessel (Gegenstaende)
//  Datei: kubejs/startup_scripts/schattensplitter_items.js
//  Server UND jeder Spieler, dazu kubejs/assets/kubejs/textures/item/.
//  Wirkt erst nach einem Neustart.
// =====================================================================

const SPI_NAMEN = ['Dschungel', 'W\u00fcste', 'Ozean', 'Eis', 'Nether', 'Seelen', 'Zauber', 'Urzeit', 'Tiefen', '\u00d6dland', 'Himmel']

StartupEvents.registry('item', event => {
  let i = 0
  for (i = 1; i <= 11; i++) {
    event.create('schattensplitter_r' + i).displayName('Schattensplitter: ' + SPI_NAMEN[i - 1]).texture('kubejs:item/schattensplitter_r' + i)
    event.create('dungeonschluessel_r' + i).displayName('Dungeonschl\u00fcssel: ' + SPI_NAMEN[i - 1]).texture('kubejs:item/dungeonschluessel_r' + i).maxStackSize(16)
  }
})
