# Image Step Guide — `isudev/image-step-guide`

A container for step-by-step content: any number of
[Step](../image-step-guide-step/README.md) children, each an image alongside
editable inner blocks.

**Deeper documentation:** [`guides/image-step-guide.md`](../../../guides/image-step-guide.md)
covers the full `isudev.json` schema and the CSS class contract.

## Inserting it

Block inserter → **Widgets** → *Image Step Guide*. It starts with two Step
children; add or remove steps like any other inner block.

## Settings

| Setting | Where | Default | What it does |
| --- | --- | --- | --- |
| **Enlarge on click** | Block toolbar (fullscreen icon) or Sidebar → *Images* | off | Clicking a step's image opens the full-size file in an overlay. |
| **Display style** | Sidebar → *Layout* | List | `List` stacks steps in one column; `Grid` lays them out two per row (one column on narrow screens). |

## Theme-controlled settings

Set under `library` → **`isudev/image-step-guide`** in `isudev.json`:

| What the theme sets | Effect you will notice |
| --- | --- |
| `displayStyle.disable` | Hides the Display style control; the guide always uses `displayStyle.value`. |
| `displayStyle.value` | The fixed display style used when the control is disabled. |
| `imageLightbox.disable` | Hides the Enlarge on click control; the lightbox never activates. |
| `stepLabel.disable` | No label controls anywhere, and no step label renders even on content saved with one. |
| `stepLabel.prefix` / `stepLabel.visible` | Default label prefix and visibility for every step in this guide. Each step can still override both individually. |
| `allowedStepBlocks` | Which blocks a step's content area accepts. |
| `stepTemplate` | The blocks inserted into a new step, in order. |

## Accessibility

The lightbox is a native modal `<dialog>`: focus stays inside, Escape or a click
outside the image closes it, and focus returns to where it was. Each image gets a
real button ("Enlarge image"), so it also opens from the keyboard.

## Troubleshooting

**Clicking an image does nothing.** "Enlarge on click" is off for this guide,
or the theme has set `imageLightbox.disable` in `isudev.json`.

**A step has no image.** Visitors see only its text, at full width (class
`has-no-image`); the media control shows in the editor only.

## Saved markup

Only the inner blocks are saved to `post_content` (`save()` returns
`<InnerBlocks.Content />`); `render.php` builds the one wrapper. Up to 1.19.x
`save()` also stored a `<div class="wp-block-isudev-image-step-guide">`, which nested a second
wrapper inside the first on the page (so in grid display the steps were not grid items). Content saved then:

- **Editor:** valid through `savedWrapperDeprecation()`
  (`src/utils/saved-wrapper-deprecation.js`); the div is gone after the next save.
- **Front end, until then:** `render.php` strips the div with
  `IsuDevLibrary\Utils\unwrap_saved_wrapper()` (`includes/utils/saved-wrapper.php`,
  exact class-token match; checked in `tools/checks/56-saved-wrapper.php`).
- **Anchor:** a comment attribute declared in `block.json`, since there is no
  saved element to read an `id` from. `render.php` outputs it (core does so for
  dynamic blocks only from WordPress 7.0) and, for posts saved before 7.0,
  falls back to the old div's id (`saved_wrapper_id()`).

If a page still shows two nested wrappers, the div lost its
`wp-block-isudev-image-step-guide` class; open and save the post.

## Related

- [Step](../image-step-guide-step/README.md) — the child block
- [`guides/image-step-guide.md`](../../../guides/image-step-guide.md) — theme configuration, classes
- [`CHANGELOG.md`](../../../CHANGELOG.md) — migration notes from `dekode-library/image-step-guide`
