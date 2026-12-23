/**
 * Spoken first-run walkthrough — the desktop counterpart of the Genzic Voice
 * Translator's onboarding guide.
 *
 * Same shape as that guide, for the same reasons:
 *   * one step per control, each narrated aloud;
 *   * a pulsing glow ring drawn around the control being described, so the
 *     user is looking at the thing they're hearing about;
 *   * a caption card with progress dots and a **Skip** link, always available;
 *   * it advances when narration ENDS rather than on a fixed timer, so the
 *     highlight never runs ahead of the voice;
 *   * narration failing must not strand the guide — it advances anyway.
 *
 * Two things differ because this is a desktop app, not a phone:
 *   * steps declare which rail tab they belong to and the guide switches tabs
 *     itself (the translator does the same for its chat/learning screens);
 *   * narration goes through `JarvisVoice.speak`, which resolves when the line
 *     has finished being spoken — by the neural voice or, offline, by the
 *     Windows one. If nothing could be spoken at all, the step falls back to a
 *     reading-time estimate so the tour still works end to end, silently.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const api = () => window.pywebview && window.pywebview.api;

  // id:      names the step, for its translations in languages.js
  // target:  CSS selector of the control to highlight (null = no highlight)
  // panel:   which rail tab must be showing for that control to exist
  // shape:   'circle' hugs a round control; anything else uses a rounded box
  // caption: 'chat' moves the narration out of the rail and into the empty band
  //          left of the orb. The Settings panel is the one panel whose controls
  //          reach the bottom of the rail, so the caption's usual home sits on
  //          top of them; every other step keeps the rail position.
  const ALL_STEPS = [
    {
      id: "hello",
      target: null, panel: null,
      text: "Hello — I'm Jarvis, your desktop assistant. Let me show you around. " +
            "It takes about five minutes, and you can skip it at any time.",
    },
    {
      // Accurate, not just reassuring: with an AI key set (the very next
      // recommended step), a snippet of a document's content goes to that
      // provider to classify or answer questions about it — and pasting a
      // link, or leaving natural voice on, both reach the internet too.
      // Only the no-key, no-natural-voice, no-pasted-link setup is fully
      // offline. Overclaiming "nothing ever leaves this PC" here would be
      // a privacy promise the app doesn't keep the moment a key is added.
      id: "privacy",
      target: null, panel: null,
      text: "One thing first: every file I read is indexed and searched right here on " +
            "this PC. If you add an AI key, I send the relevant part of a document to " +
            "that provider to classify it or answer your question — without one, nothing is " +
            "sent to any AI. I also reach the internet if you paste a web link, if natural " +
            "voice is on, or to speak this guide in another language.",
    },
    {
      id: "tabs",
      target: ".rail-tabs", panel: "activity", shape: "rounded",
      text: "See that green glowing ring? As I explain each part, it will appear " +
            "around the thing I'm talking about — so keep an eye on the screen and follow along. " +
            "These three tabs are {Activity}, {Files} and {Settings}.",
    },
    {
      id: "pick",
      target: "#pickFolder", panel: "activity",
      text: "Start here. Choose the folder you want me to look after — your Downloads " +
            "folder is the usual one. I'll read everything that lands in it.",
    },
    {
      id: "watch",
      target: "#toggleWatch", panel: "activity",
      text: "This starts and pauses me. While I'm watching, the badge at the top left " +
            "glows, and I pick up every new file within a couple of seconds of it finishing.",
    },
    {
      id: "stats",
      target: "#stats", panel: "activity", shape: "rounded",
      text: "These three counters are how much I've read, how many files I've filed away " +
            "for you, and the total size of everything I know about.",
    },
    {
      id: "organize",
      target: "#organizeNow", panel: "activity",
      text: "{Organize now} goes through the whole folder and files everything into " +
            "subfolders — Invoices, Contracts, Reports, and so on. Files that were already " +
            "there stay put until you press it.",
    },
    {
      id: "reindex",
      target: "#reindex", panel: "activity",
      text: "{Re-index} just re-reads the folder without moving anything. Use it if you've " +
            "changed files outside of me.",
    },
    {
      id: "feed",
      target: "#feed", panel: "activity", shape: "rounded",
      text: "Everything I do appears here. Each entry says what the file was and where it " +
            "went. Click one to reveal it in Explorer, press {Open} to open it, or press " +
            "{Undo} if you disagree with where I put it — that always puts it straight back.",
    },
    {
      id: "search",
      target: "#fileSearch", panel: "files",
      text: "This is the {Files} tab. Search here and I look inside your documents, not just " +
            "at their names — a phrase from page four of a contract, or an amount on an invoice.",
    },
    {
      id: "key",
      target: "#apiKey", panel: "settings", caption: "chat",
      text: "Now {Settings}. Paste an AI key here — Gemini or OpenAI — and I'll read and " +
            "sort your documents far more intelligently. I check the key before saving it, " +
            "and it's encrypted so only you on this computer can use it. " +
            "Without a key I still work, just with simpler rules.",
    },
    {
      id: "folders",
      target: "#categories", panel: "settings", caption: "chat",
      text: "These are the folders I file into. Change them to whatever suits your work — " +
            "they become real subfolders inside the folder I'm watching.",
    },
    {
      id: "confidence",
      target: "#confidence", panel: "settings", caption: "chat",
      text: "This slider is how sure I have to be before I move something. " +
            "Anything below it, I read and remember but leave exactly where it is.",
    },
    {
      id: "auto",
      target: "[data-guide='auto-organize']", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Move new files into folders automatically}. With this ticked, I file each new " +
            "document as it arrives. Untick it, and I still read new files, but they stay " +
            "where they are until you press {Organize now}.",
    },
    {
      id: "subfolders",
      target: "[data-guide='recursive']", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Watch subfolders too}. Ticked, I also read what's in the folders inside your " +
            "main folder, so you can search those as well. I never move files out of them. " +
            "Unticked, I look at the main folder only.",
    },
    {
      id: "launch",
      target: "[data-guide='index-existing']", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Index files already in the folder on launch}. Each time I open, I read anything " +
            "that was added or changed while I was closed. I only read here, I don't move anything.",
    },
    {
      id: "aloud",
      target: "[data-guide='speak-replies']", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Read answers aloud}. Ticked, I speak my answers as well as showing them. " +
            "Untick it, and you just read them on screen.",
    },
    {
      id: "voice",
      target: "#voicePicker", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Voice} is how I sound. Open this list, pick a voice, and I'll say hello in it " +
            "straight away. The list works when {Use the natural voice (needs internet)}, just below, is ticked. " +
            "Without it, I use this computer's own voice.",
    },
    {
      id: "preview",
      target: "#voicePreview", panel: "settings", shape: "rounded", caption: "chat",
      text: "Press {Preview} any time to hear the voice you've chosen.",
    },
    {
      id: "pair",
      target: "#pairSection", panel: "settings", shape: "rounded", caption: "chat",
      text: "{Pair phone} connects a device so it can search this folder while I'm running. " +
            "I show a one-time code, you check a number and press {Allow}, and you can " +
            "revoke any device listed underneath.",
    },
    {
      // The canvas itself, not its `.hero-orb` wrapper: the wrapper is a
      // full-width flex row, so a "circle" ring around it draws a wide stadium
      // instead of hugging the orb.
      id: "orb",
      target: "#heroOrb", panel: "activity", shape: "circle",
      text: "Now the important part. This is me. Ask me anything about your files and I'll " +
            "answer from what's actually inside them, and name the documents I used.",
    },
    {
      id: "asks",
      target: "#quickBtn", panel: "activity", shape: "rounded",
      text: "If you're not sure what to ask, open this for a list of starter questions. " +
            "They're real questions you can click.",
    },
    {
      id: "type",
      target: "#input", panel: "activity",
      text: "Or type here. You can also paste a web link into a question and I'll go and read " +
            "that page before answering. Say organize my folder now, and I'll just do it.",
    },
    {
      id: "mute",
      target: "#muteBtn", panel: "activity",
      text: "This mutes my voice if you'd rather read than listen.",
    },
    {
      id: "replay",
      target: "#guideBtn", panel: "activity", shape: "circle",
      text: "And this gold Ai button opens the guide again whenever you want it. It's also " +
            "where you change the language.",
    },
    {
      id: "end",
      target: null, panel: "activity",
      text: "That's everything. Choose a folder when you're ready, and I'll take it from there.",
    },
  ];

  // What the menu offers. No `steps` means everything.
  const TOPICS = [
    { id: "all", label: "Full tour" },
    { id: "start", label: "Getting started", steps: ["pick", "watch", "stats", "organize", "reindex", "feed"] },
    { id: "ask", label: "Search and ask", steps: ["search", "orb", "asks", "type"] },
    { id: "settings", label: "Settings", steps: ["key", "folders", "confidence", "auto", "subfolders",
      "launch", "aloud", "voice", "preview"] },
    { id: "pair", label: "Pair a phone", steps: ["pair"] },
  ];

  // A stop about something that isn't on screen would confuse: phone pairing is
  // hidden on most installs (see api.phone_pairing), and a narrow browser
  // window showing the demo has no left side at all. Settled on start.
  let STEPS = ALL_STEPS;
  function visibleSteps(topicId) {
    const topic = TOPICS.find((t) => t.id === topicId);
    const rail = document.querySelector(".rail");
    const noRail = !rail || getComputedStyle(rail).display === "none";
    return ALL_STEPS.filter((s) => {
      if (topic && topic.steps && !topic.steps.includes(s.id)) return false;
      if (!s.target) return true;
      const node = document.querySelector(s.target);
      if (!node || (noRail && rail && rail.contains(node))) return false;
      return s.id !== "pair" || !node.hidden;
    });
  }

  // "Voice language": what the guide speaks and its captions are written in.
  // The words on the rest of the screen are words.js, chosen separately.
  const L = window.JarvisLanguages;
  const SAVED = "jarvisGuideLang";
  let voiceLang = "en-US";
  try {
    const saved = localStorage.getItem(SAVED);
    if (L.known(saved)) voiceLang = saved;
  } catch (err) { /* nothing kept */ }
  const say = (english) => L.menu(english, voiceLang);
  const words = (step) => L.line(step.id, step.text, voiceLang, window.JarvisWords.lang);

  // Reading-time fallback when there is no voice on this machine, so a silent
  // tour still paces like a spoken one instead of flying past.
  const WORDS_PER_MINUTE = 150;
  const MIN_STEP_MS = 2600;

  let index = 0;
  let running = false;
  // Set while the tab is in the background. Browsers keep SpeechSynthesis
  // running in hidden tabs, so without this a backgrounded copy of the demo
  // (the gallery flyout, a tab the visitor switched away from) carries on
  // narrating over whichever copy they are actually looking at.
  let paused = false;
  // Bumped per step so a narration promise that settles late (because its step
  // was skipped past) can't advance the tour a second time.
  let narrationId = 0;
  let timer = 0;
  let pulseRaf = 0;
  let onDone = null;

  function els() {
    return {
      layer: $("guideLayer"),
      ring: $("guideRing"),
      caption: $("guideCaption"),
      text: $("guideText"),
      dots: $("guideDots"),
    };
  }

  function showPanel(panel) {
    if (!panel) return false;
    const tab = document.querySelector('.tab[data-panel="' + panel + '"]');
    if (!tab || tab.classList.contains("is-active")) return false;
    tab.click();
    return true;
  }

  /**
   * Draw the ring around `target`.
   *
   * `scroll` MUST stay false when re-placing from a scroll handler: scrolling
   * an element into view fires another scroll event, which would call this
   * again — a feedback loop that pins the renderer at 100% and freezes the
   * whole window. Only a new step scrolls.
   */
  function placeRing(target, shape, scroll) {
    const { ring } = els();
    if (!target) {
      ring.hidden = true;
      return null;
    }
    const node = document.querySelector(target);
    if (!node) {
      ring.hidden = true;
      return null;
    }
    // A control inside a scrolling panel may be out of view; bring it into the
    // middle before measuring, or the ring lands on empty space.
    if (scroll) node.scrollIntoView({ block: "center", inline: "nearest" });
    const r = node.getBoundingClientRect();
    if (!r.width || !r.height) {
      ring.hidden = true;
      return null;
    }
    const pad = 6;
    ring.style.left = r.left - pad + "px";
    ring.style.top = r.top - pad + "px";
    ring.style.width = r.width + pad * 2 + "px";
    ring.style.height = r.height + pad * 2 + "px";
    ring.style.borderRadius =
      shape === "circle" ? Math.min(r.width, r.height) / 2 + pad + "px" : "14px";
    ring.hidden = false;
    return r;
  }

  /**
   * Put the narration where it doesn't cover what it's describing.
   *
   * Default is the rail's empty lower half (see .guide-caption). Steps marked
   * `caption: "chat"` move into the band between the chat column's left edge
   * and the orb.
   *
   * The band has to be measured, not assumed. #heroOrb is a full-width canvas
   * and orb.js draws a circle of radius min(w, h) / 2 centred inside it, so the
   * element's own rect says nothing about where the visible orb starts. And
   * because the orb now fills the column, how much room is left beside it
   * depends on the window: wide and short leaves plenty, tall leaves little.
   *
   * So this walks candidate slots down the column and keeps the one that can be
   * widest without touching the circle — clearance against a circle depends on
   * height, and the arc gives more room away from the centre line. Ties go to
   * the topmost slot, which is where the orb is smallest on a short window.
   * If even the best slot is too narrow to read in, the caption stays in the
   * rail rather than being squeezed over the orb.
   */
  function placeCaption(step) {
    const { caption } = els();
    const rail = () => {
      caption.classList.remove("is-chat");
      caption.style.left = "";
      caption.style.top = "";
      caption.style.width = "";
    };
    if (!step || step.caption !== "chat") return rail();

    const chat = document.querySelector(".chat");
    const head = document.querySelector(".chat-head");
    const orb = $("heroOrb");
    if (!chat || !head || !orb) return rail();
    const c = chat.getBoundingClientRect();
    const o = orb.getBoundingClientRect();
    if (!o.width || !o.height) return rail();

    const GAP = 18;
    const MIN_WIDTH = 150;
    const MAX_WIDTH = 300;
    const r = Math.min(o.width, o.height) / 2;
    const cx = o.left + o.width / 2;
    const cy = o.top + o.height / 2;

    // The slot must clear the header, and stop above the hint under the orb.
    const hint = $("heroHint");
    const top0 = head.getBoundingClientRect().bottom + 10;
    const hintRect = hint ? hint.getBoundingClientRect() : null;
    const bottom0 = (hintRect && hintRect.height ? hintRect.top : c.bottom) - 12;
    const height = caption.offsetHeight || 140;
    if (bottom0 - top0 < height) return rail();

    // Leftmost point of the circle across the vertical span [t, t + height].
    const circleLeftOver = (t) => {
      let left = Infinity;
      for (let y = t; y <= t + height; y += 8) {
        const dy = Math.abs(y - cy);
        left = Math.min(left, dy >= r ? Infinity : cx - Math.sqrt(r * r - dy * dy));
      }
      return left;
    };

    let best = null;
    for (let t = top0; t <= bottom0 - height; t += 10) {
      const width = Math.min(MAX_WIDTH, circleLeftOver(t) - c.left - GAP * 2);
      if (!best || width > best.width + 0.5) best = { top: t, width: width };
    }
    if (!best || best.width < MIN_WIDTH) return rail();

    caption.classList.add("is-chat");
    caption.style.left = c.left + GAP + "px";
    caption.style.width = best.width + "px";
    caption.style.top = best.top + "px";
  }

  function renderDots() {
    const { dots } = els();
    dots.innerHTML = "";
    STEPS.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.className = "guide-dot" + (i === index ? " is-active" : "");
      dots.appendChild(dot);
    });
  }

  function estimateMs(text) {
    // Chinese and Japanese put no spaces between words, so counting words there
    // finds two or three and the safety timer below would cut the voice off.
    const signs = (text.match(/[\u3040-\u30ff\u3400-\u9fff]/g) || []).length;
    const count = signs > 10 ? signs / 1.8 : text.split(/\s+/).length;
    return Math.max(MIN_STEP_MS, (count / WORDS_PER_MINUTE) * 60000);
  }

  /** Best-effort: ask Python to synthesize `text` in the background now, so
   * it's already cached by the time it's actually spoken. Safe to call even
   * with no natural voice configured — tts_prefetch degrades to a no-op. */
  function prefetch(text) {
    if (!text || !api() || !api().tts_prefetch) return;
    try {
      api().tts_prefetch(text, voiceLang);
    } catch (err) {
      /* best effort only */
    }
  }

  async function runStep(i) {
    if (!running || paused) return;
    index = i;
    const step = STEPS[i];

    // Generation is far faster than a step takes to narrate, so warming the
    // NEXT line now means it's already on disk by the time this one ends —
    // turning "one network round trip per step" into "one for the whole
    // tour" (the very first line, which nothing could have prefetched
    // ahead of, unless prewarm() below already got to it).
    prefetch(STEPS[i + 1] && words(STEPS[i + 1]));

    // Switching tabs re-lays out the rail; measure only after that has landed,
    // otherwise the ring is drawn against the panel we just left.
    if (showPanel(step.panel)) await new Promise((r) => setTimeout(r, 90));
    if (!running || paused) return;

    const { text } = els();
    const line = words(step);
    text.textContent = line;
    text.lang = voiceLang;
    renderDots();
    placeCaption(step);
    placeRing(step.target, step.shape, true);
    // The scroll started above is smooth/asynchronous in some cases, so
    // re-measure once it has settled rather than trusting the first rect.
    setTimeout(() => {
      if (!running || index !== i) return;
      placeRing(step.target, step.shape, false);
      placeCaption(step);
    }, 260);

    clearTimeout(timer);
    const mine = ++narrationId;

    // Belt and braces: if the voice engine dies mid-line the promise may never
    // settle, so a generous timer takes over rather than stranding the tour.
    timer = setTimeout(() => advance(), estimateMs(line) * 3 + 8000);

    let spoken = false;
    try {
      spoken = await window.JarvisVoice.speak(line, voiceLang);
    } catch (err) {
      spoken = false;
    }
    if (!running || paused || narrationId !== mine) return;
    clearTimeout(timer);

    if (spoken) {
      // Narration finished — a beat before the next step so it doesn't feel
      // like one long unbroken sentence.
      timer = setTimeout(() => advance(), 450);
    } else {
      // Nothing was spoken (no voice on this machine, or it was cancelled by a
      // new utterance): pace the step by reading time so a silent tour still
      // works end to end.
      timer = setTimeout(() => advance(), estimateMs(line));
    }
  }

  function advance() {
    if (!running || paused) return;
    clearTimeout(timer);
    if (index < STEPS.length - 1) runStep(index + 1);
    else stop(true);
  }

  function stop(completed) {
    if (!running) return;
    running = false;
    narrationId++;
    clearTimeout(timer);
    cancelAnimationFrame(pulseRaf);
    const { layer, ring } = els();
    layer.hidden = true;
    ring.hidden = true;
    // Back to the rail, so a replay doesn't start out beside the orb.
    placeCaption(null);
    document.body.classList.remove("guide-active");
    window.JarvisVoice.stop();
    try {
      api().finish_guide();
    } catch (err) {
      /* window closing */
    }
    if (onDone) onDone(completed);
  }

  function start(options) {
    if (running) return;
    STEPS = visibleSteps((options || {}).topic);
    if (!STEPS.length) return;
    onDone = (options || {}).onDone || null;
    running = true;
    paused = false;
    index = 0;
    const { layer } = els();
    layer.hidden = false;
    $("guideSkip").textContent = say("Skip");
    document.body.classList.add("guide-active");
    // Re-place the ring on scroll and resize: the window is freely resizable
    // and the panels scroll, and a ring measured once ends up pointing at
    // nothing the moment either happens.
    runStep(0);
  }

  function reposition() {
    if (!running) return;
    const step = STEPS[index];
    placeRing(step.target, step.shape, false);
    placeCaption(step);
  }
  window.addEventListener("resize", reposition);
  document.addEventListener("scroll", reposition, true);

  // Going into the background silences the tour rather than letting it run on
  // unheard; coming back re-narrates the step the visitor was left on, so they
  // hear a whole step instead of rejoining halfway through a sentence.
  function pause(hidden) {
    if (!running) return;
    if (hidden) {
      paused = true;
      clearTimeout(timer);
      // Invalidate the in-flight narration so its promise can't advance the
      // tour once it settles.
      narrationId++;
      window.JarvisVoice.stop();
    } else if (paused) {
      paused = false;
      runStep(index);
    }
  }
  document.addEventListener("visibilitychange", () => pause(document.hidden));

  /** Warm the first couple of lines as early as possible — called from
   * app.js right after boot(), well before the tour actually starts (it
   * waits out the first-launch name exchange, or a 700ms delay), so step 0
   * has a real head start instead of paying its network round trip at the
   * exact moment the operator is looking at the screen waiting for it. */
  function prewarm() {
    STEPS.slice(0, 2).forEach((s) => prefetch(words(s)));
  }

  // ---------------------------------------------------------------- menu

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  let menu = null;
  let noteId = 0;

  function closeMenu() {
    if (!menu) return;
    menu.remove();
    menu = null;
    $("guideBtn").focus();
  }

  /** Say so when speaking this language needs the internet, or can't be done. */
  async function voiceNote(node) {
    const mine = ++noteId;
    node.hidden = true;
    let how = "ok";
    try {
      if (api() && api().guide_voice) how = (await api().guide_voice(voiceLang)).how;
    } catch (err) {
      /* the menu works without the note */
    }
    if (mine !== noteId) return;
    node.textContent = how === "internet"
      ? say("This computer has no voice of its own for this language, so Jarvis uses the internet to speak it. Only the guide's words are sent.")
      : how === "none"
      ? say("This browser has no voice for this language, so the guide shows the words without sound.")
      : "";
    node.hidden = !node.textContent;
  }

  function languageBox(label, id, value, onChange) {
    const box = make("div", "guide-menu-lang");
    const name = make("label", "", say(label));
    name.htmlFor = id;
    const pick = make("select");
    pick.id = id;
    L.LANGS.forEach((l) => {
      const option = make("option", "", l.label);
      option.value = l.code;
      option.lang = l.code;
      pick.appendChild(option);
    });
    pick.value = value;
    pick.addEventListener("change", () => onChange(pick.value));
    box.appendChild(name);
    box.appendChild(pick);
    return box;
  }

  /** The guide's menu: what to see, and the two languages. */
  function openMenu(onPick, focusId) {
    if (running) stop(false);
    window.JarvisVoice.stop();
    if (menu) menu.remove();
    menu = make("div", "guide-menu");
    menu.lang = voiceLang;
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.setAttribute("aria-labelledby", "guideMenuTitle");
    menu.addEventListener("click", (e) => { if (e.target === menu) closeMenu(); });
    const card = make("div", "guide-menu-card");
    const atom = $("guideBtn").querySelector("svg").cloneNode(true);
    atom.classList.add("guide-menu-atom");
    card.appendChild(atom);
    const title = make("h2", "", say("Jarvis guide"));
    title.id = "guideMenuTitle";
    card.appendChild(title);
    card.appendChild(make("p", "guide-menu-ask", say("What would you like to see? Turn your sound on to hear Jarvis.")));

    TOPICS.filter((t) => visibleSteps(t.id).length).forEach((t, i) => {
      const go = make("button", "guide-menu-topic" + (i ? "" : " is-first"), say(t.label));
      go.type = "button";
      go.addEventListener("click", () => { closeMenu(); onPick(t.id); });
      card.appendChild(go);
    });

    const langs = make("div", "guide-menu-langs");
    langs.appendChild(languageBox("Voice language", "guideVoiceLang", voiceLang, (next) => {
      voiceLang = next;
      try { localStorage.setItem(SAVED, next); } catch (err) { /* this visit only */ }
      openMenu(onPick, "guideVoiceLang");
    }));
    langs.appendChild(languageBox("Text language", "guideTextLang", window.JarvisWords.lang, (next) => {
      window.JarvisWords.choose(next);
    }));
    card.appendChild(langs);
    const note = make("p", "guide-menu-note");
    note.setAttribute("role", "status");
    card.appendChild(note);
    voiceNote(note);

    const close = make("button", "guide-menu-close", say("Close"));
    close.type = "button";
    close.addEventListener("click", closeMenu);
    card.appendChild(close);
    menu.appendChild(card);
    document.body.appendChild(menu);
    ((focusId && $(focusId)) || card.querySelector(".is-first")).focus();
  }

  window.JarvisGuide = {
    start: start,
    openMenu: openMenu,
    closeMenu: closeMenu,
    get menuOpen() { return !!menu; },
    skip: () => stop(false),
    pause: pause,   // also used when the window is closed to the tray
    prewarm: prewarm,
    get running() { return running; },
    get steps() { return visibleSteps().length; },
  };
})();
