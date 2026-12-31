/**
 * WordPress dependencies
 */
import { Button, Flex, Modal } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { PlaceList } from './usage';

/**
 * Asked only when switching off would empty something visitors see.
 *
 * @param {Object}   props           Component props.
 * @param {string}   props.title     Modal title.
 * @param {Array}    props.places    Places that use the blocks.
 * @param {Function} props.onConfirm Switches the blocks off.
 * @param {Function} props.onClose   Closes the modal.
 * @return {Element} Modal.
 */
export default function DisableModal({ title, places, onConfirm, onClose }) {
	return (
		<Modal title={title} onRequestClose={onClose} size="medium">
			<p>
				{__(
					'These places will stop showing it. The content stays saved and comes back when you switch it on again.',
					'isudev-library'
				)}
			</p>
			<PlaceList places={places} />
			<Flex justify="flex-end">
				<Button
					__next40pxDefaultSize
					variant="tertiary"
					onClick={onClose}
				>
					{__('Cancel', 'isudev-library')}
				</Button>
				<Button
					__next40pxDefaultSize
					variant="primary"
					isDestructive
					onClick={() => {
						onClose();
						onConfirm();
					}}
				>
					{__('Switch off', 'isudev-library')}
				</Button>
			</Flex>
		</Modal>
	);
}
