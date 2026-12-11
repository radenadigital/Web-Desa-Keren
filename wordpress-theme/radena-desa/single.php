<?php
/**
 * Template detail artikel, agenda, dan proyek desa.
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
            radena_post_views_increment( get_the_ID() );
            $cats    = get_the_category();
            $views   = (int) get_post_meta( get_the_ID(), '_radena_views', true );
            $caption = get_the_post_thumbnail_caption();
            ?>
          <nav class="desa-breadcrumb" aria-label="<?php esc_attr_e( 'Navigasi jejak halaman', 'radena-desa' ); ?>">
            <ol>
              <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
              <?php if ( ! empty( $cats ) ) : ?>
                <li aria-hidden="true">/</li>
                <li><a href="<?php echo esc_url( get_category_link( $cats[0]->term_id ) ); ?>"><?php echo esc_html( $cats[0]->name ); ?></a></li>
              <?php endif; ?>
              <li aria-hidden="true">/</li>
              <li aria-current="page"><?php the_title(); ?></li>
            </ol>
          </nav>

          <article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
            <header class="desa-inner-header">
              <?php if ( ! empty( $cats ) ) : ?>
                <span class="desa-badge-genteng"><?php echo esc_html( $cats[0]->name ); ?></span>
              <?php endif; ?>
              <h1 class="desa-page-title"><?php the_title(); ?></h1>
              <div class="desa-meta-line">
                <span><svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg> <?php the_author(); ?></span>
                <span><svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg> <?php echo esc_html( radena_tgl_indo( get_the_date( 'Y-m-d' ) ) ); ?></span>
                <span><svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg> <?php echo esc_html( $views ); ?> <?php esc_html_e( 'dibaca', 'radena-desa' ); ?></span>
              </div>
            </header>

            <?php if ( has_post_thumbnail() ) : ?>
              <figure class="desa-featured-img">
                <?php the_post_thumbnail( 'large' ); ?>
                <?php if ( $caption ) : ?>
                  <figcaption><?php echo esc_html( $caption ); ?></figcaption>
                <?php endif; ?>
              </figure>
            <?php endif; ?>

            <div class="desa-prose">
              <?php the_content(); ?>
            </div>

            <?php
            $tags = get_the_tags();
            if ( $tags ) :
                ?>
              <div style="margin-top:24px;padding-top:16px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <span class="desa-meta-line"><svg class="desa-ico" aria-hidden="true"><use href="#i-tag"></use></svg> <?php esc_html_e( 'Topik:', 'radena-desa' ); ?></span>
                <?php foreach ( $tags as $tg ) : ?>
                  <a href="<?php echo esc_url( get_tag_link( $tg->term_id ) ); ?>" style="padding:4px 10px;border-radius:4px;background:var(--kabut);border:1px solid var(--line);font-size:0.82rem;font-weight:600;color:var(--ink);">
                    <?php echo esc_html( $tg->name ); ?>
                  </a>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          </article>

          <?php
          if ( comments_open() || get_comments_number() ) {
              comments_template();
          }
          ?>
        <?php endwhile; ?>
      </div>

      <?php get_sidebar(); ?>
    </div>
  </div>
</div>

<?php get_footer(); ?>
