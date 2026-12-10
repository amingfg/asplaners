// =====================================
// A.S.Planer - Daily Planner (daily.js)
// -------------------------------------
// Independent file. Wrapped in its own IIFE, so it adds
// no globals and cannot clash with script.js or other pages.
//
// Data format in LocalStorage (key: "as-planer-daily"):
// {
//   "2026-12-09": [
//       { id, start: "08:00", end: "09:30", title, desc },
//       ...
//   ],
//   "2026-12-10": [ ... ]
// }
// Dates use the Gregorian ISO format (YYYY-MM-DD), the same
// format used by the Calendar page. Each day is stored
// separately, so days never mix.
// =====================================

(() => {
    "use strict";

    // =====================================
    // 1. CONSTANTS & ELEMENTS
    // =====================================

    const STORAGE_KEY = "as-planer-daily";
    const SLOT_COUNT = 10;
    const MINUTES_IN_DAY = 24 * 60;

    const table = document.getElementById("dp-table");
    if (!table) return;

    const els = {
        dateInput: document.getElementById("dp-date-input"),
        prevDay: document.getElementById("dp-prev-day"),
        nextDay: document.getElementById("dp-next-day"),
        todayBtn: document.getElementById("dp-today-btn"),

        statCount: document.getElementById("dp-stat-count"),
        statHours: document.getElementById("dp-stat-hours"),
        statFree: document.getElementById("dp-stat-free"),

        tableTitle: document.getElementById("dp-table-title"),
        addBtn: document.getElementById("dp-add-btn"),
        emptyMessage: document.getElementById("dp-empty-message"),

        infoWeekday: document.getElementById("dp-info-weekday"),
        infoPersian: document.getElementById("dp-info-persian"),
        infoIslamic: document.getElementById("dp-info-islamic"),
        infoGregorian: document.getElementById("dp-info-gregorian"),

        slots: Array.from(table.querySelectorAll(".dp-slot")),
        headCells: Array.from(table.querySelectorAll(".dp-head-row th")),

        dialog: document.getElementById("dp-dialog"),
        dialogTitle: document.getElementById("dp-dialog-title"),
        form: document.getElementById("dp-form"),
        fieldId: document.getElementById("dp-field-id"),
        fieldStart: document.getElementById("dp-field-start"),
        fieldEnd: document.getElementById("dp-field-end"),
        fieldTitle: document.getElementById("dp-field-title"),
        fieldDesc: document.getElementById("dp-field-desc"),
        formError: document.getElementById("dp-form-error"),
        closeBtn: document.getElementById("dp-close-btn"),
        cancelBtn: document.getElementById("dp-cancel-btn")
    };


    // =====================================
    // 2. TRANSLATIONS (FA / EN)
    // =====================================

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            pageTitle: "برنامه‌ریز روزانه 🕒",
            pageSubtitle: "ساعت‌های روزت رو مشخص کن و برای هر بازه برنامه بنویس 🌸",
            pickDate: "انتخاب تاریخ",
            today: "امروز",
            nextDay: "روز بعد",
            prevDay: "روز قبل",
            statCount: "فعالیت‌های ثبت‌شده",
            statHours: "مجموع ساعت برنامه‌ریزی",
            statFree: "ستون خالی",
            tableTitle: "جدول برنامه امروز 🌷",
            tableTitleOtherDay: "جدول برنامه این روز 🌷",
            addActivity: "افزودن فعالیت",
            addInSlot: "افزودن فعالیت به ستون {n}",
            weekday: "روز هفته",
            persianDate: "تاریخ شمسی",
            islamicDate: "تاریخ قمری",
            gregorianDate: "تاریخ میلادی",
            emptyDay: "برای این روز هنوز فعالیتی ثبت نکردی 🌸",
            dialogAddTitle: "افزودن فعالیت جدید",
            dialogEditTitle: "ویرایش فعالیت",
            startTime: "ساعت شروع",
            endTime: "ساعت پایان",
            activityTitle: "عنوان فعالیت",
            activityDesc: "توضیحات",
            optional: "(اختیاری)",
            titlePlaceholder: "مثلاً مطالعه ریاضی...",
            descPlaceholder: "جزئیات بیشتر درباره این فعالیت...",
            save: "ذخیره",
            cancel: "انصراف",
            close: "بستن",
            edit: "ویرایش",
            remove: "حذف",
            deleteConfirm: "از حذف این فعالیت مطمئنی؟",
            errTitle: "لطفاً عنوان فعالیت را وارد کن.",
            errTime: "لطفاً ساعت شروع و پایان را وارد کن.",
            errEndAfterStart: "ساعت پایان باید بعد از ساعت شروع باشد.",
            errOverlap: "این بازه با «{title}» ({start} تا {end}) تداخل دارد.",
            errMax: "برای هر روز حداکثر ۱۰ فعالیت می‌توانی ثبت کنی.",
            errStorage: "ذخیره اطلاعات با مشکل مواجه شد. فضای ذخیره‌سازی مرورگر را بررسی کن."
        },

        en: {
            navDaily: "Daily Planner",
            pageTitle: "Daily Planner 🕒",
            pageSubtitle: "Set the hours of your day and write a plan for each one 🌸",
            pickDate: "Choose a date",
            today: "Today",
            nextDay: "Next day",
            prevDay: "Previous day",
            statCount: "Planned activities",
            statHours: "Total planned hours",
            statFree: "Free columns",
            tableTitle: "Today's Schedule 🌷",
            tableTitleOtherDay: "Schedule for This Day 🌷",
            addActivity: "Add activity",
            addInSlot: "Add an activity to column {n}",
            weekday: "Weekday",
            persianDate: "Persian date",
            islamicDate: "Islamic date",
            gregorianDate: "Gregorian date",
            emptyDay: "You haven't planned anything for this day yet 🌸",
            dialogAddTitle: "Add a new activity",
            dialogEditTitle: "Edit activity",
            startTime: "Start time",
            endTime: "End time",
            activityTitle: "Activity title",
            activityDesc: "Description",
            optional: "(optional)",
            titlePlaceholder: "e.g. Study math...",
            descPlaceholder: "More details about this activity...",
            save: "Save",
            cancel: "Cancel",
            close: "Close",
            edit: "Edit",
            remove: "Delete",
            deleteConfirm: "Are you sure you want to delete this activity?",
            errTitle: "Please enter an activity title.",
            errTime: "Please enter a start and an end time.",
            errEndAfterStart: "The end time must be after the start time.",
            errOverlap: "This time range overlaps with \"{title}\" ({start} to {end}).",
            errMax: "You can add a maximum of 10 activities per day.",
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
        document.querySelectorAll("[data-dp-i18n]").forEach(el => {
            el.textContent = t(el.dataset.dpI18n);
        });

        document.querySelectorAll("[data-dp-i18n-placeholder]").forEach(el => {
            el.placeholder = t(el.dataset.dpI18nPlaceholder);
        });

        document.querySelectorAll("[data-dp-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.dataset.dpI18nAria));
        });

        els.headCells.forEach((cell, index) => {
            cell.textContent = localizeDigits(index + 1);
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

    function shiftDateKey(key, days) {
        const date = parseDateKey(key) || new Date();

        date.setDate(date.getDate() + days);

        return toDateKey(date);
    }

    function isValidTime(value) {
        return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    }

    function timeToMinutes(value) {
        const [hours, minutes] = value.split(":").map(Number);

        return hours * 60 + minutes;
    }

    function minutesToTime(total) {
        const safe = Math.min(Math.max(total, 0), MINUTES_IN_DAY - 1);

        return `${pad(Math.floor(safe / 60))}:${pad(safe % 60)}`;
    }

    function formatDuration(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        return localizeDigits(`${hours}:${pad(minutes)}`);
    }

    // Formats one date in a given calendar (persian / islamic / gregory)
    function formatDateIn(date, calendar, options) {
        const lang = getLanguage();
        const base = lang === "fa" ? "fa-IR" : "en-US";
        const numbering = lang === "fa" ? "arabext" : "latn";

        try {
            return new Intl.DateTimeFormat(
                `${base}-u-ca-${calendar}-nu-${numbering}`,
                options
            ).format(date);
        } catch (error) {
            // Older browsers: fall back to the generic Islamic calendar
            if (calendar === "islamic-umalqura") {
                return formatDateIn(date, "islamic", options);
            }

            return "—";
        }
    }


    // =====================================
    // 4. STORAGE
    // =====================================

    function createId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }

    function sanitizeActivity(item) {
        if (!item || typeof item !== "object") return null;

        const start = String(item.start || "");
        const end = String(item.end || "");
        const title = String(item.title || "").trim();

        if (!isValidTime(start) || !isValidTime(end) || !title) return null;
        if (timeToMinutes(end) <= timeToMinutes(start)) return null;

        return {
            id: String(item.id || createId()),
            start: start,
            end: end,
            title: title.slice(0, 60),
            desc: String(item.desc || "").slice(0, 300)
        };
    }

    function loadData() {
        const result = {};

        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

            if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
                return result;
            }

            Object.keys(saved).forEach(key => {
                if (!parseDateKey(key) || !Array.isArray(saved[key])) return;

                const activities = saved[key]
                    .map(sanitizeActivity)
                    .filter(Boolean)
                    .slice(0, SLOT_COUNT);

                if (activities.length) {
                    result[key] = activities;
                }
            });
        } catch (error) {
            console.error("Could not load daily planner data:", error);
        }

        return result;
    }

    function saveData() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("Could not save daily planner data:", error);
            alert(t("errStorage"));
            return false;
        }
    }


    // =====================================
    // 5. STATE
    // =====================================

    let data = loadData();
    let selectedDate = getInitialDate();

    function getInitialDate() {
        // Other pages can link here with ?date=YYYY-MM-DD
        const fromUrl = new URLSearchParams(window.location.search).get("date");

        return parseDateKey(fromUrl) ? fromUrl : getTodayKey();
    }

    function getDayActivities(dateKey) {
        const list = data[dateKey] || [];

        return [...list].sort((a, b) =>
            a.start.localeCompare(b.start) || a.end.localeCompare(b.end)
        );
    }


    // =====================================
    // 6. RENDERING
    // =====================================

    function renderDateInfo() {
        const date = parseDateKey(selectedDate);

        if (!date) return;

        els.dateInput.value = selectedDate;

        els.infoWeekday.textContent =
            formatDateIn(date, "gregory", { weekday: "long" });

        els.infoPersian.textContent =
            formatDateIn(date, "persian", { year: "numeric", month: "long", day: "numeric" });

        els.infoIslamic.textContent =
            formatDateIn(date, "islamic-umalqura", { year: "numeric", month: "long", day: "numeric" });

        els.infoGregorian.textContent =
            formatDateIn(date, "gregory", { year: "numeric", month: "long", day: "numeric" });

        els.tableTitle.textContent =
            selectedDate === getTodayKey() ? t("tableTitle") : t("tableTitleOtherDay");
    }

    function renderStats(activities) {
        const totalMinutes = activities.reduce((sum, item) =>
            sum + (timeToMinutes(item.end) - timeToMinutes(item.start)), 0
        );

        els.statCount.textContent = localizeDigits(activities.length);
        els.statHours.textContent = formatDuration(totalMinutes);
        els.statFree.textContent = localizeDigits(SLOT_COUNT - activities.length);
    }

    function createButton(className, text, action, id) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = className;
        button.textContent = text;
        button.dataset.action = action;

        if (id) button.dataset.id = id;

        return button;
    }

    function createActivityCard(activity) {
        const card = document.createElement("article");
        card.className = "dp-activity";
        card.dataset.id = activity.id;

        const time = document.createElement("span");
        time.className = "dp-activity-time";
        time.textContent =
            `${localizeDigits(activity.start)} - ${localizeDigits(activity.end)}`;

        const title = document.createElement("h3");
        title.className = "dp-activity-title";
        title.textContent = activity.title;

        card.append(time, title);

        if (activity.desc.trim()) {
            const desc = document.createElement("p");
            desc.className = "dp-activity-desc";
            desc.textContent = activity.desc;
            card.appendChild(desc);
        }

        const actions = document.createElement("div");
        actions.className = "dp-activity-actions";
        actions.append(
            createButton("dp-edit-btn", `✏️ ${t("edit")}`, "edit", activity.id),
            createButton("dp-delete-btn", `🗑 ${t("remove")}`, "delete", activity.id)
        );

        card.appendChild(actions);

        return card;
    }

    function renderTable() {
        const activities = getDayActivities(selectedDate);

        els.slots.forEach((slot, index) => {
            slot.innerHTML = "";

            const activity = activities[index];

            if (activity) {
                slot.appendChild(createActivityCard(activity));
                return;
            }

            const addButton = createButton("dp-slot-add", "+", "add");
            addButton.setAttribute(
                "aria-label",
                t("addInSlot", { n: localizeDigits(index + 1) })
            );

            slot.appendChild(addButton);
        });

        els.emptyMessage.style.display = activities.length === 0 ? "block" : "none";

        renderStats(activities);
        updateCurrentActivity();
    }

    // Highlights the activity that is happening right now
    function updateCurrentActivity() {
        const isToday = selectedDate === getTodayKey();
        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();

        const currentIds = new Set(
            isToday
                ? getDayActivities(selectedDate)
                    .filter(item =>
                        nowMinutes >= timeToMinutes(item.start) &&
                        nowMinutes < timeToMinutes(item.end)
                    )
                    .map(item => item.id)
                : []
        );

        table.querySelectorAll(".dp-activity").forEach(card => {
            card.classList.toggle("is-current", currentIds.has(card.dataset.id));
        });
    }

    function renderAll() {
        renderDateInfo();
        renderTable();
    }


    // =====================================
    // 7. DATE NAVIGATION
    // =====================================

    function setSelectedDate(dateKey) {
        if (!parseDateKey(dateKey)) return;

        selectedDate = dateKey;
        renderAll();
    }

    els.prevDay.addEventListener("click", () => {
        setSelectedDate(shiftDateKey(selectedDate, -1));
    });

    els.nextDay.addEventListener("click", () => {
        setSelectedDate(shiftDateKey(selectedDate, 1));
    });

    els.todayBtn.addEventListener("click", () => {
        setSelectedDate(getTodayKey());
    });

    els.dateInput.addEventListener("change", () => {
        if (parseDateKey(els.dateInput.value)) {
            setSelectedDate(els.dateInput.value);
        } else {
            // Empty or invalid input: restore the current date
            els.dateInput.value = selectedDate;
        }
    });


    // =====================================
    // 8. DIALOG (ADD / EDIT)
    // =====================================

    function clearFormError() {
        els.formError.hidden = true;
        els.formError.textContent = "";

        [els.fieldStart, els.fieldEnd, els.fieldTitle, els.fieldDesc]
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

        (fields || []).forEach(field => field.classList.add("has-error"));

        if (fields && fields[0]) fields[0].focus();
    }

    function openDialog(activity) {
        clearFormError();
        els.form.reset();

        if (activity) {
            els.dialogTitle.textContent = t("dialogEditTitle");
            els.fieldId.value = activity.id;
            els.fieldStart.value = activity.start;
            els.fieldEnd.value = activity.end;
            els.fieldTitle.value = activity.title;
            els.fieldDesc.value = activity.desc;
        } else {
            els.dialogTitle.textContent = t("dialogAddTitle");
            els.fieldId.value = "";

            // Smart default: start where the previous activity ended
            const activities = getDayActivities(selectedDate);
            const last = activities[activities.length - 1];

            if (last) {
                const startMinutes = timeToMinutes(last.end);

                if (startMinutes < MINUTES_IN_DAY - 1) {
                    els.fieldStart.value = minutesToTime(startMinutes);
                    els.fieldEnd.value = minutesToTime(startMinutes + 60);
                }
            }
        }

        if (typeof els.dialog.showModal === "function") {
            els.dialog.showModal();
        } else {
            els.dialog.setAttribute("open", "");
        }

        els.fieldTitle.focus();
    }

    function closeDialog() {
        if (typeof els.dialog.close === "function") {
            els.dialog.close();
        } else {
            els.dialog.removeAttribute("open");
        }

        clearFormError();
    }

    // Validates the form. Returns null when valid, or { message, fields }.
    function validateForm(values) {
        if (!values.title) {
            return { message: t("errTitle"), fields: [els.fieldTitle] };
        }

        if (!isValidTime(values.start) || !isValidTime(values.end)) {
            const missing = [];

            if (!isValidTime(values.start)) missing.push(els.fieldStart);
            if (!isValidTime(values.end)) missing.push(els.fieldEnd);

            return { message: t("errTime"), fields: missing };
        }

        const startMinutes = timeToMinutes(values.start);
        const endMinutes = timeToMinutes(values.end);

        if (endMinutes <= startMinutes) {
            return {
                message: t("errEndAfterStart"),
                fields: [els.fieldEnd]
            };
        }

        const others = getDayActivities(selectedDate)
            .filter(item => item.id !== values.id);

        if (!values.id && others.length >= SLOT_COUNT) {
            return { message: t("errMax"), fields: [] };
        }

        const conflict = others.find(item =>
            startMinutes < timeToMinutes(item.end) &&
            timeToMinutes(item.start) < endMinutes
        );

        if (conflict) {
            return {
                message: t("errOverlap", {
                    title: conflict.title,
                    start: localizeDigits(conflict.start),
                    end: localizeDigits(conflict.end)
                }),
                fields: [els.fieldStart, els.fieldEnd]
            };
        }

        return null;
    }

    els.form.addEventListener("submit", event => {
        // Stop the native "dialog" method from closing before validation
        event.preventDefault();

        const values = {
            id: els.fieldId.value,
            start: els.fieldStart.value,
            end: els.fieldEnd.value,
            title: els.fieldTitle.value.trim(),
            desc: els.fieldDesc.value.trim()
        };

        const problem = validateForm(values);

        if (problem) {
            showFormError(problem.message, problem.fields);
            return;
        }

        const list = data[selectedDate] ? [...data[selectedDate]] : [];

        if (values.id) {
            const index = list.findIndex(item => item.id === values.id);

            if (index !== -1) {
                list[index] = { ...list[index], ...values };
            }
        } else {
            list.push({
                id: createId(),
                start: values.start,
                end: values.end,
                title: values.title,
                desc: values.desc
            });
        }

        data[selectedDate] = list;

        if (saveData()) {
            closeDialog();
            renderTable();
        }
    });

    [els.fieldStart, els.fieldEnd, els.fieldTitle, els.fieldDesc].forEach(field => {
        field.addEventListener("input", () => {
            if (!els.formError.hidden) clearFormError();
        });
    });

    els.closeBtn.addEventListener("click", closeDialog);
    els.cancelBtn.addEventListener("click", closeDialog);

    // Click on the dark backdrop closes the dialog
    els.dialog.addEventListener("click", event => {
        if (event.target === els.dialog) closeDialog();
    });

    els.dialog.addEventListener("close", clearFormError);


    // =====================================
    // 9. TABLE ACTIONS (ADD / EDIT / DELETE)
    // =====================================

    els.addBtn.addEventListener("click", () => {
        if (getDayActivities(selectedDate).length >= SLOT_COUNT) {
            alert(t("errMax"));
            return;
        }

        openDialog(null);
    });

    table.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === "add") {
            openDialog(null);
            return;
        }

        const activity = (data[selectedDate] || []).find(item => item.id === id);

        if (!activity) return;

        if (action === "edit") {
            openDialog(activity);
        }

        if (action === "delete") {
            if (!confirm(t("deleteConfirm"))) return;

            data[selectedDate] = data[selectedDate].filter(item => item.id !== id);

            if (data[selectedDate].length === 0) {
                delete data[selectedDate];
            }

            saveData();
            renderTable();
        }
    });


    // =====================================
    // 10. GLOBAL EVENTS
    // =====================================

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", () => {
        applyLanguage();
        renderAll();
    });

    // Data changed in another tab
    window.addEventListener("storage", event => {
        if (event.key === STORAGE_KEY) {
            data = loadData();
            renderTable();
        }
    });

    // Keep the "happening now" highlight up to date
    setInterval(updateCurrentActivity, 30000);


    // =====================================
    // 11. INITIAL RENDER
    // =====================================

    // script.js fires its language event before this file loads,
    // so the language is applied here once at start-up.
    applyLanguage();
    renderAll();

})();
