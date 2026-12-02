// Progressive enhancement: Lynx-style keys. Every page works without it.
(() => {
  // Browsers show their own URL bubble for any <a href> that is hovered or
  // focused. The URL already sits on our status line, so move each href to
  // data-href and navigate from script instead. Without JS, links stay plain.
  const go = (a, newTab) => {
    const url = a.dataset.href;
    // Remember the selected link in this history entry so Back restores it.
    const idx = [...document.querySelectorAll("main a")].indexOf(a);
    try { history.replaceState({ ...history.state, focus: idx }, ""); } catch {}
    if (newTab) open(url, "_blank", "noopener"); else location.href = url;
  };
  for (const a of document.querySelectorAll("a[href]")) {
    a.dataset.href = a.getAttribute("href");
    a.removeAttribute("href");
    a.setAttribute("role", "link");
    if (!a.hasAttribute("tabindex")) a.tabIndex = 0;
    a.addEventListener("click", (e) => { e.preventDefault(); go(a, e.metaKey || e.ctrlKey || e.shiftKey); });
    a.addEventListener("auxclick", (e) => { if (e.button === 1) { e.preventDefault(); go(a, true); } });
  }
  // Accesskeys need a real href to fire, so map them here.
  const byKey = {};
  for (const a of document.querySelectorAll("a[accesskey]")) byKey[a.accessKey.toLowerCase()] = a;

  const links = () => [...document.querySelectorAll("main a")];
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey) return;
    if (e.altKey) {
      const a = byKey[e.code.replace(/^(Key|Digit)/, "").toLowerCase()];
      if (!a) return;
      e.preventDefault(); go(a, false); return;
    }
    const ls = links();
    const i = ls.indexOf(document.activeElement);
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": ls[Math.min(i + 1, ls.length - 1)]?.focus(); break;
      case "ArrowLeft": case "ArrowUp": ls[Math.max(i - 1, 0)]?.focus(); break;
      case "Enter": if (i < 0) return; go(ls[i], false); break;
      case "Backspace": history.back(); break;
      case "m": case "M": location.href = "/"; break;
      default:
        if (!/^[1-9]$/.test(e.key) || !byKey[e.key]) return;
        byKey[e.key].focus();
    }
    e.preventDefault();
  });
  // Lynx keeps the first link selected when a page opens (also on back).
const focusFirst = () => {
    const saved = history.state?.focus;
    const ls = links();
    (ls[saved] || document.querySelector("main [autofocus]") || ls[0])?.focus();
  };
  focusFirst();
  addEventListener("pageshow", focusFirst);
})();
