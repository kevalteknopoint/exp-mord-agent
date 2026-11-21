/*
 * Tata Capital header.
 * All copy, links and images come from the nav fragment (nav.plain.html); this file only
 * builds layout chrome, controls (select, search form, buttons) and behaviour around it.
 */

// mobile-first: the desktop header (horizontal bar + hover megamenus) starts at 900px
const isDesktop = window.matchMedia('(width >= 900px)');
// from 1200px every menu item fits in the bar; below that trailing items collapse into "More"
const isWide = window.matchMedia('(width >= 1200px)');

const SEARCH_URL = 'https://www.google.com/search?q=';
const SEARCH_SCOPE = 'site:tatacapital.com';

let navCounter = 0;

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter((c) => c !== null && c !== undefined).forEach((c) => node.append(c));
  return node;
}

function uid(prefix) {
  navCounter += 1;
  return `${prefix}-${navCounter}`;
}

async function fetchNav() {
  // metadata-independent: local preview (/content) first, then the EDS / DA site path
  let resp = await fetch('/content/tatacapital/nav.plain.html');
  if (!resp.ok) resp = await fetch('/tatacapital/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // images are referenced relative to the fragment: resolve them against its URL
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).pathname);
  });
  return doc.body;
}

/**
 * New-tab links are flagged by authors with a "_blank" suffix on the URL hash
 * (".../page#_blank", or "#!_blank" when the URL already has a hash) — a DA-safe marker.
 * The suffix is stripped and the link opens in a new tab; every other link opens in place.
 */
function applyLinkTargets(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href.endsWith('_blank')) return;
    a.setAttribute('href', href.replace(/#?_blank$/, '').replace(/#$/, ''));
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

/** wrap the bare text of an element (next to an icon image) in a span */
function wrapText(node, className) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) {
      const span = el('span', className);
      span.textContent = n.textContent.trim();
      n.replaceWith(span);
    }
  });
}

/** <img> icon -> purple circle icon */
function decorateIcon(img, className = 'nav-icon') {
  const wrap = el('span', className);
  img.replaceWith(wrap);
  wrap.append(img);
  img.alt = img.alt || '';
  return wrap;
}

/**
 * a CTA paragraph: <a> secondary, <strong><a> primary,
 * <strong> text = primary label, <em><a> text link
 */
function decorateCtas(p) {
  const row = el('div', 'nav-cta');
  [...p.children].forEach((child) => {
    const link = child.tagName === 'A' ? child : child.querySelector('a');
    if (child.tagName === 'EM' && link) {
      link.className = 'nav-text-link';
      row.append(link);
    } else if (child.tagName === 'STRONG' && link) {
      link.className = 'nav-btn nav-btn-primary';
      row.append(link);
    } else if (child.tagName === 'STRONG') {
      row.append(el('span', 'nav-btn nav-btn-primary', child.textContent));
    } else if (link) {
      link.className = 'nav-btn nav-btn-secondary';
      row.append(link);
    }
  });
  return row;
}

const isCtaNode = (n) => (n.nodeType === Node.TEXT_NODE && !n.textContent.trim())
  || (n.nodeType === Node.ELEMENT_NODE
    && (n.tagName === 'A' || n.tagName === 'STRONG' || !!n.querySelector('a')));
const isCtaParagraph = (p) => p.tagName === 'P' && p.children.length > 0
  && [...p.childNodes].every(isCtaNode) && !!p.querySelector('a, strong');

function buildIntro(li) {
  const box = el('div', 'nav-intro');
  [...li.children].forEach((child) => {
    if (child.tagName === 'H3') {
      child.className = 'nav-intro-title';
      box.append(child);
    } else if (child.tagName === 'H4') {
      child.className = 'nav-intro-heading';
      box.append(child);
    } else if (child.tagName === 'UL') {
      child.className = 'nav-bullets';
      box.append(child);
    } else if (child.tagName === 'P' && isCtaParagraph(child) && child.querySelector('a, strong + strong')) {
      box.append(decorateCtas(child));
    } else if (child.tagName === 'P' && child.children.length === 1 && child.firstElementChild.tagName === 'STRONG'
      && child.textContent.trim() === child.firstElementChild.textContent.trim()) {
      child.className = 'nav-intro-subheading';
      box.append(child);
    } else {
      child.classList.add('nav-intro-text');
      box.append(child);
    }
  });
  return box;
}

