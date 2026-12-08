/**
 * WordPress dependencies
 */
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import metadata from './block.json';

// Up to 1.19.x save() also wrapped the points in a div, which render.php then
// wrapped again. render.php strips it from posts not re-saved since.
const v1 = {
	apiVersion: 3,
	attributes: {
		...metadata.attributes,
		anchor: {
			type: 'string',
			source: 'attribute',
			attribute: 'id',
			selector: '*',
		},
	},
	supports: metadata.supports,
	save() {
		return (
			<div {...useBlockProps.save()}>
				<InnerBlocks.Content />
			</div>
		);
	},
};

export default [v1];
