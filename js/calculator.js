// Калькулятор ROI внедрения AI + AI-агент, который строит план внедрения.
(function () {
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString("ru-RU");
  const money = n => fmt(n) + " ₸";
  const short = n => { const a = Math.abs(n); return (n < 0 ? "−" : "") + (a >= 1e6 ? (a / 1e6).toFixed(1).replace(".", ",") + " млн" : a >= 1e3 ? Math.round(a / 1e3) + " тыс" : Math.round(a)); };
  const RAMP = [0.4, 0.7, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const HOURS_MONTH = 168, WEEKS = 4.33;

  const PRESETS = {
    default: { emp: 5, salary: 400000, hours: null, tools: { chatgpt: 5, canva: 1 } },
    coffee:  { emp: 6, salary: 300000, hours: { chat: 3, text: 2, design: 2, docs: 1, excel: 2, acc: 2, meet: 1, code: 0 }, tools: { chatgpt: 2, canva: 1 } },
    shop:    { emp: 4, salary: 400000, hours: { chat: 10, text: 5, design: 4, docs: 1, excel: 3, acc: 2, meet: 1, code: 1 }, tools: { chatgpt: 4, canva: 2, manychat: 1 } },
    salon:   { emp: 5, salary: 350000, hours: { chat: 8, text: 2, design: 2, docs: 0.5, excel: 1, acc: 1, meet: 0.5, code: 0 }, tools: { chatgpt: 1, canva: 1, manychat: 1 } },
    acc:     { emp: 8, salary: 450000, hours: { chat: 3, text: 2, design: 0, docs: 6, excel: 8, acc: 10, meet: 2, code: 0 }, tools: { m365: 8, chatgpt: 2 } }
  };

  // --- Рендер полей задач и инструментов
  $("tasks").innerHTML = DATA.tasks.map(t => `
    <div class="task-row">
      <input type="checkbox" id="on_${t.id}" ${t.on ? "checked" : ""} aria-label="Учитывать задачу">
      <label for="on_${t.id}"><b style="font-weight:600">${t.name}</b><br><span class="small muted">${t.basis}</span></label>
      <div><input type="number" id="h_${t.id}" min="0" max="40" step="0.5" value="${t.hours}" aria-label="Часов в неделю"><span class="small muted">ч/нед</span></div>
      <div class="pct"><input type="range" id="a_${t.id}" min="0" max="80" step="5" value="${t.auto * 100}" aria-label="Доля автоматизации"><span>AI ускоряет: <b id="av_${t.id}">${t.auto * 100}%</b></span></div>
    </div>`).join("");
  $("tools").innerHTML = DATA.tools.map(t => `
    <div class="tool-row">
      <input type="checkbox" id="t_${t.id}" ${t.defaultOn ? "checked" : ""} aria-label="Выбрать ${t.name}">
      <label for="t_${t.id}"><b style="font-weight:600">${t.name}</b> <span class="tag">${t.cat}</span><small>${t.price} $ / польз. в месяц${t.free ? " · есть бесплатный тариф" : ""}</small></label>
      <input type="number" id="s_${t.id}" min="1" max="500" value="${t.seats || 5}" aria-label="Лицензий">
    </div>`).join("");

  // --- Чтение параметров
  function read() {
    const v = id => Math.max(0, parseFloat($(id).value) || 0);
    return {
      emp: Math.max(1, v("emp")), salary: v("salary"), overhead: v("overhead") / 100, conv: v("conv") / 100,
      rate: v("rate") || 510, setup: v("setup"), train: v("train"),
      tasks: DATA.tasks.map(t => ({ ...t, on: $("on_" + t.id).checked, hours: v("h_" + t.id), auto: v("a_" + t.id) / 100 })),
      tools: DATA.tools.filter(t => $("t_" + t.id).checked).map(t => ({ ...t, seats: Math.max(1, v("s_" + t.id)) }))
    };
  }

  // --- Экономическая модель
  function compute(p, autoMult = 1) {
    const hourly = p.salary * (1 + p.overhead) / HOURS_MONTH;
    const perTask = p.tasks.filter(t => t.on).map(t => {
      const hrs = t.hours * Math.min(0.95, t.auto * autoMult) * p.emp * WEEKS;
      return { ...t, monthHours: hrs, monthValue: hrs * hourly * p.conv };
    });
    const monthHours = perTask.reduce((s, t) => s + t.monthHours, 0);
    const monthValue = perTask.reduce((s, t) => s + t.monthValue, 0);
    const toolCost = p.tools.reduce((s, t) => s + t.price * t.seats * p.rate, 0);
    const oneTime = p.setup + p.train * p.emp * hourly;
    let cum = -oneTime, payback = null; const months = [];
    RAMP.forEach((r, i) => {
      const benefit = monthValue * r, cost = toolCost + (i === 0 ? oneTime : 0), prev = cum;
      cum += benefit - toolCost;
      if (payback === null && cum >= 0) payback = i + (benefit - toolCost > 0 ? -prev / (benefit - toolCost) : 1);
      months.push({ m: i + 1, ramp: r, benefit, cost, cum });
    });
    const totalBenefit = months.reduce((s, m) => s + m.benefit, 0), totalCost = oneTime + toolCost * 12;
    const roi = totalCost > 0 ? (totalBenefit - totalCost) / totalCost : Infinity;
    return { hourly, perTask, monthHours, monthValue, toolCost, oneTime, months, payback, roi, totalBenefit, totalCost };
  }
  const payText = m => m === null ? "> 12 мес" : m < 1 ? "< 1 мес" : m.toFixed(1).replace(".", ",") + " мес";
  const roiText = r => isFinite(r) ? (r * 100).toFixed(0) + "%" : "∞";

  // --- Таблицы
  const scTable = DynTable($("scTable"), [], { row: s => `<td><b>${s.name}</b><br><span class="small muted">${s.desc}</span></td><td class="num">${fmt(s.hours)}</td><td class="num">${fmt(s.value)}</td><td class="num">${roiText(s.roi)}</td><td class="num">${payText(s.payNum)}</td>`, sortValue: (r, k) => k === "pay" ? (r.payNum ?? 99) : r[k] });
  const mTable = DynTable($("mTable"), [], { row: m => `<td class="num">${m.m}</td><td class="num">${Math.round(m.ramp * 100)}%</td><td class="num">${fmt(m.benefit)}</td><td class="num">${fmt(m.cost)}</td><td class="num" style="color:${m.cum >= 0 ? "var(--accent-2)" : "var(--danger)"}"><b>${fmt(m.cum)}</b></td>` });

  let last = null;
  function update() {
    const p = read(), r = compute(p); last = { p, r };
    DATA.tasks.forEach(t => $("av_" + t.id).textContent = $("a_" + t.id).value + "%");
    $("kHours").textContent = fmt(r.monthHours);
    $("kValue").textContent = short(r.monthValue) + " ₸";
    $("kRoi").textContent = roiText(r.roi);
    $("kPay").textContent = payText(r.payback);
    $("kRoiBox").className = r.roi >= 0 ? "good" : "bad";
    $("kPayBox").className = r.payback !== null ? "good" : "bad";
    $("summary").innerHTML = `Стоимость часа: <b>${money(r.hourly)}</b>. Подписки: <b>${money(r.toolCost)}</b>/мес. Разовые затраты: <b>${money(r.oneTime)}</b>. За год выгода — <b>${money(r.totalBenefit)}</b>, затраты — <b>${money(r.totalCost)}</b>.`;
    Charts.line($("chFlow"), ["0", ...r.months.map(m => m.m)], [-r.oneTime, ...r.months.map(m => m.cum)], { format: short });
    const sc = [["Пессимистичный", "AI ускоряет задачи на 40% слабее", 0.6], ["Базовый", "Ваши параметры", 1], ["Оптимистичный", "Эффект на уровне экспериментов", 1.4]]
      .map(([name, desc, k]) => { const x = compute(p, k); return { name, desc, hours: x.monthHours, value: x.monthValue, roi: x.roi, payNum: x.payback }; });
    scTable.setRows(sc); mTable.setRows(r.months);
  }
  document.querySelector(".calc-layout").addEventListener("input", update);
  document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
    const pr = PRESETS[b.dataset.preset];
    $("emp").value = pr.emp; $("salary").value = pr.salary;
    DATA.tasks.forEach(t => { const h = pr.hours ? pr.hours[t.id] : t.hours; $("h_" + t.id).value = h; $("on_" + t.id).checked = h > 0; $("a_" + t.id).value = t.auto * 100; });
    DATA.tools.forEach(t => { const s = pr.tools[t.id]; $("t_" + t.id).checked = !!s; $("s_" + t.id).value = s || t.seats || pr.emp; });
    update();
  }));
  let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(update, 200); });
  update();

  /* ================= AI-агент ================= */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function localPlan({ p, r }) {
    const top = r.perTask.slice().sort((a, b) => b.monthValue - a.monthValue).filter(t => t.monthValue > 0).slice(0, 3);
    // Подбор стека (жадное покрытие): на каждом шаге берём инструмент с максимальной
    // «непокрытой выгодой на доллар»; уже выбранные пользователем инструменты получают бонус 30%.
    const chosenIds = new Set(p.tools.map(t => t.id)), stack = new Map();
    let uncovered = top.slice();
    while (uncovered.length) {
      let best = null, bestScore = 0;
      DATA.tools.filter(x => !stack.has(x.id)).forEach(x => {
        const gain = uncovered.filter(t => x.covers.includes(t.id)).reduce((s, t) => s + t.monthValue, 0);
        const score = gain / x.price * (chosenIds.has(x.id) ? 1.3 : 1);
        if (score > bestScore) { best = x; bestScore = score; }
      });
      if (!best) break;
      stack.set(best.id, best);
      uncovered = uncovered.filter(t => !best.covers.includes(t.id));
    }
    const stackCost = [...stack.values()].reduce((s, t) => s + t.price * (t.seats || p.emp) * p.rate, 0);
    const verdict = r.payback === null ? "⚠️ При текущих параметрах внедрение не окупается за 12 месяцев."
      : r.payback <= 3 ? pick(["✅ Внедрение выглядит очень выгодным.", "✅ Сильный экономический кейс."])
      : r.payback <= 6 ? "👍 Внедрение окупается в разумный срок." : "🟡 Окупаемость долгая — начните с пилота.";
    const lines = [];
    lines.push(`<h4>1. Резюме</h4>${verdict} Команда из ${p.emp} чел. может экономить около ${fmt(r.monthHours)} ч в месяц (≈${fmt(r.monthHours / p.emp / WEEKS)} ч в неделю на человека). Это ${money(r.monthValue)} выгоды в месяц при полном освоении. ROI за 12 месяцев — ${roiText(r.roi)}, окупаемость — ${payText(r.payback)}.`);
    lines.push(`<h4>2. Приоритетные задачи</h4>` + (top.length ? top.map((t, i) => `${i + 1}) ${t.name}: ${fmt(t.monthHours)} ч/мес → ${money(t.monthValue)}`).join("\n") : "Отметьте хотя бы одну задачу с ненулевыми часами."));
    lines.push(`<h4>3. Рекомендуемый стек</h4>` + ([...stack.values()].map(t => `• ${t.name} (${t.cat}) — ${t.price} $/польз.${t.free ? ", начните с бесплатного тарифа" : ""}`).join("\n") || "—") + `\nОриентировочно ${money(stackCost)} в месяц.` + (r.toolCost > stackCost * 1.5 ? `\nСейчас выбрано подписок на ${money(r.toolCost)}/мес — можно сэкономить, оставив только необходимые.` : ""));
    lines.push(`<h4>4. План внедрения</h4>Неделя 1–2 — пилот: 1–2 сотрудника, задача «${top[0]?.name || "—"}», бесплатные тарифы. Замерьте время «до» и «после».\nМесяц 1 — обучение: ${p.train} ч на сотрудника, библиотека готовых промптов, правила работы с данными клиентов.\nМесяц 2–3 — масштабирование на всю команду и задачи «${top.slice(1).map(t => t.name).join("», «") || "—"}»; платные подписки — только активным пользователям.\nКаждый квартал — пересмотр стека и метрик.`);
    lines.push(`<h4>5. KPI для контроля</h4>• часы на рутину в неделю (цель: −${Math.round(r.monthHours / Math.max(1, p.tasks.filter(t => t.on).reduce((s, t) => s + t.hours, 0) * p.emp * WEEKS) * 100)}%);\n• время ответа клиенту;\n• количество контента и обработанных заявок;\n• выручка на сотрудника.`);
    const risks = ["Не загружайте персональные данные клиентов во внешние сервисы (Закон РК «О персональных данных и их защите»).", "Проверяйте факты и цифры в ответах AI: модели ошибаются."];
    if (r.toolCost > r.monthValue * 0.4) risks.push("Подписки съедают большую часть выгоды — сократите число лицензий.");
    if (p.conv > 0.85) risks.push("Монетизация выше 85% — слишком оптимистично; проверьте расчёт при 60–70%.");
    lines.push(`<h4>6. Риски</h4>` + risks.map(x => "• " + x).join("\n"));
    lines.push(`\n<span style="color:#7C8A84">AI-агент даёт справочную оценку и не заменяет консультацию финансового специалиста.</span>`);
    return lines.join("\n");
  }

  async function llmPlan({ p, r }) {
    const brief = {
      сотрудников: p.emp, зарплата_тг: p.salary, стоимость_часа_тг: Math.round(r.hourly),
      задачи: r.perTask.map(t => ({ задача: t.name, часов_в_неделю_на_человека: t.hours, доля_ускорения: t.auto, выгода_тг_мес: Math.round(t.monthValue) })),
      инструменты: p.tools.map(t => `${t.name} ×${t.seats} (${t.price}$)`), подписки_тг_мес: Math.round(r.toolCost), разовые_тг: Math.round(r.oneTime),
      экономия_часов_мес: Math.round(r.monthHours), выгода_тг_мес: Math.round(r.monthValue), roi_12мес: isFinite(r.roi) ? Math.round(r.roi * 100) + "%" : "∞", окупаемость: payText(r.payback),
      каталог: DATA.tools.map(t => `${t.name}: ${t.price}$, ${t.cat}`)
    };
    const text = await LLM.ask(
      "Ты — AI-агент сайта «AI·ROI для МСБ» (Казахстан). По расчёту калькулятора напиши персональный план внедрения AI для малого бизнеса на русском языке, до 300 слов, обычным текстом без markdown. Разделы с заголовками: 1. Резюме, 2. Приоритетные задачи, 3. Рекомендуемый стек (только из каталога), 4. План внедрения, 5. KPI, 6. Риски. Используй цифры из данных, валюта — тенге. В конце добавь одну строку о том, что это справочная оценка.",
      [{ role: "user", content: JSON.stringify(brief) }], 2048);
    return text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/^(\d\.\s*[^\n]{2,40})$/gm, "<h4>$1</h4>");
  }

  const out = $("agentOut");
  const modeLine = () => $("agentMode").textContent = LLM.enabled() ? "Режим: Claude API (LLM)." : "Режим: автономный агент на данных проекта.";
  modeLine(); document.addEventListener("llm-change", modeLine);
  async function typeOut(html) {
    // Печатаем текст по символам, теги вставляем целиком
    const tokens = html.match(/<[^>]+>|[^<]/g) || []; let buf = "";
    window.Chat?.talk(true);
    for (let i = 0; i < tokens.length; i++) {
      buf += tokens[i];
      if (i % 3 === 0 || i === tokens.length - 1) { out.innerHTML = buf + '<span class="cursor"></span>'; await new Promise(r => setTimeout(r, 6)); }
    }
    out.innerHTML = buf; window.Chat?.talk(false);
  }
  $("agentRun").addEventListener("click", async () => {
    const btn = $("agentRun"); btn.disabled = true; btn.textContent = "⏳ Анализирую…";
    out.innerHTML = "Анализирую расчёт, ранжирую задачи, подбираю инструменты…<span class='cursor'></span>";
    let html;
    try {
      html = LLM.enabled() ? await llmPlan(last) : (await new Promise(r => setTimeout(r, 700)), localPlan(last));
    } catch (e) {
      html = `<span style="color:#FCA5A5">LLM недоступен (${e.message}). План построен автономным агентом.</span>\n` + localPlan(last);
    }
    await typeOut(html);
    btn.disabled = false; btn.textContent = "🤖 Сгенерировать план";
  });
  $("agentCopy").addEventListener("click", () => navigator.clipboard?.writeText(out.innerText));
  $("agentSave").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([out.innerText], { type: "text/plain;charset=utf-8" }));
    a.download = "AI-план-внедрения.txt"; a.click();
  });
})();
