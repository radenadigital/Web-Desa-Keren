<?php
/**
 * Helper tampilan & keamanan untuk tema view/phpmu
 * Kompatibel dengan PHP 5.6 - 8.x
 */

if (!function_exists('desa_e')) {
    /**
     * Escape HTML aman tanpa double-encoding entitas yang sudah ada di DB.
     */
    function desa_e($str) {
        if ($str === null) {
            return '';
        }
        return htmlspecialchars((string) $str, ENT_QUOTES, 'UTF-8', false);
    }
}

if (!function_exists('desa_clean_input')) {
    /**
     * Bersihkan input GET/POST memakai anti_injection() jika tersedia.
     */
    function desa_clean_input($val) {
        $val = (string) $val;
        if (function_exists('anti_injection')) {
            return anti_injection($val);
        }
        $val = strip_tags($val);
        return trim($val);
    }
}

if (!function_exists('desa_excerpt')) {
    /**
     * Buat ringkasan teks bersih dengan pemotongan rapi di batas kata.
     */
    function desa_excerpt($html, $limit = 160) {
        $text = html_entity_decode(strip_tags((string) $html), ENT_QUOTES, 'UTF-8');
        $text = preg_replace('/\s+/u', ' ', trim($text));
        if (function_exists('mb_strlen') && function_exists('mb_substr')) {
            if (mb_strlen($text, 'UTF-8') <= $limit) {
                return $text;
            }
            $cut = mb_substr($text, 0, $limit, 'UTF-8');
            $pos = mb_strrpos($cut, ' ', 0, 'UTF-8');
            if ($pos !== false && $pos > (int) ($limit * 0.6)) {
                $cut = mb_substr($cut, 0, $pos, 'UTF-8');
            }
            return rtrim($cut, " \t\n\r\0\x0B.,;:") . '...';
        }
        if (strlen($text) <= $limit) {
            return $text;
        }
        $cut = substr($text, 0, $limit);
        $pos = strrpos($cut, ' ');
        if ($pos !== false && $pos > (int) ($limit * 0.6)) {
            $cut = substr($cut, 0, $pos);
        }
        return rtrim($cut, " \t\n\r\0\x0B.,;:") . '...';
    }
}

if (!function_exists('desa_hari_indo')) {
    /**
     * Nama hari Indonesia dari tanggal Y-m-d (atau hari ini jika kosong).
     */
    function desa_hari_indo($tanggal = '') {
        $hariMap = array(
            'Sunday'    => 'Minggu',
            'Monday'    => 'Senin',
            'Tuesday'   => 'Selasa',
            'Wednesday' => 'Rabu',
            'Thursday'  => 'Kamis',
            'Friday'    => 'Jumat',
            'Saturday'  => 'Sabtu'
        );
        $ts = ($tanggal !== '' && $tanggal !== '0000-00-00') ? strtotime($tanggal) : time();
        if ($ts === false) {
            $ts = time();
        }
        $en = date('l', $ts);
        return isset($hariMap[$en]) ? $hariMap[$en] : $en;
    }
}

if (!function_exists('desa_tgl_indo')) {
    /**
     * Format tanggal Indonesia, memanfaatkan tgl_indo() global jika tersedia.
     */
    function desa_tgl_indo($tanggal) {
        if (empty($tanggal) || $tanggal === '0000-00-00') {
            return '';
        }
        if (function_exists('tgl_indo')) {
            return tgl_indo($tanggal);
        }
        $bulan = array(
            1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        );
        $parts = explode('-', substr((string) $tanggal, 0, 10));
        if (count($parts) === 3) {
            $b = (int) $parts[1];
            $namaBulan = isset($bulan[$b]) ? $bulan[$b] : $parts[1];
            return (int) $parts[2] . ' ' . $namaBulan . ' ' . $parts[0];
        }
        return $tanggal;
    }
}

if (!function_exists('desa_bulan_singkat')) {
    /**
     * Singkatan bulan 3 huruf untuk blok kalender agenda.
     */
    function desa_bulan_singkat($bulanNum) {
        $map = array(
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Agu',
            9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des'
        );
        $n = (int) $bulanNum;
        return isset($map[$n]) ? $map[$n] : '';
    }
}

if (!function_exists('desa_img_exists')) {
    /**
     * Cek file gambar di beberapa kandidat folder secara aman.
     * Mengembalikan path relatif web jika ada, atau string kosong jika tidak ada.
     */
    function desa_img_exists($filename, $folders) {
        $filename = trim((string) $filename);
        if ($filename === '' || $filename === 'blank.png' || $filename === 'noimage.jpg') {
            return '';
        }
        if (!is_array($folders)) {
            $folders = array($folders);
        }
        foreach ($folders as $dir) {
            $dir = rtrim((string) $dir, '/') . '/';
            $candidate = $dir . $filename;
            if (is_file($candidate)) {
                return $candidate;
            }
        }
        return '';
    }
}

if (!function_exists('desa_youtube_embed')) {
    /**
     * Ubah URL YouTube menjadi URL embed HTTPS yang aman.
     */
    function desa_youtube_embed($url) {
        $url = trim((string) $url);
        if ($url === '') {
            return '';
        }
        $url = preg_replace('/^http:\/\//i', 'https://', $url);

        if (preg_match('/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/i', $url, $m)) {
            return 'https://www.youtube.com/embed/' . $m[1] . '?rel=0';
        }
        if (preg_match('/[?&]v=([a-zA-Z0-9_-]{6,})/i', $url, $m)) {
            return 'https://www.youtube.com/embed/' . $m[1] . '?rel=0';
        }
        if (preg_match('/youtu\.be\/([a-zA-Z0-9_-]{6,})/i', $url, $m)) {
            return 'https://www.youtube.com/embed/' . $m[1] . '?rel=0';
        }
        return '';
    }
}

