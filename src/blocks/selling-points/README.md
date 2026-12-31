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
| **Animate in** | Sidebar → *Settings* | off | Reveals each point with a staggered fade/slide as the block scrolls into view. Without JavaScript the points are simply visible. |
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

Only the inner blocks are saved to `post_content` (`save()` returns
`<InnerBlocks.Content />`); `render.php` builds the one wrapper. Up to 1.19.x
`save()` also stored a `<div class="wp-block-isudev-selling-points">`, which nested a second
wrapper inside the first on the page (so the grid styles hit the wrong element). Content saved then:

- **Editor:** valid through `savedWrapperDeprecation()`
  (`src/utils/saved-wrapper-deprecation.js`); the div is gone after the next save.
- **Front end, until then:** `render.php` strips the div with
  `IsuDevLibrary\Utils\unwrap_saved_wrapper()` (`includes/utils/saved-wrapper.php`,
  exact class-token match; checked in `tools/checks/56-saved-wrapper.php`).
- **Anchor:** a comment attribute declared in `block.json`, since there is no
  saved element to read an `id` from. `render.php` outputs it (core does so for
  dynamic blocks only from WordPress 7.0) and, for posts saved before 7.0,
  falls back to the old div's id (`saved_wrapper_id()`).

## When something looks wrong

- **Points squeezed, overflowing, or one per row on desktop:** check that
  the theme sets the gap via the custom property, not `column-gap`, and
  sets no `grid-column` / `grid-template-columns` of its own; those were the
  pre-1.20 grid and do nothing now.
- **Two nested wrappers on the page:** the content was saved before 1.20
  and `render.php` did not recognise the div. Open and save the post, or
  check that the div still carries the `wp-block-isudev-selling-points` class.
- **Check:** `tools/checks/56-saved-wrapper.php` covers the unwrap. On a
  page, `.isudev-selling-points` must have the points as its direct children.

## Related

- [Selling Point](../selling-point/README.md) — the child block
- [`guides/selling-points.md`](../../../guides/selling-points.md) — theme configuration, classes
- [`CHANGELOG.md`](../../../CHANGELOG.md) — migration notes from `extended-selling-points`
