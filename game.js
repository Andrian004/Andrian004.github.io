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
      return { ok: false, error: "Unknown game: " + id };
    },
    render: function (tab) {
      if (!tab)
        return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>Unknown game.</div>";
      if (tab.gameId === "tetris") return renderTetris(tab);
      if (tab.gameId === "code-sprint") return renderSprint(tab);
      if (tab.gameId === "minesweeper") return renderMinesweeper(tab);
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
      return false;
    },
    disposeTab: function (tab) {
      if (!tab) return;
      if (tab.gameState) stopTick(tab.gameState);
      if (tab.sprintState) stopSprintTick(tab.sprintState);
      if (tab.mineState) stopMineTick(tab.mineState);
    },
  };

  window.PortfolioGames = api;
})();
