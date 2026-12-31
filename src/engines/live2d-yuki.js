// Lazy-loaded Live2D Cubism 4 avatar for Yuki (Hiyori Momose - FREE).
// Bundled runtime lives in public/live2d/ and is only fetched when the user
// opens the Yuki chat tab with the avatar enabled.
(function () {
  "use strict";

  const BASE = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  const assetUrl = (path) => `${BASE}/${path}`;
  const CORE_URL = assetUrl("live2d/live2dcubismcore.min.js");
  const FRAMEWORK_URL = assetUrl("live2d/live2d-framework.min.js");
  const MODEL_PATH = assetUrl("live2d/model");
  const MODEL_NAME = "hiyori_free_t08";

  let mounted = false;
  let mountPromise = null;
  let pendingContainer = null;
  let generation = 0;
  let currentTabId = null;
  let speaking = false;
  let speakingPulse = 0;
  let gestureTimer = null;
  let replyClassified = false;
  let chosenReplyMotion = "Flick";
  let tapHandlersRegistered = false;
  const REPLY_GESTURES = ["Tap@Body", "Tap", "Flick@Body"];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(script);
    });
  }

  async function ensureRuntime() {
    if (!window.Live2DCubismCore) await loadScript(CORE_URL);
    if (!window.Live2dWidget) await loadScript(FRAMEWORK_URL);
    return window.Live2dWidget || null;
  }

  function getModel() {
    const widget = window.Live2dWidget;
    if (!widget || !widget.initialized || !widget.scene) return null;
    return widget.scene.getModel(0) || null;
  }

  function playMotion(group, priority = 2) {
    const model = getModel();
    if (!model || typeof model.startRandomMotion !== "function") return false;
    try {
      model.startRandomMotion(group, priority);
      return true;
    } catch {
      return false;
    }
  }

  // The model declares a LipSync parameter (ParamMouthOpenY), but no audio
  // tracks are shipped. Drive it from chat streaming activity instead.
  function patchLipSync(model) {
    const handler = model && model.wavFileHandler;
    if (!handler || handler.__yukiPatched) return;
    const originalGetRms = handler.getRms.bind(handler);
    handler.__yukiPatched = true;
    handler.getRms = () => {
      if (!speaking) return originalGetRms();
      const now = Date.now();
      const lively = now - speakingPulse < 1200;
      const base = lively ? 0.45 : 0.2;
      return base + 0.35 * Math.abs(Math.sin(now / 85));
    };
  }

  function mount(container, tabId, options = {}) {
    if (mounted) return Promise.resolve(true);
    if (mountPromise) {
      if (container === pendingContainer) return mountPromise;
      unmount(); // Cancel an in-flight mount targeting a replaced DOM node.
    }
    if (!container || !container.isConnected) return Promise.resolve(false);

    const gen = generation;
    pendingContainer = container;
    mountPromise = (async () => {
      let widget;
      try {
        widget = await ensureRuntime();
        if (gen !== generation || !widget || mounted || !container.isConnected)
          return mounted;
        const ok = await widget.init({
          canvas: {
            width: options.width || 300,
            height: options.height || 400,
          },
          scale: options.scale || 1.1,
          debug: false,
          target: container,
          cubismCorePath: CORE_URL,
          source: { path: MODEL_PATH, models: [MODEL_NAME] },
        });
        if (gen !== generation || !ok || !container.isConnected) {
          if (ok) unmount();
          return false;
        }
        mounted = true;
        currentTabId = tabId || null;
        const canvas = container.querySelector("canvas");
        if (canvas) {
          canvas.style.width = "100%";
          canvas.style.height = "100%";
          canvas.style.objectFit = "contain";
          canvas.style.objectPosition = options.objectPosition || "center";
          canvas.style.display = "block";
          canvas.setAttribute("aria-label", "Yuki Live2D avatar");
        }
        if (
          typeof options.viewOffsetY === "number" &&
          widget.view &&
          widget.view.viewMatrix
        ) {
          widget.view.viewMatrix.translateRelative(0, options.viewOffsetY);
        }
        patchLipSync(getModel());
        if (!tapHandlersRegistered) {
          widget.on("Body", () => playMotion("Tap@Body", 2));
          widget.on("Head", () => playMotion("Tap", 2));
          widget.on("Other", () => playMotion("Tap", 2));
          tapHandlersRegistered = true;
        }
        return true;
      } catch {
        return false;
      } finally {
        if (gen === generation) {
          mountPromise = null;
          pendingContainer = null;
        }
      }
    })();
    return mountPromise;
  }

  function clearGestureTimer() {
    if (gestureTimer !== null) {
      clearInterval(gestureTimer);
      gestureTimer = null;
    }
  }

  function chooseReplyMotion(text) {
    const s = String(text || "").toLowerCase();
    if (/^(hi|hai|halo|hello|hey|selamat|pagi|siang|sore|malam|yo)\b/.test(s))
      return "Tap";
    if (
      /(terima kasih|makasih|terimakasih|thanks|thank you|mantap|keren|hebat|senang|suka)/.test(
        s,
      )
    )
      return "Tap@Body";
    if (
      /(proyek|project|skill|stack|kode|code|teknologi|tech|github|portofolio|portfolio)/.test(
        s,
      )
    )
      return "Flick@Body";
    return "Flick";
  }

  function unmount() {
    generation++;
    mountPromise = null;
    pendingContainer = null;
    speaking = false;
    speakingPulse = 0;
    replyClassified = false;
    chosenReplyMotion = "Flick";
    clearGestureTimer();
    if (!mounted) return;
    try {
      if (window.Live2dWidget) window.Live2dWidget.release();
    } catch {
      // Ignore teardown errors; the canvas is removed by the framework.
    }
    mounted = false;
    currentTabId = null;
  }

  function react(kind, detail = {}) {
    if (!mounted) return;
    switch (kind) {
      case "greeting":
      case "user-message":
        playMotion("Tap", 2);
        break;
      case "reply-start": {
        speaking = true;
        speakingPulse = Date.now();
        replyClassified = false;
        chosenReplyMotion = chooseReplyMotion(detail.text);
        playMotion(chosenReplyMotion, 3);
        clearGestureTimer();
        let gestureIndex = 0;
        gestureTimer = setInterval(() => {
          if (!speaking || !mounted) {
            clearGestureTimer();
            return;
          }
          playMotion(
            REPLY_GESTURES[gestureIndex % REPLY_GESTURES.length],
            3,
          );
          gestureIndex++;
        }, 3600);
        break;
      }
      case "chunk":
        speaking = true;
        speakingPulse = Date.now();
        if (!replyClassified && detail.text && detail.text.length >= 80) {
          replyClassified = true;
          const motion = chooseReplyMotion(detail.text);
          if (motion !== chosenReplyMotion) {
            chosenReplyMotion = motion;
            playMotion(motion, 3);
          }
        }
        break;
      case "reply-end":
        speaking = false;
        replyClassified = false;
        clearGestureTimer();
        break;
      case "error":
        speaking = false;
        replyClassified = false;
        clearGestureTimer();
        playMotion("FlickDown", 3);
        break;
      default:
        break;
    }
  }

  window.PortfolioYukiLive2D = {
    mount,
    unmount,
    react,
    isMounted: () => mounted,
    isMountedFor: (tabId) => mounted && currentTabId === tabId,
  };
})();
