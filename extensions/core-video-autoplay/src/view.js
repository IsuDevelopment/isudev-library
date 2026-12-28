/**
 * Video autoplay with a pause button, front end. Loaded only when a video with
 * the setting renders (hooks.php). Behaviour: README.md.
 */

/**
 * Internal dependencies
 */
import './view.scss';

// Share of the video, or of the viewport for a video taller than it, that counts as "on screen".
const VISIBLE = 0.4;

/**
 * Wire one figure.
 *
 * @param {HTMLElement} figure `.isudev-video` element.
 */
function init(figure) {
	const video = figure.querySelector('video');
	const button = figure.querySelector('.isudev-video__button');

	if (!video || !button) {
		return;
	}

	// What the visitor (or the default) wants; scrolling never changes it.
	let wanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	let visible = false;

	const setWanted = (value) => {
		wanted = value;
		figure.classList.toggle('is-playing', wanted);
		button.setAttribute(
			'aria-label',
			wanted ? button.dataset.labelPause : button.dataset.labelPlay
		);
	};

	const sync = () => {
		if (!wanted || !visible) {
			video.pause();
			return;
		}

		video.play().catch((error) => {
			// Autoplay refused (e.g. low power mode): leave it to the button.
			if ('NotAllowedError' === error.name) {
				setWanted(false);
			}
		});
	};

	button.addEventListener('click', () => {
		setWanted(!wanted);
		// An explicit "play" counts even when little of the video is in view.
		visible = visible || wanted;
		sync();
	});

	// Native controls, and the end of a video that does not loop.
	video.addEventListener('play', () => {
		if (!video.paused) {
			setWanted(true);
		}
	});
	video.addEventListener('pause', () => {
		if (visible && video.paused) {
			setWanted(false);
		}
	});

	new window.IntersectionObserver(
		(entries) => {
			const entry = entries[entries.length - 1];
			const viewport = entry.rootBounds?.height || window.innerHeight;

			visible =
				entry.isIntersecting &&
				(entry.intersectionRatio >= VISIBLE ||
					entry.intersectionRect.height >= viewport * VISIBLE);
			sync();
		},
		{ threshold: [0, 0.1, 0.2, 0.3, VISIBLE] }
	).observe(video);

	setWanted(wanted);
	figure.classList.add('is-ready');
}

const start = () => document.querySelectorAll('.isudev-video').forEach(init);

if ('loading' === document.readyState) {
	document.addEventListener('DOMContentLoaded', start);
} else {
	start();
}
