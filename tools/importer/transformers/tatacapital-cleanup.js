/* eslint-disable */
/* global WebImporter */

/**
 * Tata Capital cleanup transformer.
 *
 * beforeTransform: removes global chrome, widgets, pop-ups and carousel clones
 *   that would otherwise be picked up by block parsers. None of these removals
 *   touch the elements (or the sibling order) used by the section selectors in
 *   page-templates.json.
 * afterTransform: removes spacer containers (deferred so nth-of-type section
 *   fallbacks stay stable), non-content tags, tracking attributes; rewrites
 *   internal links to /tatacapital/... and absolutises image URLs.
 */

const ORIGIN = 'https://www.tatacapital.com';
const SITE_HOSTS = ['www.tatacapital.com', 'tatacapital.com'];
const CONTENT_PREFIX = '/tatacapital';

function removeAll(root, selectors) {
  selectors.forEach((sel) => {
    let els = [];
    try {
      els = [...root.querySelectorAll(sel)];
    } catch (e) {
      return;
    }
    els.forEach((el) => el.remove());
  });
}

/** Remove the closest ancestor matching wrapperSel of every element matching sel. */
function removeWrapper(root, sel, wrapperSel) {
  [...root.querySelectorAll(sel)].forEach((el) => {
    const wrapper = el.closest(wrapperSel) || el;
    wrapper.remove();
  });
}

function hasMedia(el) {
  return !!el.querySelector('img, picture, video, iframe, svg, table, hr');
}

function rewriteHref(href) {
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
  // Already rewritten
  if (path === CONTENT_PREFIX || path.startsWith(`${CONTENT_PREFIX}/`)) return href;
  // Online application journeys (/online/...) are an app on the source site, not pages
  if (path.startsWith('/online/')) {
    return `${ORIGIN}${path}${url.search}${url.hash === '#!' ? '' : url.hash}`;
  }
  // Assets (DAM, pdfs, images...) stay absolute on the source origin
  const lastSeg = path.split('/').pop();
  const ext = lastSeg.includes('.') ? lastSeg.split('.').pop().toLowerCase() : '';
  if (path.startsWith('/content/dam/') || (ext && ext !== 'html' && ext !== 'htm')) {
    return `${ORIGIN}${path}${url.search}${url.hash}`;
  }

  path = path.replace(/\.html?$/i, '');
  path = path.replace(/\/index$/i, '/');
  path = path.replace(/\/+$/, '');
  const newPath = path ? `${CONTENT_PREFIX}${path}` : CONTENT_PREFIX;
  return `${newPath}${url.search}${url.hash}`;
}

function resolveImageSrc(img) {
  const lazyAttrs = ['data-src', 'data-lazy-src', 'data-lazy', 'data-original', 'data-srcset', 'data-desktop-src', 'data-img'];
  let src = img.getAttribute('src') || '';
  const isPlaceholder = !src || src.startsWith('data:') || /blank|placeholder|spacer|lazy|src-validator/i.test(src);
  if (isPlaceholder) {
    for (const attr of lazyAttrs) {
      const v = img.getAttribute(attr);
      if (v && v.trim()) {
        src = v.trim().split(',')[0].trim().split(/\s+/)[0];
        break;
      }
    }
  }
  if (!src && img.getAttribute('srcset')) {
    src = img.getAttribute('srcset').split(',')[0].trim().split(/\s+/)[0];
  }
  if (src) {
    // Root-relative and protocol-relative URLs -> absolute tatacapital.com URLs
    if (src.startsWith('//')) src = `https:${src}`;
    else if (src.startsWith('/')) src = `${ORIGIN}${src}`;
    img.setAttribute('src', src);
  }
  lazyAttrs.forEach((a) => img.removeAttribute(a));
  img.removeAttribute('srcset');
  img.removeAttribute('loading');
}

