      (function () {
        "use strict";

        // =========================================================================
        // 1. PORTFOLIO DATA & COMMAND REGISTRY
        // =========================================================================
        const PROJECTS = {
          "wowo-cs": {
            name: "wowo-cs",
            title: "Wowo CS",
            tagline:
              "AI customer support platform with real-time knowledge graph search",
            stack: ["TypeScript", "React", "Golang", "Postgres"],
            status: "Live",
            year: "2026",
            files: ["README.md"],
            metrics: null,
            preview: "https://wowocs.web.id",
            description:
              "Wowo CS is a cutting-edge customer support platform that leverages AI and real-time knowledge graph search to provide efficient and accurate responses to customer inquiries. It integrates seamlessly with existing support systems and enhances the overall customer experience.",
          },
          "wowo-docs": {
            name: "wowo-docs",
            title: "Wowo Docs",
            tagline:
              "Keyboard-driven technical documentation engine for engineering teams",
            stack: ["Next.js", "MDX", "Tailwind", "Rust (WASM)", "Algolia"],
            status: "Open Source",
            year: "2026",
            files: ["README.md"],
            metrics: "0.8ms client-side fuzzy search · 100 Lighthouse",
            preview: "https://www.npmjs.com/package/wowo-docs",
            description:
              "Compile-time MDX documentation generator featuring a Rust/WASM search index, interactive API playgrounds, and Vim-style navigation.",
          },
          actient: {
            name: "actient",
            title: "Actient",
            tagline:
              "Connect and run your functions with your favorite AI easier.",
            stack: ["TypeScript"],
            status: "Open Source",
            year: "2025",
            files: ["README.md"],
            metrics: "Lightweight · 100% TypeScript · 100+ Downloads",
            preview: "https://www.npmjs.com/package/actient",
            description:
              "Actient is a lightweight TypeScript library that allows developers to easily connect and run their functions with popular AI models, enabling seamless integration of AI capabilities into applications.",
          },
          "wowo-tab": {
            name: "wowo-tab",
            title: "Dev New Tab",
            tagline:
              "Minimalist terminal-inspired browser startpage for developers",
            stack: ["TypeScript", "SolidJS", "IndexedDB", "CSS Grid"],
            status: "Released",
            year: "2024",
            files: ["README.md"],
            metrics: "10+ users · 12KB gzipped",
            preview: null,
            description:
              "Zero-bloat browser new-tab replacement with custom bang shortcuts, GitHub PR queue, and local Pomodoro daemon.",
          },
          portfolio: {
            name: "portfolio",
            title: "Cyberpunk Zsh Portfolio",
            tagline: "Interactive Arch/Kitty/Zsh terminal emulator portfolio",
            stack: ["HTML5", "Tailwind CSS", "Vanilla JS", "JetBrains Mono"],
            status: "Live",
            year: "2024",
            files: ["README.md"],
            metrics: "100vh/100vw locked · Full Zsh simulator",
            preview: "https://andriaja.vercel.app",
            description:
              "This environment: a multi-tab, split-pane Zsh simulator with inline autosuggestions, Tab completion, Ctrl+R history search, and draggable layouts.",
          },
        };

        const COMMANDS = [
          { name: "help", desc: "List all available portfolio commands" },
          {
            name: "shortcut",
            desc: "List keyboard shortcuts and their actions",
          },
          { name: "about", desc: "Developer bio, philosophy, and focus" },
          { name: "whoami", desc: "Print effective developer identity" },
          { name: "neofetch", desc: "Display Linux system & dev panel" },
          { name: "skills", desc: "Technical stack and proficiency matrix" },
          { name: "projects", desc: "List all featured engineering projects" },
          { name: "projects list", desc: "Tabular list of projects" },
          { name: "projects show", desc: "Inspect project details (<name>)" },
          {
            name: "projects preview",
            desc: "Open project preview in a new tab (<name>)",
          },
          { name: "cat", desc: "Print file contents (<filename>)" },
          { name: "experience", desc: "Work history and engineering roles" },
          { name: "education", desc: "Academic background & certifications" },
          { name: "contact", desc: "Email and availability channels" },
          { name: "social", desc: "GitHub, X, LinkedIn, and blog links" },
          { name: "github", desc: "Recent open-source activity & repos" },
          { name: "clear", desc: "Clear current terminal pane buffer" },
          { name: "history", desc: "Show command history for this tab" },
          { name: "pwd", desc: "Print current working directory" },
          { name: "ls", desc: "List directory contents (<path>)" },
          { name: "cd", desc: "Change directory (paths, projects, ~, ..)" },
          { name: "theme", desc: "Toggle CRT scanlines or accent preset" },
          { name: "split", desc: "Split active pane (vertical | horizontal)" },
          { name: "unsplit", desc: "Close active split pane" },
          { name: "newtab", desc: "Open a new terminal tab" },
          {
            name: "yuki",
            desc: "Open a new terminal tab to chat with Yuki, Alex's assistant",
          },
          {
            name: "meet yuki",
            desc: "Open Yuki's live stream view (character + chat bubbles)",
          },
          { name: "games", desc: "List playable games in the terminal" },
          {
            name: "games play",
            desc: "Play a game (tetris, code-sprint, minesweeper, sudoku, hitori, snake, one-way-maze, alex-adventure)",
          },
          { name: "trap", desc: "Boot ALEX ADVENTURE // TRAP.EXE" },
          { name: "exit", desc: "Close active pane or tab" },
        ];

        const SHORTCUTS = [
          {
            group: "Terminal Input",
            items: [
              { keys: ["Enter"], desc: "Run the current command" },
              {
                keys: ["Tab"],
                desc: "Context-aware completion for commands, paths, folders, and project names",
              },
              {
                keys: ["↑ / ↓"],
                desc: "Cycle completion list or browse command history",
              },
              {
                keys: ["→ / End"],
                desc: "Accept the inline autosuggestion",
              },
              {
                keys: ["Esc"],
                desc: "Dismiss completions or cancel reverse history search",
              },
              {
                keys: ["Ctrl", "R"],
                desc: "Toggle reverse command history search",
              },
            ],
          },
          {
            group: "Tabs & Panes",
            items: [
              {
                keys: ["Ctrl", "Shift", "O"],
                desc: "Open a new terminal tab",
              },
              {
                keys: ["Ctrl", "Shift", "K"],
                desc: "Close the active terminal tab",
              },
              { keys: ["Ctrl", "Tab"], desc: "Switch to the next tab" },
              {
                keys: ["Ctrl", "Shift", "D"],
                desc: "Split the active pane vertically",
              },
              {
                keys: ["Ctrl", "Shift", "E"],
                desc: "Split the active pane horizontally",
              },
              {
                keys: ["Ctrl", "Shift", "Arrow keys"],
                desc: "Focus the previous or next pane",
              },
            ],
          },
        ];

        const DIRS = {
          "~": [
            "projects/",
            "about.md",
            "skills.json",
            "contact.txt",
            ".zshrc",
          ],
          "~/projects": Object.keys(PROJECTS).map((k) => k + "/"),
        };
        Object.keys(PROJECTS).forEach((k) => {
          DIRS[`~/projects/${k}`] = PROJECTS[k].files;
        });

        // =========================================================================
        // 2. APPLICATION STATE (TABS, PANES, HISTORY, SETTINGS)
        // =========================================================================
        let tabCounter = 1;
        let paneCounter = 1;
        let chatMessageCounter = 1;
        let scanlinesEnabled = true;
        let selectedProject = "wowo-cs";
        let selectedTreeFile = null;
        let expandedDirs = new Set(["~", "~/projects"]);

        const state = {
          tabs: [],
          activeTabId: null,
        };

        function createPane(cwd = "~/projects", withWelcome = false) {
          const id = "pane-" + paneCounter++;
          const pane = {
            id,
            title: `zsh · ${cwd}`,
            cwd,
            branch: cwd.startsWith("~/projects") ? "main" : "",
            lines: [],
            input: "",
            historyIndex: -1,
            completions: [],
            completionIndex: -1,
            completionBase: "",
            completionOriginalInput: "",
            searchMode: false,
            searchQuery: "",
          };
          if (withWelcome) {
            pane.lines = getInitialBootLines();
          } else {
            pane.lines = [
              `<div class="text-on-surface-muted text-label-md">Initialized new zsh session in <span class="text-primary">${escapeHtml(cwd)}</span>. Type <button type="button" data-run-cmd="help" class="text-primary underline hover:text-secondary">help</button> for commands.</div>`,
            ];
          }
          return pane;
        }

        function createTab(title) {
          const num = tabCounter++;
          const firstPane = createPane("~/projects", num === 1);
          const tab = {
            id: "tab-" + num,
            num,
            title: title || `${num}: zsh ~`,
            panes: [firstPane],
            // Nested split tree: leaves point at panes, branches hold a direction
            // and two children. Splitting only rewrites the active pane's leaf,
            // so earlier splits keep their layout.
            layout: { type: "leaf", paneId: firstPane.id },
            activePaneId: firstPane.id,
            history: ["neofetch", "projects list", "skills"],
          };
          state.tabs.push(tab);
          state.activeTabId = tab.id;
          return tab;
        }

        function openPreviewTab(project) {
          const tab = createTab(`preview: ${project.name}`);
          tab.kind = "preview";
          tab.previewProject = project.name;
          tab.previewUrl = project.preview;
          tab.panes[0].title = `preview · ${project.name}`;
          return tab;
        }

        function openGameTab(gameId) {
          if (
            !window.PortfolioGames ||
            typeof window.PortfolioGames.openGame !== "function"
          ) {
            return { ok: false, error: "Game engine not loaded." };
          }
          const tab = createTab(`game: ${gameId}`);
          const result = window.PortfolioGames.openGame(tab, gameId);
          if (!result || !result.ok) {
            // rollback tab on failure
            state.tabs = state.tabs.filter((t) => t.id !== tab.id);
            if (state.activeTabId === tab.id && state.tabs.length > 0) {
              state.activeTabId = state.tabs[state.tabs.length - 1].id;
            }
            return result || { ok: false, error: "Failed to open game." };
          }
          tab.panes[0].title = `game · ${tab.gameId || gameId}`;
          return { ok: true, tab };
        }

        const YUKI_GREETING =
          "Hi! I'm Yuki, Alex's personal assistant. Welcome to his little corner of the internet! Curious about Alex? Go ahead, ask me anything. I'll do my best to help!";

        function createChatMessage(role, content, extra = {}) {
          return {
            id: "chat-msg-" + chatMessageCounter++,
            role,
            content,
            ...extra,
          };
        }

        function createChatWelcomeMessages(sessionId) {
          const messages = [
            createChatMessage(
              "system",
              sessionId
                ? `Yuki // Alex’s assistant · session resumed (${sessionId.slice(0, 8)}…). Type a message and press Enter.`
                : "Yuki // Alex assistant · new session. Type a message and press Enter.",
              { welcome: true },
            ),
          ];
          // Only greet when there is no session yet; an existing session already
          // has Yuki's first reply in its persisted conversation history.
          if (!sessionId) {
            messages.push(createChatMessage("bot", YUKI_GREETING));
          }
          return messages;
        }

        function openChatTab() {
          const chatApi = window.PortfolioChatbot;
          const sessionId = chatApi ? chatApi.getSessionId() : null;
          const tab = createTab("yuki: assistant");
          tab.kind = "chat";
          tab.sessionId = sessionId;
          tab.busy = false;
          tab.abortController = null;
          tab.revealCancel = null;
          tab.chatInput = "";
          tab.viewMode = "text";
          tab.liveStartedAt = Date.now();
          tab.messages = createChatWelcomeMessages(sessionId);

          // Restore the previous conversation from the API when a session exists.
          if (
            sessionId &&
            chatApi &&
            typeof chatApi.loadSession === "function"
          ) {
            chatApi.loadSession().then((result) => {
              if (!state.tabs.some((t) => t.id === tab.id)) return;
              tab.sessionId = result.sessionId;
              if (result.messages.length > 0) {
                tab.messages = [
                  ...createChatWelcomeMessages(result.sessionId),
                  ...result.messages.map((m) =>
                    createChatMessage(m.role, m.content),
                  ),
                ];
              } else {
                tab.messages = createChatWelcomeMessages(result.sessionId);
              }
              renderAll();
            });
          }

          return tab;
        }

        function openYukiLiveView() {
          let chatTab = state.tabs.find((t) => t.kind === "chat");
          if (!chatTab) chatTab = openChatTab();
          state.activeTabId = chatTab.id;
          chatTab.viewMode = "live";
          if (!chatTab.liveStartedAt) chatTab.liveStartedAt = Date.now();
          return chatTab;
        }

        function getActiveTab() {
          return (
            state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0]
          );
        }

        function getActivePane() {
          const tab = getActiveTab();
          return (
            tab.panes.find((p) => p.id === tab.activePaneId) || tab.panes[0]
          );
        }

        // =========================================================================
        // 3. HELPERS & INITIAL BOOT CONTENT
        // =========================================================================
        function escapeHtml(str) {
          return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
        }

        function levenshtein(a, b) {
          const m = a.length,
            n = b.length;
          const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
          for (let i = 0; i <= m; i++) dp[i][0] = i;
          for (let j = 0; j <= n; j++) dp[0][j] = j;
          for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
              dp[i][j] =
                a[i - 1] === b[j - 1]
                  ? dp[i - 1][j - 1]
                  : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
            }
          }
          return dp[m][n];
        }

        function getInitialBootLines() {
          const asciiLogo = `<pre class="name-gradient text-primary font-semibold leading-tight text-[8px] sm:text-label-md overflow-hidden boot-line" style="animation-delay: 40ms;">
 █████╗ ██╗     ███████╗██╗  ██╗ █████╗ ███╗   ██╗██████╗ ███████╗██████╗
██╔══██╗██║     ██╔════╝╚██╗██╔╝██╔══██╗████╗  ██║██╔══██╗██╔════╝██╔══██╗
███████║██║     █████╗   ╚███╔╝ ███████║██╔██╗ ██║██║  ██║█████╗  ██████╔╝
██╔══██║██║     ██╔══╝   ██╔██╗ ██╔══██║██║╚██╗██║██║  ██║██╔══╝  ██╔══██╗
██║  ██║███████╗███████╗██╔╝ ██╗██║  ██║██║ ╚████║██████╔╝███████╗██║  ██║
╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═════╝ ╚══════╝╚═╝  ╚═
                  ██████╗ ███████╗██████╗ ████████╗ █████╗ ███╗   ███╗ █████╗ ██╗  ██╗
                  ██╔══██╗██╔════╝██╔══██╗╚══██╔══╝██╔══██╗████╗ ████║██╔══██╗╚██╗██╔╝
                  ██████╔╝█████╗  ██████╔╝   ██║   ███████║██╔████╔██║███████║ ╚███╔╝
                  ██╔═══╝ ██╔══╝  ██╔══██╗   ██║   ██╔══██║██║╚██╔╝██║██╔══██║ ██╔██╗
                  ██║     ███████╗██║  ██║   ██║   ██║  ██║██║ ╚═╝ ██║██║  ██║██╔╝ ██╗
                  ╚═╝     ╚══════╝╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝ </pre>`;

          const welcome = `<div class="boot-line flex flex-col gap-1 mt-1" style="animation-delay: 180ms;">
          <div class="text-on-surface">Welcome to <span class="text-primary font-semibold">alex_tamax@portfolio</span> <span class="text-on-surface-muted italic">(Type <span class="text-primary">help</span> for assistant)</span></div>
          <div class="text-on-surface-muted text-label-md">Full Stack Engineer crafting high-throughput APIs, developer tools, and cyberpunk-grade interfaces.</div>
          <div class="flex flex-wrap items-center gap-2 mt-1 text-label-md">
            <span class="text-on-surface-muted">Quick run:</span>
            <button type="button" data-run-cmd="help" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-primary/40 text-primary hover:bg-primary/15 transition-colors">help</button>
            <button type="button" data-run-cmd="projects" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-secondary/40 text-secondary hover:bg-secondary/15 transition-colors">projects</button>
            <button type="button" data-run-cmd="skills" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-accent/40 text-accent hover:bg-accent/15 transition-colors">skills</button>
            <button type="button" data-run-cmd="experience" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-outline text-on-surface hover:border-primary/40 transition-colors">experience</button>
            <button type="button" data-run-cmd="contact" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-success/40 text-success hover:bg-success/15 transition-colors">contact</button>
          </div>
        </div>`;

          const neofetchCmd = `<div class="boot-line mt-3 text-label-md" style="animation-delay: 340ms;">
          <span class="text-primary">alex_tamax@portfolio</span> <span class="text-secondary">~/projects</span> <span class="text-on-surface-muted">%</span> <span class="text-on-surface">neofetch</span>
        </div>`;

          const neofetchOut = `<div class="boot-line mt-1" style="animation-delay: 500ms;">${renderNeofetchBlock()}</div>`;

          return [asciiLogo, welcome, neofetchCmd, neofetchOut];
        }

        function renderNeofetchBlock() {
          return `<div class="flex flex-col sm:flex-row gap-gutter-lg items-start py-1 text-label-md">
          <pre class="text-primary leading-tight shrink-0">  
         ▄██▄         
         ▀██▀         
   ▄▄████████████▄▄   
  ██▀            ▀██  
  ██   ▀██  ██▀   ██  
  ██              ██  
  ██▄   ▀▀▀▀▀▀   ▄██  
   ▀▀████████████▀▀   
     ▄███▀  ▀███▄     
    ▀▀▀▀      ▀▀▀▀
    </pre>
          <div class="flex flex-col gap-0.5 leading-snug pt-1">
            <div><span class="text-primary font-semibold">alex_tamax</span><span class="text-on-surface-muted">@</span><span class="text-secondary font-semibold">portfolio</span></div>
            <div class="text-on-surface-muted">──────────────────────────</div>
            <div><span class="text-primary w-20 inline-block">OS</span><span class="text-on-surface-muted">:</span> <span class="text-on-surface">Ubuntu Linux x86_64</span></div>
            <div><span class="text-primary w-20 inline-block">HOST</span><span class="text-on-surface-muted">:</span> <span class="text-on-surface">Developer Workstation</span></div>
            <div><span class="text-primary w-20 inline-block">SHELL</span><span class="text-on-surface-muted">:</span> <span class="text-on-surface">zsh 5.9 (omarchy-cyber)</span></div>
            <div><span class="text-primary w-20 inline-block">ROLE</span><span class="text-on-surface-muted">:</span> <span class="text-secondary">Full Stack Developer</span></div>
            <div><span class="text-primary w-20 inline-block">STACK</span><span class="text-on-surface-muted">:</span> <span class="text-on-surface">Go, TypeScript, Next.js, Node.js</span></div>
            <div><span class="text-primary w-20 inline-block">STATUS</span><span class="text-on-surface-muted">:</span> <span class="text-success">Available for projects</span></div>
            <div class="flex items-center gap-1.5 mt-1">
              <span class="w-3 h-3 rounded-xs bg-primary inline-block"></span>
              <span class="w-3 h-3 rounded-xs bg-secondary inline-block"></span>
              <span class="w-3 h-3 rounded-xs bg-accent inline-block"></span>
              <span class="w-3 h-3 rounded-xs bg-success inline-block"></span>
              <span class="w-3 h-3 rounded-xs bg-warning inline-block"></span>
              <span class="w-3 h-3 rounded-xs bg-error inline-block"></span>
            </div>
          </div>
        </div>`;
        }

        // =========================================================================
        // 4. COMMAND INTERPRETER
        // =========================================================================
        function executeCommand(pane, rawCmd) {
          const tab = getActiveTab();
          const trimmed = rawCmd.trim();

          // Echo prompt + command into history buffer
          const branchTag = pane.branch
            ? `─(<span class="text-secondary">${escapeHtml(pane.branch)}</span>)`
            : "";
          const promptEcho = `<div class="mt-2 leading-snug">
          <div class="text-label-md"><span class="text-on-surface-muted">╭─[</span><span class="text-primary">alex_tamax</span><span class="text-on-surface-muted">@</span><span class="text-accent">portfolio</span><span class="text-on-surface-muted">]─[</span><span class="text-primary">${escapeHtml(pane.cwd)}</span><span class="text-on-surface-muted">]</span>${branchTag}</div>
          <div class="text-body-md"><span class="text-on-surface-muted">╰─</span><span class="text-success">❯</span> <span class="text-on-surface">${escapeHtml(trimmed)}</span></div>
        </div>`;
          pane.lines.push(promptEcho);

          if (!trimmed) return;

          // Save to tab history
          if (tab.history[tab.history.length - 1] !== trimmed) {
            tab.history.push(trimmed);
          }
          pane.historyIndex = -1;

          const parts = trimmed.split(/\s+/);
          const cmd = parts[0].toLowerCase();
          const arg1 = parts[1] ? parts[1].toLowerCase() : "";
          const arg2 = parts[2] ? parts[2].toLowerCase() : "";

          let out = "";

          switch (cmd) {
            case "help":
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
              <div class="text-primary font-semibold">Available Zsh Portfolio Commands:</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 mt-1">
                ${COMMANDS.map((c) => `<div><button type="button" data-run-cmd="${escapeHtml(c.name)}" class="text-primary hover:underline w-32 text-left">${escapeHtml(c.name)}</button><span class="text-on-surface-muted">${escapeHtml(c.desc)}</span></div>`).join("")}
              </div>
              <div class="text-on-surface-muted mt-1">Tips: Press <span class="text-primary">Tab</span> to autocomplete, <span class="text-secondary">→</span> to accept autosuggestion, <span class="text-accent">Ctrl+R</span> to search history.</div>
            </div>`;
              break;

            case "shortcut":
              out = `<div class="py-1 flex flex-col gap-3 text-label-md">
              <div class="text-primary font-semibold">Keyboard Shortcuts:</div>
              ${SHORTCUTS.map(
                (section) => `
                <div class="flex flex-col gap-1">
                  <div class="text-secondary font-semibold">${escapeHtml(section.group)}</div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    ${section.items
                      .map(
                        (item) => `
                      <div class="flex items-start gap-2">
                        <span class="shrink-0 w-40 flex flex-wrap items-center gap-1">
                          ${item.keys
                            .map(
                              (key) =>
                                `<kbd class="px-1.5 py-0.5 rounded-xs bg-surface-container border border-outline text-primary font-label text-label-sm whitespace-nowrap">${escapeHtml(key)}</kbd>`,
                            )
                            .join(
                              '<span class="text-outline text-label-sm">+</span>',
                            )}
                        </span>
                        <span class="text-on-surface-muted">${escapeHtml(item.desc)}</span>
                      </div>
                    `,
                      )
                      .join("")}
                  </div>
                </div>
              `,
              ).join("")}
              <div class="text-on-surface-muted text-label-sm">Tip: double-click a tab to rename it, and drag a splitter to resize panes.</div>
            </div>`;
              break;

            case "whoami":
              out = `<div class="text-primary text-body-md">Alexander Pertamax — Full Stack Developer (uid=1000(alex_tamax) gid=1000(wheel) groups=1000(wheel),docker)</div>`;
              break;

            case "about":
              out = `<div class="py-1 flex flex-col gap-1 text-body-md border-l-2 border-primary/50 pl-3">
              <div class="text-primary font-semibold">Alexander Pertamax</div>
              <p class="text-on-surface">Fullstack JavaScript & TypeScript Developer | Passionate about building scalable web applications | Always learn how to write a code correctly.</p>
              <p class="text-on-surface">I build resilient backend systems in Go &amp; Node.js and high-craft interactive interfaces in TypeScript &amp; Next.js.</p>
              <p class="text-on-surface-muted text-label-md">Obsessed with Linux, keyboard-first workflows, sub-50ms APIs, and clean terminal aesthetics.</p>
            </div>`;
              break;

            case "neofetch":
              out = renderNeofetchBlock();
              break;

            case "skills":
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
              <div class="text-secondary font-semibold">Technical Stack Matrix:</div>
              <div><span class="text-primary w-24 inline-block">Languages</span> : TypeScript, Go, Rust, Python, SQL</div>
              <div><span class="text-primary w-24 inline-block">Frontend</span>  : Next.js, React, SolidJS, Tailwind CSS, WebGPU</div>
              <div><span class="text-primary w-24 inline-block">Backend</span>   : gRPC, GraphQL, PostgreSQL, Redis, Kafka</div>
              <div><span class="text-primary w-24 inline-block">Infra</span>     : Arch Linux, Docker, Kubernetes, Terraform, GitHub Actions</div>
            </div>`;
              break;

            case "projects":
              if (arg1 === "show" && arg2) {
                const proj = PROJECTS[arg2];
                if (proj) {
                  selectedProject = arg2;
                  selectedTreeFile = null;
                  expandedDirs.add("~/projects");
                  expandedDirs.add(`~/projects/${arg2}`);
                  renderProjectTree();
                  out = renderProjectDetail(proj);
                } else {
                  out = `<div class="text-error">projects: '${escapeHtml(arg2)}' not found. Run <span class="text-primary">projects list</span> to see available projects.</div>`;
                }
              } else if (arg1 === "preview") {
                if (!arg2) {
                  out = `<div class="text-error">projects preview: missing project name. Usage: <span class="text-primary">projects preview &lt;name&gt;</span></div>`;
                } else {
                  const proj = PROJECTS[arg2];
                  if (!proj) {
                    out = `<div class="text-error">projects: '${escapeHtml(arg2)}' not found. Run <span class="text-primary">projects list</span> to see available projects.</div>`;
                  } else if (!proj.preview) {
                    out = `<div class="text-warning">projects: no live preview available for '${escapeHtml(arg2)}'.</div>`;
                  } else {
                    out = `<div class="text-success text-label-md">Opening live preview for <span class="text-on-surface font-semibold">${escapeHtml(proj.name)}</span> in a new tab…</div>`;
                    openPreviewTab(proj);
                  }
                }
              } else {
                out = `<div class="py-1 flex flex-col gap-1 text-label-md">
                <div class="text-primary font-semibold">~/projects (${Object.keys(PROJECTS).length} repositories)</div>
                ${Object.values(PROJECTS)
                  .map(
                    (p) => `
                  <div class="flex flex-wrap items-baseline gap-2">
                    <button type="button" data-run-cmd="projects show ${p.name}" class="text-secondary font-semibold hover:text-primary hover:underline w-40 text-left">${p.name}/</button>
                    <span class="text-success text-label-sm">[${p.status}]</span>
                    <span class="text-on-surface-muted">${escapeHtml(p.tagline)}</span>
                    ${p.preview ? `<button type="button" data-run-cmd="projects preview ${p.name}" class="text-label-sm text-primary border border-primary/40 rounded-xs px-1.5 hover:bg-primary/10">preview ↗</button>` : ""}
                  </div>
                `,
                  )
                  .join("")}
                <div class="text-on-surface-muted mt-1">Run <span class="text-primary">projects show &lt;name&gt;</span>, <span class="text-primary">projects preview &lt;name&gt;</span>, or click any project in the Explorer pane.</div>
              </div>`;
              }
              break;

            case "cat": {
              const fileArgs = parts.slice(1);
              if (fileArgs.length === 0) {
                out = `<div class="text-error">cat: missing operand</div>`;
                break;
              }
              out = `<div class="flex flex-col gap-2">${fileArgs
                .map((fileArg) => {
                  let resolved = resolveVirtualPath(pane.cwd, fileArg);
                  let file = getVirtualFile(resolved);
                  // Convenience: bare filenames fall back to the home directory
                  // so `cat about.md` works from any project folder.
                  if (!file && !fileArg.includes("/") && pane.cwd !== "~") {
                    const homeResolved = resolveVirtualPath("~", fileArg);
                    const homeFile = getVirtualFile(homeResolved);
                    if (homeFile) {
                      resolved = homeResolved;
                      file = homeFile;
                    }
                  }
                  if (!file) {
                    return `<div class="text-error">cat: ${escapeHtml(fileArg)}: No such file or directory</div>`;
                  }
                  if (file.type === "dir") {
                    return `<div class="text-error">cat: ${escapeHtml(fileArg)}: Is a directory</div>`;
                  }
                  return file.html;
                })
                .join("")}</div>`;
              break;
            }

            case "experience":
              out = `<div class="py-1 flex flex-col gap-2 text-label-md">
              <div class="text-primary font-semibold">Experience:</div>
              <div class="border-l-2 border-secondary/60 pl-3">
                <div class="text-on-surface font-semibold">Backend Developer <span class="text-secondary">@ PT Sellerpintar Digital Asia</span> <span class="text-on-surface-muted">(2025 – Present)</span></div>
                <div class="text-on-surface-muted">Architected and implemented RESTful APIs using Node.js and Go</div>
              </div>
              <div class="border-l-2 border-outline pl-3">
                <div class="text-on-surface font-semibold">Freelancer <span class="text-on-surface-muted">(2024 – 2025)</span></div>
                <div class="text-on-surface-muted">Built custom web applications and optimized existing systems for performance and scalability.</div>
              </div>
              <div class="border-l-2 border-outline pl-3">
                <div class="text-on-surface font-semibold">Volunteer <span class="text-secondary">@ Good Neighbors</span> <span class="text-on-surface-muted">(2024 – 2025)</span></div>
                <div class="text-on-surface-muted">Assisted in organizing community events and provided support to local residents.</div>
              </div>
              <div class="border-l-2 border-outline pl-3">
                <div class="text-on-surface font-semibold">Production Operator <span class="text-secondary">@ Quick Traktor</span> <span class="text-on-surface-muted">(2022 – 2023)</span></div>
                <div class="text-on-surface-muted">Operated and monitored production machinery, ensuring product quality, maintaining workplace cleanliness, and meeting daily production targets while following safety procedures and company standards.</div>
              </div>
            </div>`;
              break;

            case "trap": {
              const openedTrap = openGameTab("alex-adventure");
              if (!openedTrap.ok) {
                out = `<div class="text-error">trap: ${escapeHtml(openedTrap.error || "engine not loaded")}</div>`;
                break;
              }
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
                <pre class="text-error leading-tight text-label-sm">  ████████╗██████╗  █████╗ ██████╗     ███████╗██╗  ██╗███████╗
  ╚══██╔══╝██╔══██╗██╔══██╗██╔══██╗    ██╔════╝╚██╗██╔╝██╔════╝
     ██║   ██████╔╝███████║██████╔╝    █████╗   ╚███╔╝ █████╗
     ██║   ██╔══██╗██╔══██║██╔═══╝     ██╔══╝   ██╔██╗ ██╔══╝
     ██║   ██║  ██║██║  ██║██║         ███████╗██╔╝ ██╗███████╗
     ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝         ╚══════╝╚═╝  ╚═╝╚══════╝</pre>
                <div class="text-primary font-semibold">ALEX ADVENTURE // TRAP.EXE</div>
                <div class="text-on-surface-muted">5 handcrafted sectors · deterministic trolls · one very fake exit.</div>
                <div class="text-warning">THE EXIT IS A LIE.</div>
                <div class="text-success">Booting game panel… press <span class="text-primary">START RUN</span> (or Enter) to begin.</div>
                <div class="text-on-surface-muted mt-1">Controls: <span class="text-primary">← → / A D</span> move · <span class="text-primary">SPACE / W</span> jump · <span class="text-primary">R</span> restart · <span class="text-primary">ESC</span> pause · touch controls on mobile.</div>
              </div>`;
              break;
            }

            case "games": {
              const sub = arg1;
              const gameName = (parts[2] || "").toLowerCase();
              const gamesApi = window.PortfolioGames;
              const available =
                gamesApi && typeof gamesApi.listGames === "function"
                  ? gamesApi.listGames()
                  : [];
              if (!sub || sub === "list") {
                out = `<div class="py-1 flex flex-col gap-1 text-label-md">
                  <div class="text-primary font-semibold">Games (playable in terminal)</div>
                  ${
                    available
                      .map(
                        (g) => `
                    <div class="flex flex-wrap items-baseline gap-2">
                      <button type="button" data-run-cmd="games play ${escapeHtml(g.id)}" class="text-secondary font-semibold hover:text-primary hover:underline w-28 text-left">${escapeHtml(g.name)}</button>
                      <span class="text-on-surface-muted">${escapeHtml(g.desc)}</span>
                      <button type="button" data-run-cmd="games play ${escapeHtml(g.id)}" class="text-label-sm text-primary border border-primary/40 rounded-xs px-1.5 hover:bg-primary/10">play</button>
                    </div>
                  `,
                      )
                      .join("") ||
                    `<div class="text-warning">No games available (game engine not loaded).</div>`
                  }
                  <div class="text-on-surface-muted mt-1">Run <span class="text-primary">games play &lt;name&gt;</span> or click a game to open it in a new tab.</div>
                </div>`;
                break;
              }
              if (sub === "play") {
                if (!gameName) {
                  out = `<div class="text-error">games play: missing game name. Usage: <span class="text-primary">games play tetris</span>, <span class="text-primary">games play code-sprint</span>, <span class="text-primary">games play minesweeper</span>, <span class="text-primary">games play sudoku</span>, <span class="text-primary">games play hitori</span>, <span class="text-primary">games play snake</span>, <span class="text-primary">games play one-way-maze</span>, or <span class="text-primary">games play alex-adventure</span></div>`;
                  break;
                }
                const opened = openGameTab(gameName);
                if (!opened.ok) {
                  out = `<div class="text-error">games: '${escapeHtml(gameName)}' not found. Run <span class="text-primary">games</span> to see available games.</div>`;
                } else {
                  const canonicalId =
                    (opened.tab && opened.tab.gameId) || gameName;
                  const openedGame =
                    window.PortfolioGames &&
                    typeof window.PortfolioGames.listGames === "function"
                      ? window.PortfolioGames.listGames().find(
                          (g) => g.id === canonicalId,
                        )
                      : null;
                  const label = openedGame ? openedGame.name : canonicalId;
                  const hint =
                    canonicalId === "code-sprint"
                      ? "Type the code in the panel to play."
                      : canonicalId === "minesweeper"
                        ? "Click to reveal, right-click to flag."
                        : canonicalId === "sudoku"
                          ? "Click a cell, then use the pad or 1-9 keys. 3 misses ends the run."
                          : canonicalId === "hitori"
                            ? "Pick a mode, then shade duplicates. Click cycles, right-click shades."
                            : canonicalId === "snake"
                              ? "Arrow/WASD to move. Jangan kaget ya."
                              : canonicalId === "one-way-maze"
                                ? "Click free snake-arrows (body is fine). Red ones trigger chaos. 3 lives."
                                : canonicalId === "alex-adventure"
                                  ? "The exit is a lie. WASD/arrows + space. ESC pauses."
                                  : "Use keyboard to play.";
                  out = `<div class="text-success text-label-md">Opening <span class="text-on-surface font-semibold">${escapeHtml(label)}</span> in a new tab… ${hint}</div>`;
                }
                break;
              }
              out = `<div class="text-error">games: unknown subcommand '${escapeHtml(sub)}'. Try <span class="text-primary">games</span> or <span class="text-primary">games play hitori</span>.</div>`;
              break;
            }

            case "education":
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
                    <div class="text-primary font-semibold">Education &amp; Certifications:</div>
                    <div><span class="text-secondary">SMK N 1 Nanggulan</span> — Industrial Electronics (2019 – 2022)</div>
                    <div><span class="text-secondary">1000 Startup Academy</span> — Progressive Web App (2023)</div>
                  </div>`;
              break;

            case "contact":
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
              <div class="text-success font-semibold">● Available for select freelance &amp; full-time roles</div>
              <div><span class="text-primary w-20 inline-block">Email</span>   : <span class="text-on-surface">barbarcode6@gmail.com</span></div>
              <div><span class="text-primary w-20 inline-block">LinkedIn</span> : <span class="text-on-surface">linkedin.com/in/andri-adhi-nugroho-44934a285</span></div>
              <div><span class="text-primary w-20 inline-block">GitHub</span>   : <span class="text-on-surface">github.com/Andrian004</span></div>
              <div><span class="text-primary w-20 inline-block">PGP</span>     : <span class="text-on-surface-muted">0x7F3A 91C2 E40B 881D</span></div>
              <div><span class="text-primary w-20 inline-block">TZ</span>      : <span class="text-on-surface">Asia/Jakarta (UTC+7)</span></div>
            </div>`;
              break;

            case "social":
            case "github": {
              const profile = githubActivity && githubActivity.profile;
              const repos = githubActivity && githubActivity.repos;
              const githubStat =
                githubActivity && typeof githubActivity.commits === "number"
                  ? `<span class="text-success">(${githubActivity.commits.toLocaleString()}${githubActivity.capped ? "+" : ""} public commits / 1y)</span>`
                  : githubActivityError
                    ? `<span class="text-warning">(activity unavailable)</span>`
                    : `<span class="text-on-surface-muted">(loading public activity…)</span>`;
              const topLang =
                repos && repos.topLanguages && repos.topLanguages.length
                  ? repos.topLanguages
                      .map(([name]) => escapeHtml(name))
                      .join(" / ")
                  : "";
              out = `<div class="py-1 flex flex-col gap-1 text-label-md">
              <div class="text-secondary font-semibold">Profiles &amp; Links:</div>
              <div><span class="text-primary w-20 inline-block">GitHub</span>  : <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" rel="noopener noreferrer" class="text-on-surface underline hover:text-primary">github.com/${GITHUB_USERNAME}</a> ${githubStat}</div>
              ${profile ? `<div><span class="text-primary w-20 inline-block">Public</span>  : <span class="text-on-surface">${profile.publicRepos} repos · ${profile.followers} followers · ${profile.following} following</span></div>` : ""}
              ${repos ? `<div><span class="text-primary w-20 inline-block">Stars</span>   : <span class="text-on-surface">${repos.totalStars} stars · ${repos.totalForks} forks${topLang ? ` · ${topLang}` : ""}</span></div>` : ""}
              ${profile ? `<div><span class="text-primary w-20 inline-block">Timeline</span> : <span class="text-on-surface">joined ${formatGithubDate(profile.createdAt)}${repos && repos.lastPush ? ` · last push ${formatGithubDate(repos.lastPush)}` : ""}</span></div>` : ""}
              <div><span class="text-primary w-20 inline-block">Youtube</span> : <span class="text-on-surface">youtube.com/@BarBarPreneur</span></div>
              <div><span class="text-primary w-20 inline-block">LinkedIn</span> : <span class="text-on-surface">linkedin.com/in/andri-adhi-nugroho-44934a285</span></div>
            </div>`;
              break;
            }

            case "clear":
              pane.lines = [];
              return;

            case "history":
              out = `<div class="py-1 flex flex-col gap-0.5 text-label-md tabular-nums">
              ${tab.history.map((h, i) => `<div><span class="text-on-surface-muted w-8 inline-block text-right pr-2">${i + 1}</span><span class="text-on-surface">${escapeHtml(h)}</span></div>`).join("")}
            </div>`;
              break;

            case "pwd":
              out = `<div class="text-primary text-body-md">/home/alex_tamax${pane.cwd.slice(1)}</div>`;
              break;

            case "ls": {
              const target = parts[1] || ".";
              const resolved = resolveVirtualPath(pane.cwd, target);
              const entry = getVirtualFile(resolved);
              if (!entry) {
                out = `<div class="text-error">ls: ${escapeHtml(target)}: No such file or directory</div>`;
                break;
              }
              if (entry.type === "file") {
                out = `<div class="py-1 text-label-md text-on-surface">${escapeHtml(target)}</div>`;
                break;
              }
              const entries = DIRS[resolved] || [];
              out = `<div class="flex flex-wrap gap-x-4 gap-y-1 py-1 text-label-md">
              ${entries
                .map((e) =>
                  e.endsWith("/")
                    ? `<span class="text-primary font-semibold">${escapeHtml(e)}</span>`
                    : `<span class="text-on-surface">${escapeHtml(e)}</span>`,
                )
                .join("")}
            </div>`;
              break;
            }

            case "cd": {
              const target = parts[1] || "~";
              const bare = target.replace(/\/+$/, "");
              let nextCwd;
              if (bare === "projects") {
                nextCwd = "~/projects";
              } else if (PROJECTS[bare] && !target.includes("/")) {
                nextCwd = `~/projects/${bare}`;
              } else {
                nextCwd = resolveVirtualPath(pane.cwd, target);
              }
              if (nextCwd !== "~" && !DIRS[nextCwd]) {
                out = `<div class="text-error">cd: no such file or directory: ${escapeHtml(target)}</div>`;
                break;
              }
              pane.cwd = nextCwd;
              pane.branch = nextCwd.startsWith("~/projects") ? "main" : "";
              pane.title = `zsh · ${nextCwd}`;
              expandedDirs.add(nextCwd);

              const projectMatch = nextCwd.match(/^~\/projects\/([^/]+)$/);
              if (projectMatch && PROJECTS[projectMatch[1]]) {
                selectedProject = projectMatch[1];
                selectedTreeFile = null;
                expandedDirs.add("~/projects");
                expandedDirs.add(nextCwd);
                renderProjectTree();
              }
              break;
            }

            case "theme":
              toggleScanlines();
              out = `<div class="text-accent text-label-md">CRT scanline overlay: <span class="text-on-surface font-semibold">${scanlinesEnabled ? "ENABLED" : "DISABLED"}</span></div>`;
              break;

            case "split":
              splitActivePane(
                arg1 === "horizontal" || arg1 === "h"
                  ? "horizontal"
                  : "vertical",
              );
              out = `<div class="text-secondary text-label-md">Split pane created (${arg1 === "horizontal" || arg1 === "h" ? "horizontal" : "vertical"}).</div>`;
              break;

            case "unsplit":
            case "exit":
              if (tab.panes.length > 1) {
                closePane(pane.id);
                return;
              } else if (state.tabs.length > 1 && cmd === "exit") {
                closeTab(tab.id);
                return;
              } else {
                out = `<div class="text-warning text-label-md">Cannot close the last remaining session.</div>`;
              }
              break;

            case "newtab":
              createTab();
              renderAll();
              return;

            case "yuki": {
              openChatTab();
              out = `<div class="text-success text-label-md">Opening <span class="text-on-surface font-semibold">Yuki</span>, Alex's assistant, in a new terminal tab…</div>`;
              break;
            }

            case "meet": {
              if (arg1 === "yuki") {
                openYukiLiveView();
                out = `<div class="text-success text-label-md">Opening <span class="text-on-surface font-semibold">Yuki</span> live stream…</div>`;
              } else {
                out = `<div class="text-error">zsh: usage: <span class="text-primary">meet yuki</span></div>`;
              }
              break;
            }

            default: {
              // Unknown command with Levenshtein suggestion
              let best = null;
              let bestDist = Infinity;
              COMMANDS.forEach((c) => {
                const base = c.name.split(" ")[0];
                const d = levenshtein(cmd, base);
                if (d < bestDist) {
                  bestDist = d;
                  best = base;
                }
              });
              const suggestion =
                best && bestDist <= 3
                  ? `<div class="mt-1 text-on-surface-muted">Did you mean <button type="button" data-run-cmd="${escapeHtml(best)}" class="text-primary underline hover:text-secondary">'${escapeHtml(best)}'</button>?</div>`
                  : "";
              out = `<div class="py-1 text-label-md">
              <div class="text-error">zsh: command not found: ${escapeHtml(cmd)}</div>
              ${suggestion}
            </div>`;
            }
          }

          if (out) pane.lines.push(out);
        }

        function renderProjectDetail(proj) {
          return `<div class="my-1 p-gutter-md bg-surface-container border border-secondary/40 rounded-sm flex flex-col gap-1.5 text-label-md">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="text-primary font-semibold text-title-sm">${escapeHtml(proj.title)}</span>
            <span class="px-1.5 py-0.5 rounded-xs bg-success/15 text-success border border-success/30 text-label-sm">${escapeHtml(proj.status)} · ${proj.year}</span>
          </div>
          <div class="text-on-surface">${escapeHtml(proj.description)}</div>
          <div class="flex flex-wrap gap-1.5 mt-0.5">
            ${proj.stack.map((s) => `<span class="px-1.5 py-0.5 rounded-xs bg-surface border border-outline text-secondary text-label-sm">${escapeHtml(s)}</span>`).join("")}
          </div>
          <div class="text-on-surface-muted text-label-sm mt-0.5">Metrics: <span class="text-accent">${escapeHtml(proj.metrics)}</span></div>
        </div>`;
        }

        // =========================================================================
        // 4b. VIRTUAL FILESYSTEM CONTENT (for `cat <filename>`)
        // =========================================================================
        function renderFileFrame(path, bodyHtml) {
          return `<div class="py-1 flex flex-col gap-1.5">
            <div class="flex items-center gap-2 text-label-sm text-on-surface-muted">
              <span class="text-primary font-semibold">${escapeHtml(path)}</span>
              <span class="text-outline">·</span>
              <span>read-only</span>
            </div>
            ${bodyHtml}
          </div>`;
        }

        function renderPlainFile(path, text) {
          return renderFileFrame(
            path,
            `<pre class="p-gutter-sm bg-surface-container border border-outline/70 rounded-sm overflow-x-auto text-label-md text-on-surface font-body whitespace-pre-wrap break-words">${escapeHtml(text)}</pre>`,
          );
        }

        function renderAboutFile() {
          return renderFileFrame(
            "~/about.md",
            `<div class="flex flex-col gap-1.5 border-l-2 border-primary/50 pl-3 text-label-md">
              <div class="text-primary font-semibold text-title-sm"># Alexander Pertamax</div>
              <div class="text-secondary">Full Stack Developer</div>
              <p class="text-on-surface">I build resilient backend systems in Go &amp; Node.js and high-craft interactive interfaces in TypeScript &amp; Next.js.</p>
              <div class="text-primary mt-1">## Focus</div>
              <ul class="list-disc list-inside text-on-surface-muted flex flex-col gap-0.5">
                <li>Distributed systems, gRPC pipelines, and real-time data infrastructure</li>
                <li>Keyboard-first developer tooling and terminal-centric workflows</li>
                <li>Sub-50ms APIs, clean architecture, and pragmatic observability</li>
              </ul>
              <div class="text-primary mt-1">## Currently</div>
              <p class="text-on-surface-muted">Obsessed with Arch Linux, Neovim, Rust, and clean terminal aesthetics. Open to select freelance &amp; full-time roles.</p>
            </div>`,
          );
        }

        function renderSkillsFile() {
          const skills = {
            languages: ["TypeScript", "Go"],
            frontend: ["Next.js", "React", "SolidJS", "Tailwind CSS"],
            backend: ["PostgreSQL", "Redis", "Postgres"],
            infrastructure: ["Docker", "GitHub Actions", "Nginx"],
          };
          return renderPlainFile(
            "~/skills.json",
            JSON.stringify(skills, null, 2),
          );
        }

        function renderContactFile() {
          return renderPlainFile(
            "~/contact.txt",
            [
              "Email    : barbarcode6@gmail.com",
              "LinkedIn : linkedin.com/in/andri-adhi-nugroho-44934a285",
              "GitHub   : github.com/Andrian004",
              "Timezone : Asia/Jakarta (UTC+7)",
              "Status   : Available for select freelance & full-time roles",
            ].join("\n"),
          );
        }

        function renderZshrcFile() {
          return renderPlainFile(
            "~/.zshrc",
            [
              "# ~/.zshrc — terminal-first workflow",
              "export EDITOR=nvim",
              "export BROWSER=firefox",
              "export LANG=en_US.UTF-8",
              "",
              "alias ll='ls -lah'",
              "alias gs='git status -sb'",
              "alias gd='git diff'",
              "alias k='kubectl'",
              "alias dc='docker compose'",
              "",
              'eval "$(starship init zsh)"',
              "zstyle ':completion:*' menu select",
            ].join("\n"),
          );
        }

        function renderReadmeFile(project) {
          const previewHtml = project.preview
            ? `<div class="flex flex-wrap items-center gap-2">
                <span class="text-on-surface-muted">## Preview</span>
                <button type="button" data-run-cmd="projects preview ${escapeHtml(project.name)}" class="text-primary underline hover:text-secondary break-all text-left">${escapeHtml(project.preview)}</button>
              </div>`
            : `<div class="text-on-surface-muted">## Preview<br />No live preview available for this project.</div>`;

          return renderFileFrame(
            `~/projects/${project.name}/README.md`,
            `<div class="flex flex-col gap-2 text-label-md">
              <div class="text-primary font-semibold text-title-sm"># ${escapeHtml(project.title)}</div>
              <div class="text-secondary">${escapeHtml(project.tagline)}</div>
              <p class="text-on-surface">${escapeHtml(project.description)}</p>
              <div class="flex flex-wrap gap-1.5">
                ${project.stack.map((s) => `<span class="px-1.5 py-0.5 rounded-xs bg-surface-container border border-outline text-secondary text-label-sm">${escapeHtml(s)}</span>`).join("")}
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-label-md">
                <div><span class="text-on-surface-muted">Status</span> : <span class="text-success">${escapeHtml(project.status)}</span></div>
                <div><span class="text-on-surface-muted">Year</span>   : <span class="text-on-surface">${escapeHtml(project.year)}</span></div>
                <div class="sm:col-span-2"><span class="text-on-surface-muted">Metrics</span>: <span class="text-accent">${escapeHtml(project.metrics || "n/a")}</span></div>
              </div>
              ${previewHtml}
            </div>`,
          );
        }

        function resolveVirtualPath(cwd, target) {
          let path = target;
          if (
            path === "/home/alex_tamax" ||
            path.startsWith("/home/alex_tamax/")
          ) {
            path = "~" + path.slice("/home/alex_tamax".length);
          } else if (path !== "~" && !path.startsWith("~/")) {
            path = cwd === "~" ? `~/${path}` : `${cwd}/${path}`;
          } else if (path === "~") {
            path = "~";
          }

          const segments = path.replace(/^~\/?/, "").split("/");
          const normalized = [];
          segments.forEach((segment) => {
            if (!segment || segment === ".") return;
            if (segment === "..") normalized.pop();
            else normalized.push(segment);
          });
          return "~" + (normalized.length ? "/" + normalized.join("/") : "");
        }

        function getVirtualFile(path) {
          if (!path) return null;
          if (path === "~" || DIRS[path]) return { type: "dir" };

          switch (path) {
            case "~/about.md":
              return { type: "file", html: renderAboutFile() };
            case "~/skills.json":
              return { type: "file", html: renderSkillsFile() };
            case "~/contact.txt":
              return { type: "file", html: renderContactFile() };
            case "~/.zshrc":
              return { type: "file", html: renderZshrcFile() };
            default:
              break;
          }

          const projectFile = path.match(/^~\/projects\/([^/]+)\/README\.md$/);
          if (projectFile && PROJECTS[projectFile[1]]) {
            return {
              type: "file",
              html: renderReadmeFile(PROJECTS[projectFile[1]]),
            };
          }

          return null;
        }

        // =========================================================================
        // 5. RENDERING: TABS, PANES, EXPLORER, GITHUB GRID, STATUS BAR
        // =========================================================================
        function renderTabs() {
          const tabBar = document.getElementById("tab-bar");
          tabBar.innerHTML = state.tabs
            .map((tab) => {
              const isActive = tab.id === state.activeTabId;
              return `<div
            role="tab"
            aria-selected="${isActive}"
            data-tab-id="${tab.id}"
            class="group inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-xs cursor-pointer shrink-0 transition-colors duration-state-change ${
              isActive
                ? "bg-surface border-b-2 border-primary text-on-surface"
                : "bg-surface text-on-surface-muted hover:text-on-surface hover:bg-surface-container-high"
            }"
          >
            <span class="w-1.5 h-1.5 rounded-full ${isActive ? "bg-success" : "bg-on-surface-muted/50"}" aria-hidden="true"></span>
            <span class="tab-title font-label text-label-md whitespace-nowrap" title="Double-click to rename">${escapeHtml(tab.title)}</span>
            ${state.tabs.length > 1 ? `<button type="button" data-close-tab="${tab.id}" aria-label="Close tab" class="ml-1 text-on-surface-muted hover:text-error opacity-70 group-hover:opacity-100 text-[13px] leading-none">×</button>` : ""}
          </div>`;
            })
            .join("");
        }

        // --- Nested split-layout helpers ---
        function findLeafNode(node, paneId) {
          if (!node) return null;
          if (node.type === "leaf") {
            return node.paneId === paneId ? node : null;
          }
          for (const child of node.children) {
            const found = findLeafNode(child, paneId);
            if (found) return found;
          }
          return null;
        }

        function removePaneFromLayout(node, paneId) {
          if (!node || node.type === "leaf") return node;
          const children = node.children
            .map((child) => removePaneFromLayout(child, paneId))
            .filter(
              (child) =>
                child && !(child.type === "leaf" && child.paneId === paneId),
            );
          if (children.length === 0) return null;
          if (children.length === 1) return children[0];
          return { ...node, children };
        }

        function renderPaneMarkup(pane, tab) {
          const idx = tab.panes.findIndex((p) => p.id === pane.id);
          const isActive = pane.id === tab.activePaneId;
          const suggestion = getAutosuggestion(pane.input, pane.cwd);
          const branchHtml = pane.branch
            ? `─(<span class="text-secondary">${escapeHtml(pane.branch)}</span>)`
            : "";

          return `<div
            data-pane-id="${pane.id}"
            class="flex-1 min-w-0 min-h-0 flex flex-col bg-surface border rounded-sm overflow-hidden transition-colors duration-pane-transition ${
              isActive ? "pane-active" : "pane-inactive"
            }"
          >
            <!-- Pane Header -->
            <div class="flex items-center justify-between px-gutter-md py-gutter-xs bg-surface-container border-b border-outline shrink-0">
              <div class="flex items-center gap-gutter-xs min-w-0">
                <span class="w-1.5 h-1.5 rounded-full ${isActive ? "bg-primary" : "bg-on-surface-muted/40"}" aria-hidden="true"></span>
                <span class="font-label text-label-sm ${isActive ? "text-primary font-semibold" : "text-on-surface-muted"} truncate">tty${idx + 1} · ${escapeHtml(pane.title)}</span>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                ${tab.panes.length > 1 ? `<button type="button" data-close-pane="${pane.id}" title="Close pane" aria-label="Close pane" class="px-1 text-label-sm text-on-surface-muted hover:text-error">×</button>` : ""}
              </div>
            </div>

            <!-- Scrollable Terminal Buffer -->
            <div class="pane-scroll flex-1 min-h-0 overflow-y-auto term-scroll p-gutter-md flex flex-col gap-1 select-text">
              ${pane.lines.join("")}

              <!-- Reverse Search Bar (Ctrl+R) -->
              ${
                pane.searchMode
                  ? `
                <div class="mt-2 px-2 py-1 bg-surface-container-high border border-secondary/50 rounded-xs text-label-md flex items-center gap-2">
                  <span class="text-secondary">(bck-i-search)</span>
                  <span class="text-primary">\`${escapeHtml(pane.searchQuery)}\`:</span>
                  <span class="text-on-surface">${escapeHtml(findHistoryMatch(tab, pane.searchQuery) || "")}</span>
                  <span class="text-on-surface-muted text-label-sm ml-auto">Enter to run · Esc to cancel</span>
                </div>
              `
                  : ""
              }

              <!-- Active Zsh Prompt -->
              <div class="relative mt-2">
                <div class="text-label-md leading-snug"><span class="text-on-surface-muted">╭─[</span><span class="text-primary">alex_tamax</span><span class="text-on-surface-muted">@</span><span class="text-accent">portfolio</span><span class="text-on-surface-muted">]─[</span><span class="text-primary">${escapeHtml(pane.cwd)}</span><span class="text-on-surface-muted">]</span>${branchHtml}</div>
                <div class="flex items-center text-body-md leading-snug mt-0.5">
                  <span class="text-on-surface-muted shrink-0">╰─</span><span class="text-success shrink-0 mr-2">❯</span>
                  <div class="relative flex-1 min-w-0 flex items-center min-h-5">
                    <!-- Ghost Autosuggestion Layer -->
                    <div class="pointer-events-none whitespace-pre font-body text-body-md flex items-center" aria-hidden="true">
                      <span class="invisible">${escapeHtml(pane.input)}</span><span class="text-on-surface-muted/60">${escapeHtml(suggestion)}</span>
                    </div>
                    <!-- Actual Input -->
                    <input
                      type="text"
                      data-pane-input="${pane.id}"
                      value="${escapeHtml(pane.input)}"
                      autocomplete="off"
                      autocapitalize="off"
                      spellcheck="false"
                      aria-label="Zsh command input"
                      class="absolute inset-0 w-full bg-transparent border-0 p-0 m-0 text-on-surface font-body text-body-md leading-5 focus:ring-0 focus:outline-none caret-primary"
                    />
                  </div>
                </div>

                <!-- Tab Completion Dropdown -->
                ${
                  pane.completions.length > 0
                    ? `
                  <ul role="menu" class="animate-dropdown mt-1.5 w-80 max-w-full max-h-56 overflow-y-auto overscroll-contain bg-surface-container-high/95 backdrop-blur-md border border-secondary/50 rounded-sm py-1 shadow-xl z-30">
                    ${pane.completions
                      .map(
                        (item, cIdx) => `
                      <li
                        role="menuitem"
                        data-completion-idx="${cIdx}"
                        class="flex items-center justify-between px-3 py-1 cursor-pointer text-label-md ${
                          cIdx === pane.completionIndex
                            ? "bg-primary/20 border-l-2 border-primary text-primary"
                            : "text-on-surface hover:bg-surface-container"
                        }"
                      >
                        <span class="font-semibold ${item.isDir ? "text-primary" : ""}">${escapeHtml(item.label)}</span>
                        <span class="text-label-sm ${cIdx === pane.completionIndex ? "text-on-surface" : "text-on-surface-muted"} truncate ml-2">${escapeHtml(item.desc)}</span>
                      </li>
                    `,
                      )
                      .join("")}
                  </ul>
                `
                    : ""
                }
              </div>
            </div>
          </div>`;
        }

        function buildLayoutHtml(node, tab) {
          if (!node) return "";
          if (node.type === "leaf") {
            const pane = tab.panes.find((p) => p.id === node.paneId);
            return pane ? renderPaneMarkup(pane, tab) : "";
          }
          const dirClass = node.dir === "vertical" ? "flex-row" : "flex-col";
          return `<div class="flex-1 min-w-0 min-h-0 flex ${dirClass} gap-gutter-xs">${node.children
            .map((child) => buildLayoutHtml(child, tab))
            .join("")}</div>`;
        }

        function renderPreviewTab(tab) {
          const project = PROJECTS[tab.previewProject] || {};
          const title = project.title || tab.previewProject;
          return `<div class="flex-1 min-w-0 min-h-0 flex flex-col bg-surface border border-outline rounded-sm overflow-hidden">
            <div class="flex items-center gap-2 px-gutter-md py-gutter-xs bg-surface-container border-b border-outline shrink-0 min-w-0">
              <span class="flex items-center gap-1 shrink-0" aria-hidden="true">
                <span class="w-2 h-2 rounded-full bg-error/70"></span>
                <span class="w-2 h-2 rounded-full bg-warning/70"></span>
                <span class="w-2 h-2 rounded-full bg-success/70"></span>
              </span>
              <span class="font-label text-label-sm text-on-surface truncate">${escapeHtml(title)}</span>
              <span class="text-outline shrink-0">·</span>
              <span class="text-on-surface-muted text-label-sm truncate hidden sm:inline">${escapeHtml(tab.previewUrl)}</span>
              <a href="${escapeHtml(tab.previewUrl)}" target="_blank" rel="noopener noreferrer" class="ml-auto shrink-0 text-label-sm text-primary border border-primary/40 rounded-xs px-2 py-0.5 hover:bg-primary/10">open ↗</a>
            </div>
            <div class="flex-1 min-h-0 relative bg-white">
              <iframe
                src="${escapeHtml(tab.previewUrl)}"
                title="${escapeHtml(title)} live preview"
                class="absolute inset-0 w-full h-full border-0"
                loading="eager"
                referrerpolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                allowfullscreen
              ></iframe>
            </div>
            <div class="px-gutter-md py-1 bg-surface-container border-t border-outline text-on-surface-muted text-label-sm shrink-0 truncate">
              Live preview · if the site blocks framing, use <a href="${escapeHtml(tab.previewUrl)}" target="_blank" rel="noopener noreferrer" class="text-primary underline">open ↗</a>
            </div>
          </div>`;
        }

        function renderGameTab(tab) {
          const gameName = tab.gameId || "game";
          const content =
            window.PortfolioGames &&
            typeof window.PortfolioGames.render === "function"
              ? window.PortfolioGames.render(tab)
              : `<div style="padding:16px;color:#ff6b8a;font-family:monospace;">Game engine not loaded.</div>`;
          const gameHint =
            gameName === "minesweeper"
              ? "click to reveal · right-click to flag"
              : gameName === "code-sprint"
                ? "type to play · 60s"
                : gameName === "sudoku"
                  ? "1-9 to fill · H for hint"
                  : gameName === "hitori"
                    ? "click to mark · right-click shade · Enter check"
                    : gameName === "snake"
                      ? "arrow/WASD · klik panah · P pause"
                      : gameName === "one-way-maze"
                        ? "click a free path · tails block · red = chaos"
                        : gameName === "alex-adventure"
                          ? "arrow/WASD · space jump · R restart · ESC pause"
                          : "keyboard controls active";
          return `<div class="flex-1 min-w-0 min-h-0 flex flex-col bg-surface border border-outline rounded-sm overflow-hidden" data-game-root="${escapeHtml(gameName)}" tabindex="0" style="outline:none;">
            <div class="flex items-center gap-2 px-gutter-md py-gutter-xs bg-surface-container border-b border-outline shrink-0 min-w-0">
              <span class="flex items-center gap-1 shrink-0" aria-hidden="true">
                <span class="w-2 h-2 rounded-full bg-error/70"></span>
                <span class="w-2 h-2 rounded-full bg-warning/70"></span>
                <span class="w-2 h-2 rounded-full bg-success/70"></span>
              </span>
              <span class="font-label text-label-sm text-primary font-semibold truncate">game</span>
              <span class="text-outline shrink-0">·</span>
              <span class="text-on-surface-muted text-label-sm truncate">${escapeHtml(gameName)}</span>
              <span class="ml-auto shrink-0 text-label-sm text-on-surface-muted">${escapeHtml(gameHint)}</span>
            </div>
            <div class="flex-1 min-h-0 relative overflow-hidden">
              ${content}
            </div>
          </div>`;
        }

        // --- Yuki Assistant Tab ---
        function formatChatText(text) {
          // Escape first, then add safe inline terminal-style emphasis.
          return escapeHtml(text)
            .replace(/`([^`]+)`/g, '<span class="text-primary">`$1`</span>')
            .replace(
              /\*([^*]+)\*/g,
              '<span class="text-on-surface font-semibold">*$1*</span>',
            );
        }

        function renderChatMessages(tab) {
          const rows = tab.messages.map((msg) => {
            if (msg.role === "system") {
              return `<div class="py-1 text-label-md text-on-surface-muted border-b border-outline/60 pb-2">
                <div class="text-accent font-semibold">YUKI // ALEX'S ASSISTANT</div>
                <div class="mt-0.5">${escapeHtml(msg.content)}</div>
                ${
                  msg.welcome
                    ? `<div class="flex flex-wrap items-center gap-1.5 mt-2">
                        <span class="text-on-surface-muted text-label-sm">Try:</span>
                        <button type="button" data-chat-prompt="Tell me about Alex" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-accent/40 text-accent text-label-sm hover:bg-accent/10 transition-colors">About Alex</button>
                        <button type="button" data-chat-prompt="What projects have been created?" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-primary/40 text-primary text-label-sm hover:bg-primary/10 transition-colors">See projects</button>
                        <button type="button" data-chat-prompt="What skills have you mastered?" class="px-1.5 py-0.5 rounded-xs bg-surface-dim border border-secondary/40 text-secondary text-label-sm hover:bg-secondary/10 transition-colors">Skill &amp; stack</button>
                      </div>`
                    : ""
                }
              </div>`;
            }

            if (msg.role === "user") {
              return `<div class="flex flex-col gap-0.5">
                <div class="text-label-sm text-on-surface-muted"><span class="text-primary">You</span> <span class="text-success">❯</span></div>
                <div class="text-body-md text-on-surface whitespace-pre-wrap break-words pl-2 border-l-2 border-primary/50 bg-sky-600/20">${escapeHtml(msg.content)}</div>
              </div>`;
            }

            if (msg.role === "error") {
              return `<div class="text-label-md text-error whitespace-pre-wrap break-words">✕ ${escapeHtml(msg.content)}</div>`;
            }

            return `<div class="flex flex-col gap-0.5" data-chat-msg-id="${msg.id}">
              <div class="text-label-sm text-accent"><span class="text-accent">yuki</span> <span class="text-on-surface-muted">· alex's assistant</span>${msg.streaming ? ' <span class="animate-pulse">●</span>' : ""}</div>
              <div class="chat-body text-body-md text-on-surface whitespace-pre-wrap break-words pl-2 border-l-2 border-accent/50">${
                msg.content
                  ? formatChatText(msg.content)
                  : msg.streaming
                    ? '<span class="text-on-surface-muted animate-pulse">typing…</span>'
                    : '<span class="text-on-surface-muted">(no replies)</span>'
              }</div>
            </div>`;
          });

          if (tab.busy && !tab.messages.some((m) => m.streaming)) {
            rows.push(
              `<div class="text-label-sm text-accent animate-pulse">● Yuki is typing…</div>`,
            );
          }
          return rows.join("");
        }

        function getChatRoot(tab) {
          return document.querySelector(`[data-chat-tab-id="${tab.id}"]`);
        }

        function renderChatLog(tab) {
          const root = getChatRoot(tab);
          if (!root) return;
          const log = root.querySelector("[data-chat-log]");
          const sessionEl = root.querySelector("[data-chat-session]");
          if (sessionEl) {
            sessionEl.textContent = tab.sessionId
              ? `session: ${tab.sessionId.slice(0, 8)}…`
              : "session: new";
          }
          if (log) {
            log.innerHTML =
              tab.viewMode === "live"
                ? renderLiveBubbles(tab)
                : renderChatMessages(tab);
            log.scrollTop = log.scrollHeight;
          }
        }

        function updateChatSendState(tab, busy) {
          const root = getChatRoot(tab);
          if (!root) return;
          const input = root.querySelector("input[data-chat-input]");
          const sendBtn = root.querySelector('[data-chat-action="send"]');
          if (input) {
            input.disabled = busy;
            input.placeholder = busy
              ? "Yuki is replying…"
              : "Write a message to Yuki…";
            if (!busy) input.focus();
          }
          if (sendBtn) sendBtn.disabled = busy;
        }

        function renderLiveBubbles(tab) {
          const rows = tab.messages.map((msg) => {
            if (msg.role === "system") {
              return `<div class="text-center text-label-sm text-on-surface-muted py-1 border-b border-outline/60 mb-1">${escapeHtml(msg.content)}</div>`;
            }
            if (msg.role === "user") {
              return `<div class="flex flex-col items-end gap-0.5" data-chat-msg-id="${msg.id}">
                <div class="text-label-sm text-on-surface-muted pr-1">You</div>
                <div class="max-w-[88%] px-2.5 py-1.5 rounded-sm bg-primary/15 border border-primary/40 text-body-md text-on-surface whitespace-pre-wrap break-words">${escapeHtml(msg.content)}</div>
              </div>`;
            }
            if (msg.role === "error") {
              return `<div class="text-center text-label-sm text-error">✕ ${escapeHtml(msg.content)}</div>`;
            }
            return `<div class="flex flex-col items-start gap-0.5" data-chat-msg-id="${msg.id}">
              <div class="text-label-sm text-accent pl-1">yuki <span class="text-on-surface-muted">· live</span>${msg.streaming ? ' <span class="animate-pulse">●</span>' : ""}</div>
              <div class="chat-body max-w-[92%] px-2.5 py-1.5 rounded-sm bg-accent/15 border border-accent/40 text-body-md text-on-surface whitespace-pre-wrap break-words">${
                msg.content
                  ? formatChatText(msg.content)
                  : msg.streaming
                    ? '<span class="text-on-surface-muted animate-pulse">typing…</span>'
                    : '<span class="text-on-surface-muted">(no replies)</span>'
              }</div>
            </div>`;
          });
          if (tab.busy && !tab.messages.some((m) => m.streaming)) {
            rows.push(
              `<div class="text-center text-label-sm text-accent animate-pulse">● Yuki is typing…</div>`,
            );
          }
          return rows.join("");
        }

        function renderYukiLiveTab(tab) {
          const viewers = 96 + ((tab.num * 17) % 40);
          return `<div class="flex-1 min-w-0 min-h-0 flex flex-col sm:flex-row bg-surface border border-outline rounded-sm overflow-hidden" data-chat-root="yuki" data-chat-tab-id="${tab.id}">
            <div class="relative flex-1 min-w-0 h-64 sm:h-auto shrink overflow-hidden bg-surface-dim">
              <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(circle at 50% 32%, rgba(236,72,153,0.18), transparent 58%), radial-gradient(circle at 50% 100%, rgba(0,229,255,0.12), transparent 62%);"></div>
              <div class="absolute top-2 inset-x-2 z-20 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-error text-on-error font-label text-label-sm font-semibold shrink-0"><span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true"></span>LIVE</span>
                  <span class="font-label text-label-sm text-on-surface truncate">yuki // alex's assistant</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="inline-flex items-center gap-1 text-label-sm text-on-surface-muted tabular-nums">● ${viewers} watching</span>
                  <button type="button" data-chat-action="toggle-mode" title="Back to terminal text chat" aria-label="Back to terminal text chat" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-surface/90 text-on-surface-muted border border-outline hover:text-primary hover:border-primary/50 transition-colors text-label-sm">
                    <span class="material-symbols-outlined text-[13px]" aria-hidden="true">terminal</span>
                    <span class="hidden lg:inline">text mode</span>
                  </button>
                </div>
              </div>
              <div data-live2d-mount class="absolute inset-x-0 bottom-0 top-6 flex items-end justify-center overflow-hidden">
                <div data-live2d-status class="text-label-sm text-on-surface-muted animate-pulse text-center px-2 mb-8">Memuat Yuki…</div>
              </div>
              <div class="absolute bottom-0 inset-x-0 z-20 px-gutter-sm py-1 bg-gradient-to-t from-surface-dim via-surface-dim/80 to-transparent flex items-center justify-between gap-2 text-label-sm pointer-events-none">
                <span class="text-on-surface-muted truncate min-w-0">● <span class="text-accent">yuki is live</span> · <span data-live-timer class="tabular-nums">00:00:00</span></span>
                <span class="hidden xl:inline text-on-surface-muted truncate shrink-0">Hiyori Momose · <a href="https://www.live2d.com/en/download/sample-data/" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline pointer-events-auto">Kani Biimu / Live2D</a></span>
              </div>
            </div>
            <div class="w-full sm:w-80 md:w-96 h-64 sm:h-auto shrink-0 flex flex-col border-t sm:border-t-0 sm:border-l border-outline bg-surface-container">
              <div class="flex items-center justify-between px-gutter-md py-gutter-xs bg-surface border-b border-outline shrink-0">
                <span class="font-label text-label-sm text-primary font-semibold">stream chat</span>
                <span data-chat-session class="text-label-sm text-on-surface-muted tabular-nums">${
                  tab.sessionId
                    ? `session: ${tab.sessionId.slice(0, 8)}…`
                    : "session: new"
                }</span>
              </div>
              <div data-chat-log class="pane-scroll flex-1 min-h-0 overflow-y-auto term-scroll p-gutter-md flex flex-col gap-2 select-text">${renderLiveBubbles(tab)}</div>
              <div class="px-gutter-md py-gutter-xs bg-surface border-t border-outline shrink-0">
                <div class="flex items-center gap-2 text-body-md my-1.5">
                  <span class="text-accent font-semibold shrink-0">chat ❯</span>
                  <input
                    type="text"
                    data-chat-input="${tab.id}"
                    value="${escapeHtml(tab.chatInput || "")}"
                    autocomplete="off"
                    autocapitalize="off"
                    spellcheck="false"
                    ${tab.busy ? "disabled" : ""}
                    placeholder="${tab.busy ? "Yuki is replying…" : "Send a message to Yuki…"}"
                    aria-label="Message to Yuki"
                    class="flex-1 min-w-0 bg-transparent border-0 p-0 m-0 text-on-surface font-body text-body-md leading-5 focus:ring-0 focus:outline-none caret-accent placeholder:text-on-surface-muted/60 disabled:opacity-60"
                  />
                  <button type="button" data-chat-action="send" ${tab.busy ? "disabled" : ""} class="inline-flex items-center gap-1 px-gutter-xs py-0.5 rounded-xs bg-accent/15 text-accent border border-accent/40 text-label-sm hover:bg-accent/25 disabled:opacity-50 transition-colors shrink-0">
                    <span class="material-symbols-outlined text-[13px]" aria-hidden="true">send</span>
                    <span class="hidden sm:inline">send</span>
                  </button>
                </div>
                <div class="text-label-sm text-on-surface-muted border-t border-outline/70 pt-1">Press Enter to chat · session automatically saved in this browser</div>
              </div>
            </div>
          </div>`;
        }

        function renderChatTab(tab) {
          if (tab.viewMode === "live") return renderYukiLiveTab(tab);
          return `<div class="flex-1 min-w-0 min-h-0 flex flex-col bg-surface border border-outline rounded-sm overflow-hidden" data-chat-root="yuki" data-chat-tab-id="${tab.id}">
            <div class="flex items-center gap-2 px-gutter-md py-gutter-xs bg-surface-container border-b border-outline shrink-0 min-w-0">
              <span class="flex items-center gap-1 shrink-0" aria-hidden="true">
                <span class="w-2 h-2 rounded-full bg-error/70"></span>
                <span class="w-2 h-2 rounded-full bg-warning/70"></span>
                <span class="w-2 h-2 rounded-full bg-success/70"></span>
              </span>
              <span class="material-symbols-outlined text-[14px] text-accent shrink-0" aria-hidden="true">smart_toy</span>
              <span class="font-label text-label-sm text-accent font-semibold shrink-0">yuki</span>
              <span class="text-outline shrink-0">·</span>
              <span class="text-on-surface-muted text-label-sm truncate hidden sm:inline">alex's assistant</span>
              <span data-chat-session class="ml-auto shrink-0 text-label-sm text-on-surface-muted tabular-nums">${
                tab.sessionId
                  ? `session: ${tab.sessionId.slice(0, 8)}…`
                  : "session: new"
              }</span>
              <button type="button" data-chat-action="meet-live" title="Meet Yuki live" aria-label="Meet Yuki live" class="inline-flex items-center gap-1 px-gutter-xs py-0.5 rounded-xs bg-error/10 text-error border border-error/40 text-label-sm hover:bg-error/20 hover:border-error/60 transition-colors shrink-0">
                <span class="material-symbols-outlined text-[13px]" aria-hidden="true">live_tv</span>
                <span class="hidden sm:inline">meet yuki</span>
              </button>
              <button type="button" data-chat-action="new-session" title="Start new session" aria-label="Start new Yuki session" class="inline-flex items-center justify-center w-6 h-6 rounded-xs bg-surface text-on-surface-muted border border-outline hover:text-accent hover:border-accent/50 transition-colors shrink-0">
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">restart_alt</span>
              </button>
            </div>
            <div data-chat-log class="pane-scroll flex-1 min-h-0 overflow-y-auto term-scroll p-gutter-md flex flex-col gap-3 select-text">${renderChatMessages(tab)}</div>
            <div class="px-gutter-md py-gutter-xs bg-surface-container border-t border-outline shrink-0">
              <div class="flex items-center gap-2 text-body-md my-2">
                <span class="text-accent font-semibold shrink-0">yuki ❯</span>
                <input
                  type="text"
                  data-chat-input="${tab.id}"
                  value="${escapeHtml(tab.chatInput || "")}"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  ${tab.busy ? "disabled" : ""}
                  placeholder="${tab.busy ? "Yuki is replying…" : "Write a message to Yuki…"}"
                  aria-label="Message to Yuki"
                  class="flex-1 min-w-0 bg-transparent border-0 p-0 m-0 text-on-surface font-body text-body-md leading-5 focus:ring-0 focus:outline-none caret-accent placeholder:text-on-surface-muted/60 disabled:opacity-60"
                />
                <button type="button" data-chat-action="send" ${tab.busy ? "disabled" : ""} class="inline-flex items-center gap-1 px-gutter-xs py-0.5 rounded-xs bg-accent/15 text-accent border border-accent/40 text-label-sm hover:bg-accent/25 disabled:opacity-50 transition-colors shrink-0">
                  <span class="material-symbols-outlined text-[13px]" aria-hidden="true">send</span>
                  <span class="hidden sm:inline">send</span>
                </button>
              </div>
              <div class="text-label-sm text-on-surface-muted mt-1 border-t border-slate-800 py-2">Press Enter to send · session automatically saved in this browser</div>
            </div>
          </div>`;
        }

        function syncYukiAvatar(tab, container) {
          const live2d = window.PortfolioYukiLive2D;
          if (!live2d) return;
          const stage = container.querySelector("[data-live2d-mount]");
          if (tab.viewMode !== "live" || !stage) {
            if (live2d.isMounted()) live2d.unmount();
            return;
          }
          const hasCanvas = Boolean(stage.querySelector("canvas"));
          if (live2d.isMounted() && live2d.isMountedFor(tab.id) && hasCanvas)
            return;
          // Clears both a stale canvas and any in-flight mount on a detached node.
          live2d.unmount();
          const statusEl = stage.querySelector("[data-live2d-status]");
          if (statusEl) statusEl.textContent = "Memuat Yuki…";
          const options =
            tab.viewMode === "live"
              ? {
                  width: 360,
                  height: 480,
                  scale: 1.9,
                  viewOffsetY: -0.45,
                  objectPosition: "center bottom",
                }
              : { width: 300, height: 400, scale: 1.15 };
          live2d
            .mount(stage, tab.id, options)
            .then((ok) => {
              if (!state.tabs.some((t) => t.id === tab.id)) return;
              const status = document.querySelector(
                `[data-chat-tab-id="${tab.id}"] [data-live2d-status]`,
              );
              if (status) {
                status.textContent = ok ? "" : "Avatar tidak tersedia (WebGL)";
                status.classList.toggle("hidden", ok);
              }
              if (ok && tab.messages.length <= 2) live2d.react("greeting");
            });
        }

        async function sendChatMessage(tab, content) {
          const chatApi = window.PortfolioChatbot;
          const trimmed = String(content || "").trim();
          if (tab.busy || !trimmed) return;
          if (!chatApi) {
            tab.messages.push(
              createChatMessage("error", "The chatbot engine is not loaded."),
            );
            renderChatLog(tab);
            return;
          }

          tab.busy = true;
          tab.messages.push(createChatMessage("user", trimmed));
          const botMsg = createChatMessage("bot", "", { streaming: true });
          tab.messages.push(botMsg);
          tab.abortController = new AbortController();
          renderChatLog(tab);
          updateChatSendState(tab, true);

          const live2d = window.PortfolioYukiLive2D;
          let replyStarted = false;
          let failed = false;
          let fullReply = "";
          let shown = 0;
          let budget = 0;
          let charsPerTick = 1;
          let streamDone = false;
          let revealTimer = null;
          let finalized = false;
          if (live2d) live2d.react("user-message");

          function paintReveal() {
            botMsg.content = fullReply.slice(0, shown);
            const root = getChatRoot(tab);
            const body =
              root &&
              root.querySelector(
                `[data-chat-msg-id="${botMsg.id}"] .chat-body`,
              );
            if (body) {
              body.innerHTML = botMsg.content
                ? formatChatText(botMsg.content)
                : '<span class="text-on-surface-muted animate-pulse">typing…</span>';
              const log = root.querySelector("[data-chat-log]");
              if (log) log.scrollTop = log.scrollHeight;
            }
          }

          function stopReveal() {
            if (revealTimer !== null) {
              clearInterval(revealTimer);
              revealTimer = null;
            }
            if (tab.revealCancel === stopReveal) tab.revealCancel = null;
          }

          function finalize() {
            if (finalized) return;
            finalized = true;
            stopReveal();
            tab.busy = false;
            tab.abortController = null;
            if (live2d) live2d.react(failed ? "error" : "reply-end");
            if (state.tabs.some((t) => t.id === tab.id)) {
              renderChatLog(tab);
              updateChatSendState(tab, false);
            }
          }

          function tickReveal() {
            budget += charsPerTick;
            const next = Math.min(fullReply.length, Math.floor(budget));
            if (next !== shown) {
              shown = next;
              paintReveal();
              if (live2d) live2d.react("chunk", { text: botMsg.content });
            }
            if (streamDone && shown >= fullReply.length) {
              if (!botMsg.content)
                botMsg.content = "(Yuki did not send a reply.)";
              botMsg.streaming = false;
              finalize();
            }
          }

          function startReveal() {
            if (revealTimer !== null) return;
            tab.revealCancel = stopReveal;
            revealTimer = setInterval(tickReveal, 24);
          }

          try {
            const result = await chatApi.sendMessage(trimmed, {
              signal: tab.abortController.signal,
              onChunk: (chunk) => {
                if (!state.tabs.some((t) => t.id === tab.id)) return;
                fullReply += chunk;
                const duration = Math.min(
                  2600,
                  Math.max(1100, fullReply.length * 22),
                );
                charsPerTick = fullReply.length / (duration / 24);
                if (live2d && !replyStarted) {
                  replyStarted = true;
                  live2d.react("reply-start", { text: fullReply });
                }
                startReveal();
              },
            });
            tab.sessionId = result.sessionId;
            streamDone = true;
            if (!fullReply) {
              botMsg.content = "(Yuki did not send a reply.)";
              botMsg.streaming = false;
              finalize();
            }
          } catch (err) {
            stopReveal();
            botMsg.streaming = false;
            if (err && err.name !== "AbortError") {
              failed = true;
            }
            if (err && err.name === "AbortError") {
              if (!botMsg.content) {
                tab.messages = tab.messages.filter((m) => m.id !== botMsg.id);
              }
            } else if (!botMsg.content) {
              tab.messages[tab.messages.length - 1] = createChatMessage(
                "error",
                `Failed to connect to Yuki.`,
              );
            } else {
              tab.messages.push(
                createChatMessage(
                  "error",
                  `Connection lost: ${err && err.message ? err.message : "unknown error"}`,
                ),
              );
            }
          } finally {
            if (!finalized && revealTimer === null) finalize();
          }
        }

        function startNewChatSession(tab) {
          const chatApi = window.PortfolioChatbot;
          if (chatApi) chatApi.clearSessionId();
          if (tab.revealCancel) tab.revealCancel();
          if (tab.abortController) tab.abortController.abort();
          tab.sessionId = null;
          tab.busy = false;
          tab.messages = createChatWelcomeMessages(null);
          renderChatLog(tab);
          updateChatSendState(tab, false);
          if (window.PortfolioYukiLive2D) {
            window.PortfolioYukiLive2D.react("greeting");
          }
        }

        function renderPanes() {
          const tab = getActiveTab();
          const container = document.getElementById("terminal-panes-container");
          const live2d = window.PortfolioYukiLive2D;
          if (live2d && live2d.isMounted() && !live2d.isMountedFor(tab.id)) {
            live2d.unmount();
          }
          if (tab.kind === "preview") {
            container.className = "flex-1 min-h-0 flex";
            container.innerHTML = renderPreviewTab(tab);
            return;
          }
          if (tab.kind === "game") {
            container.className = "flex-1 min-h-0 flex";
            container.innerHTML = renderGameTab(tab);
            const gameRoot = container.querySelector("[data-game-root]");
            if (gameRoot) {
              // Focus the game area so keyboard controls work immediately.
              setTimeout(() => {
                try {
                  gameRoot.focus();
                } catch (e) {}
              }, 0);
              const gameInput = container.querySelector("[data-game-input]");
              if (gameInput) {
                setTimeout(() => {
                  try {
                    gameInput.focus();
                    const len = gameInput.value.length;
                    gameInput.setSelectionRange(len, len);
                  } catch (e) {}
                }, 30);
              }
            }
            return;
          }
          if (tab.kind === "chat") {
            container.className = "flex-1 min-h-0 flex";
            container.innerHTML = renderChatTab(tab);
            const input = container.querySelector("input[data-chat-input]");
            if (input) {
              input.focus();
              input.setSelectionRange(input.value.length, input.value.length);
            }
            const log = container.querySelector("[data-chat-log]");
            if (log) log.scrollTop = log.scrollHeight;
            syncYukiAvatar(tab, container);
            return;
          }
          container.className = "flex-1 min-h-0 flex gap-gutter-xs";
          container.innerHTML = buildLayoutHtml(tab.layout, tab);

          // Scroll each pane to bottom & focus active input
          container.querySelectorAll(".pane-scroll").forEach((el) => {
            el.scrollTop = el.scrollHeight;
          });
          const activeInput = container.querySelector(
            `input[data-pane-input="${tab.activePaneId}"]`,
          );
          if (activeInput) {
            activeInput.focus();
            const len = activeInput.value.length;
            activeInput.setSelectionRange(len, len);
          }
        }

        function collectTreeRows(path, prefix) {
          const entries = DIRS[path] || [];
          return entries.flatMap((entry, index) => {
            const isDir = entry.endsWith("/");
            const name = isDir ? entry.slice(0, -1) : entry;
            const fullPath = `${path}/${name}`;
            const isLast = index === entries.length - 1;
            const isExpanded = isDir && expandedDirs.has(fullPath);
            const rows = [
              {
                name,
                path: fullPath,
                isDir,
                isLast,
                prefix,
                isProject:
                  isDir && path === "~/projects" && Boolean(PROJECTS[name]),
              },
            ];
            if (isExpanded) {
              rows.push(
                ...collectTreeRows(
                  fullPath,
                  `${prefix}${isLast ? "    " : "│   "}`,
                ),
              );
            }
            return rows;
          });
        }

        function renderProjectTree() {
          const treeEl = document.getElementById("project-tree");
          const metaEl = document.getElementById("explorer-meta");
          if (metaEl) {
            metaEl.textContent = `${(DIRS["~"] || []).length} items`;
          }

          const rows = collectTreeRows("~", "");
          treeEl.innerHTML = `
          <div class="text-primary font-semibold mb-1">~/</div>
          <div class="flex flex-col gap-0.5">
            ${rows
              .map((row) => {
                const isExpanded = row.isDir && expandedDirs.has(row.path);
                const isSelected = row.isProject
                  ? selectedProject === row.name
                  : !row.isDir && selectedTreeFile === row.path;
                const chevron = row.isDir ? (isExpanded ? "▾" : "▸") : "·";
                const actionAttr = row.isDir
                  ? `data-tree-dir="${escapeHtml(row.path)}"${
                      row.isProject
                        ? ` data-tree-project="${escapeHtml(row.name)}"`
                        : ""
                    }`
                  : `data-tree-file="${escapeHtml(row.path)}"`;
                return `<button
                  type="button"
                  ${actionAttr}
                  ${row.isDir ? `aria-expanded="${isExpanded}"` : ""}
                  class="w-full text-left flex items-center gap-1.5 py-0.5 px-1 rounded-xs transition-colors duration-state-change ${
                    isSelected
                      ? "bg-primary/15 text-primary"
                      : row.isDir
                        ? "text-on-surface hover:bg-surface"
                        : "text-on-surface/80 hover:bg-surface"
                  }"
                >
                  <span class="text-on-surface-muted whitespace-pre">${escapeHtml(row.prefix)}${row.isLast ? "└──" : "├──"}</span>
                  <span class="w-3 shrink-0 text-center ${row.isDir ? "text-secondary" : "text-outline"}">${chevron}</span>
                  <span class="${row.isDir ? "font-semibold" : ""}">${escapeHtml(row.name)}${row.isDir ? "/" : ""}</span>
                  ${row.isProject ? `<span class="ml-auto pl-2 text-label-sm text-on-surface-muted">${escapeHtml(PROJECTS[row.name].year)}</span>` : ""}
                </button>`;
              })
              .join("")}
          </div>
        `;
        }

        // --- Public GitHub data (no token / auth required) ---
        const GITHUB_USERNAME = "Andrian004";
        const GITHUB_ACTIVITY_CACHE_KEY = `portfolio.githubActivity.${GITHUB_USERNAME}`;
        const GITHUB_ACTIVITY_CACHE_VERSION = 2;
        const GITHUB_ACTIVITY_CACHE_TTL = 60 * 60 * 1000;
        const GITHUB_WINDOW_DAYS = 371;
        const GITHUB_SEARCH_PAGE_SIZE = 100;
        const GITHUB_SEARCH_MAX_PAGES = 10; // GitHub search API caps at 1,000 results

        let githubActivity = null;
        let githubActivityError = false;

        function readGithubActivityCache() {
          try {
            const raw = localStorage.getItem(GITHUB_ACTIVITY_CACHE_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (
              !data ||
              data.version !== GITHUB_ACTIVITY_CACHE_VERSION ||
              data.username !== GITHUB_USERNAME ||
              !Array.isArray(data.commitDates)
            ) {
              return null;
            }
            return data;
          } catch {
            return null;
          }
        }

        function writeGithubActivityCache(data) {
          try {
            localStorage.setItem(
              GITHUB_ACTIVITY_CACHE_KEY,
              JSON.stringify(data),
            );
          } catch {
            // Storage can be unavailable (private mode / blocked cookies).
          }
        }

        function localDateKey(value) {
          const date = value instanceof Date ? value : new Date(value);
          if (Number.isNaN(date.getTime())) return "";
          return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
          ].join("-");
        }

        function formatGithubDate(value) {
          if (!value) return "—";
          const date = new Date(value);
          if (Number.isNaN(date.getTime())) return "—";
          return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
        }

        async function fetchGithubJson(url) {
          const response = await fetch(url, {
            headers: { Accept: "application/vnd.github+json" },
          });
          if (!response.ok) {
            throw new Error(`GitHub API responded with ${response.status}`);
          }
          return response.json();
        }

        async function fetchGithubCommits() {
          const since = new Date();
          since.setDate(since.getDate() - (GITHUB_WINDOW_DAYS - 1));
          const query = encodeURIComponent(
            `author:${GITHUB_USERNAME} committer-date:>=${localDateKey(since)}`,
          );

          const commitDates = [];
          let total = 0;
          let page = 1;

          while (page <= GITHUB_SEARCH_MAX_PAGES) {
            const payload = await fetchGithubJson(
              `https://api.github.com/search/commits?q=${query}&sort=committer-date&order=desc&per_page=${GITHUB_SEARCH_PAGE_SIZE}&page=${page}`,
            );
            total = payload.total_count || 0;
            const items = payload.items || [];
            items.forEach((item) => {
              const date = item?.commit?.committer?.date;
              if (date) commitDates.push(date);
            });
            if (items.length < GITHUB_SEARCH_PAGE_SIZE) break;
            page++;
          }

          return {
            commits: total,
            capped: total > GITHUB_SEARCH_MAX_PAGES * GITHUB_SEARCH_PAGE_SIZE,
            commitDates,
          };
        }

        async function fetchGithubProfile() {
          const user = await fetchGithubJson(
            `https://api.github.com/users/${GITHUB_USERNAME}`,
          );
          return {
            publicRepos: user.public_repos || 0,
            followers: user.followers || 0,
            following: user.following || 0,
            createdAt: user.created_at || "",
            bio: user.bio || "",
          };
        }

        async function fetchGithubRepos() {
          const repos = await fetchGithubJson(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`,
          );
          const list = Array.isArray(repos) ? repos : [];
          const languages = new Map();
          let totalStars = 0;
          let totalForks = 0;
          let lastPush = "";

          list.forEach((repo) => {
            totalStars += repo.stargazers_count || 0;
            totalForks += repo.forks_count || 0;
            if (repo.language) {
              languages.set(
                repo.language,
                (languages.get(repo.language) || 0) + 1,
              );
            }
            if (repo.pushed_at && repo.pushed_at > lastPush) {
              lastPush = repo.pushed_at;
            }
          });

          return {
            count: list.length,
            totalStars,
            totalForks,
            topLanguages: [...languages.entries()]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3),
            lastPush,
          };
        }

        // 53 weeks x 7 days, laid out as week columns like GitHub's heatmap.
        function buildGithubCells(commitDates) {
          const counts = new Map();
          commitDates.forEach((isoDate) => {
            const key = localDateKey(isoDate);
            if (!key) return;
            counts.set(key, (counts.get(key) || 0) + 1);
          });

          const today = new Date();
          today.setHours(12, 0, 0, 0);
          const start = new Date(today);
          start.setDate(today.getDate() - today.getDay() - 52 * 7);

          const cells = [];
          for (let i = 0; i < 53 * 7; i++) {
            const day = new Date(start);
            day.setDate(start.getDate() + i);
            const key = localDateKey(day);
            const placeholder = day > today;
            cells.push({
              date: key,
              count: placeholder ? 0 : counts.get(key) || 0,
              placeholder,
            });
          }
          return cells;
        }

        function renderGithubStats() {
          const stats = document.getElementById("github-stats");
          if (!stats) return;

          const profile = githubActivity && githubActivity.profile;
          const repos = githubActivity && githubActivity.repos;

          if (!profile && !repos) {
            stats.innerHTML = githubActivityError
              ? '<span class="text-warning">public stats unavailable</span>'
              : "<span>loading public stats…</span>";
            return;
          }

          const items = [];
          if (profile) {
            items.push(
              `<span title="Public repositories">repos <span class="text-on-surface">${profile.publicRepos}</span></span>`,
            );
            items.push(
              `<span title="Followers">followers <span class="text-on-surface">${profile.followers}</span></span>`,
            );
          }
          if (repos) {
            items.push(
              `<span title="Stars across public repositories">stars <span class="text-on-surface">${repos.totalStars}</span></span>`,
            );
            const top = repos.topLanguages && repos.topLanguages[0];
            if (top) {
              items.push(
                `<span title="Most used language">top <span class="text-on-surface">${escapeHtml(top[0])}</span></span>`,
              );
            }
          }
          stats.innerHTML = items.join("");
        }

        function renderGithubGrid() {
          const grid = document.getElementById("github-grid");
          const meta = document.getElementById("github-meta");
          const levels = [
            "bg-surface border border-outline/60",
            "bg-primary/25",
            "bg-primary/50",
            "bg-secondary/75",
            "bg-primary",
          ];

          if (!githubActivity) {
            meta.textContent = githubActivityError ? "unavailable" : "loading…";
            meta.className = `tabular-nums ${
              githubActivityError ? "text-warning" : "text-on-surface-muted"
            }`;
            meta.title = githubActivityError
              ? "Public GitHub activity could not be loaded."
              : "Loading public GitHub activity…";
            grid.innerHTML = Array.from(
              { length: 53 * 7 },
              () =>
                '<div class="aspect-square rounded-[1px] bg-surface border border-outline/40"></div>',
            ).join("");
            renderGithubStats();
            return;
          }

          const cells = buildGithubCells(githubActivity.commitDates || []);
          grid.innerHTML = cells
            .map((cell) => {
              if (cell.placeholder) {
                return '<div class="aspect-square rounded-[1px] opacity-0" aria-hidden="true"></div>';
              }
              const level =
                cell.count >= 10
                  ? 4
                  : cell.count >= 6
                    ? 3
                    : cell.count >= 3
                      ? 2
                      : cell.count >= 1
                        ? 1
                        : 0;
              const label = `${cell.date}: ${cell.count} commit${cell.count === 1 ? "" : "s"}`;
              return `<div class="aspect-square rounded-[1px] ${levels[level]}" title="${label}" aria-label="${label}"></div>`;
            })
            .join("");

          if (typeof githubActivity.commits === "number") {
            meta.textContent = `${githubActivity.commits.toLocaleString()}${githubActivity.capped ? "+" : ""} commits / 1y`;
            meta.className = "text-success tabular-nums";
            meta.title = `Public commit activity for github.com/${GITHUB_USERNAME} · updated ${new Date(
              githubActivity.fetchedAt,
            ).toLocaleString([], {
              dateStyle: "medium",
              timeStyle: "short",
            })}`;
          } else {
            meta.textContent = "commits unavailable";
            meta.className = "text-warning tabular-nums";
            meta.title = "Public commit activity could not be loaded.";
          }

          renderGithubStats();
        }

        async function loadGithubActivity() {
          const cached = readGithubActivityCache();
          if (cached) {
            githubActivity = cached;
            githubActivityError = false;
            renderGithubGrid();
            if (
              Date.now() - (cached.fetchedAt || 0) <
              GITHUB_ACTIVITY_CACHE_TTL
            ) {
              return;
            }
          }

          const [commitsResult, profileResult, reposResult] =
            await Promise.allSettled([
              fetchGithubCommits(),
              fetchGithubProfile(),
              fetchGithubRepos(),
            ]);

          const commits =
            commitsResult.status === "fulfilled" ? commitsResult.value : null;
          const profile =
            profileResult.status === "fulfilled" ? profileResult.value : null;
          const repos =
            reposResult.status === "fulfilled" ? reposResult.value : null;

          if (commits || profile || repos) {
            const previous = githubActivity || {};
            const data = {
              version: GITHUB_ACTIVITY_CACHE_VERSION,
              username: GITHUB_USERNAME,
              commits: commits
                ? commits.commits
                : typeof previous.commits === "number"
                  ? previous.commits
                  : null,
              capped: commits ? commits.capped : !!previous.capped,
              commitDates: commits
                ? commits.commitDates
                : previous.commitDates || [],
              profile: profile || previous.profile || null,
              repos: repos || previous.repos || null,
              fetchedAt: Date.now(),
            };

            githubActivity = data;
            githubActivityError = false;
            writeGithubActivityCache(data);
          } else {
            githubActivityError = true;
          }

          renderGithubGrid();
        }

        function updateStatusBar() {
          const tab = getActiveTab();
          document.getElementById("status-tab").textContent = `tab: ${tab.num}`;
          if (tab.kind === "preview") {
            document.getElementById("status-pane").textContent = "preview";
            document.getElementById("status-cwd").textContent =
              tab.previewProject || "";
            return;
          }
          if (tab.kind === "game") {
            document.getElementById("status-pane").textContent = "game";
            document.getElementById("status-cwd").textContent =
              `~/games/${tab.gameId || "unknown"}`;
            return;
          }
          if (tab.kind === "chat") {
            document.getElementById("status-pane").textContent = "yuki";
            document.getElementById("status-cwd").textContent =
              "~/assistant/yuki";
            return;
          }
          const pane = getActivePane();
          const paneIdx = tab.panes.findIndex((p) => p.id === pane.id) + 1;
          document.getElementById("status-pane").textContent =
            `pane: ${paneIdx}`;
          document.getElementById("status-cwd").textContent = pane.cwd;
        }

        function renderAll() {
          renderTabs();
          renderPanes();
          renderProjectTree();
          updateStatusBar();
        }

        // =========================================================================
        // 6. AUTOSUGGESTION, COMPLETION & HISTORY HELPERS
        // =========================================================================
        // --- Context-aware autosuggestion & completion engine ---
        const PROJECT_SUBCOMMANDS = [
          { name: "list", desc: "Tabular list of projects" },
          { name: "show", desc: "Inspect project details (<name>)" },
          {
            name: "preview",
            desc: "Open project preview in a new tab (<name>)",
          },
        ];

        const SPLIT_ARGS = [
          { name: "vertical", desc: "split top / bottom" },
          { name: "horizontal", desc: "split left / right" },
        ];

        // Split the line into the word being typed (the trailing token) and
        // the words that have already been committed before it.
        function getTrailingToken(input) {
          const match = input.match(/(\S*)$/);
          const token = match ? match[1] : "";
          const before = input.slice(0, input.length - token.length);
          const words = before.trim() ? before.trim().split(/\s+/) : [];
          return { token, before, words };
        }

        function toCompletionItem(name, desc, isDir = false, type = "command") {
          return { label: name, value: name, desc, isDir, type };
        }

        function getCommandCompletions(token) {
          const prefix = token.toLowerCase();
          const roots = new Map();
          COMMANDS.forEach((c) => {
            const root = c.name.split(" ")[0];
            if (!roots.has(root)) roots.set(root, c.desc);
          });
          return [...roots.entries()]
            .filter(([name]) => name.startsWith(prefix))
            .map(([name, desc]) => toCompletionItem(name, desc));
        }

        function getProjectCompletions(token) {
          const prefix = token.toLowerCase();
          return Object.keys(PROJECTS)
            .filter((name) => name.toLowerCase().startsWith(prefix))
            .map((name) => {
              const proj = PROJECTS[name];
              return toCompletionItem(
                name,
                `${proj.status} · ${proj.year}`,
                false,
                "project",
              );
            });
        }

        function getPathCompletions(cwd, token, dirsOnly) {
          // Completing `~` or `~/...`: resolve the directory part relative to
          // the home directory so values stay usable in `cd` / `cat`.
          if (token === "~") {
            return (DIRS["~"] || [])
              .filter((entry) => !dirsOnly || entry.endsWith("/"))
              .map((entry) => {
                const isDir = entry.endsWith("/");
                return {
                  label: `~/${entry}`,
                  value: `~/${entry}`,
                  desc: isDir ? "directory" : "file",
                  isDir,
                  type: isDir ? "directory" : "file",
                };
              });
          }

          const slashIdx = token.lastIndexOf("/");
          const dirPart = slashIdx >= 0 ? token.slice(0, slashIdx + 1) : "";
          const namePrefix = (
            slashIdx >= 0 ? token.slice(slashIdx + 1) : token
          ).toLowerCase();
          const resolvedDir = dirPart ? resolveVirtualPath(cwd, dirPart) : cwd;
          const items = (DIRS[resolvedDir] || [])
            .filter((entry) => {
              if (dirsOnly && !entry.endsWith("/")) return false;
              return entry.toLowerCase().startsWith(namePrefix);
            })
            .map((entry) => {
              const isDir = entry.endsWith("/");
              return {
                label: dirPart + entry,
                value: dirPart + entry,
                desc: isDir ? "directory" : "file",
                isDir,
                type: isDir ? "directory" : "file",
              };
            });

          // Shortcuts zsh offers while completing a bare name.
          if (!dirPart) {
            if (cwd !== "~" && "..".startsWith(namePrefix)) {
              items.push({
                label: "..",
                value: "..",
                desc: "parent directory",
                isDir: true,
                type: "directory",
              });
            }
            if (cwd !== "~" && "~".startsWith(namePrefix)) {
              items.push({
                label: "~",
                value: "~",
                desc: "home directory",
                isDir: true,
                type: "directory",
              });
            }
          }
          return items;
        }

        function getCompletionContext(input, cwd) {
          const context = getTrailingToken(input);
          const { token, words } = context;
          const cmd = (words[0] || "").toLowerCase();
          const sub = (words[1] || "").toLowerCase();
          const prefix = token.toLowerCase();
          let items = [];

          if (words.length === 0) {
            // First word: commands.
            items = getCommandCompletions(token);
          } else if (cmd === "projects") {
            if (words.length === 1) {
              // projects list|show|preview
              items = PROJECT_SUBCOMMANDS.filter((s) =>
                s.name.startsWith(prefix),
              ).map((s) => toCompletionItem(s.name, s.desc));
            } else if (
              words.length === 2 &&
              (sub === "show" || sub === "preview")
            ) {
              // projects show|preview <name>
              items = getProjectCompletions(token);
            }
          } else if (cmd === "cd") {
            items = getPathCompletions(cwd, token, true);
          } else if (cmd === "cat") {
            items = getPathCompletions(cwd, token, false);
            // Bare filenames also resolve from home (see the `cat` fallback),
            // so offer those when the current directory has no match.
            if (!token.includes("/") && token !== "~" && cwd !== "~") {
              const homeItems = getPathCompletions("~", token, false).filter(
                (item) =>
                  !item.isDir &&
                  !items.some((existing) => existing.label === item.label),
              );
              items = items.concat(homeItems);
            }
          } else if (cmd === "ls") {
            items = getPathCompletions(cwd, token, false);
          } else if (cmd === "split" && words.length === 1) {
            items = SPLIT_ARGS.filter((s) => s.name.startsWith(prefix)).map(
              (s) => toCompletionItem(s.name, s.desc),
            );
          } else if (cmd === "games") {
            if (words.length === 1) {
              const subs = [
                { name: "list", desc: "List available games" },
                { name: "play", desc: "Play a game (games play <name>)" },
              ];
              items = subs
                .filter((s) => s.name.startsWith(prefix))
                .map((s) => toCompletionItem(s.name, s.desc));
            } else if (words.length === 2 && sub === "play") {
              const gamesApi = window.PortfolioGames;
              const available =
                gamesApi && typeof gamesApi.listGames === "function"
                  ? gamesApi.listGames()
                  : [];
              items = available
                .filter((g) => g.id.toLowerCase().startsWith(prefix))
                .map((g) =>
                  toCompletionItem(g.id, g.desc || "game", false, "game"),
                );
            }
          }

          return { ...context, items };
        }

        function getAutosuggestion(input, cwd) {
          const { token, items } = getCompletionContext(input, cwd);
          if (!token || items.length === 0) return "";
          const first = items[0].value;
          // Only suggest text that can be appended verbatim. Tab completion
          // still matches case-insensitively by replacing the whole token.
          if (first.startsWith(token)) {
            return first.slice(token.length);
          }
          return "";
        }

        function applyCompletionPreview(pane, index) {
          const item = pane.completions[index];
          if (!item) return;
          pane.completionIndex = index;
          pane.input = pane.completionBase + item.value;
        }

        function acceptUniqueCompletion(pane, item) {
          // Directories keep their trailing slash; everything else gets a
          // trailing space so the next argument can be typed immediately.
          pane.input =
            pane.completionBase + item.value + (item.isDir ? "" : " ");
          pane.completions = [];
          pane.completionIndex = -1;
          pane.completionBase = "";
          pane.completionOriginalInput = "";
        }

        function findHistoryMatch(tab, query) {
          if (!query) return tab.history[tab.history.length - 1] || "";
          for (let i = tab.history.length - 1; i >= 0; i--) {
            if (tab.history[i].toLowerCase().includes(query.toLowerCase())) {
              return tab.history[i];
            }
          }
          return "";
        }

        function splitActivePane(dir) {
          const tab = getActiveTab();
          if (
            tab.kind === "preview" ||
            tab.kind === "game" ||
            tab.kind === "chat" ||
            tab.panes.length >= 3
          )
            return;
          const active = getActivePane();
          const newPane = createPane(active.cwd, false);
          const newLeaf = { type: "leaf", paneId: newPane.id };
          const targetLeaf = findLeafNode(tab.layout, active.id);

          // Replace only the active pane's leaf with a branch containing the
          // old pane and the new one. Other existing splits stay untouched.
          if (targetLeaf) {
            const existingPaneId = targetLeaf.paneId;
            targetLeaf.type = "branch";
            targetLeaf.dir = dir;
            targetLeaf.children = [
              { type: "leaf", paneId: existingPaneId },
              newLeaf,
            ];
            delete targetLeaf.paneId;
          } else {
            tab.layout = {
              type: "branch",
              dir,
              children: [tab.layout, newLeaf],
            };
          }

          tab.panes.push(newPane);
          tab.activePaneId = newPane.id;
          renderAll();
        }

        function closePane(paneId) {
          const tab = getActiveTab();
          if (tab.panes.length <= 1) return;
          tab.panes = tab.panes.filter((p) => p.id !== paneId);
          tab.layout = removePaneFromLayout(tab.layout, paneId);
          if (!tab.layout) {
            tab.layout = {
              type: "leaf",
              paneId: tab.panes[tab.panes.length - 1].id,
            };
          }
          if (!tab.panes.some((p) => p.id === tab.activePaneId)) {
            tab.activePaneId = tab.panes[tab.panes.length - 1].id;
          }
          renderAll();
        }

        function closeTab(tabId) {
          if (state.tabs.length <= 1) return;
          const idx = state.tabs.findIndex((t) => t.id === tabId);
          const closingTab = state.tabs[idx];
          if (
            closingTab &&
            closingTab.kind === "game" &&
            window.PortfolioGames &&
            typeof window.PortfolioGames.disposeTab === "function"
          ) {
            window.PortfolioGames.disposeTab(closingTab);
          }
          if (closingTab && closingTab.kind === "chat") {
            if (closingTab.revealCancel) closingTab.revealCancel();
            if (closingTab.abortController) closingTab.abortController.abort();
            if (
              window.PortfolioYukiLive2D &&
              window.PortfolioYukiLive2D.isMountedFor(closingTab.id)
            ) {
              window.PortfolioYukiLive2D.unmount();
            }
          }
          state.tabs = state.tabs.filter((t) => t.id !== tabId);
          if (state.activeTabId === tabId) {
            state.activeTabId = state.tabs[Math.max(0, idx - 1)].id;
          }
          renderAll();
        }

        function toggleScanlines() {
          scanlinesEnabled = !scanlinesEnabled;
          document
            .getElementById("scanline-overlay")
            .classList.toggle("hidden", !scanlinesEnabled);
        }

        // =========================================================================
        // 7. EVENT LISTENERS (KEYBOARD, CLICK, RESIZE SPLITTERS)
        // =========================================================================
        const panesContainer = document.getElementById(
          "terminal-panes-container",
        );

        panesContainer.addEventListener("input", (e) => {
          const gameInputEl = e.target.closest("textarea[data-game-input]");
          if (gameInputEl) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleInput === "function"
            ) {
              window.PortfolioGames.handleInput(tab, gameInputEl.value, {
                render: () => {
                  renderPanes();
                  updateStatusBar();
                },
              });
            }
            return;
          }

          const chatInputEl = e.target.closest("input[data-chat-input]");
          if (chatInputEl) {
            const tab = getActiveTab();
            if (tab && tab.kind === "chat") tab.chatInput = chatInputEl.value;
            return;
          }

          const inputEl = e.target.closest("input[data-pane-input]");
          if (!inputEl) return;
          const pane = getActivePane();
          if (pane.id !== inputEl.dataset.paneInput) return;
          pane.input = inputEl.value;
          pane.completions = [];
          pane.completionIndex = -1;
          pane.completionBase = "";
          pane.completionOriginalInput = "";
          // Update ghost suggestion without full DOM rebuild so typing stays silky smooth
          const wrapper = inputEl.parentElement;
          const ghost = wrapper.querySelector('div[aria-hidden="true"]');
          if (ghost) {
            const sug = getAutosuggestion(pane.input, pane.cwd);
            ghost.innerHTML = `<span class="invisible">${escapeHtml(pane.input)}</span><span class="text-on-surface-muted/60">${escapeHtml(sug)}</span>`;
          }
        });

        panesContainer.addEventListener("keydown", (e) => {
          const chatInputEl = e.target.closest("input[data-chat-input]");
          if (chatInputEl) {
            if (e.key === "Enter") {
              e.preventDefault();
              const text = chatInputEl.value.trim();
              if (!text) return;
              chatInputEl.value = "";
              const tab = getActiveTab();
              if (tab && tab.kind === "chat") {
                tab.chatInput = "";
                sendChatMessage(tab, text);
              }
            }
            return;
          }

          const inputEl = e.target.closest("input[data-pane-input]");
          if (!inputEl) return;
          const tab = getActiveTab();
          const pane = getActivePane();

          // Ctrl+R: Reverse history search
          if (e.ctrlKey && e.key.toLowerCase() === "r") {
            e.preventDefault();
            pane.searchMode = !pane.searchMode;
            pane.searchQuery = "";
            renderPanes();
            return;
          }

          if (pane.searchMode) {
            if (e.key === "Escape") {
              e.preventDefault();
              pane.searchMode = false;
              renderPanes();
            } else if (e.key === "Enter") {
              e.preventDefault();
              const match = findHistoryMatch(tab, pane.searchQuery);
              pane.searchMode = false;
              if (match) {
                pane.input = match;
                executeCommand(pane, match);
                pane.input = "";
              }
              renderAll();
            } else if (e.key === "Backspace") {
              e.preventDefault();
              pane.searchQuery = pane.searchQuery.slice(0, -1);
              renderPanes();
            } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
              e.preventDefault();
              pane.searchQuery += e.key;
              renderPanes();
            }
            return;
          }

          // Tab: Context-aware completion (commands, paths, projects)
          if (e.key === "Tab") {
            e.preventDefault();
            if (pane.completions.length === 0) {
              const context = getCompletionContext(pane.input, pane.cwd);
              if (context.items.length === 0) {
                renderPanes();
                return;
              }
              pane.completionBase = context.before;
              pane.completionOriginalInput = pane.input;
              if (context.items.length === 1) {
                acceptUniqueCompletion(pane, context.items[0]);
              } else {
                pane.completions = context.items;
                applyCompletionPreview(pane, 0);
              }
            } else {
              const step = e.shiftKey ? -1 : 1;
              const next =
                (pane.completionIndex + step + pane.completions.length) %
                pane.completions.length;
              applyCompletionPreview(pane, next);
            }
            renderPanes();
            return;
          }

          // Escape: Dismiss completion list and restore the typed prefix
          if (e.key === "Escape" && pane.completions.length > 0) {
            e.preventDefault();
            pane.input = pane.completionOriginalInput;
            pane.completions = [];
            pane.completionIndex = -1;
            pane.completionBase = "";
            pane.completionOriginalInput = "";
            renderPanes();
            return;
          }

          // ArrowRight / End: Accept inline autosuggestion
          if (
            (e.key === "ArrowRight" || e.key === "End") &&
            inputEl.selectionStart === pane.input.length
          ) {
            const sug = getAutosuggestion(pane.input, pane.cwd);
            if (sug) {
              e.preventDefault();
              pane.input += sug;
              renderPanes();
              return;
            }
          }

          // ArrowUp / ArrowDown: Cycle completions or command history
          if (e.key === "ArrowUp") {
            e.preventDefault();
            if (pane.completions.length > 0) {
              const next =
                (pane.completionIndex - 1 + pane.completions.length) %
                pane.completions.length;
              applyCompletionPreview(pane, next);
            } else if (tab.history.length > 0) {
              if (pane.historyIndex === -1)
                pane.historyIndex = tab.history.length - 1;
              else if (pane.historyIndex > 0) pane.historyIndex--;
              pane.input = tab.history[pane.historyIndex];
            }
            renderPanes();
            return;
          }

          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (pane.completions.length > 0) {
              const next = (pane.completionIndex + 1) % pane.completions.length;
              applyCompletionPreview(pane, next);
            } else if (pane.historyIndex !== -1) {
              if (pane.historyIndex < tab.history.length - 1) {
                pane.historyIndex++;
                pane.input = tab.history[pane.historyIndex];
              } else {
                pane.historyIndex = -1;
                pane.input = "";
              }
            }
            renderPanes();
            return;
          }

          // Enter: Execute command
          if (e.key === "Enter") {
            e.preventDefault();
            const cmdToRun = pane.input;
            pane.input = "";
            pane.completions = [];
            pane.completionIndex = -1;
            pane.completionBase = "";
            pane.completionOriginalInput = "";
            executeCommand(pane, cmdToRun);
            renderAll();
          }
        });

        // Click inside panes (activate pane, run quick-command buttons, click completion)
        panesContainer.addEventListener("contextmenu", (e) => {
          const hitoriCell = e.target.closest("[data-hitori-cell]");
          if (hitoriCell) {
            e.preventDefault();
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "hitori" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "toggle-cell",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                { i: Number(hitoriCell.dataset.i), mode: "shade" },
              );
            }
            return;
          }
          const mineCell = e.target.closest("[data-mine-cell]");
          if (mineCell) {
            e.preventDefault();
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "minesweeper" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "flag",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                {
                  r: Number(mineCell.dataset.r),
                  c: Number(mineCell.dataset.c),
                },
              );
            }
          }
        });

        panesContainer.addEventListener("dblclick", (e) => {
          const mineCell = e.target.closest("[data-mine-cell]");
          if (mineCell) {
            e.preventDefault();
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "minesweeper" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "chord",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                {
                  r: Number(mineCell.dataset.r),
                  c: Number(mineCell.dataset.c),
                },
              );
            }
          }
        });

        panesContainer.addEventListener("click", (e) => {
          const chatAction = e.target.closest("[data-chat-action]");
          if (chatAction) {
            const tab = getActiveTab();
            if (tab && tab.kind === "chat") {
              if (chatAction.dataset.chatAction === "new-session") {
                startNewChatSession(tab);
              } else if (chatAction.dataset.chatAction === "send") {
                const root = getChatRoot(tab);
                const input =
                  root && root.querySelector("input[data-chat-input]");
                if (input) sendChatMessage(tab, input.value);
              } else if (chatAction.dataset.chatAction === "toggle-mode") {
                tab.viewMode = tab.viewMode === "live" ? "text" : "live";
                if (tab.viewMode === "live") tab.liveStartedAt = Date.now();
                renderPanes();
              } else if (chatAction.dataset.chatAction === "meet-live") {
                tab.viewMode = "live";
                if (!tab.liveStartedAt) tab.liveStartedAt = Date.now();
                renderPanes();
              }
            }
            return;
          }

          const chatPrompt = e.target.closest("[data-chat-prompt]");
          if (chatPrompt) {
            const tab = getActiveTab();
            if (tab && tab.kind === "chat") {
              const root = getChatRoot(tab);
              const input =
                root && root.querySelector("input[data-chat-input]");
              if (input) {
                input.value = "";
                tab.chatInput = "";
              }
              sendChatMessage(tab, chatPrompt.dataset.chatPrompt);
            }
            return;
          }

          const chatRoot = e.target.closest("[data-chat-root]");
          if (chatRoot) {
            const tab = getActiveTab();
            if (tab && tab.kind === "chat" && !tab.busy) {
              const input = chatRoot.querySelector("input[data-chat-input]");
              if (input && document.activeElement !== input) input.focus();
            }
            return;
          }

          const mineCell = e.target.closest("[data-mine-cell]");
          if (mineCell) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "minesweeper" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "reveal",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                {
                  r: Number(mineCell.dataset.r),
                  c: Number(mineCell.dataset.c),
                },
              );
            }
            return;
          }

          const sudokuCell = e.target.closest("[data-sudoku-cell]");
          if (sudokuCell) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "sudoku" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "select",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                { i: Number(sudokuCell.dataset.i) },
              );
            }
            return;
          }

          const mazeCell = e.target.closest("[data-maze-cell]");
          if (mazeCell) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "one-way-maze" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "click-cell",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                {
                  r: Number(mazeCell.dataset.r),
                  c: Number(mazeCell.dataset.c),
                },
              );
            }
            return;
          }

          const hitoriCell = e.target.closest("[data-hitori-cell]");
          if (hitoriCell) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              tab.gameId === "hitori" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              window.PortfolioGames.handleAction(
                tab,
                "toggle-cell",
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                { i: Number(hitoriCell.dataset.i), mode: "cycle" },
              );
            }
            return;
          }

          const gameActionBtn = e.target.closest("[data-game-action]");
          if (gameActionBtn) {
            const tab = getActiveTab();
            if (
              tab &&
              tab.kind === "game" &&
              window.PortfolioGames &&
              typeof window.PortfolioGames.handleAction === "function"
            ) {
              const payload = {};
              if (gameActionBtn.dataset.n != null)
                payload.n = gameActionBtn.dataset.n;
              if (gameActionBtn.dataset.i != null)
                payload.i = gameActionBtn.dataset.i;
              if (gameActionBtn.dataset.r != null)
                payload.r = gameActionBtn.dataset.r;
              if (gameActionBtn.dataset.c != null)
                payload.c = gameActionBtn.dataset.c;
              if (gameActionBtn.dataset.mode != null)
                payload.mode = gameActionBtn.dataset.mode;
              window.PortfolioGames.handleAction(
                tab,
                gameActionBtn.dataset.gameAction,
                {
                  render: () => {
                    renderPanes();
                    updateStatusBar();
                  },
                },
                payload,
              );
            }
            return;
          }

          const compItem = e.target.closest("li[data-completion-idx]");
          if (compItem) {
            const pane = getActivePane();
            const idx = Number(compItem.dataset.completionIdx);
            if (pane.completions[idx]) {
              acceptUniqueCompletion(pane, pane.completions[idx]);
              renderPanes();
            }
            return;
          }

          const runBtn = e.target.closest("[data-run-cmd]");
          if (runBtn) {
            const pane = getActivePane();
            executeCommand(pane, runBtn.dataset.runCmd);
            renderAll();
            return;
          }

          const closeBtn = e.target.closest("[data-close-pane]");
          if (closeBtn) {
            closePane(closeBtn.dataset.closePane);
            return;
          }

          const paneEl = e.target.closest("[data-pane-id]");
          if (paneEl) {
            const tab = getActiveTab();
            if (tab.activePaneId !== paneEl.dataset.paneId) {
              tab.activePaneId = paneEl.dataset.paneId;
              renderPanes();
              updateStatusBar();
            } else {
              const inp = paneEl.querySelector("input[data-pane-input]");
              if (inp && document.activeElement !== inp) inp.focus();
            }
          }
        });

        // Tab bar interactions
        const tabBar = document.getElementById("tab-bar");
        tabBar.addEventListener("click", (e) => {
          const closeBtn = e.target.closest("[data-close-tab]");
          if (closeBtn) {
            e.stopPropagation();
            closeTab(closeBtn.dataset.closeTab);
            return;
          }
          const tabEl = e.target.closest("[data-tab-id]");
          if (tabEl) {
            state.activeTabId = tabEl.dataset.tabId;
            renderAll();
          }
        });

        tabBar.addEventListener("dblclick", (e) => {
          const tabEl = e.target.closest("[data-tab-id]");
          if (!tabEl) return;
          const tab = state.tabs.find((t) => t.id === tabEl.dataset.tabId);
          if (!tab) return;
          const newName = prompt("Rename terminal tab:", tab.title);
          if (newName && newName.trim()) {
            tab.title = newName.trim().slice(0, 20);
            renderTabs();
          }
        });

        // Game engines can request a clean return to the terminal.
        window.addEventListener("portfolio:alex-exit", () => {
          const tab = getActiveTab();
          if (tab && tab.kind === "game" && tab.gameId === "alex-adventure") {
            closeTab(tab.id);
          }
        });

        // Explorer tree interactions
        function runExplorerCommand(command) {
          const active = getActiveTab();
          if (active && active.kind) {
            const terminalTab = state.tabs.find((t) => !t.kind);
            if (terminalTab) state.activeTabId = terminalTab.id;
            else createTab();
          }
          executeCommand(getActivePane(), command);
        }

        document
          .getElementById("project-tree")
          .addEventListener("click", (e) => {
            const fileBtn = e.target.closest("[data-tree-file]");
            if (fileBtn) {
              const path = fileBtn.dataset.treeFile;
              selectedTreeFile = path;
              runExplorerCommand(`cat ${path}`);
              renderAll();
              return;
            }

            const dirBtn = e.target.closest("[data-tree-dir]");
            if (!dirBtn) return;
            const path = dirBtn.dataset.treeDir;
            const projectName = dirBtn.dataset.treeProject;
            const wasExpanded = expandedDirs.has(path);
            if (wasExpanded) expandedDirs.delete(path);
            else expandedDirs.add(path);

            if (projectName && !wasExpanded) {
              selectedProject = projectName;
              selectedTreeFile = null;
              runExplorerCommand(`projects show ${projectName}`);
            }
            renderAll();
          });

        // Top bar buttons
        document.getElementById("btn-new-tab").addEventListener("click", () => {
          createTab();
          renderAll();
        });
        document.getElementById("btn-yuki").addEventListener("click", () => {
          openChatTab();
          renderAll();
        });

        document
          .getElementById("btn-split-v")
          .addEventListener("click", () => splitActivePane("vertical"));
        document
          .getElementById("btn-split-h")
          .addEventListener("click", () => splitActivePane("horizontal"));
        document
          .getElementById("btn-theme-toggle")
          .addEventListener("click", toggleScanlines);
        document.getElementById("win-min").addEventListener("click", () => {
          document
            .getElementById("right-pane-group")
            .classList.toggle("md:hidden");
        });
        document.getElementById("win-close").addEventListener("click", () => {
          const pane = getActivePane();
          pane.lines = getInitialBootLines();
          renderPanes();
        });

        // Mobile view toggles
        document
          .getElementById("btn-mobile-term")
          .addEventListener("click", () => {
            document
              .getElementById("left-pane-group")
              .classList.remove("hidden");
            document.getElementById("right-pane-group").classList.add("hidden");
            document
              .getElementById("right-pane-group")
              .classList.remove("flex");
          });
        document
          .getElementById("btn-mobile-info")
          .addEventListener("click", () => {
            document.getElementById("left-pane-group").classList.add("hidden");
            document
              .getElementById("right-pane-group")
              .classList.remove("hidden");
            document.getElementById("right-pane-group").classList.add("flex");
          });

        // Global Keyboard Shortcuts
        document.addEventListener("keydown", (e) => {
          // Ignore keys already consumed by the terminal input (e.g. the Enter
          // that runs `games play ...` must not auto-start the new game tab).
          if (e.defaultPrevented) return;
          const activeGameTab = getActiveTab();
          if (
            activeGameTab &&
            activeGameTab.kind === "game" &&
            window.PortfolioGames &&
            typeof window.PortfolioGames.handleKey === "function"
          ) {
            const handled = window.PortfolioGames.handleKey(activeGameTab, e, {
              render: () => {
                renderPanes();
                updateStatusBar();
              },
            });
            if (handled) return;
          }

          if (activeGameTab && activeGameTab.kind === "game") {
            // Game tabs own the keyboard. Terminal-level shortcuts must not
            // fire while a run is in progress; use the in-game EXIT button.
            return;
          }

          if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "O") {
            e.preventDefault();
            createTab();
            renderAll();
          } else if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "K") {
            e.preventDefault();
            closeTab(state.activeTabId);
          } else if (e.ctrlKey && e.key === "Tab") {
            e.preventDefault();
            const idx = state.tabs.findIndex((t) => t.id === state.activeTabId);
            state.activeTabId = state.tabs[(idx + 1) % state.tabs.length].id;
            renderAll();
          } else if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "D") {
            e.preventDefault();
            splitActivePane("vertical");
          } else if (e.ctrlKey && e.shiftKey && e.key.toUpperCase() === "E") {
            e.preventDefault();
            splitActivePane("horizontal");
          } else if (
            e.ctrlKey &&
            e.shiftKey &&
            (e.key === "ArrowRight" ||
              e.key === "ArrowDown" ||
              e.key === "ArrowLeft" ||
              e.key === "ArrowUp")
          ) {
            e.preventDefault();
            const tab = getActiveTab();
            const idx = tab.panes.findIndex((p) => p.id === tab.activePaneId);
            const delta =
              e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
            tab.activePaneId =
              tab.panes[(idx + delta + tab.panes.length) % tab.panes.length].id;
            renderPanes();
            updateStatusBar();
          }
        });

        // Draggable Splitters
        function setupVerticalSplitter() {
          const splitter = document.getElementById("main-v-splitter");
          const leftPane = document.getElementById("left-pane-group");
          const workspace = document.getElementById("workspace");
          let dragging = false;

          splitter.addEventListener("mousedown", () => {
            dragging = true;
            splitter.classList.add("dragging");
            document.body.style.cursor = "col-resize";
          });
          window.addEventListener("mousemove", (e) => {
            if (!dragging) return;
            const rect = workspace.getBoundingClientRect();
            const pct = Math.min(
              80,
              Math.max(35, ((e.clientX - rect.left) / rect.width) * 100),
            );
            leftPane.style.width = `${pct.toFixed(1)}%`;
          });
          window.addEventListener("mouseup", () => {
            if (!dragging) return;
            dragging = false;
            splitter.classList.remove("dragging");
            document.body.style.cursor = "";
          });
        }

        function setupHorizontalSplitter() {
          const splitter = document.getElementById("right-h-splitter");
          const topPane = document.getElementById("sysinfo-pane");
          const rightGroup = document.getElementById("right-pane-group");
          let dragging = false;

          splitter.addEventListener("mousedown", () => {
            dragging = true;
            splitter.classList.add("dragging");
            document.body.style.cursor = "row-resize";
          });
          window.addEventListener("mousemove", (e) => {
            if (!dragging) return;
            const rect = rightGroup.getBoundingClientRect();
            const pct = Math.min(
              75,
              Math.max(25, ((e.clientY - rect.top) / rect.height) * 100),
            );
            topPane.style.height = `${pct.toFixed(1)}%`;
          });
          window.addEventListener("mouseup", () => {
            if (!dragging) return;
            dragging = false;
            splitter.classList.remove("dragging");
            document.body.style.cursor = "";
          });
        }

        // Live Clock
        function updateClock() {
          const now = new Date();
          const pad = (n) => String(n).padStart(2, "0");
          document.getElementById("top-clock").textContent =
            `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
          const liveTimer = document.querySelector("[data-live-timer]");
          if (liveTimer) {
            const chatTab = state.tabs.find(
              (t) => t.kind === "chat" && t.viewMode === "live",
            );
            const secs = chatTab
              ? Math.floor((Date.now() - (chatTab.liveStartedAt || Date.now())) / 1000)
              : 0;
            liveTimer.textContent = `${pad(Math.floor(secs / 3600))}:${pad(
              Math.floor((secs % 3600) / 60),
            )}:${pad(secs % 60)}`;
          }
        }

        // Boot
        createTab("1: zsh ~");
        renderGithubGrid();
        loadGithubActivity();
        renderAll();
        setupVerticalSplitter();
        setupHorizontalSplitter();
        updateClock();
        setInterval(updateClock, 1000);
      })();
