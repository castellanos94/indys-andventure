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
            text: "¡Miau! Por fin llegas, Chei. Estas ruinas son antiguas, así que prueba moverte con calma [WASD/Flechas], usa tu Dash [Shift] o ataca con [J].",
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
            text: "¡Prrrr! Puedes romper las vasijas de la siguiente sala con tu ataque [J] o haciendo Dash [Shift].",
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
            text: "Mantén la distancia, golpéalos con [J] o esquívalos con [Shift]. Sus saltos duelen poco, pero si te rodean te agotarán rápido.",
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
        label: "Nota de Mahala",
        dialogue: [
          {
            speaker: "Mahala (Nota)",
            portraitKey: "portrait_mahala",
            text: "«Chei: me adelanté hacia el Claro de la Fogata para descifrar cómo ensamblar la ofrenda. Busca los fragmentos en las ruinas; te iré dejando notas en el camino.»",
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
    treats: [{ tx: 2, ty: 12 }],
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
      speaker: "Mahala",
      portraitKey: "portrait_mahala",
      text: "¡Bien hecho al cruzar el umbral, Chei! Tus gatos me avisaron que ya saliste de la primera cámara. Las Galerías Antiguas guardan el primer fragmento detrás de unas rejas rúnicas; elige quién te acompaña.",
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
      speaker: "Mahala",
      portraitKey: "portrait_mahala",
      text: "¡Increíble, Chei! Ya tienes el Fragmento de Raíz. Las inscripciones revelan que el segundo fragmento —el de Agua— fue absorbido por una criatura gigante más abajo. Recuerda activar la habilidad de tu compañero con [Q].",
    },
  },

  3: {
    id: 3,
    nextLevelId: null, // Chapter 2 begins in Sprint 3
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
      speaker: "Mahala",
      portraitKey: "portrait_mahala",
      text: "¡Venciste al Slime Gigante y recuperaste el Fragmento de Agua! Ya saliste de las ruinas subterráneas. En el Bosque Petrificado nos espera la última pieza: el Fragmento de Luz.",
    },
  },
};
