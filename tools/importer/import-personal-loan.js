/* eslint-disable */
/* global WebImporter */

// Tata Capital "personal-loan" template import script.
// Pages are written under /tatacapital/<source path>. The product sub-nav fragment page
// is imported separately by import-personal-loan-subnav.js.

import heroEmiCalculatorParser from './parsers/hero-emi-calculator.js';
import fragmentSubnavParser from './parsers/fragment-subnav.js';
import columnsStatsParser from './parsers/columns-stats.js';
import carouselFeaturesParser from './parsers/carousel-features.js';
import columnsStepsVideoParser from './parsers/columns-steps-video.js';
import cardsLinkTilesParser from './parsers/cards-link-tiles.js';
import tabsVerticalParser from './parsers/tabs-vertical.js';
import cardsCitySliderParser from './parsers/cards-city-slider.js';
import cardsProfileParser from './parsers/cards-profile.js';
import columnsOfferParser from './parsers/columns-offer.js';
import columnsCtaStripParser from './parsers/columns-cta-strip.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import carouselTestimonialParser from './parsers/carousel-testimonial.js';
import cardsBlogParser from './parsers/cards-blog.js';
import columnsVideoListParser from './parsers/columns-video-list.js';

import tatacapitalCleanupTransformer from './transformers/tatacapital-cleanup.js';
import tatacapitalSectionsTransformer from './transformers/tatacapital-sections.js';

const CONTENT_PREFIX = '/tatacapital';

const PAGE_TEMPLATE = {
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

const parsers = {
  'hero-emi-calculator': heroEmiCalculatorParser,
  'fragment-subnav': fragmentSubnavParser,
  'columns-stats': columnsStatsParser,
  'carousel-features': carouselFeaturesParser,
  'columns-steps-video': columnsStepsVideoParser,
  'cards-link-tiles': cardsLinkTilesParser,
  'tabs-vertical': tabsVerticalParser,
  'cards-city-slider': cardsCitySliderParser,
  'cards-profile': cardsProfileParser,
  'columns-offer': columnsOfferParser,
  'columns-cta-strip': columnsCtaStripParser,
  'accordion-faq': accordionFaqParser,
  'carousel-testimonial': carouselTestimonialParser,
  'cards-blog': cardsBlogParser,
  'columns-video-list': columnsVideoListParser,
};

const transformers = [
  tatacapitalCleanupTransformer,
  tatacapitalSectionsTransformer,
];

function executeTransformers(hookName, element, payload) {
  const enhancedPayload = { ...payload, template: PAGE_TEMPLATE };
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
        // the same element can match several instance selectors
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    });
  });
  return pageBlocks;
}

export default {
  // runs on the loaded page, before html2md's own cleanup (e.g. span unwrapping)
  onLoad: ({ document }) => {
    executeTransformers('onLoad', document.body, { document });
  },

  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;

    executeTransformers('beforeTransform', main, payload);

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

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    // page metadata, plus the Tata Capital header/footer fragments
    const meta = WebImporter.Blocks.getMetadata(document);
    meta.nav = `${CONTENT_PREFIX}/nav`;
    meta.footer = `${CONTENT_PREFIX}/footer`;
    main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(`${CONTENT_PREFIX}${rawPath}`);

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
