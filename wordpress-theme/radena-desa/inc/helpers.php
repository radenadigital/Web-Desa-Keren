<?php
/**
 * Helper tampilan, sprite SVG, tanggal Indonesia, dan nilai bawaan Customizer.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'radena_defaults' ) ) {
	/**
	 * Nilai bawaan Customizer agar tema langsung tampil rapi saat pertama diaktifkan.
	 */
	function radena_defaults() {
		$img_uri = get_template_directory_uri() . '/assets/images/';
		return array(
			'desa_nama'           => 'Desa Bogor Selatan',
			'desa_kecamatan'      => 'Kecamatan Caringin, Kabupaten Bogor',
			'desa_alamat'         => 'Jl. Raya Mayjen HR. Edi Sukma KM. 18 Kecamatan Caringin Kabupaten Bogor, Jawa Barat 17630',
			'desa_jam_layanan'    => 'Senin - Jumat, 08.00 - 15.30 WIB',
			'desa_telp'           => '(0251) 241 392',
			'desa_email'          => 'pemdes@bogorselatan.desa.id',
			'desa_deskripsi'      => 'Portal informasi resmi Pemerintah Desa Bogor Selatan untuk keterbukaan kabar pembangunan, agenda warga, layanan kependudukan, serta aspirasi masyarakat desa.',
			'desa_fb'             => 'https://facebook.com',
			'desa_x'              => 'https://x.com',
			'desa_web'            => 'https://bogorselatan.desa.id',
			'desa_yt'             => 'https://youtube.com',

			// Running text & WhatsApp Radena Digital
			'ticker_show'         => true,
			'ticker_disclaimer'   => 'Website ini merupakan Prototype (hanya contoh); informasi di dalamnya juga hanya contoh, apabila ada kesamaan tempat, nama, waktu, dan lainnya hanya kebetulan belaka.',
			'ticker_offer'        => 'Tertarik Desain Website ini? Hubungi Radena Digital',
			'ticker_hp_label'     => 'Hp. 0858-1139-1953',
			'ticker_wa_number'    => '6285811391953',

			// Sambutan Kepala Desa
			'kades_nama'          => 'H. M. Dadang Sukmana',
			'kades_jabatan'       => 'Kepala Desa Bogor Selatan',
			'kades_foto'          => $img_uri . 'kades-modern.jpg',
			'kades_sambutan'      => "Assalamu’alaikum warahmatullahi wabarakatuh. Puji syukur ke hadirat Tuhan Yang Maha Esa atas limpahan rahmat sehingga Website Portal dan Media Informasi Desa Bogor Selatan dapat hadir sebagai jembatan komunikasi terbuka antara Pemerintah Desa dan seluruh lapisan masyarakat.\n\nMelalui portal ini, warga dapat memantau perkembangan pembangunan fisik desa, jadwal posyandu dan musyawarah dusun, pengumuman penyaluran bantuan, hingga layanan administrasi kependudukan secara lebih cepat, rapi, dan akuntabel.",
			'kades_page_id'       => 0,

			// Lokasi Kantor Desa
			'kantor_foto'         => $img_uri . 'kantor-desa-modern.jpg',
			'kantor_judul'        => 'Balai Desa Bogor Selatan',

			// Nomor Telepon Penting
			'telp_penting_1_nama' => 'Pelayanan Balai Desa',
			'telp_penting_1_no'   => '(0251) 241 392',
			'telp_penting_2_nama' => 'Tanggap Bencana',
			'telp_penting_2_no'   => '0812-1010-9002',
			'telp_penting_3_nama' => 'Binwil Tramtibum',
			'telp_penting_3_no'   => '0851-3433-4979',
			'telp_penting_4_nama' => 'Pos Pemadam Kec.',
			'telp_penting_4_no'   => '0812-1010-9002',
		);
	}
}

