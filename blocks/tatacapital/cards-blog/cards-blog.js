import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/*
 * Cards Blog
 * Multi-item slider of blog cards: one row per post. Cells: photo, text
 * (tag paragraph, linked H3 title, date paragraph). A Share button is added that opens a
 * menu (WhatsApp, Facebook, X, Copy link), like the source .share-bundle-menu.
 */

const BLOCK = 'cards-blog';

const SHARE_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="9.5" cy="2.2" r="1.6"/><circle cx="2.5" cy="6" r="1.6"/><circle cx="9.5" cy="9.8" r="1.6"/><path d="M3.9 5.2 8.1 3M3.9 6.8l4.2 2.2"/></g></svg>';
const COPY_ICON = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="4.5" y="4.5" width="8" height="8" rx="1.5"/><path d="M9.5 4.5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v5A1.5 1.5 0 0 0 3 9.5h1.5"/></g></svg>';

const SOCIAL = [
  { key: 'whatsapp', label: 'Share on WhatsApp', href: (u) => `https://api.whatsapp.com/send?text=${u}` },
  { key: 'facebook', label: 'Share on Facebook', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { key: 'twitter-x', label: 'Share on X', href: (u) => `https://twitter.com/intent/tweet?url=${u}` },
];

function initSlider(block, track) {
  const viewport = document.createElement('div');
  viewport.className = `${BLOCK}-viewport`;
  track.parentNode.insertBefore(viewport, track);
  viewport.append(track);

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = `${BLOCK}-prev`;
  prev.setAttribute('aria-label', 'Previous');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = `${BLOCK}-next`;
  next.setAttribute('aria-label', 'Next');
  const dots = document.createElement('ol');
  dots.className = `${BLOCK}-dots`;

  const controls = document.createElement('div');
  controls.className = `${BLOCK}-controls`;
  controls.append(prev, dots, next);
  block.append(controls);

  const items = [...track.children];
  const offset = (item) => item.offsetLeft - items[0].offsetLeft;
  const perPage = () => {
    const first = items[0];
    if (!first || !first.offsetWidth) return 1;
    const style = getComputedStyle(track);
    const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const inner = track.clientWidth - pad;
    return Math.max(1, Math.round(inner / first.offsetWidth));
  };
  const pageCount = () => Math.max(1, Math.ceil(items.length / perPage()));
  const currentPage = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (max > 0 && track.scrollLeft >= max - 2) return pageCount() - 1;
    let nearest = 0;
    items.forEach((item, i) => {
      if (Math.abs(offset(item) - track.scrollLeft)
        < Math.abs(offset(items[nearest]) - track.scrollLeft)) nearest = i;
    });
    return Math.floor(nearest / perPage());
  };
  const goTo = (page) => {
    const p = Math.min(Math.max(page, 0), pageCount() - 1);
    const item = items[p * perPage()];
    if (item) track.scrollTo({ left: offset(item), behavior: 'smooth' });
  };

  const update = () => {
    const page = currentPage();
    [...dots.children].forEach((dot, i) => {
      dot.querySelector('button').setAttribute('aria-current', i === page ? 'true' : 'false');
    });
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    controls.hidden = pageCount() < 2;
  };

  const renderDots = () => {
    dots.textContent = '';
    for (let i = 0; i < pageCount(); i += 1) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Go to page ${i + 1}`);
      btn.dataset.page = i;
      li.append(btn);
      dots.append(li);
    }
    update();
  };

  dots.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-page]');
    if (btn) goTo(Number(btn.dataset.page));
  });
  prev.addEventListener('click', () => goTo(currentPage() - 1));
  next.addEventListener('click', () => goTo(currentPage() + 1));
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }, { passive: true });
  new ResizeObserver(renderDots).observe(track);
  renderDots();
}

function buildShareMenu(link, index) {
  const url = encodeURIComponent(link.href);
  const menu = document.createElement('div');
  menu.className = `${BLOCK}-share-menu`;
  menu.id = `${BLOCK}-share-menu-${index}`;
  menu.hidden = true;
  const base = window.hlx?.codeBasePath || '';
  SOCIAL.forEach(({ key, label, href }) => {
    const a = document.createElement('a');
    a.className = `${BLOCK}-social`;
    a.href = href(url);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', label);
    const img = document.createElement('img');
    img.src = `${base}/blocks/tatacapital/${BLOCK}/share-${key}.svg`;
    img.alt = '';
    img.width = 22;
    img.height = 22;
    img.loading = 'lazy';
    a.append(img);
    menu.append(a);
  });
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = `${BLOCK}-social ${BLOCK}-copy`;
  copy.innerHTML = `${COPY_ICON}<span>Copy</span>`;
  copy.dataset.url = link.href;
  menu.append(copy);
  return menu;
}

function addShare(li, index) {
  const link = li.querySelector('h1 a, h2 a, h3 a, h4 a, h5 a, h6 a') || li.querySelector('a');
  const body = li.querySelector(`.${BLOCK}-item-body`);
  if (!body) return;
  const paras = [...body.querySelectorAll(':scope > p')];
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  const children = [...body.children];
  const headingIdx = heading ? children.indexOf(heading) : -1;
  const before = paras.filter((p) => children.indexOf(p) < headingIdx);
  const after = paras.filter((p) => !before.includes(p));
  before.forEach((p) => p.classList.add(`${BLOCK}-tag`));
  const footer = document.createElement('div');
  footer.className = `${BLOCK}-footer`;
  after.forEach((p) => {
    p.classList.add(`${BLOCK}-date`);
    footer.append(p);
  });
  if (link) {
    const share = document.createElement('button');
    share.type = 'button';
    share.className = `${BLOCK}-share`;
    share.innerHTML = `Share ${SHARE_ICON}`;
    share.setAttribute('aria-expanded', 'false');
    const menu = buildShareMenu(link, index);
    share.setAttribute('aria-controls', menu.id);
    footer.append(share, menu);
  }
  body.append(footer);
}

function closeMenus(block, except) {
  block.querySelectorAll(`.${BLOCK}-share[aria-expanded="true"]`).forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.nextElementSibling.hidden = true;
  });
}

function initShare(block) {
  block.addEventListener('click', async (e) => {
    const share = e.target.closest(`.${BLOCK}-share`);
    if (share) {
      const open = share.getAttribute('aria-expanded') !== 'true';
      closeMenus(block, share);
      share.setAttribute('aria-expanded', String(open));
      share.nextElementSibling.hidden = !open;
      return;
    }
    const copy = e.target.closest(`.${BLOCK}-copy`);
    if (copy) {
      const label = copy.querySelector('span');
      try {
        await navigator.clipboard.writeText(copy.dataset.url);
        label.textContent = 'Copied';
        setTimeout(() => { label.textContent = 'Copy'; }, 2000);
      } catch (err) {
        // clipboard unavailable
      }
    }
  });
  document.addEventListener('click', (e) => {
    if (!block.contains(e.target) || !e.target.closest(`.${BLOCK}-footer`)) closeMenus(block);
  });
  block.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = block.querySelector(`.${BLOCK}-share[aria-expanded="true"]`);
    if (!open) return;
    closeMenus(block);
    open.focus();
  });
}

export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = `${BLOCK}-track`;

  [...block.children].forEach((row, index) => {
    const li = document.createElement('li');
    li.className = `${BLOCK}-item`;
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = `${BLOCK}-item-image`;
      else if (!cell.textContent.trim() && !cell.children.length) cell.remove();
      else cell.className = `${BLOCK}-item-body`;
    });
    addShare(li, index);
    track.append(li);
  });

  track.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });

  block.textContent = '';
  block.append(track);
  initSlider(block, track);
  initShare(block);
}
