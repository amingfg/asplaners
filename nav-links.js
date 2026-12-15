// =====================================
// A.S.Planer - Shared sidebar links (nav-links.js)
// -------------------------------------
// Makes sure every page's sidebar shows the seven new pages
// (Daily Planner, Weekly Review, Focus Timer, Class Timetable,
// Habit Calendar, Exam Countdown, Happy Birthday) in the same order, with
// Persian / English labels.
//
// - Missing links are added right after the "Calendar" link.
// - Links that already exist are left as they are.
// - Labels follow the planner language (window.plannerGetLanguage).
// - Independent file: own IIFE, no globals, no changes to script.js.
// =====================================

(() => {
    "use strict";

    const PAGES = [
        { href: "daily.html", icon: "🕒", key: "navDaily" },
        { href: "weekly.html", icon: "📈", key: "navWeekly" },
        { href: "pomodoro.html", icon: "⏲️", key: "navPomodoro" },
        { href: "timetable.html", icon: "🏫", key: "navTimetable" },
        { href: "habit-calendar.html", icon: "🗓️", key: "navHabitCalendar" },
        { href: "countdown.html", icon: "⏳", key: "navCountdown" },
        { href: "birthday.html", icon: "🎂", key: "navBirthday" }
    ];

    const dictionary = {
        fa: {
            navDaily: "برنامه‌ریز روزانه",
            navWeekly: "مرور هفتگی",
            navPomodoro: "تایمر تمرکز",
            navTimetable: "برنامه‌ی هفتگی درسی",
            navHabitCalendar: "تقویم عادت‌ها",
            navCountdown: "شمارش معکوس امتحان",
            navBirthday: "تولدت مبارک"
        },
        en: {
            navDaily: "Daily Planner",
            navWeekly: "Weekly Review",
            navPomodoro: "Focus Timer",
            navTimetable: "Class Timetable",
            navHabitCalendar: "Habit Calendar",
            navCountdown: "Exam Countdown",
            navBirthday: "Happy Birthday"
        }
    };

    const nav = document.getElementById("sidebar-nav") || document.querySelector(".sidebar nav");
    if (!nav) return;

    function getLanguage() {
        const lang = typeof window.plannerGetLanguage === "function"
            ? window.plannerGetLanguage()
            : localStorage.getItem("as-planer-language");

        return lang === "en" ? "en" : "fa";
    }

    function getFileName() {
        const name = window.location.pathname.split("/").pop();

        return name || "index.html";
    }

    function findLink(href) {
        return Array.from(nav.querySelectorAll("a")).find(link =>
            (link.getAttribute("href") || "").split("?")[0] === href
        );
    }

    // On small screens the opened menu is limited in height by style.css;
    // with the extra links it needs more room.
    function addMenuStyle() {
        if (document.getElementById("nav-links-style")) return;

        const style = document.createElement("style");

        style.id = "nav-links-style";
        style.textContent =
            ".sidebar-nav.open { max-height: 1400px; }" +
            ".sidebar { overflow-y: auto; }";

        document.head.appendChild(style);
    }

    function buildLink(page, template) {
        const link = document.createElement("a");

        link.href = page.href;
        link.className = template
            ? template.className.replace(/\bactive\b/g, "").trim()
            : "nav-link";

        const icon = document.createElement("span");
        icon.textContent = page.icon;

        const label = document.createElement("span");
        label.textContent = dictionary[getLanguage()][page.key];

        link.append(icon, label);

        return link;
    }

    function ensureLinks() {
        const calendarLink = findLink("calendar.html") || findLink("index.html");
        const template = calendarLink || nav.querySelector("a");
        const currentFile = getFileName();

        let previous = calendarLink;

        PAGES.forEach(page => {
            let link = findLink(page.href);

            if (!link) {
                link = buildLink(page, template);

                if (previous && previous.parentNode) {
                    previous.parentNode.insertBefore(link, previous.nextSibling);
                } else {
                    nav.prepend(link);
                }
            }

            // The label is translated by this file for every page
            const label = link.querySelector("span:last-child");

            if (label) {
                label.dataset.navI18n = page.key;
                label.textContent = dictionary[getLanguage()][page.key];
            }

            if (page.href === currentFile) {
                link.classList.add("active");
            }

            previous = link;
        });
    }

    function translateLabels() {
        nav.querySelectorAll("[data-nav-i18n]").forEach(label => {
            const text = dictionary[getLanguage()][label.dataset.navI18n];

            if (text) label.textContent = text;
        });
    }

    addMenuStyle();
    ensureLinks();

    // Language changed (fired by script.js / settings page)
    window.addEventListener("planner-language-changed", translateLabels);
})();
