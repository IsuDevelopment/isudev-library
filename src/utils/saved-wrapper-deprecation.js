/**
 * WordPress dependencies
 */
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/**
 * Deprecation for a container whose save() stored a wrapper div up to 1.19.x.
 *
 * render.php strips that div from posts not re-saved since
 * (IsuDevLibrary\Utils\unwrap_saved_wrapper()); see CHANGELOG.md, 1.20.0.
 *
 * @param {Object} metadata The block's block.json.
 * @return {Object} Deprecation entry.
 */
export default function savedWrapperDeprecation(metadata) {
	const attributes = { ...metadata.attributes };

	// The old div carried the anchor as its id; blocks now keep it in the comment.
	if (metadata.supports?.anchor) {
		attributes.anchor = {
			type: 'string',
			source: 'attribute',
			attribute: 'id',
			selector: '*',
		};
	}

	return {
		apiVersion: 3,
		attributes,
		supports: metadata.supports,
		save() {
			return (
				<div {...useBlockProps.save()}>
					<InnerBlocks.Content />
				</div>
			);
		},
	};
}
