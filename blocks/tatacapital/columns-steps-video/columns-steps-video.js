/*
 * Columns Steps Video
 * One row, two cells.
 *  - Steps cell: an ordered/unordered list of step titles (one item per step; "Step N"
 *    labels are added) and a CTA link. The steps animate as an auto-advancing timeline
 *    (source: progress ring fills over 5s, the step completes, the next one starts; loops).
 *  - Video cell: poster image and a YouTube (or other video) link. The play button opens
 *    the video in a modal dialog.
 */

const STEP_DURATION = 5000;
const STEP_ICONS = [1, 2, 3, 4, 5, 2];
const iconUrl = (name) => new URL(`./icons/${name}.svg`, import.meta.url).href;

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

function embedUrl(href) {
  const id = youtubeId(href);
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : href;
}

function createImg(src, alt, className) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  if (className) img.className = className;
  return img;
}

function startTimeline(block, items) {
  let index = 0;
  let start = null;
  let visible = false;
  let raf = null;

  const setState = () => {
    items.forEach((li, i) => {
      li.classList.toggle('is-completed', i < index);
      li.classList.toggle('is-active', i === index);
      if (i === index) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.style.setProperty('--step-progress', '0%');
    });
  };

  const tick = (now) => {
    if (start === null) start = now;
    const pct = Math.min(((now - start) / STEP_DURATION) * 100, 100);
    items[index].style.setProperty('--step-progress', `${pct}%`);
    if (pct >= 100) {
      index = (index + 1) % items.length;
      start = now;
      setState();
    }
    raf = visible ? requestAnimationFrame(tick) : null;
  };

  setState();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible && !raf) {
      start = null;
      raf = requestAnimationFrame(tick);
    }
  });
  observer.observe(block);
}

function decorateSteps(block, cell) {
  cell.classList.add('columns-steps-video-steps');
  const list = cell.querySelector('ol, ul');
  if (!list) return;
  list.classList.add('columns-steps-video-list');
  const items = [...list.children];
  items.forEach((li, i) => {
    li.classList.add('columns-steps-video-step');

    const marker = document.createElement('div');
    marker.className = 'columns-steps-video-step-marker';
    marker.setAttribute('aria-hidden', 'true');
    const progress = document.createElement('div');
    progress.className = 'columns-steps-video-step-progress';
    const icons = document.createElement('div');
    icons.className = 'columns-steps-video-step-icons';
    const iconIn = document.createElement('span');
    iconIn.className = 'columns-steps-video-step-icon';
    iconIn.append(createImg(iconUrl(`steps-icon-${STEP_ICONS[i % STEP_ICONS.length]}`), '', 'columns-steps-video-step-icon-img'));
    icons.append(createImg(iconUrl('steps-green-ticks'), '', 'columns-steps-video-step-tick'), iconIn);
    marker.append(progress, icons);

    const title = document.createElement('span');
    title.className = 'columns-steps-video-step-title';
    title.append(...li.childNodes);
    // drop an authored "Step N" prefix to avoid duplicating the generated label
    const strong = title.querySelector('strong');
    if (strong && /^step\s*\d+$/i.test(strong.textContent.trim())) strong.remove();
    const label = document.createElement('span');
    label.className = 'columns-steps-video-step-label';
    label.textContent = `Step ${i + 1}`;
    const text = document.createElement('div');
    text.className = 'columns-steps-video-step-text';
    text.append(label, title);

    li.append(marker, text);
  });

  cell.querySelectorAll('a').forEach((a) => {
    if (list.contains(a)) return;
    a.classList.add('columns-steps-video-cta');
    a.closest('p')?.classList.add('columns-steps-video-cta-wrap');
  });

  if (items.length) startTimeline(block, items);
}

function createModal(href, title) {
  const dialog = document.createElement('dialog');
  dialog.className = 'columns-steps-video-modal';
  dialog.setAttribute('aria-label', title);
  const content = document.createElement('div');
  content.className = 'columns-steps-video-modal-content';
  // initial focus lands on the dialog content (source shows no focus ring on open)
  content.tabIndex = -1;
  content.setAttribute('autofocus', '');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'columns-steps-video-modal-close';
  close.setAttribute('aria-label', 'Close video');
  const frame = document.createElement('div');
  frame.className = 'columns-steps-video-modal-frame';
  content.append(close, frame);
  dialog.append(content);

  dialog.addEventListener('close', () => {
    frame.textContent = '';
    document.body.classList.remove('columns-steps-video-modal-open');
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('.columns-steps-video-modal-close')) dialog.close();
  });

  const open = () => {
    const iframe = document.createElement('iframe');
    iframe.src = embedUrl(href);
    iframe.title = title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.setAttribute('allowfullscreen', '');
    frame.append(iframe);
    document.body.classList.add('columns-steps-video-modal-open');
    dialog.showModal();
  };
  return { dialog, open };
}

function decorateVideo(cell) {
  cell.classList.add('columns-steps-video-media');
  const link = [...cell.querySelectorAll('a')].find((a) => youtubeId(a.href) || /\.(mp4|webm)$/i.test(a.href));
  const picture = cell.querySelector('picture');
  if (!link) return;
  const { href } = link;
  const linkText = link.textContent.trim();
  const title = linkText && !/^https?:/i.test(linkText) ? linkText : 'Play video';

  const player = document.createElement('div');
  player.className = 'columns-steps-video-player';
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'columns-steps-video-play';
  play.setAttribute('aria-label', title);
  play.setAttribute('aria-haspopup', 'dialog');
  play.append(createImg(iconUrl('step-video-play'), '', 'columns-steps-video-play-icon'));
  if (picture) player.append(picture);
  player.append(play);

  const { dialog, open } = createModal(href, title);
  play.addEventListener('click', open);
  if (picture) picture.addEventListener('click', open);

  link.closest('p')?.remove();
  link.remove();
  cell.querySelectorAll('p').forEach((p) => {
    if (!p.textContent.trim() && !p.children.length) p.remove();
  });
  cell.prepend(player);
  cell.append(dialog);
}

export default function decorate(block) {
  const row = block.firstElementChild;
  if (!row) return;
  row.classList.add('columns-steps-video-row');
  const cells = [...row.children];
  const videoCell = cells.find((c) => c.querySelector('picture') && !c.querySelector('ol, ul'))
    || cells.find((c) => [...c.querySelectorAll('a')].some((a) => youtubeId(a.href)));
  const stepsCell = cells.find((c) => c !== videoCell) || cells[0];
  if (stepsCell) decorateSteps(block, stepsCell);
  if (videoCell && videoCell !== stepsCell) decorateVideo(videoCell);
}
