# table-orange-header

Custom **table** block. Purpose: Data table (2-4 columns) with a highlighted header row; cells may hold links and bullet lists.

## Authoring (Document Authoring)

Model: `collection`

Repeating rows — one row per item. Each item: first row = header cells, then one row per data row; one cell per column (2-4 columns), cells may contain links and lists.

## Supported variations

| Variation | Option class |
| --- | --- |
| Striped | `striped` |
| Bordered | `bordered` |
| No Header | `no-header` |
| Narrow | `narrow` |

## Universal Editor fields

- Content fields derived from the block's decorate contract.
- `classes` select for options: Striped, Bordered, No Header, Narrow.
- A separate `-item` model defines one repeated item.
