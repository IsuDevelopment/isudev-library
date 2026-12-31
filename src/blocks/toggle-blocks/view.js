/**
 * View script for the toggle content block.
 *
 * Frontend behaviour only: the button expands or collapses the content next
 * to it, animating height and dispatching `isudev/toggle:open` /
 * `isudev/toggle:close` events a theme can hook into.
 */

/* global getComputedStyle */

/**
 * The first match that belongs to this toggle, not to one nested in its content.
 *
 * @param {HTMLElement} toggleBlock
 * @param {string}      selector
 * @return {HTMLElement|undefined} The element.
 */
function findOwn(toggleBlock, selector) {
	return Array.from(toggleBlock.querySelectorAll(selector)).find(
		(el) => el.closest('.isudev-toggle') === toggleBlock
	);
}

/**
 * @return {boolean} Whether the visitor asked for reduced motion.
 */
function prefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Wire up a single toggle.
 *
 * @param {HTMLElement} toggleBlock
 */
function initToggle(toggleBlock) {
	const button = findOwn(toggleBlock, '.isudev-toggle__button');
	const content = findOwn(toggleBlock, '.isudev-toggle__content');

	if (!button || !content) {
		return;
	}

	const text = button.querySelector('.isudev-toggle__text');
	const configuredSpeed = parseInt(
		getComputedStyle(toggleBlock).getPropertyValue('--isudev-toggle-speed'),
		10
	);
	let timer = 0;

	/**
	 * Animate the height, then settle. A newer call replaces a running one.
	 *
	 * @param {number}   height Target height in pixels.
	 * @param {Function} done   Runs when the animation is over.
	 */
	function animateTo(height, done) {
		const speed = Number.isNaN(configuredSpeed) ? 150 : configuredSpeed;

		clearTimeout(timer);
		void content.offsetHeight;
		content.style.height = height + 'px';
		timer = setTimeout(
			() => {
				content.style.height = '';
				done();
			},
			prefersReducedMotion() ? 0 : speed
		);
	}

	/**
	 * @param {boolean} open
	 */
	function setOpen(open) {
		button.setAttribute('aria-expanded', open ? 'true' : 'false');
		if (text) {
			text.textContent = button.getAttribute(
				open ? 'data-close-text' : 'data-open-text'
			);
		}

		if (open) {
			content.style.height = content.offsetHeight + 'px';
			content.removeAttribute('hidden');
			animateTo(content.scrollHeight, () => {
				if (toggleBlock.dataset.scrollToContent === 'true') {
					content.scrollIntoView({
						behavior: prefersReducedMotion() ? 'auto' : 'smooth',
						block: 'start',
					});
				}
			});
		} else {
			content.style.height = content.offsetHeight + 'px';
			animateTo(0, () => content.setAttribute('hidden', ''));
		}

		document.dispatchEvent(
			new CustomEvent(
				open ? 'isudev/toggle:open' : 'isudev/toggle:close',
				{
					bubbles: true,
					detail: {
						block: toggleBlock,
						button,
						content,
						blockId: toggleBlock.dataset.toggleId || null,
					},
				}
			)
		);
	}

	button.addEventListener('click', () => {
		setOpen(button.getAttribute('aria-expanded') !== 'true');
	});
}

document.addEventListener('DOMContentLoaded', function () {
	document.querySelectorAll('.isudev-toggle').forEach(initToggle);
});
