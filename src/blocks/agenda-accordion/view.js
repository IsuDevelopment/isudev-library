/**
 * View script for the agenda accordion block.
 *
 * Implements the WAI-ARIA accordion pattern: keyboard navigation between
 * triggers (arrow keys, Home/End), an initial item opened from a URL hash,
 * and a hash update on open so the current state can be bookmarked.
 */

/* global history */

let isudevAgendaAccordionKeyboardNavigation = false;

/**
 * Triggers of this accordion only, not of an accordion nested in one of its items.
 *
 * @param {HTMLElement} accordion
 * @return {HTMLElement[]} Triggers, in document order.
 */
function getTriggers(accordion) {
	return Array.from(
		accordion.querySelectorAll('.isudev-agenda-accordion__trigger')
	).filter(
		(trigger) => trigger.closest('.isudev-agenda-accordion') === accordion
	);
}

/**
 * Open every closed item the URL hash points at or into, outermost first.
 *
 * The hash may be a trigger's id, an item's HTML anchor, or anything inside
 * an item's content.
 */
function openFromHash() {
	let id = window.location.hash.slice(1);
	try {
		id = decodeURIComponent(id);
	} catch {
		// A malformed hash is matched as written.
	}

	const target = id ? document.getElementById(id) : null;
	const triggers = [];
	let item = target?.closest('.isudev-agenda-accordion-item');

	while (item) {
		const accordion = item.closest('.isudev-agenda-accordion');
		const trigger =
			accordion && getTriggers(accordion).find((el) => item.contains(el));
		if (
			trigger &&
			!trigger.disabled &&
			trigger.getAttribute('aria-expanded') !== 'true'
		) {
			triggers.unshift(trigger);
		}
		item = item.parentElement?.closest('.isudev-agenda-accordion-item');
	}

	if (triggers.length === 0) {
		return;
	}

	triggers.forEach((trigger) => toggleTrigger(trigger, false));
	target.scrollIntoView();
}

/**
 * Open or close a trigger's panel, honouring the accordion's behaviour flags.
 *
 * @param {HTMLElement} trigger
 * @param {boolean}     updateUrl Whether to mirror the state in the URL hash.
 */
function toggleTrigger(trigger, updateUrl = true) {
	const accordion = trigger.closest('.isudev-agenda-accordion');
	if (!accordion) {
		return;
	}

	// Allow more than one item to stay open at once.
	const allowMultiple = accordion.hasAttribute('data-allow-multiple');
	// Allow each trigger to both open and close individually.
	const allowToggle =
		allowMultiple || accordion.hasAttribute('data-allow-toggle');

	const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
	const active = getTriggers(accordion).find(
		(el) => el.getAttribute('aria-expanded') === 'true'
	);

	if (!allowMultiple && active && active !== trigger) {
		active.setAttribute('aria-expanded', 'false');
		const activePanel = document.getElementById(
			active.getAttribute('aria-controls')
		);
		if (activePanel) {
			activePanel.setAttribute('hidden', '');
		}

		if (!allowToggle) {
			active.removeAttribute('aria-disabled');
		}
	}

	if (!isExpanded) {
		if (updateUrl) {
			history.replaceState({}, '', `#${trigger.getAttribute('id')}`);
		}
		trigger.setAttribute('aria-expanded', 'true');
		const panel = document.getElementById(
			trigger.getAttribute('aria-controls')
		);
		if (panel) {
			panel.removeAttribute('hidden');
		}

		if (!allowToggle) {
			trigger.setAttribute('aria-disabled', 'true');
		}
	} else if (allowToggle) {
		history.replaceState(
			{},
			'',
			window.location.pathname + window.location.search
		);
		trigger.setAttribute('aria-expanded', 'false');
		const panel = document.getElementById(
			trigger.getAttribute('aria-controls')
		);
		if (panel) {
			panel.setAttribute('hidden', '');
		}
	}
}

/**
 * Delegated click handler on the accordion container.
 *
 * @param {MouseEvent} event
 */
function onClick(event) {
	const { target } = event;

	// A nested accordion handles its own clicks; they bubble up to this one.
	if (
		!target.classList.contains('isudev-agenda-accordion__trigger') ||
		target.closest('.isudev-agenda-accordion') !== event.currentTarget
	) {
		return;
	}

	event.preventDefault();
	toggleTrigger(target);

	if (!isudevAgendaAccordionKeyboardNavigation) {
		target
			.closest('.isudev-agenda-accordion')
			?.querySelectorAll('.isudev-agenda-accordion-item.is-focused')
			.forEach((item) => item.classList.remove('is-focused'));
	}
}

/**
 * Delegated keydown handler for arrow / Home / End navigation between
 * triggers, per the WAI-ARIA accordion pattern.
 *
 * @param {KeyboardEvent} event
 */
function onKeyDown(event) {
	const { target } = event;

	const accordion = target.closest('.isudev-agenda-accordion');
	if (
		accordion !== event.currentTarget ||
		!target.classList.contains('isudev-agenda-accordion__trigger')
	) {
		return;
	}

	// Disabled triggers (items without content) cannot take focus.
	const triggers = getTriggers(accordion).filter((el) => !el.disabled);

	if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
		const index = triggers.indexOf(target);
		const direction = event.key === 'ArrowDown' ? 1 : -1;
		const newIndex =
			(index + triggers.length + direction) % triggers.length;

		triggers[newIndex].focus();
		event.preventDefault();
	} else if (event.key === 'Home') {
		triggers[0].focus();
		event.preventDefault();
	} else if (event.key === 'End') {
		triggers[triggers.length - 1].focus();
		event.preventDefault();
	}
}

/**
 * Wire up a single accordion instance.
 *
 * @param {HTMLElement} accordion
 */
function initAccordion(accordion) {
	const allowMultiple = accordion.hasAttribute('data-allow-multiple');
	const allowToggle =
		allowMultiple || accordion.hasAttribute('data-allow-toggle');

	accordion.addEventListener('click', onClick);
	accordion.addEventListener('keydown', onKeyDown);

	getTriggers(accordion).forEach((trigger) => {
		const item = trigger.closest('.isudev-agenda-accordion-item');

		trigger.addEventListener('focus', () => {
			if (isudevAgendaAccordionKeyboardNavigation) {
				item?.classList.add('is-focused');
			}
		});
		trigger.addEventListener('blur', () => {
			item?.classList.remove('is-focused');
		});
	});

	if (!allowToggle) {
		const expanded = getTriggers(accordion).find(
			(el) => el.getAttribute('aria-expanded') === 'true'
		);
		if (expanded) {
			expanded.setAttribute('aria-disabled', 'true');
		}
	}
}

document.addEventListener('DOMContentLoaded', function () {
	document
		.querySelectorAll('.isudev-agenda-accordion')
		.forEach(initAccordion);

	openFromHash();
	window.addEventListener('hashchange', openFromHash);

	document.addEventListener('keydown', () => {
		isudevAgendaAccordionKeyboardNavigation = true;
	});

	document.addEventListener('mouseup', () => {
		isudevAgendaAccordionKeyboardNavigation = false;
	});
});
