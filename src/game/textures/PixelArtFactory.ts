import Phaser from "phaser";

type Palette = Record<string, string>;

/**
 * Draws a grid of palette characters onto a CanvasTexture frame.
 * Use "." for transparent pixels.
 */
function paintGrid(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  offsetY: number,
  scale: number,
  rows: string[],
  palette: Palette
): void {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale);
    }
  }
}

function buildSpritesheet(
  scene: Phaser.Scene,
  key: string,
  frameWidth: number,
  frameHeight: number,
  frames: string[][],
  palette: Palette,
  scale = 2
): void {
  if (scene.textures.exists(key)) return;

  const w = frameWidth * scale;
  const h = frameHeight * scale;
  const canvasTex = scene.textures.createCanvas(key, w * frames.length, h);
  if (!canvasTex) return;

  const ctx = canvasTex.getContext();
  frames.forEach((rows, idx) => {
    paintGrid(ctx, idx * w, 0, scale, rows, palette);
  });
  canvasTex.refresh();

  // Register spritesheet frames manually on the canvas texture
  const texture = scene.textures.get(key);
  frames.forEach((_, idx) => {
    texture.add(idx, 0, idx * w, 0, w, h);
  });
}

function buildStaticSprite(
  scene: Phaser.Scene,
  key: string,
  rows: string[],
  palette: Palette,
  scale = 2
): void {
  if (scene.textures.exists(key)) return;
  const h = rows.length * scale;
  const w = (rows[0]?.length ?? 16) * scale;
  const canvasTex = scene.textures.createCanvas(key, w, h);
  if (!canvasTex) return;
  paintGrid(canvasTex.getContext(), 0, 0, scale, rows, palette);
  canvasTex.refresh();
}

