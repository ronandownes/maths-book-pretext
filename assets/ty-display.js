/* Classroom displays reuse native PreTeXt content and its already-rendered maths. */
(() => {
  "use strict";

  // PreTeXt renders the everyday version. Keep its maths and links intact when
  // switching text, even when a slide moves into the presentation dialog.
  function readingControls() {
    const page = document.querySelector("#ptx-content > section");
    const variants = [...document.querySelectorAll("#ptx-content .ty-wording")];
    if (!page || !variants.length || page.querySelector(".ty-reader")) return;
    const choices = {plain: "Simpler", everyday: "Everyday", formal: "More formal"};
    const key = "first-steps.ty.wording";
    let level = "everyday";
    try {
      const saved = localStorage.getItem(key);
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
      const anchor = slide ? null : [...page.querySelectorAll(":scope > .subsection, .activity > .task")]
        .find(node => node.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom + 10);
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
    panel.innerHTML = "<span>Change the wording</span>";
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

  function install() {
    const makeGroup = readingControls();
    // Enter and Escape on TY controls belong to the reader. PreTeXt also
    // listens for these keys to restore focus in its own expandable panels.
    document.addEventListener("keyup", event => {
      if ((event.key === "Escape" || event.key === "Enter") &&
          event.target.closest(".ty-reader, .ty-display-dialog, .ty-project-launch, .ty-display-launch"))
        event.stopPropagation();
    }, true);
    const settings = [
      {id: "ty-news-story", label: "slide"},
      {id: "ty-number-theory-projects", label: "project"}
    ];
    for (const setting of settings) {
      const section = document.getElementById(setting.id);
      if (!section || section.dataset.tyDisplayReady) continue;
      const slides = [...section.querySelectorAll(":scope > .subsection")];
      if (!slides.length || typeof HTMLDialogElement === "undefined") continue;
      section.dataset.tyDisplayReady = "true";
      const isStory = setting.id === "ty-news-story";
      if (isStory) {
        section.classList.add("ty-story-page");
        slides.forEach(slide => {
          const title = slide.querySelector(":scope > .heading .title").textContent.trim();
          for (const preview of slide.querySelectorAll(".video-box > div[onclick]")) {
            preview.setAttribute("role", "button");
            preview.setAttribute("aria-label", "Show video player for " + title);
            preview.addEventListener("click", () => slide.querySelector("iframe.video")?.focus());
            preview.tabIndex = 0;
            preview.addEventListener("keydown", event => {
              if (event.key === "Enter" || event.key === " ") { event.preventDefault(); preview.click(); }
            });
          }
          for (const frame of slide.querySelectorAll("iframe.video")) frame.title = title;
          for (const paragraph of slide.querySelectorAll(":scope > .para")) {
            if (/^(Source|Sources|History|Results|Context|Background|Read further):/.test(paragraph.textContent.trim())) {
              paragraph.classList.add("ty-story-source");
            }
            if (paragraph.querySelector('a[href*="youtube.com/watch"]')) paragraph.classList.add("ty-story-video-link");
          }
        });
      }
      const titles = slides.map(slide =>
        (slide.querySelector(":scope > .heading .title") || slide.querySelector(":scope > .heading"))
          .textContent.trim());

      const toolbar = document.createElement("div");
      toolbar.className = "ty-display-toolbar";
      const launch = document.createElement("button");
      launch.type = "button";
      launch.className = "ty-display-launch";
      launch.textContent = isStory ? "Start slides" : "Show projects";
      launch.setAttribute("aria-haspopup", "dialog");
      toolbar.append(launch);
      if (isStory) {
        const links = document.createElement("nav");
        links.setAttribute("aria-label", "Go straight to a story");
        for (const [id, label] of [["tao", "Terence Tao"], ["tsimerman", "Jacob Tsimerman"],
                                   ["erdos", "Four dots"], ["video-choices", "Videos"]]) {
          const a = document.createElement("a");
          a.href = "#ty-news-" + id;
          a.textContent = label;
          links.append(a);
        }
        toolbar.append(links);
      }
      const home = document.createElement("a");
      home.href = "part-ty.html";
      home.textContent = "How we do TY Maths";
      const goals = section.querySelector(":scope > .objectives");
      const more = document.createElement("div");
      more.className = "ty-more";
      if (goals) {
        const details = document.createElement("details");
        details.innerHTML = "<summary>Learning intentions</summary>";
        details.append(goals);
        more.append(details);
      }
      more.append(home);
      const intro = section.querySelector(":scope > .introduction");
      if (isStory) intro.after(toolbar, more);
      else intro.before(toolbar, more);

      const dialog = document.createElement("dialog");
      dialog.className = "ty-display-dialog";
      if (isStory) dialog.classList.add("ty-story-dialog");
      dialog.setAttribute("aria-labelledby", `${setting.id}-display-title`);
      dialog.innerHTML = `
        <header class="ty-display-header">
          <div><p class="ty-display-kicker"></p><p class="ty-display-counter" aria-live="polite"></p></div>
          <div class="ty-display-tools">
            <button type="button" class="ty-display-smaller" aria-label="Make display text smaller">A−</button>
            <button type="button" class="ty-display-larger" aria-label="Make display text larger">A+</button>
            <button type="button" class="ty-display-fullscreen">Full screen</button>
            <button type="button" class="ty-display-close">Close ×</button>
          </div>
        </header>
        <nav class="ty-display-chooser"><label>Choose a <span></span> <select></select></label></nav>
        <section class="ty-display-scroll" tabindex="0">
          <h2 id="${setting.id}-display-title"></h2>
          <div class="ty-display-content"></div>
        </section>
        <footer class="ty-display-footer">
          <button type="button" class="ty-display-previous">← Previous</button>
          <p>Test · explain · check</p>
          <button type="button" class="ty-display-next">Next →</button>
        </footer>`;
      document.body.append(dialog);
      dialog.querySelector(".ty-display-kicker").textContent = section.querySelector(":scope > .heading .title").textContent;
      if (makeGroup) dialog.querySelector(".ty-display-chooser").append(makeGroup());
      dialog.querySelector(".ty-display-chooser span").textContent = setting.label;
      const chooser = dialog.querySelector("select");
      titles.forEach((title, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `${index + 1}. ${title}`;
        chooser.append(option);
      });
      const counter = dialog.querySelector(".ty-display-counter");
      const heading = dialog.querySelector("h2");
      const viewport = dialog.querySelector(".ty-display-scroll");
      const content = dialog.querySelector(".ty-display-content");
      chooser.setAttribute("aria-label", "Choose a " + setting.label);
      const previous = dialog.querySelector(".ty-display-previous");
      const next = dialog.querySelector(".ty-display-next");
      const fullscreen = dialog.querySelector(".ty-display-fullscreen");
      let position = 0;
      let active = null;
      let placeholder = null;
      let returnFocus = launch;
      let scale = 1;

      function restore() {
        if (active && placeholder?.parentNode) placeholder.replaceWith(active);
        active = null;
        placeholder = null;
      }
      function render(index) {
        restore();
        position = Math.max(0, Math.min(slides.length - 1, index));
        active = slides[position];
        placeholder = document.createComment("TY display: original content returns here");
        active.replaceWith(placeholder);
        content.replaceChildren(active);
        heading.textContent = `${position + 1}. ${titles[position]}`;
        counter.textContent = `${isStory ? "Slide" : "Project"} ${position + 1} of ${slides.length}`;
        chooser.value = String(position);
        previous.disabled = position === 0;
        next.disabled = position === slides.length - 1;
        viewport.scrollTop = 0;
      }
      function open(index, origin) {
        returnFocus = origin;
        render(index);
        dialog.showModal();
        viewport.focus();
      }
      function changeScale(delta) {
        scale = Math.max(0.8, Math.min(1.5, Math.round((scale + delta) * 10) / 10));
        dialog.style.setProperty("--ty-display-scale", String(scale));
      }
      launch.addEventListener("click", () => open(0, launch));
      slides.forEach((slide, index) => {
        if (!index) return; // The main launch button is immediately above this slide.
        const button = document.createElement("button");
        button.type = "button";
        button.className = "ty-project-launch";
        button.setAttribute("aria-haspopup", "dialog");
        button.textContent = `Show ${setting.label} ${index + 1}`;
        slide.querySelector(":scope > .heading").after(button);
        button.addEventListener("click", () => open(index, button));
      });
      previous.addEventListener("click", () => render(position - 1));
      next.addEventListener("click", () => render(position + 1));
      chooser.addEventListener("change", () => render(Number(chooser.value)));
      dialog.querySelector(".ty-display-close").addEventListener("click", () => dialog.close());
      dialog.querySelector(".ty-display-smaller").addEventListener("click", () => changeScale(-0.1));
      dialog.querySelector(".ty-display-larger").addEventListener("click", () => changeScale(0.1));
      function updateFullscreenLabel() {
        const expanded = document.fullscreenElement === dialog || dialog.classList.contains("ty-display-expanded");
        fullscreen.textContent = expanded ? "Restore view" : "Full screen";
        fullscreen.setAttribute("aria-pressed", String(expanded));
      }
      fullscreen.addEventListener("click", async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else if (dialog.classList.contains("ty-display-expanded")) dialog.classList.remove("ty-display-expanded");
          else if (document.fullscreenEnabled) await dialog.requestFullscreen();
          else dialog.classList.add("ty-display-expanded");
        } catch (_) { dialog.classList.add("ty-display-expanded"); }
        updateFullscreenLabel();
      });
      document.addEventListener("fullscreenchange", updateFullscreenLabel);
      dialog.addEventListener("close", () => {
        restore();
        dialog.classList.remove("ty-display-expanded");
        if (document.fullscreenElement === dialog) document.exitFullscreen().catch(() => {});
        updateFullscreenLabel();
        returnFocus.focus();
      });
      dialog.addEventListener("keydown", event => {
        // Keep the textbook’s own navigation and knowl shortcuts out of the dialog.
        event.stopPropagation();
        if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("select,input,textarea")) return;
        if (event.key === "ArrowRight") { event.preventDefault(); render(position + 1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); render(position - 1); }
        if (event.key === "Home") { event.preventDefault(); render(0); }
        if (event.key === "End") { event.preventDefault(); render(slides.length - 1); }
      });
      window.addEventListener("beforeprint", () => {
        if (dialog.open) { restore(); dialog.close(); }
        const goalsDetails = more.querySelector("details");
        if (goalsDetails && !goalsDetails.open) {
          goalsDetails.open = true;
          window.addEventListener("afterprint", () => { goalsDetails.open = false; }, {once: true});
        }
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, {once: true});
  else install();
})();
