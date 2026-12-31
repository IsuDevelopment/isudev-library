/**
 * WordPress dependencies
 */
import { SearchControl } from '@wordpress/components';

/**
 * Lowercase without diacritics, so "naglowek" finds "Nagłówek".
 *
 * @param {string} text Any text.
 * @return {string} Text to compare.
 */
const fold = (text) =>
	text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/ł/g, 'l');

/**
 * Whether every word typed appears somewhere in the given texts.
 *
 * @param {string}   search What the user typed.
 * @param {string[]} texts  Texts of one card.
 * @return {boolean} True for a match, and always for an empty search.
 */
export function matchesSearch(search, texts) {
	const haystack = fold(texts.join(' '));
	return fold(search)
		.split(/\s+/)
		.every((word) => haystack.includes(word));
}

export default function SearchField({ label, value, onChange }) {
	return (
		<SearchControl
			__nextHasNoMarginBottom
			className="isudev-admin__search"
			label={label}
			placeholder={label}
			value={value}
			onChange={onChange}
		/>
	);
}
