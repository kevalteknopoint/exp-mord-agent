/*
 * IndiaFirst Life footer.
 * All copy, links and images come from the footer fragment (footer.plain.html); this file only
 * builds layout chrome (bands, containers, column rows, accordion toggles) around it.
 *
 * Fragment sections are recognised by their content (order-independent):
 *   links      - headings (h3), each followed by a list of links; optional h2 = band title
 *   quicklinks - list of icon links (+ a paragraph link) = mobile sticky bottom bar
 *   follow     - paragraphs holding image links (+ a label paragraph)
 *   info       - paragraphs; a paragraph that is only <strong> text starts a new column
 *   legal      - copyright paragraph + list of links
 *   notice     - paragraphs only (no links)
 * Consecutive notice/follow sections share one band; all link sections share the main band.
 *
 * Mobile (< 900px): the titled link band collapses behind its title, every column of the other
 * link bands collapses behind a plus/minus toggle; one panel open at a time (single expand).
 * Desktop: static multi-column grid, toggles inactive.
 */

// mobile-first: the static multi-column desktop layout starts at 900px
const isDesktop = window.matchMedia('(width >= 900px)');

// columns per row in the static desktop link grid (rows carry the divider rules)
const COLUMNS_PER_ROW = 5;

// accordion toggle artwork (UI chrome, same icons as the source), shipped with the block
const ICON_PLUS = new URL('footer-plus.svg', import.meta.url).pathname;
const ICON_MINUS = new URL('footer-minus.svg', import.meta.url).pathname;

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

