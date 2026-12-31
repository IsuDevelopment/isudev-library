/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from '@wordpress/i18n';

const LISTED = 8;

/**
 * Where a set of blocks is used, each place once.
 *
 * @param {Object|null} usage Block name => places, null while loading.
 * @param {string[]}    names Block names.
 * @return {Array} Places.
 */
export function placesOf(usage, names) {
	const places = new Map();
	names
		.flatMap((name) => usage?.[name] ?? [])
		.forEach((place) => places.set(`${place.url} ${place.title}`, place));
	return [...places.values()];
}

/**
 * Links to the places, the first few by name and the rest as a number.
 *
 * @param {Object} props        Component props.
 * @param {Array}  props.places Places from placesOf().
 * @return {Element} List.
 */
export function PlaceList({ places }) {
	return (
		<ul className="isudev-admin__places">
			{places.slice(0, LISTED).map((place) => (
				<li key={`${place.url} ${place.title}`}>
					{place.url ? (
						<a href={place.url}>{place.title}</a>
					) : (
						place.title
					)}{' '}
					<span className="isudev-admin__place-type">
						{place.type}
					</span>
				</li>
			))}
			{places.length > LISTED && (
				<li>
					{sprintf(
						/* translators: %d: number of further places. */
						_n(
							'and %d more',
							'and %d more',
							places.length - LISTED,
							'isudev-library'
						),
						places.length - LISTED
					)}
				</li>
			)}
		</ul>
	);
}

/**
 * One line on the card: not used, or how many places, expandable to the list.
 *
 * @param {Object} props        Component props.
 * @param {Array}  props.places Places from placesOf().
 * @return {Element} Usage line.
 */
export default function Usage({ places }) {
	if (places.length === 0) {
		return (
			<p className="isudev-admin__usage">
				{__('Not used on this site.', 'isudev-library')}
			</p>
		);
	}

	return (
		<details className="isudev-admin__usage">
			<summary>
				{sprintf(
					/* translators: %d: number of pages, posts or templates. */
					_n(
						'Used in %d place',
						'Used in %d places',
						places.length,
						'isudev-library'
					),
					places.length
				)}
			</summary>
			<PlaceList places={places} />
		</details>
	);
}
