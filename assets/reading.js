(() => {
  "use strict";

  // Shared by the lessons and the TY slide controls. PreTeXt renders the
  // default text and all maths, images and links before this script runs.
  function readingControls() {
    const page = document.querySelector("#ptx-content > section");
    const variants = [...document.querySelectorAll("#ptx-content .ty-wording")];
    const segments = [...document.querySelectorAll("#ptx-content .reading-text")].map(node =>
      ({node, everyday: node.textContent}));
    if (!page || !(variants.length || segments.length) || page.querySelector(".ty-reader")) return;
    // Preserve the saved keys. The middle setting uses the book’s own text.
    const choices = {plain: "Everyday", everyday: "Classroom", formal: "Formal"};
    const key = "first-steps.wording";
    let level = "everyday";
    try {
      const saved = localStorage.getItem(key) ?? localStorage.getItem("first-steps.ty.wording");
      if (Object.hasOwn(choices, saved)) level = saved;
    } catch { /* Private browsing can disable storage. */ }

    const passages = variants.map(alt => {
      const original = document.createElement("span");
      original.className = "ty-original";
      const para = alt.parentElement;
      const label = para.querySelector(":scope > .alert");
      // Leave the project labels and the native permalink in both versions.
      const range = document.createRange();
      if (label) range.setStartAfter(label);
      else range.setStart(para, 0);
      range.setEndBefore(alt);
      original.append(range.extractContents());
      alt.before(original);
      return {alt, original, label};
    });
    const panel = document.createElement("div");
    panel.className = "ty-reader";
    const controls = [];
    function apply(value) {
      level = value;
      for (const {node, everyday} of segments) {
        node.textContent = level === "everyday" ? everyday : node.dataset[level];
      }
      for (const {alt, original, label} of passages) {
        original.hidden = level !== "everyday";
        alt.hidden = !original.hidden;
        alt.textContent = alt.hidden ? "" : (label ? " " : "") + alt.dataset[level];
      }
      for (const button of controls)
        button.setAttribute("aria-pressed", String(button.value === level));
    }
    function choose(value) {
      if (value === level) return;
      // Changing earlier paragraphs should not move the passage being read.
      const slide = document.querySelector(".ty-display-dialog[open] .subsection");
      const edge = panel.getBoundingClientRect().bottom + 8;
      const targets = segments.length ? ".para, figure, .heading, .tabular-box" : ":scope > .subsection, .activity > .task";
      const anchor = slide ? null : [...page.querySelectorAll(targets)]
        .find(node => node.getBoundingClientRect().bottom > edge);
      const top = anchor?.getBoundingClientRect().top;
      apply(value);
      if (anchor && top < window.innerHeight)
        window.scrollBy({top: anchor.getBoundingClientRect().top - top, behavior: "instant"});
      try { localStorage.setItem(key, level); } catch { /* The controls still work. */ }
    }
    function makeGroup() {
      const group = document.createElement("div");
      group.className = "ty-options";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Change the wording");
      for (const [value, name] of Object.entries(choices)) {
        const button = document.createElement("button");
        button.type = "button";
        button.value = value;
        button.textContent = name;
        button.setAttribute("aria-pressed", String(value === level));
        button.addEventListener("click", () => choose(value));
        controls.push(button);
        group.append(button);
      }
      return group;
    }
    const title = document.createElement("span");
    title.textContent = segments.length ? "Wording" : "Change the wording";
    panel.append(title);
    if (segments.length) panel.classList.add("lesson-reader");
    panel.addEventListener("keyup", event => {
      if (event.key === "Enter" || event.key === "Escape") event.stopPropagation();
    }, true);
    panel.append(makeGroup());
    page.querySelector(":scope > .heading").after(panel);
    page.classList.add("ty-reading-page");
    const bar = document.getElementById("ptx-navbar");
    const offsets = () => {
      const fixed = bar && (getComputedStyle(bar).position === "sticky" ||
        (getComputedStyle(bar).position === "fixed" && getComputedStyle(bar).top === "0px"));
      const height = fixed ? bar.offsetHeight : 0;
      page.style.setProperty("--ty-nav", height + "px");
      page.style.setProperty("--ty-reader", panel.offsetHeight + "px");
    };
    offsets();
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(offsets);
      observer.observe(panel);
      if (bar) observer.observe(bar);
    }
    if (page.id === "part-ty") {
      const hint = document.createElement("p");
      hint.className = "ty-hint";
      hint.textContent = "Try all three. The wording changes. We’re all working on the same maths.";
      panel.after(hint);
    }
    apply(level);
    return makeGroup;
  }

  // Deferred script. The TY presentation can add a second, synchronised group.
  window.firstStepsReadingGroup = readingControls();
})();
