/*
 * Tata Capital header / footer fragment helpers.
 * The same fragment (e.g. /tatacapital/nav) is served at different paths:
 *   - AEM author (Universal Editor): /content/exp-mord-agent/tatacapital/nav.plain.html
 *   - local preview:                 /content/tatacapital/nav.plain.html
 *   - Edge Delivery (page / live):   /tatacapital/nav.plain.html
 */

const SITE_ROOT = '/content/exp-mord-agent';

function candidates(path) {
  const rel = path
    .replace(/(\.plain)?\.html$/, '')
    .replace(new RegExp(`^${SITE_ROOT}(?=/)`), '');
  const list = [];
  if (window.location.pathname.startsWith(`${SITE_ROOT}/`)) list.push(`${SITE_ROOT}${rel}`);
  list.push(`/content${rel}`, rel);
  return list;
}

async function fetchFirst(urls) {
  if (!urls.length) return null;
  const resp = await fetch(`${urls[0]}.plain.html`);
  return resp.ok ? resp : fetchFirst(urls.slice(1));
}

/**
 * Universal Editor content stores a linked logo as an image followed by a link whose text is
 * the image's alt text (a paragraph holding only a linked image cannot be authored).
 * Put such images back inside their link. Already linked images are left alone.
 * @param {Element} root fragment body
 */
export function relinkImages(root) {
  root.querySelectorAll('p').forEach((p) => {
    const img = p.querySelector('img');
    if (!img || p.querySelector('a') || p.textContent.trim()) return;
    const next = p.nextElementSibling;
    if (!next || next.tagName !== 'P' || next.querySelectorAll('a').length !== 1) return;
    const link = next.querySelector('a');
    const label = link.textContent.trim();
    if (!label || label !== next.textContent.trim() || label !== (img.alt || '').trim()) return;
    link.textContent = '';
    link.removeAttribute('class');
    link.removeAttribute('title');
    link.append(...p.childNodes);
    p.append(link);
    next.remove();
  });
}

/**
 * Fetches a site fragment as a parsed body, with image URLs resolved against the fragment.
 * @param {string} path fragment path from page metadata, e.g. /tatacapital/nav
 * @returns {Promise<HTMLElement|null>}
 */
export async function fetchSiteFragment(path) {
  const resp = await fetchFirst(candidates(path));
  if (!resp) return null;
  const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');
  // images are referenced relative to the fragment: resolve them against its URL
  doc.querySelectorAll('img[src]').forEach((img) => {
    const url = new URL(img.getAttribute('src'), resp.url);
    img.setAttribute('src', url.pathname + url.search);
  });
  doc.querySelectorAll('source[srcset]').forEach((source) => {
    const url = new URL(source.getAttribute('srcset'), resp.url);
    source.setAttribute('srcset', url.pathname + url.search);
  });
  relinkImages(doc.body);
  return doc.body;
}
