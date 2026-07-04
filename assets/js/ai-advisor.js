const CHAT_STATE_KEY = "valiasr-ai-advisor-chat-v1";
const MAX_HISTORY = 8;

const chatById = (id) => document.getElementById(id);

function safeText(value) {
  return String(value || "").replace(/[<>]/g, "");
}

function readHistory() {
  try {
    const data = JSON.parse(sessionStorage.getItem(CHAT_STATE_KEY) || "[]");
    if (!Array.isArray(data)) return [];
    return data
      .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .slice(-MAX_HISTORY);
  } catch {
    return [];
  }
}

function saveHistory(history) {
  try {
    sessionStorage.setItem(CHAT_STATE_KEY, JSON.stringify(history.slice(-MAX_HISTORY)));
  } catch {
    // نگهداری تاریخچه ضروری نیست؛ در حالت خصوصی مرورگر ممکن است ذخیره‌سازی غیرفعال باشد.
  }
}

function setStatus(text, state = "") {
  const el = chatById("ai-chat-status");
  if (!el) return;
  el.textContent = text;
  el.className = `ai-chat-status ${state}`.trim();
}

function appendMessage(role, content, options = {}) {
  const log = chatById("ai-chat-log");
  if (!log) return null;
  const bubble = document.createElement("div");
  bubble.className = `ai-message ${role}${options.typing ? " typing" : ""}`;

  const label = document.createElement("div");
  label.className = "ai-message-label";
  label.textContent = role === "user" ? "👤 شما" : "🤖 دستیار هوشمند";

  const body = document.createElement("div");
  body.textContent = content;

  bubble.append(label, body);
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
  return bubble;
}

function renderExistingHistory() {
  const history = readHistory();
  if (history.length) {
    history.forEach((item) => appendMessage(item.role, item.content));
    return;
  }

  appendMessage(
    "assistant",
    "سلام! من دستیار گفت‌وگویی انتخاب رشته هنرستان ولیعصر (عج) نهاوند هستم. می‌توانی درباره رشته‌های شبکه و نرم‌افزار، الکترونیک، حسابداری، کلاس‌های پایتون و هوش مصنوعی، ادامه تحصیل یا آمادگی برای هنرستان سؤال بپرسی."
  );
}

function apiIsConfigured() {
  return typeof window.SCHOOL_AI_API_URL === "string" && /^https:\/\//.test(window.SCHOOL_AI_API_URL);
}

function showConfigurationHelp() {
  appendMessage(
    "assistant",
    "گفت‌وگوی هوش مصنوعی هنوز به سرویس پاسخ‌گویی وصل نشده است. مدیر سایت باید آدرس Cloudflare Worker را در فایل assets/js/ai-chat-config.js قرار دهد. تا آن زمان، می‌توانی از «دستیار انتخاب رشته» و «آزمون مسیر مهارتی» استفاده کنی."
  );
  setStatus("نیازمند اتصال سرویس", "error");
}

async function sendMessage(rawMessage) {
  const message = safeText(rawMessage).trim();
  if (!message) return;

  if (message.length > 900) {
    appendMessage("assistant", "لطفاً پرسش خود را کوتاه‌تر و در کمتر از ۹۰۰ نویسه بنویس.");
    return;
  }

  if (!apiIsConfigured()) {
    appendMessage("user", message);
    showConfigurationHelp();
    return;
  }

  const form = chatById("ai-chat-form");
  const input = chatById("ai-chat-input");
  const submit = chatById("ai-chat-submit");
  const priorHistory = readHistory();

  appendMessage("user", message);
  const nextHistory = [...priorHistory, { role: "user", content: message }].slice(-MAX_HISTORY);
  saveHistory(nextHistory);

  input.value = "";
  submit.disabled = true;
  setStatus("در حال فکر کردن…", "waiting");
  const typing = appendMessage("assistant", "در حال آماده‌کردن پاسخ…", { typing: true });

  try {
    const response = await fetch(window.SCHOOL_AI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: priorHistory
      })
    });

    let data = {};
    try { data = await response.json(); } catch { /* handled below */ }
    if (!response.ok || !data.reply) {
      throw new Error(data.error || "پاسخ‌گویی در حال حاضر در دسترس نیست.");
    }

    typing.remove();
    const reply = safeText(data.reply).trim();
    appendMessage("assistant", reply);
    saveHistory([...nextHistory, { role: "assistant", content: reply }].slice(-MAX_HISTORY));
    setStatus("متصل و آماده", "ready");
  } catch (error) {
    typing.remove();
    appendMessage(
      "assistant",
      "در حال حاضر پاسخ‌گویی آنلاین در دسترس نیست. لطفاً چند دقیقه بعد دوباره امتحان کن یا برای مشاوره انسانی با هنرستان تماس بگیر."
    );
    setStatus("خطا در اتصال", "error");
  } finally {
    submit.disabled = false;
    form.querySelector("textarea").focus();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = chatById("ai-chat-form");
  const input = chatById("ai-chat-input");
  const clear = chatById("ai-chat-clear");
  const starters = document.querySelectorAll("[data-ai-starter]");

  renderExistingHistory();
  setStatus(apiIsConfigured() ? "آماده گفت‌وگو" : "نیازمند اتصال سرویس", apiIsConfigured() ? "ready" : "error");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });

  starters.forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.aiStarter || "";
      input.focus();
    });
  });

  clear.addEventListener("click", () => {
    sessionStorage.removeItem(CHAT_STATE_KEY);
    chatById("ai-chat-log").replaceChildren();
    renderExistingHistory();
    setStatus(apiIsConfigured() ? "آماده گفت‌وگو" : "نیازمند اتصال سرویس", apiIsConfigured() ? "ready" : "error");
  });
});
