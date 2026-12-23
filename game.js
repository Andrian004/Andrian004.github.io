/**
 * Portfolio terminal games.
 * Exposes window.PortfolioGames for the terminal UI.
 */
(function () {
  "use strict";

  var TETRIS_COLS = 10;
  var TETRIS_ROWS = 20;

  var PIECES = {
    I: {
      color: "#ff0000",
      rotations: [
        [
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
          [0, 0, 1, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [1, 1, 1, 1],
          [0, 0, 0, 0],
        ],
        [
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
          [0, 1, 0, 0],
        ],
      ],
    },
    O: {
      color: "#ffbf00",
      rotations: [
        [
          [1, 1],
          [1, 1],
        ],
        [
          [1, 1],
          [1, 1],
        ],
        [
          [1, 1],
          [1, 1],
        ],
        [
          [1, 1],
          [1, 1],
        ],
      ],
    },
    T: {
      color: "#00ff04",
      rotations: [
        [
          [0, 1, 0],
          [1, 1, 1],
          [0, 0, 0],
        ],
        [
          [0, 1, 0],
          [0, 1, 1],
          [0, 1, 0],
        ],
        [
          [0, 0, 0],
          [1, 1, 1],
          [0, 1, 0],
        ],
        [
          [0, 1, 0],
          [1, 1, 0],
          [0, 1, 0],
        ],
      ],
    },
    C: {
      color: "#0011ff",
      rotations: [
        [
          [1, 0, 1],
          [1, 1, 1],
          [0, 0, 0],
        ],
        [
          [0, 1, 1],
          [0, 1, 0],
          [0, 1, 1],
        ],
        [
          [0, 0, 0],
          [1, 1, 1],
          [1, 0, 1],
        ],
        [
          [1, 1, 0],
          [0, 1, 0],
          [1, 1, 0],
        ],
      ],
    },
    S: {
      color: "#00ffff",
      rotations: [
        [
          [0, 1, 1],
          [1, 1, 0],
          [0, 0, 0],
        ],
        [
          [0, 1, 0],
          [0, 1, 1],
          [0, 0, 1],
        ],
        [
          [0, 0, 0],
          [0, 1, 1],
          [1, 1, 0],
        ],
        [
          [1, 0, 0],
          [1, 1, 0],
          [0, 1, 0],
        ],
      ],
    },
    Z: {
      color: "#ff00fb",
      rotations: [
        [
          [1, 1, 0],
          [0, 1, 1],
          [0, 0, 0],
        ],
        [
          [0, 0, 1],
          [0, 1, 1],
          [0, 1, 0],
        ],
        [
          [0, 0, 0],
          [1, 1, 0],
          [0, 1, 1],
        ],
        [
          [0, 1, 0],
          [1, 1, 0],
          [1, 0, 0],
        ],
      ],
    },
    J: {
      color: "#ff5500",
      rotations: [
        [
          [1, 0, 0],
          [1, 1, 1],
          [0, 0, 0],
        ],
        [
          [0, 1, 1],
          [0, 1, 0],
          [0, 1, 0],
        ],
        [
          [0, 0, 0],
          [1, 1, 1],
          [0, 0, 1],
        ],
        [
          [0, 1, 0],
          [0, 1, 0],
          [1, 1, 0],
        ],
      ],
    },
    L: {
      color: "#00ff9d",
      rotations: [
        [
          [0, 0, 1],
          [1, 1, 1],
          [0, 0, 0],
        ],
        [
          [0, 1, 0],
          [0, 1, 0],
          [0, 1, 1],
        ],
        [
          [0, 0, 0],
          [1, 1, 1],
          [1, 0, 0],
        ],
        [
          [1, 1, 0],
          [0, 1, 0],
          [0, 1, 0],
        ],
      ],
    },
  };

  var PIECE_KEYS = Object.keys(PIECES);

  function createBoard() {
    return Array.from({ length: TETRIS_ROWS }, function () {
      return Array(TETRIS_COLS).fill(null);
    });
  }
  function cloneMatrix(m) {
    return m.map(function (row) {
      return row.slice();
    });
  }

  function randomPiece() {
    var key = PIECE_KEYS[Math.floor(Math.random() * PIECE_KEYS.length)];
    var def = PIECES[key];
    return {
      key: key,
      color: def.color,
      rotation: 0,
      shape: cloneMatrix(def.rotations[0]),
      x: Math.floor((TETRIS_COLS - def.rotations[0][0].length) / 2),
      y: -1,
    };
  }

  function rotatePiece(piece, dir) {
    var def = PIECES[piece.key];
    var nextRotation = (piece.rotation + dir + 4) % 4;
    return {
      key: piece.key,
      color: piece.color,
      rotation: nextRotation,
      shape: cloneMatrix(def.rotations[nextRotation]),
      x: piece.x,
      y: piece.y,
    };
  }

  function collides(board, piece, offsetX, offsetY, shapeOverride) {
    var shape = shapeOverride || piece.shape;
    for (var y = 0; y < shape.length; y++) {
      for (var x = 0; x < shape[y].length; x++) {
        if (!shape[y][x]) continue;
        var bx = piece.x + x + offsetX;
        var by = piece.y + y + offsetY;
        if (bx < 0 || bx >= TETRIS_COLS || by >= TETRIS_ROWS) return true;
        if (by >= 0 && board[by][bx]) return true;
      }
    }
    return false;
  }

  function mergePiece(board, piece) {
    var next = board.map(function (row) {
      return row.slice();
    });
    for (var y = 0; y < piece.shape.length; y++) {
      for (var x = 0; x < piece.shape[y].length; x++) {
        if (!piece.shape[y][x]) continue;
        var by = piece.y + y;
        var bx = piece.x + x;
        if (by >= 0 && by < TETRIS_ROWS && bx >= 0 && bx < TETRIS_COLS)
          next[by][bx] = piece.color;
      }
    }
    return next;
  }

  function clearLines(board) {
    var cleared = 0;
    var remaining = [];
    for (var y = 0; y < TETRIS_ROWS; y++) {
      if (
        board[y].every(function (cell) {
          return !!cell;
        })
      )
        cleared++;
      else remaining.push(board[y]);
    }
    while (remaining.length < TETRIS_ROWS)
      remaining.unshift(Array(TETRIS_COLS).fill(null));
    return { board: remaining, cleared: cleared };
  }

  function scoreForLines(lines, level) {
    var table = { 1: 100, 2: 300, 3: 500, 4: 800 };
    return (table[lines] || 0) * (level + 1);
  }
  function speedForLevel(level) {
    return Math.max(90, 800 - level * 60);
  }

  function loadBestScore(gameId, legacyKey) {
    try {
      var raw = localStorage.getItem("portfolio." + gameId + ".bestScore");
      if (raw == null && legacyKey) raw = localStorage.getItem(legacyKey);
      var n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) {
      return 0;
    }
  }
  function saveBestScore(gameId, score) {
    try {
      localStorage.setItem("portfolio." + gameId + ".bestScore", String(score));
    } catch (e) {}
  }

  function createTetrisState() {
    return {
      board: createBoard(),
      current: randomPiece(),
      next: randomPiece(),
      score: 0,
      lines: 0,
      level: 0,
      status: "ready", // ready | playing | paused | gameover
      lastScore: null,
      bestScore: loadBestScore("tetris"),
      tickId: null,
    };
  }

  function ensureTetrisState(tab) {
    if (!tab.gameState) tab.gameState = createTetrisState();
    return tab.gameState;
  }

  function spawnNext(state) {
    state.current = state.next;
    state.current.x = Math.floor(
      (TETRIS_COLS - state.current.shape[0].length) / 2,
    );
    state.current.y = -1;
    state.next = randomPiece();
    if (collides(state.board, state.current, 0, 0)) endGame(state);
  }

  function endGame(state) {
    state.status = "gameover";
    state.lastScore = state.score;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      saveBestScore("tetris", state.score);
    }
    stopTick(state);
  }

  function stopTick(state) {
    if (state.tickId) {
      clearInterval(state.tickId);
      state.tickId = null;
    }
  }

  function startTick(tab, onTick) {
    var state = ensureTetrisState(tab);
    stopTick(state);
    state.tickId = setInterval(function () {
      if (state.status !== "playing") return;
      stepDown(tab, onTick);
      if (typeof onTick === "function") onTick();
    }, speedForLevel(state.level));
  }

  function stepDown(tab, onTick) {
    var state = ensureTetrisState(tab);
    if (state.status !== "playing") return false;
    if (!collides(state.board, state.current, 0, 1)) {
      state.current.y += 1;
      return true;
    }
    var merged = mergePiece(state.board, state.current);
    var clearedResult = clearLines(merged);
    state.board = clearedResult.board;
    if (clearedResult.cleared > 0) {
      state.lines += clearedResult.cleared;
      state.score += scoreForLines(clearedResult.cleared, state.level);
      var newLevel = Math.floor(state.lines / 10);
      if (newLevel !== state.level) {
        state.level = newLevel;
        startTick(tab, onTick);
      }
    }
    spawnNext(state);
    return false;
  }

  function hardDrop(tab, onTick) {
    var state = ensureTetrisState(tab);
    if (state.status !== "playing") return;
    var moved = 0;
    while (!collides(state.board, state.current, 0, 1)) {
      state.current.y += 1;
      moved++;
    }
    if (moved > 0) state.score += moved * 2;
    stepDown(tab, onTick);
  }

  function movePiece(tab, dx) {
    var state = ensureTetrisState(tab);
    if (state.status !== "playing") return;
    if (!collides(state.board, state.current, dx, 0)) state.current.x += dx;
  }

  function rotateCurrent(tab) {
    var state = ensureTetrisState(tab);
    if (state.status !== "playing") return;
    var rotated = rotatePiece(state.current, 1);
    var kicks = [0, -1, 1, -2, 2];
    for (var i = 0; i < kicks.length; i++) {
      var k = kicks[i];
      if (!collides(state.board, rotated, k, 0, rotated.shape)) {
        state.current = rotated;
        state.current.x += k;
        return;
      }
    }
  }

  function startGame(tab, onTick) {
    var state = ensureTetrisState(tab);
    state.board = createBoard();
    state.current = randomPiece();
    state.next = randomPiece();
    state.score = 0;
    state.lines = 0;
    state.level = 0;
    state.status = "playing";
    startTick(tab, onTick);
  }

  function togglePause(tab, onTick) {
    var state = ensureTetrisState(tab);
    if (state.status === "playing") {
      state.status = "paused";
      stopTick(state);
    } else if (state.status === "paused") {
      state.status = "playing";
      startTick(tab, onTick);
    }
  }

  function quitGame(tab) {
    var state = ensureTetrisState(tab);
    stopTick(state);
    state.status = "ready";
  }

  function boardWithCurrent(state) {
    var grid = state.board.map(function (row) {
      return row.slice();
    });
    if (
      !state.current ||
      (state.status !== "playing" && state.status !== "paused")
    )
      return grid;
    var p = state.current;
    for (var y = 0; y < p.shape.length; y++) {
      for (var x = 0; x < p.shape[y].length; x++) {
        if (!p.shape[y][x]) continue;
        var by = p.y + y;
        var bx = p.x + x;
        if (by >= 0 && by < TETRIS_ROWS && bx >= 0 && bx < TETRIS_COLS)
          grid[by][bx] = p.color;
      }
    }
    return grid;
  }

  function renderMiniNext(piece) {
    var size = 4;
    var cells = [];
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var filled = piece.shape[y] && piece.shape[y][x];
        var color = filled ? piece.color : "transparent";
        var border = filled
          ? "border:1px solid rgba(255,255,255,0.25);"
          : "border:1px solid rgba(255,255,255,0.05);";
        cells.push(
          '<div style="width:var(--ncell,14px);height:var(--ncell,14px);background:' +
            color +
            ";" +
            border +
            '"></div>',
        );
      }
    }
    return (
      '<div style="display:grid;grid-template-columns:repeat(4,var(--ncell,14px));gap:2px;">' +
      cells.join("") +
      "</div>"
    );
  }

  function renderBoard(state) {
    var grid = boardWithCurrent(state);
    var html = "";
    for (var y = 0; y < TETRIS_ROWS; y++) {
      for (var x = 0; x < TETRIS_COLS; x++) {
        var color = grid[y][x];
        var bg = color ? color : "rgba(255,255,255,0.03)";
        var glow = color
          ? "box-shadow:inset 0 0 0 1px rgba(255,255,255,0.25);"
          : "box-shadow:inset 0 0 0 1px rgba(255,255,255,0.05);";
        html +=
          '<div style="width:var(--cell);height:var(--cell);background:' +
          bg +
          ";" +
          glow +
          '"></div>';
      }
    }
    return (
      '<div style="display:grid;grid-template-columns:repeat(' +
      TETRIS_COLS +
      ',var(--cell));gap:2px;padding:clamp(4px,1vw,8px);background:#0b0f14;border:1px solid #2a3340;border-radius:6px;width:max-content;max-width:100%;">' +
      html +
      "</div>"
    );
  }

  function renderTouchControls(state) {
    var btn =
      "min-width:44px;min-height:44px;padding:8px 10px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:600 13px JetBrains Mono,monospace;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent;";
    var btnAccent =
      btn + "border-color:#2f6f73;color:#7ff3ea;background:#132326;";
    var btnWarn =
      btn + "border-color:#6a5a2a;color:#ffd866;background:#211d12;";
    var mainAction =
      state.status === "ready" || state.status === "gameover"
        ? "start"
        : "pause";
    var mainLabel =
      state.status === "ready"
        ? "Start"
        : state.status === "gameover"
          ? "Restart"
          : state.status === "paused"
            ? "Resume"
            : "Pause";
    return (
      '<div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:420px;">' +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;">' +
      '<button type="button" data-game-action="left" style="' +
      btn +
      '">←</button>' +
      '<button type="button" data-game-action="rotate" style="' +
      btnAccent +
      '">↻</button>' +
      '<button type="button" data-game-action="right" style="' +
      btn +
      '">→</button>' +
      '<button type="button" data-game-action="down" style="' +
      btn +
      '">↓</button>' +
      "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">' +
      '<button type="button" data-game-action="drop" style="' +
      btnWarn +
      '">Drop</button>' +
      '<button type="button" data-game-action="' +
      mainAction +
      '" style="' +
      btnAccent +
      '">' +
      mainLabel +
      "</button>" +
      '<button type="button" data-game-action="quit" style="' +
      btn +
      '">Quit</button>' +
      "</div>" +
      '<div style="color:#6f7c8d;font-size:10px;line-height:1.5;text-align:center;">Touch controls for mobile phones/tablets. Keyboard for PC.</div>' +
      "</div>"
    );
  }

  function renderTetris(tab) {
    var state = ensureTetrisState(tab);
    var statusLabel =
      {
        ready: '<span style="color:#ffd866;">READY</span>',
        playing: '<span style="color:#a6e22e;">PLAYING</span>',
        paused: '<span style="color:#ffd866;">PAUSED</span>',
        gameover: '<span style="color:#ff6b8a;">GAME OVER</span>',
      }[state.status] || state.status;

    var overlay = "";
    if (state.status === "ready") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.72);border-radius:6px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#38f9d7;font-size:clamp(16px,4vw,20px);font-weight:700;margin-bottom:8px;">TETRIS</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:10px;">Press <span style="color:#a6e22e;">Enter</span> / button <span style="color:#a6e22e;">Start</span></div>' +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.6;">← → move · ↑ rotate<br>↓ down · Space drop<br>P pause · Q quit</div>' +
        (state.lastScore !== null
          ? '<div style="margin-top:10px;color:#ffd866;font-size:12px;">Last score: ' +
            state.lastScore +
            "</div>"
          : "") +
        (state.bestScore > 0
          ? '<div style="margin-top:4px;color:#6ea8ff;font-size:11px;">Best: ' +
            state.bestScore +
            "</div>"
          : "") +
        "</div></div>";
    } else if (state.status === "gameover") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.78);border-radius:6px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#ff6b8a;font-size:clamp(16px,4vw,20px);font-weight:700;margin-bottom:8px;">GAME OVER</div>' +
        '<div style="color:#ffd866;font-size:13px;margin-bottom:4px;">Score: ' +
        state.score +
        "</div>" +
        '<div style="color:#8b98a8;font-size:11px;margin-bottom:10px;">Lines: ' +
        state.lines +
        " · Level: " +
        state.level +
        "</div>" +
        (state.bestScore > 0
          ? '<div style="color:#6ea8ff;font-size:11px;margin-bottom:10px;">Best: ' +
            state.bestScore +
            "</div>"
          : "") +
        '<div style="color:#d7dde5;font-size:12px;">Press <span style="color:#a6e22e;">Enter</span> / button <span style="color:#a6e22e;">Restart</span></div>' +
        '<div style="color:#8b98a8;font-size:11px;margin-top:6px;">Press <span style="color:#ffb86c;">Q</span> untuk quit</div>' +
        "</div></div>";
    } else if (state.status === "paused") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.62);border-radius:6px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;">' +
        '<div style="color:#ffd866;font-size:clamp(16px,4vw,20px);font-weight:700;margin-bottom:8px;">PAUSED</div>' +
        '<div style="color:#d7dde5;font-size:12px;">Press <span style="color:#a6e22e;">P</span> / button <span style="color:#a6e22e;">Resume</span></div>' +
        "</div></div>";
    }

    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;--cell:clamp(14px,min(4.8vw,calc((100vh - 260px)/20)),26px);--ncell:clamp(10px,2.8vw,14px);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#38f9d7;font-weight:700;">TETRIS</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/tetris</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">Status: ' +
      statusLabel +
      "</div>" +
      "</div>" +
      '<div style="flex:1;min-height:0;display:flex;gap:clamp(10px,2vw,18px);padding:clamp(10px,2vw,16px);align-items:flex-start;justify-content:center;overflow:auto;flex-wrap:wrap;align-content:flex-start;">' +
      '<div style="position:relative;flex:0 0 auto;max-width:100%;margin-inline:auto;">' +
      renderBoard(state) +
      overlay +
      "</div>" +
      '<div style="flex:1 1 220px;min-width:min(220px,100%);max-width:420px;display:flex;flex-direction:column;gap:10px;margin-inline:auto;">' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">' +
      '<div style="padding:10px 10px;background:#121922;border:1px solid #2a3340;border-radius:6px;min-width:0;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">SCORE</div><div style="color:#ffd866;font-size:clamp(16px,3.5vw,20px);font-weight:700;">' +
      state.score +
      "</div></div>" +
      '<div style="padding:10px 10px;background:#121922;border:1px solid #2a3340;border-radius:6px;min-width:0;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">LINES</div><div style="color:#d7dde5;font-size:16px;">' +
      state.lines +
      "</div></div>" +
      '<div style="padding:10px 10px;background:#121922;border:1px solid #2a3340;border-radius:6px;min-width:0;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">LEVEL</div><div style="color:#d7dde5;font-size:16px;">' +
      state.level +
      "</div></div>" +
      "</div>" +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;">' +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;flex:0 0 auto;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">NEXT</div>' +
      renderMiniNext(state.next) +
      "</div>" +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;flex:1 1 140px;min-width:140px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">KEYBOARD</div>' +
      '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;">' +
      '<div><span style="color:#38f9d7;">←/→</span> move</div>' +
      '<div><span style="color:#38f9d7;">↑</span> rotate</div>' +
      '<div><span style="color:#38f9d7;">↓</span> soft drop</div>' +
      '<div><span style="color:#38f9d7;">Space</span> hard drop</div>' +
      '<div><span style="color:#38f9d7;">P</span> pause · <span style="color:#38f9d7;">Q</span> quit</div>' +
      "</div>" +
      "</div>" +
      "</div>" +
      renderTouchControls(state) +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function doAction(tab, action, onTick) {
    var state = ensureTetrisState(tab);
    if (action === "start") {
      if (state.status === "ready" || state.status === "gameover") {
        startGame(tab, onTick);
        return true;
      }
      return false;
    }
    if (action === "pause") {
      togglePause(tab, onTick);
      return true;
    }
    if (action === "quit") {
      quitGame(tab);
      return true;
    }
    if (state.status !== "playing") return false;
    if (action === "left") {
      movePiece(tab, -1);
      return true;
    }
    if (action === "right") {
      movePiece(tab, 1);
      return true;
    }
    if (action === "down") {
      stepDown(tab, onTick);
      state.score += 1;
      return true;
    }
    if (action === "rotate") {
      rotateCurrent(tab);
      return true;
    }
    if (action === "drop") {
      hardDrop(tab, onTick);
      return true;
    }
    return false;
  }

  // =========================================================================
  // CODE SPRINT — coding typing test
  // =========================================================================

  var SPRINT_DURATION_MS = 60 * 1000;

  var SPRINT_SAMPLES = {
    python: [
      "def fibonacci(n: int) -> int:\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a",
      "from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: float\n    y: float\n\n    def distance(self) -> float:\n        return (self.x ** 2 + self.y ** 2) ** 0.5",
      "def group_by(items, key):\n    result = {}\n    for item in items:\n        result.setdefault(key(item), []).append(item)\n    return result",
    ],
    typescript: [
      "type Result<T> = { ok: true; value: T } | { ok: false; error: string };\n\nfunction unwrap<T>(result: Result<T>): T {\n  if (!result.ok) throw new Error(result.error);\n  return result.value;\n}",
      "export function debounce<T extends (...args: any[]) => void>(\n  fn: T,\n  delay: number,\n): (...args: Parameters<T>) => void {\n  let timer: ReturnType<typeof setTimeout> | undefined;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}",
      "interface User { id: number; name: string; email?: string }\n\nconst emails = (users: User[]): string[] =>\n  users\n    .filter((user): user is User & { email: string } => Boolean(user.email))\n    .map((user) => user.email);",
    ],
    golang: [
      'package main\n\nimport "fmt"\n\nfunc factorial(n int) int {\n    if n <= 1 {\n        return 1\n    }\n    return n * factorial(n-1)\n}\n\nfunc main() {\n    fmt.Println(factorial(5))\n}',
      "func reverse[T any](values []T) []T {\n    out := make([]T, len(values))\n    for i, value := range values {\n        out[len(values)-1-i] = value\n    }\n    return out\n}",
      "type Cache[K comparable, V any] struct {\n    mu sync.RWMutex\n    data map[K]V\n}\n\nfunc (c *Cache[K, V]) Get(key K) (V, bool) {\n    c.mu.RLock()\n    defer c.mu.RUnlock()\n    value, ok := c.data[key]\n    return value, ok\n}",
    ],
    rust: [
      "fn fibonacci(n: u32) -> u64 {\n    let (mut a, mut b) = (0, 1);\n    for _ in 0..n {\n        let next = a + b;\n        a = b;\n        b = next;\n    }\n    a\n}",
      "use std::collections::HashMap;\n\nfn word_count(text: &str) -> HashMap<&str, usize> {\n    let mut counts = HashMap::new();\n    for word in text.split_whitespace() {\n        *counts.entry(word).or_insert(0) += 1;\n    }\n    counts\n}",
      "#[derive(Debug, Clone)]\nstruct Point {\n    x: f64,\n    y: f64,\n}\n\nimpl Point {\n    fn magnitude(&self) -> f64 {\n        (self.x * self.x + self.y * self.y).sqrt()\n    }\n}",
    ],
    php: [
      "<?php\n\nfunction fibonacci(int $n): int {\n    $a = 0;\n    $b = 1;\n    for ($i = 0; $i < $n; $i++) {\n        [$a, $b] = [$b, $a + $b];\n    }\n    return $a;\n}",
      "<?php\n\nfunction groupBy(array $items, callable $key): array {\n    $result = [];\n    foreach ($items as $item) {\n        $result[$key($item)][] = $item;\n    }\n    return $result;\n}",
      "<?php\n\ndeclare(strict_types=1);\n\nfinal class Money {\n    public function __construct(\n        private readonly int $amount,\n        private readonly string $currency,\n    ) {}\n\n    public function format(): string {\n        return sprintf('%s %d', $this->currency, $this->amount);\n    }\n}",
    ],
  };

  var SPRINT_LANGUAGE_LABELS = {
    python: "Python",
    typescript: "TypeScript",
    golang: "Golang",
    rust: "Rust",
    php: "PHP",
  };

  function sprintEscapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeTyped(value) {
    return String(value || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n");
  }

  function shuffle(array) {
    var copy = array.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildSprintSnippets() {
    var languages = ["python", "typescript", "golang", "rust", "php"];
    var snippets = languages.map(function (language) {
      var pool = SPRINT_SAMPLES[language];
      var code = pool[Math.floor(Math.random() * pool.length)];
      return { language: language, code: normalizeTyped(code) };
    });
    return shuffle(snippets);
  }

  function createSprintState() {
    return {
      status: "ready", // ready | playing | finished
      snippets: buildSprintSnippets(),
      index: 0,
      typed: "",
      completed: [],
      startedAt: null,
      endsAt: null,
      finishedAt: null,
      tickId: null,
      lastResult: null,
      bestWpm: loadBestScore(
        "code-sprint",
        "portfolio.syntax-sprint.bestScore",
      ),
    };
  }

  function ensureSprintState(tab) {
    if (!tab.sprintState) tab.sprintState = createSprintState();
    return tab.sprintState;
  }

  function stopSprintTick(state) {
    if (state.tickId) {
      clearInterval(state.tickId);
      state.tickId = null;
    }
  }

  function sprintCorrectChars(state) {
    var total = 0;
    for (var i = 0; i < state.completed.length; i++) {
      var entry = state.completed[i];
      if (!entry.skipped) total += entry.code.length;
    }
    // Count correctly typed chars of the in-progress snippet too, including
    // when time ran out mid-snippet so partial progress is not lost.
    if (state.status !== "finished" && state.index < state.snippets.length) {
      var target = state.snippets[state.index].code;
      var typed = state.typed || "";
      var limit = Math.min(target.length, typed.length);
      for (var j = 0; j < limit; j++) {
        if (target[j] === typed[j]) total++;
      }
    } else if (
      state.status === "finished" &&
      state._timedOutMidSnippet &&
      state.index < state.snippets.length
    ) {
      var target2 = state.snippets[state.index].code;
      var typed2 = state.typed || "";
      var limit2 = Math.min(target2.length, typed2.length);
      for (var k = 0; k < limit2; k++) {
        if (target2[k] === typed2[k]) total++;
      }
    }
    return total;
  }

  function sprintStats(state, endedAt) {
    var now = endedAt || Date.now();
    var elapsedMs = state.startedAt ? Math.max(1, now - state.startedAt) : 1;
    var minutes = elapsedMs / 60000;
    var correct = sprintCorrectChars(state);
    // Typed chars denominator: completed (typed) snippets + current in-progress attempt.
    // Skipped snippets do NOT contribute to typedTotal or correct.
    var typedTotal = 0;
    for (var i = 0; i < state.completed.length; i++) {
      if (!state.completed[i].skipped)
        typedTotal += state.completed[i].code.length;
    }
    var hasCurrentAttempt =
      state.index < state.snippets.length &&
      (state.status === "playing" || state._timedOutMidSnippet);
    if (hasCurrentAttempt) {
      typedTotal += (state.typed || "").length;
    }
    var wpm = Math.round(correct / 5 / minutes);
    var kpm = Math.round(correct / minutes);
    var accuracy =
      typedTotal > 0 ? Math.round((correct / typedTotal) * 100) : 0;
    return {
      wpm: wpm,
      kpm: kpm,
      accuracy: accuracy,
      correct: correct,
      elapsedMs: elapsedMs,
      completed: state.completed.filter(function (e) {
        return !e.skipped;
      }).length,
      skipped: state.completed.filter(function (e) {
        return e.skipped;
      }).length,
    };
  }

  function finishSprint(tab, helpers) {
    var state = ensureSprintState(tab);
    if (state.status !== "playing") return;
    state.status = "finished";
    state.finishedAt = Math.min(Date.now(), state.endsAt || Date.now());
    state.lastResult = sprintStats(state, state.finishedAt);
    if (typeof state.bestWpm !== "number")
      state.bestWpm = loadBestScore(
        "code-sprint",
        "portfolio.syntax-sprint.bestScore",
      );
    if (state.lastResult.wpm > (state.bestWpm || 0)) {
      state.bestWpm = state.lastResult.wpm;
      saveBestScore("code-sprint", state.bestWpm);
    }
    state.lastResult.bestWpm = state.bestWpm || 0;
    stopSprintTick(state);
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function startSprint(tab, helpers) {
    var state = ensureSprintState(tab);
    state.status = "playing";
    state.snippets = buildSprintSnippets();
    state.index = 0;
    state.typed = "";
    state.completed = [];
    state.startedAt = Date.now();
    state.endsAt = state.startedAt + SPRINT_DURATION_MS;
    state.finishedAt = null;
    state.lastResult = null;
    state._timedOutMidSnippet = false;
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function advanceSprint(tab, helpers, opts) {
    var state = ensureSprintState(tab);
    var skipped = !!(opts && opts.skipped);
    var current = state.snippets[state.index];
    if (current) {
      state.completed.push({
        language: current.language,
        code: current.code,
        skipped: skipped,
      });
    }
    state.index++;
    state.typed = "";
    state._timedOutMidSnippet = false;
    if (state.index >= state.snippets.length) {
      // All snippets handled (typed or skipped) — end the run now.
      finishSprint(tab, helpers);
      return;
    }
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function startSprintTick(tab, helpers) {
    var state = ensureSprintState(tab);
    stopSprintTick(state);
    state.tickId = setInterval(function () {
      if (state.status !== "playing") {
        stopSprintTick(state);
        return;
      }
      if (Date.now() >= state.endsAt) {
        state.typed = normalizeTyped(state.typed);
        state._timedOutMidSnippet = true;
        finishSprint(tab, helpers);
      } else {
        // Lightweight HUD update only — a full re-render would recreate the
        // textarea and reset the player's focus/cursor while typing.
        updateSprintHud(tab);
      }
    }, 250);
  }

  function renderSprintCode(state) {
    var snippet = state.snippets[state.index];
    if (!snippet) return "";
    var target = snippet.code;
    var typed = state.typed;
    var html = "";
    for (var i = 0; i < target.length; i++) {
      var ch = target[i];
      var cls = "color:#a9b6c6;";
      if (i < typed.length)
        cls =
          typed[i] === ch
            ? "color:#a6e22e;background:rgba(166,226,46,0.10);"
            : "color:#ff6b8a;background:rgba(255,107,138,0.14);";
      else if (i === typed.length && state.status === "playing")
        cls = "color:#0b0f14;background:#38f9d7;";
      if (ch === "\n") html += '<span style="' + cls + '">↵\n</span>';
      else
        html += '<span style="' + cls + '">' + sprintEscapeHtml(ch) + "</span>";
    }
    if (typed.length > target.length) {
      html +=
        '<span style="color:#ff6b8a;background:rgba(255,107,138,0.14);">' +
        sprintEscapeHtml(typed.slice(target.length)) +
        "</span>";
    }
    return html;
  }

  function renderSprint(tab) {
    var state = ensureSprintState(tab);
    var stats = sprintStats(
      state,
      state.status === "finished" ? state.finishedAt : Date.now(),
    );
    var header =
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#38f9d7;font-weight:700;white-space:nowrap;">CODE SPRINT</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/code-sprint</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">60s coding typing test</div>' +
      "</div>";

    if (state.status === "ready") {
      var last = state.lastResult;
      return (
        '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">' +
        header +
        '<div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;padding:clamp(12px,3vw,24px);">' +
        '<div style="width:100%;max-width:720px;text-align:center;display:flex;flex-direction:column;gap:14px;">' +
        '<div style="font-size:clamp(22px,5vw,34px);font-weight:800;color:#38f9d7;letter-spacing:1px;">CODE SPRINT</div>' +
        '<div style="color:#a9b6c6;font-size:13px;line-height:1.6;">How fast can you code? You have exactly <span style="color:#ffd866;">60 seconds</span>. Languages are randomly picked from Python, TypeScript, Golang, Rust, and PHP.</div>' +
        '<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px;">' +
        ["Python", "TypeScript", "Golang", "Rust", "PHP"]
          .map(function (lang) {
            return (
              '<span style="padding:4px 8px;border:1px solid #344253;border-radius:999px;font-size:11px;color:#b8c4d3;background:#121922;">' +
              lang +
              "</span>"
            );
          })
          .join("") +
        "</div>" +
        (last
          ? '<div style="padding:12px;border:1px solid #2f6f73;background:#102022;border-radius:8px;display:flex;justify-content:center;flex-wrap:wrap;gap:18px;font-size:12px;"><div><span style="color:#8b98a8;">WPM</span> <span style="color:#a6e22e;font-weight:700;">' +
            last.wpm +
            '</span></div><div><span style="color:#8b98a8;">KPM</span> <span style="color:#ffd866;font-weight:700;">' +
            last.kpm +
            '</span></div><div><span style="color:#8b98a8;">ACCURACY</span> <span style="color:#d7dde5;">' +
            last.accuracy +
            '%</span></div><div><span style="color:#8b98a8;">BEST WPM</span> <span style="color:#7ee787;font-weight:700;">' +
            (state.bestWpm || last.bestWpm || 0) +
            "</span></div></div>"
          : state.bestWpm > 0
            ? '<div style="font-size:12px;color:#8b98a8;">Best WPM: <span style="color:#7ee787;font-weight:700;">' +
              state.bestWpm +
              "</span></div>"
            : "") +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" data-game-action="start" style="min-width:150px;min-height:46px;padding:10px 18px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 14px JetBrains Mono,monospace;cursor:pointer;">Start</button>' +
        "</div>" +
        '<div style="color:#6f7c8d;font-size:11px;line-height:1.6;">Tip: type the code exactly as shown. Press <span style="color:#38f9d7;">Skip</span> if you are stuck. Accuracy and KPM/WPM are calculated from correct characters.</div>' +
        "</div>" +
        "</div>" +
        "</div>"
      );
    }

    var snippet = state.snippets[state.index];
    var timeLeft =
      state.status === "finished"
        ? 0
        : Math.max(
            0,
            Math.ceil(((state.endsAt || Date.now()) - Date.now()) / 1000),
          );
    var progress = Math.round(
      (state.completed.length / state.snippets.length) * 100,
    );

    if (state.status === "finished") {
      var result =
        state.lastResult || sprintStats(state, state.finishedAt || Date.now());
      return (
        '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">' +
        header +
        '<div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;padding:clamp(12px,3vw,24px);">' +
        '<div style="width:100%;max-width:640px;display:flex;flex-direction:column;gap:14px;text-align:center;">' +
        '<div style="font-size:clamp(22px,5vw,32px);font-weight:800;color:#a6e22e;">CODE SPRINT COMPLETE</div>' +
        '<div style="font-size:12px;color:#8b98a8;">' +
        (state.completed.length >= state.snippets.length
          ? result.completed >= state.snippets.length
            ? "All snippets completed."
            : "Run finished."
          : "Time is up.") +
        "</div>" +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">' +
        '<div style="padding:14px;background:#121922;border:1px solid #2a3340;border-radius:8px;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">WPM</div><div style="color:#a6e22e;font-size:clamp(24px,5vw,32px);font-weight:800;">' +
        result.wpm +
        "</div></div>" +
        '<div style="padding:14px;background:#121922;border:1px solid #2a3340;border-radius:8px;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">KPM</div><div style="color:#ffd866;font-size:clamp(24px,5vw,32px);font-weight:800;">' +
        result.kpm +
        "</div></div>" +
        '<div style="padding:14px;background:#121922;border:1px solid #2a3340;border-radius:8px;"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">ACCURACY</div><div style="color:#38f9d7;font-size:clamp(24px,5vw,32px);font-weight:800;">' +
        result.accuracy +
        "%</div></div>" +
        "</div>" +
        '<div style="font-size:12px;color:#b8c4d3;">Correct chars: <span style="color:#ffd866;">' +
        result.correct +
        '</span> · Completed: <span style="color:#d7dde5;">' +
        result.completed +
        "/" +
        state.snippets.length +
        "</span>" +
        (result.skipped
          ? ' · Skipped: <span style="color:#ffb86c;">' +
            result.skipped +
            "</span>"
          : "") +
        ' · Time: <span style="color:#d7dde5;">' +
        Math.round(result.elapsedMs / 1000) +
        's</span> · Best WPM: <span style="color:#7ee787;">' +
        (state.bestWpm || result.bestWpm || 0) +
        "</span></div>" +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" data-game-action="start" style="min-width:140px;min-height:44px;padding:10px 16px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Play again</button>' +
        '<button type="button" data-game-action="quit" style="min-width:100px;min-height:44px;padding:10px 16px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Quit</button>' +
        "</div>" +
        "</div>" +
        "</div>" +
        "</div>"
      );
    }

    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">' +
      header +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px;padding:10px 14px;background:#101720;border-bottom:1px solid #2a3340;">' +
      '<div style="font-size:11px;color:#8b98a8;">TIME <span data-game-hud="time" style="color:' +
      (timeLeft <= 10 ? "#ff6b8a" : "#ffd866") +
      ';font-weight:700;">' +
      timeLeft +
      "s</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">WPM <span data-game-hud="wpm" style="color:#a6e22e;font-weight:700;">' +
      stats.wpm +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">KPM <span data-game-hud="kpm" style="color:#ffd866;font-weight:700;">' +
      stats.kpm +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">ACC <span data-game-hud="acc" style="color:#38f9d7;font-weight:700;">' +
      stats.accuracy +
      "%</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">PROGRESS <span data-game-hud="progress" style="color:#d7dde5;font-weight:700;">' +
      progress +
      "%</span></div>" +
      "</div>" +
      '<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:clamp(10px,2vw,16px);overflow:auto;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:8px;"><span style="color:#8b98a8;font-size:11px;">LANGUAGE</span><span style="padding:3px 9px;border-radius:999px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font-size:11px;font-weight:700;">' +
      (SPRINT_LANGUAGE_LABELS[snippet.language] || snippet.language) +
      "</span></div>" +
      '<div style="display:flex;align-items:center;gap:8px;"><span style="color:#8b98a8;font-size:11px;">SNIPPET ' +
      (state.index + 1) +
      "/" +
      state.snippets.length +
      '</span><button type="button" data-game-action="skip" style="padding:5px 10px;border-radius:6px;border:1px solid #344253;background:#18212b;color:#b8c4d3;font:600 11px JetBrains Mono,monospace;cursor:pointer;">Skip</button></div>' +
      "</div>" +
      '<div data-game-code style="flex:0 0 auto;white-space:pre-wrap;overflow:auto;max-height:46vh;padding:12px;background:#0b0f14;border:1px solid #2a3340;border-radius:8px;font-size:clamp(11px,2.8vw,14px);line-height:1.55;">' +
      renderSprintCode(state) +
      "</div>" +
      '<textarea data-game-input spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="Type the code exactly as shown..." style="flex:1;min-height:150px;width:100%;box-sizing:border-box;resize:none;padding:12px;background:#0b0f14;border:1px solid #344253;border-radius:8px;color:#d7dde5;font:12px/1.55 JetBrains Mono,monospace;outline:none;white-space:pre;overflow:auto;">' +
      sprintEscapeHtml(state.typed) +
      "</textarea>" +
      '<div style="color:#6f7c8d;font-size:10px;line-height:1.5;">Tab/indentation matters. The next snippet loads automatically when the current one is exact.</div>' +
      "</div>" +
      "</div>"
    );
  }

  function updateSprintHud(tab) {
    var state = tab && tab.sprintState;
    if (!state) return;
    var root = document.querySelector("[data-game-root]");
    if (!root) return;
    var stats = sprintStats(
      state,
      state.status === "finished" ? state.finishedAt : Date.now(),
    );
    var timeLeft =
      state.status === "finished"
        ? 0
        : Math.max(
            0,
            Math.ceil(((state.endsAt || Date.now()) - Date.now()) / 1000),
          );
    var values = {
      time: timeLeft + "s",
      wpm: String(stats.wpm),
      kpm: String(stats.kpm),
      acc: stats.accuracy + "%",
      progress:
        Math.round((state.completed.length / state.snippets.length) * 100) +
        "%",
    };
    Object.keys(values).forEach(function (key) {
      var el = root.querySelector('[data-game-hud="' + key + '"]');
      if (el) el.textContent = values[key];
    });
    var timeEl = root.querySelector('[data-game-hud="time"]');
    if (timeEl) timeEl.style.color = timeLeft <= 10 ? "#ff6b8a" : "#ffd866";
  }

  function handleSprintInput(tab, value, helpers) {
    var state = ensureSprintState(tab);
    if (state.status !== "playing") return false;
    state.typed = normalizeTyped(value);
    var current = state.snippets[state.index];
    if (!current) return true;

    if (state.typed === current.code) {
      advanceSprint(tab, helpers);
      return true;
    }

    var root = document.querySelector("[data-game-root]");
    var codeEl = root && root.querySelector("[data-game-code]");
    if (codeEl) codeEl.innerHTML = renderSprintCode(state);
    updateSprintHud(tab);
    return true;
  }

  function doSprintAction(tab, action, helpers) {
    var state = ensureSprintState(tab);
    if (action === "start") {
      startSprint(tab, helpers);
      startSprintTick(tab, helpers);
      return true;
    }
    if (action === "quit") {
      stopSprintTick(state);
      state.status = "ready";
      state.typed = "";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "skip") {
      if (state.status !== "playing") return false;
      advanceSprint(tab, helpers, { skipped: true });
      return true;
    }
    return false;
  }

  // =========================================================================
  // MINESWEEPER
  // =========================================================================

  var MINE_ROWS = 16;
  var MINE_COLS = 16;
  var MINE_COUNT = 45; // hard / challenging

  function createMineState() {
    return {
      rows: MINE_ROWS,
      cols: MINE_COLS,
      mines: MINE_COUNT,
      board: [],
      status: "ready", // ready | playing | won | lost
      startedAt: null,
      endedAt: null,
      elapsedMs: 0,
      tickId: null,
      flagMode: false,
      revealedCount: 0,
      flags: 0,
      bestTimeMs: loadBestScore("minesweeper"),
      lastTimeMs: null,
      exploded: null,
    };
  }

  function ensureMineState(tab) {
    if (!tab.mineState) tab.mineState = createMineState();
    return tab.mineState;
  }
  function stopMineTick(state) {
    if (state.tickId) {
      clearInterval(state.tickId);
      state.tickId = null;
    }
  }
  function mineIndex(r, c, cols) {
    return r * cols + c;
  }

  function buildEmptyMineBoard(rows, cols) {
    var board = [];
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        board.push({
          r: r,
          c: c,
          mine: false,
          revealed: false,
          flagged: false,
          adjacent: 0,
        });
    return board;
  }

  function mineNeighbors(r, c, rows, cols) {
    var out = [];
    for (var dr = -1; dr <= 1; dr++)
      for (var dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        var nr = r + dr,
          nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols)
          out.push({ r: nr, c: nc });
      }
    return out;
  }

  function placeMines(state, safeR, safeC) {
    var rows = state.rows,
      cols = state.cols,
      forbidden = {};
    forbidden[mineIndex(safeR, safeC, cols)] = true;
    var safeN = mineNeighbors(safeR, safeC, rows, cols);
    for (var i = 0; i < safeN.length; i++)
      forbidden[mineIndex(safeN[i].r, safeN[i].c, cols)] = true;
    var positions = [];
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++) {
        var idx = mineIndex(r, c, cols);
        if (!forbidden[idx]) positions.push(idx);
      }
    for (var p = positions.length - 1; p > 0; p--) {
      var j = Math.floor(Math.random() * (p + 1));
      var tmp = positions[p];
      positions[p] = positions[j];
      positions[j] = tmp;
    }
    var minesToPlace = Math.min(state.mines, positions.length);
    for (var m = 0; m < minesToPlace; m++)
      state.board[positions[m]].mine = true;
    for (var r2 = 0; r2 < rows; r2++)
      for (var c2 = 0; c2 < cols; c2++) {
        var cell = state.board[mineIndex(r2, c2, cols)];
        if (cell.mine) {
          cell.adjacent = 0;
          continue;
        }
        var nbs = mineNeighbors(r2, c2, rows, cols),
          count = 0;
        for (var n = 0; n < nbs.length; n++)
          if (state.board[mineIndex(nbs[n].r, nbs[n].c, cols)].mine) count++;
        cell.adjacent = count;
      }
  }

  function mineElapsedMs(state) {
    if (state.status === "playing" && state.startedAt)
      return Date.now() - state.startedAt;
    if ((state.status === "won" || state.status === "lost") && state.startedAt)
      return (state.endedAt || Date.now()) - state.startedAt;
    return state.elapsedMs || 0;
  }
  function mineFormatTime(ms) {
    var total = Math.max(0, Math.floor(ms / 1000)),
      m = Math.floor(total / 60),
      sec = total % 60;
    return (m > 0 ? m + ":" + (sec < 10 ? "0" : "") + sec : String(sec)) + "s";
  }
  function mineFormatTimeShort(ms) {
    var total = Math.max(0, Math.floor(ms / 1000)),
      m = Math.floor(total / 60),
      sec = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function revealMineCell(state, r, c) {
    var idx = mineIndex(r, c, state.cols),
      cell = state.board[idx];
    if (!cell || cell.revealed || cell.flagged)
      return { changed: false, boom: false };
    cell.revealed = true;
    state.revealedCount++;
    if (cell.mine) return { changed: true, boom: true };
    if (cell.adjacent === 0) {
      var stack = mineNeighbors(r, c, state.rows, state.cols);
      while (stack.length) {
        var n = stack.pop(),
          nc = state.board[mineIndex(n.r, n.c, state.cols)];
        if (!nc || nc.revealed || nc.flagged || nc.mine) continue;
        nc.revealed = true;
        state.revealedCount++;
        if (nc.adjacent === 0) {
          var more = mineNeighbors(n.r, n.c, state.rows, state.cols);
          for (var k = 0; k < more.length; k++) stack.push(more[k]);
        }
      }
    }
    return { changed: true, boom: false };
  }

  function checkMineWin(state) {
    return state.revealedCount >= state.rows * state.cols - state.mines;
  }

  function finishMine(tab, won, explodedCell) {
    var state = ensureMineState(tab);
    stopMineTick(state);
    state.endedAt = Date.now();
    state.elapsedMs = state.endedAt - (state.startedAt || state.endedAt);
    state.lastTimeMs = state.elapsedMs;
    state.status = won ? "won" : "lost";
    state.exploded = explodedCell || null;
    if (!won) {
      for (var i = 0; i < state.board.length; i++)
        if (state.board[i].mine) state.board[i].revealed = true;
    } else {
      for (var j = 0; j < state.board.length; j++)
        if (state.board[j].mine) state.board[j].flagged = true;
      if (!state.bestTimeMs || state.elapsedMs < state.bestTimeMs) {
        state.bestTimeMs = state.elapsedMs;
        saveBestScore("minesweeper", state.elapsedMs);
      }
    }
  }

  function startMineGame(tab, helpers) {
    var best =
      (tab.mineState && tab.mineState.bestTimeMs) ||
      loadBestScore("minesweeper");
    tab.mineState = createMineState();
    tab.mineState.bestTimeMs = best;
    var state = tab.mineState;
    state.status = "playing";
    state.board = buildEmptyMineBoard(state.rows, state.cols);
    state.startedAt = Date.now();
    startMineTick(tab, helpers);
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function startMineTick(tab, helpers) {
    var state = ensureMineState(tab);
    stopMineTick(state);
    state.tickId = setInterval(function () {
      if (state.status !== "playing") {
        stopMineTick(state);
        return;
      }
      updateMineHud(tab);
    }, 250);
  }

  function toggleMineFlag(state, r, c) {
    var cell = state.board[mineIndex(r, c, state.cols)];
    if (!cell || cell.revealed) return false;
    cell.flagged = !cell.flagged;
    state.flags += cell.flagged ? 1 : -1;
    return true;
  }

  function handleMineCellAction(tab, r, c, mode, helpers) {
    var state = ensureMineState(tab);
    if (state.status === "won" || state.status === "lost") return false;
    if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) return false;
    if (state.status === "ready") {
      startMineGame(tab, helpers);
      state = tab.mineState;
    }
    if (mode === "flag") {
      var changed = toggleMineFlag(state, r, c);
      if (changed && helpers && typeof helpers.render === "function")
        helpers.render();
      return changed;
    }
    var cell = state.board[mineIndex(r, c, state.cols)];
    if (!cell || cell.flagged || cell.revealed) return false;
    var hasMines = false;
    for (var i = 0; i < state.board.length; i++) {
      if (state.board[i].mine) {
        hasMines = true;
        break;
      }
    }
    if (!hasMines) placeMines(state, r, c);
    var result = revealMineCell(state, r, c);
    if (!result.changed) return false;
    if (result.boom) finishMine(tab, false, { r: r, c: c });
    else if (checkMineWin(state)) finishMine(tab, true, null);
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function handleMineChord(tab, r, c, helpers) {
    var state = ensureMineState(tab);
    if (state.status !== "playing") return false;
    var cell = state.board[mineIndex(r, c, state.cols)];
    if (!cell || !cell.revealed || cell.adjacent <= 0) return false;
    var nbs = mineNeighbors(r, c, state.rows, state.cols),
      flags = 0;
    for (var i = 0; i < nbs.length; i++)
      if (state.board[mineIndex(nbs[i].r, nbs[i].c, state.cols)].flagged)
        flags++;
    if (flags !== cell.adjacent) return false;
    var changed = false;
    for (var j = 0; j < nbs.length; j++) {
      var nr = nbs[j].r,
        nc = nbs[j].c,
        ncCell = state.board[mineIndex(nr, nc, state.cols)];
      if (!ncCell || ncCell.revealed || ncCell.flagged) continue;
      var res = revealMineCell(state, nr, nc);
      if (res.changed) changed = true;
      if (res.boom) {
        finishMine(tab, false, { r: nr, c: nc });
        if (helpers && typeof helpers.render === "function") helpers.render();
        return true;
      }
    }
    if (changed && checkMineWin(state)) finishMine(tab, true, null);
    if (changed && helpers && typeof helpers.render === "function")
      helpers.render();
    return changed;
  }

  function doMineAction(tab, action, helpers, payload) {
    var state = ensureMineState(tab);
    if (action === "start" || action === "restart") {
      startMineGame(tab, helpers);
      return true;
    }
    if (action === "toggle-flag-mode") {
      state.flagMode = !state.flagMode;
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "quit") {
      stopMineTick(state);
      tab.mineState = createMineState();
      tab.mineState.bestTimeMs = loadBestScore("minesweeper");
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "reveal" && payload)
      return handleMineCellAction(
        tab,
        payload.r,
        payload.c,
        state.flagMode ? "flag" : "reveal",
        helpers,
      );
    if (action === "flag" && payload)
      return handleMineCellAction(tab, payload.r, payload.c, "flag", helpers);
    if (action === "chord" && payload)
      return handleMineChord(tab, payload.r, payload.c, helpers);
    return false;
  }

  function mineNumberColor(n) {
    var colors = {
      1: "#6ea8ff",
      2: "#7ee787",
      3: "#ff7b72",
      4: "#d2a8ff",
      5: "#ffa657",
      6: "#79c0ff",
      7: "#e6edf3",
      8: "#ffd866",
    };
    return colors[n] || "#d7dde5";
  }

  function renderMineBoard(state) {
    var rows = state.rows,
      cols = state.cols,
      html = "";
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cell = state.board[mineIndex(r, c, cols)] || {
          revealed: false,
          flagged: false,
          mine: false,
          adjacent: 0,
        };
        var isExploded =
          state.exploded && state.exploded.r === r && state.exploded.c === c;
        var bg = "#1b2532",
          color = "#d7dde5",
          content = "",
          border = "1px solid #2d3948",
          cursor = "pointer",
          shadow = "inset 0 1px 0 rgba(255,255,255,0.04)";
        if (cell.revealed) {
          bg = cell.mine ? (isExploded ? "#7a1f2b" : "#3a1f28") : "#0f151d";
          border = "1px solid #1f2a36";
          shadow = "none";
          if (cell.mine) {
            content = "●";
            color = isExploded ? "#ffb3bf" : "#ff6b8a";
          } else if (cell.adjacent > 0) {
            content = String(cell.adjacent);
            color = mineNumberColor(cell.adjacent);
          }
        } else if (cell.flagged) {
          content = "⚑";
          color = "#ffd866";
          bg = "#1e2633";
        }
        if (state.status === "won" || state.status === "lost")
          cursor = "default";
        html +=
          '<button type="button" data-mine-cell="1" data-r="' +
          r +
          '" data-c="' +
          c +
          '"' +
          ' style="width:var(--mcell);height:var(--mcell);min-width:var(--mcell);min-height:var(--mcell);padding:0;margin:0;' +
          "background:" +
          bg +
          ";color:" +
          color +
          ";border:" +
          border +
          ";box-shadow:" +
          shadow +
          ";" +
          "font:700 clamp(10px,2.2vw,14px) JetBrains Mono,monospace;line-height:1;display:flex;align-items:center;justify-content:center;" +
          "cursor:" +
          cursor +
          ';user-select:none;-webkit-user-select:none;touch-action:manipulation;border-radius:2px;">' +
          content +
          "</button>";
      }
    }
    return (
      '<div data-mine-board style="display:grid;grid-template-columns:repeat(' +
      cols +
      ',var(--mcell));gap:2px;padding:clamp(6px,1.2vw,10px);background:#0b0f14;border:1px solid #2a3340;border-radius:8px;width:max-content;max-width:100%;user-select:none;-webkit-user-select:none;">' +
      html +
      "</div>"
    );
  }

  function updateMineHud(tab) {
    var state = tab && tab.mineState;
    if (!state) return;
    var root = document.querySelector("[data-game-root]");
    if (!root) return;
    var timeEl = root.querySelector('[data-game-hud="mine-time"]');
    var flagsEl = root.querySelector('[data-game-hud="mine-flags"]');
    var leftEl = root.querySelector('[data-game-hud="mine-left"]');
    if (timeEl) timeEl.textContent = mineFormatTimeShort(mineElapsedMs(state));
    if (flagsEl) flagsEl.textContent = String(state.flags);
    if (leftEl)
      leftEl.textContent = String(Math.max(0, state.mines - state.flags));
  }

  function renderMinesweeper(tab) {
    var state = ensureMineState(tab);
    if (!state.board || state.board.length === 0)
      state.board = buildEmptyMineBoard(state.rows, state.cols);
    var elapsed = mineElapsedMs(state);
    var statusLabel =
      {
        ready: '<span style="color:#ffd866;">READY</span>',
        playing: '<span style="color:#a6e22e;">IN PROGRESS</span>',
        won: '<span style="color:#7ee787;">CLEARED</span>',
        lost: '<span style="color:#ff6b8a;">BOOM</span>',
      }[state.status] || state.status;
    var bestText = state.bestTimeMs ? mineFormatTime(state.bestTimeMs) : "--";
    var minesLeft = Math.max(0, state.mines - state.flags);
    var flagModeLabel = state.flagMode ? "Flag mode: ON" : "Flag mode: OFF";
    var flagModeStyle = state.flagMode
      ? "background:#3a2a12;color:#ffd866;border-color:#8a6a2a;"
      : "background:#18212b;color:#d7dde5;border-color:#344253;";
    var overlay = "";
    if (state.status === "ready") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.72);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#ff6b8a;font-size:clamp(16px,4vw,22px);font-weight:700;margin-bottom:8px;">MINESWEEPER</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:8px;">Clear the field without hitting a mine.</div>' +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">' +
        state.rows +
        "×" +
        state.cols +
        " · " +
        state.mines +
        " mines · Hard<br>Click/tap to reveal · Right-click or Flag mode to flag<br>First click is always safe</div>" +
        (state.bestTimeMs
          ? '<div style="margin-top:10px;color:#7ee787;font-size:12px;">Best time: ' +
            bestText +
            "</div>"
          : "") +
        '<div style="margin-top:12px;"><button type="button" data-game-action="start" style="min-width:130px;min-height:42px;padding:8px 14px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Start</button></div>' +
        "</div></div>";
    } else if (state.status === "won") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.72);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;">' +
        '<div style="color:#7ee787;font-size:clamp(18px,4vw,24px);font-weight:700;margin-bottom:8px;">FIELD CLEARED</div>' +
        '<div style="color:#d7dde5;font-size:13px;margin-bottom:4px;">Time: <span style="color:#ffd866;font-weight:700;">' +
        mineFormatTime(state.lastTimeMs || elapsed) +
        "</span></div>" +
        '<div style="color:#8b98a8;font-size:12px;margin-bottom:10px;">Best time: <span style="color:#7ee787;">' +
        bestText +
        "</span></div>" +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" data-game-action="start" style="min-width:110px;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Play again</button>' +
        '<button type="button" data-game-action="quit" style="min-width:90px;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Quit</button>' +
        "</div></div></div>";
    } else if (state.status === "lost") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.72);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;">' +
        '<div style="color:#ff6b8a;font-size:clamp(18px,4vw,24px);font-weight:700;margin-bottom:8px;">BOOM!</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:4px;">You hit a mine.</div>' +
        '<div style="color:#8b98a8;font-size:12px;margin-bottom:10px;">Time: ' +
        mineFormatTime(state.lastTimeMs || elapsed) +
        ' · Best: <span style="color:#7ee787;">' +
        bestText +
        "</span></div>" +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" data-game-action="start" style="min-width:110px;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Try again</button>' +
        '<button type="button" data-game-action="quit" style="min-width:90px;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Quit</button>' +
        "</div></div></div>";
    }

    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;--mcell:clamp(18px,calc((100vw - 48px)/' +
      state.cols +
      '),30px);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#ff6b8a;font-weight:700;">MINESWEEPER</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/minesweeper</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">Status: ' +
      statusLabel +
      "</div>" +
      "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;padding:10px 14px;background:#101720;border-bottom:1px solid #2a3340;">' +
      '<div style="font-size:11px;color:#8b98a8;">TIME <span data-game-hud="mine-time" style="color:#ffd866;font-weight:700;">' +
      mineFormatTimeShort(elapsed) +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">MINES LEFT <span data-game-hud="mine-left" style="color:#ff6b8a;font-weight:700;">' +
      minesLeft +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">FLAGS <span data-game-hud="mine-flags" style="color:#6ea8ff;font-weight:700;">' +
      state.flags +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">BEST <span style="color:#7ee787;font-weight:700;">' +
      bestText +
      "</span></div>" +
      "</div>" +
      '<div style="flex:1;min-height:0;display:flex;gap:12px;padding:clamp(10px,2vw,16px);align-items:flex-start;justify-content:center;overflow:auto;flex-wrap:wrap;align-content:flex-start;">' +
      '<div style="position:relative;flex:0 0 auto;max-width:100%;margin-inline:auto;">' +
      renderMineBoard(state) +
      overlay +
      "</div>" +
      '<div style="flex:1 1 220px;min-width:min(220px,100%);max-width:340px;display:flex;flex-direction:column;gap:10px;margin-inline:auto;">' +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">CONTROLS</div>' +
      '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;">' +
      '<div><span style="color:#38f9d7;">Click/Tap</span> reveal a cell</div>' +
      '<div><span style="color:#38f9d7;">Right-click</span> place/remove flag</div>' +
      '<div><span style="color:#38f9d7;">Flag mode</span> tap to flag (mobile)</div>' +
      '<div><span style="color:#38f9d7;">Double-click</span> chord a number</div>' +
      "</div>" +
      "</div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button type="button" data-game-action="toggle-flag-mode" style="flex:1;min-width:140px;min-height:42px;padding:8px 10px;border-radius:8px;border:1px solid #344253;font:700 12px JetBrains Mono,monospace;cursor:pointer;' +
      flagModeStyle +
      '">' +
      flagModeLabel +
      "</button>" +
      '<button type="button" data-game-action="start" style="min-height:42px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Restart</button>' +
      "</div>" +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">DIFFICULTY</div>' +
      '<div style="color:#ffb86c;font-size:13px;font-weight:700;">Hard</div>' +
      '<div style="color:#8b98a8;font-size:11px;margin-top:4px;">' +
      state.rows +
      "×" +
      state.cols +
      " grid · " +
      state.mines +
      " mines</div>" +
      '<div style="color:#8b98a8;font-size:11px;margin-top:4px;">Best time: <span style="color:#7ee787;">' +
      bestText +
      "</span></div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }
  // =========================================================================
  // SUDOKU
  // =========================================================================

  var SUDOKU_CELLS = 81;
  var SUDOKU_CLUES = 40;
  var SUDOKU_HINTS = 3;
  var SUDOKU_MAX_MISTAKES = 10; // 10 wrong entries = automatic game over
  var SUDOKU_MASK = 0x1ff;
  var sudokuPuzzleCache = {};

  var SUDOKU_PEERS = (function () {
    var peers = [];
    for (var i = 0; i < SUDOKU_CELLS; i++) {
      var seen = {},
        list = [];
      var r = Math.floor(i / 9),
        c = i % 9;
      var band = Math.floor(r / 3),
        stack = Math.floor(c / 3);
      for (var j = 0; j < SUDOKU_CELLS; j++) {
        if (j === i || seen[j]) continue;
        var jr = Math.floor(j / 9),
          jc = j % 9;
        if (
          jr === r ||
          jc === c ||
          (Math.floor(jr / 3) === band && Math.floor(jc / 3) === stack)
        ) {
          seen[j] = 1;
          list.push(j);
        }
      }
      peers.push(list);
    }
    return peers;
  })();

  function sudokuRandomSeed() {
    var n = Math.floor(Math.random() * 0xffffffff) >>> 0;
    return n || 1;
  }

  function normalizeSudokuSeed(seed) {
    if (seed == null || seed === "") return sudokuRandomSeed();
    var text = String(seed).trim();
    var n = /^[0-9]+$/.test(text) ? Number(text) : parseInt(text, 16);
    if (!Number.isFinite(n)) n = 0;
    n = n >>> 0;
    return n || 1;
  }

  function sudokuMulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sudokuShuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function sudokuGenerateSolution(rand) {
    var base = [];
    for (var r = 0; r < 9; r++)
      for (var c = 0; c < 9; c++)
        base.push(((r * 3 + Math.floor(r / 3) + c) % 9) + 1);

    var rows = [];
    var bands = sudokuShuffle([0, 1, 2], rand);
    for (var b = 0; b < bands.length; b++) {
      var rowGroup = sudokuShuffle(
        [bands[b] * 3, bands[b] * 3 + 1, bands[b] * 3 + 2],
        rand,
      );
      rows = rows.concat(rowGroup);
    }
    var cols = [];
    var stacks = sudokuShuffle([0, 1, 2], rand);
    for (var s = 0; s < stacks.length; s++) {
      var colGroup = sudokuShuffle(
        [stacks[s] * 3, stacks[s] * 3 + 1, stacks[s] * 3 + 2],
        rand,
      );
      cols = cols.concat(colGroup);
    }
    var digits = sudokuShuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);

    var grid = [];
    for (var i = 0; i < SUDOKU_CELLS; i++) {
      var rr = Math.floor(i / 9),
        cc = i % 9;
      grid.push(digits[base[rows[rr] * 9 + cols[cc]] - 1]);
    }
    return grid;
  }

  function sudokuBitCount(x) {
    var n = 0;
    while (x) {
      x &= x - 1;
      n++;
    }
    return n;
  }

  function sudokuCountSolutions(grid, limit) {
    var work = grid.slice();
    var rowMasks = new Array(9).fill(0);
    var colMasks = new Array(9).fill(0);
    var boxMasks = new Array(9).fill(0);

    for (var i = 0; i < SUDOKU_CELLS; i++) {
      var v = work[i];
      if (!v) continue;
      var r = Math.floor(i / 9),
        c = i % 9,
        b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      var bit = 1 << (v - 1);
      if (rowMasks[r] & bit || colMasks[c] & bit || boxMasks[b] & bit) return 0;
      rowMasks[r] |= bit;
      colMasks[c] |= bit;
      boxMasks[b] |= bit;
    }

    function search() {
      var best = -1,
        bestMask = 0,
        bestCount = 10;
      for (var k = 0; k < SUDOKU_CELLS; k++) {
        if (work[k]) continue;
        var kr = Math.floor(k / 9),
          kc = k % 9,
          kb = Math.floor(kr / 3) * 3 + Math.floor(kc / 3);
        var mask = SUDOKU_MASK & ~(rowMasks[kr] | colMasks[kc] | boxMasks[kb]);
        var count = sudokuBitCount(mask);
        if (count === 0) return 0;
        if (count < bestCount) {
          bestCount = count;
          best = k;
          bestMask = mask;
          if (count === 1) break;
        }
      }
      if (best === -1) return 1;

      var br = Math.floor(best / 9),
        bc = best % 9,
        bb = Math.floor(br / 3) * 3 + Math.floor(bc / 3);
      var total = 0;
      for (var d = 1; d <= 9; d++) {
        var dBit = 1 << (d - 1);
        if (!(bestMask & dBit)) continue;
        work[best] = d;
        rowMasks[br] |= dBit;
        colMasks[bc] |= dBit;
        boxMasks[bb] |= dBit;
        total += search();
        work[best] = 0;
        rowMasks[br] &= ~dBit;
        colMasks[bc] &= ~dBit;
        boxMasks[bb] &= ~dBit;
        if (total >= limit) break;
      }
      return total;
    }
    return search();
  }

  function buildSudokuPuzzle(seed) {
    var rand = sudokuMulberry32(seed);
    var solution = sudokuGenerateSolution(rand);
    var puzzle = solution.slice();
    var order = [];
    for (var i = 0; i < SUDOKU_CELLS; i++) order.push(i);
    sudokuShuffle(order, rand);

    var clues = SUDOKU_CELLS;
    for (var k = 0; k < order.length && clues > SUDOKU_CLUES; k++) {
      var idx = order[k];
      var before = puzzle[idx];
      puzzle[idx] = 0;
      if (sudokuCountSolutions(puzzle, 2) !== 1) puzzle[idx] = before;
      else clues--;
    }
    return { solution: solution, puzzle: puzzle, clues: clues };
  }

  function getSudokuPuzzle(seed) {
    var key = String(seed);
    if (!sudokuPuzzleCache[key]) {
      sudokuPuzzleCache[key] = buildSudokuPuzzle(seed);
      var keys = Object.keys(sudokuPuzzleCache);
      if (keys.length > 12) delete sudokuPuzzleCache[keys[0]];
    }
    return sudokuPuzzleCache[key];
  }

  function createSudokuState(seed) {
    var resolvedSeed = normalizeSudokuSeed(seed);
    var generated = getSudokuPuzzle(resolvedSeed);
    var notes = [];
    var given = [];
    for (var i = 0; i < SUDOKU_CELLS; i++) {
      notes.push([]);
      given.push(generated.puzzle[i] > 0);
    }
    return {
      seed: resolvedSeed,
      puzzle: generated.puzzle.slice(),
      solution: generated.solution.slice(),
      given: given,
      values: generated.puzzle.slice(),
      notes: notes,
      selected: null,
      notesMode: false,
      hintsLeft: SUDOKU_HINTS,
      hintsUsed: [],
      mistakes: 0,
      streak: 0,
      bestStreak: 0,
      score: 0,
      status: "ready", // ready | playing | won
      startedAt: null,
      endedAt: null,
      elapsedMs: 0,
      tickId: null,
      history: [],
      message: "",
      bestScore: loadBestScore("sudoku"),
      lastResult: null,
    };
  }

  function ensureSudokuState(tab) {
    if (!tab.sudokuState) tab.sudokuState = createSudokuState();
    return tab.sudokuState;
  }

  function stopSudokuTick(state) {
    if (state.tickId) {
      clearInterval(state.tickId);
      state.tickId = null;
    }
  }

  function sudokuElapsedMs(state) {
    if (state.status === "playing" && state.startedAt)
      return Date.now() - state.startedAt;
    if (state.status === "won" && state.startedAt)
      return (state.endedAt || Date.now()) - state.startedAt;
    return state.elapsedMs || 0;
  }

  function sudokuFormatTime(ms) {
    var total = Math.max(0, Math.floor((ms || 0) / 1000)),
      m = Math.floor(total / 60),
      sec = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function sudokuMultiplier(streak) {
    return 1 + Math.min(4, Math.max(0, streak - 1));
  }

  function sudokuPushHistory(state) {
    state.history.push({
      values: state.values.slice(),
      notes: state.notes.map(function (a) {
        return a.slice();
      }),
      score: state.score,
      streak: state.streak,
      bestStreak: state.bestStreak,
      mistakes: state.mistakes,
      hintsLeft: state.hintsLeft,
      hintsUsed: state.hintsUsed.slice(),
      selected: state.selected,
      message: state.message,
    });
    if (state.history.length > 120) state.history.shift();
  }

  function sudokuRemoveNote(state, i, n) {
    var arr = state.notes[i],
      pos = arr.indexOf(n);
    if (pos >= 0) arr.splice(pos, 1);
  }

  function sudokuIsLocked(state, i) {
    return state.given[i] || state.hintsUsed.indexOf(i) >= 0;
  }

  function sudokuClearPeerNotes(state, i, n) {
    var peers = SUDOKU_PEERS[i];
    for (var k = 0; k < peers.length; k++) sudokuRemoveNote(state, peers[k], n);
  }

  function sudokuRemaining(state, n) {
    var count = 0;
    for (var i = 0; i < SUDOKU_CELLS; i++)
      if (state.values[i] === n && state.values[i] === state.solution[i])
        count++;
    return 9 - count;
  }

  function isSudokuSolved(state) {
    for (var i = 0; i < SUDOKU_CELLS; i++)
      if (state.values[i] !== state.solution[i]) return false;
    return true;
  }

  function finishSudoku(tab, helpers) {
    var state = ensureSudokuState(tab);
    if (state.status !== "playing") return;
    stopSudokuTick(state);
    state.endedAt = Date.now();
    state.elapsedMs = state.endedAt - (state.startedAt || state.endedAt);
    state.status = "won";

    var elapsedSec = state.elapsedMs / 1000;
    var speedBonus = Math.max(0, 1200 - Math.floor(elapsedSec) * 5);
    var cleanBonus = state.mistakes === 0 ? 500 : 0;
    var hintBonus = state.hintsLeft === SUDOKU_HINTS ? 300 : 0;
    var isNewBest =
      state.score + speedBonus + cleanBonus + hintBonus > state.bestScore;
    state.score += speedBonus + cleanBonus + hintBonus;
    state.lastResult = {
      score: state.score,
      elapsedMs: state.elapsedMs,
      mistakes: state.mistakes,
      hintsLeft: state.hintsLeft,
      bestStreak: state.bestStreak,
      newBest: isNewBest,
    };
    if (isNewBest) {
      state.bestScore = state.score;
      saveBestScore("sudoku", state.score);
    }
    state.message = "Grid decoded! Final score " + state.score + ".";
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function loseSudoku(tab, helpers) {
    var state = ensureSudokuState(tab);
    if (state.status !== "playing") return;
    stopSudokuTick(state);
    state.endedAt = Date.now();
    state.elapsedMs = state.endedAt - (state.startedAt || state.endedAt);
    state.status = "lost";
    state.lastResult = {
      score: state.score,
      elapsedMs: state.elapsedMs,
      mistakes: state.mistakes,
      hintsLeft: state.hintsLeft,
      bestStreak: state.bestStreak,
      lost: true,
    };
    state.message =
      "Signal lost — " +
      state.mistakes +
      "/" +
      SUDOKU_MAX_MISTAKES +
      " misses.";
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function startSudokuGame(tab, helpers, seed) {
    var best =
      (tab.sudokuState && tab.sudokuState.bestScore) || loadBestScore("sudoku");
    tab.sudokuState = createSudokuState(seed);
    tab.sudokuState.bestScore = best;
    var state = tab.sudokuState;
    state.status = "playing";
    state.startedAt = Date.now();
    state.message =
      "Grid online. " +
      SUDOKU_HINTS +
      " hints · " +
      SUDOKU_MAX_MISTAKES +
      " misses allowed.";
    startSudokuTick(tab);
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function startSudokuTick(tab) {
    var state = ensureSudokuState(tab);
    stopSudokuTick(state);
    state.tickId = setInterval(function () {
      if (state.status !== "playing") {
        stopSudokuTick(state);
        return;
      }
      updateSudokuHud(tab);
    }, 500);
  }

  function placeSudokuNumber(tab, n, helpers) {
    var state = ensureSudokuState(tab);
    if (state.status !== "playing") return false;
    if (!Number.isInteger(n) || n < 1 || n > 9) return false;
    if (state.selected == null) {
      state.message = "Select a cell first.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    var i = state.selected;
    if (sudokuIsLocked(state, i)) {
      state.message = state.given[i]
        ? "Given clues can't be changed."
        : "Hint-revealed cells are locked.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (state.notesMode) {
      if (state.values[i] !== 0) {
        state.message = "Clear the cell before adding notes.";
        if (helpers && typeof helpers.render === "function") helpers.render();
        return true;
      }
      var arr = state.notes[i];
      var had = arr.indexOf(n) >= 0;
      sudokuPushHistory(state);
      if (had) sudokuRemoveNote(state, i, n);
      else {
        arr.push(n);
        arr.sort();
      }
      state.message = had ? "Note " + n + " removed." : "Note " + n + " added.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (state.values[i] === n) return false;

    sudokuPushHistory(state);
    state.values[i] = n;
    state.notes[i] = [];
    if (n === state.solution[i]) {
      state.streak++;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      var gained = 100 + (sudokuMultiplier(state.streak) - 1) * 40;
      state.score += gained;
      sudokuClearPeerNotes(state, i, n);
      state.message =
        "Correct +" +
        gained +
        (state.streak > 1 ? " · combo x" + sudokuMultiplier(state.streak) : "");
      if (isSudokuSolved(state)) finishSudoku(tab, helpers);
      else if (helpers && typeof helpers.render === "function")
        helpers.render();
    } else {
      state.mistakes++;
      state.streak = 0;
      state.score = Math.max(0, state.score - 80);
      state.message =
        "Signal mismatch · -80 · misses " +
        state.mistakes +
        "/" +
        SUDOKU_MAX_MISTAKES;
      if (state.mistakes >= SUDOKU_MAX_MISTAKES) loseSudoku(tab, helpers);
      else if (helpers && typeof helpers.render === "function")
        helpers.render();
    }
    return true;
  }

  function sudokuHintCell(state) {
    var i;
    for (i = 0; i < SUDOKU_CELLS; i++)
      if (!state.given[i] && state.values[i] !== state.solution[i]) return i;
    return -1;
  }

  function useSudokuHint(tab, helpers) {
    var state = ensureSudokuState(tab);
    if (state.status !== "playing") return false;
    if (state.hintsLeft <= 0) {
      state.message = "No hints left — the grid is yours.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    var i = state.selected;
    if (i == null || state.given[i] || state.values[i] === state.solution[i])
      i = sudokuHintCell(state);
    if (i < 0) {
      state.message = "Every cell already matches the solution.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }

    // Hints are permanent: clear undo history so an older snapshot cannot
    // restore the consumed hint (or reveal the cell again for free).
    state.history = [];
    state.values[i] = state.solution[i];
    state.notes[i] = [];
    state.hintsLeft--;
    state.hintsUsed.push(i);
    state.streak = 0;
    state.score = Math.max(0, state.score - 200);
    state.selected = i;
    state.message =
      "Hint decoded · -200 · " +
      state.hintsLeft +
      " hint(s) left · cell locked · undo locked";
    sudokuClearPeerNotes(state, i, state.solution[i]);
    if (isSudokuSolved(state)) finishSudoku(tab, helpers);
    else if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function doSudokuAction(tab, action, helpers, payload) {
    var state = ensureSudokuState(tab);
    var render = function () {
      if (helpers && typeof helpers.render === "function") helpers.render();
    };

    if (action === "start" || action === "new-puzzle") {
      startSudokuGame(tab, helpers, payload && payload.seed);
      return true;
    }
    if (action === "replay") {
      startSudokuGame(tab, helpers, state.seed);
      return true;
    }
    if (action === "quit") {
      stopSudokuTick(state);
      tab.sudokuState = createSudokuState();
      render();
      return true;
    }
    if (state.status !== "playing") return false;

    if (action === "select" && payload) {
      var i = Number(payload.i);
      if (!Number.isInteger(i) || i < 0 || i >= SUDOKU_CELLS) return false;
      state.selected = i;
      state.message = state.given[i]
        ? "Given clue locked in."
        : state.hintsUsed.indexOf(i) >= 0
          ? "Hint-revealed cell locked."
          : state.values[i]
            ? "Cell selected · Backspace erases."
            : "Cell selected · enter a number or note.";
      render();
      return true;
    }
    if (action === "number")
      return placeSudokuNumber(tab, Number(payload && payload.n), helpers);
    if (action === "erase") {
      if (state.selected == null) {
        state.message = "Select a cell first.";
        render();
        return true;
      }
      var eraseIdx = state.selected;
      if (sudokuIsLocked(state, eraseIdx)) {
        state.message = state.given[eraseIdx]
          ? "Given clues can't be changed."
          : "Hint-revealed cells are locked.";
        render();
        return true;
      }
      sudokuPushHistory(state);
      state.values[eraseIdx] = 0;
      state.notes[eraseIdx] = [];
      state.message = "Cell cleared.";
      render();
      return true;
    }
    if (action === "notes") {
      state.notesMode = !state.notesMode;
      state.message = state.notesMode
        ? "Notes mode ON · numbers become pencil marks."
        : "Notes mode OFF · numbers are answers.";
      render();
      return true;
    }
    if (action === "undo") {
      var snap = state.history.pop();
      if (!snap) {
        state.message = "Nothing to undo.";
        render();
        return true;
      }
      state.values = snap.values;
      state.notes = snap.notes;
      state.score = snap.score;
      state.streak = snap.streak;
      state.bestStreak = snap.bestStreak;
      state.mistakes = snap.mistakes;
      state.hintsLeft = snap.hintsLeft;
      state.hintsUsed = snap.hintsUsed;
      state.selected = snap.selected;
      state.message = "Last move undone.";
      render();
      return true;
    }
    if (action === "hint") return useSudokuHint(tab, helpers);
    return false;
  }

  function moveSudokuSelection(tab, dr, dc, helpers) {
    var state = ensureSudokuState(tab);
    if (state.status !== "playing") return false;
    var cur = state.selected;
    var r = cur == null ? 0 : Math.floor(cur / 9);
    var c = cur == null ? 0 : cur % 9;
    r = Math.max(0, Math.min(8, r + dr));
    c = Math.max(0, Math.min(8, c + dc));
    state.selected = r * 9 + c;
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function updateSudokuHud(tab) {
    var state = tab && tab.sudokuState;
    if (!state) return;
    var root = document.querySelector("[data-game-root]");
    if (!root) return;
    var timeEl = root.querySelector('[data-game-hud="sudoku-time"]');
    var scoreEl = root.querySelector('[data-game-hud="sudoku-score"]');
    var comboEl = root.querySelector('[data-game-hud="sudoku-combo"]');
    if (timeEl) timeEl.textContent = sudokuFormatTime(sudokuElapsedMs(state));
    if (scoreEl) scoreEl.textContent = String(state.score);
    if (comboEl) comboEl.textContent = "x" + sudokuMultiplier(state.streak);
  }

  function renderSudokuNotes(notes) {
    var html =
      '<span style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:100%;height:100%;font-size:clamp(7px,1.5vw,10px);line-height:1;color:#7f8fa4;font-weight:600;">';
    for (var d = 1; d <= 9; d++)
      html +=
        '<span style="display:flex;align-items:center;justify-content:center;">' +
        (notes.indexOf(d) >= 0 ? d : "") +
        "</span>";
    return html + "</span>";
  }

  function renderSudokuBoard(state) {
    var sel = state.selected;
    var selR = sel == null ? -1 : Math.floor(sel / 9);
    var selC = sel == null ? -1 : sel % 9;
    var selB =
      sel == null ? -1 : Math.floor(selR / 3) * 3 + Math.floor(selC / 3);
    var selVal = sel == null ? 0 : state.values[sel];
    var html = "";

    for (var i = 0; i < SUDOKU_CELLS; i++) {
      var r = Math.floor(i / 9),
        c = i % 9,
        b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      var value = state.values[i];
      var isGiven = state.given[i];
      var isSelected = i === sel;
      var isPeer = sel != null && (r === selR || c === selC || b === selB);
      var isSame = selVal > 0 && value === selVal;
      var isHinted = state.hintsUsed.indexOf(i) >= 0;
      var isWrong = !isGiven && value > 0 && value !== state.solution[i];

      var bg = "#161e28",
        color = "#8b98a8",
        border = "1px solid #25313f",
        extra = "";
      if (isPeer) bg = "#1b2b37";
      if (isSame) {
        bg = "#223846";
        color = "#ffd866";
      }
      if (isHinted) {
        bg = "#2b2513";
        border = "1px solid #8a6a2a";
      }
      if (isGiven) {
        bg = "#111821";
        color = "#c8d3df";
      }
      if (isWrong) {
        bg = "#371a24";
        color = "#ff6b8a";
      }
      if (c === 2 || c === 5) extra += "border-right:2px solid #3a4959;";
      if (r === 2 || r === 5) extra += "border-bottom:2px solid #3a4959;";
      var outline = isSelected
        ? "outline:2px solid #38f9d7;outline-offset:-2px;"
        : "";

      var content = value > 0 ? String(value) : "";
      if (!content && state.notes[i].length)
        content = renderSudokuNotes(state.notes[i]);

      html +=
        '<button type="button" data-sudoku-cell="1" data-i="' +
        i +
        '" style="width:var(--scell);height:var(--scell);min-width:var(--scell);min-height:var(--scell);padding:0;margin:0;background:' +
        bg +
        ";color:" +
        color +
        ";border:" +
        border +
        ";" +
        extra +
        outline +
        "border-radius:2px;font:700 clamp(14px,3vw,22px) JetBrains Mono,monospace;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;" +
        (isGiven ? "font-weight:800;" : "") +
        '">' +
        content +
        "</button>";
    }
    return (
      '<div data-sudoku-board style="display:grid;grid-template-columns:repeat(9,var(--scell));gap:1px;padding:clamp(5px,1vw,8px);background:#0b0f14;border:1px solid #2a3340;border-radius:8px;width:max-content;max-width:100%;user-select:none;-webkit-user-select:none;">' +
      html +
      "</div>"
    );
  }

  function sudokuToolButton(action, label, enabled, accent) {
    var bg = accent
      ? enabled
        ? "#132326"
        : "#10171d"
      : enabled
        ? "#18212b"
        : "#10171d";
    var color = accent
      ? enabled
        ? "#7ff3ea"
        : "#55606f"
      : enabled
        ? "#d7dde5"
        : "#55606f";
    var border = enabled ? (accent ? "#2f6f73" : "#344253") : "#24303c";
    return (
      '<button type="button" data-game-action="' +
      action +
      '"' +
      (enabled ? "" : " disabled") +
      ' style="min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid ' +
      border +
      ";background:" +
      bg +
      ";color:" +
      color +
      ";font:700 12px JetBrains Mono,monospace;cursor:" +
      (enabled ? "pointer" : "not-allowed") +
      ';">' +
      label +
      "</button>"
    );
  }

  function renderSudokuPad(state) {
    var html = "";
    for (var n = 1; n <= 9; n++) {
      var left = sudokuRemaining(state, n);
      var disabled = left === 0 || state.status !== "playing";
      html +=
        '<button type="button" data-game-action="number" data-n="' +
        n +
        '"' +
        (disabled ? " disabled" : "") +
        ' style="flex:1 1 52px;min-width:52px;min-height:46px;padding:6px;border-radius:8px;border:1px solid ' +
        (disabled ? "#24303c" : "#344253") +
        ";background:#18212b;color:" +
        (disabled ? "#55606f" : "#d7dde5") +
        ";font:700 16px JetBrains Mono,monospace;cursor:" +
        (disabled ? "not-allowed" : "pointer") +
        ';"><div>' +
        n +
        '</div><div style="font-size:9px;color:#8b98a8;font-weight:500;">' +
        left +
        " left</div></button>";
    }
    return (
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">NUMBER PAD <span style="color:#55606f;">' +
      (state.notesMode ? "· notes on" : "· answers") +
      "</span></div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
      html +
      "</div></div>"
    );
  }

  function renderSudoku(tab) {
    var state = ensureSudokuState(tab);
    var elapsed = sudokuElapsedMs(state);
    var playing = state.status === "playing";
    var statusLabel =
      {
        ready: '<span style="color:#ffd866;">READY</span>',
        playing: '<span style="color:#a6e22e;">DECODING</span>',
        won: '<span style="color:#7ee787;">DECODED</span>',
        lost: '<span style="color:#ff6b8a;">SIGNAL LOST</span>',
      }[state.status] || state.status;
    var blankCount = 0;
    for (var q = 0; q < SUDOKU_CELLS; q++) if (!state.given[q]) blankCount++;
    var hintsVisual = "";
    for (var h = 0; h < SUDOKU_HINTS; h++)
      hintsVisual +=
        '<span style="color:' +
        (h < state.hintsLeft ? "#ffd866" : "#3b4654") +
        ';">●</span>';
    var overlay = "";

    if (state.status === "ready") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.84);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#38f9d7;font-size:clamp(16px,4vw,22px);font-weight:800;letter-spacing:1px;margin-bottom:6px;">SUDOKU // SIGNAL GRID</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:6px;">Medium · ' +
        blankCount +
        " cells to decode · unique solution</div>" +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">' +
        SUDOKU_HINTS +
        " hints only · " +
        SUDOKU_MAX_MISTAKES +
        " misses = game over · pencil notes<br>Combo scoring · hints lock cells &amp; undo · every grid has a replay seed</div>" +
        '<div style="color:#ffd866;font-size:11px;margin-top:8px;">SEED #' +
        state.seed +
        "</div>" +
        '<div style="margin-top:12px;"><button type="button" data-game-action="start" style="min-width:150px;min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Start decoding</button></div>' +
        "</div></div>";
    } else if (state.status === "won") {
      var result = state.lastResult || {};
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.86);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#7ee787;font-size:clamp(18px,4vw,24px);font-weight:800;margin-bottom:6px;">GRID DECODED</div>' +
        '<div style="color:#d7dde5;font-size:13px;margin-bottom:6px;">Score <span style="color:#ffd866;font-weight:700;">' +
        state.score +
        "</span>" +
        (result.newBest
          ? ' <span style="color:#a6e22e;">NEW BEST</span>'
          : "") +
        "</div>" +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">Time ' +
        sudokuFormatTime(state.elapsedMs) +
        " · Mistakes " +
        state.mistakes +
        " · Hints left " +
        state.hintsLeft +
        "<br>Best streak " +
        state.bestStreak +
        " · Best score " +
        state.bestScore +
        "</div>" +
        '<div style="color:#ffd866;font-size:11px;margin-top:6px;">SEED #' +
        state.seed +
        "</div>" +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
        '<button type="button" data-game-action="new-puzzle" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">New grid</button>' +
        '<button type="button" data-game-action="replay" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #8a6a2a;background:#2b2513;color:#ffd866;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Replay seed</button>' +
        '<button type="button" data-game-action="quit" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Quit</button>' +
        "</div></div></div>";
    } else if (state.status === "lost") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.88);border-radius:8px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;max-width:100%;">' +
        '<div style="color:#ff6b8a;font-size:clamp(18px,4vw,24px);font-weight:800;margin-bottom:6px;">SIGNAL LOST</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:6px;">Too many wrong entries — ' +
        state.mistakes +
        "/" +
        SUDOKU_MAX_MISTAKES +
        " misses.</div>" +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">Time ' +
        sudokuFormatTime(state.elapsedMs) +
        " · Score " +
        state.score +
        "<br>Hints left " +
        state.hintsLeft +
        " · Best combo streak " +
        state.bestStreak +
        "</div>" +
        '<div style="color:#ffd866;font-size:11px;margin-top:6px;">SEED #' +
        state.seed +
        "</div>" +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
        '<button type="button" data-game-action="new-puzzle" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Try again</button>' +
        '<button type="button" data-game-action="replay" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #8a6a2a;background:#2b2513;color:#ffd866;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Replay seed</button>' +
        '<button type="button" data-game-action="quit" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Quit</button>' +
        "</div></div></div>";
    }

    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;--scell:clamp(27px,calc((100vw - 90px)/12),54px);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#38f9d7;font-weight:700;white-space:nowrap;">SUDOKU // SIGNAL GRID</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/sudoku</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">Status: ' +
      statusLabel +
      "</div></div>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;padding:10px 14px;background:#101720;border-bottom:1px solid #2a3340;">' +
      '<div style="font-size:11px;color:#8b98a8;">TIME <span data-game-hud="sudoku-time" style="color:#ffd866;font-weight:700;">' +
      sudokuFormatTime(elapsed) +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">SCORE <span data-game-hud="sudoku-score" style="color:#a6e22e;font-weight:700;">' +
      state.score +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">BEST <span style="color:#7ee787;font-weight:700;">' +
      (state.bestScore || 0) +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">HINTS <span style="font-weight:700;">' +
      hintsVisual +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">MISSES <span style="color:#ff6b8a;font-weight:700;">' +
      state.mistakes +
      "/" +
      SUDOKU_MAX_MISTAKES +
      "</span></div>" +
      '<div style="font-size:11px;color:#8b98a8;">COMBO <span data-game-hud="sudoku-combo" style="color:#38f9d7;font-weight:700;">x' +
      sudokuMultiplier(state.streak) +
      "</span></div></div>" +
      '<div style="padding:6px 14px;background:#0d131a;border-bottom:1px solid #1f2a36;color:#8b98a8;font-size:11px;min-height:25px;">' +
      (state.message || "Select a cell, then use the pad or your keyboard.") +
      "</div>" +
      '<div style="flex:1;min-height:0;display:flex;gap:14px;padding:clamp(10px,2vw,16px);align-items:flex-start;justify-content:center;overflow:auto;flex-wrap:wrap;align-content:flex-start;">' +
      '<div style="position:relative;flex:0 0 auto;max-width:100%;margin-inline:auto;">' +
      renderSudokuBoard(state) +
      overlay +
      "</div>" +
      '<div style="flex:1 1 240px;min-width:min(240px,100%);max-width:360px;display:flex;flex-direction:column;gap:10px;margin-inline:auto;">' +
      renderSudokuPad(state) +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">TOOLS</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">' +
      sudokuToolButton(
        "notes",
        state.notesMode ? "Notes: ON" : "Notes: OFF",
        playing,
        false,
      ) +
      sudokuToolButton("erase", "Erase", playing, false) +
      sudokuToolButton(
        "undo",
        "Undo",
        playing && state.history.length > 0,
        false,
      ) +
      sudokuToolButton(
        "hint",
        "Hint (" + state.hintsLeft + ")",
        playing && state.hintsLeft > 0,
        true,
      ) +
      "</div></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      sudokuToolButton("replay", "Replay seed", true, false) +
      sudokuToolButton("new-puzzle", "New grid", true, false) +
      sudokuToolButton("quit", "Quit", true, false) +
      "</div>" +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">GRID INTEL</div>' +
      '<div style="color:#ffb86c;font-size:13px;font-weight:700;">Medium · unique solution</div>' +
      '<div style="color:#8b98a8;font-size:11px;margin-top:4px;">' +
      (81 - blankCount) +
      " given · " +
      blankCount +
      " blank · SEED #" +
      state.seed +
      "</div>" +
      '<div style="color:#8b98a8;font-size:11px;margin-top:4px;">Hints: ' +
      hintsVisual +
      " (permanent) · Misses " +
      state.mistakes +
      "/" +
      SUDOKU_MAX_MISTAKES +
      " · Best combo streak " +
      state.bestStreak +
      "</div>" +
      "</div>" +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">SHORTCUTS</div>' +
      '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;">' +
      '<div><span style="color:#38f9d7;">1–9</span> place / note · <span style="color:#38f9d7;">Arrows</span> move</div>' +
      '<div><span style="color:#38f9d7;">N</span> notes · <span style="color:#38f9d7;">H</span> hint · <span style="color:#38f9d7;">U</span> undo</div>' +
      '<div><span style="color:#38f9d7;">Backspace</span> erase · <span style="color:#38f9d7;">Enter</span> new grid</div>' +
      "</div></div>" +
      "</div></div></div>"
    );
  }


  // =========================================================================
  // HITORI
  // =========================================================================

  var HITORI_PUZZLES = {"easy":{"n":5,"puzzles":[[[1,4,2,3,3],[2,1,4,2,5],[5,3,4,4,2],[4,2,5,3,4],[2,3,3,1,4]],[[2,4,3,1,5],[2,5,2,1,1],[1,3,5,4,1],[2,2,1,2,4],[5,1,4,2,3]],[[5,1,4,5,3],[1,5,2,1,4],[2,4,3,3,1],[1,2,3,4,1],[4,2,1,5,2]],[[4,1,5,4,3],[2,5,2,4,1],[5,4,4,1,2],[1,2,4,3,3],[2,5,1,5,4]],[[3,5,2,5,1],[1,5,3,2,3],[4,2,5,3,5],[2,3,4,1,2],[2,1,5,2,3]],[[3,2,1,1,2],[4,1,2,3,5],[5,3,4,2,1],[1,5,5,3,3],[2,5,1,1,4]]]},"hard":{"n":7,"puzzles":[[[2,6,1,3,6,5,7],[1,2,6,5,1,7,2],[6,1,3,3,5,2,2],[3,3,5,4,7,2,1],[5,3,4,2,4,1,6],[4,1,2,5,1,7,5],[7,5,4,1,1,6,3]],[[5,7,1,3,7,6,2],[3,2,6,1,6,1,5],[7,2,4,6,2,5,6],[2,6,4,5,1,4,4],[7,7,5,3,3,1,6],[1,5,6,7,4,2,5],[6,5,2,1,5,3,7]],[[1,6,4,2,7,2,3],[4,1,7,2,3,4,7],[3,7,1,6,7,1,4],[6,3,2,5,4,5,7],[2,1,3,4,6,3,1],[4,2,7,7,1,3,7],[7,2,1,3,3,6,2]],[[3,5,2,7,6,4,6],[2,2,7,3,7,1,4],[2,4,4,2,3,7,6],[7,3,5,6,4,1,3],[4,6,7,3,2,5,3],[4,4,2,2,3,3,7],[6,7,3,4,1,6,5]],[[3,2,5,7,4,4,7],[2,3,6,2,5,1,4],[4,7,3,3,1,2,1],[2,1,4,6,7,5,3],[1,3,7,1,3,4,3],[4,4,2,7,1,3,6],[6,5,3,7,2,2,1]],[[3,6,7,2,5,5,4],[6,1,1,3,5,2,7],[5,2,5,7,3,4,6],[7,1,5,4,4,5,5],[4,7,3,6,1,1,2],[6,4,3,6,7,3,1],[2,3,4,1,6,4,5]]]},"hell":{"n":9,"puzzles":[[[3,4,7,8,9,2,6,7,7],[6,7,2,9,8,4,5,3,6],[7,8,9,2,5,5,8,4,9],[8,6,4,6,9,7,8,1,8],[5,3,3,7,3,9,2,3,1],[6,6,5,4,2,8,2,7,3],[3,2,3,9,6,7,7,8,6],[8,1,9,6,4,3,4,6,2],[4,1,7,1,3,6,9,2,8]],[[9,3,1,2,7,9,2,8,4],[8,7,4,9,2,1,3,5,8],[2,5,8,7,4,9,6,1,5],[3,2,9,8,4,4,2,1,7],[1,3,7,5,9,1,8,4,2],[6,7,3,4,9,2,1,5,9],[7,9,6,1,8,7,5,6,9],[3,4,5,2,3,8,5,9,1],[7,1,9,1,1,3,4,3,8]],[[2,5,6,3,7,5,4,5,1],[5,1,8,9,8,2,1,4,2],[4,2,4,1,9,2,3,6,5],[9,7,9,6,4,3,5,9,8],[3,7,8,1,3,6,2,9,7],[7,3,6,5,6,4,6,8,1],[4,6,9,2,3,5,8,7,3],[8,5,3,8,2,1,4,3,4],[8,9,5,9,3,2,6,1,8]],[[3,1,4,9,7,8,9,6,9],[4,7,5,3,1,6,1,4,4],[7,6,9,2,2,4,8,5,3],[6,1,7,8,5,6,2,9,1],[5,9,4,4,1,7,6,8,4],[2,2,8,4,3,4,4,7,7],[1,8,3,9,3,2,7,4,5],[6,3,1,2,9,1,4,7,8],[8,2,1,7,3,5,6,5,9]]]}};

  var HITORI_MODES = {
    easy: { label: "Easy", desc: "5x5 warm-up", maxMistakes: 999, hints: 3, timeBonus: 8 },
    hard: { label: "Hard", desc: "7x7 brain burner", maxMistakes: 5, hints: 1, timeBonus: 5 },
    hell: { label: "Hell", desc: "9x9 no mercy", maxMistakes: 3, hints: 0, timeBonus: 3 }
  };

  function hitoriModeConfig(mode) {
    return HITORI_MODES[mode] || HITORI_MODES.easy;
  }

  function hitoriPuzzleCount(mode) {
    var pack = HITORI_PUZZLES[mode];
    return (pack && pack.puzzles && pack.puzzles.length) || 0;
  }

  function hitoriRandomPuzzle(mode, avoidIndex) {
    var pack = HITORI_PUZZLES[mode] || HITORI_PUZZLES.easy;
    var list = pack.puzzles || [];
    if (!list.length) return { n: 5, grid: [[1,2,3,4,5],[2,3,4,5,1],[3,4,5,1,2],[4,5,1,2,3],[5,1,2,3,4]], index: 0 };
    var idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === avoidIndex) idx = (idx + 1) % list.length;
    return { n: pack.n, grid: list[idx], index: idx };
  }

  function hitoriCountShaded(state) {
    var c = 0;
    for (var i = 0; i < state.marks.length; i++) if (state.marks[i] === 1) c++;
    return c;
  }

  function createHitoriState(mode) {
    var m = HITORI_MODES[mode] ? mode : null;
    var cfg = hitoriModeConfig(m || "easy");
    var pick = m ? hitoriRandomPuzzle(m, -1) : { n: 5, grid: [], index: -1 };
    var n = pick.n;
    var total = n * n;
    var marks = [];
    for (var i = 0; i < total; i++) marks.push(0); // 0 none, 1 black(shaded), 2 circle(keep)
    var st = {
      mode: m,
      n: n,
      grid: pick.grid,
      puzzleIndex: pick.index,
      marks: marks,
      status: m ? "playing" : "menu", // menu | playing | won | lost
      selected: -1,
      startedAt: m ? Date.now() : null,
      endedAt: null,
      elapsedMs: 0,
      tickId: null,
      mistakes: 0,
      maxMistakes: cfg.maxMistakes,
      hintsLeft: cfg.hints,
      message: m ? "Shade duplicates black. Keep uniques white." : "Choose a difficulty.",
      bestTimeMs: loadBestScore("hitori_" + (m || "easy")),
      lastResult: null,
      conflictCells: {},
      checked: false,
      targetShaded: 0
    };
    if (m) {
      var sol = hitoriGetSolution(st);
      st.targetShaded = sol ? sol.filter(function(x){return x===1;}).length : 0;
    }
    return st;
  }

  function ensureHitoriState(tab) {
    if (!tab.hitoriState) tab.hitoriState = createHitoriState(null);
    return tab.hitoriState;
  }

  function stopHitoriTick(state) {
    if (state.tickId) {
      clearInterval(state.tickId);
      state.tickId = null;
    }
  }

  function hitoriElapsedMs(state) {
    if (state.status === "playing" && state.startedAt) return Date.now() - state.startedAt;
    if ((state.status === "won" || state.status === "lost") && state.startedAt)
      return (state.endedAt || Date.now()) - state.startedAt;
    return state.elapsedMs || 0;
  }

  function hitoriFormatTime(ms) {
    var total = Math.max(0, Math.floor((ms || 0) / 1000));
    var m = Math.floor(total / 60);
    var sec = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function hitoriStartTick(tab) {
    var state = ensureHitoriState(tab);
    stopHitoriTick(state);
    state.tickId = setInterval(function () {
      if (state.status !== "playing") { stopHitoriTick(state); return; }
      updateHitoriHud(tab);
    }, 500);
  }

  function startHitoriGame(tab, mode, helpers) {
    var bestKey = "hitori_" + (HITORI_MODES[mode] ? mode : "easy");
    var best = loadBestScore(bestKey);
    var prev = tab.hitoriState;
    var avoid = (prev && prev.mode === mode) ? prev.puzzleIndex : -1;
    var m = HITORI_MODES[mode] ? mode : "easy";
    var cfg = hitoriModeConfig(m);
    var pick = hitoriRandomPuzzle(m, avoid);
    var n = pick.n;
    var total = n * n;
    var marks = [];
    for (var i = 0; i < total; i++) marks.push(0);
    tab.hitoriState = {
      mode: m,
      n: n,
      grid: pick.grid,
      puzzleIndex: pick.index,
      marks: marks,
      status: "playing",
      selected: -1,
      startedAt: Date.now(),
      endedAt: null,
      elapsedMs: 0,
      tickId: null,
      mistakes: 0,
      maxMistakes: cfg.maxMistakes,
      hintsLeft: cfg.hints,
      message: cfg.hints > 0
        ? "Shade duplicates. Circles mark safe numbers. Hints: " + cfg.hints + "."
        : "HELL mode: no hints. No mercy. Shade every duplicate.",
      bestTimeMs: best,
      lastResult: null,
      conflictCells: {},
      checked: false,
      targetShaded: 0
    };
    var sol = hitoriGetSolution(tab.hitoriState);
    tab.hitoriState.targetShaded = sol ? sol.filter(function(x){return x===1;}).length : 0;
    hitoriStartTick(tab);
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function hitoriIdx(r, c, n) { return r * n + c; }

  function hitoriNeighbors(r, c, n) {
    var out = [];
    if (r > 0) out.push([r - 1, c]);
    if (r < n - 1) out.push([r + 1, c]);
    if (c > 0) out.push([r, c - 1]);
    if (c < n - 1) out.push([r, c + 1]);
    return out;
  }

  function hitoriSolve(grid) {
    var n = grid.length;
    var total = n * n;
    var state = [];
    for (var i = 0; i < total; i++) state.push(0); // 0 unknown,1 white,2 black
    var solved = null;

    function idx(r,c){ return r*n+c; }
    function nbrs(r,c){
      var out=[]; if(r>0)out.push([r-1,c]); if(r<n-1)out.push([r+1,c]); if(c>0)out.push([r,c-1]); if(c<n-1)out.push([r,c+1]); return out;
    }
    function okPartial(){
      // no adjacent blacks
      for (var r=0;r<n;r++) for (var c=0;c<n;c++){
        if(state[idx(r,c)]!==2) continue;
        var ns=nbrs(r,c); for(var k=0;k<ns.length;k++){ if(state[idx(ns[k][0],ns[k][1])]===2) return false; }
      }
      // no duplicate whites
      for (var r=0;r<n;r++){
        var seen={};
        for (var c=0;c<n;c++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) return false; seen[v]=1; } }
      }
      for (var c=0;c<n;c++){
        var seen={};
        for (var r=0;r<n;r++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) return false; seen[v]=1; } }
      }
      // connectivity of non-black
      var start=-1,count=0;
      for (var i=0;i<total;i++){ if(state[i]!==2){ count++; if(start<0) start=i; } }
      if(count===0) return false;
      var vis={}; vis[start]=true; var stack=[start]; var reached=0;
      while(stack.length){ var cur=stack.pop(); reached++; var cr=Math.floor(cur/n), cc=cur%n; var ns2=nbrs(cr,cc);
        for(var k=0;k<ns2.length;k++){ var ni=idx(ns2[k][0],ns2[k][1]); if(state[ni]!==2 && !vis[ni]){ vis[ni]=true; stack.push(ni); } }
      }
      return reached===count;
    }
    function propagate(){
      var changed=true;
      while(changed){
        changed=false;
        // adjacency: black -> neighbors white
        for(var r=0;r<n;r++) for(var c=0;c<n;c++){
          var i=idx(r,c); if(state[i]!==2) continue;
          var ns=nbrs(r,c); for(var k=0;k<ns.length;k++){ var j=idx(ns[k][0],ns[k][1]); if(state[j]===2) return false; if(state[j]===0){ state[j]=1; changed=true; } }
        }
        // duplicates vs whites
        for(var r=0;r<n;r++){
          var seen={};
          for(var c=0;c<n;c++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) return false; seen[v]=c; } }
          for(var c=0;c<n;c++){ var i=idx(r,c); if(state[i]===0 && seen.hasOwnProperty(grid[r][c])){ state[i]=2; changed=true; } }
        }
        for(var c=0;c<n;c++){
          var seen={};
          for(var r=0;r<n;r++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) return false; seen[v]=r; } }
          for(var r=0;r<n;r++){ var i=idx(r,c); if(state[i]===0 && seen.hasOwnProperty(grid[r][c])){ state[i]=2; changed=true; } }
        }
        // row/col cannot be all black
        for(var r=0;r<n;r++){
          var blacks=0, unk=[];
          for(var c=0;c<n;c++){ var s=state[idx(r,c)]; if(s===2) blacks++; else if(s===0) unk.push(c); }
          if(blacks===n) return false;
          if(blacks===n-1 && unk.length){ for(var k=0;k<unk.length;k++){ if(state[idx(r,unk[k])]===0){ state[idx(r,unk[k])]=1; changed=true; } } }
        }
        for(var c=0;c<n;c++){
          var blacks=0, unk=[];
          for(var r=0;r<n;r++){ var s=state[idx(r,c)]; if(s===2) blacks++; else if(s===0) unk.push(r); }
          if(blacks===n) return false;
          if(blacks===n-1 && unk.length){ for(var k=0;k<unk.length;k++){ if(state[idx(unk[k],c)]===0){ state[idx(unk[k],c)]=1; changed=true; } } }
        }
        // if a value already white in line, others same value must be black
        for(var r=0;r<n;r++){
          var byv={};
          for(var c=0;c<n;c++){ var v=grid[r][c]; if(!byv[v]) byv[v]=[]; byv[v].push(c); }
          for(var vv in byv){ var cols=byv[vv], whites=0, unks=[];
            for(var k=0;k<cols.length;k++){ var s=state[idx(r,cols[k])]; if(s===1) whites++; else if(s===0) unks.push(cols[k]); }
            if(whites>1) return false;
            if(whites===1){ for(var k=0;k<unks.length;k++){ if(state[idx(r,unks[k])]===0){ state[idx(r,unks[k])]=2; changed=true; } } }
          }
        }
        for(var c=0;c<n;c++){
          var byv={};
          for(var r=0;r<n;r++){ var v=grid[r][c]; if(!byv[v]) byv[v]=[]; byv[v].push(r); }
          for(var vv in byv){ var rows=byv[vv], whites=0, unks=[];
            for(var k=0;k<rows.length;k++){ var s=state[idx(rows[k],c)]; if(s===1) whites++; else if(s===0) unks.push(rows[k]); }
            if(whites>1) return false;
            if(whites===1){ for(var k=0;k<unks.length;k++){ if(state[idx(unks[k],c)]===0){ state[idx(unks[k],c)]=2; changed=true; } } }
          }
        }
      }
      return true;
    }
    function dfs(){
      if(solved) return;
      var snap = state.slice();
      if(!propagate() || !okPartial()){ state = snap; return; }
      // pick best unknown
      var best=-1, bestScore=-1;
      for(var r=0;r<n;r++) for(var c=0;c<n;c++){
        var i=idx(r,c); if(state[i]!==0) continue;
        var score=0, v=grid[r][c];
        for(var cc=0;cc<n;cc++){ if(cc!==c && grid[r][cc]===v && state[idx(r,cc)]!==2) score+=2; }
        for(var rr=0;rr<n;rr++){ if(rr!==r && grid[rr][c]===v && state[idx(rr,c)]!==2) score+=2; }
        var ns=nbrs(r,c); for(var k=0;k<ns.length;k++){ if(state[idx(ns[k][0],ns[k][1])]===0) score++; }
        if(score>bestScore){ bestScore=score; best=i; }
      }
      if(best===-1){
        // validate complete
        if(okPartial()){
          // ensure no duplicates among whites
          var ok=true;
          for(var r=0;r<n && ok;r++){ var seen={}; for(var c=0;c<n;c++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) ok=false; seen[v]=1; } } }
          for(var c=0;c<n && ok;c++){ var seen={}; for(var r=0;r<n;r++){ var i=idx(r,c); if(state[i]===1){ var v=grid[r][c]; if(seen[v]) ok=false; seen[v]=1; } } }
          if(ok) solved = state.slice();
        }
        state=snap; return;
      }
      // try white then black
      var order=[1,2];
      for(var oi=0;oi<order.length;oi++){
        state = snap.slice();
        state[best] = order[oi];
        dfs();
        if(solved) return;
      }
      state = snap;
    }
    dfs();
    if(!solved) return null;
    // return marks array: 1=shade(black), 0=keep
    var out=[];
    for(var i=0;i<total;i++) out.push(solved[i]===2 ? 1 : 0);
    return out;
  }

  var _hitoriSolutionCache = {};
  function hitoriGetSolution(state) {
    var key = state.mode + "|" + state.puzzleIndex;
    if(_hitoriSolutionCache[key]) return _hitoriSolutionCache[key];
    var sol = hitoriSolve(state.grid);
    if(sol) _hitoriSolutionCache[key] = sol;
    return sol;
  }

  function hitoriAnalyze(state) {
    var n = state.n;
    var grid = state.grid;
    var marks = state.marks;
    var conflicts = {}; // bad shaded cells only (vs solution)
    var errors = [];
    var solution = hitoriGetSolution(state);

    // rule checks for messages
    // adjacency
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var i = hitoriIdx(r, c, n);
        if (marks[i] !== 1) continue;
        var nbrs = hitoriNeighbors(r, c, n);
        for (var k = 0; k < nbrs.length; k++) {
          var j = hitoriIdx(nbrs[k][0], nbrs[k][1], n);
          if (marks[j] === 1) {
            errors.push("adjacent");
          }
        }
      }
    }
    // duplicates among non-black
    function checkLine(indices) {
      var seen = {};
      for (var k = 0; k < indices.length; k++) {
        var idx = indices[k];
        if (marks[idx] === 1) continue;
        var v = grid[Math.floor(idx / n)][idx % n];
        if (!seen[v]) seen[v] = [];
        seen[v].push(idx);
      }
      for (var v in seen) {
        if (seen[v].length > 1) errors.push("duplicate");
      }
    }
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(hitoriIdx(r, c, n)); checkLine(row); }
    for (var c = 0; c < n; c++) { var col = []; for (var r = 0; r < n; r++) col.push(hitoriIdx(r, c, n)); checkLine(col); }
    // connectivity
    var whiteCount = 0, start = -1;
    for (var i = 0; i < marks.length; i++) { if (marks[i] !== 1) { whiteCount++; if (start < 0) start = i; } }
    var connectedOk = true;
    if (whiteCount === 0) { connectedOk = false; }
    else {
      var seenC = {}; var stack = [start]; seenC[start] = true; var reached = 0;
      while (stack.length) { var cur = stack.pop(); reached++; var cr = Math.floor(cur / n), cc = cur % n; var nbrs2 = hitoriNeighbors(cr, cc, n);
        for (var k = 0; k < nbrs2.length; k++) { var ni = hitoriIdx(nbrs2[k][0], nbrs2[k][1], n); if (marks[ni] !== 1 && !seenC[ni]) { seenC[ni] = true; stack.push(ni); } } }
      if (reached !== whiteCount) { connectedOk = false; errors.push("disconnected"); }
    }

    // determine wrong shaded cells vs solution (this is what user asked for)
    if (solution) {
      for (var i = 0; i < marks.length; i++) {
        if (marks[i] === 1 && solution[i] !== 1) conflicts[i] = true;
      }
    } else {
      // fallback: mark adjacent-shaded as conflicts
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          var i2 = hitoriIdx(r, c, n);
          if (marks[i2] !== 1) continue;
          var nbrs3 = hitoriNeighbors(r, c, n);
          for (var k = 0; k < nbrs3.length; k++) { var j2 = hitoriIdx(nbrs3[k][0], nbrs3[k][1], n); if (marks[j2] === 1) { conflicts[i2]=true; conflicts[j2]=true; } }
        }
      }
    }

    // solved = matches solution exactly (or rule-solved)
    var solved = false;
    if (solution) {
      solved = true;
      for (var i = 0; i < marks.length; i++) { if ((marks[i] === 1 ? 1 : 0) !== solution[i]) { solved = false; break; } }
    } else {
      var hasDuplicates = false;
      for (var r = 0; r < n && !hasDuplicates; r++) { var seenR = {}; for (var c = 0; c < n; c++) { var i = hitoriIdx(r,c,n); if (marks[i]===1) continue; var v=grid[r][c]; if(seenR[v]) hasDuplicates=true; seenR[v]=true; } }
      for (var c = 0; c < n && !hasDuplicates; c++) { var seenCol = {}; for (var r = 0; r < n; r++) { var i = hitoriIdx(r,c,n); if (marks[i]===1) continue; var v=grid[r][c]; if(seenCol[v]) hasDuplicates=true; seenCol[v]=true; } }
      var hasAdj = false;
      for (var r = 0; r < n && !hasAdj; r++) { for (var c = 0; c < n; c++) { var i=hitoriIdx(r,c,n); if(marks[i]!==1) continue; var ns=hitoriNeighbors(r,c,n); for(var k=0;k<ns.length;k++){ if(marks[hitoriIdx(ns[k][0],ns[k][1],n)]===1) hasAdj=true; } } }
      solved = !hasDuplicates && !hasAdj && connectedOk && whiteCount > 0;
    }

    return { conflicts: conflicts, errors: errors, solved: solved, connectedOk: connectedOk, solution: solution };
  }

  function hitoriCheckWin(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return false;
    var result = hitoriAnalyze(state);
    state.conflictCells = result.conflicts;
    if (result.solved) {
      finishHitori(tab, helpers);
      return true;
    }
    return false;
  }

  function finishHitori(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return;
    stopHitoriTick(state);
    state.endedAt = Date.now();
    state.elapsedMs = state.endedAt - (state.startedAt || state.endedAt);
    state.status = "won";
    state.conflictCells = {};
    state.checked = true;
    var elapsedSec = Math.floor(state.elapsedMs / 1000);
    var cfg = hitoriModeConfig(state.mode);
    var base = state.n * state.n * 20;
    var timeBonus = Math.max(0, 600 - elapsedSec * cfg.timeBonus);
    var mistakePenalty = state.mistakes * 120;
    var score = Math.max(50, base + timeBonus - mistakePenalty);
    var prevBest = state.bestTimeMs || 0;
    // best stored as lowest time in ms (positive). 0 means none.
    var isNewBest = !prevBest || state.elapsedMs < prevBest;
    if (isNewBest) {
      state.bestTimeMs = state.elapsedMs;
      saveBestScore("hitori_" + state.mode, state.elapsedMs);
    }
    state.lastResult = { elapsedMs: state.elapsedMs, score: score, newBest: isNewBest, mistakes: state.mistakes };
    state.message = "Puzzle solved! All rules satisfied.";
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function failHitori(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return;
    stopHitoriTick(state);
    state.endedAt = Date.now();
    state.elapsedMs = state.endedAt - (state.startedAt || state.endedAt);
    state.status = "lost";
    state.message = "Too many mistakes. The grid wins this round.";
    if (helpers && typeof helpers.render === "function") helpers.render();
  }

  function hitoriToggleCell(tab, index, mode, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return false;
    if (index < 0 || index >= state.marks.length) return false;
    state.selected = index;
    var shadedCount = hitoriCountShaded(state);
    var limit = state.targetShaded || 0;
    if (mode === "shade") {
      // cycle: none -> black -> none (right-click / shade mode)
      if (state.marks[index] === 1) {
        state.marks[index] = 0;
      } else {
        if (limit > 0 && shadedCount >= limit) {
          state.message = "Batas tercapai: maksimal " + limit + " angka yang bisa dihilangkan.";
          if (helpers && typeof helpers.render === "function") helpers.render();
          return true;
        }
        state.marks[index] = 1;
      }
    } else if (mode === "circle") {
      state.marks[index] = state.marks[index] === 2 ? 0 : 2;
    } else {
      // left click default: none -> black -> circle -> none
      var cur = state.marks[index];
      if (cur === 0) {
        if (limit > 0 && shadedCount >= limit) {
          state.message = "Batas tercapai: maksimal " + limit + " angka yang bisa dihilangkan.";
          if (helpers && typeof helpers.render === "function") helpers.render();
          return true;
        }
        state.marks[index] = 1;
      } else if (cur === 1) {
        state.marks[index] = 2;
      } else {
        state.marks[index] = 0;
      }
    }
    state.conflictCells = {};
    state.checked = false;
    state.message = "Keep going.";
    // auto-win check
    var result = hitoriAnalyze(state);
    if (result.solved) {
      finishHitori(tab, helpers);
      return true;
    }
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function hitoriCheckAction(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return false;
    var result = hitoriAnalyze(state);
    state.checked = true;
    state.conflictCells = result.conflicts || {};
    if (result.solved) {
      finishHitori(tab, helpers);
      return true;
    }
    var badShaded = Object.keys(state.conflictCells).length;
    state.mistakes++;
    var parts = [];
    var hasAdj = false, hasDup = false, hasDisc = false;
    for (var k = 0; k < result.errors.length; k++) {
      if (result.errors[k] === "adjacent") hasAdj = true;
      if (result.errors[k] === "duplicate") hasDup = true;
      if (result.errors[k] === "disconnected") hasDisc = true;
    }
    if (hasAdj) parts.push("shaded cells touching");
    if (hasDup) parts.push("duplicates remain");
    if (hasDisc) parts.push("white area disconnected");
    if (badShaded > 0) parts.push(badShaded + " shaded cell(s) wrong");
    if (!parts.length) parts.push("not matching solution yet");
    state.message = "Not solved: " + parts.join(", ") + ". Wrong shaded = red, correct shaded = green.";
    if (state.mistakes >= state.maxMistakes) {
      failHitori(tab, helpers);
      return true;
    }
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function hitoriHint(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return false;
    if (state.hintsLeft <= 0) {
      state.message = "No hints left.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    // find a cell that should be black (appears as duplicate and can be deduced) or should be circle
    // Simple hint: find a row/col where a number appears twice and one is already marked; or find obvious pair
    var n = state.n, grid = state.grid, marks = state.marks;
    var hintIdx = -1, hintMark = 0, hintReason = "";
    // look for duplicate pair where neither resolved
    for (var r = 0; r < n && hintIdx < 0; r++) {
      var byv = {};
      for (var c = 0; c < n; c++) {
        var i = hitoriIdx(r, c, n);
        if (marks[i] === 1) continue;
        var v = grid[r][c];
        if (!byv[v]) byv[v] = [];
        byv[v].push(i);
      }
      for (var v in byv) {
        if (byv[v].length > 1) {
          // hint: mark one as circle? better hint: if only 2, one must be black. pick one not marked.
          for (var k = 0; k < byv[v].length; k++) {
            if (marks[byv[v][k]] === 0) { hintIdx = byv[v][k]; hintMark = 2; hintReason = "This " + v + " is duplicated in its row — mark safe/circle or decide which stays."; break; }
          }
        }
      }
    }
    // fallback: any adjacent black conflict
    for (var r = 0; r < n && hintIdx < 0; r++) {
      for (var c = 0; c < n; c++) {
        var i = hitoriIdx(r,c,n);
        if (marks[i] === 1) {
          var nbrs = hitoriNeighbors(r,c,n);
          for (var k=0;k<nbrs.length;k++){
            var j=hitoriIdx(nbrs[k][0],nbrs[k][1],n);
            if (marks[j]===1) { hintIdx=j; hintMark=0; hintReason="Adjacent shaded cells are not allowed."; }
          }
        }
      }
    }
    if (hintIdx < 0) {
      state.message = "No obvious hint. Trust your logic.";
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    state.hintsLeft--;
    state.selected = hintIdx;
    state.message = "Hint: " + hintReason + " (" + state.hintsLeft + " left)";
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function hitoriClear(tab, helpers) {
    var state = ensureHitoriState(tab);
    if (state.status !== "playing") return false;
    for (var i = 0; i < state.marks.length; i++) state.marks[i] = 0;
    state.conflictCells = {};
    state.checked = false;
    state.message = "Board cleared.";
    if (helpers && typeof helpers.render === "function") helpers.render();
    return true;
  }

  function doHitoriAction(tab, action, helpers, payload) {
    var state = ensureHitoriState(tab);
    if (action === "start-mode") {
      var mode = payload && payload.mode;
      startHitoriGame(tab, mode, helpers);
      return true;
    }
    if (action === "menu") {
      stopHitoriTick(state);
      tab.hitoriState = createHitoriState(null);
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "new") {
      startHitoriGame(tab, state.mode || "easy", helpers);
      return true;
    }
    if (action === "restart") {
      if (!state.mode) return doHitoriAction(tab, "menu", helpers, payload);
      // restart same puzzle
      var cfgR = hitoriModeConfig(state.mode);
      for (var i = 0; i < state.marks.length; i++) state.marks[i] = 0;
      state.conflictCells = {};
      state.checked = false;
      state.mistakes = 0;
      state.hintsLeft = cfgR.hints;
      state.status = "playing";
      state.startedAt = Date.now();
      state.endedAt = null;
      state.elapsedMs = 0;
      state.lastResult = null;
      state.message = "Restarted. Fresh eyes.";
      hitoriStartTick(tab);
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "quit") {
      stopHitoriTick(state);
      tab.hitoriState = createHitoriState(null);
      if (helpers && typeof helpers.render === "function") helpers.render();
      return true;
    }
    if (action === "check") return hitoriCheckAction(tab, helpers);
    if (action === "hint") return hitoriHint(tab, helpers);
    if (action === "clear") return hitoriClear(tab, helpers);
    if (action === "toggle-cell") {
      var idx = payload ? Number(payload.i) : -1;
      var m = payload && payload.mode;
      return hitoriToggleCell(tab, idx, m, helpers);
    }
    return false;
  }

  function updateHitoriHud(tab) {
    var state = tab && tab.hitoriState;
    if (!state) return;
    var root = document.querySelector('[data-game-root="hitori"]');
    if (!root) return;
    var timeEl = root.querySelector('[data-game-hud="hitori-time"]');
    if (timeEl) timeEl.textContent = hitoriFormatTime(hitoriElapsedMs(state));
  }

  function renderHitoriMenu(state) {
    var cards = "";
    ["easy","hard","hell"].forEach(function (mode) {
      var cfg = HITORI_MODES[mode];
      var pack = HITORI_PUZZLES[mode];
      var n = pack.n;
      var accent = mode === "easy" ? "#7ee787" : (mode === "hard" ? "#ffd866" : "#ff6b8a");
      var border = mode === "easy" ? "#2f6f4a" : (mode === "hard" ? "#8a6a2a" : "#8a2f43");
      var bg = mode === "easy" ? "#13261a" : (mode === "hard" ? "#2b2513" : "#2a1218");
      var best = loadBestScore("hitori_" + mode);
      var bestText = best ? hitoriFormatTime(best) : "—";
      var rules = mode === "hell"
        ? "3 mistakes max · no hints · pure pain"
        : (mode === "hard" ? "5 mistakes max · 1 hint · think ahead" : "Unlimited checks · 3 hints · learn the rules");
      cards +=
        '<button type="button" data-game-action="start-mode" data-mode="' + mode + '" style="flex:1 1 180px;min-width:180px;text-align:left;padding:14px;border-radius:10px;border:1px solid ' + border + ';background:' + bg + ';color:#d7dde5;cursor:pointer;font-family:JetBrains Mono,monospace;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">' +
        '<span style="color:' + accent + ';font-weight:800;font-size:16px;letter-spacing:0.5px;">' + cfg.label.toUpperCase() + '</span>' +
        '<span style="color:#8b98a8;font-size:11px;">' + n + '×' + n + '</span>' +
        '</div>' +
        '<div style="color:#b8c4d3;font-size:12px;margin-bottom:6px;">' + cfg.desc + '</div>' +
        '<div style="color:#8b98a8;font-size:10px;line-height:1.6;">' + rules + '</div>' +
        '<div style="color:#7f8fa4;font-size:10px;margin-top:8px;">Best time: <span style="color:' + accent + ';">' + bestText + '</span></div>' +
        '</button>';
    });
    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#38f9d7;font-weight:700;white-space:nowrap;">HITORI // NUMBER ISOLATION</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/hitori</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">Status: <span style="color:#ffd866;">SELECT MODE</span></div>' +
      '</div>' +
      '<div style="flex:1;min-height:0;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:14px;">' +
      '<div style="max-width:760px;margin:0 auto;width:100%;">' +
      '<div style="color:#38f9d7;font-size:clamp(20px,4vw,28px);font-weight:800;letter-spacing:1px;margin-bottom:6px;">HITORI</div>' +
      '<div style="color:#b8c4d3;font-size:13px;line-height:1.7;margin-bottom:14px;">Shade cells to eliminate duplicate numbers. Three rules: <span style="color:#ffd866;">no duplicate numbers</span> unshaded in any row/column, <span style="color:#ffd866;">shaded cells cannot touch</span> (sides), and all <span style="color:#ffd866;">unshaded cells must stay connected</span>.</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;">' + cards + '</div>' +
      '<div style="margin-top:14px;padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:8px;color:#8b98a8;font-size:11px;line-height:1.7;">' +
      '<span style="color:#d7dde5;">How to play:</span> Click/tap a cell to cycle <span style="color:#7f8fa4;">normal → shaded(black) → circle(safe) → normal</span>. Right-click to quick-shade. Use <span style="color:#38f9d7;">Check</span> when you think you solved it.' +
      '</div>' +
      '</div></div></div>'
    );
  }

  function renderHitoriBoard(state) {
    var n = state.n;
    var grid = state.grid;
    var marks = state.marks;
    var conflicts = state.conflictCells || {};
    var checked = !!state.checked;
    var size = n <= 5 ? "clamp(42px,10vw,64px)" : (n <= 7 ? "clamp(34px,7vw,52px)" : "clamp(28px,5.5vw,44px)");
    var font = n <= 5 ? "clamp(18px,4vw,24px)" : (n <= 7 ? "clamp(15px,3vw,20px)" : "clamp(13px,2.5vw,18px)");
    var html = '<div data-hitori-board style="display:grid;grid-template-columns:repeat(' + n + ',' + size + ');gap:4px;padding:8px;background:#0b0f14;border:1px solid #2a3340;border-radius:10px;width:max-content;max-width:100%;user-select:none;-webkit-user-select:none;">';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var i = hitoriIdx(r, c, n);
        var v = grid[r][c];
        var mark = marks[i];
        var isSel = state.selected === i;
        var isBadShade = !!conflicts[i] && mark === 1;
        var isGoodShade = checked && mark === 1 && !conflicts[i];
        var bg = "#18212b";
        var color = "#d7dde5";
        var border = "1px solid #344253";
        var extra = "";
        var opacity = "1";
        if (mark === 1) {
          bg = "#141920";
          color = "#5a6575";
          border = "1px solid #202833";
          opacity = "1";
        } else if (mark === 2) {
          bg = "#132a2a";
          color = "#7ff3ea";
          border = "1px solid #2f6f73";
        }
        if (isBadShade) {
          border = "1px solid #ff6b8a";
          extra += "box-shadow:inset 0 0 0 1px #ff6b8a,0 0 0 1px rgba(255,107,138,0.25);";
          bg = "#2a141a";
        } else if (isGoodShade) {
          border = "1px solid #39d98a";
          extra += "box-shadow:inset 0 0 0 1px #39d98a,0 0 0 1px rgba(57,217,138,0.2);";
          bg = "#10241a";
        }
        if (isSel) {
          extra += "outline:2px solid #38f9d7;outline-offset:-1px;";
        }
        var inner = String(v);
        if (mark === 2) {
          inner = '<span style="display:inline-flex;align-items:center;justify-content:center;width:78%;height:78%;border-radius:999px;border:2px solid #38d9c8;color:#7ff3ea;">' + v + '</span>';
        } else if (mark === 1) {
          var shadeBorder = isBadShade ? "#5a2330" : (isGoodShade ? "#1f5a3d" : "#1f2732");
          var shadeBg = isBadShade ? "#1a0d12" : (isGoodShade ? "#0d1a14" : "#0a0d11");
          inner = '<span style="display:block;width:72%;height:72%;background:' + shadeBg + ';border-radius:5px;border:1px solid ' + shadeBorder + ';"></span>';
        }
        html +=
          '<button type="button" data-hitori-cell="1" data-i="' + i + '" style="width:' + size + ';height:' + size + ';min-width:' + size + ';min-height:' + size + ';padding:0;margin:0;background:' + bg + ';color:' + color + ';border:' + border + ';' + extra + 'border-radius:8px;font:700 ' + font + ' JetBrains Mono,monospace;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;opacity:' + opacity + ';">' +
          inner +
          '</button>';
      }
    }
    html += '</div>';
    return html;
  }

  function renderHitori(tab) {
    var state = ensureHitoriState(tab);
    if (!state.mode || state.status === "menu") return renderHitoriMenu(state);

    var cfg = hitoriModeConfig(state.mode);
    var elapsed = hitoriElapsedMs(state);
    var statusLabel = {
      playing: '<span style="color:#a6e22e;">SOLVING</span>',
      won: '<span style="color:#7ee787;">SOLVED</span>',
      lost: '<span style="color:#ff6b8a;">FAILED</span>'
    }[state.status] || state.status;
    var modeAccent = state.mode === "easy" ? "#7ee787" : (state.mode === "hard" ? "#ffd866" : "#ff6b8a");
    var bestText = state.bestTimeMs ? hitoriFormatTime(state.bestTimeMs) : "—";
    var overlay = "";
    if (state.status === "won") {
      var r = state.lastResult || {};
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.86);border-radius:10px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;">' +
        '<div style="color:#7ee787;font-size:clamp(20px,4vw,28px);font-weight:800;margin-bottom:6px;">PUZZLE SOLVED</div>' +
        '<div style="color:#d7dde5;font-size:13px;margin-bottom:6px;">Time <span style="color:#ffd866;font-weight:700;">' + hitoriFormatTime(state.elapsedMs) + '</span>' + (r.newBest ? ' <span style="color:#a6e22e;">NEW BEST</span>' : '') + '</div>' +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">Mistakes ' + state.mistakes + ' · Mode ' + cfg.label + '<br>Best ' + bestText + '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
        '<button type="button" data-game-action="new" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">New puzzle</button>' +
        '<button type="button" data-game-action="menu" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Modes</button>' +
        '</div></div></div>';
    } else if (state.status === "lost") {
      overlay =
        '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(10,14,18,0.88);border-radius:10px;padding:10px;">' +
        '<div style="text-align:center;font-family:JetBrains Mono,monospace;">' +
        '<div style="color:#ff6b8a;font-size:clamp(20px,4vw,28px);font-weight:800;margin-bottom:6px;">GRID LOCKED</div>' +
        '<div style="color:#d7dde5;font-size:12px;margin-bottom:6px;">Too many mistakes for ' + cfg.label + ' mode.</div>' +
        '<div style="color:#8b98a8;font-size:11px;line-height:1.7;">Time ' + hitoriFormatTime(state.elapsedMs) + ' · Mistakes ' + state.mistakes + '/' + state.maxMistakes + '</div>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
        '<button type="button" data-game-action="new" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Try again</button>' +
        '<button type="button" data-game-action="menu" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Modes</button>' +
        '</div></div></div>';
    }

    var mistakesText = state.maxMistakes >= 999 ? String(state.mistakes) : (state.mistakes + "/" + state.maxMistakes);
    var hintBtnColor = state.hintsLeft > 0 ? "#7ff3ea" : "#55606f";
    var shadedCount = hitoriCountShaded(state);
    var target = state.targetShaded || 0;
    var correctShaded = 0;
    if (state.checked) {
      var solHud = hitoriGetSolution(state);
      if (solHud) {
        for (var si = 0; si < state.marks.length; si++) {
          if (state.marks[si] === 1 && solHud[si] === 1) correctShaded++;
        }
      }
    }

    return (
      '<div style="height:100%;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#38f9d7;font-weight:700;white-space:nowrap;">HITORI</span><span style="color:' + modeAccent + ';font-size:12px;font-weight:700;">' + cfg.label.toUpperCase() + '</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/hitori</span></div>' +
      '<div style="font-size:12px;color:#8b98a8;">Status: ' + statusLabel + '</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;padding:10px 14px;background:#101720;border-bottom:1px solid #2a3340;">' +
      '<div style="font-size:11px;color:#8b98a8;">TIME <span data-game-hud="hitori-time" style="color:#ffd866;font-weight:700;">' + hitoriFormatTime(elapsed) + '</span></div>' +
      '<div style="font-size:11px;color:#8b98a8;">MODE <span style="color:' + modeAccent + ';font-weight:700;">' + cfg.label + ' ' + state.n + '×' + state.n + '</span></div>' +
      '<div style="font-size:11px;color:#8b98a8;">SHADED <span style="color:#d7dde5;font-weight:700;">' + shadedCount + '/' + target + '</span></div>' +
      '<div style="font-size:11px;color:#8b98a8;">CORRECT <span style="color:#7ee787;font-weight:700;">' + (state.checked ? (correctShaded + '/' + target) : ('-/' + target)) + '</span></div>' +
      '<div style="font-size:11px;color:#8b98a8;">MISTAKES <span style="color:#ff6b8a;font-weight:700;">' + mistakesText + '</span></div>' +
      '<div style="font-size:11px;color:#8b98a8;">HINTS <span style="color:' + hintBtnColor + ';font-weight:700;">' + state.hintsLeft + '</span></div>' +
      '</div>' +
      '<div style="padding:6px 14px;background:#0d131a;border-bottom:1px solid #1f2a36;color:#8b98a8;font-size:11px;min-height:25px;">' + sprintEscapeHtml(state.message || '') + '</div>' +
      '<div style="flex:1;min-height:0;display:flex;gap:14px;padding:clamp(10px,2vw,16px);align-items:flex-start;justify-content:center;overflow:auto;flex-wrap:wrap;align-content:flex-start;">' +
      '<div style="position:relative;flex:0 0 auto;max-width:100%;margin-inline:auto;">' + renderHitoriBoard(state) + overlay + '</div>' +
      '<div style="flex:1 1 220px;min-width:min(220px,100%);max-width:340px;display:flex;flex-direction:column;gap:10px;margin-inline:auto;">' +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">ACTIONS</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">' +
      '<button type="button" data-game-action="check" style="min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Check</button>' +
      '<button type="button" data-game-action="hint" ' + (state.hintsLeft > 0 ? '' : 'disabled') + ' style="min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid ' + (state.hintsLeft > 0 ? '#344253' : '#24303c') + ';background:#18212b;color:' + (state.hintsLeft > 0 ? '#d7dde5' : '#55606f') + ';font:700 12px JetBrains Mono,monospace;cursor:' + (state.hintsLeft > 0 ? 'pointer' : 'not-allowed') + ';">Hint (' + state.hintsLeft + ')</button>' +
      '<button type="button" data-game-action="clear" style="min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Clear</button>' +
      '<button type="button" data-game-action="restart" style="min-height:40px;padding:8px 10px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Restart</button>' +
      '</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button type="button" data-game-action="new" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">New puzzle</button>' +
      '<button type="button" data-game-action="menu" style="min-height:38px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Modes</button>' +
      '</div>' +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">RULES</div>' +
      '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;">' +
      '<div><span style="color:#ffd866;">1.</span> No duplicate numbers in a row/column (unshaded).</div>' +
      '<div><span style="color:#ffd866;">2.</span> Shaded cells cannot touch side-by-side.</div>' +
      '<div><span style="color:#ffd866;">3.</span> All unshaded cells must form one connected area.</div>' +
      '</div></div>' +
      '<div style="padding:10px 12px;background:#121922;border:1px solid #2a3340;border-radius:6px;">' +
      '<div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">CONTROLS</div>' +
      '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;">' +
      '<div><span style="color:#38f9d7;">Click</span> cycle: shade → circle → clear</div>' +
      '<div><span style="color:#38f9d7;">Right-click</span> quick shade/unshade</div>' +
      '<div><span style="color:#ffd866;">Shaded numbers are hidden</span>.</div>' +
      '<div><span style="color:#38f9d7;">Enter</span> check · <span style="color:#38f9d7;">N</span> new · <span style="color:#38f9d7;">H</span> hint</div>' +
      '<div><span style="color:#39d98a;">Green</span>=correct shaded · <span style="color:#ff6b8a;">Red</span>=wrong shaded</div>' +
      '<div>Max shaded = target (can\'t over-shade).</div>' +
      '</div></div>' +
      '</div></div></div>'
    );
  }

  // =========================================================================
  // SNAKE (chaotic/troll mode)
  // =========================================================================

  var SNAKE_BASE_MS = 130;
  var SNAKE_JUMPSCARE_MS = 650;
  var SNAKE_ASSETS = [
    "assets/567bc56fa0250af30d3d006391229bb1-8ipqq.webp",
    "assets/ccbab2f3d2aff3753fb94ea96b71534e-gm12h.webp",
    "assets/kucing-kucing-meme-uxvei.webp"
  ];
  var SNAKE_TAUNTS = [
    "Skill issue detected.",
    "Santai… katanya pro.",
    "Itu ular atau mie instan?",
    "Controller kamu ngantuk?",
    "JANGAN PANIK (panik).",
    "Kecepetan? perasaan aja.",
    "HAHAHAHAAA",
    "Ups. Jumpscare dikit.",
    "Tetap tenang. (bohong)"
  ];

  function snakeKey(r,c){ return r+","+c; }
  function snakeRandInt(n){ return Math.floor(Math.random()*n); }
  function snakePick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  function snakeBoardSize(){
    var w = (typeof window !== "undefined" && window.innerWidth) ? window.innerWidth : 1200;
    var h = (typeof window !== "undefined" && window.innerHeight) ? window.innerHeight : 800;
    if (!isFinite(w) || w <= 0) w = 1200;
    if (!isFinite(h) || h <= 0) h = 800;
    // match the CSS breakpoint: <=820px -> controls below, arena on top
    var isMobile = w <= 820;
    var cell = isMobile ? 18 : 22;
    var availW = Math.max(240, w - (isMobile ? 20 : 270));
    var availH = isMobile ? Math.max(200, Math.floor(h * 0.56) - 10) : Math.max(220, h - 150);
    var cols = Math.max(12, Math.floor(availW / cell));
    var rows = Math.max(9, Math.floor(availH / cell));
    var maxCols = isMobile ? 32 : 80;
    var maxRows = isMobile ? 34 : 52;
    cols = Math.min(cols, maxCols);
    rows = Math.min(rows, maxRows);
    return { cols: cols, rows: rows, cell: cell };
  }

  function snakeArenaSize(){
    if(typeof document === "undefined") return null;
    var root = document.querySelector('[data-game-root="snake"]');
    var arena = root && root.querySelector(".snake-arena");
    if(!arena) return null;
    var w = arena.clientWidth, h = arena.clientHeight;
    if(!isFinite(w) || !isFinite(h) || w < 40 || h < 40) return null;
    return { w: w, h: h };
  }

  function snakeDimsFor(w, h){
    var isMobile = (typeof window !== "undefined" && window.innerWidth) ? window.innerWidth <= 820 : false;
    var cell = isMobile ? 18 : 22;
    var cols = Math.max(12, Math.min(isMobile ? 32 : 80, Math.floor((w - 16) / cell)));
    var rows = Math.max(9, Math.min(isMobile ? 34 : 52, Math.floor((h - 16) / cell)));
    return { cols: cols, rows: rows, cell: cell };
  }

  function snakePreferredSize(){
    var box = snakeArenaSize();
    if(box) return snakeDimsFor(box.w, box.h);
    return snakeBoardSize();
  }

  function snakeFitToArena(tab, force){
    var state = tab && tab.snakeState;
    if(!state) return false;
    var size = snakePreferredSize();
    if(size.cols === state.cols && size.rows === state.rows) return false;
    if(!force && state.status === "playing"){
      if(Math.abs(size.cols - state.cols) < 3 && Math.abs(size.rows - state.rows) < 2) return false;
    }
    state.cols = size.cols;
    state.rows = size.rows;
    state.cell = size.cell;
    if(state.status === "ready" || state.status === "playing"){
      var midR = Math.floor(state.rows/2);
      var midC = Math.floor(state.cols/2);
      state.snake = [{r:midR,c:midC},{r:midR,c:Math.max(0,midC-1)},{r:midR,c:Math.max(0,midC-2)}];
      state.dir = {r:0,c:1};
      state.pendingDir = {r:0,c:1};
      snakeSpawnFood(state);
      if(state.status === "playing") state.taunt = "Arena menyesuaikan. Hidup tidak adil.";
    } else {
      state.food.r = Math.min(state.food.r, state.rows - 1);
      state.food.c = Math.min(state.food.c, state.cols - 1);
    }
    return true;
  }

  function snakeRelayout(tab){
    if(!snakeFitToArena(tab, true)) return;
    var h = tab._snakeHelpers || window.__snakeHelpers;
    if(h && typeof h.render === "function") h.render();
  }

  (function bindSnakeResize(){
    if(typeof window === "undefined" || !window.addEventListener) return;
    var rid = null;
    window.addEventListener("resize", function(){
      if(rid) clearTimeout(rid);
      rid = setTimeout(function(){
        var tab = window.__snakeActiveTab;
        if(!tab || !tab.snakeState) return;
        var st = tab.snakeState.status;
        if(st !== "playing" && st !== "ready") return;
        snakeRelayout(tab);
      }, 200);
    });
  })();

  function snakeSpawnFood(state){
    var taken = {};
    for (var i=0;i<state.snake.length;i++) taken[snakeKey(state.snake[i].r,state.snake[i].c)] = true;
    var free = [];
    for (var r=0;r<state.rows;r++) for (var c=0;c<state.cols;c++) if(!taken[snakeKey(r,c)]) free.push({r:r,c:c});
    state.food = free.length ? free[snakeRandInt(free.length)] : {r:0,c:0};
    // randomize food "personality"
    var roll = Math.random();
    state.foodType = roll < 0.18 ? "cursed" : (roll < 0.35 ? "gold" : "normal");
  }

  function createSnakeState(){
    var size = snakePreferredSize();
    var cols = size.cols, rows = size.rows;
    var midR = Math.floor(rows/2);
    var midC = Math.floor(cols/2);
    var snake = [{r:midR,c:midC},{r:midR,c:Math.max(0,midC-1)},{r:midR,c:Math.max(0,midC-2)}];
    var s = {
      cols: cols,
      rows: rows,
      cell: size.cell,
      snake: snake,
      dir: {r:0,c:1},
      pendingDir: {r:0,c:1},
      food: {r:3,c:3},
      foodType: "normal",
      score: 0,
      bestScore: loadBestScore("snake"),
      status: "ready", // ready|playing|paused|gameover
      tickId: null,
      speedMs: SNAKE_BASE_MS,
      baseSpeedMs: SNAKE_BASE_MS,
      boostUntil: 0,
      nextJumpscareAt: 0,
      jumpscareUntil: 0,
      jumpscareImg: SNAKE_ASSETS[0],
      shakeUntil: 0,
      taunt: "Tekan Start. Jangan percaya apa pun.",
      lastEvent: "",
      combo: 0
    };
    snakeSpawnFood(s);
    return s;
  }

  function ensureSnakeState(tab){
    if(!tab.snakeState) tab.snakeState = createSnakeState();
    return tab.snakeState;
  }

  function stopSnakeTick(state){
    if(state.tickId){ clearInterval(state.tickId); state.tickId = null; }
  }

  function snakeCurrentSpeed(state){
    var now = Date.now();
    return now < state.boostUntil ? Math.max(38, Math.floor(state.baseSpeedMs * 0.35)) : state.baseSpeedMs;
  }

  function snakeSchedule(tab){
    var state = ensureSnakeState(tab);
    stopSnakeTick(state);
    if(state.status !== "playing") return;
    state.speedMs = snakeCurrentSpeed(state);
    state.tickId = setInterval(function(){
      if(state.status !== "playing"){ stopSnakeTick(state); return; }
      var now = Date.now();
      // random troll speed burst
      if(now >= state.nextJumpscareAt){
        snakeTriggerJumpscare(tab);
      }
      // if speed changed (boost ended), reschedule
      var desired = snakeCurrentSpeed(state);
      if(desired !== state.speedMs){
        snakeSchedule(tab);
        return;
      }
      snakeStep(tab);
    }, state.speedMs);
  }

  function snakeTriggerJumpscare(tab){
    var state = ensureSnakeState(tab);
    var now = Date.now();
    state.jumpscareImg = snakePick(SNAKE_ASSETS);
    state.jumpscareUntil = now + SNAKE_JUMPSCARE_MS;
    state.shakeUntil = now + 450;
    state.boostUntil = now + 900; // short burst of speed
    state.taunt = snakePick(SNAKE_TAUNTS);
    state.lastEvent = "JUMPSCARE SPEED BOOST";
    // next scare in 4-9 seconds
    state.nextJumpscareAt = now + 4000 + snakeRandInt(5000);
    // reschedule immediately so boost applies
    snakeSchedule(tab);
    var _rh2 = (tab && tab._snakeHelpers) || window.__snakeHelpers;
    if (_rh2 && typeof _rh2.render === "function") _rh2.render();
    snakeDraw(tab);
    setTimeout(function(){
      if(state.status !== "playing" && state.status !== "paused") return;
      var h = (tab && tab._snakeHelpers) || window.__snakeHelpers;
      if(h && typeof h.render === "function") h.render();
      snakeDraw(tab);
    }, SNAKE_JUMPSCARE_MS + 40);
  }

  function snakeSetDir(state, dir){
    if(state.status !== "playing") return false;
    var cur = state.dir;
    if(cur.r + dir.r === 0 && cur.c + dir.c === 0) return false; // no reverse
    state.pendingDir = dir;
    return true;
  }

  function snakeEnd(tab, helpers){
    var state = ensureSnakeState(tab);
    state.status = "gameover";
    stopSnakeTick(state);
    if(state.score > state.bestScore){
      state.bestScore = state.score;
      saveBestScore("snake", state.score);
    }
    state.taunt = "MATI. Terus bilang 'lag' ya? 😭";
    state.lastEvent = "GAME OVER";
    if(helpers && typeof helpers.render === "function") helpers.render();
    snakeDraw(tab);
  }

  function snakeStep(tab){
    var state = ensureSnakeState(tab);
    if(state.status !== "playing") return;
    state.dir = state.pendingDir;
    var head = state.snake[0];
    var nr = head.r + state.dir.r;
    var nc = head.c + state.dir.c;
    // wrap-around walls? no, walls kill. chaos comes elsewhere.
    if(nr < 0 || nr >= state.rows || nc < 0 || nc >= state.cols){
      snakeEnd(tab, (tab && tab._snakeHelpers) || window.__snakeHelpers);
      return;
    }
    var willGrow = (nr === state.food.r && nc === state.food.c);
    var bodyToCheck = state.snake.slice(0, willGrow ? state.snake.length : state.snake.length - 1);
    for(var i=0;i<bodyToCheck.length;i++){
      if(bodyToCheck[i].r === nr && bodyToCheck[i].c === nc){
        snakeEnd(tab, (tab && tab._snakeHelpers) || window.__snakeHelpers);
        return;
      }
    }
    state.snake.unshift({r:nr,c:nc});
    if(willGrow){
      var gained = state.foodType === "gold" ? 30 : (state.foodType === "cursed" ? 15 : 10);
      state.score += gained;
      state.combo += 1;
      state.lastEvent = state.foodType === "cursed" ? "+15 (makanan terkutuk)" : (state.foodType === "gold" ? "+30 (makanan sultan)" : "+10");
      // cursed food makes it silly
      if(state.foodType === "cursed"){
        state.taunt = snakePick(["Makanan itu haram bro.", "Kenapa dimakan?!", "Enak? itu kabel.", "Kamu barusan makan bug."]);
        state.shakeUntil = Date.now() + 250;
        // slight permanent speed up
        state.baseSpeedMs = Math.max(70, state.baseSpeedMs - 4);
      } else if(state.foodType === "gold"){
        state.taunt = snakePick(["SULTAN!", "Mewah banget makannya.", "Cuan +30."]);
      } else {
        if(state.combo % 4 === 0) state.taunt = snakePick(["NAH GITU.", "Oke oke bisa.", "Lanjutkan sebelum jatuh."]);
      }
      // occasional fakeout: teleport food spawn is normal but sometimes speed bump
      if(Math.random() < 0.18 && Date.now() > state.boostUntil){
        state.boostUntil = Date.now() + 350;
        state.lastEvent = "MICRO PANIC SPEED";
      }
      snakeSpawnFood(state);
      // gentle difficulty ramp
      if(state.score % 50 === 0) state.baseSpeedMs = Math.max(65, state.baseSpeedMs - 3);
      snakeSchedule(tab);
      var _rh = (tab && tab._snakeHelpers) || window.__snakeHelpers;
      if(_rh && typeof _rh.render === "function") _rh.render();
      snakeDraw(tab);
    } else {
      state.snake.pop();
      snakeDraw(tab);
    }
  }

  function startSnake(tab, helpers){
    var state = ensureSnakeState(tab);
    tab._snakeHelpers = helpers || tab._snakeHelpers; window.__snakeHelpers = tab._snakeHelpers;
    var size = snakePreferredSize();
    state.cols = size.cols; state.rows = size.rows; state.cell = size.cell;
    var midR = Math.floor(state.rows/2);
    var midC = Math.floor(state.cols/2);
    state.snake = [{r:midR,c:midC},{r:midR,c:Math.max(0,midC-1)},{r:midR,c:Math.max(0,midC-2)}];
    state.dir = {r:0,c:1};
    state.pendingDir = {r:0,c:1};
    state.score = 0;
    state.status = "playing";
    state.baseSpeedMs = SNAKE_BASE_MS;
    state.boostUntil = 0;
    state.jumpscareUntil = 0;
    state.shakeUntil = 0;
    state.combo = 0;
    state.lastEvent = "GO! (" + state.cols + "x" + state.rows + ")";
    state.taunt = snakePick(["Semoga jantung kuat.", "Jangan kaget ya. (kaget).", "Ular ini ada trust issue."]);
    state.nextJumpscareAt = Date.now() + 3500 + snakeRandInt(3000);
    snakeSpawnFood(state);
    snakeSchedule(tab);
    if(helpers && typeof helpers.render === "function") helpers.render();
    snakeDraw(tab);
  }

  function toggleSnakePause(tab, helpers){
    var state = ensureSnakeState(tab);
    if(state.status === "playing"){
      state.status = "paused"; stopSnakeTick(state); state.taunt = "Pause. Ambil napas, pejuang.";
    } else if(state.status === "paused"){
      state.status = "playing"; state.nextJumpscareAt = Math.max(state.nextJumpscareAt, Date.now()+1200); snakeSchedule(tab); state.taunt = "Lanjut. Semoga selamat.";
    }
    if(helpers && typeof helpers.render === "function") helpers.render();
    snakeDraw(tab);
  }

  function renderSnakeBoard(state){
    return '<canvas class="snake-canvas" data-snake-canvas aria-label="snake arena"></canvas>';
  }

  function snakeDraw(tab){
    var state = tab && tab.snakeState;
    if(!state) return;
    var root = (typeof document !== "undefined") ? document.querySelector('[data-game-root="snake"]') : null;
    if(!root) return;
    var canvas = root.querySelector('[data-snake-canvas]');
    if(!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var W = canvas.clientWidth || rect.width;
    var H = canvas.clientHeight || rect.height;
    if(W < 8 || H < 8) return;
    var dpr = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
    var pxW = Math.max(1, Math.round(W * dpr));
    var pxH = Math.max(1, Math.round(H * dpr));
    if(canvas.width !== pxW || canvas.height !== pxH){ canvas.width = pxW; canvas.height = pxH; }
    var ctx = canvas.getContext("2d");
    if(!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var now = Date.now();
    var boosted = now < state.boostUntil;
    var scare = now < state.jumpscareUntil;
    var shaking = now < state.shakeUntil;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0b0f14";
    ctx.fillRect(0, 0, W, H);
    var pad = Math.max(4, Math.min(10, Math.round(Math.min(W, H) * 0.012)));
    var gw = W - pad * 2, gh = H - pad * 2;
    var cwid = gw / state.cols, chei = gh / state.rows;
    var gap = Math.max(1, Math.min(3, Math.min(cwid, chei) * 0.12));
    var cellW = Math.max(1, cwid - gap), cellH = Math.max(1, chei - gap);
    var headKey = snakeKey(state.snake[0].r, state.snake[0].c);
    var bodyMap = {};
    for(var i = 1; i < state.snake.length; i++) bodyMap[snakeKey(state.snake[i].r, state.snake[i].c)] = true;
    var foodKey = snakeKey(state.food.r, state.food.c);
    for(var r = 0; r < state.rows; r++){
      for(var c = 0; c < state.cols; c++){
        var x = pad + c * cwid + gap / 2;
        var y = pad + r * chei + gap / 2;
        var k = snakeKey(r, c);
        var fill = "#141a22", stroke = "#1d2733";
        if(k === headKey){ fill = boosted ? "#ffbf47" : "#7ff3ea"; stroke = "#9ffff7"; }
        else if(bodyMap[k]){ fill = boosted ? "#ff8c42" : "#2f9e8f"; stroke = "#48c9b8"; }
        else if(k === foodKey){
          if(state.foodType === "gold"){ fill = "#3a2d12"; stroke = "#ffd866"; }
          else if(state.foodType === "cursed"){ fill = "#2a1320"; stroke = "#ff6b8a"; }
          else { fill = "#1f2d18"; stroke = "#7ee787"; }
        }
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, cellW - 1), Math.max(1, cellH - 1));
      }
    }
    if(state.food.r >= 0 && state.food.r < state.rows && state.food.c >= 0 && state.food.c < state.cols){
      var emoji = state.foodType === "gold" ? "💰" : (state.foodType === "cursed" ? "☠️" : "🍎");
      var fx = pad + state.food.c * cwid + cwid / 2;
      var fy = pad + state.food.r * chei + chei / 2;
      ctx.font = Math.max(8, Math.round(Math.min(cellW, cellH) * 0.8)) + "px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(emoji, fx, fy);
    }
    canvas.style.borderColor = boosted ? "#ff6b8a" : "#2a3340";
    canvas.style.boxShadow = boosted ? "0 0 0 1px #ff6b8a,0 0 26px rgba(255,107,138,0.3)" : "none";
    var layout = root.querySelector(".snake-layout");
    if(layout){
      if(shaking) layout.style.transform = "translate(" + (Math.random() > 0.5 ? 3 : -3) + "px," + (Math.random() > 0.5 ? -2 : 2) + "px) rotate(" + (Math.random() > 0.5 ? 0.35 : -0.35) + "deg)";
      else layout.style.transform = "";
    }
    var speedEl = root.querySelector("[data-snake-speed]");
    if(speedEl){
      speedEl.textContent = boosted ? "PANIC!!" : "normal";
      speedEl.style.color = boosted ? "#ff6b8a" : "#7ff3ea";
    }
    if(!scare){
      var scareEl = root.querySelector(".snake-scare");
      if(scareEl) scareEl.remove();
    }
  }

  function renderSnakeJumpscare(state){
    if(Date.now() >= state.jumpscareUntil) return "";
    return '<div class="snake-scare">'
      + '<img src="' + state.jumpscareImg + '" alt="boo" style="width:min(72%,340px);max-height:88%;object-fit:contain;filter:contrast(1.1) saturate(1.1) drop-shadow(0 0 18px rgba(255,0,80,0.55));transform:rotate(' + (Math.random()>0.5?2:-2) + 'deg) scale(1.03);" />'
      + '</div>';
  }

  function renderSnake(tab){
    window.__snakeActiveTab = tab;
    var state = ensureSnakeState(tab);
    if(typeof setTimeout === "function") setTimeout(function(){
      var changed = snakeFitToArena(tab, false);
      if(changed){
        var h = (tab && tab._snakeHelpers) || window.__snakeHelpers;
        if(h && typeof h.render === "function"){ h.render(); return; }
      }
      snakeDraw(tab);
    }, 0);
    var statusLabel = {
      ready: '<span style="color:#ffd866;">READY</span>',
      playing: '<span style="color:#a6e22e;">PLAYING</span>',
      paused: '<span style="color:#6ea8ff;">PAUSED</span>',
      gameover: '<span style="color:#ff6b8a;">GAME OVER</span>'
    }[state.status] || state.status;
    var now = Date.now();
    var boosted = now < state.boostUntil;
    var shaking = now < state.shakeUntil;
    var overlay = "";
    if(state.status === "ready"){
      overlay = '<div class="snake-overlay" style="background:rgba(10,14,18,0.84);">'
        + '<div style="text-align:center;font-family:JetBrains Mono,monospace;">'
        + '<div style="color:#7ff3ea;font-size:clamp(20px,4vw,28px);font-weight:800;margin-bottom:6px;">SNAKE // CHAOS MODE</div>'
        + '<div style="color:#d7dde5;font-size:12px;line-height:1.7;margin-bottom:10px;">Makan apel. Hindari tembok &amp; badan sendiri.<br><span style="color:#ffb3c7;">Warning:</span> ada jumpscare + speed boost tiba-tiba.<br>Arena ikut ukuran layar. Hidup tidak adil.</div>'
        + '<button type="button" data-game-action="start" style="min-width:150px;min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Start</button>'
        + '</div></div>';
    } else if(state.status === "gameover"){
      overlay = '<div class="snake-overlay" style="background:rgba(10,14,18,0.86);">'
        + '<div style="text-align:center;font-family:JetBrains Mono,monospace;">'
        + '<div style="color:#ff6b8a;font-size:clamp(20px,4vw,28px);font-weight:800;margin-bottom:6px;">YOU DIED (LOL)</div>'
        + '<div style="color:#d7dde5;font-size:13px;margin-bottom:6px;">Score <span style="color:#ffd866;font-weight:700;">' + state.score + '</span> · Best <span style="color:#7ee787;font-weight:700;">' + state.bestScore + '</span></div>'
        + '<div style="color:#8b98a8;font-size:11px;margin-bottom:10px;">' + sprintEscapeHtml(state.taunt || "") + '</div>'
        + '<button type="button" data-game-action="start" style="min-width:150px;min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 13px JetBrains Mono,monospace;cursor:pointer;">Main lagi</button>'
        + '</div></div>';
    } else if(state.status === "paused"){
      overlay = '<div class="snake-overlay" style="background:rgba(10,14,18,0.72);"><div style="color:#6ea8ff;font:800 22px JetBrains Mono,monospace;">PAUSED</div></div>';
    }

    var dpadBtn = function(action, label){
      return '<button type="button" data-game-action="' + action + '" class="snake-dpad-btn" aria-label="' + action + '">' + label + '</button>';
    };

    var css = '<style>'
      + '.snake-layout{display:flex;flex:1;min-height:0;gap:12px;padding:clamp(8px,2vw,16px);overflow:hidden;}'
      + '.snake-controls{order:2;flex:0 0 214px;display:flex;flex-direction:column;gap:10px;min-width:0;max-height:100%;overflow:auto;}'
      + '.snake-arena{order:1;flex:1 1 auto;min-width:0;min-height:0;position:relative;display:flex;align-items:stretch;justify-content:center;}'
      + '.snake-canvas{flex:1 1 auto;width:100%;height:100%;display:block;background:#0b0f14;border:1px solid #2a3340;border-radius:10px;box-sizing:border-box;min-width:0;min-height:0;}'
      + '.snake-overlay{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;border-radius:10px;padding:10px;}'
      + '.snake-scare{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.28);border-radius:10px;pointer-events:none;}'
      + '.snake-panel{background:#121922;border:1px solid #2a3340;border-radius:8px;padding:10px 12px;}'
      + '.snake-dpad{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:186px;margin:0 auto;}'
      + '.snake-dpad-btn{min-height:46px;padding:4px;border-radius:9px;border:1px solid #344253;background:#18212b;color:#7ff3ea;font:700 16px JetBrains Mono,monospace;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;}'
      + '.snake-dpad-btn:active{background:#132326;border-color:#2f6f73;transform:scale(0.96);}'
      + '.snake-actions{display:flex;gap:8px;flex-wrap:wrap;}'
      + '@media (max-width:820px){'
      + '.snake-layout{flex-direction:column;overflow:auto;}'
      + '.snake-arena{order:-1;flex:1 1 auto;width:100%;min-height:56vh;}'
      + '.snake-controls{order:1;flex:0 0 auto;width:100%;max-width:none;flex-direction:row;flex-wrap:wrap;align-items:flex-start;overflow:visible;max-height:none;}'
      + '.snake-panel{flex:1 1 180px;}'
      + '.snake-actions{flex:1 1 100%;}'
      + '}'
      + '</style>';

    return (
      '<div style="height:100%;width:100%;min-width:0;display:flex;flex-direction:column;background:#0f141a;color:#d7dde5;font-family:JetBrains Mono,monospace;">'
      + css
      + '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid #2a3340;background:#121922;gap:10px;flex-wrap:wrap;flex:0 0 auto;">'
      + '<div style="display:flex;align-items:center;gap:10px;min-width:0;"><span style="color:#7ff3ea;font-weight:700;white-space:nowrap;">SNAKE // CHAOS</span><span style="color:#55606f;font-size:12px;white-space:nowrap;">~/games/snake</span></div>'
      + '<div style="font-size:12px;color:#8b98a8;">Status: ' + statusLabel + '</div></div>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;padding:10px 14px;background:#101720;border-bottom:1px solid #2a3340;flex:0 0 auto;">'
      + '<div style="font-size:11px;color:#8b98a8;">SCORE <span style="color:#ffd866;font-weight:700;">' + state.score + '</span></div>'
      + '<div style="font-size:11px;color:#8b98a8;">BEST <span style="color:#7ee787;font-weight:700;">' + state.bestScore + '</span></div>'
      + '<div style="font-size:11px;color:#8b98a8;">ARENA <span style="color:#38f9d7;font-weight:700;">' + state.cols + '×' + state.rows + '</span></div>'
      + '<div style="font-size:11px;color:#8b98a8;">SPEED <span data-snake-speed style="color:' + (boosted ? '#ff6b8a' : '#7ff3ea') + ';font-weight:700;">' + (boosted ? 'PANIC!!' : 'normal') + '</span></div>'
      + '</div>'
      + '<div style="padding:6px 14px;background:#0d131a;border-bottom:1px solid #1f2a36;color:' + (boosted ? '#ffb3c7' : '#8b98a8') + ';font-size:11px;min-height:25px;flex:0 0 auto;">' + sprintEscapeHtml(state.taunt || '') + (state.lastEvent ? ' <span style="color:#55606f;">· ' + sprintEscapeHtml(state.lastEvent) + '</span>' : '') + '</div>'
      + '<div class="snake-layout" style="' + (shaking ? 'transform:translate(' + (Math.random()>0.5?3:-3) + 'px,' + (Math.random()>0.5?-2:2) + 'px) rotate(' + (Math.random()>0.5?0.35:-0.35) + 'deg);' : '') + '">'
      + '<div class="snake-controls">'
      + '<div class="snake-panel"><div style="color:#8b98a8;font-size:11px;margin-bottom:8px;">TOUCH CONTROLS</div>'
      + '<div class="snake-dpad">'
      + '<span></span>' + dpadBtn("up","▲") + '<span></span>'
      + dpadBtn("left","◀") + dpadBtn("down","▼") + dpadBtn("right","▶")
      + '</div>'
      + '<div style="color:#6f7c8d;font-size:10px;text-align:center;margin-top:6px;">panah bisa diklik</div></div>'
      + '<div class="snake-panel"><div style="color:#8b98a8;font-size:11px;margin-bottom:4px;">CONTROLS</div>'
      + '<div style="font-size:11px;line-height:1.7;color:#b8c4d3;"><div><span style="color:#38f9d7;">Arrow/WASD</span> move</div><div><span style="color:#38f9d7;">P</span> pause · <span style="color:#38f9d7;">Enter</span> start/restart</div><div><span style="color:#ffb3c7;">Warning:</span> random jumpscare + speed burst</div></div></div>'
      + '<div class="snake-actions">'
      + '<button type="button" data-game-action="start" style="flex:1;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #2f6f73;background:#132326;color:#7ff3ea;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Start</button>'
      + '<button type="button" data-game-action="pause" style="flex:1;min-height:40px;padding:8px 12px;border-radius:8px;border:1px solid #344253;background:#18212b;color:#d7dde5;font:700 12px JetBrains Mono,monospace;cursor:pointer;">Pause</button>'
      + '</div></div>'
      + '<div class="snake-arena">' + renderSnakeBoard(state) + renderSnakeJumpscare(state) + overlay + '</div>'
      + '</div></div>'
    );
  }

  function doSnakeAction(tab, action, helpers){
    var state = ensureSnakeState(tab);
    tab._snakeHelpers = helpers || tab._snakeHelpers; window.__snakeHelpers = tab._snakeHelpers;
    if(action === "start"){ startSnake(tab, helpers); return true; }
    if(action === "pause"){ toggleSnakePause(tab, helpers); return true; }
    if(action === "quit"){ stopSnakeTick(state); tab.snakeState = createSnakeState(); if(helpers && typeof helpers.render === "function") helpers.render(); return true; }
    if(action === "up") return snakeSetDir(state,{r:-1,c:0});
    if(action === "down") return snakeSetDir(state,{r:1,c:0});
    if(action === "left") return snakeSetDir(state,{r:0,c:-1});
    if(action === "right") return snakeSetDir(state,{r:0,c:1});
    return false;
  }
  // =========================================================================
  // ONE WAY MAZE — RED CHAOS (SNAKE ARROW EDITION)
  // =========================================================================

  var MAZE_ID = "one-way-maze";
  var MAZE_STORE = "one_way_maze";
  var MAZE_DIRS = {
    up: { dr: -1, dc: 0, deg: 0, label: "atas" },
    right: { dr: 0, dc: 1, deg: 90, label: "kanan" },
    down: { dr: 1, dc: 0, deg: 180, label: "bawah" },
    left: { dr: 0, dc: -1, deg: 270, label: "kiri" }
  };
  var MAZE_DIR_KEYS = ["up", "right", "down", "left"];
  var MAZE_OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
  var MAZE_SHAFT_WIDTH = 0.12;
  var MAZE_CORNER_RADIUS = 0.24;
  var MAZE_HEAD_LENGTH = 0.24;
  var MAZE_HEAD_HALF_WIDTH = 0.125;
  var MAZE_HEAD_BASE_OFFSET = 0.07;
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
    extreme: "RED ALERT"
  };
  var MAZE_BLOCK_QUIPS = [
    "Its exit is blocked. The path is filing a complaint.",
    "That is not a shortcut, that is another path.",
    "You clicked a path. The universe said no.",
    "Another tail is in the way. Patience.",
    "The route is full. Like your schedule.",
    "That path is queued. You cut in line.",
    "Almost. Almost right. No.",
    "Otak: 1, refleks: 0."
  ];
  var MAZE_OVER_QUIPS = [
    "Out of lives. The arrow paths win by a landslide.",
    "Game over. RNG sends its regards.",
    "You lost to a pile of arrow paths. Time to reflect.",
    "Your mental fortitude is more fragile than this maze.",
    "Try again. Or do not. The universe does not care."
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
    return sprintEscapeHtml(String(text == null ? "" : text));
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
      })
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
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol || 0.05), now + 0.012);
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
      } else if (kind === "reverse") this.tone(420, 0.18, "sawtooth", 0.045, 180);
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
    }
  };
  MazeAudio.muted = mazeStorageGet("portfolio." + MAZE_STORE + ".muted") === "1";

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
      var progress = true;
      while (progress) {
        progress = false;
        var occ = this.occupancy(remaining);
        var keep = [];
        for (var i = 0; i < remaining.length; i++) {
          if (this.isFree(remaining[i], occ, cols, rows)) progress = true;
          else keep.push(remaining[i]);
        }
        remaining = keep;
      }
      return remaining.length === 0;
    }
  };

  var ChaosValidator = {
    isValid: function (state) {
      if (!state || !state.cols || !state.rows || !state.snakes) return false;
      return LevelSolver.solve(state.snakes, state.cols, state.rows);
    }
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
      return LevelSolver.isFree(snake, this.occupancy(state), state.cols, state.rows);
    },
    remove: function (state, snake) {
      if (!snake || !state || !Array.isArray(state.snakes)) return false;
      // Prefer object identity. Fall back to the stable snake id so a stale
      // occupancy reference can never leave the live arrow on the board.
      var idx = state.snakes.indexOf(snake);
      if (idx < 0 && snake.id != null) {
        idx = state.snakes.findIndex(function (item) { return item && item.id === snake.id; });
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
      for (var i = 0; i < state.snakes.length; i++) if (state.snakes[i].red) count++;
      return count;
    },
    cellCount: function (state) {
      var count = 0;
      for (var i = 0; i < state.snakes.length; i++) count += state.snakes[i].cells.length;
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
    }
  };

  // -------------------------------------------------------------------------
  // DifficultyManager
  // -------------------------------------------------------------------------

  var DifficultyManager = {
    forLevel: function (level) {
      var lv = Math.max(1, Math.floor(level || 1));
      var cellDensity = Math.min(0.9, 0.86 + lv * 0.0025);
      var tailMax = Math.min(14, 6 + Math.floor(lv / 3));
      var redRatio = lv < 3 ? 0 : Math.min(0.52, 0.12 + (lv - 3) * 0.036);
      var behaviors = [];
      if (lv >= 3) behaviors.push("sudden-turn", "move-backward", "vanish-resurrect", "direction-shuffle");
      if (lv >= 4) behaviors.push("teleport", "resurrection");
      if (lv >= 5) behaviors.push("multiplication", "fake-death");
      if (lv >= 7) behaviors.push("mass-resurrection");
      return {
        cellDensity: cellDensity,
        tailMax: tailMax,
        redRatio: redRatio,
        behaviors: behaviors,
        chaos: Math.min(1, (lv - 1) / 18),
        lives: lv >= 25 ? 2 : 3,
        maxSnakes: Math.min(120, 48 + lv * 4)
      };
    }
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
    var cell = Math.max(18, 48 - Math.min(22, (lv - 1) * 1.25));
    var maxCells = Math.min(1400, 220 + lv * 58);
    var cols = 12;
    var rows = 12;
    for (var guard = 0; guard < 80; guard++) {
      cols = Math.min(72, Math.max(10, Math.round(box.w / cell)));
      rows = Math.min(80, Math.max(10, Math.round(box.h / cell)));
      if (cols * rows <= maxCells || cell >= 64) break;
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
      for (var i = 0; i < ray.length; i++) map[mazeKey(ray[i].r, ray[i].c)] = true;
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
          var dd = [[-1, 0], [1, 0], [0, -1], [0, 1]][di];
          var nr = last.r + dd[0];
          var nc = last.c + dd[1];
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (used[mazeKey(nr, nc)] || occ[mazeKey(nr, nc)] || raySet[mazeKey(nr, nc)]) continue;
          var weight = 1;
          if (step === 0) {
            var bd = MAZE_DIRS[dir];
            if (dd[0] !== -bd.dr || dd[1] !== -bd.dc) continue;
            weight = 1;
          } else {
            if (lastStep && dd[0] === lastStep.dr && dd[1] === lastStep.dc) weight = 7;
            else if (lastStep && dd[0] === -lastStep.dr && dd[1] === -lastStep.dc) continue;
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
      for (var i = 0; i < cells.length; i++) own[mazeKey(cells[i].r, cells[i].c)] = true;
      var score = 0;
      for (var s = 0; s < existingSnakes.length; s++) {
        var snake = existingSnakes[s];
        var head = snake.cells[0];
        var d = MAZE_DIRS[snake.dir];
        if (!d) continue;
        var r = head.r + d.dr;
        var c = head.c + d.dc;
        var guard = 0;
        while (r >= 0 && r < rows && c >= 0 && c < cols && guard++ < cols + rows) {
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
      var maxSnakes = Math.min(diff.maxSnakes, Math.floor(cells.length / 2), 140);
      var id = 0;
      var failStreak = 0;
      while (snakes.length < maxSnakes && totalCells < wanted && failStreak < 5) {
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
            var len = Math.max(1, Math.round(diff.tailMax * (0.6 + Math.random() * 0.4)));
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
            id: "gen" + (++id),
            dir: chosen.dir,
            faceDir: mazeFaceDir(chosen.cells, chosen.dir),
            red: false,
            revives: 0,
            cells: chosen.cells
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
      for (var si = 0; si < snakes.length; si++) total += snakes[si].cells.length;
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
          var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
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
        var redCount = 0;
        if (level >= 3) {
          redCount = Math.round(snakes.length * diff.redRatio);
          if (redCount <= 0) redCount = 1;
          redCount = Math.min(redCount, snakes.length - 1);
          for (var ri = 0; ri < redCount; ri++) snakes[order[ri]].red = true;
        }
        return {
          cols: cols,
          rows: rows,
          level: level,
          snakes: snakes,
          redCount: redCount,
          target: Math.max(20, Math.floor(cells.length * diff.cellDensity)),
          diff: diff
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
        diff: diff
      };
    }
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
        if (id === "extreme") weight = 2 + Math.min(10, Math.max(0, state.level - 9) * 0.8);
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
      var chance = Math.min(0.08, (state.level - 4) * 0.004 + (state.diff ? state.diff.chaos : 0) * 0.02);
      return Math.random() < chance;
    },
    shouldFakeError: function (state) {
      if (state.level < 4) return false;
      var chance = Math.min(0.1, (state.level - 3) * 0.005);
      return Math.random() < chance;
    }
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
      mazeAddFx(state, { type: "spawn", r: cells[i].r, c: cells[i].c, until: now + 430 });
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
      if (cell.r < 0 || cell.r >= state.rows || cell.c < 0 || cell.c >= state.cols) return false;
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
      })
    };
    state.snakes.push(snake);
    return snake;
  }

  function mazeTrySpawnSnake(state, near, maxTail) {
    if (state.snakes.length >= (state.snakeCap || 80)) return null;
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
      var tail = LevelGenerator.growTail(head, dir, len, occ, state.cols, state.rows, raySet);
      if (!tail.length) continue;
      var cells = [{ r: head.r, c: head.c }].concat(tail);
      state.snakes.push({
        id: mazeNewSnakeId(state),
        dir: dir,
        faceDir: mazeFaceDir(cells, dir),
        red: Math.random() < 0.28,
        revives: 0,
        cells: cells
      });
      if (ChaosValidator.isValid(state)) return state.snakes[state.snakes.length - 1];
      state.snakes.pop();
    }
    return null;
  }

  function mazeTryResurrect(state, pool, maxAdd) {
    var added = 0;
    mazeShuffle(pool);
    for (var i = 0; i < pool.length && added < maxAdd; i++) {
      if (state.snakes.length >= (state.snakeCap || 80)) break;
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
          faceDir: revivedRed ? (cand.faceDir || cand.dir) : cand.dir,
          red: revivedRed,
          revives: revives,
          cells: mazeCloneSnake(cand).cells.slice(0, variant.length)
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
      var dr = Math.floor(Math.random() * (rows + 4)) - Math.floor((rows + 4) / 2);
      var dc = Math.floor(Math.random() * (cols + 4)) - Math.floor((cols + 4) / 2);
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
        turn: Math.random() < 0.5 ? "left" : "right"
      };
    }
    if (behavior === "move-backward") return { type: "backward" };
    if (behavior === "vanish-resurrect" || behavior === "fake-death") return { type: "vanish" };
    if (behavior === "extreme") {
      return { type: "turn", forward: 2, turn: Math.random() < 0.5 ? "left" : "right" };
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
    var forward = motion.type === "turn" ? Math.max(1, Math.min(4, motion.forward || 2)) : 0;
    var cur = { r: head.r, c: head.c };
    for (k = 0; k < forward; k++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      if (cur.r < 0 || cur.r >= state.rows || cur.c < 0 || cur.c >= state.cols) break;
      steps.push({ r: cur.r, c: cur.c, dir: faceDir });
    }
    var tDir = null;
    if (motion.type === "turn" && steps.length >= forward) {
      tDir = mazeTurnDir(faceDir, motion.turn === "left" ? "left" : "right");
      d = MAZE_DIRS[tDir] || MAZE_DIRS.up;
    }
    for (k = 0; k < limit; k++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      if (cur.r < 0 || cur.r >= state.rows || cur.c < 0 || cur.c >= state.cols) break;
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
        return { hit: true, stop: k, cell: steps[k], moveDir: steps[k].dir, motion: motion };
      }
    }
    return null;
  }

  function mazeStoppedCells(state, snake, collision) {
    var stop = collision.stop;
    if (stop < 1) return null;
    var faceDir = snake.faceDir || snake.dir;
    var backward = collision.motion.type === "backward";
    if (!backward && collision.motion.type === "turn" && stop >= (collision.motion.forward || 2)) return null;
    var moveDir = backward ? (MAZE_OPPOSITE[faceDir] || "up") : faceDir;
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
      if (cell.r < 0 || cell.r >= state.rows || cell.c < 0 || cell.c >= state.cols) return null;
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
      var result = { behavior: behavior, ok: true, message: "", sound: "red", big: false, motion: { type: "straight" } };
      var now = Date.now();
      var ok = true;

      if (behavior === "sudden-turn") {
        result.motion = presetMotion || {
          type: "turn",
          forward: 1 + Math.floor(Math.random() * 3),
          turn: Math.random() < 0.5 ? "left" : "right"
        };
        result.message = "Sudden Turn: the path lunges forward, then swerves. The head lied.";
        result.sound = "reverse";
      } else if (behavior === "move-backward") {
        result.motion = { type: "backward" };
        result.message = "Backward Crawl: the path reverses out. Wrong way, right chaos.";
        result.sound = "reverse";
      } else if (behavior === "vanish-resurrect") {
        result.motion = { type: "vanish" };
        var vPool = state.removed.slice(0, Math.max(0, state.removed.length - 1));
        if (!vPool.length) vPool = state.removed.slice();
        var vWant = Math.max(
          1,
          Math.min(5, 1 + Math.floor(Math.random() * Math.min(5, Math.max(1, vPool.length))))
        );
        result.pending = { pool: vPool.slice(), want: vWant };
        result.message = "Vanish: the path disappears... something is coming back.";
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
                Math.random() < 0.5 ? "left" : "right"
              );
            } else {
              target.dir = mazeRandomDir();
              target.faceDir = target.dir;
            }
          }
          if (!ChaosValidator.isValid(state)) ok = false;
          else {
            result.message = "Direction Shuffle: arrow directions shuffled. RNG is working overtime.";
            result.sound = "shuffle";
          }
        }
      } else if (behavior === "reverse") {
        if (!state.snakes.length) ok = false;
        else {
          var rs = state.snakes[Math.floor(Math.random() * state.snakes.length)];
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
          var ts = state.snakes[Math.floor(Math.random() * state.snakes.length)];
          if (mazeTryTeleport(state, ts)) {
            result.message = "Teleportation: a path moved without permission.";
            result.sound = "teleport";
          } else ok = false;
        }
      } else if (behavior === "resurrection") {
        var pool = state.removed.slice(0, Math.max(0, state.removed.length - 1));
        if (!pool.length) pool = state.removed.slice();
        var back = mazeTryResurrect(state, pool, 2);
        if (!back) ok = false;
        else {
          result.message = "Resurrection: " + back + " path(s) rose from the grave.";
          result.sound = "resurrect";
        }
      } else if (behavior === "multiplication") {
        var source = state.removed[state.removed.length - 1];
        var sourceHead = source && source.cells.length ? source.cells[0] : null;
        var addLimit = Math.min(3, Math.max(0, (state.snakeCap || 80) - state.snakes.length));
        var added = 0;
        while (added < addLimit) {
          var spawned = mazeTrySpawnSnake(state, sourceHead, 2);
          if (!spawned) break;
          added++;
        }
        if (!added) ok = false;
        else {
          result.message = "Multiplication: +" + added + " path(s). Do not ask where they came from.";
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
            cells: mazeCloneSnake(last).cells
          };
          state.snakes.push(fd);
          state.fakeUntil = now + 520;
          state.fakeCell = { r: last.cells[0].r, c: last.cells[0].c };
          mazeAddSpawnFx(state, fd.cells);
          state.removed = state.removed.filter(function (x) {
            return x !== last;
          });
          result.message = "Fake Death: the path faked its death, then came back. It just wants attention.";
          result.motion = { type: "vanish" };
        } else {
          result.message = "Fake Death: no corpse to resurrect. Awkward.";
          result.motion = { type: "vanish" };
        }
        result.sound = "fake";
      } else if (behavior === "mass-resurrection") {
        var pool2 = state.removed.slice(0, Math.max(0, state.removed.length - 1));
        if (!pool2.length) pool2 = state.removed.slice();
        var capRoom = Math.max(0, (state.snakeCap || 80) - state.snakes.length);
        var want = Math.min(
          pool2.length,
          Math.max(2, Math.round(pool2.length * (0.45 + Math.min(0.2, state.level * 0.005)))),
          capRoom
        );
        var back2 = mazeTryResurrect(state, pool2, want);
        if (!back2) ok = false;
        else {
          result.message = "Mass Resurrection: " + back2 + " paths returned from the underworld.";
          result.sound = "mass";
          result.big = true;
        }
      } else if (behavior === "extreme") {
        var changed = 0;
        var exList = state.snakes.slice();
        mazeShuffle(exList);
        var dirChanges = Math.min(exList.length, 2 + Math.floor(Math.random() * 4));
        for (var di = 0; di < dirChanges; di++) {
          var s = exList[di];
          var oldDir = s.dir;
          var oldFace = s.faceDir;
          s.dir = s.red
            ? mazeTurnDir(s.faceDir || s.dir, Math.random() < 0.5 ? "left" : "right")
            : mazeRandomDir();
          if (!s.red) s.faceDir = s.dir;
          if (ChaosValidator.isValid(state)) changed++;
          else {
            s.dir = oldDir;
            s.faceDir = oldFace;
          }
        }
        var spawnTries = Math.min(2, Math.max(0, (state.snakeCap || 80) - state.snakes.length));
        for (var sp = 0; sp < spawnTries; sp++) {
          if (mazeTrySpawnSnake(state, null, 2)) changed++;
        }
        var pool3 = state.removed.slice(0, Math.max(0, state.removed.length - 1));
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
            turn: Math.random() < 0.5 ? "left" : "right"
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
        result.message = "Chaos rejected by the universe. Nothing changed. (Tired yet?)";
        result.sound = "fake";
        result.big = false;
      }
      return result;
    }
  };

  // -------------------------------------------------------------------------
  // Achievements & persistence
  // -------------------------------------------------------------------------

  var MAZE_ACHIEVEMENTS = [
    { id: "first_arrow", name: "First Arrow", desc: "Remove one arrow path.", check: function (c) { return c.stats.removed >= 1; } },
    { id: "red_flag", name: "Red Flag Collector", desc: "Click 10 red paths.", check: function (c) { return c.stats.redClicks >= 10; } },
    { id: "rng_victim", name: "RNG Victim", desc: "Experience 5 different chaos types.", check: function (c) { return c.behaviorCount >= 5; } },
    { id: "level3", name: "Level Up, Mental Down", desc: "Reach level 3.", check: function (c) { return c.stats.bestLevel >= 3; } },
    { id: "level7", name: "Chaos Connoisseur", desc: "Reach level 7.", check: function (c) { return c.stats.bestLevel >= 7; } },
    { id: "level10", name: "Professional Masochist", desc: "Reach level 10.", check: function (c) { return c.stats.bestLevel >= 10; } },
    { id: "resurrect", name: "Arrow Witch Doctor", desc: "Trigger Resurrection.", check: function (c) { return !!c.stats.behaviors.resurrection; } },
    { id: "mass", name: "Graveyard Opened", desc: "Trigger Mass Resurrection.", check: function (c) { return !!c.stats.behaviors["mass-resurrection"]; } },
    { id: "jumpscare", name: "My Heart Is Not a Toy", desc: "Survive a jumpscare.", check: function (c) { return c.stats.jumpscares >= 1; } },
    { id: "fake_error", name: "That Error Was a Lie", desc: "See a fake error.", check: function (c) { return c.stats.fakeErrors >= 1; } },
    { id: "clears5", name: "Survivor", desc: "Clear 5 levels.", check: function (c) { return c.stats.clears >= 5; } },
    { id: "tissue", name: "Patience Thin as Tissue", desc: "Lose all lives.", check: function (c) { return c.stats.gameOvers >= 1; } }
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
      behaviors: {}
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
        hit = !!ach.check({ state: state, stats: stats, behaviorCount: behaviorCount });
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
        text: "Achievement: " + newly.map(function (a) { return a.name; }).join(" / "),
        until: Date.now() + 2800
      };
      MazeAudio.play("achievement");
    }
    mazeSaveStats(stats);
    if (helpers && typeof helpers.render === "function" && newly.length) helpers.render();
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
      message: "Dense arrow labyrinth. Click a path whose exit is clear. Bodies and tails block. Red path = chaos.",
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
      pendingRespawn: null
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
    var fields = ["shakeUntil", "glitchUntil", "scareUntil", "fakeErrorUntil", "fakeUntil"];
    for (var i = 0; i < fields.length; i++) {
      if (state[fields[i]] > maxUntil) maxUntil = state[fields[i]];
    }
    if (state.toast && state.toast.until > maxUntil) maxUntil = state.toast.until;
    if (state.fx) {
      for (var f = 0; f < state.fx.length; f++) if (state.fx[f].until > maxUntil) maxUntil = state.fx[f].until;
    }
    if (state.exitGhosts) {
      for (var g = 0; g < state.exitGhosts.length; g++) if (state.exitGhosts[g].until > maxUntil) maxUntil = state.exitGhosts[g].until;
    }
    if (state.bumpGhosts) {
      for (var bg = 0; bg < state.bumpGhosts.length; bg++) if (state.bumpGhosts[bg].until > maxUntil) maxUntil = state.bumpGhosts[bg].until;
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
      savedAt: Date.now()
    });
  }

  function mazeUpdateBest(state) {
    mazeSaveProgressLevel(state.level);
    if (state.level > state.stats.bestLevel) state.stats.bestLevel = state.level;
    if (state.stats.bestLevel > state.bestLevel) state.bestLevel = state.stats.bestLevel;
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
    state.snakeCap = Math.min(80, Math.max(16, Math.round(snakeCount * 1.8) + 4));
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
      "Level " + level + " · " + state.cols + "×" + state.rows + " · " + snakeCount + " arrow paths (" + generated.redCount + " red)";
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
    state.message = MAZE_OVER_QUIPS[Math.floor(Math.random() * MAZE_OVER_QUIPS.length)];
    mazeCheckAchievements(tab, state, helpers);
    if (helpers && typeof helpers.render === "function") helpers.render();
    mazeScheduleRefresh(tab, helpers);
  }

  function mazeClearLevel(tab, state, helpers) {
    state.status = "cleared";
    state.stats.clears++;
    var bonus = 120 + state.level * 45;
    state.score += bonus;
    state.message = "Level clear! +" + bonus + " points. The arrow paths are crying.";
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
      state.bumpGhosts = [{
        cells: snake.cells.map(function (cell) { return { r: cell.r, c: cell.c }; }),
        moveDir: snake.dir,
        faceDir: snake.faceDir || snake.dir,
        red: isRed,
        until: now + 700
      }];
      mazeAddFx(state, { type: "block", r: hitCell.r, c: hitCell.c, until: now + 420 });
      MazeAudio.play("blocked");
      state.message = MAZE_BLOCK_QUIPS[Math.floor(Math.random() * MAZE_BLOCK_QUIPS.length)];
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
        state.bumpGhosts = [{
          cells: snake.cells.map(function (cell) { return { r: cell.r, c: cell.c }; }),
          moveDir: collision.moveDir || faceDir,
          faceDir: faceDir,
          red: true,
          until: now + 700
        }];
        mazeAddFx(state, { type: "block", r: collision.cell.r, c: collision.cell.c, until: now + 420 });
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
    state.score += 10 + snake.cells.length * 4 + state.level * 2 + (isRed ? 25 : 0);
    state.message = isRed ? "Red path exits. The world holds its breath..." : "Path exits. Safe, for now.";
    MazeAudio.play(isRed ? "red" : "click");
    state.streak++;
    var streakBonus = false;
    if (state.streak > 0 && state.streak % 5 === 0) {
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
      state.message = res.message.indexOf(behaviorLabel + ": ") === 0
        ? res.message
        : behaviorLabel + ": " + res.message;
      if (res.motion) motion = res.motion;
      if (res.ok) {
        if (res.big) state.glitchUntil = Math.max(state.glitchUntil, now + 520);
        else state.glitchUntil = Math.max(state.glitchUntil, now + 180);
        if (res.sound) MazeAudio.play(res.sound);
      }
      if (res.pending) {
        state.pendingRespawn = { pool: res.pending.pool.slice(), want: res.pending.want };
        state.respawnTimer = setTimeout(function () {
          state.respawnTimer = null;
          mazeFlushPendingRespawn(tab, state, helpers);
        }, 320);
      }

      var respawnEvent = behavior === "vanish-resurrect" || behavior === "resurrection" || behavior === "mass-resurrection" || behavior === "fake-death";
      if (!respawnEvent && ChaosManager.shouldJumpscare(state)) {
        state.lastScareAt = Date.now();
        state.stats.jumpscares++;
        state.scareUntil = Date.now() + 520;
        state.scareImg = SNAKE_ASSETS[Math.floor(Math.random() * SNAKE_ASSETS.length)];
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

    state.exitGhosts = [{
      sourceId: removedSnake.id,
      cells: removedSnake.cells.map(function (cell) { return { r: cell.r, c: cell.c }; }),
      faceDir: faceDir,
      dir: removedSnake.dir,
      red: isRed,
      motion: motion,
      until: now + (motion.type === "vanish" ? 750 : 1050)
    }];

    if (state.lives <= 0) mazeGameOver(tab, state, helpers);
    else if (ArrowEngine.count(state) === 0) mazeClearLevel(tab, state, helpers);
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
    "@media (max-width:820px){.mz-body{flex-direction:column;overflow:auto;}.mz-side{flex:0 0 auto;width:100%;display:flex;flex-direction:row;flex-wrap:wrap;overflow:visible;padding-right:0;}.mz-panel{flex:1 1 190px;}.mz-board-wrap{flex:1 1 auto;width:100%;min-height:52vh;}.mz-board-stage{width:100%;height:100%;}}"
    + "</style>";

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
    return "M" + tipX + " " + tipY + " L" + c1x + " " + c1y + " L" + c2x + " " + c2y + " Z";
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
      d += " L" + ax + " " + ay + " Q" + cur.x + " " + cur.y + " " + bx + " " + by;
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
        cp1x.toFixed(3) + " " + cp1y.toFixed(3) + " " +
        cp2x.toFixed(3) + " " + cp2y.toFixed(3) + " " +
        p2.x.toFixed(3) + " " + p2.y.toFixed(3);
    }
    return d;
  }

  function mazeExitPoint(cells, moveDir, travel, segmentIndex) {
    var head = { x: cells[0].c + 0.5, y: cells[0].r + 0.5 };
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var behind = segmentIndex;
    if (behind <= travel) {
      return { x: head.x + d.dc * (travel - behind), y: head.y + d.dr * (travel - behind) };
    }
    var distance = behind - travel;
    var whole = Math.floor(distance);
    var fraction = distance - whole;
    var index = Math.min(whole, cells.length - 1);
    var a = cells[index];
    var b = cells[Math.min(index + 1, cells.length - 1)];
    return {
      x: (a.c + 0.5) + ((b.c - a.c) * fraction),
      y: (a.r + 0.5) + ((b.r - a.r) * fraction)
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
      var headCell = { c: cells[0].c + d.dc * travel, r: cells[0].r + d.dr * travel };
      headFrames.push(mazeHeadPath(headCell, headDir || moveDir));
    }
    var keyTimes = [];
    for (var k = 0; k <= frameCount; k++) keyTimes.push((k / frameCount).toFixed(3));
    return { body: bodyFrames.join(";"), head: headFrames.join(";"), keyTimes: keyTimes.join(";") };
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
      headFrames.push(mazeHeadPath({ c: headPt.x - 0.5, r: headPt.y - 0.5 }, faceDir));
    }
    var keyTimes = [];
    for (var t = 0; t <= frameCount; t++) keyTimes.push((t / frameCount).toFixed(3));
    return { body: bodyFrames.join(";"), head: headFrames.join(";"), keyTimes: keyTimes.join(";") };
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
      var firstDir = pts.length > 1 ? mazeDirFromDelta(pts[1].r - pts[0].r, pts[1].c - pts[0].c) : "up";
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
          x: (pts[i - 1].c + 0.5) + dc * f,
          y: (pts[i - 1].r + 0.5) + dr * f,
          dir: mazeDirFromDelta(dr, dc)
        };
      }
      acc += len;
    }
    var last = pts[pts.length - 1];
    var prev = pts[pts.length - 2] || last;
    return {
      x: last.c + 0.5,
      y: last.r + 0.5,
      dir: mazeDirFromDelta(last.r - prev.r, last.c - prev.c)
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
    for (var i = cells.length - 1; i >= 0; i--) pts.push({ r: cells[i].r, c: cells[i].c });
    var head = cells[0];
    var d = MAZE_DIRS[faceDir] || MAZE_DIRS.up;
    var cur = { r: head.r, c: head.c };
    var forward = Math.max(1, Math.min(4, motion.forward || 2));
    for (var f = 0; f < forward; f++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      pts.push(cur);
    }
    var turnDir = mazeTurnDir(faceDir, motion.turn === "left" ? "left" : "right");
    d = MAZE_DIRS[turnDir] || MAZE_DIRS.up;
    for (var g = 0; g < cols + rows + 14; g++) {
      cur = { r: cur.r + d.dr, c: cur.c + d.dc };
      pts.push(cur);
      if (motion.stopAt != null && pts.length - 1 >= motion.stopAt) break;
      if (cur.r < -4 || cur.r > rows + 4 || cur.c < -4 || cur.c > cols + 4) break;
    }
    return pts;
  }

  function mazeTurnExitAnimation(cells, faceDir, motion, cols, rows) {
    var route = mazeTurnRoute(cells, faceDir, motion, cols, rows);
    var bodyLen = Math.max(1, cells.length - 1);
    var routeLen = 0;
    for (var ri = 1; ri < route.length; ri++) {
      routeLen += Math.abs(route[ri].r - route[ri - 1].r) + Math.abs(route[ri].c - route[ri - 1].c);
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
      headFrames.push(mazeHeadPath({ c: headPt.x - 0.5, r: headPt.y - 0.5 }, headPt.dir));
    }
    var keyTimes = [];
    for (var k = 0; k <= frameCount; k++) keyTimes.push((k / frameCount).toFixed(3));
    return { body: bodyFrames.join(";"), head: headFrames.join(";"), keyTimes: keyTimes.join(";") };
  }

  function mazeBumpAnimation(cells, moveDir, faceDir) {
    var d = MAZE_DIRS[moveDir] || MAZE_DIRS.up;
    var offsets = [0, 0.12, 0.28, 0.34, 0.27, 0.34, 0.28, 0.34, 0.24, 0.02, -0.14, -0.1, -0.02, 0];
    var keyTimes = [0, 0.08, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.58, 0.72, 0.82, 0.88, 0.94, 1];
    var bodyFrames = [];
    var headFrames = [];
    for (var f = 0; f < offsets.length; f++) {
      var off = offsets[f];
      var points = [];
      for (var i = 0; i < cells.length; i++) {
        points.push({ x: cells[i].c + 0.5 + d.dc * off, y: cells[i].r + 0.5 + d.dr * off });
      }
      bodyFrames.push(mazeCatmullPath(points));
      headFrames.push(
        mazeHeadPath({ c: cells[0].c + d.dc * off, r: cells[0].r + d.dr * off }, faceDir)
      );
    }
    return {
      body: bodyFrames.join(";"),
      head: headFrames.join(";"),
      keyTimes: keyTimes.map(function (t) { return t.toFixed(3); }).join(";")
    };
  }

  function renderMazeSvg(state) {
    var cols = state.cols;
    var rows = state.rows;
    var html = '<svg class="mz-svg" viewBox="0 0 ' + cols + " " + rows + '" preserveAspectRatio="none" aria-hidden="true">';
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
            '<circle cx="' + cx + '" cy="' + cy + '" r="0.06" fill="none" stroke="#e8eef5" stroke-width="0.035" opacity="0.8">' +
            '<animate attributeName="r" from="0.06" to="0.34" dur="0.42s" fill="freeze"></animate>' +
            '<animate attributeName="opacity" from="0.8" to="0" dur="0.42s" fill="freeze"></animate>' +
            "</circle>";
        } else if (fx.type === "block") {
          html +=
            '<circle cx="' + cx + '" cy="' + cy + '" r="0.08" fill="none" stroke="#ff2d55" stroke-width="0.045" opacity="0.9">' +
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
            exitAnim = mazeTurnExitAnimation(ghost.cells, faceDir, ghostMotion, cols, rows);
          } else if (ghostMotion.type === "backward") {
            exitAnim = mazeBackwardExitAnimation(ghost.cells, faceDir, cols, rows);
          } else {
            exitAnim = mazeExitAnimation(ghost.cells, faceDir, faceDir, cols, rows);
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
            '<path d="' + body0 +
            '" fill="none" stroke="currentColor" stroke-width="' + MAZE_SHAFT_WIDTH +
            '" stroke-linecap="round" stroke-linejoin="round">' +
            '<animate attributeName="d" values="' + exitAnim.body +
            '" keyTimes="' + exitAnim.keyTimes + '" calcMode="linear" dur="' + exitDuration +
            '" fill="freeze"></animate></path>' +
            '<path d="' + head0 +
            '" fill="currentColor" stroke="currentColor" stroke-width="0.012" stroke-linejoin="round">' +
            '<animate attributeName="d" values="' + exitAnim.head +
            '" keyTimes="' + exitAnim.keyTimes + '" calcMode="linear" dur="' + exitDuration +
            '" fill="freeze"></animate></path>' +
            "</g>";
        }
      }
    }
    if (state.bumpGhosts) {
      for (var bi = 0; bi < state.bumpGhosts.length; bi++) {
        var bump = state.bumpGhosts[bi];
        if (bump.until <= now) continue;
        var bumpAnim = mazeBumpAnimation(bump.cells, bump.moveDir, bump.faceDir);
        html +=
          '<g class="mz-exit-ghost' +
          (bump.red ? " mz-red" : "") +
          '" opacity="0.98">' +
          '<path d="' + bumpAnim.body.split(";")[0] +
          '" fill="none" stroke="currentColor" stroke-width="' + MAZE_SHAFT_WIDTH +
          '" stroke-linecap="round" stroke-linejoin="round">' +
          '<animate attributeName="d" values="' + bumpAnim.body +
          '" keyTimes="' + bumpAnim.keyTimes + '" calcMode="linear" dur="0.62s" fill="freeze"></animate></path>' +
          '<path d="' + bumpAnim.head.split(";")[0] +
          '" fill="currentColor" stroke="currentColor" stroke-width="0.012" stroke-linejoin="round">' +
          '<animate attributeName="d" values="' + bumpAnim.head +
          '" keyTimes="' + bumpAnim.keyTimes + '" calcMode="linear" dur="0.62s" fill="freeze"></animate></path>' +
          "</g>";
      }
    }
    html += "</svg>";
    return html;
  }

  function renderMazeHitGrid(state) {
    var cols = state.cols;
    var rows = state.rows;
    var html = '<div class="mz-hit-grid" style="grid-template-columns:repeat(' + cols + ',minmax(0,1fr));grid-template-rows:repeat(' + rows + ',minmax(0,1fr));">';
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
        '<div class="mz-sub">Level ' + state.level + ' · weaving dense paths...</div>' +
        "</div></div>";
    } else if (state.status === "ready") {
      html +=
        '<div class="mz-overlay"><div class="mz-overlay-inner">' +
        '<div class="mz-title">ONE WAY MAZE</div>' +
        '<div class="mz-sub">A dense labyrinth of winding arrow paths. Click any path (head or body) to eject it.<br>' +
        'Its exit must be clear of other paths — <span style="color:#ff2d55;">bodies and tails also block</span>.</div>' +
        '<div class="mz-mini">Tight turns, narrow routes, and dead ends. Red paths trigger chaos. Only 3 lives.</div>' +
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
        " maze is tamed.<br>Score: <span style=\"color:#ff2d55;\">" +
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
        "<br>Level reached: <span style=\"color:#ff2d55;\">" +
        state.level +
        "</span> · Best: " +
        state.bestLevel +
        "<br>Final score: <span style=\"color:#ffd866;\">" +
        state.score +
        "</span></div>" +
        '<div style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
        '<button type="button" class="mz-big-btn" data-game-action="start">TRY AGAIN</button>' +
        '<button type="button" class="mz-btn" data-game-action="quit">Back to menu</button>' +
        "</div></div></div>";
    }
    if (now < state.glitchUntil) html += '<div class="mz-glitch"></div>';
    if (now < state.scareUntil && state.scareImg) {
      html += '<div class="mz-scare"><img src="' + state.scareImg + '" alt="jumpscare" /></div>';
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
    var html = '<div class="mz-panel"><h3>Achievements (' + state.unlocked.length + "/" + MAZE_ACHIEVEMENTS.length + ')</h3><div class="mz-ach-list">';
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
    var shownLives = Math.min(Math.max(0, state.lives), 8);
    var livesHtml = "";
    for (var li = 0; li < shownLives; li++) {
      livesHtml += '<span style="color:#ff2d55;">♥</span>';
    }
    if (state.lives > shownLives) {
      livesHtml += '<span style="color:#ff2d55;">+' + (state.lives - shownLives) + "</span>";
    }
    var stageClass = "mz-board-stage" + (now < state.shakeUntil ? " mz-shake" : "");
    return (
      '<div class="mz-root">' +
      MAZE_CSS +
      '<div class="mz-top">' +
      '<div class="mz-brand"><strong>ONE WAY MAZE</strong><span>// RED CHAOS</span></div>' +
      '<div class="mz-status">Status: <span style="color:#ff2d55;">' +
      statusLabel +
      "</span></div></div>" +
      '<div class="mz-hud">' +
      '<div class="mz-hud-item">LEVEL<b>' + state.level + "</b></div>" +
      '<div class="mz-hud-item">CELLS<b>' + state.cols + "×" + state.rows + "</b></div>" +
      '<div class="mz-hud-item">SNAKES<b>' + snakeCount + "</b></div>" +
      '<div class="mz-hud-item red">RED<b>' + redLeft + "</b></div>" +
      '<div class="mz-hud-item">LIVES<b>' + livesHtml + "</b></div>" +
      '<div class="mz-hud-item">STREAK<b>' + state.streak + "</b></div>" +
      '<div class="mz-hud-item green">SCORE<b>' + state.score + "</b></div>" +
      '<div class="mz-hud-item">BEST<b>' + (state.bestLevel || "-") + "</b></div>" +
      "</div>" +
      '<div class="mz-body">' +
      '<div class="mz-board-wrap"><div class="' +
      stageClass +
      '" style="--mz-board-size:' + Math.round(72 + Math.min(28, Math.max(0, state.level - 1) * 2.2)) + '%;--mz-board-ratio:' + (state.cols / Math.max(1, state.rows)).toFixed(3) + ';">' +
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
      (state.toast ? '<div class="mz-toast">' + mazeEsc(state.toast.text) + "</div>" : "") +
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
      (action === "start" || action === "next-level" || action === "restart-level")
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
      mazeStorageSet("portfolio." + MAZE_STORE + ".muted", MazeAudio.muted ? "1" : "0");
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
      return mazeClickCell(tab, Number(payload && payload.r), Number(payload && payload.c), helpers);
    }
    return false;
  }


  // Public API used by index.html
  var api = {
    listGames: function () {
      return [
        {
          id: "tetris",
          name: "Tetris",
          desc: "Classic falling blocks puzzle",
          command: "games play tetris",
        },
        {
          id: "code-sprint",
          name: "Code Sprint",
          desc: "60-second coding typing test with random snippets",
          command: "games play code-sprint",
        },
        {
          id: "minesweeper",
          name: "Minesweeper",
          desc: "Hard 16x16 minefield — clear it as fast as you can",
          command: "games play minesweeper",
        },
        {
          id: "sudoku",
          name: "Sudoku",
          desc: "Medium puzzle — 3 locked hints, 3 misses = game over, combos",
          command: "games play sudoku",
        },
        {
          id: "hitori",
          name: "Hitori",
          desc: "Shade numbers by logic — Easy, Hard, Hell modes",
          command: "games play hitori",
        },
        {
          id: "snake",
          name: "Snake",
          desc: "Classic snake, but chaotic with random jumpscare speed bursts",
          command: "games play snake",
        },
        {
          id: "one-way-maze",
          name: "One Way Maze",
          desc: "Endless dense arrow labyrinth — winding one-way paths, red chaos, no softlocks",
          command: "games play one-way-maze",
        },
        {
          id: "alex-adventure",
          name: "Alex Adventure",
          desc: "Troll platformer // TRAP.EXE // THE EXIT IS A LIE",
          command: "trap",
        },
      ];
    },
    openGame: function (tab, gameId) {
      var id = String(gameId || "").toLowerCase();
      if (id === "tetris") {
        tab.kind = "game";
        tab.gameId = "tetris";
        tab.title = "tetris";
        ensureTetrisState(tab);
        return { ok: true };
      }
      if (
        id === "code-sprint" ||
        id === "codesprint" ||
        id === "syntax-sprint" ||
        id === "syntaxsprint" ||
        id === "sprint" ||
        id === "typing" ||
        id === "code"
      ) {
        tab.kind = "game";
        tab.gameId = "code-sprint";
        tab.title = "code-sprint";
        ensureSprintState(tab);
        return { ok: true };
      }
      if (id === "minesweeper" || id === "mine" || id === "mines") {
        tab.kind = "game";
        tab.gameId = "minesweeper";
        tab.title = "minesweeper";
        ensureMineState(tab);
        return { ok: true };
      }
      if (id === "sudoku" || id === "sudoku-game" || id === "su") {
        tab.kind = "game";
        tab.gameId = "sudoku";
        tab.title = "sudoku";
        ensureSudokuState(tab);
        return { ok: true };
      }
      if (id === "hitori" || id === "hitori-game" || id === "ht") {
        tab.kind = "game";
        tab.gameId = "hitori";
        tab.title = "hitori";
        ensureHitoriState(tab);
        return { ok: true };
      }
      if (id === "snake" || id === "ular" || id === "snk") {
        tab.kind = "game";
        tab.gameId = "snake";
        tab.title = "snake";
        ensureSnakeState(tab);
        return { ok: true };
      }
      if (
        id === "one-way-maze" ||
        id === "onewaymaze" ||
        id === "one_way_maze" ||
        id === "maze" ||
        id === "red-chaos" ||
        id === "redchaos" ||
        id === "arrow" ||
        id === "arrows"
      ) {
        tab.kind = "game";
        tab.gameId = "one-way-maze";
        tab.title = "one-way-maze";
        ensureMazeState(tab);
        return { ok: true };
      }
      if (
        id === "alex-adventure" ||
        id === "alex" ||
        id === "alex-advanture" ||
        id === "alexadventure" ||
        id === "trap" ||
        id === "trap-exe" ||
        id === "trapadventure2" ||
        id === "trap-adventure-2"
      ) {
        if (!window.AlexAdventureGame || typeof window.AlexAdventureGame.ensure !== "function")
          return { ok: false, error: "Alex Adventure engine not loaded." };
        tab.kind = "game";
        tab.gameId = "alex-adventure";
        tab.title = "alex-adventure";
        window.AlexAdventureGame.ensure(tab);
        return { ok: true };
      }
      return { ok: false, error: "Unknown game: " + id };
    },
    render: function (tab) {
      if (!tab)
        return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>Unknown game.</div>";
      if (tab.gameId === "tetris") return renderTetris(tab);
      if (tab.gameId === "code-sprint") return renderSprint(tab);
      if (tab.gameId === "minesweeper") return renderMinesweeper(tab);
      if (tab.gameId === "sudoku") return renderSudoku(tab);
      if (tab.gameId === "hitori") return renderHitori(tab);
      if (tab.gameId === "snake") return renderSnake(tab);
      if (tab.gameId === "one-way-maze") return renderMaze(tab);
      if (tab.gameId === "alex-adventure") {
        if (window.AlexAdventureGame && typeof window.AlexAdventureGame.render === "function")
          return window.AlexAdventureGame.render(tab);
        return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>Alex Adventure engine not loaded.</div>";
      }
      return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>Unknown game.</div>";
    },
    handleInput: function (tab, value, helpers) {
      if (!tab || tab.gameId !== "code-sprint") return false;
      return handleSprintInput(tab, value, helpers);
    },
    updateHud: function (tab) {
      if (!tab) return;
      if (tab.gameId === "code-sprint") updateSprintHud(tab);
      else if (tab.gameId === "minesweeper") updateMineHud(tab);
      else if (tab.gameId === "sudoku") updateSudokuHud(tab);
      else if (tab.gameId === "hitori") updateHitoriHud(tab);
      else if (tab.gameId === "snake") { /* snake renders via tick */ }
      else if (tab.gameId === "one-way-maze") { /* maze rerenders on action */ }
      else if (tab.gameId === "alex-adventure" && window.AlexAdventureGame && typeof window.AlexAdventureGame.updateHud === "function") window.AlexAdventureGame.updateHud(tab);
    },
    handleAction: function (tab, action, helpers, payload) {
      if (!tab) return false;
      if (tab.gameId === "tetris") {
        var rerender = function () {
          if (helpers && typeof helpers.render === "function") helpers.render();
        };
        var handled = doAction(tab, action, rerender);
        if (handled && helpers && typeof helpers.render === "function")
          helpers.render();
        return handled;
      }
      if (tab.gameId === "code-sprint")
        return doSprintAction(tab, action, helpers);
      if (tab.gameId === "minesweeper")
        return doMineAction(tab, action, helpers, payload);
      if (tab.gameId === "sudoku")
        return doSudokuAction(tab, action, helpers, payload);
      if (tab.gameId === "hitori")
        return doHitoriAction(tab, action, helpers, payload);
      if (tab.gameId === "snake")
        return doSnakeAction(tab, action, helpers, payload);
      if (tab.gameId === "one-way-maze")
        return doMazeAction(tab, action, helpers, payload);
      if (tab.gameId === "alex-adventure" && window.AlexAdventureGame && typeof window.AlexAdventureGame.handleAction === "function")
        return window.AlexAdventureGame.handleAction(tab, action, helpers, payload);
      return false;
    },
    handleKey: function (tab, e, helpers) {
      if (!tab) return false;
      if (tab.gameId === "tetris") {
        var key = e.key;
        var lower = String(key).toLowerCase();
        var action = null;
        if (key === "Enter") action = "start";
        else if (lower === "p") action = "pause";
        else if (lower === "q") action = "quit";
        else if (key === "ArrowLeft") action = "left";
        else if (key === "ArrowRight") action = "right";
        else if (key === "ArrowDown") action = "down";
        else if (key === "ArrowUp") action = "rotate";
        else if (key === " " || key === "Spacebar") action = "drop";
        if (!action) return false;
        var handled = api.handleAction(tab, action, helpers);
        if (handled) e.preventDefault();
        return handled;
      }
      if (tab.gameId === "code-sprint") {
        var inInput =
          e.target && e.target.closest && e.target.closest("[data-game-input]");
        if (inInput) return false;
        if (e.key === "Enter") {
          var state = ensureSprintState(tab);
          if (state.status === "ready" || state.status === "finished") {
            e.preventDefault();
            api.handleAction(tab, "start", helpers);
            return true;
          }
        } else if (String(e.key).toLowerCase() === "q") {
          e.preventDefault();
          api.handleAction(tab, "quit", helpers);
          return true;
        }
      }
      if (tab.gameId === "minesweeper") {
        if (e.key === "Enter") {
          var ms = ensureMineState(tab);
          if (
            ms.status === "ready" ||
            ms.status === "won" ||
            ms.status === "lost"
          ) {
            e.preventDefault();
            api.handleAction(tab, "start", helpers);
            return true;
          }
        } else if (String(e.key).toLowerCase() === "f") {
          e.preventDefault();
          api.handleAction(tab, "toggle-flag-mode", helpers);
          return true;
        } else if (String(e.key).toLowerCase() === "q") {
          e.preventDefault();
          api.handleAction(tab, "quit", helpers);
          return true;
        }
      }
      if (tab.gameId === "sudoku") {
        var inTerminalInput =
          e.target &&
          e.target.closest &&
          e.target.closest("[data-pane-input],[data-game-input]");
        if (inTerminalInput) return false;
        var sudokuState = ensureSudokuState(tab);
        if (e.key === "Enter") {
          if (
            sudokuState.status === "ready" ||
            sudokuState.status === "won" ||
            sudokuState.status === "lost"
          ) {
            e.preventDefault();
            api.handleAction(tab, "new-puzzle", helpers);
            return true;
          }
          return false;
        }
        if (sudokuState.status !== "playing") return false;

        var lowerKey = String(e.key).toLowerCase();
        if (/^[1-9]$/.test(e.key)) {
          e.preventDefault();
          api.handleAction(tab, "number", helpers, { n: Number(e.key) });
          return true;
        }
        if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
          e.preventDefault();
          api.handleAction(tab, "erase", helpers);
          return true;
        }
        if (lowerKey === "n") {
          e.preventDefault();
          api.handleAction(tab, "notes", helpers);
          return true;
        }
        if (lowerKey === "h") {
          e.preventDefault();
          api.handleAction(tab, "hint", helpers);
          return true;
        }
        if (
          lowerKey === "u" ||
          ((e.ctrlKey || e.metaKey) && lowerKey === "z")
        ) {
          e.preventDefault();
          api.handleAction(tab, "undo", helpers);
          return true;
        }
        if (lowerKey === "q") {
          e.preventDefault();
          api.handleAction(tab, "quit", helpers);
          return true;
        }
        var arrowDelta = {
          ArrowLeft: [0, -1],
          ArrowRight: [0, 1],
          ArrowUp: [-1, 0],
          ArrowDown: [1, 0],
        }[e.key];
        if (arrowDelta) {
          e.preventDefault();
          moveSudokuSelection(tab, arrowDelta[0], arrowDelta[1], helpers);
          return true;
        }
      }
      if (tab.gameId === "hitori") {
        var inTermH =
          e.target &&
          e.target.closest &&
          e.target.closest("[data-pane-input],[data-game-input]");
        if (inTermH) return false;
        var hs = ensureHitoriState(tab);
        var hk = String(e.key).toLowerCase();
        if (hk === "q") {
          e.preventDefault();
          api.handleAction(tab, "quit", helpers);
          return true;
        }
        if (hk === "n") {
          e.preventDefault();
          api.handleAction(tab, hs.mode ? "new" : "menu", helpers);
          return true;
        }
        if (hk === "h") {
          e.preventDefault();
          api.handleAction(tab, "hint", helpers);
          return true;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (!hs.mode || hs.status === "menu") return true;
          if (hs.status === "won" || hs.status === "lost") api.handleAction(tab, "new", helpers);
          else api.handleAction(tab, "check", helpers);
          return true;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          api.handleAction(tab, "menu", helpers);
          return true;
        }
      }
      if (tab.gameId === "snake") {
        var inTermS =
          e.target &&
          e.target.closest &&
          e.target.closest("[data-pane-input],[data-game-input]");
        if (inTermS) return false;
        var sk = String(e.key).toLowerCase();
        var snakeAction = null;
        if (e.key === "ArrowUp" || sk === "w") snakeAction = "up";
        else if (e.key === "ArrowDown" || sk === "s") snakeAction = "down";
        else if (e.key === "ArrowLeft" || sk === "a") snakeAction = "left";
        else if (e.key === "ArrowRight" || sk === "d") snakeAction = "right";
        else if (sk === "p") snakeAction = "pause";
        else if (sk === "q") snakeAction = "quit";
        else if (e.key === "Enter") snakeAction = "start";
        if (!snakeAction) return false;
        e.preventDefault();
        api.handleAction(tab, snakeAction, helpers);
        return true;
      }
      if (tab.gameId === "one-way-maze") {
        var inTermMaze =
          e.target &&
          e.target.closest &&
          e.target.closest("[data-pane-input],[data-game-input]");
        if (inTermMaze) return false;
        var mk = String(e.key).toLowerCase();
        var mazeState = ensureMazeState(tab);
        if (e.key === "Enter") {
          e.preventDefault();
          if (mazeState.status === "cleared") api.handleAction(tab, "next-level", helpers);
          else if (mazeState.status === "ready" || mazeState.status === "gameover") api.handleAction(tab, "start", helpers);
          return true;
        }
        if (mk === "r" && mazeState.status === "playing") {
          e.preventDefault();
          api.handleAction(tab, "restart-level", helpers);
          return true;
        }
        if (mk === "m") {
          e.preventDefault();
          api.handleAction(tab, "toggle-mute", helpers);
          return true;
        }
        if (mk === "q") {
          e.preventDefault();
          api.handleAction(tab, "quit", helpers);
          return true;
        }
        return false;
      }
      if (tab.gameId === "alex-adventure") {
        if (window.AlexAdventureGame && typeof window.AlexAdventureGame.handleKey === "function")
          return window.AlexAdventureGame.handleKey(tab, e, helpers);
        return false;
      }
      return false;
    },
    disposeTab: function (tab) {
      if (!tab) return;
      if (tab.gameState) stopTick(tab.gameState);
      if (tab.sprintState) stopSprintTick(tab.sprintState);
      if (tab.mineState) stopMineTick(tab.mineState);
      if (tab.sudokuState) stopSudokuTick(tab.sudokuState);
      if (tab.hitoriState) stopHitoriTick(tab.hitoriState);
      if (tab.snakeState) stopSnakeTick(tab.snakeState);
      if (tab.mazeState) {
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
      if (tab.gameId === "alex-adventure" && window.AlexAdventureGame && typeof window.AlexAdventureGame.dispose === "function") window.AlexAdventureGame.dispose(tab);
    },
  };

  window.PortfolioGames = api;
})();
