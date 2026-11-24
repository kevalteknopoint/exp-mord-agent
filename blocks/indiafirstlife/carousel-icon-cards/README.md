# carousel-icon-cards

Custom **carousel** block. Purpose: Multi-item slider of icon cards (icon, name, Calculate link) with prev/next arrows.

## Authoring (Document Authoring)

Model: `collection`

Repeating rows — one row per item. Each item: icon image | H3 name, link.

## Supported variations

No authored variations. The block JS sets `data-look` from the content shape so each source look keeps its styling:

- `calculator`: every card body has a lone link (Calculate pill), e.g. the calculators slider.
- `tiles`: cards hold only a linked heading (coverage tiles with an orange arrow).
- `steps`: body starts with a "Step N" paragraph before the heading.
- `illustrated`: a bullet list or a non-SVG illustration (fixed 150px scrolling text area).
- `icon` (default): SVG icon, heading, description.

Mobile (< 768px) shows dots and lets cards peek past the right gutter; from 768px prev/next arrows sit above the track (beside it for tiles).

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- A separate `-item` model defines one repeated item.
