// =====================================
// A.S.Planer - Weekly Review (weekly.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// This page only READS data, it never writes to LocalStorage:
//   - "as-planer-tasks": [{ id, title, date: "YYYY-MM-DD", completed }]
//   - "as-planer-daily": { "YYYY-MM-DD": [{ id, start, end, title, desc }] }
//
// The week runs from Saturday to Friday, the same as the Calendar page.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const TASKS_KEY = "as-planer-tasks";
    const DAILY_KEY = "as-planer-daily";
    const CALENDAR_KEY = "as-planer-calendar";
    const DAYS_IN_WEEK = 7;

    const chart = document.getElementById("wr-chart");
    if (!chart) return;

    const els = {
        prevWeek: document.getElementById("wr-prev-week"),
        nextWeek: document.getElementById("wr-next-week"),
        weekRange: document.getElementById("wr-week-range"),
        weekSub: document.getElementById("wr-week-sub"),
        dateInput: document.getElementById("wr-date-input"),
        thisWeekBtn: document.getElementById("wr-this-week-btn"),

        statDone: document.getElementById("wr-stat-done"),
        statDoneSub: document.getElementById("wr-stat-done-sub"),
        statRate: document.getElementById("wr-stat-rate"),
        rateFill: document.getElementById("wr-rate-fill"),
        statHours: document.getElementById("wr-stat-hours"),
        statHoursSub: document.getElementById("wr-stat-hours-sub"),
        statActivities: document.getElementById("wr-stat-activities"),
        statActivitiesSub: document.getElementById("wr-stat-activities-sub"),

        dayColumns: Array.from(chart.querySelectorAll(".wr-day")),

        bestDay: document.getElementById("wr-best-day"),
        busiestDay: document.getElementById("wr-busiest-day"),
        freeDays: document.getElementById("wr-free-days"),
        vsLast: document.getElementById("wr-vs-last"),

        insights: document.getElementById("wr-insights"),
        tableBody: document.getElementById("wr-table-body"),
        empty: document.getElementById("wr-empty")
    };


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            pageTitle: "مرور هفتگی 📈",
            pageSubtitle: "ببین این هفته چقدر برنامه‌ریزی کردی و چقدر انجام دادی 🌸",
            nextWeek: "هفته بعد",
            prevWeek: "هفته قبل",
            pickWeekDate: "انتخاب یک روز از هفته",
            thisWeek: "این هفته",

            statDone: "برنامه‌های انجام‌شده",
            statRate: "درصد انجام",
            statHours: "ساعت برنامه‌ریزی‌شده",
            statActivities: "فعالیت در برنامه روزانه",
            subOfTasks: "از {n} برنامه",
            subInDays: "در {n} روز",
            subNoData: "—",

            chartTitle: "نمای هفته 🌷",
            legendHours: "ساعت برنامه‌ریزی",
            legendDone: "برنامه انجام‌شده",
            chartHint: "برای دیدن برنامه‌ی هر روز، روی ستون همان روز بزن.",
            chartDayTitle: "{day}: {done} برنامه انجام‌شده، {hours} ساعت برنامه‌ریزی",

            highlightsTitle: "نکته‌های برجسته ✨",
            bestDay: "بهترین روز هفته",
            busiestDay: "پرمشغله‌ترین روز",
            freeDays: "روزهای بدون برنامه",
            vsLastWeek: "نسبت به هفته قبل",
            bestValue: "{day} · {done} برنامه انجام‌شده",
            busiestValue: "{day} · {hours} ساعت",
            freeNone: "هیچ‌کدام 🎉",
            freeValue: "{n} روز ({days})",
            vsUp: "{n} برنامه بیشتر انجام شد",
            vsDown: "{n} برنامه کمتر انجام شد",
            vsSame: "بدون تغییر",
            vsNone: "هفته قبل داده‌ای نبود",

            insightsTitle: "جمع‌بندی هفته 💬",
            insightEmpty: "این هفته هنوز برنامه یا فعالیتی ثبت نشده. از «برنامه‌ریز روزانه» یا «تقویم» شروع کن.",
            insightRateHigh: "عالیه! {rate} برنامه‌هات این هفته انجام شده.",
            insightRateMid: "{done} از {total} برنامه‌ات انجام شده ({rate}). با کمی تلاش بیشتر می‌شه بهتر هم بشه.",
            insightRateLow: "فقط {rate} برنامه‌هات انجام شده. شاید بهتر باشه برنامه‌های سبک‌تر و کمتری بنویسی.",
            insightHours: "در مجموع {hours} ساعت برنامه‌ریزی کردی؛ میانگین {avg} ساعت در هر روزی که برنامه داشتی.",
            insightBest: "بهترین روزت {day} بود، با {done} برنامه انجام‌شده.",
            insightFree: "{n} روز از هفته بدون هیچ برنامه‌ای بود.",
            insightUp: "نسبت به هفته قبل {n} برنامه بیشتر انجام دادی. ادامه بده!",
            insightDown: "نسبت به هفته قبل {n} برنامه کمتر انجام دادی. مهم نیست، هفته بعد جبران می‌شه.",

            daysTitle: "جزئیات روزها 🗓️",
            colDay: "روز",
            colTasks: "برنامه‌ها",
            colActivities: "فعالیت‌ها",
            colHours: "ساعت",
            colOpen: "مشاهده",
            openDay: "باز کردن",
            emptyWeek: "برای این هفته هنوز چیزی ثبت نشده 🌸"
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            pageTitle: "Weekly Review 📈",
            pageSubtitle: "See how much you planned and how much you got done this week 🌸",
            nextWeek: "Next week",
            prevWeek: "Previous week",
            pickWeekDate: "Pick a day of the week",
            thisWeek: "This week",

            statDone: "Completed tasks",
            statRate: "Completion rate",
            statHours: "Planned hours",
            statActivities: "Daily planner activities",
            subOfTasks: "out of {n} tasks",
            subInDays: "across {n} days",
            subNoData: "—",

            chartTitle: "Week Overview 🌷",
            legendHours: "Planned hours",
            legendDone: "Completed tasks",
            chartHint: "Tap a column to see the plan for that day.",
            chartDayTitle: "{day}: {done} tasks done, {hours} planned hours",

            highlightsTitle: "Highlights ✨",
            bestDay: "Best day of the week",
            busiestDay: "Busiest day",
            freeDays: "Days with no plans",
            vsLastWeek: "Compared to last week",
            bestValue: "{day} · {done} tasks completed",
            busiestValue: "{day} · {hours} hours",
            freeNone: "None 🎉",
            freeValue: "{n} days ({days})",
            vsUp: "{n} more tasks completed",
            vsDown: "{n} fewer tasks completed",
            vsSame: "No change",
            vsNone: "No data for last week",

            insightsTitle: "Week Summary 💬",
            insightEmpty: "Nothing has been planned this week yet. Start from the Daily Planner or the Calendar.",
            insightRateHigh: "Great job! {rate} of your tasks were completed this week.",
            insightRateMid: "You completed {done} of {total} tasks ({rate}). A little more effort and you'll be even better.",
            insightRateLow: "Only {rate} of your tasks were completed. Maybe try planning fewer, lighter tasks.",
            insightHours: "You planned {hours} hours in total, an average of {avg} hours on each day with plans.",
            insightBest: "Your best day was {day}, with {done} tasks completed.",
            insightFree: "{n} days this week had no plans at all.",
            insightUp: "You completed {n} more tasks than last week. Keep going!",
            insightDown: "You completed {n} fewer tasks than last week. No worries, you can catch up next week.",

            daysTitle: "Day by Day 🗓️",
            colDay: "Day",
            colTasks: "Tasks",
            colActivities: "Activities",
            colHours: "Hours",
            colOpen: "View",
            openDay: "Open",
            emptyWeek: "Nothing has been recorded for this week yet 🌸"
        }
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

    function percentText(value) {
        return `${localizeDigits(value)}${getLanguage() === "fa" ? "٪" : "%"}`;
    }

    function applyLanguage() {
        document.querySelectorAll("[data-wr-i18n]").forEach(el => {
            el.textContent = t(el.dataset.wrI18n);
        });

        document.querySelectorAll("[data-wr-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.wrI18nAria));
        });
    }


    // =====================================
    // 3. DATE HELPERS
    // =====================================

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function toDateKey(date) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    // Returns a Date at 12:00 local time (avoids timezone / DST edge cases)
    function parseDateKey(key) {
        if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) {
            return null;
        }

        const [year, month, day] = key.split("-").map(Number);
        const date = new Date(year, month - 1, day, 12);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function getTodayKey() {
        return toDateKey(new Date());
    }

    function addDays(date, amount) {
        const result = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate() + amount,
            12
        );

        return result;
    }

    // The week starts on Saturday
    function getWeekStart(date) {
        const day = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
        const offset = (day.getDay() + 1) % 7;

        return addDays(day, -offset);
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

    function formatMinutes(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return localizeDigits(`${hours}:${pad(minutes)}`);
    }

    // Hours as a short number: 2 or 2.5
    function formatHoursShort(totalMinutes) {
        const hours = Math.round((totalMinutes / 60) * 10) / 10;
        const text = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);

        return localizeDigits(
            getLanguage() === "fa" ? text.replace(".", "٫") : text
        );
    }

    function isValidTime(value) {
        return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    }

    function timeToMinutes(value) {
        const [hours, minutes] = value.split(":").map(Number);

        return hours * 60 + minutes;
    }


    // =====================================
    // 4. READING DATA (read-only)
    // =====================================

    function loadTasks() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(TASKS_KEY) ||
                localStorage.getItem("lunelle-tasks")
            );

            if (!Array.isArray(saved)) return [];

            return saved
                .filter(task => task && typeof task === "object" && parseDateKey(task.date))
                .map(task => ({
                    date: task.date,
                    completed: Boolean(task.completed)
                }));
        } catch (error) {
            return [];
        }
    }

    // Returns { "YYYY-MM-DD": minutesPlanned } and { "YYYY-MM-DD": activityCount }
    function loadDaily() {
        const result = {};

        try {
            const saved = JSON.parse(localStorage.getItem(DAILY_KEY));

            if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
                return result;
            }

            Object.keys(saved).forEach(key => {
                if (!parseDateKey(key) || !Array.isArray(saved[key])) return;

                let count = 0;
                let minutes = 0;

                saved[key].forEach(item => {
                    if (!item || typeof item !== "object") return;
                    if (!isValidTime(item.start) || !isValidTime(item.end)) return;

                    const length = timeToMinutes(item.end) - timeToMinutes(item.start);

                    if (length <= 0) return;

                    count += 1;
                    minutes += length;
                });

                if (count > 0) {
                    result[key] = { count, minutes };
                }
            });
        } catch (error) {
            console.error("Could not read daily planner data:", error);
        }

        return result;
    }


    // =====================================
    // 5. STATE & WEEK CALCULATIONS
    // =====================================

    let tasks = loadTasks();
    let daily = loadDaily();

    let selectedDate = getInitialDate();
    let weekStart = getWeekStart(parseDateKey(selectedDate));

    function getInitialDate() {
        // Other pages can link here with ?date=YYYY-MM-DD
        const fromUrl = new URLSearchParams(window.location.search).get("date");

        return parseDateKey(fromUrl) ? fromUrl : getTodayKey();
    }

    // Returns an array with 7 objects, one for each day of the week
    function buildWeek(startDate) {
        const week = [];

        for (let index = 0; index < DAYS_IN_WEEK; index++) {
            const date = addDays(startDate, index);
            const key = toDateKey(date);

            const dayTasks = tasks.filter(task => task.date === key);
            const dayDaily = daily[key] || { count: 0, minutes: 0 };

            week.push({
                date: date,
                key: key,
                tasksTotal: dayTasks.length,
                tasksDone: dayTasks.filter(task => task.completed).length,
                activities: dayDaily.count,
                minutes: dayDaily.minutes
            });
        }

        return week;
    }

    function summarize(week) {
        const total = week.reduce((sum, day) => sum + day.tasksTotal, 0);
        const done = week.reduce((sum, day) => sum + day.tasksDone, 0);
        const activities = week.reduce((sum, day) => sum + day.activities, 0);
        const minutes = week.reduce((sum, day) => sum + day.minutes, 0);
        const plannedDays = week.filter(day => day.minutes > 0).length;
        const freeDays = week.filter(day => day.tasksTotal === 0 && day.activities === 0);

        return {
            total: total,
            done: done,
            rate: total > 0 ? Math.round((done / total) * 100) : 0,
            activities: activities,
            minutes: minutes,
            plannedDays: plannedDays,
            activeDays: week.filter(day => day.activities > 0).length,
            freeDays: freeDays,
            hasData: total > 0 || activities > 0
        };
    }

    // Best day: most completed tasks (ties: more planned minutes)
    function findBestDay(week) {
        const candidates = week.filter(day => day.tasksDone > 0);

        if (!candidates.length) return null;

        return candidates.reduce((best, day) => {
            if (day.tasksDone > best.tasksDone) return day;
            if (day.tasksDone === best.tasksDone && day.minutes > best.minutes) return day;

            return best;
        });
    }

    // Busiest day: most planned minutes (ties: more tasks + activities)
    function findBusiestDay(week) {
        const candidates = week.filter(day => day.minutes > 0);

        if (!candidates.length) return null;

        return candidates.reduce((busiest, day) => {
            if (day.minutes > busiest.minutes) return day;

            if (
                day.minutes === busiest.minutes &&
                day.tasksTotal + day.activities > busiest.tasksTotal + busiest.activities
            ) {
                return day;
            }

            return busiest;
        });
    }

    function getDayName(date, style) {
        return formatDateIn(date, "gregory", { weekday: style || "long" });
    }


    // =====================================
    // 6. RENDERING - WEEK BAR
    // =====================================

    function getRangeText(week, calendarType) {
        const calendar = getIntlCalendar(calendarType);
        const first = week[0].date;
        const last = week[DAYS_IN_WEEK - 1].date;

        const dayMonth = date =>
            formatDateIn(date, calendar, { day: "numeric", month: "long" });

        const year = date =>
            formatDateIn(date, calendar, { year: "numeric" });

        const separator = getLanguage() === "fa" ? "تا" : "to";

        if (year(first) !== year(last)) {
            return `${dayMonth(first)} ${year(first)} ${separator} ${dayMonth(last)} ${year(last)}`;
        }

        return `${dayMonth(first)} ${separator} ${dayMonth(last)} ${year(last)}`;
    }

    function renderWeekBar(week) {
        const mainCalendar = getCalendarType();
        const otherCalendar = mainCalendar === "persian" ? "gregorian" : "persian";

        els.weekRange.textContent = getRangeText(week, mainCalendar);
        els.weekSub.textContent = getRangeText(week, otherCalendar);
        els.dateInput.value = selectedDate;
    }


    // =====================================
    // 7. RENDERING - SUMMARY CARDS
    // =====================================

    function renderStats(summary) {
        els.statDone.textContent = localizeDigits(summary.done);
        els.statDoneSub.textContent = summary.total > 0
            ? t("subOfTasks", { n: localizeDigits(summary.total) })
            : t("subNoData");

        els.statRate.textContent = percentText(summary.rate);
        els.rateFill.style.width = `${summary.rate}%`;

        els.statHours.textContent = formatMinutes(summary.minutes);
        els.statHoursSub.textContent = summary.plannedDays > 0
            ? t("subInDays", { n: localizeDigits(summary.plannedDays) })
            : t("subNoData");

        els.statActivities.textContent = localizeDigits(summary.activities);
        els.statActivitiesSub.textContent = summary.activeDays > 0
            ? t("subInDays", { n: localizeDigits(summary.activeDays) })
            : t("subNoData");
    }


    // =====================================
    // 8. RENDERING - WEEK CHART
    // =====================================

    function setBar(bar, value, max, labelText) {
        const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
        const label = bar.querySelector(".wr-bar-value");

        bar.style.setProperty("--wr-h", `${percent}%`);
        bar.classList.toggle("has-value", value > 0);

        label.textContent = value > 0 ? labelText : "";
    }

    function renderChart(week, bestDay) {
        const calendar = getIntlCalendar(getCalendarType());
        const todayKey = getTodayKey();

        const maxMinutes = Math.max(...week.map(day => day.minutes));
        const maxDone = Math.max(...week.map(day => day.tasksDone));

        els.dayColumns.forEach((column, index) => {
            const day = week[index];

            column.href = `daily.html?date=${day.key}`;
            column.title = t("chartDayTitle", {
                day: getDayName(day.date),
                done: localizeDigits(day.tasksDone),
                hours: formatHoursShort(day.minutes)
            });

            column.querySelector(".wr-day-name").textContent = getDayName(day.date, "short");
            column.querySelector(".wr-day-date").textContent =
                formatDateIn(day.date, calendar, { day: "numeric", month: "short" });

            setBar(
                column.querySelector(".wr-bar-hours"),
                day.minutes,
                maxMinutes,
                formatHoursShort(day.minutes)
            );

            setBar(
                column.querySelector(".wr-bar-done"),
                day.tasksDone,
                maxDone,
                localizeDigits(day.tasksDone)
            );

            column.classList.toggle("is-today", day.key === todayKey);
            column.classList.toggle("is-best", Boolean(bestDay) && day.key === bestDay.key);
            column.classList.toggle(
                "is-empty",
                day.tasksTotal === 0 && day.activities === 0
            );
        });
    }


    // =====================================
    // 9. RENDERING - HIGHLIGHTS
    // =====================================

    function renderHighlights(week, summary, bestDay, busiestDay, lastSummary) {
        // Best day
        els.bestDay.textContent = bestDay
            ? t("bestValue", {
                day: getDayName(bestDay.date),
                done: localizeDigits(bestDay.tasksDone)
            })
            : "—";

        // Busiest day
        els.busiestDay.textContent = busiestDay
            ? t("busiestValue", {
                day: getDayName(busiestDay.date),
                hours: formatHoursShort(busiestDay.minutes)
            })
            : "—";

        // Days without plans
        if (summary.freeDays.length === 0) {
            els.freeDays.textContent = t("freeNone");
        } else {
            const separator = getLanguage() === "fa" ? "، " : ", ";

            els.freeDays.textContent = t("freeValue", {
                n: localizeDigits(summary.freeDays.length),
                days: summary.freeDays
                    .map(day => getDayName(day.date))
                    .join(separator)
            });
        }

        // Comparison with last week
        els.vsLast.classList.remove("is-up", "is-down");

        if (!lastSummary.hasData) {
            els.vsLast.textContent = t("vsNone");
            return;
        }

        const difference = summary.done - lastSummary.done;

        if (difference > 0) {
            els.vsLast.textContent = t("vsUp", { n: localizeDigits(difference) });
            els.vsLast.classList.add("is-up");
        } else if (difference < 0) {
            els.vsLast.textContent = t("vsDown", { n: localizeDigits(Math.abs(difference)) });
            els.vsLast.classList.add("is-down");
        } else {
            els.vsLast.textContent = t("vsSame");
        }
    }


    // =====================================
    // 10. RENDERING - INSIGHTS
    // =====================================

    function addInsight(text, type) {
        const item = document.createElement("li");

        item.textContent = text;

        if (type) item.classList.add(type);

        els.insights.appendChild(item);
    }

    function renderInsights(summary, bestDay, lastSummary) {
        els.insights.innerHTML = "";

        if (!summary.hasData) {
            addInsight(t("insightEmpty"), "is-warn");
            return;
        }

        // Completion rate
        if (summary.total > 0) {
            if (summary.rate >= 80) {
                addInsight(t("insightRateHigh", { rate: percentText(summary.rate) }), "is-good");
            } else if (summary.rate >= 50) {
                addInsight(t("insightRateMid", {
                    done: localizeDigits(summary.done),
                    total: localizeDigits(summary.total),
                    rate: percentText(summary.rate)
                }));
            } else {
                addInsight(t("insightRateLow", { rate: percentText(summary.rate) }), "is-warn");
            }
        }

        // Planned hours
        if (summary.minutes > 0) {
            addInsight(t("insightHours", {
                hours: formatHoursShort(summary.minutes),
                avg: formatHoursShort(Math.round(summary.minutes / summary.plannedDays))
            }));
        }

        // Best day
        if (bestDay) {
            addInsight(t("insightBest", {
                day: getDayName(bestDay.date),
                done: localizeDigits(bestDay.tasksDone)
            }), "is-good");
        }

        // Days without plans
        if (summary.freeDays.length >= 3) {
            addInsight(t("insightFree", { n: localizeDigits(summary.freeDays.length) }), "is-warn");
        }

        // Compared to last week
        if (lastSummary.hasData) {
            const difference = summary.done - lastSummary.done;

            if (difference > 0) {
                addInsight(t("insightUp", { n: localizeDigits(difference) }), "is-good");
            } else if (difference < 0) {
                addInsight(t("insightDown", { n: localizeDigits(Math.abs(difference)) }), "is-warn");
            }
        }
    }


    // =====================================
    // 11. RENDERING - DAY TABLE
    // =====================================

    function createCell(text) {
        const cell = document.createElement("td");

        cell.textContent = text;

        return cell;
    }

    function renderTable(week) {
        const calendar = getIntlCalendar(getCalendarType());
        const todayKey = getTodayKey();

        els.tableBody.innerHTML = "";

        week.forEach(day => {
            const row = document.createElement("tr");

            if (day.key === todayKey) row.classList.add("is-today");

            // Day name + date
            const dayCell = document.createElement("td");
            const dayName = document.createElement("span");
            const dayDate = document.createElement("small");

            dayName.textContent = getDayName(day.date);
            dayDate.textContent =
                formatDateIn(day.date, calendar, { day: "numeric", month: "long" });

            dayCell.append(dayName, dayDate);

            // Tasks "done / total"
            const tasksText = `${localizeDigits(day.tasksDone)} / ${localizeDigits(day.tasksTotal)}`;

            // Open link
            const linkCell = document.createElement("td");
            const link = document.createElement("a");

            link.className = "wr-open-link";
            link.href = `daily.html?date=${day.key}`;
            link.textContent = t("openDay");

            linkCell.appendChild(link);

            row.append(
                dayCell,
                createCell(tasksText),
                createCell(localizeDigits(day.activities)),
                createCell(day.minutes > 0 ? formatMinutes(day.minutes) : "—"),
                linkCell
            );

            els.tableBody.appendChild(row);
        });
    }


    // =====================================
    // 12. MAIN RENDER
    // =====================================

    function renderAll() {
        const week = buildWeek(weekStart);
        const lastWeek = buildWeek(addDays(weekStart, -DAYS_IN_WEEK));

        const summary = summarize(week);
        const lastSummary = summarize(lastWeek);

        const bestDay = findBestDay(week);
        const busiestDay = findBusiestDay(week);

        renderWeekBar(week);
        renderStats(summary);
        renderChart(week, bestDay);
        renderHighlights(week, summary, bestDay, busiestDay, lastSummary);
        renderInsights(summary, bestDay, lastSummary);
        renderTable(week);

        els.empty.hidden = summary.hasData;
    }


    // =====================================
    // 13. WEEK NAVIGATION
    // =====================================

    function goToDate(dateKey) {
        const date = parseDateKey(dateKey);

        if (!date) return;

        selectedDate = dateKey;
        weekStart = getWeekStart(date);

        renderAll();
    }

    function shiftWeek(amount) {
        weekStart = addDays(weekStart, amount * DAYS_IN_WEEK);

        // Keep the date picker inside the visible week
        selectedDate = toDateKey(
            addDays(parseDateKey(selectedDate), amount * DAYS_IN_WEEK)
        );

        renderAll();
    }

    els.prevWeek.addEventListener("click", () => shiftWeek(-1));
    els.nextWeek.addEventListener("click", () => shiftWeek(1));

    els.thisWeekBtn.addEventListener("click", () => {
        goToDate(getTodayKey());
    });

    els.dateInput.addEventListener("change", () => {
        if (parseDateKey(els.dateInput.value)) {
            goToDate(els.dateInput.value);
        } else {
            // Empty or invalid input: restore the current date
            els.dateInput.value = selectedDate;
        }
    });


    // =====================================
    // 14. GLOBAL EVENTS
    // =====================================

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderAll();
    });

    // Calendar type changed in Settings
    window.addEventListener("planner-calendar-changed", renderAll);

    // Data changed in another tab: reload and redraw
    window.addEventListener("storage", event => {
        if (
            event.key === TASKS_KEY ||
            event.key === DAILY_KEY ||
            event.key === CALENDAR_KEY
        ) {
            tasks = loadTasks();
            daily = loadDaily();
            renderAll();
        }
    });

    // Coming back to this tab (for example from the Daily Planner page)
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            tasks = loadTasks();
            daily = loadDaily();
            renderAll();
        }
    });


    // =====================================
    // 15. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    renderAll();

})();
