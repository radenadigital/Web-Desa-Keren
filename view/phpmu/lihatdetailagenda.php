<?php
$temaSeo = isset($_GET['tema']) ? desa_clean_input($_GET['tema']) : '';
$idAg = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($temaSeo !== '') {
    $qDetail = mysql_query("SELECT * FROM agenda WHERE tema_seo='$temaSeo' LIMIT 1");
} else {
    $qDetail = mysql_query("SELECT * FROM agenda WHERE id_agenda='$idAg' LIMIT 1");
}
$ag = $qDetail ? mysql_fetch_array($qDetail) : array();
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li><a href="semua-agenda.html">Agenda Desa</a></li>
    <li aria-current="page"><?php echo !empty($ag['tema']) ? desa_e($ag['tema']) : 'Detail Agenda'; ?></li>
  </ol>
</nav>

<?php if (!empty($ag)) : ?>
  <?php
  $agImg = desa_img_exists($ag['gambar'], array('foto_agenda'));
  $tglMulai = desa_tgl_indo($ag['tgl_mulai']);
  $tglSelesai = desa_tgl_indo($ag['tgl_selesai']);
  $jamStr = isset($ag['jam']) ? trim((string) $ag['jam']) : '';
  ?>
  <article class="desa-article">
    <header class="desa-article-header">
      <h1 class="desa-page-title"><?php echo desa_e($ag['tema']); ?></h1>
      <div class="desa-meta-line">
        <?php if ($tglMulai !== '') : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
            <?php echo desa_e($tglMulai); ?>
          </span>
        <?php endif; ?>
        <?php if (!empty($ag['pengirim'])) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
            <?php echo desa_e($ag['pengirim']); ?>
          </span>
        <?php endif; ?>
      </div>
    </header>

    <?php if ($agImg !== '') : ?>
      <figure class="desa-article-figure">
        <img src="<?php echo desa_e($agImg); ?>" alt="<?php echo desa_e($ag['tema']); ?>">
      </figure>
    <?php endif; ?>

    <dl class="desa-agenda-facts">
      <?php if ($tglMulai !== '') : ?>
        <div class="desa-fact-row">
          <dt>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
            Tanggal
          </dt>
          <dd>
            <?php
            echo desa_e($tglMulai);
            if ($tglSelesai !== '' && $tglSelesai !== $tglMulai) {
                echo ' s.d. ' . desa_e($tglSelesai);
            }
            ?>
          </dd>
        </div>
      <?php endif; ?>

      <?php if (!empty($ag['tempat'])) : ?>
        <div class="desa-fact-row">
          <dt>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-map-pin"></use></svg>
            Tempat
          </dt>
          <dd><?php echo desa_e($ag['tempat']); ?></dd>
        </div>
      <?php endif; ?>

      <?php if ($jamStr !== '' && $jamStr !== '-') : ?>
        <div class="desa-fact-row">
          <dt>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-clock"></use></svg>
            Pukul
          </dt>
          <dd><?php echo desa_e($jamStr); ?></dd>
        </div>
      <?php endif; ?>

      <?php if (!empty($ag['pengirim'])) : ?>
        <div class="desa-fact-row">
          <dt>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
            Penyelenggara
          </dt>
          <dd><?php echo desa_e($ag['pengirim']); ?></dd>
        </div>
      <?php endif; ?>
    </dl>

    <?php if (!empty($ag['isi_agenda'])) : ?>
      <div class="desa-prose">
        <?php echo $ag['isi_agenda']; ?>
      </div>
    <?php endif; ?>

    <div class="desa-back-action">
      <a href="semua-agenda.html" class="desa-btn desa-btn-outline">
        <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-left"></use></svg>
        <span>Lihat semua agenda</span>
      </a>
    </div>
  </article>
<?php else : ?>
  <div class="desa-empty-state">
    <h1 class="desa-page-title">Agenda tidak ditemukan</h1>
    <p>Jadwal agenda yang Anda pilih tidak tersedia.</p>
    <a href="semua-agenda.html" class="desa-btn desa-btn-primary">Kembali ke Daftar Agenda</a>
  </div>
<?php endif; ?>
