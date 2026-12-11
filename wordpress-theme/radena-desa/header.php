<?php
/**
 * Header global tema WordPress Radena Desa.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$nama_desa   = radena_opt( 'desa_nama' );
$socials     = radena_get_socials();
$ticker_show = (bool) radena_opt( 'ticker_show' );
$ticker_disc = radena_opt( 'ticker_disclaimer' );
$ticker_off  = radena_opt( 'ticker_offer' );
$ticker_hp   = radena_opt( 'ticker_hp_label' );
$monogram    = strtoupper( substr( preg_replace( '/^Desa\s+/i', '', $nama_desa ), 0, 1 ) );
if ( '' === $monogram ) {
	$monogram = 'B';
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo( 'charset' ); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <?php wp_head(); ?>
</head>
<body <?php body_class( 'desa-body' ); ?>>
<?php wp_body_open(); ?>
<?php radena_svg_sprite(); ?>

<a class="desa-skip-link" href="#konten-utama"><?php esc_html_e( 'Lewati ke konten utama', 'radena-desa' ); ?></a>

<header>
  <!-- Bilah Atas Gelap -->
  <div class="desa-topbar">
    <div class="desa-container desa-topbar-inner">
      <div class="desa-topbar-left">
        <span class="desa-today">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
          <span><?php echo esc_html( radena_tanggal_hari_ini() ); ?></span>
        </span>

        <?php if ( has_nav_menu( 'top-menu' ) ) : ?>
          <nav class="desa-top-nav" aria-label="<?php esc_attr_e( 'Navigasi atas', 'radena-desa' ); ?>">
            <?php
            wp_nav_menu(
                array(
                    'theme_location' => 'top-menu',
                    'container'      => false,
                    'depth'          => 1,
                )
            );
            ?>
          </nav>
        <?php else : ?>
          <nav class="desa-top-nav" aria-label="<?php esc_attr_e( 'Navigasi atas', 'radena-desa' ); ?>">
            <ul>
              <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
              <li><a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>"><?php esc_html_e( 'Agenda Warga', 'radena-desa' ); ?></a></li>
              <li><a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>"><?php esc_html_e( 'Proyek Desa', 'radena-desa' ); ?></a></li>
            </ul>
          </nav>
        <?php endif; ?>
      </div>

      <?php if ( ! empty( $socials ) ) : ?>
        <div class="desa-social-row" aria-label="<?php esc_attr_e( 'Media sosial desa', 'radena-desa' ); ?>">
          <?php foreach ( $socials as $soc ) : ?>
            <a href="<?php echo esc_url( $soc['url'] ); ?>"
               target="_blank"
               rel="noopener noreferrer"
               class="desa-social-btn"
               aria-label="<?php echo esc_attr( $soc['label'] ); ?>"
               title="<?php echo esc_attr( $soc['label'] ); ?>">
              <svg class="desa-ico" aria-hidden="true"><use href="#<?php echo esc_attr( $soc['icon'] ); ?>"></use></svg>
            </a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
  </div>

  <!-- Navbar Sticky Putih -->
  <div class="desa-navbar-wrap">
    <div class="desa-container desa-navbar-inner">
      <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-brand" aria-label="<?php echo esc_attr( 'Beranda ' . $nama_desa ); ?>">
        <?php if ( has_custom_logo() ) : ?>
          <?php
          $logo_id = get_theme_mod( 'custom_logo' );
          echo wp_get_attachment_image( $logo_id, 'full', false, array( 'alt' => $nama_desa ) );
          ?>
        <?php else : ?>
          <span class="desa-brand-mark" aria-hidden="true"><?php echo esc_html( $monogram ); ?></span>
        <?php endif; ?>
        <span class="desa-brand-text"><?php echo esc_html( $nama_desa ); ?></span>
      </a>

      <nav class="desa-desktop-nav" aria-label="<?php esc_attr_e( 'Menu utama', 'radena-desa' ); ?>">
        <?php
        if ( has_nav_menu( 'primary-menu' ) ) {
            wp_nav_menu(
                array(
                    'theme_location' => 'primary-menu',
                    'container'      => false,
                    'menu_class'     => 'desa-nav-list',
                    'walker'         => new Radena_Primary_Nav_Walker(),
                )
            );
        } else {
            ?>
            <ul class="desa-nav-list">
              <li class="desa-nav-item <?php echo is_front_page() ? 'is-active' : ''; ?>">
                <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-nav-link"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a>
              </li>
              <?php
              $pages = get_pages( array( 'number' => 4, 'sort_column' => 'menu_order' ) );
              foreach ( $pages as $pg ) :
                  ?>
                <li class="desa-nav-item <?php echo is_page( $pg->ID ) ? 'is-active' : ''; ?>">
                  <a href="<?php echo esc_url( get_permalink( $pg->ID ) ); ?>" class="desa-nav-link"><?php echo esc_html( $pg->post_title ); ?></a>
                </li>
              <?php endforeach; ?>
              <li class="desa-nav-item <?php echo is_post_type_archive( 'galeri_desa' ) ? 'is-active' : ''; ?>">
                <a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>" class="desa-nav-link"><?php esc_html_e( 'Proyek Desa', 'radena-desa' ); ?></a>
              </li>
              <li class="desa-nav-item <?php echo is_post_type_archive( 'agenda_desa' ) ? 'is-active' : ''; ?>">
                <a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>" class="desa-nav-link"><?php esc_html_e( 'Agenda', 'radena-desa' ); ?></a>
              </li>
            </ul>
            <?php
        }
        ?>
      </nav>

      <div class="desa-nav-actions">
        <button type="button"
                id="desa-search-toggle"
                class="desa-icon-btn"
                aria-label="<?php esc_attr_e( 'Buka pencarian berita', 'radena-desa' ); ?>"
                aria-expanded="false"
                aria-controls="desa-search-panel">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
        </button>

        <button type="button"
                id="desa-hamburger"
                class="desa-icon-btn desa-hamburger"
                aria-label="<?php esc_attr_e( 'Buka menu navigasi', 'radena-desa' ); ?>"
                aria-expanded="false"
                aria-controls="desa-drawer">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-menu"></use></svg>
        </button>
      </div>
    </div>

    <div id="desa-search-panel" class="desa-search-panel" hidden>
      <div class="desa-container">
        <form role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-search-form">
          <label for="desa-search-input" class="desa-sr-only"><?php esc_html_e( 'Kata kunci pencarian', 'radena-desa' ); ?></label>
          <input type="search"
                 id="desa-search-input"
                 name="s"
                 value="<?php echo esc_attr( get_search_query() ); ?>"
                 class="desa-search-input"
                 placeholder="<?php esc_attr_e( 'Cari kabar desa, pengumuman, atau agenda...', 'radena-desa' ); ?>"
                 required>
          <button type="submit" class="desa-btn desa-btn-primary">
            <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
            <span><?php esc_html_e( 'Cari', 'radena-desa' ); ?></span>
          </button>
        </form>
      </div>
    </div>
  </div>
</header>

<?php if ( $ticker_show ) : ?>
  <div class="desa-ticker-bar" role="region" aria-label="<?php esc_attr_e( 'Informasi prototipe dan kontak layanan desain website', 'radena-desa' ); ?>">
    <div class="desa-container desa-ticker-inner">
      <span class="desa-ticker-badge">
        <svg class="desa-ico" aria-hidden="true"><use href="#i-info"></use></svg>
        <span><?php esc_html_e( 'Info', 'radena-desa' ); ?></span>
      </span>
      <div class="desa-ticker-wrap">
        <div class="desa-ticker-track">
          <div class="desa-ticker-item">
            <span><?php echo esc_html( $ticker_disc ); ?></span>
            <span class="desa-ticker-dot" aria-hidden="true">&bull;</span>
            <span>
              <?php echo esc_html( $ticker_off ); ?>
              <button type="button" class="desa-wa-trigger">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-whatsapp"></use></svg>
                <span><?php echo esc_html( $ticker_hp ); ?></span>
              </button>
            </span>
          </div>
          <div class="desa-ticker-item desa-ticker-clone" aria-hidden="true">
            <span><?php echo esc_html( $ticker_disc ); ?></span>
            <span class="desa-ticker-dot">&bull;</span>
            <span>
              <?php echo esc_html( $ticker_off ); ?>
              <button type="button" class="desa-wa-trigger" tabindex="-1">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-whatsapp"></use></svg>
                <span><?php echo esc_html( $ticker_hp ); ?></span>
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
<?php endif; ?>

<!-- Mobile Drawer -->
<div id="desa-drawer-overlay" class="desa-drawer-overlay" hidden></div>
<aside id="desa-drawer" class="desa-drawer" aria-label="<?php esc_attr_e( 'Menu navigasi ponsel', 'radena-desa' ); ?>" hidden>
  <div class="desa-drawer-head">
    <span class="desa-drawer-title"><?php esc_html_e( 'Menu Navigasi', 'radena-desa' ); ?></span>
    <button type="button" id="desa-drawer-close" class="desa-icon-btn" aria-label="<?php esc_attr_e( 'Tutup menu', 'radena-desa' ); ?>">
      <svg class="desa-ico" aria-hidden="true"><use href="#i-close"></use></svg>
    </button>
  </div>

  <div class="desa-drawer-search">
    <form role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-search-form">
      <label for="desa-mobile-search" class="desa-sr-only"><?php esc_html_e( 'Cari informasi', 'radena-desa' ); ?></label>
      <input type="search" id="desa-mobile-search" name="s" class="desa-search-input" placeholder="<?php esc_attr_e( 'Cari kabar desa...', 'radena-desa' ); ?>" required>
      <button type="submit" class="desa-icon-btn" aria-label="<?php esc_attr_e( 'Cari', 'radena-desa' ); ?>">
        <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
      </button>
    </form>
  </div>

  <nav class="desa-drawer-nav" aria-label="<?php esc_attr_e( 'Daftar menu seluler', 'radena-desa' ); ?>">
    <?php
    if ( has_nav_menu( 'primary-menu' ) ) {
        wp_nav_menu(
            array(
                'theme_location' => 'primary-menu',
                'container'      => false,
                'walker'         => new Radena_Mobile_Nav_Walker(),
            )
        );
    } else {
        ?>
        <ul>
          <li class="desa-mobile-item"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-mobile-link"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
          <li class="desa-mobile-item"><a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>" class="desa-mobile-link"><?php esc_html_e( 'Proyek Desa', 'radena-desa' ); ?></a></li>
          <li class="desa-mobile-item"><a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>" class="desa-mobile-link"><?php esc_html_e( 'Agenda Warga', 'radena-desa' ); ?></a></li>
        </ul>
        <?php
    }
    ?>
  </nav>
</aside>

<main id="konten-utama">
