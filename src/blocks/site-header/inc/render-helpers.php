<?php
/**
 * Render helpers for the accessible header block.
 *
 * @package IsuDevLibrary\Blocks\SiteHeader
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Blocks\SiteHeader;

defined( 'ABSPATH' ) || exit;

/**
 * Build the logo markup according to the block's logoSource attribute.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function build_logo( array $attributes ): string {
	$source   = isset( $attributes['logoSource'] ) ? (string) $attributes['logoSource'] : 'site';
	$home_url = \esc_url( \home_url( '/' ) );

	if ( 'none' === $source ) {
		return '';
	}

	if ( 'custom' === $source ) {
		$url = isset( $attributes['logoUrl'] ) ? (string) $attributes['logoUrl'] : '';
		if ( '' === $url ) {
			return '';
		}
		return '<a class="isudev-header__logo" href="' . $home_url . '" rel="home">'
			. '<img src="' . \esc_url( $url ) . '" alt="' . \esc_attr( \get_bloginfo( 'name' ) ) . '" /></a>';
	}

	// 'site' — custom logo when set, else the site title as text.
	if ( \has_custom_logo() ) {
		$custom = \get_custom_logo();
		if ( \is_string( $custom ) && '' !== $custom ) {
			return '<span class="isudev-header__logo">' . $custom . '</span>';
		}
	}
	return '<a class="isudev-header__logo isudev-header__logo--text" href="' . $home_url . '" rel="home">'
		. \esc_html( \get_bloginfo( 'name' ) ) . '</a>';
}

/**
 * Resolve the menuRef attribute into wp_nav_menu location/menu args.
 *
 * @param string $menu_ref menuRef attribute (`location:<slug>` | `id:<n>` | '').
 * @return array Partial wp_nav_menu args ('theme_location' or 'menu').
 */
function resolve_menu_ref( string $menu_ref ): array {
	if ( 0 === \strpos( $menu_ref, 'location:' ) ) {
		return array( 'theme_location' => \substr( $menu_ref, \strlen( 'location:' ) ) );
	}
	if ( 0 === \strpos( $menu_ref, 'id:' ) ) {
		return array( 'menu' => (int) \substr( $menu_ref, \strlen( 'id:' ) ) );
	}
	return array();
}

/**
 * Render the navigation menu HTML for the header.
 *
 * @param array $attributes Block attributes.
 * @return string Menu markup ('' when no menu resolves).
 */
function build_menu( array $attributes ): string {
	$menu_ref = isset( $attributes['menuRef'] ) ? (string) $attributes['menuRef'] : '';

	if ( 0 === \strpos( $menu_ref, 'nav:' ) ) {
		return build_navigation_menu( (int) \substr( $menu_ref, \strlen( 'nav:' ) ) );
	}

	$args = \array_merge(
		array(
			'container'   => false,
			'menu_class'  => 'isudev-nav__list',
			'items_wrap'  => '<ul id="%1$s" class="%2$s">%3$s</ul>',
			'fallback_cb' => false,
			'echo'        => false,
			'depth'       => 2,
			'walker'      => new Nav_Walker(),
		),
		resolve_menu_ref( $menu_ref )
	);

	/**
	 * Filter the wp_nav_menu args used to build the header navigation.
	 *
	 * @param array $args       wp_nav_menu args.
	 * @param array $attributes Block attributes.
	 */
	$args = \apply_filters( 'isudev_library/site_header/menu_args', $args, $attributes );

	if ( empty( $args['theme_location'] ) && empty( $args['menu'] ) ) {
		return '';
	}

	$html = \wp_nav_menu( $args );
	return \is_string( $html ) ? $html : '';
}

/**
 * Render a block-theme navigation menu (`wp_navigation` post) with the same walker.
 *
 * @param int $navigation_id The wp_navigation post ID.
 * @return string Menu markup ('' when the menu is missing, unpublished or empty).
 */
