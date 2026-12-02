// Aliases
var Container = PIXI.Container,
    autoDetectRenderer = PIXI.autoDetectRenderer,
    loader = PIXI.loader,
    resources = PIXI.loader.resources,
    Sprite = PIXI.Sprite,
    Text = PIXI.Text,
    Graphics = PIXI.Graphics;

// Create a Pixi stage and renderer and mount it in #game-container
// Use CanvasRenderer on file:// so local PNG sprites are not blocked by WebGL CORS rules
var isFileProtocol = window.location.protocol === "file:";
var stage = new Container(),
    renderer = isFileProtocol
      ? new PIXI.CanvasRenderer(512, 512)
      : autoDetectRenderer(512, 512);

var b = new Bump(PIXI);
var c = new Charm(PIXI);

var containerEl = document.getElementById("game-container") || document.body;
containerEl.appendChild(renderer.view);

// Inline frame definitions used as fallback when opened directly via file://
var FALLBACK_ATLASES = {
  level1: {
    image: "images/indyAdventure.png",
    frames: {
      "blob.png": { x: 28, y: 0, w: 32, h: 24 },
      "door.png": { x: 60, y: 0, w: 32, h: 32 },
      "dungeon.png": { x: 0, y: 52, w: 512, h: 512 },
      "explorerFin.png": { x: 92, y: 0, w: 36, h: 52 },
      "treasure.png": { x: 0, y: 0, w: 28, h: 24 }
    }
  },
  level2: {
    image: "images/sceneTwo.png",
    frames: {
      "explorerFin.png": { x: 62, y: 0, w: 36, h: 52 },
      "explorerShe.png": { x: 28, y: 0, w: 34, h: 52 },
      "sceneTwo.png": { x: 0, y: 90, w: 512, h: 512 },
      "treasure.png": { x: 0, y: 0, w: 28, h: 24 },
      "troll_1.png": { x: 98, y: 0, w: 72, h: 90 }
    }
  }
};

var atlasCache = {
  level1: null,
  level2: null
};

if (isFileProtocol) {
  loadAtlasesFromImages(function() {
    setup();
  });
} else {
  // Load sounds and both texture atlases via XHR when served over HTTP
  sounds.load([
    "sounds/overworld_L.ogg"
  ]);
  sounds.whenLoaded = setupSound;

  loader
    .add("images/indyAdventure.json")
    .add("images/sceneTwo.json")
    .load(function() {
      atlasCache.level1 = resources["images/indyAdventure.json"].textures;
      atlasCache.level2 = resources["images/sceneTwo.json"].textures;
      setup();
    });
}

function loadSingleAtlasFromImage(spec, callback) {
  var img = new Image();
  img.onload = function() {
    var baseTexture = new PIXI.BaseTexture(img);
    var textures = {};
    Object.keys(spec.frames).forEach(function(key) {
      var f = spec.frames[key];
      textures[key] = new PIXI.Texture(
        baseTexture,
        new PIXI.Rectangle(f.x, f.y, f.w, f.h)
      );
    });
    callback(textures);
  };
  img.src = spec.image;
}

function loadAtlasesFromImages(callback) {
  loadSingleAtlasFromImage(FALLBACK_ATLASES.level1, function(tex1) {
    atlasCache.level1 = tex1;
    loadSingleAtlasFromImage(FALLBACK_ATLASES.level2, function(tex2) {
      atlasCache.level2 = tex2;
      callback();
    });
  });
}

// Shared game state
var state,
    explorer,
    treasure,
    blobs = [],
    trolls = [],
    explorerShe,
    dungeon,
    door,
    healthBar,
    hudLevelText,
    hudHintText,
    gameScene,
    overlayScene,
    overlayTitle,
    overlaySubtitle,
    overlayButton,
    overlayButtonText,
    overlaySecondaryButton,
    pausedReturnState = null,
    id,
    hasTreasure = false,
    invulnerableTimer = 0,
    transitionTimer = 0,
    currentLevel = 1,
    loopStarted = false,
    lastFrameTime = 0,
    frameAccumulator = 0;

