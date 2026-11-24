/*
 * IndiaFirst Life header.
 * All copy, links and images come from the nav fragment (nav.plain.html); this file only
 * builds layout chrome, controls (buttons, search form) and behaviour around it.
 *
 * Fragment sections (top-level <div>s, in order):
 *   1. brand   – logo link
 *   2. tools   – utility list: icon-only items (toggle the panel section whose <h2> equals the
 *                icon alt), <strong> link = primary CTA, link = secondary CTA,
 *                text + nested list = dropdown
 *   3. nav     – main menu list (+ trailing paragraphs = right-aligned CTAs)
 *   4+. panels – sections starting with an <h2>, opened by the matching tools icon
 *   last section whose <h2> matches no tools icon = mobile menu chrome (title + CTA paragraph);
 *        below the desktop breakpoint the menu icon opens a full-screen menu built from section 3
 */

// mobile-first: the desktop header (two rows + click-to-open megamenus) starts at 1200px
const isDesktop = window.matchMedia('(width >= 1200px)');

let idCounter = 0;

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter((c) => c !== null && c !== undefined).forEach((c) => node.append(c));
  return node;
}

function uid(prefix) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function slug(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function fetchNav() {
  // metadata-independent: local preview (/content) first, then the EDS / DA site path
  let resp = await fetch('/content/indiafirstlife/nav.plain.html');
  if (!resp.ok) resp = await fetch('/indiafirstlife/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // images are referenced relative to the fragment: resolve them against its URL
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).pathname);
    img.loading = 'lazy';
  });
  // links authored as "#" are non-navigating labels (the source renders <a> without href)
  doc.querySelectorAll('a[href="#"]').forEach((a) => a.removeAttribute('href'));
  return doc.body;
}

