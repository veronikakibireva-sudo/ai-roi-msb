// Необязательный LLM-режим: вызов Claude API через официальный SDK прямо из браузера.
// Ключ вводит сам пользователь; он хранится только в localStorage этого браузера.
// Без ключа AI-агент и чат-бот работают в автономном режиме (на данных проекта).
window.LLM = {
  model: "claude-opus-5-5",
  key() { return localStorage.getItem("aiRoi.apiKey") || ""; },
  setKey(k) { k ? localStorage.setItem("aiRoi.apiKey", k.trim()) : localStorage.removeItem("aiRoi.apiKey"); },
  enabled() { return !!this.key(); },
  async ask(system, messages, maxTokens = 2048) {
    const { default: Anthropic } = await import("https://esm.sh/@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey: this.key(), dangerouslyAllowBrowser: true });
    try {
      const res = await client.beta.messages.create({
        model: this.model,
        max_tokens: maxTokens,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system,
        messages
      });
      if (res.stop_reason === "refusal") throw new Error("Модель отклонила запрос.");
      return res.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) throw new Error("Неверный API-ключ.");
      if (e instanceof Anthropic.RateLimitError) throw new Error("Превышен лимит запросов, попробуйте позже.");
      if (e instanceof Anthropic.APIConnectionError) throw new Error("Нет соединения с API.");
      throw e;
    }
  }
};