function buildGroup(li) {
  const title = li.querySelector(':scope > h5');
  const list = li.querySelector(':scope > ul');
  const hasIcons = list && list.querySelector('img');
  const group = el('div', hasIcons ? 'nav-card-group' : 'nav-link-group');
  if (title) {
    title.className = 'nav-group-title';
    group.append(title);
  }
  if (!list) {
    group.classList.add('is-title-only');
    return group;
  }
  if (hasIcons) {
    list.className = 'nav-icon-grid';
    list.querySelectorAll(':scope > li').forEach((item) => {
      item.className = 'nav-icon-item';
      const target = item.querySelector('a') || item;
      if (target.tagName === 'A') target.className = 'nav-icon-link';
      const img = target.querySelector('img');
      if (img) decorateIcon(img);
      wrapText(target, 'nav-icon-label');
    });
    group.append(el('div', 'nav-card', list));
  } else {
    list.className = 'nav-text-links';
    group.append(list);
  }
  return group;
}

function buildSubgroup(li) {
  const head = li.querySelector(':scope > h6');
  const list = li.querySelector(':scope > ul');
  const group = el('div', 'nav-subgroup');
  head.className = 'nav-subgroup-head';
  const img = head.querySelector('img');
  if (img) decorateIcon(img);
  wrapText(head, 'nav-subgroup-label');
  group.append(head);
  if (list) {
    list.className = 'nav-arrow-links';
    if (list.children.length === 2) group.classList.add('is-half');
    group.append(el('div', 'nav-card', list));
  }
  return group;
}

function buildPromo(li) {
  const quote = li.querySelector('blockquote');
  const card = el('div', 'nav-promo-card');
  const body = el('div', 'nav-promo-body');
  const media = el('div', 'nav-promo-media');
  [...quote.children].forEach((p, i) => {
    const img = p.querySelector('img');
    if (img) {
      media.append(img);
    } else if (i === 0) {
      p.className = 'nav-promo-title';
      body.append(p);
    } else if (p.querySelector('a')) {
      body.append(decorateCtas(p));
    } else {
      p.className = 'nav-promo-text';
      body.append(p);
    }
  });
  card.append(body);
  if (media.children.length) card.append(media);
  return card;
}

function buildCallout(li) {
  const card = el('div', 'nav-callout');
  [...li.children].forEach((p) => {
    const img = p.querySelector('img');
    if (img) {
      p.className = 'nav-callout-head';
      decorateIcon(img);
      wrapText(p, 'nav-callout-label');
    } else {
      p.className = 'nav-callout-link';
      p.querySelectorAll('a').forEach((a) => { a.className = 'nav-text-link'; });
    }
    card.append(p);
  });
  return card;
}

/** classify one content block (an <li> of a pane) */
function buildBlock(li) {
  if (li.querySelector(':scope > blockquote')) return { type: 'promo', node: buildPromo(li) };
  if (li.querySelector(':scope > h3, :scope > h4')) return { type: 'intro', node: buildIntro(li) };
  if (li.querySelector(':scope > h6')) return { type: 'subgroup', node: buildSubgroup(li) };
  if (li.querySelector(':scope > h5, :scope > ul')) {
    const node = buildGroup(li);
    if (node.classList.contains('is-title-only')) return { type: 'title', node };
    return { type: node.classList.contains('nav-card-group') ? 'icons' : 'links', node };
  }
  return { type: 'callout', node: buildCallout(li) };
}

/**
 * Build a pane from its block list.
 * split: intro + text links on the left, cards on the right (tab content, single panels)
 * stack: everything stacked (multi-column panels)
 */
