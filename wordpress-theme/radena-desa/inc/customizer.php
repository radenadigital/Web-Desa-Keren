<?php
/**
 * Pengaturan WordPress Customizer untuk Portal Desa Radena.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function radena_customize_register( $wp_customize ) {
	$defaults = radena_defaults();

	$wp_customize->add_panel(
		'radena_portal_panel',
		array(
			'title'       => __( 'Pengaturan Portal Desa', 'radena-desa' ),
			'description' => __( 'Ubah identitas desa, sambutan kepala desa, lokasi kantor, nomor penting, dan running text.', 'radena-desa' ),
			'priority'    => 30,
		)
	);

	// 1. Identitas & Kontak Desa
	$wp_customize->add_section(
		'radena_sec_identitas',
		array(
			'title' => __( 'Identitas & Kontak Desa', 'radena-desa' ),
			'panel' => 'radena_portal_panel',
		)
	);

	$fields_identitas = array(
		'desa_nama'        => array( 'Nama Desa / Portal', 'text' ),
		'desa_kecamatan'   => array( 'Kecamatan & Kabupaten', 'text' ),
		'desa_alamat'      => array( 'Alamat Lengkap Kantor Desa', 'textarea' ),
		'desa_jam_layanan' => array( 'Jam Pelayanan', 'text' ),
		'desa_telp'        => array( 'Nomor Telepon Kantor Desa', 'text' ),
		'desa_email'       => array( 'Email Resmi Desa', 'email' ),
		'desa_deskripsi'   => array( 'Deskripsi Singkat di Footer', 'textarea' ),
		'desa_fb'          => array( 'URL Facebook', 'url' ),
		'desa_x'           => array( 'URL Twitter / X', 'url' ),
		'desa_web'         => array( 'URL Website Resmi', 'url' ),
		'desa_yt'          => array( 'URL YouTube', 'url' ),
	);

	foreach ( $fields_identitas as $key => $meta ) {
		$sanitize = 'sanitize_text_field';
		if ( 'textarea' === $meta[1] ) {
			$sanitize = 'sanitize_textarea_field';
		} elseif ( 'url' === $meta[1] ) {
			$sanitize = 'esc_url_raw';
		} elseif ( 'email' === $meta[1] ) {
			$sanitize = 'sanitize_email';
		}

		$wp_customize->add_setting(
			'radena_' . $key,
			array(
				'default'           => $defaults[ $key ],
				'sanitize_callback' => $sanitize,
			)
		);

		$wp_customize->add_control(
			'radena_' . $key,
			array(
				'label'   => $meta[0],
				'section' => 'radena_sec_identitas',
				'type'    => $meta[1],
			)
		);
	}

	// 2. Running Text & Pop-up WhatsApp
	$wp_customize->add_section(
		'radena_sec_ticker',
		array(
			'title' => __( 'Running Text & WhatsApp', 'radena-desa' ),
			'panel' => 'radena_portal_panel',
		)
	);

	$wp_customize->add_setting(
		'radena_ticker_show',
		array(
			'default'           => true,
			'sanitize_callback' => 'wp_validate_boolean',
		)
	);
	$wp_customize->add_control(
		'radena_ticker_show',
		array(
			'label'   => __( 'Tampilkan bilah Running Text di bawah menu', 'radena-desa' ),
			'section' => 'radena_sec_ticker',
			'type'    => 'checkbox',
		)
	);

	$ticker_fields = array(
		'ticker_disclaimer' => array( 'Teks Informasi / Disclaimer', 'textarea' ),
		'ticker_offer'      => array( 'Teks Penawaran', 'text' ),
		'ticker_hp_label'   => array( 'Label Nomor yang Diklik', 'text' ),
		'ticker_wa_number'  => array( 'Nomor WhatsApp (awalan 62)', 'text' ),
	);

	foreach ( $ticker_fields as $key => $meta ) {
		$wp_customize->add_setting(
			'radena_' . $key,
			array(
				'default'           => $defaults[ $key ],
				'sanitize_callback' => 'textarea' === $meta[1] ? 'sanitize_textarea_field' : 'sanitize_text_field',
			)
		);
		$wp_customize->add_control(
			'radena_' . $key,
			array(
				'label'   => $meta[0],
				'section' => 'radena_sec_ticker',
				'type'    => $meta[1],
			)
		);
	}

	// 3. Sambutan Kepala Desa
	$wp_customize->add_section(
		'radena_sec_kades',
		array(
			'title' => __( 'Sambutan Kepala Desa', 'radena-desa' ),
			'panel' => 'radena_portal_panel',
		)
	);

	$wp_customize->add_setting(
		'radena_kades_nama',
		array(
			'default'           => $defaults['kades_nama'],
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'radena_kades_nama',
		array(
			'label'   => __( 'Nama Kepala Desa', 'radena-desa' ),
			'section' => 'radena_sec_kades',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'radena_kades_jabatan',
		array(
			'default'           => $defaults['kades_jabatan'],
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'radena_kades_jabatan',
		array(
			'label'   => __( 'Jabatan', 'radena-desa' ),
			'section' => 'radena_sec_kades',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'radena_kades_foto',
		array(
			'default'           => $defaults['kades_foto'],
			'sanitize_callback' => 'esc_url_raw',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Image_Control(
			$wp_customize,
			'radena_kades_foto',
			array(
				'label'   => __( 'Foto Kepala Desa', 'radena-desa' ),
				'section' => 'radena_sec_kades',
			)
		)
	);

	$wp_customize->add_setting(
		'radena_kades_sambutan',
		array(
			'default'           => $defaults['kades_sambutan'],
			'sanitize_callback' => 'sanitize_textarea_field',
		)
	);
	$wp_customize->add_control(
		'radena_kades_sambutan',
		array(
			'label'   => __( 'Teks Sambutan Kepala Desa', 'radena-desa' ),
			'section' => 'radena_sec_kades',
			'type'    => 'textarea',
		)
	);

	$wp_customize->add_setting(
		'radena_kades_page_id',
		array(
			'default'           => 0,
			'sanitize_callback' => 'absint',
		)
	);
	$wp_customize->add_control(
		'radena_kades_page_id',
		array(
			'label'   => __( 'Halaman Sambutan Lengkap (opsional)', 'radena-desa' ),
			'section' => 'radena_sec_kades',
			'type'    => 'dropdown-pages',
		)
	);

	// 4. Foto Lokasi Kantor Desa
	$wp_customize->add_section(
		'radena_sec_lokasi',
		array(
			'title' => __( 'Lokasi Kantor Desa', 'radena-desa' ),
			'panel' => 'radena_portal_panel',
		)
	);

	$wp_customize->add_setting(
		'radena_kantor_judul',
		array(
			'default'           => $defaults['kantor_judul'],
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'radena_kantor_judul',
		array(
			'label'   => __( 'Judul Kartu Kantor Desa', 'radena-desa' ),
			'section' => 'radena_sec_lokasi',
			'type'    => 'text',
		)
	);

	$wp_customize->add_setting(
		'radena_kantor_foto',
		array(
			'default'           => $defaults['kantor_foto'],
			'sanitize_callback' => 'esc_url_raw',
		)
	);
	$wp_customize->add_control(
		new WP_Customize_Image_Control(
			$wp_customize,
			'radena_kantor_foto',
			array(
				'label'   => __( 'Foto Gedung Kantor Desa', 'radena-desa' ),
				'section' => 'radena_sec_lokasi',
			)
		)
	);

	// 5. Nomor Telepon Penting (Sidebar)
	$wp_customize->add_section(
		'radena_sec_telp_penting',
		array(
			'title' => __( 'Nomor Telepon Penting', 'radena-desa' ),
			'panel' => 'radena_portal_panel',
		)
	);

	for ( $i = 1; $i <= 4; $i++ ) {
		$wp_customize->add_setting(
			'radena_telp_penting_' . $i . '_nama',
			array(
				'default'           => $defaults[ 'telp_penting_' . $i . '_nama' ],
				'sanitize_callback' => 'sanitize_text_field',
			)
		);
		$wp_customize->add_control(
			'radena_telp_penting_' . $i . '_nama',
			array(
				'label'   => sprintf( __( 'Nama Layanan #%d', 'radena-desa' ), $i ),
				'section' => 'radena_sec_telp_penting',
				'type'    => 'text',
			)
		);

		$wp_customize->add_setting(
			'radena_telp_penting_' . $i . '_no',
			array(
				'default'           => $defaults[ 'telp_penting_' . $i . '_no' ],
				'sanitize_callback' => 'sanitize_text_field',
			)
		);
		$wp_customize->add_control(
			'radena_telp_penting_' . $i . '_no',
			array(
				'label'   => sprintf( __( 'Nomor Telepon #%d', 'radena-desa' ), $i ),
				'section' => 'radena_sec_telp_penting',
				'type'    => 'text',
			)
		);
	}
}
add_action( 'customize_register', 'radena_customize_register' );
