document.querySelectorAll('[data-tabs]').forEach(group => {
  const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
  const selectTab = selected => {
    tabs.forEach(tab => {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  });
});

document.querySelectorAll('.copy-code').forEach(button => {
  button.addEventListener('click', async () => {
    const text = button.closest('.code-block').querySelector('pre code').textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      document.getElementById('copy-status').textContent = 'Command copied to clipboard.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(button.closest('.code-block').querySelector('pre code'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      button.textContent = 'Select & copy';
      document.getElementById('copy-status').textContent = 'Command selected. Use your keyboard to copy.';
    }
    setTimeout(() => {button.textContent = 'Copy';}, 2000);
  });
});

const dialog = document.getElementById('figure-dialog');
const dialogImage = document.getElementById('dialog-image');
document.querySelectorAll('.figure-zoom').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    dialogImage.src = image.src;
    dialogImage.alt = image.alt;
    document.getElementById('dialog-caption').textContent = image.alt;
    dialog.showModal();
  });
});
document.getElementById('close-figure').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});

/* Keep published pages current without reusing a cached HTML URL. */
(() => {
  let checking = false;
  let navigating = false;
  async function checkPublishedVersion() {
    if (checking || navigating || document.visibilityState === 'hidden') return;
    checking = true;
    try {
      const endpoint = new URL('version.json', document.baseURI);
      endpoint.searchParams.set('_check', String(Date.now()));
      const response = await fetch(endpoint.href, {cache: 'no-store'});
      if (!response.ok) return;
      const release = await response.json();
      const current = document.querySelector('meta[name="app-version"]')?.content;
      if (typeof release.version !== 'string' || !release.version || release.version === current) return;
      const target = new URL(window.location.href);
      target.searchParams.set('v', release.version);
      if (target.href === window.location.href) return;
      navigating = true;
      window.location.replace(target.href);
    } catch {
      // Keep the current page usable when offline or during a deployment.
    } finally {
      checking = false;
    }
  }
  checkPublishedVersion();
  window.addEventListener('pageshow', checkPublishedVersion);
  window.addEventListener('focus', checkPublishedVersion);
  document.addEventListener('visibilitychange', checkPublishedVersion);
  window.setInterval(checkPublishedVersion, 60000);
})();
