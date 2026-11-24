/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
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

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/cards-goal-tiles.js
  var BASE_URL = "https://www.indiafirstlife.com/";
  function resolveImg(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function parse(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL;
    let items = Array.from(element.querySelectorAll(".banner-cards__item"));
    if (!items.length) items = Array.from(element.querySelectorAll(".teaser"));
    const cells = [];
    items.forEach((item) => {
      const img = resolveImg(item.querySelector(".cmp-teaser__image img, img"), base);
      const titleEl = item.querySelector(".cmp-teaser__title");
      const title = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : "";
      const linkEl = item.querySelector("a.cmp-teaser__link, a[href]");
      const href = linkEl ? linkEl.getAttribute("href") : "";
      const textNodes = [];
      if (title) {
        const p = document.createElement("p");
        if (href) {
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = title;
          p.appendChild(a);
        } else {
          p.textContent = title;
        }
        textNodes.push(p);
      }
      cells.push([fieldCell(document, "image", [img]), fieldCell(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-goal-tiles", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-announce.js
  var BASE_URL2 = "https://www.indiafirstlife.com/";
  function resolveImg2(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell2(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function parse2(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL2;
    let teasers = Array.from(element.querySelectorAll(".cmp-teaser"));
    if (!teasers.length) teasers = [element];
    const cells = [];
    teasers.forEach((teaser) => {
      const img = resolveImg2(teaser.querySelector(".cmp-teaser__image img, img"), base);
      const linkEl = teaser.querySelector("a.cmp-teaser__link, a[href]");
      const href = linkEl ? linkEl.getAttribute("href") : "";
      const desc = teaser.querySelector(".cmp-teaser__description");
      const textNodes = [];
      const paras = desc ? Array.from(desc.querySelectorAll(":scope > p")) : [];
      if (paras.length) {
        paras.forEach((srcP, idx) => {
          const p = document.createElement("p");
          if (href && idx === 0) {
            const a = document.createElement("a");
            a.setAttribute("href", href);
            while (srcP.firstChild) a.appendChild(srcP.firstChild);
            p.appendChild(a);
          } else {
            while (srcP.firstChild) p.appendChild(srcP.firstChild);
          }
          textNodes.push(p);
        });
      } else if (desc && desc.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = desc.textContent.replace(/\s+/g, " ").trim();
        textNodes.push(p);
      }
      cells.push([fieldCell2(document, "image", [img]), fieldCell2(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-announce", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-hero-promo.js
  var BASE_URL3 = "https://www.indiafirstlife.com/";
  function resolveImg3(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell3(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse3(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL3;
    const slides = Array.from(element.querySelectorAll(".teaser-with-picture-tag, .teaser")).filter((s, i, arr) => !s.closest(".slick-cloned") && !arr.some((o) => o !== s && o.contains(s)));
    const cells = [];
    slides.forEach((slide) => {
      const img = resolveImg3(slide.querySelector(".cmp-teaser__image img, picture img, img"), base);
      const textNodes = [];
      const pretitle = slide.querySelector(".cmp-teaser__pretitle");
      if (pretitle && clean(pretitle.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean(pretitle.textContent);
        textNodes.push(p);
      }
      const title = slide.querySelector(".cmp-teaser__title");
      if (title && clean(title.textContent)) {
        const h2 = document.createElement("h2");
        h2.textContent = clean(title.textContent);
        textNodes.push(h2);
      }
      const desc = slide.querySelector(".cmp-teaser__description");
      if (desc) {
        const paras = Array.from(desc.querySelectorAll(":scope > p"));
        if (paras.length) {
          paras.forEach((p) => {
            if (clean(p.textContent)) textNodes.push(p);
          });
        } else if (clean(desc.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean(desc.textContent);
          textNodes.push(p);
        }
      }
      slide.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
        const label = clean(link.textContent);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", link.getAttribute("href"));
        a.textContent = label;
        p.appendChild(a);
        textNodes.push(p);
      });
      cells.push([fieldCell3(document, "media_image", [img]), fieldCell3(document, "content_text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-hero-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-contact.js
  var BASE_URL4 = "https://www.indiafirstlife.com/";
  function resolveImg4(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell4(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean2(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function textP(document, text) {
    if (!clean2(text)) return null;
    const p = document.createElement("p");
    p.textContent = clean2(text);
    return p;
  }
  function valueP(document, el) {
    if (!el || !clean2(el.textContent)) return null;
    const href = el.tagName === "A" ? el.getAttribute("href") : "";
    if (!href) return textP(document, el.textContent);
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.setAttribute("href", href);
    a.textContent = clean2(el.textContent);
    p.appendChild(a);
    return p;
  }
  function parse4(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL4;
    const cells = [];
    const conCards = Array.from(element.querySelectorAll(".conCard, .teaser")).filter((c, i, arr) => !arr.some((o) => o !== c && o.contains(c)));
    if (conCards.length) {
      conCards.forEach((card) => {
        const img = resolveImg4(card.querySelector(".cmp-teaser__image img"), base);
        const desc = card.querySelector(".cmp-teaser__description");
        const labelNodes = [];
        if (desc) {
          const paras = Array.from(desc.querySelectorAll(":scope > p"));
          if (paras.length) paras.forEach((p) => labelNodes.push(textP(document, p.textContent)));
          else labelNodes.push(textP(document, desc.textContent));
        }
        const valueEl = card.querySelector(".cmp-teaser__title-link") || card.querySelector(".cmp-teaser__title");
        const textNodes = [...labelNodes, valueP(document, valueEl)];
        cells.push([fieldCell4(document, "image", [img]), fieldCell4(document, "text", textNodes)]);
      });
    } else {
      const items = Array.from(element.querySelectorAll(".icon-container")).map((icon) => icon.parentElement).filter((item, i, arr) => item && arr.indexOf(item) === i);
      items.forEach((item) => {
        const img = resolveImg4(item.querySelector(".icon-container img, img"), base);
        const label = item.querySelector(".buy-online-txt");
        const value = item.querySelector(".buy-number-txt");
        const textNodes = [label ? textP(document, label.textContent) : null, valueP(document, value)];
        cells.push([fieldCell4(document, "image", [img]), fieldCell4(document, "text", textNodes)]);
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-contact", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-product.js
  var BASE_URL5 = "https://www.indiafirstlife.com/";
  function resolveImg5(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell5(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean3(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse5(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL5;
    const articles = Array.from(element.querySelectorAll("article.cmp-contentfragment, article")).filter((a, i, arr) => arr.indexOf(a) === i);
    const cells = [];
    articles.forEach((article) => {
      const img = resolveImg5(article.querySelector(".cmp-contentfragment__element--productImage img, img"), base);
      const textNodes = [];
      const tagDd = article.querySelector(".cmp-contentfragment__element--dropdownField dd");
      if (tagDd && clean3(tagDd.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean3(tagDd.textContent);
        textNodes.push(p);
      }
      const newTagDd = article.querySelector(".cmp-contentfragment__element--productNewTag dd");
      const titleEl = (newTagDd && clean3(newTagDd.textContent) ? newTagDd : null) || article.querySelector(".cmp-contentfragment__element--productName dd") || article.querySelector(".cmp-contentfragment__title");
      if (titleEl && clean3(titleEl.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean3(titleEl.textContent);
        textNodes.push(h3);
      }
      const descDd = article.querySelector(".cmp-contentfragment__element--productDescription dd");
      if (descDd) {
        const paras = Array.from(descDd.querySelectorAll(":scope > p")).filter((p) => clean3(p.textContent));
        if (paras.length) paras.forEach((p) => textNodes.push(p));
        else if (clean3(descDd.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean3(descDd.textContent);
          textNodes.push(p);
        }
      }
      const benefits = article.querySelector(".cmp-contentfragment__element--productBenefits ul");
      if (benefits) textNodes.push(benefits);
      Array.from(article.querySelectorAll("a[href]")).filter((a) => !a.closest(".cmp-contentfragment__element--productDescription, .cmp-contentfragment__element--productBenefits")).forEach((link, idx) => {
        const label = clean3(link.textContent);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", link.getAttribute("href"));
        a.textContent = label;
        if (idx === 0) {
          const strong = document.createElement("strong");
          strong.appendChild(a);
          p.appendChild(strong);
        } else {
          p.appendChild(a);
        }
        textNodes.push(p);
      });
      cells.push([fieldCell5(document, "image", [img]), fieldCell5(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-product", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  var BASE_URL6 = "https://www.indiafirstlife.com/";
  function resolveImg6(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell6(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean4(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse6(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL6;
    let items = Array.from(element.querySelectorAll(".why-ifl-teaser"));
    if (!items.length) items = Array.from(element.querySelectorAll(".teaser"));
    const cells = [];
    items.forEach((item) => {
      const img = resolveImg6(item.querySelector(".cmp-teaser__image img, img"), base);
      const textNodes = [];
      const title = item.querySelector(".cmp-teaser__title");
      if (title && clean4(title.textContent)) {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = clean4(title.textContent);
        p.appendChild(strong);
        textNodes.push(p);
      }
      const desc = item.querySelector(".cmp-teaser__description");
      if (desc) {
        const paras = Array.from(desc.querySelectorAll(":scope > p")).filter((p) => clean4(p.textContent));
        if (paras.length) paras.forEach((p) => textNodes.push(p));
        else if (clean4(desc.textContent)) {
          const p = document.createElement("p");
          p.textContent = clean4(desc.textContent);
          textNodes.push(p);
        }
      }
      cells.push([fieldCell6(document, "image", [img]), fieldCell6(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-quick-links.js
  var BASE_URL7 = "https://www.indiafirstlife.com/";
  function fieldCell7(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean5(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse7(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL7;
    let items = Array.from(element.querySelectorAll("a.rc-card"));
    if (!items.length) items = Array.from(element.querySelectorAll("a[href]"));
    const cells = [];
    items.forEach((item) => {
      const labelEl = item.querySelector(".rc-card-text, .rc-card-left");
      const label = clean5(labelEl ? labelEl.textContent : item.textContent);
      const textNodes = [];
      if (label) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", item.getAttribute("href") || "#");
        a.textContent = label;
        p.appendChild(a);
        textNodes.push(p);
      }
      cells.push(["", fieldCell7(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-quick-links", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-stat-chart.js
  var BASE_URL8 = "https://www.indiafirstlife.com/";
  function resolveImg7(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function clean6(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse8(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL8;
    const left = [];
    const pretitle = element.querySelector(".cmp-teaser__pretitle");
    if (pretitle && clean6(pretitle.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean6(pretitle.textContent);
      left.push(h2);
    }
    const title = element.querySelector(".cmp-teaser__title");
    if (title && clean6(title.textContent)) {
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = clean6(title.textContent);
      p.appendChild(strong);
      left.push(p);
    }
    const desc = element.querySelector(".cmp-teaser__description");
    if (desc) {
      const paras = Array.from(desc.querySelectorAll(":scope > p")).filter((p) => clean6(p.textContent));
      if (paras.length) paras.forEach((p) => left.push(p));
      else if (clean6(desc.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean6(desc.textContent);
        left.push(p);
      }
    }
    element.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
      const label = clean6(link.textContent);
      if (!label) return;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", link.getAttribute("href"));
      a.textContent = label;
      p.appendChild(a);
      left.push(p);
    });
    const img = resolveImg7(element.querySelector(".cmp-teaser__image img, picture img"), base);
    const cells = [[left, img ? [img] : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-stat-chart", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-icon-cards.js
  var BASE_URL9 = "https://www.indiafirstlife.com/";
  function clean7(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg8(document, img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const srcset = img.getAttribute("srcset") || img.getAttribute("data-srcset");
        if (srcset) src = srcset.split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
    }
    const out = document.createElement("img");
    out.setAttribute("src", src.startsWith("./") ? src : absUrl(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function fieldCell8(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function copyInline(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR" || n.tagName === "IMG" || n.tagName === "PICTURE") return;
        if (n.tagName === "A") {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl(n.getAttribute("href"), base));
          a.textContent = clean7(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
          const tag = n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase();
          const el = document.createElement(tag);
          copyInline(document, n, el, base);
          if (clean7(el.textContent)) to.appendChild(el);
        } else {
          copyInline(document, n, to, base);
        }
      }
    });
    return to;
  }
  function descriptionNodes(document, desc, base) {
    const out = [];
    if (!desc) return out;
    Array.from(desc.children).forEach((child) => {
      if (child.tagName === "UL" || child.tagName === "OL") {
        const list = document.createElement(child.tagName.toLowerCase());
        Array.from(child.children).filter((li) => li.tagName === "LI").forEach((li) => {
          const item = copyInline(document, li, document.createElement("li"), base);
          if (clean7(item.textContent)) list.appendChild(item);
        });
        if (list.children.length) out.push(list);
      } else if (clean7(child.textContent)) {
        out.push(copyInline(document, child, document.createElement("p"), base));
      }
    });
    if (!out.length && clean7(desc.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean7(desc.textContent);
      out.push(p);
    }
    return out;
  }
  function parse9(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL9;
    let items = Array.from(element.querySelectorAll(".cmp-teaser"));
    if (!items.length) items = Array.from(element.querySelectorAll(".calci-card, .teaser"));
    items = items.filter((item) => !item.closest(".slick-cloned"));
    const cells = [];
    items.forEach((item) => {
      const img = resolveImg8(document, item.querySelector(".cmp-teaser__image img, img"), base);
      const textNodes = [];
      const pretitle = item.querySelector(".cmp-teaser__pretitle");
      const title = item.querySelector(".cmp-teaser__title");
      let titleText = title ? clean7(title.textContent) : "";
      if (pretitle && clean7(pretitle.textContent)) {
        if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
          titleText = clean7(pretitle.textContent);
        } else {
          const p = document.createElement("p");
          p.textContent = clean7(pretitle.textContent);
          textNodes.push(p);
        }
      }
      if (titleText) {
        const h3 = document.createElement("h3");
        const wrapLink = item.querySelector("a.cmp-teaser__link[href]") || title && title.querySelector("a[href]");
        if (wrapLink) {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl(wrapLink.getAttribute("href"), base));
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        textNodes.push(h3);
      }
      descriptionNodes(document, item.querySelector(".cmp-teaser__description"), base).forEach((n) => textNodes.push(n));
      item.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
        const label = clean7(link.textContent);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", absUrl(link.getAttribute("href"), base));
        a.textContent = label;
        p.appendChild(a);
        textNodes.push(p);
      });
      if (!img && !textNodes.length) return;
      cells.push([
        img ? fieldCell8(document, "media_image", [img]) : "",
        fieldCell8(document, "content_text", textNodes)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-icon-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-testimonial.js
  var BASE_URL10 = "https://www.indiafirstlife.com/";
  function resolveImg9(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell9(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean8(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function para(document, el, bold) {
    if (!el || !clean8(el.textContent)) return [];
    const sources = el.tagName === "P" ? [el] : Array.from(el.querySelectorAll(":scope > p"));
    const list = sources.length ? sources : [el];
    return list.filter((s) => clean8(s.textContent)).map((s) => {
      const p = document.createElement("p");
      if (bold) {
        const strong = document.createElement("strong");
        strong.textContent = clean8(s.textContent);
        p.appendChild(strong);
      } else {
        p.textContent = clean8(s.textContent);
      }
      return p;
    });
  }
  function parseReviewCards(element, document) {
    const cards = Array.from(element.querySelectorAll(".customerReviews-wrapper .card, .card")).filter((c, i, arr) => arr.indexOf(c) === i && !c.closest(".slick-cloned") && !c.closest(".overlay"));
    const cells = [];
    cards.forEach((card) => {
      const textNodes = [];
      const stars = card.querySelectorAll(".card__rating .star").length;
      if (stars) {
        const p = document.createElement("p");
        p.textContent = Array(stars).fill("\u2605").join(" ");
        textNodes.push(p);
      }
      textNodes.push(...para(document, card.querySelector(".card__title"), true));
      textNodes.push(...para(document, card.querySelector(".card__testimonial"), false));
      textNodes.push(...para(document, card.querySelector(".card__author-name"), true));
      textNodes.push(...para(document, card.querySelector(".card__author-location"), false));
      cells.push(["", fieldCell9(document, "content_text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    const out = [];
    const heading = element.querySelector(".customerReviews-title");
    if (heading && clean8(heading.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean8(heading.textContent);
      out.push(h2);
    }
    out.push(block);
    element.replaceWith(...out);
  }
  function parse10(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL10;
    if (!element.querySelector(".realstories-main-container") && element.querySelector(".card")) {
      parseReviewCards(element, document);
      return;
    }
    const slides = Array.from(element.querySelectorAll(".realstories-main-container")).filter((s) => !s.closest(".slick-cloned") && !s.classList.contains("slick-cloned"));
    const cells = [];
    slides.forEach((slide) => {
      const img = resolveImg9(slide.querySelector(".cutomer-img"), base);
      const textNodes = [
        ...para(document, slide.querySelector(".reallife-title"), false),
        ...para(document, slide.querySelector(".realife-pretitle"), true),
        ...para(document, slide.querySelector(".reallife-description"), false),
        ...para(document, slide.querySelector(".customer-name"), true),
        ...para(document, slide.querySelector(".customer-profession"), false)
      ];
      cells.push([fieldCell9(document, "media_image", [img]), fieldCell9(document, "content_text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-faq-accordion.js
  var BASE_URL11 = "https://www.indiafirstlife.com/";
  function fieldCell10(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean9(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl2(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function copyInline2(document, from, to, base) {
    let first = true;
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        if (clean9(n.textContent)) {
          to.appendChild(document.createTextNode(n.textContent.replace(/[\s ]+/g, " ")));
          first = false;
        }
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (/^(IMG|PICTURE|UL|OL|TABLE|SCRIPT|STYLE)$/.test(tag)) return;
      if (tag === "BR") {
        if (!first) to.appendChild(document.createElement("br"));
        return;
      }
      if (/^(P|DIV|H[1-6])$/.test(tag)) {
        if (!clean9(n.textContent)) return;
        if (!first) to.appendChild(document.createElement("br"));
        copyInline2(document, n, to, base);
        first = false;
        return;
      }
      let el;
      if (tag === "A") {
        el = document.createElement("a");
        el.setAttribute("href", absUrl2(n.getAttribute("href"), base));
      } else if (tag === "B" || tag === "STRONG") el = document.createElement("strong");
      else if (tag === "I" || tag === "EM") el = document.createElement("em");
      else if (/^(SUP|SUB|U)$/.test(tag)) el = document.createElement(tag.toLowerCase());
      if (!el) {
        copyInline2(document, n, to, base);
        first = false;
        return;
      }
      copyInline2(document, n, el, base);
      if (clean9(el.textContent)) {
        to.appendChild(el);
        first = false;
      }
    });
    while (to.lastChild && to.lastChild.nodeType === 1 && to.lastChild.tagName === "BR") to.lastChild.remove();
    return to;
  }
  function copyList(document, list, base) {
    const out = document.createElement(list.tagName.toLowerCase());
    Array.from(list.children).filter((li) => li.tagName === "LI").forEach((li) => {
      const item = copyInline2(document, li, document.createElement("li"), base);
      Array.from(li.children).filter((c) => c.tagName === "UL" || c.tagName === "OL").forEach((sub) => item.appendChild(copyList(document, sub, base)));
      if (clean9(item.textContent)) out.appendChild(item);
    });
    return out;
  }
  function tableToNodes(document, table, base) {
    const nodes = [];
    const rows = Array.from(table.querySelectorAll("tr")).filter((tr) => tr.closest("table") === table);
    const matrix = rows.map((tr) => Array.from(tr.children).filter((c) => c.tagName === "TD" || c.tagName === "TH"));
    const maxCols = Math.max(1, ...matrix.map((r) => r.length));
    let header = null;
    let list = null;
    matrix.forEach((cells) => {
      if (!cells.some((c) => clean9(c.textContent))) return;
      if (cells.length === 1 && maxCols > 1) {
        const h = cells[0].querySelector("h1, h2, h3, h4, h5, h6");
        const el = document.createElement(h ? h.tagName.toLowerCase() : "p");
        if (h) el.textContent = clean9(cells[0].textContent);
        else {
          const strong = document.createElement("strong");
          strong.textContent = clean9(cells[0].textContent);
          el.appendChild(strong);
        }
        nodes.push(el);
        list = null;
        return;
      }
      if (!header && cells.every((c) => c.tagName === "TH")) {
        header = cells.map((c) => clean9(c.textContent));
        if (maxCols <= 2) {
          const p = document.createElement("p");
          const strong = document.createElement("strong");
          strong.textContent = header.filter(Boolean).join(" \u2013 ");
          p.appendChild(strong);
          nodes.push(p);
        }
        return;
      }
      if (!list) {
        list = document.createElement("ul");
        nodes.push(list);
      }
      const li = document.createElement("li");
      cells.forEach((cell, i) => {
        const inline = copyInline2(document, cell, document.createElement("span"), base);
        const lists = Array.from(cell.querySelectorAll(":scope > ul, :scope > ol"));
        if (i === 0) {
          const strong = document.createElement("strong");
          strong.append(...inline.childNodes);
          li.appendChild(strong);
        } else if (maxCols > 2 && header && header[i]) {
          li.appendChild(document.createElement("br"));
          const em = document.createElement("em");
          em.textContent = `${header[i]}:`;
          li.appendChild(em);
          li.appendChild(document.createTextNode(" "));
          li.append(...inline.childNodes);
        } else if (clean9(inline.textContent)) {
          li.appendChild(document.createTextNode(i === 1 ? " \u2013 " : " | "));
          li.append(...inline.childNodes);
        }
        lists.forEach((l) => li.appendChild(copyList(document, l, base)));
      });
      list.appendChild(li);
    });
    return nodes;
  }
  function answerNodes(document, el, base) {
    if (el.tagName === "TABLE") return tableToNodes(document, el, base);
    el.querySelectorAll("img, picture").forEach((img) => img.remove());
    const nested = Array.from(el.querySelectorAll("table"));
    if (!nested.length) return clean9(el.textContent) ? [el] : [];
    return Array.from(el.children).flatMap((c) => answerNodes(document, c, base));
  }
  function parse11(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL11;
    const tabs = Array.from(element.querySelectorAll(".cmp-tabs__tab"));
    const panels = Array.from(element.querySelectorAll(".cmp-tabs__tabpanel"));
    const cells = [];
    tabs.forEach((tab, idx) => {
      const label = clean9(tab.textContent);
      const panelId = (tab.getAttribute("id") || "").replace(/-tab$/, "");
      const panel = panels.find((p) => panelId && p.getAttribute("id") === panelId) || panels[idx];
      const content = [];
      if (panel) {
        const articles = Array.from(panel.querySelectorAll("article"));
        articles.forEach((article) => {
          const q = article.querySelector(".cmp-contentfragment__title, h1, h2, h3, h4, h5, h6");
          if (q && clean9(q.textContent)) {
            const h3 = document.createElement("h3");
            h3.textContent = clean9(q.textContent);
            content.push(h3);
          }
          const answer = article.querySelector(".cmp-contentfragment__element--answer dd") || article.querySelector("dd");
          if (answer) {
            answer.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", absUrl2(a.getAttribute("href"), base)));
            const blocks = Array.from(answer.children).filter((c) => clean9(c.textContent));
            if (blocks.length) {
              blocks.forEach((b) => answerNodes(document, b, base).forEach((n) => content.push(n)));
            } else if (clean9(answer.textContent)) {
              const p = document.createElement("p");
              p.textContent = clean9(answer.textContent);
              content.push(p);
            }
          }
        });
        if (!articles.length && clean9(panel.textContent)) {
          Array.from(panel.querySelectorAll("p, ul, ol, table")).filter((b) => !b.parentElement.closest("p, ul, ol, table")).forEach((b) => answerNodes(document, b, base).forEach((n) => content.push(n)));
        }
      }
      cells.push([
        label ? fieldCell10(document, "title", [document.createTextNode(label)]) : "",
        fieldCell10(document, "content_richtext", content)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-faq-accordion", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo-tile.js
  var BASE_URL12 = "https://www.indiafirstlife.com/";
  function resolveImg10(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell11(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean10(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse12(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL12;
    let items = Array.from(element.querySelectorAll(".teaser-with-picture-tag"));
    if (!items.length) items = Array.from(element.querySelectorAll(".teaser"));
    items = items.filter((it, i, arr) => !arr.some((o) => o !== it && o.contains(it)));
    const cells = [];
    items.forEach((item) => {
      const illustration = resolveImg10(item.querySelector(".cmp-teaser__picture-wrap img, .cmp-teaser__image img"), base);
      const textNodes = [];
      const desc = item.querySelector(".cmp-teaser__content .cmp-teaser__description");
      if (desc) {
        Array.from(desc.querySelectorAll(":scope > p")).forEach((p) => {
          const imgs = Array.from(p.querySelectorAll("img"));
          imgs.forEach((img) => {
            const ok = resolveImg10(img, base);
            if (ok) {
              const ip = document.createElement("p");
              ip.appendChild(ok);
              textNodes.push(ip);
            } else {
              img.remove();
            }
          });
          p.querySelectorAll("br").forEach((br) => {
            if (!clean10(br.previousSibling ? br.previousSibling.textContent : "") || !br.previousSibling) br.remove();
          });
          if (clean10(p.textContent)) textNodes.push(p);
        });
      }
      item.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
        const label = clean10(link.textContent);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", link.getAttribute("href"));
        a.textContent = label;
        p.appendChild(a);
        textNodes.push(p);
      });
      cells.push([fieldCell11(document, "image", [illustration]), fieldCell11(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-promo-tile", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-pill-cards.js
  var BASE_URL13 = "https://www.indiafirstlife.com/";
  function resolveImg11(img, base) {
    if (!img) return null;
    let src = img.getAttribute("src");
    if (!src || src.startsWith("data:")) {
      src = img.getAttribute("data-src") || "";
      if (!src) {
        const source = img.closest("picture") && img.closest("picture").querySelector("source[srcset], source[data-srcset]");
        if (source) src = (source.getAttribute("srcset") || source.getAttribute("data-srcset")).split(",")[0].trim().split(/\s+/)[0];
      }
      if (!src) return null;
      try {
        src = new URL(src, base).href;
      } catch (e) {
      }
      img.setAttribute("src", src);
    }
    return img;
  }
  function fieldCell12(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean11(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function textP2(document, text) {
    const p = document.createElement("p");
    p.textContent = clean11(text);
    return p;
  }
  function parse13(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL13;
    const labels = Array.from(element.querySelectorAll(".kldc-type .d-tabs, .d-tabs")).filter((l, i, arr) => arr.indexOf(l) === i);
    const panels = Array.from(element.querySelectorAll(".kldc-body"));
    const count = Math.max(labels.length, panels.length);
    const cells = [];
    for (let idx = 0; idx < count; idx += 1) {
      const label = labels[idx] ? clean11(labels[idx].textContent) : `Tab ${idx + 1}`;
      const panel = panels[idx];
      if (!panel) continue;
      Array.from(panel.querySelectorAll(".kldc-card")).forEach((card) => {
        const link = card.querySelector("a");
        const head = card.querySelector(".kldc-card-head");
        const href = link && link.getAttribute("href") || head && head.getAttribute("data-video-link") || "";
        const img = resolveImg11(card.querySelector(".kldc-card-head img"), base);
        const text = [];
        const tags = Array.from(card.querySelectorAll(".kldc-tagging .chip-text")).map((t) => clean11(t.textContent)).filter(Boolean);
        if (tags.length) text.push(textP2(document, tags.join(", ")));
        const title = card.querySelector(".kldc-card-title");
        if (title && clean11(title.textContent)) {
          const p = document.createElement("p");
          if (href) {
            const a = document.createElement("a");
            a.setAttribute("href", href);
            a.textContent = clean11(title.textContent);
            p.appendChild(a);
          } else {
            p.textContent = clean11(title.textContent);
          }
          text.push(p);
        }
        const views = card.querySelector(".views");
        if (views && clean11(views.textContent)) text.push(textP2(document, views.textContent));
        cells.push([
          fieldCell12(document, "tab", [document.createTextNode(label)]),
          img ? fieldCell12(document, "image", [img]) : "",
          fieldCell12(document, "text", text)
        ]);
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-pill-cards", cells });
    const out = [];
    const heading = element.querySelector(".kldc-title");
    if (heading && clean11(heading.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean11(heading.textContent);
      out.push(h2);
    }
    out.push(block);
    const viewAll = element.querySelector("a.adv-click");
    if (viewAll && viewAll.getAttribute("href")) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", viewAll.getAttribute("href"));
      a.textContent = clean11(viewAll.textContent) || "View All";
      p.appendChild(a);
      out.push(p);
    }
    element.replaceWith(...out);
  }

  // tools/importer/parsers/cards-pill-links.js
  function fieldCell13(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean12(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse14(element, { document }) {
    let links = Array.from(element.querySelectorAll(".fs-links a.cmp-button"));
    if (!links.length) links = Array.from(element.querySelectorAll("a[href]"));
    const cells = [];
    links.forEach((link) => {
      const labelEl = link.querySelector(".cmp-button__text");
      const label = clean12(labelEl ? labelEl.textContent : link.textContent);
      const href = link.getAttribute("href");
      if (!label) return;
      const p = document.createElement("p");
      if (href) {
        const a = document.createElement("a");
        a.setAttribute("href", href);
        a.textContent = label;
        p.appendChild(a);
      } else {
        p.textContent = label;
      }
      cells.push(["", fieldCell13(document, "text", [p])]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-pill-links", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/form-newsletter.js
  function fieldCell14(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean13(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse15(element, { document }) {
    const container = element.querySelector(".newsletter-main-container") || element;
    const textNodes = [];
    const titleWrap = container.querySelector(".newsletter-title");
    if (titleWrap) {
      const heading = titleWrap.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading && clean13(heading.textContent)) {
        const h2 = document.createElement("h2");
        h2.textContent = clean13(heading.textContent);
        textNodes.push(h2);
      } else if (clean13(titleWrap.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean13(titleWrap.textContent);
        textNodes.push(p);
      }
    }
    const input = container.querySelector('input.newsletter-email, input[type="email"], input');
    const placeholder = clean13(input && input.getAttribute("placeholder")) || "Enter email ID";
    const button = container.querySelector(".newsletter-submit-button, button");
    const buttonLabel = clean13(button && button.textContent) || "Subscribe";
    const form = container.querySelector("form");
    const action = form ? clean13(form.getAttribute("action")) : "";
    let actionCell = "";
    if (action) {
      const a = document.createElement("a");
      a.setAttribute("href", action);
      a.textContent = action;
      actionCell = fieldCell14(document, "action", [a]);
    }
    const cells = [
      [fieldCell14(document, "text", textNodes)],
      [fieldCell14(document, "placeholder", [document.createTextNode(placeholder)])],
      [fieldCell14(document, "buttonLabel", [document.createTextNode(buttonLabel)])],
      [actionCell]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "form-newsletter", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/indiafirstlife-cleanup.js
  var BEFORE_SELECTORS = [
    // Global header (experience fragment + header containers)
    ".cmp-experiencefragment--header",
    ".header_container",
    "header",
    ".top_header_wrapper",
    ".search_paths",
    // Ask-an-expert popup + thank-you popup (top of page, before hero)
    ".ask-expert-popup",
    ".askexpert-form",
    ".askexpert-formsection",
    ".popup-thankyou",
    // Most Searched Terms "View All" button: the cards-pill-links block renders its own toggle
    ".frequently-searched-main .fs-view-all-button",
    // Hidden popups / goal calculators / loader / quiz / discount
    ".videopopup",
    ".video-popup",
    ".child-plan-calculator",
    ".cmp-experiencefragment--personal-goals",
    ".ti-cgol-main-cont",
    ".cmp-experiencefragment--ifl-loader",
    ".iflloader-section",
    ".cmp-experiencefragment--discount-pop-up",
    ".ti-popup-main",
    ".cmp-experiencefragment--quiz-main-pop-up",
    ".quiz-popup-hide",
    ".quiz-main-popup",
    // Term page chrome / hidden popups
    ".breadcrumb",
    ".cmp-breadcrumb",
    ".stickyCro-footer",
    ".staffpopup-container",
    "div.button.dsp-none",
    ".customerReviews .overlay",
    // Sticky mobile nav + chat widgets (also listed in AFTER_SELECTORS)
    ".sticky-nav-footer-container",
    "#chat-popup",
    ".fade-sticky-popup",
    "#haptik-xdk-wrapper",
    ".haptik-xdk",
    // Image placeholders without a source
    "img.cmp-image__image:not([src])",
    'img.cmp-image__image[src=""]',
    // Slick carousel artifacts
    ".slick-cloned",
    ".slick-arrow",
    ".slick-dots",
    // Embeds / non-content tags
    "iframe",
    "noscript",
    "script",
    "style",
    "link"
  ];
  var AFTER_SELECTORS = [
    // Global footer
    ".cmp-experiencefragment--footer",
    "footer",
    ".footer-cust-main",
    ".footer-custom-container",
    ".footer-bewarebg",
    ".sec-last-foot",
    ".last-footer-bg",
    // Sticky footer nav + chat widgets
    ".sticky-nav-footer-container",
    ".sticky-footer-wrapper",
    "#chat-popup",
    ".fade-sticky-popup",
    "#haptik-xdk-wrapper",
    ".haptik-xdk",
    // Misc runtime widgets
    ".cmp-page__toastmessagehide",
    "#air-datepicker-global-container",
    ".air-datepicker-global-container",
    // Leftover non-content tags
    "iframe",
    "noscript",
    "script",
    "style",
    "link"
  ];
  var TRACKING_ATTRS = [
    "data-cmp-data-layer",
    "data-cmp-data-layer-name",
    "data-cmp-link-accessibility-enabled",
    "data-cmp-link-accessibility-text",
    "data-cmp-clickable",
    "data-track",
    "data-tracking",
    "data-analytics",
    "data-gtm",
    "onclick"
  ];
  var SPACER_SELECTORS = "div.container.responsivegrid, div.experiencefragment";
  var CONTENT_SELECTORS = "img, picture, video, iframe, table, hr, input, select, textarea, button, svg";
  function removeEmptySpacers(element) {
    element.querySelectorAll(SPACER_SELECTORS).forEach((el) => {
      if (!element.contains(el)) return;
      if (el.textContent.trim()) return;
      if (el.querySelector(CONTENT_SELECTORS)) return;
      el.remove();
    });
  }
  function removeAll(element, selectors) {
    selectors.forEach((sel) => {
      element.querySelectorAll(sel).forEach((el) => el.remove());
    });
  }
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      removeAll(element, BEFORE_SELECTORS);
      element.querySelectorAll(":scope > input").forEach((el) => el.remove());
      element.querySelectorAll("blockquote").forEach((bq) => {
        const p = bq.ownerDocument.createElement("p");
        p.innerHTML = bq.innerHTML.replace(/^\s*(<br\s*\/?>\s*)+/i, "");
        bq.replaceWith(p);
      });
    }
    if (hookName === "afterTransform") {
      removeAll(element, AFTER_SELECTORS);
      removeEmptySpacers(element);
      element.querySelectorAll("*").forEach((el) => {
        TRACKING_ATTRS.forEach((attr) => {
          if (el.hasAttribute(attr)) el.removeAttribute(attr);
        });
      });
    }
  }

  // tools/importer/transformers/indiafirstlife-sections.js
  var MARKER_ATTR = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections || [];
    if (sections.length < 2) return;
    const document = element.ownerDocument || payload.document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        const isFirst = i === 0;
        if (isFirst && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER_ATTR}="${section.id}"]`);
        if (!marker) continue;
        const nextHr = Array.from(element.querySelectorAll("hr")).find(
          // eslint-disable-next-line no-bitwise
          (hr) => hr !== marker && marker.compareDocumentPosition(hr) & 4
          // DOCUMENT_POSITION_FOLLOWING
        );
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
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

  // tools/importer/transformers/indiafirstlife-links.js
  var ORIGIN = "https://www.indiafirstlife.com";
  var SITE_HOSTS = ["www.indiafirstlife.com", "indiafirstlife.com"];
  var CONTENT_PREFIX = "/indiafirstlife";
  function rewriteHref(href) {
    if (!href) return href;
    const trimmed = href.trim();
    if (/^(#|tel:|mailto:|javascript:|sms:|whatsapp:)/i.test(trimmed)) return href;
    let url;
    try {
      url = new URL(trimmed, `${ORIGIN}/`);
    } catch (e) {
      return href;
    }
    const isAbsolute = /^(https?:)?\/\//i.test(trimmed);
    if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return href;
    if (!/^https?:$/.test(url.protocol)) return href;
    let path = url.pathname;
    if (path === CONTENT_PREFIX || path.startsWith(`${CONTENT_PREFIX}/`)) return href;
    const lastSeg = path.split("/").pop();
    const ext = lastSeg.includes(".") ? lastSeg.split(".").pop().toLowerCase() : "";
    if (path.startsWith("/content/dam/") || ext && ext !== "html" && ext !== "htm") {
      return `${ORIGIN}${path}${url.search}${url.hash}`;
    }
    path = path.replace(/^\/content\/indiafirstlife(\/en)?/, "").replace(/\.html?$/, "").replace(/\/$/, "");
    if (path === "" || path === "/index") return `${CONTENT_PREFIX}${url.search}${url.hash}`;
    return `${CONTENT_PREFIX}${path}${url.search}${url.hash}`;
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    [...element.querySelectorAll("a[href]")].forEach((a) => {
      const href = a.getAttribute("href");
      const local = href.match(/^https?:\/\/localhost(:\d+)?(\/.*)?$/i);
      const next = rewriteHref(local ? local[2] || "/" : href);
      if (next !== href) a.setAttribute("href", next);
    });
  }

  // tools/importer/import-home.js
  var CONTENT_PREFIX2 = "/indiafirstlife";
  var PAGE_TEMPLATE = {
    "name": "home",
    "urls": [
      "https://www.indiafirstlife.com/"
    ],
    "description": "IndiaFirst Life homepage: goal tiles + promo slider hero, product plans, stats, service desk, calculators, testimonials, FAQs, knowledge center, newsletter",
    "blocks": [
      {
        "name": "cards-goal-tiles",
        "instances": [
          ".banner-cards"
        ]
      },
      {
        "name": "cards-announce",
        "instances": [
          ".banner-desclaimer"
        ]
      },
      {
        "name": "carousel-hero-promo",
        "instances": [
          "#jsBannerSlider",
          ".jsBannerSlider .cmp-container"
        ]
      },
      {
        "name": "cards-contact",
        "instances": [
          ".contact-info-main",
          ".cmp-experiencefragment--contact-details-cards .layoutCont"
        ]
      },
      {
        "name": "cards-product",
        "instances": [
          ".contentfragmentlist.insurance-container"
        ]
      },
      {
        "name": "cards-stats",
        "instances": [
          ".why-ifl-container .ifl-teaser-wrap"
        ]
      },
      {
        "name": "cards-quick-links",
        "instances": [
          ".redirection-card .rc-card-wrapper"
        ]
      },
      {
        "name": "columns-stat-chart",
        "instances": [
          ".compassionate-claim-main-container .teaser-with-picture-tag"
        ]
      },
      {
        "name": "carousel-icon-cards",
        "instances": [
          ".calci-card-section .calci-card-section__wrapper"
        ]
      },
      {
        "name": "carousel-testimonial",
        "instances": [
          ".reallifestories-cmp"
        ]
      },
      {
        "name": "tabs-faq-accordion",
        "instances": [
          ".faq-component .tabs.panelcontainer"
        ]
      },
      {
        "name": "cards-promo-tile",
        "instances": [
          ".insurance-kitab .cmp-container"
        ]
      },
      {
        "name": "tabs-pill-cards",
        "instances": [
          ".knowledgecenter .knowledgecenter-main"
        ]
      },
      {
        "name": "cards-pill-links",
        "instances": [
          ".frequently-searched-main .fs-main"
        ]
      },
      {
        "name": "form-newsletter",
        "instances": [
          ".ifl-newsletter"
        ]
      }
    ],
    "sections": [
      {
        "id": "section-1",
        "name": "Hero: goals and promo slider",
        "selector": [
          ".box-container.banner"
        ],
        "style": "split",
        "blocks": [
          "cards-goal-tiles",
          "cards-announce",
          "carousel-hero-promo"
        ],
        "defaultContent": [
          ".banner__left-text"
        ]
      },
      {
        "id": "section-2",
        "name": "Contact strip",
        "selector": [
          ".contact-info"
        ],
        "style": "dark-blue",
        "blocks": [
          "cards-contact"
        ],
        "defaultContent": []
      },
      {
        "id": "section-3",
        "name": "Our Life Insurance Plans",
        "selector": [
          ".ifl-insurance-plans"
        ],
        "style": "peach",
        "blocks": [
          "cards-product"
        ],
        "defaultContent": [
          ".ifl-insurance-plans .ifl-title"
        ]
      },
      {
        "id": "section-4",
        "name": "Why Choose IndiaFirst Life",
        "selector": [
          ".why-ifl-container"
        ],
        "style": null,
        "blocks": [
          "cards-stats"
        ],
        "defaultContent": [
          ".why-ifl-container .title-with-buttons"
        ]
      },
      {
        "id": "section-5",
        "name": "Customer Service Desk",
        "selector": [
          ".redirection-card"
        ],
        "style": "peach",
        "blocks": [
          "cards-quick-links"
        ],
        "defaultContent": [
          ".redirection-card .rc-title"
        ]
      },
      {
        "id": "section-6",
        "name": "Claim settlement ratio",
        "selector": [
          ".compassionate-claim-main-container"
        ],
        "style": null,
        "blocks": [
          "columns-stat-chart"
        ],
        "defaultContent": []
      },
      {
        "id": "section-7",
        "name": "Calculators slider",
        "selector": [
          ".calci-card-section"
        ],
        "style": null,
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          ".calci-card-section .ifl-title"
        ]
      },
      {
        "id": "section-8",
        "name": "Testimonials",
        "selector": [
          ".reallifestories-cmp"
        ],
        "style": null,
        "blocks": [
          "carousel-testimonial"
        ],
        "defaultContent": []
      },
      {
        "id": "section-9",
        "name": "Life Insurance FAQs",
        "selector": [
          ".faq-component"
        ],
        "style": null,
        "blocks": [
          "tabs-faq-accordion"
        ],
        "defaultContent": [
          ".faq-component > .cmp-container > .teaser",
          ".faq-component .button"
        ]
      },
      {
        "id": "section-10",
        "name": "Insurance ki Kitaab and India's Firsts promos",
        "selector": [
          ".insurance-kitab"
        ],
        "style": null,
        "blocks": [
          "cards-promo-tile"
        ],
        "defaultContent": []
      },
      {
        "id": "section-11",
        "name": "Knowledge Center",
        "selector": [
          ".knowledgecenter"
        ],
        "style": null,
        "blocks": [
          "tabs-pill-cards"
        ],
        "defaultContent": [
          ".knowledgecenter .kldc-title"
        ]
      },
      {
        "id": "section-12",
        "name": "Most Searched Terms",
        "selector": [
          ".frequently-searched-main"
        ],
        "style": null,
        "blocks": [
          "cards-pill-links"
        ],
        "defaultContent": [
          ".frequently-searched-main > .cmp-container > .teaser"
        ]
      },
      {
        "id": "section-13",
        "name": "Contact cards",
        "selector": [
          ".cmp-experiencefragment--contact-details-cards"
        ],
        "style": null,
        "blocks": [
          "cards-contact"
        ],
        "defaultContent": []
      },
      {
        "id": "section-14",
        "name": "Newsletter subscribe",
        "selector": [
          ".ifl-newsletter"
        ],
        "style": "peach",
        "blocks": [
          "form-newsletter"
        ],
        "defaultContent": []
      }
    ]
  };
  var parsers = {
    "cards-goal-tiles": parse,
    "cards-announce": parse2,
    "carousel-hero-promo": parse3,
    "cards-contact": parse4,
    "cards-product": parse5,
    "cards-stats": parse6,
    "cards-quick-links": parse7,
    "columns-stat-chart": parse8,
    "carousel-icon-cards": parse9,
    "carousel-testimonial": parse10,
    "tabs-faq-accordion": parse11,
    "cards-promo-tile": parse12,
    "tabs-pill-cards": parse13,
    "cards-pill-links": parse14,
    "form-newsletter": parse15
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform3, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      const meta = WebImporter.Blocks.getMetadata(document);
      meta.nav = `${CONTENT_PREFIX2}/nav`;
      meta.footer = `${CONTENT_PREFIX2}/footer`;
      main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(`${CONTENT_PREFIX2}${rawPath}`);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
