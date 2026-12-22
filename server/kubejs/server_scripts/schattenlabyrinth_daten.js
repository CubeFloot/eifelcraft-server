// ERZEUGT von generator/labyrinth/bau.py, nicht von Hand aendern.
// Bausteine: Maske der Oeffnungen (N=1 O=2 S=4 W=8), Rolle, Gewicht, Markierungen
const SL_MODULE = {
  gang: {maske: 5, rolle: "weg", gewicht: 4, marken: [{"a": "nah", "x": 7, "y": 4, "z": 10}]},
  schuttgang: {maske: 5, rolle: "weg", gewicht: 3, marken: [{"a": "nah", "x": 8, "y": 4, "z": 6}, {"a": "fern", "x": 7, "y": 4, "z": 11}]},
  saalgang: {maske: 5, rolle: "weg", gewicht: 3, marken: [{"a": "nah", "x": 3, "y": 4, "z": 8}, {"a": "nah", "x": 12, "y": 4, "z": 7}, {"a": "fern", "x": 12, "y": 4, "z": 9}]},
  stacheln: {maske: 5, rolle: "falle", gewicht: 3, marken: [{"a": "fern", "x": 7, "y": 4, "z": 12}]},
  pfeile: {maske: 5, rolle: "falle", gewicht: 3, marken: [{"a": "fern", "x": 7, "y": 4, "z": 12}]},
  rinne: {maske: 5, rolle: "falle", gewicht: 3, marken: [{"a": "fern", "x": 7, "y": 4, "z": 12}]},
  ecke: {maske: 3, rolle: "weg", gewicht: 4, marken: [{"a": "nah", "x": 8, "y": 4, "z": 8}]},
  ecksaal: {maske: 3, rolle: "weg", gewicht: 2, marken: [{"a": "nah", "x": 6, "y": 4, "z": 6}, {"a": "fern", "x": 9, "y": 4, "z": 11}]},
  abzweig: {maske: 7, rolle: "weg", gewicht: 3, marken: [{"a": "nah", "x": 8, "y": 4, "z": 8}]},
  tsaal: {maske: 7, rolle: "kampf", gewicht: 2, marken: []},
  kreuz: {maske: 15, rolle: "weg", gewicht: 3, marken: [{"a": "nah", "x": 5, "y": 4, "z": 8}, {"a": "nah", "x": 10, "y": 4, "z": 7}]},
  kampfhalle: {maske: 15, rolle: "kampf", gewicht: 2, marken: []},
  kiste: {maske: 1, rolle: "ende", gewicht: 4, marken: [{"a": "nah", "x": 5, "y": 4, "z": 7}, {"a": "nah", "x": 10, "y": 4, "z": 7}]},
  gruft: {maske: 1, rolle: "ende", gewicht: 3, marken: [{"a": "nah", "x": 5, "y": 4, "z": 10}, {"a": "nah", "x": 10, "y": 4, "z": 10}, {"a": "fern", "x": 7, "y": 4, "z": 11}]},
  schatz: {maske: 1, rolle: "schatz", gewicht: 0, marken: [{"a": "stark", "x": 8, "y": 5, "z": 10}]},
  start: {maske: 1, rolle: "start", gewicht: 0, marken: [{"a": "start", "x": 7.5, "y": 4, "z": 10, "yaw": 180}]},
  tor: {maske: 1, rolle: "tor", gewicht: 0, marken: [{"a": "tor", "x": 6, "y": 4, "z": 13}, {"a": "tor", "x": 6, "y": 5, "z": 13}, {"a": "tor", "x": 6, "y": 6, "z": 13}, {"a": "tor", "x": 6, "y": 7, "z": 13}, {"a": "tor", "x": 6, "y": 8, "z": 13}, {"a": "tor", "x": 7, "y": 4, "z": 13}, {"a": "tor", "x": 7, "y": 5, "z": 13}, {"a": "tor", "x": 7, "y": 6, "z": 13}, {"a": "tor", "x": 7, "y": 7, "z": 13}, {"a": "tor", "x": 7, "y": 8, "z": 13}, {"a": "tor", "x": 8, "y": 4, "z": 13}, {"a": "tor", "x": 8, "y": 5, "z": 13}, {"a": "tor", "x": 8, "y": 6, "z": 13}, {"a": "tor", "x": 8, "y": 7, "z": 13}, {"a": "tor", "x": 8, "y": 8, "z": 13}, {"a": "tor", "x": 9, "y": 4, "z": 13}, {"a": "tor", "x": 9, "y": 5, "z": 13}, {"a": "tor", "x": 9, "y": 6, "z": 13}, {"a": "tor", "x": 9, "y": 7, "z": 13}, {"a": "tor", "x": 9, "y": 8, "z": 13}, {"a": "nah", "x": 5, "y": 4, "z": 7}, {"a": "fern", "x": 10, "y": 4, "z": 7}]},
  treppe: {maske: 1, rolle: "treppe", gewicht: 0, marken: [{"a": "nah", "x": 7, "y": 4, "z": 9}, {"a": "fern", "x": 7, "y": 20, "z": 8}]}
}
const SL_RINGE = {
  '1': {"ordner": "jungle", "titel": "Tempel der Wurzeln", "nah": ["zombie", "spider", "zombie"], "fern": ["skeleton", "bogged"], "stark": "vindicator"},
  '2': {"ordner": "wueste", "titel": "Grab der D\u00fcnen", "nah": ["husk", "husk", "silverfish"], "fern": ["skeleton", "pillager"], "stark": "vindicator"},
  '3': {"ordner": "wasser", "titel": "Versunkene Hallen", "nah": ["drowned", "drowned", "zombie"], "fern": ["skeleton", "pillager"], "stark": "vindicator"},
  '4': {"ordner": "eis", "titel": "Frostkerker", "nah": ["zombie", "spider", "vindicator"], "fern": ["stray", "stray"], "stark": "vindicator"},
  '5': {"ordner": "nether1", "titel": "Karmesinfestung", "nah": ["magma_cube", "zombified_piglin", "piglin_brute"], "fern": ["blaze", "skeleton"], "stark": "piglin_brute"},
  '6': {"ordner": "nether2", "titel": "Halle der Seelen", "nah": ["wither_skeleton", "magma_cube"], "fern": ["blaze", "skeleton"], "stark": "wither_skeleton"},
  '7': {"ordner": "fantasy", "titel": "Traumgew\u00f6lbe", "nah": ["vindicator", "spider", "slime"], "fern": ["witch", "pillager"], "stark": "evoker"},
  '8': {"ordner": "dino", "titel": "Knochenschlucht", "nah": ["cave_spider", "husk", "vindicator"], "fern": ["bogged", "witch"], "stark": "ravager"},
  '9': {"ordner": "tiefe", "titel": "Echokammern", "nah": ["cave_spider", "silverfish", "zombie"], "fern": ["stray", "witch"], "stark": "evoker"},
  '10': {"ordner": "oedland", "titel": "Bunker der Asche", "nah": ["husk", "wither_skeleton", "vindicator"], "fern": ["pillager", "witch"], "stark": "ravager"},
  '11': {"ordner": "himmel", "titel": "Hallen des Lichts", "nah": ["vindicator", "wither_skeleton"], "fern": ["blaze", "breeze"], "stark": "evoker"}
}
