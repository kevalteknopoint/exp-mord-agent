/* eslint-disable */
/* global WebImporter */

/**
 * IndiaFirst Life cleanup transformer.
 * Removes non-authorable chrome (header, footer, sticky bars, chat widgets),
 * hidden popups/experience fragments, slick carousel artifacts and
 * script/iframe/link noise. Selectors come from migration-work/cleaned.html.
 */

// Removed before parsers run (they would otherwise be matched or pollute blocks).
const BEFORE_SELECTORS = [
  // Global header (experience fragment + header containers)
  '.cmp-experiencefragment--header',
  '.header_container',
  'header',
  '.top_header_wrapper',
  '.search_paths',
  // Ask-an-expert popup + thank-you popup (top of page, before hero)
  '.ask-expert-popup',
  '.askexpert-form',
  '.askexpert-formsection',
  '.popup-thankyou',
  // Most Searched Terms "View All" button: the cards-pill-links block renders its own toggle
  '.frequently-searched-main .fs-view-all-button',
  // Hidden popups / goal calculators / loader / quiz / discount
  '.videopopup',
  '.video-popup',
  '.child-plan-calculator',
  '.cmp-experiencefragment--personal-goals',
  '.ti-cgol-main-cont',
  '.cmp-experiencefragment--ifl-loader',
  '.iflloader-section',
  '.cmp-experiencefragment--discount-pop-up',
  '.ti-popup-main',
  '.cmp-experiencefragment--quiz-main-pop-up',
  '.quiz-popup-hide',
  '.quiz-main-popup',
  // Term page chrome / hidden popups
  '.breadcrumb',
  '.cmp-breadcrumb',
  '.stickyCro-footer',
  '.staffpopup-container',
  'div.button.dsp-none',
  '.customerReviews .overlay',
  // Sticky mobile nav + chat widgets (also listed in AFTER_SELECTORS)
  '.sticky-nav-footer-container',
  '#chat-popup',
  '.fade-sticky-popup',
  '#haptik-xdk-wrapper',
  '.haptik-xdk',
  // Image placeholders without a source
  'img.cmp-image__image:not([src])',
  'img.cmp-image__image[src=""]',
  // Slick carousel artifacts
  '.slick-cloned',
  '.slick-arrow',
  '.slick-dots',
  // Embeds / non-content tags
  'iframe',
  'noscript',
  'script',
  'style',
  'link',
];

// Removed after parsers ran (page-level chrome that never maps to blocks).
const AFTER_SELECTORS = [
  // Global footer
  '.cmp-experiencefragment--footer',
  'footer',
  '.footer-cust-main',
  '.footer-custom-container',
  '.footer-bewarebg',
  '.sec-last-foot',
  '.last-footer-bg',
  // Sticky footer nav + chat widgets
  '.sticky-nav-footer-container',
  '.sticky-footer-wrapper',
  '#chat-popup',
  '.fade-sticky-popup',
  '#haptik-xdk-wrapper',
  '.haptik-xdk',
  // Misc runtime widgets
  '.cmp-page__toastmessagehide',
  '#air-datepicker-global-container',
  '.air-datepicker-global-container',
  // Leftover non-content tags
  'iframe',
  'noscript',
  'script',
  'style',
  'link',
];

const TRACKING_ATTRS = [
  'data-cmp-data-layer',
  'data-cmp-data-layer-name',
  'data-cmp-link-accessibility-enabled',
  'data-cmp-link-accessibility-text',
  'data-cmp-clickable',
  'data-track',
  'data-tracking',
  'data-analytics',
  'data-gtm',
  'onclick',
];

// Layout wrappers that end up with no authorable content (spacers, emptied containers).
const SPACER_SELECTORS = 'div.container.responsivegrid, div.experiencefragment';
const CONTENT_SELECTORS = 'img, picture, video, iframe, table, hr, input, select, textarea, button, svg';

function removeEmptySpacers(element) {
  element.querySelectorAll(SPACER_SELECTORS).forEach((el) => {
    if (!element.contains(el)) return; // already removed with an ancestor
    if (el.textContent.trim()) return;
    if (el.querySelector(CONTENT_SELECTORS)) return;
    el.remove();
  });
}

function removeAll(element, selectors) {
  selectors.forEach((sel) => {
    element.querySelectorAll(sel).forEach((el) => el.remove());
  });
}

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    removeAll(element, BEFORE_SELECTORS);
    // Hidden analytics inputs sitting directly in body/page root (not form fields).
    element.querySelectorAll(':scope > input').forEach((el) => el.remove());
    // Rich-text blockquotes (e.g. the hero intro line) are styled sub-headings on the
    // source; xwalk/JCR has no blockquote support, so keep them as paragraphs.
    element.querySelectorAll('blockquote').forEach((bq) => {
      const p = bq.ownerDocument.createElement('p');
      p.innerHTML = bq.innerHTML.replace(/^\s*(<br\s*\/?>\s*)+/i, '');
      bq.replaceWith(p);
    });
  }

  if (hookName === 'afterTransform') {
    removeAll(element, AFTER_SELECTORS);
    removeEmptySpacers(element);
    // Strip tracking attributes. HTML comments are intentionally preserved
    // (XWalk field hints are written as comments by parsers).
    element.querySelectorAll('*').forEach((el) => {
      TRACKING_ATTRS.forEach((attr) => {
        if (el.hasAttribute(attr)) el.removeAttribute(attr);
      });
    });
  }
}
