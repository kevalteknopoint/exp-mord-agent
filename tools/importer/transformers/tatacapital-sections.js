/* eslint-disable */
/* global WebImporter */

/**
 * Tata Capital sections transformer.
 *
 * beforeTransform: inserts <hr> section breaks before every non-first section
 *   (while the parser target elements still exist). Styled sections get a
 *   temporary data-excat-section-id marker on their <hr>; a styled first
 *   section gets a temporary marked <hr> that is removed in afterTransform.
 * afterTransform: inserts a Section Metadata block (style) after each marker
 *   and removes the marker attribute.
 */

const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // unsupported selector - try the next one
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = (payload && payload.template) || {};
  const sections = template.sections || [];
  if (sections.length < 2) return;
  const document = (payload && payload.document) || element.ownerDocument;

  if (hookName === 'beforeTransform') {
    // Resolve all elements first so inserted <hr>s don't influence selector matching.
    const resolved = sections.map((s) => findSectionElement(element, s));

    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = resolved[i];
      if (!el || !el.parentNode) continue;

      if (i === 0) {
        if (section.style) {
          const hr = document.createElement('hr');
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute('data-excat-first', 'true');
          el.parentNode.insertBefore(hr, el);
        }
        continue;
      }

      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;

      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const anchor = marker || findSectionElement(element, section);
      if (!anchor || !anchor.parentNode) continue;

      const metadata = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      anchor.parentNode.insertBefore(metadata, anchor.nextSibling);

      if (marker) {
        marker.removeAttribute(MARKER);
        if (marker.getAttribute('data-excat-first') === 'true') {
          marker.remove();
        }
      }
    }

    // Safety: strip any leftover markers
    [...element.querySelectorAll(`hr[${MARKER}]`)].forEach((hr) => {
      if (hr.getAttribute('data-excat-first') === 'true') hr.remove();
      else hr.removeAttribute(MARKER);
    });
  }
}
