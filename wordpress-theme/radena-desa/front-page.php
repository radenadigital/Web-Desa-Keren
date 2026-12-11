<?php
/**
 * Halaman beranda utama (front-page.php) tema WordPress Radena Desa.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$img_uri = get_template_directory_uri() . '/assets/images/';

// Ambil maksimal 4 berita headline / terbaru untuk Hero Slider
$hero_posts = get_posts(
	array(
		'numberposts'         => 4,
		'post_status'         => 'publish',
		'ignore_sticky_posts' => false,
	)
);

// Fallback pratinjau jika WordPress baru diinstal dan belum memiliki banyak artikel
$demo_slides = array(
	array(
		'title'  => 'Panen Raya Padi Organik Dusun Krajan Hasilkan 6,8 Ton Per Hektare',
		'cat'    => 'Pertanian & Pangan',
		'author' => 'Rocky Sastra',
		'date'   => '10 Desember 2026',
		'img'    => $img_uri . 'hero-sawah.jpg',
		'url'    => '#',
	),
	array(
		'title'  => 'Musyawarah Desa Tetapkan Prioritas RKPDes 2027 dan Perbaikan Jalan Tani',
		'cat'    => 'Pembangunan Desa',
		'author' => 'Usep Wijaya',
		'date'   => '08 Desember 2026',
		'img'    => $img_uri . 'hero-musyawarah.jpg',
		'url'    => '#',
	),
	array(
		'title'  => 'Rehabilitasi Saluran Irigasi Tersier Mengairi 65 Hektare Sawah Produktif',
		'cat'    => 'Infrastruktur Desa',
		'author' => 'M. Ujang',
		'date'   => '05 Desember 2026',
		'img'    => $img_uri . 'proyek-irigasi.jpg',
		'url'    => '#',
	),
);

$latest_posts = get_posts( array( 'numberposts' => 6, 'post_status' => 'publish' ) );
$album_posts  = get_posts( array( 'post_type' => 'galeri_desa', 'numberposts' => 4, 'post_status' => 'publish' ) );
?>

<!-- Hero Slider + Kabar Terbaru -->
<section class="desa-hero" aria-label="<?php esc_attr_e( 'Berita utama dan kabar terbaru', 'radena-desa' ); ?>">
  <div class="desa-container">
    <div class="desa-hero-grid">
      <div id="desa-hero-slider" class="desa-slider" role="region" aria-roledescription="carousel" aria-label="<?php esc_attr_e( 'Sorotan berita desa', 'radena-desa' ); ?>">
        <?php if ( ! empty( $hero_posts ) && count( $hero_posts ) >= 2 ) : ?>
          <?php foreach ( $hero_posts as $idx => $hp ) : ?>
            <?php
            $cats = get_the_category( $hp->ID );
            $cat_name = ! empty( $cats ) ? $cats[0]->name : __( 'Kabar Desa', 'radena-desa' );
            $author_name = get_the_author_meta( 'display_name', $hp->post_author );
            $thumb_url = get_the_post_thumbnail_url( $hp->ID, 'large' );
            if ( ! $thumb_url ) {
                $thumb_url = $demo_slides[ $idx % count( $demo_slides ) ]['img'];
            }
            ?>
            <article class="desa-slide <?php echo 0 === $idx ? 'is-active' : ''; ?>" aria-hidden="<?php echo 0 === $idx ? 'false' : 'true'; ?>">
              <div class="desa-slide-media">
                <img src="<?php echo esc_url( $thumb_url ); ?>" alt="<?php echo esc_attr( $hp->post_title ); ?>">
              </div>
              <div class="desa-slide-body">
                <span class="desa-badge-genteng"><?php echo esc_html( $cat_name ); ?></span>
                <h2 class="desa-slide-title">
                  <a href="<?php echo esc_url( get_permalink( $hp->ID ) ); ?>"><?php echo esc_html( $hp->post_title ); ?></a>
                </h2>
                <div class="desa-slide-meta">
                  <span><svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg> <?php echo esc_html( $author_name ); ?></span>
                  <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( radena_tgl_indo( $hp->post_date ) ); ?></span>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        <?php else : ?>
          <?php foreach ( $demo_slides as $idx => $ds ) : ?>
            <article class="desa-slide <?php echo 0 === $idx ? 'is-active' : ''; ?>" aria-hidden="<?php echo 0 === $idx ? 'false' : 'true'; ?>">
              <div class="desa-slide-media">
                <img src="<?php echo esc_url( $ds['img'] ); ?>" alt="<?php echo esc_attr( $ds['title'] ); ?>">
              </div>
              <div class="desa-slide-body">
                <span class="desa-badge-genteng"><?php echo esc_html( $ds['cat'] ); ?></span>
                <h2 class="desa-slide-title"><a href="<?php echo esc_url( $ds['url'] ); ?>"><?php echo esc_html( $ds['title'] ); ?></a></h2>
                <div class="desa-slide-meta">
                  <span><svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg> <?php echo esc_html( $ds['author'] ); ?></span>
                  <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( $ds['date'] ); ?></span>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        <?php endif; ?>

        <button type="button" class="desa-slider-arrow desa-slider-prev" aria-label="<?php esc_attr_e( 'Berita utama sebelumnya', 'radena-desa' ); ?>">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-left"></use></svg>
        </button>
        <button type="button" class="desa-slider-arrow desa-slider-next" aria-label="<?php esc_attr_e( 'Berita utama berikutnya', 'radena-desa' ); ?>">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-right"></use></svg>
        </button>

        <div class="desa-slider-dots" role="tablist" aria-label="<?php esc_attr_e( 'Pilih slide berita utama', 'radena-desa' ); ?>">
          <?php
          $dot_total = ( ! empty( $hero_posts ) && count( $hero_posts ) >= 2 ) ? count( $hero_posts ) : count( $demo_slides );
          for ( $d = 0; $d < $dot_total; $d++ ) :
              ?>
            <button type="button" class="desa-slider-dot <?php echo 0 === $d ? 'is-active' : ''; ?>" role="tab" aria-selected="<?php echo 0 === $d ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( 'Slide ' . ( $d + 1 ) ); ?>"></button>
          <?php endfor; ?>
        </div>
      </div>

      <!-- Panel Kabar Terbaru -->
      <div class="desa-kabar-panel">
        <div class="desa-kabar-head">
          <h2><?php esc_html_e( 'Kabar terbaru', 'radena-desa' ); ?></h2>
          <a href="<?php echo esc_url( get_permalink( get_option( 'page_for_posts' ) ) ?: home_url( '/?s=' ) ); ?>" class="desa-kabar-all">
            <span><?php esc_html_e( 'Semua berita', 'radena-desa' ); ?></span>
            <svg class="desa-ico" style="width:14px;height:14px;" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        </div>
        <ul class="desa-kabar-list">
          <?php if ( ! empty( $latest_posts ) ) : ?>
            <?php foreach ( array_slice( $latest_posts, 0, 4 ) as $idx => $lp ) : ?>
              <li class="desa-kabar-item">
                <a href="<?php echo esc_url( get_permalink( $lp->ID ) ); ?>" class="desa-kabar-thumb">
                  <?php if ( has_post_thumbnail( $lp->ID ) ) : ?>
                    <?php echo get_the_post_thumbnail( $lp->ID, 'thumbnail' ); ?>
                  <?php else : ?>
                    <img src="<?php echo esc_url( $demo_slides[ $idx % count( $demo_slides ) ]['img'] ); ?>" alt="<?php echo esc_attr( $lp->post_title ); ?>">
                  <?php endif; ?>
                </a>
                <div>
                  <a href="<?php echo esc_url( get_permalink( $lp->ID ) ); ?>" class="desa-kabar-title"><?php echo esc_html( $lp->post_title ); ?></a>
                  <span class="desa-kabar-date"><?php echo esc_html( radena_tgl_indo( $lp->post_date ) ); ?></span>
                </div>
              </li>
            <?php endforeach; ?>
          <?php else : ?>
            <?php foreach ( $demo_slides as $ds ) : ?>
              <li class="desa-kabar-item">
                <span class="desa-kabar-thumb"><img src="<?php echo esc_url( $ds['img'] ); ?>" alt="<?php echo esc_attr( $ds['title'] ); ?>"></span>
                <div>
                  <span class="desa-kabar-title"><?php echo esc_html( $ds['title'] ); ?></span>
                  <span class="desa-kabar-date"><?php echo esc_html( $ds['date'] ); ?></span>
                </div>
              </li>
            <?php endforeach; ?>
          <?php endif; ?>
        </ul>
      </div>
    </div>
  </div>
</section>

<!-- Strip Akses Cepat -->
<section class="desa-quick-strip" aria-label="<?php esc_attr_e( 'Akses cepat layanan desa', 'radena-desa' ); ?>">
  <div class="desa-container">
    <div class="desa-quick-grid">
      <?php
      if ( has_nav_menu( 'quick-access' ) ) {
          $locations = get_nav_menu_locations();
          $menu_obj  = wp_get_nav_menu_object( $locations['quick-access'] );
          $items     = $menu_obj ? wp_get_nav_menu_items( $menu_obj->term_id ) : array();
          foreach ( array_slice( (array) $items, 0, 6 ) as $qi ) :
              $ico = radena_menu_icon( $qi->title );
              ?>
            <a href="<?php echo esc_url( $qi->url ); ?>" class="desa-quick-item">
              <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#<?php echo esc_attr( $ico ); ?>"></use></svg></span>
              <span class="desa-quick-label"><?php echo esc_html( $qi->title ); ?></span>
            </a>
          <?php endforeach; ?>
      <?php } else { ?>
        <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="desa-quick-item">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-newspaper"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Kabar Desa', 'radena-desa' ); ?></span>
        </a>
        <a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>" class="desa-quick-item">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-image"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Proyek Desa', 'radena-desa' ); ?></span>
        </a>
        <a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>" class="desa-quick-item">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Agenda Warga', 'radena-desa' ); ?></span>
        </a>
        <a href="#sambutan-kades" class="desa-quick-item">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-info"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Sambutan Kades', 'radena-desa' ); ?></span>
        </a>
        <a href="#lokasi-kantor" class="desa-quick-item">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-map-pin"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Lokasi Kantor', 'radena-desa' ); ?></span>
        </a>
        <button type="button" class="desa-quick-item desa-wa-trigger" style="text-decoration:none;font-weight:700;color:var(--ink);">
          <span class="desa-quick-icon"><svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg></span>
          <span class="desa-quick-label"><?php esc_html_e( 'Layanan Kontak', 'radena-desa' ); ?></span>
        </button>
      <?php } ?>
    </div>
  </div>
</section>

<!-- Sambutan Kepala Desa -->
<section id="sambutan-kades" class="desa-sambutan" aria-labelledby="judul-sambutan">
  <div class="desa-container">
    <div class="desa-sambutan-grid">
      <figure class="desa-kades-frame">
        <img src="<?php echo esc_url( radena_opt( 'kades_foto' ) ); ?>" alt="<?php echo esc_attr( radena_opt( 'kades_nama' ) ); ?>">
        <figcaption class="desa-kades-cap">
          <strong><?php echo esc_html( radena_opt( 'kades_nama' ) ); ?></strong>
          <span><?php echo esc_html( radena_opt( 'kades_jabatan' ) ); ?></span>
        </figcaption>
      </figure>

      <div>
        <span class="desa-eyebrow"><?php esc_html_e( 'Sambutan Kepala Desa', 'radena-desa' ); ?></span>
        <h2 id="judul-sambutan" class="desa-section-title"><?php echo esc_html( radena_opt( 'kades_nama' ) ); ?></h2>
        <div class="desa-sambutan-text">
          <?php echo wp_kses_post( wpautop( radena_opt( 'kades_sambutan' ) ) ); ?>
        </div>
        <?php
        $kades_page_id = (int) radena_opt( 'kades_page_id' );
        if ( $kades_page_id > 0 ) :
            ?>
          <a href="<?php echo esc_url( get_permalink( $kades_page_id ) ); ?>" class="desa-btn desa-btn-primary">
            <span><?php esc_html_e( 'Baca selengkapnya', 'radena-desa' ); ?></span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        <?php endif; ?>
      </div>
    </div>
  </div>
</section>

<!-- Konten Utama + Sidebar -->
<section class="desa-main-section">
  <div class="desa-container">
    <div class="desa-two-col">
      <div class="desa-col-primary">
        <!-- Berita & Pengumuman Desa -->
        <div>
          <div class="desa-block-head">
            <h2 class="desa-section-title"><?php esc_html_e( 'Kabar & Pengumuman', 'radena-desa' ); ?></h2>
            <a href="<?php echo esc_url( get_permalink( get_option( 'page_for_posts' ) ) ?: home_url( '/?s=' ) ); ?>" class="desa-more-link">
              <span><?php esc_html_e( 'Lihat semua', 'radena-desa' ); ?></span>
              <svg class="desa-ico" style="width:15px;height:15px;" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
            </a>
          </div>

          <div class="desa-news-list">
            <?php if ( ! empty( $latest_posts ) ) : ?>
              <?php foreach ( array_slice( $latest_posts, 0, 4 ) as $idx => $post_item ) : ?>
                <?php
                $p_thumb = get_the_post_thumbnail_url( $post_item->ID, 'medium_large' );
                $p_views = (int) get_post_meta( $post_item->ID, '_radena_views', true );
                ?>
                <article class="desa-news-row">
                  <a href="<?php echo esc_url( get_permalink( $post_item->ID ) ); ?>" class="desa-news-thumb">
                    <?php if ( $p_thumb ) : ?>
                      <img src="<?php echo esc_url( $p_thumb ); ?>" alt="<?php echo esc_attr( $post_item->post_title ); ?>">
                    <?php else : ?>
                      <img src="<?php echo esc_url( $demo_slides[ $idx % count( $demo_slides ) ]['img'] ); ?>" alt="<?php echo esc_attr( $post_item->post_title ); ?>">
                    <?php endif; ?>
                  </a>
                  <div>
                    <h3 class="desa-news-title"><a href="<?php echo esc_url( get_permalink( $post_item->ID ) ); ?>"><?php echo esc_html( $post_item->post_title ); ?></a></h3>
                    <p class="desa-news-excerpt"><?php echo esc_html( wp_trim_words( wp_strip_all_tags( $post_item->post_content ), 24, '...' ) ); ?></p>
                    <div class="desa-meta-line">
                      <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( radena_tgl_indo( $post_item->post_date ) ); ?></span>
                      <span><svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg> <?php echo esc_html( $p_views ); ?> <?php esc_html_e( 'dibaca', 'radena-desa' ); ?></span>
                    </div>
                  </div>
                </article>
              <?php endforeach; ?>
            <?php else : ?>
              <?php foreach ( $demo_slides as $ds ) : ?>
                <article class="desa-news-row">
                  <span class="desa-news-thumb"><img src="<?php echo esc_url( $ds['img'] ); ?>" alt="<?php echo esc_attr( $ds['title'] ); ?>"></span>
                  <div>
                    <h3 class="desa-news-title"><a href="<?php echo esc_url( $ds['url'] ); ?>"><?php echo esc_html( $ds['title'] ); ?></a></h3>
                    <p class="desa-news-excerpt"><?php esc_html_e( 'Publikasi kabar pembangunan dan pemberdayaan warga melalui portal informasi resmi desa.', 'radena-desa' ); ?></p>
                    <div class="desa-meta-line">
                      <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( $ds['date'] ); ?></span>
                      <span><svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg> <?php echo esc_html( $ds['author'] ); ?></span>
                    </div>
                  </div>
                </article>
              <?php endforeach; ?>
            <?php endif; ?>
          </div>
        </div>

        <!-- Galeri Proyek & Kegiatan Desa -->
        <div>
          <div class="desa-block-head">
            <h2 class="desa-section-title"><?php esc_html_e( 'Proyek & kegiatan desa', 'radena-desa' ); ?></h2>
            <a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>" class="desa-more-link">
              <span><?php esc_html_e( 'Semua album', 'radena-desa' ); ?></span>
              <svg class="desa-ico" style="width:15px;height:15px;" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
            </a>
          </div>

          <div class="desa-album-grid">
            <?php
            $demo_albums = array(
                array( 'title' => 'Pembangunan Saluran Irigasi Tersier Blok Sawah Timur', 'img' => $img_uri . 'proyek-irigasi.jpg' ),
                array( 'title' => 'Revitalisasi Halaman & Ruang Pelayanan Kantor Desa', 'img' => $img_uri . 'kantor-desa-modern.jpg' ),
                array( 'title' => 'Musyawarah Perencanaan Pembangunan Dusun Terpadu', 'img' => $img_uri . 'hero-musyawarah.jpg' ),
                array( 'title' => 'Panen Raya & Penguatan Lumbung Pangan Desa', 'img' => $img_uri . 'hero-sawah.jpg' ),
            );
            if ( ! empty( $album_posts ) ) :
                foreach ( $album_posts as $idx => $al ) :
                    $a_thumb = get_the_post_thumbnail_url( $al->ID, 'medium_large' );
                    if ( ! $a_thumb ) {
                        $a_thumb = $demo_albums[ $idx % count( $demo_albums ) ]['img'];
                    }
                    ?>
                  <a href="<?php echo esc_url( get_permalink( $al->ID ) ); ?>" class="desa-album-card">
                    <img src="<?php echo esc_url( $a_thumb ); ?>" alt="<?php echo esc_attr( $al->post_title ); ?>">
                    <div class="desa-album-overlay">
                      <span class="desa-album-count"><svg class="desa-ico" style="width:14px;height:14px;" aria-hidden="true"><use href="#i-image"></use></svg> <?php esc_html_e( 'Dokumentasi', 'radena-desa' ); ?></span>
                      <h3 class="desa-album-title"><?php echo esc_html( $al->post_title ); ?></h3>
                    </div>
                  </a>
                <?php
                endforeach;
            else :
                foreach ( $demo_albums as $da ) :
                    ?>
                  <a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>" class="desa-album-card">
                    <img src="<?php echo esc_url( $da['img'] ); ?>" alt="<?php echo esc_attr( $da['title'] ); ?>">
                    <div class="desa-album-overlay">
                      <span class="desa-album-count"><svg class="desa-ico" style="width:14px;height:14px;" aria-hidden="true"><use href="#i-image"></use></svg> <?php esc_html_e( 'Galeri', 'radena-desa' ); ?></span>
                      <h3 class="desa-album-title"><?php echo esc_html( $da['title'] ); ?></h3>
                    </div>
                  </a>
                <?php
                endforeach;
            endif;
            ?>
          </div>
        </div>
      </div>

      <?php get_sidebar(); ?>
    </div>
  </div>
</section>

<!-- Lokasi Kantor Desa -->
<section id="lokasi-kantor" class="desa-lokasi" aria-labelledby="judul-lokasi">
  <div class="desa-container">
    <div class="desa-lokasi-grid">
      <div>
        <span class="desa-eyebrow desa-eyebrow-light"><?php esc_html_e( 'Kantor Pelayanan Publik', 'radena-desa' ); ?></span>
        <h2 id="judul-lokasi" class="desa-section-title desa-section-title-light"><?php esc_html_e( 'Lokasi kantor desa', 'radena-desa' ); ?></h2>
        <p class="desa-lokasi-address"><?php echo esc_html( radena_opt( 'desa_alamat' ) ); ?></p>
        <p class="desa-lokasi-hours"><?php esc_html_e( 'Jam Pelayanan:', 'radena-desa' ); ?> <?php echo esc_html( radena_opt( 'desa_jam_layanan' ) ); ?></p>
        <div class="desa-lokasi-chips">
          <?php $telp = radena_opt( 'desa_telp' ); ?>
          <?php if ( '' !== $telp ) : ?>
            <a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $telp ) ); ?>" class="desa-lokasi-chip">
              <svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg>
              <span><?php echo esc_html( $telp ); ?></span>
            </a>
          <?php endif; ?>
          <?php $email = radena_opt( 'desa_email' ); ?>
          <?php if ( '' !== $email ) : ?>
            <a href="mailto:<?php echo esc_attr( $email ); ?>" class="desa-lokasi-chip">
              <svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg>
              <span><?php echo esc_html( $email ); ?></span>
            </a>
          <?php endif; ?>
        </div>
      </div>

      <div class="desa-lokasi-card">
        <img src="<?php echo esc_url( radena_opt( 'kantor_foto' ) ); ?>" alt="<?php echo esc_attr( radena_opt( 'kantor_judul' ) ); ?>">
        <div class="desa-lokasi-caption">
          <div>
            <strong><?php echo esc_html( radena_opt( 'kantor_judul' ) ); ?></strong>
            <span><?php echo esc_html( radena_opt( 'desa_kecamatan' ) ); ?></span>
          </div>
          <button type="button" class="desa-btn desa-btn-padi desa-wa-trigger" style="padding:8px 14px;font-size:0.84rem;text-decoration:none;">
            <?php esc_html_e( 'Hubungi Kami', 'radena-desa' ); ?>
          </button>
        </div>
      </div>
    </div>
  </div>
</section>

<?php get_footer(); ?>
