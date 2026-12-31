<?php
/**
 * Server render for isudev/bento-card.
 *
 * @package IsuDevLibrary\Blocks\BentoCard
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (the card's own content).
 * @var WP_Block $block      Block instance.
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Blocks\BentoCard;

use function IsuDevLibrary\Utils\unwrap_saved_wrapper;

defined( 'ABSPATH' ) || exit;

$content = unwrap_saved_wrapper( $content, 'wp-block-isudev-bento-card' );

$grid_column = isset( $attributes['gridColumn'] ) && \is_array( $attributes['gridColumn'] ) ? $attributes['gridColumn'] : array();
$grid_row    = isset( $attributes['gridRow'] ) && \is_array( $attributes['gridRow'] ) ? $attributes['gridRow'] : array();
$columns     = isset( $block->context['isudev/bentoColumns'] ) && \is_array( $block->context['isudev/bentoColumns'] ) ? $block->context['isudev/bentoColumns'] : array();

$wrapper_attributes = \get_block_wrapper_attributes(
	array(
		'class' => 'isudev-bento-card',
		'style' => card_style( $grid_column, $grid_row, $columns ),
	)
);

$markup = \sprintf( '<div %1$s>%2$s</div>', $wrapper_attributes, $content );

/*
 * $wrapper_attributes escapes its own output; $content is inner-block
 * markup, which WordPress already renders safely.
 */
echo $markup; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Each component is escaped at its source; see the comment above.
