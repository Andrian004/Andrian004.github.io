// Yuki // assistant API client
// Base URL: http://localhost:8123 (Elysia, SSE streaming chat + session storage)
(function () {
  "use strict";

  // const API_BASE = "http://localhost:8123";
  const API_BASE = "https://porto-api.wowocs.web.id";
  const SESSION_STORAGE_KEY = "portfolio.yuki.sessionId";

  function getSessionId() {
    try {
      const id = localStorage.getItem(SESSION_STORAGE_KEY);
      return id && id.trim() ? id.trim() : null;
    } catch {
      return null;
    }
  }

  function setSessionId(id) {
    if (!id) return;
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, id);
    } catch {
      // Storage can be unavailable (private mode / blocked cookies).
    }
  }

  function clearSessionId() {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  // Fetch the persisted conversation so a refreshed page shows previous context.
  async function loadSession() {
    const sessionId = getSessionId();
    if (!sessionId) return { sessionId: null, messages: [], offline: false };

    try {
      const response = await fetch(
        `${API_BASE}/sessions/${encodeURIComponent(sessionId)}`,
      );
      if (response.status === 404 || response.status === 400) {
        clearSessionId();
        return { sessionId: null, messages: [], offline: false };
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const messages = Array.isArray(data.messages)
        ? data.messages.map((m) => ({
            role: m.senderType === "USER" ? "user" : "bot",
            content: typeof m.content === "string" ? m.content : "",
          }))
        : [];
      const id = data.id || sessionId;
      setSessionId(id);
      return { sessionId: id, messages, offline: false };
    } catch (err) {
      // Keep the stored session on network errors; it may work on the next send.
      return { sessionId, messages: [], offline: true, error: err };
    }
  }

  // Parse the `text/event-stream` response from POST /chat.
  async function consumeSse(response, onChunk) {
    if (!response.body || typeof response.body.getReader !== "function") {
      const text = await response.text();
      const dataLines = [];
      text.split(/\r?\n/).forEach((line) => {
        if (line.startsWith("data:"))
          dataLines.push(line.slice(5).replace(/^ /, ""));
      });
      const full = dataLines.join("\n");
      if (full) onChunk(full);
      return full;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let eventType = "";
    let dataLines = [];
    let fullText = "";

    function flushEvent() {
      if (dataLines.length === 0) return;
      const payload = dataLines.join("\n");
      dataLines = [];
      if (!eventType || eventType === "message") {
        fullText += payload;
        if (payload) onChunk(payload);
      }
      eventType = "";
    }

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let idx;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, idx).replace(/\r$/, "");
        buffer = buffer.slice(idx + 1);
        if (line === "") {
          flushEvent();
        } else if (line.startsWith("event:")) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).replace(/^ /, ""));
        }
      }
    }
    buffer += decoder.decode();
    if (buffer) {
      const line = buffer.replace(/\r$/, "");
      if (line.startsWith("data:"))
        dataLines.push(line.slice(5).replace(/^ /, ""));
    }
    flushEvent();
    return fullText;
  }

  // Send one message to /chat, capture `x-session-id` from the response headers,
  // persist it in localStorage, and stream reply chunks via onChunk.
  async function sendMessage(content, options = {}) {
    const {
      onChunk = () => {},
      signal,
      retryOnInvalidSession = true,
    } = options;
    let sessionId = getSessionId();

    const response = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(sessionId ? { content, sessionId } : { content }),
      signal,
    });

    // If a previously stored session is no longer valid, start a fresh one.
    if (
      !response.ok &&
      sessionId &&
      retryOnInvalidSession &&
      (response.status === 400 || response.status === 404)
    ) {
      clearSessionId();
      return sendMessage(content, {
        onChunk,
        signal,
        retryOnInvalidSession: false,
      });
    }

    // CORS exposes this header (`Access-Control-Expose-Headers: X-Session-Id`),
    // so it is readable from the browser on the very first message.
    const returnedSessionId =
      response.headers.get("x-session-id") ||
      response.headers.get("X-Session-Id");
    if (returnedSessionId) {
      sessionId = returnedSessionId;
      setSessionId(sessionId);
    }

    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.text();
        detail = body ? `: ${body.slice(0, 160)}` : "";
      } catch {}
      throw new Error(`Yuki API responded with ${response.status}${detail}`);
    }

    const text = await consumeSse(response, onChunk);
    return { sessionId, text };
  }

  window.PortfolioChatbot = {
    API_BASE,
    SESSION_STORAGE_KEY,
    getSessionId,
    setSessionId,
    clearSessionId,
    loadSession,
    sendMessage,
  };
})();
