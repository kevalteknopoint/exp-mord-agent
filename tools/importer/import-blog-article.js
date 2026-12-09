/* eslint-disable */
/* global WebImporter */

/**
 * Tata Capital blog article import.
 *
 * Source: a WordPress-style article export (<article> with <h1> and
 * <p class="wp-block-paragraph"> paragraphs), saved under
 * migration-work/tc-blog/source/ and served locally.
 *
 * Output layout (styled by template "blog-article", styles/blog-article.css):
 *   section 1 (style "blog-title"): the article title on the page background
 *   section 2 (style "white"):      the article body in the white Tata Capital panel
 *   metadata: title, description, template, nav, footer
 */

const CONTENT_PREFIX = '/tatacapital';

const PAGE_TEMPLATE = {
  name: 'blog-article',
  description: 'Tata Capital blog article: title band + body text in a white panel',
  // source file name -> page path under CONTENT_PREFIX (source canonical path)
  paths: {
    'best-internet-plans-to-work-from-home': '/blog/wfh/best-internet-plans-to-work-from-home',
  },
};

function sectionMetadata(document, style) {
  return WebImporter.Blocks.createBlock(document, {
    name: 'Section Metadata',
    cells: { style },
  });
}

export default {
  transform: (payload) => {
    const { document, params } = payload;
    const main = document.body;

    const article = main.querySelector('article') || main;
    const h1 = article.querySelector('h1');

    // normalise paragraphs: drop the WordPress classes and the line breaks of the export
    article.querySelectorAll('p').forEach((p) => {
      p.removeAttribute('class');
    });
    // link titles duplicate the link text
    article.querySelectorAll('a[title]').forEach((a) => a.removeAttribute('title'));

    const title = document.createElement('div');
    if (h1) title.append(h1);

    const body = document.createElement('div');
    [...article.children].forEach((child) => body.append(child));

    main.innerHTML = '';
    main.append(title);
    main.append(sectionMetadata(document, 'blog-title'));
    main.append(document.createElement('hr'));
    main.append(body);
    main.append(sectionMetadata(document, 'white'));

    const meta = WebImporter.Blocks.getMetadata(document) || {};
    const descEl = document.querySelector('meta[name="description"]');
    meta.Title = `${(document.querySelector('title') || h1 || {}).textContent || ''} | Tata Capital`.trim();
    if (descEl) meta.Description = descEl.getAttribute('content');
    meta.template = PAGE_TEMPLATE.name;
    meta.nav = `${CONTENT_PREFIX}/nav`;
    meta.footer = `${CONTENT_PREFIX}/footer`;
    delete meta.Image;
    main.append(WebImporter.Blocks.getMetadataBlock(document, meta));

    const slug = new URL(params.originalURL).pathname
      .split('/').pop()
      .replace(/\.html?$/, '');
    const rawPath = PAGE_TEMPLATE.paths[slug] || `/blog/${slug}`;
    const path = WebImporter.FileUtils.sanitizePath(`${CONTENT_PREFIX}${rawPath}`);

    return [{
      element: main,
      path,
      report: {
        title: meta.Title,
        template: PAGE_TEMPLATE.name,
        blocks: [],
      },
    }];
  },
};
