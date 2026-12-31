<?php
/**
 * Strip the wrapper div that container blocks saved up to 1.19.x. Pure.
 *
 * Until 1.20 the save() of selling-points, bento-grid, bento-card,
 * agenda-accordion and image-step-guide stored `<div {...useBlockProps.save()}>`
 * around their inner blocks, and render.php wrapped that again. Posts not
 * re-saved since still carry it. See CHANGELOG.md, 1.20.0.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Utils;

defined( 'ABSPATH' ) || exit;

/**
 * Match the legacy saved wrapper. Pure.
 *
 * Matches only when the whole string is one div whose class list holds
 * $class_name as an exact token, so a child block whose class merely starts
 * the same (`wp-block-isudev-selling-point`) is never taken for it. Relies on
 * the block never having a direct child of its own type.
 *
 * @param string $content    Rendered inner content passed to render.php.
 * @param string $class_name The block's generated class, e.g. `wp-block-isudev-bento-grid`.
 * @return array{attributes: string, inner: string}|null
 */
function match_saved_wrapper( string $content, string $class_name ): ?array {
	if ( ! \preg_match( '#^\s*<div\b([^>]*)>(.*)</div>\s*$#s', $content, $matches ) ) {
		return null;
	}

	$token = '#\bclass="(?:[^"]*\s)?' . \preg_quote( $class_name, '#' ) . '(?:\s[^"]*)?"#';

	if ( ! \preg_match( $token, $matches[1] ) ) {
		return null;
	}

	return array(
		'attributes' => $matches[1],
		'inner'      => $matches[2],
	);
}

/**
 * Return the inner blocks without the legacy saved wrapper, or $content unchanged. Pure.
 *
 * @param string $content    Rendered inner content passed to render.php.
 * @param string $class_name The block's generated class.
 * @param string $live_class A class only the rendered block carries. Required for a block that
 *                           may directly hold another of its own type, so that a lone nested
 *                           block is not taken for the saved wrapper.
 * @return string
 */
function unwrap_saved_wrapper( string $content, string $class_name, string $live_class = '' ): string {
	$match = match_saved_wrapper( $content, $class_name );

	if ( null === $match || ( '' !== $live_class && false !== \strpos( $match['attributes'], $live_class ) ) ) {
		return $content;
	}

	return $match['inner'];
}

/**
 * The id of the legacy saved wrapper, or ''. Pure.
 *
 * Before WordPress 7.0 the anchor lived only in that id, not in the block
 * comment, so a post not re-saved since has no `anchor` attribute.
 *
 * @param string $content    Rendered inner content passed to render.php.
 * @param string $class_name The block's generated class.
 * @param string $live_class See unwrap_saved_wrapper().
 * @return string Decoded id; the caller escapes it again.
 */
function saved_wrapper_id( string $content, string $class_name, string $live_class = '' ): string {
	$match = match_saved_wrapper( $content, $class_name );

	if ( null !== $match && '' !== $live_class && false !== \strpos( $match['attributes'], $live_class ) ) {
		return '';
	}

	if ( null === $match || ! \preg_match( '#\bid="([^"]*)"#', $match['attributes'], $id ) ) {
		return '';
	}

	return \html_entity_decode( $id[1], ENT_QUOTES | ENT_HTML5, 'UTF-8' );
}
