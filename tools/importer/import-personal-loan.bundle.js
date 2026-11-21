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

  // tools/importer/import-personal-loan.js
  var import_personal_loan_exports = {};
  __export(import_personal_loan_exports, {
    default: () => import_personal_loan_default
  });

  // tools/importer/parsers/hero-emi-calculator.js
  var ORIGIN = "https://www.tatacapital.com";
  function abs(url) {
    if (!url) return "";
    const u = url.trim().split(/\s+/)[0];
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN}${u}`;
    return u;
  }
  function hint(frag, name, document) {
    frag.appendChild(document.createComment(` field:${name} `));
  }
  function parse(element, { document }) {
    const cells = [];
    const picture = element.querySelector("picture.banner-clip-img, picture");
    let imgSrc = "";
    if (picture) {
      const desktop = picture.querySelector('source[media*="1200"]') || picture.querySelector("source[srcset]");
      if (desktop) imgSrc = abs(desktop.getAttribute("srcset"));
      if (!imgSrc) {
        const pimg = picture.querySelector("img");
        if (pimg) imgSrc = abs(pimg.getAttribute("src"));
      }
    }
    if (imgSrc) {
      const img = document.createElement("img");
      img.src = imgSrc;
      img.alt = "";
      const frag = document.createDocumentFragment();
      hint(frag, "image", document);
      frag.appendChild(img);
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const mobile = picture && picture.querySelector('source[media*="767"], source[media*="768"]');
    const mobileSrc = mobile ? abs(mobile.getAttribute("srcset")) : "";
    if (mobileSrc && mobileSrc !== imgSrc) {
      const img = document.createElement("img");
      img.src = mobileSrc;
      img.alt = "";
      const frag = document.createDocumentFragment();
      hint(frag, "mobileImage", document);
      frag.appendChild(img);
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const textFrag = document.createDocumentFragment();
    hint(textFrag, "text", document);
    const h1 = element.querySelector(".calc-banner-text h1, h1");
    if (h1) {
      const h = document.createElement("h1");
      h1.childNodes.forEach((n) => {
        if ((n.nodeName === "STRONG" || n.nodeName === "B") && n.textContent.trim()) {
          const s = document.createElement("b");
          s.textContent = n.textContent.replace(/\s+/g, " ").trim();
          h.append(" ", s);
        } else if (n.nodeType === 3 || n.nodeType === 1) {
          h.append(n.textContent.replace(/\s+/g, " "));
        }
      });
      h.innerHTML = h.innerHTML.replace(/\s+/g, " ").trim();
      textFrag.appendChild(h);
    }
    const list = element.querySelector(".calc-banner-text ul");
    if (list) {
      const ul = document.createElement("ul");
      [...list.querySelectorAll(":scope > li")].forEach((li) => {
        const t = li.textContent.replace(/\s+/g, " ").trim();
        if (!t) return;
        const nli = document.createElement("li");
        nli.textContent = t;
        ul.appendChild(nli);
      });
      if (ul.children.length) textFrag.appendChild(ul);
    }
    const rating = element.querySelector("a.banner-rating-review");
    if (rating) {
      const label = [...rating.querySelectorAll(".rating-texts")].map((s) => s.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).join(" ").replace(/\(\s+/g, "(");
      if (label) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = rating.getAttribute("href");
        a.textContent = label;
        p.appendChild(a);
        textFrag.appendChild(p);
      }
    }
    cells.push([textFrag]);
    const calcFrag = document.createDocumentFragment();
    hint(calcFrag, "calculator", document);
    const calcWrap = element.querySelector(".banner-calc-wrap");
    const calcTitle = calcWrap && calcWrap.querySelector(".semibold");
    if (calcTitle && calcTitle.textContent.trim()) {
      const h2 = document.createElement("h2");
      h2.textContent = calcTitle.textContent.replace(/\s+/g, " ").trim();
      calcFrag.appendChild(h2);
    }
    const cta = (calcWrap || element).querySelector("a.btn-blue");
    if (cta) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      a.textContent = cta.textContent.replace(/\s+/g, " ").trim();
      p.appendChild(a);
      calcFrag.appendChild(p);
    }
    cells.push([calcFrag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-emi-calculator", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/fragment-subnav.js
  var FRAGMENT_ROOT = "/tatacapital/fragments";
  function productSlug(element) {
    const first = element.querySelector("ul.overviews-link > li > a[href], nav.overviews-tab a[href]");
    if (first) {
      try {
        const { pathname } = new URL(first.getAttribute("href"), "https://www.tatacapital.com/");
        const slug = pathname.replace(/\.html?$/i, "").split("/").filter(Boolean)[0];
        if (slug) return slug;
      } catch (e) {
      }
    }
    return "personal-loan";
  }
  function parse2(element, { document }) {
    const cells = [];
    const href = `${FRAGMENT_ROOT}/${productSlug(element)}-subnav`;
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(" field:reference "));
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    frag.appendChild(a);
    cells.push([frag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "fragment-subnav", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-stats.js
  function clean(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function parse3(element, { document }) {
    const items = [...element.querySelectorAll("li.blue-card-items")];
    const row = items.map((item) => {
      const cell = [];
      item.querySelectorAll("p").forEach((p) => {
        const link = p.querySelector("a[href]");
        const np = document.createElement("p");
        if (link) {
          const a = document.createElement("a");
          a.href = link.getAttribute("href");
          a.textContent = clean(link.textContent);
          if (!a.textContent) return;
          np.appendChild(a);
        } else {
          np.textContent = clean(p.textContent);
          if (!np.textContent) return;
        }
        cell.push(np);
      });
      return cell;
    });
    const cells = [row.length ? row : [""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-features.js
  var ORIGIN2 = "https://www.tatacapital.com";
  function clean2(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs2(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN2}${u}`;
    return u;
  }
  function parse4(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll("li.key-features-card")].filter((li) => !li.classList.contains("slick-cloned") && !li.closest(".slick-cloned"));
    items.forEach((item) => {
      let imageCell = "";
      const srcImg = item.querySelector(".instant-top img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = abs2(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:media_image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      let hasText = false;
      const title = item.querySelector(".key-feature-card-title, h3");
      if (title && clean2(title.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean2(title.textContent);
        textFrag.appendChild(h3);
        hasText = true;
      }
      const desc = item.querySelector(".cmp-teaser__description");
      if (desc) {
        const paras = [...desc.querySelectorAll("p")];
        if (paras.length) {
          paras.forEach((p) => {
            if (!clean2(p.textContent)) return;
            const np = document.createElement("p");
            np.innerHTML = p.innerHTML;
            textFrag.appendChild(np);
            hasText = true;
          });
        } else if (clean2(desc.textContent)) {
          const np = document.createElement("p");
          np.textContent = clean2(desc.textContent);
          textFrag.appendChild(np);
          hasText = true;
        }
      }
      if (hasText) textFrag.insertBefore(document.createComment(" field:content_text "), textFrag.firstChild);
      cells.push([imageCell, hasText ? textFrag : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-features", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-steps-video.js
  var ORIGIN3 = "https://www.tatacapital.com";
  function clean3(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs3(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN3}${u}`;
    return u;
  }
  function realSrc(img) {
    if (!img) return "";
    const lazy = img.getAttribute("data-src");
    const src = img.getAttribute("src") || "";
    if (lazy && (!src || /src-validator|placeholder|blank|data:/i.test(src))) return abs3(lazy);
    if (/src-validator/i.test(src)) return lazy ? abs3(lazy) : "";
    return abs3(src);
  }
  function youtubeWatchUrl(url) {
    if (!url) return "";
    const m = url.match(/(?:embed\/|youtu\.be\/|[?&]v=|shorts\/)([\w-]{6,})/);
    return m ? `https://www.youtube.com/watch?v=${m[1]}` : url;
  }
  function parse5(element, { document }) {
    const left = [];
    const ol = document.createElement("ol");
    element.querySelectorAll(".loan-steps-li").forEach((step) => {
      const title = step.querySelector(".steps-li-right .heading20, .steps-li-right p");
      const t = clean3(title && title.textContent);
      if (!t) return;
      const li = document.createElement("li");
      li.textContent = t;
      ol.appendChild(li);
    });
    if (ol.children.length) left.push(ol);
    const cta = element.querySelector(".steps-apply-btn a[href], .loan-steps-left a.btn-blue[href]");
    if (cta) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      a.textContent = clean3(cta.textContent);
      p.appendChild(a);
      left.push(p);
    }
    const right = [];
    const right0 = element.querySelector(".loan-steps-right") || element;
    const poster2 = right0.querySelector("img.step-video-poster") || right0.querySelector(".video-imgs img");
    const posterSrc = realSrc(poster2);
    if (posterSrc) {
      const img = document.createElement("img");
      img.src = posterSrc;
      const alt = poster2.getAttribute("alt") || "";
      img.alt = /source validator/i.test(alt) ? "" : alt;
      right.push(img);
    }
    const play = right0.querySelector('[data-video-source], [data-video-url], [data-src*="youtube"]');
    let videoUrl2 = play && (play.getAttribute("data-video-source") || play.getAttribute("data-video-url") || play.getAttribute("data-src"));
    if (!videoUrl2) {
      const iframe = element.querySelector('iframe[src*="youtube"], iframe[data-src*="youtube"]');
      if (iframe) videoUrl2 = iframe.getAttribute("src") || iframe.getAttribute("data-src");
    }
    if (videoUrl2) {
      const href = youtubeWatchUrl(videoUrl2);
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = href;
      a.textContent = href;
      p.appendChild(a);
      right.push(p);
    }
    const cells = [[left.length ? left : "", right.length ? right : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-steps-video", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-link-tiles.js
  var ORIGIN4 = "https://www.tatacapital.com";
  function clean4(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs4(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN4}${u}`;
    return u;
  }
  function parse6(element, { document }) {
    const cells = [];
    const rows = [...element.querySelectorAll("li.cash-loan-row")];
    rows.forEach((row) => {
      const link = row.querySelector("a[href]");
      if (!link) return;
      let imageCell = "";
      const srcImg = row.querySelector("img");
      const src = srcImg && srcImg.getAttribute("src");
      if (src && !/src-validator/i.test(src)) {
        const img = document.createElement("img");
        img.src = abs4(src);
        img.alt = srcImg.getAttribute("alt") || "";
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = clean4(link.textContent);
      p.appendChild(a);
      textFrag.appendChild(p);
      cells.push([imageCell, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-link-tiles", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-vertical.js
  var ORIGIN5 = "https://www.tatacapital.com";
  function clean5(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs5(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN5}${u}`;
    return u;
  }
  function hint2(frag, name, document) {
    frag.appendChild(document.createComment(` field:${name} `));
  }
  function parse7(element, { document }) {
    const cells = [];
    const tabs = [...element.querySelectorAll('.cmp-tabs__tablist [role="tab"], .cmp-tabs__tab')].filter((t, i, arr) => arr.indexOf(t) === i);
    const panels = [...element.querySelectorAll(".cmp-tabs__tabpanel")];
    tabs.forEach((tab, i) => {
      const controls = tab.getAttribute("aria-controls");
      const panel = controls && panels.find((p) => p.id === controls) || panels[i];
      const label = clean5(tab.textContent);
      if (!label) return;
      const titleFrag = document.createDocumentFragment();
      hint2(titleFrag, "title", document);
      titleFrag.appendChild(document.createTextNode(label));
      const content = document.createDocumentFragment();
      let hasContent = false;
      if (panel) {
        const heading = panel.querySelector(".right-loan-tabs h3, h3, h4");
        if (heading && clean5(heading.textContent)) {
          hint2(content, "content_heading", document);
          const h3 = document.createElement("h3");
          h3.textContent = clean5(heading.textContent);
          content.appendChild(h3);
          hasContent = true;
        }
        const srcImg = panel.querySelector(".right-loan-img img.desktop-img") || panel.querySelector(".right-loan-img img, img");
        const src = srcImg && (srcImg.getAttribute("src") || srcImg.getAttribute("data-src"));
        if (src && !/src-validator/i.test(src)) {
          hint2(content, "content_image", document);
          const img = document.createElement("img");
          img.src = abs5(src);
          img.alt = srcImg.getAttribute("alt") || "";
          content.appendChild(img);
          hasContent = true;
        }
        const rich = [];
        const desc = panel.querySelector(".cmp-teaser__description");
        if (desc) {
          desc.querySelectorAll("p, ul, ol").forEach((n) => {
            if (n.parentElement.closest("ul, ol") && n.parentElement.closest("ul, ol") !== n) return;
            if (!clean5(n.textContent)) return;
            const c = n.cloneNode(true);
            c.removeAttribute("class");
            rich.push(c);
          });
        }
        panel.querySelectorAll(".button a[href], a.btn-blue[href]").forEach((link) => {
          if (rich.some((r) => r.contains && r.textContent.includes(clean5(link.textContent)) && r.querySelector && r.querySelector(`a[href="${link.getAttribute("href")}"]`))) return;
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.href = link.getAttribute("href");
          a.textContent = clean5(link.textContent);
          p.appendChild(a);
          rich.push(p);
        });
        if (rich.length) {
          hint2(content, "content_richtext", document);
          rich.forEach((r) => content.appendChild(r));
          hasContent = true;
        }
      }
      cells.push([titleFrag, hasContent ? content : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "tabs-vertical", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-city-slider.js
  var ORIGIN6 = "https://www.tatacapital.com";
  function clean6(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs6(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN6}${u}`;
    return u;
  }
  function keepSvg(u) {
    return /\.svg$/i.test(u) ? `${u}?v=1` : u;
  }
  function parse8(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".instant-col")].filter((c) => !c.closest(".slick-cloned"));
    cards.forEach((card) => {
      const link = card.querySelector("a.city-title-link[href], .city-right-content a[href], a[href]");
      if (!link) return;
      let imageCell = "";
      const srcImg = card.querySelector(".city-left-img img, img");
      const src = srcImg && (srcImg.getAttribute("src") || srcImg.getAttribute("data-src"));
      if (src && !/src-validator/i.test(src)) {
        const img = document.createElement("img");
        img.src = keepSvg(abs6(src));
        img.alt = srcImg.getAttribute("alt") || "";
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = clean6(link.textContent);
      p.appendChild(a);
      textFrag.appendChild(p);
      cells.push([imageCell, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-city-slider", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-profile.js
  var ORIGIN7 = "https://www.tatacapital.com";
  function clean7(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs7(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN7}${u}`;
    return u;
  }
  function realSrc2(img) {
    if (!img) return "";
    const lazy = img.getAttribute("data-src");
    const src = img.getAttribute("src") || "";
    if (lazy && (!src || /src-validator|placeholder|blank|^data:/i.test(src))) return abs7(lazy);
    if (!src || /src-validator/i.test(src) || /^data:/.test(src)) return "";
    return abs7(src);
  }
  function parse9(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".about-more-products-items .item, .about-more-products-items")].filter((el) => !el.closest(".slick-cloned")).filter((el, i, arr) => !arr.some((o) => o !== el && el.contains(o)));
    items.forEach((item) => {
      const titleEl = item.querySelector(".personal-wrapper .text h3, h3");
      const title = clean7(titleEl && titleEl.textContent);
      const cta = item.querySelector(".btn-holder a[href], a[href]");
      if (!title && !cta) return;
      let imageCell = "";
      const srcImg = item.querySelector(".media-holder img.dsk-img") || item.querySelector(".media-holder img");
      const src = realSrc2(srcImg);
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = srcImg.getAttribute("alt") || title;
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      const p = document.createElement("p");
      if (cta) {
        const a = document.createElement("a");
        a.href = cta.getAttribute("href");
        a.textContent = title || clean7(cta.textContent);
        p.appendChild(a);
      } else {
        p.textContent = title;
      }
      textFrag.appendChild(p);
      cells.push([imageCell, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-profile", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-offer.js
  var ORIGIN8 = "https://www.tatacapital.com";
  function clean8(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs8(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN8}${u}`;
    return u;
  }
  function linkPara(document, link) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = link.getAttribute("href");
    a.textContent = clean8(link.textContent);
    p.appendChild(a);
    return p;
  }
  function parse10(element, { document }) {
    const left = element.querySelector(".check-loan-eligibility-box-left") || element;
    const right = element.querySelector(".check-loan-eligibility-box-right") || element;
    const intro = [];
    const heading = left.querySelector(".best-deals-heading, .heading36, h2");
    if (heading && clean8(heading.textContent)) {
      const h2 = document.createElement("h2");
      h2.textContent = clean8(heading.textContent);
      intro.push(h2);
    }
    left.querySelectorAll(".cmp-text p").forEach((p) => {
      const t = clean8(p.textContent);
      if (!t) return;
      const np = document.createElement("p");
      np.textContent = t;
      intro.push(np);
    });
    const introCta = left.querySelector("a.check-pre-approve-btn[href], a.btn-blue[href]");
    if (introCta) intro.push(linkPara(document, introCta));
    const media = [];
    const srcImg = right.querySelector("img.check-loan-img, img");
    const src = srcImg && (srcImg.getAttribute("src") || srcImg.getAttribute("data-src"));
    if (src && !/src-validator/i.test(src)) {
      const img = document.createElement("img");
      img.src = abs8(src);
      img.alt = srcImg.getAttribute("alt") || "";
      media.push(img);
    }
    const highlights = [];
    const sub = right.querySelector(".best-deals-subheading");
    if (sub && clean8(sub.textContent)) {
      const h3 = document.createElement("h3");
      h3.textContent = clean8(sub.textContent);
      highlights.push(h3);
    }
    const lis = [...right.querySelectorAll(".check-loan-eligibility-points li")];
    if (lis.length) {
      const ul = document.createElement("ul");
      lis.forEach((li) => {
        const t = clean8(li.textContent);
        if (!t) return;
        const nli = document.createElement("li");
        nli.textContent = t;
        ul.appendChild(nli);
      });
      if (ul.children.length) highlights.push(ul);
    }
    const offerCta = right.querySelector("a.check-eligibility-btn[href], .card-body a[href]");
    if (offerCta) highlights.push(linkPara(document, offerCta));
    const cells = [[
      intro.length ? intro : "",
      media.length ? media : "",
      highlights.length ? highlights : ""
    ]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-offer", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-cta-strip.js
  var ORIGIN9 = "https://www.tatacapital.com";
  function clean9(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs9(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN9}${u}`;
    return u;
  }
  function keepSvg2(u) {
    return /\.svg$/i.test(u) ? `${u}?v=1` : u;
  }
  function parse11(element, { document }) {
    const leftEl = element.querySelector(".whatsapp-left") || element;
    const left = [];
    const srcImg = leftEl.querySelector("img");
    const src = srcImg && (srcImg.getAttribute("src") || srcImg.getAttribute("data-src"));
    if (src && !/src-validator/i.test(src)) {
      const img = document.createElement("img");
      img.src = keepSvg2(abs9(src));
      img.alt = srcImg.getAttribute("alt") || "";
      left.push(img);
    }
    const msg = leftEl.querySelector(".component-title-dynamic-tag, .component-title .heading20, .component-title");
    if (msg && clean9(msg.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean9(msg.textContent);
      left.push(p);
    }
    const right = [];
    const cta = element.querySelector(".apply-whatsapp a[href], a.btn-blue[href]");
    if (cta) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      a.textContent = clean9(cta.textContent);
      p.appendChild(a);
      right.push(p);
    }
    const cells = [[left.length ? left : "", right.length ? right : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-cta-strip", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-faq.js
  function clean10(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  var RICH = "p, ul, ol, table, h4, h5, h6, blockquote";
  function stripAttrs(node) {
    [node, ...node.querySelectorAll("*")].forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (!["href", "src", "alt", "colspan", "rowspan"].includes(attr.name)) el.removeAttribute(attr.name);
      });
    });
    return node;
  }
  function parse12(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".cmp-accordion__item")].filter((el) => el.parentElement && el.parentElement.closest(".cmp-accordion") === element);
    items.forEach((item) => {
      const q = item.querySelector(".cmp-accordion__button, .faq-heading");
      const question = clean10(q && q.textContent);
      if (!question) return;
      const panel = item.querySelector(".cmp-accordion__panel") || item;
      const nodes = [...panel.querySelectorAll(RICH)].filter((n) => !n.parentElement.closest(RICH) || !panel.contains(n.parentElement.closest(RICH))).filter((n) => clean10(n.textContent));
      const summary = document.createDocumentFragment();
      summary.appendChild(document.createComment(" field:summary "));
      summary.appendChild(document.createTextNode(question));
      let answer = "";
      if (nodes.length) {
        answer = document.createDocumentFragment();
        answer.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => answer.appendChild(stripAttrs(n.cloneNode(true))));
      } else if (clean10(panel.textContent)) {
        answer = document.createDocumentFragment();
        answer.appendChild(document.createComment(" field:text "));
        const p = document.createElement("p");
        p.textContent = clean10(panel.textContent);
        answer.appendChild(p);
      }
      cells.push([summary, answer]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "accordion-faq", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-testimonial.js
  var ORIGIN10 = "https://www.tatacapital.com";
  function clean11(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs10(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN10}${u}`;
    return u;
  }
  function parse13(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".customer-say-details")].filter((el) => !el.closest(".slick-cloned"));
    items.forEach((item) => {
      const quoteParas = [...item.querySelectorAll(".customer-top p")].filter((p) => clean11(p.textContent));
      const meta = item.querySelector(".customer-bottom .loan-date, .loan-date");
      if (!quoteParas.length && !meta) return;
      let imageCell = "";
      const srcImg = item.querySelector("img");
      const src = srcImg && srcImg.getAttribute("src");
      if (src && !/src-validator|\.svg$/i.test(src)) {
        const img = document.createElement("img");
        img.src = abs10(src);
        img.alt = srcImg.getAttribute("alt") || "";
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:media_image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:content_text "));
      quoteParas.forEach((qp) => {
        const p = document.createElement("p");
        p.textContent = clean11(qp.textContent);
        textFrag.appendChild(p);
      });
      if (meta && clean11(meta.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean11(meta.textContent).replace(/\s*\|\s*/, " | ");
        textFrag.appendChild(p);
      }
      const stars = item.querySelector("[data-rating]");
      const rating = stars && parseFloat(stars.getAttribute("data-rating"));
      if (rating && rating !== 5) {
        const p = document.createElement("p");
        p.textContent = `${rating}/5`;
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-testimonial", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-blog.js
  var ORIGIN11 = "https://www.tatacapital.com";
  function clean12(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs11(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN11}${u}`;
    return u;
  }
  function realSrc3(img) {
    if (!img) return "";
    const lazy = img.getAttribute("data-src");
    const src = img.getAttribute("src") || "";
    if (lazy && (!src || /src-validator|placeholder|blank|^data:/i.test(src))) return abs11(lazy);
    if (!src || /src-validator/i.test(src) || /^data:/.test(src)) return "";
    return abs11(src);
  }
  function parse14(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".financial-insights-item")].filter((el) => !el.closest(".slick-cloned"));
    items.forEach((item) => {
      const link = item.querySelector(".fi-card-mid a[href]");
      const titleEl = item.querySelector(".financial-insight-title") || link;
      const title = clean12(titleEl && titleEl.textContent);
      if (!title) return;
      let imageCell = "";
      const srcImg = item.querySelector(".fi-thumbnail-img img");
      const src = realSrc3(srcImg);
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = srcImg.getAttribute("alt") || "";
        const f = document.createDocumentFragment();
        f.appendChild(document.createComment(" field:image "));
        f.appendChild(img);
        imageCell = f;
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      const tag = item.querySelector(".fi-insight-tag");
      if (tag && clean12(tag.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean12(tag.textContent);
        textFrag.appendChild(p);
      }
      const h3 = document.createElement("h3");
      if (link) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = title;
        h3.appendChild(a);
      } else {
        h3.textContent = title;
      }
      textFrag.appendChild(h3);
      const date = item.querySelector(".time-stamp");
      if (date && clean12(date.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean12(date.textContent);
        textFrag.appendChild(p);
      }
      cells.push([imageCell, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-blog", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-video-list.js
  var ORIGIN12 = "https://www.tatacapital.com";
  function clean13(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }
  function abs12(u) {
    if (!u) return "";
    if (u.startsWith("//")) return `https:${u}`;
    if (u.startsWith("/")) return `${ORIGIN12}${u}`;
    return u;
  }
  function realSrc4(img) {
    if (!img) return "";
    const lazy = img.getAttribute("data-src");
    const src = img.getAttribute("src") || "";
    if (lazy && (!src || /src-validator|placeholder|blank|^data:/i.test(src))) return abs12(lazy);
    if (!src || /src-validator/i.test(src) || /^data:/.test(src)) return "";
    return abs12(src);
  }
  function youtubeWatchUrl2(url) {
    if (!url) return "";
    const m = url.match(/(?:embed\/|youtu\.be\/|[?&]v=|shorts\/)([\w-]{6,})/);
    return m ? `https://www.youtube.com/watch?v=${m[1]}` : url;
  }
  function videoUrl(video) {
    const el = video.querySelector("[data-video-source]") || video.querySelector('[data-shareurl*="youtu"]') || video.querySelector('iframe[src*="youtu"], iframe[data-src*="youtu"]');
    if (!el) return "";
    return youtubeWatchUrl2(el.getAttribute("data-video-source") || el.getAttribute("data-shareurl") || el.getAttribute("src") || el.getAttribute("data-src"));
  }
  function para(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function linkPara2(document, href) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    p.appendChild(a);
    return p;
  }
  function poster(document, video) {
    const srcImg = video.querySelector(".media-holder img");
    const src = realSrc4(srcImg);
    if (!src) return null;
    const img = document.createElement("img");
    img.src = src;
    const alt = srcImg.getAttribute("alt") || "";
    img.alt = /source validator/i.test(alt) ? "" : alt;
    return img;
  }
  function parse15(element, { document }) {
    const left = [];
    const featured = element.querySelector(".block-left .related-video") || element.querySelector(".block-left");
    if (featured) {
      const img = poster(document, featured);
      if (img) left.push(img);
      const tag = featured.querySelector(".hash-tag .tag, .hash-tag");
      if (tag && clean13(tag.textContent)) left.push(para(document, clean13(tag.textContent)));
      const title = featured.querySelector(".related-video-main-title, .block-title");
      if (title && clean13(title.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean13(title.textContent);
        left.push(h3);
      }
      featured.querySelectorAll(".related-text p").forEach((p) => {
        if (clean13(p.textContent)) left.push(para(document, clean13(p.textContent)));
      });
      const time = featured.querySelector(".post-time");
      if (time && clean13(time.textContent)) left.push(para(document, clean13(time.textContent)));
      const url = videoUrl(featured);
      if (url) left.push(linkPara2(document, url));
    }
    const right = [];
    element.querySelectorAll(".block-right .related-video").forEach((video) => {
      const img = poster(document, video);
      const title = video.querySelector(".related-video-side-title, .block-title");
      const time = video.querySelector(".post-time");
      const url = videoUrl(video);
      if (!img && !title && !url) return;
      if (img) right.push(img);
      if (title && clean13(title.textContent)) right.push(para(document, clean13(title.textContent)));
      if (time && clean13(time.textContent)) right.push(para(document, clean13(time.textContent)));
      if (url) right.push(linkPara2(document, url));
    });
    const cells = [[left.length ? left : "", right.length ? right : ""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-video-list", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/tatacapital-cleanup.js
  var ORIGIN13 = "https://www.tatacapital.com";
  var SITE_HOSTS = ["www.tatacapital.com", "tatacapital.com"];
  var CONTENT_PREFIX = "/tatacapital";
  function removeAll(root, selectors) {
    selectors.forEach((sel) => {
      let els = [];
      try {
        els = [...root.querySelectorAll(sel)];
      } catch (e) {
        return;
      }
      els.forEach((el) => el.remove());
    });
  }
  function removeWrapper(root, sel, wrapperSel) {
    [...root.querySelectorAll(sel)].forEach((el) => {
      const wrapper = el.closest(wrapperSel) || el;
      wrapper.remove();
    });
  }
  function hasMedia(el) {
    return !!el.querySelector("img, picture, video, iframe, svg, table, hr");
  }
  function rewriteHref(href) {
    if (!href) return href;
    const trimmed = href.trim();
    if (/^(#|tel:|mailto:|javascript:|sms:|whatsapp:)/i.test(trimmed)) return href;
    let url;
    try {
      url = new URL(trimmed, `${ORIGIN13}/`);
    } catch (e) {
      return href;
    }
    const isAbsolute = /^(https?:)?\/\//i.test(trimmed);
    if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return href;
    if (!/^https?:$/.test(url.protocol)) return href;
    let path = url.pathname;
    if (path === CONTENT_PREFIX || path.startsWith(`${CONTENT_PREFIX}/`)) return href;
    if (path.startsWith("/online/")) {
      return `${ORIGIN13}${path}${url.search}${url.hash === "#!" ? "" : url.hash}`;
    }
    const lastSeg = path.split("/").pop();
    const ext = lastSeg.includes(".") ? lastSeg.split(".").pop().toLowerCase() : "";
    if (path.startsWith("/content/dam/") || ext && ext !== "html" && ext !== "htm") {
      return `${ORIGIN13}${path}${url.search}${url.hash}`;
    }
    path = path.replace(/\.html?$/i, "");
    path = path.replace(/\/index$/i, "/");
    path = path.replace(/\/+$/, "");
    const newPath = path ? `${CONTENT_PREFIX}${path}` : CONTENT_PREFIX;
    return `${newPath}${url.search}${url.hash}`;
  }
  function resolveImageSrc(img) {
    const lazyAttrs = ["data-src", "data-lazy-src", "data-lazy", "data-original", "data-srcset", "data-desktop-src", "data-img"];
    let src = img.getAttribute("src") || "";
    const isPlaceholder = !src || src.startsWith("data:") || /blank|placeholder|spacer|lazy|src-validator/i.test(src);
    if (isPlaceholder) {
      for (const attr of lazyAttrs) {
        const v = img.getAttribute(attr);
        if (v && v.trim()) {
          src = v.trim().split(",")[0].trim().split(/\s+/)[0];
          break;
        }
      }
    }
    if (!src && img.getAttribute("srcset")) {
      src = img.getAttribute("srcset").split(",")[0].trim().split(/\s+/)[0];
    }
    if (src) {
      if (src.startsWith("//")) src = `https:${src}`;
      else if (src.startsWith("/")) src = `${ORIGIN13}${src}`;
      img.setAttribute("src", src);
    }
    lazyAttrs.forEach((a) => img.removeAttribute(a));
    img.removeAttribute("srcset");
    img.removeAttribute("loading");
  }
  function transform(hookName, element, payload) {
    const root = element;
    if (hookName === "onLoad") {
      [...root.querySelectorAll("h1 > span:not([class]), h2 > span:not([class]), h3 > span:not([class])")].forEach((span) => {
        const text = span.textContent.replace(/\s+/g, " ").trim();
        if (!text) return;
        const strong = root.ownerDocument.createElement("b");
        strong.textContent = text;
        span.replaceWith(" ", strong);
      });
    }
    if (hookName === "beforeTransform") {
      [...root.querySelectorAll("img")].forEach(resolveImageSrc);
      removeWrapper(root, ".cmp-experiencefragment--static-header-blue-ef", "div.experiencefragment");
      removeAll(root, ["header#headerStactionEF", "header.header"]);
      removeWrapper(root, "nav.breadcrumb", "div.customcontainer");
      removeAll(root, [".cmp-breadcrumb", "nav.breadcrumb"]);
      removeWrapper(root, ".cmp-experiencefragment--newsletter", "div.experiencefragment");
      removeAll(root, ["#newsletter"]);
      removeWrapper(root, ".cmp-experiencefragment--footer-experience-fragment", "div.experiencefragment");
      removeWrapper(root, ".cmp-experiencefragment--right-sticky-buttons", "div.experiencefragment");
      removeWrapper(root, ".cmp-experiencefragment--thankyou-popup", "div.experiencefragment");
      removeWrapper(root, ".cmp-experiencefragment--down-load-popup", "div.experiencefragment");
      removeAll(root, ["footer", "div.footer", ".custom-sticky-widget", ".thankyou-popup-modal", ".download-app-popup"]);
      removeAll(root, [
        "div.moengage",
        "div.looking-for-offers-popup",
        "#offers-modal",
        ".chatbot-box",
        ".ask-tia-wrap",
        "#tpawContainer",
        ".tpaw-widget-container",
        "#smartsearch-react-root",
        ".target_content",
        '[id^="batBeacon"]',
        "#criteo-tags-div",
        "#tc-language-change-hint",
        ".tc-media-a11y-note"
      ]);
      removeAll(root, [".subnav-apply-popup", ".subnav-consent-modal", ".subnav-mobile-journey-modal"]);
      removeAll(root, [".popover-modal", ".slick-cloned"]);
      removeAll(root, [".faq-list-load", "#jsFaqLoadMore", "#jsFaqLoadLess"]);
      [...root.querySelectorAll("ul")].forEach((ul) => {
        if (![...ul.children].some((c) => c.tagName === "DIV")) return;
        ul.replaceWith(...ul.childNodes);
      });
      removeAll(root, ["script", "style", "noscript", "link", "meta[http-equiv]"]);
      [...root.querySelectorAll("iframe")].forEach((f) => {
        if (!f.closest("#main-content")) f.remove();
      });
      [...root.children].forEach((c) => {
        if (c.tagName === "DIV" && c.textContent.replace(/\s+/g, "") === "" && !hasMedia(c)) c.remove();
      });
    }
    if (hookName === "afterTransform") {
      [...root.querySelectorAll("div.experiencefragment, div.customcontainer, div.spacing-container")].forEach((el) => {
        if (!el.isConnected) return;
        if (el.textContent.replace(/\s+/g, "") === "" && !hasMedia(el)) el.remove();
      });
      removeAll(root, [
        "script",
        "style",
        "noscript",
        "link",
        ".popover-modal",
        ".slick-cloned",
        ".subnav-apply-popup",
        ".subnav-consent-modal"
      ]);
      [...root.querySelectorAll("*")].forEach((el) => {
        [...el.attributes].forEach((attr) => {
          const n = attr.name.toLowerCase();
          if (/^on[a-z]+$/.test(n) || /^data-(gtm|ga|analytics|track|tracking|cmp-data-layer|cmp-clickable|event|adobe|aa|tealium)/.test(n)) {
            el.removeAttribute(attr.name);
          }
        });
      });
      [...root.querySelectorAll("img")].forEach(resolveImageSrc);
      [...root.querySelectorAll("a[href]")].forEach((a) => {
        const href = a.getAttribute("href");
        const next = rewriteHref(href);
        if (next !== href) a.setAttribute("href", next);
      });
    }
  }

  // tools/importer/transformers/tatacapital-sections.js
  var MARKER = "data-excat-section-id";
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
    const template = payload && payload.template || {};
    const sections = template.sections || [];
    if (sections.length < 2) return;
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      const resolved = sections.map((s) => findSectionElement(element, s));
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = resolved[i];
        if (!el || !el.parentNode) continue;
        if (i === 0) {
          if (section.style) {
            const hr2 = document.createElement("hr");
            hr2.setAttribute(MARKER, section.id);
            hr2.setAttribute("data-excat-first", "true");
            el.parentNode.insertBefore(hr2, el);
          }
          continue;
        }
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const anchor = marker || findSectionElement(element, section);
        if (!anchor || !anchor.parentNode) continue;
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        anchor.parentNode.insertBefore(metadata, anchor.nextSibling);
        if (marker) {
          marker.removeAttribute(MARKER);
          if (marker.getAttribute("data-excat-first") === "true") {
            marker.remove();
          }
        }
      }
      [...element.querySelectorAll(`hr[${MARKER}]`)].forEach((hr) => {
        if (hr.getAttribute("data-excat-first") === "true") hr.remove();
        else hr.removeAttribute(MARKER);
      });
    }
  }

  // tools/importer/import-personal-loan.js
  var CONTENT_PREFIX2 = "/tatacapital";
  var PAGE_TEMPLATE = {
    "name": "personal-loan",
    "urls": [
      "https://www.tatacapital.com/personal-loan.html"
    ],
    "representativeUrl": "https://www.tatacapital.com/personal-loan.html",
    "description": "Tata Capital loan product page (personal loan): EMI-calculator hero, sticky product sub-nav, white content panels, sliders, FAQs, testimonials, blogs and videos",
    "blocks": [
      {
        "name": "hero-emi-calculator",
        "instances": [
          ".banner-calc.teaser"
        ]
      },
      {
        "name": "fragment-subnav",
        "instances": [
          ".sub-nav"
        ]
      },
      {
        "name": "columns-stats",
        "instances": [
          ".product-loan-box",
          ".personal-loan-box.top-loan-space .product-loan-box"
        ]
      },
      {
        "name": "carousel-features",
        "instances": [
          ".instant-personal-slider"
        ]
      },
      {
        "name": "columns-steps-video",
        "instances": [
          ".loan-steps-box"
        ]
      },
      {
        "name": "cards-link-tiles",
        "instances": [
          ".cash-loans-box .mx-944",
          ".cash-loan-card"
        ]
      },
      {
        "name": "tabs-vertical",
        "instances": [
          ".who-can-take-loan-tabs .cmp-tabs"
        ]
      },
      {
        "name": "cards-city-slider",
        "instances": [
          ".jsHomeLoanCitySlider"
        ]
      },
      {
        "name": "cards-profile",
        "instances": [
          ".js-personal-loan-slider"
        ]
      },
      {
        "name": "columns-offer",
        "instances": [
          ".check-loan-wrap"
        ]
      },
      {
        "name": "columns-cta-strip",
        "instances": [
          ".tata-whatsapp-box"
        ]
      },
      {
        "name": "accordion-faq",
        "instances": [
          ".popular-faq .cmp-accordion"
        ]
      },
      {
        "name": "carousel-testimonial",
        "instances": [
          ".customer-say-slider"
        ]
      },
      {
        "name": "cards-blog",
        "instances": [
          ".js-fi-slider"
        ]
      },
      {
        "name": "columns-video-list",
        "instances": [
          ".related-video-box"
        ]
      }
    ],
    "urlPattern": "/*",
    "sections": [
      {
        "id": "s1",
        "name": "Hero with EMI calculator",
        "selector": [
          "div.customcontainer:has(#customcontainer-c42e3e9eab)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.customcontainer.container.responsivegrid:nth-of-type(1)"
        ],
        "style": null,
        "blocks": [
          "hero-emi-calculator"
        ],
        "defaultContent": [
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.rte.title"
        ]
      },
      {
        "id": "s2",
        "name": "Product sub-navigation",
        "selector": [
          "div.sub-nav",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.sub-nav"
        ],
        "style": null,
        "blocks": [
          "fragment-subnav"
        ],
        "defaultContent": []
      },
      {
        "id": "s3",
        "name": "Instant Personal Loan overview",
        "selector": [
          "div.about-product:has(#customcontainer-02d704c256)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(4)"
        ],
        "style": "white",
        "blocks": [
          "columns-stats"
        ],
        "defaultContent": []
      },
      {
        "id": "s4",
        "name": "Why choose Tata Capital",
        "selector": [
          "div.about-product:has(#customcontainer-655a02ae4d)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(5)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s5",
        "name": "Features and benefits carousel",
        "selector": [
          "div.experiencefragment:has(#keyFeatures-featuresBenefits)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(6)"
        ],
        "style": "centered",
        "blocks": [
          "carousel-features"
        ],
        "defaultContent": []
      },
      {
        "id": "s6",
        "name": "Interest rate and charges",
        "selector": [
          "div.about-product:has(#customcontainer-d259f4f234)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(7)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s7",
        "name": "Eligibility criteria",
        "selector": [
          "div.about-product:has(#customcontainer-76f25dd5cd)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(8)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s8",
        "name": "Check eligibility CTA",
        "selector": [
          "div.customcontainer:has(#customcontainer-2ef9601eb4)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.customcontainer.container.responsivegrid:nth-of-type(9)"
        ],
        "style": "centered",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s9",
        "name": "Documents required",
        "selector": [
          "div.about-product:has(#customcontainer-6cfb3e5149)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(10)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s10",
        "name": "How to apply",
        "selector": [
          "div.component-title.title.mg-b15",
          "div.experiencefragment:has(#stepsCompletion-applyPL6StepsEF)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(12)"
        ],
        "style": "centered",
        "blocks": [
          "columns-steps-video"
        ],
        "defaultContent": [
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.component-title.title.mg-b15"
        ]
      },
      {
        "id": "s11",
        "name": "Factors that affect eligibility",
        "selector": [
          "div.about-product:has(#customcontainer-66fe807dfe)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(14)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s12",
        "name": "Things to consider before applying",
        "selector": [
          "div.about-product:has(#customcontainer-6298cb882f)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(15)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s13",
        "name": "Common rejection reasons",
        "selector": [
          "div.about-product:has(#customcontainer-2e7c35c8bc)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(16)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s14",
        "name": "Tips to improve approval chances",
        "selector": [
          "div.about-product:has(#customcontainer-5c6bf1f0b8)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(17)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s15",
        "name": "Impact of credit score",
        "selector": [
          "div.about-product:has(#customcontainer-226ca93f03)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.about-product:nth-of-type(18)"
        ],
        "style": "white",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "s16",
        "name": "Choose the loan amount",
        "selector": [
          "div.experiencefragment:has(#instantCashLoan-PLDifferentBudgets)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(19)"
        ],
        "style": "centered",
        "blocks": [
          "cards-link-tiles"
        ],
        "defaultContent": []
      },
      {
        "id": "s17",
        "name": "Different types of personal loans",
        "selector": [
          "div.experiencefragment:has(#whoCanTakeLoan-applyPLOnlineEF)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(20)"
        ],
        "style": "centered",
        "blocks": [
          "tabs-vertical"
        ],
        "defaultContent": []
      },
      {
        "id": "s18",
        "name": "Personal loans by city",
        "selector": [
          "div.experiencefragment:has(#cityCards-getPLYourCity)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(21)"
        ],
        "style": "centered",
        "blocks": [
          "cards-city-slider"
        ],
        "defaultContent": []
      },
      {
        "id": "s19",
        "name": "Customer profiles",
        "selector": [
          "div.experiencefragment:has(#aboutMoreProducts-plProductsForYou)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(22)"
        ],
        "style": "centered",
        "blocks": [
          "cards-profile"
        ],
        "defaultContent": []
      },
      {
        "id": "s20",
        "name": "Best deals offer banner",
        "selector": [
          "div.best-deals:has(#beast-deals-description-08f76c9db6)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.best-deals"
        ],
        "style": null,
        "blocks": [
          "columns-offer"
        ],
        "defaultContent": []
      },
      {
        "id": "s21",
        "name": "Apply via WhatsApp strip",
        "selector": [
          "div.experiencefragment:has(#applyViaWhatsapp)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(24)"
        ],
        "style": null,
        "blocks": [
          "columns-cta-strip"
        ],
        "defaultContent": []
      },
      {
        "id": "s22",
        "name": "FAQs",
        "selector": [
          "div.experiencefragment:has(#experiencefragment-d27033318c)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(26)"
        ],
        "style": "centered",
        "blocks": [
          "accordion-faq"
        ],
        "defaultContent": []
      },
      {
        "id": "s23",
        "name": "Customer testimonials",
        "selector": [
          "div.experiencefragment:has(#experiencefragment-fb0d70354e)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(1) > div.cmp-container > div.experiencefragment:nth-of-type(27)"
        ],
        "style": "centered",
        "blocks": [
          "carousel-testimonial"
        ],
        "defaultContent": []
      },
      {
        "id": "s24",
        "name": "Personal loan blogs",
        "selector": [
          "div.experiencefragment:has(#experiencefragment-a16c1d6c41)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.customcontainer.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12 > div.cmp-container > div.experiencefragment:nth-of-type(1)"
        ],
        "style": "centered",
        "blocks": [
          "cards-blog"
        ],
        "defaultContent": []
      },
      {
        "id": "s25",
        "name": "Watch and learn videos",
        "selector": [
          "div.experiencefragment:has(#experiencefragment-30a11ca13a)",
          "#main-content > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.customcontainer.container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12 > div.cmp-container > div.experiencefragment:nth-of-type(2)"
        ],
        "style": null,
        "blocks": [
          "columns-video-list"
        ],
        "defaultContent": []
      }
    ]
  };
  var parsers = {
    "hero-emi-calculator": parse,
    "fragment-subnav": parse2,
    "columns-stats": parse3,
    "carousel-features": parse4,
    "columns-steps-video": parse5,
    "cards-link-tiles": parse6,
    "tabs-vertical": parse7,
    "cards-city-slider": parse8,
    "cards-profile": parse9,
    "columns-offer": parse10,
    "columns-cta-strip": parse11,
    "accordion-faq": parse12,
    "carousel-testimonial": parse13,
    "cards-blog": parse14,
    "columns-video-list": parse15
  };
  var transformers = [
    transform,
    transform2
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: PAGE_TEMPLATE });
    transformers.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template) {
    const pageBlocks = [];
    template.blocks.forEach((blockDef) => {
      blockDef.instances.forEach((selector) => {
        document.querySelectorAll(selector).forEach((element) => {
          if (pageBlocks.some((b) => b.element === element || b.element.contains(element))) return;
          pageBlocks.push({ name: blockDef.name, selector, element });
        });
      });
    });
    return pageBlocks;
  }
  var import_personal_loan_default = {
    // runs on the loaded page, before html2md's own cleanup (e.g. span unwrapping)
    onLoad: ({ document }) => {
      executeTransformers("onLoad", document.body, { document });
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!block.element.parentNode) return;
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
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(`${CONTENT_PREFIX2}${rawPath}`);
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_personal_loan_exports);
})();
