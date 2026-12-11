<?php
/**
 * Sidebar Portal Desa: Tab berita (Terbaru/Populer/Acak), Agenda, dan Nomor Penting.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$tab_terbaru = get_posts( array( 'numberposts' => 4, 'post_status' => 'publish' ) );
$tab_populer = get_posts(
	array(
		'numberposts' => 4,
		'post_status' => 'publish',
		'meta_key'    => '_radena_views',
		'orderby'     => 'meta_value_num',
		'order'       => 'DESC',
	)
);
if ( empty( $tab_populer ) ) {
	$tab_populer = $tab_terbaru;
}
$tab_acak = get_posts(
	array(
		'numberposts' => 4,
		'post_status' => 'publish',
		'orderby'     => 'rand',
	)
);

$agendas = get_posts(
	array(
		'post_type'   => 'agenda_desa',
		'numberposts' => 3,
		'post_status' => 'publish',
	)
);

$phones = radena_get_important_phones();
?>
<aside class="desa-sidebar" aria-label="<?php esc_attr_e( 'Bilah samping informasi desa', 'radena-desa' ); ?>">
  <!-- Widget Tab Berita -->
  <section class="desa-side-box" style="padding:0;overflow:hidden;">
    <div class="desa-tabs" role="tablist" aria-label="<?php esc_attr_e( 'Daftar berita pilihan', 'radena-desa' ); ?>">
      <button type="button" class="desa-tab-btn is-active" role="tab" aria-selected="true" tabindex="0"><?php esc_html_e( 'Terbaru', 'radena-desa' ); ?></button>
      <button type="button" class="desa-tab-btn" role="tab" aria-selected="false" tabindex="-1"><?php esc_html_e( 'Populer', 'radena-desa' ); ?></button>
      <button type="button" class="desa-tab-btn" role="tab" aria-selected="false" tabindex="-1"><?php esc_html_e( 'Acak', 'radena-desa' ); ?></button>
    </div>

    <?php
    $tab_sets = array( $tab_terbaru, $tab_populer, $tab_acak );
    foreach ( $tab_sets as $t_idx => $posts_list ) :
        ?>
      <div class="desa-tab-panel" role="tabpanel" <?php echo $t_idx > 0 ? 'hidden' : ''; ?>>
        <ul class="desa-tab-list">
          <?php if ( ! empty( $posts_list ) ) : ?>
            <?php foreach ( $posts_list as $tp ) : ?>
              <li class="desa-tab-item">
                <a href="<?php echo esc_url( get_permalink( $tp->ID ) ); ?>" class="desa-tab-thumb" aria-label="<?php echo esc_attr( $tp->post_title ); ?>">
                  <?php if ( has_post_thumbnail( $tp->ID ) ) : ?>
                    <?php echo get_the_post_thumbnail( $tp->ID, 'thumbnail' ); ?>
                  <?php else : ?>
                    <div class="desa-noimg" aria-hidden="true"></div>
                  <?php endif; ?>
                </a>
                <div style="min-width:0;">
                  <a href="<?php echo esc_url( get_permalink( $tp->ID ) ); ?>" class="desa-tab-link"><?php echo esc_html( $tp->post_title ); ?></a>
                  <span class="desa-tab-meta"><?php echo esc_html( radena_tgl_indo( $tp->post_date ) ); ?></span>
                </div>
              </li>
            <?php endforeach; ?>
          <?php else : ?>
            <li class="desa-tab-meta"><?php esc_html_e( 'Belum ada artikel diterbitkan.', 'radena-desa' ); ?></li>
          <?php endif; ?>
        </ul>
      </div>
    <?php endforeach; ?>
  </section>

  <!-- Agenda Warga -->
  <section class="desa-side-box">
    <div class="desa-side-head">
      <h3 class="desa-side-title"><?php esc_html_e( 'Agenda warga', 'radena-desa' ); ?></h3>
      <a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>"><?php esc_html_e( 'Semua agenda', 'radena-desa' ); ?></a>
    </div>
    <ul class="desa-agenda-list">
      <?php if ( ! empty( $agendas ) ) : ?>
        <?php foreach ( $agendas as $ag ) : ?>
          <?php
          $tgl_raw = get_post_meta( $ag->ID, 'tanggal_agenda', true );
          $ts      = $tgl_raw ? strtotime( $tgl_raw ) : strtotime( $ag->post_date );
          $day     = gmdate( 'd', $ts );
          $mon     = gmdate( 'M Y', $ts );
          $lokasi  = get_post_meta( $ag->ID, 'tempat_agenda', true );
          ?>
          <li class="desa-agenda-item">
            <div class="desa-cal-badge">
              <span class="desa-cal-day"><?php echo esc_html( $day ); ?></span>
              <span class="desa-cal-month"><?php echo esc_html( $mon ); ?></span>
            </div>
            <div>
              <a href="<?php echo esc_url( get_permalink( $ag->ID ) ); ?>" class="desa-tab-link"><?php echo esc_html( $ag->post_title ); ?></a>
              <?php if ( $lokasi ) : ?>
                <span class="desa-tab-meta"><?php echo esc_html( $lokasi ); ?></span>
              <?php endif; ?>
            </div>
          </li>
        <?php endforeach; ?>
      <?php else : ?>
        <li class="desa-agenda-item">
          <div class="desa-cal-badge"><span class="desa-cal-day">15</span><span class="desa-cal-month">Des</span></div>
          <div>
            <strong class="desa-tab-link" style="font-weight:600;"><?php esc_html_e( 'Layanan Rekam e-KTP & KK Keliling', 'radena-desa' ); ?></strong>
            <span class="desa-tab-meta"><?php esc_html_e( 'Aula Balai Desa · 08.30 - 14.00 WIB', 'radena-desa' ); ?></span>
          </div>
        </li>
        <li class="desa-agenda-item">
          <div class="desa-cal-badge"><span class="desa-cal-day">19</span><span class="desa-cal-month">Des</span></div>
          <div>
            <strong class="desa-tab-link" style="font-weight:600;"><?php esc_html_e( 'Pelatihan Kemasan UMKM BUMDes', 'radena-desa' ); ?></strong>
            <span class="desa-tab-meta"><?php esc_html_e( 'Pendopo Timur Desa · 09.00 - 12.30 WIB', 'radena-desa' ); ?></span>
          </div>
        </li>
      <?php endif; ?>
    </ul>
  </section>

  <!-- Nomor Telepon Penting -->
  <?php if ( ! empty( $phones ) ) : ?>
    <section class="desa-side-box">
      <h3 class="desa-side-title"><?php esc_html_e( 'Nomor telepon penting', 'radena-desa' ); ?></h3>
      <ul class="desa-phone-list">
        <?php foreach ( $phones as $ph ) : ?>
          <li class="desa-phone-item">
            <span class="desa-phone-name"><?php echo esc_html( $ph['nama'] ); ?></span>
            <a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $ph['telp'] ) ); ?>" class="desa-phone-link">
              <svg class="desa-ico" style="width:14px;height:14px;" aria-hidden="true"><use href="#i-phone"></use></svg>
              <span><?php echo esc_html( $ph['telp'] ); ?></span>
            </a>
          </li>
        <?php endforeach; ?>
      </ul>
    </section>
  <?php endif; ?>

  <?php if ( is_active_sidebar( 'sidebar-desa' ) ) : ?>
    <?php dynamic_sidebar( 'sidebar-desa' ); ?>
  <?php endif; ?>
</aside>
