/*
 * Fragment Subnav
 * Sticky product sub-navigation loaded from a fragment (e.g. /fragments/personal-loan-subnav).
 * The fragment holds a list of links (nested lists become dropdowns) and an optional
 * CTA link outside the list. The list can also be authored directly inside the block.
 *
 * Behaviour (source .overviews-tab-box.js-floating):
 * - the bar is pinned to the top of the viewport once scrolled past (class "is-stuck")
 * - nested lists open as dropdowns (hover/click on desktop, click in the mobile panel)
 * - the link to the current page is marked active
 * - on mobile the list collapses behind a toggle showing the active item
 */

import { resolveSitePath } from '../../fragment/fragment.js';

let instance = 0;

async function fetchFragmentMain(path) {
  if (!path || !path.startsWith('/')) return null;
  const resp = await fetch(`${resolveSitePath(path.replace(/(\.plain)?\.html$/, ''))}.plain.html`);
  if (!resp.ok) return null;
  const main = document.createElement('main');
  main.innerHTML = await resp.text();
  return main;
}

function normalizePath(path) {
  return path.replace(/(\.plain)?\.html$/, '').replace(/\/+$/, '') || '/';
}

/* a link is "current" when the page path ends with the link path
   (the preview serves pages under a site prefix, e.g. /content/...) */
function isCurrent(a) {
  try {
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || url.hash) return false;
    const linkPath = normalizePath(url.pathname);
    const pagePath = normalizePath(window.location.pathname);
    return linkPath !== '/' && (pagePath === linkPath || pagePath.endsWith(linkPath));
  } catch (e) {
    return false;
  }
}

function closeAll(nav, except) {
  nav.querySelectorAll('.fragment-subnav-dropdown[aria-expanded="true"]').forEach((btn) => {
    if (btn !== except) btn.setAttribute('aria-expanded', 'false');
  });
}

/* unwrap <p> around links / labels and drop the auto "button" decoration */
function cleanItem(li) {
  [...li.children].forEach((child) => {
    if (child.tagName === 'P') child.replaceWith(...child.childNodes);
  });
  li.querySelectorAll('a').forEach((a) => a.classList.remove('button'));
}

function buildList(ul, nav) {
  ul.className = 'fragment-subnav-list';
  [...ul.children].forEach((li) => {
    cleanItem(li);
    li.className = 'fragment-subnav-item';
    const sub = li.querySelector(':scope > ul');
    if (!sub) return;
    li.classList.add('fragment-subnav-has-dropdown');
    sub.className = 'fragment-subnav-submenu';
    [...sub.children].forEach((subLi) => cleanItem(subLi));
    const labelLink = li.querySelector(':scope > a');
    const label = labelLink ? labelLink.textContent : [...li.childNodes]
      .filter((n) => n !== sub)
      .map((n) => n.textContent)
      .join('')
      .trim();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fragment-subnav-dropdown';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = label;
    [...li.childNodes].forEach((n) => { if (n !== sub) n.remove(); });
    li.prepend(btn);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(nav, btn);
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
    li.addEventListener('mouseenter', () => closeAll(nav, btn));
  });
}

function markCurrent(list) {
  const current = [...list.querySelectorAll('a')].find(isCurrent);
  if (!current) return null;
  current.classList.add('active');
  current.setAttribute('aria-current', 'page');
  const item = current.closest('.fragment-subnav-item');
  if (item) item.classList.add('active');
  return current;
}

/* in-page anchor lists: highlight the section in view */
function trackActive(nav) {
  const links = [...nav.querySelectorAll('.fragment-subnav-list > li > a[href*="#"]')];
  const targets = links
    .map((a) => {
      const id = decodeURIComponent(new URL(a.href, window.location.href).hash.slice(1));
      return { a, el: id ? document.getElementById(id) : null };
    })
    .filter((t) => t.el);
  if (!targets.length) return;
  const setActive = (a) => links.forEach((l) => l.classList.toggle('active', l === a));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const t = targets.find((x) => x.el === entry.target);
        if (t) setActive(t.a);
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  targets.forEach((t) => observer.observe(t.el));
  links.forEach((a) => a.addEventListener('click', () => setActive(a)));
}

/* pin the bar once its slot scrolls under the top offset (source "affix") */
function initAffix(block) {
  let ticking = false;
  const update = () => {
    ticking = false;
    // the section is still display:none while it loads (rect.top would read 0): wait for layout
    if (!block.getClientRects().length) {
      window.requestAnimationFrame(update);
      return;
    }
    const offset = parseFloat(getComputedStyle(block).getPropertyValue('--fragment-subnav-top')) || 0;
    block.classList.toggle('is-stuck', block.getBoundingClientRect().top <= offset);
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

export default async function decorate(block) {
  let source = block;
  if (!block.querySelector('ul')) {
    const link = block.querySelector('a');
    const path = link ? link.getAttribute('href') : block.textContent.trim();
    let pathname = path;
    try {
      pathname = new URL(path, window.location.href).pathname;
    } catch (e) {
      // keep raw path
    }
    source = await fetchFragmentMain(pathname);
    if (!source) return;
  }

  const list = source.querySelector('ul');
  if (!list) return;

  instance += 1;
  const listId = `fragment-subnav-list-${instance}`;

  const bar = document.createElement('div');
  bar.className = 'fragment-subnav-bar';

  const nav = document.createElement('nav');
  nav.className = 'fragment-subnav-nav';
  nav.setAttribute('aria-label', 'Product navigation');

  // CTA: links outside the list
  const ctas = [...source.querySelectorAll('a')].filter((a) => !list.contains(a));

  buildList(list, nav);
  list.id = listId;
  const current = markCurrent(list);

  // mobile: collapsed list behind a toggle labelled with the current item
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'fragment-subnav-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', listId);
  const labelSource = current || list.querySelector('a');
  toggle.textContent = labelSource ? labelSource.textContent.trim() : 'Menu';
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    nav.classList.toggle('is-open', !open);
  });

  nav.append(toggle, list);

  if (ctas.length) {
    const cta = document.createElement('div');
    cta.className = 'fragment-subnav-cta';
    ctas.forEach((a) => {
      a.className = 'button';
      cta.append(a);
    });
    nav.append(cta);
  }

  bar.append(nav);
  block.textContent = '';
  block.append(bar);

  const closeMenus = () => {
    closeAll(nav);
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeMenus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenus();
  });
  trackActive(nav);
  initAffix(block);
}