/** direct text of a node, ignoring nested lists / images */
function ownText(node) {
  return [...node.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function childList(li) {
  return li.querySelector(':scope > ul');
}

function firstLink(li) {
  return li.querySelector(':scope > a, :scope > strong > a');
}

/** list item that only holds links (optionally wrapped in <strong>) */
function isLinkRow(li) {
  const clone = li.cloneNode(true);
  clone.querySelectorAll('a, strong').forEach((n) => n.remove());
  return clone.textContent.trim() === '' && li.querySelector('a, strong');
}

/** <strong><a> -> primary button, <a> -> outline button */
function buildButtons(li, className) {
  const row = el('div', className);
  [...li.children].forEach((child) => {
    const primary = child.tagName === 'STRONG';
    const link = child.tagName === 'A' ? child : child.querySelector('a');
    const btn = link || el('span', null, child.textContent.trim());
    btn.classList.add('nav-btn', primary ? 'nav-btn-primary' : 'nav-btn-outline');
    row.append(btn);
  });
  return row;
}

/* ------------------------------------------------------------------ cards */

/**
 * Detail card for a menu item (nested list under the item):
 *   first entry   – image(s) + title
 *   <em> entry    – description (promo card)
 *   link-only row – buttons
 *   text + link   – download row
 *   anything else – tick bullet (product card)
 */
function buildCard(list) {
  const entries = [...list.children];
  const head = entries.shift();
  const isPromo = entries.some((li) => li.firstElementChild?.tagName === 'EM' && ownText(li) === '');
  const card = el('div', `nav-card ${isPromo ? 'nav-card-promo' : 'nav-card-product'}`);
  const imgs = [...head.querySelectorAll('img')];
  const title = el('p', 'nav-card-title', ownText(head));

  if (isPromo) {
    card.append(el('div', 'nav-card-image', ...imgs));
  } else {
    const [logo, ...rest] = imgs;
    if (logo) logo.classList.add('nav-card-logo');
    card.append(el('div', 'nav-card-head', logo, el('div', 'nav-card-heading', ...rest, title)));
  }
  const body = isPromo ? el('div', 'nav-card-body', title) : card;
  if (isPromo) card.append(body);

  const bullets = el('ul', 'nav-card-bullets');
  entries.forEach((li) => {
    if (li.firstElementChild?.tagName === 'EM' && ownText(li) === '') {
      body.append(el('p', 'nav-card-text', li.firstElementChild.textContent.trim()));
    } else if (isLinkRow(li)) {
      body.append(buildButtons(li, 'nav-card-buttons'));
    } else if (li.querySelector('a')) {
      const link = li.querySelector('a');
      link.classList.add('nav-card-download-link');
      body.append(el('p', 'nav-card-download', el('span', null, ownText(li)), link));
    } else {
      bullets.append(el('li', null, li.textContent.trim()));
    }
  });
  if (bullets.children.length) (card.querySelector('.nav-card-head') || body.firstChild).after(bullets);
  return card;
}

/* ------------------------------------------------------------------ megamenu */

/**
 * Item list (column 2). An entry without a link is a "+N more" expander: the entries after it
 * stay hidden until it is clicked. Item cards are moved to the detail column.
 */
function buildItemList(list, detail) {
  const ul = el('ul', 'nav-mega-items');
  [...list.children].forEach((li) => {
    const link = firstLink(li);
    const item = el('li', 'nav-mega-item');
    if (!link) {
      item.className = 'nav-mega-more';
      const btn = el('button', null, li.textContent.trim());
      btn.type = 'button';
      item.append(btn);
      ul.append(item);
      return;
    }
    // <strong> link = orange call-to-action closing the list (no hover / card behaviour)
    if (link.parentElement.tagName === 'STRONG') item.className = 'nav-mega-cta';
    link.classList.add('nav-mega-link');
    const label = el('span', 'nav-mega-label', link.textContent.trim());
    link.textContent = '';
    link.append(label);
    const badge = li.querySelector(':scope > em');
    if (badge) link.append(' ', el('span', 'nav-badge', badge.textContent.trim()));
    item.append(link);
    const cardList = childList(li);
    if (cardList && detail) {
      const card = buildCard(cardList);
      card.id = uid('nav-card');
      item.dataset.card = card.id;
      detail.append(card);
    }
    ul.append(item);
  });
  return ul;
}

function collapseMore(list) {
  let hidden = false;
  [...list.children].forEach((li) => {
    if (li.classList.contains('nav-mega-more')) {
      li.hidden = false;
      hidden = true;
    } else {
      li.hidden = hidden;
    }
  });
}

function activateItem(panel, item) {
  const list = item.closest('.nav-mega-items');
  list.querySelectorAll('.nav-mega-item.is-active').forEach((i) => i.classList.remove('is-active'));
  if (item.classList.contains('nav-mega-item')) item.classList.add('is-active');
  const detail = panel.querySelector('.nav-mega-detail');
  if (!detail) return;
  const cardId = item.dataset.card;
  detail.querySelectorAll('.nav-card').forEach((c) => { c.hidden = c.id !== cardId; });
  panel.classList.toggle('has-detail', !!cardId);
}

function activateCategory(panel, cat) {
  panel.querySelectorAll('.nav-mega-cat').forEach((c) => c.classList.toggle('is-active', c === cat));
  panel.querySelectorAll('.nav-mega-col-items > .nav-mega-items').forEach((list) => {
    const show = list.id === cat.dataset.list;
    list.hidden = !show;
    if (show) {
      collapseMore(list);
      const first = list.querySelector('.nav-mega-item');
      if (first) activateItem(panel, first);
      else panel.classList.remove('has-detail');
    }
  });
}

function bindPanelHover(panel) {
  panel.addEventListener('mouseover', (e) => {
    const cat = e.target.closest('.nav-mega-cat');
    if (cat && !cat.classList.contains('is-active')) activateCategory(panel, cat);
    const item = e.target.closest('.nav-mega-item');
    if (item && !item.classList.contains('is-active')) activateItem(panel, item);
  });
  panel.addEventListener('click', (e) => {
    const more = e.target.closest('.nav-mega-more');
    if (!more) return;
    e.stopPropagation();
    const list = more.closest('.nav-mega-items');
    more.hidden = true;
    [...list.children].forEach((li) => { if (li !== more) li.hidden = false; });
  });
}

/**
 * Panel for a top-level item.
 * - nested list whose entries have their own lists -> categories | items | detail card
 * - flat list -> simple dropdown
 */
function buildPanel(source) {
  // a single (label-only) category is shown as a plain dropdown on desktop
  const only = source.children.length === 1 ? childList(source.firstElementChild) : null;
  const list = only || source;
  const entries = [...list.children];
  const isMega = entries.some((li) => childList(li));
  const panel = el('div', `nav-megamenu ${isMega ? 'nav-megamenu-columns' : 'nav-megamenu-list'}`);
  panel.id = uid('nav-panel');
  const inner = el('div', 'nav-mega-inner');
  panel.append(inner);

  if (!isMega) {
    const colItems = el('div', 'nav-mega-col nav-mega-col-items', buildItemList(list, null));
    inner.append(colItems);
    const items = colItems.querySelector('.nav-mega-items');
    items.id = uid('nav-list');
    bindPanelHover(panel);
    return panel;
  }

  const hasCards = entries.some((li) => childList(li)?.querySelector(':scope > li > ul'));
  const cats = el('ul', 'nav-mega-cats');
  const colItems = el('div', 'nav-mega-col nav-mega-col-items');
  const detail = hasCards ? el('div', 'nav-mega-col nav-mega-detail') : null;
  entries.forEach((li) => {
    const link = firstLink(li);
    const cat = el('li', 'nav-mega-cat');
    const label = link || el('a', null, ownText(li));
    label.classList.add('nav-mega-cat-link');
    cat.append(label);
    const items = buildItemList(childList(li) || el('ul'), detail);
    items.id = uid('nav-list');
    cat.dataset.list = items.id;
    colItems.append(items);
    cats.append(cat);
  });
  inner.append(el('div', 'nav-mega-col nav-mega-col-cats', cats), colItems);
  if (detail) {
    panel.classList.add('nav-megamenu-wide');
    inner.append(detail);
  }
  bindPanelHover(panel);
  return panel;
}

/* ------------------------------------------------------------------ open / close state */

function getHeaderState(nav) {
  return nav.closest('.nav-wrapper');
}

function closeAll(nav, except) {
  const wrapper = getHeaderState(nav);
  wrapper.querySelectorAll('[aria-expanded="true"]').forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.closest('.nav-item, .nav-tool')?.classList.remove('is-open');
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    if (target) target.hidden = true;
  });
  const anyOpen = wrapper.querySelector('[aria-expanded="true"][data-overlay]');
  wrapper.classList.toggle('has-overlay', !!anyOpen);
  const locked = wrapper.querySelector('[aria-expanded="true"][data-lock]');
  document.body.classList.toggle('nav-scroll-lock', !!locked);
}