// Audio state (lower default volume so music and SFX are comfortable)
var masterVolume = 0.25,
    musicBaseVolume = 0.6,
    music = null,
    musicPausedByUser = false;

// Movement keys state
var keys = {
  left: null,
  up: null,
  right: null,
  down: null
};

function setup() {
  gameScene = new Container();
  stage.addChild(gameScene);

  createOverlay();
  initControls();
  initAudioControls();

  // Initialize audio: HTMLAudio on file:// (avoids XHR CORS), WebAudio buffer on HTTP
  if (isFileProtocol) {
    setupHtmlAudioMusic();
  } else {
    var loadedMusic = sounds["sounds/overworld_L.ogg"];
    if (!music && loadedMusic && loadedMusic.buffer) {
      setupSound();
    }
  }

  // Build level 1 in background and show start screen
  buildLevel1();
  showStartScreen();

  if (!loopStarted) {
    loopStarted = true;
    gameLoop();
  }
}

function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);

  if (!lastFrameTime) {
    lastFrameTime = timestamp || performance.now();
  }
  var now = timestamp || performance.now();
  var elapsed = Math.min(now - lastFrameTime, 100);
  lastFrameTime = now;
  frameAccumulator += elapsed;

  var stepMs = 1000 / 60;
  while (frameAccumulator >= stepMs) {
    if (state) {
      state();
    }
    c.update();
    frameAccumulator -= stepMs;
  }

  renderer.render(stage);
}

function clearGameScene() {
  while (gameScene.children.length > 0) {
    gameScene.removeChildAt(0);
  }
  blobs = [];
  trolls = [];
  invulnerableTimer = 0;
}

function createHealthBar() {
  healthBar = new Container();
  healthBar.position.set(stage.width - 148, 10);
  gameScene.addChild(healthBar);

  var innerBar = new Graphics();
  innerBar.beginFill(0x000000, 0.75);
  innerBar.drawRect(0, 0, 128, 10);
  innerBar.endFill();
  healthBar.addChild(innerBar);

  var outerBar = new Graphics();
  outerBar.beginFill(0xFF2000);
  outerBar.drawRect(0, 0, 128, 10);
  outerBar.endFill();
  healthBar.addChild(outerBar);

  healthBar.outer = outerBar;
}

function createHud(levelNumber, hintMessage) {
  var hudBg = new Graphics();
  hudBg.beginFill(0x000000, 0.55);
  hudBg.drawRect(0, 0, 512, 24);
  hudBg.endFill();
  gameScene.addChild(hudBg);

  hudLevelText = new Text("Level " + levelNumber + " / 2", {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 13,
    fontWeight: "bold",
    fill: "#f5d76e"
  });
  hudLevelText.position.set(12, 4);
  gameScene.addChild(hudLevelText);

  hudHintText = new Text(hintMessage, {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 12,
    fill: "#ffffff"
  });
  hudHintText.position.set(105, 5);
  gameScene.addChild(hudHintText);

  createHealthBar();
  healthBar.position.set(stage.width - 144, 7);
}

function buildLevel1() {
  clearGameScene();
  currentLevel = 1;
  hasTreasure = false;

  id = atlasCache.level1;

  dungeon = new Sprite(id["dungeon.png"]);
  gameScene.addChild(dungeon);

  door = new Sprite(id["door.png"]);
  door.position.set(32, 24);
  gameScene.addChild(door);

  explorer = new Sprite(id["explorerFin.png"]);
  explorer.x = 68;
  explorer.y = 256 - explorer.height / 2;
  explorer.vx = 0;
  explorer.vy = 0;
  gameScene.addChild(explorer);

  treasure = new Sprite(id["treasure.png"]);
  treasure.x = 512 - treasure.width - 48;
  treasure.y = 256 - treasure.height / 2;
  gameScene.addChild(treasure);

  var numberOfBlobs = 7,
      spacing = 48,
      xOffset = 150,
      speed = 2,
      direction = 1;

  for (var i = 0; i < numberOfBlobs; i++) {
    var blob = new Sprite(id["blob.png"]);
    blob.x = spacing * i + xOffset;
    blob.y = randomInt(32, 480 - blob.height);
    blob.vy = speed * direction;
    direction *= -1;
    blobs.push(blob);
    gameScene.addChild(blob);
  }

  createHud(1, "Find the treasure!");
  updateExplorerVelocity();
}

