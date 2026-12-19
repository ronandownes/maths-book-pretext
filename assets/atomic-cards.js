/* Ask for a numerical attempt before disclosing the worked solution.
   This is a formative learning prompt, not an examination-security mechanism. */
document.querySelectorAll('.atomic-practice').forEach(practice => {
  if (practice.dataset.initialized) return;
  practice.dataset.initialized = 'true';
  const cards = [...practice.querySelectorAll('.atomic-card[data-expected]')];
  const screenshot = practice.querySelector('.atomic-screenshot');
  const updateCompletion = () => {
    if (screenshot) screenshot.hidden = !cards.every(card => card.querySelector('details').open);
  };
  cards.forEach(card => {
    const details = card.querySelector('details');
    const summary = card.querySelector('summary');
    const input = card.querySelector('input');
    const feedback = card.querySelector('output');
    const value = () => input.value.trim().replace(/^x\s*=\s*/i, '').replace(/−/g, '-');
    const attempted = () => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value()) && Number.isFinite(Number(value()));
    const check = () => {
      const allowed = attempted();
      if (details.open && !allowed) details.open = false;
      card.classList.toggle('atomic-locked', !allowed);
      summary.setAttribute('aria-disabled', allowed ? 'false' : 'true');
      summary.title = allowed ? 'Show or hide solution' : 'Enter a number first';
      input.readOnly = details.open;
      const visible = details.open && allowed;
      feedback.hidden = !visible;
      if (visible) {
        const correct = Number(value()) === Number(card.dataset.expected);
        feedback.textContent = correct ? '✓' : '↻';
        feedback.setAttribute('aria-label', correct ? 'Correct' : 'Try again');
        feedback.classList.toggle('is-correct', correct);
      } else {
        feedback.textContent = '';
      }
      updateCompletion();
    };
    summary.addEventListener('click', event => {
      if (!attempted()) { event.preventDefault(); input.focus(); }
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && attempted()) {
        event.preventDefault();
        details.open = !details.open;
        check();
      }
    });
    details.addEventListener('toggle', check);
    input.addEventListener('input', check);
    check();
  });
});