async function fetchFooter() {
  // metadata-independent: local preview (/content) first, then the EDS / DA site path
  let resp = await fetch('/content/indiafirstlife/footer.plain.html');
  if (!resp.ok) resp = await fetch('/indiafirstlife/footer.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  // images are referenced relative to the fragment: resolve them against its URL
  doc.querySelectorAll('img[src]').forEach((img) => {
    img.setAttribute('src', new URL(img.getAttribute('src'), resp.url).pathname);
    img.loading = 'lazy';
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
    a.setAttribute('href', href.replace(/#?!?_blank$/, '').replace(/#$/, ''));
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

function isLabelOnly(p) {
  const strong = p.querySelector(':scope > strong');
  return strong && strong.textContent.trim() === p.textContent.trim();
}

function classify(section) {
  if (section.querySelector('h2, h3, h4')) return 'links';
  if (section.querySelector(':scope > ul li a img')) return 'quicklinks';
  if (section.querySelector('a img')) return 'follow';
  if (section.querySelector(':scope > ul')) return 'legal';
  if ([...section.querySelectorAll(':scope > p')].some(isLabelOnly)) return 'info';
  return 'notice';
}

function container(className, ...children) {
  return el('div', `footer-container${className ? ` ${className}` : ''}`, ...children);
}

/* ---------- accordions (mobile) ---------- */

function setOpen(item, open) {
  item.classList.toggle('footer-open', open);
  item.querySelectorAll(':scope > .footer-toggle, :scope > * > .footer-toggle').forEach((btn) => {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/** wire a toggle button to its accordion item; only one item in the footer is open at a time */
function bindToggle(root, item, button, panel) {
  panel.id = panel.id || uid('footer-panel');
  button.setAttribute('aria-controls', panel.id);
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    if (isDesktop.matches) return;
    const open = !item.classList.contains('footer-open');
    root.querySelectorAll('.footer-accordion.footer-open').forEach((other) => {
      if (other !== item) setOpen(other, false);
    });
    setOpen(item, open);
  });
}

function syncToggles(root) {
  root.querySelectorAll('.footer-toggle').forEach((btn) => {
    btn.disabled = isDesktop.matches;
  });
}

/* ---------- link grid ---------- */

function buildLinks(section, root) {
  const title = section.querySelector(':scope > h2');
  const cols = [];
  section.querySelectorAll(':scope > h3').forEach((h3) => {
    const list = h3.nextElementSibling;
    h3.className = 'footer-col-heading';
    const col = el('div', 'footer-col', h3);
    if (list && list.tagName === 'UL') {
      list.className = 'footer-col-links';
      col.append(list);
      if (!title) {
        // untitled band: every column is its own accordion (plus / minus toggle on mobile)
        const plus = el('img', 'footer-toggle-plus');
        plus.src = ICON_PLUS;
        plus.alt = '';
        const minus = el('img', 'footer-toggle-minus');
        minus.src = ICON_MINUS;
        minus.alt = '';
        const toggle = el('button', 'footer-toggle footer-col-toggle', plus, minus);
        toggle.type = 'button';
        toggle.setAttribute('aria-label', h3.textContent.trim());
        h3.after(toggle);
        col.classList.add('footer-accordion');
        bindToggle(root, col, toggle, list);
      }
    }
    cols.push(col);
  });
  const rows = [];
  for (let i = 0; i < cols.length; i += COLUMNS_PER_ROW) {
    rows.push(el('div', 'footer-links-row', ...cols.slice(i, i + COLUMNS_PER_ROW)));
  }
  const group = el('div', `footer-links${title ? ' footer-links-titled' : ''}`);
  if (title) {
    // titled band: the whole band collapses behind its title on mobile
    title.className = 'footer-links-title';
    const toggle = el('button', 'footer-toggle footer-title-toggle', ...title.childNodes);
    toggle.type = 'button';
    title.append(toggle);
    const body = el('div', 'footer-links-body', ...rows);
    group.classList.add('footer-accordion');
    group.append(title, body);
    bindToggle(root, group, toggle, body);
  } else {
    group.append(...rows);
  }
  return group;
}

/* ---------- notice + follow ---------- */

function buildNotice(section) {
  const notice = el('div', 'footer-notice-text');
  notice.append(...section.children);
  return notice;
}

function buildFollow(section) {
  const paras = [...section.querySelectorAll(':scope > p')];
  const iconsP = paras.find((p) => p.querySelector('a img'));
  const labelP = paras.find((p) => p !== iconsP);
  const follow = el('div', 'footer-follow');
  if (labelP) {
    labelP.className = 'footer-follow-label';
    follow.append(labelP);
  }
  if (iconsP) {
    const list = el('ul', 'footer-social');
    iconsP.querySelectorAll('a').forEach((a) => {
      const img = a.querySelector('img');
      if (img && !a.getAttribute('aria-label')) a.setAttribute('aria-label', img.alt);
      list.append(el('li', null, a));
    });
    follow.append(list);
  }
  return follow;
}

/* ---------- info columns ---------- */

function buildInfo(section) {
  const cols = [];
  let col = null;
  [...section.children].forEach((child) => {
    const label = child.tagName === 'P' && isLabelOnly(child);
    if (label || !col) {
      col = el('div', 'footer-info-col');
      cols.push(col);
    }
    if (label) child.className = 'footer-info-title';
    col.append(child);
  });
  return container('footer-info-inner', ...cols);
}

/* ---------- legal bar ---------- */

function buildLegal(section) {
  const copy = section.querySelector(':scope > p');
  if (copy) copy.className = 'footer-copyright';
  const ul = section.querySelector(':scope > ul');
  if (ul) ul.className = 'footer-legal-links';
  return container('footer-legal-inner', copy, ul);
}

/* ---------- mobile sticky bottom bar ---------- */

function buildQuicklinks(section) {
  const bar = el('div', 'footer-quick');
  const lead = section.querySelector(':scope > p');
  if (lead) {
    lead.className = 'footer-quick-lead';
    bar.append(lead);
  }
  const ul = section.querySelector(':scope > ul');
  if (ul) {
    ul.className = 'footer-quick-links';
    ul.querySelectorAll('a').forEach((a) => {
      const text = [...a.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
      const label = el('span', 'footer-quick-label');
      label.append(...text);
      a.append(label);
    });
    bar.append(el('div', 'footer-quick-bar', ul));
  }
  return bar;
}

export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;
  applyLinkTargets(fragment);

  const bands = [];
  let current = null;
  const band = (kind) => {
    if (!current || current.kind !== kind) {
      const inner = container(`footer-${kind}-inner`);
      current = { kind, inner, node: el('div', `footer-band footer-${kind}`, inner) };
      bands.push(current);
    }
    return current.inner;
  };

  [...fragment.querySelectorAll(':scope > div')].forEach((section) => {
    const type = classify(section);
    if (type === 'links') band('main').append(buildLinks(section, block));
    else if (type === 'notice') band('notice').append(buildNotice(section));
    else if (type === 'follow') band('notice').append(buildFollow(section));
    else if (type === 'quicklinks') {
      current = null;
      bands.push({ kind: 'quick', node: buildQuicklinks(section) });
    } else if (type === 'info') {
      current = null;
      bands.push({ kind: 'info', node: el('div', 'footer-band footer-info', buildInfo(section)) });
    } else {
      current = null;
      bands.push({ kind: 'legal', node: el('div', 'footer-band footer-legal', buildLegal(section)) });
    }
  });

  block.append(...bands.map((b) => b.node));

  syncToggles(block);
  isDesktop.addEventListener('change', () => {
    block.querySelectorAll('.footer-accordion.footer-open').forEach((item) => setOpen(item, false));
    syncToggles(block);
  });
}
