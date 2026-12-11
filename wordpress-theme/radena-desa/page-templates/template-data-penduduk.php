<?php
/**
 * Template Name: Data Penduduk (Lebar Penuh)
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$penduduk_rows = array(
	array( 'no_kk' => '3201051408090011', 'nik' => '3201051204750003', 'nama' => 'Cecep Hermawan', 'jk' => 'Laki-laki', 'ttl' => 'Bogor, 12 April 1975', 'pekerjaan' => 'Petani / Pekebun', 'alamat' => 'Kp. Krajan RT 02/01', 'dusun' => 'Dusun I Krajan' ),
	array( 'no_kk' => '3201051408090011', 'nik' => '3201055509790002', 'nama' => 'Yanti Nurhayati', 'jk' => 'Perempuan', 'ttl' => 'Bogor, 15 September 1979', 'pekerjaan' => 'Mengurus Rumah Tangga', 'alamat' => 'Kp. Krajan RT 02/01', 'dusun' => 'Dusun I Krajan' ),
	array( 'no_kk' => '3201051408090011', 'nik' => '3201052106040001', 'nama' => 'Rizky Ramadhan', 'jk' => 'Laki-laki', 'ttl' => 'Bogor, 21 Juni 2004', 'pekerjaan' => 'Mahasiswa', 'alamat' => 'Kp. Krajan RT 02/01', 'dusun' => 'Dusun I Krajan' ),
	array( 'no_kk' => '3201052311120045', 'nik' => '3201050803820004', 'nama' => 'Agus Setiawan', 'jk' => 'Laki-laki', 'ttl' => 'Sukabumi, 08 Maret 1982', 'pekerjaan' => 'Wiraswasta UMKM', 'alamat' => 'Kp. Mekarsari RT 04/02', 'dusun' => 'Dusun II Mekarsari' ),
	array( 'no_kk' => '3201052311120045', 'nik' => '3201054411860005', 'nama' => 'Siti Maryam', 'jk' => 'Perempuan', 'ttl' => 'Bogor, 04 November 1986', 'pekerjaan' => 'Pedagang', 'alamat' => 'Kp. Mekarsari RT 04/02', 'dusun' => 'Dusun II Mekarsari' ),
	array( 'no_kk' => '3201050905150072', 'nik' => '3201054907900001', 'nama' => 'Rina Puspitasari, A.Md.Keb', 'jk' => 'Perempuan', 'ttl' => 'Cianjur, 09 Juli 1990', 'pekerjaan' => 'Bidan Desa', 'alamat' => 'Kp. Cempaka RT 01/03', 'dusun' => 'Dusun III Cempaka' ),
	array( 'no_kk' => '3201050202180088', 'nik' => '3201051901680002', 'nama' => 'H. Encep Abdurahman', 'jk' => 'Laki-laki', 'ttl' => 'Bogor, 19 Januari 1968', 'pekerjaan' => 'Pengrajin Bambu', 'alamat' => 'Kp. Pasir Angin RT 03/04', 'dusun' => 'Dusun IV Pasir Angin' ),
);
?>

<div class="desa-inner-wrap">
  <div class="desa-container">
    <nav class="desa-breadcrumb" aria-label="<?php esc_attr_e( 'Navigasi jejak halaman', 'radena-desa' ); ?>">
      <ol>
        <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page"><?php the_title(); ?></li>
      </ol>
    </nav>

    <header class="desa-inner-header">
      <h1 class="desa-page-title"><?php the_title(); ?></h1>
      <p style="margin:0;color:var(--ink-soft);">
        <?php esc_html_e( 'Pencarian langsung berdasarkan nama, NIK, nomor KK, atau filter dusun.', 'radena-desa' ); ?>
      </p>
    </header>

    <?php
    while ( have_posts() ) :
        the_post();
        if ( trim( get_the_content() ) !== '' ) :
            ?>
          <div class="desa-prose" style="margin-bottom:24px;">
            <?php the_content(); ?>
          </div>
        <?php
        endif;
    endwhile;
    ?>

    <div class="desa-form-grid" style="margin-bottom:18px;align-items:end;">
      <div>
        <label for="desa-penduduk-search" class="desa-label"><?php esc_html_e( 'Cari Nama / NIK / Alamat', 'radena-desa' ); ?></label>
        <input type="search" id="desa-penduduk-search" class="desa-input" placeholder="<?php esc_attr_e( 'Ketik nama warga, pekerjaan, atau NIK...', 'radena-desa' ); ?>">
      </div>
      <div>
        <label for="desa-penduduk-dusun" class="desa-label"><?php esc_html_e( 'Filter Dusun', 'radena-desa' ); ?></label>
        <select id="desa-penduduk-dusun" class="desa-select">
          <option value=""><?php esc_html_e( 'Semua Dusun', 'radena-desa' ); ?></option>
          <option value="Dusun I Krajan">Dusun I Krajan</option>
          <option value="Dusun II Mekarsari">Dusun II Mekarsari</option>
          <option value="Dusun III Cempaka">Dusun III Cempaka</option>
          <option value="Dusun IV Pasir Angin">Dusun IV Pasir Angin</option>
        </select>
      </div>
    </div>

    <p style="margin:0 0 12px;font-size:0.88rem;color:var(--ink-soft);">
      <?php esc_html_e( 'Menampilkan', 'radena-desa' ); ?> <strong id="desa-penduduk-count"><?php echo count( $penduduk_rows ); ?></strong> <?php esc_html_e( 'data warga.', 'radena-desa' ); ?>
    </p>

    <div class="desa-table-wrap">
      <table id="desa-penduduk-table" class="desa-table">
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Lengkap</th>
            <th>L/P</th>
            <th>Tempat, Tgl Lahir</th>
            <th>Pekerjaan</th>
            <th>Alamat &amp; Dusun</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ( $penduduk_rows as $i => $row ) : ?>
            <tr data-dusun="<?php echo esc_attr( $row['dusun'] ); ?>">
              <td><?php echo esc_html( $i + 1 ); ?></td>
              <td><strong><?php echo esc_html( $row['nama'] ); ?></strong><br><small style="color:var(--ink-soft);">NIK: <?php echo esc_html( $row['nik'] ); ?></small></td>
              <td><?php echo esc_html( $row['jk'] ); ?></td>
              <td><?php echo esc_html( $row['ttl'] ); ?></td>
              <td><?php echo esc_html( $row['pekerjaan'] ); ?></td>
              <td><?php echo esc_html( $row['alamat'] . ' · ' . $row['dusun'] ); ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>

<?php get_footer(); ?>
