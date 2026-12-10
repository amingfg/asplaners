// =====================================
// A.S.Planer - Focus Timer / Pomodoro (pomodoro.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// LocalStorage keys used by this page:
//
// "as-planer-pomodoro" (settings + history, one list per day):
// {
//   "settings": { focus, short, long, interval, autoStart, sound },
//   "history": {
//       "2026-12-09": [
//           { id, time: "14:30", minutes: 25, activityTitle }
//       ]
//   }
// }
//
// "as-planer-pomodoro-timer" (so the timer survives page changes):
// { mode, running, endAt, remainingMs, totalMs, cycleDone, activityId }
//
// "as-planer-daily" is only READ, to list today's activities.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const DATA_KEY = "as-planer-pomodoro";
    const TIMER_KEY = "as-planer-pomodoro-timer";
    const DAILY_KEY = "as-planer-daily";

    const MODES = ["focus", "short", "long"];
    const RING_LENGTH = 565.49; // circumference of the SVG circle (r = 90)
    const TICK_MS = 250;

    const DEFAULT_SETTINGS = {
        focus: 25,
        short: 5,
        long: 15,
        interval: 4,
        autoStart: false,
        sound: true
    };

    // Allowed ranges for the settings form
    const LIMITS = {
        focus: [1, 180],
        short: [1, 60],
        long: [1, 120],
        interval: [2, 10]
    };

    const timerCard = document.querySelector(".pm-timer-card");
    if (!timerCard) return;

    const els = {
        statSessions: document.getElementById("pm-stat-sessions"),
        statMinutes: document.getElementById("pm-stat-minutes"),
        statStreak: document.getElementById("pm-stat-streak"),

        modeButtons: Array.from(timerCard.querySelectorAll(".pm-mode-btn")),
        ring: document.getElementById("pm-ring"),
        ringProgress: document.getElementById("pm-ring-progress"),
        time: document.getElementById("pm-time"),
        modeLabel: document.getElementById("pm-mode-label"),
        cycle: document.getElementById("pm-cycle"),

        resetBtn: document.getElementById("pm-reset-btn"),
        startBtn: document.getElementById("pm-start-btn"),
        startIcon: document.getElementById("pm-start-icon"),
        startText: document.getElementById("pm-start-text"),
        skipBtn: document.getElementById("pm-skip-btn"),

        taskSelect: document.getElementById("pm-task-select"),
        taskHint: document.getElementById("pm-task-hint"),

        form: document.getElementById("pm-settings-form"),
        setFocus: document.getElementById("pm-set-focus"),
        setShort: document.getElementById("pm-set-short"),
        setLong: document.getElementById("pm-set-long"),
        setInterval: document.getElementById("pm-set-interval"),
        setAutoStart: document.getElementById("pm-set-autostart"),
        setSound: document.getElementById("pm-set-sound"),
        formError: document.getElementById("pm-form-error"),
        defaultsBtn: document.getElementById("pm-defaults-btn"),

        history: document.getElementById("pm-history"),
        empty: document.getElementById("pm-empty"),
        clearBtn: document.getElementById("pm-clear-btn")
    };

    const baseTitle = document.title;


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            navPomodoro: "تایمر تمرکز",
            pageTitle: "تایمر تمرکز ⏲️",
            pageSubtitle: "با روش پومودورو تمرکز کن و زمان کار واقعی‌ت رو ثبت کن 🌸",

            statSessions: "دوره‌های تمرکز امروز",
            statMinutes: "دقیقه تمرکز امروز",
            statStreak: "روزهای پیاپی تمرکز",

            timerTitle: "تایمر",
            modeFocus: "تمرکز",
            modeShort: "استراحت کوتاه",
            modeLong: "استراحت بلند",
            reset: "شروع دوباره",
            skip: "رد کردن",
            start: "شروع",
            pause: "توقف",
            resume: "ادامه",

            taskLabel: "روی کدام فعالیت تمرکز می‌کنی؟",
            taskNone: "بدون انتخاب فعالیت",
            taskHint: "فعالیت‌ها از «برنامه‌ریز روزانه» امروز خوانده می‌شن.",
            taskHintEmpty: "امروز فعالیتی توی «برنامه‌ریز روزانه» نداری. می‌تونی بدون انتخاب فعالیت هم تمرکز کنی.",

            settingsTitle: "تنظیمات تایمر ⚙️",
            setFocus: "مدت تمرکز (دقیقه)",
            setShort: "استراحت کوتاه (دقیقه)",
            setLong: "استراحت بلند (دقیقه)",
            setInterval: "استراحت بلند بعد از هر ... دوره",
            setAutoStart: "شروع خودکار دوره بعدی",
            setSound: "پخش صدا در پایان هر دوره",
            save: "ذخیره",
            defaults: "پیش‌فرض",
            errRange: "همه‌ی مقدارها باید عدد صحیح باشن: تمرکز ۱ تا ۱۸۰، استراحت کوتاه ۱ تا ۶۰، استراحت بلند ۱ تا ۱۲۰ و تعداد دوره‌ها ۲ تا ۱۰.",
            errStorage: "ذخیره اطلاعات با مشکل مواجه شد. فضای ذخیره‌سازی مرورگر را بررسی کن.",

            historyTitle: "دوره‌های امروز 📋",
            clearToday: "پاک کردن",
            clearConfirm: "همه‌ی دوره‌های امروز پاک بشن؟",
            emptyHistory: "امروز هنوز دوره‌ی تمرکزی کامل نکردی 🌸",
            historySub: "دوره‌ی تمرکز",
            noActivity: "بدون فعالیت",
            minutesUnit: "{n} دقیقه"
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            pageTitle: "Focus Timer ⏲️",
            pageSubtitle: "Stay focused with the Pomodoro method and track your real work time 🌸",

            statSessions: "Focus sessions today",
            statMinutes: "Focus minutes today",
            statStreak: "Focus day streak",

            timerTitle: "Timer",
            modeFocus: "Focus",
            modeShort: "Short break",
            modeLong: "Long break",
            reset: "Restart",
            skip: "Skip",
            start: "Start",
            pause: "Pause",
            resume: "Resume",

            taskLabel: "Which activity are you focusing on?",
            taskNone: "No activity selected",
            taskHint: "Activities are read from today's Daily Planner.",
            taskHintEmpty: "You have no activities in today's Daily Planner. You can still focus without selecting one.",

            settingsTitle: "Timer Settings ⚙️",
            setFocus: "Focus length (minutes)",
            setShort: "Short break (minutes)",
            setLong: "Long break (minutes)",
            setInterval: "Long break after every ... sessions",
            setAutoStart: "Start the next session automatically",
            setSound: "Play a sound when a session ends",
            save: "Save",
            defaults: "Defaults",
            errRange: "All values must be whole numbers: focus 1 to 180, short break 1 to 60, long break 1 to 120 and sessions 2 to 10.",
            errStorage: "There was a problem saving the data. Please check your browser storage.",

            historyTitle: "Today's Sessions 📋",
            clearToday: "Clear",
            clearConfirm: "Delete all of today's sessions?",
            emptyHistory: "You haven't completed a focus session today 🌸",
            historySub: "Focus session",
            noActivity: "No activity",
            minutesUnit: "{n} min"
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

    function applyLanguage() {
        document.querySelectorAll("[data-pm-i18n]").forEach(el => {
            el.textContent = t(el.dataset.pmI18n);
        });

        document.querySelectorAll("[data-pm-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.pmI18nAria));
        });
    }


    // =====================================
    // 3. DATE & TIME HELPERS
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

    function getTodayKey() {
        return toDateKey(new Date());
    }

    function isValidTime(value) {
        return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    }

    function timeToMinutes(value) {
        const [hours, minutes] = value.split(":").map(Number);

        return hours * 60 + minutes;
    }

    function formatClock(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${pad(minutes)}:${pad(seconds)}`;
    }

    function createId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }


    // =====================================
    // 4. STORAGE
    // =====================================

    function clampInteger(value, limits, fallback) {
        const number = Number(value);

        if (!Number.isInteger(number)) return fallback;

        return Math.min(limits[1], Math.max(limits[0], number));
    }

    function sanitizeSettings(raw) {
        const source = raw && typeof raw === "object" ? raw : {};

        return {
            focus: clampInteger(source.focus, LIMITS.focus, DEFAULT_SETTINGS.focus),
            short: clampInteger(source.short, LIMITS.short, DEFAULT_SETTINGS.short),
            long: clampInteger(source.long, LIMITS.long, DEFAULT_SETTINGS.long),
            interval: clampInteger(source.interval, LIMITS.interval, DEFAULT_SETTINGS.interval),
            autoStart: source.autoStart === true,
            sound: source.sound !== false
        };
    }

    function sanitizeSession(item) {
        if (!item || typeof item !== "object") return null;
        if (!isValidTime(item.time)) return null;

        const minutes = Number(item.minutes);

        if (!Number.isFinite(minutes) || minutes < 1 || minutes > 600) return null;

        return {
            id: String(item.id || createId()),
            time: item.time,
            minutes: Math.round(minutes),
            activityTitle: String(item.activityTitle || "").slice(0, 60)
        };
    }

    function loadData() {
        const result = {
            settings: { ...DEFAULT_SETTINGS },
            history: {}
        };

        try {
            const saved = JSON.parse(localStorage.getItem(DATA_KEY));

            if (!saved || typeof saved !== "object") return result;

            result.settings = sanitizeSettings(saved.settings);

            if (saved.history && typeof saved.history === "object") {
                Object.keys(saved.history).forEach(key => {
                    if (!isValidDateKey(key) || !Array.isArray(saved.history[key])) return;

                    const sessions = saved.history[key]
                        .map(sanitizeSession)
                        .filter(Boolean);

                    if (sessions.length) {
                        result.history[key] = sessions;
                    }
                });
            }
        } catch (error) {
            console.error("Could not load focus timer data:", error);
        }

        return result;
    }

    function saveData() {
        try {
            localStorage.setItem(DATA_KEY, JSON.stringify({ settings, history }));
            return true;
        } catch (error) {
            console.error("Could not save focus timer data:", error);
            alert(t("errStorage"));
            return false;
        }
    }

    function saveTimerState() {
        try {
            localStorage.setItem(TIMER_KEY, JSON.stringify(state));
        } catch (error) {
            console.error("Could not save timer state:", error);
        }
    }

    // Reads today's activities from the Daily Planner (read-only)
    function loadTodayActivities() {
        try {
            const saved = JSON.parse(localStorage.getItem(DAILY_KEY));
            const list = saved && saved[getTodayKey()];

            if (!Array.isArray(list)) return [];

            return list
                .filter(item =>
                    item &&
                    typeof item === "object" &&
                    isValidTime(item.start) &&
                    isValidTime(item.end) &&
                    timeToMinutes(item.end) > timeToMinutes(item.start) &&
                    String(item.title || "").trim()
                )
                .map(item => ({
                    id: String(item.id || ""),
                    start: item.start,
                    end: item.end,
                    title: String(item.title).trim().slice(0, 60)
                }))
                .filter(item => item.id)
                .sort((a, b) => a.start.localeCompare(b.start));
        } catch (error) {
            return [];
        }
    }


    // =====================================
    // 5. STATE
    // =====================================

    const loaded = loadData();

    let settings = loaded.settings;
    let history = loaded.history;
    let todayActivities = loadTodayActivities();
    let ticker = null;
    let lastDayKey = getTodayKey();

    let state = loadTimerState();

    function getDurationMs(mode) {
        return settings[mode] * 60 * 1000;
    }

    function loadTimerState() {
        const fresh = {
            mode: "focus",
            running: false,
            endAt: 0,
            remainingMs: getDurationMs("focus"),
            totalMs: getDurationMs("focus"),
            cycleDone: 0,
            activityId: ""
        };

        try {
            const saved = JSON.parse(localStorage.getItem(TIMER_KEY));

            if (!saved || typeof saved !== "object") return fresh;
            if (!MODES.includes(saved.mode)) return fresh;

            const totalMs = Number(saved.totalMs);
            const remainingMs = Number(saved.remainingMs);

            if (!Number.isFinite(totalMs) || totalMs <= 0) return fresh;
            if (!Number.isFinite(remainingMs) || remainingMs < 0) return fresh;

            return {
                mode: saved.mode,
                running: saved.running === true && Number.isFinite(Number(saved.endAt)),
                endAt: Number(saved.endAt) || 0,
                remainingMs: Math.min(remainingMs, totalMs),
                totalMs: totalMs,
                cycleDone: clampInteger(saved.cycleDone, [0, settings.interval], 0),
                activityId: String(saved.activityId || "")
            };
        } catch (error) {
            return fresh;
        }
    }

    function getRemainingMs() {
        if (!state.running) return state.remainingMs;

        return Math.max(0, state.endAt - Date.now());
    }


    // =====================================
    // 6. SOUND (Web Audio, no files needed)
    // =====================================

    let audioContext = null;

    // Must be called from a click, so the browser allows sound later
    function prepareAudio() {
        try {
            if (!audioContext) {
                const AudioClass = window.AudioContext || window.webkitAudioContext;

                if (AudioClass) audioContext = new AudioClass();
            }

            if (audioContext && audioContext.state === "suspended") {
                audioContext.resume();
            }
        } catch (error) {
            audioContext = null;
        }
    }

    function playBeep() {
        if (!settings.sound || !audioContext) return;

        try {
            const now = audioContext.currentTime;

            [0, 0.28, 0.56].forEach(offset => {
                const oscillator = audioContext.createOscillator();
                const gain = audioContext.createGain();

                oscillator.type = "sine";
                oscillator.frequency.value = 880;

                gain.gain.setValueAtTime(0.0001, now + offset);
                gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);

                oscillator.connect(gain);
                gain.connect(audioContext.destination);

                oscillator.start(now + offset);
                oscillator.stop(now + offset + 0.22);
            });
        } catch (error) {
            // Sound is optional, so errors are ignored
        }
    }


    // =====================================
    // 7. TIMER LOGIC
    // =====================================

    function setMode(mode) {
        state.mode = mode;
        state.running = false;
        state.endAt = 0;
        state.totalMs = getDurationMs(mode);
        state.remainingMs = state.totalMs;

        stopTicker();
    }

    function startTicker() {
        if (ticker) return;

        ticker = setInterval(tick, TICK_MS);
    }

    function stopTicker() {
        if (!ticker) return;

        clearInterval(ticker);
        ticker = null;
    }

    function startTimer() {
        if (state.running) return;

        prepareAudio();

        if (state.remainingMs <= 0) {
            state.remainingMs = state.totalMs;
        }

        state.endAt = Date.now() + state.remainingMs;
        state.running = true;

        saveTimerState();
        startTicker();
        renderTimer();
    }

    function pauseTimer() {
        if (!state.running) return;

        state.remainingMs = getRemainingMs();
        state.running = false;
        state.endAt = 0;

        stopTicker();
        saveTimerState();
        renderTimer();
    }

    function resetTimer() {
        setMode(state.mode);

        saveTimerState();
        renderTimer();
    }

    // The mode that follows a finished (or skipped) mode
    function getNextMode(mode) {
        if (mode === "focus") {
            return state.cycleDone >= settings.interval ? "long" : "short";
        }

        return "focus";
    }

    function recordSession(endMs) {
        const endDate = new Date(endMs);
        const dateKey = toDateKey(endDate);
        const activity = todayActivities.find(item => item.id === state.activityId);

        const session = {
            id: createId(),
            time: `${pad(endDate.getHours())}:${pad(endDate.getMinutes())}`,
            minutes: Math.max(1, Math.round(state.totalMs / 60000)),
            activityTitle: activity ? activity.title : ""
        };

        if (!history[dateKey]) history[dateKey] = [];

        history[dateKey].push(session);

        saveData();
    }

    // Called when the countdown reaches zero
    function completeTimer() {
        const finishedMode = state.mode;
        const endMs = state.endAt || Date.now();

        if (finishedMode === "focus") {
            recordSession(Math.min(endMs, Date.now()));
            state.cycleDone = Math.min(state.cycleDone + 1, settings.interval);
        } else if (finishedMode === "long") {
            state.cycleDone = 0;
        }

        setMode(getNextMode(finishedMode));

        playBeep();

        if (settings.autoStart) {
            startTimer();
        } else {
            saveTimerState();
            renderAll();
        }

        refreshStatsAndHistory();
    }

    // Skip to the next mode without saving a session
    function skipTimer() {
        const currentMode = state.mode;

        if (currentMode === "long") {
            state.cycleDone = 0;
        }

        setMode(getNextMode(currentMode));

        saveTimerState();
        renderAll();
    }

    function tick() {
        if (!state.running) return;

        if (getRemainingMs() <= 0) {
            completeTimer();
            return;
        }

        renderTimer();
        checkDayChange();
    }

    // If midnight passes while the page is open, refresh the daily data
    function checkDayChange() {
        const today = getTodayKey();

        if (today === lastDayKey) return;

        lastDayKey = today;
        todayActivities = loadTodayActivities();

        refreshTaskOptions();
        refreshStatsAndHistory();
    }


    // =====================================
    // 8. RENDERING - TIMER
    // =====================================

    function getModeName(mode) {
        return t(mode === "focus" ? "modeFocus" : mode === "short" ? "modeShort" : "modeLong");
    }

    function renderCycle() {
        els.cycle.innerHTML = "";

        for (let index = 0; index < settings.interval; index++) {
            const dot = document.createElement("span");

            dot.className = "pm-dot";

            if (index < state.cycleDone) {
                dot.classList.add("is-done");
            } else if (index === state.cycleDone && state.mode === "focus") {
                dot.classList.add("is-current");
            }

            els.cycle.appendChild(dot);
        }
    }

    function renderTimer() {
        const remainingMs = getRemainingMs();
        const totalSeconds = Math.ceil(remainingMs / 1000);
        const ratio = state.totalMs > 0
            ? Math.min(1, Math.max(0, remainingMs / state.totalMs))
            : 0;

        // Time and ring
        els.time.textContent = localizeDigits(formatClock(totalSeconds));
        els.ringProgress.style.strokeDashoffset = String(RING_LENGTH * (1 - ratio));

        // Mode
        timerCard.dataset.mode = state.mode;
        els.ring.classList.toggle("is-running", state.running);
        els.modeLabel.textContent = getModeName(state.mode);

        els.modeButtons.forEach(button => {
            const isActive = button.dataset.mode === state.mode;

            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-selected", String(isActive));
        });

        // Start button: start / pause / resume
        const isPaused = !state.running && state.remainingMs < state.totalMs;

        els.startIcon.textContent = state.running ? "⏸" : "▶";
        els.startText.textContent = t(
            state.running ? "pause" : isPaused ? "resume" : "start"
        );

        // Browser tab title
        document.title = state.running
            ? `${localizeDigits(formatClock(totalSeconds))} · ${getModeName(state.mode)} | A.S.Planer`
            : baseTitle;
    }

    function renderAll() {
        renderTimer();
        renderCycle();
    }


    // =====================================
    // 9. RENDERING - ACTIVITY SELECT
    // =====================================

    function refreshTaskOptions() {
        els.taskSelect.innerHTML = "";

        const noneOption = document.createElement("option");

        noneOption.value = "";
        noneOption.dataset.pmI18n = "taskNone";
        noneOption.textContent = t("taskNone");

        els.taskSelect.appendChild(noneOption);

        todayActivities.forEach(activity => {
            const option = document.createElement("option");

            option.value = activity.id;
            option.textContent =
                `${localizeDigits(activity.start)} - ${localizeDigits(activity.end)} · ${activity.title}`;

            els.taskSelect.appendChild(option);
        });

        const stillExists = todayActivities.some(item => item.id === state.activityId);

        if (!stillExists) state.activityId = "";

        els.taskSelect.value = state.activityId;

        els.taskHint.textContent = t(
            todayActivities.length > 0 ? "taskHint" : "taskHintEmpty"
        );
    }

    els.taskSelect.addEventListener("change", () => {
        state.activityId = els.taskSelect.value;

        saveTimerState();
    });


    // =====================================
    // 10. RENDERING - STATISTICS & HISTORY
    // =====================================

    function hasSessions(dateKey) {
        return Array.isArray(history[dateKey]) && history[dateKey].length > 0;
    }

    // Number of days in a row with at least one session.
    // If today has none yet, the streak that ended yesterday still counts.
    function computeStreak() {
        const cursor = new Date();

        cursor.setHours(12, 0, 0, 0);

        if (!hasSessions(toDateKey(cursor))) {
            cursor.setDate(cursor.getDate() - 1);
        }

        let count = 0;

        while (hasSessions(toDateKey(cursor))) {
            count += 1;
            cursor.setDate(cursor.getDate() - 1);
        }

        return count;
    }

    function renderStats() {
        const sessions = history[getTodayKey()] || [];
        const minutes = sessions.reduce((sum, item) => sum + item.minutes, 0);

        els.statSessions.textContent = localizeDigits(sessions.length);
        els.statMinutes.textContent = localizeDigits(minutes);
        els.statStreak.textContent = localizeDigits(computeStreak());
    }

    function renderHistory() {
        const sessions = history[getTodayKey()] || [];

        els.history.innerHTML = "";

        // Newest first
        [...sessions].reverse().forEach(session => {
            const item = document.createElement("li");

            const time = document.createElement("span");
            time.className = "pm-history-time";
            time.textContent = localizeDigits(session.time);

            const info = document.createElement("div");
            info.className = "pm-history-info";

            const title = document.createElement("strong");
            title.textContent = session.activityTitle || t("noActivity");

            const sub = document.createElement("small");
            sub.textContent = t("historySub");

            info.append(title, sub);

            const minutes = document.createElement("span");
            minutes.className = "pm-history-min";
            minutes.textContent = t("minutesUnit", { n: localizeDigits(session.minutes) });

            item.append(time, info, minutes);
            els.history.appendChild(item);
        });

        els.empty.hidden = sessions.length > 0;
        els.clearBtn.hidden = sessions.length === 0;
    }

    function refreshStatsAndHistory() {
        renderStats();
        renderHistory();
    }

    els.clearBtn.addEventListener("click", () => {
        if (!confirm(t("clearConfirm"))) return;

        delete history[getTodayKey()];

        saveData();
        refreshStatsAndHistory();
    });


    // =====================================
    // 11. SETTINGS FORM
    // =====================================

    function populateForm() {
        els.setFocus.value = settings.focus;
        els.setShort.value = settings.short;
        els.setLong.value = settings.long;
        els.setInterval.value = settings.interval;
        els.setAutoStart.checked = settings.autoStart;
        els.setSound.checked = settings.sound;
    }

    function clearFormError() {
        els.formError.hidden = true;
        els.formError.textContent = "";

        [els.setFocus, els.setShort, els.setLong, els.setInterval]
            .forEach(field => field.classList.remove("has-error"));
    }

    function showFormError(message, fields) {
        clearFormError();

        els.formError.textContent = message;
        els.formError.hidden = false;

        // Restart the shake animation
        els.formError.style.animation = "none";
        void els.formError.offsetWidth;
        els.formError.style.animation = "";

        fields.forEach(field => field.classList.add("has-error"));

        if (fields[0]) fields[0].focus();
    }

    // Applies new settings to the timer without breaking a running session
    function applySettingsToTimer() {
        state.cycleDone = Math.min(state.cycleDone, settings.interval);

        if (!state.running) {
            // Not running: the new length applies immediately
            const wasUntouched = state.remainingMs === state.totalMs;

            state.totalMs = getDurationMs(state.mode);
            state.remainingMs = wasUntouched
                ? state.totalMs
                : Math.min(state.remainingMs, state.totalMs);
        }

        saveTimerState();
        renderAll();
    }

    els.form.addEventListener("submit", event => {
        event.preventDefault();

        const fields = [
            { key: "focus", input: els.setFocus },
            { key: "short", input: els.setShort },
            { key: "long", input: els.setLong },
            { key: "interval", input: els.setInterval }
        ];

        const invalid = [];
        const values = {};

        fields.forEach(({ key, input }) => {
            const raw = input.value.trim();
            const number = Number(raw);

            if (
                raw === "" ||
                !Number.isInteger(number) ||
                number < LIMITS[key][0] ||
                number > LIMITS[key][1]
            ) {
                invalid.push(input);
            } else {
                values[key] = number;
            }
        });

        if (invalid.length) {
            showFormError(t("errRange"), invalid);
            return;
        }

        clearFormError();

        settings = {
            ...values,
            autoStart: els.setAutoStart.checked,
            sound: els.setSound.checked
        };

        if (saveData()) {
            applySettingsToTimer();
        }
    });

    [els.setFocus, els.setShort, els.setLong, els.setInterval].forEach(field => {
        field.addEventListener("input", () => {
            if (!els.formError.hidden) clearFormError();
        });
    });

    els.defaultsBtn.addEventListener("click", () => {
        settings = { ...DEFAULT_SETTINGS };

        clearFormError();
        populateForm();

        if (saveData()) {
            applySettingsToTimer();
        }
    });


    // =====================================
    // 12. BUTTON EVENTS
    // =====================================

    els.startBtn.addEventListener("click", () => {
        if (state.running) {
            pauseTimer();
        } else {
            startTimer();
        }
    });

    els.resetBtn.addEventListener("click", resetTimer);
    els.skipBtn.addEventListener("click", skipTimer);

    els.modeButtons.forEach(button => {
        button.addEventListener("click", () => {
            const mode = button.dataset.mode;

            if (!MODES.includes(mode) || mode === state.mode) return;

            setMode(mode);

            saveTimerState();
            renderAll();
        });
    });


    // =====================================
    // 13. GLOBAL EVENTS
    // =====================================

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        refreshTaskOptions();
        renderAll();
        refreshStatsAndHistory();
    });

    // Data changed in another tab
    window.addEventListener("storage", event => {
        if (event.key === DATA_KEY) {
            const fresh = loadData();

            history = fresh.history;
            refreshStatsAndHistory();
        }

        if (event.key === DAILY_KEY) {
            todayActivities = loadTodayActivities();
            refreshTaskOptions();
        }
    });

    // Back to this tab: catch up immediately (browsers slow timers in hidden tabs)
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;

        todayActivities = loadTodayActivities();

        refreshTaskOptions();
        tick();
        renderAll();
        refreshStatsAndHistory();
    });


    // =====================================
    // 14. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    populateForm();
    refreshTaskOptions();
    refreshStatsAndHistory();
    renderAll();

    // The timer was running when the page was left (for example, to open
    // another page): continue it, or finish it if its time already ended.
    if (state.running) {
        if (getRemainingMs() <= 0) {
            completeTimer();
        } else {
            startTicker();
        }
    }

})();
