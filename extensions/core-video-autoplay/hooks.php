<?php
/**
 * Video autoplay with a pause button: an opt-in setting on core/video.
 *
 * Saved content is untouched; the button and the video attributes are added at
 * render time and src/view.js plays the video. Details in README.md.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Extensions\CoreVideoAutoplay;

use IsuDevLibrary\Extensions;

use function IsuDevLibrary\Utils\get_icon;

defined( 'ABSPATH' ) || exit;

const SLUG = 'core-video-autoplay';

/**
 * Hook registration. Called by Extensions::load() when this extension is enabled.
 *
 * @return void
 */
function boot(): void {
	\add_filter( 'register_block_type_args', __NAMESPACE__ . '\\register_attribute', 10, 2 );
	\add_filter( 'render_block_core/video', __NAMESPACE__ . '\\render', 10, 2 );
	\add_action(
		'enqueue_block_editor_assets',
		static function (): void {
			Extensions::enqueue_build( SLUG, 'editor' );
		}
	);
}

/**
 * Register the setting on core/video, so REST and server rendering know it.
 *
 * @param array  $args       Block type arguments.
 * @param string $block_type Block name.
 * @return array
 */
function register_attribute( $args, $block_type ): array {
	$args = \is_array( $args ) ? $args : array();

	if ( 'core/video' === $block_type ) {
		$args['attributes'] = \array_merge(
			(array) ( $args['attributes'] ?? array() ),
			array( 'isudevAutoplay' => array( 'type' => 'boolean' ) )
		);
	}

	return $args;
}

/**
 * Prepare the video for src/view.js, add the button and load the assets.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string
 */
function render( $content, $block ): string {
	$content = (string) $content;

	if ( true !== ( $block['attrs']['isudevAutoplay'] ?? null ) ) {
		return $content;
	}

	$processor = new \WP_HTML_Tag_Processor( $content );

	if ( ! $processor->next_tag( array( 'class_name' => 'wp-block-video' ) ) ) {
		return $content;
	}

	$processor->add_class( 'isudev-video' );

	// No <video> when the block has no file yet.
	if ( ! $processor->next_tag( 'VIDEO' ) ) {
		return $content;
	}

	// The script starts playback, so the browser must not do it off screen.
	$processor->remove_attribute( 'autoplay' );
	$processor->set_attribute( 'muted', true );
	$processor->set_attribute( 'playsinline', true );

	Extensions::enqueue_build( SLUG, 'view' );

	return add_button( $processor->get_updated_html(), button() );
}

/**
 * The play/pause button. Looks come from the shared slider button.
 *
 * @return string
 */
function button(): string {
	$play  = \__( 'Play video', 'isudev-library' );
	$pause = \__( 'Pause video', 'isudev-library' );

	return \sprintf(
		'<button class="isudev-slider__button isudev-video__button" type="button" aria-label="%1$s" data-label-play="%1$s" data-label-pause="%2$s">%3$s%4$s</button>',
		\esc_attr( $play ),
		\esc_attr( $pause ),
		get_icon( 'play', array( 'class' => 'isudev-video__icon-play' ) ),
		get_icon( 'pause', array( 'class' => 'isudev-video__icon-pause' ) )
	);
}

/**
 * Put the button after the caption text, or in a bar of its own without a caption. Pure.
 *
 * The caption text is wrapped, so its inline formatting is not split into flex items.
 *
 * @param string $html   Rendered core/video figure.
 * @param string $button Button markup.
 * @return string
 */
function add_button( string $html, string $button ): string {
	$count  = 0;
	$result = \preg_replace_callback(
		'~(<figcaption\b[^>]*>)(.*)(</figcaption>)~is',
		static fn( array $m ): string => $m[1] . '<span class="isudev-video__caption">' . $m[2] . '</span>' . $button . $m[3],
		$html,
		1,
		$count
	);

	if ( \is_string( $result ) && $count > 0 ) {
		return $result;
	}

	$end = \strripos( $html, '</figure>' );

	return false === $end ? $html : \substr_replace( $html, '<div class="isudev-video__bar">' . $button . '</div>', $end, 0 );
}
