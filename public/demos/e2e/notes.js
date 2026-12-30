// Shared behaviour: language, table of contents. Pages listen for "langchange" on document.
const Site = { en: false };
(() => {
  const id = (x) => document.getElementById(x),
    all = (s) => [...document.querySelectorAll(s)],
    asked = new URLSearchParams(location.search).get("lang");
  let want = true;
  try {
    want = asked ? asked === "en" : localStorage.getItem("notes-en") !== "0";
  } catch {
    want = asked !== "zh";
  }
  const only = document.documentElement.dataset.only;
  Site.en = !only && want;
  if (only) id("lang").hidden = true; // a Chinese-only page keeps the reader's choice for the next page
  all("[data-en]").forEach((e) => (e.dataset.zh = e.innerHTML));
  all("[data-ph-en]").forEach((e) => (e.dataset.phZh = e.placeholder));
  const ATTR = [
    ["alt", "altEn"],
    ["data-l", "lEn"],
    ["aria-label", "alEn"],
  ].map(([n, k]) => [
    n,
    k,
    all(
      "[" +
        { altEn: "data-alt-en", lEn: "data-l-en", alEn: "data-al-en" }[k] +
        "]",
    ).map((e) => [e, e.getAttribute(n)]),
  ]);
  Site.lang = () => {
    const en = Site.en;
    document.documentElement.lang = en ? "en" : "zh-CN";
    all("[data-en]").forEach(
      (e) => (e.innerHTML = en ? e.dataset.en : e.dataset.zh),
    );
    all("[data-ph-en]").forEach((e) => {
      e.placeholder = en ? e.dataset.phEn : e.dataset.phZh;
      e.setAttribute("aria-label", e.placeholder);
    });
    all("img[data-src-en]").forEach((e) => {
      e.dataset.srcZh ??= e.getAttribute("src");
      e.src = en ? e.dataset.srcEn : e.dataset.srcZh;
    });
    ATTR.forEach(([n, k, L]) =>
      L.forEach(([e, zh]) => e.setAttribute(n, en ? e.dataset[k] : zh)),
    );
    all("a[data-keep]").forEach(
      (a) => (a.search = (only ? want : en) ? "?lang=en" : "?lang=zh"),
    );
    const t = document.querySelector("title");
    if (t.dataset.en) document.title = en ? t.dataset.en : t.dataset.zh;
    id("lang").textContent = en ? "中文" : "English";
    document.dispatchEvent(new Event("langchange"));
  };
  id("lang").onclick = () => {
    Site.en = !Site.en;
    try {
      localStorage.setItem("notes-en", Site.en ? "1" : "0");
    } catch {}
    const u = new URL(location.href);
    u.searchParams.set("lang", Site.en ? "en" : "zh");
    history.replaceState(null, "", u);
    Site.lang();
  };
  all("details").forEach((d) =>
    d.addEventListener("toggle", () => dispatchEvent(new Event("resize"))),
  ); // charts inside measure themselves again
  const toc = id("toc");
  if (toc) {
    const links = all("#toc ol a"),
      spy = () => {
        let n = 0;
        const on = links.filter((a) => a.offsetParent || !toc.open);
        on.forEach((a, i) => {
          if (id(a.hash.slice(1)).getBoundingClientRect().top < 160) n = i;
        });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
          n = on.length - 1;
        links.forEach((a) =>
          a === on[n]
            ? a.setAttribute("aria-current", "location")
            : a.removeAttribute("aria-current"),
        );
      };
    const small = matchMedia("(max-width:1080px)"),
      fold = () => (toc.open = !small.matches);
    small.addEventListener("change", fold);
    fold();
    addEventListener("scroll", spy, { passive: true });
    links.forEach((a) =>
      a.addEventListener("click", () => {
        if (small.matches) toc.open = false;
      }),
    );
    spy();
  }
})();
