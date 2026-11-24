/* eslint-disable */
/* global WebImporter */

/**
 * IndiaFirst Life sections transformer.
 * beforeTransform: insert <hr> section breaks (reverse order) while the
 * section source elements still exist; styled sections get a marker.
 * afterTransform: add Section Metadata blocks after each styled marker and
 * drop the first section's temporary <hr>.
 */

const MARKER_ATTR = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = (template && template.sections) || [];
  if (sections.length < 2) return;
  const document = element.ownerDocument || payload.document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el || !el.parentNode) continue;
      const isFirst = i === 0;
      // First section gets a break only if styled (temporary marker hr).
      if (isFirst && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER_ATTR}="${section.id}"]`);
      if (!marker) continue;

      // Section Metadata goes at the end of the section: right before the next
      // <hr> in document order (section breaks can sit at different nesting
      // depths, so sibling scanning is not reliable), or at the end of the
      // root element if this is the last section.
      const nextHr = Array.from(element.querySelectorAll('hr')).find(
        // eslint-disable-next-line no-bitwise
        (hr) => hr !== marker && (marker.compareDocumentPosition(hr) & 4), // DOCUMENT_POSITION_FOLLOWING
      );

      const metadata = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      if (nextHr) {
        nextHr.parentNode.insertBefore(metadata, nextHr);
      } else {
        element.appendChild(metadata);
      }

      if (i === 0) {
        marker.remove();
      } else {
        marker.removeAttribute(MARKER_ATTR);
      }
    }
  }
}
