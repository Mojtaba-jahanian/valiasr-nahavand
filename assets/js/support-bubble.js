(() => {
  "use strict";

  const INTRO_KEY = "valiasr-support-intro-seen";
  const SOUND_KEY = "valiasr-support-sound";

  const $ = (id) => document.getElementById(id);
  let audioContext = null;
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== "off";
  let openedOnce = false;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function safeLinks(text) {
    return escapeHtml(text)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  }

  function chime() {
    if (!soundEnabled) return;
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioContext.currentTime;
      const gain = audioContext.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      gain.connect(audioContext.destination);

      [660, 880].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now + index * 0.09);
        oscillator.connect(gain);
        oscillator.start(now + index * 0.09);
        oscillator.stop(now + 0.32);
      });
    } catch (_) {
      // Audio is optional. The visual widget must work even when audio is blocked.
    }
  }

  function addMessage(type, text, label = "") {
    const log = $("support-chat-log");
    if (!log) return;
    const node = document.createElement("div");
    node.className = "support-message " + type;
    node.innerHTML = (label ? `<div class="support-message-name">${escapeHtml(label)}</div>` : "") + safeLinks(text);
    log.appendChild(node);
    log.scrollTop = log.scrollHeight;
  }

  function addTyping() {
    const log = $("support-chat-log");
    const node = document.createElement("div");
    node.id = "support-typing";
    node.className = "support-message bot typing";
    node.textContent = "دستیار در حال آماده‌کردن پاسخ است...";
    log.appendChild(node);
    log.scrollTop = log.scrollHeight;
  }

  function removeTyping() {
    const node = $("support-typing");
    if (node) node.remove();
  }

  function answerFor(question) {
    const q = String(question || "").trim().toLowerCase();
    if (!q) return "سؤال کوتاهی درباره رشته‌ها، کلاس‌ها، ثبت‌نام یا ادامه تحصیل بنویسید تا راهنمایی کنم.";

    if (/رشته|مناسب|انتخاب/.test(q)) {
      return "برای پیدا کردن مسیر مناسب، ابتدا [آزمون مسیر مهارتی](career-quiz.html) را انجام دهید یا با [دستیار هوشمند انتخاب رشته](smart-advisor.html) گفت‌وگو کنید.\n\nراهنمای سریع: علاقه به کامپیوتر و حل مسئله → شبکه و نرم‌افزار؛ علاقه به ساخت و تعمیر → الکترونیک؛ علاقه به اعداد و نظم → حسابداری.";
    }
    if (/شبکه|کامپیوتر|پایتون|برنامه|نرم افزار|هوش مصنوعی/.test(q)) {
      return "رشته [شبکه و نرم‌افزار](network.html) برای علاقه‌مندان به کامپیوتر، برنامه‌نویسی، شبکه و امنیت مناسب است. دوره [پایتون و هوش مصنوعی](python.html) هم از صفر و به‌صورت پروژه‌محور برگزار می‌شود.";
    }
    if (/الکترونیک|مدار|ربات|تعمیر|آردوینو/.test(q)) {
      return "رشته [الکترونیک](electronics.html) برای دانش‌آموزانی مناسب است که از ساختن، عیب‌یابی، مدار، ابزار، رباتیک و سیستم‌های هوشمند لذت می‌برند.";
    }
    if (/حسابداری|مالی|اکسل|عدد|حساب/.test(q)) {
      return "رشته [حسابداری](accounting.html) برای علاقه‌مندان به امور مالی، نظم، گزارش‌گیری، اکسل و نرم‌افزارهای حسابداری مناسب است.";
    }
    if (/کلاس|تابستان|آموزش|دوره/.test(q)) {
      return "کلاس‌های مهارتی شامل پایتون و هوش مصنوعی، مبانی شبکه، طراحی سایت، الکترونیک مقدماتی، آردوینو و حسابداری کاربردی هستند. [فهرست کلاس‌ها](courses.html) را ببینید.";
    }
    if (/دانشگاه|ادامه تحصیل|کنکور/.test(q)) {
      return "بله. هنرجویان هنرستان می‌توانند مسیر ادامه تحصیل در کاردانی و کارشناسی مرتبط را دنبال کنند. در صفحه هر رشته، مسیرهای دانشگاهی و فرصت‌های شغلی توضیح داده شده است.";
    }
    if (/ثبت.?نام|تماس|آدرس|بازدید|میدان مادر/.test(q)) {
      return "برای مشاوره و هماهنگی بازدید: [تماس با هنرستان](tel:09183520862)\n\nآدرس: نهاوند، میدان مادر\nشماره تماس: ۰۹۱۸۳۵۲۰۸۶۲";
    }
    if (/ریاضی|ضعیف|متوسط/.test(q)) {
      return "متوسط‌بودن ریاضی مانع ورود به هنرستان نیست. مهم‌تر از همه علاقه، تمرین مستمر و آمادگی برای یادگیری عملی است. برای شبکه و الکترونیک، تقویت تدریجی ریاضی و حل مسئله کمک زیادی می‌کند.";
    }
    if (/المپیاد|مسابقه|مهارت/.test(q)) {
      return "هنرستان برای دانش‌آموزان علاقه‌مند به مسابقات و المپیاد مهارت، کلاس‌های آمادگی و تمرین‌های پروژه‌محور برگزار می‌کند. برای شروع، از طریق تماس با هنرستان وضعیت کلاس‌ها را بپرسید.";
    }

    return "من در نسخه محلی می‌توانم درباره رشته‌ها، کلاس‌ها، ادامه تحصیل، ثبت‌نام و بازدید راهنمایی کنم. برای پیشنهاد شخصی‌تر، [آزمون مسیر مهارتی](career-quiz.html) یا [دستیار انتخاب رشته](smart-advisor.html) را امتحان کنید.";
  }

  function ask(question) {
    const clean = String(question || "").trim();
    if (!clean) return;
    addMessage("user", clean, "شما");
    addTyping();
    window.setTimeout(() => {
      removeTyping();
      addMessage("bot", answerFor(clean), "دستیار هوشمند ولیعصر");
    }, 420);
  }

  function openPanel(playSound = true) {
    const panel = $("support-panel");
    const welcome = $("support-welcome");
    if (!panel) return;

    // استفاده از حذف صریح ویژگی hidden برای سازگاری کامل با مرورگرها
    panel.removeAttribute("hidden");
    panel.classList.add("is-open");

    if (welcome) welcome.classList.add("hidden");
    if (playSound) chime();
    openedOnce = true;
    localStorage.setItem(INTRO_KEY, "1");
    window.setTimeout(() => $("support-input")?.focus(), 100);
  }

  function closePanel(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const panel = $("support-panel");
    if (!panel) return;

    // هم کلاس بازبودن و هم ویژگی hidden حذف/تنظیم می‌شوند.
    panel.classList.remove("is-open");
    panel.setAttribute("hidden", "");
  }

  function updateSoundButton() {
    const button = $("support-sound-toggle");
    if (!button) return;
    button.textContent = soundEnabled ? "🔔" : "🔕";
    button.title = soundEnabled ? "صدای اعلان روشن است" : "صدای اعلان خاموش است";
  }

  function init() {
    const bubble = $("support-bubble");
    const panel = $("support-panel");
    if (!bubble || !panel) return;

    updateSoundButton();

    // The welcome bubble is visual on page load. Browsers block autoplay sound;
    // a short chime plays when the visitor first opens the assistant.
    if (localStorage.getItem(INTRO_KEY) === "1") {
      const welcome = $("support-welcome");
      if (welcome) {
        window.setTimeout(() => welcome.classList.add("hidden"), 500);
      }
    }

    bubble.addEventListener("click", () => openPanel(true));
    $("support-welcome-open")?.addEventListener("click", () => openPanel(true));
    $("support-welcome-close")?.addEventListener("click", () => {
      $("support-welcome")?.classList.add("hidden");
      localStorage.setItem(INTRO_KEY, "1");
    });
    const closeButton = $("support-close");
    closeButton?.addEventListener("click", closePanel);
    closeButton?.addEventListener("touchend", closePanel, { passive: false });

    $("support-sound-toggle")?.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem(SOUND_KEY, soundEnabled ? "on" : "off");
      updateSoundButton();
      if (soundEnabled) chime();
    });

    $("support-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("support-input");
      ask(input?.value || "");
      if (input) input.value = "";
    });

    document.querySelectorAll("[data-support-question]").forEach((button) => {
      button.addEventListener("click", () => ask(button.dataset.supportQuestion));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hasAttribute("hidden")) closePanel(event);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
