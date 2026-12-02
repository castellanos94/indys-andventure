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

  // Cat Advisor placeholder (16x16 @2x = 32x32) — easy to swap with real cat pixel art later
  const catPalette: Palette = {
    O: "#f29d38", // orange fur
    D: "#c7741e", // stripes
    W: "#fff3de", // belly/muzzle
    E: "#1e241c", // eyes
    P: "#f28599", // nose/ears
    C: "#5cd6a5", // collar
  };
  const catFrame0 = [
    "................",
    "...OO......OO...",
    "..OPPO....OPPO..",
    "..OOOOOOOOOOOO..",
    "..OODDOOOODDOO..",
    "..OOEOOOOOEOOO..",
    "..OOOWWPPWWOOO..",
    "...OOOOOOOOOO...",
    "....CCCCCCCC....",
    "...OOOWWWWOOO...",
    "..OOOOWWWWOOOO..",
    "..OOOOOOOOOOOOO.",
    "...OO..OO..OO.O.",
    "...WW..WW..WW.O.",
    "................",
    "................",
  ];
  const catFrame1 = [
    "................",
    "...OO......OO...",
    "..OPPO....OPPO..",
    "..OOOOOOOOOOOO..",
    "..OODDOOOODDOO..",
    "..OOEEOOOOEEOO..",
    "..OOOWWPPWWOOO..",
    "...OOOOOOOOOO...",
    "....CCCCCCCC....",
    "...OOOWWWWOOO...",
    "..OOOOWWWWOOOO..",
    "..OOOOOOOOOOOO..",
    "...OO..OO..OO.OO",
    "...WW..WW..WW...",
    "................",
    "................",
  ];
  buildSpritesheet(scene, "cat_guide", 16, 16, [catFrame0, catFrame1], catPalette, 2);

  // Cat Portrait (larger scale @4x for DialogueBox)
  buildStaticSprite(scene, "cat_portrait", catFrame0, catPalette, 3);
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
  buildStaticSprite(scene, "heart_full", heartFull, { R: "#e83b4b" }, 2);
  buildStaticSprite(scene, "heart_empty", heartEmpty, { D: "#4c4f66" }, 2);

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
}

export function registerAnimations(scene: Phaser.Scene): void {
  const anims: Array<{ key: string; texture: string; frameRate: number }> = [
    { key: "indy-walk", texture: "indy", frameRate: 8 },
    { key: "mahala-idle", texture: "mahala", frameRate: 3 },
    { key: "cat-idle", texture: "cat_guide", frameRate: 4 },
    { key: "slime-hop", texture: "slime", frameRate: 5 },
    { key: "troll-walk", texture: "troll", frameRate: 5 },
    { key: "fire-burn", texture: "campfire", frameRate: 6 },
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
