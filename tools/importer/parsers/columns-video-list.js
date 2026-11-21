/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-video-list (Tata Capital)
 * Source: .related-video-box
 * Columns block (no field hints): one row, two cells
 *   Left (featured): poster, tag, H3 title, description, duration, YouTube link
 *   Right (playlist): per video image, title paragraph, duration paragraph, YouTube link
 * YouTube URLs come from data-video-source on the play buttons (the video modal is
 * removed by the cleanup transformer); share-button data-shareurl is a fallback.
 * Text is read from classed elements because class-less spans are unwrapped.
 */
const ORIGIN = 'https://www.tatacapital.com';

function clean(t) {
  return (t || '').replace(/\s+/g, ' ').trim();
}

function abs(u) {
  if (!u) return '';
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `${ORIGIN}${u}`;
  return u;
}

function realSrc(img) {
  if (!img) return '';
  const lazy = img.getAttribute('data-src');
  const src = img.getAttribute('src') || '';
  if (lazy && (!src || /src-validator|placeholder|blank|^data:/i.test(src))) return abs(lazy);
  if (!src || /src-validator/i.test(src) || /^data:/.test(src)) return '';
  return abs(src);
}

function youtubeWatchUrl(url) {
  if (!url) return '';
  const m = url.match(/(?:embed\/|youtu\.be\/|[?&]v=|shorts\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/watch?v=${m[1]}` : url;
}

function videoUrl(video) {
  const el = video.querySelector('[data-video-source]')
    || video.querySelector('[data-shareurl*="youtu"]')
    || video.querySelector('iframe[src*="youtu"], iframe[data-src*="youtu"]');
  if (!el) return '';
  return youtubeWatchUrl(el.getAttribute('data-video-source') || el.getAttribute('data-shareurl')
    || el.getAttribute('src') || el.getAttribute('data-src'));
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function linkPara(document, href) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = href;
  p.appendChild(a);
  return p;
}

function poster(document, video) {
  const srcImg = video.querySelector('.media-holder img');
  const src = realSrc(srcImg);
  if (!src) return null;
  const img = document.createElement('img');
  img.src = src;
  const alt = srcImg.getAttribute('alt') || '';
  img.alt = /source validator/i.test(alt) ? '' : alt;
  return img;
}

export default function parse(element, { document }) {
  // Left: featured video
  const left = [];
  const featured = element.querySelector('.block-left .related-video') || element.querySelector('.block-left');
  if (featured) {
    const img = poster(document, featured);
    if (img) left.push(img);
    const tag = featured.querySelector('.hash-tag .tag, .hash-tag');
    if (tag && clean(tag.textContent)) left.push(para(document, clean(tag.textContent)));
    const title = featured.querySelector('.related-video-main-title, .block-title');
    if (title && clean(title.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(title.textContent);
      left.push(h3);
    }
    featured.querySelectorAll('.related-text p').forEach((p) => {
      if (clean(p.textContent)) left.push(para(document, clean(p.textContent)));
    });
    const time = featured.querySelector('.post-time');
    if (time && clean(time.textContent)) left.push(para(document, clean(time.textContent)));
    const url = videoUrl(featured);
    if (url) left.push(linkPara(document, url));
  }

  // Right: playlist
  const right = [];
  element.querySelectorAll('.block-right .related-video').forEach((video) => {
    const img = poster(document, video);
    const title = video.querySelector('.related-video-side-title, .block-title');
    const time = video.querySelector('.post-time');
    const url = videoUrl(video);
    if (!img && !title && !url) return;
    if (img) right.push(img);
    if (title && clean(title.textContent)) right.push(para(document, clean(title.textContent)));
    if (time && clean(time.textContent)) right.push(para(document, clean(time.textContent)));
    if (url) right.push(linkPara(document, url));
  });

  const cells = [[left.length ? left : '', right.length ? right : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-video-list', cells });
  element.replaceWith(block);
}
