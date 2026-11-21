/* eslint-disable */
/* global WebImporter */

// Tata Capital product sub-nav fragment import script.
// Run on a product page (e.g. /personal-loan.html); writes the fragment page the
// fragment-subnav block references: /tatacapital/fragments/<product>-subnav.

import tatacapitalCleanupTransformer from './transformers/tatacapital-cleanup.js';
import { fragmentPath, buildFragment } from './utils/tatacapital-subnav-fragment.js';

export default {
  transform: (payload) => {
    const { document } = payload;
    const main = document.body;

    tatacapitalCleanupTransformer('beforeTransform', main, payload);

    const subnav = document.querySelector('.sub-nav');
    if (!subnav) throw new Error('No .sub-nav found on page');
    const fragment = buildFragment(subnav, document);

    // same link rewrite (/tatacapital/...) as the pages
    tatacapitalCleanupTransformer('afterTransform', fragment, payload);

    return [{
      element: fragment,
      path: WebImporter.FileUtils.sanitizePath(fragmentPath(subnav)),
      report: { title: 'Product sub-navigation fragment', template: 'fragment-subnav' },
    }];
  },
};
