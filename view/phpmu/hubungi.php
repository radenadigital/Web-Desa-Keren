<?php
$qAlamat = mysql_query("SELECT * FROM mod_alamat LIMIT 1");
$alamatRow = $qAlamat ? mysql_fetch_array($qAlamat) : array();
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page">Hubungi Kami</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Hubungi kami</h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg>
      Layanan aspirasi &amp; informasi warga desa
    </span>
  </div>
</header>

<?php if (!empty($alamatRow['alamat']) || !empty($identitas['no_telp']) || !empty($identitas['email'])) : ?>
  <div class="desa-contact-info-box">
    <?php if (!empty($alamatRow['alamat'])) : ?>
      <div class="desa-contact-address">
        <?php echo $alamatRow['alamat']; ?>
      </div>
    <?php endif; ?>
    <div class="desa-meta-line">
      <?php if (!empty($identitas['no_telp'])) : ?>
        <span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg>
          <a href="tel:<?php echo desa_e(preg_replace('/[^0-9+]/', '', $identitas['no_telp'])); ?>">
            <?php echo desa_e($identitas['no_telp']); ?>
          </a>
        </span>
      <?php endif; ?>
      <?php if (!empty($identitas['email'])) : ?>
        <span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg>
          <a href="mailto:<?php echo desa_e($identitas['email']); ?>">
            <?php echo desa_e($identitas['email']); ?>
          </a>
        </span>
      <?php endif; ?>
    </div>
  </div>
<?php endif; ?>

<script>
function validasi(form) {
  if (form.nama.value.trim() === "") {
    alert("Anda belum mengisikan Nama.");
    form.nama.focus();
    return false;
  }
  if (form.emailr.value.trim() === "") {
    alert("Anda belum mengisikan Email.");
    form.emailr.focus();
    return false;
  }
  if (form.subjek.value.trim() === "") {
    alert("Anda belum mengisikan Subjek.");
    form.subjek.focus();
    return false;
  }
  if (form.pesan.value.trim() === "") {
    alert("Anda belum mengisikan Pesan.");
    form.pesan.focus();
    return false;
  }
  if (form.kode.value.trim() === "") {
    alert("Anda belum mengisikan Kode Keamanan.");
    form.kode.focus();
    return false;
  }
  return true;
}
</script>

<form method="POST" action="hubungi-aksi.html" onsubmit="return validasi(this);" class="desa-form">
  <div class="desa-form-row">
    <div class="desa-form-group">
      <label for="hub-nama">Nama lengkap <span class="desa-req">*</span></label>
      <input type="text" id="hub-nama" name="nama" class="desa-input" placeholder="Masukkan nama lengkap Anda" required>
    </div>

    <div class="desa-form-group">
      <label for="hub-email">Alamat email <span class="desa-req">*</span></label>
      <input type="email" id="hub-email" name="emailr" class="desa-input" placeholder="nama@contoh.com" required>
    </div>
  </div>

  <div class="desa-form-group">
    <label for="hub-subjek">Subjek pesan <span class="desa-req">*</span></label>
    <input type="text" id="hub-subjek" name="subjek" class="desa-input" placeholder="Misal: Pertanyaan layanan surat keterangan" required>
  </div>

  <div class="desa-form-group">
    <label for="hub-pesan">Isi pesan / aspirasi <span class="desa-req">*</span></label>
    <textarea id="hub-pesan" name="pesan" rows="6" class="desa-input" placeholder="Tuliskan pesan Anda secara jelas..." required></textarea>
  </div>

  <div class="desa-form-group">
    <label for="hub-kode">Kode keamanan (Captcha) <span class="desa-req">*</span></label>
    <div class="desa-captcha-row">
      <img src="captcha.php" alt="Kode keamanan captcha" class="desa-captcha-img">
      <input type="text" id="hub-kode" name="kode" class="desa-input desa-captcha-input" placeholder="Ketik ulang kode di samping" autocomplete="off" required>
    </div>
  </div>

  <div class="desa-form-actions">
    <button type="submit" name="submit" class="desa-btn desa-btn-primary">
      <svg class="desa-ico" aria-hidden="true"><use href="#i-send"></use></svg>
      <span>Kirim pesan</span>
    </button>
  </div>
</form>
