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
      color: "#38f9d7",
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
      color: "#ffd866",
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
      color: "#c792ea",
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
    S: {
      color: "#a6e22e",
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
      color: "#ff6b8a",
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
      color: "#6ea8ff",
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
      color: "#ffb86c",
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

  function loadBestScore() {
    try {
      var v = localStorage.getItem("portfolio.tetris.bestScore");
      var n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (e) {
      return 0;
    }
  }
  function saveBestScore(score) {
    try {
      localStorage.setItem("portfolio.tetris.bestScore", String(score));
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
      bestScore: loadBestScore(),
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
      saveBestScore(state.score);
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
      ];
    },
    openGame: function (tab, gameId) {
      var id = String(gameId || "").toLowerCase();
      if (id !== "tetris") return { ok: false, error: "Unknown game: " + id };
      tab.kind = "game";
      tab.gameId = "tetris";
      tab.title = "tetris";
      ensureTetrisState(tab);
      return { ok: true };
    },
    render: function (tab) {
      if (!tab || tab.gameId !== "tetris")
        return "<div style='padding:16px;color:#ff6b8a;font-family:monospace;'>Unknown game.</div>";
      return renderTetris(tab);
    },
    handleAction: function (tab, action, helpers) {
      if (!tab || tab.gameId !== "tetris") return false;
      var rerender = function () {
        if (helpers && typeof helpers.render === "function") helpers.render();
      };
      var handled = doAction(tab, action, rerender);
      if (handled && helpers && typeof helpers.render === "function")
        helpers.render();
      return handled;
    },
    handleKey: function (tab, e, helpers) {
      if (!tab || tab.gameId !== "tetris") return false;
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

      // Rerender once through the shared action handler.
      var handled = api.handleAction(tab, action, helpers);
      if (handled) e.preventDefault();
      return handled;
    },
    disposeTab: function (tab) {
      if (tab && tab.gameState) stopTick(tab.gameState);
    },
  };

  window.PortfolioGames = api;
})();