function buildPane(list, mode) {
  const pane = el('div', `nav-pane is-${mode}`);
  if (!list) return pane;
  const blocks = [...list.children].map(buildBlock);
  const intros = blocks.filter((b) => b.type === 'intro');
  if (intros.length > 1 && intros.length === blocks.length) {
    pane.classList.add('is-cards');
    intros.forEach((b) => pane.append(el('div', 'nav-pane-card', b.node)));
    return pane;
  }
  const append = (container, b) => {
    const last = container.lastElementChild;
    const half = b.type === 'subgroup' && b.node.classList.contains('is-half');
    if (b.type === 'callout') {
      if (last && last.classList.contains('nav-callout-row')) last.append(b.node);
      else container.append(el('div', 'nav-callout-row', b.node));
    } else if (half) {
      // pair half-width groups side by side
      if (last && last.classList.contains('nav-subgroup-row') && last.children.length < 2) last.append(b.node);
      else container.append(el('div', 'nav-subgroup-row', b.node));
    } else {
      container.append(b.node);
    }
  };
  if (mode === 'split' && !blocks.some((b) => ['intro', 'links'].includes(b.type))) {
    // nothing for an intro column: one full-width column
    pane.classList.add('is-single');
    blocks.forEach((b) => append(pane, b));
  } else if (mode === 'split') {
    const left = el('div', 'nav-pane-left');
    const right = el('div', 'nav-pane-right');
    blocks.forEach((b) => append(['intro', 'links'].includes(b.type) ? left : right, b));
    pane.append(left);
    if (right.children.length) pane.append(right);
  } else {
    if (blocks.every((b) => b.type === 'icons')) pane.classList.add('is-list');
    // stacked product card: intro on top, everything else grouped below a divider
    const more = intros.length ? el('div', 'nav-pane-more') : null;
    blocks.forEach((b) => append(more && b.type !== 'intro' ? more : pane, b));
    if (more && more.children.length) pane.append(more);
  }
  return pane;
}

function activateTab(tabs, tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.item.classList.toggle('is-active', on);
    if (t.content) t.content.hidden = !on;
  });
}

function buildMegamenu(panes) {
  const panel = el('div', 'nav-megamenu');
  const inner = el('div', 'nav-megamenu-inner');
  panel.append(inner);
  const items = [...panes.children];
  const isTabbed = items.some((p) => p.firstElementChild && p.firstElementChild.tagName === 'A');
  if (isTabbed) {
    panel.classList.add('is-tabbed');
    const rail = el('ul', 'nav-tab-rail');
    const detail = el('div', 'nav-tab-detail');
    const tabs = [];
    const activate = (tab) => activateTab(tabs, tab);
    items.forEach((pane) => {
      const first = pane.firstElementChild;
      if (first && first.tagName === 'A') {
        const item = el('li', 'nav-tab');
        first.className = 'nav-tab-link';
        // a trailing <p><em>Tag</em></p> marks the end of the label as a badge
        pane.querySelectorAll(':scope > p > em').forEach((em) => {
          const tag = em.textContent.trim();
          const label = first.textContent.trim();
          if (label.endsWith(` ${tag}`)) first.textContent = label.slice(0, -tag.length).trim();
          first.append(' ', el('span', 'nav-tab-badge', tag));
        });
        item.append(first);
        rail.append(item);
        const list = pane.querySelector(':scope > ul');
        const tab = { item, content: null };
        if (list) {
          tab.content = buildPane(list, 'split');
          tab.content.classList.add('nav-tab-content');
          detail.append(tab.content);
          tabs.push(tab);
          const show = () => activate(tab);
          first.addEventListener('mouseenter', show);
          first.addEventListener('focus', show);
        }
      } else {
        const p = pane.querySelector(':scope > p');
        if (p) rail.append(el('li', 'nav-tab-cta', decorateCtas(p)));
      }
    });
    inner.append(el('div', 'nav-tab-rail-wrap', rail), detail);
    if (tabs.length) activate(tabs[0]);
  } else {
    panel.classList.add('is-columns', `cols-${items.length}`);
    const mode = items.length > 1 ? 'stack' : 'split';
    items.forEach((pane) => {
      const column = buildPane(pane.querySelector(':scope > ul'), mode);
      column.classList.add('nav-column');
      inner.append(column);
    });
    if (inner.querySelector('.nav-pane.is-list')) panel.classList.add('has-list-column');
  }
  return panel;
}

