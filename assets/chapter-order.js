/* One set of chapter IDs; two ways of viewing them. The query parameter makes either view shareable. */
(() => {
  const groups = document.querySelectorAll('.school-years');
  const readMode = () => new URLSearchParams(location.search).get('order') === 'strand' ? 'strand' : 'time';
  function show(mode) {
    for (const group of groups) {
      group.querySelectorAll('.order-switch').forEach(item => item.hidden = false);
      group.querySelectorAll('[data-order-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.orderMode === mode)));
      group.querySelectorAll('[data-order-panel]').forEach(panel => panel.hidden = panel.dataset.orderPanel !== mode);
    }
  }
  for (const group of groups) {
    group.addEventListener('click', event => {
      const button = event.target.closest('button[data-order-mode]');
      if (!button) return;
      const mode = button.dataset.orderMode;
      const url = new URL(location.href);
      url.searchParams.set('order', mode);
      history.replaceState(null, '', url);
      show(mode);
    });
  }
  show(readMode());
  addEventListener('popstate', () => show(readMode()));
})();