if ( ! function_exists( 'radena_opt' ) ) {
	/**
	 * Ambil opsi Customizer dengan fallback bawaan.
	 */
	function radena_opt( $key ) {
		$defaults = radena_defaults();
		$fallback = isset( $defaults[ $key ] ) ? $defaults[ $key ] : '';
		return get_theme_mod( 'radena_' . $key, $fallback );
	}
}

if ( ! function_exists( 'radena_tanggal_hari_ini' ) ) {
	/**
	 * Format tanggal hari ini dalam Bahasa Indonesia.
	 */
	function radena_tanggal_hari_ini() {
		$hari  = array( 'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu' );
		$bulan = array(
			1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
			'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
		);
		$ts = current_time( 'timestamp' );
		$h  = $hari[ (int) gmdate( 'w', $ts ) ];
		$b  = $bulan[ (int) gmdate( 'n', $ts ) ];
		return $h . ', ' . gmdate( 'j', $ts ) . ' ' . $b . ' ' . gmdate( 'Y', $ts );
	}
}

if ( ! function_exists( 'radena_tgl_indo' ) ) {
	/**
	 * Format tanggal post/agenda dalam Bahasa Indonesia.
	 */
	function radena_tgl_indo( $date_string ) {
		if ( empty( $date_string ) ) {
			return '';
		}
		$bulan = array(
			1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
			'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
		);
		$ts = strtotime( $date_string );
		if ( ! $ts ) {
			return $date_string;
		}
		$b = (int) gmdate( 'n', $ts );
		return gmdate( 'j', $ts ) . ' ' . ( isset( $bulan[ $b ] ) ? $bulan[ $b ] : '' ) . ' ' . gmdate( 'Y', $ts );
	}
}

if ( ! function_exists( 'radena_menu_icon' ) ) {
	/**
	 * Pilih ID ikon SVG berdasarkan judul menu.
	 */
	function radena_menu_icon( $label ) {
		$n = strtolower( (string) $label );
		if ( false !== strpos( $n, 'visi' ) || false !== strpos( $n, 'misi' ) ) {
			return 'i-target';
		}
		if ( false !== strpos( $n, 'struktur' ) || false !== strpos( $n, 'perangkat' ) ) {
			return 'i-sitemap';
		}
		if ( false !== strpos( $n, 'profil' ) || false !== strpos( $n, 'tentang' ) ) {
			return 'i-info';
		}
		if ( false !== strpos( $n, 'proyek' ) || false !== strpos( $n, 'album' ) || false !== strpos( $n, 'galeri' ) ) {
			return 'i-image';
		}
		if ( false !== strpos( $n, 'agenda' ) || false !== strpos( $n, 'jadwal' ) ) {
			return 'i-calendar';
		}
		if ( false !== strpos( $n, 'penduduk' ) || false !== strpos( $n, 'warga' ) ) {
			return 'i-users';
		}
		if ( false !== strpos( $n, 'hubungi' ) || false !== strpos( $n, 'kontak' ) ) {
			return 'i-phone';
		}
		if ( false !== strpos( $n, 'video' ) ) {
			return 'i-play';
		}
		if ( false !== strpos( $n, 'berita' ) || false !== strpos( $n, 'pengumuman' ) ) {
			return 'i-newspaper';
		}
		return 'i-file-text';
	}
}

if ( ! function_exists( 'radena_get_important_phones' ) ) {
	/**
	 * Ambil daftar nomor telepon penting dari Customizer (sembunyikan yang kosong).
	 */
	function radena_get_important_phones() {
		$items = array();
		for ( $i = 1; $i <= 4; $i++ ) {
			$nama = trim( (string) radena_opt( 'telp_penting_' . $i . '_nama' ) );
			$no   = trim( (string) radena_opt( 'telp_penting_' . $i . '_no' ) );
			if ( '' !== $nama && '' !== $no ) {
				$items[] = array(
					'nama' => $nama,
					'telp' => $no,
				);
			}
		}
		return $items;
	}
}

