// Keep the print kit accessible from the home screen across language changes and saved games.
(() => {
  const root = document.getElementById('root');
  function placeKitLink() {
    const menu = root.querySelector('[data-testid="screen-menu"] .menu-col');
    if (!menu) return;
    const zh = menu.closest('[lang]')?.lang.startsWith('zh');
    const href = zh ? './downloads/zh.html' : './downloads/';
    const label = zh ? '免费下载打印包与配方' : 'Free print kit & recipe';
    let link = menu.querySelector('.cq-print-link');
    if (!link) {
      link = document.createElement('a');
      link.className = 'cq-print-link';
      menu.append(link);
    }
    if (link.textContent !== label) link.textContent = label;
    link.href = href;
  }
  placeKitLink();
  new MutationObserver(placeKitLink).observe(root, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['lang']
  });
})();