function build_navigation_menu( int $navigation_id ): string {
	$navigation = \get_post( $navigation_id );

	if ( ! $navigation instanceof \WP_Post || 'wp_navigation' !== $navigation->post_type || 'publish' !== $navigation->post_status ) {
		return '';
	}

	$items = navigation_items( \parse_blocks( $navigation->post_content ), \home_url( '/' ), (int) \get_queried_object_id() );

	// A page-list block means "whatever pages exist", so it is resolved here, not in the pure helper.
	foreach ( $items as $index => $item ) {
		if ( ! empty( $item->is_page_list ) ) {
			\array_splice( $items, (int) $index, 1, page_items( (int) $item->menu_item_parent, 1000 * ( (int) $index + 1 ) ) );
			break;
		}
	}

	if ( array() === $items ) {
		return '';
	}

	return '<ul class="isudev-nav__list">' . ( new Nav_Walker() )->walk( $items, 2, (object) array() ) . '</ul>';
}

/**
 * Published top-level pages as menu items, for a page-list block.
 *
 * @param int $parent_id Menu item the pages belong under, 0 for the top level.
 * @param int $first_id  First item ID to hand out.
 * @return object[]
 */
function page_items( int $parent_id, int $first_id ): array {
	$pages = \get_pages(
		array(
			'parent'      => 0,
			'sort_column' => 'menu_order,post_title',
		)
	);
	$items = array();

	foreach ( \is_array( $pages ) ? $pages : array() as $page ) {
		$items[] = navigation_item(
			$first_id + \count( $items ),
			$parent_id,
			array(
				'label'   => $page->post_title,
				'url'     => (string) \get_permalink( $page ),
				'current' => \is_page( $page->ID ),
			)
		);
	}

	return $items;
}

/**
 * Turn parsed navigation blocks into a flat list of menu items for Nav_Walker. Pure.
 *
 * Understands navigation-link, navigation-submenu, home-link and page-list;
 * anything else (search, social icons, spacer) has no place in the list.
 *
 * @param array  $blocks     Parsed blocks.
 * @param string $home_url   Site address, for a home-link.
 * @param int    $current_id Queried object ID, 0 when there is none.
 * @param int    $parent_id  Item the blocks belong under, 0 for the top level.
 * @param int    $last_id    Last item ID handed out; by reference across the recursion.
 * @return object[]
 */
function navigation_items( array $blocks, string $home_url, int $current_id, int $parent_id = 0, int &$last_id = 0 ): array {
	$items = array();

	foreach ( $blocks as $block ) {
		$name  = (string) ( $block['blockName'] ?? '' );
		$attrs = (array) ( $block['attrs'] ?? array() );

		if ( 'core/page-list' === $name ) {
			$item               = navigation_item( ++$last_id, $parent_id, array() );
			$item->is_page_list = true;
			$items[]            = $item;
			continue;
		}

		if ( 'core/home-link' === $name ) {
			$attrs = array(
				'label' => (string) ( $attrs['label'] ?? '' ),
				'url'   => $home_url,
			);
		} elseif ( ! \in_array( $name, array( 'core/navigation-link', 'core/navigation-submenu' ), true ) ) {
			continue;
		}

		if ( '' === \trim( (string) ( $attrs['label'] ?? '' ) ) ) {
			continue;
		}

		$attrs['current'] = $current_id > 0 && 'post-type' === ( $attrs['kind'] ?? '' ) && (int) ( $attrs['id'] ?? 0 ) === $current_id;

		$item    = navigation_item( ++$last_id, $parent_id, $attrs );
		$items[] = $item;
		$items   = \array_merge( $items, navigation_items( (array) ( $block['innerBlocks'] ?? array() ), $home_url, $current_id, $item->ID, $last_id ) );
	}

	return $items;
}

/**
 * One menu item in the shape Nav_Walker reads. Pure.
 *
 * @param int   $id        Item ID, unique within the menu.
 * @param int   $parent_id Parent item ID, 0 for the top level.
 * @param array $attrs     navigation-link attributes, plus `current`.
 * @return object
 */
function navigation_item( int $id, int $parent_id, array $attrs ): object {
	return (object) array(
		'ID'               => $id,
		'db_id'            => $id,
		'menu_item_parent' => $parent_id,
		'title'            => (string) ( $attrs['label'] ?? '' ),
		'url'              => (string) ( $attrs['url'] ?? '' ),
		'target'           => empty( $attrs['opensInNewTab'] ) ? '' : '_blank',
		'xfn'              => (string) ( $attrs['rel'] ?? '' ),
		'description'      => (string) ( $attrs['description'] ?? '' ),
		'classes'          => \array_filter( \explode( ' ', (string) ( $attrs['className'] ?? '' ) ) ),
		'current'          => ! empty( $attrs['current'] ),
	);
}
