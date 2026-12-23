// Данные проекта. Отобраны из открытых источников, преобразованы в единый формат:
// проценты → доли (0–1), цены → USD/мес за пользователя, даты → год.
window.DATA = {

  // 1. Казахстан — контекст МСБ и ИИ (Бюро национальной статистики АСПиР РК)
  kz: {
    smeActive2024Jan: 2002.2,   // тыс. действующих субъектов МСП на 01.01.2024
    smeActive2024Oct: 2051.5,   // тыс. на 01.10.2024
    smeEmployed: 4.3,           // млн занятых в МСП (01.01.2024)
    smeStructure: [             // структура действующих субъектов МСП, 2024
      { label: "Индивидуальные предприниматели", value: 0.697 },
      { label: "Юр. лица малого предпринимательства", value: 0.175 },
      { label: "Крестьянские (фермерские) хозяйства", value: 0.126 },
      { label: "Прочие (среднее предпринимательство)", value: 0.002 }
    ],
    aiShare2025: 0.034,         // доля предприятий, использующих ИИ (из 152,2 тыс., сдавших отчёт по ИКТ)
    aiCompanies2025: 5.1,       // тыс. предприятий
    surveyed2025: 152.2,        // тыс. предприятий в обследовании ИКТ
    aiTradeShare: 0.35,         // >35% компаний с ИИ — торговля
    cloud2024: 0.117, bigData2024: 0.017, bigData2025: 0.028
  },

  // 2. Динамика внедрения генеративного AI малым бизнесом США (U.S. Chamber of Commerce)
  adoptionUS: [ { year: 2023, value: 0.23 }, { year: 2024, value: 0.40 }, { year: 2025, value: 0.58 } ],

  // 3. Сравнение уровней внедрения AI
  adoptionCompare: [
    { label: "Крупные компании мира (McKinsey, 2025)", value: 0.88 },
    { label: "Малый бизнес США (U.S. Chamber, 2025)", value: 0.58 },
    { label: "Предприятия РК (БНС, 2025)", value: 0.034 }
  ],

  // 4. Исследования эффекта AI (для динамической таблицы)
  research: [
    { id: 1, source: "Noy & Zhang", year: 2023, type: "Эксперимент", sample: 453, area: "Тексты и деловые документы", metric: "Время на задачу", effect: -0.40, note: "Качество текста выросло на 18%", ref: "Science" },
    { id: 2, source: "Brynjolfsson, Li & Raymond", year: 2025, type: "Полевое исследование", sample: 5179, area: "Клиентская поддержка", metric: "Решённые обращения в час", effect: 0.14, note: "У новичков эффект +34%", ref: "Quarterly Journal of Economics" },
    { id: 3, source: "Dell'Acqua et al.", year: 2023, type: "Эксперимент", sample: 758, area: "Консалтинг и аналитика", metric: "Скорость выполнения", effect: 0.251, note: "+12,2% задач, качество выше на 40%", ref: "Harvard Business School WP 24-013" },
    { id: 4, source: "Peng et al.", year: 2023, type: "Эксперимент", sample: 95, area: "Программирование", metric: "Время на задачу", effect: -0.558, note: "GitHub Copilot", ref: "arXiv 2302.06590" },
    { id: 5, source: "Cui et al.", year: 2024, type: "Полевое исследование", sample: 4867, area: "Программирование", metric: "Выполненные задачи", effect: 0.2608, note: "3 полевых эксперимента в крупных компаниях", ref: "SSRN 4945566" },
    { id: 6, source: "business.com", year: 2025, type: "Опрос", sample: null, area: "Сотрудники МСБ", metric: "Экономия часов в неделю", effect: null, value: "5,6 ч/нед", note: "Руководители экономят более чем вдвое больше", ref: "business.com" },
    { id: 7, source: "Small Business Expo", year: 2025, type: "Опрос", sample: 145, area: "Владельцы малого бизнеса", metric: "Доля, экономящих время", effect: 0.897, note: "45,5% экономят 1–5 ч/нед, 29,7% — 6+ ч", ref: "thesmallbusinessexpo.com" },
    { id: 8, source: "U.S. Chamber of Commerce", year: 2025, type: "Опрос", sample: null, area: "Малый бизнес США", metric: "Используют генеративный AI", effect: 0.58, note: "2023 — 23%, 2024 — 40%", ref: "uschamber.com" },
    { id: 9, source: "McKinsey & Company", year: 2025, type: "Опрос", sample: 1993, area: "Организации мира", metric: "Регулярно используют AI", effect: 0.88, note: "Масштабируют AI лишь около трети", ref: "The State of AI 2025" },
    { id: 10, source: "БНС АСПиР РК", year: 2025, type: "Статистика", sample: 152200, area: "Предприятия Казахстана", metric: "Используют ИИ", effect: 0.034, note: "≈5,1 тыс. компаний; >35% — торговля", ref: "stat.gov.kz / inbusiness.kz" }
  ],

  // 5. Типовые задачи малого бизнеса (ч/нед на сотрудника и консервативная доля автоматизации)
  // Доля автоматизации выбрана НИЖЕ эффектов из экспериментов, т.к. в МСБ нет идеальных условий.
  tasks: [
    { id: "chat",   name: "Ответы клиентам в мессенджерах",     hours: 6, auto: 0.30, basis: "Brynjolfsson et al. (+14…34%)", on: true },
    { id: "text",   name: "Тексты, посты, описания товаров",    hours: 3, auto: 0.40, basis: "Noy & Zhang (−40% времени)", on: true },
    { id: "design", name: "Креативы и карточки товаров",        hours: 2, auto: 0.35, basis: "Опросы МСБ, генеративный дизайн", on: true },
    { id: "docs",   name: "Документы, КП, договоры",            hours: 2, auto: 0.30, basis: "Noy & Zhang; Dell'Acqua et al.", on: true },
    { id: "excel",  name: "Таблицы, отчёты, анализ продаж",     hours: 3, auto: 0.25, basis: "Dell'Acqua et al. (+25,1% скорость)", on: true },
    { id: "acc",    name: "Бухгалтерия и первичные документы",  hours: 2, auto: 0.20, basis: "Консервативная оценка", on: true },
    { id: "meet",   name: "Встречи, планирование, протоколы",   hours: 2, auto: 0.25, basis: "Расшифровка и резюме встреч", on: true },
    { id: "code",   name: "Сайт, код, автоматизации",           hours: 0, auto: 0.50, basis: "Peng et al. (−55,8%); Cui et al.", on: false }
  ],

  // 6. Каталог AI-инструментов (ориентировочные публичные цены 2025–2026, USD/мес за пользователя)
  tools: [
    { id: "chatgpt", name: "ChatGPT Plus",          vendor: "OpenAI",     price: 20,  covers: ["chat","text","docs","excel","meet"], cat: "Ассистент",     free: true,  defaultOn: true },
    { id: "claude",  name: "Claude Pro",            vendor: "Anthropic",  price: 20,  covers: ["text","docs","excel","code","meet"], cat: "Ассистент",     free: true,  defaultOn: false },
    { id: "gemini",  name: "Google AI Pro (Gemini)", vendor: "Google",    price: 20,  covers: ["text","docs","excel","meet"],        cat: "Ассистент",     free: true,  defaultOn: false },
    { id: "m365",    name: "Microsoft 365 Copilot", vendor: "Microsoft",  price: 30,  covers: ["docs","excel","meet","acc"],         cat: "Офис",          free: false, defaultOn: false },
    { id: "canva",   name: "Canva Pro (Magic Studio)", vendor: "Canva",   price: 15,  covers: ["design","text"],                     cat: "Дизайн",        free: true,  defaultOn: true, seats: 1 },
    { id: "notion",  name: "Notion Business (AI)",  vendor: "Notion",     price: 20,  covers: ["meet","docs"],                       cat: "База знаний",   free: true,  defaultOn: false },
    { id: "manychat",name: "ManyChat Pro",          vendor: "ManyChat",   price: 15,  covers: ["chat"],                              cat: "Чат-боты",      free: true,  defaultOn: false, seats: 1 },
    { id: "zapier",  name: "Zapier Professional",   vendor: "Zapier",     price: 20,  covers: ["acc","excel","chat"],                cat: "Автоматизация", free: true,  defaultOn: false, seats: 1 },
    { id: "copilot", name: "GitHub Copilot Pro",    vendor: "GitHub",     price: 10,  covers: ["code"],                              cat: "Разработка",    free: true,  defaultOn: false }
  ],

  // 7. Источники (APA)
  sources: [
    "Brynjolfsson, E., Li, D., & Raymond, L. (2025). Generative AI at work. The Quarterly Journal of Economics, 140(2), 889–942. https://doi.org/10.1093/qje/qjae044",
    "Бюро национальной статистики АСПиР РК. (2024). О развитии малого и среднего предпринимательства. https://stat.gov.kz/ru/industries/business-statistics/stat-org/publications/306674/",
    "business.com. (2025). AI usage in the SMB workplace study. https://www.business.com/articles/ai-usage-smb-workplace-study",
    "Cui, Z. K., Demirer, M., Jaffe, S., Musolff, L., Peng, S., & Salz, T. (2024). The effects of generative AI on high-skilled work: Evidence from three field experiments with software developers. SSRN. https://doi.org/10.2139/ssrn.4945566",
    "Dell'Acqua, F., McFowland, E., Mollick, E. R., et al. (2023). Navigating the jagged technological frontier (Harvard Business School Working Paper No. 24-013). https://doi.org/10.2139/ssrn.4573321",
    "Inbusiness.kz. (2025). 5,1 тыс. компаний в Казахстане уже используют искусственный интеллект. https://inbusiness.kz/ru/last/5-1-tys-kompanij-v-kazahstane-uzhe-ispolzuyut-iskusstvennyj-intellekt",
    "McKinsey & Company. (2025). The state of AI in 2025: Agents, innovation, and transformation. https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai",
    "Noy, S., & Zhang, W. (2023). Experimental evidence on the productivity effects of generative artificial intelligence. Science, 381(6654), 187–192. https://doi.org/10.1126/science.adh2586",
    "Peng, S., Kalliamvakou, E., Cihon, P., & Demirer, M. (2023). The impact of AI on developer productivity: Evidence from GitHub Copilot. arXiv. https://doi.org/10.48550/arXiv.2302.06590",
    "Small Business Expo. (2025). How small businesses save time with AI. https://www.thesmallbusinessexpo.com/blog/save-time-with-ai-small-business/",
    "U.S. Chamber of Commerce. (2025). Empowering small business: The impact of technology on U.S. small business. https://www.uschamber.com/",
    "Закон Республики Казахстан от 21 мая 2013 года № 94-V «О персональных данных и их защите». https://adilet.zan.kz/rus/docs/Z1300000094"
  ]
};