/* ---------- open / close ---------- */

function getOverlay(nav) {
  return nav.parentElement.querySelector('.nav-overlay');
}

function closeMegamenus(nav, except) {
  nav.querySelectorAll('.nav-item.is-open').forEach((item) => {
    if (item === except) return;
    item.classList.remove('is-open');
    const link = item.querySelector(':scope > .nav-item-link');
    if (link.hasAttribute('aria-expanded')) link.setAttribute('aria-expanded', 'false');
  });
  if (!except) {
    const overlay = getOverlay(nav);
    if (overlay) overlay.classList.remove('is-visible');
  }
}

function openMegamenu(nav, item) {
  if (!isDesktop.matches) return;
  closeMegamenus(nav, item);
  item.classList.add('is-open');
  const link = item.querySelector(':scope > .nav-item-link');
  if (link.hasAttribute('aria-expanded')) link.setAttribute('aria-expanded', 'true');
  const overlay = getOverlay(nav);
  if (overlay) {
    const bar = nav.querySelector('.nav-bar');
    overlay.style.top = `${Math.max(0, bar.getBoundingClientRect().top)}px`;
    overlay.classList.add('is-visible');
  }
}

function closeTools(nav, except) {
  nav.querySelectorAll('.nav-tool.is-open').forEach((tool) => {
    if (tool === except) return;
    tool.classList.remove('is-open');
    tool.querySelector('.nav-tool-btn').setAttribute('aria-expanded', 'false');
  });
}

/* ---------- sections ---------- */

function buildUtility(section) {
  const wrap = el('div', 'nav-utility');
  const inner = el('div', 'nav-utility-inner');
  wrap.append(inner);
  const left = el('div', 'nav-utility-left');
  const right = el('div', 'nav-utility-right');
  [...section.children].forEach((child) => {
    if (child.tagName === 'P') {
      child.className = 'nav-promo-strip';
      child.querySelectorAll('a').forEach((a) => {
        a.className = 'nav-download';
        a.querySelectorAll('img').forEach((img) => { img.className = 'nav-inline-icon'; });
      });
      left.append(child);
    } else if (child.tagName === 'UL' && child.querySelector('a')) {
      child.className = 'nav-utility-links';
      child.querySelectorAll('a').forEach((a) => {
        a.querySelectorAll('img').forEach((img) => { img.className = 'nav-inline-icon'; });
        wrapText(a, 'nav-utility-label');
      });
      right.append(child);
    } else if (child.tagName === 'UL') {
      // a list without links is a language list -> native select
      const select = el('select', 'nav-lang');
      select.setAttribute('aria-label', 'Select language');
      [...child.children].forEach((li, i) => {
        const option = el('option', null, li.textContent.trim());
        option.value = li.textContent.trim();
        if (i === 0) option.selected = true;
        select.append(option);
      });
      right.append(el('div', 'nav-lang-wrap', select));
    }
  });
  inner.append(left, right);
  return wrap;
}

function buildBrand(section) {
  const brand = el('div', 'nav-brand nav-logo');
  brand.append(...section.childNodes);
  const link = brand.querySelector('a');
  if (link) link.classList.add('nav-logo-link');
  return brand;
}

function bindMegamenu(item, link, panel, nav) {
  item.dataset.panel = panel.id;
  let closeTimer;
  item.addEventListener('mouseenter', () => {
    clearTimeout(closeTimer);
    openMegamenu(nav, item);
  });
  item.addEventListener('mouseleave', () => {
    closeTimer = setTimeout(() => closeMegamenus(nav), 120);
  });
  item.addEventListener('focusin', () => openMegamenu(nav, item));
  item.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget)) closeMegamenus(nav);
  });
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') e.preventDefault();
  });
}

/**
 * Menu triggers only carry disclosure ARIA while they are actually usable:
 * desktop megamenu triggers from 900px (the "More" holder only below 1200px),
 * drawer accordion toggles below 900px.
 */