/** keep a trigger-aligned panel inside the viewport (shift it left when it would overflow) */
function clampToViewport(panel) {
  panel.style.removeProperty('left');
  const { right } = panel.getBoundingClientRect();
  const overflow = right - document.documentElement.clientWidth;
  if (overflow > 0) panel.style.left = `${-overflow}px`;
}

function setOpen(nav, btn, open) {
  if (open) closeAll(nav, btn);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  btn.closest('.nav-item, .nav-tool')?.classList.toggle('is-open', open);
  const target = document.getElementById(btn.getAttribute('aria-controls'));
  if (target) {
    target.hidden = !open;
    if (open && target.classList.contains('nav-megamenu-columns')) {
      const first = target.querySelector('.nav-mega-cat');
      if (first) activateCategory(target, first);
    } else if (open && target.classList.contains('nav-megamenu-list')) {
      const first = target.querySelector('.nav-mega-item');
      if (first) activateItem(target, first);
    }
    if (open && target.classList.contains('nav-megamenu') && !target.classList.contains('nav-megamenu-wide')) {
      clampToViewport(target);
    }
  }
  if (!open) closeAll(nav);
  else {
    const wrapper = getHeaderState(nav);
    wrapper.classList.toggle('has-overlay', btn.hasAttribute('data-overlay'));
    document.body.classList.toggle('nav-scroll-lock', btn.hasAttribute('data-lock'));
  }
}

