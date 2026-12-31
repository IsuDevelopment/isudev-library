<?php
/**
 * Checks for the pure parts of includes/usage.php.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

require_once dirname( __DIR__, 2 ) . '/includes/usage.php';

use function IsuDevLibrary\Usage\block_names;
use function IsuDevLibrary\Usage\group_by_block;

$usage_content = '<!-- wp:isudev/bento-grid {"a":1} --><!-- wp:isudev/bento-card --><!-- wp:paragraph --><p>isudev/toggle-blocks</p><!-- /wp:paragraph --><!-- /wp:isudev/bento-card --><!-- wp:isudev/bento-card /--><!-- /wp:isudev/bento-grid -->';

Checks::is( 'usage: names each library block once', block_names( $usage_content ), array( 'isudev/bento-grid', 'isudev/bento-card' ) );
Checks::is( 'usage: other blocks and plain text do not count', block_names( '<!-- wp:core/group -->wp:isudev/read-more<!-- /wp:core/group -->' ), array() );
Checks::is( 'usage: a name is matched whole', block_names( '<!-- wp:isudev/post-cards /-->' ), array( 'isudev/post-cards' ) );

$usage_place   = array(
	'title' => 'Home',
	'type'  => 'Page',
	'url'   => '/edit',
);
$usage_grouped = group_by_block( array( array( 'content' => $usage_content ) + $usage_place, array( 'content' => '<!-- wp:isudev/bento-grid /-->' ) + $usage_place ) );

Checks::is( 'usage: a place is listed under each block it uses', $usage_grouped['isudev/bento-card'], array( $usage_place ) );
Checks::is( 'usage: every place counts', count( $usage_grouped['isudev/bento-grid'] ), 2 );
