# Changelog

## 1.22.0 — 2026-12-31

### Added

- **Admin panel:** search on *Blocks* and *Extensions*, "Used in N places" with
  links for every block, and a question before switching off a block that is in
  use (only then). Inner blocks are collapsed, the open tab is remembered in the
  address, and the *Settings* tab is now *Diagnostics*, which is what it shows.
- **REST `GET /isudev-library/v1/usage`:** where each block is used.
- **Site Header:** a block theme's navigation menu can be the source, the logo is
  picked from the media library, and the editor shows the real logo and menu.
- **Image Step Guide:** images enlarge from the keyboard too, at full size.
- **Agenda Accordion:** a link to an item's anchor, or to anything inside it,
  opens it, also when followed on the same page.

### Fixed

- **Security: Card Excerpt** showed the beginning of password-protected posts.
- **Updates:** a release without its zip no longer makes sites install GitHub's
  source archive, which has no `vendor/` and ended self-updates.
- **Site Header:** the mobile drawer was cut to the header's height on a scrolled
  page; its links could be reached with Tab while closed; white-header colours
  leaked into the drawer; a click on a hover-opened submenu closed it; submenus
  taller than the screen could not be scrolled; tags showed in menu titles.
- **Nested blocks:** an accordion inside an accordion item, and a toggle inside a
  toggle, now open. Accordion items with only an image or video open as well.
- **Toggle Content, Social Share:** the same double wrapper as fixed elsewhere in
  1.20.0, with the same deprecation, so saved posts stay valid.
- **Toggle Content:** default button texts follow the site's language.
- **Bento Grid:** a card wider than the grid at a breakpoint no longer overflows.
- **Social Share:** links have an `href` that works without JavaScript or with
  popups blocked; "copied" shows only after copying worked.
- **Selling Points:** no link inside a link; animated points are visible without
  JavaScript.
- **Image Step Guide:** no grey box in a step without an image.
- **Skip links extension:** a second, core skip link no longer appears on
  WordPress 7.
- **Panel:** an invalid client email is reported instead of dropped silently.

### Changed

- Image Step Guide (theme-facing): the lightbox is a `<dialog>`; a step without
  an image has `has-no-image` and no `__media`; `__media-placeholder` is gone.
- Selling Point (theme-facing): the link text is plain text, not an `<a>`.

## 1.21.0 — 2026-12-29

### Added

- **Extension `core-video-autoplay`** (off by default): a toggle on the core
  Video block that plays the video muted only while it is on screen and puts a
  play/pause button next to the caption. A visitor's pause survives scrolling;
  with reduced motion the video starts only from the button. The button is the
  shared slider button and follows the `--isudev-slider-button-*` properties.

### Changed

- The slider's control button styles moved to `src/utils/slider/_button.scss`,
  shared with that extension. Classes and custom properties are unchanged.

## 1.20.0 — 2026-12-08

### Fixed

- **Selling Points: one wrapper.** `save()` stored a
  `div.wp-block-isudev-selling-points` around the points and `render.php`
  wrapped that again, so the grid styles applied to the outer div while the
  points sat in the inner one (with any anchor `id` and colour classes
  duplicated). `save()` now returns only `<InnerBlocks.Content />`. A block
  deprecation keeps old content valid in the editor and drops the div on the
  next save; until then `render.php` strips it on the front end.
- **Same double wrapper in Bento Grid, Bento Card, Agenda Accordion and
  Image Step Guide.** Their `save()` stored the same div, so on the page the
  bento cards and the grid-display steps were not grid items, and bento cards
  carried their colour, background, padding and min-height twice. Fixed the
  same way; the deprecation (`src/utils/saved-wrapper-deprecation.js`) and the
  unwrap (`IsuDevLibrary\Utils\unwrap_saved_wrapper()`,
  `includes/utils/saved-wrapper.php`) are shared by all five blocks.
- **Selling Points: widths at any gap.** The 60-column grid subtracted 59
  column gaps from the row (0.33px columns at a 20px gap in 1200px), and it
  overflowed once the gaps outgrew the row. Points are now a wrapping flex
  row sized as `share × 100% − gap × (1 − share)`, so spans and
  `is-size-20|25|33|50|75|100` stay exact at any gap.

### Changed

- Selling Points layout (theme-facing): `display: flex` instead of a grid,
  with each point's width from `--isudev-selling-point-share`. Theme rules
  that set `grid-column` on points or `grid-template-columns` on the wrapper
  no longer apply; set `--isudev-selling-point-share` instead. Set the gap
  through `--isudev-selling-points-spacing-column-gap` (theme.json
  `custom.isudev-selling-points.spacing.column-gap`), not `column-gap`.
  Themes that worked around either bug in CSS (e.g. `display: contents` on
  the inner wrapper, own flex sizing) can drop that. Guide:
  `guides/selling-points.md` → *Layout*.
- Selling Points and Image Step Guide: `anchor` is a comment attribute
  declared in `block.json`, and `render.php` outputs it, so the HTML anchor
  survives the wrapper-free save on WordPress 6.7–6.9 too (core renders it
  itself from 7.0). Posts saved on 6.x keep their anchor only in the old
  div's id; `render.php` falls back to it until they are re-saved.
- Themes that styled the inner saved div of any of the five blocks
  (`.isudev-… > .wp-block-isudev-…`) must target the one wrapper instead; its
  children are now the inner blocks.

## 1.19.2 — 2026-11-10

### Fixed

- The Post Card and Post Cards pickers load posts in Site Editor template
  parts. They now use `@isudev/gutenberg` 0.2.1, which leaves string template
  identifiers out of REST post exclusions.

## 1.19.1 — 2026-11-03

### Fixed

- Release: the artifact check no longer rejects `guides/`, which ships since
  1.19.0 with `agents/README.md` and `bin/agents-init.php` for agents in
  consuming projects; it now requires them. 1.19.0 was tagged but never
  published.

## 1.19.0 — 2026-11-03

### Added

