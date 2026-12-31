/**
 * WordPress dependencies
 */
import { Button, Spinner } from '@wordpress/components';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

/**
 * Internal dependencies
 */
import BlockCard from './block-card';
import DisableModal from './disable-modal';
import SearchField, { matchesSearch } from './search-field';
import Usage, { placesOf } from './usage';

/**
 * Group top-level blocks with the inner blocks that require them.
 *
 * A block that nothing else `requires` is a group's own block; a block
 * that does appear in another's `requires` is nested under it instead of
 * listed again on its own. This mirrors the cascade Registry::blocks()
 * already resolves — `dependents` is exactly the list of slugs to nest.
 *
 * @param {Array} blocks Blocks from the REST payload.
 * @return {Array} `{ block, children }` groups, in `blocks` order.
 */
function groupBlocks(blocks) {
	const bySlug = new Map(blocks.map((block) => [block.slug, block]));
	const childSlugs = new Set(blocks.flatMap((block) => block.dependents));

	return blocks
		.filter((block) => !childSlugs.has(block.slug))
		.map((block) => ({
			block,
			children: block.dependents
				.map((slug) => bySlug.get(slug))
				.filter(Boolean),
		}));
}

export default function BlocksTab({ blocks, mutate, onOptimistic }) {
	const groups = useMemo(
		() => (blocks === null ? [] : groupBlocks(blocks)),
		[blocks]
	);

	const [search, setSearch] = useState('');
	const [confirming, setConfirming] = useState(null);
	// Loaded apart: it reads all content, and the toggles must not wait for it.
	const [usage, setUsage] = useState(null);

	useEffect(() => {
		apiFetch({ path: '/isudev-library/v1/usage' })
			.then((response) => setUsage(response.usage))
			// The panel works without it; the cards just say nothing about use.
			.catch(() => {});
	}, []);

	if (blocks === null) {
		return <Spinner />;
	}

	if (blocks.length === 0) {
		return (
			<p>{__('No blocks found. Run npm run build.', 'isudev-library')}</p>
		);
	}

	const nameOf = (slug) =>
		blocks.find((block) => block.slug === slug)?.title ?? slug;

	/**
	 * Run a switch-off now, or ask first when something on the site uses the blocks.
	 *
	 * @param {string}   title     Question for the modal.
	 * @param {string[]} names     Names of the blocks being switched off.
	 * @param {Function} onConfirm Does it.
	 */
	const confirmIfUsed = (title, names, onConfirm) => {
		const places = placesOf(usage, names);
		if (places.length === 0) {
			onConfirm();
			return;
		}
		setConfirming({ title, places, onConfirm });
	};

	const save = (block, enabled) => {
		onOptimistic(block.slug, enabled);
		mutate(() =>
			apiFetch({
				path: `/isudev-library/v1/blocks/${block.slug}`,
				method: 'POST',
				data: { enabled },
			})
		);
	};

	const toggle = (block, enabled) => {
		if (enabled) {
			save(block, true);
			return;
		}
		confirmIfUsed(
			sprintf(
				/* translators: %s: block title. */
				__('Switch off “%s”?', 'isudev-library'),
				block.title
			),
			[block.name],
			() => save(block, false)
		);
	};

	/**
	 * Enable or disable every unlocked block, one request at a time.
	 *
	 * Sequential, not Promise.all: the endpoint reads, mutates and writes
	 * back the whole options array per request, so concurrent requests
	 * racing that read-modify-write could silently drop one block's change.
	 *
	 * @param {boolean} enabled Target state for every unlocked block.
	 */
	const setAll = (enabled) => {
		const targets = blocks.filter(
			(block) => !block.locked && block.enabled !== enabled
		);

		if (targets.length === 0) {
			return;
		}

		targets.forEach((block) => onOptimistic(block.slug, enabled));

		mutate(async () => {
			for (const block of targets) {
				// Sequential by design — see the docblock above.
				// eslint-disable-next-line no-await-in-loop
				await apiFetch({
					path: `/isudev-library/v1/blocks/${block.slug}`,
					method: 'POST',
					data: { enabled },
				});
			}
		});
	};

	const disableAll = () =>
		confirmIfUsed(
			__('Switch off all blocks?', 'isudev-library'),
			blocks.filter((block) => !block.locked).map((block) => block.name),
			() => setAll(false)
		);

	const visibleGroups = groups.filter(({ block, children }) =>
		matchesSearch(
			search,
			[block, ...children].flatMap(({ title, name, description }) => [
				title,
				name,
				description,
			])
		)
	);

	const enabledCount = blocks.filter((block) => block.enabled).length;

	return (
		<div className="isudev-admin__blocks">
			<p className="isudev-admin__note">
				{__(
					'Disabling a block removes it entirely — no editor or frontend assets load, and blocks already inserted in content render as nothing.',
					'isudev-library'
				)}
			</p>

			<div className="isudev-admin__summary">
				<p className="isudev-admin__summary-count">
					{sprintf(
						/* translators: 1: number of enabled blocks, 2: total number of blocks. */
						__('%1$d of %2$d blocks enabled', 'isudev-library'),
						enabledCount,
						blocks.length
					)}
				</p>
				<div className="isudev-admin__summary-actions">
					<Button variant="secondary" onClick={() => setAll(true)}>
						{__('Enable all', 'isudev-library')}
					</Button>
					<Button variant="secondary" onClick={disableAll}>
						{__('Disable all', 'isudev-library')}
					</Button>
				</div>
			</div>

			<SearchField
				label={__('Search blocks', 'isudev-library')}
				value={search}
				onChange={setSearch}
			/>

			{visibleGroups.length === 0 && (
				<p>{__('Nothing matches your search.', 'isudev-library')}</p>
			)}

			{visibleGroups.map(({ block, children }) => (
				<div className="isudev-admin__group" key={block.slug}>
					<BlockCard block={block} nameOf={nameOf} onToggle={toggle}>
						{usage && (
							<Usage places={placesOf(usage, [block.name])} />
						)}
					</BlockCard>

					{children.length > 0 && (
						<details
							className={`isudev-admin__inner-blocks${
								block.enabled ? '' : ' is-parent-disabled'
							}`}
						>
							<summary className="isudev-admin__group-header">
								{sprintf(
									/* translators: 1: number of enabled inner blocks, 2: total number of inner blocks. */
									__(
										'Inner blocks: %1$d of %2$d enabled',
										'isudev-library'
									),
									children.filter((child) => child.enabled)
										.length,
									children.length
								)}
							</summary>

							{children.map((child) => (
								<BlockCard
									key={child.slug}
									block={child}
									nameOf={nameOf}
									onToggle={toggle}
									compact
								/>
							))}
						</details>
					)}
				</div>
			))}

			{confirming && (
				<DisableModal
					{...confirming}
					onClose={() => setConfirming(null)}
				/>
			)}
		</div>
	);
}
