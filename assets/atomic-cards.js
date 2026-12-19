/* Optional answer checking: reveal feedback only after the learner opens a card.
   All mathematical content comes from the native exercise, not this script. */
document.querySelectorAll('.atomic-card[data-expected]').forEach(card => {
  const details = card.querySelector('details');
  const input = card.querySelector('input');
  const feedback = card.querySelector('output');
  const check = () => {
    const value = input.value.trim().replace(/^x\s*=\s*/i, '').replace(/−/g, '-');
    const visible = details.open && value !== '';
    feedback.hidden = !visible;
    if (!visible) { feedback.textContent = ''; return; }
    const correct = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) && Number(value) === Number(card.dataset.expected);
    feedback.textContent = correct ? '✓' : '↻';
    feedback.setAttribute('aria-label', correct ? 'Correct' : 'Try again');
    feedback.classList.toggle('is-correct', correct);
  };
  details.addEventListener('toggle', check);
  input.addEventListener('input', check);
});