export default function transform(hookName, element, payload) {
  const root = element;

  // onLoad runs on the live page before html2md unwraps class-less spans: the
  // source bolds the second half of headings with such a span, keep it as <strong>.
  if (hookName === 'onLoad') {
    [...root.querySelectorAll('h1 > span:not([class]), h2 > span:not([class]), h3 > span:not([class])')].forEach((span) => {
      const text = span.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      const strong = root.ownerDocument.createElement('b'); // html2md strips <strong> from headings
      strong.textContent = text;
      span.replaceWith(' ', strong);
    });
  }

  if (hookName === 'beforeTransform') {
    // Resolve lazy images first so parsers see real src values.
    [...root.querySelectorAll('img')].forEach(resolveImageSrc);

    // Global header (static header experience fragment incl. app strip + mega menu)
    removeWrapper(root, '.cmp-experiencefragment--static-header-blue-ef', 'div.experiencefragment');
    removeAll(root, ['header#headerStactionEF', 'header.header']);

    // Breadcrumb
    removeWrapper(root, 'nav.breadcrumb', 'div.customcontainer');
    removeAll(root, ['.cmp-breadcrumb', 'nav.breadcrumb']);

    // Newsletter sign-up band above the footer
    removeWrapper(root, '.cmp-experiencefragment--newsletter', 'div.experiencefragment');
    removeAll(root, ['#newsletter']);

    // Global footer, right sticky buttons (Download Our Apps / Free Credit Score),
    // thank-you subscribe popup
    removeWrapper(root, '.cmp-experiencefragment--footer-experience-fragment', 'div.experiencefragment');
    removeWrapper(root, '.cmp-experiencefragment--right-sticky-buttons', 'div.experiencefragment');
    removeWrapper(root, '.cmp-experiencefragment--thankyou-popup', 'div.experiencefragment');
    removeWrapper(root, '.cmp-experiencefragment--down-load-popup', 'div.experiencefragment');
    removeAll(root, ['footer', 'div.footer', '.custom-sticky-widget', '.thankyou-popup-modal', '.download-app-popup']);

    // Notifications, offers drawer, floating widgets (chat, Ask TIA, accessibility)
    removeAll(root, [
      'div.moengage',
      'div.looking-for-offers-popup',
      '#offers-modal',
      '.chatbot-box',
      '.ask-tia-wrap',
      '#tpawContainer',
      '.tpaw-widget-container',
      '#smartsearch-react-root',
      '.target_content',
      '[id^="batBeacon"]',
      '#criteo-tags-div',
      '#tc-language-change-hint',
      '.tc-media-a11y-note',
    ]);

    // Sub-nav Apply / OTP / Terms pop-ups (keep the sub-nav links themselves)
    removeAll(root, ['.subnav-apply-popup', '.subnav-consent-modal', '.subnav-mobile-journey-modal']);

    // Video / generic modals and slick carousel clones
    removeAll(root, ['.popover-modal', '.slick-cloned']);

    // FAQ "Read More / Read Less" toggle buttons (the accordion shows every item)
    removeAll(root, ['.faq-list-load', '#jsFaqLoadMore', '#jsFaqLoadLess']);

    // The source wraps some containers in <ul> without <li> (e.g. the features
    // slider); unwrap them so headings and blocks don't end up inside a list.
    // Lists that only wrap another list (e.g. ul.check-loan-eligibility-points > ul) stay.
    [...root.querySelectorAll('ul')].forEach((ul) => {
      if (![...ul.children].some((c) => c.tagName === 'DIV')) return;
      ul.replaceWith(...ul.childNodes);
    });

    // Non-content tags
    removeAll(root, ['script', 'style', 'noscript', 'link', 'meta[http-equiv]']);

    // Body-level tracking iframes (not inside the page content)
    [...root.querySelectorAll('iframe')].forEach((f) => {
      if (!f.closest('#main-content')) f.remove();
    });

    // Empty wrappers left behind at body level (e.g. chatbot wrapper)
    [...root.children].forEach((c) => {
      if (c.tagName === 'DIV' && c.textContent.replace(/\s+/g, '') === '' && !hasMedia(c)) c.remove();
    });
  }

  if (hookName === 'afterTransform') {
    // Empty spacer containers (rc1c2c1c13, rc1c2c1c25, rc1c2c1c28). Done here so
    // nth-of-type section fallbacks are not shifted before sections run.
    [...root.querySelectorAll('div.experiencefragment, div.customcontainer, div.spacing-container')].forEach((el) => {
      if (!el.isConnected) return;
      if (el.textContent.replace(/\s+/g, '') === '' && !hasMedia(el)) el.remove();
    });

    // Anything that might have survived parsing
    removeAll(root, [
      'script', 'style', 'noscript', 'link',
      '.popover-modal', '.slick-cloned',
      '.subnav-apply-popup', '.subnav-consent-modal',
    ]);

    // Tracking / event attributes
    [...root.querySelectorAll('*')].forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name.toLowerCase();
        if (/^on[a-z]+$/.test(n)
          || /^data-(gtm|ga|analytics|track|tracking|cmp-data-layer|cmp-clickable|event|adobe|aa|tealium)/.test(n)) {
          el.removeAttribute(attr.name);
        }
      });
    });

    // Images: make sure URLs are resolved/absolute
    [...root.querySelectorAll('img')].forEach(resolveImageSrc);

    // Internal link rewrite -> /tatacapital/<path>
    [...root.querySelectorAll('a[href]')].forEach((a) => {
      const href = a.getAttribute('href');
      const next = rewriteHref(href);
      if (next !== href) a.setAttribute('href', next);
    });
  }
}
