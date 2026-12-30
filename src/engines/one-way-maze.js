/**
 * One Way Maze // RED CHAOS (Snake Arrow Edition)
 * Self-contained engine; game.js delegates to window.OneWayMazeGame.
 */
(function () {
  "use strict";

  var MAZE_ASSETS = [
    "assets/567bc56fa0250af30d3d006391229bb1-8ipqq.webp",
    "assets/ccbab2f3d2aff3753fb94ea96b71534e-gm12h.webp",
    "assets/kucing-kucing-meme-uxvei.webp",
  ];

  var MAZE_ID = "one-way-maze";
  var MAZE_STORE = "one_way_maze";
  var MAZE_DIRS = {
    up: { dr: -1, dc: 0, deg: 0, label: "atas" },
    right: { dr: 0, dc: 1, deg: 90, label: "kanan" },
    down: { dr: 1, dc: 0, deg: 180, label: "bawah" },
    left: { dr: 0, dc: -1, deg: 270, label: "kiri" },
  };
  var MAZE_DIR_KEYS = ["up", "right", "down", "left"];
  var MAZE_OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
  var MAZE_SHAFT_WIDTH = 0.12;
  var MAZE_CORNER_RADIUS = 0.24;
  var MAZE_HEAD_LENGTH = 0.28;
  var MAZE_HEAD_HALF_WIDTH = 0.145;
  var MAZE_HEAD_BASE_OFFSET = 0.08;
  var MAZE_BEHAVIOR_LABELS = {
    "direction-shuffle": "Direction Shuffle",
    "sudden-turn": "Sudden Turn",
    "move-backward": "Backward Crawl",
    "vanish-resurrect": "Vanish & Resurrect",
    reverse: "Reverse Movement",
    teleport: "Teleportation",
    resurrection: "Resurrection",
    multiplication: "Multiplication",
    "fake-death": "Fake Death",
    "mass-resurrection": "Mass Resurrection",
    extreme: "RED ALERT",
  };
  var MAZE_BLOCK_QUIPS = [
    "Its exit is blocked. The path is filing a complaint.",
    "That is not a shortcut, that is another path.",
    "You clicked a path. The universe said no.",
    "Another tail is in the way. Patience.",
    "The route is full. Like your schedule.",
    "That path is queued. You cut in line.",
    "Almost. Almost right. No.",
    "Otak: 1, refleks: 0.",
  ];
  var MAZE_OVER_QUIPS = [
    "Out of lives. The arrow paths win by a landslide.",
    "Game over. RNG sends its regards.",
    "You lost to a pile of arrow paths. Time to reflect.",
    "Your mental fortitude is more fragile than this maze.",
    "Try again. Or do not. The universe does not care.",
  ];

  function mazeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  function mazeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (e) {}
  }
  function mazeReadJson(key, fallback) {
    var raw = mazeStorageGet(key);
    if (!raw) return fallback;
    try {
      var value = JSON.parse(raw);
      return value == null ? fallback : value;
    } catch (e) {
      return fallback;
    }
  }
  function mazeWriteJson(key, value) {
    try {
      mazeStorageSet(key, JSON.stringify(value));
    } catch (e) {}
  }
  function mazeRandomDir() {
    return MAZE_DIR_KEYS[Math.floor(Math.random() * MAZE_DIR_KEYS.length)];
  }
  function mazeShuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  function mazeEsc(text) {
    var str = String(text == null ? "" : text);
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function mazeKey(r, c) {
    return r + "," + c;
  }
  function mazeCloneSnake(snake) {
    return {
      id: snake.id,
      dir: snake.dir,
      faceDir: snake.faceDir || snake.dir,
      red: !!snake.red,
      revives: snake.revives || 0,
      cells: snake.cells.map(function (cell) {
        return { r: cell.r, c: cell.c };
      }),
    };
  }
  function mazeFaceDir(cells, fallback) {
    if (cells && cells.length > 1) {
      var dr = cells[0].r - cells[1].r;
      var dc = cells[0].c - cells[1].c;
      for (var i = 0; i < MAZE_DIR_KEYS.length; i++) {
        var d = MAZE_DIRS[MAZE_DIR_KEYS[i]];
        if (d.dr === dr && d.dc === dc) return MAZE_DIR_KEYS[i];
      }
    }
    return fallback || "up";
  }
  function mazeCloneSnakes(snakes) {
    return snakes.map(mazeCloneSnake);
  }
  function mazeNewSnakeId(state) {
    state.nextSnakeId = (state.nextSnakeId || 1) + 1;
    return "ms" + state.nextSnakeId;
  }

  // -------------------------------------------------------------------------
  // Audio
  // -------------------------------------------------------------------------

  var MazeAudio = {
    ctx: null,
    muted: mazeStorageGet("portfolio." + MAZE_STORE + ".muted") === "1",
    init: function () {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          try {
            this.ctx.resume();
          } catch (e) {}
        }
        return;
      }
      try {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      } catch (e) {
        this.ctx = null;
      }
    },
    tone: function (freq, dur, type, vol, slideTo) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        var now = this.ctx.currentTime;
        var osc = this.ctx.createOscillator();
        var gain = this.ctx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(Math.max(20, freq), now);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(20, slideTo),
            now + dur,
          );
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(
          Math.max(0.001, vol || 0.05),
          now + 0.012,
        );
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      } catch (e) {}
    },
    noise: function (dur, vol) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        var len = Math.floor(this.ctx.sampleRate * Math.max(0.05, dur));
        var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        var src = this.ctx.createBufferSource();
        src.buffer = buf;
        var gain = this.ctx.createGain();
        gain.gain.value = vol || 0.06;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch (e) {}
    },
    play: function (kind) {
      if (this.muted) return;
      if (kind === "click") this.tone(620, 0.07, "triangle", 0.045, 900);
      else if (kind === "blocked") this.tone(150, 0.16, "square", 0.05, 70);
      else if (kind === "red") {
        this.tone(520, 0.22, "sawtooth", 0.045, 120);
        this.noise(0.12, 0.035);
      } else if (kind === "shuffle") {
        this.tone(300, 0.1, "square", 0.04, 700);
        this.tone(700, 0.1, "square", 0.035, 330);
      } else if (kind === "reverse")
        this.tone(420, 0.18, "sawtooth", 0.045, 180);
      else if (kind === "teleport") this.tone(880, 0.09, "sine", 0.04, 160);
      else if (kind === "resurrect" || kind === "multiply") {
        this.tone(330, 0.09, "triangle", 0.045, 440);
        this.tone(440, 0.09, "triangle", 0.04, 660);
        this.tone(660, 0.12, "triangle", 0.035, 880);
      } else if (kind === "fake") this.tone(260, 0.2, "sine", 0.035, 340);
      else if (kind === "mass" || kind === "extreme") {
        this.noise(0.28, 0.07);
        this.tone(180, 0.3, "sawtooth", 0.05, 90);
        this.tone(90, 0.35, "square", 0.04, 50);
      } else if (kind === "clear") {
        this.tone(523, 0.1, "triangle", 0.05);
        this.tone(659, 0.1, "triangle", 0.05);
        this.tone(784, 0.18, "triangle", 0.05);
      } else if (kind === "over") {
        this.tone(330, 0.18, "sawtooth", 0.05, 220);
        this.tone(220, 0.22, "sawtooth", 0.05, 110);
        this.tone(110, 0.4, "sawtooth", 0.05, 55);
      } else if (kind === "achievement") {
        this.tone(784, 0.08, "triangle", 0.05, 988);
        this.tone(1175, 0.16, "triangle", 0.04, 1319);
      } else if (kind === "scare") {
        this.noise(0.35, 0.12);
        this.tone(1400, 0.22, "square", 0.05, 180);
      } else if (kind === "start") {
        this.tone(392, 0.08, "triangle", 0.04, 523);
        this.tone(659, 0.12, "triangle", 0.04, 784);
      }
    },
  };
  MazeAudio.muted =
    mazeStorageGet("portfolio." + MAZE_STORE + ".muted") === "1";

  // -------------------------------------------------------------------------
  // LevelSolver — snakes are free when head path is clear of other snakes
  // -------------------------------------------------------------------------

  var LevelSolver = {
    key: mazeKey,
    occupancy: function (snakes) {
      var occ = {};
      for (var i = 0; i < snakes.length; i++) {
        var snake = snakes[i];
        for (var j = 0; j < snake.cells.length; j++) {
          occ[mazeKey(snake.cells[j].r, snake.cells[j].c)] = snake;
        }
      }
      return occ;
    },
    isFree: function (snake, occ, cols, rows) {
      if (!snake || !snake.cells || !snake.cells.length) return false;
      var d = MAZE_DIRS[snake.dir];
      if (!d) return false;
      var head = snake.cells[0];
      var r = head.r + d.dr;
      var c = head.c + d.dc;
      while (r >= 0 && r < rows && c >= 0 && c < cols) {
        var owner = occ[mazeKey(r, c)];
        if (owner && owner !== snake) return false;
        r += d.dr;
        c += d.dc;
      }
      return true;
    },
    solve: function (snakes, cols, rows) {
      var remaining = snakes.slice();
      var occ = this.occupancy(remaining);
      var progress = true;
      while (progress) {
        progress = false;
        var keep = [];
        for (var i = 0; i < remaining.length; i++) {
          var snake = remaining[i];
          if (this.isFree(snake, occ, cols, rows)) {
            progress = true;
            // Drop freed cells immediately instead of rebuilding the map.
            for (var j = 0; j < snake.cells.length; j++) {
              delete occ[mazeKey(snake.cells[j].r, snake.cells[j].c)];
            }
          } else {
            keep.push(snake);
          }
        }
        remaining = keep;
      }
      return remaining.length === 0;
    },
  };

  var ChaosValidator = {
    isValid: function (state) {
      if (!state || !state.cols || !state.rows || !state.snakes) return false;
      return LevelSolver.solve(state.snakes, state.cols, state.rows);
    },
  };

  var ArrowEngine = {
    key: mazeKey,
    occupancy: function (state) {
      return LevelSolver.occupancy(state.snakes);
    },
    snakeAt: function (state, r, c, occ) {
      var map = occ || this.occupancy(state);
      return map[mazeKey(r, c)] || null;
    },
    isFree: function (state, snake) {
      return LevelSolver.isFree(
        snake,
        this.occupancy(state),
        state.cols,
        state.rows,
      );
    },
    remove: function (state, snake) {
      if (!snake || !state || !Array.isArray(state.snakes)) return false;
      // Prefer object identity. Fall back to the stable snake id so a stale
      // occupancy reference can never leave the live arrow on the board.
      var idx = state.snakes.indexOf(snake);
      if (idx < 0 && snake.id != null) {
        idx = state.snakes.findIndex(function (item) {
          return item && item.id === snake.id;
        });
      }
      if (idx < 0) return false;
      var liveSnake = state.snakes[idx];
      var snapshot = mazeCloneSnake(liveSnake);
      state.snakes.splice(idx, 1);
      state.removed.push(snapshot);
      if (state.removed.length > 90) state.removed.shift();
      return snapshot;
    },
    count: function (state) {
      return state.snakes.length;
    },
    redCount: function (state) {
      var count = 0;
      for (var i = 0; i < state.snakes.length; i++)
        if (state.snakes[i].red) count++;
      return count;
    },
    cellCount: function (state) {
      var count = 0;
      for (var i = 0; i < state.snakes.length; i++)
        count += state.snakes[i].cells.length;
      return count;
    },
    emptyCells: function (state, occ) {
      var out = [];
      var map = occ || this.occupancy(state);
      for (var r = 0; r < state.rows; r++) {
        for (var c = 0; c < state.cols; c++) {
          if (!map[mazeKey(r, c)]) out.push({ r: r, c: c });
        }
      }
      return out;
    },
  };

  // -------------------------------------------------------------------------
  // DifficultyManager
  // -------------------------------------------------------------------------

  var DifficultyManager = {
    forLevel: function (level) {
      var lv = Math.max(1, Math.floor(level || 1));
      var cellDensity = Math.min(0.9, 0.86 + lv * 0.0025);
      var tailMax = Math.min(14, 6 + Math.floor(lv / 3));
      var behaviors = [];
      if (lv >= 3)
        behaviors.push(
          "sudden-turn",
          "move-backward",
          "vanish-resurrect",
          "direction-shuffle",
        );
      if (lv >= 4) behaviors.push("teleport", "resurrection");
      if (lv >= 5) behaviors.push("multiplication", "fake-death");
      if (lv >= 7) behaviors.push("mass-resurrection");
      return {
        cellDensity: cellDensity,
        tailMax: tailMax,
        behaviors: behaviors,
        chaos: Math.min(1, (lv - 1) / 18),
        lives: lv >= 25 ? 2 : 3,
        maxSnakes: Math.min(220, 80 + lv * 8),
      };
    },
  };

  // -------------------------------------------------------------------------
  // Grid sizing + dense labyrinth generator
  // -------------------------------------------------------------------------

  function mazeMeasureBoard() {
    if (typeof document !== "undefined") {
      var root = document.querySelector('[data-game-root="one-way-maze"]');
      var wrap = root && root.querySelector(".mz-board-wrap");
      if (wrap) {
        var w = wrap.clientWidth;
        var h = wrap.clientHeight;
        if (w > 80 && h > 80) return { w: w, h: h };
      }
    }
    return { w: 760, h: 520 };
  }

  function mazeGridForLevel(level) {
    var lv = Math.max(1, Math.floor(level || 1));
    var box = mazeMeasureBoard();
    // Begin with larger cells (a smaller, easier-to-read board) and gradually
    // increase the grid resolution as levels become harder.
    var cell = Math.max(14, 30 - Math.min(16, (lv - 1) * 0.8));
    var maxCells = Math.min(2200, 650 + lv * 130);
    var cols = 12;
    var rows = 12;
    for (var guard = 0; guard < 80; guard++) {
      cols = Math.min(96, Math.max(10, Math.round(box.w / cell)));
      rows = Math.min(100, Math.max(10, Math.round(box.h / cell)));
      if (cols * rows <= maxCells || cell >= 48) break;
      cell += 2;
    }
    return { cols: cols, rows: rows, cell: cell };
  }

  var LevelGenerator = {
    headRay: function (head, dir, cols, rows) {
      var out = [];
      var d = MAZE_DIRS[dir];
      if (!d) return out;
      var r = head.r + d.dr;
      var c = head.c + d.dc;
      while (r >= 0 && r < rows && c >= 0 && c < cols) {
        out.push({ r: r, c: c });
        r += d.dr;
        c += d.dc;
      }
      return out;
    },
    rayMap: function (ray) {
      var map = {};
      for (var i = 0; i < ray.length; i++)
        map[mazeKey(ray[i].r, ray[i].c)] = true;
      return map;
    },
    growTail: function (head, dir, length, occ, cols, rows, raySet) {
      var used = {};
      used[mazeKey(head.r, head.c)] = true;
      var path = [];
      var last = { r: head.r, c: head.c };
      var lastStep = null;
      for (var step = 0; step < length; step++) {
        var opts = [];
        var total = 0;
        for (var di = 0; di < 4; di++) {
          var dd = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ][di];
          var nr = last.r + dd[0];
          var nc = last.c + dd[1];
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (
            used[mazeKey(nr, nc)] ||
            occ[mazeKey(nr, nc)] ||
            raySet[mazeKey(nr, nc)]
          )
            continue;
          var weight = 1;
          if (step === 0) {
            var bd = MAZE_DIRS[dir];
            if (dd[0] !== -bd.dr || dd[1] !== -bd.dc) continue;
            weight = 1;
          } else {
            if (lastStep && dd[0] === lastStep.dr && dd[1] === lastStep.dc)
              weight = 7;
            else if (
              lastStep &&
              dd[0] === -lastStep.dr &&
              dd[1] === -lastStep.dc
            )
              continue;
            else weight = 2;
          }
          opts.push({ r: nr, c: nc, dr: dd[0], dc: dd[1], weight: weight });
          total += weight;
        }
        if (!opts.length) break;
        var pick = Math.random() * total;
        var chosen = opts[opts.length - 1];
        for (var oi = 0; oi < opts.length; oi++) {
          pick -= opts[oi].weight;
          if (pick <= 0) {
            chosen = opts[oi];
            break;
          }
        }
        last = { r: chosen.r, c: chosen.c };
        lastStep = { dr: chosen.dr, dc: chosen.dc };
        used[mazeKey(last.r, last.c)] = true;
        path.push({ r: last.r, c: last.c });
      }
      return path;
    },
    blockingScore: function (cells, occ, existingSnakes, cols, rows) {
      var own = {};
      for (var i = 0; i < cells.length; i++)
        own[mazeKey(cells[i].r, cells[i].c)] = true;
      var score = 0;
      for (var s = 0; s < existingSnakes.length; s++) {
        var snake = existingSnakes[s];
        var head = snake.cells[0];
        var d = MAZE_DIRS[snake.dir];
        if (!d) continue;
        var r = head.r + d.dr;
        var c = head.c + d.dc;
        var guard = 0;
        while (
          r >= 0 &&
          r < rows &&
          c >= 0 &&
          c < cols &&
          guard++ < cols + rows
        ) {
          var k = mazeKey(r, c);
          if (own[k]) {
            score++;
            break;
          }
          if (occ[k]) break;
          r += d.dr;
          c += d.dc;
        }
      }
      return score;
    },
    buildSnakes: function (cells, cols, rows, diff) {
      var snakes = [];
      var occ = {};
      var totalCells = 0;
      var wanted = Math.max(20, Math.floor(cells.length * diff.cellDensity));
      var maxSnakes = Math.min(
        diff.maxSnakes,
        Math.floor(cells.length / 2),
        260,
      );
      var id = 0;
      var failStreak = 0;
      while (
        snakes.length < maxSnakes &&
        totalCells < wanted &&
        failStreak < 5
      ) {
        var heads = [];
        for (var ci = 0; ci < cells.length; ci++) {
          if (!occ[mazeKey(cells[ci].r, cells[ci].c)]) heads.push(cells[ci]);
        }
        if (!heads.length) break;
        mazeShuffle(heads);
        var sample = heads.slice(0, Math.min(heads.length, 30));
        var candidates = [];
        for (var hi = 0; hi < sample.length; hi++) {
          var head = sample[hi];
          for (var di = 0; di < MAZE_DIR_KEYS.length; di++) {
            var dir = MAZE_DIR_KEYS[di];
            var ray = this.headRay(head, dir, cols, rows);
            var raySet = this.rayMap(ray);
            var len = Math.max(
              1,
              Math.round(diff.tailMax * (0.6 + Math.random() * 0.4)),
            );
            var tail = this.growTail(head, dir, len, occ, cols, rows, raySet);
            if (!tail.length) continue;
            var snakeCells = [{ r: head.r, c: head.c }].concat(tail);
            var score = this.blockingScore(snakeCells, occ, snakes, cols, rows);
            candidates.push({ cells: snakeCells, dir: dir, score: score });
          }
        }
        if (!candidates.length) break;
        candidates.sort(function (a, b) {
          return b.score - a.score;
        });
        var accepted = false;
        var tries = Math.min(candidates.length, 10);
        for (var pi = 0; pi < tries; pi++) {
          var chosen = candidates[pi];
          var snake = {
            id: "gen" + ++id,
            dir: chosen.dir,
            faceDir: mazeFaceDir(chosen.cells, chosen.dir),
            red: false,
            revives: 0,
            cells: chosen.cells,
          };
          snakes.push(snake);
          if (LevelSolver.solve(snakes, cols, rows)) {
            for (var mi = 0; mi < chosen.cells.length; mi++) {
              occ[mazeKey(chosen.cells[mi].r, chosen.cells[mi].c)] = true;
            }
            totalCells += chosen.cells.length;
            accepted = true;
            break;
          }
          snakes.pop();
        }
        if (!accepted) failStreak++;
        else failStreak = 0;
      }
      return snakes;
    },
    fillGaps: function (snakes, cols, rows, targetCells) {
      var occ = LevelSolver.occupancy(snakes);
      var total = 0;
      for (var si = 0; si < snakes.length; si++)
        total += snakes[si].cells.length;
      var maxExtra = Math.max(0, targetCells - total);
      if (!maxExtra || !snakes.length) return snakes;
      var added = 0;
      var guard = 0;
      while (added < maxExtra && guard++ < 320) {
        var progressed = false;
        var order = snakes.slice();
        mazeShuffle(order);
        for (var oi = 0; oi < order.length && added < maxExtra; oi++) {
          var snake = order[oi];
          var head = snake.cells[0];
          var raySet = this.rayMap(this.headRay(head, snake.dir, cols, rows));
          var tail = snake.cells[snake.cells.length - 1];
          var dirs = [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ];
          mazeShuffle(dirs);
          var extended = false;
          for (var ddi = 0; ddi < dirs.length; ddi++) {
            var nr = tail.r + dirs[ddi][0];
            var nc = tail.c + dirs[ddi][1];
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            var nk = mazeKey(nr, nc);
            if (occ[nk] || raySet[nk]) continue;
            var oldCells = snake.cells;
            snake.cells = oldCells.concat([{ r: nr, c: nc }]);
            if (LevelSolver.solve(snakes, cols, rows)) {
              occ[nk] = snake;
              added++;
              progressed = true;
              extended = true;
              break;
            }
            snake.cells = oldCells;
          }
          if (extended) continue;
        }
        if (!progressed) break;
      }
      return snakes;
    },
    generate: function (level) {
      var diff = DifficultyManager.forLevel(level);
      for (var attempt = 0; attempt < 10; attempt++) {
        var dims = mazeGridForLevel(level);
        var cols = dims.cols;
        var rows = dims.rows;
        var cells = [];
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) cells.push({ r: r, c: c });
        }
        var snakes = this.buildSnakes(cells, cols, rows, diff);
        if (snakes.length < 3) continue;
        var targetCells = Math.floor(cols * rows * diff.cellDensity);
        snakes = this.fillGaps(snakes, cols, rows, targetCells);
        if (!LevelSolver.solve(snakes, cols, rows)) continue;
        var order = [];
        for (var si = 0; si < snakes.length; si++) order.push(si);
        mazeShuffle(order);
        // Exactly level - 1 red arrows (level 1 = none, level 2 = 1, ...).
        var redCount = Math.max(0, Math.min(level - 1, snakes.length - 1));
        for (var ri = 0; ri < redCount; ri++) snakes[order[ri]].red = true;
        return {
          cols: cols,
          rows: rows,
          level: level,
          snakes: snakes,
          redCount: redCount,
          target: Math.max(20, Math.floor(cells.length * diff.cellDensity)),
          diff: diff,
        };
      }
      var fallbackCols = 16;
      var fallbackRows = 22;
      var fcells = [];
      for (var fr = 0; fr < fallbackRows; fr++) {
        for (var fc = 0; fc < fallbackCols; fc++) fcells.push({ r: fr, c: fc });
      }
      var fSnakes = this.buildSnakes(fcells, fallbackCols, fallbackRows, diff);
      return {
        cols: fallbackCols,
        rows: fallbackRows,
        level: level,
        snakes: fSnakes,
        redCount: 0,
        target: Math.floor(fcells.length * diff.cellDensity),
        diff: diff,
      };
    },
  };

  // -------------------------------------------------------------------------
  // ChaosManager
  // -------------------------------------------------------------------------

  var ChaosManager = {
    pickBehavior: function (state) {
      var diff = state.diff || DifficultyManager.forLevel(state.level);
      var pool = diff.behaviors.slice();
      if (!pool.length) return "fake-death";
      var weighted = [];
      for (var i = 0; i < pool.length; i++) {
        var id = pool[i];
        var weight = 10;
        if (id === "extreme")
          weight = 2 + Math.min(10, Math.max(0, state.level - 9) * 0.8);
        if (id === "fake-death") weight = 6;
        if (id === "mass-resurrection") weight = 6;
        if (id === "sudden-turn") weight = 18;
        if (id === "move-backward") weight = 18;
        if (id === "vanish-resurrect") weight = 18;
        if (id === "direction-shuffle") weight = 6;
        for (var w = 0; w < weight; w++) weighted.push(id);
      }
      return weighted[Math.floor(Math.random() * weighted.length)];
    },
    shouldJumpscare: function (state) {
      if (state.level < 5) return false;
      var now = Date.now();
      if (now - (state.lastScareAt || 0) < 15000) return false;
      var chance = Math.min(
        0.08,
        (state.level - 4) * 0.004 + (state.diff ? state.diff.chaos : 0) * 0.02,
      );
      return Math.random() < chance;
    },
    shouldFakeError: function (state) {
      if (state.level < 4) return false;
      var chance = Math.min(0.1, (state.level - 3) * 0.005);
      return Math.random() < chance;
    },
  };

  // -------------------------------------------------------------------------
  // RedArrowEngine
  // -------------------------------------------------------------------------

  function mazeAddFx(state, fx) {
    if (!state.fx) state.fx = [];
    fx.until = fx.until || Date.now() + 400;
    state.fx.push(fx);
    if (state.fx.length > 50) state.fx.splice(0, state.fx.length - 50);
  }

  function mazeAddSpawnFx(state, cells) {
    var now = Date.now();
    for (var i = 0; i < cells.length; i++) {
      mazeAddFx(state, {
        type: "spawn",
        r: cells[i].r,
        c: cells[i].c,
        until: now + 430,
      });
    }
  }

  function mazeCellsFree(state, cells, ignoreSnake) {
    var others = state.snakes;
    if (ignoreSnake) {
      others = others.filter(function (s) {
        return s !== ignoreSnake;
      });
    }
    var occ = LevelSolver.occupancy(others);
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      if (
        cell.r < 0 ||
        cell.r >= state.rows ||
        cell.c < 0 ||
        cell.c >= state.cols
      )
        return false;
      if (occ[mazeKey(cell.r, cell.c)]) return false;
    }
    return true;
  }

  function mazePushSnake(state, cells, dir, red, revives) {
    var snake = {
      id: mazeNewSnakeId(state),
      dir: dir,
      faceDir: mazeFaceDir(cells, dir),
      red: !!red,
      revives: revives || 0,
      cells: cells.map(function (cell) {
        return { r: cell.r, c: cell.c };
      }),
    };
    state.snakes.push(snake);
    return snake;
  }

  function mazeTrySpawnSnake(state, near, maxTail) {
    if (state.snakes.length >= (state.snakeCap || 160)) return null;
    var occ = LevelSolver.occupancy(state.snakes);
    var empties = ArrowEngine.emptyCells(state, occ);
    if (!empties.length) return null;
    if (near) {
      empties.sort(function (a, b) {
        var da = Math.abs(a.r - near.r) + Math.abs(a.c - near.c);
        var db = Math.abs(b.r - near.r) + Math.abs(b.c - near.c);
        return da - db;
      });
      var close = empties.slice(0, Math.max(8, Math.min(empties.length, 26)));
      mazeShuffle(close);
      empties = close.concat(empties.slice(close.length));
    } else {
      mazeShuffle(empties);
    }
    var tries = Math.min(empties.length, 34);
    for (var t = 0; t < tries; t++) {
      var head = empties[t];
      var dir = mazeRandomDir();
      var ray = LevelGenerator.headRay(head, dir, state.cols, state.rows);
      var raySet = LevelGenerator.rayMap(ray);
      var len = 1 + Math.floor(Math.random() * Math.max(1, maxTail || 2));
      var tail = LevelGenerator.growTail(
        head,
        dir,
        len,
        occ,
        state.cols,
        state.rows,
        raySet,
      );
      if (!tail.length) continue;
      var cells = [{ r: head.r, c: head.c }].concat(tail);
      state.snakes.push({
        id: mazeNewSnakeId(state),
        dir: dir,
        faceDir: mazeFaceDir(cells, dir),
        red: Math.random() < 0.28,
        revives: 0,
        cells: cells,
      });
      if (ChaosValidator.isValid(state))
        return state.snakes[state.snakes.length - 1];
      state.snakes.pop();
    }
    return null;
  }

  function mazeTryResurrect(state, pool, maxAdd) {
    var added = 0;
    mazeShuffle(pool);
    for (var i = 0; i < pool.length && added < maxAdd; i++) {
      if (state.snakes.length >= (state.snakeCap || 160)) break;
      var cand = pool[i];
      var revives = (cand.revives || 0) + 1;
      var revivedRed = revives > 0 ? false : !!cand.red;
      var variants = [cand.cells.slice(0)];
      for (var L = cand.cells.length - 1; L >= 1; L--) {
        variants.push(cand.cells.slice(0, L));
      }
      var restored = false;
      for (var vi = 0; vi < variants.length; vi++) {
        var variant = variants[vi];
        if (!mazeCellsFree(state, variant, null)) continue;
        var snake = {
          id: mazeNewSnakeId(state),
          dir: cand.dir,
          faceDir: revivedRed ? cand.faceDir || cand.dir : cand.dir,
          red: revivedRed,
          revives: revives,
          cells: mazeCloneSnake(cand).cells.slice(0, variant.length),
        };
        state.snakes.push(snake);
        if (ChaosValidator.isValid(state)) {
          added++;
          restored = true;
          state.removed = state.removed.filter(function (x) {
            return x !== cand;
          });
          mazeAddSpawnFx(state, snake.cells);
          break;
        }
        state.snakes.pop();
      }
      if (restored) continue;
    }
    return added;
  }

  function mazeTryTeleport(state, snake) {
    var cols = state.cols;
    var rows = state.rows;
    var others = state.snakes.filter(function (s) {
      return s !== snake;
    });
    var occ = LevelSolver.occupancy(others);
    var oldCells = snake.cells;
    var oldDir = snake.dir;
    var oldFaceDir = snake.faceDir;
    for (var attempt = 0; attempt < 40; attempt++) {
      var dr =
        Math.floor(Math.random() * (rows + 4)) - Math.floor((rows + 4) / 2);
      var dc =
        Math.floor(Math.random() * (cols + 4)) - Math.floor((cols + 4) / 2);
      if (dr === 0 && dc === 0) continue;
      var cells = [];
      var ok = true;
      for (var i = 0; i < oldCells.length; i++) {
        var nr = oldCells[i].r + dr;
        var nc = oldCells[i].c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
          ok = false;
          break;
        }
        if (occ[mazeKey(nr, nc)]) {
          ok = false;
          break;
        }
        cells.push({ r: nr, c: nc });
      }
      if (!ok) continue;
      snake.cells = cells;
      if (ChaosValidator.isValid(state)) {
        mazeAddSpawnFx(state, cells);
        return true;
      }
      snake.cells = oldCells;
      snake.dir = oldDir;
      snake.faceDir = oldFaceDir;
    }
    return false;
  }

  function mazePreviewMotion(behavior) {
    if (behavior === "sudden-turn") {
      return {
        type: "turn",
        forward: 1 + Math.floor(Math.random() * 3),
        turn: Math.random() < 0.5 ? "left" : "right",
      };
    }
    if (behavior === "move-backward") return { type: "backward" };
    if (behavior === "vanish-resurrect" || behavior === "fake-death")
      return { type: "vanish" };
    if (behavior === "extreme") {
      return {
        type: "turn",
        forward: 2,
        turn: Math.random() < 0.5 ? "left" : "right",
      };
    }
    return { type: "straight" };
  }

  function mazeMotionSteps(state, snake, motion) {
    var faceDir = snake.faceDir || snake.dir;
    var steps = [];
    var limit = state.cols + state.rows + 6;
    var k;
    if (motion.type === "backward") {
      var tail = snake.cells[snake.cells.length - 1];
      var bDir = MAZE_OPPOSITE[faceDir] || "up";
      var bd = MAZE_DIRS[bDir] || MAZE_DIRS.up;
      for (k = 1; k <= limit; k++) {
        var br = tail.r + bd.dr * k;
        var bc = tail.c + bd.dc * k;
        if (br < 0 || br >= state.rows || bc < 0 || bc >= state.cols) break;
        steps.push({ r: br, c: bc, dir: bDir });
      }
      return steps;
    }
    var head = snake.cells[0];
    var d = MAZE_DIRS[faceDir] || MAZE_DIRS.up;
    var forward =
      motion.type === "turn"
        ? Math.max(1, Math.min(4, motion.forward || 2))
        : 0;
    var cur = { r: head.r, c: head.c };
    for (k = 0; k < forward; k++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      if (cur.r < 0 || cur.r >= state.rows || cur.c < 0 || cur.c >= state.cols)
        break;
      steps.push({ r: cur.r, c: cur.c, dir: faceDir });
    }
    var tDir = null;
    if (motion.type === "turn" && steps.length >= forward) {
      tDir = mazeTurnDir(faceDir, motion.turn === "left" ? "left" : "right");
      d = MAZE_DIRS[tDir] || MAZE_DIRS.up;
    }
    for (k = 0; k < limit; k++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      if (cur.r < 0 || cur.r >= state.rows || cur.c < 0 || cur.c >= state.cols)
        break;
      steps.push({ r: cur.r, c: cur.c, dir: tDir || faceDir });
    }
    return steps;
  }

  function mazeMotionCollision(state, snake, motion) {
    if (!motion || motion.type === "vanish") return null;
    var occ = {};
    for (var i = 0; i < state.snakes.length; i++) {
      var other = state.snakes[i];
      if (other === snake) continue;
      for (var j = 0; j < other.cells.length; j++) {
        occ[mazeKey(other.cells[j].r, other.cells[j].c)] = true;
      }
    }
    var steps = mazeMotionSteps(state, snake, motion);
    for (var k = 0; k < steps.length; k++) {
      if (occ[mazeKey(steps[k].r, steps[k].c)]) {
        return {
          hit: true,
          stop: k,
          cell: steps[k],
          moveDir: steps[k].dir,
          motion: motion,
        };
      }
    }
    return null;
  }

  function mazeStoppedCells(state, snake, collision) {
    var stop = collision.stop;
    if (stop < 1) return null;
    var faceDir = snake.faceDir || snake.dir;
    var backward = collision.motion.type === "backward";
    if (
      !backward &&
      collision.motion.type === "turn" &&
      stop >= (collision.motion.forward || 2)
    )
      return null;
    var moveDir = backward ? MAZE_OPPOSITE[faceDir] || "up" : faceDir;
    var rev = backward ? snake.cells.slice().reverse() : snake.cells.slice();
    var others = state.snakes.filter(function (x) {
      return x !== snake;
    });
    var occ = LevelSolver.occupancy(others);
    var out = [];
    var seen = {};
    for (var k = 0; k < rev.length; k++) {
      var pt = mazeExitPoint(rev, moveDir, stop, k);
      var cell = { r: Math.round(pt.y - 0.5), c: Math.round(pt.x - 0.5) };
      var key = mazeKey(cell.r, cell.c);
      if (
        cell.r < 0 ||
        cell.r >= state.rows ||
        cell.c < 0 ||
        cell.c >= state.cols
      )
        return null;
      if (occ[key] || seen[key]) return null;
      seen[key] = true;
      out.push(cell);
    }
    if (backward) out.reverse();
    var oldCells = snake.cells;
    snake.cells = out;
    var valid = ChaosValidator.isValid(state);
    snake.cells = oldCells;
    return valid ? out : null;
  }

  function mazeFlushPendingRespawn(tab, state, helpers) {
    if (state.respawnTimer) {
      clearTimeout(state.respawnTimer);
      state.respawnTimer = null;
    }
    var pending = state.pendingRespawn;
    if (!pending) return;
    state.pendingRespawn = null;
    if (tab.mazeState !== state || state.status !== "playing") return;
    var back = mazeTryResurrect(state, pending.pool, pending.want);
    state.message = back
      ? "Vanish & Resurrect: " + back + " path(s) returned from the void."
      : "Vanish: the path disappeared. Nobody came back. Awkward.";
    if (back && (!helpers || !helpers.muted)) MazeAudio.play("resurrect");
    if (helpers && typeof helpers.render === "function") helpers.render();
    mazeScheduleRefresh(tab, helpers);
  }

  var RedArrowEngine = {
    apply: function (state, behavior, presetMotion) {
      var snapshotSnakes = mazeCloneSnakes(state.snakes);
      var snapshotRemoved = mazeCloneSnakes(state.removed);
      var result = {
        behavior: behavior,
        ok: true,
        message: "",
        sound: "red",
        big: false,
        motion: { type: "straight" },
      };
      var now = Date.now();
      var ok = true;

      if (behavior === "sudden-turn") {
        result.motion = presetMotion || {
          type: "turn",
          forward: 1 + Math.floor(Math.random() * 3),
          turn: Math.random() < 0.5 ? "left" : "right",
        };
        result.message =
          "Sudden Turn: the path lunges forward, then swerves. The head lied.";
        result.sound = "reverse";
      } else if (behavior === "move-backward") {
        result.motion = { type: "backward" };
        result.message =
          "Backward Crawl: the path reverses out. Wrong way, right chaos.";
        result.sound = "reverse";
      } else if (behavior === "vanish-resurrect") {
        result.motion = { type: "vanish" };
        var vPool = state.removed.slice(
          0,
          Math.max(0, state.removed.length - 1),
        );
        if (!vPool.length) vPool = state.removed.slice();
        var vWant = Math.max(
          1,
          Math.min(
            5,
            1 +
              Math.floor(
                Math.random() * Math.min(5, Math.max(1, vPool.length)),
              ),
          ),
        );
        result.pending = { pool: vPool.slice(), want: vWant };
        result.message =
          "Vanish: the path disappears... something is coming back.";
        result.sound = "fake";
        result.big = false;
      } else if (behavior === "direction-shuffle") {
        var keys = state.snakes.slice();
        if (!keys.length) ok = false;
        else {
          mazeShuffle(keys);
          var count = Math.min(keys.length, 1 + Math.floor(Math.random() * 3));
          for (var i = 0; i < count; i++) {
            var target = keys[i];
            if (target.red) {
              target.dir = mazeTurnDir(
                target.faceDir || target.dir,
                Math.random() < 0.5 ? "left" : "right",
              );
            } else {
              target.dir = mazeRandomDir();
              target.faceDir = target.dir;
            }
          }
          if (!ChaosValidator.isValid(state)) ok = false;
          else {
            result.message =
              "Direction Shuffle: arrow directions shuffled. RNG is working overtime.";
            result.sound = "shuffle";
          }
        }
      } else if (behavior === "reverse") {
        if (!state.snakes.length) ok = false;
        else {
          var rs =
            state.snakes[Math.floor(Math.random() * state.snakes.length)];
          rs.dir = MAZE_OPPOSITE[rs.dir] || "up";
          if (!rs.red) rs.faceDir = rs.dir;
          if (!ChaosValidator.isValid(state)) ok = false;
          else {
            result.message = "Reverse Movement: one path reversed. Plot twist.";
            result.sound = "reverse";
          }
        }
      } else if (behavior === "teleport") {
        if (!state.snakes.length) ok = false;
        else {
          var ts =
            state.snakes[Math.floor(Math.random() * state.snakes.length)];
          if (mazeTryTeleport(state, ts)) {
            result.message = "Teleportation: a path moved without permission.";
            result.sound = "teleport";
          } else ok = false;
        }
      } else if (behavior === "resurrection") {
        var pool = state.removed.slice(
          0,
          Math.max(0, state.removed.length - 1),
        );
        if (!pool.length) pool = state.removed.slice();
        var back = mazeTryResurrect(state, pool, 2);
        if (!back) ok = false;
        else {
          result.message =
            "Resurrection: " + back + " path(s) rose from the grave.";
          result.sound = "resurrect";
        }
      } else if (behavior === "multiplication") {
        var source = state.removed[state.removed.length - 1];
        var sourceHead = source && source.cells.length ? source.cells[0] : null;
        var addLimit = Math.min(
          3,
          Math.max(0, (state.snakeCap || 160) - state.snakes.length),
        );
        var added = 0;
        while (added < addLimit) {
          var spawned = mazeTrySpawnSnake(state, sourceHead, 2);
          if (!spawned) break;
          added++;
        }
        if (!added) ok = false;
        else {
          result.message =
            "Multiplication: +" +
            added +
            " path(s). Do not ask where they came from.";
          result.sound = "multiply";
        }
      } else if (behavior === "fake-death") {
        var last = state.removed[state.removed.length - 1];
        if (last && mazeCellsFree(state, last.cells, null)) {
          var fd = {
            id: mazeNewSnakeId(state),
            dir: last.dir,
            faceDir: last.dir,
            red: false,
            revives: (last.revives || 0) + 1,
            cells: mazeCloneSnake(last).cells,
          };
          state.snakes.push(fd);
          state.fakeUntil = now + 520;
          state.fakeCell = { r: last.cells[0].r, c: last.cells[0].c };
          mazeAddSpawnFx(state, fd.cells);
          state.removed = state.removed.filter(function (x) {
            return x !== last;
          });
          result.message =
            "Fake Death: the path faked its death, then came back. It just wants attention.";
          result.motion = { type: "vanish" };
        } else {
          result.message = "Fake Death: no corpse to resurrect. Awkward.";
          result.motion = { type: "vanish" };
        }
        result.sound = "fake";
      } else if (behavior === "mass-resurrection") {
        var pool2 = state.removed.slice(
          0,
          Math.max(0, state.removed.length - 1),
        );
        if (!pool2.length) pool2 = state.removed.slice();
        var capRoom = Math.max(
          0,
          (state.snakeCap || 160) - state.snakes.length,
        );
        var want = Math.min(
          pool2.length,
          Math.max(
            2,
            Math.round(
              pool2.length * (0.45 + Math.min(0.2, state.level * 0.005)),
            ),
          ),
          capRoom,
        );
        var back2 = mazeTryResurrect(state, pool2, want);
        if (!back2) ok = false;
        else {
          result.message =
            "Mass Resurrection: " +
            back2 +
            " paths returned from the underworld.";
          result.sound = "mass";
          result.big = true;
        }
      } else if (behavior === "extreme") {
        var changed = 0;
        var exList = state.snakes.slice();
        mazeShuffle(exList);
        var dirChanges = Math.min(
          exList.length,
          2 + Math.floor(Math.random() * 4),
        );
        for (var di = 0; di < dirChanges; di++) {
          var s = exList[di];
          var oldDir = s.dir;
          var oldFace = s.faceDir;
          s.dir = s.red
            ? mazeTurnDir(
                s.faceDir || s.dir,
                Math.random() < 0.5 ? "left" : "right",
              )
            : mazeRandomDir();
          if (!s.red) s.faceDir = s.dir;
          if (ChaosValidator.isValid(state)) changed++;
          else {
            s.dir = oldDir;
            s.faceDir = oldFace;
          }
        }
        var spawnTries = Math.min(
          2,
          Math.max(0, (state.snakeCap || 160) - state.snakes.length),
        );
        for (var sp = 0; sp < spawnTries; sp++) {
          if (mazeTrySpawnSnake(state, null, 2)) changed++;
        }
        var pool3 = state.removed.slice(
          0,
          Math.max(0, state.removed.length - 1),
        );
        if (!pool3.length) pool3 = state.removed.slice();
        var exBack = mazeTryResurrect(state, pool3, 2);
        changed += exBack;
        if (!changed) ok = false;
        else {
          result.message = "RED ALERT: total chaos. The grid is traumatized.";
          result.sound = "extreme";
          result.big = true;
          result.motion = presetMotion || {
            type: "turn",
            forward: 2,
            turn: Math.random() < 0.5 ? "left" : "right",
          };
        }
      } else {
        ok = false;
      }

      if (ok && !ChaosValidator.isValid(state)) ok = false;
      if (!ok) {
        state.snakes = snapshotSnakes;
        state.removed = snapshotRemoved;
        result.ok = false;
        result.message =
          "Chaos rejected by the universe. Nothing changed. (Tired yet?)";
        result.sound = "fake";
        result.big = false;
      }
      return result;
    },
  };

  // -------------------------------------------------------------------------
  // Achievements & persistence
  // -------------------------------------------------------------------------

  var MAZE_ACHIEVEMENTS = [
    {
      id: "first_arrow",
      name: "First Arrow",
      desc: "Remove one arrow path.",
      check: function (c) {
        return c.stats.removed >= 1;
      },
    },
    {
      id: "red_flag",
      name: "Red Flag Collector",
      desc: "Click 10 red paths.",
      check: function (c) {
        return c.stats.redClicks >= 10;
      },
    },
    {
      id: "rng_victim",
      name: "RNG Victim",
      desc: "Experience 5 different chaos types.",
      check: function (c) {
        return c.behaviorCount >= 5;
      },
    },
    {
      id: "level3",
      name: "Level Up, Mental Down",
      desc: "Reach level 3.",
      check: function (c) {
        return c.stats.bestLevel >= 3;
      },
    },
    {
      id: "level7",
      name: "Chaos Connoisseur",
      desc: "Reach level 7.",
      check: function (c) {
        return c.stats.bestLevel >= 7;
      },
    },
    {
      id: "level10",
      name: "Professional Masochist",
      desc: "Reach level 10.",
      check: function (c) {
        return c.stats.bestLevel >= 10;
      },
    },
    {
      id: "resurrect",
      name: "Arrow Witch Doctor",
      desc: "Trigger Resurrection.",
      check: function (c) {
        return !!c.stats.behaviors.resurrection;
      },
    },
    {
      id: "mass",
      name: "Graveyard Opened",
      desc: "Trigger Mass Resurrection.",
      check: function (c) {
        return !!c.stats.behaviors["mass-resurrection"];
      },
    },
    {
      id: "jumpscare",
      name: "My Heart Is Not a Toy",
      desc: "Survive a jumpscare.",
      check: function (c) {
        return c.stats.jumpscares >= 1;
      },
    },
    {
      id: "fake_error",
      name: "That Error Was a Lie",
      desc: "See a fake error.",
      check: function (c) {
        return c.stats.fakeErrors >= 1;
      },
    },
    {
      id: "clears5",
      name: "Survivor",
      desc: "Clear 5 levels.",
      check: function (c) {
        return c.stats.clears >= 5;
      },
    },
    {
      id: "tissue",
      name: "Patience Thin as Tissue",
      desc: "Lose all lives.",
      check: function (c) {
        return c.stats.gameOvers >= 1;
      },
    },
  ];

  function mazeDefaultStats() {
    return {
      bestLevel: 0,
      removed: 0,
      redClicks: 0,
      clears: 0,
      gameOvers: 0,
      jumpscares: 0,
      fakeErrors: 0,
      behaviors: {},
    };
  }
  function mazeLoadStats() {
    var raw = mazeReadJson("portfolio." + MAZE_STORE + ".stats", null);
    var stats = mazeDefaultStats();
    if (!raw || typeof raw !== "object") return stats;
    if (typeof raw.bestLevel === "number") stats.bestLevel = raw.bestLevel;
    if (typeof raw.removed === "number") stats.removed = raw.removed;
    if (typeof raw.redClicks === "number") stats.redClicks = raw.redClicks;
    if (typeof raw.clears === "number") stats.clears = raw.clears;
    if (typeof raw.gameOvers === "number") stats.gameOvers = raw.gameOvers;
    if (typeof raw.jumpscares === "number") stats.jumpscares = raw.jumpscares;
    if (typeof raw.fakeErrors === "number") stats.fakeErrors = raw.fakeErrors;
    if (raw.behaviors && typeof raw.behaviors === "object") {
      for (var k in raw.behaviors) {
        if (raw.behaviors.hasOwnProperty(k)) stats.behaviors[k] = true;
      }
    }
    return stats;
  }
  function mazeSaveStats(stats) {
    mazeWriteJson("portfolio." + MAZE_STORE + ".stats", stats);
  }
  function mazeLoadAchievements() {
    var raw = mazeReadJson("portfolio." + MAZE_STORE + ".achievements", []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (id) {
      return typeof id === "string";
    });
  }
  function mazeSaveAchievements(list) {
    mazeWriteJson("portfolio." + MAZE_STORE + ".achievements", list);
  }
  function mazeCheckAchievements(tab, state, helpers) {
    var stats = state.stats;
    if (state.level > stats.bestLevel) stats.bestLevel = state.level;
    if (state.bestLevel < stats.bestLevel) state.bestLevel = stats.bestLevel;
    var behaviorCount = Object.keys(stats.behaviors).length;
    var newly = [];
    for (var i = 0; i < MAZE_ACHIEVEMENTS.length; i++) {
      var ach = MAZE_ACHIEVEMENTS[i];
      if (state.unlocked.indexOf(ach.id) >= 0) continue;
      var hit = false;
      try {
        hit = !!ach.check({
          state: state,
          stats: stats,
          behaviorCount: behaviorCount,
        });
      } catch (e) {
        hit = false;
      }
      if (hit) {
        state.unlocked.push(ach.id);
        newly.push(ach);
      }
    }
    if (newly.length) {
      mazeSaveAchievements(state.unlocked);
      state.toast = {
        text:
          "Achievement: " +
          newly
            .map(function (a) {
              return a.name;
            })
            .join(" / "),
        until: Date.now() + 2800,
      };
      MazeAudio.play("achievement");
    }
    mazeSaveStats(stats);
    if (helpers && typeof helpers.render === "function" && newly.length)
      helpers.render();
  }

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  function createMazeState() {
    var stats = mazeLoadStats();
    return {
      level: 1,
      cols: 16,
      rows: 22,
      snakes: [],
      removed: [],
      nextSnakeId: 1,
      diff: DifficultyManager.forLevel(1),
      status: "ready",
      lives: 3,
      maxLives: 3,
      score: 0,
      bestLevel: stats.bestLevel || 0,
      stats: stats,
      unlocked: mazeLoadAchievements(),
      message:
        "Dense arrow labyrinth. Click a path whose exit is clear. Bodies and tails block. Red path = chaos.",
      mistakes: 0,
      streak: 0,
      target: 0,
      targetSnakes: 0,
      snakeCap: 0,
      fx: [],
      exitGhosts: [],
      bumpGhosts: [],
      toast: null,
      shakeUntil: 0,
      glitchUntil: 0,
      scareUntil: 0,
      scareImg: "",
      fakeErrorUntil: 0,
      fakeErrorText: "",
      fakeUntil: 0,
      fakeCell: null,
      lastScareAt: 0,
      lastBehavior: "",
      refreshTimer: null,
      startTimer: null,
      respawnTimer: null,
      pendingRespawn: null,
    };
  }

  function ensureMazeState(tab) {
    if (!tab.mazeState) tab.mazeState = createMazeState();
    return tab.mazeState;
  }

  function mazeStopRefresh(tab) {
    var state = tab && tab.mazeState;
    if (state && state.refreshTimer) {
      clearTimeout(state.refreshTimer);
      state.refreshTimer = null;
    }
  }

  function mazePrune(state) {
    var now = Date.now();
    if (state.fx && state.fx.length) {
      state.fx = state.fx.filter(function (fx) {
        return fx.until > now;
      });
    }
    if (state.exitGhosts && state.exitGhosts.length) {
      state.exitGhosts = state.exitGhosts.filter(function (g) {
        return g.until > now;
      });
    }
    if (state.bumpGhosts && state.bumpGhosts.length) {
      state.bumpGhosts = state.bumpGhosts.filter(function (g) {
        return g.until > now;
      });
    }
    if (state.toast && state.toast.until <= now) state.toast = null;
  }

  function mazeScheduleRefresh(tab, helpers) {
    if (helpers && typeof helpers === "object") tab._mazeHelpers = helpers;
    var state = ensureMazeState(tab);
    var now = Date.now();
    var maxUntil = 0;
    var fields = [
      "shakeUntil",
      "glitchUntil",
      "scareUntil",
      "fakeErrorUntil",
      "fakeUntil",
    ];
    for (var i = 0; i < fields.length; i++) {
      if (state[fields[i]] > maxUntil) maxUntil = state[fields[i]];
    }
    if (state.toast && state.toast.until > maxUntil)
      maxUntil = state.toast.until;
    if (state.fx) {
      for (var f = 0; f < state.fx.length; f++)
        if (state.fx[f].until > maxUntil) maxUntil = state.fx[f].until;
    }
    if (state.exitGhosts) {
      for (var g = 0; g < state.exitGhosts.length; g++)
        if (state.exitGhosts[g].until > maxUntil)
          maxUntil = state.exitGhosts[g].until;
    }
    if (state.bumpGhosts) {
      for (var bg = 0; bg < state.bumpGhosts.length; bg++)
        if (state.bumpGhosts[bg].until > maxUntil)
          maxUntil = state.bumpGhosts[bg].until;
    }
    mazeStopRefresh(tab);
    var delay = maxUntil - now;
    if (delay <= 0) return;
    if (delay > 6000) delay = 6000;
    state.refreshTimer = setTimeout(function () {
      state.refreshTimer = null;
      mazePrune(state);
      var h = tab._mazeHelpers;
      if (h && typeof h.render === "function") h.render();
    }, delay + 40);
  }

  var MAZE_PROGRESS_KEY = "portfolio." + MAZE_STORE + ".progress";

  function mazeLoadProgressLevel() {
    var saved = mazeReadJson(MAZE_PROGRESS_KEY, null);
    var level = saved && Number(saved.level);
    return Number.isFinite(level) && level >= 1 ? Math.floor(level) : 1;
  }

  function mazeSaveProgressLevel(level) {
    mazeWriteJson(MAZE_PROGRESS_KEY, {
      level: Math.max(1, Math.floor(Number(level) || 1)),
      savedAt: Date.now(),
    });
  }

  function mazeUpdateBest(state) {
    mazeSaveProgressLevel(state.level);
    if (state.level > state.stats.bestLevel)
      state.stats.bestLevel = state.level;
    if (state.stats.bestLevel > state.bestLevel)
      state.bestLevel = state.stats.bestLevel;
    mazeSaveStats(state.stats);
  }

  // -------------------------------------------------------------------------
  // Level lifecycle
  // -------------------------------------------------------------------------

  function mazeBeginLevel(tab, level, helpers, opts) {
    var state = ensureMazeState(tab);
    if (state.status === "loading") return;
    if (state.startTimer) {
      clearTimeout(state.startTimer);
      state.startTimer = null;
    }
    state.status = "loading";
    state.level = level;
    state.message = "Weaving a dense maze...";
    if (helpers && typeof helpers.render === "function") helpers.render();
    state.startTimer = setTimeout(function () {
      state.startTimer = null;
      if (tab.mazeState !== state || state.status !== "loading") return;
      mazeStartLevel(tab, level, helpers, opts);
    }, 40);
  }

  function mazeStartLevel(tab, level, helpers, opts) {
    opts = opts || {};
    var state = ensureMazeState(tab);
    var generated = LevelGenerator.generate(level);
    var snakeCount = generated.snakes.length;
    state.level = level;
    state.cols = generated.cols;
    state.rows = generated.rows;
    state.snakes = generated.snakes;
    state.removed = [];
    state.nextSnakeId = 1;
    state.diff = generated.diff;
    state.status = "playing";
    state.lives = generated.diff.lives || 3;
    state.maxLives = state.lives;
    state.mistakes = 0;
    state.streak = 0;
    state.target = generated.target;
    state.targetSnakes = snakeCount;
    state.snakeCap = Math.min(
      260,
      Math.max(24, Math.round(snakeCount * 1.8) + 6),
    );
    state.fx = [];
    state.exitGhosts = [];
    state.bumpGhosts = [];
    state.toast = null;
    state.shakeUntil = 0;
    state.glitchUntil = 0;
    state.scareUntil = 0;
    state.fakeErrorUntil = 0;
    state.fakeUntil = 0;
    state.fakeCell = null;
    state.lastBehavior = "";
    if (!opts.keepScore) state.score = 0;
    state.message =
      "Level " +
      level +
      " · " +
      state.cols +
      "×" +
      state.rows +
      " · " +
      snakeCount +
      " arrow paths (" +
      generated.redCount +
      " red)";
    mazeUpdateBest(state);
    mazeCheckAchievements(tab, state, helpers);
    MazeAudio.play("start");
    if (helpers && typeof helpers.render === "function") helpers.render();
    mazeScheduleRefresh(tab, helpers);
  }

  function mazeStartRun(tab, helpers) {
    // Resume at the last reached level in a fresh maze layout.
    mazeBeginLevel(tab, mazeLoadProgressLevel(), helpers, { keepScore: false });
  }

  function mazeNextLevel(tab, helpers) {
    var state = ensureMazeState(tab);
    mazeBeginLevel(tab, state.level + 1, helpers, { keepScore: true });
  }

  function mazeRestartLevel(tab, helpers) {
    var state = ensureMazeState(tab);
    mazeBeginLevel(tab, state.level, helpers, { keepScore: true });
  }

  function mazeQuit(tab, helpers) {
    mazeStopRefresh(tab);
    var state = tab.mazeState;
    if (state && state.startTimer) {
      clearTimeout(state.startTimer);
      state.startTimer = null;
    }
    if (state && state.respawnTimer) {
      clearTimeout(state.respawnTimer);
      state.respawnTimer = null;
    }
    if (state) state.pendingRespawn = null;
    tab.mazeState = createMazeState();
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function mazeGameOver(tab, state, helpers) {
    state.status = "gameover";
    state.stats.gameOvers++;
    mazeUpdateBest(state);
    MazeAudio.play("over");
    state.message =
      MAZE_OVER_QUIPS[Math.floor(Math.random() * MAZE_OVER_QUIPS.length)];
    mazeCheckAchievements(tab, state, helpers);
    if (helpers && typeof helpers.render === "function") helpers.render();
    mazeScheduleRefresh(tab, helpers);
  }

  function mazeClearLevel(tab, state, helpers) {
    state.status = "cleared";
    state.stats.clears++;
    var bonus = 120 + state.level * 45;
    state.score += bonus;
    state.message =
      "Level clear! +" + bonus + " points. The arrow paths are crying.";
    MazeAudio.play("clear");
    mazeCheckAchievements(tab, state, helpers);
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  // -------------------------------------------------------------------------
  // Clicking
  // -------------------------------------------------------------------------

  function mazeClickCell(tab, r, c, helpers) {
    var state = ensureMazeState(tab);
    if (helpers) tab._mazeHelpers = helpers;
    if (state.status !== "playing") return false;
    mazeFlushPendingRespawn(tab, state, helpers);
    if (state.status !== "playing") return false;
    var occ = ArrowEngine.occupancy(state);
    var snake = ArrowEngine.snakeAt(state, r, c, occ);
    if (!snake) return false;
    var now = Date.now();
    var isRed = !!snake.red;

    if (!LevelSolver.isFree(snake, occ, state.cols, state.rows)) {
      state.mistakes++;
      state.streak = 0;
      state.lives--;
      var blockSteps = mazeMotionSteps(state, snake, { type: "straight" });
      var hitCell = { r: r, c: c };
      for (var bs = 0; bs < blockSteps.length; bs++) {
        if (occ[mazeKey(blockSteps[bs].r, blockSteps[bs].c)]) {
          hitCell = { r: blockSteps[bs].r, c: blockSteps[bs].c };
          break;
        }
      }
      state.bumpGhosts = [
        {
          cells: snake.cells.map(function (cell) {
            return { r: cell.r, c: cell.c };
          }),
          moveDir: snake.dir,
          faceDir: snake.faceDir || snake.dir,
          red: isRed,
          until: now + 700,
        },
      ];
      mazeAddFx(state, {
        type: "block",
        r: hitCell.r,
        c: hitCell.c,
        until: now + 420,
      });
      MazeAudio.play("blocked");
      state.message =
        MAZE_BLOCK_QUIPS[Math.floor(Math.random() * MAZE_BLOCK_QUIPS.length)];
      if (state.lives <= 0) mazeGameOver(tab, state, helpers);
      else {
        mazeCheckAchievements(tab, state, helpers);
        if (helpers && typeof helpers.render === "function") helpers.render();
      }
      mazeScheduleRefresh(tab, helpers);
      return true;
    }

    var faceDir = snake.faceDir || snake.dir;
    var motion = { type: "straight" };
    var behavior = null;
    var res = null;

    if (isRed) {
      behavior = ChaosManager.pickBehavior(state);
      motion = mazePreviewMotion(behavior);
      var collision = mazeMotionCollision(state, snake, motion);
      if (collision && collision.hit) {
        var stoppedCells = mazeStoppedCells(state, snake, collision);
        if (stoppedCells) snake.cells = stoppedCells;
        state.mistakes++;
        state.streak = 0;
        state.lives--;
        state.bumpGhosts = [
          {
            cells: snake.cells.map(function (cell) {
              return { r: cell.r, c: cell.c };
            }),
            moveDir: collision.moveDir || faceDir,
            faceDir: faceDir,
            red: true,
            until: now + 700,
          },
        ];
        mazeAddFx(state, {
          type: "block",
          r: collision.cell.r,
          c: collision.cell.c,
          until: now + 420,
        });
        MazeAudio.play("blocked");
        state.message = "RED COLLISION! The path stopped on contact. -1 life.";
        if (state.lives <= 0) mazeGameOver(tab, state, helpers);
        else {
          mazeCheckAchievements(tab, state, helpers);
          if (helpers && typeof helpers.render === "function") helpers.render();
        }
        mazeScheduleRefresh(tab, helpers);
        return true;
      }
    }

    var removedSnake = ArrowEngine.remove(state, snake);
    if (!removedSnake) return false;
    state.stats.removed++;
    state.score +=
      10 + snake.cells.length * 4 + state.level * 2 + (isRed ? 25 : 0);
    state.message = isRed
      ? "Red path exits. The world holds its breath..."
      : "Path exits. Safe, for now.";
    MazeAudio.play(isRed ? "red" : "click");
    state.streak++;
    var streakBonus = false;
    if (state.streak > 0 && state.streak % 5 === 0 && state.lives < 10) {
      state.lives++;
      state.maxLives = Math.max(state.maxLives, state.lives);
      streakBonus = true;
      MazeAudio.play("achievement");
    }

    if (isRed) {
      state.stats.redClicks++;
      state.lastBehavior = behavior;
      res = RedArrowEngine.apply(state, behavior, motion);
      state.stats.behaviors[behavior] = true;
      var behaviorLabel = MAZE_BEHAVIOR_LABELS[behavior] || behavior;
      state.message =
        res.message.indexOf(behaviorLabel + ": ") === 0
          ? res.message
          : behaviorLabel + ": " + res.message;
      if (res.motion) motion = res.motion;
      if (res.ok) {
        if (res.big) state.glitchUntil = Math.max(state.glitchUntil, now + 520);
        else state.glitchUntil = Math.max(state.glitchUntil, now + 180);
        if (res.sound) MazeAudio.play(res.sound);
      }
      if (res.pending) {
        state.pendingRespawn = {
          pool: res.pending.pool.slice(),
          want: res.pending.want,
        };
        state.respawnTimer = setTimeout(function () {
          state.respawnTimer = null;
          mazeFlushPendingRespawn(tab, state, helpers);
        }, 320);
      }

      var respawnEvent =
        behavior === "vanish-resurrect" ||
        behavior === "resurrection" ||
        behavior === "mass-resurrection" ||
        behavior === "fake-death";
      if (!respawnEvent && ChaosManager.shouldJumpscare(state)) {
        state.lastScareAt = Date.now();
        state.stats.jumpscares++;
        state.scareUntil = Date.now() + 520;
        state.scareImg =
          MAZE_ASSETS[Math.floor(Math.random() * MAZE_ASSETS.length)];
        MazeAudio.play("scare");
      } else if (!respawnEvent && ChaosManager.shouldFakeError(state)) {
        state.stats.fakeErrors++;
        state.fakeErrorUntil = Date.now() + 1500;
        state.fakeErrorText =
          "Uncaught ChaosError: too many arrow paths\n    at RedArrowEngine.regret (maze.js:666)\n    at ChaosManager.why (chaos.js:404)\n    at Universe.laughs (universe.js:1)";
        state.glitchUntil = Math.max(state.glitchUntil, Date.now() + 700);
        MazeAudio.play("fake");
      }
    }

    if (streakBonus) {
      state.message += " · STREAK BONUS: +1 life (" + state.lives + " total)!";
    }

    state.exitGhosts = [
      {
        sourceId: removedSnake.id,
        cells: removedSnake.cells.map(function (cell) {
          return { r: cell.r, c: cell.c };
        }),
        faceDir: faceDir,
        dir: removedSnake.dir,
        red: isRed,
        motion: motion,
        until: now + (motion.type === "vanish" ? 750 : 1050),
      },
    ];

    if (state.lives <= 0) mazeGameOver(tab, state, helpers);
    else if (ArrowEngine.count(state) === 0)
      mazeClearLevel(tab, state, helpers);
    else {
      mazeCheckAchievements(tab, state, helpers);
      if (helpers && typeof helpers.render === "function") helpers.render();
    }
    mazeScheduleRefresh(tab, helpers);
    return true;
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  var MAZE_CSS =
    "<style>" +
    ".mz-root{height:100%;width:100%;min-width:0;display:flex;flex-direction:column;background:transparent;color:#e8eef5;font-family:'JetBrains Mono',monospace;overflow:hidden;}" +
    ".mz-root *{box-sizing:border-box;}" +
    ".mz-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 14px;background:rgba(10,13,18,0.75);border-bottom:1px solid #1d2430;flex:0 0 auto;}" +
    ".mz-brand{display:flex;align-items:center;gap:8px;min-width:0;}" +
    ".mz-brand strong{color:#ff2d55;letter-spacing:0.5px;font-size:13px;white-space:nowrap;text-shadow:0 0 12px rgba(255,45,85,0.55);}" +
    ".mz-brand span{color:#5b6675;font-size:11px;white-space:nowrap;}" +
    ".mz-status{font-size:11px;color:#8b98a8;}" +
    ".mz-hud{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:6px;padding:8px 14px;background:rgba(7,10,15,0.55);border-bottom:1px solid #1a212b;flex:0 0 auto;}" +
    ".mz-hud-item{font-size:10px;color:#66717f;letter-spacing:0.4px;}" +
    ".mz-hud-item b{display:block;font-size:13px;color:#e8eef5;margin-top:2px;}" +
    ".mz-hud-item.red b{color:#ff2d55;}" +
    ".mz-hud-item.green b{color:#39d98a;}" +
    ".mz-body{flex:1;min-height:0;display:flex;gap:14px;padding:12px;overflow:hidden;}" +
    ".mz-board-wrap{flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;padding:4px;overflow:hidden;background:transparent;}" +
    ".mz-board-stage{position:relative;flex:0 1 auto;width:var(--mz-board-size,100%);height:var(--mz-board-size,100%);max-width:100%;max-height:100%;min-width:0;min-height:0;aspect-ratio:var(--mz-board-ratio,1.45);overflow:visible;background:transparent;}" +
    ".mz-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;display:block;}" +
    ".mz-hit-grid{position:absolute;inset:0;display:grid;z-index:3;}" +
    ".mz-hit{min-width:0;min-height:0;border:0;padding:0;margin:0;background:transparent;}" +
    ".mz-hit-cell{cursor:pointer;touch-action:manipulation;border-radius:4px;}" +
    ".mz-hit-cell:hover{background:rgba(232,238,245,0.04);}" +
    ".mz-snake{color:#e8eef5;filter:drop-shadow(0 0 2px rgba(232,238,245,0.35));animation:mzSnakeGlow 2.6s ease-in-out infinite;}" +
    ".mz-snake.mz-red{color:#ff2d55;filter:drop-shadow(0 0 5px rgba(255,45,85,0.7));animation:mzRedGlow 1.5s ease-in-out infinite;}" +
    ".mz-exit-ghost{color:#e8eef5;pointer-events:none;}" +
    ".mz-exit-ghost.mz-red{color:#ff2d55;}" +
    ".mz-side{flex:0 0 236px;min-width:0;display:flex;flex-direction:column;gap:9px;overflow:auto;padding-right:2px;}" +
    ".mz-panel{background:rgba(10,13,18,0.82);border:1px solid #1d2430;border-radius:10px;padding:10px 11px;}" +
    ".mz-panel h3{margin:0 0 7px;font-size:10px;letter-spacing:1px;color:#66717f;font-weight:700;text-transform:uppercase;}" +
    ".mz-panel p{margin:0;font-size:11px;line-height:1.65;color:#aab6c5;}" +
    ".mz-keys{display:flex;flex-direction:column;gap:6px;}" +
    ".mz-btn{min-height:36px;padding:7px 10px;border-radius:8px;border:1px solid #26303d;background:#11161e;color:#dbe4ef;font:700 11px 'JetBrains Mono',monospace;cursor:pointer;transition:background 120ms ease,border-color 120ms ease,transform 90ms ease;touch-action:manipulation;}" +
    ".mz-btn:hover{background:#161e29;border-color:#3a4a5f;}" +
    ".mz-btn:active{transform:scale(0.98);}" +
    ".mz-btn.primary{background:#1b0d13;border-color:#5a1c2a;color:#ff2d55;}" +
    ".mz-btn.primary:hover{background:#25101a;border-color:#ff2d55;}" +
    ".mz-btn.danger{background:#1a0c11;border-color:#5a1c2a;color:#ff8fa5;}" +
    ".mz-ach-list{display:flex;flex-direction:column;gap:5px;max-height:168px;overflow:auto;}" +
    ".mz-ach{display:flex;gap:7px;align-items:flex-start;font-size:10px;line-height:1.45;}" +
    ".mz-ach .dot{flex:0 0 auto;width:7px;height:7px;border-radius:50%;margin-top:3px;background:#26303d;border:1px solid #39465a;}" +
    ".mz-ach.on .dot{background:#ff2d55;border-color:#ff2d55;box-shadow:0 0 8px rgba(255,45,85,0.6);}" +
    ".mz-ach .name{color:#8b98a8;}" +
    ".mz-ach.on .name{color:#e8eef5;}" +
    ".mz-ach .desc{display:block;color:#55606f;font-size:9px;}" +
    ".mz-spinner{width:42px;height:42px;margin:0 auto;border-radius:50%;border:3px solid rgba(255,45,85,0.18);border-top-color:#ff2d55;animation:mzSpin 750ms linear infinite;}" +
    ".mz-overlay{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;padding:16px;border-radius:14px;background:rgba(5,6,10,0.9);backdrop-filter:blur(3px);animation:mzFade 160ms ease-out;}" +
    ".mz-overlay-inner{text-align:center;max-width:100%;}" +
    ".mz-title{font-size:clamp(20px,4.6vw,30px);font-weight:800;letter-spacing:1px;color:#ff2d55;text-shadow:0 0 22px rgba(255,45,85,0.5);margin-bottom:7px;}" +
    ".mz-title.white{color:#e8eef5;text-shadow:none;}" +
    ".mz-sub{font-size:12px;color:#aab6c5;line-height:1.7;margin-bottom:10px;}" +
    ".mz-mini{font-size:10px;color:#66717f;line-height:1.6;margin-top:8px;}" +
    ".mz-big-btn{min-width:160px;min-height:42px;padding:9px 16px;border-radius:9px;border:1px solid #6a2133;background:#1b0d13;color:#ff2d55;font:800 12px 'JetBrains Mono',monospace;cursor:pointer;letter-spacing:0.5px;box-shadow:0 0 24px rgba(255,45,85,0.18);}" +
    ".mz-big-btn:hover{background:#260f18;border-color:#ff2d55;}" +
    ".mz-shake{animation:mzShake 380ms cubic-bezier(.36,.07,.19,.97) both;}" +
    ".mz-wobble{animation:mzWobble 900ms ease-in-out infinite;}" +
    ".mz-glitch{position:absolute;inset:0;z-index:7;pointer-events:none;border-radius:14px;background:linear-gradient(0deg,rgba(255,45,85,0.12),rgba(0,255,255,0.06));mix-blend-mode:screen;animation:mzGlitch 520ms steps(2,end) both;}" +
    ".mz-scare{position:absolute;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.35);border-radius:14px;pointer-events:none;animation:mzScare 520ms ease-out both;}" +
    ".mz-scare img{width:min(80%,340px);max-height:88%;object-fit:contain;filter:contrast(1.15) saturate(1.2) drop-shadow(0 0 24px rgba(255,0,60,0.7));}" +
    ".mz-error{position:absolute;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(2,3,6,0.82);border-radius:14px;}" +
    ".mz-error-win{width:min(100%,420px);background:#0b0d12;border:1px solid #3a1420;border-radius:8px;box-shadow:0 18px 50px rgba(0,0,0,0.7);overflow:hidden;animation:mzErrorIn 180ms ease-out;}" +
    ".mz-error-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:#1a0c11;border-bottom:1px solid #3a1420;color:#ff8fa5;font-size:10px;font-weight:700;}" +
    ".mz-error-body{padding:12px;color:#aab6c5;font-size:10.5px;line-height:1.6;white-space:pre-wrap;}" +
    ".mz-error-body strong{color:#ff2d55;}" +
    ".mz-toast{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:12;max-width:92%;padding:9px 14px;border-radius:999px;border:1px solid #6a2133;background:rgba(20,8,13,0.95);color:#ffb3c7;font-size:11px;font-weight:700;box-shadow:0 0 24px rgba(255,45,85,0.25);pointer-events:none;animation:mzToast 2.8s ease-in-out both;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
    "@keyframes mzSpin{to{transform:rotate(360deg);}}" +
    "@keyframes mzSnakeGlow{0%,100%{opacity:0.82;}50%{opacity:1;}}" +
    "@keyframes mzRedGlow{0%,100%{opacity:0.78;}50%{opacity:1;}}" +
    "@keyframes mzFade{from{opacity:0;}to{opacity:1;}}" +
    "@keyframes mzShake{10%,90%{transform:translate(-2px,1px);}20%,80%{transform:translate(3px,-2px);}30%,50%,70%{transform:translate(-4px,2px);}40%,60%{transform:translate(4px,-1px);}}" +
    "@keyframes mzWobble{0%,100%{transform:rotate(-2deg) scale(1);}50%{transform:rotate(2deg) scale(1.03);}}" +
    "@keyframes mzGlitch{0%{clip-path:inset(0 0 92% 0);transform:translateX(-6px);}20%{clip-path:inset(28% 0 46% 0);transform:translateX(7px);}40%{clip-path:inset(62% 0 12% 0);transform:translateX(-5px);}60%{clip-path:inset(12% 0 74% 0);transform:translateX(6px);}80%{clip-path:inset(48% 0 30% 0);transform:translateX(-4px);}100%{clip-path:inset(0 0 100% 0);transform:translateX(0);}}" +
    "@keyframes mzScare{0%{opacity:0;transform:scale(1.6) rotate(-4deg);}18%{opacity:1;transform:scale(1) rotate(2deg);}70%{opacity:1;}100%{opacity:0;transform:scale(1.1) rotate(-2deg);}}" +
    "@keyframes mzErrorIn{from{opacity:0;transform:translateY(8px) scale(0.98);}to{opacity:1;transform:translateY(0) scale(1);}}" +
    "@keyframes mzToast{0%{opacity:0;transform:translate(-50%,10px);}10%,85%{opacity:1;transform:translate(-50%,0);}100%{opacity:0;transform:translate(-50%,-6px);}}" +
    "@media (max-width:820px){.mz-body{flex-direction:column;overflow:auto;}.mz-side{flex:0 0 auto;width:100%;display:flex;flex-direction:row;flex-wrap:wrap;overflow:visible;padding-right:0;}.mz-panel{flex:1 1 190px;}.mz-board-wrap{flex:1 1 auto;width:100%;min-height:52vh;}.mz-board-stage{width:100%;height:100%;}}" +
    "</style>";

  function mazeHeadPath(cell, dir) {
    var x = cell.c + 0.5;
    var y = cell.r + 0.5;
    var d = MAZE_DIRS[dir] || MAZE_DIRS.up;
    var fx = d.dc;
    var fy = d.dr;
    var px = -fy;
    var py = fx;
    var tipX = x + fx * MAZE_HEAD_LENGTH;
    var tipY = y + fy * MAZE_HEAD_LENGTH;
    var baseX = x - fx * MAZE_HEAD_BASE_OFFSET;
    var baseY = y - fy * MAZE_HEAD_BASE_OFFSET;
    var c1x = baseX + px * MAZE_HEAD_HALF_WIDTH;
    var c1y = baseY + py * MAZE_HEAD_HALF_WIDTH;
    var c2x = baseX - px * MAZE_HEAD_HALF_WIDTH;
    var c2y = baseY - py * MAZE_HEAD_HALF_WIDTH;
    return (
      "M" +
      tipX +
      " " +
      tipY +
      " L" +
      c1x +
      " " +
      c1y +
      " L" +
      c2x +
      " " +
      c2y +
      " Z"
    );
  }

  function mazeSmoothPath(cells) {
    if (!cells || cells.length < 2) return "";
    var pts = [];
    for (var pi = 0; pi < cells.length; pi++) {
      pts.push({ x: cells[pi].c + 0.5, y: cells[pi].r + 0.5 });
    }
    var d = "M" + pts[0].x + " " + pts[0].y;
    for (var i = 1; i < pts.length - 1; i++) {
      var prev = pts[i - 1];
      var cur = pts[i];
      var next = pts[i + 1];
      var inx = Math.sign(cur.x - prev.x);
      var iny = Math.sign(cur.y - prev.y);
      var outx = Math.sign(next.x - cur.x);
      var outy = Math.sign(next.y - cur.y);
      var r = Math.min(MAZE_CORNER_RADIUS, 0.45, 0.45);
      var ax = cur.x - inx * r;
      var ay = cur.y - iny * r;
      var bx = cur.x + outx * r;
      var by = cur.y + outy * r;
      d +=
        " L" + ax + " " + ay + " Q" + cur.x + " " + cur.y + " " + bx + " " + by;
    }
    var last = pts[pts.length - 1];
    d += " L" + last.x + " " + last.y;
    return d;
  }

  function mazeSnakeShape(cells, dir) {
    var html = "";
    if (cells.length > 1) {
      html +=
        '<path d="' +
        mazeSmoothPath(cells) +
        '" fill="none" stroke="currentColor" stroke-width="' +
        MAZE_SHAFT_WIDTH +
        '" stroke-linecap="round" stroke-linejoin="round"></path>';
    }
    html +=
      '<path d="' +
      mazeHeadPath(cells[0], dir) +
      '" fill="currentColor" stroke="currentColor" stroke-width="0.012" stroke-linejoin="round"></path>';
    return html;
  }

  function mazeCatmullPath(points) {
    if (!points || points.length < 2) return "";
    var d = "M" + points[0].x.toFixed(3) + " " + points[0].y.toFixed(3);
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2] || points[i + 1];
      var cp1x = p1.x + (p2.x - p0.x) / 6;
      var cp1y = p1.y + (p2.y - p0.y) / 6;
      var cp2x = p2.x - (p3.x - p1.x) / 6;
      var cp2y = p2.y - (p3.y - p1.y) / 6;
      d +=
        " C" +
        cp1x.toFixed(3) +
        " " +
        cp1y.toFixed(3) +
        " " +
        cp2x.toFixed(3) +
        " " +
        cp2y.toFixed(3) +
        " " +
        p2.x.toFixed(3) +
        " " +
        p2.y.toFixed(3);
    }
    return d;
  }

  function mazeExitPoint(cells, moveDir, travel, segmentIndex) {
    var head = { x: cells[0].c + 0.5, y: cells[0].r + 0.5 };
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var behind = segmentIndex;
    if (behind <= travel) {
      return {
        x: head.x + d.dc * (travel - behind),
        y: head.y + d.dr * (travel - behind),
      };
    }
    var distance = behind - travel;
    var whole = Math.floor(distance);
    var fraction = distance - whole;
    var index = Math.min(whole, cells.length - 1);
    var a = cells[index];
    var b = cells[Math.min(index + 1, cells.length - 1)];
    return {
      x: a.c + 0.5 + (b.c - a.c) * fraction,
      y: a.r + 0.5 + (b.r - a.r) * fraction,
    };
  }

  function mazeExitFramePath(cells, moveDir, travel) {
    var points = [];
    for (var i = 0; i < cells.length; i++) {
      points.push(mazeExitPoint(cells, moveDir, travel, i));
    }
    return mazeCatmullPath(points);
  }

  function mazeExitAnimation(cells, moveDir, headDir, cols, rows) {
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var distance = (Math.abs(d.dc) ? cols : rows) + cells.length + 2;
    var frameCount = 18;
    var bodyFrames = [];
    var headFrames = [];
    for (var i = 0; i <= frameCount; i++) {
      var progress = i / frameCount;
      var eased = progress * progress * (3 - 2 * progress);
      var travel = distance * eased;
      bodyFrames.push(mazeExitFramePath(cells, moveDir, travel));
      var headCell = {
        c: cells[0].c + d.dc * travel,
        r: cells[0].r + d.dr * travel,
      };
      headFrames.push(mazeHeadPath(headCell, headDir || moveDir));
    }
    var keyTimes = [];
    for (var k = 0; k <= frameCount; k++)
      keyTimes.push((k / frameCount).toFixed(3));
    return {
      body: bodyFrames.join(";"),
      head: headFrames.join(";"),
      keyTimes: keyTimes.join(";"),
    };
  }

  function mazeBackwardExitAnimation(cells, faceDir, cols, rows) {
    var rev = cells.slice().reverse();
    var moveDir = MAZE_OPPOSITE[faceDir] || "up";
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var distance = (Math.abs(d.dc) ? cols : rows) + cells.length + 2;
    var frameCount = 18;
    var bodyFrames = [];
    var headFrames = [];
    for (var i = 0; i <= frameCount; i++) {
      var progress = i / frameCount;
      var eased = progress * progress * (3 - 2 * progress);
      var travel = distance * eased;
      var points = [];
      for (var k = 0; k < rev.length; k++) {
        points.push(mazeExitPoint(rev, moveDir, travel, k));
      }
      bodyFrames.push(mazeCatmullPath(points));
      var headPt = mazeExitPoint(rev, moveDir, travel, rev.length - 1);
      headFrames.push(
        mazeHeadPath({ c: headPt.x - 0.5, r: headPt.y - 0.5 }, faceDir),
      );
    }
    var keyTimes = [];
    for (var t = 0; t <= frameCount; t++)
      keyTimes.push((t / frameCount).toFixed(3));
    return {
      body: bodyFrames.join(";"),
      head: headFrames.join(";"),
      keyTimes: keyTimes.join(";"),
    };
  }

  function mazeDirFromDelta(dr, dc) {
    for (var i = 0; i < MAZE_DIR_KEYS.length; i++) {
      var d = MAZE_DIRS[MAZE_DIR_KEYS[i]];
      if (d.dr === dr && d.dc === dc) return MAZE_DIR_KEYS[i];
    }
    return "up";
  }

  function mazeSampleRoute(pts, dist) {
    if (!pts.length) return { x: 0, y: 0, dir: "up" };
    if (dist <= 0) {
      var firstDir =
        pts.length > 1
          ? mazeDirFromDelta(pts[1].r - pts[0].r, pts[1].c - pts[0].c)
          : "up";
      return { x: pts[0].c + 0.5, y: pts[0].r + 0.5, dir: firstDir };
    }
    var acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var dr = pts[i].r - pts[i - 1].r;
      var dc = pts[i].c - pts[i - 1].c;
      var len = Math.abs(dr) + Math.abs(dc);
      if (len <= 0) continue;
      if (dist <= acc + len + 1e-9) {
        var f = (dist - acc) / len;
        return {
          x: pts[i - 1].c + 0.5 + dc * f,
          y: pts[i - 1].r + 0.5 + dr * f,
          dir: mazeDirFromDelta(dr, dc),
        };
      }
      acc += len;
    }
    var last = pts[pts.length - 1];
    var prev = pts[pts.length - 2] || last;
    return {
      x: last.c + 0.5,
      y: last.r + 0.5,
      dir: mazeDirFromDelta(last.r - prev.r, last.c - prev.c),
    };
  }

  function mazeTurnDir(dir, side) {
    if (side === "left") {
      if (dir === "up") return "left";
      if (dir === "left") return "down";
      if (dir === "down") return "right";
      return "up";
    }
    if (dir === "up") return "right";
    if (dir === "right") return "down";
    if (dir === "down") return "left";
    return "up";
  }

  function mazeTurnRoute(cells, faceDir, motion, cols, rows) {
    var pts = [];
    for (var i = cells.length - 1; i >= 0; i--)
      pts.push({ r: cells[i].r, c: cells[i].c });
    var head = cells[0];
    var d = MAZE_DIRS[faceDir] || MAZE_DIRS.up;
    var cur = { r: head.r, c: head.c };
    var forward = Math.max(1, Math.min(4, motion.forward || 2));
    for (var f = 0; f < forward; f++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      pts.push(cur);
    }
    var turnDir = mazeTurnDir(
      faceDir,
      motion.turn === "left" ? "left" : "right",
    );
    d = MAZE_DIRS[turnDir] || MAZE_DIRS.up;
    for (var g = 0; g < cols + rows + 14; g++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      pts.push(cur);
      if (motion.stopAt != null && pts.length - 1 >= motion.stopAt) break;
      if (cur.r < -4 || cur.r > rows + 4 || cur.c < -4 || cur.c > cols + 4)
        break;
    }
    return pts;
  }

  function mazeTurnExitAnimation(cells, faceDir, motion, cols, rows) {
    var route = mazeTurnRoute(cells, faceDir, motion, cols, rows);
    var bodyLen = Math.max(1, cells.length - 1);
    var routeLen = 0;
    for (var ri = 1; ri < route.length; ri++) {
      routeLen +=
        Math.abs(route[ri].r - route[ri - 1].r) +
        Math.abs(route[ri].c - route[ri - 1].c);
    }
    var extra = Math.max(1, routeLen - bodyLen + 2);
    var frameCount = 18;
    var bodyFrames = [];
    var headFrames = [];
    for (var i = 0; i <= frameCount; i++) {
      var progress = i / frameCount;
      var eased = progress * progress * (3 - 2 * progress);
      var travel = extra * eased;
      var points = [];
      for (var s = 0; s < cells.length; s++) {
        var dist = bodyLen + travel - s;
        if (dist < 0) dist = 0;
        if (dist > routeLen) dist = routeLen;
        var pt = mazeSampleRoute(route, dist);
        points.push({ x: pt.x, y: pt.y });
      }
      bodyFrames.push(mazeCatmullPath(points));
      var headDist = Math.min(routeLen, bodyLen + travel);
      var headPt = mazeSampleRoute(route, headDist);
      headFrames.push(
        mazeHeadPath({ c: headPt.x - 0.5, r: headPt.y - 0.5 }, headPt.dir),
      );
    }
    var keyTimes = [];
    for (var k = 0; k <= frameCount; k++)
      keyTimes.push((k / frameCount).toFixed(3));
    return {
      body: bodyFrames.join(";"),
      head: headFrames.join(";"),
      keyTimes: keyTimes.join(";"),
    };
  }

  function mazeBumpAnimation(cells, moveDir, faceDir) {
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var offsets = [
      0, 0.12, 0.28, 0.34, 0.27, 0.34, 0.28, 0.34, 0.24, 0.02, -0.14, -0.1,
      -0.02, 0,
    ];
    var keyTimes = [
      0, 0.08, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.58, 0.72, 0.82, 0.88, 0.94,
      1,
    ];
    var bodyFrames = [];
    var headFrames = [];
    for (var f = 0; f < offsets.length; f++) {
      var off = offsets[f];
      var points = [];
      for (var i = 0; i < cells.length; i++) {
        points.push({
          x: cells[i].c + 0.5 + d.dc * off,
          y: cells[i].r + 0.5 + d.dr * off,
        });
      }
      bodyFrames.push(mazeCatmullPath(points));
      headFrames.push(
        mazeHeadPath(
          { c: cells[0].c + d.dc * off, r: cells[0].r + d.dr * off },
          faceDir,
        ),
      );
    }
    return {
      body: bodyFrames.join(";"),
      head: headFrames.join(";"),
      keyTimes: keyTimes
        .map(function (t) {
          return t.toFixed(3);
        })
        .join(";"),
    };
  }

  function renderMazeSvg(state) {
    var cols = state.cols;
    var rows = state.rows;
    var html =
      '<svg class="mz-svg" viewBox="0 0 ' +
      cols +
      " " +
      rows +
      '" preserveAspectRatio="none" aria-hidden="true">';
    for (var si = 0; si < state.snakes.length; si++) {
      var snake = state.snakes[si];
      html +=
        '<g class="mz-snake' +
        (snake.red ? " mz-red" : "") +
        '">' +
        mazeSnakeShape(snake.cells, snake.faceDir || snake.dir) +
        "</g>";
    }
    var now = Date.now();
    if (state.fx) {
      for (var fi = 0; fi < state.fx.length; fi++) {
        var fx = state.fx[fi];
        if (fx.until <= now) continue;
        var cx = fx.c + 0.5;
        var cy = fx.r + 0.5;
        if (fx.type === "spawn") {
          html +=
            '<circle cx="' +
            cx +
            '" cy="' +
            cy +
            '" r="0.06" fill="none" stroke="#e8eef5" stroke-width="0.035" opacity="0.8">' +
            '<animate attributeName="r" from="0.06" to="0.34" dur="0.42s" fill="freeze"></animate>' +
            '<animate attributeName="opacity" from="0.8" to="0" dur="0.42s" fill="freeze"></animate>' +
            "</circle>";
        } else if (fx.type === "block") {
          html +=
            '<circle cx="' +
            cx +
            '" cy="' +
            cy +
            '" r="0.08" fill="none" stroke="#ff2d55" stroke-width="0.045" opacity="0.9">' +
            '<animate attributeName="r" from="0.08" to="0.4" dur="0.38s" fill="freeze"></animate>' +
            '<animate attributeName="opacity" from="0.9" to="0" dur="0.38s" fill="freeze"></animate>' +
            "</circle>";
        }
      }
    }
    if (state.exitGhosts) {
      for (var gi = 0; gi < state.exitGhosts.length; gi++) {
        var ghost = state.exitGhosts[gi];
        if (ghost.until <= now) continue;
        var ghostMotion = ghost.motion || { type: "straight" };
        var faceDir = ghost.faceDir || ghost.dir;
        if (ghostMotion.type === "vanish") {
          html +=
            '<g class="mz-exit-ghost' +
            (ghost.red ? " mz-red" : "") +
            '" opacity="0.98">' +
            '<animate attributeName="opacity" from="0.98" to="0" dur="0.68s" fill="freeze"></animate>' +
            mazeSnakeShape(ghost.cells, faceDir) +
            "</g>";
        } else {
          var exitAnim;
          if (ghostMotion.type === "turn") {
            exitAnim = mazeTurnExitAnimation(
              ghost.cells,
              faceDir,
              ghostMotion,
              cols,
              rows,
            );
          } else if (ghostMotion.type === "backward") {
            exitAnim = mazeBackwardExitAnimation(
              ghost.cells,
              faceDir,
              cols,
              rows,
            );
          } else {
            exitAnim = mazeExitAnimation(
              ghost.cells,
              faceDir,
              faceDir,
              cols,
              rows,
            );
          }
          var exitDuration = "0.8s";
          var body0 = exitAnim.body.split(";")[0];
          var head0 = exitAnim.head.split(";")[0];
          html +=
            '<g class="mz-exit-ghost' +
            (ghost.red ? " mz-red" : "") +
            '" opacity="0.98">' +
            '<animate attributeName="opacity" values="0.98;1;0.92;0" keyTimes="0;0.72;0.88;1" dur="' +
            exitDuration +
            '" fill="freeze"></animate>' +
            '<path d="' +
            body0 +
            '" fill="none" stroke="currentColor" stroke-width="' +
            MAZE_SHAFT_WIDTH +
            '" stroke-linecap="round" stroke-linejoin="round">' +
            '<animate attributeName="d" values="' +
            exitAnim.body +
            '" keyTimes="' +
            exitAnim.keyTimes +
            '" calcMode="linear" dur="' +
            exitDuration +
            '" fill="freeze"></animate></path>' +
            '<path d="' +
            head0 +
            '" fill="currentColor" stroke="currentColor" stroke-width="0.012" stroke-linejoin="round">' +
            '<animate attributeName="d" values="' +
            exitAnim.head +
            '" keyTimes="' +
            exitAnim.keyTimes +
            '" calcMode="linear" dur="' +
            exitDuration +
            '" fill="freeze"></animate></path>' +
            "</g>";
        }
      }
    }
    if (state.bumpGhosts) {
      for (var bi = 0; bi < state.bumpGhosts.length; bi++) {
        var bump = state.bumpGhosts[bi];
        if (bump.until <= now) continue;
        var bumpAnim = mazeBumpAnimation(
          bump.cells,
          bump.moveDir,
          bump.faceDir,
        );
        html +=
          '<g class="mz-exit-ghost' +
          (bump.red ? " mz-red" : "") +
          '" opacity="0.98">' +
          '<path d="' +
          bumpAnim.body.split(";")[0] +
          '" fill="none" stroke="currentColor" stroke-width="' +
          MAZE_SHAFT_WIDTH +
          '" stroke-linecap="round" stroke-linejoin="round">' +
          '<animate attributeName="d" values="' +
          bumpAnim.body +
          '" keyTimes="' +
          bumpAnim.keyTimes +
          '" calcMode="linear" dur="0.62s" fill="freeze"></animate></path>' +
          '<path d="' +
          bumpAnim.head.split(";")[0] +
          '" fill="currentColor" stroke="currentColor" stroke-width="0.012" stroke-linejoin="round">' +
          '<animate attributeName="d" values="' +
          bumpAnim.head +
          '" keyTimes="' +
          bumpAnim.keyTimes +
          '" calcMode="linear" dur="0.62s" fill="freeze"></animate></path>' +
          "</g>";
      }
    }
    html += "</svg>";
    return html;
  }

  function renderMazeHitGrid(state) {
    var cols = state.cols;
    var rows = state.rows;
    var html =
      '<div class="mz-hit-grid" style="grid-template-columns:repeat(' +
      cols +
      ",minmax(0,1fr));grid-template-rows:repeat(" +
      rows +
      ',minmax(0,1fr));">';
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        html +=
          '<button type="button" class="mz-hit mz-hit-cell" data-maze-cell="1" data-r="' +
          r +
          '" data-c="' +
          c +
          '" aria-label="sel ' +
          r +
          "," +
          c +
          '"></button>';
      }
    }
    html += "</div>";
    return html;
  }

  function renderMazeBoard(state) {
    return renderMazeSvg(state) + renderMazeHitGrid(state);
  }

  function renderMazeOverlays(state) {
    var now = Date.now();
    var html = "";
    if (state.status === "loading") {
      html +=
        '<div class="mz-overlay"><div class="mz-overlay-inner">' +
        '<div class="mz-spinner"></div>' +
        '<div class="mz-title white" style="font-size:clamp(16px,3vw,22px);margin-top:14px;">BUILDING MAZE</div>' +
        '<div class="mz-sub">Level ' +
        state.level +
        " · weaving dense paths...</div>" +
        "</div></div>";
    } else if (state.status === "ready") {
      html +=
        '<div class="mz-overlay"><div class="mz-overlay-inner">' +
        '<div class="mz-title">ONE WAY MAZE</div>' +
        '<div class="mz-sub">A dense labyrinth of winding arrow paths. Click any path (head or body) to eject it.<br>' +
        'Its exit must be clear of other paths — <span style="color:#ff2d55;">bodies and tails also block</span>.</div>' +
        '<div class="mz-mini">Tight turns, narrow routes, and dead ends. Red paths trigger chaos. Max 10 lives.</div>' +
        '<div style="margin-top:14px;"><button type="button" class="mz-big-btn" data-game-action="start">START CHAOS</button></div>' +
        '<div class="mz-mini">Best level: ' +
        (state.bestLevel || "-") +
        "</div></div></div>";
    } else if (state.status === "cleared") {
      html +=
        '<div class="mz-overlay"><div class="mz-overlay-inner">' +
        '<div class="mz-title white">LEVEL CLEAR</div>' +
        '<div class="mz-sub">Level ' +
        state.level +
        " cleared. The " +
        state.cols +
        "×" +
        state.rows +
        ' maze is tamed.<br>Score: <span style="color:#ff2d55;">' +
        state.score +
        "</span> · Lives left: " +
        state.lives +
        "</div>" +
        '<div style="margin-top:12px;"><button type="button" class="mz-big-btn" data-game-action="next-level">NEXT LEVEL ' +
        (state.level + 1) +
        "</button></div>" +
        '<div class="mz-mini">You can also press Enter.</div></div></div>';
    } else if (state.status === "gameover") {
      html +=
        '<div class="mz-overlay"><div class="mz-overlay-inner">' +
        '<div class="mz-title mz-wobble">GAME OVER</div>' +
        '<div class="mz-sub">' +
        mazeEsc(state.message) +
        '<br>Level reached: <span style="color:#ff2d55;">' +
        state.level +
        "</span> · Best: " +
        state.bestLevel +
        '<br>Final score: <span style="color:#ffd866;">' +
        state.score +
        "</span></div>" +
        '<div style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" class="mz-big-btn" data-game-action="start">TRY AGAIN</button>' +
        '<button type="button" class="mz-btn" data-game-action="quit">Back to menu</button>' +
        "</div></div></div>";
    }
    if (now < state.glitchUntil) html += '<div class="mz-glitch"></div>';
    if (now < state.scareUntil && state.scareImg) {
      html +=
        '<div class="mz-scare"><img src="' +
        state.scareImg +
        '" alt="jumpscare" /></div>';
    }
    if (now < state.fakeErrorUntil) {
      html +=
        '<div class="mz-error"><div class="mz-error-win">' +
        '<div class="mz-error-bar"><span>chaos.exe — Red Chaos Runtime</span><span>×</span></div>' +
        '<div class="mz-error-body"><strong>' +
        mazeEsc(state.fakeErrorText.split("\n")[0]) +
        "</strong>\n" +
        mazeEsc(state.fakeErrorText.split("\n").slice(1).join("\n")) +
        '\n\n<button type="button" class="mz-btn" data-game-action="dismiss-error" style="margin-top:10px;">Close (pretend)</button></div>' +
        "</div></div>";
    }
    return html;
  }

  function renderMazeAchievements(state) {
    var html =
      '<div class="mz-panel"><h3>Achievements (' +
      state.unlocked.length +
      "/" +
      MAZE_ACHIEVEMENTS.length +
      ')</h3><div class="mz-ach-list">';
    for (var i = 0; i < MAZE_ACHIEVEMENTS.length; i++) {
      var a = MAZE_ACHIEVEMENTS[i];
      var on = state.unlocked.indexOf(a.id) >= 0;
      html +=
        '<div class="mz-ach' +
        (on ? " on" : "") +
        '"><span class="dot"></span><div><span class="name">' +
        mazeEsc(a.name) +
        "</span>" +
        (on ? "" : '<span class="desc">' + mazeEsc(a.desc) + "</span>") +
        "</div></div>";
    }
    html += "</div></div>";
    return html;
  }

  function renderMaze(tab) {
    var state = ensureMazeState(tab);
    mazePrune(state);
    var snakeCount = ArrowEngine.count(state);
    var redLeft = ArrowEngine.redCount(state);
    var now = Date.now();
    var statusLabel =
      state.status === "playing"
        ? "CHAOS ACTIVE"
        : state.status === "cleared"
          ? "CLEAR"
          : state.status === "gameover"
            ? "GAME OVER"
            : "STANDBY";
    var shownLives = Math.min(Math.max(0, state.lives), 10);
    var livesHtml = "";
    for (var li = 0; li < shownLives; li++) {
      livesHtml += '<span style="color:#ff2d55;">♥</span>';
    }
    if (state.lives > shownLives) {
      livesHtml +=
        '<span style="color:#ff2d55;">+' +
        (state.lives - shownLives) +
        "</span>";
    }
    var stageClass =
      "mz-board-stage" + (now < state.shakeUntil ? " mz-shake" : "");
    return (
      '<div class="mz-root">' +
      MAZE_CSS +
      '<div class="mz-top">' +
      '<div class="mz-brand"><strong>ONE WAY MAZE</strong><span>// RED CHAOS</span></div>' +
      '<div class="mz-status">Status: <span style="color:#ff2d55;">' +
      statusLabel +
      "</span></div></div>" +
      '<div class="mz-hud">' +
      '<div class="mz-hud-item">LEVEL<b>' +
      state.level +
      "</b></div>" +
      '<div class="mz-hud-item">CELLS<b>' +
      state.cols +
      "×" +
      state.rows +
      "</b></div>" +
      '<div class="mz-hud-item">SNAKES<b>' +
      snakeCount +
      "</b></div>" +
      '<div class="mz-hud-item red">RED<b>' +
      redLeft +
      "</b></div>" +
      '<div class="mz-hud-item">LIVES<b>' +
      livesHtml +
      "</b></div>" +
      '<div class="mz-hud-item">STREAK<b>' +
      state.streak +
      "</b></div>" +
      '<div class="mz-hud-item green">SCORE<b>' +
      state.score +
      "</b></div>" +
      '<div class="mz-hud-item">BEST<b>' +
      (state.bestLevel || "-") +
      "</b></div>" +
      "</div>" +
      '<div class="mz-body">' +
      '<div class="mz-board-wrap"><div class="' +
      stageClass +
      '" style="--mz-board-size:' +
      Math.round(72 + Math.min(28, Math.max(0, state.level - 1) * 2.2)) +
      "%;--mz-board-ratio:" +
      (state.cols / Math.max(1, state.rows)).toFixed(3) +
      ';">' +
      renderMazeBoard(state) +
      renderMazeOverlays(state) +
      "</div></div>" +
      '<aside class="mz-side">' +
      '<div class="mz-panel"><h3>Mission</h3><p>' +
      mazeEsc(state.message) +
      "</p></div>" +
      '<div class="mz-panel"><h3>Controls</h3><div class="mz-keys">' +
      '<button type="button" class="mz-btn primary" data-game-action="restart-level">Restart level</button>' +
      '<button type="button" class="mz-btn" data-game-action="start">Reset run</button>' +
      '<button type="button" class="mz-btn" data-game-action="toggle-mute">Sound: ' +
      (MazeAudio.muted ? "OFF" : "ON") +
      "</button>" +
      '<button type="button" class="mz-btn danger" data-game-action="quit">Quit</button>' +
      "</div></div>" +
      '<div class="mz-panel"><h3>How to play</h3><p>This maze is packed with winding arrow paths. Click a path whose exit is clear; its entire body and tail will slide out. Other paths can block it. Red paths trigger random chaos. Clicking a blocked path costs a life. 3 lives lost = game over.</p></div>' +
      renderMazeAchievements(state) +
      "</aside></div>" +
      (state.toast
        ? '<div class="mz-toast">' + mazeEsc(state.toast.text) + "</div>"
        : "") +
      "</div>"
    );
  }

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------

  function doMazeAction(tab, action, helpers, payload) {
    var state = ensureMazeState(tab);
    if (helpers) tab._mazeHelpers = helpers;
    if (
      state.status === "loading" &&
      (action === "start" ||
        action === "next-level" ||
        action === "restart-level")
    ) {
      return true;
    }
    if (action === "start") {
      MazeAudio.init();
      mazeStartRun(tab, helpers);
      return true;
    }
    if (action === "next-level") {
      mazeNextLevel(tab, helpers);
      return true;
    }
    if (action === "restart-level") {
      mazeRestartLevel(tab, helpers);
      return true;
    }
    if (action === "quit") {
      mazeQuit(tab, helpers);
      return true;
    }
    if (action === "toggle-mute") {
      MazeAudio.muted = !MazeAudio.muted;
      mazeStorageSet(
        "portfolio." + MAZE_STORE + ".muted",
        MazeAudio.muted ? "1" : "0",
      );
      if (!MazeAudio.muted) MazeAudio.play("click");
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "dismiss-error") {
      state.fakeErrorUntil = 0;
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "click-cell") {
      return mazeClickCell(
        tab,
        Number(payload && payload.r),
        Number(payload && payload.c),
        helpers,
      );
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Public API used by game.js
  // -------------------------------------------------------------------------

  function handleKey(tab, e, helpers) {
    if (!tab || !e) return false;
    var inTermMaze =
      e.target &&
      e.target.closest &&
      e.target.closest("[data-pane-input],[data-game-input]");
    if (inTermMaze) return false;
    var mk = String(e.key).toLowerCase();
    var state = ensureMazeState(tab);
    if (e.key === "Enter") {
      e.preventDefault();
      if (state.status === "cleared") doMazeAction(tab, "next-level", helpers);
      else if (state.status === "ready" || state.status === "gameover")
        doMazeAction(tab, "start", helpers);
      return true;
    }
    if (mk === "r" && state.status === "playing") {
      e.preventDefault();
      doMazeAction(tab, "restart-level", helpers);
      return true;
    }
    if (mk === "m") {
      e.preventDefault();
      doMazeAction(tab, "toggle-mute", helpers);
      return true;
    }
    if (mk === "q") {
      e.preventDefault();
      doMazeAction(tab, "quit", helpers);
      return true;
    }
    return false;
  }

  function dispose(tab) {
    if (!tab || !tab.mazeState) return;
    mazeStopRefresh(tab);
    if (tab.mazeState.startTimer) {
      clearTimeout(tab.mazeState.startTimer);
      tab.mazeState.startTimer = null;
    }
    if (tab.mazeState.respawnTimer) {
      clearTimeout(tab.mazeState.respawnTimer);
      tab.mazeState.respawnTimer = null;
    }
  }

  window.OneWayMazeGame = {
    ensure: ensureMazeState,
    render: renderMaze,
    handleAction: doMazeAction,
    handleKey: handleKey,
    dispose: dispose,
  };
})();