function buildLevel2() {
  clearGameScene();
  currentLevel = 2;
  hasTreasure = true;

  id = atlasCache.level2;

  dungeon = new Sprite(id["sceneTwo.png"]);
  gameScene.addChild(dungeon);

  explorer = new Sprite(id["explorerFin.png"]);
  explorer.x = 50;
  explorer.y = 480 - explorer.height;
  explorer.vx = 0;
  explorer.vy = 0;
  gameScene.addChild(explorer);

  treasure = new Sprite(id["treasure.png"]);
  treasure.x = explorer.x + 8;
  treasure.y = explorer.y + 20;
  gameScene.addChild(treasure);

  explorerShe = new Sprite(id["explorerShe.png"]);
  explorerShe.x = 512 - explorerShe.width - 48;
  explorerShe.y = 100;
  gameScene.addChild(explorerShe);

  var numberOfTrolls = 4,
      spacing = 68,
      yOffset = 115,
      speed = 2,
      direction = 1;

  for (var i = 0; i < numberOfTrolls; i++) {
    var troll = new Sprite(id["troll_1.png"]);
    troll.x = randomInt(130, 460 - troll.width);
    troll.y = spacing * i + yOffset;
    troll.vx = speed * direction;
    direction *= -1;
    trolls.push(troll);
    gameScene.addChild(troll);
  }

  createHud(2, "Deliver the treasure to your partner!");
  updateExplorerVelocity();
}

function createOverlay() {
  overlayScene = new Container();
  overlayScene.visible = false;
  stage.addChild(overlayScene);

  var backdrop = new Graphics();
  backdrop.beginFill(0x0b0b12, 0.78);
  backdrop.drawRect(0, 0, 512, 512);
  backdrop.endFill();
  overlayScene.addChild(backdrop);

  overlayTitle = new Text("Indy's Adventure", {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 44,
    fontWeight: "bold",
    fill: "#f5d76e",
    align: "center"
  });
  overlayTitle.anchor.set(0.5);
  overlayTitle.position.set(256, 185);
  overlayScene.addChild(overlayTitle);

  overlaySubtitle = new Text("", {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 18,
    fill: "#eaeaf2",
    align: "center",
    wordWrap: true,
    wordWrapWidth: 420
  });
  overlaySubtitle.anchor.set(0.5);
  overlaySubtitle.position.set(256, 245);
  overlayScene.addChild(overlaySubtitle);

  overlayButton = new Container();
  overlayButton.position.set(176, 295);
  overlayButton.interactive = true;
  overlayButton.buttonMode = true;

  var btnBg = new Graphics();
  btnBg.beginFill(0xf5b942);
  btnBg.drawRoundedRect(0, 0, 160, 44, 8);
  btnBg.endFill();
  overlayButton.addChild(btnBg);

  overlayButtonText = new Text("Start Game", {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 18,
    fontWeight: "bold",
    fill: "#14141c"
  });
  overlayButtonText.anchor.set(0.5);
  overlayButtonText.position.set(80, 22);
  overlayButton.addChild(overlayButtonText);

  overlayButton.on("pointertap", handlePrimaryAction);
  overlayScene.addChild(overlayButton);

  overlaySecondaryButton = new Container();
  overlaySecondaryButton.position.set(176, 352);
  overlaySecondaryButton.interactive = true;
  overlaySecondaryButton.buttonMode = true;
  overlaySecondaryButton.visible = false;

  var secBg = new Graphics();
  secBg.beginFill(0x2c2c3e);
  secBg.lineStyle(1, 0x565678);
  secBg.drawRoundedRect(0, 0, 160, 38, 8);
  secBg.endFill();
  overlaySecondaryButton.addChild(secBg);

  var secText = new Text("Restart (R)", {
    fontFamily: "Trebuchet MS, Arial, sans-serif",
    fontSize: 15,
    fontWeight: "bold",
    fill: "#eaeaf2"
  });
  secText.anchor.set(0.5);
  secText.position.set(80, 19);
  overlaySecondaryButton.addChild(secText);

  overlaySecondaryButton.on("pointertap", restartGame);
  overlayScene.addChild(overlaySecondaryButton);
}

