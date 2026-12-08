# Selling Points — `isudev/selling-points`

A container for selling points in a responsive grid: any number of
[Selling Point](../selling-point/README.md) children, each an icon, image,
badge, title, description and link — any of which a theme can turn on or
off.

**Deeper documentation:** [`guides/selling-points.md`](../../../guides/selling-points.md)
covers the full `isudev.json` schema and the CSS class contract.

## Inserting it

Block inserter → **Design** → *Selling Points*. It starts with three
children; add or remove points like any other inner block.

## Settings

| Setting | Where | Default | What it does |
| --- | --- | --- | --- |
| **Animate in** | Sidebar → *Settings* | off | Reveals each point with a staggered fade/slide as the block scrolls into view. |
| **Render titles as headings** | Sidebar → *Settings* | off | When on, each point's title is a real heading element at the chosen level; otherwise it's a plain, non-heading element. |
| Heading level | Block toolbar (shown only when the above is on) | H2 | The level every point's title renders at. |
| **Icon size** | Sidebar → *Settings* (shown only when icons are enabled) | 28 | Size in pixels for every point's icon. |

## Layout

Points sit in a wrapping flex row. Each point takes its share of the row
(the theme's `defaultColumns` span out of 60, or the point's own *Width*)
minus its part of the column gaps, so a row of shares that add up to 100%
fits exactly at any gap. Below 782px every point takes the full row. The
gap only enters the maths when it comes from
`--isudev-selling-points-spacing-column-gap` (see the guide) — a theme that
sets `column-gap` on the wrapper directly makes points too wide.

## Saved markup

Only the points are saved to `post_content` (`save()` returns
`<InnerBlocks.Content />`); `render.php` builds the one wrapper. Up to 1.19.x
`save()` also stored a `<div class="wp-block-isudev-selling-points">`, which
put a second wrapper inside the first on the page:

- **Editor:** a deprecation (`deprecated.js`) accepts the old markup and
  drops the div; the post loses it the next time it is saved.
- **Front end, until then:** `render.php` strips that div
  (`unwrap_legacy_saved_wrapper()`, matched by the exact class token).
- **Anchor:** declared in `block.json` as a comment attribute, because there is
  no saved element to read an `id` from. The deprecation still reads the old
  `id`, and `render.php` passes the anchor to
  `get_block_wrapper_attributes()` itself, since core only does that for dynamic
  blocks from WordPress 7.0.

Relies on core: `get_block_wrapper_attributes()` (its `id` merge) and
block validation with `deprecated`.

## When something looks wrong

- **Points squeezed, overflowing, or one per row on desktop:** check that
  the theme sets the gap via the custom property, not `column-gap`, and
  sets no `grid-column` / `grid-template-columns` of its own; those were the
  pre-1.20 grid and do nothing now.
- **Two nested wrappers on the page:** the content was saved before 1.20
  and `render.php` did not recognise the div. Open and save the post, or
  check that the div still carries the `wp-block-isudev-selling-points` class.
- **Check:** `tools/checks/140-selling-points.php` covers the unwrap. On a
  page, `.isudev-selling-points` must have the points as its direct children.

## Related

- [Selling Point](../selling-point/README.md) — the child block
- [`guides/selling-points.md`](../../../guides/selling-points.md) — theme configuration, classes
- [`CHANGELOG.md`](../../../CHANGELOG.md) — migration notes from `extended-selling-points`
