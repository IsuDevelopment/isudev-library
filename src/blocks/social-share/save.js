/**
 * WordPress dependencies
 */
import { InnerBlocks } from '@wordpress/block-editor';

/**
 * The block renders in PHP; only the inner blocks are saved. Up to 1.21 a
 * wrapper div was saved too, see savedWrapperDeprecation().
 *
 * @return {Element} Inner blocks placeholder.
 */
export default function save() {
	return <InnerBlocks.Content />;
}
