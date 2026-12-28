<?php
/**
 * Descriptor for the Video autoplay with a pause button extension.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

defined( 'ABSPATH' ) || exit;

return array(
	'slug'        => 'core-video-autoplay',
	'title'       => \__( 'Video autoplay with a pause button', 'isudev-library' ),
	'description' => \__( 'Adds a setting to the core Video block: the video plays muted only while it is on screen, with a play/pause button next to the caption. Visitors who prefer reduced motion start it themselves.', 'isudev-library' ),
	'category'    => 'blocks',
	'default'     => false,
	'bootstrap'   => array( 'hooks.php' ),
	'boot'        => 'IsuDevLibrary\\Extensions\\CoreVideoAutoplay\\boot',
);
