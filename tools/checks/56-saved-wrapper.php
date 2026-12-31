<?php
/**
 * Checks for IsuDevLibrary\Utils\unwrap_saved_wrapper().
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

require_once dirname( __DIR__, 2 ) . '/includes/utils/saved-wrapper.php';

use function IsuDevLibrary\Utils\saved_wrapper_id;
use function IsuDevLibrary\Utils\unwrap_saved_wrapper;

$sw_class  = 'wp-block-isudev-selling-points';
$sw_point  = '<div class="wp-block-isudev-selling-point isudev-selling-point"><div class="isudev-selling-point__title">A</div></div>';
$sw_points = $sw_point . "\n" . $sw_point;

Checks::is(
	'unwrap_saved_wrapper: the plain saved wrapper is stripped',
	unwrap_saved_wrapper( "\n" . '<div class="wp-block-isudev-selling-points">' . $sw_points . '</div>' . "\n", $sw_class ),
	$sw_points
);
Checks::is(
	'unwrap_saved_wrapper: a wrapper with support classes, id and style is stripped',
	unwrap_saved_wrapper( '<div id="cards" class="wp-block-isudev-selling-points alignwide has-background" style="background-color:#fff">' . $sw_points . '</div>', $sw_class ),
	$sw_points
);
Checks::is(
	'unwrap_saved_wrapper: an empty saved wrapper leaves nothing',
	unwrap_saved_wrapper( '<div class="wp-block-isudev-selling-points"></div>', $sw_class ),
	''
);
Checks::is(
	'unwrap_saved_wrapper: children alone stay untouched',
	unwrap_saved_wrapper( $sw_points, $sw_class ),
	$sw_points
);
Checks::is(
	'unwrap_saved_wrapper: a child whose class only starts the same stays untouched',
	unwrap_saved_wrapper( '<a class="wp-block-isudev-selling-point isudev-selling-point has-link" href="/x">A</a>', $sw_class ),
	'<a class="wp-block-isudev-selling-point isudev-selling-point has-link" href="/x">A</a>'
);
Checks::is(
	'unwrap_saved_wrapper: another block\'s wrapper stays untouched',
	unwrap_saved_wrapper( '<div class="wp-block-isudev-bento-grid">' . $sw_points . '</div>', $sw_class ),
	'<div class="wp-block-isudev-bento-grid">' . $sw_points . '</div>'
);
Checks::is(
	'unwrap_saved_wrapper: a bento card around arbitrary blocks is stripped',
	unwrap_saved_wrapper( '<div class="wp-block-isudev-bento-card has-background" style="min-height:200px"><div class="wp-block-group"><p>X</p></div></div>', 'wp-block-isudev-bento-card' ),
	'<div class="wp-block-group"><p>X</p></div>'
);
Checks::is(
	'unwrap_saved_wrapper: empty stays empty',
	unwrap_saved_wrapper( '', $sw_class ),
	''
);

/*
 * saved_wrapper_id(): the legacy wrapper's id, decoded; '' without a wrapper
 * or an id.
 */
Checks::is(
	'saved_wrapper_id: the id of the saved wrapper',
	saved_wrapper_id( '<div class="wp-block-isudev-selling-points alignwide" id="o&amp;ferta">' . $sw_points . '</div>', $sw_class ),
	'o&ferta'
);
Checks::is(
	'saved_wrapper_id: a saved wrapper without an id',
	saved_wrapper_id( '<div class="wp-block-isudev-selling-points">' . $sw_points . '</div>', $sw_class ),
	''
);
Checks::is(
	'saved_wrapper_id: no saved wrapper, so not a child\'s id either',
	saved_wrapper_id( '<div id="child" class="wp-block-isudev-selling-point">A</div>', $sw_class ),
	''
);

/*
 * The live-class argument: a rendered nested toggle has the block class too,
 * and must not be taken for the saved wrapper.
 */
Checks::is(
	'unwrap_saved_wrapper: a rendered nested block is kept',
	unwrap_saved_wrapper( '<div class="isudev-toggle--placement-top wp-block-isudev-toggle-blocks" id="a"><p>X</p></div>', 'wp-block-isudev-toggle-blocks', 'isudev-toggle--placement-' ),
	'<div class="isudev-toggle--placement-top wp-block-isudev-toggle-blocks" id="a"><p>X</p></div>'
);
Checks::is(
	'unwrap_saved_wrapper: the saved wrapper around a rendered nested block is stripped',
	unwrap_saved_wrapper( '<div class="wp-block-isudev-toggle-blocks"><div class="isudev-toggle--placement-top wp-block-isudev-toggle-blocks">X</div></div>', 'wp-block-isudev-toggle-blocks', 'isudev-toggle--placement-' ),
	'<div class="isudev-toggle--placement-top wp-block-isudev-toggle-blocks">X</div>'
);
Checks::is(
	'saved_wrapper_id: the id of a rendered nested block is not the saved one',
	saved_wrapper_id( '<div class="isudev-toggle--placement-top wp-block-isudev-toggle-blocks" id="a">X</div>', 'wp-block-isudev-toggle-blocks', 'isudev-toggle--placement-' ),
	''
);
