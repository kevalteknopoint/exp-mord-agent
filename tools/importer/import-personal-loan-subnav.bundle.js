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

  // tools/importer/import-personal-loan-subnav.js
  var import_personal_loan_subnav_exports = {};
  __export(import_personal_loan_subnav_exports, {
    default: () => import_personal_loan_subnav_default
  });

  // tools/importer/transformers/tatacapital-cleanup.js
  var ORIGIN = "https://www.tatacapital.com";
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
      url = new URL(trimmed, `${ORIGIN}/`);
    } catch (e) {
      return href;
    }
    const isAbsolute = /^(https?:)?\/\//i.test(trimmed);
    if (isAbsolute && !SITE_HOSTS.includes(url.hostname.toLowerCase())) return href;
    if (!/^https?:$/.test(url.protocol)) return href;
    let path = url.pathname;
    if (path === CONTENT_PREFIX || path.startsWith(`${CONTENT_PREFIX}/`)) return href;
    if (path.startsWith("/online/")) {
      return `${ORIGIN}${path}${url.search}${url.hash === "#!" ? "" : url.hash}`;
    }
    const lastSeg = path.split("/").pop();
    const ext = lastSeg.includes(".") ? lastSeg.split(".").pop().toLowerCase() : "";
    if (path.startsWith("/content/dam/") || ext && ext !== "html" && ext !== "htm") {
      return `${ORIGIN}${path}${url.search}${url.hash}`;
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
      else if (src.startsWith("/")) src = `${ORIGIN}${src}`;
      img.setAttribute("src", src);
    }
    lazyAttrs.forEach((a) => img.removeAttribute(a));
    img.removeAttribute("srcset");
    img.removeAttribute("loading");
  }
  function transform(hookName, element, payload) {
    const root = element;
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
        if ([...ul.children].some((c) => c.tagName === "LI")) return;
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

  // tools/importer/utils/tatacapital-subnav-fragment.js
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
  function fragmentPath(element) {
    return `${FRAGMENT_ROOT}/${productSlug(element)}-subnav`;
  }
  function buildFragment(element, document) {
    const main = document.createElement("div");
    const ul = document.createElement("ul");
    element.querySelectorAll("nav.overviews-tab ul.overviews-link > li").forEach((li) => {
      const item = document.createElement("li");
      const link = li.querySelector(":scope > a[href]");
      const sub = li.querySelector(".overview-sub-menu ul");
      if (link) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = link.textContent.trim();
        item.append(a);
      } else {
        const label = li.querySelector(".link-submenu");
        item.append(document.createTextNode((label || li).textContent.trim()));
      }
      if (sub) {
        const nested = document.createElement("ul");
        sub.querySelectorAll(":scope > li > a[href]").forEach((s) => {
          const sli = document.createElement("li");
          const a = document.createElement("a");
          a.href = s.getAttribute("href");
          a.textContent = s.textContent.trim();
          sli.append(a);
          nested.append(sli);
        });
        item.append(nested);
      }
      if (item.textContent.trim()) ul.append(item);
    });
    main.append(ul);
    const cta = element.querySelector(".apply-over-btn a[href]");
    if (cta) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href").replace(/#!$/, "");
      a.textContent = cta.textContent.replace(/\s+/g, " ").trim();
      p.append(a);
      main.append(p);
    }
    return main;
  }

  // tools/importer/import-personal-loan-subnav.js
  var import_personal_loan_subnav_default = {
    transform: (payload) => {
      const { document } = payload;
      const main = document.body;
      transform("beforeTransform", main, payload);
      const subnav = document.querySelector(".sub-nav");
      if (!subnav) throw new Error("No .sub-nav found on page");
      const fragment = buildFragment(subnav, document);
      transform("afterTransform", fragment, payload);
      return [{
        element: fragment,
        path: WebImporter.FileUtils.sanitizePath(fragmentPath(subnav)),
        report: { title: "Product sub-navigation fragment", template: "fragment-subnav" }
      }];
    }
  };
  return __toCommonJS(import_personal_loan_subnav_exports);
})();
