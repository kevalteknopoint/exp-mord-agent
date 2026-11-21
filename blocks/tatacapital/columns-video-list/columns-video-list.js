/*
 * Columns Video List
 * One row, two cells.
 *  - Featured cell: poster image, tag, heading, description, duration, video link.
 *  - Playlist cell: one entry per video. Either list items, or a flat sequence where each
 *    image starts a new entry (image, title, duration, video link).
 * Like the source (.related-video-box), every play button opens the video in a modal
 * (YouTube embed), and the featured video gets a Share menu (WhatsApp, Facebook, X, Copy).
 */

const BLOCK = 'columns-video-list';

const PLAY_ICON = '<svg viewBox="0 0 22 26" aria-hidden="true" focusable="false"><path d="M21 13 1.5 24.5v-23z" fill="currentColor"/></svg>';
const SHARE_ICON = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="9.5" cy="2.2" r="1.6"/><circle cx="2.5" cy="6" r="1.6"/><circle cx="9.5" cy="9.8" r="1.6"/><path d="M3.9 5.2 8.1 3M3.9 6.8l4.2 2.2"/></g></svg>';
const COPY_ICON = '<svg viewBox="0 0 14 14" width="18" height="18" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.1"><rect x="4.5" y="4.5" width="8" height="8" rx="1.5"/><path d="M9.5 4.5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v5A1.5 1.5 0 0 0 3 9.5h1.5"/></g></svg>';

