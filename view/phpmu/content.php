<?php
$mod = isset($_GET['module']) ? desa_clean_input($_GET['module']) : 'home';

if ($mod === 'detailberita') {
    include $f['folder'] . '/detailberita.php';
} elseif ($mod === 'detailkategori') {
    include $f['folder'] . '/detailkategori.php';
} elseif ($mod === 'semuaberita') {
    include $f['folder'] . '/semuaberita.php';
} elseif ($mod === 'hasilcari') {
    include $f['folder'] . '/hasilcari.php';
} elseif ($mod === 'detailmenu') {
    include $f['folder'] . '/detailmenu.php';
} elseif ($mod === 'album') {
    include $f['folder'] . '/album.php';
} elseif ($mod === 'detailalbum') {
    include $f['folder'] . '/detailalbum.php';
} elseif ($mod === 'detailagenda') {
    include $f['folder'] . '/detailagenda.php';
} elseif ($mod === 'lihatdetailagenda') {
    include $f['folder'] . '/lihatdetailagenda.php';
} elseif ($mod === 'play') {
    include $f['folder'] . '/play.php';
} elseif ($mod === 'hubungi') {
    include $f['folder'] . '/hubungi.php';
} elseif ($mod === 'hubungikirim' || $mod === 'hubungiaksi') {
    include $f['folder'] . '/hubungiaksi.php';
} elseif ($mod === 'datapenduduk' || $mod === 'detailkeluarga') {
    include $f['folder'] . '/data_penduduk.php';
} else {
    include $f['folder'] . '/home.php';
}