function toggle(nav, btn) {
  setOpen(nav, btn, btn.getAttribute('aria-expanded') !== 'true');
}

function controlButton(nav, target, label, opts = {}) {
  const btn = el('button', opts.className || null);
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', target.id);
  if (label) btn.setAttribute('aria-label', label);
  if (opts.overlay) btn.dataset.overlay = '';
  if (opts.lock) btn.dataset.lock = '';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle(nav, btn);
  });
  return btn;
}

/* ------------------------------------------------------------------ sections */

function buildBrand(section) {
  const brand = el('div', 'nav-brand');
  const link = section.querySelector('a');
  if (link) {
    link.classList.add('nav-brand-link');
    link.setAttribute('aria-label', link.querySelector('img')?.alt || 'Home');
    brand.append(link);
  }
  return brand;
}

function buildMainNav(section, nav) {
  const main = el('div', 'nav-sections');
  const list = section.querySelector(':scope > ul');
  const ul = el('ul', 'nav-menu');
  [...(list?.children || [])].forEach((li) => {
    const link = firstLink(li) || el('a', null, ownText(li));
    link.classList.add('nav-item-link');
    const item = el('li', 'nav-item', link);
    const sub = childList(li);
    if (sub) {
      const panel = buildPanel(sub);
      panel.hidden = true;
      const btn = controlButton(nav, panel, `${link.textContent.trim()} menu`, { className: 'nav-chevron', overlay: true });
      item.classList.add('has-panel');
      item.append(btn, panel);
    }
    ul.append(item);
  });
  main.append(ul);
  const ctas = el('div', 'nav-sections-ctas');
  section.querySelectorAll(':scope > p').forEach((p) => {
    p.querySelectorAll('a').forEach((a) => {
      a.classList.add('nav-expert');
      a.replaceChildren(el('span', null, a.textContent.trim()));
      ctas.append(el('span', 'nav-expert-wrap', a));
    });
  });
  if (ctas.children.length) main.append(ctas);
  return main;
}

/** search form from a panel paragraph: link text = placeholder, link href = results URL */
function buildSearchForm(p, nav) {
  const link = p.querySelector('a');
  const placeholder = (link || p).textContent.trim();
  const action = link ? link.getAttribute('href') : '';
  const form = el('form', 'nav-search-form');
  form.setAttribute('role', 'search');
  const submit = el('button', 'nav-search-submit');
  submit.type = 'submit';
  submit.setAttribute('aria-label', 'Search');
  const input = el('input', 'nav-search-input');
  input.type = 'search';
  input.name = 'q';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);
  input.autocomplete = 'off';
  const mic = el('span', 'nav-search-mic');
  mic.setAttribute('aria-hidden', 'true');
  const close = el('button', 'nav-search-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close search');
  close.addEventListener('click', (e) => {
    e.preventDefault();
    closeAll(nav);
  });
  form.append(submit, input, mic, close);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || !action) return;
    const url = new URL(action, window.location.href);
    // the results page reads the query from the last (empty) parameter in the authored URL
    const param = [...url.searchParams.keys()].pop() || 'q';
    url.searchParams.set(param, q);
    window.location.href = url.toString();
  });
  return form;
}

