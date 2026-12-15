// =====================================
// A.S.Planer - Happy Birthday (birthday.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// LocalStorage key used by this page:
//
// "as-planer-birthday": "2000-05-17"   (birth date, ISO format, optional)
//
// The birthday message itself is plain text inside birthday.html.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const STORAGE_KEY = "as-planer-birthday";
    const DAY_MS = 24 * 60 * 60 * 1000;

    const CONFETTI_COUNT = 70;
    const CONFETTI_COLORS = ["#D77E9D", "#F0AEC4", "#FFB84D", "#7CCBA0", "#8DBDE8", "#B7A1E6", "#FFFFFF"];

    const cake = document.getElementById("bd-cake");
    if (!cake) return;

    const els = {
        confetti: document.getElementById("bd-confetti"),
        hint: document.getElementById("bd-cake-hint"),
        dateInput: document.getElementById("bd-date-input"),
        countNumber: document.getElementById("bd-count-number"),
        countText: document.getElementById("bd-count-text")
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    // The letter itself is not translated; only the page labels are.
    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            navPomodoro: "تایمر تمرکز",
            navTimetable: "برنامه‌ی هفتگی درسی",
            navHabitCalendar: "تقویم عادت‌ها",
            navCountdown: "شمارش معکوس امتحان",
            navBirthday: "تولدت مبارک",

            pageTitle: "تولدت مبارک 🎂",
            pageSubtitle: "یک صفحه‌ی کوچک، فقط برای تو 🌸",

            heroLabel: "امروز روز توئه",
            heroTitle: "تولدت مبارک سحری 🎉",
            heroSub: "آرزو کن و شمع‌ها رو فوت کن",
            cakeLabel: "کیک تولد؛ برای فوت کردن شمع‌ها بزن",
            cakeLabelOut: "کیک تولد؛ برای روشن کردن دوباره‌ی شمع‌ها بزن",
            cakeHint: "برای فوت کردن شمع‌ها روی کیک بزن 🕯️",
            cakeHintOut: "آرزوت برآورده بشه 🌟 (برای روشن کردن دوباره دوباره بزن)",

            letterTitle: "یه نامه برای تو 💌",

            countTitle: "تا تولد بعدی ⏳",
            countLabel: "تاریخ تولد",
            countEmpty: "تاریخ تولد رو وارد کن تا شمارش شروع بشه",
            countToday: "امروز تولدته! تولدت مبارک 🎉",
            countTomorrow: "فردا تولدته 🎈",
            countDays: "روز تا تولد بعدی",
            countInvalid: "تاریخ واردشده درست نیست"
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            navTimetable: "Class Timetable",
            navHabitCalendar: "Habit Calendar",
            navCountdown: "Exam Countdown",
            navBirthday: "Happy Birthday",

            pageTitle: "Happy Birthday 🎂",
            pageSubtitle: "A little page, just for you 🌸",

            heroLabel: "Today is your day",
            heroTitle: "Happy Birthday Sahari 🎉",
            heroSub: "Make a wish and blow out the candles",
            cakeLabel: "Birthday cake; press to blow out the candles",
            cakeLabelOut: "Birthday cake; press to light the candles again",
            cakeHint: "Tap the cake to blow out the candles 🕯️",
            cakeHintOut: "May your wish come true 🌟 (tap again to relight)",

            letterTitle: "A Letter for You 💌",

            countTitle: "Until the Next Birthday ⏳",
            countLabel: "Birth date",
            countEmpty: "Enter your birth date to start the countdown",
            countToday: "It's your birthday today! Happy Birthday 🎉",
            countTomorrow: "Your birthday is tomorrow 🎈",
            countDays: "days until the next birthday",
            countInvalid: "The entered date is not valid"
        }
    };

    function getLanguage() {
        const lang = typeof window.plannerGetLanguage === "function"
            ? window.plannerGetLanguage()
            : localStorage.getItem("as-planer-language");

        return lang === "en" ? "en" : "fa";
    }

    function t(key) {
        return dictionary[getLanguage()][key] ?? dictionary.fa[key] ?? key;
    }

    // Convert 0-9 to Persian digits when the language is Persian
    function localizeDigits(value) {
        const text = String(value);

        if (getLanguage() !== "fa") return text;

        return text.replace(/[0-9]/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit]);
    }

    function applyLanguage() {
        document.querySelectorAll("[data-bd-i18n]").forEach(el => {
            el.textContent = t(el.dataset.bdI18n);
        });

        document.querySelectorAll("[data-bd-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.bdI18nAria));
        });

        document.querySelectorAll("[data-bd-i18n-placeholder]").forEach(el => {
            el.setAttribute("placeholder", t(el.dataset.bdI18nPlaceholder));
        });
    }


    // =====================================
    // 3. CAKE AND CONFETTI
    // =====================================

    let confettiTimer = null;

    function renderCakeState() {
        const isOut = cake.classList.contains("is-out");

        cake.setAttribute("aria-label", t(isOut ? "cakeLabelOut" : "cakeLabel"));
        els.hint.textContent = t(isOut ? "cakeHintOut" : "cakeHint");
        els.hint.dataset.bdI18n = isOut ? "cakeHintOut" : "cakeHint";
    }

    function launchConfetti() {
        if (reducedMotion.matches) return;

        els.confetti.innerHTML = "";

        const fragment = document.createDocumentFragment();

        for (let index = 0; index < CONFETTI_COUNT; index++) {
            const piece = document.createElement("span");

            piece.className = "bd-confetti-piece";
            piece.style.setProperty("--bd-x", `${Math.round(Math.random() * 100)}%`);
            piece.style.setProperty("--bd-delay", `${(Math.random() * 0.8).toFixed(2)}s`);
            piece.style.setProperty("--bd-duration", `${(2.4 + Math.random() * 1.8).toFixed(2)}s`);
            piece.style.setProperty("--bd-rotate", `${Math.round(Math.random() * 360)}deg`);
            piece.style.setProperty(
                "--bd-color",
                CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
            );

            fragment.appendChild(piece);
        }

        els.confetti.appendChild(fragment);

        // Remove the pieces after the longest animation ends
        clearTimeout(confettiTimer);
        confettiTimer = setTimeout(() => {
            els.confetti.innerHTML = "";
        }, 5500);
    }

    cake.addEventListener("click", () => {
        const willBlowOut = !cake.classList.contains("is-out");

        cake.classList.toggle("is-out", willBlowOut);

        if (willBlowOut) launchConfetti();

        renderCakeState();
    });


    // =====================================
    // 4. COUNTDOWN TO THE NEXT BIRTHDAY
    // =====================================

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function isValidDateKey(key) {
        if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) {
            return false;
        }

        const [year, month, day] = key.split("-").map(Number);
        const date = new Date(year, month - 1, day, 12);

        return (
            date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day
        );
    }

    function loadBirthDate() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            return isValidDateKey(saved) ? saved : "";
        } catch (error) {
            return "";
        }
    }

    function saveBirthDate(value) {
        try {
            if (value) {
                localStorage.setItem(STORAGE_KEY, value);
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }
        } catch (error) {
            console.error("Could not save the birth date:", error);
        }
    }

    // The birthday of a given year (29 February becomes 28 February in other years)
    function getBirthdayInYear(month, day, year) {
        const isLeap = new Date(year, 1, 29).getMonth() === 1;
        const safeDay = (month === 2 && day === 29 && !isLeap) ? 28 : day;

        return new Date(year, month - 1, safeDay, 0, 0, 0, 0);
    }

    // Whole days from today until the next birthday (0 = today)
    function getDaysUntilBirthday(dateKey) {
        const [, month, day] = dateKey.split("-").map(Number);
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        let next = getBirthdayInYear(month, day, now.getFullYear());

        if (next.getTime() < todayStart.getTime()) {
            next = getBirthdayInYear(month, day, now.getFullYear() + 1);
        }

        return Math.round((next.getTime() - todayStart.getTime()) / DAY_MS);
    }

    function renderCountdown() {
        const value = els.dateInput.value;

        if (!value) {
            els.countNumber.textContent = "—";
            els.countText.textContent = t("countEmpty");
            els.countText.dataset.bdI18n = "countEmpty";
            return;
        }

        if (!isValidDateKey(value)) {
            els.countNumber.textContent = "—";
            els.countText.textContent = t("countInvalid");
            els.countText.dataset.bdI18n = "countInvalid";
            return;
        }

        const days = getDaysUntilBirthday(value);

        if (days === 0) {
            els.countNumber.textContent = "🎂";
            els.countText.dataset.bdI18n = "countToday";
        } else if (days === 1) {
            els.countNumber.textContent = localizeDigits(1);
            els.countText.dataset.bdI18n = "countTomorrow";
        } else {
            els.countNumber.textContent = localizeDigits(days);
            els.countText.dataset.bdI18n = "countDays";
        }

        els.countText.textContent = t(els.countText.dataset.bdI18n);
    }

    els.dateInput.addEventListener("change", () => {
        const value = els.dateInput.value;

        saveBirthDate(isValidDateKey(value) ? value : "");
        renderCountdown();
    });


    // =====================================
    // 5. PAGE EVENTS
    // =====================================

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderCakeState();
        renderCountdown();
    });

    // Birth date changed in another tab
    window.addEventListener("storage", event => {
        if (event.key !== STORAGE_KEY) return;

        els.dateInput.value = loadBirthDate();
        renderCountdown();
    });

    // Coming back to the tab (or after midnight): update the day count
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") renderCountdown();
    });


    // =====================================
    // 6. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    els.dateInput.value = loadBirthDate();
    renderCakeState();
    renderCountdown();

})();
