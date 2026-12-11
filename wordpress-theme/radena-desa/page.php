<?php
/**
 * Template halaman statis WordPress (Profil Desa, Visi Misi, Struktur Organisasi, dll).
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<div class="desa-inner-wrap">
  <div class="desa-container">
    <div class="desa-two-col">
      <div style="min-width:0;">
        <?php
        while ( have_posts() ) :
            the_post();
            ?>
          <nav class="desa-breadcrumb" aria-label="<?php esc_attr_e( 'Navigasi jejak halaman', 'radena-desa' ); ?>">
            <ol>
              <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page"><?php the_title(); ?></li>
            </ol>
          </nav>

          <article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
            <header class="desa-inner-header">
              <h1 class="desa-page-title"><?php the_title(); ?></h1>
              <div class="desa-meta-line">
                <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( radena_tgl_indo( get_the_modified_date( 'Y-m-d' ) ) ); ?></span>
              </div>
            </header>

            <?php if ( has_post_thumbnail() ) : ?>
              <figure class="desa-featured-img">
                <?php the_post_thumbnail( 'large' ); ?>
              </figure>
            <?php endif; ?>

            <div class="desa-prose">
              <?php the_content(); ?>
            </div>
          </article>
        <?php endwhile; ?>
      </div>

      <?php get_sidebar(); ?>
    </div>
  </div>
</div>

<?php get_footer(); ?>