/** panel sections: <h2> title + content; opened from the tools row */
function buildPanelSection(section, nav) {
  const heading = section.querySelector(':scope > h2');
  const name = heading ? heading.textContent.trim() : '';
  const panel = el('div', `nav-panel nav-panel-${slug(name)}`);
  panel.id = uid('nav-panel');
  panel.hidden = true;
  panel.setAttribute('aria-label', name);
  panel.addEventListener('click', (e) => e.stopPropagation());
  if (heading) {
    heading.className = 'nav-panel-title';
    panel.append(heading);
  }
  [...section.children].forEach((child) => {
    if (child === heading) return;
    if (child.tagName === 'P' && !child.querySelector('img')) {
      panel.classList.add('nav-panel-search');
      panel.append(buildSearchForm(child, nav));
    } else if (child.tagName === 'UL' && child.querySelector('img')) {
      // image link cards
      child.className = 'nav-panel-cards';
      child.querySelectorAll(':scope > li > a').forEach((a) => {
        const text = ownText(a);
        [...a.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).forEach((n) => n.remove());
        a.append(el('span', 'nav-panel-card-label', text));
      });
      panel.append(child);
    } else if (child.tagName === 'UL') {
      child.className = 'nav-panel-list';
      [...child.children].forEach((li) => {
        const link = firstLink(li) || el('a', null, ownText(li));
        link.classList.add('nav-panel-link');
        const sub = childList(li);
        li.textContent = '';
        li.append(link);
        if (sub) {
          sub.className = 'nav-panel-sublist';
          sub.querySelectorAll('a').forEach((a) => a.classList.add('nav-panel-link'));
          sub.id = uid('nav-sub');
          sub.hidden = true;
          const btn = el('button', 'nav-panel-toggle');
          btn.type = 'button';
          btn.setAttribute('aria-expanded', 'false');
          btn.setAttribute('aria-controls', sub.id);
          btn.setAttribute('aria-label', `${link.textContent.trim()} submenu`);
          const flip = (e) => {
            e.preventDefault();
            const open = btn.getAttribute('aria-expanded') !== 'true';
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            li.classList.toggle('is-open', open);
            sub.hidden = !open;
          };
          btn.addEventListener('click', flip);
          if (!link.hasAttribute('href')) link.addEventListener('click', flip);
          li.classList.add('has-sub');
          li.append(btn, sub);
        }
      });
      panel.append(child);
    } else {
      panel.append(child);
    }
  });
  return { name, panel };
}

/* ------------------------------------------------------------------ mobile menu */

function mobileButton(className, label) {
  const btn = el('button', className);
  btn.type = 'button';
  if (label) btn.setAttribute('aria-label', label);
  return btn;
}

function cloneLink(link, className) {
  const a = link ? link.cloneNode(true) : el('a');
  a.className = className;
  return a;
}

/** accordion entry: title row (link + toggle) and the item list it expands (single-open) */
function buildAccordion(label, link, items) {
  const li = el('li', 'nav-m-acc-item');
  const title = cloneLink(link, 'nav-m-acc-link');
  if (!link) title.textContent = label;
  const accToggle = mobileButton('nav-m-acc-toggle', `${label} submenu`);
  accToggle.setAttribute('aria-expanded', 'false');
  const panel = el('ul', 'nav-m-acc-panel');
  panel.id = uid('nav-m-acc');
  panel.hidden = true;
  accToggle.setAttribute('aria-controls', panel.id);
  [...(items?.children || [])].forEach((item) => {
    const a = firstLink(item);
    if (!a) return; // "+N more" expanders are desktop-only (mobile lists everything)
    const entry = el('li', a.parentElement.tagName === 'STRONG' ? 'nav-m-cta' : 'nav-m-entry');
    const out = cloneLink(a, 'nav-m-entry-link');
    out.replaceChildren(el('span', null, a.textContent.trim()));
    const badge = item.querySelector(':scope > em');
    if (badge) out.append(' ', el('span', 'nav-badge', badge.textContent.trim()));
    entry.append(out);
    panel.append(entry);
  });
  const flip = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const open = accToggle.getAttribute('aria-expanded') !== 'true';
    li.parentElement.querySelectorAll('.nav-m-acc-toggle[aria-expanded="true"]').forEach((t) => {
      t.setAttribute('aria-expanded', 'false');
      document.getElementById(t.getAttribute('aria-controls')).hidden = true;
      t.closest('.nav-m-acc-item').classList.remove('is-open');
    });
    accToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.hidden = !open;
    li.classList.toggle('is-open', open);
  };
  accToggle.addEventListener('click', flip);
  if (!title.hasAttribute('href')) title.addEventListener('click', flip);
  li.append(el('div', 'nav-m-acc-head', title, accToggle), panel);
  return li;
}

function showView(menu, view) {
  menu.querySelectorAll('.nav-m-view').forEach((v) => { v.hidden = v !== view; });
  view.querySelectorAll('.nav-m-acc-toggle[aria-expanded="true"]').forEach((t) => t.click());
  view.scrollTop = 0;
}

