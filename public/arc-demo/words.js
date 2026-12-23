/**
 * "Text language": shows the app's own words in the chosen language.
 *
 * The app keeps writing English into the page as it always has; this watches
 * the page and swaps each phrase it knows (languages.js) for the chosen
 * language. A phrase it does not know is left alone, so a file name, an answer
 * or a client's own folder name is never touched.
 */
(function () {
  const L = window.JarvisLanguages;
  const SAVED = "jarvisTextLang";
  // The user's own content, and the guide, which has a language of its own.
  const LEAVE = "#turns, .item-name, .item-note, #voicePicker, #categories, #brandName, #brandSub, " +
    "#chatTitle, #versionNote, #pairCode, #pairCheck, #pairAskName, #pairFolder, .guide-layer, .guide-menu, script, style";
  // A pill holds either a status or the client's own category name.
  const STATUS = /^(removed|undone|restored|error|indexed|not filed · [^]+)$/;
  const ATTRS = ["placeholder", "title", "aria-label"];

  const original = new WeakMap();   // node -> { key: { en, shown } }
  const backwards = new Map();      // a translation we showed -> its English
  let lang = "en-US";
  try {
    const saved = localStorage.getItem(SAVED);
    if (L.known(saved)) lang = saved;
  } catch (err) { /* nothing kept */ }

  function shownFor(english, node) {
    if (lang === "en-US") return english;
    const host = node.nodeType === 3 ? node.parentElement : node;
    return english.split("\n").map((part) => {
      const core = part.trim();
      if (!core) return part;
      if (host && host.closest(".item-cat") && !STATUS.test(core)) return part;
      const said = L.screen(core.replace(/\s+/g, " "), lang);
      if (said === null) return part;
      return part.replace(core, () => said);
    }).join("\n");
  }

  function swap(node, key, value, write) {
    const held = original.get(node) || {};
    const last = held[key];
    // Changed by the app since we last looked: that is the new English, unless
    // it put back a phrase it had read off the page while translated.
    const english = last && last.shown === value ? last.en : backwards.get(value) || value;
    const shown = shownFor(english, node);
    held[key] = { en: english, shown: shown };
    original.set(node, held);
    if (shown !== english) backwards.set(shown, english);
    if (shown !== value) write(shown);
  }

  function visit(node) {
    if (node.nodeType === 3) {
      const host = node.parentElement;
      if (!host || !node.nodeValue.trim() || host.closest(LEAVE)) return;
      swap(node, "text", node.nodeValue, (v) => { node.nodeValue = v; });
      return;
    }
    if (node.nodeType !== 1) return;
    if (!node.closest(LEAVE)) {
      ATTRS.forEach((a) => {
        if (node.hasAttribute(a)) swap(node, a, node.getAttribute(a), (v) => node.setAttribute(a, v));
      });
    }
    node.childNodes.forEach(visit);
  }

  function choose(next) {
    if (!L.known(next)) return;
    lang = next;
    try { localStorage.setItem(SAVED, next); } catch (err) { /* this visit only */ }
    document.documentElement.lang = next;
    visit(document.body);
  }

  new MutationObserver((list) => {
    if (lang === "en-US") return;
    list.forEach((m) => {
      if (m.type === "childList") m.addedNodes.forEach(visit);
      else if (m.type === "characterData") visit(m.target);
      else visit(m.target);
    });
  }).observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS,
  });
  if (lang !== "en-US") choose(lang);

  window.JarvisWords = { choose: choose, get lang() { return lang; } };
})();
