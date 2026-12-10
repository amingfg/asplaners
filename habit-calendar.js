// =====================================
// A.S.Planer - Habit Calendar (habit-calendar.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// The Habits page only remembers the LAST completed date of each
// habit, so this page keeps its own history in a new key:
//
// "as-planer-habit-history":
// {
//   "history":  { "<habitId>": ["2026-12-01", "2026-12-02", ...] },
//   "auto":     { "<habitId>": "2026-12-09" },   // date copied from the Habits page
//   "selected": "<habitId>"
// }
//
// "as-planer-habits" is only READ (never changed).
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const HISTORY_KEY = "as-planer-habit-history";
    const HABITS_KEY = "as-planer-habits";
    const CALENDAR_KEY = "as-planer-calendar";
    const DAY_MS = 24 * 60 * 60 * 1000;

    const gridEl = document.getElementById("hc-grid");
    if (!gridEl) return;

    const els = {
        select: document.getElementById("hc-habit-select"),
        picker: document.querySelector(".hc-picker"),
        stats: document.querySelector(".hc-stats"),
        monthCard: document.getElementById("hc-month-title").closest(".hc-card"),
        overviewCard: document.getElementById("hc-overview-title").closest(".hc-card"),
        emptyCard: document.getElementById("hc-empty"),

        statStreak: document.getElementById("hc-stat-streak"),
        statBest: document.getElementById("hc-stat-best"),
        statMonth: document.getElementById("hc-stat-month"),
        statTotal: document.getElementById("hc-stat-total"),
        monthFill: document.getElementById("hc-month-fill"),

        monthTitle: document.getElementById("hc-month-title"),
        monthSub: document.getElementById("hc-month-sub"),
        prevBtn: document.getElementById("hc-prev-month"),
        nextBtn: document.getElementById("hc-next-month"),
        thisBtn: document.getElementById("hc-this-month-btn"),
        weekdays: Array.from(document.querySelectorAll(".hc-weekdays span")),

        overview: document.getElementById("hc-overview")
    };


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            navPomodoro: "تایمر تمرکز",
            navTimetable: "برنامه‌ی هفتگی درسی",
            navHabitCalendar: "تقویم عادت‌ها",
            pageTitle: "تقویم عادت‌ها 🗓️",
            pageSubtitle: "ببین هر عادت در هر روز ماه انجام شده یا نه و زنجیره‌ات رو نگه دار 🌱",

            pickHabit: "عادت را انتخاب کن",
            trackNote: "تاریخچه از اولین باری که این صفحه را باز می‌کنی ذخیره می‌شه. روزهای گذشته را هم می‌تونی با کلیک روی همان روز علامت بزنی.",

            statStreak: "زنجیره‌ی فعلی (روز)",
            statBest: "بهترین زنجیره (روز)",
            statMonth: "انجام‌شده در این ماه",
            statTotal: "کل روزهای انجام‌شده",

            prevMonth: "ماه قبل",
            nextMonth: "ماه بعد",
            thisMonth: "این ماه",

            legendDone: "انجام شده",
            legendMissed: "انجام نشده",
            legendToday: "امروز",
            legendFuture: "روزهای آینده",
            gridHint: "برای علامت زدن یا برداشتن علامت، روی روز مورد نظر بزن.",

            overviewTitle: "همه‌ی عادت‌ها در این ماه 🌷",
            overviewCount: "{done} از {total} روز · {percent}٪",
            emptyHabits: "هنوز عادتی ثبت نکردی 🌷",
            goHabits: "رفتن به صفحه‌ی عادت‌ها",

            dayDone: "{date}: انجام شده",
            dayMissed: "{date}: انجام نشده",
            dayFuture: "{date}: هنوز نرسیده",

            errStorage: "ذخیره اطلاعات با مشکل مواجه شد. فضای ذخیره‌سازی مرورگر را بررسی کن."
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            navTimetable: "Class Timetable",
            navHabitCalendar: "Habit Calendar",
            pageTitle: "Habit Calendar 🗓️",
            pageSubtitle: "See which days you did each habit and keep your chain going 🌱",

            pickHabit: "Choose a habit",
            trackNote: "History is saved from the first time you open this page. You can also mark past days by clicking them.",

            statStreak: "Current streak (days)",
            statBest: "Best streak (days)",
            statMonth: "Done this month",
            statTotal: "Total days done",

            prevMonth: "Previous month",
            nextMonth: "Next month",
            thisMonth: "This month",

            legendDone: "Done",
            legendMissed: "Not done",
            legendToday: "Today",
            legendFuture: "Future days",
            gridHint: "Click a day to mark it or remove the mark.",

            overviewTitle: "All Habits This Month 🌷",
            overviewCount: "{done} of {total} days · {percent}%",
            emptyHabits: "You haven't added any habits yet 🌷",
            goHabits: "Go to Habits",

            dayDone: "{date}: done",
            dayMissed: "{date}: not done",
            dayFuture: "{date}: not yet",

            errStorage: "There was a problem saving the data. Please check your browser storage."
        }
    };

    // Short weekday names, Saturday first
    const weekdayNames = {
        fa: ["ش", "ی", "د", "س", "چ", "پ", "ج"],
        en: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]
    };

    function getLanguage() {
        const lang = typeof window.plannerGetLanguage === "function"
            ? window.plannerGetLanguage()
            : localStorage.getItem("as-planer-language");

        return lang === "en" ? "en" : "fa";
    }

    function t(key, values) {
        let text = dictionary[getLanguage()][key] ?? dictionary.fa[key] ?? key;

        if (values) {
            Object.keys(values).forEach(name => {
                text = text.split(`{${name}}`).join(values[name]);
            });
        }

        return text;
    }

    // Convert 0-9 to Persian digits when the language is Persian
    function localizeDigits(value) {
        const text = String(value);

        if (getLanguage() !== "fa") return text;

        return text.replace(/[0-9]/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit]);
    }

    function applyLanguage() {
        document.querySelectorAll("[data-hc-i18n]").forEach(el => {
            el.textContent = t(el.dataset.hcI18n);
        });

        document.querySelectorAll("[data-hc-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.hcI18nAria));
        });

        const names = weekdayNames[getLanguage()];

        els.weekdays.forEach((span, index) => {
            span.textContent = names[index];
        });
    }


    // =====================================
    // 3. DATE HELPERS (Gregorian ISO + Persian / Gregorian display)
    // =====================================

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function toDateKey(date) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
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

    // A date at noon avoids daylight-saving surprises
    function makeDate(year, monthIndex, day) {
        return new Date(year, monthIndex, day, 12, 0, 0, 0);
    }

    function addDays(date, amount) {
        const result = new Date(date.getTime());

        result.setDate(result.getDate() + amount);

        return result;
    }

    // Whole-day number, used to compare consecutive days
    function dayNumber(key) {
        const [year, month, day] = key.split("-").map(Number);

        return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
    }

    function getTodayKey() {
        return toDateKey(new Date());
    }

    // Calendar chosen in Settings: "persian" or "gregorian"
    function getCalendarType() {
        return localStorage.getItem(CALENDAR_KEY) === "gregorian"
            ? "gregorian"
            : "persian";
    }

    function getIntlCalendar(type) {
        return type === "persian" ? "persian" : "gregory";
    }

    function formatDateIn(date, calendar, options) {
        const language = getLanguage();
        const base = language === "fa" ? "fa-IR" : "en-US";
        const numbering = language === "fa" ? "arabext" : "latn";

        try {
            return new Intl.DateTimeFormat(
                `${base}-u-ca-${calendar}-nu-${numbering}`,
                options
            ).format(date);
        } catch (error) {
            return "—";
        }
    }

    // Numeric year / month / day of a date in the given calendar
    function getCalendarParts(date, type) {
        if (type === "gregorian") {
            return {
                year: date.getFullYear(),
                month: date.getMonth() + 1,
                day: date.getDate()
            };
        }

        try {
            const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
                year: "numeric",
                month: "numeric",
                day: "numeric"
            }).formatToParts(date);

            const find = name => Number(
                (parts.find(part => part.type === name) || {}).value
            );

            const result = { year: find("year"), month: find("month"), day: find("day") };

            if (result.year && result.month && result.day) return result;
        } catch (error) {
            // Falls back to the Gregorian calendar below
        }

        return {
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            day: date.getDate()
        };
    }

    // First day of the month that contains "date" (in the chosen calendar)
    function getMonthStart(date, type) {
        let cursor = makeDate(date.getFullYear(), date.getMonth(), date.getDate());

        // A month is at most 31 days, so this loop always ends
        for (let guard = 0; guard < 32; guard++) {
            if (getCalendarParts(cursor, type).day === 1) break;

            cursor = addDays(cursor, -1);
        }

        return cursor;
    }

    // All days of the month that starts at "start"
    function getMonthDays(start, type) {
        const startParts = getCalendarParts(start, type);
        const days = [];

        let cursor = start;

        for (let guard = 0; guard < 32; guard++) {
            const parts = getCalendarParts(cursor, type);

            if (parts.month !== startParts.month || parts.year !== startParts.year) break;

            days.push(cursor);
            cursor = addDays(cursor, 1);
        }

        return days;
    }


    // =====================================
    // 4. STORAGE
    // =====================================

    // Habits from the Habits page (read-only)
    function loadHabits() {
        try {
            const saved = JSON.parse(localStorage.getItem(HABITS_KEY));

            if (!Array.isArray(saved)) return [];

            return saved
                .filter(habit => habit && typeof habit === "object")
                .map(habit => ({
                    id: String(habit.id || ""),
                    title: String(habit.title || "").trim(),
                    completedDate: typeof habit.completedDate === "string"
                        ? habit.completedDate
                        : ""
                }))
                .filter(habit => habit.id && habit.title);
        } catch (error) {
            return [];
        }
    }

    function loadStore() {
        const store = { history: {}, auto: {}, selected: "" };

        try {
            const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));

            if (!saved || typeof saved !== "object") return store;

            if (saved.history && typeof saved.history === "object") {
                Object.keys(saved.history).forEach(id => {
                    if (!Array.isArray(saved.history[id])) return;

                    const unique = Array.from(new Set(
                        saved.history[id].filter(isValidDateKey)
                    )).sort();

                    store.history[id] = unique;
                });
            }

            if (saved.auto && typeof saved.auto === "object") {
                Object.keys(saved.auto).forEach(id => {
                    if (isValidDateKey(saved.auto[id])) store.auto[id] = saved.auto[id];
                });
            }

            store.selected = String(saved.selected || "");
        } catch (error) {
            console.error("Could not load habit history:", error);
        }

        return store;
    }

    function saveStore() {
        try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(store));
            return true;
        } catch (error) {
            console.error("Could not save habit history:", error);
            alert(t("errStorage"));
            return false;
        }
    }


    // =====================================
    // 5. STATE
    // =====================================

    let habits = loadHabits();
    let store = loadStore();
    let viewStart = getMonthStart(new Date(), getCalendarType());

    function getDoneSet(habitId) {
        return new Set(store.history[habitId] || []);
    }

    // Copies today's "completed" mark from the Habits page into the history,
    // and removes it again if the habit was un-completed there.
    function syncFromHabits() {
        const today = getTodayKey();
        let changed = false;
        const ids = new Set(habits.map(habit => habit.id));

        habits.forEach(habit => {
            const dates = new Set(store.history[habit.id] || []);

            if (isValidDateKey(habit.completedDate) && habit.completedDate <= today) {
                if (!dates.has(habit.completedDate)) {
                    dates.add(habit.completedDate);
                    store.auto[habit.id] = habit.completedDate;
                    changed = true;
                }
            } else if (store.auto[habit.id] && dates.has(store.auto[habit.id])) {
                // It was copied from the Habits page and is no longer completed there
                dates.delete(store.auto[habit.id]);
                delete store.auto[habit.id];
                changed = true;
            }

            if (changed || store.history[habit.id]) {
                store.history[habit.id] = Array.from(dates).sort();
            }
        });

        // Forget history of habits that were deleted
        Object.keys(store.history).forEach(id => {
            if (!ids.has(id)) {
                delete store.history[id];
                delete store.auto[id];
                changed = true;
            }
        });

        // Keep the selection valid
        if (!ids.has(store.selected)) {
            store.selected = habits.length ? habits[0].id : "";
            changed = true;
        }

        if (changed) saveStore();
    }

    function getSelectedHabit() {
        return habits.find(habit => habit.id === store.selected) || null;
    }


    // =====================================
    // 6. STATISTICS
    // =====================================

    // Current streak: consecutive days ending today (or yesterday if today isn't done yet)
    function computeCurrentStreak(doneSet) {
        let cursor = makeDate(
            new Date().getFullYear(), new Date().getMonth(), new Date().getDate()
        );

        if (!doneSet.has(toDateKey(cursor))) {
            cursor = addDays(cursor, -1);
        }

        let count = 0;

        while (doneSet.has(toDateKey(cursor))) {
            count += 1;
            cursor = addDays(cursor, -1);
        }

        return count;
    }

    function computeBestStreak(doneSet) {
        const keys = Array.from(doneSet).sort();

        let best = 0;
        let run = 0;
        let previous = null;

        keys.forEach(key => {
            const number = dayNumber(key);

            run = previous !== null && number - previous === 1 ? run + 1 : 1;
            best = Math.max(best, run);
            previous = number;
        });

        return best;
    }

    // Days of the shown month that already happened (today included)
    function getElapsedDays(days) {
        const today = getTodayKey();

        return days.filter(day => toDateKey(day) <= today);
    }

    function countDoneIn(doneSet, days) {
        return days.filter(day => doneSet.has(toDateKey(day))).length;
    }


    // =====================================
    // 7. RENDERING
    // =====================================

    function renderSelect() {
        els.select.innerHTML = "";

        habits.forEach(habit => {
            const option = document.createElement("option");

            option.value = habit.id;
            option.textContent = habit.title;
            els.select.appendChild(option);
        });

        els.select.value = store.selected;
    }

    function renderMonthHeader(days) {
        const type = getCalendarType();
        const mainCalendar = getIntlCalendar(type);
        const otherCalendar = type === "persian" ? "gregory" : "persian";
        const first = days[0];
        const last = days[days.length - 1];

        els.monthTitle.textContent = formatDateIn(first, mainCalendar, {
            month: "long",
            year: "numeric"
        });

        // Same month shown in the other calendar (can span two months)
        const startText = formatDateIn(first, otherCalendar, { month: "long", year: "numeric" });
        const endText = formatDateIn(last, otherCalendar, { month: "long", year: "numeric" });

        els.monthSub.textContent = startText === endText ? startText : `${startText} – ${endText}`;
    }

    function renderGrid(days, doneSet) {
        const type = getCalendarType();
        const mainCalendar = getIntlCalendar(type);
        const otherCalendar = type === "persian" ? "gregory" : "persian";
        const today = getTodayKey();

        gridEl.innerHTML = "";

        // Empty cells before day 1 (week starts on Saturday)
        const offset = (days[0].getDay() + 1) % 7;

        for (let index = 0; index < offset; index++) {
            const filler = document.createElement("button");

            filler.type = "button";
            filler.className = "hc-day is-outside";
            filler.disabled = true;
            filler.tabIndex = -1;
            filler.setAttribute("aria-hidden", "true");
            gridEl.appendChild(filler);
        }

        days.forEach(day => {
            const key = toDateKey(day);
            const button = document.createElement("button");
            const isFuture = key > today;
            const isDone = doneSet.has(key);

            const dateText = formatDateIn(day, mainCalendar, {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

            button.type = "button";
            button.className = "hc-day";
            button.dataset.date = key;

            if (isDone) {
                button.classList.add("is-done");
            } else if (isFuture) {
                button.classList.add("is-future");
            } else {
                button.classList.add("is-missed");
            }

            if (key === today) button.classList.add("is-today");

            button.disabled = isFuture;
            button.setAttribute("aria-pressed", String(isDone));
            button.setAttribute(
                "aria-label",
                t(isDone ? "dayDone" : isFuture ? "dayFuture" : "dayMissed", { date: dateText })
            );

            const number = document.createElement("span");
            number.textContent = formatDateIn(day, mainCalendar, { day: "numeric" });

            const second = document.createElement("small");
            second.textContent = formatDateIn(day, otherCalendar, { day: "numeric" });

            button.append(number, second);
            gridEl.appendChild(button);
        });
    }

    function renderStats(days, doneSet) {
        const elapsed = getElapsedDays(days);
        const monthDone = countDoneIn(doneSet, days);
        const percent = elapsed.length
            ? Math.round((countDoneIn(doneSet, elapsed) / elapsed.length) * 100)
            : 0;

        els.statStreak.textContent = localizeDigits(computeCurrentStreak(doneSet));
        els.statBest.textContent = localizeDigits(computeBestStreak(doneSet));
        els.statMonth.textContent = localizeDigits(monthDone);
        els.statTotal.textContent = localizeDigits(doneSet.size);
        els.monthFill.style.width = `${percent}%`;
    }

    function renderOverview(days) {
        els.overview.innerHTML = "";

        const elapsed = getElapsedDays(days);

        habits.forEach(habit => {
            const doneSet = getDoneSet(habit.id);
            const done = countDoneIn(doneSet, elapsed);
            const percent = elapsed.length ? Math.round((done / elapsed.length) * 100) : 0;

            const item = document.createElement("li");
            item.className = "hc-overview-item";
            item.dataset.id = habit.id;
            item.tabIndex = 0;
            item.setAttribute("role", "button");

            if (habit.id === store.selected) item.classList.add("is-selected");

            const name = document.createElement("span");
            name.className = "hc-overview-name";
            name.textContent = habit.title;

            const bar = document.createElement("div");
            bar.className = "hc-overview-bar";

            const fill = document.createElement("div");
            fill.className = "hc-overview-fill";
            fill.style.width = `${percent}%`;
            bar.appendChild(fill);

            const text = document.createElement("span");
            text.className = "hc-overview-percent";
            text.textContent = t("overviewCount", {
                done: localizeDigits(done),
                total: localizeDigits(elapsed.length),
                percent: localizeDigits(percent)
            });

            item.append(name, bar, text);
            els.overview.appendChild(item);
        });
    }

    function renderAll() {
        const hasHabits = habits.length > 0;

        els.picker.hidden = !hasHabits;
        els.stats.hidden = !hasHabits;
        els.monthCard.hidden = !hasHabits;
        els.overviewCard.hidden = !hasHabits;
        els.emptyCard.hidden = hasHabits;

        if (!hasHabits) return;

        const type = getCalendarType();
        const days = getMonthDays(viewStart, type);
        const doneSet = getDoneSet(store.selected);

        renderSelect();
        renderMonthHeader(days);
        renderGrid(days, doneSet);
        renderStats(days, doneSet);
        renderOverview(days);
    }


    // =====================================
    // 8. EVENTS
    // =====================================

    // Mark / unmark a day for the selected habit
    gridEl.addEventListener("click", event => {
        const button = event.target.closest(".hc-day");

        if (!button || button.disabled || !button.dataset.date) return;

        const habit = getSelectedHabit();

        if (!habit) return;

        const key = button.dataset.date;

        if (key > getTodayKey()) return;

        const backup = {
            history: { ...store.history },
            auto: { ...store.auto }
        };

        const dates = new Set(store.history[habit.id] || []);

        if (dates.has(key)) {
            dates.delete(key);
        } else {
            dates.add(key);
        }

        store.history[habit.id] = Array.from(dates).sort();

        // A manual change is no longer a copy from the Habits page
        if (store.auto[habit.id] === key) delete store.auto[habit.id];

        if (!saveStore()) {
            store.history = backup.history;
            store.auto = backup.auto;
            return;
        }

        renderAll();
    });

    els.select.addEventListener("change", () => {
        store.selected = els.select.value;

        saveStore();
        renderAll();
    });

    function selectFromOverview(item) {
        if (!item || !item.dataset.id) return;

        store.selected = item.dataset.id;

        saveStore();
        renderAll();
    }

    els.overview.addEventListener("click", event => {
        selectFromOverview(event.target.closest(".hc-overview-item"));
    });

    els.overview.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;

        const item = event.target.closest(".hc-overview-item");

        if (!item) return;

        event.preventDefault();
        selectFromOverview(item);
    });

    function goToMonth(offset) {
        const type = getCalendarType();
        const days = getMonthDays(viewStart, type);

        // Jump to a day inside the target month, then find its first day
        const anchor = offset > 0
            ? addDays(days[days.length - 1], 1)
            : addDays(days[0], -1);

        viewStart = getMonthStart(anchor, type);
        renderAll();
    }

    els.nextBtn.addEventListener("click", () => goToMonth(1));
    els.prevBtn.addEventListener("click", () => goToMonth(-1));

    els.thisBtn.addEventListener("click", () => {
        viewStart = getMonthStart(new Date(), getCalendarType());
        renderAll();
    });

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderAll();
    });

    // Calendar type changed in Settings
    window.addEventListener("planner-calendar-changed", () => {
        viewStart = getMonthStart(viewStart, getCalendarType());
        renderAll();
    });

    // Data changed in another tab (Habits page or this page)
    window.addEventListener("storage", event => {
        if (event.key === HABITS_KEY) {
            habits = loadHabits();
            syncFromHabits();
            renderAll();
        }

        if (event.key === HISTORY_KEY) {
            store = loadStore();
            syncFromHabits();
            renderAll();
        }
    });

    // Coming back to the tab (or after midnight): refresh everything
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;

        habits = loadHabits();
        syncFromHabits();
        renderAll();
    });


    // =====================================
    // 9. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    syncFromHabits();
    renderAll();

})();
