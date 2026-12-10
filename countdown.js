// =====================================
// A.S.Planer - Exam Countdown (countdown.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// LocalStorage key used by this page:
//
// "as-planer-countdown":
// [
//   { id, subject, title, date: "2026-12-20", time: "08:30" or "", note }
// ]
//
// The Charts page stores scores of exams that already happened,
// so "as-planer-charts" is only READ, to suggest subject names.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const STORAGE_KEY = "as-planer-countdown";
    const CHARTS_KEY = "as-planer-charts";
    const CALENDAR_KEY = "as-planer-calendar";

    const DAY_MS = 24 * 60 * 60 * 1000;
    const TICK_MS = 15 * 1000;

    const SOON_DAYS = 3;   // 0-3 days left  -> "soon"
    const NEAR_DAYS = 14;  // 4-14 days left -> "near", more -> "far"

    const listEl = document.getElementById("cd-list");
    if (!listEl) return;

    const els = {
        hero: document.getElementById("cd-hero"),
        heroTitle: document.getElementById("cd-hero-title"),
        heroDate: document.getElementById("cd-hero-date"),
        heroDays: document.getElementById("cd-hero-days"),
        heroHours: document.getElementById("cd-hero-hours"),
        heroMinutes: document.getElementById("cd-hero-minutes"),

        statUpcoming: document.getElementById("cd-stat-upcoming"),
        statWeek: document.getElementById("cd-stat-week"),
        statNearest: document.getElementById("cd-stat-nearest"),
        statPast: document.getElementById("cd-stat-past"),

        addBtn: document.getElementById("cd-add-btn"),
        tabs: Array.from(document.querySelectorAll("#cd-tabs .cd-tab")),
        empty: document.getElementById("cd-empty"),

        dialog: document.getElementById("cd-dialog"),
        form: document.getElementById("cd-form"),
        dialogTitle: document.getElementById("cd-dialog-title"),
        closeBtn: document.getElementById("cd-close-btn"),
        subject: document.getElementById("cd-subject"),
        subjectList: document.getElementById("cd-subject-list"),
        title: document.getElementById("cd-title"),
        date: document.getElementById("cd-date"),
        time: document.getElementById("cd-time"),
        note: document.getElementById("cd-note"),
        error: document.getElementById("cd-form-error"),
        deleteBtn: document.getElementById("cd-delete-btn"),
        cancelBtn: document.getElementById("cd-cancel-btn")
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
            navCountdown: "شمارش معکوس امتحان",
            pageTitle: "شمارش معکوس امتحان ⏳",
            pageSubtitle: "ببین تا هر امتحان چند روز مونده و برای آن آماده شو 🌸",

            heroLabel: "نزدیک‌ترین امتحان",
            unitDays: "روز",
            unitHours: "ساعت",
            unitMinutes: "دقیقه",

            statUpcoming: "امتحان پیش رو",
            statWeek: "امتحان در ۷ روز آینده",
            statNearest: "روز تا نزدیک‌ترین امتحان",
            statPast: "امتحان گذشته",

            addExam: "افزودن امتحان",
            tabUpcoming: "پیش رو",
            tabPast: "گذشته",
            tabAll: "همه",

            listTitle: "امتحان‌های من 📚",
            emptyUpcoming: "امتحان پیش‌رویی ثبت نشده. با «افزودن امتحان» شروع کن 🌸",
            emptyPast: "هنوز امتحان گذشته‌ای نداری 🌿",
            emptyAll: "هنوز امتحانی ثبت نکردی. با «افزودن امتحان» شروع کن 🌸",

            daysLeft: "روز مانده",
            daysAgo: "روز پیش",
            today: "امروز",
            tomorrow: "فردا",
            todayShort: "امروز",
            atTime: "ساعت {time}",
            edit: "ویرایش",

            dialogAdd: "افزودن امتحان",
            dialogEdit: "ویرایش امتحان",
            close: "بستن",
            fieldSubject: "نام درس",
            phSubject: "مثلاً ریاضی",
            fieldTitle: "عنوان امتحان (اختیاری)",
            phTitle: "مثلاً میان‌ترم فصل ۱ تا ۳",
            fieldDate: "تاریخ",
            fieldTime: "ساعت (اختیاری)",
            fieldNote: "یادداشت (اختیاری)",
            phNote: "مثلاً حتماً فرمول‌ها را مرور کنم",
            delete: "حذف",
            deleteConfirm: "این امتحان حذف بشه؟",
            cancel: "انصراف",
            save: "ذخیره",

            errSubject: "نام درس را وارد کن.",
            errDate: "تاریخ امتحان را درست وارد کن.",
            errStorage: "ذخیره اطلاعات با مشکل مواجه شد. فضای ذخیره‌سازی مرورگر را بررسی کن."
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            navTimetable: "Class Timetable",
            navHabitCalendar: "Habit Calendar",
            navCountdown: "Exam Countdown",
            pageTitle: "Exam Countdown ⏳",
            pageSubtitle: "See how many days are left for each exam and get ready 🌸",

            heroLabel: "Nearest exam",
            unitDays: "Days",
            unitHours: "Hours",
            unitMinutes: "Minutes",

            statUpcoming: "Upcoming exams",
            statWeek: "Exams in the next 7 days",
            statNearest: "Days to the nearest exam",
            statPast: "Past exams",

            addExam: "Add exam",
            tabUpcoming: "Upcoming",
            tabPast: "Past",
            tabAll: "All",

            listTitle: "My Exams 📚",
            emptyUpcoming: "No upcoming exams. Start with \"Add exam\" 🌸",
            emptyPast: "You have no past exams yet 🌿",
            emptyAll: "You haven't added any exam yet. Start with \"Add exam\" 🌸",

            daysLeft: "days left",
            daysAgo: "days ago",
            today: "Today",
            tomorrow: "Tomorrow",
            todayShort: "Today",
            atTime: "at {time}",
            edit: "Edit",

            dialogAdd: "Add exam",
            dialogEdit: "Edit exam",
            close: "Close",
            fieldSubject: "Subject",
            phSubject: "e.g. Math",
            fieldTitle: "Exam title (optional)",
            phTitle: "e.g. Midterm, chapters 1 to 3",
            fieldDate: "Date",
            fieldTime: "Time (optional)",
            fieldNote: "Note (optional)",
            phNote: "e.g. Review all formulas",
            delete: "Delete",
            deleteConfirm: "Delete this exam?",
            cancel: "Cancel",
            save: "Save",

            errSubject: "Enter the subject name.",
            errDate: "Enter a valid exam date.",
            errStorage: "There was a problem saving the data. Please check your browser storage."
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
        document.querySelectorAll("[data-cd-i18n]").forEach(el => {
            el.textContent = t(el.dataset.cdI18n);
        });

        document.querySelectorAll("[data-cd-i18n-placeholder]").forEach(el => {
            el.setAttribute("placeholder", t(el.dataset.cdI18nPlaceholder));
        });

        document.querySelectorAll("[data-cd-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.cdI18nAria));
        });

        els.dialogTitle.textContent = t(editingId ? "dialogEdit" : "dialogAdd");
    }


    // =====================================
    // 3. DATE HELPERS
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

    function isValidTime(value) {
        return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    }

    function createId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    // Local midnight of a date key
    function startOfDay(key) {
        const [year, month, day] = key.split("-").map(Number);

        return new Date(year, month - 1, day, 0, 0, 0, 0);
    }

    // The moment of the exam (date + time, or the start of the day)
    function getExamMoment(exam) {
        const moment = startOfDay(exam.date);

        if (exam.time) {
            const [hours, minutes] = exam.time.split(":").map(Number);

            moment.setHours(hours, minutes, 0, 0);
        }

        return moment;
    }

    // An exam without a time is "over" only when its whole day has passed
    function getExamEnd(exam) {
        return exam.time
            ? getExamMoment(exam)
            : new Date(startOfDay(exam.date).getTime() + DAY_MS);
    }

    function isPast(exam, now) {
        return getExamEnd(exam).getTime() <= now.getTime();
    }

    // Whole calendar days between today and the exam day (negative = past)
    function getDayDifference(exam, now) {
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const examStart = startOfDay(exam.date);

        return Math.round((examStart.getTime() - todayStart.getTime()) / DAY_MS);
    }

    // Calendar chosen in Settings: "persian" or "gregorian"
    function getCalendarType() {
        return localStorage.getItem(CALENDAR_KEY) === "gregorian"
            ? "gregorian"
            : "persian";
    }

    function formatDate(date, options) {
        const language = getLanguage();
        const base = language === "fa" ? "fa-IR" : "en-US";
        const numbering = language === "fa" ? "arabext" : "latn";
        const calendar = getCalendarType() === "persian" ? "persian" : "gregory";

        try {
            return new Intl.DateTimeFormat(
                `${base}-u-ca-${calendar}-nu-${numbering}`,
                options
            ).format(date);
        } catch (error) {
            return "—";
        }
    }

    function describeExamDate(exam) {
        const text = formatDate(startOfDay(exam.date), {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        return exam.time
            ? `${text} · ${t("atTime", { time: localizeDigits(exam.time) })}`
            : text;
    }


    // =====================================
    // 4. STORAGE
    // =====================================

    function sanitizeExam(item) {
        if (!item || typeof item !== "object") return null;

        const subject = String(item.subject || "").trim().slice(0, 40);

        if (!subject) return null;
        if (!isValidDateKey(item.date)) return null;

        return {
            id: String(item.id || createId()),
            subject: subject,
            title: String(item.title || "").trim().slice(0, 50),
            date: item.date,
            time: isValidTime(item.time) ? item.time : "",
            note: String(item.note || "").trim().slice(0, 200)
        };
    }

    function loadExams() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (!Array.isArray(saved)) return [];

            return saved.map(sanitizeExam).filter(Boolean);
        } catch (error) {
            console.error("Could not load exams:", error);
            return [];
        }
    }

    function saveExams() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
            return true;
        } catch (error) {
            console.error("Could not save exams:", error);
            alert(t("errStorage"));
            return false;
        }
    }

    // Subject names saved on the Charts page (read-only)
    function loadChartSubjects() {
        try {
            const saved = JSON.parse(localStorage.getItem(CHARTS_KEY));

            if (!Array.isArray(saved)) return [];

            return saved
                .map(subject => (subject && typeof subject === "object")
                    ? String(subject.name || "").trim().slice(0, 40)
                    : "")
                .filter(Boolean);
        } catch (error) {
            return [];
        }
    }


    // =====================================
    // 5. STATE
    // =====================================

    let exams = loadExams();
    let editingId = null;
    let currentFilter = "upcoming";

    function sortByMoment(list, direction) {
        return [...list].sort((a, b) =>
            (getExamMoment(a) - getExamMoment(b)) * direction
        );
    }

    function getUpcoming(now) {
        return sortByMoment(exams.filter(exam => !isPast(exam, now)), 1);
    }

    function getPastList(now) {
        return sortByMoment(exams.filter(exam => isPast(exam, now)), -1);
    }

    function getUrgency(exam, now) {
        if (isPast(exam, now)) return "past";

        const days = getDayDifference(exam, now);

        if (days === 0) return "today";
        if (days <= SOON_DAYS) return "soon";
        if (days <= NEAR_DAYS) return "near";

        return "far";
    }


    // =====================================
    // 6. RENDERING
    // =====================================

    function renderHero(upcoming, now) {
        const nearest = upcoming[0];

        els.hero.hidden = !nearest;

        if (!nearest) return;

        const remaining = Math.max(0, getExamMoment(nearest).getTime() - now.getTime());
        const totalMinutes = Math.floor(remaining / 60000);

        els.heroTitle.textContent = nearest.title
            ? `${nearest.subject} · ${nearest.title}`
            : nearest.subject;
        els.heroDate.textContent = describeExamDate(nearest);

        els.heroDays.textContent = localizeDigits(Math.floor(totalMinutes / 1440));
        els.heroHours.textContent = localizeDigits(Math.floor((totalMinutes % 1440) / 60));
        els.heroMinutes.textContent = localizeDigits(totalMinutes % 60);
    }

    function renderStats(upcoming, past, now) {
        const weekCount = upcoming.filter(exam => getDayDifference(exam, now) <= 7).length;

        els.statUpcoming.textContent = localizeDigits(upcoming.length);
        els.statWeek.textContent = localizeDigits(weekCount);
        els.statPast.textContent = localizeDigits(past.length);

        els.statNearest.textContent = upcoming.length
            ? localizeDigits(Math.max(0, getDayDifference(upcoming[0], now)))
            : "—";
    }

    function createExamCard(exam, now) {
        const urgency = getUrgency(exam, now);
        const difference = getDayDifference(exam, now);

        const item = document.createElement("li");
        item.className = "cd-exam";
        item.dataset.id = exam.id;
        item.dataset.urgency = urgency;
        item.tabIndex = 0;
        item.setAttribute("role", "button");

        // Days badge
        const badge = document.createElement("div");
        badge.className = "cd-exam-days";

        const number = document.createElement("strong");
        const label = document.createElement("span");
        label.className = "cd-exam-days-label";

        if (urgency === "past") {
            number.textContent = localizeDigits(Math.abs(Math.min(difference, 0)));
            label.textContent = difference === 0 ? t("todayShort") : t("daysAgo");

            if (difference === 0) number.textContent = "✓";
        } else if (difference === 0) {
            number.textContent = "!";
            label.textContent = t("today");
        } else if (difference === 1) {
            number.textContent = localizeDigits(1);
            label.textContent = t("tomorrow");
        } else {
            number.textContent = localizeDigits(difference);
            label.textContent = t("daysLeft");
        }

        badge.append(number, label);

        // Main text
        const main = document.createElement("div");
        main.className = "cd-exam-main";

        const subject = document.createElement("span");
        subject.className = "cd-exam-subject";
        subject.textContent = exam.subject;

        const title = document.createElement("span");
        title.className = "cd-exam-title";
        title.textContent = exam.title;

        const date = document.createElement("span");
        date.className = "cd-exam-date";
        date.textContent = describeExamDate(exam);

        const note = document.createElement("span");
        note.className = "cd-exam-note";
        note.textContent = exam.note;

        main.append(subject, title, date, note);

        // Edit button
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "cd-exam-edit";
        edit.textContent = "✏️";
        edit.setAttribute("aria-label", t("edit"));
        edit.title = t("edit");

        item.append(badge, main, edit);

        return item;
    }

    function renderList(upcoming, past, now) {
        let visible;
        let emptyKey;

        if (currentFilter === "past") {
            visible = past;
            emptyKey = "emptyPast";
        } else if (currentFilter === "all") {
            visible = [...upcoming, ...past];
            emptyKey = "emptyAll";
        } else {
            visible = upcoming;
            emptyKey = "emptyUpcoming";
        }

        listEl.innerHTML = "";

        visible.forEach(exam => listEl.appendChild(createExamCard(exam, now)));

        els.empty.dataset.cdI18n = emptyKey;
        els.empty.textContent = t(emptyKey);
        els.empty.hidden = visible.length > 0;

        els.tabs.forEach(tab => {
            const isActive = tab.dataset.filter === currentFilter;

            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
        });
    }

    function renderSubjectOptions() {
        const map = new Map();

        [...exams.map(exam => exam.subject), ...loadChartSubjects()].forEach(name => {
            const key = name.toLowerCase();

            if (!map.has(key)) map.set(key, name);
        });

        els.subjectList.innerHTML = "";

        Array.from(map.values())
            .sort((a, b) => a.localeCompare(b))
            .forEach(name => {
                const option = document.createElement("option");

                option.value = name;
                els.subjectList.appendChild(option);
            });
    }

    function renderAll() {
        const now = new Date();
        const upcoming = getUpcoming(now);
        const past = getPastList(now);

        renderHero(upcoming, now);
        renderStats(upcoming, past, now);
        renderList(upcoming, past, now);
        renderSubjectOptions();
    }


    // =====================================
    // 7. DIALOG (ADD / EDIT)
    // =====================================

    function clearError() {
        els.error.hidden = true;
        els.error.textContent = "";

        [els.subject, els.date].forEach(field => field.classList.remove("has-error"));
    }

    function showError(message, field) {
        clearError();

        els.error.textContent = message;
        els.error.hidden = false;

        // Restart the shake animation
        els.error.style.animation = "none";
        void els.error.offsetWidth;
        els.error.style.animation = "";

        field.classList.add("has-error");
        field.focus();
    }

    function getDefaultDate() {
        const tomorrow = new Date();

        tomorrow.setDate(tomorrow.getDate() + 7);

        return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
    }

    function openDialog(exam) {
        editingId = exam ? exam.id : null;

        clearError();

        els.dialogTitle.textContent = t(exam ? "dialogEdit" : "dialogAdd");
        els.deleteBtn.hidden = !exam;

        els.subject.value = exam ? exam.subject : "";
        els.title.value = exam ? exam.title : "";
        els.date.value = exam ? exam.date : getDefaultDate();
        els.time.value = exam ? exam.time : "";
        els.note.value = exam ? exam.note : "";

        if (typeof els.dialog.showModal === "function") {
            els.dialog.showModal();
        } else {
            els.dialog.setAttribute("open", "");
        }

        els.subject.focus();
    }

    function closeDialog() {
        if (typeof els.dialog.close === "function") {
            els.dialog.close();
        } else {
            els.dialog.removeAttribute("open");
        }

        editingId = null;
    }

    els.form.addEventListener("submit", event => {
        event.preventDefault();

        const subject = els.subject.value.trim();
        const date = els.date.value;

        if (!subject) {
            showError(t("errSubject"), els.subject);
            return;
        }

        if (!isValidDateKey(date)) {
            showError(t("errDate"), els.date);
            return;
        }

        const data = {
            subject: subject,
            title: els.title.value.trim(),
            date: date,
            time: isValidTime(els.time.value) ? els.time.value : "",
            note: els.note.value.trim()
        };

        const backup = exams;

        if (editingId) {
            exams = exams.map(exam =>
                exam.id === editingId ? { ...exam, ...data } : exam
            );
        } else {
            exams = [...exams, { id: createId(), ...data }];
        }

        if (!saveExams()) {
            exams = backup;
            return;
        }

        closeDialog();
        renderAll();
    });

    [els.subject, els.date].forEach(field => {
        field.addEventListener("input", () => {
            if (!els.error.hidden) clearError();
        });
    });

    els.deleteBtn.addEventListener("click", () => {
        if (!editingId) return;
        if (!confirm(t("deleteConfirm"))) return;

        const backup = exams;

        exams = exams.filter(exam => exam.id !== editingId);

        if (!saveExams()) {
            exams = backup;
            return;
        }

        closeDialog();
        renderAll();
    });

    els.cancelBtn.addEventListener("click", closeDialog);
    els.closeBtn.addEventListener("click", closeDialog);

    // Click on the dark backdrop closes the dialog
    els.dialog.addEventListener("click", event => {
        if (event.target === els.dialog) closeDialog();
    });

    // Esc key (native dialog "close" event)
    els.dialog.addEventListener("close", () => {
        editingId = null;
    });


    // =====================================
    // 8. PAGE EVENTS
    // =====================================

    els.addBtn.addEventListener("click", () => openDialog(null));

    function openFromCard(card) {
        if (!card) return;

        const exam = exams.find(entry => entry.id === card.dataset.id);

        if (exam) openDialog(exam);
    }

    listEl.addEventListener("click", event => {
        openFromCard(event.target.closest(".cd-exam"));
    });

    listEl.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;

        const card = event.target.closest(".cd-exam");

        if (!card || event.target !== card) return;

        event.preventDefault();
        openFromCard(card);
    });

    els.tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            currentFilter = tab.dataset.filter;
            renderAll();
        });
    });

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderAll();
    });

    // Calendar type changed in Settings
    window.addEventListener("planner-calendar-changed", renderAll);

    // Data changed in another tab
    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            exams = loadExams();
            renderAll();
        }

        if (event.key === CHARTS_KEY) {
            renderSubjectOptions();
        }
    });

    // Keep the live countdown fresh while the page stays open
    setInterval(renderAll, TICK_MS);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") renderAll();
    });


    // =====================================
    // 9. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    renderAll();

})();