function syncAria(nav) {
  nav.querySelectorAll('.nav-item.has-children').forEach((item) => {
    const link = item.querySelector(':scope > .nav-item-link');
    const active = isDesktop.matches
      && !(item.classList.contains('is-more') && isWide.matches)
      && !(item.classList.contains('is-collapsible') && !isWide.matches);
    if (active) {
      link.setAttribute('aria-expanded', item.classList.contains('is-open') ? 'true' : 'false');
      link.setAttribute('aria-haspopup', 'true');
      link.setAttribute('aria-controls', item.dataset.panel);
    } else {
      ['aria-expanded', 'aria-haspopup', 'aria-controls'].forEach((a) => link.removeAttribute(a));
    }
  });
  nav.querySelectorAll('.nav-m-toggle').forEach((btn) => {
    if (isDesktop.matches) btn.removeAttribute('aria-expanded');
    else btn.setAttribute('aria-expanded', btn.parentElement.classList.contains('is-open') ? 'true' : 'false');
  });
}

/**
 * A "#" item followed by other items whose tabs repeat those items' labels is an
 * overflow holder ("More"): below 1200px the following items collapse into it.
 * If the holder has no panel of its own, one is assembled from the collapsed items.
 */
function buildOverflow(list, nav) {
  const items = [...list.children];
  const norm = (t) => t.replace(/\s+/g, ' ').trim().toLowerCase();
  const labelOf = (it) => norm(it.querySelector(':scope > .nav-item-link')?.textContent || '');
  const holder = items.find((it, i) => {
    if (i === items.length - 1 || it.querySelector(':scope > .nav-item-link')?.getAttribute('href') !== '#') return false;
    const panel = it.querySelector(':scope > .nav-megamenu');
    if (!panel) return true;
    const following = new Set(items.slice(i + 1).map(labelOf));
    const tabs = [...panel.querySelectorAll('.nav-tab-link')].map((a) => norm(a.textContent));
    return tabs.length > 0 && tabs.every((t) => following.has(t));
  });
  if (!holder) return;
  const link = holder.querySelector(':scope > .nav-item-link');
  holder.classList.add('is-more', 'has-children');
  items.slice(items.indexOf(holder) + 1).forEach((it) => it.classList.add('is-collapsible'));
  if (holder.querySelector(':scope > .nav-megamenu')) return;

  const panel = el('div', 'nav-megamenu is-tabbed is-overflow');
  panel.id = uid('nav-megamenu');
  const rail = el('ul', 'nav-tab-rail');
  const detail = el('div', 'nav-tab-detail');
  const tabs = [];
  items.slice(items.indexOf(holder) + 1).forEach((it) => {
    const tabLink = it.querySelector(':scope > .nav-item-link').cloneNode(true);
    tabLink.className = 'nav-tab-link';
    ['aria-expanded', 'aria-haspopup', 'aria-controls'].forEach((a) => tabLink.removeAttribute(a));
    const tab = { item: el('li', 'nav-tab', tabLink), content: null };
    rail.append(tab.item);
    const source = it.querySelector(':scope > .nav-megamenu > .nav-megamenu-inner');
    if (source) {
      tab.content = el('div', 'nav-tab-content nav-overflow-content');
      [...source.children].forEach((c) => tab.content.append(c.cloneNode(true)));
      detail.append(tab.content);
      tabs.push(tab);
      tabLink.addEventListener('mouseenter', () => activateTab(tabs, tab));
      tabLink.addEventListener('focus', () => activateTab(tabs, tab));
    }
  });
  panel.append(el('div', 'nav-megamenu-inner', el('div', 'nav-tab-rail-wrap', rail), detail));
  holder.append(panel);
  if (tabs.length) activateTab(tabs, tabs[0]);
  bindMegamenu(holder, link, panel, nav);
}

/* ---------- mobile drawer ---------- */

