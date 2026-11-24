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

  // tools/importer/import-term-insurance-plans.js
  var import_term_insurance_plans_exports = {};
  __export(import_term_insurance_plans_exports, {
    default: () => import_term_insurance_plans_default
  });

  // tools/importer/parsers/form-lead-capture.js
  function clean(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function fieldCell(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function detectType(input, label) {
    const attrType = (input && input.getAttribute("type") || "").toLowerCase();
    if (["email", "tel", "number", "date"].includes(attrType)) return attrType;
    const hint = `${input ? `${input.id} ${input.className} ${input.getAttribute("name") || ""} ${input.getAttribute("data-validation") || ""}` : ""} ${label}`.toLowerCase();
    if (/date|dob|birth|calender|calendar/.test(hint)) return "date";
    if (/mobile|phone|contact ?no/.test(hint)) return "tel";
    if (/e-?mail/.test(hint)) return "email";
    if (/pin ?code|zip/.test(hint)) return "number";
    return "text";
  }
  function collectFields(root) {
    const fields = [];
    const seen = /* @__PURE__ */ new Set();
    Array.from(root.querySelectorAll("label")).forEach((label) => {
      if (label.closest(".checkbox-wrapper, .radio-container, .dsp-none")) return;
      const text = clean(label.textContent);
      if (!text || seen.has(text)) return;
      const box = label.parentElement;
      if (!box) return;
      const dropdown = box.querySelector(".dropdown_container, select");
      let line;
      if (dropdown) {
        const opts = dropdown.tagName === "SELECT" ? Array.from(dropdown.querySelectorAll("option")).map((o) => clean(o.textContent)) : Array.from(dropdown.querySelectorAll("li")).map((li) => clean(li.textContent));
        const options = opts.filter((o, i, arr) => o && !/^select$/i.test(o) && arr.indexOf(o) === i);
        line = `${text} | select | ${options.join(", ")}`;
      } else {
        const input = box.querySelector('input:not([type="hidden"]), textarea');
        if (!input) return;
        const type = detectType(input, text);
        let placeholder = clean(input.getAttribute("placeholder"));
        if (placeholder.toLowerCase() === text.toLowerCase()) placeholder = "";
        line = placeholder ? `${text} | ${type} | ${placeholder}` : `${text} | ${type}`;
      }
      seen.add(text);
      fields.push(line);
    });
    return fields;
  }
  function parse(element, { document, params }) {
    const step = element.querySelector(".first-screen-form") || element.querySelector(".getcallback-tab-section") || element;
    const titleNodes = [];
    const titleEl = element.querySelector(".first-screen-title, .term-form-title, .form-title, h1, h2, h3");
    if (titleEl && clean(titleEl.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean(titleEl.textContent);
      titleNodes.push(p);
    }
    const lines = collectFields(step);
    const ul = document.createElement("ul");
    lines.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      ul.appendChild(li);
    });
    const button = element.querySelector('.proceed-btn, .submit-feedback-btn, button[type="submit"], button');
    const buttonLabel = clean(button && button.textContent);
    const success = element.querySelector(".success-msg, .thank-you, .thankyou-msg");
    const successText = clean(success && success.textContent);
    let leadSource = "";
    Array.from(element.querySelectorAll("input")).some((input) => {
      const key = `${input.getAttribute("name") || ""} ${input.id || ""} ${input.className || ""}`;
      if (/lead.?source/i.test(key) && clean(input.getAttribute("value"))) {
        leadSource = clean(input.getAttribute("value"));
        return true;
      }
      return false;
    });
    const cells = [
      [fieldCell(document, "title", titleNodes)],
      [ul.children.length ? fieldCell(document, "fields", [ul]) : ""],
      [buttonLabel ? fieldCell(document, "buttonLabel", [document.createTextNode(buttonLabel)]) : ""],
      [successText ? fieldCell(document, "successMessage", [document.createTextNode(successText)]) : ""],
      [leadSource ? fieldCell(document, "leadSource", [document.createTextNode(leadSource)]) : ""]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "form-lead-capture", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media.js
  var BASE_URL = "https://www.indiafirstlife.com/";
  function clean2(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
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
  function resolveImg(document, img, base) {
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
  function copyRich(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (tag === "IMG" || tag === "PICTURE" || tag === "SCRIPT" || tag === "STYLE") return;
      if (tag === "BR") {
        to.appendChild(document.createElement("br"));
        return;
      }
      let el;
      if (tag === "A") {
        el = document.createElement("a");
        el.setAttribute("href", absUrl(n.getAttribute("href"), base));
      } else if (tag === "B") el = document.createElement("strong");
      else if (tag === "I") el = document.createElement("em");
      else if (/^(P|H[1-6]|UL|OL|LI|STRONG|EM|SUP|SUB|U)$/.test(tag)) el = document.createElement(tag.toLowerCase());
      else {
        copyRich(document, n, to, base);
        return;
      }
      copyRich(document, n, el, base);
      to.appendChild(el);
    });
    return to;
  }
  function tidy(root) {
    root.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6").forEach((el) => {
      while (el.lastChild && (el.lastChild.nodeType === 1 && el.lastChild.tagName === "BR" || el.lastChild.nodeType === 3 && !clean2(el.lastChild.textContent))) el.lastChild.remove();
      while (el.firstChild && el.firstChild.nodeType === 1 && el.firstChild.tagName === "BR") el.firstChild.remove();
    });
    root.querySelectorAll("p, h1, h2, h3, h4, h5, h6").forEach((el) => {
      if (!clean2(el.textContent)) el.remove();
    });
    root.querySelectorAll("li > h1, li > h2, li > h3, li > h4, li > h5, li > h6").forEach((h) => {
      const doc = h.ownerDocument;
      const strong = doc.createElement("strong");
      strong.textContent = clean2(h.textContent);
      const br = doc.createElement("br");
      h.replaceWith(strong, br);
    });
    return root;
  }
  function teaserText(document, teaser, base) {
    const wrap = document.createElement("div");
    const content = teaser.querySelector(".cmp-teaser__content");
    if (!content) return wrap;
    const pre = content.querySelector(".cmp-teaser__pretitle");
    const title = content.querySelector(".cmp-teaser__title");
    if (pre && clean2(pre.textContent)) {
      const isHeading = /^H[1-6]$/.test(pre.tagName);
      const el = document.createElement(isHeading ? pre.tagName.toLowerCase() : "p");
      el.textContent = clean2(pre.textContent);
      wrap.appendChild(el);
    }
    if (title && clean2(title.textContent)) {
      const el = document.createElement(/^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : "h2");
      el.textContent = clean2(title.textContent);
      wrap.appendChild(el);
    }
    const desc = content.querySelector(".cmp-teaser__description");
    if (desc) copyRich(document, desc, wrap, base);
    content.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", absUrl(link.getAttribute("href"), base));
      a.textContent = clean2(link.textContent);
      p.appendChild(a);
      wrap.appendChild(p);
    });
    wrap.querySelectorAll("ul").forEach((ul) => {
      if (!desc || !desc.querySelector("ul.numbered-list")) return;
      if (ul.parentElement !== wrap) return;
      const ol = document.createElement("ol");
      ol.append(...ul.childNodes);
      ul.replaceWith(ol);
    });
    return tidy(wrap);
  }
  function toCell(wrap) {
    const nodes = Array.from(wrap.childNodes).filter((n) => n.nodeType === 1 || clean2(n.textContent));
    const out = [];
    let para2 = null;
    nodes.forEach((n) => {
      if (n.nodeType === 1 && /^(P|H[1-6]|UL|OL)$/.test(n.tagName)) {
        para2 = null;
        out.push(n);
      } else {
        if (!para2) {
          para2 = n.ownerDocument.createElement("p");
          out.push(para2);
        }
        para2.appendChild(n);
      }
    });
    return out.filter((n) => clean2(n.textContent));
  }
  function parse2(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL;
    let textCell = [];
    let imageCell = [];
    const left = element.querySelector(".left_container");
    const right = element.querySelector(".right_container-disclaimer");
    if (left && right) {
      const titleText = clean2(left.textContent);
      if (titleText) {
        const h2 = document.createElement("h2");
        h2.textContent = titleText;
        textCell.push(h2);
      }
      const wrap = document.createElement("div");
      right.querySelectorAll(".cmp-text").forEach((t) => copyRich(document, t, wrap, base));
      imageCell = toCell(tidy(wrap));
    } else {
      const teasers = element.classList.contains("cmp-teaser") ? [element] : Array.from(element.querySelectorAll(".cmp-teaser"));
      const roots = teasers.length ? teasers : [element];
      roots.forEach((teaser) => {
        textCell = textCell.concat(toCell(teaserText(document, teaser, base)));
        teaser.querySelectorAll(".cmp-teaser__image img, picture img").forEach((img) => {
          const resolved = resolveImg(document, img, base);
          if (resolved) imageCell.push(resolved);
        });
      });
      imageCell = imageCell.slice(0, 1);
    }
    const imageLeft = !!element.closest(".new-insurance-plan-section");
    const row = imageLeft ? [imageCell, textCell] : [textCell, imageCell];
    const cells = [row.map((c) => c.length ? c : "")];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-media", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-icon-cards.js
  var BASE_URL2 = "https://www.indiafirstlife.com/";
  function clean3(text) {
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
  function resolveImg2(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl2(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function fieldCell2(document, field, nodes) {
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
          a.setAttribute("href", absUrl2(n.getAttribute("href"), base));
          a.textContent = clean3(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
          const tag = n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase();
          const el = document.createElement(tag);
          copyInline(document, n, el, base);
          if (clean3(el.textContent)) to.appendChild(el);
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
          if (clean3(item.textContent)) list.appendChild(item);
        });
        if (list.children.length) out.push(list);
      } else if (clean3(child.textContent)) {
        out.push(copyInline(document, child, document.createElement("p"), base));
      }
    });
    if (!out.length && clean3(desc.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean3(desc.textContent);
      out.push(p);
    }
    return out;
  }
  function parse3(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL2;
    let items = Array.from(element.querySelectorAll(".cmp-teaser"));
    if (!items.length) items = Array.from(element.querySelectorAll(".calci-card, .teaser"));
    items = items.filter((item) => !item.closest(".slick-cloned"));
    const cells = [];
    items.forEach((item) => {
      const img = resolveImg2(document, item.querySelector(".cmp-teaser__image img, img"), base);
      const textNodes = [];
      const pretitle = item.querySelector(".cmp-teaser__pretitle");
      const title = item.querySelector(".cmp-teaser__title");
      let titleText = title ? clean3(title.textContent) : "";
      if (pretitle && clean3(pretitle.textContent)) {
        if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
          titleText = clean3(pretitle.textContent);
        } else {
          const p = document.createElement("p");
          p.textContent = clean3(pretitle.textContent);
          textNodes.push(p);
        }
      }
      if (titleText) {
        const h3 = document.createElement("h3");
        const wrapLink = item.querySelector("a.cmp-teaser__link[href]") || title && title.querySelector("a[href]");
        if (wrapLink) {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl2(wrapLink.getAttribute("href"), base));
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        textNodes.push(h3);
      }
      descriptionNodes(document, item.querySelector(".cmp-teaser__description"), base).forEach((n) => textNodes.push(n));
      item.querySelectorAll(".cmp-teaser__action-container a[href]").forEach((link) => {
        const label = clean3(link.textContent);
        if (!label) return;
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", absUrl2(link.getAttribute("href"), base));
        a.textContent = label;
        p.appendChild(a);
        textNodes.push(p);
      });
      if (!img && !textNodes.length) return;
      cells.push([
        img ? fieldCell2(document, "media_image", [img]) : "",
        fieldCell2(document, "content_text", textNodes)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-icon-cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon-feature.js
  var BASE_URL3 = "https://www.indiafirstlife.com/";
  function clean4(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl3(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg3(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl3(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function fieldCell3(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function copyInline2(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") return;
        if (n.tagName === "IMG") return;
        if (n.tagName === "A") {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl3(n.getAttribute("href"), base));
          a.textContent = clean4(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U)$/.test(n.tagName)) {
          const el = document.createElement(n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase());
          copyInline2(document, n, el, base);
          if (clean4(el.textContent)) to.appendChild(el);
        } else {
          copyInline2(document, n, to, base);
        }
      }
    });
    return to;
  }
  function descriptionNodes2(document, desc, base) {
    const out = [];
    if (!desc) return out;
    Array.from(desc.children).forEach((child) => {
      if (child.tagName === "UL" || child.tagName === "OL") {
        const list = document.createElement(child.tagName.toLowerCase());
        Array.from(child.children).filter((li) => li.tagName === "LI").forEach((li) => {
          const item = copyInline2(document, li, document.createElement("li"), base);
          if (clean4(item.textContent)) list.appendChild(item);
        });
        if (list.children.length) out.push(list);
      } else if (clean4(child.textContent)) {
        const p = copyInline2(document, child, document.createElement(/^H[1-6]$/.test(child.tagName) ? child.tagName.toLowerCase() : "p"), base);
        out.push(p);
      }
    });
    if (!out.length && clean4(desc.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean4(desc.textContent);
      out.push(p);
    }
    return out;
  }
  function parse4(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL3;
    const teasers = Array.from(element.querySelectorAll(".cmp-teaser")).filter((t) => !t.closest(".slick-cloned"));
    const cells = [];
    teasers.forEach((teaser) => {
      const img = resolveImg3(document, teaser.querySelector(".cmp-teaser__image img, img"), base);
      const text = [];
      const pretitle = teaser.querySelector(".cmp-teaser__pretitle");
      const title = teaser.querySelector(".cmp-teaser__title");
      let titleText = title ? clean4(title.textContent) : "";
      if (pretitle && clean4(pretitle.textContent)) {
        if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
          titleText = clean4(pretitle.textContent);
        } else {
          const p = document.createElement("p");
          p.textContent = clean4(pretitle.textContent);
          text.push(p);
        }
      }
      if (titleText) {
        const h3 = document.createElement("h3");
        const link = teaser.querySelector(".cmp-teaser__title a[href]");
        if (link) {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl3(link.getAttribute("href"), base));
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        text.push(h3);
      }
      descriptionNodes2(document, teaser.querySelector(".cmp-teaser__description"), base).forEach((n) => text.push(n));
      Array.from(teaser.querySelectorAll(".cmp-teaser__action-container a[href], a.cmp-teaser__action-link")).filter((a, i, arr) => arr.indexOf(a) === i && clean4(a.textContent)).forEach((link) => {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", absUrl3(link.getAttribute("href"), base));
        a.textContent = clean4(link.textContent);
        p.appendChild(a);
        text.push(p);
      });
      if (!img && !text.length) return;
      cells.push([
        img ? fieldCell3(document, "image", [img]) : "",
        fieldCell3(document, "text", text)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-icon-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-product.js
  var BASE_URL4 = "https://www.indiafirstlife.com/";
  function clean5(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function absUrl4(url, base) {
    if (!url) return "";
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg4(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl4(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function fieldCell4(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function textP(document, text) {
    const p = document.createElement("p");
    p.textContent = clean5(text);
    return p;
  }
  function linkP(document, link, base, bold) {
    if (!link || !link.getAttribute("href") || !clean5(link.textContent)) return null;
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.setAttribute("href", absUrl4(link.getAttribute("href"), base));
    a.textContent = clean5(link.textContent);
    if (bold) {
      const strong = document.createElement("strong");
      strong.appendChild(a);
      p.appendChild(strong);
    } else {
      p.appendChild(a);
    }
    return p;
  }
  function parse5(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL4;
    let slides = Array.from(element.querySelectorAll(".explore-our-term-plan-cont-main")).filter((s) => !s.classList.contains("slick-cloned"));
    if (!slides.length) slides = Array.from(element.querySelectorAll("article")).map((a) => a.closest(".slick-slide") || a);
    const cells = [];
    slides.forEach((slide) => {
      const img = resolveImg4(document, slide.querySelector(".explore-our-term-plan-container-section1 img, picture img, img"), base);
      const article = slide.querySelector("article") || slide;
      const text = [];
      const eyebrow = slide.querySelector(".explore-our-term-plan-product-text");
      if (eyebrow && clean5(eyebrow.textContent)) text.push(textP(document, eyebrow.textContent));
      const tag = article.querySelector(".cmp-contentfragment__element--dropdownField dd");
      if (tag && clean5(tag.textContent)) text.push(textP(document, tag.textContent));
      const nameEl = article.querySelector(".cmp-contentfragment__element--productName .cmp-contentfragment__element-value") || article.querySelector(".cmp-contentfragment__title");
      if (nameEl && clean5(nameEl.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean5(nameEl.textContent);
        text.push(h3);
      }
      const desc = article.querySelector(".cmp-contentfragment__element--productDescription dd");
      if (desc) {
        const paras = Array.from(desc.querySelectorAll(":scope > p")).filter((p) => clean5(p.textContent));
        if (paras.length) paras.forEach((p) => text.push(textP(document, p.textContent)));
        else if (clean5(desc.textContent)) text.push(textP(document, desc.textContent));
      }
      const benefits = article.querySelector(".cmp-contentfragment__element--productBenefits ul");
      if (benefits) {
        const ul = document.createElement("ul");
        Array.from(benefits.querySelectorAll("li")).forEach((li) => {
          if (!clean5(li.textContent)) return;
          const item = document.createElement("li");
          item.textContent = clean5(li.textContent);
          ul.appendChild(item);
        });
        if (ul.children.length) text.push(ul);
      }
      const calc = article.querySelector(".cmp-contentfragment__element--porductDetailPageUrl a[href], .cmp-contentfragment__element--productDetailPageUrl a[href]");
      const learn = article.querySelector(".cmp-contentfragment__element--productBuyNowUrlAndCtaText a[href]");
      text.push(linkP(document, calc, base, true));
      text.push(linkP(document, learn, base, false));
      cells.push([
        img ? fieldCell4(document, "media_image", [img]) : "",
        fieldCell4(document, "content_text", text)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-product", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-journey.js
  var BASE_URL5 = "https://www.indiafirstlife.com/";
  function clean6(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl5(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg5(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl5(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function fieldCell5(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function copyInline3(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
      } else if (n.nodeType === 1) {
        if (n.tagName === "BR") return;
        if (n.tagName === "IMG") return;
        if (n.tagName === "A") {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl5(n.getAttribute("href"), base));
          a.textContent = clean6(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U)$/.test(n.tagName)) {
          const el = document.createElement(n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase());
          copyInline3(document, n, el, base);
          if (clean6(el.textContent)) to.appendChild(el);
        } else {
          copyInline3(document, n, to, base);
        }
      }
    });
    return to;
  }
  function descriptionNodes3(document, desc, base) {
    const out = [];
    if (!desc) return out;
    Array.from(desc.children).forEach((child) => {
      if (child.tagName === "UL" || child.tagName === "OL") {
        const list = document.createElement(child.tagName.toLowerCase());
        Array.from(child.children).filter((li) => li.tagName === "LI").forEach((li) => {
          const item = copyInline3(document, li, document.createElement("li"), base);
          if (clean6(item.textContent)) list.appendChild(item);
        });
        if (list.children.length) out.push(list);
      } else if (clean6(child.textContent)) {
        const p = copyInline3(document, child, document.createElement(/^H[1-6]$/.test(child.tagName) ? child.tagName.toLowerCase() : "p"), base);
        out.push(p);
      }
    });
    if (!out.length && clean6(desc.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean6(desc.textContent);
      out.push(p);
    }
    return out;
  }
  function parse6(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL5;
    const teasers = Array.from(element.querySelectorAll(".cmp-teaser")).filter((t) => !t.closest(".slick-cloned"));
    const cells = [];
    teasers.forEach((teaser) => {
      const img = resolveImg5(document, teaser.querySelector(".cmp-teaser__image img, img"), base);
      const text = [];
      const pretitle = teaser.querySelector(".cmp-teaser__pretitle");
      const title = teaser.querySelector(".cmp-teaser__title");
      let titleText = title ? clean6(title.textContent) : "";
      if (pretitle && clean6(pretitle.textContent)) {
        if (!titleText && /^H[1-6]$/.test(pretitle.tagName)) {
          titleText = clean6(pretitle.textContent);
        } else {
          const p = document.createElement("p");
          p.textContent = clean6(pretitle.textContent);
          text.push(p);
        }
      }
      if (titleText) {
        const h3 = document.createElement("h3");
        const link = teaser.querySelector(".cmp-teaser__title a[href]");
        if (link) {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl5(link.getAttribute("href"), base));
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        text.push(h3);
      }
      descriptionNodes3(document, teaser.querySelector(".cmp-teaser__description"), base).forEach((n) => text.push(n));
      Array.from(teaser.querySelectorAll(".cmp-teaser__action-container a[href], a.cmp-teaser__action-link")).filter((a, i, arr) => arr.indexOf(a) === i && clean6(a.textContent)).forEach((link) => {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", absUrl5(link.getAttribute("href"), base));
        a.textContent = clean6(link.textContent);
        p.appendChild(a);
        text.push(p);
      });
      if (!img && !text.length) return;
      cells.push([
        img ? fieldCell5(document, "image", [img]) : "",
        fieldCell5(document, "text", text)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-journey", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-promo-box.js
  var BASE_URL6 = "https://www.indiafirstlife.com/";
  function clean7(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl6(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg6(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl6(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function copyInline4(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
      } else if (n.nodeType === 1) {
        if (n.tagName === "IMG" || n.tagName === "PICTURE") return;
        if (n.tagName === "BR") {
          to.appendChild(document.createElement("br"));
        } else if (n.tagName === "A") {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl6(n.getAttribute("href"), base));
          a.textContent = clean7(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
          const tag = n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase();
          const el = document.createElement(tag);
          copyInline4(document, n, el, base);
          if (clean7(el.textContent)) to.appendChild(el);
        } else {
          copyInline4(document, n, to, base);
        }
      }
    });
    return to;
  }
  function parse7(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL6;
    const teaser = element.classList.contains("cmp-teaser") ? element : element.querySelector(".cmp-teaser") || element;
    const img = resolveImg6(document, teaser.querySelector(".cmp-teaser__image img, picture img, img"), base);
    const text = [];
    const pre = teaser.querySelector(".cmp-teaser__pretitle");
    if (pre && clean7(pre.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean7(pre.textContent);
      text.push(p);
    }
    const title = teaser.querySelector(".cmp-teaser__title");
    if (title && clean7(title.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean7(title.textContent);
      text.push(h2);
    }
    const desc = teaser.querySelector(".cmp-teaser__description");
    if (desc) {
      const blocks = Array.from(desc.children).filter((c) => clean7(c.textContent));
      if (blocks.length) {
        blocks.forEach((b) => {
          if (b.tagName === "UL" || b.tagName === "OL") {
            const list = document.createElement(b.tagName.toLowerCase());
            Array.from(b.querySelectorAll(":scope > li")).forEach((li) => list.appendChild(copyInline4(document, li, document.createElement("li"), base)));
            text.push(list);
          } else {
            const p = copyInline4(document, b, document.createElement("p"), base);
            while (p.lastChild && p.lastChild.nodeType === 1 && p.lastChild.tagName === "BR") p.lastChild.remove();
            text.push(p);
          }
        });
      } else if (clean7(desc.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean7(desc.textContent);
        text.push(p);
      }
    }
    const links = Array.from(teaser.querySelectorAll(".cmp-teaser__action-container a[href], a.cmp-teaser__action-link")).filter((a, i, arr) => arr.indexOf(a) === i && clean7(a.textContent));
    links.forEach((link, idx) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", absUrl6(link.getAttribute("href"), base));
      a.textContent = clean7(link.textContent);
      const wrap = document.createElement(idx === 0 ? "strong" : "em");
      wrap.appendChild(a);
      p.appendChild(wrap);
      text.push(p);
    });
    const cells = [[img || "", text.length ? text : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-promo-box", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/table-orange-header.js
  var BASE_URL7 = "https://www.indiafirstlife.com/";
  function clean8(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function absolutize(root, base) {
    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (href && !href.startsWith("#") && !/^(mailto|tel|javascript):/i.test(href)) {
        try {
          a.setAttribute("href", new URL(href, base).href);
        } catch (e) {
        }
      }
    });
  }
  function cellNodes(document, cell) {
    const nodes = [];
    let para2 = null;
    Array.from(cell.childNodes).forEach((node) => {
      const isBlock = node.nodeType === 1 && /^(P|UL|OL|H[1-6]|DIV|BLOCKQUOTE|TABLE)$/.test(node.tagName);
      if (isBlock) {
        para2 = null;
        if (node.tagName === "TABLE") return;
        if (node.tagName === "DIV") {
          if (clean8(node.textContent)) {
            const p = document.createElement("p");
            p.append(...node.childNodes);
            nodes.push(p);
          }
        } else if (clean8(node.textContent)) {
          nodes.push(node);
        }
        return;
      }
      if (node.nodeType === 1 && node.tagName === "IMG") return;
      if (node.nodeType === 3 && !clean8(node.textContent) && !para2) return;
      if (!para2) {
        para2 = document.createElement("p");
        nodes.push(para2);
      }
      para2.appendChild(node);
    });
    return nodes.filter((n) => clean8(n.textContent));
  }
  function fieldCell6(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function parse8(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL7;
    const table = element.tagName === "TABLE" ? element : element.querySelector("table");
    if (!table) return;
    absolutize(table, base);
    table.querySelectorAll("img").forEach((img) => img.remove());
    const rows = Array.from(table.querySelectorAll("tr")).filter((tr) => tr.closest("table") === table);
    const matrix = rows.map((tr) => Array.from(tr.children).filter((c) => c.tagName === "TD" || c.tagName === "TH"));
    const cols = Math.min(4, Math.max(1, ...matrix.map((r) => r.length)));
    const rowModel = cols === 1 ? "table-orange-header-row" : `table-orange-header-col-${cols}`;
    const filterValue = cols === 1 ? "table-orange-header" : `table-orange-header-${cols}-columns`;
    const cells = [[fieldCell6(document, "filter", [document.createTextNode(filterValue)])]];
    matrix.forEach((row) => {
      if (!row.some((c) => clean8(c.textContent))) return;
      const out = [rowModel];
      for (let i = 0; i < cols; i += 1) {
        const sources = i === cols - 1 ? row.slice(i) : [row[i]];
        const nodes = sources.filter(Boolean).flatMap((c) => cellNodes(document, c));
        out.push(fieldCell6(document, `column${i + 1}text`, nodes));
      }
      cells.push(out);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "table-orange-header", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-faq-accordion.js
  var BASE_URL8 = "https://www.indiafirstlife.com/";
  function fieldCell7(document, field, nodes) {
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
  function absUrl7(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function copyInline5(document, from, to, base) {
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
        copyInline5(document, n, to, base);
        first = false;
        return;
      }
      let el;
      if (tag === "A") {
        el = document.createElement("a");
        el.setAttribute("href", absUrl7(n.getAttribute("href"), base));
      } else if (tag === "B" || tag === "STRONG") el = document.createElement("strong");
      else if (tag === "I" || tag === "EM") el = document.createElement("em");
      else if (/^(SUP|SUB|U)$/.test(tag)) el = document.createElement(tag.toLowerCase());
      if (!el) {
        copyInline5(document, n, to, base);
        first = false;
        return;
      }
      copyInline5(document, n, el, base);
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
      const item = copyInline5(document, li, document.createElement("li"), base);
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
        const inline = copyInline5(document, cell, document.createElement("span"), base);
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
  function parse9(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL8;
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
            answer.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", absUrl7(a.getAttribute("href"), base)));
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
        label ? fieldCell7(document, "title", [document.createTextNode(label)]) : "",
        fieldCell7(document, "content_richtext", content)
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-faq-accordion", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-highlights.js
  var BASE_URL9 = "https://www.indiafirstlife.com/";
  function clean10(text) {
    return (text || "").replace(/[\s ]+/g, " ").trim();
  }
  function absUrl8(url, base) {
    if (!url) return "";
    if (/^(#|mailto:|tel:|javascript:)/i.test(url)) return url;
    try {
      return new URL(url, base).href;
    } catch (e) {
      return url;
    }
  }
  function resolveImg7(document, img, base) {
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
    out.setAttribute("src", src.startsWith("./") ? src : absUrl8(src, base));
    out.setAttribute("alt", img.getAttribute("alt") || "");
    return out;
  }
  function copyInline6(document, from, to, base) {
    Array.from(from.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        to.appendChild(document.createTextNode(n.textContent.replace(/ /g, " ")));
      } else if (n.nodeType === 1) {
        if (n.tagName === "IMG" || n.tagName === "PICTURE" || n.tagName === "BR") return;
        if (n.tagName === "A") {
          const a = document.createElement("a");
          a.setAttribute("href", absUrl8(n.getAttribute("href"), base));
          a.textContent = clean10(n.textContent);
          if (a.textContent) to.appendChild(a);
        } else if (/^(B|STRONG|EM|I|U|SUP|SUB)$/.test(n.tagName)) {
          const tag = n.tagName === "B" ? "strong" : n.tagName === "I" ? "em" : n.tagName.toLowerCase();
          const el = document.createElement(tag);
          copyInline6(document, n, el, base);
          if (clean10(el.textContent)) to.appendChild(el);
        } else {
          copyInline6(document, n, to, base);
        }
      }
    });
    return to;
  }
  function parse10(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL9;
    const teaser = element.querySelector(".cmp-teaser") || element;
    const left = [];
    const pre = teaser.querySelector(".cmp-teaser__content .cmp-teaser__pretitle");
    const title = teaser.querySelector(".cmp-teaser__content .cmp-teaser__title");
    const desc = teaser.querySelector(".cmp-teaser__content .cmp-teaser__description");
    if (pre && clean10(pre.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean10(pre.textContent);
      left.push(h2);
    }
    [title, desc].forEach((el) => {
      if (!el || !clean10(el.textContent)) return;
      const paras = Array.from(el.querySelectorAll("p")).filter((p) => clean10(p.textContent));
      (paras.length ? paras : [el]).forEach((p) => left.push(copyInline6(document, p, document.createElement("p"), base)));
    });
    const right = [];
    const rte = teaser.querySelector(".picture-rte");
    if (rte) {
      const ul = document.createElement("ul");
      const items = Array.from(rte.querySelectorAll("li"));
      const sources = items.length ? items : Array.from(rte.querySelectorAll("p")).filter((p) => clean10(p.textContent));
      sources.forEach((s) => {
        const li = copyInline6(document, s, document.createElement("li"), base);
        if (clean10(li.textContent)) ul.appendChild(li);
      });
      if (ul.children.length) right.push(ul);
    }
    const img = resolveImg7(document, teaser.querySelector(".cmp-teaser__image img, picture img"), base);
    if (img) {
      const p = document.createElement("p");
      p.appendChild(img);
      right.push(p);
    }
    const cells = [[left.length ? left : "", right.length ? right : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-highlights", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-testimonial.js
  var BASE_URL10 = "https://www.indiafirstlife.com/";
  function resolveImg8(img, base) {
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
  function fieldCell8(document, field, nodes) {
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
  function para(document, el, bold) {
    if (!el || !clean11(el.textContent)) return [];
    const sources = el.tagName === "P" ? [el] : Array.from(el.querySelectorAll(":scope > p"));
    const list = sources.length ? sources : [el];
    return list.filter((s) => clean11(s.textContent)).map((s) => {
      const p = document.createElement("p");
      if (bold) {
        const strong = document.createElement("strong");
        strong.textContent = clean11(s.textContent);
        p.appendChild(strong);
      } else {
        p.textContent = clean11(s.textContent);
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
      cells.push(["", fieldCell8(document, "content_text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    const out = [];
    const heading = element.querySelector(".customerReviews-title");
    if (heading && clean11(heading.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean11(heading.textContent);
      out.push(h2);
    }
    out.push(block);
    element.replaceWith(...out);
  }
  function parse11(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL10;
    if (!element.querySelector(".realstories-main-container") && element.querySelector(".card")) {
      parseReviewCards(element, document);
      return;
    }
    const slides = Array.from(element.querySelectorAll(".realstories-main-container")).filter((s) => !s.closest(".slick-cloned") && !s.classList.contains("slick-cloned"));
    const cells = [];
    slides.forEach((slide) => {
      const img = resolveImg8(slide.querySelector(".cutomer-img"), base);
      const textNodes = [
        ...para(document, slide.querySelector(".reallife-title"), false),
        ...para(document, slide.querySelector(".realife-pretitle"), true),
        ...para(document, slide.querySelector(".reallife-description"), false),
        ...para(document, slide.querySelector(".customer-name"), true),
        ...para(document, slide.querySelector(".customer-profession"), false)
      ];
      cells.push([fieldCell8(document, "media_image", [img]), fieldCell8(document, "content_text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-pill-cards.js
  var BASE_URL11 = "https://www.indiafirstlife.com/";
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
  function clean12(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function textP2(document, text) {
    const p = document.createElement("p");
    p.textContent = clean12(text);
    return p;
  }
  function parse12(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL11;
    const labels = Array.from(element.querySelectorAll(".kldc-type .d-tabs, .d-tabs")).filter((l, i, arr) => arr.indexOf(l) === i);
    const panels = Array.from(element.querySelectorAll(".kldc-body"));
    const count = Math.max(labels.length, panels.length);
    const cells = [];
    for (let idx = 0; idx < count; idx += 1) {
      const label = labels[idx] ? clean12(labels[idx].textContent) : `Tab ${idx + 1}`;
      const panel = panels[idx];
      if (!panel) continue;
      Array.from(panel.querySelectorAll(".kldc-card")).forEach((card) => {
        const link = card.querySelector("a");
        const head = card.querySelector(".kldc-card-head");
        const href = link && link.getAttribute("href") || head && head.getAttribute("data-video-link") || "";
        const img = resolveImg9(card.querySelector(".kldc-card-head img"), base);
        const text = [];
        const tags = Array.from(card.querySelectorAll(".kldc-tagging .chip-text")).map((t) => clean12(t.textContent)).filter(Boolean);
        if (tags.length) text.push(textP2(document, tags.join(", ")));
        const title = card.querySelector(".kldc-card-title");
        if (title && clean12(title.textContent)) {
          const p = document.createElement("p");
          if (href) {
            const a = document.createElement("a");
            a.setAttribute("href", href);
            a.textContent = clean12(title.textContent);
            p.appendChild(a);
          } else {
            p.textContent = clean12(title.textContent);
          }
          text.push(p);
        }
        const views = card.querySelector(".views");
        if (views && clean12(views.textContent)) text.push(textP2(document, views.textContent));
        cells.push([
          fieldCell9(document, "tab", [document.createTextNode(label)]),
          img ? fieldCell9(document, "image", [img]) : "",
          fieldCell9(document, "text", text)
        ]);
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-pill-cards", cells });
    const out = [];
    const heading = element.querySelector(".kldc-title");
    if (heading && clean12(heading.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean12(heading.textContent);
      out.push(h2);
    }
    out.push(block);
    const viewAll = element.querySelector("a.adv-click");
    if (viewAll && viewAll.getAttribute("href")) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", viewAll.getAttribute("href"));
      a.textContent = clean12(viewAll.textContent) || "View All";
      p.appendChild(a);
      out.push(p);
    }
    element.replaceWith(...out);
  }

  // tools/importer/parsers/cards-pill-links.js
  function fieldCell10(document, field, nodes) {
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
  function parse13(element, { document }) {
    let links = Array.from(element.querySelectorAll(".fs-links a.cmp-button"));
    if (!links.length) links = Array.from(element.querySelectorAll("a[href]"));
    const cells = [];
    links.forEach((link) => {
      const labelEl = link.querySelector(".cmp-button__text");
      const label = clean13(labelEl ? labelEl.textContent : link.textContent);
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
      cells.push(["", fieldCell10(document, "text", [p])]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-pill-links", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-contact.js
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
  function clean14(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function textP3(document, text) {
    if (!clean14(text)) return null;
    const p = document.createElement("p");
    p.textContent = clean14(text);
    return p;
  }
  function valueP(document, el) {
    if (!el || !clean14(el.textContent)) return null;
    const href = el.tagName === "A" ? el.getAttribute("href") : "";
    if (!href) return textP3(document, el.textContent);
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.setAttribute("href", href);
    a.textContent = clean14(el.textContent);
    p.appendChild(a);
    return p;
  }
  function parse14(element, { document, params }) {
    const base = params && params.originalURL || BASE_URL12;
    const cells = [];
    const conCards = Array.from(element.querySelectorAll(".conCard, .teaser")).filter((c, i, arr) => !arr.some((o) => o !== c && o.contains(c)));
    if (conCards.length) {
      conCards.forEach((card) => {
        const img = resolveImg10(card.querySelector(".cmp-teaser__image img"), base);
        const desc = card.querySelector(".cmp-teaser__description");
        const labelNodes = [];
        if (desc) {
          const paras = Array.from(desc.querySelectorAll(":scope > p"));
          if (paras.length) paras.forEach((p) => labelNodes.push(textP3(document, p.textContent)));
          else labelNodes.push(textP3(document, desc.textContent));
        }
        const valueEl = card.querySelector(".cmp-teaser__title-link") || card.querySelector(".cmp-teaser__title");
        const textNodes = [...labelNodes, valueP(document, valueEl)];
        cells.push([fieldCell11(document, "image", [img]), fieldCell11(document, "text", textNodes)]);
      });
    } else {
      const items = Array.from(element.querySelectorAll(".icon-container")).map((icon) => icon.parentElement).filter((item, i, arr) => item && arr.indexOf(item) === i);
      items.forEach((item) => {
        const img = resolveImg10(item.querySelector(".icon-container img, img"), base);
        const label = item.querySelector(".buy-online-txt");
        const value = item.querySelector(".buy-number-txt");
        const textNodes = [label ? textP3(document, label.textContent) : null, valueP(document, value)];
        cells.push([fieldCell11(document, "image", [img]), fieldCell11(document, "text", textNodes)]);
      });
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-contact", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/form-newsletter.js
  function fieldCell12(document, field, nodes) {
    const list = nodes.filter(Boolean);
    if (!list.length) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    list.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function clean15(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse15(element, { document }) {
    const container = element.querySelector(".newsletter-main-container") || element;
    const textNodes = [];
    const titleWrap = container.querySelector(".newsletter-title");
    if (titleWrap) {
      const heading = titleWrap.querySelector("h1, h2, h3, h4, h5, h6");
      if (heading && clean15(heading.textContent)) {
        const h2 = document.createElement("h2");
        h2.textContent = clean15(heading.textContent);
        textNodes.push(h2);
      } else if (clean15(titleWrap.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean15(titleWrap.textContent);
        textNodes.push(p);
      }
    }
    const input = container.querySelector('input.newsletter-email, input[type="email"], input');
    const placeholder = clean15(input && input.getAttribute("placeholder")) || "Enter email ID";
    const button = container.querySelector(".newsletter-submit-button, button");
    const buttonLabel = clean15(button && button.textContent) || "Subscribe";
    const form = container.querySelector("form");
    const action = form ? clean15(form.getAttribute("action")) : "";
    let actionCell = "";
    if (action) {
      const a = document.createElement("a");
      a.setAttribute("href", action);
      a.textContent = action;
      actionCell = fieldCell12(document, "action", [a]);
    }
    const cells = [
      [fieldCell12(document, "text", textNodes)],
      [fieldCell12(document, "placeholder", [document.createTextNode(placeholder)])],
      [fieldCell12(document, "buttonLabel", [document.createTextNode(buttonLabel)])],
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

  // tools/importer/import-term-insurance-plans.js
  var CONTENT_PREFIX2 = "/indiafirstlife";
  var PAGE_TEMPLATE = {
    "name": "term-insurance-plans",
    "urls": [
      "https://www.indiafirstlife.com/term-insurance-plans"
    ],
    "description": "IndiaFirst Life term insurance product/category page: intro + quote form hero, anchor nav, long-form guide sections with orange-header tables, icon-card sliders, product slider, journey cards, promo boxes, FAQs, calculators, reviews, knowledge center, pill links, contact cards, newsletter",
    "blocks": [
      {
        "name": "form-lead-capture",
        "instances": [
          ".category-page-form .category-form-wrapper",
          ".banner-form-container .get-back-tab"
        ]
      },
      {
        "name": "columns-media",
        "instances": [
          ".features-term-insu-container-revamp .features-term-insu-container",
          ".term-plan-work .teaser",
          ".new-insurance-plan-section .teaser",
          ".left_right_section:has(.right_container-disclaimer)"
        ]
      },
      {
        "name": "carousel-icon-cards",
        "instances": [
          ".banner-cards-carousel",
          ".calci-card-section__wrapper:not(:has(> #container-82c21637f3))",
          "#benefits .how-to-buy-main"
        ]
      },
      {
        "name": "cards-icon-feature",
        "instances": [
          ".how-to-buyspacing .how-to-buy-main",
          ".calci-card-section__wrapper:has(> #container-82c21637f3)",
          ".cards-with-direction-cont",
          ".how-to-buybg-light .how-to-buy-main"
        ]
      },
      {
        "name": "carousel-product",
        "instances": [
          ".explore-our-term-plan-container .term-plan-main"
        ]
      },
      {
        "name": "cards-journey",
        "instances": [
          ".visualize-your-plan-container .visualize-your-plan-tabs"
        ]
      },
      {
        "name": "columns-promo-box",
        "instances": [
          ".calculate-premium-with-bg .teaser",
          ".talk-to-advisory .teaser"
        ]
      },
      {
        "name": "table-orange-header",
        "instances": [
          ".document_table table"
        ]
      },
      {
        "name": "tabs-faq-accordion",
        "instances": [
          ".faq-component .tabs.panelcontainer"
        ]
      },
      {
        "name": "columns-highlights",
        "instances": [
          ".benefit-light-orange-container .teaser-with-picture-tag"
        ]
      },
      {
        "name": "carousel-testimonial",
        "instances": [
          ".cmp-experiencefragment--customer-reviews .customerReviews"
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
        "name": "cards-contact",
        "instances": [
          ".cmp-experiencefragment--contact-details-cards .layoutCont"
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
        "name": "Hero: term insurance intro + quote form",
        "selector": [
          ".box-container:has(> .cmp-container #overview)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div:has(h1)"
        ],
        "style": "split",
        "blocks": [
          "form-lead-capture"
        ],
        "defaultContent": [
          ".term-insurance-banner-left .radiance-smart-invest-plan-teser"
        ]
      },
      {
        "id": "section-2",
        "name": "In-page anchor navigation",
        "selector": [
          ".learn-over-view-filter-cont",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.learn-over-view-filter-cont"
        ],
        "style": "anchor-nav",
        "blocks": [],
        "defaultContent": [
          ".learn-over-view-filter-cont .learno-filter-main-container"
        ]
      },
      {
        "id": "section-3",
        "name": "What is Term Insurance? (peach band)",
        "selector": [
          ".features-term-insu-container-revamp",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.features-term-insu-container"
        ],
        "style": "peach",
        "blocks": [
          "columns-media",
          "carousel-icon-cards"
        ],
        "defaultContent": []
      },
      {
        "id": "section-4",
        "name": "What are the Benefits of Term Insurance?",
        "selector": [
          ".cards-describing-points:has(> #features)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.cards-describing-points"
        ],
        "style": null,
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#features .features-title-fullwidth"
        ]
      },
      {
        "id": "section-5",
        "name": "Protect Their Tomorrow - call-back form",
        "selector": [
          ".box-container.left_right_section:has(.right_container)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.left_right_section"
        ],
        "style": "split-heading",
        "blocks": [
          "form-lead-capture"
        ],
        "defaultContent": [
          ".box-container.left_right_section:has(.right_container) .left_container",
          ".box-container.left_right_section .right_container"
        ]
      },
      {
        "id": "section-6",
        "name": "Explore IndiaFirst Term Insurance Plans",
        "selector": [
          ".explore-our-term-plan-container",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.explore-our-term-plan-container.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "peach",
        "blocks": [
          "carousel-product"
        ],
        "defaultContent": [
          ".explore-our-term-plan-teaser-text"
        ]
      },
      {
        "id": "section-7",
        "name": "Why Should You Buy Term Insurance?",
        "selector": [
          ".cards-describing-points:has(> #things)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.pdtb-32-mb-16.cards-describing-points.calci-card-section-bg.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3)"
        ],
        "style": "light-grey",
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#things .features-term-insu-container"
        ]
      },
      {
        "id": "section-8",
        "name": "How Does A Term Plan Work?",
        "selector": [
          ".term-plan-work",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.term-plan-work.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": null,
        "blocks": [
          "columns-media"
        ],
        "defaultContent": [
          "#explore > .text"
        ]
      },
      {
        "id": "section-9",
        "name": "Illustration: Ronith's story",
        "selector": [
          ".visualize-your-plan-container",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.visualize-your-plan-container.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": null,
        "blocks": [
          "cards-journey"
        ],
        "defaultContent": [
          ".visualize-your-plan-text"
        ]
      },
      {
        "id": "section-10",
        "name": "Explore IndiaFirst Life Super Protection Plan (promo box)",
        "selector": [
          "div.container.responsivegrid:has(> #container-9ad5e35d05)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.calculate-premium-with-bg.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "light-blue",
        "blocks": [
          "columns-promo-box"
        ],
        "defaultContent": []
      },
      {
        "id": "section-11",
        "name": "What are the Types of Term Insurance Plans?",
        "selector": [
          "div.container.responsivegrid:has(> #howbuy #container-d2e8a533dd)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(8)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #howbuy #container-d2e8a533dd) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-12",
        "name": "Payout Options in Term Life Insurance",
        "selector": [
          "div.container.responsivegrid:has(> #howbuy #container-5cf9eda4b7)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(10)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #howbuy #container-5cf9eda4b7) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-13",
        "name": "What is a Term Insurance Rider?",
        "selector": [
          "div.container.responsivegrid:has(> #container-464755633f)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(11)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-464755633f > .title",
          "#container-464755633f > .teaser"
        ]
      },
      {
        "id": "section-14",
        "name": "Common Types Of Term Insurance Riders",
        "selector": [
          "div.container.responsivegrid:has(> #container-8ce3c8cf7f)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(12)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-8ce3c8cf7f > .title",
          "#container-8ce3c8cf7f > .teaser"
        ]
      },
      {
        "id": "section-15",
        "name": "Inclusions & Exclusions of Term Insurance",
        "selector": [
          "div.container.responsivegrid:has(> #howbuy #container-cbc87adbd0)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(13)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #howbuy #container-cbc87adbd0) > .cmp-container > .box-container:not(.document_table_container)",
          "div.container.responsivegrid:has(> #howbuy #container-cbc87adbd0) .document_table h3"
        ]
      },
      {
        "id": "section-16",
        "name": "Who should buy a Term Insurance Plan?",
        "selector": [
          ".cards-describing-points:has(> #whobuy)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.pdtb-32-mb-16.cards-describing-points.calci-card-section-bg.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(14)"
        ],
        "style": "light-grey",
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#whobuy .features-term-insu-container"
        ]
      },
      {
        "id": "section-17",
        "name": "Important Life Stages to Buy Term Life Insurance",
        "selector": [
          "div.container.responsivegrid:has(> #container-08734ea5cb)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(15)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-08734ea5cb > .title",
          "#container-08734ea5cb > .teaser"
        ]
      },
      {
        "id": "section-18",
        "name": "When Should I Buy a Term Insurance Plan?",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-85d39705ec)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(16)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-85d39705ec) > .cmp-container > .box-container:not(.document_table_container)",
          "div.container.responsivegrid:has(> #glossary #container-85d39705ec) .document_table table ~ p"
        ]
      },
      {
        "id": "section-19",
        "name": "How to Buy the Best Term Insurance Plan in India?",
        "selector": [
          ".how-to-buybg:has(> #benefits)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.pdtb-40-mb-24.key-features-main.how-to-buybg.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(17)"
        ],
        "style": "dark-peach",
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#benefits > .box-container > .cmp-container > .title",
          "#benefits > .box-container > .cmp-container > .text"
        ]
      },
      {
        "id": "section-20",
        "name": "What are Documents Required for Term Insurance?",
        "selector": [
          "div.container.responsivegrid:has(> #pensionvsppf)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(18)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #pensionvsppf) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-21",
        "name": "KYC Documents Required for Term Insurance",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-50b620de86)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(20)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-50b620de86) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-22",
        "name": "Common Mistakes to Avoid",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-b7a2827137)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(21)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-b7a2827137) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-23",
        "name": "Calculate Your Term Insurance Premiums Now (promo box)",
        "selector": [
          ".calculate-premium-with-bg:has(> #advisor)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.calculate-premium-with-bg.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "light-blue",
        "blocks": [
          "columns-promo-box"
        ],
        "defaultContent": []
      },
      {
        "id": "section-24",
        "name": "How Can I Determine the Right Term Insurance Cover Amount?",
        "selector": [
          ".how-to-buyspacing",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.how-to-buyspacing.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "dark-peach",
        "blocks": [
          "cards-icon-feature"
        ],
        "defaultContent": [
          "#steps .box-container > .cmp-container > .title",
          "#steps .box-container > .cmp-container > .text"
        ]
      },
      {
        "id": "section-25",
        "name": "Which Factors Affect Term Insurance Premiums?",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-f30fa490fa)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(24)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-f30fa490fa) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-26",
        "name": "Tips to lower premiums",
        "selector": [
          "div.container.responsivegrid:has(> #container-ac3ed3faca)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(25)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-ac3ed3faca > .text"
        ]
      },
      {
        "id": "section-27",
        "name": "What Are the Term Insurance Eligibility Criteria?",
        "selector": [
          ".cards-describing-points:has(> #types)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.pdtb-32-mb-16.cards-describing-points.calci-card-section-bg.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(26)"
        ],
        "style": "light-grey",
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#types .features-term-insu-container",
          "#types .calci-card-section > .cmp-container > .text"
        ]
      },
      {
        "id": "section-28",
        "name": "How to Choose the Best Term Insurance Plan in India?",
        "selector": [
          "div.container.responsivegrid:has(> #benefits #container-6bd4f35612)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.cards-describing-points.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(27)"
        ],
        "style": null,
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#container-6496972ecf > .title",
          "#container-6496972ecf > .text"
        ]
      },
      {
        "id": "section-29",
        "name": "Choose the Best Term Insurance Plan as per Your Needs",
        "selector": [
          "div.container.responsivegrid:has(> #benefits #container-68c3b9b032)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.cards-describing-points.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(28)"
        ],
        "style": null,
        "blocks": [
          "cards-icon-feature"
        ],
        "defaultContent": [
          "#container-d8cb905bb7 > .title"
        ]
      },
      {
        "id": "section-30",
        "name": "Factors to Consider Before Buying a Term Insurance Plan",
        "selector": [
          "div.container.responsivegrid:has(> #benefits #container-a5d9d06da5)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.cards-describing-points.jsBannerSlider.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(29)"
        ],
        "style": null,
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          "#container-fd2155edf3 > .title",
          "#container-fd2155edf3 > .text"
        ]
      },
      {
        "id": "section-31",
        "name": "How To Choose the Right Duration",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-2b287897f4)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(30)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-2b287897f4) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-32",
        "name": "Tips for choosing duration",
        "selector": [
          "div.container.responsivegrid:has(> #container-e40bd4a9ff)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(31)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-e40bd4a9ff > .teaser"
        ]
      },
      {
        "id": "section-33",
        "name": "Claim Settlement Process",
        "selector": [
          "div.container.responsivegrid:has(> #claims)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(32)"
        ],
        "style": "peach",
        "blocks": [
          "cards-icon-feature"
        ],
        "defaultContent": [
          "#claims .box-container > .cmp-container > .title",
          "#claims .box-container > .cmp-container > .text"
        ]
      },
      {
        "id": "section-34",
        "name": "Documents Required To Process A Term Insurance Claim",
        "selector": [
          ".new-insurance-plan-section",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.new-insurance-plan-section.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": null,
        "blocks": [
          "columns-media"
        ],
        "defaultContent": [
          ".new-insurance-plan-section .cards-main-title"
        ]
      },
      {
        "id": "section-35",
        "name": "Additional Documents (depending on how the death occurred)",
        "selector": [
          ".how-to-buybg-light",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.pdtb-40-mb-24.key-features-main.how-to-buybg.how-to-buybg-light.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "peach",
        "blocks": [
          "cards-icon-feature"
        ],
        "defaultContent": [
          ".how-to-buybg-light .box-container > .cmp-container > .title",
          ".how-to-buybg-light .box-container > .cmp-container > .text"
        ]
      },
      {
        "id": "section-36",
        "name": "How to Avoid Claim Rejection?",
        "selector": [
          "div.container.responsivegrid:has(> #container-af4cff1950)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(35)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-af4cff1950 > .title",
          "#container-af4cff1950 > .teaser"
        ]
      },
      {
        "id": "section-37",
        "name": "How Long Does It Take for the Claim Approval?",
        "selector": [
          "div.container.responsivegrid:has(> #container-f82d9717f7)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(36)"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "#container-f82d9717f7 > .title",
          "#container-f82d9717f7 > .text"
        ]
      },
      {
        "id": "section-38",
        "name": "Compare IndiaFirst Life Term Insurance Plans",
        "selector": [
          "div.container.responsivegrid:has(> #whychoose #container-6d176482a0)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(37)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #whychoose #container-6d176482a0) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-39",
        "name": "Explain Term Insurance Terminology",
        "selector": [
          "div.container.responsivegrid:has(> #glossary #container-247323a496)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(38)"
        ],
        "style": "light-blue",
        "blocks": [
          "table-orange-header"
        ],
        "defaultContent": [
          "div.container.responsivegrid:has(> #glossary #container-247323a496) > .cmp-container > .box-container:not(.document_table_container)"
        ]
      },
      {
        "id": "section-40",
        "name": "Frequently Asked Questions",
        "selector": [
          ".faq-component",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.extended-container.container.responsivegrid.box-container.pdtb-56-mb-32.faq-component.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": null,
        "blocks": [
          "tabs-faq-accordion"
        ],
        "defaultContent": [
          ".faq-component > .cmp-container > .teaser"
        ]
      },
      {
        "id": "section-41",
        "name": "Talk to an Advisor (promo box)",
        "selector": [
          ".talk-to-advisory",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.talk-to-advisory.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "light-blue",
        "blocks": [
          "columns-promo-box"
        ],
        "defaultContent": []
      },
      {
        "id": "section-42",
        "name": "Build your financial future with our calculator",
        "selector": [
          "div.container.responsivegrid:has(> #container-4c77a5e4d3)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(41)"
        ],
        "style": null,
        "blocks": [
          "carousel-icon-cards"
        ],
        "defaultContent": [
          ".cmp-experiencefragment--future-with-our-calculators .calci-card-section > .cmp-container > .title"
        ]
      },
      {
        "id": "section-43",
        "name": "Why Choose IndiaFirst Life?",
        "selector": [
          ".benefit-light-orange-container",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-40-mb-24.faq-without-tabs-conatiner.benefit-light-orange-container.aem-GridColumn.aem-GridColumn--default--12"
        ],
        "style": "peach",
        "blocks": [
          "columns-highlights"
        ],
        "defaultContent": []
      },
      {
        "id": "section-44",
        "name": "Customer Reviews",
        "selector": [
          "div.container.responsivegrid:has(> #testimonials)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(43)"
        ],
        "style": null,
        "blocks": [
          "carousel-testimonial"
        ],
        "defaultContent": [
          ".customerReviews .customerReviews-title"
        ]
      },
      {
        "id": "section-45",
        "name": "Learn More About Term Insurance",
        "selector": [
          "div.container.responsivegrid:has(> #container-df8693017c)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(44)"
        ],
        "style": null,
        "blocks": [
          "tabs-pill-cards"
        ],
        "defaultContent": [
          ".knowledgecenter .kldc-title",
          ".knowledgecenter .adp-view"
        ]
      },
      {
        "id": "section-46",
        "name": "Choose the Best Term Insurance Plans as per Age, Salary and Policy Term",
        "selector": [
          ".frequently-searched-main",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.frequently-searched-main.aem-GridColumn.aem-GridColumn--default--12"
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
        "id": "section-47",
        "name": "Disclaimer",
        "selector": [
          "div.container.responsivegrid:has(> #container-aea5661428)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(46)"
        ],
        "style": null,
        "blocks": [
          "columns-media"
        ],
        "defaultContent": []
      },
      {
        "id": "section-48",
        "name": "Contact cards",
        "selector": [
          "div.container.responsivegrid:has(> #container-65ef0d1862)",
          "body > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(3) > div.cmp-container > div.container.responsivegrid.box-container.pdtb-32-mb-16.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(47)"
        ],
        "style": null,
        "blocks": [
          "cards-contact"
        ],
        "defaultContent": []
      },
      {
        "id": "section-49",
        "name": "Newsletter subscription",
        "selector": [
          ".cmp-experiencefragment--subscribe-our-newsletter",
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
    "form-lead-capture": parse,
    "columns-media": parse2,
    "carousel-icon-cards": parse3,
    "cards-icon-feature": parse4,
    "carousel-product": parse5,
    "cards-journey": parse6,
    "columns-promo-box": parse7,
    "table-orange-header": parse8,
    "tabs-faq-accordion": parse9,
    "columns-highlights": parse10,
    "carousel-testimonial": parse11,
    "tabs-pill-cards": parse12,
    "cards-pill-links": parse13,
    "cards-contact": parse14,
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
  var import_term_insurance_plans_default = {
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
  return __toCommonJS(import_term_insurance_plans_exports);
})();
