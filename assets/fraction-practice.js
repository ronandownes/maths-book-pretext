/* Enhance the book's ax = b rows. Keep the original questions and answer key
   available on paper or if anything prevents the controls from loading. */
(() => {
  "use strict";
  const exercise = document.getElementById("exercise-linear-exact-fractions");
  if (!exercise || exercise.classList.contains("fp-ready")) return;
  const lines = [...exercise.querySelectorAll(".displaymath")];
  const sources = [...document.querySelectorAll('meta[name="wc-fraction-row"]')];
  // The head preserves the source even if MathJax has already typeset the page.
  const groups = lines.map((line, i) => {
    const source = sources[i]?.content ?? line.textContent;
    return source.replace(/\\(?:begin|end)\{equation\*?\}/g, "").split(/\\qquad/).map(part => {
      const match = part.replace(/\s/g, "").match(/^([1-9]\d*)x=([1-9]\d*)$/);
      return match && {a: BigInt(match[1]), b: BigInt(match[2])};
    });
  });
  if (!groups.length || groups.some(row => row.length !== 3 || row.some(q => !q))) return;

  function el(name, cls, text) {
    const node = document.createElement(name);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(label, cls) {
    const node = el("button", cls, label);
    node.type = "button";
    return node;
  }
  function fraction(top, bottom) {
    const stack = el("span", "fp-stack");
    stack.setAttribute("role", "math");
    stack.setAttribute("aria-label", top + " over " + bottom);
    stack.append(el("span", "", top), el("span", "", bottom));
    return stack;
  }
  const help = el("div", "fp-help");
  help.id = "fp-help";
  help.append("Type 1/3 for ", fraction(1, 3), " or tap ", el("strong", "", "Keys"),
    ". Press Enter or tap Check.");
  const progress = el("div", "fp-progress");
  function updateProgress() {
    const correct = exercise.querySelectorAll(".fp-correct").length;
    const total = groups.flat().length;
    progress.textContent = correct === total ? "Well done! All " + total + " answers are correct." :
      correct + " of " + total + " correct";
  }

  function working(a, b) {
    const work = el("div", "fp-work");
    const division = el("div", "fp-step");
    division.append(fraction(a + "𝑥", a), " = ", fraction(b, a));
    const result = el("div", "fp-result");
    result.append("𝑥 = ", fraction(b, a));
    const check = el("div", "fp-step");
    check.append(a + " × ", fraction(b, a), " = " + b);
    work.append(el("div", "fp-cue", "Divide both sides by " + a + "."), division, result,
      el("div", "fp-cue", "Check"), check);
    return work;
  }

  let openPad;
  function card({a, b}, index) {
    const box = el("form", "fp-card");
    const problem = a + "𝑥 = " + b;
    const spoken = a + " x equals " + b;
    box.setAttribute("aria-label", "Question " + index + ". " + spoken);
    box.autocomplete = "off";
    // Keep the new controls visible between the book's fixed bars on a phone.
    const showCard = () => box.scrollIntoView({block: "nearest", behavior: "instant"});
    const question = el("div", "fp-equation", problem);
    const field = el("div", "fp-field");
    const input = el("input");
    input.type = "text";
    input.inputMode = "text"; // Numeric phone keyboards often omit the slash.
    input.enterKeyHint = "done";
    input.maxLength = 30;
    input.spellcheck = false;
    input.setAttribute("aria-label", "Value of x for " + spoken);
    input.setAttribute("aria-describedby", help.id + " fp-feedback-" + index);
    const keys = button("Keys", "fp-toggle");
    const pad = el("div", "fp-pad");
    pad.id = "fp-pad-" + index;
    pad.hidden = true;
    pad.setAttribute("role", "group");
    pad.setAttribute("aria-label", "Maths keys for " + spoken);
    keys.setAttribute("aria-controls", pad.id);
    keys.setAttribute("aria-expanded", "false");
    field.append(el("span", "fp-variable", "𝑥 ="), input, keys);
    const actions = el("div", "fp-actions");
    const preview = el("span", "fp-preview");
    preview.setAttribute("aria-hidden", "true");
    const check = button("Check", "fp-check");
    check.type = "submit";
    actions.append(preview, check);
    const feedback = el("div", "fp-feedback");
    feedback.id = "fp-feedback-" + index;
    feedback.setAttribute("role", "status");
    const reveal = button("Show working", "fp-reveal");
    const work = working(a, b);
    work.id = "fp-work-" + index;
    reveal.setAttribute("aria-controls", work.id);
    function showWork(show) {
      work.hidden = !show;
      reveal.setAttribute("aria-expanded", String(show));
      reveal.textContent = show ? "Hide working" : "Show working";
    }
    showWork(false);
    reveal.hidden = true;
    reveal.addEventListener("click", () => {
      showWork(work.hidden);
      showCard();
    });
    box.append(question, field, pad, actions, feedback, work, reveal);

    const normalise = () => input.value.trim().replace(/^x\s*=\s*/i, "")
      .replace(/−/g, "-").replace(/[÷∕⁄]/g, "/").replace(/\s*\/\s*/g, "/");
    function edit() {
      showWork(false);
      reveal.hidden = true;
      feedback.textContent = "";
      box.classList.remove("fp-correct");
      input.removeAttribute("aria-invalid");
      preview.replaceChildren();
      const parts = normalise().match(/^([+-]?\d+)\/([+-]?\d*)$/);
      if (parts) preview.append(fraction(parts[1], parts[2] || "□"));
      updateProgress();
    }
    input.addEventListener("input", edit);

    function closePad() {
      pad.hidden = true;
      keys.setAttribute("aria-expanded", "false");
      openPad = null;
    }
    keys.addEventListener("click", () => {
      if (!pad.hidden) return closePad();
      openPad?.();
      openPad = closePad;
      pad.hidden = false;
      keys.setAttribute("aria-expanded", "true");
      showCard();
    });
    // Let the form handle these keys without firing the book's knowl shortcuts.
    box.addEventListener("keyup", event => {
      if (event.key === "Enter" || event.key === "Escape") event.stopPropagation();
    });
    box.addEventListener("keydown", event => {
      if (event.key === "Enter") event.stopPropagation();
      if (event.key === "Escape" && !pad.hidden) {
        event.stopPropagation();
        closePad();
        keys.focus();
      }
    });
    for (const key of "123456789/0⌫") {
      const digit = button(key);
      if (key === "/") {
        digit.setAttribute("aria-label", "Fraction bar /");
        digit.title = "Fraction bar";
      }
      if (key === "⌫") digit.setAttribute("aria-label", "Backspace");
      digit.addEventListener("click", () => {
        let start = input.selectionStart;
        const end = input.selectionEnd;
        const erase = key === "⌫";
        if (erase && start === end) start = Math.max(0, start - 1);
        if (!erase && input.value.length - (end - start) >= input.maxLength) return;
        input.setRangeText(erase ? "" : key, start, end, "end");
        edit();
      });
      pad.append(digit);
    }

    box.addEventListener("submit", event => {
      event.preventDefault();
      const value = normalise();
      const pair = value.match(/^([+-]?\d+)\/([+-]?\d+)$/);
      const numeric = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(value);
      if (!pair && !numeric) {
        feedback.textContent = "Enter the top number, / and the bottom number.";
      } else if (pair && BigInt(pair[2]) === 0n) {
        feedback.textContent = "You cannot divide by zero. Check the bottom number.";
      } else {
        const top = pair && BigInt(pair[1]);
        const bottom = pair && BigInt(pair[2]);
        // Cross-multiplication keeps exact fractions exact, even for large inputs.
        const correct = pair && a * top === b * bottom;
        if (correct) {
          feedback.textContent = top === b && bottom === a
            ? "Correct. Well done!" : "Correct value. Can you simplify the fraction?";
          box.classList.add("fp-correct");
        } else if (!pair) {
          feedback.textContent = "Write the exact fraction using /.";
        } else if (b * top === a * bottom) {
          feedback.textContent = "Try swapping the top and bottom numbers.";
        } else {
          feedback.textContent = "Try again. What do you divide both sides by?";
        }
        reveal.hidden = false;
        if (!pad.hidden) closePad();
      }
      input.setAttribute("aria-invalid", String(!box.classList.contains("fp-correct")));
      updateProgress();
      showCard();
    });
    return box;
  }

  const rows = groups.map((group, i) => {
    const row = el("div", "fp-row");
    group.forEach((question, j) => row.append(card(question, i * 3 + j + 1)));
    return row;
  });
  exercise.querySelector(":scope > .heading").after(help);
  lines.forEach((line, i) => {
    line.classList.add("fp-original");
    line.after(rows[i]);
  });
  rows.at(-1).after(progress);
  exercise.classList.add("fp-ready");
  updateProgress();
})();
