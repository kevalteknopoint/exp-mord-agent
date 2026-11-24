/* eslint-disable */
/* global WebImporter */

/**
 * IndiaFirst Life link transformer (afterTransform).
 * Internal page links (www.indiafirstlife.com/<path> or root-relative /<path>) are rewritten to
 * /indiafirstlife/<path>, the home page to /indiafirstlife. Assets (DAM, PDFs, images) and links
 * to other hosts stay absolute on their origin.
 */

const ORIGIN = 'https://www.indiafirstlife.com';
const SITE_HOSTS = ['www.indiafirstlife.com', 'indiafirstlife.com'];
const CONTENT_PREFIX = '/indiafirstlife';

export function rewriteHref(href) {
  if (!href) return href;
  const trimmed = href.trim();
  if (/^(#|tel:|mailto:|javascript:|sms:|whatsapp:)/i.test(trimmed)) return href;

  let url;
  try {
    url = new URL(trimmed, `${ORIGIN}/`);
  } catch (e) {
    return href;
  }
  const isAbsolute = /^(https?:)?\/\//i.test(trimmed);
  if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return href;
  if (!/^https?:$/.test(url.protocol)) return href;

  let path = url.pathname;
  if (path === CONTENT_PREFIX || path.startsWith(`${CONTENT_PREFIX}/`)) return href;

  // assets stay absolute on the source origin
  const lastSeg = path.split('/').pop();
  const ext = lastSeg.includes('.') ? lastSeg.split('.').pop().toLowerCase() : '';
  if (path.startsWith('/content/dam/') || (ext && ext !== 'html' && ext !== 'htm')) {
    return `${ORIGIN}${path}${url.search}${url.hash}`;
  }

  path = path.replace(/^\/content\/indiafirstlife(\/en)?/, '').replace(/\.html?$/, '').replace(/\/$/, '');
  if (path === '' || path === '/index') return `${CONTENT_PREFIX}${url.search}${url.hash}`;
  return `${CONTENT_PREFIX}${path}${url.search}${url.hash}`;
}

// eslint-disable-next-line no-unused-vars
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  [...element.querySelectorAll('a[href]')].forEach((a) => {
    const href = a.getAttribute('href');
    // links the importer made absolute against the local proxy host
    const local = href.match(/^https?:\/\/localhost(:\d+)?(\/.*)?$/i);
    const next = rewriteHref(local ? (local[2] || '/') : href);
    if (next !== href) a.setAttribute('href', next);
  });
}