/** one accordion level: text link navigates, the chevron button expands (single-open) */
function buildMobileList(list, depth) {
  list.className = `nav-m-list nav-m-level-${depth}`;
  [...list.children].forEach((li) => {
    li.className = 'nav-m-item';
    const strong = li.querySelector(':scope > strong');
    if (strong && strong.querySelector('a')) {
      const a = strong.querySelector('a');
      a.className = 'nav-btn nav-m-cta';
      strong.replaceWith(a);
      li.classList.add('is-cta');
      return;
    }
    const title = li.querySelector(':scope > p');
    const link = li.querySelector(':scope > a');
    const sub = li.querySelector(':scope > ul');
    if (title && !link) {
      // titled group of links (no toggle)
      li.classList.add('is-group');
      title.className = 'nav-m-group-title';
      if (sub) {
        sub.className = 'nav-m-group-links';
        sub.querySelectorAll('a').forEach((a) => { a.className = 'nav-m-group-link'; });
      }
      return;
    }
    if (!link) return;
    link.className = 'nav-m-label';
    link.querySelectorAll('em').forEach((em) => {
      em.replaceWith(el('span', 'nav-tab-badge', em.textContent));
      li.classList.add('has-badge');
    });
    if (!sub) return;
    li.classList.add('has-children');
    const toggle = el('button', 'nav-m-toggle');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', `Expand ${link.textContent.trim()}`);
    sub.id = uid('nav-m-sub');
    toggle.setAttribute('aria-controls', sub.id);
    link.after(toggle);
    buildMobileList(sub, depth + 1);
    sub.classList.add('nav-m-body');
    toggle.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      [...li.parentElement.children].forEach((sib) => {
        if (sib === li || !sib.classList.contains('is-open')) return;
        sib.classList.remove('is-open');
        const t = sib.querySelector(':scope > .nav-m-toggle');
        if (t && t.hasAttribute('aria-expanded')) t.setAttribute('aria-expanded', 'false');
      });
      li.classList.toggle('is-open', open);
      if (toggle.hasAttribute('aria-expanded')) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
}

function buildMobileMenu(section) {
  const drawer = el('div', 'nav-drawer');
  const panel = el('div', 'nav-drawer-panel');
  drawer.append(panel);
  const list = section.querySelector(':scope > ul');
  if (list) {
    buildMobileList(list, 1);
    list.classList.add('nav-m-menu');
    panel.append(list);
  }
  return drawer;
}

function buildSections(section, nav) {
  const wrap = el('div', 'nav-sections');
  const list = section.querySelector(':scope > ul');
  if (!list) return wrap;
  list.className = 'nav-menu';
  [...list.children].forEach((item) => {
    item.classList.add('nav-item');
    let link = item.querySelector(':scope > a');
    const strong = item.querySelector(':scope > strong');
    if (!link && strong && strong.querySelector('a')) {
      link = strong.querySelector('a');
      strong.replaceWith(link);
      item.classList.add('is-highlight');
    }
    if (!link) return;
    link.classList.add('nav-item-link');
    const panes = item.querySelector(':scope > ul');
    if (!panes) return;
    item.classList.add('has-children');
    const panel = buildMegamenu(panes);
    panel.id = uid('nav-megamenu');
    panes.replaceWith(panel);
    bindMegamenu(item, link, panel, nav);
  });
  buildOverflow(list, nav);
  wrap.append(list);
  return wrap;
}

function buildSearchModal(content, closeAll) {
  const modal = el('div', 'nav-search-modal');
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  const box = el('div', 'nav-search-box');
  modal.append(box);
  const title = content.find((n) => n.tagName === 'H5');
  const placeholder = content.find((n) => n.tagName === 'P');
  const head = el('div', 'nav-search-head');
  if (title) {
    title.className = 'nav-search-title';
    head.append(title);
    modal.setAttribute('aria-label', title.textContent.trim());
  }
  const close = el('button', 'nav-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', closeAll);
  head.append(close);
  box.append(head);

  const form = el('form', 'nav-search-form');
  form.setAttribute('role', 'search');
  const input = el('input', 'nav-search-input');
  input.type = 'search';
  input.name = 'q';
  input.placeholder = placeholder ? placeholder.textContent.trim() : '';
  input.setAttribute('aria-label', input.placeholder || 'Search');
  const lang = el('span', 'nav-search-lang', 'EN');
  form.append(input, lang);
  const submit = (q) => {
    if (!q.trim()) return;
    window.location.href = `${SEARCH_URL}${encodeURIComponent(`${SEARCH_SCOPE} ${q.trim()}`)}`;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit(input.value);
  });
  box.append(form);

  // remaining headings + lists: chip rows / suggestion groups
  const body = el('div', 'nav-search-body');
  let group = null;
  content.forEach((n) => {
    if (n.tagName === 'H6') {
      group = el('div', 'nav-search-group');
      n.className = 'nav-search-group-title';
      group.append(n);
      if (n.textContent.trim().endsWith(':')) {
        group.classList.add('is-chips');
        box.append(group);
      } else {
        body.append(group);
      }
    } else if (n.tagName === 'UL' && group) {
      n.className = 'nav-search-list';
      n.querySelectorAll(':scope > li').forEach((li) => {
        const btn = el('button', 'nav-search-suggestion');
        btn.type = 'button';
        const strong = li.querySelector('strong');
        const query = strong ? strong.textContent.trim() : li.textContent.trim();
        btn.append(...li.childNodes);
        btn.addEventListener('click', () => {
          input.value = query;
          submit(query);
        });
        li.append(btn);
      });
      group.append(n);
    }
  });
  if (body.children.length) box.append(body);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeAll();
  });
  return { modal, input };
}

