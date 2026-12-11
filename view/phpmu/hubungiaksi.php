<?php
if (session_id() === '') {
    @session_start();
}

$nama = isset($_POST['nama']) ? desa_clean_input($_POST['nama']) : '';
$emailr = isset($_POST['emailr']) ? desa_clean_input($_POST['emailr']) : '';
$subjek = isset($_POST['subjek']) ? desa_clean_input($_POST['subjek']) : '';
$pesan = isset($_POST['pesan']) ? desa_clean_input($_POST['pesan']) : '';
$kode = isset($_POST['kode']) ? trim((string) $_POST['kode']) : '';

$sessionCaptcha = '';
if (isset($_SESSION['captcha_session'])) {
    $sessionCaptcha = (string) $_SESSION['captcha_session'];
} elseif (isset($_SESSION['kode'])) {
    $sessionCaptcha = (string) $_SESSION['kode'];
}

$tglSekarang = date('Y-m-d');
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li><a href="hubungi-kami.html">Hubungi Kami</a></li>
    <li aria-current="page">Status Pengiriman</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Status pengiriman pesan</h1>
</header>

<?php if ($nama === '' || $emailr === '' || $subjek === '' || $pesan === '') : ?>
  <div class="desa-alert desa-alert-error" role="alert">
    <p>Mohon lengkapi seluruh kolom formulir sebelum mengirim pesan.</p>
    <a href="hubungi-kami.html" class="desa-btn desa-btn-primary">Kembali ke Formulir</a>
  </div>
<?php elseif ($sessionCaptcha !== '' && strtolower($kode) !== strtolower($sessionCaptcha)) : ?>
  <div class="desa-alert desa-alert-error" role="alert">
    <p>Kode keamanan (Captcha) yang Anda masukkan belum sesuai. Silakan coba kembali.</p>
    <a href="hubungi-kami.html" class="desa-btn desa-btn-primary">Ulangi Pengisian</a>
  </div>
<?php else : ?>
  <?php
  mysql_query("INSERT INTO hubungi (nama, email, subjek, pesan, tanggal) VALUES ('$nama', '$emailr', '$subjek', '$pesan', '$tglSekarang')");
  ?>
  <div class="desa-alert desa-alert-success" role="status">
    <p>Terima kasih, <strong><?php echo desa_e($nama); ?></strong>. Pesan Anda telah kami terima dan akan segera ditindaklanjuti oleh perangkat desa.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
