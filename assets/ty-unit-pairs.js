/* Keep the static PreTeXt diagram for print and readers without scripting. */
(() => {
  "use strict";

  function install() {
    const figure = document.getElementById("ty-news-figure-unit-pairs");
    const image = figure?.querySelector(":scope > .image-box");
    if (!image || figure.querySelector(".ty-unit-pairs")) return;

    const lab = document.createElement("div");
    lab.className = "ty-unit-pairs";
    lab.innerHTML = `
      <div class="ty-pair-total" role="status" aria-atomic="true"></div>
      <svg viewBox="0 0 344 216" role="img" text-anchor="middle" fill="#222b42">
        <polygon fill="#eef5fb" stroke="#146f9a" stroke-width="4"/>
        <path class="ty-angle" stroke="#51458c" stroke-width="2" fill="none"/>
        <g stroke="#758197" stroke-width="2" stroke-dasharray="5 5">
          <line/><line/>
        </g>
        <g class="ty-vertices" font-size="19" font-weight="700">
          <g><circle r="5"/><text x="-15" y="12">A</text></g>
          <g><circle r="5"/><text x="15" y="12">B</text></g>
          <g><circle r="5"/><text x="15" y="-3">C</text></g>
          <g><circle r="5"/><text x="-15" y="-3">D</text></g>
        </g>
        <g class="ty-side-lengths" font-size="18" font-weight="600" fill="#146f9a">
          <text>1</text><text>1</text><text>1</text><text>1</text>
        </g>
      </svg>
      <div class="ty-distances"><span></span><span></span></div>
      <label for="ty-angle-a">Angle A <span></span></label>
      <div class="ty-angle-controls">
        <button type="button" value="60" aria-label="Set angle A to 60°">60°</button>
        <input type="range" min="60" max="90" step="1" value="90" id="ty-angle-a">
        <button type="button" value="90" aria-label="Set angle A to 90°">90°</button>
      </div>`;

    const svg = lab.querySelector("svg");
    const slider = lab.querySelector("input");
    const total = lab.querySelector(".ty-pair-total");
    const vertices = svg.querySelectorAll(".ty-vertices g");
    const sides = svg.querySelectorAll(".ty-side-lengths text");
    const diagonals = svg.querySelectorAll("line");
    const [ac, bd] = lab.querySelectorAll(".ty-distances span");

    function update() {
      const degrees = slider.valueAsNumber;
      const angle = degrees * Math.PI / 180;
      const dx = 152 * Math.cos(angle), dy = 152 * Math.sin(angle);
      const left = (344 - 152 - dx) / 2;
      const points = [
        [left, 183], [left + 152, 183],
        [left + 152 + dx, 183 - dy], [left + dx, 183 - dy]
      ];
      svg.querySelector("polygon").setAttribute("points", points.join(" "));
      points.forEach(([x, y], i) => {
        vertices[i].setAttribute("transform", `translate(${x} ${y})`);
        const [u, v] = points[(i + 1) % 4];
        // Offset the side label along the outward normal.
        sides[i].setAttribute("x", (x + u) / 2 + (y - v) / 10);
        sides[i].setAttribute("y", (y + v) / 2 + (u - x) / 10 + 6);
      });
      svg.querySelector(".ty-angle").setAttribute("d", degrees === 90
        ? `M${left + 17} 183v-17h-17`
        : `M${left + 23} 183a23 23 0 0 0 ${23 * (Math.cos(angle) - 1)} ${-23 * Math.sin(angle)}`);
      diagonals.forEach((line, i) => {
        line.setAttribute("x1", points[i][0]);
        line.setAttribute("y1", points[i][1]);
        line.setAttribute("x2", points[i + 2][0]);
        line.setAttribute("y2", points[i + 2][1]);
      });

      // On [60°, 90°], BD = 2 sin(A/2) is exactly 1 only at 60°.
      // Never use rounded measurements to decide which pairs count.
      const match = degrees === 60;
      lab.classList.toggle("ty-five", match);
      ac.textContent = "AC ≈ " + (2 * Math.cos(angle / 2)).toFixed(3);
      bd.textContent = match ? "BD = 1" : "BD ≈ " + (2 * Math.sin(angle / 2)).toFixed(3);
      lab.querySelector("label span").textContent = degrees + "°";
      slider.setAttribute("aria-valuetext", degrees + " degrees");
      svg.setAttribute("aria-label", `ABCD has four sides of length one. Angle A is ${degrees} degrees. ` +
        (match ? "Diagonal BD is also one unit long. AC is longer." : "Both diagonals are longer than one unit."));
      const result = (match ? "5" : "4") + " pairs one unit apart";
      if (total.textContent !== result) total.textContent = result;
    }

    slider.addEventListener("input", update);
    for (const button of lab.querySelectorAll("button")) {
      button.addEventListener("click", () => {
        slider.value = button.value;
        update();
      });
    }
    update();
    image.after(lab);
    figure.classList.add("ty-unit-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, {once: true});
  else install();
})();
