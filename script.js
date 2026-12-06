/* =========================================================
   Continuum Lab — interactions
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Header shadow ---------- */

  const header = document.querySelector("[data-header]");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile navigation ---------- */

  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    const label = navToggle.querySelector(".sr-only");
    if (label) label.textContent = "Open menu";
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      const label = navToggle.querySelector(".sr-only");
      if (label) label.textContent = open ? "Close menu" : "Open menu";
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeNav();
    });
  }

  /* ---------- Active nav link ---------- */

  const sectionIds = ["what", "consent", "know", "after", "pricing", "faq", "thinking"];
  const navLinks = new Map();
  sectionIds.forEach((id) => {
    const link = document.querySelector('.site-nav a[href="#' + id + '"]');
    if (link) navLinks.set(id, link);
  });

  let ticking = false;
  const updateActiveLink = () => {
    ticking = false;
    const marker = window.scrollY + 130;
    let current = null;

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section && section.offsetTop <= marker) current = id;
    });

    navLinks.forEach((link, id) => {
      link.classList.toggle("is-active", id === current);
    });
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveLink);
      }
    },
    { passive: true }
  );
  updateActiveLink();

  /* ---------- Answer demo ---------- */

  const DEMO = {
    keys: {
      answer: "\u201CI told you to remember your keys.\u201D",
      tag: "Recorded",
      tagClass: "tag--recorded",
      source: "Source: 1 voice note, last week",
      confidence: "Confidence: high for the words",
      can: "These words are in the archive. He said them.",
      cannot: "Why he said them, or what he meant by them."
    },
    proud: {
      answer: "\u201CYou know I am.\u201D",
      tag: "Generated",
      tagClass: "tag--generated",
      source: "Source: no direct source",
      confidence: "Confidence: low",
      can: "How the model completes his voice.",
      cannot:
        "Whether he was proud. There is no record of that sentence. It is a plausible continuation, not a memory."
    },
    house: {
      answer: "\u201CSell it. You\u2019ll be fine.\u201D",
      tag: "Inferred",
      tagClass: "tag--inferred",
      source: "Source: no source; pattern only",
      confidence: "Confidence: very low",
      can: "Nothing reliable about his judgment.",
      cannot:
        "What he would have advised. The model has no stake, no knowledge of the finances, and no future to care about."
    }
  };

  const demo = document.querySelector("[data-demo]");

  if (demo) {
    const tabs = Array.from(demo.querySelectorAll("[data-q]"));
    const panel = demo.querySelector("#panel-demo");
    const answerEl = demo.querySelector("[data-answer]");
    const tagEl = demo.querySelector("[data-tag]");
    const sourceEl = demo.querySelector("[data-source]");
    const confidenceEl = demo.querySelector("[data-confidence]");
    const canEl = demo.querySelector("[data-can]");
    const cannotEl = demo.querySelector("[data-cannot]");
    let activeIndex = 0;
    let switchTimer = null;

    const paint = (key, tab) => {
      const data = DEMO[key];
      if (!data) return;

      if (panel) panel.classList.add("is-switching");

      window.clearTimeout(switchTimer);
      switchTimer = window.setTimeout(() => {
        if (answerEl) answerEl.textContent = data.answer;
        if (tagEl) {
          tagEl.textContent = data.tag;
          tagEl.className = "tag " + data.tagClass;
        }
        if (sourceEl) sourceEl.textContent = data.source;
        if (confidenceEl) confidenceEl.textContent = data.confidence;
        if (canEl) canEl.textContent = data.can;
        if (cannotEl) cannotEl.textContent = data.cannot;
        if (panel && tab) panel.setAttribute("aria-labelledby", tab.id);
        if (panel) panel.classList.remove("is-switching");
      }, 160);
    };

    const select = (index, focus) => {
      const tab = tabs[index];
      if (!tab) return;
      activeIndex = index;

      tabs.forEach((item, i) => {
        const selected = i === index;
        item.setAttribute("aria-selected", String(selected));
        item.setAttribute("tabindex", selected ? "0" : "-1");
      });

      paint(tab.dataset.q, tab);
      if (focus) tab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => select(index, false));

      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          next = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          next = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = tabs.length - 1;
        }

        if (next !== null) {
          event.preventDefault();
          select(next, true);
        }
      });
    });

    if (tabs[activeIndex]) paint(tabs[activeIndex].dataset.q, tabs[activeIndex]);
  }

  /* ---------- Consent checklist ---------- */

  const checklist = document.querySelector("[data-checklist]");

  if (checklist) {
    const boxes = Array.from(checklist.querySelectorAll("[data-check]"));
    const button = checklist.querySelector("[data-check-button]");
    const result = checklist.querySelector("[data-check-result]");

    const evaluate = () => {
      if (!result) return;
      const allChecked = boxes.every((box) => box.checked);
      const consent = boxes[0] ? boxes[0].checked : false;

      result.classList.remove("is-pass", "is-fail");

      if (!consent) {
        result.textContent =
          "We would not build a conversational model. Without the person's own consent, we would offer a read-only memory archive instead.";
        result.classList.add("is-fail");
        return;
      }

      if (allChecked) {
        result.textContent =
          "We would consider this application. A person on our ethics team would still review it, and we might still decline.";
        result.classList.add("is-pass");
        return;
      }

      result.textContent =
        "We would need the remaining conditions before we could consider it. The person's consent is necessary, not sufficient.";
      result.classList.add("is-fail");
    };

    if (button) button.addEventListener("click", evaluate);

    boxes.forEach((box) => {
      box.addEventListener("change", () => {
        if (!result) return;
        if (result.classList.contains("is-pass") || result.classList.contains("is-fail")) {
          result.textContent = "Tick the conditions to see our answer.";
          result.classList.remove("is-pass", "is-fail");
        }
      });
    });
  }
})();
