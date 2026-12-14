(() => {
  'use strict';

  const events = ['pointerdown', 'keydown', 'scroll'];
  let started = false;
  let fallback;

  function loadTagManager() {
    if (started) return;
    started = true;
    window.clearTimeout(fallback);
    for (const event of events) window.removeEventListener(event, loadTagManager);

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.fetchPriority = 'low';
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WPRBNP3T';
    document.head.append(script);
  }

  for (const event of events) window.addEventListener(event, loadTagManager, { passive: true });
  fallback = window.setTimeout(loadTagManager, 8000);
})();