const SOCIAL = [
  { key: 'whatsapp', label: 'Share on WhatsApp', href: (u) => `https://api.whatsapp.com/send?text=${u}` },
  { key: 'facebook', label: 'Share on Facebook', href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { key: 'twitter-x', label: 'Share on X', href: (u) => `https://twitter.com/intent/tweet?url=${u}` },
];

const DURATION = /^\s*\d{1,2}:\d{2}(?::\d{2})?\s*$/;

let menuCount = 0;

function youtubeId(url) {
  try {
    const u = new URL(url, window.location.href);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0];
    if (u.hostname.includes('youtube')) {
      if (u.searchParams.get('v')) return u.searchParams.get('v');
      const m = u.pathname.match(/\/(?:embed|shorts|v)\/([^/?#]+)/);
      if (m) return m[1];
    }
  } catch (e) {
    // invalid url
  }
  return null;
}

const isVideoLink = (a) => !!youtubeId(a.href) || /\.(mp4|webm)(\?|$)/i.test(a.href);

function embedUrl(href) {
  const id = youtubeId(href);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : href;
}

function shareUrl(href) {
  const id = youtubeId(href);
  return id ? `https://www.youtube.com/embed/${id}` : href;
}

function cleanEmpty(root) {
  root.querySelectorAll('p').forEach((p) => {
    if (!p.textContent.trim() && !p.querySelector('picture, img')) p.remove();
  });
}

/* detach a picture from its (otherwise empty) authored paragraph */
function takePicture(root) {
  const picture = root.querySelector('picture');
  if (!picture) return null;
  const parent = picture.parentElement;
  if (parent && parent !== root && parent.tagName === 'P' && !parent.textContent.trim()) parent.remove();
  else picture.remove();
  return picture;
}

/* poster + centred play button (source .media-holder > img + button.media-figure) */
function buildMedia(picture, href, title) {
  const media = document.createElement('div');
  media.className = `${BLOCK}-media`;
  if (picture) media.append(picture);
  const play = document.createElement('button');
  play.type = 'button';
  play.className = `${BLOCK}-play`;
  play.dataset.video = href;
  play.dataset.title = title;
  play.setAttribute('aria-label', `Play video: ${title}`);
  play.innerHTML = PLAY_ICON;
  media.append(play);
  return media;
}

/* source .new-share-bundle: Share button + .share-bundle-menu */
function buildShare(href) {
  const wrap = document.createElement('div');
  wrap.className = `${BLOCK}-share-wrap`;
  const share = document.createElement('button');
  share.type = 'button';
  share.className = `${BLOCK}-share`;
  share.innerHTML = `Share ${SHARE_ICON}`;
  share.setAttribute('aria-expanded', 'false');

  const url = shareUrl(href);
  const menu = document.createElement('div');
  menuCount += 1;
  menu.className = `${BLOCK}-share-menu`;
  menu.id = `${BLOCK}-share-menu-${menuCount}`;
  menu.hidden = true;
  share.setAttribute('aria-controls', menu.id);
  const base = window.hlx?.codeBasePath || '';
  SOCIAL.forEach(({ key, label, href: build }) => {
    const a = document.createElement('a');
    a.className = `${BLOCK}-social`;
    a.href = build(encodeURIComponent(url));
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
  copy.dataset.url = url;
  menu.append(copy);
  wrap.append(share, menu);
  return wrap;
}

function decorateFeatured(cell) {
  cell.classList.add(`${BLOCK}-featured`);
  const link = [...cell.querySelectorAll('a')].find(isVideoLink);
  const heading = cell.querySelector('h1, h2, h3, h4, h5, h6');
  const title = heading ? heading.textContent.trim() : (link?.textContent.trim() || 'video');
  const href = link ? link.href : '';
  if (link) (link.closest('p') || link).remove();
  const media = buildMedia(takePicture(cell), href, title);

  const top = document.createElement('div');
  top.className = `${BLOCK}-top`;
  top.append(...cell.childNodes);
  cleanEmpty(top);
  const children = [...top.children];
  const headingIdx = heading ? children.indexOf(heading) : -1;
  children.forEach((el, i) => {
    if (el.tagName !== 'P') return;
    if (DURATION.test(el.textContent)) el.classList.add(`${BLOCK}-duration`);
    else if (i < headingIdx) el.classList.add(`${BLOCK}-tag`);
  });

  const text = document.createElement('div');
  text.className = `${BLOCK}-text`;
  text.append(top);
  if (href) {
    const bottom = document.createElement('div');
    bottom.className = `${BLOCK}-bottom`;
    bottom.append(buildShare(href));
    text.append(bottom);
  }
  cell.append(media, text);
}

function collectEntries(cell) {
  const list = cell.querySelector('ul, ol');
  if (list) return [...list.children].map((li) => [...li.childNodes]);
  const entries = [];
  let current = null;
  [...cell.children].forEach((el) => {
    if (el.querySelector('picture') || el.tagName === 'PICTURE' || !current) {
      current = [];
      entries.push(current);
    }
    current.push(el);
  });
  return entries;
}

function decoratePlaylist(cell) {
  cell.classList.add(`${BLOCK}-playlist`);
  const ul = document.createElement('ul');
  ul.className = `${BLOCK}-items`;
  collectEntries(cell).forEach((nodes) => {
    const holder = document.createElement('div');
    holder.append(...nodes);
    const link = [...holder.querySelectorAll('a')].find(isVideoLink) || holder.querySelector('a');
    if (!link && !holder.textContent.trim()) return;
    const href = link ? link.href : '';
    const linkText = link ? link.textContent.trim() : '';
    if (link) (link.closest('p') || link).remove();
    const picture = takePicture(holder);
    cleanEmpty(holder);
    const titleEl = holder.querySelector('h1, h2, h3, h4, h5, h6')
      || [...holder.querySelectorAll('p')].find((p) => !DURATION.test(p.textContent) && p.textContent.trim());
    if (titleEl) titleEl.classList.add(`${BLOCK}-item-title`);
    holder.querySelectorAll('p').forEach((p) => {
      if (DURATION.test(p.textContent)) p.classList.add(`${BLOCK}-duration`);
    });
    const title = titleEl ? titleEl.textContent.trim() : linkText;

    const li = document.createElement('li');
    li.className = `${BLOCK}-item`;
    const text = document.createElement('div');
    text.className = `${BLOCK}-text`;
    const top = document.createElement('div');
    top.className = `${BLOCK}-top`;
    top.append(...holder.childNodes);
    text.append(top);
    li.append(buildMedia(picture, href, title), text);
    ul.append(li);
  });
  cell.textContent = '';
  cell.append(ul);
}

/* one modal per block (source #video-modal-product popover) */
function getModal(block) {
  let dialog = block.querySelector(`.${BLOCK}-modal`);
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.className = `${BLOCK}-modal`;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = `${BLOCK}-modal-close`;
  close.setAttribute('aria-label', 'Close dialog');
  const frame = document.createElement('div');
  frame.className = `${BLOCK}-modal-frame`;
  dialog.append(close, frame);
  dialog.addEventListener('close', () => {
    frame.textContent = '';
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest(`.${BLOCK}-modal-close`)) dialog.close();
  });
  block.append(dialog);
  return dialog;
}

function openVideo(block, href, title) {
  if (!href) return;
  const dialog = getModal(block);
  const frame = dialog.querySelector(`.${BLOCK}-modal-frame`);
  let player;
  if (youtubeId(href)) {
    player = document.createElement('iframe');
    player.src = embedUrl(href);
    player.title = title;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.setAttribute('allowfullscreen', '');
  } else {
    player = document.createElement('video');
    player.src = href;
    player.controls = true;
    player.autoplay = true;
  }
  frame.textContent = '';
  frame.append(player);
  dialog.setAttribute('aria-label', title);
  dialog.showModal();
}

function closeMenus(block, except) {
  block.querySelectorAll(`.${BLOCK}-share[aria-expanded="true"]`).forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.nextElementSibling.hidden = true;
  });
}

function initEvents(block) {
  block.addEventListener('click', async (e) => {
    const media = e.target.closest(`.${BLOCK}-media`);
    if (media && (e.target.closest(`.${BLOCK}-play`) || e.target.closest('picture'))) {
      const btn = media.querySelector(`.${BLOCK}-play`);
      openVideo(block, btn.dataset.video, btn.dataset.title);
      return;
    }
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
    if (!e.target.closest(`.${BLOCK}-share-wrap`)) closeMenus(block);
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
  const row = block.firstElementChild;
  if (!row) return;
  row.classList.add(`${BLOCK}-row`);
  const [featuredCell, playlistCell] = [...row.children];
  if (featuredCell) decorateFeatured(featuredCell);
  if (playlistCell) decoratePlaylist(playlistCell);
  initEvents(block);
}