function buildTools(section, nav) {
  const wrap = el('div', 'nav-tools');
  const list = section.querySelector(':scope > ul');
  if (!list) return wrap;
  const tools = el('ul', 'nav-tool-list');
  [...list.children].forEach((li) => {
    const trigger = li.querySelector(':scope > p');
    if (!trigger) return;
    const content = [...li.children].filter((c) => c !== trigger);
    const tool = el('li', 'nav-tool');
    const btn = el('button', 'nav-tool-btn');
    btn.type = 'button';
    btn.append(...trigger.childNodes);
    const label = btn.textContent.trim();
    const imgs = [...btn.querySelectorAll('img')];
    const popupId = uid('nav-tool-popup');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', popupId);
    if (!label && imgs.length) {
      tool.classList.add('is-icon');
      btn.setAttribute('aria-label', imgs[0].alt || 'Open');
    }
    const isSearch = /search|\.\.\.|…/i.test(label);
    tool.append(el('span', 'nav-tool-trigger', btn));

    const close = () => {
      tool.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    };
    let popup;
    if (isSearch) {
      tool.classList.add('is-search');
      btn.className = 'nav-tool-btn nav-search-btn';
      const icons = el('span', 'nav-search-icons');
      imgs.forEach((img) => {
        img.className = 'nav-search-icon';
        icons.append(img);
      });
      btn.prepend(icons);
      wrapText(btn, 'nav-search-placeholder');
      const { modal, input } = buildSearchModal(content, close);
      popup = modal;
      btn.addEventListener('click', () => setTimeout(() => input.focus(), 50));
    } else {
      if (label) {
        tool.classList.add('is-cta');
        btn.className = 'nav-tool-btn nav-login-btn';
        imgs.forEach((img) => { img.className = 'nav-login-icon'; });
        wrapText(btn, 'nav-login-label');
      }
      popup = el('div', 'nav-tool-popup');
      const title = content.find((n) => n.tagName === 'H5');
      if (title || content.some((n) => n.tagName === 'P')) {
        const x = el('button', 'nav-close');
        x.type = 'button';
        x.setAttribute('aria-label', 'Close');
        x.addEventListener('click', close);
        popup.append(x);
      }
      content.forEach((n) => {
        if (n.tagName === 'H5') {
          n.className = 'nav-popup-title';
          popup.append(n);
        } else if (n.tagName === 'UL') {
          n.className = n.querySelector('p') ? 'nav-update-list' : 'nav-popup-links';
          n.querySelectorAll(':scope > li').forEach((item) => {
            const img = item.querySelector('img');
            if (img) {
              const head = img.closest('p');
              decorateIcon(img, 'nav-update-icon');
              item.prepend(img.parentElement);
              if (head) head.className = 'nav-update-head';
            }
            item.querySelectorAll('a').forEach((a) => { a.className = 'nav-popup-link'; });
          });
          popup.append(n);
        } else if (n.tagName === 'P' && isCtaParagraph(n) && !n.querySelector('a')) {
          // a bold-only paragraph is the popup's action button
          const action = el('button', 'nav-btn nav-btn-primary', n.textContent.trim());
          action.type = 'button';
          popup.append(el('div', 'nav-cta', action));
        } else {
          n.className = 'nav-popup-text';
          popup.append(n);
        }
      });
    }
    popup.id = popupId;
    tool.append(popup);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !tool.classList.contains('is-open');
      closeTools(nav, tool);
      closeMegamenus(nav);
      tool.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    popup.addEventListener('click', (e) => e.stopPropagation());
    tools.append(tool);
  });
  wrap.append(tools);
  return wrap;
}