export function generatePixelArtAssets(scene: Phaser.Scene): void {
  // Indy (16x16 @2x = 32x32) — 2-frame walk/idle
  const indyPalette: Palette = {
    H: "#7a4421", // brown hair/hat
    B: "#b56934", // cloak/hat highlight
    S: "#f4c99b", // skin
    E: "#1e1e28", // eyes
    C: "#e8dcb8", // explorer cloak
    P: "#3b4c7a", // pants
    T: "#54321d", // boots
  };
  const indyFrame0 = [
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "..BBBBBBBBBBBB..",
    "...SSSSSSSSSS...",
    "...SSEESSSEES...",
    "...SSSSSSSSSS...",
    "....CCCCCCCC....",
    "..CCCCCCCCCCCC..",
    "..CCSSSSSSSSCC..",
    "..CCCCCCCCCCCC..",
    "...CCCCCCCCCC...",
    "....PPPPPPPP....",
    "....PPP..PPP....",
    "....TTT..TTT....",
    "................",
    "................",
  ];
  const indyFrame1 = [
    "................",
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "..BBBBBBBBBBBB..",
    "...SSSSSSSSSS...",
    "...SSEESSSEES...",
    "...SSSSSSSSSS...",
    "....CCCCCCCC....",
    "..CCCCCCCCCCCC..",
    "..CCSSSSSSSSCC..",
    "..CCCCCCCCCCCC..",
    "...CCCCCCCCCC...",
    "....PPP..PPP....",
    "...TTT....TTT...",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "indy", 16, 16, [indyFrame0, indyFrame1], indyPalette, 2);

  // Mahala (16x16 @2x = 32x32)
  const mahalaPalette: Palette = {
    H: "#4d2718", // hair
    S: "#f4c99b", // skin
    E: "#1e1e28", // eyes
    R: "#d93b48", // red bow
    B: "#2e5da8", // blue coat
    G: "#f2c14e", // gold trim
    T: "#4a2c18", // boots
  };
  const mahalaFrame0 = [
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "..HHHSSSSSSHHH..",
    "..HHSEESSSEESHH.",
    "..HHHSSSSSSHHH..",
    ".....RRRRRR.....",
    "....BBBBBBBB....",
    "...BBBBGGBBBB...",
    "...BBSSBBSSBB...",
    "...BBBBGGBBBB...",
    "....BBBBBBBB....",
    "....GGGGGGGG....",
    ".....TT..TT.....",
    ".....TT..TT.....",
    "................",
    "................",
  ];
  const mahalaFrame1 = [
    "................",
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "..HHHSSSSSSHHH..",
    "..HHSEESSSEESHH.",
    "..HHHSSSSSSHHH..",
    ".....RRRRRR.....",
    "....BBBBBBBB....",
    "...BBBBGGBBBB...",
    "...BBSSBBSSBB...",
    "...BBBBGGBBBB...",
    "....BBBBBBBB....",
    "....GGGGGGGG....",
    ".....TT..TT.....",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "mahala", 16, 16, [mahalaFrame0, mahalaFrame1], mahalaPalette, 2);

  // Custom animated sprites for each real cat (16x16 @2x = 32x32)
  // 1. Ikki: torbie tabby with ginger patch, white chest & white paws
  const ikkiPalette: Palette = {
    B: "#6e5642", // brown tabby
    D: "#2c241e", // dark stripes
    O: "#e38c42", // orange-ginger cheek & forehead streak
    W: "#f7f7fa", // white chest & socks
    G: "#85b57e", // green eyes
    P: "#e67c90", // pink nose/ears
  };
  const ikki0 = [
    "................",
    "...BB......BB...",
    "..BPBO....OBPB..",
    "..BBBOOOBBBBBB..",
    "..BBDOODDBBDBB..",
    "..OOGBBOOBBGDB..",
    "..OOOOWPPWBBBB..",
    "...BBBBWWBBBB...",
    "....WWWWWWWW....",
    "...BBWWWWWWBB...",
    "..BBBBWWWWBBBB..",
    "..BBBBWWWWBBBBB.",
    "...BB..BB..BB.B.",
    "...WW..WW..WW.D.",
    "................",
    "................",
  ];
  const ikki1 = [
    "................",
    "...BB......BB...",
    "..BPBO....OBPB..",
    "..BBBOOOBBBBBB..",
    "..BBDOODDBBDBB..",
    "..OOBBBOOBBBDB..",
    "..OOOOWPPWBBBB..",
    "...BBBBWWBBBB...",
    "....WWWWWWWW....",
    "...BBWWWWWWBB...",
    "..BBBBWWWWBBBB..",
    "..BBBBWWWWBBBB..",
    "...BB..BB..BB.BD",
    "...WW..WW..WW...",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "cat_ikki", 16, 16, [ikki0, ikki1], ikkiPalette, 2);

  // 2. Jinora: calico with black, warm orange-ginger & bright white chest/paws
  const jinoraPalette: Palette = {
    K: "#22252e", // black patches
    O: "#e38c42", // ginger patches
    W: "#f7f7fa", // white chest/muzzle
    G: "#73b875", // green eyes
    P: "#e67c90", // pink nose/ears
  };
  const jinora0 = [
    "................",
    "...KK......KK...",
    "..KPPK....KPPK..",
    "..KKOOKKKKKKKK..",
    "..OOOOKKKKKKKO..",
    "..OOGOOOOOGKOO..",
    "..OOOWWPPWWKKO..",
    "...WWWWWWWWWW...",
    "....WWWWWWWW....",
    "...WWWWWWWWWW...",
    "..OWWWWWWWWWKK..",
    "..KKWWWWWWWWKKO.",
    "...WW..WW..WW.K.",
    "...WW..WW..WW.O.",
    "................",
    "................",
  ];
  const jinora1 = [
    "................",
    "...KK......KK...",
    "..KPPK....KPPK..",
    "..KKOOKKKKKKKK..",
    "..OOOOKKKKKKKO..",
    "..OOKOOOOOKKOO..",
    "..OOOWWPPWWKKO..",
    "...WWWWWWWWWW...",
    "....WWWWWWWW....",
    "...WWWWWWWWWW...",
    "..OWWWWWWWWWKK..",
    "..KKWWWWWWWWKK..",
    "...WW..WW..WW.KO",
    "...WW..WW..WW...",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "cat_jinora", 16, 16, [jinora0, jinora1], jinoraPalette, 2);

  // 3. Meelo: brown-grey mackerel tabby with black-white collar & blue bone tag
  const meeloPalette: Palette = {
    M: "#7f7868", // mackerel tabby fur
    D: "#2c2822", // dark tabby stripes
    W: "#ede5d8", // muzzle/chin
    G: "#b0ca5c", // green-yellow eyes
    P: "#a85c52", // nose/ears
    C: "#232733", // collar
    T: "#3c8ce0", // blue bone tag
  };
  const meelo0 = [
    "................",
    "...MM......MM...",
    "..MPPM....MPPM..",
    "..MMMMMMMMMMMM..",
    "..MDMDMMMMDMDM..",
    "..MMGMMMMMMGMM..",
    "..MMMWWPPWWMMM..",
    "...MMMMMMMMMM...",
    "....CCCCCCCC....",
    "...MMMTTTTMMM...",
    "..MMMMMTTMMMMM..",
    "..MMDMMMMMMDMMM.",
    "...MM..MM..MM.D.",
    "...DD..DD..DD.M.",
    "................",
    "................",
  ];
  const meelo1 = [
    "................",
    "...MM......MM...",
    "..MPPM....MPPM..",
    "..MMMMMMMMMMMM..",
    "..MDMDMMMMDMDM..",
    "..MMDMMMMMMDMM..",
    "..MMMWWPPWWMMM..",
    "...MMMMMMMMMM...",
    "....CCCCCCCC....",
    "...MMMTTTTMMM...",
    "..MMMMMTTMMMMM..",
    "..MMDMMMMMMDMM..",
    "...MM..MM..MM.MD",
    "...DD..DD..DD...",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "cat_meelo", 16, 16, [meelo0, meelo1], meeloPalette, 2);

  // 4. Pantalones: fluffy long-haired white bicolor with brown tabby cap & dark fluffy tail
  const pantalonesPalette: Palette = {
    W: "#fafaf8", // fluffy white coat
    S: "#d7dbe3", // fluff shadow
    B: "#73533b", // brown tabby cap/ears
    D: "#2d221b", // dark tabby stripes / fluffy tail
    G: "#73a86b", // green eyes
    P: "#f08a9d", // pink nose/ears
  };
  const pantalones0 = [
    "................",
    "...BB......BB...",
    "..BPPB....BPPB..",
    "..BBBBWWBBBBBB..",
    "..BBDWWWWWDBBB..",
    "..BBGWWWWWGBBB..",
    "..BBWWWWPWWBBB..",
    "...WWWWWWWWWW...",
    "..SWWWWWWWWWWS..",
    "..WWWWWWWWWWWW..",
    ".SWWWWWWWWWWWWS.",
    ".WWWWWWWWWWWWWDD",
    "...WW..WW..WW.DD",
    "...WW..WW..WW...",
    "................",
    "................",
  ];
  const pantalones1 = [
    "................",
    "...BB......BB...",
    "..BPPB....BPPB..",
    "..BBBBWWBBBBBB..",
    "..BBDWWWWWDBBB..",
    "..BBDWWWWWDBBB..",
    "..BBWWWWPWWBBB..",
    "...WWWWWWWWWW...",
    "..SWWWWWWWWWWS..",
    "..WWWWWWWWWWWW..",
    ".SWWWWWWWWWWWWS.",
    ".WWWWWWWWWWWWW..",
    "...WW..WW..WW.DD",
    "...WW..WW..WW.DD",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "cat_pantalones", 16, 16, [pantalones0, pantalones1], pantalonesPalette, 2);

  buildStaticSprite(scene, "mahala_portrait", mahalaFrame0, mahalaPalette, 3);

  // Slime enemy (16x16 @2x = 32x32)
  const slimePalette: Palette = {
    G: "#4fd165",
    D: "#2c8a3d",
    L: "#a7f5b4",
    E: "#162019",
  };
  const slime0 = [
    "................",
    "................",
    "......GGGG......",
    "....GGGGGGGG....",
    "...GGLGGGGGGG...",
    "..GGLLGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "..GGGEEGGEEGGG..",
    "..GGGGGGGGGGGG..",
    "..DDDDDDDDDDDD..",
    "...DDDDDDDDDD...",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const slime1 = [
    "................",
    "......GGGG......",
    "....GGGGGGGG....",
    "...GGLGGGGGGG...",
    "..GGLLGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "..GGGEEGGEEGGG..",
    "..GGGGGGGGGGGG..",
    "..GGGGGGGGGGGG..",
    "..DDDDDDDDDDDD..",
    "...DDDDDDDDDD...",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "slime", 16, 16, [slime0, slime1], slimePalette, 2);

  // Stone Troll enemy (16x16 @2.5 -> use 16x16 @2 = 32x32 or 20x20; keep 16x16 @2.5 -> @2 is crisp 32x32)
  const trollPalette: Palette = {
    S: "#7b8494",
    D: "#4a515e",
    L: "#a7b1c2",
    R: "#ff3b3b",
    M: "#3e7045",
  };
  const troll0 = [
    "....SSSSSSSS....",
    "...SSLLSSSSSS...",
    "..SSSRRSSRRSSS..",
    "..SSSSSSSSSSSS..",
    "...DDDDDDDDDD...",
    ".MSSSSSSSSSSSSM.",
    ".SSSSSSSSSSSSSS.",
    ".SSDDDDDDDDDDSS.",
    ".SSDDDDDDDDDDSS.",
    "..SSSSSSSSSSSS..",
    "...DDDD..DDDD...",
    "...SSS....SSS...",
    "...DDD....DDD...",
    "................",
    "................",
    "................",
  ];
  const troll1 = [
    "................",
    "....SSSSSSSS....",
    "...SSLLSSSSSS...",
    "..SSSRRSSRRSSS..",
    "..SSSSSSSSSSSS..",
    "...DDDDDDDDDD...",
    ".MSSSSSSSSSSSSM.",
    ".SSSSSSSSSSSSSS.",
    ".SSDDDDDDDDDDSS.",
    "..SSSSSSSSSSSS..",
    "...DDDD..DDDD...",
    "..SSS......SSS..",
    "..DDD......DDD..",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "troll", 16, 16, [troll0, troll1], trollPalette, 2);

  // Key (16x16 @2x)
  buildStaticSprite(
    scene,
    "item_key",
    [
      "................",
      "......YYYY......",
      ".....Y....Y.....",
      ".....Y....Y.....",
      "......YYYY......",
      ".......YY.......",
      ".......YY.......",
      ".......YYYY.....",
      ".......YY.......",
      ".......YYY......",
      ".......YY.......",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { Y: "#f5c542" },
    2
  );

  // Heart of the Valley Relic (16x16 @2x)
  buildStaticSprite(
    scene,
    "item_relic",
    [
      "................",
      "....RRRRRRRR....",
      "...RGGGGGGGGR...",
      "..RGGCCCCCCGG...",
      "..RGCCCCCCCCGR..",
      "..RGGCCCCCCGG...",
      "...RGGGGGGGGR...",
      "...BBBBBBBBBB...",
      "..BBBBYYYYBBBB..",
      "..BBBBYYYYBBBB..",
      "..BBBBBBBBBBBB..",
      "..DDDDDDDDDDDD..",
      "................",
      "................",
      "................",
      "................",
    ],
    {
      R: "#f5c542",
      G: "#3fe0c5",
      C: "#b8fff3",
      B: "#8a4f24",
      Y: "#ffd866",
      D: "#5c3314",
    },
    2
  );

  // Hearts for HUD (12x12 @2x = 24x24)
  const heartFull = [
    "..RR....RR..",
    ".RRRR..RRRR.",
    "RRRRRRRRRRRR",
    "RRRRRRRRRRRR",
    "RRRRRRRRRRRR",
    ".RRRRRRRRRR.",
    "..RRRRRRRR..",
    "...RRRRRR...",
    "....RRRR....",
    ".....RR.....",
    "............",
    "............",
  ];
  const heartEmpty = [
    "..DD....DD..",
    ".D..D..D..D.",
    "D..........D",
    "D..........D",
    "D..........D",
    ".D........D.",
    "..D......D..",
    "...D....D...",
    "....D..D....",
    ".....DD.....",
    "............",
    "............",
  ];
  // Fractional Hearts spritesheet (12x12 @2x = 24x24, frames 0..6 for 0/6..6/6 fill)
  const heartFrames: string[][] = [];
  for (let u = 0; u <= 6; u++) {
    const fillCols = u * 2;
    const frameRows: string[] = [];
    for (let y = 0; y < 12; y++) {
      let row = "";
      for (let x = 0; x < 12; x++) {
        if (x < fillCols && heartFull[y][x] === "R") {
          row += x === 3 && y === 2 ? "H" : "R";
        } else {
          row += heartEmpty[y][x];
        }
      }
      frameRows.push(row);
    }
    heartFrames.push(frameRows);
  }
  buildSpritesheet(
    scene,
    "hearts",
    12,
    12,
    heartFrames,
    { R: "#e83b4b", H: "#ff99ac", D: "#5c607a" },
    2
  );

  // Doors (closed / open) 16x16 @2x = 32x32
  buildStaticSprite(
    scene,
    "door_locked",
    [
      "................",
      "..BBBBBBBBBBBB..",
      ".BWWWWWWWWWWWWB.",
      ".BWDDDDDDDDDDWB.",
      ".BWDGGGGGGGGDWB.",
      ".BWDGGYYYYGGDWB.",
      ".BWDGGYYYYGGDWB.",
      ".BWDGGGGGGGGDWB.",
      ".BWDDDDDDDDDDWB.",
      ".BWDDDDDDDDDDWB.",
      ".BWDDDDDDDDDDWB.",
      ".BWDDDDDDDDDDWB.",
      ".BBBBBBBBBBBBBB.",
      "................",
      "................",
      "................",
    ],
    { B: "#4a4e69", W: "#7a4e2d", D: "#52321b", G: "#35394f", Y: "#f5c542" },
    2
  );

  buildStaticSprite(
    scene,
    "door_open",
    [
      "................",
      "..BBBBBBBBBBBB..",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCLLLLCCCCB.",
      ".BCCCCLLLLCCCCB.",
      ".BCCCCLLLLCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BBBBBBBBBBBBBB.",
      "................",
      "................",
      "................",
    ],
    { B: "#4a4e69", C: "#182436", L: "#4de3c8" },
    2
  );

  // Environment tiles (16x16 @2x = 32x32)
  buildStaticSprite(
    scene,
    "tile_dungeon_floor",
    [
      "AAAAAAAAAAAAAAAA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBCBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "AAAAAAAAAAAAAAAA",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBCBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBCBBB",
      "BBBBBBBBAABBBBBB",
      "AAAAAAAAAAAAAAAA",
    ],
    { A: "#353947", B: "#434859", C: "#3c4a3e" },
    2
  );

  buildStaticSprite(
    scene,
    "tile_dungeon_wall",
    [
      "LLLLLLLLLLLLLLLL",
      "LBBBBBBBBBBBBDDL",
      "LBBBBBBBBBBBBDDL",
      "LDDDDDDDDDDDDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBBBDDLBBBBBBBL",
      "LBBBBDDLBBBBBBBL",
      "LDDDDDDLDDDDDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBBBBBBBDDLBBBL",
      "LBBBBBBBBDDLBBBL",
      "LDDDDDDDDDDLDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBDDLBBBBBBBBBL",
      "LBBDDLBBBBBBBBBL",
      "DDDDDDDDDDDDDDDD",
    ],
    { L: "#7d859c", B: "#5d6478", D: "#343947" },
    2
  );

  buildStaticSprite(
    scene,
    "tile_forest_floor",
    [
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGLGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGDGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGDGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGLGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
      "GGDGGGGGGGGGGGGG",
      "GGGGGGGGGGGGDGGG",
      "GGGGGGGGGGGGGGGG",
      "GGGGGGGGGGGGGGGG",
    ],
    { G: "#3a7d44", L: "#4ca657", D: "#2c6134" },
    2
  );

  buildStaticSprite(
    scene,
    "tile_forest_tree",
    [
      "....GGGGGGGG....",
      "..GGLLLLLLLLGG..",
      ".GGLLLLLLLLLLGG.",
      ".GLLLLGGGGLLLLG.",
      "GGGGGDDDDDDGGGGG",
      "GGGDDDDDDDDDDGGG",
      "GGDDDDDDDDDDDDGG",
      "GGDDDDDDDDDDDDGG",
      ".GGDDDDDDDDDDGG.",
      "..GGGGGGGGGGGG..",
      "......TTTT......",
      "......TTTT......",
      "......TTTT......",
      ".....TTTTTT.....",
      "................",
      "................",
    ],
    { L: "#49b65c", G: "#2a7c3a", D: "#1c5427", T: "#6b4226" },
    2
  );

  // Campfire (16x16 @2x)
  const fire0 = [
    "................",
    ".......YY.......",
    "......YYYY......",
    ".....YYOOYY.....",
    "....YYOOOOYY....",
    "....YOOOOOOY....",
    "....ROOOOOOR....",
    ".....RRRRRR.....",
    "....TTTTTTTT....",
    "...TTDDDDDDTT...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const fire1 = [
    "................",
    "......YY........",
    ".....YYYY.......",
    ".....YYOOYY.....",
    "....YYOOOOYY....",
    "....YOOOOOOY....",
    "....ROOOOOOR....",
    ".....RRRRRR.....",
    "....TTTTTTTT....",
    "...TTDDDDDDTT...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "campfire", 16, 16, [fire0, fire1], {
    Y: "#ffe066",
    O: "#ff922b",
    R: "#e03131",
    T: "#704214",
    D: "#3d220a",
  }, 2);

  // Cave Bat enemy (16x16 @2x = 32x32, 2 frames)
  const bat0 = [
    "................",
    "................",
    "....PP....PP....",
    "...PPPPPPPPPP...",
    ".WW.PPPEEPPP.WW.",
    "WWWWPPPPPPPPWWWW",
    "WWWWWPPPPPPWWWWW",
    ".WWW..PPPP..WWW.",
    "......PPPP......",
    ".......PP.......",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const bat1 = [
    "................",
    "................",
    "....PP....PP....",
    "...PPPPPPPPPP...",
    "....PPPEEPPP....",
    "....PPPPPPPP....",
    "...WWPPPPPPWW...",
    "..WWWWPPPPWWWW..",
    ".WWWW..PP..WWWW.",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(
    scene,
    "bat",
    16,
    16,
    [bat0, bat1],
    { P: "#5e4378", W: "#3b284d", E: "#ff5c77" },
    2
  );

  // Breakable clay jar (16x16 @2x = 32x32)
  buildStaticSprite(
    scene,
    "jar",
    [
      "................",
      ".....BBBBBB.....",
      "....BMMMMMMB....",
      ".....BBBBBB.....",
      "....BMMMMMMB....",
      "...BMMLLLLMMB...",
      "..BMMLLLLLLMMB..",
      "..BMMMMMMMMMMB..",
      "..BMMDDDDDDMMB..",
      "..BMMMMMMMMMMB..",
      "..BMMDDDDDDMMB..",
      "...BMMMMMMMMB...",
      "....BBBBBBBB....",
      "................",
      "................",
      "................",
    ],
    { B: "#5e361c", M: "#b86b35", L: "#d98b52", D: "#8c4a20" },
    2
  );

  // Mini heart drop (+1/3 heart) 10x10 @2x = 20x20
  buildStaticSprite(
    scene,
    "mini_heart",
    [
      ".RR....RR.",
      "RRRR..RRRR",
      "RHHRRRRRRR",
      "RRRRRRRRRR",
      ".RRRRRRRR.",
      "..RRRRRR..",
      "...RRRR...",
      "....RR....",
      "..........",
      "..........",
    ],
    { R: "#ff4d6d", H: "#ffb3c1" },
    2
  );

  // Coin / gem drop 10x10 @2x = 20x20
  buildStaticSprite(
    scene,
    "coin",
    [
      "...YYYY...",
      "..YLLLLY..",
      ".YLLYYLLY.",
      ".YLYDDYLY.",
      ".YLYDDYLY.",
      ".YLYYYLLY.",
      "..YYYYYY..",
      "...YYYY...",
      "..........",
      "..........",
    ],
    { Y: "#f5c542", L: "#fff099", D: "#b58319" },
    2
  );

  // Pressure plate (up / down) 16x16 @2x
  buildStaticSprite(
    scene,
    "plate_up",
    [
      "................",
      "................",
      "..BBBBBBBBBBBB..",
      ".BSSSSSSSSSSSSB.",
      ".BSCCCCCCCCCCSB.",
      ".BSCCCCCCCCCCSB.",
      ".BSCCCCCCCCCCSB.",
      ".BSCCCCCCCCCCSB.",
      ".BSCCCCCCCCCCSB.",
      ".BSSSSSSSSSSSSB.",
      "..DDDDDDDDDDDD..",
      "..DDDDDDDDDDDD..",
      "................",
      "................",
      "................",
      "................",
    ],
    { B: "#2f3342", S: "#8a92ad", C: "#b58319", D: "#1d202b" },
    2
  );
  buildStaticSprite(
    scene,
    "plate_down",
    [
      "................",
      "................",
      "................",
      "..BBBBBBBBBBBB..",
      ".BSSSSSSSSSSSSB.",
      ".BSGGGGGGGGGGSB.",
      ".BSGGGGGGGGGGSB.",
      ".BSGGGGGGGGGGSB.",
      ".BSGGGGGGGGGGSB.",
      ".BSSSSSSSSSSSSB.",
      "..DDDDDDDDDDDD..",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { B: "#2f3342", S: "#6c738a", G: "#4de3c8", D: "#1d202b" },
    2
  );

  // Iron Gate (closed / open) 16x16 @2x
  buildStaticSprite(
    scene,
    "gate_closed",
    [
      "BBBBBBBBBBBBBBBB",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "LLLLLLLLLLLLLLLL",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "LLLLLLLLLLLLLLLL",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "B..B..B..B..B..B",
      "BBBBBBBBBBBBBBBB",
    ],
    { B: "#565d75", L: "#8e96b3" },
    2
  );
  buildStaticSprite(
    scene,
    "gate_open",
    [
      "B..............B",
      "B..............B",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "B..............B",
      "B..............B",
    ],
    { B: "#565d75" },
    2
  );

  // Cracked secret wall (16x16 @2x)
  buildStaticSprite(
    scene,
    "tile_cracked_wall",
    [
      "LLLLLLLLLLLLLLLL",
      "LBBBBKBBBBBBBDDL",
      "LBBBBKKBBBBBBDDL",
      "LDDDDDKDDDDDDDDL",
      "LLLLLLKLLLLLLLLL",
      "LBBBBKKLBBBBBBBL",
      "LBBBKDDLBBBBBBBL",
      "LDDDKDDLDDDDDDDL",
      "LLLLKLLLLLLLLLLL",
      "LBBBKBBBBDDLBBBL",
      "LBBBBKKBBDDLBBBL",
      "LDDDDDKDDDDLDDDL",
      "LLLLLLKLLLLLLLLL",
      "LBBDDLKBBBBBBBBL",
      "LBBDDLKKBBBBBBBL",
      "DDDDDDDKDDDDDDDD",
    ],
    { L: "#7d859c", B: "#5d6478", D: "#343947", K: "#191c26" },
    2
  );

  // Piece 1: Fragmento de Raíz (amber stone with glowing green veins) 16x16 @2x
  buildStaticSprite(
    scene,
    "piece_root",
    [
      "................",
      "......AAAA......",
      "....AAAAAAAA....",
      "...AAAGGGGAAA...",
      "..AAAAGGAAAGAA..",
      "..AAAGGGGGGGAA..",
      "..AAAAAGGAAAAA..",
      "...AAAGGAGGAA...",
      "...AAAGGAGGAA...",
      "....AAAGGGAA....",
      ".....AAAAAA.....",
      "......AAAA......",
      "................",
      "................",
      "................",
      "................",
    ],
    { A: "#d99238", G: "#59e385" },
    2
  );

  // Note / Pedestal sign 16x16 @2x
  buildStaticSprite(
    scene,
    "sign_note",
    [
      "................",
      "....PPPPPPPP....",
      "...PWWWWWWWWP...",
      "...PWCCCCCCWP...",
      "...PWWWWWWWWP...",
      "...PWCCCCCCWP...",
      "...PWWWWWWWWP...",
      "....PPPPPPPP....",
      "......BBBB......",
      "......BBBB......",
      ".....BBBBBB.....",
      "....BBBBBBBB....",
      "................",
      "................",
      "................",
      "................",
    ],
    { P: "#6c738a", W: "#efe7d1", C: "#4e629c", B: "#4a4e69" },
    2
  );

  // Wall Torch (16x16 @2x, 2 frames)
  const torch0 = [
    "................",
    ".......YY.......",
    "......YYYY......",
    ".....YYOOYY.....",
    "......ROOR......",
    "......TTTT......",
    ".......TT.......",
    ".......TT.......",
    ".......TT.......",
    ".......BB.......",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const torch1 = [
    "................",
    "......YY........",
    ".....YYYYY......",
    ".....YYOOYY.....",
    "......ROOR......",
    "......TTTT......",
    ".......TT.......",
    ".......TT.......",
    ".......TT.......",
    ".......BB.......",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(
    scene,
    "torch",
    16,
    16,
    [torch0, torch1],
    { Y: "#ffe066", O: "#ff922b", R: "#e03131", T: "#7a4e2d", B: "#4a4e69" },
    2
  );

  // Explorer slash arc (16x16 @2x = 32x32)
  buildStaticSprite(
    scene,
    "slash_arc",
    [
      "......WWWW......",
      "....WWCCCCWW....",
      "...WCCCCCCCCW...",
      "..WCCCC..CCCCW..",
      "..WCCC....CCCW..",
      "...WCC....CCW...",
      "....WW....WW....",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { W: "#ffffff", C: "#4de3c8" },
    2
  );

  // Piece 2: Fragmento de Agua (blue translucent crystal) 16x16 @2x
  buildStaticSprite(
    scene,
    "piece_water",
    [
      "................",
      ".......BB.......",
      "......BLLB......",
      ".....BLLLLB.....",
      "....BLWWWWLB....",
      "...BLLWCCWLLB...",
      "...BLLCCCCLLB...",
      "...BCCCCCCCCB...",
      "....BCCCCCCB....",
      ".....BCCCCB.....",
      "......BCCB......",
      ".......BB.......",
      "................",
      "................",
      "................",
      "................",
    ],
    { B: "#2b6cb0", L: "#63b3ed", W: "#ebf8ff", C: "#4de3c8" },
    2
  );

  // Giant Slime Mini-Boss (24x24 @2x = 48x48, 2 frames)
  const giant0 = [
    "........................",
    "..........YYYY..........",
    ".........YYLLYY.........",
    "........YYYYYYYY........",
    ".......GGGGGGGGGG.......",
    ".....GGGGGGGGGGGGGG.....",
    "....GGGLLGGGGGGGGGGG....",
    "...GGGLLLGGGGGGGGGGGG...",
    "..GGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGEEGGGGEEGGGGGG..",
    "..GGGGGGEEGGGGEEGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGCCCCGGGGGGGG..",
    "..GGGGGGGCCCCCCGGGGGGG..",
    "..DDDDDDCCCCCCCCDDDDDD..",
    "...DDDDDDCCCCCCDDDDDD...",
    "....DDDDDDDDDDDDDDDD....",
    ".....DDDDDDDDDDDDDD.....",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
  ];
  const giant1 = [
    "........................",
    ".........YYYY...........",
    "........YYLLYY..........",
    ".......YYYYYYYY.........",
    "......GGGGGGGGGG........",
    "....GGGGGGGGGGGGGG......",
    "...GGGLLGGGGGGGGGGG.....",
    "..GGGLLLGGGGGGGGGGGG....",
    ".GGGGGGGGGGGGGGGGGGGG...",
    ".GGGGGGGGGGGGGGGGGGGG...",
    ".GGGGGGEEGGGGEEGGGGGG...",
    ".GGGGGGEEGGGGEEGGGGGG...",
    ".GGGGGGGGGGGGGGGGGGGG...",
    ".GGGGGGGGCCCCGGGGGGGG...",
    ".GGGGGGGCCCCCCGGGGGGG...",
    ".DDDDDDCCCCCCCCDDDDDD...",
    "..DDDDDDCCCCCCDDDDDD....",
    "...DDDDDDDDDDDDDDDD.....",
    "....DDDDDDDDDDDDDD......",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
  ];
  buildSpritesheet(
    scene,
    "giant_slime",
    24,
    24,
    [giant0, giant1],
    {
      G: "#38c172",
      D: "#1f7a44",
      L: "#a7f5b4",
      E: "#141c18",
      Y: "#f5c542",
      C: "#4de3c8",
    },
    2
  );

  // Cat Treat collectible (golden bell/fish) 12x12 @2x = 24x24
  buildStaticSprite(
    scene,
    "cat_treat",
    [
      "....YYYY....",
      "...YYLLYY...",
      "..YYYYYYYY..",
      "..YYDDDDYY..",
      "..YYYYYYYY..",
      "...YYDDYY...",
      "....YYYY....",
      ".....YY.....",
      "............",
      "............",
      "............",
      "............",
    ],
    { Y: "#f5c542", L: "#fff3b0", D: "#a66d14" },
    2
  );

  // Thorn Spirit (stationary forest turret enemy) 16x16 @2x
  const thorn0 = [
    "....GGGGGGGG....",
    "..GGLLLLLLLLGG..",
    ".GGLGDDDDDDGLGG.",
    ".GGDDDDDDDDDDGG.",
    "GGGDDDRRRRDDGGGG",
    "GGGDDDRYYRDDGGGG",
    "GGGGDDDDDDDDGGGG",
    ".GGGDDDDDDDDGGG.",
    "..TTGGGGGGGGTT..",
    "..TTTTTTTTTTTT..",
    "...TTTT..TTTT...",
    "...TTT....TTT...",
    "................",
    "................",
    "................",
    "................",
  ];
  const thorn1 = [
    "....GGGGGGGG....",
    "..GGLLLLLLLLGG..",
    ".GGLGDDDDDDGLGG.",
    ".GGDDDDDDDDDDGG.",
    "GGGDDDRRRRDDGGGG",
    "GGGDDDRYYRDDGGGG",
    "GGGGDDDDDDDDGGGG",
    ".GGGDDDDDDDDGGG.",
    "..TTGGGGGGGGTT..",
    "..TTTTTTTTTTTT..",
    "..TTTT....TTTT..",
    "..TTT......TTT..",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(
    scene,
    "thorn_spirit",
    16,
    16,
    [thorn0, thorn1],
    { G: "#2f7a3e", L: "#62c470", D: "#1d4726", R: "#e84855", Y: "#ffd166", T: "#6b4226" },
    2
  );

  // Rune Armor (fast shielded hallway enemy) 16x16 @2x
  const armor0 = [
    ".....AAAAAA.....",
    "....AAAAAAAA....",
    "...AAADDDDAAA...",
    "...AADCCCCDAA...",
    "....AADDDDAA....",
    "..SSAAAAAAAA....",
    ".SSSLAAAAAAAAB..",
    ".SSSLAAACAAAAB..",
    ".SSSLAAAAAAAAB..",
    "..SSDDDDDDDD....",
    "....DDD..DDD....",
    "....AAA..AAA....",
    "....DDD..DDD....",
    "................",
    "................",
    "................",
  ];
  const armor1 = [
    "................",
    ".....AAAAAA.....",
    "....AAAAAAAA....",
    "...AAADDDDAAA...",
    "...AADCCCCDAA...",
    "....AADDDDAA....",
    "..SSAAAAAAAA....",
    ".SSSLAAAAAAAAB..",
    ".SSSLAAACAAAAB..",
    ".SSSLAAAAAAAAB..",
    "..SSDDDDDDDD....",
    "...DDD....DDD...",
    "...AAA....AAA...",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(
    scene,
    "rune_armor",
    16,
    16,
    [armor0, armor1],
    { A: "#6c7693", D: "#383f54", C: "#4de3c8", S: "#a4b0cf", L: "#e2e8f5", B: "#b8c2db" },
    2
  );

  // Rune Skull (floating cross-shooter) 16x16 @2x
  const skull0 = [
    "....PPPPPPPP....",
    "..PPWWWWWWWWPP..",
    ".PWWWWWWWWWWWWP.",
    ".PWWWWWWWWWWWWP.",
    ".PWWVVWWWWVVWWP.",
    ".PWWVCWWWWCVWWP.",
    ".PWWWWWWWWWWWWP.",
    "..PWWWWWWWWWPP..",
    "...PWWPWWPWWP...",
    "...PPPPPPPPPP...",
    "....PP....PP....",
    "................",
    "................",
    "................",
    "................",
    "................",
  ];
  const skull1 = [
    "................",
    "....PPPPPPPP....",
    "..PPWWWWWWWWPP..",
    ".PWWWWWWWWWWWWP.",
    ".PWWWWWWWWWWWWP.",
    ".PWWVVWWWWVVWWP.",
    ".PWWVCWWWWCVWWP.",
    ".PWWWWWWWWWWWWP.",
    "..PWWWWWWWWWPP..",
    "...PWWPWWPWWP...",
    "...PPPPPPPPPP...",
    "....PP....PP....",
    "................",
    "................",
    "................",
    "................",
  ];
  buildSpritesheet(
    scene,
    "rune_skull",
    16,
    16,
    [skull0, skull1],
    { P: "#7b4bb7", W: "#e8e6f2", V: "#231936", C: "#f06595" },
    2
  );

  // Projectiles (8x8 @2x = 16x16)
  buildStaticSprite(
    scene,
    "projectile_thorn",
    [
      "..GGGG..",
      ".GLLLLG.",
      "GLYYYYLG",
      "GLYYYYLG",
      ".GLLLLG.",
      "..GGGG..",
      "........",
      "........",
    ],
    { G: "#2f7a3e", L: "#80ed99", Y: "#ffe066" },
    2
  );
  buildStaticSprite(
    scene,
    "projectile_rune",
    [
      "..PPPP..",
      ".PMMMMP.",
      "PMWWWWMP",
      "PMWWWWMP",
      ".PMMMMP.",
      "..PPPP..",
      "........",
      "........",
    ],
    { P: "#7b4bb7", M: "#f06595", W: "#ffffff" },
    2
  );

  // Piece 3: Fragmento de Luz (golden prism) 16x16 @2x
  buildStaticSprite(
    scene,
    "piece_light",
    [
      ".......YY.......",
      "......YLLY......",
      ".....YLWWLY.....",
      "....YLWWWWLY....",
      "...YLWWYYWWLY...",
      "..YLWWYYYYWWLY..",
      "..YYYYYYYYYYYY..",
      "...DDDDYYDDDD...",
      "....DDDDDDDD....",
      ".....DDDDDD.....",
      "......DDDD......",
      ".......DD.......",
      "................",
      "................",
      "................",
      "................",
    ],
    { Y: "#f5c542", L: "#fff3b0", W: "#ffffff", D: "#b57c14" },
    2
  );

  // Assembled Offering: Corazón del Valle (tri-color crystal heart) 16x16 @2x
  buildStaticSprite(
    scene,
    "offering_heart",
    [
      "................",
      "..GGGG....BBBB..",
      ".GGLLGG..BBLLBB.",
      "GGGWWGGGGWWBBBB.",
      "GGGYYYYYYYYBBBB.",
      ".GGYYYYYYYYBBB..",
      "..GGYYYYYYBBB...",
      "...GGYYYYBBB....",
      "....GGYYBBB.....",
      ".....GGYBB......",
      "......GGB.......",
      ".......B........",
      "................",
      "................",
      "................",
      "................",
    ],
    { G: "#59e385", L: "#b8fff3", W: "#ffffff", B: "#4da6ff", Y: "#f5c542" },
    2
  );

  // Water / River & Retractable Bridge tiles (16x16 @2x = 32x32)
  buildStaticSprite(
    scene,
    "tile_water",
    [
      "BBBBBBBBBBBBBBBB",
      "BLLLBBBBBBBBBBBB",
      "BBBBBBBBBBBBLLLB",
      "BBBBBBLLBBBBBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBLLLLBBBBBBBBBB",
      "BBBBBBBBBBLLBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBBBLLLBBBBBBBBB",
      "BBBBBBBBBBBBLLBB",
      "BBBBBBBBBBBBBBBB",
      "BLLBBBBBBBBBBBBB",
      "BBBBBBBBLLLBBBBB",
      "BBBBBBBBBBBBBBBB",
    ],
    { B: "#1e5799", L: "#5ca9e6" },
    2
  );
  buildStaticSprite(
    scene,
    "tile_bridge_off",
    [
      "BBBBBBBBBBBBBBBB",
      "DDDDDDDDDDDDDDDD",
      "BLLLBBBBBBBBBBBB",
      "BBBBBBBBBBBBLLLB",
      "BBBBBBLLBBBBBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBLLLLBBBBBBBBBB",
      "BBBBBBBBBBLLBBBB",
      "BBBBBBBBBBBBBBBB",
      "BBBBLLLBBBBBBBBB",
      "BBBBBBBBBBBBLLBB",
      "BBBBBBBBBBBBBBBB",
      "BLLBBBBBBBBBBBBB",
      "DDDDDDDDDDDDDDDD",
      "BBBBBBBBBBBBBBBB",
    ],
    { B: "#1e5799", L: "#5ca9e6", D: "#5c3b20" },
    2
  );
  buildStaticSprite(
    scene,
    "tile_bridge_on",
    [
      "DDDDDDDDDDDDDDDD",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "WWWWWWWWWWWWWWWW",
      "BBBBBBBBBBBBBBBB",
      "DDDDDDDDDDDDDDDD",
    ],
    { D: "#4a2c15", W: "#9c6334", B: "#734622" },
    2
  );

  // Catacombs tiles (16x16 @2x = 32x32)
  buildStaticSprite(
    scene,
    "tile_catacomb_floor",
    [
      "AAAAAAAAAAAAAAAA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBCBBBBBBCBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "ABBBBBBBBBBBBBBA",
      "AAAAAAAAAAAAAAAA",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBCBBB",
      "BBCBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "BBBBBBBBAABBBBBB",
      "AAAAAAAAAAAAAAAA",
    ],
    { A: "#1e1b2e", B: "#2b2740", C: "#4e3c78" },
    2
  );
  buildStaticSprite(
    scene,
    "tile_catacomb_wall",
    [
      "LLLLLLLLLLLLLLLL",
      "LBBBBBBBBBBBBDDL",
      "LBBBCBBBBBBBBDDL",
      "LDDDDDDDDDDDDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBBBDDLBBBBBBBL",
      "LBBBBDDLBBBCBBBL",
      "LDDDDDDLDDDDDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBBBBBBBDDLBBBL",
      "LBBBBBBBBDDLBBBL",
      "LDDDDDDDDDDLDDDL",
      "LLLLLLLLLLLLLLLL",
      "LBBDDLBBBBBBBBBL",
      "LBBDDLBBBBBBBBBL",
      "DDDDDDDDDDDDDDDD",
    ],
    { L: "#65588a", B: "#433a61", D: "#231e36", C: "#4de3c8" },
    2
  );

  // Timed Spike Trap (down / up) 16x16 @2x
  buildStaticSprite(
    scene,
    "spike_down",
    [
      "................",
      ".BBBBBBBBBBBBBB.",
      ".BCCCCCCCCCCCCB.",
      ".BC..C....C..CB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BC..C....C..CB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BC..C....C..CB.",
      ".BCCCCCCCCCCCCB.",
      ".BCCCCCCCCCCCCB.",
      ".BC..C....C..CB.",
      ".BCCCCCCCCCCCCB.",
      ".BBBBBBBBBBBBBB.",
      "................",
    ],
    { B: "#1e1b2e", C: "#3a3552" },
    2
  );
  buildStaticSprite(
    scene,
    "spike_up",
    [
      "................",
      ".BBBBBBBBBBBBBB.",
      ".BCWWCWWWWCWWCB.",
      ".BWWWWWWWWWWWWB.",
      ".BWWWWWWWWWWWWB.",
      ".BCSSCWWWWCSSCB.",
      ".BCWWCWWWWCWWCB.",
      ".BWWWWWWWWWWWWB.",
      ".BCSSCWWWWCSSCB.",
      ".BCWWCWWWWCWWCB.",
      ".BWWWWWWWWWWWWB.",
      ".BCSSCWWWWCSSCB.",
      ".BCWWCWWWWCWWCB.",
      ".BCCCCCCCCCCCCB.",
      ".BBBBBBBBBBBBBB.",
      "................",
    ],
    { B: "#1e1b2e", C: "#3a3552", W: "#e2e8f5", S: "#8b94ad" },
    2
  );

  // Lever (off / on) 16x16 @2x
  buildStaticSprite(
    scene,
    "lever_off",
    [
      "................",
      "..........RR....",
      ".........RRRR...",
      "........SSRR....",
      ".......SS.......",
      "......SS........",
      ".....SS.........",
      "....BBBBBBBB....",
      "...BDDDDDDDDB...",
      "...BBBBBBBBBB...",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { R: "#e84855", S: "#b8c2db", B: "#5d6478", D: "#2f3342" },
    2
  );
  buildStaticSprite(
    scene,
    "lever_on",
    [
      "................",
      "....GG..........",
      "...GGGG.........",
      "....GGSS........",
      ".......SS.......",
      "........SS......",
      ".........SS.....",
      "....BBBBBBBB....",
      "...BDDDDDDDDB...",
      "...BBBBBBBBBB...",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { G: "#4de3c8", S: "#b8c2db", B: "#5d6478", D: "#2f3342" },
    2
  );

  // Runic Crystal (off / on) 16x16 @2x
  buildStaticSprite(
    scene,
    "crystal_off",
    [
      ".......BB.......",
      "......BSSB......",
      ".....BSSSSB.....",
      "....BSSSSSSB....",
      "....BSSDDSSB....",
      "....BSSDDSSB....",
      ".....BSSSSB.....",
      "......BSSB......",
      "....PPPPPPPP....",
      "...PDDDDDDDDP...",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { B: "#3c435c", S: "#6c7693", D: "#4a5169", P: "#433a61" },
    2
  );
  buildStaticSprite(
    scene,
    "crystal_on",
    [
      ".......CC.......",
      "......CWWC......",
      ".....CWCCWC.....",
      "....CWCCCCWC....",
      "....CWCCCCWC....",
      "....CWCCCCWC....",
      ".....CWCCWC.....",
      "......CWWC......",
      "....PPPPPPPP....",
      "...PDDDDDDDDP...",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    { C: "#4de3c8", W: "#ffffff", P: "#433a61", D: "#231e36" },
    2
  );

  // Ancient Golem Final Boss (24x24 @2x = 48x48, 2 frames)
  const golem0 = [
    ".......YYYYYYYYYY.......",
    ".....YYGGGGGGGGGGYY.....",
    "....SSSSSSSSSSSSSSSS....",
    "...SSLLSSSSSSSSSSLLSS...",
    "...SSSSRRRRSSRRRRSSSS...",
    "...SSSSRRYYSSYYRRSSSS...",
    "....SSDDDDDDDDDDDDSS....",
    "..MMSSSSSSSSSSSSSSSSMM..",
    ".MMMSSSSSSSSSSSSSSSSMMM.",
    ".SSSDDDDDCCCCCDDDDDDSSS.",
    ".SSSDDDDCCCCCCCDDDDDSSS.",
    ".SSSDDDCCCYYYCCCDDDDSSS.",
    ".SSSDDDDCCCCCCCDDDDDSSS.",
    "..SSDDDDDDDDDDDDDDDDSS..",
    "..SSSSSSSSSSSSSSSSSSSS..",
    "...DDDDDD......DDDDDD...",
    "...SSSSSS......SSSSSS...",
    "...DDDDDD......DDDDDD...",
    "..DDDDDDDD....DDDDDDDD..",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
  ];
  const golem1 = [
    "........................",
    ".......YYYYYYYYYY.......",
    ".....YYGGGGGGGGGGYY.....",
    "....SSSSSSSSSSSSSSSS....",
    "...SSLLSSSSSSSSSSLLSS...",
    "...SSSSRRRRSSRRRRSSSS...",
    "...SSSSRRYYSSYYRRSSSS...",
    "....SSDDDDDDDDDDDDSS....",
    "..MMSSSSSSSSSSSSSSSSMM..",
    ".MMMSSSSSSSSSSSSSSSSMMM.",
    ".SSSDDDDDCCCCCDDDDDDSSS.",
    ".SSSDDDDCCCCCCCDDDDDSSS.",
    ".SSSDDDCCCYYYCCCDDDDSSS.",
    ".SSSDDDDCCCCCCCDDDDDSSS.",
    "..SSDDDDDDDDDDDDDDDDSS..",
    "..SSSSSSSSSSSSSSSSSSSS..",
    "...DDDDDD......DDDDDD...",
    "..SSSSSS........SSSSSS..",
    "..DDDDDD........DDDDDD..",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
  ];
  buildSpritesheet(
    scene,
    "ancient_golem",
    24,
    24,
    [golem0, golem1],
    {
      S: "#727c94",
      L: "#a7b1c7",
      D: "#3d4457",
      M: "#3a7d44",
      G: "#59e385",
      C: "#4de3c8",
      Y: "#f5c542",
      R: "#e84855",
    },
    2
  );

  // Guardian Altar (off / on) 20x20 @2x = 40x40
  buildStaticSprite(
    scene,
    "altar_off",
    [
      "....................",
      "....PPPPPPPPPPPP....",
      "...PSSSSSSSSSSSSP...",
      "...PSCCCCCCCCCCSP...",
      "...PSCBBBBBBBBCSP...",
      "...PSCBBBBBBBBCSP...",
      "...PSCCCCCCCCCCSP...",
      "...PSSSSSSSSSSSSP...",
      "..PPPPPPPPPPPPPPPP..",
      "..PDDDDDDDDDDDDDDP..",
      ".PPPPPPPPPPPPPPPPPP.",
      ".PDDDDDDDDDDDDDDDDP.",
      ".PPPPPPPPPPPPPPPPPP.",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
    ],
    { P: "#433a61", S: "#6c7693", C: "#4e5673", B: "#231e36", D: "#2b2740" },
    2
  );
  buildStaticSprite(
    scene,
    "altar_on",
    [
      "....................",
      "....PPPPPPPPPPPP....",
      "...PSSSSSSSSSSSSP...",
      "...PSCCCCCCCCCCSP...",
      "...PSCGGYYYYBBCSP...",
      "...PSCGGYYYYBBCSP...",
      "...PSCCCCCCCCCCSP...",
      "...PSSSSSSSSSSSSP...",
      "..PPPPPPPPPPPPPPPP..",
      "..PDDDDDDDDDDDDDDP..",
      ".PPPPPPPPPPPPPPPPPP.",
      ".PDDDDDDDDDDDDDDDDP.",
      ".PPPPPPPPPPPPPPPPPP.",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
      "....................",
    ],
    {
      P: "#65588a",
      S: "#a7b1c7",
      C: "#4de3c8",
      G: "#59e385",
      Y: "#f5c542",
      B: "#4da6ff",
      D: "#3a3254",
    },
    2
  );
}

export function registerAnimations(scene: Phaser.Scene): void {
  const anims: Array<{ key: string; texture: string; frameRate: number }> = [
    { key: "indy-walk", texture: "indy", frameRate: 8 },
    { key: "mahala-idle", texture: "mahala", frameRate: 3 },
    { key: "cat-ikki-idle", texture: "cat_ikki", frameRate: 4 },
    { key: "cat-jinora-idle", texture: "cat_jinora", frameRate: 4 },
    { key: "cat-meelo-idle", texture: "cat_meelo", frameRate: 4 },
    { key: "cat-pantalones-idle", texture: "cat_pantalones", frameRate: 4 },
    { key: "slime-hop", texture: "slime", frameRate: 5 },
    { key: "giant-slime-hop", texture: "giant_slime", frameRate: 4 },
    { key: "bat-fly", texture: "bat", frameRate: 8 },
    { key: "troll-walk", texture: "troll", frameRate: 5 },
    { key: "thorn-idle", texture: "thorn_spirit", frameRate: 3 },
    { key: "armor-walk", texture: "rune_armor", frameRate: 6 },
    { key: "skull-float", texture: "rune_skull", frameRate: 5 },
    { key: "golem-walk", texture: "ancient_golem", frameRate: 4 },
    { key: "fire-burn", texture: "campfire", frameRate: 6 },
    { key: "torch-burn", texture: "torch", frameRate: 7 },
  ];

  for (const cfg of anims) {
    if (!scene.anims.exists(cfg.key)) {
      scene.anims.create({
        key: cfg.key,
        frames: scene.anims.generateFrameNumbers(cfg.texture, { start: 0, end: 1 }),
        frameRate: cfg.frameRate,
        repeat: -1,
      });
    }
  }
}
