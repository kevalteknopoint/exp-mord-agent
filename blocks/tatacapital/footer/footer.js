/*
 * Tata Capital footer.
 * All copy, links and images come from the footer fragment (footer.plain.html); this file only
 * builds layout chrome, controls (newsletter form, tab toggles, document modal) and behaviour.
 *
 * Fragment sections are recognised by their content (order-independent):
 *   newsletter  - no links: heading + paragraphs (field label, button label, success, errors)
 *   link bar    - a single list of links
 *   columns     - headings, each followed by a list of links
 *   tab group   - heading + list whose items hold nested lists (item = tab, nested list = panel)
 *   follow      - paragraphs of image links (+ heading for the social row)
 *   legal       - list of links + copyright paragraph
 *   documents   - h2 + per-document h3/list of language links (data for the language modal)
 */

// mobile-first: desktop layout (static columns, tab bars) starts at 900px
const isDesktop = window.matchMedia('(width >= 900px)');

let uidCounter = 0;

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  children.filter((c) => c !== null && c !== undefined).forEach((c) => node.append(c));
  return node;
}

function uid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

async function fetchFooter() {
  // metadata-independent: local preview (/content) first, then the EDS / DA site path
  let resp = await fetch('/content/tatacapital/footer.plain.html');
  if (!resp.ok) resp = await fetch('/tatacapital/footer.plain.html');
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
    a.setAttribute('href', href.replace(/#?_blank$/, '').replace(/#$/, ''));
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

/** text of a list item without its nested lists */
function ownText(li) {
  return [...li.childNodes]
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent)
    .join(' ')
    .trim();
}

function classify(section) {
  const links = section.querySelectorAll('a');
  const headings = section.querySelectorAll('h1, h2, h3, h4, h5, h6');
  if (!links.length) return 'newsletter';
  if (section.querySelector(':scope > h2') && section.querySelector(':scope > h3')) return 'documents';
  if (section.querySelector('ul ul')) return 'tabs';
  if (section.querySelector('img')) return 'follow';
  if (headings.length) return 'columns';
  if (section.querySelector(':scope > p')) return 'legal';
  return 'links';
}

function container(...children) {
  return el('div', 'footer-container', ...children);
}

/* ---------- newsletter ---------- */

function buildNewsletter(section) {
  const heading = section.querySelector('h1, h2, h3');
  const paras = [...section.querySelectorAll(':scope > p')];
  const successP = paras.find((p) => p.querySelector('img'));
  const [labelP, buttonP, requiredP, invalidP] = paras.filter((p) => p !== successP);

  const form = el('form', 'footer-newsletter-form');
  form.noValidate = true;
  const inputId = uid('footer-newsletter-email');
  const input = el('input');
  input.type = 'email';
  input.id = inputId;
  input.name = 'email';
  input.autocomplete = 'email';
  const label = el('label');
  label.htmlFor = inputId;
  label.textContent = labelP ? labelP.textContent.trim() : '';
  const error = el('p', 'footer-newsletter-error');
  error.setAttribute('aria-live', 'polite');
  const errorId = uid('footer-newsletter-error');
  error.id = errorId;
  input.setAttribute('aria-describedby', errorId);
  const field = el('div', 'footer-newsletter-field', input, label, error);
  const button = el('button', 'footer-newsletter-button');
  button.type = 'submit';
  button.textContent = buttonP ? buttonP.textContent.trim() : '';
  form.append(field, button);

  const success = el('p', 'footer-newsletter-success');
  if (successP) success.append(...successP.childNodes);
  success.hidden = true;
  success.setAttribute('role', 'status');

  const syncFilled = () => field.classList.toggle('is-filled', input.value.trim() !== '');
  input.addEventListener('focus', () => field.classList.add('is-focused'));
  input.addEventListener('blur', () => { field.classList.remove('is-focused'); syncFilled(); });
  input.addEventListener('input', () => {
    syncFilled();
    if (field.classList.contains('has-error')) {
      field.classList.remove('has-error');
      error.textContent = '';
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    let message = '';
    if (!value) message = requiredP ? requiredP.textContent.trim() : '';
    else if (!input.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      message = invalidP ? invalidP.textContent.trim() : '';
    }
    if (message) {
      field.classList.add('has-error');
      error.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    // no subscription backend: acknowledge locally
    input.removeAttribute('aria-invalid');
    form.hidden = true;
    success.hidden = false;
  });

  const left = el('div', 'footer-newsletter-title', heading);
  const right = el('div', 'footer-newsletter-action', form, success);
  return el('div', 'footer-newsletter', el('div', 'footer-newsletter-card', left, right));
}

/* ---------- simple bands ---------- */

function buildLinkBar(section) {
  const ul = section.querySelector('ul');
  ul.className = 'footer-top-links';
  return el('div', 'footer-top', container(ul));
}

function buildColumns(section) {
  // desktop: static columns; mobile: each heading toggles its list (one open at a time)
  const cols = el('div', 'footer-cols');
  const toggles = [];
  let col = null;
  [...section.children].forEach((child) => {
    if (/^H\d$/.test(child.tagName)) {
      const heading = el('button', 'footer-col-heading');
      heading.type = 'button';
      heading.textContent = child.textContent.trim();
      heading.setAttribute('aria-expanded', 'false');
      col = el('div', 'footer-col', heading);
      cols.append(col);
      toggles.push({ heading, list: null });
    } else if (col) {
      if (child.tagName === 'UL') {
        child.className = 'footer-inline-links';
        child.id = uid('footer-col-list');
        child.hidden = true;
        const entry = toggles[toggles.length - 1];
        entry.list = child;
        entry.heading.setAttribute('aria-controls', child.id);
      }
      col.append(child);
    }
  });
  toggles.forEach((entry) => {
    entry.heading.addEventListener('click', () => {
      if (isDesktop.matches || !entry.list) return;
      const willOpen = entry.list.hidden;
      toggles.forEach((t) => {
        if (t.list) t.list.hidden = true;
        t.heading.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        entry.list.hidden = false;
        entry.heading.setAttribute('aria-expanded', 'true');
      }
    });
  });
  return el('div', 'footer-subsidiaries', container(cols));
}

/* ---------- tab groups ---------- */

function buildPanelContent(list, onDocument) {
  const decorateItems = (ul) => {
    ul.className = 'footer-inline-links';
    [...ul.children].forEach((li) => {
      if (!li.querySelector('a')) {
        const label = li.textContent.trim();
        const trigger = el('button', 'footer-doc-trigger');
        trigger.type = 'button';
        trigger.textContent = label;
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.addEventListener('click', () => onDocument(label, trigger));
        li.textContent = '';
        li.append(trigger);
      }
    });
    return ul;
  };
  const grouped = [...list.children].some((li) => li.querySelector(':scope > ul'));
  if (!grouped) return [decorateItems(list)];
  return [...list.children].map((li) => {
    const sub = el('p', 'footer-panel-subheading');
    sub.textContent = ownText(li);
    return el('div', 'footer-panel-row', sub, decorateItems(li.querySelector(':scope > ul')));
  });
}

function buildTabGroup(section, onDocument) {
  const group = el('div', 'footer-group');
  const headingSrc = section.querySelector('h1, h2, h3, h4, h5, h6');
  const heading = el('p', 'footer-group-heading');
  heading.textContent = headingSrc ? headingSrc.textContent.trim() : '';
  const tabs = el('ul', 'footer-tabs');
  const panels = el('div', 'footer-panels');
  const toggles = [];

  const setOpen = (entry, open) => {
    entry.panel.hidden = !open;
    entry.tab.setAttribute('aria-expanded', String(open));
    entry.title.setAttribute('aria-expanded', String(open));
    entry.tabItem.classList.toggle('is-active', open);
    entry.item.classList.toggle('is-open', open);
  };
  const toggle = (entry) => {
    const willOpen = entry.panel.hidden;
    toggles.forEach((t) => setOpen(t, false));
    if (willOpen) setOpen(entry, true);
  };

  const topList = section.querySelector(':scope > ul');
  [...topList.children].forEach((li) => {
    const tabItem = el('li', 'footer-tab-item');
    const item = el('div', 'footer-panel-item');
    const nested = li.querySelector(':scope > ul');
    if (!nested) {
      // a plain link in the tab bar (+ its mobile accordion title)
      const link = li.querySelector('a');
      const mobileLink = link.cloneNode(true);
      link.className = 'footer-tab footer-tab-link';
      mobileLink.className = 'footer-accordion-title footer-accordion-link';
      tabItem.append(link);
      item.append(mobileLink);
      tabs.append(tabItem);
      panels.append(item);
      return;
    }
    const label = ownText(li);
    const panelId = uid('footer-panel');
    const tab = el('button', 'footer-tab');
    tab.type = 'button';
    tab.textContent = label;
    tab.setAttribute('aria-controls', panelId);
    const title = el('button', 'footer-accordion-title');
    title.type = 'button';
    title.textContent = label;
    title.setAttribute('aria-controls', panelId);
    const panel = el('div', 'footer-panel', ...buildPanelContent(nested, onDocument));
    panel.id = panelId;
    const entry = {
      tab, title, panel, tabItem, item,
    };
    tab.addEventListener('click', () => toggle(entry));
    title.addEventListener('click', () => toggle(entry));
    setOpen(entry, false);
    toggles.push(entry);
    tabItem.append(tab);
    item.append(title, panel);
    tabs.append(tabItem);
    panels.append(item);
  });
  group.append(heading, tabs, panels);
  return group;
}

/* ---------- follow row ---------- */

function buildFollow(section) {
  const cols = [];
  let col = null;
  [...section.children].forEach((child) => {
    const isHeading = /^H\d$/.test(child.tagName);
    const isLogo = child.tagName === 'P' && child.querySelectorAll('a').length === 1 && child.querySelector('img');
    if (isHeading || isLogo || !col) {
      col = el('div', 'footer-follow-col');
      cols.push(col);
    }
    if (isHeading) {
      const heading = el('p', 'footer-follow-heading');
      heading.textContent = child.textContent.trim();
      col.classList.add('footer-social');
      col.append(heading);
    } else if (isLogo) {
      child.className = 'footer-follow-logo';
      col.append(child);
    } else {
      child.className = col.classList.contains('footer-social') ? 'footer-social-links' : 'footer-app-badges';
      col.append(child);
    }
  });
  // sizes come from the source artwork; keep layout stable before images load
  section.querySelectorAll('img').forEach((img) => { img.alt = img.alt || ''; });
  return el('div', 'footer-follow', container(el('div', 'footer-follow-inner', ...cols)));
}

function buildLegal(section) {
  const ul = section.querySelector('ul');
  ul.className = 'footer-legal-links';
  const copy = section.querySelector(':scope > p');
  copy.className = 'footer-copyright';
  return el('div', 'footer-legal', container(el('div', 'footer-legal-inner', ul, copy)));
}

/* ---------- language-specific document modal ---------- */

function parseDocuments(section) {
  const docs = new Map();
  const heading = section.querySelector(':scope > h2');
  const paras = [...section.querySelectorAll(':scope > p')];
  const iconP = paras.find((p) => p.querySelector('img'));
  const [selectP, downloadP] = paras.filter((p) => p !== iconP);
  section.querySelectorAll(':scope > h3').forEach((h3) => {
    const list = h3.nextElementSibling;
    if (!list || list.tagName !== 'UL') return;
    docs.set(h3.textContent.trim().toLowerCase(), {
      title: h3.textContent.trim(),
      files: [...list.querySelectorAll('a')].map((a) => ({ label: a.textContent.trim(), href: a.href })),
    });
  });
  return {
    docs,
    subtitle: heading ? heading.textContent.trim() : '',
    icon: iconP ? iconP.querySelector('img') : null,
    selectLabel: selectP ? selectP.textContent.trim() : '',
    downloadLabel: downloadP ? downloadP.textContent.trim() : '',
  };
}

function buildDocModal(data) {
  const modal = el('div', 'footer-doc-modal');
  modal.hidden = true;
  const dialog = el('div', 'footer-doc-dialog');
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  const titleId = uid('footer-doc-title');
  dialog.setAttribute('aria-labelledby', titleId);
  const close = el('button', 'footer-doc-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  const icon = data.icon ? el('span', 'footer-doc-icon', data.icon) : null;
  const title = el('p', 'footer-doc-title');
  title.id = titleId;
  const subtitle = el('p', 'footer-doc-subtitle');
  subtitle.textContent = data.subtitle;
  const select = el('select', 'footer-doc-select');
  select.setAttribute('aria-label', data.selectLabel);
  const download = el('a', 'footer-doc-download');
  download.textContent = data.downloadLabel;
  // same as source: a download link that opens in place (no new tab)
  download.setAttribute('download', '');
  dialog.append(close, icon, title, subtitle, el('div', 'footer-doc-select-wrap', select), download);
  modal.append(dialog);

  let lastTrigger = null;
  const setDownload = () => {
    const href = select.value;
    if (href) {
      download.href = href;
      download.removeAttribute('aria-disabled');
    } else {
      download.removeAttribute('href');
      download.setAttribute('aria-disabled', 'true');
    }
  };
  const hide = () => {
    modal.hidden = true;
    document.body.classList.remove('footer-doc-modal-open');
    if (lastTrigger) lastTrigger.focus();
  };
  select.addEventListener('change', setDownload);
  close.addEventListener('click', hide);
  modal.addEventListener('click', (e) => { if (e.target === modal) hide(); });
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });

  const open = (label, trigger) => {
    const doc = data.docs.get(label.toLowerCase());
    if (!doc) return;
    lastTrigger = trigger;
    title.textContent = doc.title;
    select.textContent = '';
    const placeholder = el('option');
    placeholder.value = '';
    placeholder.textContent = data.selectLabel;
    select.append(placeholder);
    doc.files.forEach((f) => {
      const opt = el('option');
      opt.value = f.href;
      opt.textContent = f.label;
      select.append(opt);
    });
    setDownload();
    modal.hidden = false;
    document.body.classList.add('footer-doc-modal-open');
    select.focus();
  };
  return { modal, open };
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;
  applyLinkTargets(fragment);

  const sections = [...fragment.children].filter((c) => c.tagName === 'DIV');
  const docSection = sections.find((s) => classify(s) === 'documents');
  const docModal = docSection ? buildDocModal(parseDocuments(docSection)) : null;
  const openDocument = (label, trigger) => { if (docModal) docModal.open(label, trigger); };

  const root = el('div', 'footer-root');
  const lower = el('div', 'footer-lower');
  const groups = el('div', 'footer-groups');
  let newsletter = null;
  sections.forEach((section) => {
    switch (classify(section)) {
      case 'newsletter': newsletter = buildNewsletter(section); break;
      case 'links': root.append(buildLinkBar(section)); break;
      case 'columns': root.append(buildColumns(section)); break;
      case 'tabs': groups.append(buildTabGroup(section, openDocument)); break;
      case 'follow': lower.append(buildFollow(section)); break;
      case 'legal': lower.append(buildLegal(section)); break;
      default: break;
    }
  });
  if (groups.children.length) lower.prepend(el('div', 'footer-groups-band', container(groups)));
  root.append(lower);

  if (newsletter) block.append(newsletter);
  block.append(root);
  if (docModal) block.append(docModal.modal);
}
