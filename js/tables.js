// Динамическая таблица: сортировка по клику на заголовок, поиск, фильтры.
window.DynTable = function (table, rows, opt = {}) {
  const tbody = table.querySelector("tbody");
  let sortKey = null, dir = 1;
  (opt.filters || []).forEach(f => {
    if (f.checkbox) return;
    [...new Set(rows.map(r => r[f.key]))].sort().forEach(v => f.el.insertAdjacentHTML("beforeend", `<option>${v}</option>`));
  });
  const sv = opt.sortValue || ((r, k) => r[k]);
  function render() {
    const q = (opt.search?.value || "").toLowerCase().trim();
    let out = rows.filter(r => (!q || Object.values(r).join(" ").toLowerCase().includes(q)) &&
      (opt.filters || []).every(f => f.checkbox ? (!f.el.checked || r[f.key]) : (!f.el.value || String(r[f.key]) === f.el.value)));
    if (sortKey) out = out.slice().sort((a, b) => {
      const x = sv(a, sortKey), y = sv(b, sortKey);
      if (x == null) return 1; if (y == null) return -1;
      return (typeof x === "number" ? x - y : String(x).localeCompare(String(y), "ru")) * dir;
    });
    tbody.innerHTML = out.length ? out.map(r => `<tr>${opt.row(r)}</tr>`).join("") : `<tr><td colspan="99" class="muted">Ничего не найдено</td></tr>`;
    if (opt.count) opt.count.textContent = `Показано: ${out.length} из ${rows.length}`;
  }
  table.querySelectorAll("th[data-sort]").forEach(th => th.addEventListener("click", () => {
    const k = th.dataset.sort; dir = sortKey === k ? -dir : 1; sortKey = k;
    table.querySelectorAll("th").forEach(h => h.classList.remove("asc", "desc"));
    th.classList.add(dir > 0 ? "asc" : "desc"); render();
  }));
  opt.search?.addEventListener("input", render);
  (opt.filters || []).forEach(f => f.el.addEventListener(f.checkbox ? "change" : "input", render));
  render();
  return { render, setRows(r) { rows = r; render(); } };
};
