/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-blog-article.js
  var import_blog_article_exports = {};
  __export(import_blog_article_exports, {
    default: () => import_blog_article_default
  });
  var CONTENT_PREFIX = "/tatacapital";
  var PAGE_TEMPLATE = {
    name: "blog-article",
    description: "Tata Capital blog article: title band + body text in a white panel",
    // source file name -> page path under CONTENT_PREFIX (source canonical path)
    paths: {
      "best-internet-plans-to-work-from-home": "/blog/wfh/best-internet-plans-to-work-from-home"
    }
  };
  function sectionMetadata(document, style) {
    return WebImporter.Blocks.createBlock(document, {
      name: "Section Metadata",
      cells: { style }
    });
  }
  var import_blog_article_default = {
    transform: (payload) => {
      const { document, params } = payload;
      const main = document.body;
      const article = main.querySelector("article") || main;
      const h1 = article.querySelector("h1");
      article.querySelectorAll("p").forEach((p) => {
        p.removeAttribute("class");
      });
      article.querySelectorAll("a[title]").forEach((a) => a.removeAttribute("title"));
      const title = document.createElement("div");
      if (h1) title.append(h1);
      const body = document.createElement("div");
      [...article.children].forEach((child) => body.append(child));
      main.innerHTML = "";
      main.append(title);
      main.append(sectionMetadata(document, "blog-title"));
      main.append(document.createElement("hr"));
      main.append(body);
      main.append(sectionMetadata(document, "white"));
      const meta = WebImporter.Blocks.getMetadata(document) || {};
      const descEl = document.querySelector('meta[name="description"]');
      meta.Title = `${(document.querySelector("title") || h1 || {}).textContent || ""} | Tata Capital`.trim();
      if (descEl) meta.Description = descEl.getAttribute("content");
      meta.template = PAGE_TEMPLATE.name;
      meta.nav = `${CONTENT_PREFIX}/nav`;
      meta.footer = `${CONTENT_PREFIX}/footer`;
      delete meta.Image;
      main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
      const slug = new URL(params.originalURL).pathname.split("/").pop().replace(/\.html?$/, "");
      const rawPath = PAGE_TEMPLATE.paths[slug] || `/blog/${slug}`;
      const path = WebImporter.FileUtils.sanitizePath(`${CONTENT_PREFIX}${rawPath}`);
      return [{
        element: main,
        path,
        report: {
          title: meta.Title,
          template: PAGE_TEMPLATE.name,
          blocks: []
        }
      }];
    }
  };
  return __toCommonJS(import_blog_article_exports);
})();
