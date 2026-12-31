# Agenda Accordion — `isudev/agenda-accordion`

A container for accordion items, following the
[WAI-ARIA accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/):
keyboard navigation between triggers, and a URL hash that opens an item and
can be bookmarked.

**Deeper documentation:** [`guides/agenda-accordion.md`](../../../guides/agenda-accordion.md)
covers the full `isudev.json` schema and the CSS class contract.

## Inserting it

Block inserter → **Design** → *Agenda Accordion*. It starts with one
[Agenda Item](../agenda-accordion-item/README.md) child; add or
remove items like any other inner block.

## Behavior

By default, more than one item can be open at once, and any open item can be
closed again. A theme can change this in `isudev.json` — see the guide.

## Keyboard support

| Key | Effect |
| --- | --- |
| `Up` / `Down` arrow | Moves focus to the previous / next trigger, wrapping around. |
| `Home` / `End` | Moves focus to the first / last trigger. |

## Linking to an item

The address gets the opened item's hash. An item opens on page load, and when a
link on the same page is followed, for its own hash, its HTML anchor, or an
anchor on anything inside it. An accordion inside an item works on its own.

## Troubleshooting

**An item's content never shows.** The item has nothing to show — its trigger
renders disabled. Text, images, videos, embeds and form fields all count as
content (`has_visible_content()`).

## Saved markup

Only the inner blocks are saved to `post_content` (`save()` returns
`<InnerBlocks.Content />`); `render.php` builds the one wrapper. Up to 1.19.x
`save()` also stored a `<div class="wp-block-isudev-agenda-accordion">`, which nested a second
wrapper inside the first on the page. Content saved then:

- **Editor:** valid through `savedWrapperDeprecation()`
  (`src/utils/saved-wrapper-deprecation.js`); the div is gone after the next save.
- **Front end, until then:** `render.php` strips the div with
  `IsuDevLibrary\Utils\unwrap_saved_wrapper()` (`includes/utils/saved-wrapper.php`,
  exact class-token match; checked in `tools/checks/56-saved-wrapper.php`).

If a page still shows two nested wrappers, the div lost its
`wp-block-isudev-agenda-accordion` class; open and save the post.

## Related

- [Agenda Item](../agenda-accordion-item/README.md) — the child block
- [`guides/agenda-accordion.md`](../../../guides/agenda-accordion.md) — theme configuration, classes
- [`CHANGELOG.md`](../../../CHANGELOG.md) — migration notes from `dekode-library/agenda-accordion`