function showStartScreen() {
  overlayTitle.text = "Indy's Adventure";
  overlaySubtitle.text = "Grab the treasure and reach the exit!";
  overlayButtonText.text = "Play";
  overlayButton.visible = true;
  overlaySecondaryButton.visible = false;
  overlayScene.visible = true;
  state = startState;
}

function showPauseScreen() {
  if (state !== play && state !== play2) return;
  pausedReturnState = state;
  overlayTitle.text = "Paused";
  overlaySubtitle.text = "Press Enter / Space to resume or R to restart";
  overlayButtonText.text = "Resume";
  overlayButton.visible = true;
  overlaySecondaryButton.visible = true;
  overlayScene.visible = true;
  state = pausedState;
}

function resumeFromPause() {
  if (state !== pausedState || !pausedReturnState) return;
  overlayScene.visible = false;
  overlaySecondaryButton.visible = false;
  state = pausedReturnState;
  pausedReturnState = null;
}

function showLevelTransition() {
  overlayTitle.text = "Level 2!";
  overlaySubtitle.text = "Watch out for the trolls...";
  overlayButton.visible = false;
  overlaySecondaryButton.visible = false;
  overlayScene.visible = true;
  transitionTimer = 75;
  state = transitionState;
}

function showEndScreen(won) {
  overlayTitle.text = won ? "You Won!" : "You Lost!";
  overlaySubtitle.text = won
    ? "You delivered the treasure safely!"
    : "Indy ran out of health.";
  overlayButtonText.text = "Play Again";
  overlayButton.visible = true;
  overlaySecondaryButton.visible = false;
  overlayScene.visible = true;
  state = endState;
}

function restartGame() {
  resumeAudioContext();
  pausedReturnState = null;
  overlayScene.visible = false;
  overlaySecondaryButton.visible = false;
  buildLevel1();
  state = play;
  startMusicIfAllowed();
}

function handlePrimaryAction() {
  resumeAudioContext();

  if (state === startState || state === endState) {
    restartGame();
  } else if (state === transitionState) {
    startLevel2();
  } else if (state === pausedState) {
    resumeFromPause();
  } else if (state === play || state === play2) {
    showPauseScreen();
  }
}

function startLevel2() {
  overlayScene.visible = false;
  overlaySecondaryButton.visible = false;
  buildLevel2();
  state = play2;
}

function startState() {}
function pausedState() {}
function endState() {}

function transitionState() {
  transitionTimer -= 1;
  if (transitionTimer <= 0) {
    startLevel2();
  }
}

function applyDamage(bounds) {
  if (invulnerableTimer > 0) return;

  healthBar.outer.width = Math.max(0, healthBar.outer.width - 16);
  invulnerableTimer = 45;

  if (hasTreasure) {
    treasure.x = explorer.x + 38;
    treasure.y = explorer.y + 10;
    b.contain(treasure, bounds);
    hasTreasure = false;
    if (currentLevel === 1) {
      hudHintText.text = "Find the treasure!";
    } else {
      hudHintText.text = "Recover the treasure!";
    }
  }

  explosionSound();
}

function updateInvulnerability() {
  if (invulnerableTimer > 0) {
    invulnerableTimer -= 1;
    explorer.alpha = invulnerableTimer % 6 < 3 ? 0.35 : 1;
  } else {
    explorer.alpha = 1;
  }
}

