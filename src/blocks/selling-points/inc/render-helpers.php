<?php
/**
 * Render helpers for the selling points wrapper block.
 *
 * Pure functions only — no get_block_config(). render.php gathers that
 * context and passes it in.
 *
 * @package IsuDevLibrary\Blocks\SellingPoints
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Blocks\SellingPoints;

defined( 'ABSPATH' ) || exit;

/**
 * Resolve the default column span, falling back when not numeric. Pure.
 *
 * @param mixed $value Candidate span, from config.
 * @param int   $fallback Value used when `$value` is not numeric.
 * @return int
 */
function sanitize_default_span( $value, int $fallback ): int {
	return \is_numeric( $value ) ? (int) $value : $fallback;
}

/**
 * Build the wrapper's class list. Pure, and deliberately unsanitized.
 *
 * The caller passes each name through sanitize_html_class(), which is a
 * WordPress function and would break this file's purity.
 *
 * @param bool $animate_in Whether items reveal on scroll.
 * @return array
 */
function wrapper_classes( bool $animate_in ): array {
	$classes = array( 'isudev-selling-points' );

	if ( $animate_in ) {
		$classes[] = 'has-animate-in';
	}

	return $classes;
}

/**
 * Strip the wrapper div that save() put around the points up to 1.19.x. Pure.
 *
 * Posts not re-saved since still carry it; render.php adds its own wrapper.
 * Matched by the exact class token, so a point (`wp-block-isudev-selling-point`)
 * is never mistaken for it.
 *
 * @param string $content Rendered inner content.
 * @return string The points alone.
 */
function unwrap_legacy_saved_wrapper( string $content ): string {
	if ( ! \preg_match( '#^\s*<div\b([^>]*)>(.*)</div>\s*$#s', $content, $matches ) ) {
		return $content;
	}

	if ( ! \preg_match( '#\bclass="(?:[^"]*\s)?wp-block-isudev-selling-points(?:\s[^"]*)?"#', $matches[1] ) ) {
		return $content;
	}

	return $matches[2];
}