- **Post cards** — replaces T2 Featured Content. Guide: `guides/post-cards.md`.
  - `isudev/post-cards`: grid or carousel (shared slider); hand-picked posts
    (toolbar → *Add posts*, `@isudev/gutenberg` post picker) and query slots
    filled by **one** query per block, skipping hand-picked posts and the
    current post; optional *No repeats on this page*; columns per breakpoint.
  - `isudev/post-card`: one post from the theme's template for its post type.
    Works in Post Cards, on its own and inside a Query Loop. Template variant,
    width per breakpoint, card options, and *Edit this card's layout* (detach
    the template into the card as blocks).
  - Templates: `{theme}/isudev/cards/{slug}.php` or the template part
    `parts/card-{slug}.html` (Site Editor → Patterns → **Cards**, Site Editor
    edits win). Slug order `{type}-{variant}`, `default-{variant}`, `{type}`,
    `default`; `Card:` header for labels.
  - Card options registry (`isudev_library/post_card/register_options`):
    boolean, select, text and media options with a card → wrapper → default
    cascade, auto-generated inspector UI, `has-card-*` classes and the
    `isudev/cardOptions` block context. Built-ins: custom title, custom
    excerpt, hide excerpt, custom image.
  - Building blocks `isudev/card-title`, `card-excerpt`, `card-image`,
    `card-slot` (filled by `isudev_library/post_card/slot/{name}`).
  - Hooks: `isudev_library/post_card/template` (one PHP filter switches the
    template on the page and in the editor), `…/classes`, `…/before`,
    `…/after`, `…/render_block`, `…/excerpt`, `isudev_library/post_cards/query_args`;
    JS `isudevLibrary.postCard.optionControl`.
  - The editor preview is the PHP render, batched through
    `POST isudev-library/v1/post-cards/preview` (`edit_posts`).
  - E2E: `e2e/post-cards.spec.js` (hand-picked, query slots, no repeats,
    Query Loop, carousel, mobile stacking, editor preview matches the page).
- **Docs for agents in consuming projects.** `agents/README.md` (consumer rules
  and a generated catalog of every block, extension and hook with its doc) and
  `bin/agents-init.php`, which vendors it into a project as
  `.agents/vendor/isudev-library.md` and adds a pointer to its `AGENTS.md`
  (`--check` for CI). `tools/checks/320-agents-catalog.php` fails when the
  catalog is stale or a hook is undocumented.

### Changed

- `guides/` now ships in the release zip.
- `@isudev/gutenberg` ~0.2.0 (post picker suite).
- The accessibility statement extension's README names its `url` and `link`
  filters in full.

## 1.18.0 — 2026-10-16

### Added

- **Client dashboard** (IsuDev Library → Dashboard, off by default): two
  dashboard widgets, each switchable.
  - **Content overview:** a row per content type with its own menu icon,
    total, counts by status linking to the filtered list, View all / Add new;
    Media last. Choose the types shown; new ones show by default.
  - **Support:** isudev.com and support@isudev.com, and a request form (email,
    subject, problem type, description). It sends an HTML email to support with
    Reply-To set to the sender and a copy to the sender; the email field
    defaults to the client email set in the tab. One request per user per
    minute. See `includes/dashboard/README.md`.
- **Extension settings in the panel.** An extension declares `settings` fields
  (`boolean`, `text`, `email`, `post_types`) in its descriptor; the panel
  shows them under the enabled extension. `Extensions::setting()` reads
  `isudev.json` first (shown locked in the panel), then the panel.
  `featured-image-column` is the first: hide the column per post type and set
  the user image meta key.

### Changed

- The main README's extension table lists every extension again.

## 1.17.0 — 2026-10-16

### Added

Twenty new extensions, all off by default. Each has a README in its directory.

- **Admin experience:** `featured-image-column` (thumbnail column on post
  list screens and, with `users.metaKey`, on Users; aspect ratio, max height
  and width per post type in `isudev.json`), `reset-admin-dashboard` (removes
  core and common plugin dashboard widgets; PHP and browser warnings stay).
