// Общие компоненты: header, footer, AI-музыка, «наверх», появление блоков, AI-аватар, чат-бот.
(function () {
  const S = window.SITE;
  const PAGES = [
    { href: "index.html", label: "Главная" },
    { href: "analysis.html", label: "Аналитика" },
    { href: "calculator.html", label: "Калькулятор" },
    { href: "gallery.html", label: "AI-студия" },
    { href: "about.html", label: "О проекте" }
  ];
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  /* ---------- Header ---------- */
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container">
      <a class="logo" href="index.html" aria-label="${S.title} — на главную">
        <span class="logo-mark">AI<b>·</b></span><span>${S.title}</span>
      </a>
      <nav class="nav" id="nav" aria-label="Главное меню">
        ${PAGES.map(p => `<a href="${p.href}" class="${p.href === current ? "active" : ""}" ${p.href === current ? 'aria-current="page"' : ""}>${p.label}</a>`).join("")}
      </nav>
      <div class="player" id="player" title="AI-музыка: фоновый трек">
        <button id="playBtn" aria-label="Включить AI-музыку">▶</button>
        <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <input id="vol" type="range" min="0" max="1" step="0.05" aria-label="Громкость">
      </div>
      <button class="burger" id="burger" aria-label="Меню" aria-expanded="false">☰</button>
    </div>`;
  document.body.prepend(header);
  const burger = header.querySelector("#burger"), nav = header.querySelector("#nav");
  burger.addEventListener("click", () => { nav.classList.toggle("open"); burger.setAttribute("aria-expanded", nav.classList.contains("open")); });

  /* ---------- Footer ---------- */
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <div class="cols">
        <div>
          <a class="logo" href="index.html" style="color:#fff"><span class="logo-mark" style="background:#fff;color:#16201C">AI<b>·</b></span><span>${S.title}</span></a>
          <p class="small" style="margin-top:12px;max-width:360px">Экзаменационный веб-проект: экономическая эффективность внедрения AI в малом бизнесе.</p>
          ${S.socials.length ? `<div class="socials">${S.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener" title="${s.title}">${s.label}</a>`).join("")}</div>` : ""}
        </div>
        <div>
          <h4>Разделы</h4>
          <ul>${PAGES.map(p => `<li><a href="${p.href}">${p.label}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Об авторах</h4>
          <ul>
            <li>Авторы: ${S.authors.join(", ")}</li>
            <li>Руководитель: ${S.supervisor}</li>
            <li>Дисциплина: ${S.discipline}</li>
            <li>${S.university}, ${S.school}</li>
            <li>ОП: ${S.program}</li>
            <li>E-mail: ${S.emails.map(e => `<a href="mailto:${e}">${e}</a>`).join(", ")}</li>
          </ul>
        </div>
      </div>
      <div class="bottom">
        <span>© ${S.year} ${S.authors.join(", ")}. Дисциплина «ИКТ».</span>
        <span>AI-агент даёт справочные оценки и не заменяет финансовую консультацию.</span>
      </div>
    </div>`;
  document.body.append(footer);

  /* ---------- Back to top ---------- */
  const top = document.createElement("button");
  top.className = "to-top"; top.setAttribute("aria-label", "Наверх"); top.textContent = "↑";
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.append(top);
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > 500), { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  /* ---------- AI-музыка (состояние сохраняется между страницами) ---------- */
  const audio = new Audio("assets/audio/ai-theme.mp3");
  audio.loop = true; audio.preload = "auto";
  const st = JSON.parse(localStorage.getItem("aiRoi.music") || '{"on":false,"vol":0.35,"t":0}');
  const player = header.querySelector("#player"), playBtn = header.querySelector("#playBtn"), vol = header.querySelector("#vol");
  audio.volume = st.vol; vol.value = st.vol;
  const save = () => localStorage.setItem("aiRoi.music", JSON.stringify({ on: !audio.paused, vol: audio.volume, t: audio.currentTime }));
  const ui = () => { const on = !audio.paused; player.classList.toggle("playing", on); playBtn.textContent = on ? "❚❚" : "▶"; playBtn.setAttribute("aria-label", on ? "Пауза" : "Включить AI-музыку"); };
  playBtn.addEventListener("click", () => { player.classList.remove("hint"); audio.paused ? audio.play() : audio.pause(); });
  vol.addEventListener("input", () => { audio.volume = +vol.value; save(); });
  audio.addEventListener("play", () => { ui(); save(); });
  audio.addEventListener("pause", () => { ui(); save(); });
  addEventListener("pagehide", save);
  if (st.on) {
    audio.addEventListener("loadedmetadata", () => { try { audio.currentTime = st.t % (audio.duration || 1); } catch (e) {} }, { once: true });
    audio.play().catch(() => player.classList.add("hint")); // автозапуск заблокирован браузером — подсветим кнопку
  }
  window.SiteAudio = audio;

  /* ---------- AI-аватар (SVG) ---------- */
  window.avatarSVG = (size = 46) => `
    <svg class="avatar" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <circle class="halo" cx="50" cy="50" r="48" fill="#4ADE9C" opacity=".4"/>
      <circle cx="50" cy="50" r="42" fill="#E6F6EF"/>
      <rect x="22" y="28" width="56" height="46" rx="20" fill="#16201C"/>
      <ellipse class="eye" cx="39" cy="47" rx="5.5" ry="7" fill="#4ADE9C"/>
      <ellipse class="eye" cx="61" cy="47" rx="5.5" ry="7" fill="#4ADE9C"/>
      <rect class="mouth-open" x="40" y="60" width="20" height="6" rx="3" fill="#4ADE9C"/>
      <line x1="50" y1="28" x2="50" y2="16" stroke="#16201C" stroke-width="4" stroke-linecap="round"/>
      <circle cx="50" cy="14" r="5" fill="#0E9F6E"/>
    </svg>`;

  /* ---------- Чат-бот ---------- */
  const fmt = n => Math.round(n).toLocaleString("ru-RU");
  const KB = [
    { k: ["привет", "здравств", "салам", "добрый", "hello", "hi"], a: () => "Здравствуйте! Я AI-консультант проекта. Помогу оценить, окупится ли AI в вашем бизнесе. Спросите про ROI, инструменты, риски или напишите, например: «у меня 8 сотрудников»." },
    { k: ["roi", "окупаем", "рентабел", "окупит", "формул"], a: () => "ROI = (выгода − затраты) / затраты × 100%.\nВыгода — сэкономленные часы × стоимость часа × доля, которая реально превращается в деньги (по умолчанию 70%).\nЗатраты — подписки на AI-сервисы, настройка и обучение команды.\nСрок окупаемости — месяц, когда накопленный денежный поток становится ≥ 0. Посчитать: <a href='calculator.html'>Калькулятор</a>." },
    { k: ["калькул", "посчита", "рассчит", "расчёт", "расчет"], a: () => "Откройте <a href='calculator.html'>Калькулятор ROI</a>: укажите число сотрудников, зарплату и часы на рутинные задачи. Сайт сразу покажет экономию, ROI и срок окупаемости, а AI-агент составит план внедрения." },
    { k: ["инструмент", "сервис", "chatgpt", "claude", "gemini", "canva", "какой ai", "какие ai", "нейросет"], a: () => "Базовый набор для МСБ:\n• универсальный ассистент (ChatGPT, Claude или Gemini) — тексты, ответы клиентам, таблицы;\n• Canva — креативы и карточки товаров;\n• ManyChat или Zapier — чат-боты и автоматизация.\nНачните с бесплатных тарифов, платную подписку берите после пилота. Полный каталог с ценами — на странице <a href='analysis.html#tools'>Аналитика</a>." },
    { k: ["стоим", "цена", "сколько стоит", "бюджет", "дорог", "подписк"], a: () => "Большинство AI-ассистентов стоят около 15–30 $ в месяц за пользователя (≈ 7 600–15 300 ₸ по курсу 510 ₸/$). Есть бесплатные тарифы. Главные затраты обычно не подписки, а время на обучение команды." },
    { k: ["казахстан", " рк", "статист", "бнс", "сколько компаний"], a: () => `По данным БНС за 2025 год, ИИ используют ${(DATA.kz.aiShare2025 * 100).toFixed(1)}% предприятий Казахстана (≈${DATA.kz.aiCompanies2025} тыс. из ${DATA.kz.surveyed2025} тыс.). Больше 35% из них работают в торговле. Для сравнения: генеративный AI используют 58% малых бизнесов США. Разрыв большой, а значит, и потенциал тоже. Подробнее — на странице <a href='analysis.html'>Аналитика</a>.` },
    { k: ["время", "час", "экономи"], a: () => "Исследования показывают такую экономию:\n• тексты: −40% времени (Noy & Zhang, 2023);\n• поддержка клиентов: +14% обращений в час (Brynjolfsson et al., 2025);\n• программирование: −55,8% времени (Peng et al., 2023).\nВ опросах МСБ обычно называют 5–6 часов в неделю на сотрудника." },
    { k: ["риск", "опасн", "персональн", "закон", "конфиденц", "безопас"], a: () => "Главные риски:\n1) утечка данных — не вводите в AI персональные данные клиентов (Закон РК «О персональных данных и их защите»);\n2) ошибки и «галлюцинации» — человек проверяет ответы;\n3) зависимость от одного сервиса;\n4) сопротивление команды — нужно обучение.\nAI-агент сайта даёт справочные оценки и не заменяет консультацию специалиста." },
    { k: ["начать", "внедр", "с чего", "план", "шаг"], a: () => "5 шагов внедрения:\n1) Выберите 2–3 самые рутинные задачи.\n2) Замерьте, сколько часов на них уходит сейчас.\n3) Проведите пилот на 2 недели на бесплатных тарифах.\n4) Сравните метрики: часы, скорость ответа, конверсия.\n5) Масштабируйте и купите подписки только для тех, кто реально пользуется." },
    { k: ["музык", "звук", "трек", "аудио"], a: () => "Фоновый трек создан с помощью AI: программу генеративной композиции написал ИИ, и она синтезирует lo-fi-мелодию. Плеер находится в шапке сайта: ▶ включает, ползунок меняет громкость. Состояние сохраняется между страницами." },
    { k: ["картин", "изображ", "галер", "иллюстрац", "видео", "аватар"], a: () => "В <a href='gallery.html'>AI-студии</a> есть AI-иллюстрации, видеоролик и описание AI-аватара (это я 🙂) и AI-музыки." },
    { k: ["проект", "автор", "кто вы", "кто сделал", "о сайте"], a: () => `Это экзаменационный проект по дисциплине «ИКТ». Авторы: ${SITE.authors.join(", ")}, ${SITE.school}, ${SITE.university}. Подробнее — на странице <a href='about.html'>О проекте</a>.` },
    { k: ["спасиб", "благодар", "рахмет"], a: () => "Пожалуйста! Если появятся вопросы — я здесь." }
  ];
  function quickEstimate(text) {
    const m = text.match(/(\d+)\s*(сотрудник|человек|работник|чел)/i);
    if (!m) return null;
    const n = Math.min(+m[1], 500), hourly = 400000 * 1.2 / 168;
    const weekly = DATA.tasks.filter(t => t.on).reduce((s, t) => s + t.hours * t.auto, 0) * n;
    const month = weekly * 4.33, value = month * hourly * 0.7;
    return `Быстрая оценка для ${n} сотрудников (зарплата 400 тыс. ₸, типовые задачи):\n• экономия ≈ ${fmt(month)} ч в месяц;\n• денежная выгода ≈ ${fmt(value)} ₸ в месяц.\nТочный расчёт с подписками и сроком окупаемости — в <a href='calculator.html'>Калькуляторе</a>.`;
  }
  function localAnswer(text) {
    const t = " " + text.toLowerCase() + " ";
    const est = quickEstimate(t); if (est) return est;
    const hit = KB.find(i => i.k.some(k => t.includes(k)));
    return hit ? hit.a() : "Пока не знаю ответа на этот вопрос. Могу рассказать про ROI, стоимость AI-инструментов, экономию времени, статистику по Казахстану и риски. Или напишите: «у меня 5 сотрудников». Если подключить Claude API (⚙), я смогу отвечать на любые вопросы.";
  }

  const fab = document.createElement("button");
  fab.className = "chat-fab"; fab.setAttribute("aria-label", "Открыть чат с AI-консультантом");
  fab.innerHTML = avatarSVG(48);
  const panel = document.createElement("section");
  panel.className = "chat-panel"; panel.setAttribute("aria-label", "Чат-бот");
  panel.innerHTML = `
    <div class="chat-head">${avatarSVG(46)}<div><b>Айдана · AI-консультант</b><small id="botMode">автономный режим</small></div>
      <div class="icons"><button id="voiceBtn" title="Озвучивать ответы">🔇</button><button id="setBtn" title="Настройки">⚙</button><button id="closeBtn" title="Закрыть">✕</button></div></div>
    <div class="settings" id="settings">
      <b>Режим LLM (Claude API)</b>
      <p class="muted" style="margin:.3em 0 .6em">Вставьте свой ключ API, и бот с AI-агентом будут отвечать через Claude. Ключ хранится только в вашем браузере.</p>
      <input type="password" id="keyInput" placeholder="sk-ant-...">
      <div style="display:flex;gap:6px;margin-top:8px"><button class="btn btn--sm" id="keySave">Сохранить</button><button class="btn btn--sm btn--ghost" id="keyClear">Удалить ключ</button></div>
    </div>
    <div class="chat-body" id="chatBody" aria-live="polite"></div>
    <div class="chips" id="chips"></div>
    <form class="chat-input" id="chatForm"><input id="chatText" type="text" placeholder="Спросите про AI в бизнесе…" autocomplete="off" aria-label="Сообщение"><button type="submit">➤</button></form>`;
  document.body.append(fab, panel);

  const body = panel.querySelector("#chatBody"), form = panel.querySelector("#chatForm"), input = panel.querySelector("#chatText");
  const avatars = () => document.querySelectorAll(".avatar");
  const talk = on => avatars().forEach(a => a.classList.toggle("talking", on));
  const history = [];
  let voice = localStorage.getItem("aiRoi.voice") === "1";
  const voiceBtn = panel.querySelector("#voiceBtn");
  const setVoiceUI = () => voiceBtn.textContent = voice ? "🔊" : "🔇";
  setVoiceUI();
  voiceBtn.addEventListener("click", () => { voice = !voice; localStorage.setItem("aiRoi.voice", voice ? "1" : "0"); setVoiceUI(); if (!voice) speechSynthesis.cancel(); });
  function speak(html) {
    if (!voice || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(html.replace(/<[^>]+>/g, "").replace(/[•→]/g, ""));
    u.lang = "ru-RU"; u.rate = 1.05;
    const v = speechSynthesis.getVoices().find(v => v.lang.startsWith("ru")); if (v) u.voice = v;
    u.onstart = () => talk(true); u.onend = () => talk(false);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function add(role, html) { const d = document.createElement("div"); d.className = "msg " + role; d.innerHTML = html; body.append(d); body.scrollTop = body.scrollHeight; return d; }
  const modeLabel = () => panel.querySelector("#botMode").textContent = LLM.enabled() ? "режим Claude API" : "автономный режим";
  modeLabel();

  async function reply(text) {
    add("user", esc(text));
    history.push({ role: "user", content: text });
    const typing = add("bot", '<span class="typing"><span></span><span></span><span></span></span>');
    talk(true);
    let answer;
    try {
      if (LLM.enabled()) {
        answer = esc(await LLM.ask(
          "Ты — Айдана, дружелюбный AI-консультант сайта «AI·ROI для МСБ» (учебный проект по ИКТ, Казахстан). Отвечай по-русски, кратко (до 120 слов), по теме внедрения AI в малом бизнесе: ROI, стоимость, экономия времени, риски, инструменты. Валюта — тенге. Ты даёшь справочную информацию, а не финансовую консультацию. На сайте есть страницы: Главная, Аналитика, Калькулятор, AI-студия, О проекте.",
          history.slice(-10), 1024));
      } else {
        await new Promise(r => setTimeout(r, 450 + Math.random() * 400));
        answer = localAnswer(text);
      }
    } catch (e) {
      answer = localAnswer(text) + `<br><small class="muted">(LLM недоступен: ${esc(e.message)}. Ответ в автономном режиме.)</small>`;
    }
    typing.innerHTML = answer;
    history.push({ role: "assistant", content: answer.replace(/<[^>]+>/g, "") });
    body.scrollTop = body.scrollHeight;
    setTimeout(() => talk(false), 900);
    speak(answer);
  }
  form.addEventListener("submit", e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; reply(t); });
  const chips = ["Как считается ROI?", "Какие AI-инструменты выбрать?", "У меня 5 сотрудников", "Статистика по Казахстану", "Риски внедрения"];
  panel.querySelector("#chips").innerHTML = chips.map(c => `<button type="button">${c}</button>`).join("");
  panel.querySelectorAll("#chips button").forEach(b => b.addEventListener("click", () => reply(b.textContent)));
  let greeted = false;
  const open = () => { panel.classList.add("open"); if (!greeted) { greeted = true; add("bot", localAnswer("привет")); } input.focus(); };
  fab.addEventListener("click", () => panel.classList.contains("open") ? panel.classList.remove("open") : open());
  panel.querySelector("#closeBtn").addEventListener("click", () => panel.classList.remove("open"));
  const settings = panel.querySelector("#settings");
  panel.querySelector("#setBtn").addEventListener("click", () => { settings.classList.toggle("open"); panel.querySelector("#keyInput").value = LLM.key() ? "••••••••" : ""; });
  panel.querySelector("#keySave").addEventListener("click", () => { const v = panel.querySelector("#keyInput").value; if (v && !v.startsWith("•")) LLM.setKey(v); settings.classList.remove("open"); modeLabel(); document.dispatchEvent(new Event("llm-change")); });
  panel.querySelector("#keyClear").addEventListener("click", () => { LLM.setKey(""); panel.querySelector("#keyInput").value = ""; modeLabel(); document.dispatchEvent(new Event("llm-change")); });
  document.querySelectorAll("[data-open-chat]").forEach(b => b.addEventListener("click", open));
  window.Chat = { open, talk };
})();
