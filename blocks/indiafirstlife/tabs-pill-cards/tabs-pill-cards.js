import { createOptimizedPicture } from '../../../scripts/aem.js';
import { moveInstrumentation } from '../../../scripts/scripts.js';

/**
 * Tabs Pill Cards: pill tabs whose panels show a grid of teaser cards.
 * Each block row is one card: [tab name | image | text]. Consecutive cards with the
 * same tab name share a tab; a card with an empty tab name joins the previous tab.
 */

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    // keep external (not yet uploaded) and SVG images as authored
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
}

// keep track of the number of blocks on the page for unique ids
let blockCount = 0;

export default async function decorate(block) {
  blockCount += 1;
  const rows = [...block.children];

  // group cards by tab name
  const tabs = [];
  rows.forEach((row) => {
    const [tabCell, imageCell, textCell] = [...row.children];
    const name = tabCell ? tabCell.textContent.trim() : '';
    let tab = tabs[tabs.length - 1];
    if (!tab || (name && name !== tab.name)) {
      tab = tabs.find((t) => t.name === name) || null;
      if (!tab) {
        tab = { name: name || `Tab ${tabs.length + 1}`, cards: [] };
        tabs.push(tab);
      }
    }

    const card = document.createElement('li');
    card.className = 'tabs-pill-cards-card';
    moveInstrumentation(row, card);
    if (imageCell && imageCell.querySelector('picture, img')) {
      imageCell.className = 'tabs-pill-cards-card-image';
      card.append(imageCell);
    }
    const body = textCell || document.createElement('div');
    body.className = 'tabs-pill-cards-card-body';
    // text cell: [tag paragraphs] | title link | [meta paragraphs]
    const parts = [...body.children];
    const titleIndex = parts.findIndex((el) => el.querySelector('a[href]'));
    parts.forEach((el, i) => {
      if (titleIndex === -1) return;
      if (i < titleIndex) el.classList.add('tabs-pill-cards-card-tag');
      else if (i === titleIndex) el.classList.add('tabs-pill-cards-card-title');
      else el.classList.add('tabs-pill-cards-card-meta');
    });
    const link = body.querySelector('a[href]');
    if (link && /(youtube\.com|youtu\.be)\//.test(link.href)) {
      card.classList.add('tabs-pill-cards-card-video');
    }
    card.append(body);
    tab.cards.push(card);
  });

  const tablist = document.createElement('div');
  tablist.className = 'tabs-pill-cards-list';
  tablist.setAttribute('role', 'tablist');
  tablist.id = `tabs-pill-cards-tablist-${blockCount}`;

  const panels = tabs.map((tab, i) => {
    const id = `tabs-pill-cards-${blockCount}-panel-${i + 1}`;
    const panel = document.createElement('div');
    panel.className = 'tabs-pill-cards-panel';
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', !!i);
    const ul = document.createElement('ul');
    ul.className = 'tabs-pill-cards-cards';
    ul.append(...tab.cards);
    panel.append(ul);

    const button = document.createElement('button');
    button.className = 'tabs-pill-cards-tab';
    button.id = `tab-${id}`;
    button.type = 'button';
    button.textContent = tab.name;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-selected', !i);
    button.addEventListener('click', () => {
      block.querySelectorAll('[role=tabpanel]').forEach((p) => p.setAttribute('aria-hidden', true));
      tablist.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', false));
      panel.setAttribute('aria-hidden', false);
      button.setAttribute('aria-selected', true);
    });
    tablist.append(button);
    return panel;
  });

  block.replaceChildren(tablist, ...panels);
  optimizePictures(block);
}
