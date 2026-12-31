# Bento Card — `isudev/bento-card`

A single card inside a [Bento Grid](../bento-grid/README.md) — it cannot be
inserted on its own, and it does not appear in the main inserter.

**Deeper documentation:** [`guides/bento-grid.md`](../../../guides/bento-grid.md)
covers the full `isudev.json` schema for card content defaults.

## Settings

| Setting | Where | Default | What it does |
| --- | --- | --- | --- |
| **Column span** / **Row span** | Sidebar → *Card position*, or drag the card's right/bottom edge | 2×2 (desktop) | How many grid cells the card occupies. Switch the breakpoint switcher above the controls to edit a different device. |
| The card's own content | Canvas | empty | Any block the theme allows (`allowedBlocks` in `isudev.json`). |
| Background, text color, gradient, padding, min-height | Sidebar → *Styles* | none | Native WordPress block supports. |

## Drag to resize

Hover a card to reveal handles on its right and bottom edges. Dragging the
right edge changes its column span (growing the grid itself if the new span
exceeds the grid's current column count, up to 6); dragging the bottom edge changes
its row span.

## Saved markup

Only the inner blocks are saved to `post_content` (`save()` returns
`<InnerBlocks.Content />`); `render.php` builds the one wrapper. Up to 1.19.x
`save()` also stored a `<div class="wp-block-isudev-bento-card">`, which nested a second
wrapper inside the first on the page (with colour, background, padding and min-height on both). Content saved then:

- **Editor:** valid through `savedWrapperDeprecation()`
  (`src/utils/saved-wrapper-deprecation.js`); the div is gone after the next save.
- **Front end, until then:** `render.php` strips the div with
  `IsuDevLibrary\Utils\unwrap_saved_wrapper()` (`includes/utils/saved-wrapper.php`,
  exact class-token match; checked in `tools/checks/56-saved-wrapper.php`).

If a page still shows two nested wrappers, the div lost its
`wp-block-isudev-bento-card` class; open and save the post.

## Related

- [Bento Grid](../bento-grid/README.md) — the container
- [`guides/bento-grid.md`](../../../guides/bento-grid.md) — theme configuration for card content
