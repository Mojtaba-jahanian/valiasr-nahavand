# سایت هنرستان فنی‌وحرفه‌ای ولیعصر (عج) نهاوند

این پوشه نسخه آماده انتشارِ سایت برای مخزن GitHub زیر است:

`https://github.com/Mojtaba-jahanian/valiasr-nahavand`

## نکته مهم برای آپلود

همه فایل‌ها و پوشه‌های داخل همین پوشه را در **ریشه مخزن** آپلود کنید؛ یعنی فایل `index.html` باید مستقیم در صفحه اصلی مخزن دیده شود.

این بسته عمداً شامل `node_modules`، کلید API، فایل‌های محرمانه و پوشه Cloudflare Worker نیست؛ بنابراین برای انتشار در GitHub Pages سبک و امن است.

## صفحات اصلی

- `index.html` صفحه اصلی
- `banners.html` بنرهای تبلیغاتی و QR واقعی
- `career-quiz.html` آزمون انتخاب مسیر مهارتی
- `smart-advisor.html` دستیار محلی انتخاب رشته
- `ai-advisor.html` گفت‌وگوی آنلاین با هوش مصنوعی
- `python.html` دوره ۲۰ جلسه‌ای پایتون و هوش مصنوعی
- `network.html`، `electronics.html`، `accounting.html` معرفی رشته‌ها
- `teachers.html` و `staff.html` معرفی همکاران

## GitHub Pages

در مخزن بروید به:

`Settings → Pages → Deploy from a branch → main → /(root) → Save`

بعد از انتشار، نشانی سایت خواهد بود:

`https://mojtaba-jahanian.github.io/valiasr-nahavand/`

## QR بنرها

فایل QR واقعی سایت در این مسیر است:

`assets/images/qr/qr-site.png`

QR به آدرس بالا می‌رود و بنرهای داخل `assets/images/banners/` نیز با همان مقصد آماده شده‌اند.

## گفت‌وگوی AI

فایل `assets/js/ai-chat-config.js` تنها شامل آدرس عمومی Worker است. کلید OpenAI در این مخزن قرار ندارد و نباید هرگز در GitHub آپلود شود.

## اجرای محلی

روی ویندوز، روی `start-local-site.bat` دوبار کلیک کنید. سپس سایت در مرورگر باز می‌شود.

مدرس و طراح دوره پایتون و هوش مصنوعی: **دکتر مجتبی جهانیان**
