# Video autoplay with a pause button

Adds one setting to the core **Video** block: the video plays muted while it is
on screen, stops when it is not, and gets a play/pause button next to its
caption. Made for short screen recordings that run like an animation.

## What it changes

- **Editor.** A selected Video block gets an **Autoplay on screen** panel in the
  sidebar with one toggle, **Play while on screen, with a pause button**, off by
  default. The canvas keeps core's own preview: playback and the button are on
  the site only.
- **Site**, only for a video with the toggle on:
  - It starts, muted, once 40% of it is in view (or it fills 40% of the
    viewport, for a video taller than the screen) and pauses below that.
  - The button follows the caption text. Without a caption it gets a row of its
    own under the video. It works from the keyboard, and its label changes
    between "Pause video" and "Play video".
  - **A pause is final.** Scrolling away and back does not restart a video the
    visitor paused, with this button or with the native controls.
  - **Reduced motion.** With `prefers-reduced-motion: reduce` nothing starts by
    itself; the button starts the video. The same happens when the browser
    refuses autoplay (a phone in low power mode).
- **Everything else** renders exactly as core made it, and the script and its
  styles load only on pages with such a video.

Core's own settings still apply. Switch **Loop** on for a recording that should
repeat; without it the video plays once and the button offers it again. Switch
**Playback controls** off if the button should be the only control. Core's
**Autoplay** is ignored while this toggle is on, because it would also play the
video off screen. **Muted** and **Play inline** are always on.

The video needs a poster image to look right before it starts.

## Settings

No `isudev.json` keys besides `enabled`:

```json
{
	"library": {
		"extensions": {
			"core-video-autoplay": { "enabled": true }
		}
	}
}
```

The block stores one attribute, `isudevAutoplay` (boolean, absent when off).

## What a theme can rely on

```html
<figure class="wp-block-video isudev-video is-ready is-playing">
	<video muted playsinline …></video>
	<figcaption class="wp-element-caption">
		<span class="isudev-video__caption">Caption</span>
		<button class="isudev-slider__button isudev-video__button" type="button" aria-label="Pause video" …>…</button>
	</figcaption>
</figure>
```

- `is-ready` — the script runs. Before that, and without JavaScript, the button
  is invisible but keeps its space.
- `is-playing` — the video is meant to play (it stays set while off screen).
- `.isudev-video__bar` — replaces the `figcaption` when there is no caption.
- The button is the **shared slider button**, not a new style: it follows the
  same `--isudev-slider-button-*`, `--isudev-slider-controls-gap` and
  `--isudev-slider-focus-color` properties, set in `theme.json` under
  `settings.custom.isudev-slider` (`guides/slider.md` → *Custom properties*).
- The row layout has zero specificity (`:where()`), so one theme class wins.

## What it relies on and does not own

- Core's saved markup: `figure.wp-block-video` > `video`, then an optional
  `figcaption` as the last child.
- `render_block_core/video`, `register_block_type_args`, `WP_HTML_Tag_Processor`.
- Editor: `blocks.registerBlockType`, `editor.BlockEdit`, `InspectorControls`.
- `src/utils/slider/_button.scss` for the button and
  `Extensions::enqueue_build()` for the assets.

## When it does not work

- **No panel in the editor, or no button on the page** — the extension is off,
  or the build output is missing: run `npm run build`
  (`build/extensions/core-video-autoplay/`).
- **The video does not start** — check for reduced motion in the system
  settings, then for low power mode. The button must read "Play video" then.
- **It plays once and stops** — core's **Loop** is off.
- **An embedded YouTube or Vimeo video has no panel** — this is for the Video
  block with a file only.

## How to check it still works

- `php tools/check.php` — `tools/checks/255-core-video-autoplay.php` covers where
  the button goes.
- `npm run test:e2e -- video-autoplay` — the editor toggle, playing on and off
  screen, the sticky pause, the keyboard and reduced motion.
