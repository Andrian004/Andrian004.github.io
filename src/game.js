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
  // ONE WAY MAZE logic lives in engines/one-way-maze.js (window.OneWayMazeGame).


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
        if (!window.OneWayMazeGame || typeof window.OneWayMazeGame.ensure !== "function")
          return { ok: false, error: "One Way Maze engine not loaded." };
        tab.kind = "game";
        tab.gameId = "one-way-maze";
        tab.title = "one-way-maze";
        window.OneWayMazeGame.ensure(tab);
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
      if (tab.gameId === "one-way-maze") {
        if (window.OneWayMazeGame && typeof window.OneWayMazeGame.render === "function")
          return window.OneWayMazeGame.render(tab);
        return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>One Way Maze engine not loaded.</div>";
      }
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
      if (tab.gameId === "one-way-maze" && window.OneWayMazeGame && typeof window.OneWayMazeGame.handleAction === "function")
        return window.OneWayMazeGame.handleAction(tab, action, helpers, payload);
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
        if (window.OneWayMazeGame && typeof window.OneWayMazeGame.handleKey === "function")
          return window.OneWayMazeGame.handleKey(tab, e, helpers);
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
      if (tab.gameId === "one-way-maze" && window.OneWayMazeGame && typeof window.OneWayMazeGame.dispose === "function") window.OneWayMazeGame.dispose(tab);
      if (tab.gameId === "alex-adventure" && window.AlexAdventureGame && typeof window.AlexAdventureGame.dispose === "function") window.AlexAdventureGame.dispose(tab);
    },
  };

  window.PortfolioGames = api;
})();
