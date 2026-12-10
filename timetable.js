// =====================================
// A.S.Planer - Class Timetable (timetable.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// LocalStorage key used by this page:
//
// "as-planer-timetable":
// [
//   { id, day: 0-6 (0 = Saturday ... 6 = Friday),
//     start: "08:00", end: "09:30",
//     subject, place, color }
// ]
//
// "as-planer-charts" is only READ, to suggest subject names.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const STORAGE_KEY = "as-planer-timetable";
    const CHARTS_KEY = "as-planer-charts";

    const COLORS = ["pink", "purple", "blue", "green", "orange", "gray"];
    const DAY_COUNT = 7;
    const MINUTE_MS = 60 * 1000;

    const weekEl = document.getElementById("tt-week");
    if (!weekEl) return;

    const els = {
        statClasses: document.getElementById("tt-stat-classes"),
        statHours: document.getElementById("tt-stat-hours"),
        statDays: document.getElementById("tt-stat-days"),
        statNext: document.getElementById("tt-stat-next"),
        statNextSub: document.getElementById("tt-stat-next-sub"),

        addBtn: document.getElementById("tt-add-btn"),
        filter: document.getElementById("tt-filter-subject"),
        clearBtn: document.getElementById("tt-clear-btn"),
        empty: document.getElementById("tt-empty"),

        dialog: document.getElementById("tt-dialog"),
        form: document.getElementById("tt-form"),
        dialogTitle: document.getElementById("tt-dialog-title"),
        closeBtn: document.getElementById("tt-close-btn"),
        subject: document.getElementById("tt-subject"),
        subjectList: document.getElementById("tt-subject-list"),
        day: document.getElementById("tt-day"),
        start: document.getElementById("tt-start"),
        end: document.getElementById("tt-end"),
        place: document.getElementById("tt-place"),
        colors: Array.from(document.querySelectorAll("#tt-colors .tt-color")),
        error: document.getElementById("tt-form-error"),
        deleteBtn: document.getElementById("tt-delete-btn"),
        cancelBtn: document.getElementById("tt-cancel-btn")
    };

    const dayPanels = Array.from(weekEl.querySelectorAll(".tt-day"));


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            navPomodoro: "تایمر تمرکز",
            navTimetable: "برنامه‌ی هفتگی درسی",
            pageTitle: "برنامه‌ی هفتگی درسی 🏫",
            pageSubtitle: "کلاس‌های ثابت هفته‌ات رو یک بار بنویس و همیشه جلوی چشمت باشه 🌸",

            statClasses: "کلاس در هفته",
            statHours: "ساعت کلاس در هفته",
            statDays: "روز دارای کلاس",
            statNext: "کلاس بعدی",
            nextNow: "الان در جریان: {title}",
            nextToday: "امروز ساعت {time}",
            nextOther: "{day} ساعت {time}",
            nextNone: "کلاسی در پیش نیست",

            addClass: "افزودن کلاس",
            filterLabel: "نمایش درس:",
            filterAll: "همه‌ی درس‌ها",
            clearAll: "پاک کردن همه",
            clearConfirm: "همه‌ی کلاس‌های هفته پاک بشن؟",

            weekTitle: "هفته‌ی من 🌷",
            emptyWeek: "هنوز کلاسی ثبت نکردی. با «افزودن کلاس» شروع کن 🌸",
            emptyDay: "کلاسی نیست 🌿",
            emptyFilter: "این درس این روز نیست",
            countUnit: "{n}",

            dialogAdd: "افزودن کلاس",
            dialogEdit: "ویرایش کلاس",
            close: "بستن",
            fieldSubject: "نام درس",
            phSubject: "مثلاً ریاضی",
            fieldDay: "روز هفته",
            fieldStart: "شروع",
            fieldEnd: "پایان",
            fieldPlace: "مکان / معلم (اختیاری)",
            phPlace: "مثلاً کلاس ۲۰۳ - خانم احمدی",
            fieldColor: "رنگ",
            delete: "حذف",
            deleteConfirm: "این کلاس حذف بشه؟",
            cancel: "انصراف",
            save: "ذخیره",

            colorPink: "صورتی",
            colorPurple: "بنفش",
            colorBlue: "آبی",
            colorGreen: "سبز",
            colorOrange: "نارنجی",
            colorGray: "خاکستری",

            errSubject: "نام درس را وارد کن.",
            errTime: "ساعت شروع و پایان را درست وارد کن.",
            errOrder: "ساعت پایان باید بعد از ساعت شروع باشه.",
            errOverlap: "این زمان با کلاس «{title}» ({start} تا {end}) همپوشانی داره.",
            errStorage: "ذخیره اطلاعات با مشکل مواجه شد. فضای ذخیره‌سازی مرورگر را بررسی کن."
        },

        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            navTimetable: "Class Timetable",
            pageTitle: "Class Timetable 🏫",
            pageSubtitle: "Write your fixed weekly classes once and keep them in sight 🌸",

            statClasses: "Classes per week",
            statHours: "Class hours per week",
            statDays: "Days with classes",
            statNext: "Next class",
            nextNow: "Now: {title}",
            nextToday: "Today at {time}",
            nextOther: "{day} at {time}",
            nextNone: "No upcoming class",

            addClass: "Add class",
            filterLabel: "Show subject:",
            filterAll: "All subjects",
            clearAll: "Clear all",
            clearConfirm: "Delete all classes of the week?",

            weekTitle: "My Week 🌷",
            emptyWeek: "You haven't added any class yet. Start with \"Add class\" 🌸",
            emptyDay: "No classes 🌿",
            emptyFilter: "This subject isn't on this day",
            countUnit: "{n}",

            dialogAdd: "Add class",
            dialogEdit: "Edit class",
            close: "Close",
            fieldSubject: "Subject",
            phSubject: "e.g. Math",
            fieldDay: "Day of the week",
            fieldStart: "Start",
            fieldEnd: "End",
            fieldPlace: "Place / teacher (optional)",
            phPlace: "e.g. Room 203 - Ms. Ahmadi",
            fieldColor: "Color",
            delete: "Delete",
            deleteConfirm: "Delete this class?",
            cancel: "Cancel",
            save: "Save",

            colorPink: "Pink",
            colorPurple: "Purple",
            colorBlue: "Blue",
            colorGreen: "Green",
            colorOrange: "Orange",
            colorGray: "Gray",

            errSubject: "Enter the subject name.",
            errTime: "Enter valid start and end times.",
            errOrder: "The end time must be after the start time.",
            errOverlap: "This time overlaps with \"{title}\" ({start} to {end}).",
            errStorage: "There was a problem saving the data. Please check your browser storage."
        }
    };

    // Day names, Saturday first (same order as data-day 0-6)
    const dayNames = {
        fa: ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"],
        en: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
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

    function getDayName(day) {
        return dayNames[getLanguage()][day];
    }

    // Convert 0-9 to Persian digits when the language is Persian
    function localizeDigits(value) {
        const text = String(value);

        if (getLanguage() !== "fa") return text;

        return text.replace(/[0-9]/g, digit => "۰۱۲۳۴۵۶۷۸۹"[digit]);
    }

    function applyLanguage() {
        document.querySelectorAll("[data-tt-i18n]").forEach(el => {
            el.textContent = t(el.dataset.ttI18n);
        });

        document.querySelectorAll("[data-tt-i18n-placeholder]").forEach(el => {
            el.setAttribute("placeholder", t(el.dataset.ttI18nPlaceholder));
        });

        document.querySelectorAll("[data-tt-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.ttI18nAria));
        });

        // Day names in the form select
        Array.from(els.day.options).forEach(option => {
            option.textContent = getDayName(Number(option.value));
        });

        // Color buttons get readable labels
        els.colors.forEach(button => {
            const name = button.dataset.color;
            const key = "color" + name.charAt(0).toUpperCase() + name.slice(1);

            button.setAttribute("aria-label", t(key));
            button.title = t(key);
        });

        // The dialog title depends on add / edit mode
        els.dialogTitle.textContent = t(editingId ? "dialogEdit" : "dialogAdd");
    }


    // =====================================
    // 3. TIME HELPERS
    // =====================================

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function isValidTime(value) {
        return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    }

    function timeToMinutes(value) {
        const [hours, minutes] = value.split(":").map(Number);

        return hours * 60 + minutes;
    }

    // Saturday = 0 ... Friday = 6
    function getDayIndex(date) {
        return (date.getDay() + 1) % 7;
    }

    function createId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function formatDuration(totalMinutes) {
        const hours = totalMinutes / 60;

        return localizeDigits(Number.isInteger(hours) ? hours : hours.toFixed(1));
    }


    // =====================================
    // 4. STORAGE
    // =====================================

    function sanitizeClass(item) {
        if (!item || typeof item !== "object") return null;

        const day = Number(item.day);
        const subject = String(item.subject || "").trim().slice(0, 40);

        if (!Number.isInteger(day) || day < 0 || day >= DAY_COUNT) return null;
        if (!subject) return null;
        if (!isValidTime(item.start) || !isValidTime(item.end)) return null;
        if (timeToMinutes(item.end) <= timeToMinutes(item.start)) return null;

        return {
            id: String(item.id || createId()),
            day: day,
            start: item.start,
            end: item.end,
            subject: subject,
            place: String(item.place || "").trim().slice(0, 40),
            color: COLORS.includes(item.color) ? item.color : "pink"
        };
    }

    function loadClasses() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (!Array.isArray(saved)) return [];

            return saved.map(sanitizeClass).filter(Boolean);
        } catch (error) {
            console.error("Could not load the timetable:", error);
            return [];
        }
    }

    function saveClasses() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
            return true;
        } catch (error) {
            console.error("Could not save the timetable:", error);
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

    let classes = loadClasses();
    let editingId = null;
    let selectedColor = "pink";
    let filterSubject = "";

    function sortClasses(list) {
        return [...list].sort((a, b) =>
            a.start.localeCompare(b.start) || a.end.localeCompare(b.end)
        );
    }

    function getClassesOfDay(day) {
        return sortClasses(classes.filter(item => item.day === day));
    }

    // Unique subject names (case-insensitive), alphabetical
    function getSubjectNames() {
        const map = new Map();

        [...classes.map(item => item.subject), ...loadChartSubjects()].forEach(name => {
            const key = name.toLowerCase();

            if (!map.has(key)) map.set(key, name);
        });

        return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
    }


    // =====================================
    // 6. "NOW" AND "NEXT" CLASS
    // =====================================

    // Finds the class happening now and the next one to start
    function findCurrentAndNext() {
        const now = new Date();
        const today = getDayIndex(now);
        const minutesNow = now.getHours() * 60 + now.getMinutes();

        let current = null;
        let next = null;
        let nextDistance = Infinity;

        classes.forEach(item => {
            const startMin = timeToMinutes(item.start);
            const endMin = timeToMinutes(item.end);

            if (item.day === today && startMin <= minutesNow && minutesNow < endMin) {
                current = item;
                return;
            }

            // Minutes from now until the next start of this class
            let distance = (item.day - today) * 1440 + startMin - minutesNow;

            if (distance <= 0) distance += DAY_COUNT * 1440;

            if (distance < nextDistance) {
                nextDistance = distance;
                next = item;
            }
        });

        return { current, next };
    }


    // =====================================
    // 7. RENDERING
    // =====================================

    function createClassCard(item) {
        const card = document.createElement("li");
        const button = document.createElement("button");

        card.className = "tt-class-wrap";
        card.style.listStyle = "none";

        button.type = "button";
        button.className = "tt-class";
        button.dataset.color = item.color;
        button.dataset.id = item.id;

        const time = document.createElement("span");
        time.className = "tt-class-time";
        time.textContent = `${localizeDigits(item.start)} - ${localizeDigits(item.end)}`;

        const title = document.createElement("span");
        title.className = "tt-class-title";
        title.textContent = item.subject;

        const place = document.createElement("span");
        place.className = "tt-class-place";
        place.textContent = item.place;

        button.append(time, title, place);
        card.appendChild(button);

        return card;
    }

    function renderWeek() {
        const now = new Date();
        const today = getDayIndex(now);
        const { current, next } = findCurrentAndNext();
        const filterKey = filterSubject.toLowerCase();

        dayPanels.forEach(panel => {
            const day = Number(panel.dataset.day);
            const list = panel.querySelector(".tt-day-list");
            const count = panel.querySelector(".tt-day-count");
            const emptyText = panel.querySelector(".tt-day-empty");
            const allOfDay = getClassesOfDay(day);

            const visible = filterKey
                ? allOfDay.filter(item => item.subject.toLowerCase() === filterKey)
                : allOfDay;

            panel.classList.toggle("is-today", day === today);
            panel.querySelector(".tt-day-name").textContent = getDayName(day);

            list.innerHTML = "";

            visible.forEach(item => {
                const card = createClassCard(item);
                const button = card.firstChild;

                if (current && current.id === item.id) button.classList.add("is-current");
                if (next && next.id === item.id) button.classList.add("is-next");

                list.appendChild(card);
            });

            count.textContent = visible.length ? localizeDigits(visible.length) : "";

            emptyText.textContent = t(
                filterKey && allOfDay.length > 0 ? "emptyFilter" : "emptyDay"
            );
        });

        els.empty.hidden = classes.length > 0;
        els.clearBtn.hidden = classes.length === 0;
    }

    function renderStats() {
        const totalMinutes = classes.reduce(
            (sum, item) => sum + (timeToMinutes(item.end) - timeToMinutes(item.start)),
            0
        );
        const activeDays = new Set(classes.map(item => item.day)).size;
        const { current, next } = findCurrentAndNext();

        els.statClasses.textContent = localizeDigits(classes.length);
        els.statHours.textContent = formatDuration(totalMinutes);
        els.statDays.textContent = localizeDigits(activeDays);

        if (current) {
            els.statNext.textContent = current.subject;
            els.statNextSub.textContent = t("nextNow", { title: current.subject });
        } else if (next) {
            const today = getDayIndex(new Date());
            const time = localizeDigits(next.start);

            els.statNext.textContent = next.subject;
            els.statNextSub.textContent = next.day === today
                ? t("nextToday", { time })
                : t("nextOther", { day: getDayName(next.day), time });
        } else {
            els.statNext.textContent = "—";
            els.statNextSub.textContent = t("nextNone");
        }
    }

    // Rebuilds the subject filter and the form suggestions
    function renderSubjectOptions() {
        const names = getSubjectNames();
        const usedNames = new Set(classes.map(item => item.subject.toLowerCase()));

        // Suggestions in the form: every known subject
        els.subjectList.innerHTML = "";

        names.forEach(name => {
            const option = document.createElement("option");

            option.value = name;
            els.subjectList.appendChild(option);
        });

        // Filter: only subjects that have a class
        els.filter.innerHTML = "";

        const allOption = document.createElement("option");

        allOption.value = "";
        allOption.textContent = t("filterAll");
        els.filter.appendChild(allOption);

        names
            .filter(name => usedNames.has(name.toLowerCase()))
            .forEach(name => {
                const option = document.createElement("option");

                option.value = name;
                option.textContent = name;
                els.filter.appendChild(option);
            });

        // If the filtered subject no longer exists, go back to "all"
        const stillThere = Array.from(els.filter.options).some(option => option.value === filterSubject);

        if (!stillThere) filterSubject = "";

        els.filter.value = filterSubject;
    }

    function renderAll() {
        renderSubjectOptions();
        renderWeek();
        renderStats();
    }


    // =====================================
    // 8. DIALOG (ADD / EDIT)
    // =====================================

    function setColor(color) {
        selectedColor = COLORS.includes(color) ? color : "pink";

        els.colors.forEach(button => {
            button.setAttribute("aria-checked", String(button.dataset.color === selectedColor));
        });
    }

    function clearError() {
        els.error.hidden = true;
        els.error.textContent = "";

        [els.subject, els.day, els.start, els.end]
            .forEach(field => field.classList.remove("has-error"));
    }

    function showError(message, fields) {
        clearError();

        els.error.textContent = message;
        els.error.hidden = false;

        // Restart the shake animation
        els.error.style.animation = "none";
        void els.error.offsetWidth;
        els.error.style.animation = "";

        fields.forEach(field => field.classList.add("has-error"));

        if (fields[0]) fields[0].focus();
    }

    function openDialog(item, presetDay) {
        editingId = item ? item.id : null;

        clearError();

        els.dialogTitle.textContent = t(item ? "dialogEdit" : "dialogAdd");
        els.deleteBtn.hidden = !item;

        els.subject.value = item ? item.subject : "";
        els.day.value = String(item ? item.day : (presetDay ?? getDayIndex(new Date())));
        els.start.value = item ? item.start : "08:00";
        els.end.value = item ? item.end : "09:30";
        els.place.value = item ? item.place : "";

        setColor(item ? item.color : "pink");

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

    // Finds a class on the same day whose time overlaps [start, end)
    function findOverlap(day, startMin, endMin, ignoreId) {
        return classes.find(item =>
            item.id !== ignoreId &&
            item.day === day &&
            startMin < timeToMinutes(item.end) &&
            endMin > timeToMinutes(item.start)
        );
    }

    els.form.addEventListener("submit", event => {
        event.preventDefault();

        const subject = els.subject.value.trim();
        const day = Number(els.day.value);
        const start = els.start.value;
        const end = els.end.value;
        const place = els.place.value.trim();

        if (!subject) {
            showError(t("errSubject"), [els.subject]);
            return;
        }

        if (!Number.isInteger(day) || day < 0 || day >= DAY_COUNT) {
            showError(t("errTime"), [els.day]);
            return;
        }

        if (!isValidTime(start) || !isValidTime(end)) {
            showError(t("errTime"), [!isValidTime(start) ? els.start : els.end]);
            return;
        }

        const startMin = timeToMinutes(start);
        const endMin = timeToMinutes(end);

        if (endMin <= startMin) {
            showError(t("errOrder"), [els.end]);
            return;
        }

        const overlap = findOverlap(day, startMin, endMin, editingId);

        if (overlap) {
            showError(
                t("errOverlap", {
                    title: overlap.subject,
                    start: localizeDigits(overlap.start),
                    end: localizeDigits(overlap.end)
                }),
                [els.start, els.end]
            );
            return;
        }

        // Keep the exact spelling of an already-known subject name
        const known = getSubjectNames().find(name => name.toLowerCase() === subject.toLowerCase());

        const data = {
            day: day,
            start: start,
            end: end,
            subject: known || subject,
            place: place,
            color: selectedColor
        };

        const backup = classes;

        if (editingId) {
            classes = classes.map(item =>
                item.id === editingId ? { ...item, ...data } : item
            );
        } else {
            classes = [...classes, { id: createId(), ...data }];
        }

        if (!saveClasses()) {
            classes = backup;
            return;
        }

        closeDialog();
        renderAll();
    });

    [els.subject, els.day, els.start, els.end].forEach(field => {
        field.addEventListener("input", () => {
            if (!els.error.hidden) clearError();
        });
    });

    els.colors.forEach(button => {
        button.addEventListener("click", () => setColor(button.dataset.color));
    });

    els.deleteBtn.addEventListener("click", () => {
        if (!editingId) return;
        if (!confirm(t("deleteConfirm"))) return;

        const backup = classes;

        classes = classes.filter(item => item.id !== editingId);

        if (!saveClasses()) {
            classes = backup;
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

    // Esc key (native dialog "cancel" event)
    els.dialog.addEventListener("close", () => {
        editingId = null;
    });


    // =====================================
    // 9. PAGE EVENTS
    // =====================================

    els.addBtn.addEventListener("click", () => openDialog(null));

    // Click on a class card opens it for editing
    weekEl.addEventListener("click", event => {
        const button = event.target.closest(".tt-class");

        if (!button) return;

        const item = classes.find(entry => entry.id === button.dataset.id);

        if (item) openDialog(item);
    });

    els.filter.addEventListener("change", () => {
        filterSubject = els.filter.value;
        renderWeek();
    });

    els.clearBtn.addEventListener("click", () => {
        if (!confirm(t("clearConfirm"))) return;

        const backup = classes;

        classes = [];

        if (!saveClasses()) {
            classes = backup;
            return;
        }

        renderAll();
    });

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderAll();
    });

    // Data changed in another tab
    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            classes = loadClasses();
            renderAll();
        }

        if (event.key === CHARTS_KEY) {
            renderSubjectOptions();
        }
    });

    // Keep "now / next" fresh while the page stays open
    setInterval(() => {
        renderWeek();
        renderStats();
    }, MINUTE_MS);

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;

        renderSubjectOptions();
        renderWeek();
        renderStats();
    });


    // =====================================
    // 10. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    renderAll();

})();
