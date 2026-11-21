/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-steps-video (Tata Capital)
 * Source: .loan-steps-box
 * Columns block (no field hints): one row, two cells
 *   [ordered list of step titles + CTA link | poster image + YouTube link]
 * The YouTube URL comes from data-video-source on the play button (the
 * video modal itself is removed by the cleanup transformer).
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
  if (lazy && (!src || /src-validator|placeholder|blank|data:/i.test(src))) return abs(lazy);
  if (/src-validator/i.test(src)) return lazy ? abs(lazy) : '';
  return abs(src);
}

function youtubeWatchUrl(url) {
  if (!url) return '';
  const m = url.match(/(?:embed\/|youtu\.be\/|[?&]v=|shorts\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/watch?v=${m[1]}` : url;
}

export default function parse(element, { document }) {
  // Left: steps + CTA
  const left = [];
  const ol = document.createElement('ol');
  element.querySelectorAll('.loan-steps-li').forEach((step) => {
    const title = step.querySelector('.steps-li-right .heading20, .steps-li-right p');
    const t = clean(title && title.textContent);
    if (!t) return;
    const li = document.createElement('li');
    li.textContent = t;
    ol.appendChild(li);
  });
  if (ol.children.length) left.push(ol);
  const cta = element.querySelector('.steps-apply-btn a[href], .loan-steps-left a.btn-blue[href]');
  if (cta) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.textContent = clean(cta.textContent);
    p.appendChild(a);
    left.push(p);
  }

  // Right: poster + video link
  const right = [];
  const right0 = element.querySelector('.loan-steps-right') || element;
  const poster = right0.querySelector('img.step-video-poster') || right0.querySelector('.video-imgs img');
  const posterSrc = realSrc(poster);
  if (posterSrc) {
    const img = document.createElement('img');
    img.src = posterSrc;
    const alt = poster.getAttribute('alt') || '';
    img.alt = /source validator/i.test(alt) ? '' : alt;
    right.push(img);
  }
  const play = right0.querySelector('[data-video-source], [data-video-url], [data-src*="youtube"]');
  let videoUrl = play && (play.getAttribute('data-video-source') || play.getAttribute('data-video-url') || play.getAttribute('data-src'));
  if (!videoUrl) {
    const iframe = element.querySelector('iframe[src*="youtube"], iframe[data-src*="youtube"]');
    if (iframe) videoUrl = iframe.getAttribute('src') || iframe.getAttribute('data-src');
  }
  if (videoUrl) {
    const href = youtubeWatchUrl(videoUrl);
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = href;
    p.appendChild(a);
    right.push(p);
  }

  const cells = [[left.length ? left : '', right.length ? right : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-steps-video', cells });
  element.replaceWith(block);
}
