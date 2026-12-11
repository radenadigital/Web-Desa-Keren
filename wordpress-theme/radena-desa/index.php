<?php
/**
 * Template daftar berita, arsip kategori/CPT, dan hasil pencarian.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$page_heading = __( 'Kabar & Informasi Desa', 'radena-desa' );
if ( is_search() ) {
	/* translators: %s: kata kunci pencarian */
	$page_heading = sprintf( __( 'Hasil Pencarian: "%s"', 'radena-desa' ), get_search_query() );
} elseif ( is_category() || is_tag() ) {
	$page_heading = single_term_title( '', false );
} elseif ( is_post_type_archive() ) {
	$page_heading = post_type_archive_title( '', false );
}
?>

<div class="desa-inner-wrap">
  <div class="desa-container">
    <div class="desa-two-col">
      <div style="min-width:0;">
        <nav class="desa-breadcrumb" aria-label="<?php esc_attr_e( 'Navigasi jejak halaman', 'radena-desa' ); ?>">
          <ol>
            <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page"><?php echo esc_html( $page_heading ); ?></li>
          </ol>
        </nav>

        <header class="desa-inner-header">
          <h1 class="desa-page-title"><?php echo esc_html( $page_heading ); ?></h1>
        </header>

        <?php if ( have_posts() ) : ?>
          <div class="desa-news-list">
            <?php
            while ( have_posts() ) :
                the_post();
                ?>
              <article id="post-<?php the_ID(); ?>" <?php post_class( 'desa-news-row' ); ?>>
                <a href="<?php the_permalink(); ?>" class="desa-news-thumb" aria-label="<?php the_title_attribute(); ?>">
                  <?php if ( has_post_thumbnail() ) : ?>
                    <?php the_post_thumbnail( 'medium_large' ); ?>
                  <?php else : ?>
                    <div class="desa-noimg" aria-hidden="true"></div>
                  <?php endif; ?>
                </a>
                <div>
                  <h2 class="desa-news-title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
                  <p class="desa-news-excerpt"><?php echo esc_html( get_the_excerpt() ); ?></p>
                  <div class="desa-meta-line">
                    <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( radena_tgl_indo( get_the_date( 'Y-m-d' ) ) ); ?></span>
                    <span><svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg> <?php the_author(); ?></span>
                  </div>
                </div>
              </article>
            <?php endwhile; ?>
          </div>

          <?php
          the_posts_pagination(
              array(
                  'prev_text' => '&larr; ' . __( 'Sebelumnya', 'radena-desa' ),
                  'next_text' => __( 'Berikutnya', 'radena-desa' ) . ' &rarr;',
              )
          );
          ?>
        <?php else : ?>
          <div class="desa-alert">
            <?php esc_html_e( 'Belum ada konten yang sesuai pada bagian ini.', 'radena-desa' ); ?>
          </div>
        <?php endif; ?>
      </div>

      <?php get_sidebar(); ?>
    </div>
  </div>
</div>

<?php get_footer(); ?>