/**
 * Full-screen mobile menu: level 1 = top-level items (text navigates, chevron opens level 2);
 * level 2 = back + title, categories as single-open accordions listing their items.
 */
function buildMobileMenu(navSection, menuSection, closeMenu) {
  const menu = el('div', 'nav-mobile');
  menu.id = uid('nav-mobile');
  menu.hidden = true;
  menu.setAttribute('aria-label', 'Menu');
  menu.addEventListener('click', (e) => e.stopPropagation());
  const heading = menuSection?.querySelector('h2')?.textContent.trim() || '';
  const closeBtn = () => {
    const btn = mobileButton('nav-m-close', 'Close menu');
    btn.addEventListener('click', closeMenu);
    return btn;
  };

  const root = el('div', 'nav-m-view nav-m-root');
  root.append(el('div', 'nav-m-head', el('p', 'nav-m-title', heading), closeBtn()));
  const list = el('ul', 'nav-m-list');
  root.append(list);
  menu.append(root);

  [...(navSection?.querySelector(':scope > ul')?.children || [])].forEach((li) => {
    const link = firstLink(li);
    const label = (link || li).textContent.trim().split('\n')[0].trim();
    const item = el('li', 'nav-m-item', cloneLink(link, 'nav-m-link'));
    if (!link) item.firstChild.textContent = ownText(li);
    const sub = childList(li);
    if (sub) {
      const view = el('div', 'nav-m-view nav-m-sub');
      view.id = uid('nav-m-view');
      view.hidden = true;
      const back = mobileButton('nav-m-back', 'Back');
      back.addEventListener('click', () => showView(menu, root));
      view.append(el('div', 'nav-m-head', back, el('p', 'nav-m-title', link ? link.textContent.trim() : label), closeBtn()));
      const acc = el('ul', 'nav-m-acc');
      [...sub.children].forEach((cat) => {
        const catLink = firstLink(cat);
        const catLabel = (catLink ? catLink.textContent : ownText(cat)).trim();
        acc.append(buildAccordion(catLabel, catLink, childList(cat)));
      });
      view.append(acc);
      menu.append(view);
      const next = mobileButton('nav-m-next', `${label} submenu`);
      next.setAttribute('aria-controls', view.id);
      next.addEventListener('click', () => showView(menu, view));
      if (!item.firstChild.hasAttribute('href')) item.firstChild.addEventListener('click', () => showView(menu, view));
      item.append(next);
    }
    list.append(item);
  });

  const ctas = el('div', 'nav-m-ctas');
  menuSection?.querySelectorAll(':scope > p').forEach((p) => {
    [...p.children].forEach((child) => {
      const a = child.tagName === 'A' ? child : child.querySelector('a');
      if (!a) return;
      a.className = `nav-m-btn ${child.tagName === 'STRONG' ? 'nav-m-btn-primary' : 'nav-m-btn-outline'}`;
      ctas.append(a);
    });
  });
  if (ctas.children.length) menu.append(ctas);
  return menu;
}

