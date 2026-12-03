import type { LevelDefinition } from "../types/level";

// Both maps are 42 columns x 28 rows (1344 x 896 px)
// Legend: '#' wall, '.' floor, 'c' cracked secret wall, '=' plate-locked gate
export const LEVEL_DEFINITIONS: Record<number, LevelDefinition> = {
  1: {
    id: 1,
    nextLevelId: 2,
    chapterLabel: "Capítulo 1: Las Ruinas del Sello",
    title: "1. Cámara de Entrada",
    biome: "dungeon",
    initialObjective: "Habla con tus gatos en el Patio de Acceso [E]",
    introDialogue: [
      {
        speaker: "Chei",
        portraitKey: "portrait_chei",
        text: "¡Listos para explorar las Ruinas del Sello! Aquí debemos buscar a los gatos y recuperar las 3 piezas del Corazón del Valle.",
      },
      {
        speaker: "Guía de Aventura",
        portraitKey: "portrait_chei",
        text: "Controles: muévete con [WASD / Flechas], ataca con [J], [Espacio] o Clic izquierdo, esquiva con Dash [Shift] e interactúa con [E].",
      },
    ],
    map: [
      "##########################################", // 0
      "##########################################", // 1
      "#..........#.................#...........#", // 2
      "#..........#.................#...........#", // 3
      "#..........#......#####......#...........#", // 4
      "#.................#####..................#", // 5
      "#..........#.................#...........#", // 6
      "#....##....#.................#.....##....#", // 7
      "#....##......................#.....##....#", // 8
      "#..........#.................#...........#", // 9
      "##################################...#####", // 10 (only x=34..36 open from Sec B -> Sec C)
      "#..............#.........................#", // 11
      "#..............#.........................#", // 12
      "#..............#....###...........###....#", // 13
      "################....###...........###....#", // 14 (Sec A sealed on north)
      "#..............#.........................#", // 15
      "#..............#.........................#", // 16
      "#..............#.........................#", // 17
      "#..............#.........................#", // 18
      "#..............#.........................#", // 19
      "#........................................#", // 20 (doorway A -> B)
      "#........................................#", // 21 (doorway A -> B)
      "#........................................#", // 22 (doorway A -> B)
      "#..............#.........................#", // 23
      "#..............#....###...........###....#", // 24
      "#..............#.........................#", // 25
      "#..............#.........................#", // 26
      "##########################################", // 27
    ],
    playerSpawn: { tx: 3, ty: 24 },
    cats: [
      {
        id: "ikki",
        tx: 5,
        ty: 24,
        label: "Ikki",
        healHeartsOnFirstTalk: 1,
        initialDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "¡Miau! Por fin llegas, Chei. Muévete con [WASD/Flechas], esquiva con Dash [Shift] y ataca con [J], [Espacio] o Clic izquierdo.",
          },
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "Si te sientes cansado, acércate y acaríciame [E]: ¡siempre tengo energía para compartir!",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "¡Prrrr! Puedes romper las vasijas de la siguiente sala atacando con [J / Espacio / Clic] o haciendo Dash [Shift].",
          },
        ],
      },
      {
        id: "pantalones",
        tx: 4,
        ty: 18,
        label: "Pantalones",
        initialDialogue: [
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "Observa las tallas en la piedra, joven explorador. El Corazón del Valle no es un simple tesoro; se dividió en tres partes.",
          },
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "Solo al reunir los 3 fragmentos y ofrecerlos en el Altar del Guardián volverá la calma a estas tierras.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "Cada fragmento vibra con su propio elemento: Raíz, Agua y Luz.",
          },
        ],
      },
      {
        id: "meelo",
        tx: 13,
        ty: 21,
        label: "Meelo",
        initialDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "¡Alto ahí! Mis bigotes detectan vibraciones adelante. Hay slimes rondando la sala de vasijas.",
          },
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Mantén la distancia, golpéalos con tu ataque ([J], [Espacio] o Clic) o esquívalos con [Shift]. Sus saltos duelen poco, pero si te rodean te agotarán rápido.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "¡Mi placa no miente! Usa el Dash contra las vasijas para buscar mini-corazones si te golpean.",
          },
        ],
      },
      {
        id: "jinora",
        tx: 10,
        ty: 8,
        label: "Jinora",
        initialDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Shhh... ya casi dominas la cámara, Chei. La llave dorada está al este de este pasillo superior.",
          },
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Cuando la tomes, regresa a la puerta sellada de la esquina superior izquierda. ¡Nos vemos en las Galerías Antiguas!",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "La llave brilla al fondo hacia la derecha. ¡Yo vigilo que no cierren la salida!",
          },
        ],
      },
    ],
    signs: [
      {
        tx: 9,
        ty: 24,
        label: "Grabado Antiguo",
        dialogue: [
          {
            speaker: "Inscripción del Santuario",
            portraitKey: "portrait_chei",
            text: "«Quien busque restaurar el Corazón del Valle deberá reunir Raíz, Agua y Luz antes de avivar la fogata sagrada del claro.»",
          },
        ],
      },
    ],
    enemies: [
      { kind: "slime", tx: 22, ty: 17, patrolAxis: "y", speed: 78 },
      { kind: "slime", tx: 28, ty: 22, patrolAxis: "y", speed: -85 },
      { kind: "slime", tx: 33, ty: 17, patrolAxis: "x", speed: 82 },
      { kind: "slime", tx: 22, ty: 7, patrolAxis: "y", speed: 88 },
      { kind: "slime", tx: 32, ty: 5, patrolAxis: "y", speed: -90 },
    ],
    jars: [
      { tx: 18, ty: 16, drop: "coin" },
      { tx: 19, ty: 16, drop: "mini_heart" },
      { tx: 25, ty: 25, drop: "coin" },
      { tx: 26, ty: 25, drop: "none" },
      { tx: 38, ty: 19, drop: "mini_heart" },
      { tx: 38, ty: 20, drop: "coin" },
      { tx: 17, ty: 6, drop: "coin" },
      { tx: 27, ty: 8, drop: "mini_heart" },
    ],
    treats: [{ tx: 17, ty: 12 }],
    torches: [
      { tx: 2, ty: 16 },
      { tx: 14, ty: 19 },
      { tx: 14, ty: 23 },
      { tx: 35, ty: 11 },
      { tx: 6, ty: 3 },
      { tx: 39, ty: 3 },
    ],
    keyPos: { tx: 38, ty: 4 },
    doorPos: { tx: 3, ty: 4, requiresKey: true, requiresPiece: false },
    transitionNote: {
      heading: "Cámara de Entrada superada",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Logramos cruzar la primera cámara sin contratiempos. Las Galerías Antiguas guardan el primer fragmento detrás de unas rejas rúnicas; es buen momento para elegir quién me acompaña.",
    },
  },

  2: {
    id: 2,
    nextLevelId: 3,
    chapterLabel: "Capítulo 1: Las Ruinas del Sello",
    title: "2. Galerías Antiguas",
    biome: "dungeon",
    floorTint: 0xc2d8ca,
    wallTint: 0xaabfb3,
    initialObjective: "Pisa las 2 placas de presión para abrir la reja norte",
    map: [
      "##########################################", // 0
      "##########################################", // 1
      "#..........#..................#..........#", // 2
      "#..........#..................#..........#", // 3
      "#..........#........##........#..........#", // 4
      "#..........#..................#..........#", // 5
      "#....##....######======######.#....##....#", // 6 (iron gate at x=17..22 guarding Piece 1)
      "#....##............................##....#", // 7 (open hallway to exit wing & east)
      "#........................................#", // 8
      "##################..##..###########..#####", // 9 (secret room x=1..10 sealed from north)
      "#..........#..................#..........#", // 10
      "#..........#..................#..........#", // 11
      "#..........#......######......#..........#", // 12
      "#....###...c..................#...###....#", // 13 (cracked wall 'c' at x=11)
      "#....###...c..................#...###....#", // 14 (cracked wall 'c' at x=11)
      "#..........#..................#..........#", // 15
      "##################..##..###########..#####", // 16 (secret room x=1..10 sealed from south)
      "#................#......#................#", // 17
      "#................#......#................#", // 18
      "#....##..........#......#..........##....#", // 19
      "#....##............................##....#", // 20
      "#................#......#................#", // 21
      "#................#......#................#", // 22
      "#..........###...#......#...###..........#", // 23
      "#................#......#................#", // 24
      "#........................................#", // 25
      "#........................................#", // 26
      "##########################################", // 27
    ],
    playerSpawn: { tx: 37, ty: 24 },
    cats: [
      {
        id: "jinora",
        tx: 14,
        ty: 14,
        label: "Jinora",
        revealsSecret: true,
        initialDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Shhh... mira esa grieta en el muro oeste junto a la antorcha. Nadie más la notaría, pero yo sí.",
          },
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Pasa por ahí (o usa tu Dash contra la grieta) si quieres encontrar un escondite con recursos antes de activar las placas.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Las dos placas de presión (oeste y noreste) abren la reja del norte donde descansa el Fragmento de Raíz.",
          },
        ],
      },
      {
        id: "meelo",
        tx: 32,
        ty: 24,
        label: "Meelo",
        healHeartsOnFirstTalk: 1,
        initialDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "¡Cuidado arriba! En estas galerías hay Murciélagos de Cueva; vuelan en diagonal y se lanzan si te acercas.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Pisa las 2 placas doradas del suelo para bajar la reja de hierro del norte.",
          },
        ],
      },
    ],
    enemies: [
      { kind: "slime", tx: 22, ty: 20, patrolAxis: "x", speed: 95 },
      { kind: "slime", tx: 9, ty: 20, patrolAxis: "y", speed: 95 },
      { kind: "bat", tx: 20, ty: 11, patrolAxis: "diag", speed: 92, aggroRadius: 115 },
      { kind: "bat", tx: 37, ty: 10, patrolAxis: "diag", speed: 96, aggroRadius: 115 },
      { kind: "bat", tx: 20, ty: 7, patrolAxis: "x", speed: 98, aggroRadius: 110 },
    ],
    plates: [
      { tx: 4, ty: 21 },
      { tx: 36, ty: 11 },
    ],
    jars: [
      { tx: 3, ty: 11, drop: "mini_heart" },
      { tx: 3, ty: 12, drop: "coin" },
      { tx: 4, ty: 11, drop: "coin" },
      { tx: 28, ty: 19, drop: "coin" },
      { tx: 19, ty: 24, drop: "mini_heart" },
      { tx: 39, ty: 3, drop: "coin" },
    ],
    treats: [{ tx: 2, ty: 13 }],
    torches: [
      { tx: 13, ty: 12 },
      { tx: 27, ty: 12 },
      { tx: 17, ty: 5 },
      { tx: 23, ty: 5 },
      { tx: 3, ty: 24 },
    ],
    piece: {
      tx: 20,
      ty: 3,
      name: "Fragmento de Raíz",
      textureKey: "piece_root",
      pickupDialogue: [
        {
          speaker: "Chei",
          portraitKey: "portrait_chei",
          text: "¡Esta debe ser la primera pieza! Se siente tibia, como la tierra bajo el bosque. Aún faltan dos fragmentos para completar la ofrenda.",
        },
      ],
    },
    doorPos: { tx: 4, ty: 4, requiresKey: false, requiresPiece: true },
    transitionNote: {
      heading: "1.ª Pieza Recuperada: Fragmento de Raíz",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Ya tengo el Fragmento de Raíz. Las tallas del corredor indican que el segundo fragmento —el de Agua— fue absorbido por una criatura gigante más abajo. Recuerda usar la habilidad de tu compañero con [Q].",
    },
  },

  3: {
    id: 3,
    nextLevelId: 4,
    chapterLabel: "Capítulo 1: Las Ruinas del Sello",
    title: "3. Santuario de la Reliquia",
    biome: "dungeon",
    floorTint: 0xa2c4e0,
    wallTint: 0x89a9c7,
    initialObjective: "Derrota al Slime Gigante para recuperar el Fragmento de Agua",
    map: [
      "##########################################", // 0
      "##########################################", // 1
      "#..........#..................#..........#", // 2
      "#..........#..................#..........#", // 3
      "#..........#..................#..........#", // 4
      "#..........######........######..........#", // 5
      "#....##............................##....#", // 6
      "#....##............................##....#", // 7
      "#...............##....##.................#", // 8
      "#...............##....##.................#", // 9
      "#........................................#", // 10
      "#.......###..................###.........#", // 11
      "#.......###..................###.........#", // 12
      "#........................................#", // 13
      "#...............##....##.................#", // 14
      "#...............##....##.................#", // 15
      "#........................................#", // 16
      "##################....###########..#######", // 17
      "#..........#..................#..........#", // 18
      "#..........#..................#..........#", // 19
      "#....##....c..................#....##....#", // 20
      "#....##....c..................#....##....#", // 21
      "#..........#..................#..........#", // 22
      "#..........#..................#..........#", // 23
      "#..........#..................#..........#", // 24
      "############.............................#", // 25
      "#........................................#", // 26
      "##########################################", // 27
    ],
    playerSpawn: { tx: 20, ty: 24 },
    cats: [
      {
        id: "ikki",
        tx: 16,
        ty: 24,
        label: "Ikki",
        healHeartsOnFirstTalk: 1,
        initialDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "¡Escucha ese chapoteo en la cámara central! Un Slime Gigante absorbió el Fragmento de Agua.",
          },
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "Usa tu ataque [J] para herirlo y [Q] para activar la habilidad de tu gato compañero. ¡Ten cuidado cuando se divida!",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "Si reúnes 3 cascabeles dorados entre las ruinas, ¡tu energía máxima aumentará un corazón entero!",
          },
        ],
      },
    ],
    enemies: [
      { kind: "giant_slime", tx: 21, ty: 11, patrolAxis: "x", speed: 78, aggroRadius: 170 },
      { kind: "bat", tx: 7, ty: 10, patrolAxis: "diag", speed: 92, aggroRadius: 115 },
      { kind: "bat", tx: 35, ty: 10, patrolAxis: "diag", speed: 92, aggroRadius: 115 },
      { kind: "slime", tx: 14, ty: 20, patrolAxis: "y", speed: 85 },
      { kind: "slime", tx: 27, ty: 20, patrolAxis: "y", speed: -85 },
    ],
    jars: [
      { tx: 3, ty: 18, drop: "mini_heart" },
      { tx: 3, ty: 19, drop: "coin" },
      { tx: 12, ty: 23, drop: "mini_heart" },
      { tx: 29, ty: 23, drop: "mini_heart" },
      { tx: 38, ty: 4, drop: "coin" },
      { tx: 38, ty: 23, drop: "mini_heart" },
    ],
    treats: [{ tx: 4, ty: 23 }],
    torches: [
      { tx: 16, ty: 17 },
      { tx: 21, ty: 17 },
      { tx: 11, ty: 5 },
      { tx: 30, ty: 5 },
      { tx: 3, ty: 3 },
      { tx: 38, ty: 3 },
    ],
    piece: {
      tx: 21,
      ty: 4,
      name: "Fragmento de Agua",
      textureKey: "piece_water",
      pickupDialogue: [
        {
          speaker: "Chei",
          portraitKey: "portrait_chei",
          text: "¡El Fragmento de Agua! Ya tenemos dos piezas de la ofrenda. El portón hacia el Bosque Petrificado está abierto.",
        },
      ],
    },
    doorPos: { tx: 21, ty: 2, requiresKey: false, requiresPiece: true },
    transitionNote: {
      heading: "Capítulo 1 Completado · 2.ª Pieza Recuperada",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Vencimos al Slime Gigante y recuperamos el Fragmento de Agua. Al salir de las ruinas nos espera el Bosque Petrificado y la última pieza: el Fragmento de Luz.",
    },
  },

  // ===================== CAPÍTULO 2: EL BOSQUE PETRIFICADO =====================

  4: {
    id: 4,
    nextLevelId: 5,
    chapterLabel: "Capítulo 2: El Bosque Petrificado",
    title: "4. Sendero de Musgo",
    biome: "forest",
    initialObjective: "Cruza el bosque y busca la llave entre las ruinas",
    map: [
      "##########################################", // 0
      "##########################################", // 1
      "#..........#.................#...........#", // 2
      "#..##......#......###........#......##...#", // 3
      "#..##.............###...............##...#", // 4
      "#..........#.................#...........#", // 5
      "######..#########.....#############..#####", // 6
      "#........................................#", // 7
      "#....####............####..........####..#", // 8
      "#........................................#", // 9
      "#..........##....................##......#", // 10
      "#..........##....................##......#", // 11
      "#........................................#", // 12
      "#####..##########.....##########..########", // 13
      "#................#.......................#", // 14
      "#................#.......................#", // 15
      "#....###.........#........###............#", // 16
      "#....###..................###.......##...#", // 17
      "#................#..................##...#", // 18
      "#####..###########....####################", // 19
      "#........................................#", // 20
      "#.........####............####...........#", // 21
      "#........................................#", // 22
      "#....##............................##....#", // 23
      "#....##............................##....#", // 24
      "#........................................#", // 25
      "#........................................#", // 26
      "##########################################", // 27
    ],
    playerSpawn: { tx: 4, ty: 25 },
    cats: [
      {
        id: "meelo",
        tx: 14,
        ty: 24,
        label: "Meelo",
        healHeartsOnFirstTalk: 2,
        initialDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "El bosque está medio petrificado desde que faltó la ofrenda. Los Trolls de Piedra patrullan estos senderos y embisten si te acercas demasiado.",
          },
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Usa los árboles para cubrirte, esquiva con [Shift] o atúrdalos si me llevas contigo [Q].",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "La llave del paso hacia el río está al noreste del bosque. ¡Cuidado en el claro central!",
          },
        ],
      },
    ],
    enemies: [
      { kind: "troll", tx: 22, ty: 22, patrolAxis: "x", speed: 66, aggroRadius: 95 },
      { kind: "troll", tx: 10, ty: 15, patrolAxis: "y", speed: 66, aggroRadius: 92 },
      { kind: "troll", tx: 29, ty: 15, patrolAxis: "x", speed: -70, aggroRadius: 95 },
      { kind: "troll", tx: 20, ty: 9, patrolAxis: "x", speed: 70, aggroRadius: 95 },
      { kind: "bat", tx: 36, ty: 9, patrolAxis: "diag", speed: 88, aggroRadius: 110 },
    ],
    jars: [
      { tx: 2, ty: 22, drop: "mini_heart" },
      { tx: 38, ty: 22, drop: "coin" },
      { tx: 20, ty: 15, drop: "mini_heart" },
      { tx: 13, ty: 4, drop: "coin" },
      { tx: 32, ty: 4, drop: "mini_heart" },
    ],
    treats: [{ tx: 39, ty: 17 }],
    keyPos: { tx: 39, ty: 4 },
    doorPos: { tx: 7, ty: 3, requiresKey: true, requiresPiece: false },
    transitionNote: {
      heading: "Sendero de Musgo superado",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Atravesamos la zona de los trolls de piedra. Más adelante el río antiguo corta las ruinas y hay Espíritus de Espinas entre la maleza; habrá que activar las palancas de los puentes.",
    },
  },

  5: {
    id: 5,
    nextLevelId: 6,
    chapterLabel: "Capítulo 2: El Bosque Petrificado",
    title: "5. Ruinas del Río",
    biome: "forest",
    floorTint: 0xd4ebd8,
    initialObjective: "Activa las 2 palancas para desplegar los puentes del río",
    map: [
      "##########################################", // 0
      "##########################################", // 1
      "#..........#..................#..........#", // 2
      "#..........#..................#..........#", // 3
      "#....##............................##....#", // 4
      "#....##............................##....#", // 5
      "#........................................#", // 6
      "#..........###............###............#", // 7
      "~~~~~~~~~~~~~~~~bb~~~~~~bb~~~~~~~~~~~~~~~~", // 8 (river + 2 bridges)
      "~~~~~~~~~~~~~~~~bb~~~~~~bb~~~~~~~~~~~~~~~~", // 9 (river + 2 bridges)
      "#........................................#", // 10
      "#....###..........................###....#", // 11
      "#....###..........................###....#", // 12
      "#...............##....##.................#", // 13
      "#...............##....##.................#", // 14
      "#........................................#", // 15
      "######..###########..###########..########", // 16
      "#................#......#................#", // 17
      "#................#......#................#", // 18
      "#....##..........#......#..........##....#", // 19
      "#....##............................##....#", // 20
      "#................#......#................#", // 21
      "#................#......#................#", // 22
      "#........................................#", // 23
      "#..........###............###............#", // 24
      "#........................................#", // 25
      "#........................................#", // 26
      "##########################################", // 27
    ],
    playerSpawn: { tx: 20, ty: 25 },
    cats: [
      {
        id: "jinora",
        tx: 13,
        ty: 25,
        label: "Jinora",
        initialDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Hay un espíritu oculto entre los árboles que dispara espinas lentas. Usa las ruinas de piedra como escudo y cruza con Dash.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Las 2 palancas están al oeste y este del bosque, antes del río. ¡Golpéalas con [J] o acércate con [E]!",
          },
        ],
      },
    ],
    levers: [
      { tx: 3, ty: 19 },
      { tx: 38, ty: 19 },
    ],
    enemies: [
      { kind: "thorn_spirit", tx: 8, ty: 12, patrolAxis: "x", speed: 0 },
      { kind: "thorn_spirit", tx: 33, ty: 12, patrolAxis: "x", speed: 0 },
      { kind: "thorn_spirit", tx: 20, ty: 4, patrolAxis: "x", speed: 0 },
      { kind: "troll", tx: 20, ty: 14, patrolAxis: "x", speed: 68, aggroRadius: 92 },
      { kind: "bat", tx: 10, ty: 6, patrolAxis: "diag", speed: 88, aggroRadius: 110 },
    ],
    jars: [
      { tx: 2, ty: 24, drop: "mini_heart" },
      { tx: 39, ty: 24, drop: "coin" },
      { tx: 28, ty: 13, drop: "mini_heart" },
      { tx: 3, ty: 5, drop: "coin" },
      { tx: 38, ty: 5, drop: "mini_heart" },
    ],
    treats: [{ tx: 2, ty: 3 }],
    piece: {
      tx: 20,
      ty: 3,
      name: "Fragmento de Luz",
      textureKey: "piece_light",
      pickupDialogue: [
        {
          speaker: "Chei",
          portraitKey: "portrait_chei",
          text: "¡El Fragmento de Luz! Con Raíz, Agua y Luz ya tenemos las 3 piezas. ¡Es hora de ir al Claro de la Fogata con Pantalones!",
        },
      ],
    },
    doorPos: { tx: 35, ty: 3, requiresKey: false, requiresPiece: true },
    transitionNote: {
      heading: "3.ª Pieza Recuperada: Fragmento de Luz",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Raíz, Agua y Luz están reunidos al fin. Ahora toca abrirse paso hasta la fogata sagrada del claro para que Pantalones guíe el ensamblaje de la ofrenda.",
    },
  },

  6: {
    id: 6,
    nextLevelId: 7,
    chapterLabel: "Capítulo 2: El Bosque Petrificado",
    title: "6. Claro de la Fogata",
    biome: "forest",
    floorTint: 0xffe4b8,
    initialObjective: "Supera la emboscada y reúnete con Pantalones junto a la fogata [E]",
    // 38 columns x 26 rows
    map: [
      "######################################", // 0
      "######################################", // 1
      "#..........#..............#..........#", // 2
      "#..........#..............#..........#", // 3
      "#....................................#", // 4
      "#....##........................##....#", // 5
      "#....##........................##....#", // 6
      "#....................................#", // 7
      "######..######################..######", // 8
      "#....................................#", // 9
      "#.......###................###.......#", // 10
      "#.......###................###.......#", // 11
      "#....................................#", // 12
      "#..............##....##..............#", // 13
      "#..............##....##..............#", // 14
      "#....................................#", // 15
      "######..######################..######", // 16
      "#....................................#", // 17
      "#....###......................###....#", // 18
      "#....................................#", // 19
      "#...........##..........##...........#", // 20
      "#...........##..........##...........#", // 21
      "#....................................#", // 22
      "#....................................#", // 23
      "#....................................#", // 24
      "######################################", // 25
    ],
    playerSpawn: { tx: 18, ty: 23 },
    cats: [],
    assemblyCamp: {
      tx: 20,
      ty: 5,
      dialogue: [
        {
          speaker: "Pantalones",
          portraitKey: "portrait_pantalones",
          text: "¡Lo lograste, Chei! Raíz, Agua y Luz... las tres piezas encajan exactamente como dictan los altares antiguos. Acércalas al fuego sagrado para unirlas.",
        },
        {
          speaker: "Pantalones",
          portraitKey: "portrait_pantalones",
          text: "El sello subterráneo ha respondido al llamado de la ofrenda. El camino a las Catacumbas Rúnicas está abierto, pero sus guardianes pondrán a prueba tu determinación.",
        },
        {
          speaker: "Chei",
          portraitKey: "portrait_chei",
          text: "El Corazón del Valle volvió a latir en nuestras manos. ¡Descendamos juntos hacia el altar profundo!",
        },
      ],
    },
    enemies: [
      { kind: "troll", tx: 10, ty: 19, patrolAxis: "x", speed: 68, aggroRadius: 96 },
      { kind: "troll", tx: 27, ty: 19, patrolAxis: "x", speed: -68, aggroRadius: 96 },
      { kind: "thorn_spirit", tx: 5, ty: 12, patrolAxis: "x", speed: 0 },
      { kind: "thorn_spirit", tx: 32, ty: 12, patrolAxis: "x", speed: 0 },
      { kind: "troll", tx: 18, ty: 11, patrolAxis: "x", speed: 70, aggroRadius: 92 },
    ],
    jars: [
      { tx: 3, ty: 22, drop: "mini_heart" },
      { tx: 34, ty: 22, drop: "mini_heart" },
      { tx: 18, ty: 15, drop: "coin" },
      { tx: 4, ty: 3, drop: "mini_heart" },
    ],
    treats: [{ tx: 34, ty: 3 }],
    doorPos: { tx: 18, ty: 2, requiresKey: false, requiresPiece: false, requiresAssembly: true },
    transitionNote: {
      heading: "Capítulo 2 Completado · Ofrenda Ensamblada",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Gracias al ritual de Pantalones, el Corazón del Valle vuelve a latir unido. Comenzamos el descenso a las Catacumbas Rúnicas: ojo con los pinchos y las Armaduras Rúnicas.",
    },
  },

  // ===================== CAPÍTULO 3: LAS CATACUMBAS RÚNICAS =====================

  7: {
    id: 7,
    nextLevelId: 8,
    chapterLabel: "Capítulo 3: Las Catacumbas Rúnicas",
    title: "7. Corredor de Pinchos",
    biome: "catacombs",
    initialObjective: "Cruza los pinchos con ritmo y busca la llave de las catacumbas",
    // 44 columns x 30 rows
    map: [
      "############################################", // 0
      "############################################", // 1
      "#..........#....................#..........#", // 2
      "#..........#....................#..........#", // 3
      "#....##....#......###..###......#....##....#", // 4
      "#....##...........###..###...........##....#", // 5
      "#..........#....................#..........#", // 6
      "#####ss########..##########..########ss#####", // 7
      "#..........................................#", // 8
      "#.......ss........................ss.......#", // 9
      "#.......ss........................ss.......#", // 10
      "#..........................................#", // 11
      "#....####.......###....###.......####......#", // 12
      "#...............###....###.................#", // 13
      "#####..##############..##############..#####", // 14
      "#..........................................#", // 15
      "#........ss..........ss..........ss........#", // 16
      "#........ss..........ss..........ss........#", // 17
      "#..........................................#", // 18
      "#....##.............####.............##....#", // 19
      "#....##.............####.............##....#", // 20
      "#..........................................#", // 21
      "#######ss##########......##########ss#######", // 22
      "#..........................................#", // 23
      "#.................##....##.................#", // 24
      "#.................##....##.................#", // 25
      "#..........................................#", // 26
      "#..........................................#", // 27
      "#..........................................#", // 28
      "############################################", // 29
    ],
    playerSpawn: { tx: 22, ty: 27 },
    cats: [
      {
        id: "meelo",
        tx: 16,
        ty: 27,
        label: "Meelo",
        healHeartsOnFirstTalk: 2,
        initialDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Las Armaduras Rúnicas de estas catacumbas tienen escudo frontal: si golpeas de frente lo bloquearán.",
          },
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Rodéalas con Dash [Shift] para atacar por la espalda, o usa mi Maullido Guardián [Q] para aturdirlas.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Observa cuando los pinchos del suelo brillen en naranja: ese es el aviso antes de que salgan.",
          },
        ],
      },
    ],
    enemies: [
      { kind: "rune_armor", tx: 10, ty: 20, patrolAxis: "x", speed: 88, aggroRadius: 110 },
      { kind: "rune_armor", tx: 33, ty: 20, patrolAxis: "x", speed: -88, aggroRadius: 110 },
      { kind: "rune_armor", tx: 22, ty: 10, patrolAxis: "x", speed: 92, aggroRadius: 115 },
      { kind: "bat", tx: 22, ty: 6, patrolAxis: "diag", speed: 95, aggroRadius: 120 },
    ],
    jars: [
      { tx: 3, ty: 25, drop: "mini_heart" },
      { tx: 40, ty: 25, drop: "coin" },
      { tx: 15, ty: 16, drop: "mini_heart" },
      { tx: 29, ty: 16, drop: "coin" },
      { tx: 39, ty: 3, drop: "mini_heart" },
    ],
    treats: [{ tx: 3, ty: 16 }],
    torches: [
      { tx: 18, ty: 25 },
      { tx: 26, ty: 25 },
      { tx: 16, ty: 13 },
      { tx: 27, ty: 13 },
      { tx: 8, ty: 3 },
      { tx: 35, ty: 3 },
    ],
    keyPos: { tx: 40, ty: 3 },
    doorPos: { tx: 4, ty: 3, requiresKey: true, requiresPiece: false },
    transitionNote: {
      heading: "Corredor de Pinchos superado",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "La reliquia vibra cada vez más fuerte. En el Salón de los Cristales habrá que encender los 3 cristales rúnicos mientras esquivamos las Calaveras Rúnicas.",
    },
  },

  8: {
    id: 8,
    nextLevelId: 9,
    chapterLabel: "Capítulo 3: Las Catacumbas Rúnicas",
    title: "8. Salón de los Cristales",
    biome: "catacombs",
    floorTint: 0xc2d4ff,
    initialObjective: "Enciende los 3 cristales rúnicos golpeándolos con [J]",
    // 44 columns x 30 rows
    map: [
      "############################################", // 0
      "############################################", // 1
      "#..........#....................#..........#", // 2
      "#..........#....................#..........#", // 3
      "#....##............##..##............##....#", // 4
      "#....##............##..##............##....#", // 5
      "#..........#....................#..........#", // 6
      "#####..###########..~~~~..###########..#####", // 7
      "#...................~~~~...................#", // 8
      "#.....sss...........~~~~...........sss.....#", // 9
      "#.....sss...........~~~~...........sss.....#", // 10
      "#..........................................#", // 11
      "#....####...........####...........####....#", // 12
      "#..........................................#", // 13
      "#####..#####..################..#####..#####", // 14
      "#.............#..............#.............#", // 15
      "#.............#..............#.............#", // 16
      "#....##.......#.....####.....#.......##....#", // 17
      "#....##.......#.....####.....#.......##....#", // 18
      "#.............#..............#.............#", // 19
      "#...................ssss...................#", // 20
      "#..........................................#", // 21
      "#####..###########........###########..#####", // 22
      "#..........................................#", // 23
      "#....###...........##..##...........###....#", // 24
      "#....###...........##..##...........###....#", // 25
      "#..........................................#", // 26
      "#..........................................#", // 27
      "#..........................................#", // 28
      "############################################", // 29
    ],
    playerSpawn: { tx: 22, ty: 27 },
    cats: [
      {
        id: "jinora",
        tx: 16,
        ty: 27,
        label: "Jinora",
        initialDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Las Calaveras Rúnicas flotan sobre los fosos y disparan 4 orbes en cruz. Golpea los 3 cristales con [J] para abrir la salida.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Usa mi Ojo de Cazadora [Q] si quieres localizar el cristal apagado más cercano.",
          },
        ],
      },
    ],
    crystals: [
      { tx: 4, ty: 18 },
      { tx: 39, ty: 18 },
      { tx: 22, ty: 3 },
    ],
    enemies: [
      { kind: "rune_skull", tx: 21, ty: 11, patrolAxis: "y", speed: 58 },
      { kind: "rune_skull", tx: 8, ty: 16, patrolAxis: "x", speed: 65 },
      { kind: "rune_skull", tx: 35, ty: 16, patrolAxis: "x", speed: -65 },
      { kind: "rune_armor", tx: 22, ty: 13, patrolAxis: "x", speed: 92, aggroRadius: 115 },
      { kind: "rune_armor", tx: 12, ty: 5, patrolAxis: "y", speed: 86, aggroRadius: 105 },
    ],
    jars: [
      { tx: 3, ty: 26, drop: "mini_heart" },
      { tx: 40, ty: 26, drop: "mini_heart" },
      { tx: 21, ty: 15, drop: "coin" },
      { tx: 38, ty: 3, drop: "mini_heart" },
    ],
    treats: [{ tx: 22, ty: 16 }],
    torches: [
      { tx: 13, ty: 15 },
      { tx: 30, ty: 15 },
      { tx: 10, ty: 3 },
      { tx: 33, ty: 3 },
    ],
    doorPos: { tx: 4, ty: 3, requiresKey: false, requiresPiece: false, requiresCrystals: true },
    transitionNote: {
      heading: "Salón de los Cristales sintonizado",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Los tres cristales rúnicos ya resuenan con el Corazón del Valle. Solo queda atravesar la Antecámara Sellada antes de enfrentar al Guardián del Altar.",
    },
  },

  9: {
    id: 9,
    nextLevelId: 10,
    chapterLabel: "Capítulo 3: Las Catacumbas Rúnicas",
    title: "9. Antecámara Sellada",
    biome: "catacombs",
    floorTint: 0xe3cff5,
    initialObjective: "Activa las placas, consigue la llave maestra y habla con tu equipo",
    // 44 columns x 30 rows
    map: [
      "############################################", // 0
      "############################################", // 1
      "#..........#....................#..........#", // 2
      "#..........#....................#..........#", // 3
      "#..........######==========######..........#", // 4 (final iron gate to camp & door)
      "#..........................................#", // 5
      "#....##...........########...........##....#", // 6
      "#....##...........########...........##....#", // 7
      "#..........................................#", // 8
      "#####..###########........###########..#####", // 9
      "#................#........#................#", // 10
      "#......sss.......#........#.......sss......#", // 11
      "#......sss........................sss......#", // 12
      "#................#........#................#", // 13
      "#####..###########..####..###########..#####", // 14
      "#...................####...................#", // 15
      "#....###............................###....#", // 16
      "#....###............................###....#", // 17
      "#...................ssss...................#", // 18
      "######..##########........##########..######", // 19
      "#..........................................#", // 20
      "#...........###..............###...........#", // 21
      "#...........###..............###...........#", // 22
      "#..........................................#", // 23
      "#....##..............................##....#", // 24
      "#....##..............................##....#", // 25
      "#..........................................#", // 26
      "#..........................................#", // 27
      "#..........................................#", // 28
      "############################################", // 29
    ],
    playerSpawn: { tx: 22, ty: 27 },
    cats: [
      {
        id: "ikki",
        tx: 16,
        ty: 3,
        label: "Ikki",
        healHeartsOnFirstTalk: 2,
        initialDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "¡Ya casi llegamos! Toma un respiro antes de entrar al altar, ¿sí?",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Ikki",
            portraitKey: "portrait_ikki",
            text: "¡Siempre estaremos corriendo contigo, Chei!",
          },
        ],
      },
      {
        id: "jinora",
        tx: 19,
        ty: 3,
        label: "Jinora",
        initialDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "El Gólem del altar es enorme, pero parece demasiado pesado para frenar de golpe si embiste...",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Jinora",
            portraitKey: "portrait_jinora",
            text: "Usa los pilares de la arena a tu favor cuando entres.",
          },
        ],
      },
      {
        id: "meelo",
        tx: 25,
        ty: 3,
        label: "Meelo",
        initialDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "Estaremos vigilando la entrada. ¡Ve y demuestra de qué estás hecho!",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Meelo",
            portraitKey: "portrait_meelo",
            text: "¡Nadie pasará por este umbral mientras estemos aquí!",
          },
        ],
      },
      {
        id: "pantalones",
        tx: 28,
        ty: 3,
        label: "Pantalones",
        initialDialogue: [
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "Cuando las runas brillen, deposita el Corazón del Valle. El valle entero aguarda tu ofrenda.",
          },
        ],
        repeatDialogue: [
          {
            speaker: "Pantalones",
            portraitKey: "portrait_pantalones",
            text: "La luz de la ofrenda guiará tu camino hacia el Altar del Guardián.",
          },
        ],
      },
    ],
    plates: [
      { tx: 4, ty: 10 },
      { tx: 39, ty: 10 },
    ],
    enemies: [
      { kind: "rune_armor", tx: 14, ty: 20, patrolAxis: "x", speed: 94, aggroRadius: 115 },
      { kind: "rune_armor", tx: 30, ty: 20, patrolAxis: "x", speed: -94, aggroRadius: 115 },
      { kind: "rune_skull", tx: 22, ty: 12, patrolAxis: "y", speed: 64 },
      { kind: "rune_armor", tx: 12, ty: 8, patrolAxis: "x", speed: 92, aggroRadius: 110 },
      { kind: "rune_skull", tx: 31, ty: 8, patrolAxis: "y", speed: -64 },
    ],
    jars: [
      { tx: 3, ty: 26, drop: "mini_heart" },
      { tx: 40, ty: 26, drop: "mini_heart" },
      { tx: 22, ty: 16, drop: "mini_heart" },
      { tx: 3, ty: 3, drop: "coin" },
      { tx: 40, ty: 3, drop: "mini_heart" },
    ],
    treats: [{ tx: 22, ty: 10 }],
    torches: [
      { tx: 14, ty: 3 },
      { tx: 30, ty: 3 },
      { tx: 8, ty: 15 },
      { tx: 35, ty: 15 },
    ],
    keyPos: { tx: 22, ty: 8 },
    doorPos: { tx: 22, ty: 2, requiresKey: true, requiresPiece: false },
    transitionNote: {
      heading: "Capítulo 3 Completado · Antecámara Despejada",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "Ikki, Jinora, Meelo, Pantalones y yo estamos frente al Altar del Guardián. Solo falta derrotar al Gólem Ancestral y depositar el Corazón del Valle.",
    },
  },

  // ===================== CAPÍTULO 4: EL ALTAR DEL GUARDIÁN =====================

  10: {
    id: 10,
    nextLevelId: null,
    chapterLabel: "Capítulo 4: El Altar del Guardián",
    title: "10. Arena del Gólem Ancestral",
    biome: "catacombs",
    floorTint: 0xffe8cc,
    wallTint: 0xd9c2a3,
    initialObjective: "¡Haz que el Gólem choque contra un pilar para aturdirlo y ataca con [J]!",
    // 34 columns x 26 rows
    map: [
      "##################################", // 0
      "##################################", // 1
      "#................................#", // 2
      "#................................#", // 3
      "#................................#", // 4
      "#................................#", // 5
      "#................................#", // 6
      "#......###..............###......#", // 7
      "#......###..............###......#", // 8
      "#......###..............###......#", // 9
      "#................................#", // 10
      "#................................#", // 11
      "#................................#", // 12
      "#................................#", // 13
      "#................................#", // 14
      "#................................#", // 15
      "#......###..............###......#", // 16
      "#......###..............###......#", // 17
      "#......###..............###......#", // 18
      "#................................#", // 19
      "#................................#", // 20
      "#................................#", // 21
      "#................................#", // 22
      "#................................#", // 23
      "#................................#", // 24
      "##################################", // 25
    ],
    playerSpawn: { tx: 17, ty: 22 },
    cats: [],
    enemies: [
      { kind: "ancient_golem", tx: 17, ty: 12, patrolAxis: "x", speed: 75, aggroRadius: 320 },
    ],
    jars: [
      { tx: 3, ty: 4, drop: "mini_heart" },
      { tx: 30, ty: 4, drop: "mini_heart" },
      { tx: 3, ty: 22, drop: "mini_heart" },
      { tx: 30, ty: 22, drop: "mini_heart" },
    ],
    torches: [
      { tx: 12, ty: 3 },
      { tx: 22, ty: 3 },
      { tx: 2, ty: 12 },
      { tx: 31, ty: 12 },
      { tx: 12, ty: 23 },
      { tx: 22, ty: 23 },
    ],
    finalAltar: {
      tx: 17,
      ty: 4,
      dialogue: [
        {
          speaker: "Chei",
          portraitKey: "portrait_chei",
          text: "¡El Corazón del Valle está de vuelta en su altar! Siento cómo la energía limpia vuelve a subir hacia la superficie.",
        },
        {
          speaker: "Pantalones",
          portraitKey: "portrait_pantalones",
          text: "Las runas responden con calma al fin. El bosque volverá a florecer y los guardianes descansarán en paz.",
        },
        {
          speaker: "Ikki",
          portraitKey: "portrait_ikki",
          text: "¡Miau! ¡Lo logramos, Chei! ¡Eso estuvo increíble!",
        },
        {
          speaker: "Jinora",
          portraitKey: "portrait_jinora",
          text: "No quedó ni un secreto sin descubrir gracias al equipo.",
        },
        {
          speaker: "Meelo",
          portraitKey: "portrait_meelo",
          text: "¡Y si algún día otro peligro amenaza el valle, aquí estaremos listos contigo!",
        },
      ],
    },
    transitionNote: {
      heading: "Ofrenda Entregada",
      speaker: "Bitácora de Chei",
      portraitKey: "portrait_chei",
      text: "El valle ha sido restaurado.",
    },
  },
};
