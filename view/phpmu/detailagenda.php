<?php
$p = new Paging4;
$batas = 8;
$posisi = $p->cariPosisi($batas);

$qAgenda = mysql_query("SELECT * FROM agenda ORDER BY id_agenda DESC LIMIT $posisi, $batas");
$qCount = mysql_query("SELECT COUNT(id_agenda) AS jml FROM agenda");
$cntRow = $qCount ? mysql_fetch_array($qCount) : array('jml' => 0);
$jmldata = isset($cntRow['jml']) ? (int) $cntRow['jml'] : 0;
$jmlhalaman = $p->jumlahHalaman($jmldata, $batas);
$halAktif = isset($_GET['halagenda']) ? (int) $_GET['halagenda'] : 1;
$linkHalaman = $p->navHalaman($halAktif, $jmlhalaman);
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page">Agenda Desa</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Agenda kegiatan desa</h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
      <?php echo $jmldata; ?> jadwal agenda
    </span>
  </div>
</header>

<?php if ($qAgenda && mysql_num_rows($qAgenda) > 0) : ?>
  <div class="desa-agenda-list">
    <?php while ($ag = mysql_fetch_array($qAgenda)) : ?>
      <?php
      $tglParts = explode('-', substr((string) $ag['tgl_mulai'], 0, 10));
      $agDay = isset($tglParts[2]) ? $tglParts[2] : '--';
      $agMon = isset($tglParts[1]) ? desa_bulan_singkat($tglParts[1]) : '';
      $agYear = isset($tglParts[0]) ? $tglParts[0] : '';
      $agJam = isset($ag['jam']) ? trim((string) $ag['jam']) : '';
      ?>
      <article class="desa-agenda-card">
        <div class="desa-agenda-datebox">
          <span class="desa-agenda-day"><?php echo desa_e($agDay); ?></span>
          <span class="desa-agenda-my"><?php echo desa_e(trim($agMon . ' ' . $agYear)); ?></span>
        </div>
        <div class="desa-agenda-info">
          <h2 class="desa-agenda-title">
            <a href="agenda-<?php echo desa_e($ag['tema_seo']); ?>.html">
              <?php echo desa_e($ag['tema']); ?>
            </a>
          </h2>
          <?php if (!empty($ag['isi_agenda'])) : ?>
            <p class="desa-agenda-excerpt"><?php echo desa_e(desa_excerpt($ag['isi_agenda'], 150)); ?></p>
          <?php endif; ?>
          <div class="desa-meta-line">
            <?php if (!empty($ag['tempat'])) : ?>
              <span>
                <svg class="desa-ico" aria-hidden="true"><use href="#i-map-pin"></use></svg>
                <?php echo desa_e($ag['tempat']); ?>
              </span>
            <?php endif; ?>
            <?php if ($agJam !== '' && $agJam !== '-') : ?>
              <span>
                <svg class="desa-ico" aria-hidden="true"><use href="#i-clock"></use></svg>
                <?php echo desa_e($agJam); ?>
              </span>
            <?php endif; ?>
            <?php if (!empty($ag['pengirim'])) : ?>
              <span>
                <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
                <?php echo desa_e($ag['pengirim']); ?>
              </span>
            <?php endif; ?>
          </div>
        </div>
      </article>
    <?php endwhile; ?>
  </div>

  <?php if ($jmlhalaman > 1) : ?>
    <nav class="desa-pagination-wrap" aria-label="Navigasi halaman agenda">
      <div class="desa-paging-native">
        <?php echo $linkHalaman; ?>
      </div>
    </nav>
  <?php endif; ?>
<?php else : ?>
  <div class="desa-empty-state">
    <p>Belum ada agenda kegiatan desa yang terjadwal.</p>
  </div>
<?php endif; ?>
