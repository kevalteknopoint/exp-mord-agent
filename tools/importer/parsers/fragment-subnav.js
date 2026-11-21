/* eslint-disable */
/* global WebImporter */

/**
 * Parser: fragment-subnav (Tata Capital)
 * Source: .sub-nav
 * Model fields: reference (aem-content)
 *
 * The product sub-navigation is shared by every page of a product, so the block
 * only references a fragment page (/tatacapital/fragments/<product>-subnav).
 * The fragment name is derived from the "Overview" link of the sub-nav
 * (e.g. /personal-loan.html -> personal-loan-subnav).
 */
const FRAGMENT_ROOT = '/tatacapital/fragments';

function productSlug(element) {
  const first = element.querySelector('ul.overviews-link > li > a[href], nav.overviews-tab a[href]');
  if (first) {
    try {
      const { pathname } = new URL(first.getAttribute('href'), 'https://www.tatacapital.com/');
      const slug = pathname.replace(/\.html?$/i, '').split('/').filter(Boolean)[0];
      if (slug) return slug;
    } catch (e) {
      // fall through
    }
  }
  return 'personal-loan';
}

export default function parse(element, { document }) {
  const cells = [];

  const href = `${FRAGMENT_ROOT}/${productSlug(element)}-subnav`;
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(' field:reference '));
  const a = document.createElement('a');
  a.href = href;
  a.textContent = href;
  frag.appendChild(a);
  cells.push([frag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'fragment-subnav', cells });
  element.replaceWith(block);
}
