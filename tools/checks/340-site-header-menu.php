<?php
/**
 * Checks for the site header's block navigation source.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

require_once dirname( __DIR__, 2 ) . '/src/blocks/site-header/inc/render-helpers.php';

use function IsuDevLibrary\Blocks\SiteHeader\navigation_items;

$nav_items = navigation_items(
	array(
		array(
			'blockName' => 'core/home-link',
			'attrs'     => array( 'label' => 'Start' ),
		),
		array(
			'blockName'   => 'core/navigation-submenu',
			'attrs'       => array(
				'label' => 'Offer',
				'url'   => '/offer/',
			),
			'innerBlocks' => array(
				array(
					'blockName' => 'core/navigation-link',
					'attrs'     => array(
						'label'         => 'Sites',
						'url'           => '/sites/',
						'kind'          => 'post-type',
						'id'            => 7,
						'opensInNewTab' => true,
					),
				),
			),
		),
		array( 'blockName' => 'core/search' ),
		array(
			'blockName' => 'core/navigation-link',
			'attrs'     => array( 'label' => ' ' ),
		),
		array( 'blockName' => 'core/page-list' ),
	),
	'https://example.org/',
	7
);

Checks::is( 'navigation_items: search and unlabelled links are left out', array_column( $nav_items, 'title' ), array( 'Start', 'Offer', 'Sites', '' ) );
Checks::is( 'navigation_items: a home link points at the site', $nav_items[0]->url, 'https://example.org/' );
Checks::is( 'navigation_items: a submenu link hangs under its parent', $nav_items[2]->menu_item_parent, $nav_items[1]->ID );
Checks::is( 'navigation_items: the queried page is current', array_column( $nav_items, 'current' ), array( false, false, true, false ) );
Checks::is( 'navigation_items: a new tab becomes a target', $nav_items[2]->target, '_blank' );
Checks::is( 'navigation_items: a page list is marked for expansion', $nav_items[3]->is_page_list ?? false, true );
Checks::is( 'navigation_items: ids are unique', count( array_unique( array_column( $nav_items, 'ID' ) ) ), 4 );