if (!function_exists('desa_parse_socials')) {
    /**
     * Pecah kolom identitas.facebook (dipisah koma: FB, Twitter, Tautan, YouTube)
     * dan buang entri yang kosong.
     */
    function desa_parse_socials($raw) {
        $parts = explode(',', (string) $raw);
        $meta = array(
            0 => array('label' => 'Facebook', 'icon' => 'i-facebook'),
            1 => array('label' => 'Twitter / X', 'icon' => 'i-twitter'),
            2 => array('label' => 'Tautan Resmi', 'icon' => 'i-link'),
            3 => array('label' => 'YouTube', 'icon' => 'i-youtube')
        );
        $items = array();
        foreach ($meta as $idx => $info) {
            $url = isset($parts[$idx]) ? trim($parts[$idx]) : '';
            if ($url !== '' && $url !== '#' && $url !== '-') {
                if (!preg_match('/^https?:\/\//i', $url)) {
                    $url = 'https://' . ltrim($url, '/');
                }
                $items[] = array(
                    'label' => $info['label'],
                    'icon'  => $info['icon'],
                    'url'   => $url
                );
            }
        }
        return $items;
    }
}

if (!function_exists('desa_menu_icon')) {
    /**
     * Pilih ID ikon SVG berdasarkan kata kunci pada nama menu.
     */
    function desa_menu_icon($namaMenu) {
        $n = strtolower((string) $namaMenu);
        if (strpos($n, 'visi') !== false || strpos($n, 'misi') !== false) {
            return 'i-target';
        }
        if (strpos($n, 'struktur') !== false || strpos($n, 'perangkat') !== false || strpos($n, 'organisasi') !== false) {
            return 'i-sitemap';
        }
        if (strpos($n, 'profil') !== false || strpos($n, 'sejarah') !== false || strpos($n, 'tentang') !== false || strpos($n, 'sambutan') !== false) {
            return 'i-info';
        }
        if (strpos($n, 'proyek') !== false || strpos($n, 'album') !== false || strpos($n, 'galeri') !== false || strpos($n, 'foto') !== false || strpos($n, 'pembangunan') !== false) {
            return 'i-image';
        }
        if (strpos($n, 'agenda') !== false || strpos($n, 'kegiatan') !== false || strpos($n, 'jadwal') !== false) {
            return 'i-calendar';
        }
        if (strpos($n, 'penduduk') !== false || strpos($n, 'warga') !== false || strpos($n, 'kependudukan') !== false || strpos($n, 'statistik') !== false) {
            return 'i-users';
        }
        if (strpos($n, 'hubungi') !== false || strpos($n, 'kontak') !== false || strpos($n, 'pengaduan') !== false || strpos($n, 'layanan') !== false) {
            return 'i-phone';
        }
        if (strpos($n, 'video') !== false) {
            return 'i-play';
        }
        if (strpos($n, 'berita') !== false || strpos($n, 'kabar') !== false || strpos($n, 'pengumuman') !== false) {
            return 'i-newspaper';
        }
        if (strpos($n, 'potensi') !== false || strpos($n, 'usaha') !== false || strpos($n, 'bumdes') !== false) {
            return 'i-briefcase';
        }
        return 'i-file-text';
    }
}

if (!function_exists('desa_is_active_link')) {
    /**
     * Cek apakah link menu aktif terhadap URL saat ini.
     */
    function desa_is_active_link($menuLink) {
        $menuLink = trim((string) $menuLink);
        if ($menuLink === '' || $menuLink === '#') {
            return false;
        }
        $reqUri = isset($_SERVER['REQUEST_URI']) ? (string) $_SERVER['REQUEST_URI'] : '';
        $module = isset($_GET['module']) ? (string) $_GET['module'] : 'home';

        if (($menuLink === 'index.php' || $menuLink === './' || $menuLink === 'home') && ($module === 'home' || $module === '')) {
            return true;
        }
        $cleanLink = ltrim(str_replace(array('./', '/'), '', $menuLink), '/');
        if ($cleanLink !== '' && $reqUri !== '' && strpos($reqUri, $cleanLink) !== false) {
            return true;
        }
        return false;
    }
}

if (!function_exists('desa_get_identitas')) {
    /**
     * Ambil baris identitas desa (di-cache per request).
     */
    function desa_get_identitas() {
        static $cached = null;
        if ($cached !== null) {
            return $cached;
        }
        $q = mysql_query("SELECT * FROM identitas LIMIT 1");
        $row = $q ? mysql_fetch_array($q) : array();
        $cached = is_array($row) ? $row : array();
        return $cached;
    }
}

if (!function_exists('desa_svg_sprite')) {
    /**
     * Definisi sprite SVG inline sekali saja di awal <body>.
     */
    function desa_svg_sprite() {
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
    <symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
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
    <symbol id="i-briefcase" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
    </symbol>
    <symbol id="i-file-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </symbol>
    <symbol id="i-send" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </symbol>
    <symbol id="i-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
    </symbol>
    <symbol id="i-newspaper" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>
    </symbol>
  </defs>
</svg>
        <?php
    }
}
