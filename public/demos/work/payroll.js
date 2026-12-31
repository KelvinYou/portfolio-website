// Each department has a stable hue. Payment status stays independent of it.
window.payrollChart = function (box, L, money, num) {
  const palette = {
    Design: "#9264ca",
    Engineering: "#396ad5",
    Sales: "#cb841e",
    Finance: "#148879",
    Support: "#289bb9",
    Operations: "#5857b4",
  };
  let selected = null;
  let groups = [];
  const share = (g) => g.percent.toFixed(1) + "%";

  function render(rows, total, paid, processing) {
    const teams = new Map();
    rows.forEach((r, index) => {
      const key = r.team[1];
      if (!teams.has(key))
        teams.set(key, {
          key,
          name: L(...r.team),
          sum: 0,
          people: [],
          waiting: false,
        });
      const g = teams.get(key);
      g.sum += num(r.amt);
      g.people.push(r);
      if (processing && index >= paid) g.waiting = true;
    });
    groups = [...teams.values()];
    // Only the label slots have a minimum height. Both ribbon ends use the same scale.
    const scale = 168;
    let height = 0;
    for (const g of groups) {
      g.percent = (g.sum / total) * 100;
      g.size = (scale * g.sum) / total;
      g.slot = Math.max(54, g.size + 8);
      g.top = height;
      height += g.slot;
    }
    const start = (height - scale) / 2;
    let source = start;
    const paths = groups.map((g) => {
      const a = source,
        b = g.top + (g.slot - g.size) / 2,
        h = g.size;
      source += h;
      return `<path data-team="${g.key}" style="fill:${palette[g.key]}" class="${g.waiting ? "wait" : ""}" d="M0 ${a} C50 ${a} 50 ${b} 100 ${b} v${h} C50 ${b + h} 50 ${a + h} 0 ${a + h}Z"/>`;
    });
    const labels = groups.map(
      (
        g,
      ) => `<button type="button" data-k="team-${g.key}" data-team="${g.key}" aria-controls="breakdown" aria-expanded="false"
      style="--tone:${palette[g.key]};top:${g.top}px;height:${g.slot}px">
      <i style="height:${g.size}px"></i><span>${g.name}</span><small>${share(g)}</small>
      <strong>${money(g.sum)}</strong></button>`,
    );
    return `<div class="allocation"><b>${L("部门分配", "Allocation")}</b><span>${L("选择部门查看明细", "Select a team for details")}</span></div>
      <div class="flow" style="height:${height}px">
      <div class="from"><div class="nd" style="top:${start}px;height:${scale}px"><b>${L("公司账户", "Company")}</b><span>${money(total)}</span></div></div>
      <svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${paths.join("")}</svg>
      <div class="to2">${labels.join("")}</div></div>
      <div id="breakdown" aria-live="polite" hidden></div>`;
  }

  function highlight(key) {
    for (const el of box.querySelectorAll(".flow [data-team]")) {
      el.classList.toggle("muted-band", !!key && el.dataset.team !== key);
      el.classList.toggle("active-band", el.dataset.team === key);
    }
    for (const row of box.querySelectorAll("tbody tr")) {
      row.classList.toggle("matched", row.dataset.group === key);
      if (row.dataset.group === key)
        row.style.setProperty("--tone", palette[key]);
    }
  }
  function sync() {
    const panel = box.querySelector("#breakdown");
    if (!panel) {
      selected = null;
      return;
    }
    for (const b of box.querySelectorAll("button[data-team]")) {
      b.setAttribute("aria-expanded", String(b.dataset.team === selected));
    }
    const g = groups.find((g) => g.key === selected);
    panel.hidden = !g;
    panel.innerHTML = g
      ? `<b>${g.name} · ${L(g.people.length + " 人", g.people.length + (g.people.length === 1 ? " employee" : " employees"))}</b>
      ${g.people.map((r) => `<div><span>${r.n}</span><strong>${money(num(r.amt))}</strong></div>`).join("")}`
      : "";
    if (g) panel.style.setProperty("--tone", palette[g.key]);
    highlight(selected);
  }
  box.addEventListener("click", (e) => {
    const target = e.target.closest("[data-team]");
    if (!target) return;
    selected = selected === target.dataset.team ? null : target.dataset.team;
    sync();
  });
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) {
    box.addEventListener(type, (e) => {
      if (e.pointerType === "touch" || !e.target.closest("[data-team]")) return;
      if (type.endsWith("out")) highlight(selected);
      else highlight(e.target.closest("[data-team]").dataset.team);
    });
  }
  function summary(paid, count) {
    const largest = groups.reduce((a, b) => (a.sum > b.sum ? a : b));
    return [
      [L("部门", "Departments"), groups.length],
      [L("成功率", "Success rate"), Math.round((100 * paid) / count) + "%"],
      [
        L("最大占比", "Largest allocation"),
        largest.name + " · " + share(largest),
        "stack",
      ],
    ];
  }
  return { render, sync, summary };
};
