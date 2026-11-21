/* eslint-disable */
/* global WebImporter */

/**
 * Tata Capital product sub-nav fragment.
 *
 * The fragment-subnav block only references a fragment page
 * (/tatacapital/fragments/<product>-subnav, see parsers/fragment-subnav.js).
 * This helper builds that fragment page from the source .sub-nav so the import
 * script can return it as a second document.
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

/** Path of the fragment page a sub-nav references (same rule as the parser). */
export function fragmentPath(element) {
  return `${FRAGMENT_ROOT}/${productSlug(element)}-subnav`;
}

/**
 * Fragment content built from the desktop sub-nav: a list of links (submenus
 * become nested lists) and the CTA in a paragraph after the list.
 */
export function buildFragment(element, document) {
  const main = document.createElement('div');
  const ul = document.createElement('ul');
  element.querySelectorAll('nav.overviews-tab ul.overviews-link > li').forEach((li) => {
    const item = document.createElement('li');
    const link = li.querySelector(':scope > a[href]');
    const sub = li.querySelector('.overview-sub-menu ul');
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.trim();
      item.append(a);
    } else {
      const label = li.querySelector('.link-submenu');
      item.append(document.createTextNode((label || li).textContent.trim()));
    }
    if (sub) {
      const nested = document.createElement('ul');
      sub.querySelectorAll(':scope > li > a[href]').forEach((s) => {
        const sli = document.createElement('li');
        const a = document.createElement('a');
        a.href = s.getAttribute('href');
        a.textContent = s.textContent.trim();
        sli.append(a);
        nested.append(sli);
      });
      item.append(nested);
    }
    if (item.textContent.trim()) ul.append(item);
  });
  main.append(ul);

  const cta = element.querySelector('.apply-over-btn a[href]');
  if (cta) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href').replace(/#!$/, '');
    a.textContent = cta.textContent.replace(/\s+/g, ' ').trim();
    p.append(a);
    main.append(p);
  }
  return main;
}
