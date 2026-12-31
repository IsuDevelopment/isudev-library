/**
 * View script for the image step guide block.
 *
 * When a guide has "enlarge on click" turned on, each step image gets a button
 * over it that opens the full image in a modal <dialog>, which brings the focus
 * trap, Escape and focus return with it. No dependency on core/image's own
 * lightbox — see guides/image-step-guide.md for why.
 */

/**
 * Open an image enlarged in a full-screen dialog.
 *
 * @param {HTMLImageElement} source     The step's image.
 * @param {string}           closeLabel Accessible label for the close button.
 * @param {string}           label      Accessible name of the dialog.
 */
function openLightbox(source, closeLabel, label) {
	const dialog = document.createElement('dialog');
	dialog.className = 'isudev-image-step-guide-lightbox';
	dialog.setAttribute('aria-label', source.alt || label);

	const image = document.createElement('img');
	image.src = source.dataset.fullSrc || source.currentSrc || source.src;
	image.alt = source.alt;
	image.className = 'isudev-image-step-guide-lightbox__image';

	const closeButton = document.createElement('button');
	closeButton.type = 'button';
	closeButton.className = 'isudev-image-step-guide-lightbox__close';
	closeButton.setAttribute('aria-label', closeLabel);
	closeButton.textContent = '×';

	dialog.addEventListener('click', (event) => {
		if (event.target === dialog || event.target === closeButton) {
			dialog.close();
		}
	});
	dialog.addEventListener('close', () => {
		dialog.remove();
		document.body.classList.remove('isudev-image-step-guide-lightbox-open');
	});

	dialog.append(closeButton, image);
	document.body.appendChild(dialog);
	document.body.classList.add('isudev-image-step-guide-lightbox-open');
	dialog.showModal();
}

document.addEventListener('DOMContentLoaded', function () {
	document
		.querySelectorAll('.isudev-image-step-guide.has-lightbox-images')
		.forEach((guide) => {
			const { lightboxCloseLabel, lightboxOpenLabel } = guide.dataset;
			const openLabel = lightboxOpenLabel || 'Enlarge image';

			guide
				.querySelectorAll('.isudev-image-step-guide-step__media img')
				.forEach((image) => {
					const button = document.createElement('button');
					button.type = 'button';
					button.className = 'isudev-image-step-guide-step__enlarge';
					button.setAttribute(
						'aria-label',
						image.alt ? `${openLabel}: ${image.alt}` : openLabel
					);
					button.addEventListener('click', () =>
						openLightbox(
							image,
							lightboxCloseLabel || 'Close',
							openLabel
						)
					);
					image
						.closest('.isudev-image-step-guide-step__media')
						.append(button);
				});
		});
});
