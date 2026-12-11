<?php
/**
 * Setup utama tema WordPress Radena Desa.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'RADENA_DESA_VERSION', '1.0.0' );

require_once get_template_directory() . '/inc/helpers.php';
require_once get_template_directory() . '/inc/customizer.php';

/**
 * Dukungan fitur tema & registrasi lokasi menu.
 */
function radena_desa_setup() {
	load_theme_textdomain( 'radena-desa', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support(
		'html5',
		array(
			'search-form',
			'comment-form',
			'comment-list',
			'gallery',
			'caption',
			'style',
			'script',
		)
	);
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 80,
			'width'       => 240,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);

	register_nav_menus(
		array(
			'top-menu'     => __( 'Menu Bilah Atas (Top Bar)', 'radena-desa' ),
			'primary-menu' => __( 'Menu Utama Header', 'radena-desa' ),
			'quick-access' => __( 'Strip Akses Cepat Beranda', 'radena-desa' ),
			'footer-menu'  => __( 'Menu Footer', 'radena-desa' ),
		)
	);
}
add_action( 'after_setup_theme', 'radena_desa_setup' );

/**
 * Registrasi Custom Post Type Agenda Warga & Galeri Proyek Desa.
 */
function radena_desa_register_cpts() {
	register_post_type(
		'agenda_desa',
		array(
			'labels'       => array(
				'name'          => __( 'Agenda Warga', 'radena-desa' ),
				'singular_name' => __( 'Agenda Warga', 'radena-desa' ),
				'add_new_item'  => __( 'Tambah Agenda Baru', 'radena-desa' ),
			),
			'public'       => true,
			'has_archive'  => true,
			'rewrite'      => array( 'slug' => 'agenda-warga' ),
			'menu_icon'    => 'dashicons-calendar-alt',
			'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields' ),
			'show_in_rest' => true,
		)
	);

	register_post_type(
		'galeri_desa',
		array(
			'labels'       => array(
				'name'          => __( 'Galeri & Proyek Desa', 'radena-desa' ),
				'singular_name' => __( 'Album Proyek', 'radena-desa' ),
				'add_new_item'  => __( 'Tambah Album Baru', 'radena-desa' ),
			),
			'public'       => true,
			'has_archive'  => true,
			'rewrite'      => array( 'slug' => 'proyek-desa' ),
			'menu_icon'    => 'dashicons-format-gallery',
			'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields' ),
			'show_in_rest' => true,
		)
	);
}
add_action( 'init', 'radena_desa_register_cpts' );

/**
 * Registrasi area widget sidebar kanan.
 */
function radena_desa_widgets_init() {
	register_sidebar(
		array(
			'name'          => __( 'Sidebar Portal Desa', 'radena-desa' ),
			'id'            => 'sidebar-desa',
			'description'   => __( 'Widget tambahan di kolom kanan halaman berita dan arsip.', 'radena-desa' ),
			'before_widget' => '<section id="%1$s" class="desa-side-box widget %2$s">',
			'after_widget'  => '</section>',
			'before_title'  => '<h3 class="desa-side-title">',
			'after_title'   => '</h3>',
		)
	);
}
add_action( 'widgets_init', 'radena_desa_widgets_init' );

/**
 * Muat CSS dan JavaScript lokal tema (tanpa CDN eksternal).
 */
function radena_desa_scripts() {
	wp_enqueue_style(
		'radena-desa-style',
		get_stylesheet_uri(),
		array(),
		RADENA_DESA_VERSION
	);

	wp_enqueue_style(
		'radena-desa-main',
		get_template_directory_uri() . '/assets/css/desa-wp.css',
		array( 'radena-desa-style' ),
		RADENA_DESA_VERSION
	);

	wp_enqueue_script(
		'radena-desa-script',
		get_template_directory_uri() . '/assets/js/desa-wp.js',
		array(),
		RADENA_DESA_VERSION,
		true
	);

	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
}
add_action( 'wp_enqueue_scripts', 'radena_desa_scripts' );

/**
 * Walker khusus menu utama desktop dengan dukungan dropdown aksesibel.
 */
class Radena_Primary_Nav_Walker extends Walker_Nav_Menu {
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '<ul class="desa-dropdown">';
	}

	public function end_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '</ul>';
	}

	public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
		$classes = empty( $data_object->classes ) ? array() : (array) $data_object->classes;
		$has_children = in_array( 'menu-item-has-children', $classes, true );
		$is_active    = in_array( 'current-menu-item', $classes, true ) || in_array( 'current-menu-ancestor', $classes, true );

		$li_class = 'desa-nav-item';
		if ( $has_children ) {
			$li_class .= ' has-sub';
		}
		if ( $is_active ) {
			$li_class .= ' is-active';
		}

		$output .= '<li class="' . esc_attr( $li_class ) . '">';

		$url   = ! empty( $data_object->url ) ? $data_object->url : '#';
		$title = apply_filters( 'the_title', $data_object->title, $data_object->ID );

		$output .= '<a href="' . esc_url( $url ) . '" class="desa-nav-link"' . ( $has_children && 0 === $depth ? ' aria-haspopup="true" aria-expanded="false"' : '' ) . '>';
		$output .= '<span>' . esc_html( $title ) . '</span>';
		if ( $has_children && 0 === $depth ) {
			$output .= '<svg class="desa-ico desa-caret" aria-hidden="true"><use href="#i-chevron-down"></use></svg>';
		}
		$output .= '</a>';
	}

	public function end_el( &$output, $data_object, $depth = 0, $args = null ) {
		$output .= '</li>';
	}
}

/**
 * Walker khusus menu mobile drawer dengan akordeon submenu.
 */
class Radena_Mobile_Nav_Walker extends Walker_Nav_Menu {
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '<ul class="desa-mobile-sub" hidden>';
	}

	public function end_lvl( &$output, $depth = 0, $args = null ) {
		$output .= '</ul>';
	}

	public function start_el( &$output, $data_object, $depth = 0, $args = null, $current_object_id = 0 ) {
		$classes      = empty( $data_object->classes ) ? array() : (array) $data_object->classes;
		$has_children = in_array( 'menu-item-has-children', $classes, true );
		$url          = ! empty( $data_object->url ) ? $data_object->url : '#';
		$title        = apply_filters( 'the_title', $data_object->title, $data_object->ID );

		$output .= '<li class="desa-mobile-item">';
		if ( $has_children && 0 === $depth ) {
			$output .= '<div class="desa-mobile-row">';
			$output .= '<a href="' . esc_url( $url ) . '" class="desa-mobile-link">' . esc_html( $title ) . '</a>';
			$output .= '<button type="button" class="desa-mobile-toggle" aria-expanded="false" aria-label="' . esc_attr( 'Buka submenu ' . $title ) . '">';
			$output .= '<svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-down"></use></svg>';
			$output .= '</button></div>';
		} else {
			$output .= '<a href="' . esc_url( $url ) . '" class="desa-mobile-link">' . esc_html( $title ) . '</a>';
		}
	}

	public function end_el( &$output, $data_object, $depth = 0, $args = null ) {
		$output .= '</li>';
	}
}
