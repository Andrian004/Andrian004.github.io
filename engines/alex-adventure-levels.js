/*
 * ALEX ADVENTURE // TRAP.EXE
 * Handcrafted level data. Everything here is original: no Trap Adventure 2
 * layouts, names, or assets are reused.
 *
 * Coordinates are in a fixed 960x540 view. The ground surface is y=470.
 * Platform / hazard / object rectangles are plain AABBs so the engine stays
 * small and deterministic.
 */
(function () {
  "use strict";

  function plat(x, y, w, h, type, extra) {
    return Object.assign(
      { x: x, y: y, w: w, h: h, type: type || "solid" },
      extra || {},
    );
  }

  function hazard(x, y, w, h, kind, extra) {
    return Object.assign(
      { x: x, y: y, w: w, h: h, kind: kind || "spike" },
      extra || {},
    );
  }

  function coin(x, y, fake) {
    return { x: x, y: y, fake: !!fake };
  }

  function cp(x, y, fake) {
    return { x: x, y: y, fake: !!fake };
  }

  function exit(x, y, fake, label) {
    return { x: x, y: y, w: 46, h: 54, fake: !!fake, label: label || "EXIT" };
  }

  function sign(x, y, text) {
    return { x: x, y: y, text: text };
  }

  function ground(x, w) {
    return plat(x, 470, w, 70, "solid");
  }

  function sink(x, w) {
    return plat(x, 470, w, 70, "sink", {
      delay: 0.12,
      sinkSpeed: 360,
      restore: 4,
    });
  }

  var levels = [
    // ------------------------------------------------------------------
    // 1. THE BEGINNING
    // ------------------------------------------------------------------
    {
      id: "the-beginning",
      name: "THE BEGINNING",
      tagline: "A perfectly normal platformer.",
      width: 2480,
      spawn: { x: 70, y: 424 },
      palette: {
        sky: "#070b16",
        accent: "#38f9d7",
        accent2: "#a855f7",
        danger: "#ff4d6d",
      },
      platforms: [
        ground(0, 680),
        sink(680, 80),
        ground(760, 140),
        ground(980, 620),
        ground(1700, 780),
        plat(640, 360, 150, 16, "crumble", { delay: 0.35, restore: 3 }),
        plat(860, 292, 120, 16, "solid"),
        plat(2060, 380, 110, 16, "solid"),
      ],
      hazards: [
        hazard(1500, 448, 60, 22, "spike"),
        hazard(1240, 448, 70, 22, "pop", { triggerX: 1140, delay: 0.06 }),
        hazard(1900, 448, 60, 22, "spike"),
      ],
      coins: [
        coin(300, 424),
        coin(470, 424),
        coin(700, 320),
        coin(900, 252),
        coin(1080, 424),
        coin(1330, 380),
        coin(2080, 340),
        coin(2220, 424),
      ],
      checkpoints: [cp(1040, 470)],
      exits: [exit(2290, 416)],
      signs: [
        sign(140, 430, "ARROWS / A D  MOVE   SPACE  JUMP"),
        sign(590, 320, "THE FLOOR IS A SUGGESTION."),
        sign(1190, 430, "THE FLOOR LOVES YOU."),
      ],
      zones: [],
      theme: "cyan",
    },

    // ------------------------------------------------------------------
    // 2. TRUST ISSUES
    // ------------------------------------------------------------------
    {
      id: "trust-issues",
      name: "TRUST ISSUES",
      tagline: "Everything is fine. Probably.",
      width: 2880,
      spawn: { x: 70, y: 424 },
      palette: {
        sky: "#0a0714",
        accent: "#38f9d7",
        accent2: "#a855f7",
        danger: "#ff4d6d",
      },
      platforms: [
        ground(0, 700),
        ground(920, 300),
        ground(1280, 540),
        ground(1900, 980),
        plat(690, 390, 90, 16, "solid"),
        plat(810, 322, 90, 16, "solid"),
        plat(730, 432, 160, 14, "fake"),
        plat(2300, 372, 120, 16, "solid"),
      ],
      hazards: [
        hazard(340, 448, 60, 22, "slide", {
          triggerX: 280,
          slideX: 60,
          speed: 480,
        }),
        hazard(1320, 448, 70, 22, "spike"),
        hazard(1600, 448, 50, 22, "spike"),
        hazard(2180, 448, 64, 22, "pop", { triggerX: 2080, delay: 0.06 }),
        hazard(1460, 18, 74, 110, "drop", {
          triggerX: 1400,
          delay: 0.34,
          fallSpeed: 760,
        }),
        hazard(2050, 300, 38, 38, "saw", {
          moveY: 130,
          duration: 2.4,
          phase: 0,
          chaseTriggerX: 2100,
          chaseSpeed: 200,
          chaseMaxX: 2320,
          chaseMinY: 170,
          chaseMaxY: 430,
        }),
        hazard(2450, 448, 80, 22, "spike"),
      ],
      coins: [
        coin(260, 424),
        coin(640, 424),
        coin(760, 400),
        coin(820, 400),
        coin(830, 282),
        coin(1010, 424),
        coin(1420, 380),
        coin(2200, 400, true),
        coin(2320, 332),
        coin(2600, 424),
      ],
      checkpoints: [cp(960, 470), cp(1700, 470, true), cp(1960, 470)],
      exits: [exit(2690, 416)],
      signs: [
        sign(150, 430, "TUTORIAL IS OVER. TRUST NOTHING."),
        sign(620, 430, "SHORTCUT AHEAD ->"),
        sign(1640, 430, "CHECKPOINT AHEAD. TOTALLY REAL."),
        sign(2240, 430, "THE FINISH LINE EXISTS."),
      ],
      zones: [],
      theme: "violet",
    },
    // ------------------------------------------------------------------
    // 3. NO ESCAPE
    // ------------------------------------------------------------------
    {
      id: "no-escape",
      name: "NO ESCAPE",
      tagline: "You cannot see what you cannot dodge.",
      width: 3080,
      spawn: { x: 70, y: 424 },
      palette: {
        sky: "#05080f",
        accent: "#38f9d7",
        accent2: "#a855f7",
        danger: "#ff4d6d",
      },
      platforms: [
        ground(0, 700),
        sink(700, 80),
        ground(780, 70),
        ground(950, 450),
        ground(1450, 450),
        ground(2200, 880),
        ground(2760, 320),
        plat(950, 370, 22, 100, "invisible"),
        plat(1900, 400, 110, 16, "moving", {
          ax: 1900,
          ay: 400,
          bx: 2030,
          by: 400,
          duration: 3,
          phase: 0,
        }),
        plat(2520, 430, 100, 16, "crumble", { delay: 0.2, restore: 3 }),
        plat(2650, 372, 100, 16, "crumble", { delay: 0.2, restore: 3 }),
        plat(2400, 350, 110, 16, "solid"),
      ],
      hazards: [
        hazard(520, 448, 70, 22, "pop", { triggerX: 470, delay: 0.06 }),
        hazard(1180, 448, 60, 22, "spike"),
        hazard(1600, 448, 70, 22, "pop", { triggerX: 1550, delay: 0.06 }),
        hazard(1740, 448, 60, 22, "slide", {
          triggerX: 1680,
          slideX: 50,
          speed: 460,
        }),
        hazard(2380, 18, 70, 100, "drop", {
          triggerX: 2330,
          delay: 0.34,
          fallSpeed: 820,
        }),
        hazard(2680, 448, 50, 22, "spike"),
        hazard(2100, 250, 34, 34, "saw", {
          moveX: 80,
          duration: 2.8,
          phase: 1.4,
        }),
      ],
      coins: [
        coin(260, 424),
        coin(520, 424),
        coin(760, 424),
        coin(1040, 310),
        coin(1360, 380),
        coin(1660, 424),
        coin(1960, 350),
        coin(2420, 310),
        coin(2550, 390),
        coin(2680, 332),
        coin(2880, 424),
      ],
      checkpoints: [cp(1060, 470), cp(1660, 470, true), cp(2820, 470)],
      exits: [exit(2950, 416)],
      signs: [
        sign(140, 430, "STAY CLOSE TO THE LIGHT."),
        sign(940, 430, "WALL? WHAT WALL?"),
        sign(1440, 430, "DARKNESS AHEAD. GOOD LUCK."),
        sign(2250, 430, "FLOOR INTEGRITY: 12%"),
      ],
      zones: [{ x: 1450, w: 750, type: "dark" }],
      theme: "dark",
    },
    // ------------------------------------------------------------------
    // 4. PURE CHAOS
    // ------------------------------------------------------------------
    {
      id: "pure-chaos",
      name: "PURE CHAOS",
      tagline: "Gravity is a social construct.",
      width: 3480,
      spawn: { x: 70, y: 424 },
      palette: {
        sky: "#0c0616",
        accent: "#38f9d7",
        accent2: "#ff4d6d",
        danger: "#ff4d6d",
      },
      platforms: [
        ground(0, 780),
        sink(780, 80),
        ground(860, 20),
        ground(1500, 600),
        ground(2200, 1280),
        plat(900, 0, 600, 50, "solid"),
        plat(1800, 350, 110, 16, "solid"),
        plat(2500, 470, 30, 170, "moving", {
          ax: 2500,
          ay: 300,
          bx: 2500,
          by: 520,
          duration: 2.2,
          phase: 0,
        }),
        plat(3000, 360, 120, 16, "solid"),
      ],
      hazards: [
        hazard(1120, 50, 70, 22, "spike"),
        hazard(1320, 50, 70, 22, "spike"),
        hazard(560, 448, 60, 22, "slide", {
          triggerX: 480,
          slideX: 60,
          speed: 460,
        }),
        hazard(1600, 448, 60, 22, "spike"),
        hazard(1700, 300, 38, 38, "saw", {
          moveY: 90,
          duration: 2.2,
          phase: 0.4,
          chaseTriggerX: 1760,
          chaseSpeed: 200,
          chaseMaxX: 2050,
          chaseMinY: 180,
          chaseMaxY: 430,
        }),
        hazard(1960, 448, 70, 22, "pop", { triggerX: 1860, delay: 0.06 }),
        hazard(2350, 448, 60, 22, "spike"),
        hazard(2700, 310, 40, 40, "saw", {
          moveX: 120,
          duration: 2.2,
          phase: 0.6,
        }),
        hazard(2920, 448, 70, 22, "pop", { triggerX: 2820, delay: 0.06 }),
        hazard(3120, 448, 70, 22, "spike"),
      ],
      coins: [
        coin(260, 424),
        coin(560, 424),
        coin(820, 424),
        coin(980, 420),
        coin(1220, 380, true),
        coin(1700, 424),
        coin(1840, 310),
        coin(2280, 424),
        coin(2600, 420),
        coin(3040, 320),
        coin(3220, 424),
      ],
      checkpoints: [cp(1750, 470), cp(2750, 470)],
      exits: [exit(3350, 416)],
      signs: [
        sign(140, 430, "SPEED IS SAFETY. SOMETIMES."),
        sign(780, 430, "GRAVITY: TEMPORARILY OUT OF OFFICE"),
        sign(2180, 430, "TURBO ZONE ->"),
        sign(2440, 430, "WAIT FOR THE DOOR."),
      ],
      zones: [
        { x: 880, w: 620, type: "gravity" },
        { x: 2280, w: 320, type: "speed", value: 1.7 },
      ],
      theme: "chaos",
    },

    // ------------------------------------------------------------------
    // 5. THE FINAL LIE
    // ------------------------------------------------------------------
    {
      id: "the-final-lie",
      name: "THE FINAL LIE",
      tagline: "THE EXIT IS A LIE.",
      width: 4320,
      spawn: { x: 70, y: 424 },
      secretSpawn: { x: 3300, y: 424 },
      palette: {
        sky: "#08050f",
        accent: "#38f9d7",
        accent2: "#ff4d6d",
        danger: "#ff4d6d",
      },
      platforms: [
        ground(0, 600),
        ground(680, 520),
        ground(1300, 320),
        sink(1620, 80),
        ground(1700, 200),
        ground(2000, 1100),
        ground(3250, 1070),
        plat(1215, 430, 90, 16, "crumble", { delay: 0.28, restore: 4 }),
        plat(1900, 390, 110, 16, "moving", {
          ax: 1900,
          ay: 390,
          bx: 1980,
          by: 390,
          duration: 2.6,
          phase: 0,
        }),
        plat(2250, 360, 100, 16, "solid"),
        plat(3120, 0, 30, 540, "invisible", { secretLock: true }),
        plat(3420, 340, 100, 16, "crumble", { delay: 0.3, restore: 4 }),
        plat(3900, 380, 110, 16, "solid"),
      ],
      hazards: [
        hazard(900, 448, 70, 22, "pop", { triggerX: 800, delay: 0.06 }),
        hazard(1100, 448, 60, 22, "spike"),
        hazard(1500, 18, 70, 110, "drop", {
          triggerX: 1450,
          delay: 0.34,
          fallSpeed: 800,
        }),
        hazard(1750, 448, 60, 22, "spike"),
        hazard(2100, 448, 70, 22, "spike"),
        hazard(2400, 448, 60, 22, "pop", { triggerX: 2300, delay: 0.06 }),
        hazard(2200, 448, 60, 22, "slide", {
          triggerX: 2140,
          slideX: 50,
          speed: 460,
        }),
        hazard(3440, 300, 36, 36, "saw", {
          moveY: 90,
          duration: 2.2,
          phase: 0,
          chaseTriggerX: 3500,
          chaseSpeed: 200,
          chaseMaxX: 3720,
          chaseMinY: 180,
          chaseMaxY: 430,
        }),
        hazard(2650, 448, 60, 22, "spike"),
        hazard(2800, 448, 70, 22, "spike"),
        hazard(3600, 448, 70, 22, "pop", { triggerX: 3500, delay: 0.06 }),
        hazard(3800, 18, 70, 110, "drop", {
          triggerX: 3750,
          delay: 0.34,
          fallSpeed: 860,
        }),
        hazard(3980, 448, 60, 22, "spike"),
      ],
      coins: [
        coin(260, 424),
        coin(480, 424),
        coin(820, 424),
        coin(1240, 390),
        coin(1540, 424),
        coin(2310, 320),
        coin(2500, 424),
        coin(2850, 400, true),
        coin(3340, 424),
        coin(3450, 300),
        coin(3700, 424),
        coin(3960, 340),
      ],
      checkpoints: [
        cp(1030, 470),
        cp(2050, 470),
        cp(2500, 470, true),
        cp(3350, 470),
      ],
      exits: [
        exit(3000, 416, true, "EXIT"),
        exit(4180, 416, false, "REAL EXIT"),
      ],
      signs: [
        sign(140, 430, "FINAL SECTOR. NO MORE TRAPS. PROMISE."),
        sign(650, 430, "ALMOST THERE."),
        sign(1450, 430, "THE EXIT IS REAL."),
        sign(2950, 430, "EXIT ->"),
        sign(3380, 430, "YOU WERE WARNED."),
      ],
      zones: [{ x: 3250, w: 1070, type: "dark" }],
      theme: "final",
    },
  ];

  window.AlexAdventureLevels = {
    version: 1,
    levels: levels,
  };
})();
