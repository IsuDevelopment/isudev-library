/**
 * Video autoplay with a pause button, editor side: one attribute on core/video
 * and its toggle. The canvas keeps core's preview; hooks.php does the rest.
 */

/**
 * WordPress dependencies
 */
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

const BLOCK = 'core/video';

addFilter(
	'blocks.registerBlockType',
	'isudev-library/core-video-autoplay/attributes',
	(settings, name) =>
		BLOCK !== name
			? settings
			: {
					...settings,
					attributes: {
						...settings.attributes,
						isudevAutoplay: { type: 'boolean' },
					},
				}
);

/**
 * Adds the panel to core/video's BlockEdit.
 *
 * @param {Function} BlockEdit Original edit component.
 * @return {Function} Wrapped edit component.
 */
const withAutoplayControl = (BlockEdit) => (props) => {
	if (BLOCK !== props.name) {
		return <BlockEdit {...props} />;
	}

	const { attributes, setAttributes } = props;

	return (
		<>
			<BlockEdit {...props} />
			<InspectorControls>
				<PanelBody title={__('Autoplay on screen', 'isudev-library')}>
					<ToggleControl
						__nextHasNoMarginBottom
						label={__(
							'Play while on screen, with a pause button',
							'isudev-library'
						)}
						help={__(
							'On the site the video plays muted while it is visible and stops when it is not. The button appears next to the caption. Replaces the block\'s own "Autoplay".',
							'isudev-library'
						)}
						checked={true === attributes.isudevAutoplay}
						onChange={(value) =>
							setAttributes({
								isudevAutoplay: value || undefined,
							})
						}
					/>
				</PanelBody>
			</InspectorControls>
		</>
	);
};

addFilter(
	'editor.BlockEdit',
	'isudev-library/core-video-autoplay/controls',
	withAutoplayControl
);
