// Entry point bundled by Vite.
// These are classic side-effect scripts that register themselves on `window`,
// so import order matters: levels -> adventure -> maze -> chatbot -> games -> UI.
import "./engines/alex-adventure-levels.js";
import "./engines/alex-adventure.js";
import "./engines/one-way-maze.js";
import "./engines/chatbot.js";
import "./engines/live2d-yuki.js";
import "./game.js";
import "./app.js";
