/*
 * ALEX ADVENTURE // TRAP.EXE
 * Original troll platformer engine for the terminal portfolio.
 *
 * Public surface (consumed by game.js):
 *   window.AlexAdventureGame = {
 *     ensure(tab), create(tab), render(tab), mount(tab),
 *     handleAction(tab, action, helpers, payload),
 *     handleKey(tab, event, helpers),
 *     updateHud(tab), dispose(tab), start(tab)
 *   }
 *
 * The engine owns its canvas loop and updates DOM in place. It deliberately
 * avoids calling helpers.render() during play so a re-render never destroys
 * the running canvas.
 */
(function () {
  "use strict";

  var VIEW_W = 960;
  var VIEW_H = 540;
  var GROUND_Y = 470;
  var PLAYER_W = 22;
  var PLAYER_H = 32;
  var GRAVITY = 2100;
  var MOVE_SPEED = 265;
  var JUMP_POWER = 760;
  var ACCEL = 2800;
  var FRICTION = 3200;
  var MAX_FALL = 1100;
  var MAX_LEVELS = 10;
  var STORE = "portfolio.alex-adventure.";
  var PROFILE_KEY = STORE + "profile";
  var SETTINGS_KEY = STORE + "settings";

  var ACHIEVEMENTS = [
    { id: "first-blood", name: "FIRST BLOOD", desc: "Die for the first time." },
    {
      id: "trust-no-one",
      name: "TRUST NO ONE",
      desc: "Trigger 12 traps in one run.",
    },
    { id: "survivor", name: "SURVIVOR", desc: "Clear the third sector." },
    {
      id: "speed-demon",
      name: "SPEED DEMON",
      desc: "Finish a run under 10 minutes.",
    },
    {
      id: "unbreakable",
      name: "UNBREAKABLE",
      desc: "Finish with zero deaths.",
    },
  ];

  var DEATH_LINES = [
    "SKILL ISSUE DETECTED.",
    "THE FLOOR WAS LOAD-BEARING.",
    "THAT ONE WAS PERSONAL.",
    "YOU HAVE BEEN OUTPLAYED BY A RECTANGLE.",
    "RESPAWNING. TRY TRUSTING NOTHING.",
    "THIS IS FINE. EVERYTHING IS FINE.",
    "TRAP.EXE SENDS ITS REGARDS.",
  ];

  // ---------------------------------------------------------------- storage
  function readJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function defaultProfile() {
    return {
      bestTime: 0,
      totalDeaths: 0,
      runs: 0,
      bestLevel: 0,
      leaderboard: [],
      achievements: [],
    };
  }

  function loadProfile() {
    var raw = readJson(PROFILE_KEY, null);
    var base = defaultProfile();
    if (!raw || typeof raw !== "object") return base;
    base.bestTime = Number(raw.bestTime) || 0;
    base.totalDeaths = Number(raw.totalDeaths) || 0;
    base.runs = Number(raw.runs) || 0;
    base.bestLevel = Number(raw.bestLevel) || 0;
    base.leaderboard = Array.isArray(raw.leaderboard) ? raw.leaderboard : [];
    base.achievements = Array.isArray(raw.achievements) ? raw.achievements : [];
    return base;
  }

  function saveProfile(profile) {
    writeJson(PROFILE_KEY, profile);
  }

  function loadSettings() {
    var raw = readJson(SETTINGS_KEY, null);
    var prefersReduced = false;
    try {
      prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
    } catch (e) {}
    return {
      muted: !!(raw && raw.muted),
      volume:
        raw && typeof raw.volume === "number"
          ? Math.max(0, Math.min(1, raw.volume))
          : 0.55,
      reducedMotion:
        raw && typeof raw.reducedMotion === "boolean"
          ? raw.reducedMotion
          : prefersReduced,
    };
  }

  function saveSettings(state) {
    writeJson(SETTINGS_KEY, {
      muted: state.muted,
      volume: state.volume,
      reducedMotion: state.reducedMotion,
    });
  }

  function hasAchievement(state, id) {
    return state.profile.achievements.indexOf(id) !== -1;
  }

  function unlock(state, id) {
    if (hasAchievement(state, id)) return false;
    state.profile.achievements.push(id);
    saveProfile(state.profile);
    var meta = ACHIEVEMENTS.filter(function (a) {
      return a.id === id;
    })[0];
    state.toast = {
      text: "ACHIEVEMENT // " + (meta ? meta.name : id.toUpperCase()),
      until: state.clock + 3.4,
      color: "#ffd166",
    };
    if (state.unlockedThisRun.indexOf(id) === -1)
      state.unlockedThisRun.push(id);
    sfx(state, "achievement");
    return true;
  }

  // ------------------------------------------------------------------ utils
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function viewW(state) {
    return state.viewW || VIEW_W;
  }

  function viewH(state) {
    return state.viewH || VIEW_H;
  }

  function maxCameraX(state, level) {
    return Math.max(0, level.width - viewW(state));
  }

  function cameraTarget(state, x) {
    return clamp(x - viewW(state) * 0.4, 0, maxCameraX(state, state.level));
  }

  function overlap(a, b) {
    return (
      a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
    );
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function formatTime(seconds) {
    var s = Math.max(0, Number(seconds) || 0);
    var m = Math.floor(s / 60);
    var rest = s - m * 60;
    return (
      (m < 10 ? "0" : "") + m + ":" + (rest < 10 ? "0" : "") + rest.toFixed(1)
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function levelById(id) {
    var levels =
      (window.AlexAdventureLevels && window.AlexAdventureLevels.levels) || [];
    for (var i = 0; i < levels.length; i++) {
      if (levels[i].id === id) return i;
    }
    return 0;
  }

  // ------------------------------------------------------------------ audio
  function audioCtx(state) {
    if (state.actx) return state.actx;
    try {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) state.actx = new Ctor();
    } catch (e) {
      state.actx = null;
    }
    return state.actx;
  }

  function tone(state, freq, duration, type, gain, delay) {
    if (state.muted || state.volume <= 0) return;
    var ctx = audioCtx(state);
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") ctx.resume();
      var t0 = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var amp = ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t0);
      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, gain || 0.16) * state.volume,
        t0 + 0.012,
      );
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    } catch (e) {}
  }

  function sfx(state, name) {
    if (state.muted) return;
    if (name === "jump") tone(state, 460, 0.09, "square", 0.1);
    else if (name === "land") tone(state, 150, 0.07, "triangle", 0.08);
    else if (name === "coin") {
      tone(state, 980, 0.06, "square", 0.09);
      tone(state, 1420, 0.08, "square", 0.08, 0.055);
    } else if (name === "trap") {
      tone(state, 130, 0.22, "sawtooth", 0.14);
      tone(state, 92, 0.3, "sawtooth", 0.1, 0.06);
    } else if (name === "death") {
      tone(state, 190, 0.18, "sawtooth", 0.14);
      tone(state, 90, 0.4, "square", 0.12, 0.12);
    } else if (name === "respawn") {
      tone(state, 360, 0.08, "triangle", 0.09);
      tone(state, 640, 0.12, "triangle", 0.08, 0.08);
    } else if (name === "checkpoint") {
      tone(state, 660, 0.1, "square", 0.09);
      tone(state, 880, 0.14, "square", 0.09, 0.08);
    } else if (name === "clear") {
      tone(state, 700, 0.1, "triangle", 0.1);
      tone(state, 940, 0.1, "triangle", 0.1, 0.09);
      tone(state, 1240, 0.18, "triangle", 0.1, 0.18);
    } else if (name === "achievement") {
      tone(state, 1040, 0.09, "square", 0.08);
      tone(state, 1560, 0.16, "square", 0.08, 0.09);
    } else if (name === "twist") {
      tone(state, 240, 0.5, "sawtooth", 0.12);
      tone(state, 120, 0.7, "sawtooth", 0.1, 0.2);
    } else if (name === "victory") {
      tone(state, 660, 0.12, "triangle", 0.11);
      tone(state, 880, 0.12, "triangle", 0.11, 0.11);
      tone(state, 1100, 0.12, "triangle", 0.11, 0.22);
      tone(state, 1480, 0.3, "triangle", 0.1, 0.33);
    }
  }

  // ------------------------------------------------------------------ state
  function createState(tab) {
    var settings = loadSettings();
    var state = {
      version: 1,
      tab: tab,
      profile: loadProfile(),
      muted: settings.muted,
      volume: settings.volume,
      reducedMotion: settings.reducedMotion,
      levelIndex: 0,
      level: null,
      status: "start",
      time: 0,
      deaths: 0,
      traps: 0,
      coins: 0,
      checkpoint: { x: 70, y: 424 },
      flags: {
        gravityDir: 1,
        gravityActive: false,
        speedMult: 1,
        twist: false,
        dark: false,
      },
      player: {
        x: 70,
        y: 424,
        w: PLAYER_W,
        h: PLAYER_H,
        vx: 0,
        vy: 0,
        face: 1,
        runPhase: 0,
      },
      cameraX: 0,
      particles: [],
      jumpBuffer: 0,
      coyote: 0,
      groundPlat: null,
      toast: null,
      deathLine: "",
      deadT: 0,
      clearT: 0,
      twistT: 0,
      clock: 0,
      unlockedThisRun: [],
      keys: { left: false, right: false, jump: false },
      shake: 0,
      flash: 0,
      flashColor: "#ff4d6d",
      mounted: false,
      root: null,
      stage: null,
      canvas: null,
      ctx: null,
      viewW: VIEW_W,
      viewH: VIEW_H,
      scale: 1,
      dpr: 1,
      resizeObserver: null,
      onWindowResize: null,
      raf: 0,
      last: 0,
      destroyed: false,
      actx: null,
      bgSeed: 1,
    };
    loadLevel(state, 0, { silent: true });
    state.status = "start";
    return state;
  }

  function resetPlatform(p) {
    p._gone = false;
    p._standT = 0;
    p._restore = 0;
    p._sinking = false;
    p._sinkT = 0;
    p._x = p.x;
    p._y = p.y;
    p._px = p.x;
    p._py = p.y;
    p._phase = p.phase || 0;
  }

  function resetHazard(h) {
    if (h._baseX == null) {
      h._baseX = h.x;
      h._baseY = h.y;
    }
    h.x = h._baseX;
    h.y = h._baseY;
    h._armed = false;
    h._t = 0;
    h._active = h.kind === "spike" || h.kind === "saw" || h.kind === "slide";
    h._y0 = h._baseY;
    h._x0 = h._baseX;
    h._landed = false;
    h._gone = false;
    h._breakT = 0;
    h._slid = false;
    h._targetX = h._baseX;
    h._chasing = false;
    h._chaseDone = false;
    h._chaseT = 0;
  }

  function loadLevel(state, index, opts) {
    var levels =
      (window.AlexAdventureLevels && window.AlexAdventureLevels.levels) || [];
    var src = levels[index];
    if (!src) return;
    var level = deepClone(src);
    level.platforms.forEach(resetPlatform);
    level.hazards.forEach(resetHazard);
    level.coins.forEach(function (c, i) {
      c._taken = false;
      c._phase = i * 0.7;
    });
    level.checkpoints.forEach(function (c) {
      c._hit = false;
    });
    level.exits.forEach(function (e) {
      e._hit = false;
    });

    state.level = level;
    state.levelIndex = index;
    state.bgSeed = level.id.length + index * 7;
    var spawn = (opts && opts.spawn) || level.spawn;
    state.checkpoint = { x: spawn.x, y: spawn.y };
    state.player.x = spawn.x;
    state.player.y = spawn.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.face = 1;
    state.flags = {
      gravityDir: 1,
      gravityActive: false,
      speedMult: 1,
      twist: false,
      dark: false,
    };
    state.groundPlat = null;
    state.jumpBuffer = 0;
    state.coyote = 0;
    state.particles = [];
    state.cameraX = cameraTarget(state, spawn.x);
    state.status = "playing";
    state.deadT = 0;
    state.clearT = 0;
    state.twistT = 0;
    state.shake = 0;
    state.flash = 0;
    if (!opts || !opts.silent) {
      state.toast = {
        text: "SECTOR " + (index + 1) + " // " + level.name,
        until: state.clock + 3.2,
        color: level.palette.accent,
      };
    }
    if (state.profile.bestLevel < index + 1) {
      state.profile.bestLevel = index + 1;
      saveProfile(state.profile);
    }
    sync(state);
  }

  function startRun(state) {
    state.levelIndex = 0;
    state.time = 0;
    state.deaths = 0;
    state.traps = 0;
    state.coins = 0;
    state.unlockedThisRun = [];
    state.toast = null;
    loadLevel(state, 0, { silent: true });
    state.toast = {
      text: "RUN START // " + state.level.name,
      until: state.clock + 2.8,
      color: state.level.palette.accent,
    };
    sfx(state, "respawn");
    sync(state);
    focusRoot(state);
  }

  function respawn(state) {
    var level = state.level;
    level.platforms.forEach(function (p) {
      p._gone = false;
      p._standT = 0;
      p._restore = 0;
      p._sinking = false;
      p._sinkT = 0;
      p._x = p.x;
      p._y = p.y;
      p._px = p.x;
      p._py = p.y;
    });
    level.hazards.forEach(resetHazard);
    state.player.x = state.checkpoint.x;
    state.player.y = state.checkpoint.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.flags = {
      gravityDir: 1,
      gravityActive: false,
      speedMult: 1,
      twist: state.flags.twist,
      dark: false,
    };
    state.groundPlat = null;
    state.jumpBuffer = 0;
    state.coyote = 0;
    state.status = "playing";
    state.deadT = 0;
    state.shake = 0;
    state.flash = 0;
    state.cameraX = cameraTarget(state, state.checkpoint.x);
    state.toast = {
      text: "RESPAWN // " + state.deathLine,
      until: state.clock + 2.2,
      color: "#ff9db1",
    };
    sfx(state, "respawn");
    sync(state);
    focusRoot(state);
  }

  function die(state, line) {
    if (state.status !== "playing") return;
    state.status = "dead";
    state.deadT = 1.5;
    state.deaths++;
    state.profile.totalDeaths++;
    saveProfile(state.profile);
    state.deathLine =
      line || DEATH_LINES[Math.floor(Math.random() * DEATH_LINES.length)];
    state.shake = state.reducedMotion ? 0.2 : 0.65;
    state.flash = state.reducedMotion ? 0.15 : 0.4;
    state.flashColor = "#ff2d55";
    burst(
      state,
      state.player.x + PLAYER_W / 2,
      state.player.y + PLAYER_H / 2,
      "#ff4d6d",
      18,
    );
    unlock(state, "first-blood");
    sfx(state, "death");
    sync(state);
  }

  function clearLevel(state) {
    if (state.status !== "playing") return;
    state.status = "clear";
    state.clearT = 1.6;
    state.flash = state.reducedMotion ? 0.1 : 0.25;
    state.flashColor = state.level.palette.accent;
    sfx(state, "clear");
    if (state.levelIndex >= 2) unlock(state, "survivor");
    if (
      state.profile.bestLevel < state.levelIndex + 2 &&
      state.levelIndex + 1 < MAX_LEVELS
    ) {
      state.profile.bestLevel = state.levelIndex + 2;
      saveProfile(state.profile);
    }
    sync(state);
  }

  function advanceLevel(state) {
    if (state.levelIndex < MAX_LEVELS - 1) {
      loadLevel(state, state.levelIndex + 1);
    } else {
      finishRun(state);
    }
  }

  function beginTwist(state) {
    if (state.status !== "playing") return;
    state.status = "twist";
    state.twistT = 2.8;
    state.flash = state.reducedMotion ? 0.15 : 0.55;
    state.flashColor = "#ff2d55";
    state.shake = state.reducedMotion ? 0.2 : 0.8;
    sfx(state, "twist");
    sync(state);
  }

  function enterSecret(state) {
    var level = state.level;
    var spawn = level.secretSpawn || { x: 3300, y: 424 };
    state.checkpoint = { x: spawn.x, y: spawn.y };
    state.player.x = spawn.x;
    state.player.y = spawn.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.flags.gravityDir = 1;
    state.flags.gravityActive = false;
    state.flags.speedMult = 1;
    state.flags.twist = true;
    state.status = "playing";
    level.platforms.forEach(function (p) {
      p._gone = false;
      p._standT = 0;
      p._restore = 0;
    });
    level.hazards.forEach(resetHazard);
    state.cameraX = cameraTarget(state, spawn.x);
    state.toast = {
      text: "SECRET SECTOR // THE EXIT IS A LIE.",
      until: state.clock + 4,
      color: "#ff4d6d",
    };
    state.shake = state.reducedMotion ? 0.15 : 0.45;
    sync(state);
    focusRoot(state);
  }

  function finishRun(state) {
    state.status = "victory";
    var t = Math.round(state.time * 10) / 10;
    var p = state.profile;
    p.runs++;
    if (!p.bestTime || t < p.bestTime) p.bestTime = t;
    p.bestLevel = MAX_LEVELS;
    p.leaderboard.push({
      time: t,
      deaths: state.deaths,
      traps: state.traps,
      level: MAX_LEVELS,
      date: new Date().toISOString().slice(0, 10),
    });
    p.leaderboard.sort(function (a, b) {
      return a.time - b.time || a.deaths - b.deaths;
    });
    p.leaderboard = p.leaderboard.slice(0, 5);
    saveProfile(p);
    if (t <= 600) unlock(state, "speed-demon");
    if (state.deaths === 0) unlock(state, "unbreakable");
    sfx(state, "victory");
    state.flash = state.reducedMotion ? 0.15 : 0.5;
    state.flashColor = "#38f9d7";
    sync(state);
  }

  function burst(state, x, y, color, count) {
    if (state.reducedMotion) count = Math.min(count, 6);
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 40 + Math.random() * 220;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 60,
        life: 0.35 + Math.random() * 0.6,
        max: 0.95,
        color: color,
        size: 1 + Math.random() * 3,
      });
    }
  }

  // ------------------------------------------------------------------- HTML
  function achievementBadges(profile) {
    return ACHIEVEMENTS.map(function (a) {
      var earned = profile.achievements.indexOf(a.id) !== -1;
      return (
        '<span title="' +
        escapeHtml(a.desc) +
        '" class="alex-badge ' +
        (earned ? "is-earned" : "") +
        '">' +
        escapeHtml(a.name) +
        "</span>"
      );
    }).join("");
  }

  function leaderboardRows(profile) {
    if (!profile.leaderboard.length) {
      return '<div class="alex-dim">NO CLEARED RUNS YET. BE THE FIRST.</div>';
    }
    return profile.leaderboard
      .map(function (row, i) {
        return (
          '<div class="alex-row"><span class="alex-dim">#' +
          (i + 1) +
          "</span><span>" +
          formatTime(row.time) +
          "</span><span>" +
          row.deaths +
          " deaths</span><span class='alex-dim'>" +
          row.traps +
          " traps</span></div>"
        );
      })
      .join("");
  }

  function profileSummary(state) {
    var p = state.profile;
    return (
      '<div class="alex-stat"><span>BEST</span><b>' +
      (p.bestTime ? formatTime(p.bestTime) : "--:--.-") +
      "</b></div>" +
      '<div class="alex-stat"><span>TOTAL DEATHS</span><b>' +
      p.totalDeaths +
      "</b></div>" +
      '<div class="alex-stat"><span>RUNS</span><b>' +
      p.runs +
      "</b></div>" +
      '<div class="alex-stat"><span>DEEPEST</span><b>SECTOR ' +
      Math.max(1, p.bestLevel) +
      "</b></div>"
    );
  }

  function levelChips(state) {
    var levels = window.AlexAdventureLevels.levels;
    return levels
      .map(function (l, i) {
        var active = i === state.levelIndex && state.status !== "start";
        return (
          '<span class="alex-chip ' +
          (active ? "is-active" : "") +
          '">' +
          (i + 1) +
          " " +
          escapeHtml(l.name) +
          "</span>"
        );
      })
      .join("");
  }

  function buildHtml(state) {
    var levels = window.AlexAdventureLevels.levels;
    return (
      '<div class="alex-root" data-alex-root data-alex-tab="' +
      escapeHtml(state.tab.id) +
      '" tabindex="0">' +
      "<style>" +
      ".alex-root{position:relative;width:100%;height:100%;min-height:0;background:#03050b;color:#dff8ff;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden;outline:none;user-select:none;-webkit-user-select:none;}" +
      ".alex-frame{position:absolute;inset:0;padding:0;}" +
      ".alex-stage{position:absolute;inset:0;width:100%;height:100%;background:#04060d;box-shadow:inset 0 0 80px rgba(0,0,0,.8);overflow:hidden;}" +
      ".alex-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;image-rendering:pixelated;touch-action:none;}" +
      ".alex-hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:6px 8px;background:linear-gradient(180deg,rgba(3,5,11,.92),rgba(3,5,11,0));font-size:10px;letter-spacing:.08em;z-index:8;pointer-events:none;}" +
      ".alex-hud .alex-hud-item{display:flex;flex-direction:column;line-height:1.15;min-width:52px;}" +
      ".alex-hud .alex-hud-item span{color:#5d7c8c;font-size:8px;}" +
      ".alex-hud .alex-hud-item b{color:#dff8ff;font-weight:600;font-size:11px;}" +
      ".alex-hud .alex-hud-item.is-time b{color:#38f9d7;}" +
      ".alex-hud .alex-hud-item.is-deaths b{color:#ff6b8a;}" +
      "@media (max-width:820px){.alex-hud{gap:4px;padding:4px 6px;}.alex-hud .alex-hud-item{min-width:34px;}.alex-hud .alex-hud-item.is-level{display:none;}.alex-hud .alex-hud-item b{font-size:9px;}.alex-hud .alex-hud-item span{font-size:7px;}.alex-hud-actions{gap:2px;}.alex-hud-actions button{font-size:8px;padding:3px 4px;}}" +
      ".alex-hud-actions{margin-left:auto;display:flex;gap:4px;pointer-events:auto;}" +
      ".alex-hud-actions button{font:inherit;font-size:9px;letter-spacing:.08em;color:#9fe9de;background:rgba(8,18,28,.85);border:1px solid rgba(56,249,215,.35);padding:3px 6px;cursor:pointer;}" +
      ".alex-hud-actions button:hover{background:rgba(56,249,215,.16);}" +
      ".alex-screen{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(2,4,9,.86);backdrop-filter:blur(4px);overflow:auto;}" +
      ".alex-screen.is-off{display:none;}" +
      ".alex-card{width:100%;max-width:680px;max-height:100%;overflow:auto;border:1px solid rgba(56,249,215,.32);background:linear-gradient(160deg,rgba(8,14,24,.97),rgba(12,7,22,.97));padding:16px 18px;box-shadow:0 0 60px rgba(168,85,247,.14);}" +
      ".alex-kicker{font-size:9px;letter-spacing:.28em;color:#a855f7;}" +
      ".alex-title{font-size:clamp(22px,5vw,38px);line-height:1;font-weight:800;letter-spacing:.06em;color:#38f9d7;text-shadow:0 0 18px rgba(56,249,215,.4);margin:4px 0 2px;}" +
      ".alex-sub{font-size:9px;letter-spacing:.22em;color:#ff6b8a;margin-bottom:10px;}" +
      ".alex-copy{font-size:11px;line-height:1.6;color:#a9c3cf;}" +
      ".alex-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;margin:10px 0;}" +
      ".alex-stat{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid rgba(88,120,138,.35);background:rgba(6,12,20,.7);padding:4px 7px;font-size:9px;letter-spacing:.08em;}" +
      ".alex-stat span{color:#5d7c8c;}.alex-stat b{color:#dff8ff;font-size:11px;}" +
      ".alex-row{display:grid;grid-template-columns:26px 1fr 1fr 1fr;gap:6px;font-size:10px;padding:2px 0;border-bottom:1px dashed rgba(88,120,138,.22);}" +
      ".alex-dim{color:#5d7c8c;}" +
      ".alex-badges{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0;}" +
      ".alex-badge{font-size:8px;letter-spacing:.1em;padding:2px 5px;border:1px solid rgba(88,120,138,.35);color:#4a6472;}" +
      ".alex-badge.is-earned{color:#0b1018;background:#ffd166;border-color:#ffd166;box-shadow:0 0 12px rgba(255,209,102,.4);}" +
      ".alex-chips{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0;}" +
      ".alex-chip{font-size:8px;letter-spacing:.08em;padding:2px 4px;border:1px solid rgba(88,120,138,.3);color:#5d7c8c;}" +
      ".alex-chip.is-active{color:#38f9d7;border-color:rgba(56,249,215,.6);}" +
      ".alex-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;}" +
      ".alex-btn{font:inherit;font-size:10px;letter-spacing:.14em;padding:7px 12px;border:1px solid rgba(56,249,215,.55);background:rgba(56,249,215,.08);color:#bffbf3;cursor:pointer;}" +
      ".alex-btn:hover,.alex-btn:focus-visible{background:rgba(56,249,215,.2);outline:none;}" +
      ".alex-btn.is-primary{background:#38f9d7;color:#04100e;font-weight:700;border-color:#38f9d7;}" +
      ".alex-btn.is-danger{border-color:rgba(255,77,109,.65);color:#ff9db1;background:rgba(255,77,109,.08);}" +
      ".alex-col2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}" +
      "@media (max-width:640px){.alex-col2{grid-template-columns:1fr;}}" +
      ".alex-toast{position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:9;padding:5px 10px;border:1px solid rgba(56,249,215,.4);background:rgba(4,10,18,.9);font-size:9px;letter-spacing:.1em;max-width:88%;text-align:center;pointer-events:none;}" +
      ".alex-toast.is-off{display:none;}" +
      ".alex-touch{position:absolute;left:0;right:0;bottom:0;z-index:10;display:none;justify-content:space-between;align-items:flex-end;padding:10px;pointer-events:none;}" +
      ".alex-touch-group{display:flex;gap:8px;pointer-events:auto;}" +
      ".alex-touch button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(56,249,215,.45);background:rgba(5,14,22,.42);color:#bffbf3;font:inherit;font-size:9px;display:flex;align-items:center;justify-content:center;touch-action:none;backdrop-filter:blur(2px);}" +
      ".alex-touch button:active{background:rgba(56,249,215,.3);}" +
      "@media (max-width:420px){.alex-touch button{width:42px;height:42px;}}" +
      "@media (pointer:coarse),(max-width:820px){.alex-touch{display:flex;}}" +
      '@media (pointer:coarse),(max-width:820px){.alex-root[data-alex-menu="1"] .alex-screen{padding:8px;align-items:flex-start;}.alex-root[data-alex-menu="1"] .alex-card{padding:12px;}}' +
      ".alex-scan{position:absolute;inset:0;z-index:7;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(255,255,255,.032) 0 1px,transparent 1px 3px);mix-blend-mode:overlay;}" +
      ".alex-vignette{position:absolute;inset:0;z-index:6;pointer-events:none;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%);}" +
      ".alex-kbd{border:1px solid rgba(88,120,138,.5);padding:0 4px;color:#bffbf3;font-size:10px;}" +
      "</style>" +
      '<div class="alex-frame"><div class="alex-stage">' +
      '<canvas data-alex-canvas width="' +
      VIEW_W +
      '" height="' +
      VIEW_H +
      '"></canvas>' +
      '<div class="alex-vignette"></div><div class="alex-scan"></div>' +
      // HUD
      '<div class="alex-hud">' +
      '<div class="alex-hud-item"><span>SECTOR</span><b data-alex-hud-level>1 / 10</b></div>' +
      '<div class="alex-hud-item is-level"><span>LEVEL</span><b data-alex-hud-name>THE BEGINNING</b></div>' +
      '<div class="alex-hud-item is-time"><span>TIME</span><b data-alex-hud-time>00:00.0</b></div>' +
      '<div class="alex-hud-item is-deaths"><span>DEATHS</span><b data-alex-hud-deaths>0</b></div>' +
      '<div class="alex-hud-item"><span>TRAPS</span><b data-alex-hud-traps>0</b></div>' +
      '<div class="alex-hud-actions">' +
      '<button type="button" data-game-action="pause" data-alex-pause-btn>PAUSE</button>' +
      '<button type="button" data-game-action="mute" data-alex-mute-btn title="Mute audio">SND ON</button>' +
      '<button type="button" data-game-action="exit" title="Back to terminal">EXIT</button>' +
      "</div></div>" +
      // toast
      '<div class="alex-toast is-off" data-alex-toast></div>' +
      // start screen
      '<div class="alex-screen" data-alex-screen="start">' +
      '<div class="alex-card">' +
      '<div class="alex-kicker">ALEX_ADVANTURE // TRAP.EXE</div>' +
      '<div class="alex-title">ALEX ADVENTURE</div>' +
      '<div class="alex-sub">THE EXIT IS A LIE.</div>' +
      '<div class="alex-copy">A handcrafted troll platformer in five sectors. Every trap is deterministic: it can be learned, it can be dodged, and it will absolutely be blamed on you.</div>' +
      '<div class="alex-chips">' +
      levelChips(state) +
      "</div>" +
      '<div class="alex-grid" data-alex-start-stats>' +
      profileSummary(state) +
      "</div>" +
      '<div class="alex-col2">' +
      '<div><div class="alex-kicker">CONTROLS</div><div class="alex-copy">' +
      '<span class="alex-kbd">← →</span> / <span class="alex-kbd">A D</span> move · ' +
      '<span class="alex-kbd">SPACE</span> / <span class="alex-kbd">W</span> jump · ' +
      '<span class="alex-kbd">R</span> restart sector · <span class="alex-kbd">ESC</span> pause · ' +
      "touch buttons appear on mobile. Reach the door. Trust nothing." +
      "</div></div>" +
      '<div><div class="alex-kicker">ACHIEVEMENTS</div><div class="alex-badges" data-alex-start-badges>' +
      achievementBadges(state.profile) +
      "</div></div></div>" +
      '<div class="alex-kicker" style="margin-top:8px;">LOCAL LEADERBOARD</div>' +
      "<div data-alex-start-board>" +
      leaderboardRows(state.profile) +
      "</div>" +
      '<div class="alex-actions">' +
      '<button type="button" class="alex-btn is-primary" data-game-action="start">START RUN</button>' +
      '<button type="button" class="alex-btn" data-game-action="mute" data-alex-start-mute>SND ON</button>' +
      '<button type="button" class="alex-btn" data-game-action="vol-down">VOL -</button>' +
      '<button type="button" class="alex-btn" data-game-action="vol-up">VOL +</button>' +
      '<button type="button" class="alex-btn" data-game-action="reduce" data-alex-reduce-btn>MOTION: FULL</button>' +
      '<button type="button" class="alex-btn is-danger" data-game-action="exit">BACK TO TERMINAL</button>' +
      "</div>" +
      '<div class="alex-dim" data-alex-volume style="font-size:9px;margin-top:6px;">VOLUME 55%</div>' +
      "</div></div>" +
      // paused
      '<div class="alex-screen is-off" data-alex-screen="paused"><div class="alex-card" style="max-width:420px;">' +
      '<div class="alex-kicker">SYSTEM // PAUSED</div><div class="alex-title" style="font-size:26px;">PAUSED</div>' +
      '<div class="alex-copy">Take a breath. The traps are not going anywhere.</div>' +
      '<div class="alex-actions"><button type="button" class="alex-btn is-primary" data-game-action="resume">RESUME</button>' +
      '<button type="button" class="alex-btn" data-game-action="restart">RESTART SECTOR</button>' +
      '<button type="button" class="alex-btn" data-game-action="reduce" data-alex-pause-reduce>MOTION: FULL</button>' +
      '<button type="button" class="alex-btn is-danger" data-game-action="exit">BACK TO TERMINAL</button></div></div></div>' +
      // dead
      '<div class="alex-screen is-off" data-alex-screen="dead"><div class="alex-card" style="max-width:460px;text-align:center;">' +
      '<div class="alex-kicker">TRAP.EXE // FATAL</div><div class="alex-title" style="color:#ff4d6d;">YOU DIED</div>' +
      '<div class="alex-copy" data-alex-death-line>SKILL ISSUE DETECTED.</div>' +
      '<div class="alex-copy alex-dim" style="margin-top:6px;">Respawning at the last real checkpoint…</div></div></div>' +
      // clear
      '<div class="alex-screen is-off" data-alex-screen="clear"><div class="alex-card" style="max-width:420px;text-align:center;">' +
      '<div class="alex-kicker">SECTOR CLEAR</div><div class="alex-title" data-alex-clear-name>SECTOR 1</div>' +
      '<div class="alex-copy">Loading next sector…</div></div></div>' +
      // fake victory / twist
      '<div class="alex-screen is-off" data-alex-screen="twist"><div class="alex-card" style="max-width:520px;text-align:center;">' +
      '<div class="alex-kicker">ENDING.EXE // VERIFIED</div><div class="alex-title" style="color:#ffd166;">YOU ESCAPED</div>' +
      '<div class="alex-copy">Congratulations. You beat ALEX ADVENTURE. The exit was real. There is nothing else.</div>' +
      '<div class="alex-grid" data-alex-twist-stats></div>' +
      '<div class="alex-copy alex-dim" style="margin-top:8px;" data-alex-twist-glitch>…</div></div></div>' +
      // victory
      '<div class="alex-screen is-off" data-alex-screen="victory"><div class="alex-card">' +
      '<div class="alex-kicker">SECRET SECTOR // TRUE ENDING</div><div class="alex-title" style="color:#38f9d7;">THE LIE IS OVER</div>' +
      '<div class="alex-sub">YOU FOUND THE REAL EXIT.</div>' +
      '<div class="alex-copy">The fake victory was a trap. The real ending was behind it the whole time. That is either deep or deeply annoying.</div>' +
      '<div class="alex-grid" data-alex-victory-stats></div>' +
      '<div class="alex-kicker" style="margin-top:8px;">ACHIEVEMENTS THIS RUN</div>' +
      '<div class="alex-badges" data-alex-victory-badges></div>' +
      '<div class="alex-kicker" style="margin-top:8px;">LOCAL LEADERBOARD</div>' +
      "<div data-alex-victory-board></div>" +
      '<div class="alex-actions"><button type="button" class="alex-btn is-primary" data-game-action="start">RUN IT BACK</button>' +
      '<button type="button" class="alex-btn" data-game-action="mute" data-alex-victory-mute>SND ON</button>' +
      '<button type="button" class="alex-btn is-danger" data-game-action="exit">BACK TO TERMINAL</button></div></div></div>' +
      // touch
      '<div class="alex-touch">' +
      '<div class="alex-touch-group"><button type="button" data-alex-hold="left" aria-label="Move left">◀</button>' +
      '<button type="button" data-alex-hold="right" aria-label="Move right">▶</button></div>' +
      '<div class="alex-touch-group"><button type="button" data-alex-hold="jump" aria-label="Jump">JUMP</button>' +
      '<button type="button" data-game-action="restart" aria-label="Restart sector">R</button></div>' +
      "</div>" +
      "</div></div>" +
      "</div>"
    );
  }

  // --------------------------------------------------------------- DOM sync
  function q(state, selector) {
    return state.root ? state.root.querySelector(selector) : null;
  }

  function setText(state, selector, value) {
    var el = q(state, selector);
    if (el) el.textContent = value;
  }

  function focusRoot(state) {
    if (!state || !state.root) return;
    try {
      state.root.focus({ preventScroll: true });
    } catch (e) {
      try {
        state.root.focus();
      } catch (err) {}
    }
  }

  function motionLabel(state) {
    return "MOTION: " + (state.reducedMotion ? "REDUCED" : "FULL");
  }

  function soundLabel(state) {
    return state.muted ? "SND OFF" : "SND ON";
  }

  function screenName(status) {
    if (
      status === "start" ||
      status === "paused" ||
      status === "dead" ||
      status === "clear" ||
      status === "twist" ||
      status === "victory"
    ) {
      return status;
    }
    return "";
  }

  function syncHud(state) {
    if (!state.root) return;
    var level = state.level;
    setText(
      state,
      "[data-alex-hud-level]",
      state.levelIndex + 1 + " / " + MAX_LEVELS,
    );
    setText(state, "[data-alex-hud-name]", level ? level.name : "--");
    setText(state, "[data-alex-hud-time]", formatTime(state.time));
    setText(state, "[data-alex-hud-deaths]", String(state.deaths));
    setText(state, "[data-alex-hud-traps]", String(state.traps));
    var pauseBtn = q(state, "[data-alex-pause-btn]");
    if (pauseBtn)
      pauseBtn.textContent = state.status === "paused" ? "RESUME" : "PAUSE";
    var toastEl = q(state, "[data-alex-toast]");
    if (toastEl) {
      var show = state.toast && state.clock < state.toast.until;
      toastEl.classList.toggle("is-off", !show);
      if (show) {
        toastEl.textContent = state.toast.text;
        toastEl.style.color = state.toast.color || "#bffbf3";
        toastEl.style.borderColor = (state.toast.color || "#38f9d7") + "66";
      }
    }
    if (state.status === "twist") {
      var glitchEl = q(state, "[data-alex-twist-glitch]");
      if (glitchEl) {
        if (state.twistT > 1.2) {
          glitchEl.textContent =
            "VERIFYING EXIT… VERIFYING EXIT… VERIFYING EXIT…";
        } else {
          glitchEl.textContent =
            Math.floor(state.clock * 7) % 2
              ? "ERROR: EXIT NOT FOUND."
              : "THE EXIT IS A LIE.";
          glitchEl.style.color = "#ff4d6d";
        }
      }
    }
  }

  function sync(state) {
    if (!state || !state.root) return;
    var level = state.level;
    syncHud(state);
    var wanted = screenName(state.status);
    var screens = state.root.querySelectorAll("[data-alex-screen]");
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.toggle(
        "is-off",
        screens[i].getAttribute("data-alex-screen") !== wanted,
      );
    }
    state.root.setAttribute(
      "data-alex-menu",
      state.status === "start" || state.status === "victory" ? "1" : "0",
    );

    var muteButtons = state.root.querySelectorAll(
      "[data-alex-mute-btn],[data-alex-start-mute],[data-alex-victory-mute]",
    );
    for (var m = 0; m < muteButtons.length; m++)
      muteButtons[m].textContent = soundLabel(state);
    var reduceBtn = q(state, "[data-alex-reduce-btn]");
    if (reduceBtn) reduceBtn.textContent = motionLabel(state);
    var pauseReduce = q(state, "[data-alex-pause-reduce]");
    if (pauseReduce) pauseReduce.textContent = motionLabel(state);
    var volLabel = q(state, "[data-alex-volume]");
    if (volLabel) {
      volLabel.textContent =
        "VOLUME " +
        Math.round(state.volume * 100) +
        "%" +
        (state.muted ? " · MUTED" : "");
    }

    if (state.status === "start") {
      var startStats = q(state, "[data-alex-start-stats]");
      if (startStats) startStats.innerHTML = profileSummary(state);
      var startBadges = q(state, "[data-alex-start-badges]");
      if (startBadges) startBadges.innerHTML = achievementBadges(state.profile);
      var startBoard = q(state, "[data-alex-start-board]");
      if (startBoard) startBoard.innerHTML = leaderboardRows(state.profile);
    }

    if (state.status === "dead") {
      setText(state, "[data-alex-death-line]", state.deathLine);
    }

    if (state.status === "clear" && level) {
      setText(
        state,
        "[data-alex-clear-name]",
        "SECTOR " + (state.levelIndex + 1) + " // " + level.name,
      );
    }

    if (state.status === "twist") {
      var twistStats = q(state, "[data-alex-twist-stats]");
      if (twistStats) {
        twistStats.innerHTML =
          '<div class="alex-stat"><span>TIME</span><b>' +
          formatTime(state.time + 0.1) +
          "</b></div>" +
          '<div class="alex-stat"><span>DEATHS</span><b>' +
          state.deaths +
          "</b></div>" +
          '<div class="alex-stat"><span>TRAPS</span><b>' +
          state.traps +
          "</b></div>";
      }
      setText(
        state,
        "[data-alex-twist-glitch]",
        "VERIFYING EXIT… VERIFYING EXIT… VERIFYING EXIT…",
      );
    }

    if (state.status === "victory") {
      var victoryStats = q(state, "[data-alex-victory-stats]");
      if (victoryStats) {
        victoryStats.innerHTML =
          '<div class="alex-stat"><span>CLEAR TIME</span><b>' +
          formatTime(state.time) +
          "</b></div>" +
          '<div class="alex-stat"><span>DEATHS</span><b>' +
          state.deaths +
          "</b></div>" +
          '<div class="alex-stat"><span>TRAPS</span><b>' +
          state.traps +
          "</b></div>" +
          '<div class="alex-stat"><span>COINS</span><b>' +
          state.coins +
          "</b></div>";
      }
      var victoryBadges = q(state, "[data-alex-victory-badges]");
      if (victoryBadges) {
        if (!state.unlockedThisRun.length) {
          victoryBadges.innerHTML =
            '<span class="alex-dim">No new achievements. The traps still respect you.</span>';
        } else {
          victoryBadges.innerHTML = state.unlockedThisRun
            .map(function (id) {
              var meta = ACHIEVEMENTS.filter(function (a) {
                return a.id === id;
              })[0];
              return (
                '<span class="alex-badge is-earned">' +
                escapeHtml(meta ? meta.name : id) +
                "</span>"
              );
            })
            .join("");
        }
      }
      var victoryBoard = q(state, "[data-alex-victory-board]");
      if (victoryBoard) victoryBoard.innerHTML = leaderboardRows(state.profile);
    }
  }

  // ------------------------------------------------------------------ input
  function setHold(state, key, down) {
    if (key === "jump") {
      state.keys.jump = down;
      if (down) {
        state.jumpBuffer = 0.13;
      } else if (state.flags.gravityDir === 1 && state.player.vy < -180) {
        state.player.vy *= 0.55;
      } else if (state.flags.gravityDir === -1 && state.player.vy > 180) {
        state.player.vy *= 0.55;
      }
      return;
    }
    if (key === "left") state.keys.left = down;
    if (key === "right") state.keys.right = down;
  }

  function bindPointer(state) {
    var root = state.root;
    if (!root) return;
    var buttons = root.querySelectorAll("[data-alex-hold]");
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        var key = btn.getAttribute("data-alex-hold");
        function press(e) {
          e.preventDefault();
          try {
            btn.setPointerCapture(e.pointerId);
          } catch (err) {}
          audioCtx(state);
          setHold(state, key, true);
          if (state.status === "start" || state.status === "victory")
            startRun(state);
          else if (state.status === "dead") respawn(state);
          else if (state.status === "paused") {
            state.status = "playing";
            sync(state);
          }
        }
        function release(e) {
          if (e) e.preventDefault();
          setHold(state, key, false);
        }
        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
        btn.addEventListener("lostpointercapture", release);
        btn.addEventListener("contextmenu", function (e) {
          e.preventDefault();
        });
      })(buttons[i]);
    }
    root.addEventListener("pointerdown", function (e) {
      audioCtx(state);
      if (
        state.status === "paused" &&
        !e.target.closest("[data-game-action]")
      ) {
        // Clicking the playfield while paused resumes, matching arcade habits.
      }
      if (e.target.closest("canvas") && state.status === "playing") {
        try {
          root.focus();
        } catch (err) {}
      }
    });
    root.addEventListener("contextmenu", function (e) {
      if (e.target.closest("canvas")) e.preventDefault();
    });
  }

  function unbindResize(state) {
    if (state.resizeObserver) {
      try {
        state.resizeObserver.disconnect();
      } catch (e) {}
      state.resizeObserver = null;
    }
    if (state.onWindowResize) {
      window.removeEventListener("resize", state.onWindowResize);
      state.onWindowResize = null;
    }
  }

  function resizeViewport(state) {
    var stage = state.stage || q(state, ".alex-stage");
    var canvas = state.canvas;
    if (!stage || !canvas) return;
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    if (w < 1 || h < 1) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Keep one uniform scale so the level geometry is never stretched.
    // Extra room in the terminal pane expands the visible world instead of
    // letterboxing the frame or cropping the playfield. On very tall panes,
    // cap the vertical extension and let the horizontal camera scan instead.
    var scale = Math.min(w / VIEW_W, h / VIEW_H);
    var maxViewH = VIEW_H * 1.45;
    if (h / scale > maxViewH) scale = h / maxViewH;
    if (scale <= 0 || !isFinite(scale)) return;
    var pxW = Math.round(w * dpr);
    var pxH = Math.round(h * dpr);
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;
    state.scale = scale;
    state.dpr = dpr;
    state.viewW = w / scale;
    state.viewH = h / scale;
    if (state.level) {
      state.cameraX = clamp(state.cameraX, 0, maxCameraX(state, state.level));
    }
    draw(state);
  }

  function bindResize(state) {
    unbindResize(state);
    var onChange = function () {
      resizeViewport(state);
    };
    if (typeof ResizeObserver === "function" && state.stage) {
      try {
        state.resizeObserver = new ResizeObserver(onChange);
        state.resizeObserver.observe(state.stage);
      } catch (e) {
        state.resizeObserver = null;
      }
    }
    if (!state.resizeObserver) {
      state.onWindowResize = onChange;
      window.addEventListener("resize", onChange);
    }
    resizeViewport(state);
  }

  function mount(tab) {
    var state = ensure(tab);
    if (!state) return;
    var root = document.querySelector("[data-alex-root]");
    if (!root || root.getAttribute("data-alex-tab") !== String(tab.id)) {
      state.mounted = false;
      return;
    }
    unbindResize(state);
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    state.root = root;
    state.stage = root.querySelector(".alex-stage");
    state.canvas = root.querySelector("[data-alex-canvas]");
    state.ctx = state.canvas ? state.canvas.getContext("2d") : null;
    state.mounted = true;
    state.destroyed = false;
    state.keys.left = false;
    state.keys.right = false;
    state.keys.jump = false;
    state.last = performance.now();
    bindPointer(state);
    bindResize(state);
    sync(state);
    try {
      root.focus();
    } catch (e) {}
    state.raf = requestAnimationFrame(function (ts) {
      loop(state, ts);
    });
  }

  function loop(state, ts) {
    if (!state.mounted || state.destroyed) return;
    if (!state.root || !state.root.isConnected) {
      state.mounted = false;
      state.raf = 0;
      return;
    }
    var dt = (ts - state.last) / 1000;
    state.last = ts;
    if (!isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 0.05);
    state.clock += dt;
    update(state, dt);
    draw(state);
    syncHud(state);
    state.raf = requestAnimationFrame(function (next) {
      loop(state, next);
    });
  }

  function ensure(tab) {
    if (!tab) return null;
    if (!tab.alexState) {
      tab.alexState = createState(tab);
      registerState(tab.alexState);
    }
    return tab.alexState;
  }

  function registerState(state) {
    if (!window.__alexStates) window.__alexStates = [];
    if (window.__alexStates.indexOf(state) === -1)
      window.__alexStates.push(state);
    ensureGlobalListeners();
  }

  function ensureGlobalListeners() {
    if (window.__alexGlobalBound) return;
    window.__alexGlobalBound = true;

    function releaseAll() {
      var states = window.__alexStates || [];
      for (var i = 0; i < states.length; i++) {
        states[i].keys.left = false;
        states[i].keys.right = false;
        states[i].keys.jump = false;
      }
    }

    window.addEventListener("keyup", function (e) {
      var key = e.key;
      var lower = String(key).toLowerCase();
      var states = window.__alexStates || [];
      for (var i = 0; i < states.length; i++) {
        var s = states[i];
        if (key === "ArrowLeft" || lower === "a") setHold(s, "left", false);
        else if (key === "ArrowRight" || lower === "d")
          setHold(s, "right", false);
        else if (
          key === " " ||
          key === "Spacebar" ||
          lower === "w" ||
          key === "ArrowUp"
        )
          setHold(s, "jump", false);
      }
    });

    window.addEventListener("blur", releaseAll);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        releaseAll();
        var states = window.__alexStates || [];
        for (var i = 0; i < states.length; i++) {
          if (states[i].status === "playing" && states[i].mounted) {
            states[i].status = "paused";
            sync(states[i]);
          }
        }
      }
    });
  }

  function restartSector(state) {
    if (!state.level) return;
    var level = state.level;
    level.platforms.forEach(function (p) {
      p._gone = false;
      p._standT = 0;
      p._restore = 0;
      p._sinking = false;
      p._sinkT = 0;
      p._x = p.x;
      p._y = p.y;
      p._px = p.x;
      p._py = p.y;
    });
    level.hazards.forEach(resetHazard);
    state.player.x = state.checkpoint.x;
    state.player.y = state.checkpoint.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.flags = {
      gravityDir: 1,
      gravityActive: false,
      speedMult: 1,
      twist: state.flags.twist,
      dark: false,
    };
    state.groundPlat = null;
    state.jumpBuffer = 0;
    state.coyote = 0;
    state.status = "playing";
    state.deadT = 0;
    state.clearT = 0;
    state.twistT = 0;
    state.shake = 0;
    state.flash = 0;
    state.cameraX = cameraTarget(state, state.checkpoint.x);
    state.toast = {
      text: "SECTOR RESTARTED // " + level.name,
      until: state.clock + 2.2,
      color: level.palette.accent,
    };
    sfx(state, "respawn");
    sync(state);
    focusRoot(state);
  }

  function handleAction(tab, action, helpers, payload) {
    var state = ensure(tab);
    if (!state) return false;
    var act = String(action || "");
    if (act === "start") {
      startRun(state);
      audioCtx(state);
      return true;
    }
    if (act === "pause") {
      if (state.status === "playing") state.status = "paused";
      else if (state.status === "paused") state.status = "playing";
      sfx(state, "land");
      sync(state);
      focusRoot(state);
      return true;
    }
    if (act === "resume") {
      if (state.status === "paused") {
        state.status = "playing";
        sync(state);
        focusRoot(state);
      }
      return true;
    }
    if (act === "restart") {
      restartSector(state);
      focusRoot(state);
      return true;
    }
    if (act === "mute") {
      state.muted = !state.muted;
      saveSettings(state);
      if (!state.muted) {
        audioCtx(state);
        sfx(state, "coin");
      }
      sync(state);
      return true;
    }
    if (act === "vol-down" || act === "vol-up") {
      state.volume = clamp(
        state.volume + (act === "vol-up" ? 0.1 : -0.1),
        0,
        1,
      );
      saveSettings(state);
      if (!state.muted) sfx(state, "coin");
      sync(state);
      return true;
    }
    if (act === "reduce") {
      state.reducedMotion = !state.reducedMotion;
      saveSettings(state);
      sync(state);
      return true;
    }
    if (act === "exit") {
      try {
        window.dispatchEvent(new CustomEvent("portfolio:alex-exit"));
      } catch (e) {
        window.dispatchEvent(new Event("portfolio:alex-exit"));
      }
      return true;
    }
    return false;
  }

  function handleKey(tab, e, helpers) {
    var state = ensure(tab);
    if (!state) return false;
    if (
      e.target &&
      e.target.closest &&
      e.target.closest(
        "input,textarea,select,[contenteditable=true],[data-game-input]",
      )
    ) {
      return false;
    }
    var key = e.key;
    var lower = String(key).toLowerCase();
    var handled = false;

    if (
      state.status === "start" &&
      (key === "Enter" || key === " " || key === "Spacebar")
    ) {
      startRun(state);
      audioCtx(state);
      handled = true;
    } else if (
      state.status === "victory" &&
      (key === "Enter" || key === " " || key === "Spacebar")
    ) {
      startRun(state);
      handled = true;
    } else if (
      state.status === "dead" &&
      (key === "Enter" || lower === "r" || key === " ")
    ) {
      respawn(state);
      handled = true;
    } else if (state.status === "paused") {
      if (
        key === "Escape" ||
        lower === "p" ||
        key === "Enter" ||
        key === " " ||
        key === "Spacebar"
      ) {
        state.status = "playing";
        sync(state);
        handled = true;
      } else if (lower === "r") {
        restartSector(state);
        handled = true;
      } else if (lower === "q") {
        handleAction(tab, "exit", helpers);
        handled = true;
      }
    } else if (state.status === "playing" || state.status === "dead") {
      if (key === "Escape" || lower === "p") {
        if (state.status === "playing") {
          state.status = "paused";
          sync(state);
        }
        handled = true;
      } else if (lower === "r") {
        restartSector(state);
        handled = true;
      } else if (lower === "m") {
        state.muted = !state.muted;
        saveSettings(state);
        sync(state);
        handled = true;
      } else if (lower === "q") {
        handleAction(tab, "exit", helpers);
        handled = true;
      } else if (state.status === "playing") {
        if (key === "ArrowLeft" || lower === "a") {
          state.keys.left = true;
          handled = true;
        } else if (key === "ArrowRight" || lower === "d") {
          state.keys.right = true;
          handled = true;
        } else if (
          key === " " ||
          key === "Spacebar" ||
          lower === "w" ||
          key === "ArrowUp"
        ) {
          if (!e.repeat) {
            state.jumpBuffer = 0.13;
            state.keys.jump = true;
          }
          handled = true;
        }
      }
    }

    if (handled) {
      e.preventDefault();
      audioCtx(state);
    }
    return handled;
  }

  function dispose(tab) {
    if (!tab || !tab.alexState) return;
    var state = tab.alexState;
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    unbindResize(state);
    state.mounted = false;
    state.destroyed = true;
    state.root = null;
    state.stage = null;
    state.canvas = null;
    state.ctx = null;
    if (window.__alexStates) {
      var idx = window.__alexStates.indexOf(state);
      if (idx !== -1) window.__alexStates.splice(idx, 1);
    }
  }

  // -------------------------------------------------------------- simulation
  function isSolid(p, state) {
    if (p._gone) return false;
    if (p.type === "fake" || p.type === "spikebase") return false;
    if (p.secretLock && !state.flags.twist) return false;
    return (
      p.type === "solid" ||
      p.type === "crumble" ||
      p.type === "moving" ||
      p.type === "invisible" ||
      p.type === "sink"
    );
  }

  function updatePlatforms(state, dt) {
    var level = state.level;
    for (var i = 0; i < level.platforms.length; i++) {
      var p = level.platforms[i];
      if (p.type === "moving") {
        p._px = p._x;
        p._py = p._y;
        var k =
          (Math.sin(
            (state.time / (p.duration || 2.5)) * Math.PI * 2 + (p.phase || 0),
          ) +
            1) /
          2;
        p._x = p.ax + (p.bx - p.ax) * k;
        p._y = p.ay + (p.by - p.ay) * k;
        if (state.groundPlat === p) {
          state.player.x += p._x - p._px;
          state.player.y += p._y - p._py;
        }
      }
      if (p.type === "sink" && p._sinking && !p._gone) {
        if (p._sinkT < (p.delay || 0.12)) {
          p._sinkT += dt;
        } else {
          p._y += (p.sinkSpeed || 360) * dt;
          if (p._y >= p.y + 90) {
            p._y = p.y + 90;
            p._gone = true;
            p._restore = p.restore || 4;
            state.shake = Math.max(
              state.shake,
              state.reducedMotion ? 0.1 : 0.32,
            );
            burst(state, p._x + p.w / 2, p.y + 8, "#38f9d7", 12);
            sfx(state, "land");
          }
        }
      }
      if (p._gone) {
        if (p.type === "crumble" || p.type === "sink") {
          p._restore -= dt;
          if (p._restore <= 0) {
            p._gone = false;
            p._standT = 0;
            p._sinking = false;
            p._sinkT = 0;
            p._y = p.y;
          }
        }
      }
    }
  }

  function updateHazards(state, dt) {
    var level = state.level;
    var p = state.player;
    for (var i = 0; i < level.hazards.length; i++) {
      var h = level.hazards[i];
      if (h.kind === "pop") {
        if (!h._armed && p.x + p.w / 2 > h.triggerX) {
          h._armed = true;
          h._t = h.delay || 0.06;
          state.traps++;
        }
        if (h._armed && !h._active) {
          h._t -= dt;
          if (h._t <= 0) {
            h._active = true;
            burst(state, h.x + h.w / 2, h.y + 6, "#ff4d6d", 10);
            state.shake = Math.max(
              state.shake,
              state.reducedMotion ? 0.1 : 0.35,
            );
            sfx(state, "trap");
          }
        }
      } else if (h.kind === "drop") {
        if (h._gone) {
          // Shattered blocks leave the path open.
        } else if (!h._armed && p.x + p.w / 2 > h.triggerX) {
          h._armed = true;
          h._t = h.delay || 0.2;
          state.traps++;
        } else if (h._armed) {
          if (h._t > 0) {
            h._t -= dt;
            if (h._t <= 0) sfx(state, "trap");
          } else if (!h._landed) {
            h.y += (h.fallSpeed || 780) * dt;
            if (h.y + h.h >= GROUND_Y) {
              h.y = GROUND_Y - h.h;
              h._landed = true;
              h._breakT = 0.9;
              state.shake = Math.max(
                state.shake,
                state.reducedMotion ? 0.15 : 0.55,
              );
              burst(state, h.x + h.w / 2, GROUND_Y, "#ff9f43", 14);
            }
          } else {
            h._breakT -= dt;
            if (h._breakT <= 0) {
              h._gone = true;
              burst(state, h.x + h.w / 2, GROUND_Y - h.h / 2, "#ff9f43", 18);
              state.shake = Math.max(
                state.shake,
                state.reducedMotion ? 0.1 : 0.32,
              );
              sfx(state, "land");
            }
          }
        }
      } else if (h.kind === "slide") {
        if (!h._armed && p.x + p.w / 2 > h.triggerX) {
          h._armed = true;
          h._t = h.delay || 0.05;
          state.traps++;
        }
        if (h._armed && !h._slid) {
          h._t -= dt;
          if (h._t <= 0) {
            h._slid = true;
            h._targetX = h._baseX + (h.slideX || 0);
            state.shake = Math.max(
              state.shake,
              state.reducedMotion ? 0.06 : 0.18,
            );
            sfx(state, "trap");
          }
        }
        if (h._slid && Math.abs(h.x - h._targetX) > 0.01) {
          var sdir = h._targetX > h.x ? 1 : -1;
          var sstep = (h.speed || 480) * dt;
          h.x =
            sdir > 0
              ? Math.min(h._targetX, h.x + sstep)
              : Math.max(h._targetX, h.x - sstep);
        }
      } else if (h.kind === "saw") {
        if (
          !h._chasing &&
          !h._chaseDone &&
          h.chaseTriggerX != null &&
          p.x + p.w / 2 > h.chaseTriggerX
        ) {
          h._chasing = true;
          h._chaseT = 0;
          state.traps++;
          sfx(state, "trap");
        }
        if (h._chasing) {
          var speed = h.chaseSpeed || 200;
          var maxX = h.chaseMaxX != null ? h.chaseMaxX : h._x0 + 400;
          var dx = p.x + p.w / 2 - (h.x + h.w / 2);
          var dy = p.y + p.h / 2 - (h.y + h.h / 2);
          var dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var step = Math.min(speed * dt, dist);
          var nextX = h.x + (dx / dist) * step;
          var nextY = h.y + (dy / dist) * step;
          var minY = h.chaseMinY != null ? h.chaseMinY : 20;
          var boundY = h.chaseMaxY != null ? h.chaseMaxY : GROUND_Y - h.h - 2;
          h.x = Math.max(h._x0 - (h.moveX || 0), Math.min(maxX, nextX));
          h.y = Math.max(minY, Math.min(boundY, nextY));
          h._chaseT += dt;
          if (
            h.x >= maxX - 0.5 ||
            (h.chaseDuration && h._chaseT >= h.chaseDuration)
          ) {
            h._chasing = false;
            h._chaseDone = true;
          }
        } else if (!h._chaseDone) {
          var phase =
            (state.time / (h.duration || 2.4)) * Math.PI * 2 + (h.phase || 0);
          h.x = h._x0 + Math.sin(phase) * (h.moveX || 0);
          h.y = h._y0 + Math.sin(phase) * (h.moveY || 0);
        }
      }

      var dangerous =
        !h._gone &&
        (h.kind === "spike" ||
          h.kind === "slide" ||
          h.kind === "saw" ||
          (h._armed && (h.kind !== "pop" || h._active)));
      if (dangerous && overlap(p, h)) {
        die(
          state,
          h.kind === "drop" ? "GRAVITY SAID NO." : "SPIKES: 1 // YOU: 0",
        );
        return;
      }
    }
  }

  function updateZones(state) {
    var level = state.level;
    var p = state.player;
    var cx = p.x + p.w / 2;
    var dark = false;
    for (var i = 0; i < level.zones.length; i++) {
      var z = level.zones[i];
      var inside = cx >= z.x && cx <= z.x + z.w;
      if (z.type === "dark" && inside) dark = true;
      if (z.type === "gravity") {
        if (inside && !state.flags.gravityActive) {
          state.flags.gravityActive = true;
          state.flags.gravityDir = -1;
          state.player.vy = -140;
          state.toast = {
            text: "GRAVITY // INVERTED",
            until: state.clock + 1.6,
            color: "#a855f7",
          };
          sfx(state, "trap");
        } else if (!inside && state.flags.gravityActive) {
          state.flags.gravityActive = false;
          state.flags.gravityDir = 1;
        }
      }
      if (z.type === "speed") {
        var want = inside ? z.value || 1.5 : 1;
        if (state.flags.speedMult !== want) {
          state.flags.speedMult = want;
          if (inside) {
            state.toast = {
              text: "TURBO // " + Math.round(want * 100) + "%",
              until: state.clock + 1.6,
              color: "#ffd166",
            };
            sfx(state, "trap");
          }
        }
      }
    }
    state.flags.dark = dark;
  }

  function updatePlayer(state, dt) {
    var p = state.player;
    var level = state.level;
    var keys = state.keys;
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var maxSpeed = MOVE_SPEED * state.flags.speedMult;

    if (dir !== 0) {
      p.vx += dir * ACCEL * dt;
      p.face = dir;
    } else {
      var drag = FRICTION * dt;
      if (Math.abs(p.vx) <= drag) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * drag;
    }
    p.vx = clamp(p.vx, -maxSpeed, maxSpeed);

    state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);
    state.coyote = Math.max(0, state.coyote - dt);
    if (state.jumpBuffer > 0 && state.coyote > 0) {
      p.vy = -JUMP_POWER * state.flags.gravityDir;
      state.jumpBuffer = 0;
      state.coyote = 0;
      state.groundPlat = null;
      sfx(state, "jump");
    }

    p.vy += GRAVITY * state.flags.gravityDir * dt;
    p.vy = clamp(p.vy, -MAX_FALL, MAX_FALL);

    var wasGrounded = state.groundPlat !== null;
    var solids = [];
    for (var i = 0; i < level.platforms.length; i++) {
      if (isSolid(level.platforms[i], state)) solids.push(level.platforms[i]);
    }

    p.x += p.vx * dt;
    for (var h = 0; h < solids.length; h++) {
      var sx = solids[h];
      var box = { x: sx._x, y: sx._y, w: sx.w, h: sx.h };
      if (overlap(p, box)) {
        if (p.vx > 0) p.x = box.x - p.w;
        else if (p.vx < 0) p.x = box.x + box.w;
        p.vx = 0;
      }
    }

    p.y += p.vy * dt;
    var grounded = false;
    state.groundPlat = null;
    for (var j = 0; j < solids.length; j++) {
      var sy = solids[j];
      var boxY = { x: sy._x, y: sy._y, w: sy.w, h: sy.h };
      if (overlap(p, boxY)) {
        if (p.vy > 0) {
          p.y = boxY.y - p.h;
          p.vy = 0;
          grounded = true;
          state.groundPlat = sy;
        } else if (p.vy < 0) {
          p.y = boxY.y + boxY.h;
          p.vy = 0;
          grounded = true;
          state.groundPlat = sy;
        }
      }
    }

    if (grounded) {
      state.coyote = 0.1;
      if (!wasGrounded) sfx(state, "land");
      var gp = state.groundPlat;
      if (gp && gp.type === "crumble" && !gp._gone) {
        gp._standT += dt;
        if (gp._standT >= (gp.delay || 0.32)) {
          gp._gone = true;
          gp._restore = gp.restore || 3;
          gp._standT = 0;
          state.groundPlat = null;
          burst(state, gp._x + gp.w / 2, gp._y + gp.h / 2, "#ff9f43", 12);
          state.shake = Math.max(state.shake, state.reducedMotion ? 0.1 : 0.3);
          sfx(state, "trap");
        }
      }
      if (gp && gp.type === "sink" && !gp._sinking && !gp._gone) {
        gp._sinking = true;
        gp._sinkT = 0;
        state.traps++;
        sfx(state, "trap");
      }
    }

    p.x = clamp(p.x, 0, level.width - p.w);
    p.runPhase += Math.abs(p.vx) * dt * 0.08;
    if (p.y > viewH(state) + 80 || p.y + p.h < -90) {
      die(state, "THE VOID CALLED. YOU ANSWERED.");
      return;
    }

    // Fake floors react but never hold you up.
    for (var f = 0; f < level.platforms.length; f++) {
      var fp = level.platforms[f];
      if (
        fp.type === "fake" &&
        !fp._gone &&
        overlap(p, { x: fp._x, y: fp._y, w: fp.w, h: fp.h })
      ) {
        fp._gone = true;
        state.traps++;
        state.toast = {
          text: "PLATFORM.EXE // not a platform",
          until: state.clock + 2,
          color: "#ff9f43",
        };
        state.shake = Math.max(state.shake, state.reducedMotion ? 0.08 : 0.2);
        sfx(state, "trap");
      }
    }

    // Coins
    for (var c = 0; c < level.coins.length; c++) {
      var coin = level.coins[c];
      if (coin._taken) continue;
      if (overlap(p, { x: coin.x, y: coin.y, w: 16, h: 16 })) {
        coin._taken = true;
        if (coin.fake) {
          state.traps++;
          state.toast = {
            text: "COIN.EXE // definitely not a coin",
            until: state.clock + 2.2,
            color: "#ff4d6d",
          };
          state.shake = Math.max(state.shake, state.reducedMotion ? 0.1 : 0.28);
          burst(state, coin.x + 8, coin.y + 8, "#ff4d6d", 10);
          armNearestPop(state, coin.x);
          sfx(state, "trap");
        } else {
          state.coins++;
          burst(state, coin.x + 8, coin.y + 8, "#ffd166", 8);
          sfx(state, "coin");
        }
      }
    }

    // Checkpoints and fake checkpoints
    for (var cpI = 0; cpI < level.checkpoints.length; cpI++) {
      var cp = level.checkpoints[cpI];
      if (cp._hit) continue;
      if (overlap(p, { x: cp.x - 12, y: cp.y - 48, w: 24, h: 48 })) {
        cp._hit = true;
        if (cp.fake) {
          state.traps++;
          state.toast = {
            text: "CHECKPOINT.EXE // nothing was saved.",
            until: state.clock + 2.8,
            color: "#ff4d6d",
          };
          state.shake = Math.max(state.shake, state.reducedMotion ? 0.1 : 0.3);
          sfx(state, "trap");
        } else {
          state.checkpoint = { x: cp.x - PLAYER_W / 2, y: cp.y - PLAYER_H - 4 };
          state.toast = {
            text: "CHECKPOINT SAVED // " + level.name,
            until: state.clock + 2.2,
            color: level.palette.accent,
          };
          burst(state, cp.x, cp.y - 34, level.palette.accent, 12);
          sfx(state, "checkpoint");
        }
      }
    }

    // Exits
    for (var e = 0; e < level.exits.length; e++) {
      var ex = level.exits[e];
      if (ex._hit) continue;
      if (overlap(p, ex)) {
        ex._hit = true;
        if (ex.fake) {
          if (state.levelIndex === MAX_LEVELS - 1 && !state.flags.twist) {
            beginTwist(state);
          } else {
            state.traps++;
            state.toast = {
              text: "DOOR.EXE HAS STOPPED WORKING.",
              until: state.clock + 2.4,
              color: "#ff4d6d",
            };
            state.shake = Math.max(
              state.shake,
              state.reducedMotion ? 0.1 : 0.25,
            );
            sfx(state, "trap");
          }
        } else {
          clearLevel(state);
        }
        return;
      }
    }
  }

  function armNearestPop(state, x) {
    var level = state.level;
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < level.hazards.length; i++) {
      var h = level.hazards[i];
      if (h.kind !== "pop") continue;
      var d = Math.abs(h.x - x);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    if (best && bestDist < 500) {
      best._armed = true;
      best._t = 0.12;
    }
  }

  function updateParticles(state, dt) {
    var list = state.particles;
    for (var i = list.length - 1; i >= 0; i--) {
      var pt = list[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      pt.vy += 620 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.985;
    }
  }

  function updateCamera(state, dt) {
    var level = state.level;
    var target = cameraTarget(state, state.player.x);
    state.cameraX += (target - state.cameraX) * Math.min(1, dt * 7);
  }

  function update(state, dt) {
    if (state.status === "dead") {
      state.deadT -= dt;
      updateParticles(state, dt);
      state.shake = Math.max(0, state.shake - dt * 1.6);
      state.flash = Math.max(0, state.flash - dt * 1.4);
      if (state.deadT <= 0) respawn(state);
      return;
    }
    if (state.status === "clear") {
      state.clearT -= dt;
      updateParticles(state, dt);
      state.flash = Math.max(0, state.flash - dt * 1.2);
      if (state.clearT <= 0) advanceLevel(state);
      return;
    }
    if (state.status === "twist") {
      state.twistT -= dt;
      updateParticles(state, dt);
      state.shake = Math.max(0, state.shake - dt * 0.9);
      state.flash = Math.max(0, state.flash - dt * 1.1);
      if (state.twistT <= 0) enterSecret(state);
      return;
    }
    if (state.status !== "playing") return;

    state.time += dt;
    updatePlatforms(state, dt);
    updateZones(state);
    updatePlayer(state, dt);
    if (state.status !== "playing") {
      updateParticles(state, dt);
      return;
    }
    updateHazards(state, dt);
    if (state.traps >= 12) unlock(state, "trust-no-one");
    updateParticles(state, dt);
    updateCamera(state, dt);
    state.shake = Math.max(0, state.shake - dt * 1.8);
    state.flash = Math.max(0, state.flash - dt * 1.5);
  }

  // --------------------------------------------------------------- rendering
  function rr(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function hash(n, seed) {
    var v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function drawBackground(ctx, state) {
    var level = state.level;
    var pal = level.palette;
    var vw = viewW(state);
    var vh = viewH(state);
    var gradient = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    gradient.addColorStop(0, pal.sky);
    gradient.addColorStop(0.62, "#050912");
    gradient.addColorStop(1, "#02040a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, vw, vh);

    var moonX = Math.max(620, vw - 200);
    var glow = ctx.createRadialGradient(moonX, 110, 8, moonX, 110, 190);
    glow.addColorStop(0, pal.accent2 + "44");
    glow.addColorStop(0.4, pal.accent2 + "18");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = pal.accent2 + "77";
    ctx.beginPath();
    ctx.arc(moonX, 110, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#050912";
    ctx.beginPath();
    ctx.arc(moonX + 14, 98, 34, 0, Math.PI * 2);
    ctx.fill();

    var starCount = Math.max(46, Math.round((46 * vw) / VIEW_W));
    for (var i = 0; i < starCount; i++) {
      var starX = hash(i, state.bgSeed) * vw;
      var starY = hash(i + 40, state.bgSeed) * 250;
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(state.clock * 1.4 + i));
      ctx.fillStyle = "rgba(190,240,255," + (0.11 + 0.25 * tw) + ")";
      ctx.fillRect(starX, starY, 1.4, 1.4);
    }

    var offset = (state.cameraX * 0.25) % 240;
    var buildingCols = Math.ceil(vw / 240) + 3;
    for (var b = -1; b < buildingCols; b++) {
      var baseX = b * 240 - offset;
      for (var t = 0; t < 5; t++) {
        var r1 = hash(b * 5 + t, state.bgSeed);
        var r2 = hash(b * 11 + t, state.bgSeed + 3);
        var bw = 32 + r1 * 58;
        var bh = 60 + r2 * 150;
        var bx = baseX + t * 52 + r1 * 12;
        var by = 470 - bh;
        ctx.fillStyle = "rgba(9,18,30,0.82)";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = "rgba(56,249,215,0.07)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
        for (var wy = by + 10; wy < 460; wy += 16) {
          for (var wx = bx + 7; wx < bx + bw - 7; wx += 13) {
            if (hash(wx + wy, state.bgSeed + 9) > 0.58) {
              ctx.fillStyle = "rgba(56,249,215,0.13)";
              ctx.fillRect(wx, wy, 3, 4);
            }
          }
        }
      }
    }

    ctx.strokeStyle = "rgba(56,249,215,0.05)";
    ctx.lineWidth = 1;
    var gridOffset = (state.cameraX * 0.6) % 64;
    for (var gx = -gridOffset; gx < vw + 64; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 470);
      ctx.lineTo(gx - 80, vh);
      ctx.stroke();
    }
    for (var gy = 474; gy < vh; gy += 14) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(vw, gy);
      ctx.stroke();
    }
  }

  function drawPlatform(ctx, p, state, pal) {
    var x = p._x;
    var y = p._y;
    if (p._gone) return;
    if (p.secretLock && !state.flags.twist) {
      var near = Math.abs(x - state.player.x) < 220;
      if (near) {
        ctx.strokeStyle = "rgba(255,77,109,0.13)";
        ctx.setLineDash([3, 7]);
        ctx.strokeRect(x + 0.5, y + 0.5, p.w - 1, p.h - 1);
        ctx.setLineDash([]);
      }
      return;
    }

    if (p.type === "invisible") {
      // Truly invisible: no proximity outline.
      return;
    }

    var shaky =
      p.type === "crumble" && p._standT > 0
        ? Math.sin(state.clock * 46) * Math.min(2.4, p._standT * 8)
        : 0;
    var px = x + shaky;
    var fill = "#0a1622";
    var edge = pal.accent;
    if (p.type === "crumble") {
      fill = "#1a1208";
      edge = "#ff9f43";
    } else if (p.type === "moving") {
      fill = "#0e1226";
      edge = pal.accent2;
    }

    ctx.save();
    rr(ctx, px, y, p.w, p.h, Math.min(4, p.h / 2));
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = edge;
    ctx.globalAlpha *= 0.72;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = edge;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(px + 2, y, Math.max(0, p.w - 4), 2);
    ctx.globalAlpha = 1;

    if (p.type === "crumble") {
      ctx.strokeStyle = "rgba(255,159,67,0.5)";
      ctx.lineWidth = 1;
      for (var c = 12; c < p.w - 6; c += 24) {
        ctx.beginPath();
        ctx.moveTo(px + c, y + 3);
        ctx.lineTo(px + c - 5, y + p.h - 2);
        ctx.stroke();
      }
    }
    if (p.type === "moving") {
      ctx.fillStyle = pal.accent2;
      ctx.fillRect(px + p.w / 2 - 8, y + p.h / 2 - 1, 16, 2);
    }
    ctx.restore();
  }

  function drawHazards(ctx, h, state, pal) {
    var t = state.clock;
    if (h.kind === "spike" || h.kind === "slide") {
      var down = h.y < 110;
      ctx.fillStyle = "#ff4d6d";
      ctx.shadowColor = "#ff4d6d";
      ctx.shadowBlur = 8;
      var step = 10;
      for (var x = h.x; x < h.x + h.w - 2; x += step) {
        var w = Math.min(step, h.x + h.w - x);
        ctx.beginPath();
        if (down) {
          ctx.moveTo(x, h.y);
          ctx.lineTo(x + w / 2, h.y + h.h);
          ctx.lineTo(x + w, h.y);
        } else {
          ctx.moveTo(x, h.y + h.h);
          ctx.lineTo(x + w / 2, h.y);
          ctx.lineTo(x + w, h.y + h.h);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      return;
    }

    if (h.kind === "pop") {
      // Dormant spikes stay buried: no seam, no outline, no warning.
      if (!h._active) return;
      ctx.fillStyle = "#ff4d6d";
      ctx.shadowColor = "#ff4d6d";
      ctx.shadowBlur = 10;
      for (var px = h.x; px < h.x + h.w - 1; px += 9) {
        ctx.beginPath();
        ctx.moveTo(px, h.y + h.h);
        ctx.lineTo(px + 4.5, h.y);
        ctx.lineTo(px + 9, h.y + h.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      return;
    }

    if (h.kind === "drop") {
      if (h._gone) return;
      // Looks like a plain ceiling block: no label, no guide line, no jitter.
      ctx.save();
      rr(ctx, h.x, h.y, h.w, h.h, 2);
      ctx.fillStyle = "#0a111d";
      ctx.fill();
      ctx.strokeStyle = "rgba(130,170,200,0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "rgba(130,170,200,0.12)";
      for (var s = 0; s < h.h; s += 14) {
        ctx.fillRect(h.x + 4, h.y + s + 4, h.w - 8, 4);
      }
      ctx.fillStyle = "rgba(190,220,235,0.35)";
      ctx.fillRect(h.x + 3, h.y + 3, 2, 2);
      ctx.fillRect(h.x + h.w - 5, h.y + 3, 2, 2);
      ctx.fillRect(h.x + 3, h.y + h.h - 5, 2, 2);
      ctx.fillRect(h.x + h.w - 5, h.y + h.h - 5, 2, 2);
      ctx.restore();
      return;
    }

    if (h.kind === "saw") {
      var cx = h.x + h.w / 2;
      var cy = h.y + h.h / 2;
      var r = h.w / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 6);
      ctx.fillStyle = "#ff4d6d";
      ctx.shadowColor = "#ff4d6d";
      ctx.shadowBlur = 10;
      for (var k = 0; k < 8; k++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(-3, -r);
        ctx.lineTo(3, -r);
        ctx.lineTo(0, -r - 7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fillStyle = "#2a0a14";
      ctx.fill();
      ctx.strokeStyle = "#ff4d6d";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd166";
      ctx.fill();
      ctx.restore();
    }
  }

  function drawCoins(ctx, level, state) {
    for (var i = 0; i < level.coins.length; i++) {
      var c = level.coins[i];
      if (c._taken) continue;
      var wobble = Math.abs(Math.cos(state.clock * 3 + c._phase));
      var cx = c.x + 8;
      var cy = c.y + 8 + Math.sin(state.clock * 2.4 + c._phase) * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(Math.max(0.25, wobble), 1);
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fillStyle = "#ffd166";
      ctx.shadowColor = "#ffd166";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.strokeStyle = "#fff2b8";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    ctx.shadowBlur = 0;
  }

  function drawCheckpoints(ctx, level, state) {
    for (var i = 0; i < level.checkpoints.length; i++) {
      var cp = level.checkpoints[i];
      var active = cp._hit;
      var color =
        active && !cp.fake ? level.palette.accent : "rgba(190,220,235,0.7)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y);
      ctx.lineTo(cp.x, cp.y - 44);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y - 44);
      ctx.lineTo(cp.x + 17, cp.y - 36);
      ctx.lineTo(cp.x, cp.y - 28);
      ctx.closePath();
      ctx.fillStyle =
        active && !cp.fake ? level.palette.accent : "rgba(190,220,235,0.55)";
      ctx.fill();
      if (active) {
        ctx.fillStyle = cp.fake
          ? "rgba(190,220,235,0.55)"
          : "rgba(56,249,215,0.5)";
        ctx.fillRect(cp.x - 3, cp.y - 3, 6, 3);
      }
    }
  }

  function drawExits(ctx, level, state) {
    for (var i = 0; i < level.exits.length; i++) {
      var ex = level.exits[i];
      var pulse = 0.55 + 0.25 * Math.sin(state.clock * 3 + i);
      ctx.save();
      ctx.fillStyle = "rgba(56,249,215,0.12)";
      ctx.shadowColor = level.palette.accent;
      ctx.shadowBlur = 20;
      rr(ctx, ex.x + 4, ex.y + 4, ex.w - 8, ex.h - 8, 2);
      ctx.fillStyle = "rgba(6,20,20,0.9)";
      ctx.fill();
      ctx.strokeStyle = level.palette.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = level.palette.accent;
      ctx.globalAlpha = pulse;
      ctx.fillRect(ex.x + 10, ex.y + 12, ex.w - 20, ex.h - 22);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#03120f";
      ctx.font = "bold 9px ui-monospace,monospace";
      ctx.textAlign = "center";
      ctx.fillText("EXIT", ex.x + ex.w / 2, ex.y + ex.h / 2 + 3);
      ctx.textAlign = "left";
      ctx.restore();
    }
  }

  function drawSigns(ctx, level) {
    for (var i = 0; i < level.signs.length; i++) {
      var s = level.signs[i];
      ctx.fillStyle = "rgba(56,249,215,0.2)";
      ctx.fillRect(s.x, s.y - 14, 2, 14);
      ctx.font = "8px ui-monospace,monospace";
      ctx.textAlign = "left";
      var width = ctx.measureText(s.text).width;
      ctx.fillStyle = "rgba(3,8,14,0.75)";
      ctx.fillRect(s.x - 4, s.y - 26, width + 8, 12);
      ctx.fillStyle = "rgba(180,235,240,0.72)";
      ctx.fillText(s.text, s.x, s.y - 17);
    }
  }

  function drawPlayer(ctx, state) {
    var p = state.player;
    var flip = state.flags.gravityDir;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    ctx.scale(1, flip);
    var bob = Math.abs(p.vx) > 12 ? Math.sin(p.runPhase * 2) * 1 : 0;
    var swing = Math.sin(p.runPhase * 2) * 4;
    ctx.fillStyle = "#7c5cff";
    ctx.fillRect(-7, 8 + bob, 5, 8 + swing * 0.2);
    ctx.fillRect(2, 8 + bob, 5, 8 - swing * 0.2);
    ctx.fillStyle = "#38f9d7";
    ctx.shadowColor = "#38f9d7";
    ctx.shadowBlur = 10;
    ctx.fillRect(-9, -4 + bob, 18, 13);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(-9, -1 + bob, 18, 3);
    ctx.fillRect(p.face > 0 ? 7 : -15, 1 + bob, 8, 2);
    ctx.fillStyle = "#dff8ff";
    ctx.fillRect(-7, -14 + bob, 14, 11);
    ctx.fillStyle = "#08131d";
    ctx.fillRect(p.face > 0 ? 1 : -4, -10 + bob, 3, 3);
    ctx.fillStyle = "#38f9d7";
    ctx.fillRect(p.face > 0 ? 1.5 : -3.5, -9.5 + bob, 1.5, 1.5);
    ctx.strokeStyle = "#a855f7";
    ctx.beginPath();
    ctx.moveTo(0, -14 + bob);
    ctx.lineTo(0, -19 + bob);
    ctx.stroke();
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(-1.5, -21 + bob, 3, 3);
    ctx.restore();

    if (state.flags.dark) {
      ctx.fillStyle = "rgba(56,249,215,0.06)";
      ctx.beginPath();
      ctx.arc(
        p.x + p.w / 2,
        p.y + p.h / 2,
        6 + Math.sin(state.clock * 4) * 1.2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  function drawParticles(ctx, state) {
    var list = state.particles;
    for (var i = 0; i < list.length; i++) {
      var pt = list[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.max));
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawDarkness(ctx, state) {
    if (!state.flags.dark) return;
    var p = state.player;
    var sx = p.x + p.w / 2 - state.cameraX;
    var sy = p.y + p.h / 2;
    var flicker = 0.9 + Math.sin(state.clock * 17) * 0.03;
    var grad = ctx.createRadialGradient(sx, sy, 26, sx, sy, 230 * flicker);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.34, "rgba(2,4,10,0.45)");
    grad.addColorStop(0.72, "rgba(2,3,8,0.88)");
    grad.addColorStop(1, "rgba(1,2,6,0.97)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW(state), viewH(state));
  }

  function draw(state) {
    if (!state.ctx || !state.level) return;
    var ctx = state.ctx;
    var level = state.level;
    var pal = level.palette;
    var vw = viewW(state);
    var vh = viewH(state);
    var s = (state.scale || 1) * (state.dpr || 1);
    var shake = state.shake;
    var sx = shake ? (Math.random() * 2 - 1) * 8 * shake : 0;
    var sy = shake ? (Math.random() * 2 - 1) * 6 * shake : 0;

    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    drawBackground(ctx, state);

    ctx.save();
    ctx.translate(-state.cameraX + sx, sy);
    drawSigns(ctx, level);
    for (var i = 0; i < level.platforms.length; i++)
      drawPlatform(ctx, level.platforms[i], state, pal);
    for (var h = 0; h < level.hazards.length; h++)
      drawHazards(ctx, level.hazards[h], state, pal);
    drawCoins(ctx, level, state);
    drawCheckpoints(ctx, level, state);
    drawExits(ctx, level, state);
    drawPlayer(ctx, state);
    drawParticles(ctx, state);
    ctx.restore();

    drawDarkness(ctx, state);

    if (state.flash > 0) {
      ctx.globalAlpha = Math.min(0.55, state.flash);
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalAlpha = 1;
    }

    var progress = clamp((state.player.x + state.player.w) / level.width, 0, 1);
    ctx.fillStyle = "rgba(56,249,215,0.14)";
    ctx.fillRect(0, vh - 3, vw, 3);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0, vh - 3, vw * progress, 3);

    if (!state.reducedMotion) {
      var band = ((state.clock * 90) % (vh + 120)) - 120;
      var bandGrad = ctx.createLinearGradient(0, band, 0, band + 90);
      bandGrad.addColorStop(0, "rgba(255,255,255,0)");
      bandGrad.addColorStop(0.5, "rgba(120,255,240,0.025)");
      bandGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, band, vw, 90);
    }
  }

  // ---------------------------------------------------------------- exports
  var api = {
    ensure: ensure,
    create: function (tab) {
      if (!tab.alexState) {
        tab.alexState = createState(tab);
        registerState(tab.alexState);
      }
      return tab.alexState;
    },
    render: function (tab) {
      var state = ensure(tab);
      if (!state) return "";
      sync(state);
      window.setTimeout(function () {
        if (tab && tab.alexState === state) mount(tab);
      }, 0);
      return buildHtml(state);
    },
    mount: mount,
    handleAction: handleAction,
    handleKey: handleKey,
    updateHud: function (tab) {
      var state = ensure(tab);
      if (state) syncHud(state);
    },
    dispose: dispose,
    start: function (tab) {
      var state = ensure(tab);
      if (state) startRun(state);
    },
    _debug: {
      state: function (tab) {
        return tab && tab.alexState;
      },
      levels: function () {
        return (window.AlexAdventureLevels || {}).levels || [];
      },
      step: function (tab, dt) {
        var state = ensure(tab);
        if (state) update(state, dt || 1 / 60);
      },
      gotoLevel: function (tab, index) {
        var state = ensure(tab);
        if (state) loadLevel(state, index, { silent: true });
      },
      teleport: function (tab, x, y) {
        var state = ensure(tab);
        if (!state) return;
        state.player.x = x;
        state.player.y = y;
        state.player.vx = 0;
        state.player.vy = 0;
      },
      press: function (tab, key, down) {
        var state = ensure(tab);
        if (state) setHold(state, key, !!down);
      },
      finish: function (tab) {
        var state = ensure(tab);
        if (state) finishRun(state);
      },
    },
  };

  window.AlexAdventureGame = api;
})();
