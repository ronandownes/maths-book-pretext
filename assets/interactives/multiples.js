// The printed diagram stays visible until the app has drawn the counters.
// Keep the original with its alt text for offline reading and printing.
(() => {
  const visual = document.getElementById('groups-in-book');
  const link = document.querySelector('#multiples-activity a[href*="groups.html"]');
  if (!visual || !link) return;
  const src = new URL(link.href);
  src.searchParams.set('embed', '1');
  const frame = document.createElement('iframe');
  frame.title = 'Recognising Multiples. Change the groups, follow the example or try a quiz.';
  frame.setAttribute('width', '100%');
  frame.style.cssText = 'border:0;display:block;width:100%;height:0;visibility:hidden';
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== src.origin) return;
    if (event.data?.type !== 'wcm-groups-height') return;
    const h = event.data.height;
    if (!Number.isFinite(h) || h < 80 || h > 3000) return;
    frame.style.height = Math.ceil(h) + 2 + 'px';
    frame.style.visibility = 'visible';
    visual.classList.add('groups-ready');
  });
  frame.src = src.href;
  visual.append(frame);
})();