function buildTools(section, nav, panels, mobileMenu) {
  const tools = el('div', 'nav-tools');
  const list = section.querySelector(':scope > ul');
  [...(list?.children || [])].forEach((li) => {
    const img = li.querySelector(':scope > img');
    const sub = childList(li);
    const link = firstLink(li);
    if (img && !link) {
      // icon toggle for a panel section
      const target = panels.find((p) => p.name.toLowerCase() === (img.alt || '').toLowerCase());
      const tool = el('div', 'nav-tool nav-tool-icon');
      tool.classList.add(`nav-tool-${slug(img.alt)}`);
      if (target) {
        const isSearch = target.panel.classList.contains('nav-panel-search');
        const isDrawer = !!target.panel.querySelector('.nav-panel-list');
        const btn = controlButton(nav, target.panel, img.alt, {
          className: 'nav-icon-btn',
          overlay: isSearch || isDrawer,
          lock: isSearch || isDrawer,
        });
        if (isDrawer && mobileMenu) {
          // below the desktop breakpoint the same icon opens the full-screen mobile menu
          const burger = controlButton(nav, mobileMenu, 'Menu', { className: 'nav-hamburger', lock: true });
          burger.append(img.cloneNode(true));
          burger.addEventListener('click', () => showView(mobileMenu, mobileMenu.querySelector('.nav-m-root')));
          tool.append(burger);
        }
        btn.append(img);
        tool.prepend(btn);
        if (isSearch || isDrawer) nav.append(target.panel);
        else tool.append(target.panel);
      } else {
        tool.append(img);
      }
      tools.append(tool);
    } else if (sub) {
      // dropdown (language / login)
      const label = ownText(li);
      const tool = el('div', `nav-tool nav-dropdown nav-tool-${slug(label)}`);
      sub.className = 'nav-dropdown-list';
      sub.id = uid('nav-dd');
      sub.hidden = true;
      sub.querySelectorAll('a').forEach((a) => {
        const text = ownText(a);
        if (a.querySelector('img')) {
          [...a.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).forEach((n) => n.remove());
          a.append(el('span', null, text));
        }
      });
      const btn = controlButton(nav, sub, null, { className: 'nav-dropdown-btn' });
      btn.append(el('span', 'nav-dropdown-label', label));
      tool.append(btn, sub);
      sub.addEventListener('click', (e) => e.stopPropagation());
      tools.append(tool);
    } else if (link) {
      const primary = link.parentElement.tagName === 'STRONG';
      link.className = `nav-cta ${primary ? 'nav-cta-primary' : 'nav-cta-secondary'}`;
      tools.append(el('div', 'nav-tool', link));
    }
  });
  return tools;
}

export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children].filter((c) => c.tagName === 'DIV');
  const [brandSection, toolsSection, navSection, ...rest] = sections;
  // panel sections are claimed by a tools icon (img alt = section <h2>); an unclaimed one is the
  // mobile menu chrome
  const iconNames = [...(toolsSection?.querySelectorAll(':scope > ul > li > img') || [])]
    .map((img) => (img.alt || '').toLowerCase());
  const sectionName = (s) => (s.querySelector(':scope > h2')?.textContent || '').trim().toLowerCase();
  const panelSections = rest.filter((s) => iconNames.includes(sectionName(s)));
  const menuSection = rest.filter((s) => !iconNames.includes(sectionName(s))).pop();
  // the mobile menu is built from its own copy of the main menu (desktop decoration moves nodes)
  const mobileSource = navSection?.cloneNode(true);

  const nav = el('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');
  const wrapper = el('div', 'nav-wrapper');
  // the page overlay sits behind both header rows (dims the page only)
  wrapper.append(el('div', 'nav-overlay'), nav);
  block.append(wrapper);

  const panels = panelSections.map((s) => buildPanelSection(s, nav));
  const mobileMenu = buildMobileMenu(mobileSource, menuSection, () => closeAll(nav));
  nav.append(mobileMenu);
  const top = el('div', 'nav-top', el('div', 'nav-container'));
  const main = el('div', 'nav-main', el('div', 'nav-container'));
  nav.append(top, main);
  if (brandSection) top.firstChild.append(buildBrand(brandSection));
  if (toolsSection) top.firstChild.append(buildTools(toolsSection, nav, panels, mobileMenu));
  if (navSection) main.firstChild.append(buildMainNav(navSection, nav));

  wrapper.querySelector('.nav-overlay').addEventListener('click', () => closeAll(nav));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-megamenu, .nav-panel, .nav-dropdown-list, .nav-mobile')) closeAll(nav);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll(nav);
  });
  // viewport resize across the desktop breakpoint: close every open state (megamenus, drawer,
  // search, dropdowns, mobile menu), reset the hamburger and the mobile menu to its first level
  isDesktop.addEventListener('change', () => {
    closeAll(nav);
    showView(mobileMenu, mobileMenu.querySelector('.nav-m-root'));
    nav.querySelectorAll('.nav-megamenu').forEach((p) => p.style.removeProperty('left'));
  });
}
