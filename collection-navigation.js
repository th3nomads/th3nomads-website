/* Selectable package categories; preserve old deep links and browser history. */
(function () {
  'use strict';
  const nav = document.querySelector('.collection-nav');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll('[data-collection-target]'));
  const panels = Array.from(document.querySelectorAll('[data-collection-panel]'));
  const valid = new Set(panels.map(panel => panel.id));
  const targetFromHash = hash => {
    const id = hash.replace(/^#/, '');
    if (valid.has(id)) return id;
    const legacy = links.find(link => link.id === id);
    return legacy ? legacy.dataset.collectionTarget : null;
  };
  function show(id) {
    if (!valid.has(id)) return;
    panels.forEach(panel => { panel.hidden = panel.id !== id; });
    links.forEach(link => {
      if (link.dataset.collectionTarget === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  show(targetFromHash(location.hash) || 'wedding-collections');
  nav.addEventListener('click', event => {
    const link = event.target.closest('[data-collection-target]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation(); // Existing site anchor behavior must not replace this category selection.
    const id = link.dataset.collectionTarget;
    show(id);
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  });
  function restore() { show(targetFromHash(location.hash) || 'wedding-collections'); }
  window.addEventListener('hashchange', restore);
  window.addEventListener('popstate', restore);
})();