function play() {
  explorer.x += explorer.vx;
  explorer.y += explorer.vy;

  var bounds = {x: 28, y: 28, width: 488, height: 480};
  b.contain(explorer, bounds);

  var explorerHit = false;

  blobs.forEach(function(blob) {
    blob.y += blob.vy;

    var blobHitsWall = b.contain(blob, bounds);
    if (blobHitsWall) {
      if (blobHitsWall.has("top") || blobHitsWall.has("bottom")) {
        blob.vy *= -1;
      }
    }

    if (b.hitTestRectangle(explorer, blob)) {
      explorerHit = true;
    }
  });

  if (explorerHit) {
    applyDamage(bounds);
  }
  updateInvulnerability();

  if (b.hitTestRectangle(explorer, treasure)) {
    if (!hasTreasure) {
      hasTreasure = true;
      hudHintText.text = "Carry it to the door!";
      pickupSound();
    }
    treasure.x = explorer.x + 8;
    treasure.y = explorer.y + 20;
  }

  if (healthBar.outer.width <= 0) {
    showEndScreen(false);
    return;
  }

  if (hasTreasure && (b.hitTestRectangle(treasure, door) || b.hitTestRectangle(explorer, door))) {
    bonusSound();
    showLevelTransition();
  }
}

function play2() {
  explorer.x += explorer.vx;
  explorer.y += explorer.vy;

  var bounds = {x: 10, y: 90, width: 488, height: 480};
  b.contain(explorer, bounds);

  var explorerHit = false;

  trolls.forEach(function(troll) {
    troll.x += troll.vx;

    var trollHitsWall = b.contain(troll, bounds);
    if (trollHitsWall) {
      if (trollHitsWall.has("right") || trollHitsWall.has("left")) {
        troll.vx *= -1;
      }
    }

    if (b.hitTestRectangle(explorer, troll)) {
      explorerHit = true;
    }
  });

  if (explorerHit) {
    applyDamage(bounds);
  }
  updateInvulnerability();

  if (b.hitTestRectangle(explorer, treasure)) {
    if (!hasTreasure) {
      hasTreasure = true;
      hudHintText.text = "Deliver the treasure to your partner!";
      pickupSound();
    }
    treasure.x = explorer.x + 8;
    treasure.y = explorer.y + 20;
  }

  if (healthBar.outer.width <= 0) {
    showEndScreen(false);
    return;
  }

  if (hasTreasure && (b.hitTestRectangle(treasure, explorerShe) || b.hitTestRectangle(explorer, explorerShe))) {
    bonusSound();
    showEndScreen(true);
  }
}

/* Helper functions */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function keyboard(keyCode) {
  var key = {};
  key.code = keyCode;
  key.isDown = false;
  key.isUp = true;
  key.press = undefined;
  key.release = undefined;

  key.downHandler = function(event) {
    var code = event.keyCode || event.which;
    if (code === key.code) {
      var wasUp = key.isUp;
      key.isDown = true;
      key.isUp = false;
      if (wasUp && key.press) key.press();
      event.preventDefault();
    }
  };

  key.upHandler = function(event) {
    var code = event.keyCode || event.which;
    if (code === key.code) {
      var wasDown = key.isDown;
      key.isDown = false;
      key.isUp = true;
      if (wasDown && key.release) key.release();
      event.preventDefault();
    }
  };

  window.addEventListener("keydown", key.downHandler.bind(key), false);
  window.addEventListener("keyup", key.upHandler.bind(key), false);
  return key;
}

function updateExplorerVelocity() {
  if (!explorer) return;
  var speed = 5;
  var vx = 0;
  var vy = 0;

  if (keys.left && keys.left.isDown) vx -= speed;
  if (keys.right && keys.right.isDown) vx += speed;
  if (keys.up && keys.up.isDown) vy -= speed;
  if (keys.down && keys.down.isDown) vy += speed;

  explorer.vx = vx;
  explorer.vy = vy;
}

function initControls() {
  keys.left = keyboard(37);
  keys.up = keyboard(38);
  keys.right = keyboard(39);
  keys.down = keyboard(40);

  [keys.left, keys.up, keys.right, keys.down].forEach(function(k) {
    k.press = function() {
      resumeAudioContext();
      startMusicIfAllowed();
      updateExplorerVelocity();
    };
    k.release = function() {
      updateExplorerVelocity();
    };
  });

  window.addEventListener("keydown", function(event) {
    if (event.repeat) return;
    var code = event.keyCode || event.which;
    var keyName = event.key;

    if (code === 13 || keyName === "Enter") {
      event.preventDefault();
      handlePrimaryAction();
    } else if (code === 32 || keyName === " " || event.code === "Space") {
      event.preventDefault();
      handlePrimaryAction();
    } else if (code === 27 || keyName === "Escape") {
      event.preventDefault();
      if (state === play || state === play2) {
        showPauseScreen();
      } else if (state === pausedState) {
        resumeFromPause();
      }
    } else if (code === 82 || keyName === "r" || keyName === "R") {
      if (state !== startState) {
        event.preventDefault();
        restartGame();
      }
    }
  }, false);

  window.addEventListener("blur", function() {
    [keys.left, keys.up, keys.right, keys.down].forEach(function(k) {
      if (k) {
        k.isDown = false;
        k.isUp = true;
      }
    });
    updateExplorerVelocity();
  });
}

