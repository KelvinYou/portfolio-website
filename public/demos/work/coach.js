// Coachmark: a blue ring on the next thing to press; the demo itself is never
// dimmed, or the homepage opens on what looks like a disabled panel.
// A page lists its steps as
// [selector, 中文, English, test?]; the first one on screen and not disabled wins.
window.coach = (steps) => {
  document.head.insertAdjacentHTML(
    "beforeend",
    `<style>
body{position:relative}
.cm-layer{position:absolute;inset:0;overflow:hidden;z-index:100;pointer-events:none}
.cm-spot,.cm-tip{position:absolute;border-radius:12px}
.cm-spot{box-shadow:0 0 0 2px white,0 0 0 5px var(--blue)}
.cm-tip{display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100% - 24px);padding:10px 10px 10px 16px;background:white;color:var(--ink);font:600 14px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px #10182830;pointer-events:auto}
.cm-tip::before{content:"";position:absolute;left:var(--arrow);bottom:-6px;width:12px;height:12px;background:white;transform:translateX(-50%) rotate(45deg)}
.cm-tip.below::before{top:-6px;bottom:auto}
.cm-tip button{display:grid;place-items:center;flex:none;width:32px;height:32px;padding:0;border:none;border-radius:7px;background:transparent;color:var(--mut);font:400 22px/1 system-ui;cursor:pointer}
.cm-tip button:hover,.cm-tip button:focus-visible{background:var(--wash);color:var(--ink)}
</style>`,
  );
  const main = document.querySelector("main");
  const layer = document.createElement("div");
  layer.className = "cm-layer";
  layer.innerHTML =
    '<div class="cm-spot"></div><div class="cm-tip"><span id="cm-label" role="status"></span><button type="button">×</button></div>';
  const [spot, tip] = layer.children;
  document.body.append(layer);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let target;
  let lastLabel;
  function clearTarget() {
    target?.classList.remove("cm-target");
    target?.removeAttribute("aria-describedby");
    target = null;
    layer.hidden = true;
  }
  let off = false;
  function place() {
    if (off) return;
    let el, step;
    for (step of steps) {
      el = document.querySelector(step[0]);
      if (el && !el.disabled && (!step[3] || step[3]())) break;
      el = null;
    }
    if (!el) {
      lastLabel = null;
      return clearTarget();
    }
    const changed = target !== el;
    if (changed) {
      clearTarget();
      target = el;
      target.classList.add("cm-target");
      target.setAttribute("aria-describedby", "cm-label");
    }
    layer.hidden = false;
    const en = document.documentElement.lang === "en";
    const label = en ? step[2] : step[1];
    if (tip.firstChild.textContent !== label)
      tip.firstChild.textContent = label;
    tip.lastChild.setAttribute("aria-label", en ? "Hide hints" : "关掉提示");
    const r = el.getBoundingClientRect();
    const origin = layer.getBoundingClientRect();
    const top = r.top - origin.top;
    const bottom = r.bottom - origin.top;
    Object.assign(spot.style, {
      left: r.left - 5 + "px",
      top: top - 5 + "px",
      width: r.width + 10 + "px",
      height: r.height + 10 + "px",
    });
    const center = r.left + r.width / 2;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const left = Math.max(
      12,
      Math.min(center - w / 2, layer.clientWidth - w - 12),
    );
    const below =
      top < h + 32 ||
      (bottom + h + 32 <= layer.clientHeight && top < layer.clientHeight / 2);
    if (!calm.matches && label !== lastLabel) {
      tip.animate(
        [
          { opacity: 0, transform: "translateY(" + (below ? -7 : 7) + "px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 220, easing: "ease-out" },
      );
    }
    lastLabel = label;
    tip.classList.toggle("below", below);
    tip.style.left = left + "px";
    tip.style.top = (below ? bottom + 21 : top - h - 21) + "px";
    tip.style.setProperty(
      "--arrow",
      Math.max(18, Math.min(center - left, w - 18)) + "px",
    );
  }
  function dismiss() {
    off = true;
    lastLabel = null;
    clearTarget();
  }
  tip.lastChild.onclick = dismiss;
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && target) dismiss();
  });
  document.addEventListener(
    "click",
    (event) => {
      if (
        target &&
        !target.contains(event.target) &&
        !tip.contains(event.target)
      )
        dismiss();
    },
    true,
  );
  new ResizeObserver(place).observe(main);
  window.addEventListener("resize", place);
  document.addEventListener("scroll", place, true);
  main.addEventListener(
    "click",
    (event) => {
      if (!event.target.closest("#reset, [data-do=reset]")) return;
      off = false;
      setTimeout(place);
    },
    true,
  );
  new MutationObserver(place).observe(main, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["disabled", "aria-pressed", "class"],
  });

  main.addEventListener("input", place);
  place();
};
