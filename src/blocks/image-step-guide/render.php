<?php
/**
 * Server render for isudev/image-step-guide.
 *
 * @package IsuDevLibrary\Blocks\ImageStepGuide
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (the steps).
 * @var WP_Block $block      Block instance.
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Blocks\ImageStepGuide;

use function IsuDevLibrary\Config\get_block_config;
use function IsuDevLibrary\Utils\saved_wrapper_id;
use function IsuDevLibrary\Utils\unwrap_saved_wrapper;

defined( 'ABSPATH' ) || exit;

// Core renders a dynamic block's anchor only from WordPress 7.0, and posts saved
// before then keep it only in the legacy wrapper's id.
$anchor = isset( $attributes['anchor'] ) && \is_string( $attributes['anchor'] ) && '' !== $attributes['anchor']
	? $attributes['anchor']
	: saved_wrapper_id( $content, 'wp-block-isudev-image-step-guide' );

$content = unwrap_saved_wrapper( $content, 'wp-block-isudev-image-step-guide' );

$block_name = 'isudev/image-step-guide';

$namespace = isset( $attributes['_namespace'] ) && \is_string( $attributes['_namespace'] ) ? $attributes['_namespace'] : '';

$display_style_disabled   = (bool) get_block_config( $block_name, 'displayStyle.disable', false, $namespace );
$configured_display_style = sanitize_display_style( (string) get_block_config( $block_name, 'displayStyle.value', 'list', $namespace ) );
$attribute_display_style  = sanitize_display_style( isset( $attributes['displayStyle'] ) && \is_string( $attributes['displayStyle'] ) ? $attributes['displayStyle'] : 'list' );

$display_style = $display_style_disabled ? $configured_display_style : $attribute_display_style;

$lightbox_disabled = (bool) get_block_config( $block_name, 'imageLightbox.disable', false, $namespace );
$use_lightbox      = ! $lightbox_disabled && ! empty( $attributes['useImageLightbox'] );

$wrapper_args = array(
	'class' => \implode( ' ', \array_map( '\sanitize_html_class', wrapper_classes( $display_style, $use_lightbox ) ) ),
	'id'    => $anchor,
);

if ( $use_lightbox ) {
	// Read by view.js's lightbox; get_block_wrapper_attributes() escapes it.
	$wrapper_args['data-lightbox-close-label'] = \__( 'Close', 'isudev-library' );
	$wrapper_args['data-lightbox-open-label']  = \__( 'Enlarge image', 'isudev-library' );
}

$wrapper_attributes = \get_block_wrapper_attributes( $wrapper_args );

$markup = \sprintf(
	'<div %1$s><div class="isudev-image-step-guide__items">%2$s</div></div>',
	$wrapper_attributes,
	$content
);

/*
 * $wrapper_attributes escapes its own output; $content is inner-block
 * markup, which WordPress already renders safely.
 */
echo $markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Each component is escaped at its source; see the comment above.