- **Content:** `disable-feeds` (every feed answers the theme's 404),
  `remove-post-category`, `remove-post-tags` (keep posts, drop the taxonomy;
  unused taxonomies leave the front end, REST, sitemaps and the inserter).
- **Block editor:** `disable-block-directory`, `disable-openverse`,
  `disable-fit-text`, `disable-custom-css` (removes the UI **and** stops saved
  user CSS from loading; theme CSS keeps working), `remove-core-block-styles`
  (keep-list in `isudev.json`), `remove-core-patterns`.
- **Core blocks:** `button-icon` (icon before/after the Button text, size,
  icon-only with the text kept for screen readers; reads T2's attributes as a
  fallback), `core-accordion-custom-icons`, `core-accordion-faq-schema`
  (FAQPage JSON-LD through Yoast, Rank Math or standalone),
  `core-accordion-hash-navigation` (stable `#question` links).
- **Security:** `disable-xmlrpc` (403 for every `xmlrpc.php` request, not only
  the authenticated methods), `disable-application-passwords`,
  `redirect-authors` (author archives 404 before core's canonical redirect
  leaks the login; REST user lists, oEmbed author and the users sitemap closed).
- **Accessibility:** `accessibility-statement-page` (Settings → Accessibility
  statement, Polish *deklaracja dostępności* template following the gov.pl
  structure, EU model template, block bindings source for footer links, Site
  Health test).
- **Theme:** `disable-emoji`, `enqueue-theme-block-styles` (per-block theme
  stylesheets from `build/blocks/<namespace>/<block>.css`).
- Extension categories **Block editor**, **Core blocks**, **Security** and
  **Theme**; `Extensions::setting()` for per-extension `isudev.json` settings
  and `Extensions::enqueue_build()` for extension scripts built from
  `extensions/<slug>/src/<entry>.js`.

### Changed

- **`disable-posts` now switches off everything tied to posts:** every post
  URL, archive (date, author, category, tag, format) and posts feed answers 404,
  posts leave XML-RPC, sitemaps (core and Yoast) and the inserter (Latest Posts,
  Archives, Calendar, Categories, Tag Cloud), the Query Loop defaults to pages,
  and Site Health warns when the homepage shows latest posts. The `taxonomies`
  filter default now also includes `post_format`.

### Fixed

- **`disable-comments`:** a comments feed answered 404 with an RSS body; it now
  serves the theme's 404 page.

## 1.16.2 — 2026-10-16

### Fixed

- **Panel toggles no longer undo each other.** Every block or extension toggle
  rewrote the whole option array, so two overlapping requests (a quick second
  click) lost one change and the switch flipped back. Writes now take a MySQL
  named lock and re-read the option inside it; the panel queues toggles one at
  a time, flips the switch immediately and ignores stale reloads.

## 1.16.1 — 2026-10-07

### Changed

- **`disable-comments` refuses the spam endpoints outright.** A `POST` to
  `wp-comments-post.php`, a trackback (`wp-trackback.php`, `/trackback/` URLs)
  or `POST /wp/v2/comments` for a disabled post type now gets a bare `403`
  before core looks up the post or runs spam checks, instead of a themed
  "comments are closed" page. Anonymous REST and XML-RPC comments are forced
  off and `wp.newComment` is removed from XML-RPC.

## 1.16.0 — 2026-10-07

### Added

- **Extension `disable-comments`** (Content, off by default): closes comments
  and pingbacks on every post type, hides existing comments and comment
  blocks, removes Comments, Settings → Discussion and the admin-bar bubble,
  404s comment feeds, drops the `X-Pingback` header and XML-RPC pingback
  methods. Filters `isudev_library/extensions/disable_comments/post_types`
  (keep e.g. `product` for WooCommerce reviews) and
  `isudev_library/extensions/disable_comments/blocks`.
- **Extension `wrap-html-block`** (Content, off by default): wraps the
  rendered Custom HTML block in `<div class="wp-block-html">`, so markup and a
  trailing `<script>` are one layout item. Filter
  `isudev_library/extensions/wrap_html_block/class`.

## 1.15.0 — 2026-10-07

### Added

- **Shared slider** for every carousel-style block: a PHP shell
  `IsuDevLibrary\Utils\Slider\render()` (`includes/utils/slider.php`) and a
  thin JS wrapper `src/utils/slider/` around **Embla Carousel 8.6.0** (+
  Autoplay and Auto Scroll plugins, exact-pinned). Blocks import the
  wrapper, never Embla. It provides region/slide semantics, prev/next (disabled
  at the ends without loop), dot buttons with `aria-current`, Left/Right keys,
  RTL, lazy init, a pause control whenever anything moves, pause on hover,
  keyboard focus, drag and off-screen, and no motion with reduced motion.
  Slide widths come from CSS (`--isudev-slider-slides`). Class contract
  `isudev-slider`, `__viewport`, `__container`, `__slide`, `__controls`,
  `__button` (`__prev`, `__next`, `__pause`), `__dots`, `__dot`; states
  `is-ready`, `is-static`, `is-playing`, `is-paused`, `is-dragging`,
  `has-autoplay`, `has-auto-scroll`; custom properties `--isudev-slider-*`,
  each from `theme.json` `custom.isudev-slider.*` first. See
  `guides/slider.md`. Checked by `tools/checks/55-slider.php`.
- Icons `chevronLeft`, `chevronRight`, `pause`, `play` in the icon registry.

### Changed

- **`isudev/google-reviews` carousel moved from Swiper to the shared
  slider.** `view.js` dropped from 70.9 KB (21.4 KB gzip) to 27.7 KB
  (10.1 KB gzip) and `view.css` from 13.1 KB (3.9 KB gzip) to 3.4 KB
  (0.9 KB gzip). Attributes, modes, cards per view (1 → 2 → 4 → 5;
  continuous 1.5 on phones), loop, the classic controls and reduced-motion
  behaviour are unchanged. Continuous mode now has a visible pause button
  (WCAG 2.2.2) and also pauses on mouse hover and keyboard focus.
- The rating stars in review cards are `role="img"`, so their `aria-label`
  is announced (it was a prohibited attribute on a plain `<span>`).

### Breaking — themes that styled the Google Reviews carousel

- Removed classes: `swiper`, `swiper-initialized`, `swiper-wrapper`,
  `swiper-slide`, `swiper-button-prev`, `swiper-button-next`,
  `swiper-pagination` (and Swiper's bullets) and the
  `data-google-reviews-slider` / `data-slider-mode` attributes. Swiper's own
  CSS no longer loads.
- In carousel mode `.isudev-google-reviews__list` is a `<div>`
  (`.isudev-slider__container`) and every `.isudev-google-reviews__item` a
  `<div>` (`.isudev-slider__slide`), not `<ul>`/`<li>`. The grid (carousel
  off) is unchanged.
- The carousel's `aria-label` ("Customer reviews") moved from the outer
  `<section>` to the carousel region (`.isudev-google-reviews__viewport`).
- Migration: `.swiper-wrapper` → `.isudev-slider__container`,
  `.swiper-slide` → `.isudev-slider__slide`,
  `.swiper-button-prev/next` → `.isudev-slider__prev/next`,
  `.swiper-pagination` / `.swiper-pagination-bullet(-active)` →
  `.isudev-slider__dots` / `.isudev-slider__dot` (`[aria-current="true"]`),
  `.swiper-initialized` → `.is-ready`. Set the gap and cards per view with
  `--isudev-slider-gap` / `--isudev-slider-slides` on
  `.isudev-google-reviews__viewport`, not slide widths.

## 1.14.1 — 2026-10-06

### Added

- **Polish translation** shipped in the plugin: `languages/isudev-library-pl_PL`
  `.po`, `.mo`, `.l10n.php` and the per-script JSON for every editor script,
  covering PHP strings, block names, descriptions and keywords, and editor
  controls. `Loader` now points every block script at `languages/` with
  `wp_set_script_translations()` — core registers block.json scripts without
  that path, so editor strings never translated from the plugin's own files.
  The text domain loads at `init` priority 1, before blocks register.
  `npm run i18n:build` compiles everything; `tools/checks/170-translations.php`
  fails on an untranslated or uncompiled string.

### Changed

- Every block's title and description is now a plain, editor-facing sentence
  about what the block does. Renamed titles: *Agenda Accordion Item* →
  *Agenda Item*, *Read More Block* → *Read More*, *Site Header Block* →
  *Site Header*, *Social Share Network* → *Share Button*, *Sidebar layout:
  content* → *Main content*, *Sidebar layout: sidebar* → *Sidebar*. Block
  names (`isudev/*`), markup and classes are unchanged.
- The Google reviews badge count uses plural forms ("1 review", "2 reviews"),
  so languages with several plurals read correctly.
- The selling point icon picker's "Select icon" placeholder is translatable.

## 1.14.0 — 2026-10-06

### Added

- **Content with sidebar** block family: `isudev/content-sidebar` with its
  two locked children `isudev/content-sidebar-main` and
  `isudev/content-sidebar-aside` (rendered as `<aside>`). Attributes
  `sidebarPosition` (`right`|`left`), `mobilePosition` (`bottom`|`top`),
  `sticky` (default on), align wide (default) or full. Flex layout, stacks
  below 960px, sticky sidebar from 960px. Class contract
  `isudev-content-sidebar` / `__main` / `__aside`, `is-sidebar-*`,
  `is-mobile-sidebar-*`, `has-sticky-sidebar`; custom properties
  `--isudev-content-sidebar-{gap,main-basis,aside-basis,main-gap,aside-gap,sticky-offset}`
  (each from `theme.json` `custom.isudev-content-sidebar.*` first) and the
  shared `--isudev-sticky-offset`; the admin bar height is always added to
  the sticky offset. `isudev.json`: `enabled`, and
  `sidebarPosition` / `mobilePosition` / `sticky` each as
  `{ "disable": bool, "value": … }`. Ported from a project block
  (`pcfix/content-sidebar`); see the block README for the class contract.
- `isudev/selling-point` supports background and text colour (core colour
  support, no gradients or link colour), applied on `.isudev-selling-point`.
  The wrapper `isudev/selling-points` supports are unchanged.

### Fixed

- The selling point icon on the editor canvas showed the icon's name
  ("Laptop") inside a button. It now looks like the front end — only the
  icon, at the grid's icon size, no button chrome — while keeping the name
  in the button's accessible label, a visible focus ring, and the
  "Select icon" placeholder when nothing is picked.

## 1.13.0 — 2026-09-24

### Added

- **Button colour for outline and link styles** extension (`button-color`,
  off by default). Copies the colour picked on a Button block to
  `--isudev-button-color` on its `.wp-block-button` wrapper, on the site and
  in the editor canvas, so a theme can draw outline and text-only buttons —
  and their icons — in that colour. Removes core's Outline style from the
  editor, which renders as a filled button once a colour is picked. Filters:
  `isudev_library/extensions/button_color/property`,
  `isudev_library/extensions/button_color/remove_core_outline`.
- Extensions may ship a static `editor.js` (no build step, WordPress
  globals), enqueued from `boot()`; documented in `extensions/README.md`.

### Changed

- `AGENTS.md`: comments are written for agents, and every change updates the
  README of what it touches — its upstream couplings, the contract a theme
  relies on, and how to check it.

## 1.12.0 — 2026-09-12

### Fixed

- The published release zip no longer omits `src/`. It is runtime code,
  not build input — `Registry::descriptors()` globs
  `src/blocks/*/block.php` and the Loader requires each block's bootstrap
  files from there — so a zip without it registered zero blocks. The cause
  was a second exclude list, hand-maintained inside the release workflow
  and checked by nothing, while `.distignore` was correct all along.
  There is now one list: the workflow packs from `.distignore`.
- Releases failed whenever CI's rebuild matched the committed `build/`.
  The tagging step ran an unconditional `git commit`, which exits 1 with
  nothing staged and, under `bash -e`, took the whole release down. It now
  commits only when the rebuild actually differs.

### Changed

- **Releases are cut from a tag**, not from a push to `main` that happens
  to touch the version header. Push `vX.Y.Z`, or dispatch the workflow
  manually. The old trigger published whatever `main` held the moment the
  version line changed; on the sibling wp-content-bridge project that
  shipped a release built from a rename commit alone, missing the feature
  work that landed in the follow-up commit.
- A tag that disagrees with the plugin header now fails the release
  instead of publishing the artifact under a version it does not contain.
- The release body is the matching `CHANGELOG.md` section, and a version
  with no changelog entry fails the release. Previously the body was a
  bare commit list from `generate_release_notes`.
- CI builds on Node 22, matching `.nvmrc` and `package.json` engines.
  It was pinned to 20, which cannot run this project's stylelint.

### Added

- The release workflow asserts its own artifact before publishing: every
  runtime path present, at least one block and one extension descriptor
  discoverable, and no `docs/`, `guides/`, `e2e/`, `tools/`, `.agents/`,
  `.claude/`, `AGENTS.md` or build configuration anywhere in it. Roughly
  580 KB of development files previously shipped to every install.
- `tools/checks/60-dist.php` guards the single-list invariant: it fails if
  the workflow grows a second inline exclude list, if it stops packing
  from `.distignore`, or if the one documented exception — re-including
  `vendor/`, without which the plugin cannot recognise a release-zip
  install and self-update — is missing or ordered after the exclusions.

## 1.11.0 — 2026-09-11

### Added

- **Extensions**: a third thing the plugin ships, alongside blocks and
  settings, with its own tab in the admin panel. Extensions are
  quality-of-life features that are not blocks — an admin column, a post
  type rename, a plugin integration — each one switchable, grouped by
  category, and **off by default**. A block only appears once an editor
  inserts it; an extension changes the admin or the front end the moment
  it loads, so enabling one is the operator's decision.
- Eight extensions, each with its own `README.md` and its interesting
  values behind filters:
  - **Last edited column** (Admin experience) — a sortable "Last edited"
    column on post type list screens: who changed a post and when.
  - **Show template name** (Admin experience) — the assigned page template
    as a badge next to the title.
  - **Site logo in General settings** (Admin experience) — a logo picker on
    Settings → General, writing the theme's own `custom_logo` theme mod
    rather than storing a second logo.
  - **Disable posts** (Content) — hides the built-in Posts post type, its
    categories and tags, from the admin and the front end.
  - **Rename posts to articles** (Content) — relabels Posts as Articles;
    the words are filterable, so one extension covers News, Stories or
    anything else.
  - **Skip links** (Accessibility) — a keyboard-only shortcut list after
    `<body>`, replacing the core block theme skip link so there are not two
    skip mechanisms in one tab order.
  - **Gravity Forms block wrapper** (Plugin integrations) — gives the form
    block the wrapper element it does not render, so a theme has something
    to style.
  - **Lock the Gravity Forms block theme** (Plugin integrations) — pins
    every form block to one theme and hides the theme picker.
- An extension can declare a third-party dependency (`requires`, detected
  by class or function). An extension whose plugin is inactive cannot be
  enabled at all — the panel shows it as unavailable rather than letting it
  be switched on to do nothing.
- `GET /isudev-library/v1/extensions` and
  `POST /isudev-library/v1/extensions/<slug>`, gated by the same
  `show_admin` check as the block endpoints.
- `isudev.json` can pin an extension on or off under
  `library.extensions.<slug>.enabled`, exactly as it can a block, which
  locks the panel toggle.
- `tools/check.php` covers the new registry and, for every extension
  shipped, verifies the descriptor normalizes, the slug matches its
  directory, the category is known, the bootstrap files exist, the boot
  callback is callable once they load, and the README is present. The
  `.distignore` check now covers `extensions/` too — it is runtime code,
  the same trap `src/` fell into.

## 1.10.0 — 2026-08-14

### Added

- The admin panel's Blocks tab now groups a parent block with the inner
  blocks that `require` it into a single card: a "Parent" badge on the
  parent row, an "Inner blocks — N of M enabled" divider, and each child
  nested underneath with a connecting rule. Previously every block —
  parent and child alike — was its own flat card in one list.
- A summary bar ("N of M blocks enabled") with "Enable all" / "Disable
  all" buttons above the block list. Both send one request per block,
  sequentially rather than in parallel, because the toggle endpoint reads,
  mutates and writes back the whole options array per request — concurrent
  requests could otherwise silently drop one block's change.
- When a parent block is disabled, its inner-blocks section dims and its
  count line reads "Unavailable while parent is disabled" instead of a
  count.

### Changed

- The page-level explanation of what disabling a block does now appears
  once, under the panel's title, instead of being repeated under every
  unlocked block's toggle. Per-card notices are now reserved for the
  locked states that actually differ block to block (managed in
  `isudev.json`, always enabled, or waiting on a disabled parent).

## 1.9.0 — 2026-08-14

### Added

- Block `isudev/google-reviews`: reviews from the WP Google Review Slider
  plugin, as a card grid or a carousel.
- Block `isudev/google-reviews-header`: a Google account's rating, logo and
  a "Rate us" button.
- Block `isudev/google-reviews-badge`: a compact rating badge linking to the
  account's Google Maps profile.
- `GET /isudev-library/v1/google-review-accounts`, a new REST endpoint
  gated by `edit_posts` (narrower than this plugin's other,
  `manage_options`-gated endpoints) that all three blocks' editor UIs use to
  populate their account picker.
- `swiper` added as a direct dependency, bundled into
  `isudev/google-reviews`'s `view.js`/`view.css`.
- `includes/google-reviews/`: database access and pure render helpers
  shared by all three blocks, loaded unconditionally like this plugin's
  other core infrastructure. See `guides/google-reviews.md` for why these
  three sibling blocks needed a shared `includes/` module where every
  previous multi-block port here used a parent block's own `inc/`.

### Migrated from `isudev-google-reviews`

Ported from `kormas-isu`'s standalone `isudev-google-reviews` plugin. There
is no compatibility layer: content has to be re-inserted.

- **Requires the WP Google Review Slider plugin**, same as the source — the
  one deliberate exception to this plugin's "no runtime dependency on any
  other plugin" rule, because these blocks render an existing plugin's data
  rather than fetching anything themselves. Every block's `render.php`
  checks for that plugin's `WPREV_GOOGLE_PLUGIN_DIR` constant and renders
  nothing without it.
- **No T2 dependency.** The source's carousel block depended on a `swiper`
  script/style handle a theme (T2) registered and shared; this plugin
  bundles Swiper itself instead. See `guides/google-reviews.md`.
- **The header block's three flat `logoId` / `logoUrl` / `logoAlt`
  attributes become one `logo` object attribute**, matching
  `isudev/read-more`'s shape, and use `@isudev/gutenberg`'s `MediaControl`
  in the editor instead of `@t2/editor`'s raw `MediaUpload` /
  `MediaUploadCheck`.
- UI strings are translated from the source's hardcoded Polish to English
  `__()` source strings, matching every other block in this plugin, and the
  editor's rating-number preview formatting no longer hardcodes the
  `pl-PL` locale.
- PHP namespace changed from `IsuDev\GoogleReviews\*` to
  `IsuDevLibrary\Blocks\GoogleReviews*` / `IsuDevLibrary\GoogleReviews`, and
  textdomain from `isudev-google-reviews` to `isudev-library`. The block
  names themselves (`isudev/google-reviews*`) were already correctly
  namespaced and are unchanged.

## 1.8.0 — 2026-08-14

### Added

- Block `isudev/selling-points`: a container for selling points in a
  responsive grid, with optional reveal-on-scroll.
- Block `isudev/selling-point`: a single point — icon, image, badge, title,
  description and link, each independently toggleable by the theme — nested
  inside `isudev/selling-points`.
- `features`, `iconSize`, `imageSize`, `defaultColumns` and `template`
  config keys under `isudev/selling-points` in `isudev.json`. See
  `guides/selling-points.md`.

### Migrated from `extended-selling-points`

Ported from `kormas-isu`'s standalone `extended-selling-points` plugin, at
the user's request renamed from `t2/extended-selling-points` /
`t2/extended-selling-point` to `isudev/selling-points` / `isudev/selling-point`
— dropping both the leftover `t2/` namespace and the "extended-" prefix.
There is no compatibility layer: content has to be re-inserted.

- **No T2 dependency.** `T2\Config\get_config_variable()` / `@t2/editor`'s
  `getConfig()` are replaced by `isudev.json` through `IsuDevLibrary\Config`
  / `getBlockConfig()`; `T2\Icons\get_icon()` and `@t2/editor`'s
  `BlockIconSelector` are replaced by the shared `IsuDevLibrary\Utils` icon
  registry and `@isudev/gutenberg`'s `IconSelect`; `@t2/editor`'s
  `MediaSuitePicker` / `MediaSuiteViewer` are replaced by
  `@isudev/gutenberg`'s `MediaControl`; the point's hand-rolled `link-popup`
  component is replaced by `@isudev/gutenberg`'s `BlockLinkControl`. See
  `guides/selling-points.md`.
- **The point's `mediaId` attribute becomes a `media` object attribute**,
  matching `isudev/read-more`'s shape.
- **The point's `link` shape changes** from `{ rel, url, linkTarget, nofollow }`
  to `{ url, opensInNewTab, nofollow, … }`, matching every other link
  attribute in this plugin. `render.php` rebuilds `target` / `rel` from
  `opensInNewTab` / `nofollow` itself instead of trusting a client-supplied
  `rel` string verbatim, the same hardening `isudev/read-more` already
  applies.
- UI strings are translated from the source's hardcoded Polish to English
  `__()` source strings, matching every other block in this plugin.
- Dropped: the `t2AddBeforeAfter` block support (T2-specific, no equivalent
  here); the two named block styles ("ciemny"/dark, "accent"), which shipped
  no CSS of their own and depended entirely on T2 theme styles that don't
  exist in this plugin; and a `templateLock` destructured from attributes in
  the source's `edit.js` that was never declared in `block.json` — always
  `undefined`, and so already dead code before this port.
- Context keys reaching the point from the wrapper (`headingLevel`,
  `iconSize`, `renderTitlesAsHeadings`) are renamed to
  `isudev/sellingPoints*`-prefixed context keys, avoiding collisions with
  unrelated blocks that might otherwise provide same-named, unprefixed
  context on the same page — matching every other block context key in this
  plugin.

## 1.7.0 — 2026-08-14

### Added

- Block `isudev/bento-grid`: a responsive CSS grid layout with a
  five-layout picker, per-breakpoint columns and gap, and a grid guide
  overlay in the editor.
- Block `isudev/bento-card`: a single grid cell, resizable by dragging its
  right/bottom edge, with dual binding that grows the parent grid when a
  card's span exceeds its current column count.
- `customVariations` config key under `isudev/bento-grid`, and
  `allowedBlocks` / `template` / `templateLock` under `isudev/bento-card`,
  in `isudev.json`. See `guides/bento-grid.md`.
- `@wordpress/hooks` added as an explicit dependency, for the
  `isudevLibrary.bentoGrid.*` JS filters.

### Migrated from the standalone `isudev/bento-grid` plugin

Ported from `kormas-isu`'s standalone `bento-grid` plugin. Unlike this
plugin's other ports, the block names were already `isudev/bento-grid` and
`isudev/bento-card` and the CSS classes already `isudev-bento-*`, so neither
changed.

- **No `@t2/editor` dependency.** The source's `DevicePanelBody` component is
  replaced by `@isudev/gutenberg`'s `useBreakpoint()` (synced to and from the
  editor's own device preview) and `BreakpointSwitcher`. The attribute shape
  is unchanged — `columns` / `gap` / `gridColumn` / `gridRow` stay single
  objects keyed by breakpoint, rather than being reshaped into
  `ResponsiveControl`'s per-breakpoint-suffix attributes, because the grid
  needs every breakpoint's value at once (to clamp card spans when columns
  shrink) and the card needs dual-binding with its parent — neither fits
  `ResponsiveControl`'s one-control-at-a-time model. See
  `guides/bento-grid.md`.
- **No `@helpers` dependency.** `getLibraryBlockConfig()` is replaced by
  `getBlockConfig()` in `src/utils/config.js`, reading `isudev.json` through
  the same `window.isudevLibraryConfig` bridge every other block in this
  plugin uses.
- JS filter names are renamed from `isudev.bentoGrid.*` to
  `isudevLibrary.bentoGrid.*`, matching this plugin's own naming rather than
  the source's.
- UI strings are translated from the source's hardcoded Polish to English
  `__()` source strings, matching every other block in this plugin and
  correct WordPress i18n practice — msgids are meant to be the neutral
  source text, not a specific locale's translation.
- Card content config keeps its own source shape (`isudev/bento-card`'s own
  key in `isudev.json`, not the grid's), unlike the parent/child config
  sharing `isudev/social-share` and `isudev/social-share-network` use — the
  grid's layout and the card's content defaults are independent concerns,
  and the source's own `library.json` schema already treated them that way.

## 1.6.0 — 2026-08-14

### Added

- Block `isudev/agenda-accordion`: a WAI-ARIA accordion container — keyboard
  navigation between triggers, and a URL hash that opens an item and can be
  bookmarked.
- Block `isudev/agenda-accordion-item`: a single accordion item — a trigger
  with a title, optional date and excerpt, and collapsible content — nested
  inside `isudev/agenda-accordion`.
- `allowMultiple`, `allowToggle`, `icons`, `allowedBlocks`, `template` and
  `excerpt.insideTrigger` config keys under `isudev/agenda-accordion` in
  `isudev.json`. See `guides/agenda-accordion.md`.
- A `chevronUp` icon in the shared registry, for the accordion item's
  expanded-state default.

### Migrated from `agenda-accordion`

Ported from the standalone `dekode-library/agenda-accordion` plugin. There is
no compatibility layer: the `dekode-library/agenda-accordion*` block names
are gone, and content has to be re-inserted.

- CSS classes are renamed from `dekode-library-agenda-accordion*` to
  `isudev-agenda-accordion*`, and `--dekode-library-agenda-accordion-*`
  custom properties to `--isudev-agenda-accordion-*`. As in the source, the
  item block ships no stylesheet of its own — every rule for its markup lives
  in the wrapper's `style.scss` / `editor.scss`.
- **No T2 dependency.** The source read icon and layout settings through
  `T2\Config\get_config_variable()` against `t2.json` and rendered icons
  through `T2\Icons\icon()` / `T2\Icons\get_icon()`. This plugin's own
  `isudev.json` / `IsuDevLibrary\Config` and the shared
  `IsuDevLibrary\Utils` icon registry replace both, the same as every other
  block in this plugin.
- **The default content template no longer depends on `allowedBlocks` being
  set.** The source only inserted its default "Write description…" paragraph
  when a theme had also restricted `allowedBlocks`
  (`template = !isEmpty(ALLOWED_BLOCKS) ? TEMPLATE : []`), so an
  unrestricted accordion silently lost its placeholder content. This port
  applies the template unconditionally.
- `--theme--text-color`, a T2 theme custom property with no equivalent here,
  is replaced by `var(--wp--preset--color--contrast, currentColor)`
  wherever the source used it (the item border and the content panel's
  decorative top rule).
- Six context keys become one. The source threaded icon/layout config
  (`layout.icons.size` / `.closed` / `.open`) by reading `t2.json` directly
  from the item's own PHP, with no context wiring at all — this port makes
  those the same one-key-per-feature `isudev/agenda-accordion` config keys
  the `isudev/social-share*` blocks already use, reached from the item via
  `get_block_config()` / `getBlockConfig()`, plus one real context key
  (`isudev/agendaAccordionNamespace`) for variation-scoped resolution.

## 1.5.0 — 2026-08-14

### Added

- Block `isudev/image-step-guide`: a container for step-by-step content, any
  number of `isudev/image-step-guide-step` children.
- Block `isudev/image-step-guide-step`: a single step — an image alongside
  editable inner blocks — nested inside `isudev/image-step-guide`.
- `displayStyle`, `imageLightbox` and `stepLabel` config keys, plus
  `allowedStepBlocks` / `stepTemplate`, under `isudev/image-step-guide` in
  `isudev.json`. See `guides/image-step-guide.md`.

### Migrated from `image-step-guide`

Ported from the standalone `dekode-library/image-step-guide` plugin. There is
no compatibility layer: the `dekode-library/image-step-guide*` block names
are gone, and content has to be re-inserted.

- CSS classes are renamed from `dekode-image-step-guide*` to
  `isudev-image-step-guide*`, styled as this plugin's own classes rather than
  `.wp-block-isudev-image-step-guide`, so the styles survive a future block
  rename. As in the source, the step block ships no stylesheet of its own —
  every rule for its markup lives in the wrapper's `style.scss` /
  `editor.scss`, since a step can only ever exist inside the wrapper.
- **The image lightbox is a from-scratch reimplementation**, not a port. The
  source built an `<!-- wp:image {"lightbox":{"enabled":true}} --> `comment
  and ran it through `do_blocks()` to borrow core's own lightbox, gated
  behind `version_compare( $wp_version, '6.4', '>=' )`. This plugin implements
  its own small overlay in `view.js` instead — no WordPress version check, no
  `do_blocks()`, no dependency on `core/image`'s internal markup. The
  `dekode-library/image-step-guide/image/size` and
  `…/step/image/html` PHP filters this replaced are gone; the rendered image
  size is a fixed `large`, matching every other image this plugin renders.
- **The step's three flat `mediaId` / `mediaUrl` / `mediaAlt` attributes
  become one `media` object attribute**, matching `isudev/read-more`'s shape,
  and use `@isudev/gutenberg`'s `MediaControl` in the editor instead of
  `@t2/editor`'s `MediaSuite`.
- **Config is read live, not baked into attributes.** The source copied
  `library.json`-equivalent values into the wrapper's own attributes once, on
  mount, via three `useEffect` hooks. This port reads `isudev.json` live
  through `get_block_config()` / `getBlockConfig()` at render and edit time
  instead, like every other block in this plugin — a theme config change now
  applies immediately, including to already-inserted content.
- **Six context keys become one.** The source threaded
  `stepAllowedInnerBlocks`, `stepTemplate`, `stepLabelPrefix`,
  `stepLabelVisible`, `displayStyle` and `useImageLightbox` from wrapper to
  step as block context. Only `_namespace` (`isudev/imageStepGuideNamespace`)
  remains: the rest are config reads under the wrapper's block name from the
  step block, the same pattern `isudev/social-share-network` already uses.
- **The source's per-namespace variation-switching JS is gone.** The source's
  `edit.js` special-cased `getVariation()` / `getVariationLibSettings()` to
  swap `stepTemplate` / `stepAllowedInnerBlocks` based on which registered
  variation's `displayStyle` matched. This plugin's existing generic
  `IsuDevLibrary\Variations` system already covers registering variations
  from `isudev.json` for any block with `'variations' => true`; no
  block-specific code is needed.
- The step's numbered label badge still uses a pure CSS counter on the
  frontend, and a JS-computed number in the editor (where the counter is
  suppressed) — unchanged from the source.

## 1.4.0 — 2026-08-14

### Added

- Block `isudev/toggle-blocks`: a collapsible toggle — a button that shows or
  hides any inner blocks placed inside it. Unlike `isudev/social-share`, it
  has no fixed child; any block may go inside.
- `iconPosition` and `icons.open` / `icons.close` config keys under
  `isudev/toggle-blocks` in `isudev.json`, resolved through
  `Config\get_block_config()` and its JS mirror, including variation scoping.

### Migrated from `toggle-blocks`

Ported from the standalone `dekode-library/toggle-blocks` plugin. There is no
compatibility layer: the `dekode-library/toggle-blocks` block name is gone,
and `isudev/toggle-blocks` content has to be re-inserted.

- CSS classes are renamed from `toggle-block*` to `isudev-toggle*`, styled as
  this plugin's own classes rather than `.wp-block-isudev-toggle-blocks`, so
  the styles survive a future block rename.
- Frontend `CustomEvent`s are renamed from `dekode/toggle:open` /
  `dekode/toggle:close` to `isudev/toggle:open` / `isudev/toggle:close`.
- The CSS custom property driving the animation duration is renamed from
  `--toggle-speed` to `--isudev-toggle-speed`.
- No `T2\Icons\get_icon()` or `window.t2.editor.Icon` integration: icons come
  from the shared `IsuDevLibrary\Utils` registry and
  `@isudev/gutenberg`'s `Icon` component, matching every other block in this
  plugin.
- The source's `_namespace`-scoped `iconPosition` and `icons` config read
  through `DekodeLibrary\Config\get_library_block_config()` under the block's
  own key, `dekode-library/toggle-blocks`; the equivalent keys here live
  under `isudev/toggle-blocks` and go through `IsuDevLibrary\Config`, this
  plugin's own config reader, unlike the social share blocks, which read the
  parent's key for both blocks.
- `settings.allowedInnerBlocks` / `settings.template` / `settings.templateLock`
  from the source's config are dropped: any block can go inside, with no
  fixed template. The source config surface was never used to restrict
  content in practice.
- `buttonStyle` still applies a `core/button` style (`is-style-*`) to the
  toggle button, unchanged from the source.
- The manually-declared `anchor` attribute is dropped: `supports.anchor: true`
  already gives the block one, via WordPress core's own handling.

## 1.3.0 — 2026-08-11

### Added

- Block `isudev/social-share`: a container for social share buttons, with an
  optional prefix (above, before or after the icons) and a template of
  `isudev/social-share-network` children whose defaults and allowed set come
  from `isudev.json`.
- Block `isudev/social-share-network`: a single share button for one of
  twelve networks (Facebook, X, LinkedIn, WhatsApp, Bluesky, Threads,
  Mastodon, Substack, email, copy link, print, and the native "system"
  share sheet via the Web Share API).
- Twelve icons in the shared registry: the eight platform glyphs
  (`socialFacebook`, `socialX`, `socialLinkedin`, `socialWhatsapp`,
  `socialBluesky`, `socialThreads`, `socialMastodon`, `socialSubstack`,
  prefixed because `isudevIcons` is a namespace shared with other `isudev-*`
  plugins) and four plain UI icons (`email`, `link`, `print`, `share`).
- `Config\boot()` publishes the merged `isudev.json` `library` subtree to the
  block editor as `window.isudevLibraryConfig`, and `src/utils/config.js`
  mirrors `Config\resolve_block_value()` in JS so `edit.js` files can read the
  same config the PHP side reads at render time.

### Migrated from `share-to-social-media`

Ported from the standalone `dekode-library/share-to-social-media` plugin.
There is no compatibility layer: the `dekode-library/share-to-social-wrapper`
and `dekode-library/share-to-social-network` block names, and the `T2`
integration they depended on, are gone. `isudev/social-share*` content has to
be re-inserted.

- **Action networks render `<button type="button">`, not `<a href>`.** `link`,
  `print` and `system` perform an action rather than linking anywhere; the
  source's `href="#"` for print was a link to nowhere pretending to be a
  destination.
- **No `title` attribute.** The source set `title` and `aria-label` to the
  same string on every button. `aria-label` is now added only when the label
  is not already visible as text, instead of always duplicating it.
- `networkLabel.allowCustom` is dropped: the source's `constants.js` resolved
  it but nothing ever read it.
- The four `dekode/share-to-social-media/*` PHP filters are gone:
  `…/icon/size`, `…/email/subject`, `…/email/body` and `…/link/copy-text`.
  `iconsSize`, `email.subject`, `email.body` and `link.copyText` in
  `isudev.json` cover the same ground declaratively. Rendered icon markup is
  still filterable through `isudev_library/icon`.
- **A control with nothing to share renders nothing.** Outside a post context
  `get_permalink()` is empty, and the source shipped `href="…/sharer.php?u="`.
  Every network except `print` and `system` — neither of which needs a
  permalink — now drops itself, and the wrapper drops itself when no child
  rendered.
- Variation-scoped config reaches both blocks: the wrapper provides its
  `_namespace` through block context, so keys the network button reads resolve
  under `variations.<namespace>` too.
- `data-text` becomes `data-message` on the copy-link and system-share
  controls, matching the class rename below.
- CSS classes are renamed from `dk-share-social*` to `isudev-share*`, styled
  as this plugin's own classes rather than `.wp-block-isudev-social-share`, so
  they survive any future block rename.
- No `@t2/editor`, `T2\Icons\get_icon` or
  `window.dekodeShareToSocialFallbackIcons`: the icon comes from this
  plugin's own registry via `@isudev/gutenberg`'s `Icon` component.

## 1.2.0 — 2026-08-11

### Changed

- The icon registry now uses `name => { label, icon, keywords }` definitions
  compatible with `IconDefinition` from `@isudev/gutenberg`. `icon` contains a
  complete inline `<svg>` or an image URL; each SVG carries its own `viewBox`.
- Frontend rendering uses `get_icon( $name, $args )` and
  `the_icon( $name, $args )`, including per-call size, class and root attributes.

### Added

- Image URL definitions render as accessible `<img>` elements.
- The filtered registry is published automatically as `isudevIcons` for the whole
  block editor, ready for `getLocalizedIcons()`. It is appended to that global,
  not assigned, so several `isudev-*` plugins can share one collection.

### Breaking changes

- `icon()` is replaced by `get_icon()` and `the_icon()` with an argument array.
- `default_icon_paths()`, `default_icon_view_boxes()`, `build_svg()` and the
  `isudev_library/icon_view_boxes` filter are removed without compatibility
  shims.

## 1.1.0 — 2026-08-10

### Added

- Block `isudev/read-more`: a linked card with a title, optional image, optional
  badge and supporting text. Links anywhere — a post, a page or an external URL.
  Migrated from the standalone `isudev-read-more` plugin, with the `t2`
  dependency removed.
- `@isudev/gutenberg` supplies the link picker and the media controls. It is the
  library's first runtime npm dependency.
- Per-icon `viewBox` support in the icon registry, an `arrowForward` glyph, and
  the `isudev_library/icon_view_boxes` filter.
- `isudev/read-more` opts into the core border support (colour, width, style and
  radius), alongside text and background colour and spacing. Heading level uses
  core's `HeadingLevelDropdown` in the block toolbar; its "Paragraph" option
  renders the title as a `div`.

### Breaking changes from `isudev-read-more`

The standalone plugin is superseded. There is no compatibility layer and no
deprecation, matching the stance taken for `isudev-header`.

- The block selects a **link**, not a post. `postId`, `postType`, `siteId` and
  `isPreview` are gone, replaced by a `link` object.
- The `t2-featured-single-post`, `t2-read-more-content` and
  `t2-featured-content-layout-col-12` classes are gone.
- `is-post-type-{type}` becomes `is-link-type-{type}`.
- Selecting several posts at once, which inserted sibling cards, is gone: the
  link picker has no multi-select.
- Text domain `isudev-read-more` becomes `isudev-library`.

Existing `isudev/read-more` content authored against the standalone plugin will
not render. Re-insert the block.

## 1.0.0 — 2026-07-29

First release.

### Added

- Block registry with descriptor-based discovery and a single registration point.
- Enabled-state resolution: unmet dependencies, `always_on`, `isudev.json`,
  admin panel option, then enabled by default.
- Optional `isudev.json` theme config, reading only the `library` key. Child
  theme overrides parent.
- Block variations registered in PHP, with an injected `_namespace` attribute.
- Shared inline SVG icon registry.
- React admin panel: Blocks and Settings tabs, REST endpoints under
  `isudev-library/v1`, ACF-style `show_admin` / `capability` filters that gate
  the menu and the endpoints together. The Settings tab is read-only
  diagnostics.
- Block `isudev/site-header`, migrated from the standalone `isudev-header`
  plugin.

### Not in v1

Present as tested infrastructure, with no consumer yet:

- **Per-block config in `isudev.json`.** `Config\get_block_config()` and
  `Config\resolve_block_value()` resolve block- and variation-level values, but
  no block reads them; `site-header` takes everything from block attributes.
  Only `enabled` and `variations` change behaviour today.
- **The `isudev_library_settings` option.** Registered, schema'd and sanitized,
  and exposed on `/wp/v2/settings`, but nothing reads `loadBaseTokens` — the
  `--isudev-*` tokens are declared inside the header's own stylesheet, so there
  is no separate base sheet to gate. The Settings tab shows diagnostics only
  rather than a control that silently does nothing.

### Breaking changes from `isudev-header`

`isudev-header` is superseded by this plugin. There is no compatibility layer.

- Block renamed: `idl/site-header` → `isudev/site-header`.
- Text domain: `idl-site-header` → `isudev-library`.
- CSS custom properties: `--idl-*` → `--isudev-*`.
- CSS classes: `.idl-header` → `.isudev-header`, `.idl-nav` → `.isudev-nav`,
  `idl-scroll-locked` → `isudev-scroll-locked`.
- Filters: `idl_site_header/icon` → `isudev_library/icon`;
  `idl_site_header/regions` → `isudev_library/site_header/regions`;
  `idl_site_header/output` → `isudev_library/site_header/output`;
  `idl_site_header/menu_args` → `isudev_library/site_header/menu_args`.

Content containing `idl/site-header` will not render. Re-insert the block, or
rewrite `post_content` before upgrading.