function toggleMobileMenu(nav, force) {
  const expanded = force !== undefined ? !force : nav.getAttribute('aria-expanded') === 'true';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  const button = nav.querySelector('.nav-hamburger button');
  button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  const overlay = getOverlay(nav);
  const bar = nav.querySelector('.nav-bar');
  const drawer = nav.querySelector('.nav-drawer');
  if (!expanded && !isDesktop.matches) {
    const r = bar.getBoundingClientRect();
    if (drawer) drawer.style.top = `${Math.max(0, r.bottom - 16)}px`;
    if (overlay) {
      overlay.style.top = `${Math.max(0, r.top)}px`;
      overlay.classList.add('is-visible');
    }
  } else if (overlay) {
    overlay.classList.remove('is-visible');
  }
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;
  applyLinkTargets(fragment);

  const sections = [...fragment.children].filter((c) => c.tagName === 'DIV');
  const [utilitySection, brandSection, menuSection, toolsSection, mobileSection] = sections;

  const nav = el('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-expanded', 'false');
  nav.setAttribute('aria-label', 'Main navigation');

  const bar = el('div', 'nav-bar');
  const hamburger = el('div', 'nav-hamburger');
  const hamburgerBtn = el('button', null, el('span', 'nav-hamburger-icon'));
  hamburgerBtn.type = 'button';
  hamburgerBtn.setAttribute('aria-controls', 'nav');
  hamburgerBtn.setAttribute('aria-label', 'Open navigation');
  hamburgerBtn.addEventListener('click', () => toggleMobileMenu(nav));
  hamburger.append(hamburgerBtn);
  bar.append(hamburger);
  if (brandSection) bar.append(buildBrand(brandSection));
  if (menuSection) bar.append(buildSections(menuSection, nav));
  if (toolsSection) bar.append(buildTools(toolsSection, nav));
  nav.append(bar);
  // mobile-only menu (its own content section); desktop uses the megamenu sections
  if (mobileSection) nav.append(buildMobileMenu(mobileSection));

  const wrapper = el('div', 'nav-wrapper');
  // overlay sits before <nav> so it is never mistaken for the nav's own panel
  wrapper.append(el('div', 'nav-overlay'));
  if (utilitySection) wrapper.append(buildUtility(utilitySection));
  wrapper.append(nav);
  syncAria(nav);
  block.append(wrapper);

  getOverlay(nav).addEventListener('mouseenter', () => closeMegamenus(nav));
  document.addEventListener('click', () => closeTools(nav));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeMegamenus(nav);
    closeTools(nav);
    if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') toggleMobileMenu(nav, false);
  });
  isWide.addEventListener('change', () => {
    closeMegamenus(nav);
    syncAria(nav);
  });
  // viewport resize across the desktop breakpoint: reset every open state
  isDesktop.addEventListener('change', () => {
    closeMegamenus(nav);
    closeTools(nav);
    nav.querySelectorAll('.nav-item.is-open, .nav-m-item.is-open').forEach((item) => item.classList.remove('is-open'));
    toggleMobileMenu(nav, false);
    syncAria(nav);
  });
}