if ( ! function_exists( 'radena_get_socials' ) ) {
	/**
	 * Ambil daftar tautan media sosial yang terisi.
	 */
	function radena_get_socials() {
		$map = array(
			'desa_fb'  => array( 'label' => 'Facebook', 'icon' => 'i-facebook' ),
			'desa_x'   => array( 'label' => 'Twitter / X', 'icon' => 'i-twitter' ),
			'desa_web' => array( 'label' => 'Tautan Resmi', 'icon' => 'i-link' ),
			'desa_yt'  => array( 'label' => 'YouTube', 'icon' => 'i-youtube' ),
		);
		$list = array();
		foreach ( $map as $key => $info ) {
			$url = trim( (string) radena_opt( $key ) );
			if ( '' !== $url && '#' !== $url ) {
				$list[] = array(
					'label' => $info['label'],
					'icon'  => $info['icon'],
					'url'   => $url,
				);
			}
		}
		return $list;
	}
}

if ( ! function_exists( 'radena_post_views_increment' ) ) {
	/**
	 * Hitung jumlah kunjungan artikel tunggal untuk tab Populer di sidebar.
	 */
	function radena_post_views_increment( $post_id ) {
		if ( ! is_singular( 'post' ) || is_admin() ) {
			return;
		}
		$count = (int) get_post_meta( $post_id, '_radena_views', true );
		update_post_meta( $post_id, '_radena_views', $count + 1 );
	}
}

if ( ! function_exists( 'radena_svg_sprite' ) ) {
	/**
	 * Sprite SVG inline sekali di awal <body> tanpa ikon eksternal.
	 */
	function radena_svg_sprite() {
		?>
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <defs>
    <symbol id="i-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </symbol>
    <symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </symbol>
    <symbol id="i-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </symbol>
    <symbol id="i-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </symbol>
    <symbol id="i-tag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
    </symbol>
    <symbol id="i-folder" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </symbol>
    <symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </symbol>
    <symbol id="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </symbol>
    <symbol id="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </symbol>
    <symbol id="i-chevron-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </symbol>
    <symbol id="i-chevron-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </symbol>
    <symbol id="i-chevron-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </symbol>
    <symbol id="i-arrow-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </symbol>
    <symbol id="i-arrow-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
    </symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
    </symbol>
    <symbol id="i-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>
    </symbol>
    <symbol id="i-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
    </symbol>
    <symbol id="i-map-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </symbol>
    <symbol id="i-facebook" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </symbol>
    <symbol id="i-twitter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
    </symbol>
    <symbol id="i-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </symbol>
    <symbol id="i-youtube" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
    </symbol>
    <symbol id="i-play" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="5 3 19 12 5 21 5 3"/>
    </symbol>
    <symbol id="i-image" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
    </symbol>
    <symbol id="i-users" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </symbol>
    <symbol id="i-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
    </symbol>
    <symbol id="i-target" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
    </symbol>
    <symbol id="i-sitemap" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="17" width="6" height="4" rx="1"/><rect x="15" y="17" width="6" height="4" rx="1"/><path d="M12 7v5M6 17v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/>
    </symbol>
    <symbol id="i-file-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </symbol>
    <symbol id="i-send" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </symbol>
    <symbol id="i-newspaper" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>
    </symbol>
    <symbol id="i-whatsapp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/>
      <path d="M9.5 9.2c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4 0 .6l-.4.5c-.1.2-.1.3 0 .5.4.8 1.1 1.5 1.9 1.9.2.1.4.1.5 0l.5-.4c.2-.1.4-.1.6 0l1.6.7c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.5.3-1.4.5-2.3.2-1.8-.6-3.7-2.5-4.3-4.3-.3-.9-.1-1.8.2-2.3Z"/>
    </symbol>
    <symbol id="i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </symbol>
    <symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </symbol>
  </defs>
</svg>
		<?php
	}
}
