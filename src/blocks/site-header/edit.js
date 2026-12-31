/**
 * External dependencies
 */
import { MediaPickerControl } from '@isudev/gutenberg/controls/MediaPickerControl';

/**
 * WordPress dependencies
 */
import {
	useBlockProps,
	InnerBlocks,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	Spinner,
} from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { useState, useEffect } from '@wordpress/element';
import { decodeEntities } from '@wordpress/html-entities';
import apiFetch from '@wordpress/api-fetch';
import { __ } from '@wordpress/i18n';

const ALLOWED_END_BLOCKS = [
	'core/buttons',
	'core/button',
	'core/search',
	'core/navigation',
	'core/paragraph',
	'core/social-links',
];

/**
 * GET a REST path, or null when it is unavailable to this user.
 *
 * @param {string} path REST path.
 * @return {Promise<*>} The response, or null.
 */
const fetchOrNull = (path) => apiFetch({ path }).catch(() => null);

/**
 * Every menu the header can show: theme locations, classic menus, and
 * block-theme navigation menus.
 *
 * @return {Promise<Array>} Entries of `{ value, label, menuId? }`.
 */
async function loadMenus() {
	const [locations, menus, navigations] = await Promise.all([
		fetchOrNull('/wp/v2/menu-locations'),
		fetchOrNull('/wp/v2/menus?per_page=100'),
		fetchOrNull('/wp/v2/navigation?per_page=100'),
	]);

	return [
		...Object.values(locations || {}).map((location) => ({
			value: `location:${location.name}`,
			label: `${__('Location', 'isudev-library')}: ${location.description || location.name}`,
			menuId: location.menu,
		})),
		...(menus || []).map((menu) => ({
			value: `id:${menu.id}`,
			label: `${__('Menu', 'isudev-library')}: ${decodeEntities(menu.name)}`,
			menuId: menu.id,
		})),
		...(navigations || []).map((navigation) => ({
			value: `nav:${navigation.id}`,
			label: `${__('Navigation', 'isudev-library')}: ${decodeEntities(navigation.title.rendered)}`,
		})),
	];
}

/**
 * Editor UI for the accessible site header.
 *
 * @param {Object}   props               Block props.
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 * @return {Element} Editor markup.
 */
export default function Edit({ attributes, setAttributes }) {
	const {
		menuRef,
		logoSource,
		logoUrl,
		sticky,
		whiteHeaderBodyClass,
		ariaLabel,
	} = attributes;

	const [menus, setMenus] = useState(null);
	const [menuItems, setMenuItems] = useState([]);

	useEffect(() => {
		let cancelled = false;
		loadMenus().then((loaded) => {
			if (!cancelled) {
				setMenus(loaded);
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);

	const selectedMenu = menus?.find((menu) => menu.value === menuRef);
	const menuId = selectedMenu?.menuId;

	// Top-level labels for the canvas, so the preview reads like the header.
	useEffect(() => {
		let cancelled = false;
		setMenuItems([]);
		if (menuId) {
			fetchOrNull(`/wp/v2/menu-items?menus=${menuId}&per_page=100`).then(
				(items) => {
					if (!cancelled) {
						setMenuItems(
							(items || [])
								.filter((item) => item.parent === 0)
								.map((item) =>
									decodeEntities(item.title.rendered)
								)
						);
					}
				}
			);
		}
		return () => {
			cancelled = true;
		};
	}, [menuId]);

	const { siteTitle, siteLogoUrl } = useSelect((select) => {
		const { getEntityRecord } = select(coreStore);
		const site = getEntityRecord('root', '__unstableBase');
		const logo = site?.site_logo
			? getEntityRecord('postType', 'attachment', site.site_logo)
			: null;
		return { siteTitle: site?.name, siteLogoUrl: logo?.source_url };
	}, []);

	const previewLogoUrl = logoSource === 'custom' ? logoUrl : siteLogoUrl;

	let menuNote = __('No menu selected', 'isudev-library');
	if (menuRef) {
		menuNote =
			menuItems.length > 0
				? menuItems.join('   ')
				: selectedMenu?.label || __('Menu', 'isudev-library');
	}

	const blockProps = useBlockProps({
		className: 'isudev-header isudev-header--editor',
	});

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Menu', 'isudev-library')}>
					{menus === null ? (
						<Spinner />
					) : (
						<SelectControl
							label={__('Navigation source', 'isudev-library')}
							value={menuRef}
							options={[
								{
									label: __(
										'Select a menu…',
										'isudev-library'
									),
									value: '',
								},
								...menus,
							]}
							help={
								menus.length === 0
									? __(
											'There is no menu yet. Create one in Appearance → Menus, or in the Site Editor under Navigation.',
											'isudev-library'
										)
									: undefined
							}
							onChange={(value) =>
								setAttributes({ menuRef: value })
							}
							__nextHasNoMarginBottom
						/>
					)}
					<TextControl
						label={__('Nav ARIA label', 'isudev-library')}
						help={__(
							'Names the menu for screen readers. Only needed when the page has more than one.',
							'isudev-library'
						)}
						value={ariaLabel}
						placeholder={__('Main', 'isudev-library')}
						onChange={(value) =>
							setAttributes({ ariaLabel: value })
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody title={__('Logo', 'isudev-library')}>
					<SelectControl
						label={__('Logo source', 'isudev-library')}
						value={logoSource}
						options={[
							{
								label: __(
									'Site logo / title',
									'isudev-library'
								),
								value: 'site',
							},
							{
								label: __('Custom image', 'isudev-library'),
								value: 'custom',
							},
							{
								label: __('None', 'isudev-library'),
								value: 'none',
							},
						]}
						onChange={(value) =>
							setAttributes({ logoSource: value })
						}
						__nextHasNoMarginBottom
					/>
					{logoSource === 'custom' && (
						<MediaPickerControl
							value={logoUrl ? { url: logoUrl } : {}}
							onChange={(media) =>
								setAttributes({ logoUrl: media?.url || '' })
							}
						>
							{({ open }) => (
								<Button
									variant="secondary"
									__next40pxDefaultSize
									onClick={open}
								>
									{logoUrl
										? __('Replace image', 'isudev-library')
										: __('Choose image', 'isudev-library')}
								</Button>
							)}
						</MediaPickerControl>
					)}
				</PanelBody>
				<PanelBody title={__('Behavior', 'isudev-library')}>
					<ToggleControl
						label={__('Sticky header', 'isudev-library')}
						checked={sticky}
						onChange={(value) => setAttributes({ sticky: value })}
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={__('White-header body class', 'isudev-library')}
						help={__(
							'When <body> has this class, the header is transparent until scrolled.',
							'isudev-library'
						)}
						value={whiteHeaderBodyClass}
						onChange={(value) =>
							setAttributes({ whiteHeaderBodyClass: value })
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className="isudev-header__inner">
					{logoSource !== 'none' && (
						<span className="isudev-header__logo isudev-header__logo--text">
							{previewLogoUrl ? (
								<img src={previewLogoUrl} alt="" />
							) : (
								decodeEntities(siteTitle) ||
								__('Logo', 'isudev-library')
							)}
						</span>
					)}
					<span className="isudev-header__editor-note">
						{menuNote}
					</span>
					<div className="isudev-header__end">
						<InnerBlocks
							allowedBlocks={ALLOWED_END_BLOCKS}
							template={[['core/buttons']]}
							templateLock={false}
						/>
					</div>
				</div>
			</div>
		</>
	);
}