/* Audio setup and volume controls */

function resumeAudioContext() {
  if (typeof actx !== "undefined" && actx && actx.state === "suspended") {
    actx.resume();
  }
}

function applyMasterVolume() {
  if (music) {
    music.volume = masterVolume * musicBaseVolume;
  }
}

function startMusicIfAllowed() {
  if (music && music.buffer && !music.playing && !musicPausedByUser && masterVolume > 0) {
    music.play();
  }
}

function setupHtmlAudioMusic() {
  var el = new Audio("sounds/overworld_L.ogg");
  el.loop = true;
  music = {
    buffer: true,
    get loop() { return el.loop; },
    set loop(v) { el.loop = v; },
    get volume() { return el.volume; },
    set volume(v) { el.volume = Math.max(0, Math.min(1, v)); },
    get playing() { return !el.paused && !el.ended; },
    pan: 0,
    play: function() {
      var p = el.play();
      if (p && p.catch) p.catch(function() {});
    },
    pause: function() {
      el.pause();
    }
  };
  applyMasterVolume();
}

function setupSound() {
  var loadedMusic = sounds["sounds/overworld_L.ogg"];
  if (!loadedMusic || !loadedMusic.buffer) return;

  music = loadedMusic;
  music.loop = true;
  music.pan = 0;
  applyMasterVolume();

  // Attempt playback if browser already allows it; otherwise user gesture starts it
  if (typeof actx !== "undefined" && actx.state === "running" && !musicPausedByUser && masterVolume > 0 && !music.playing) {
    music.play();
  }
}

function initAudioControls() {
  var p = keyboard(80),
      m = keyboard(77);

  p.press = function() {
    resumeAudioContext();
    musicPausedByUser = false;
    startMusicIfAllowed();
  };

  m.press = function() {
    musicPausedByUser = true;
    if (music && music.playing) {
      music.pause();
    }
  };

  var slider = document.getElementById("volumeSlider");
  var label = document.getElementById("volumeLabel");
  if (slider) {
    slider.value = Math.round(masterVolume * 100);
    if (label) label.textContent = slider.value + "%";

    slider.addEventListener("input", function() {
      resumeAudioContext();
      masterVolume = Number(slider.value) / 100;
      if (label) label.textContent = slider.value + "%";
      applyMasterVolume();
      if (masterVolume === 0 && music && music.playing) {
        music.pause();
      } else if (masterVolume > 0) {
        startMusicIfAllowed();
      }
    });
    slider.addEventListener("change", function() {
      slider.blur();
    });
  }
}

function explosionSound() {
  if (masterVolume <= 0) return;
  soundEffect(
    110,                  // frequency
    0,                    // attack
    0.3,                  // decay (shorter and softer)
    "sawtooth",           // waveform
    0.35 * masterVolume,  // volume scaled cleanly
    0,                    // pan
    0,                    // wait
    60,                   // pitch bend down
    false,
    0,
    25
  );
}

function pickupSound() {
  if (masterVolume <= 0) return;
  soundEffect(659.25, 0, 0.12, "triangle", 0.35 * masterVolume, 0, 0);
}

function bonusSound() {
  if (masterVolume <= 0) return;
  var vol = 0.3 * masterVolume;
  soundEffect(587.33, 0, 0.18, "square", vol, 0, 0);
  soundEffect(880, 0, 0.18, "square", vol, 0, 0.1);
  soundEffect(1174.66, 0, 0.25, "square", vol, 0, 0.2);
}
