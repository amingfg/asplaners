A.S.Planer - راهنمای پروژه
===========================

برای اجرا: پوشه را باز کن و index.html را در مرورگر باز کن (همه‌ی فایل‌ها باید کنار هم باشند).

صفحه‌های جدید (هر کدام HTML + CSS + JS مستقل):
- daily.html          برنامه‌ریز روزانه      (کلید ذخیره: as-planer-daily)
- weekly.html         مرور هفتگی             (فقط می‌خواند)
- pomodoro.html       تایمر تمرکز            (as-planer-pomodoro, as-planer-pomodoro-timer)
- timetable.html      برنامه‌ی هفتگی درسی    (as-planer-timetable)
- habit-calendar.html تقویم عادت‌ها          (as-planer-habit-history)
- countdown.html      شمارش معکوس امتحان    (as-planer-countdown)
- birthday.html       تولدت مبارک (متن تولد + کیک + شمارش تا تولد)  (as-planer-birthday)
- nav-links.js        فایل مشترک: لینک صفحه‌های جدید را (با ترجمه‌ی فارسی/انگلیسی) به منوی کناری همه‌ی صفحه‌ها اضافه می‌کند.

تغییر در فایل‌های قبلی: فقط یک خط <script src="nav-links.js"></script> به صفحه‌های
index, calendar, goals, habits, notes, charts, settings اضافه شد. script.js و style.css و
charts.js و profile.js و profile.html دست‌نخورده‌اند.

نکته: صفحه‌ی نمودارها (charts.html) برای رسم نمودار به اینترنت نیاز دارد (کتابخانه‌ی Chart.js از CDN).
