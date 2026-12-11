<?php
$kkParam = '';
if (isset($_GET['kk'])) {
    $kkParam = desa_clean_input($_GET['kk']);
} elseif (isset($_GET['no_kk'])) {
    $kkParam = desa_clean_input($_GET['no_kk']);
} elseif ($mod === 'detailkeluarga' && isset($_GET['id'])) {
    $kkParam = desa_clean_input($_GET['id']);
}
?>

<?php if ($kkParam !== '') : ?>
  <?php
  $qKeluarga = mysql_query("SELECT * FROM data_penduduk WHERE no_kk='$kkParam' ORDER BY id_penduduk ASC");
  $anggota = array();
  if ($qKeluarga) {
      while ($row = mysql_fetch_array($qKeluarga)) {
          $anggota[] = $row;
      }
  }
  ?>
  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <li><a href="data-penduduk.html">Data Penduduk</a></li>
      <li aria-current="page">Detail Keluarga</li>
    </ol>
  </nav>

  <header class="desa-inner-header">
    <h1 class="desa-page-title">Detail kartu keluarga</h1>
    <div class="desa-meta-line">
      <span>
        <svg class="desa-ico" aria-hidden="true"><use href="#i-users"></use></svg>
        Nomor KK: <strong><?php echo desa_e($kkParam); ?></strong> &mdash; <?php echo count($anggota); ?> anggota tercatat
      </span>
    </div>
  </header>

  <?php if (!empty($anggota)) : ?>
    <?php $kepala = $anggota[0]; ?>
    <div class="desa-family-summary">
      <div><strong>Alamat:</strong> <?php echo desa_e(isset($kepala['alamat']) ? $kepala['alamat'] : '-'); ?></div>
      <?php if (!empty($kepala['rt']) || !empty($kepala['rw'])) : ?>
        <div><strong>RT / RW:</strong> <?php echo desa_e((isset($kepala['rt']) ? $kepala['rt'] : '-') . ' / ' . (isset($kepala['rw']) ? $kepala['rw'] : '-')); ?></div>
      <?php endif; ?>
      <?php if (!empty($kepala['dusun'])) : ?>
        <div><strong>Dusun:</strong> <?php echo desa_e($kepala['dusun']); ?></div>
      <?php endif; ?>
    </div>

    <div class="desa-table-scroll">
      <table class="table table-bordered table-striped desa-table">
        <thead>
          <tr>
            <th>No</th>
            <th>NIK</th>
            <th>Nama Lengkap</th>
            <th>Jenis Kelamin</th>
            <th>Tempat, Tgl Lahir</th>
            <th>Agama</th>
            <th>Pendidikan</th>
            <th>Pekerjaan</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <?php $no = 1; foreach ($anggota as $a) : ?>
            <?php
            $ttl = trim((isset($a['tempat_lahir']) ? $a['tempat_lahir'] : '') . ', ' . desa_tgl_indo(isset($a['tgl_lahir']) ? $a['tgl_lahir'] : ''), ', ');
            ?>
            <tr>
              <td><?php echo $no++; ?></td>
              <td><?php echo desa_e(isset($a['nik']) ? $a['nik'] : '-'); ?></td>
              <td><strong><?php echo desa_e(isset($a['nama_lengkap']) ? $a['nama_lengkap'] : '-'); ?></strong></td>
              <td><?php echo desa_e(isset($a['jenis_kelamin']) ? $a['jenis_kelamin'] : '-'); ?></td>
              <td><?php echo desa_e($ttl !== '' ? $ttl : '-'); ?></td>
              <td><?php echo desa_e(isset($a['agama']) ? $a['agama'] : '-'); ?></td>
              <td><?php echo desa_e(isset($a['pendidikan']) ? $a['pendidikan'] : '-'); ?></td>
              <td><?php echo desa_e(isset($a['pekerjaan']) ? $a['pekerjaan'] : '-'); ?></td>
              <td><?php echo desa_e(isset($a['status_nikah']) ? $a['status_nikah'] : '-'); ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php else : ?>
    <div class="desa-empty-state">
      <p>Data keluarga dengan nomor KK tersebut tidak ditemukan.</p>
    </div>
  <?php endif; ?>

  <div class="desa-back-action">
    <a href="data-penduduk.html" class="desa-btn desa-btn-primary">
      <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-left"></use></svg>
      <span>Kembali ke Data Penduduk</span>
    </a>
  </div>

<?php else : ?>
  <?php
  $qPenduduk = mysql_query("SELECT * FROM data_penduduk ORDER BY id_penduduk DESC");
  $totalPenduduk = $qPenduduk ? mysql_num_rows($qPenduduk) : 0;
  ?>
  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <li aria-current="page">Data Penduduk</li>
    </ol>
  </nav>

  <header class="desa-inner-header">
    <h1 class="desa-page-title">Data kependudukan desa</h1>
    <div class="desa-meta-line">
      <span>
        <svg class="desa-ico" aria-hidden="true"><use href="#i-users"></use></svg>
        <?php echo (int) $totalPenduduk; ?> penduduk tercatat
      </span>
    </div>
  </header>

  <div class="desa-table-scroll">
    <table id="desa-tabel-penduduk" class="table table-bordered table-striped desa-table">
      <thead>
        <tr>
          <th>No</th>
          <th>No. KK</th>
          <th>NIK</th>
          <th>Nama Lengkap</th>
          <th>Jenis Kelamin</th>
          <th>Tempat, Tgl Lahir</th>
          <th>Pekerjaan</th>
          <th>Alamat</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>
        <?php if ($qPenduduk && $totalPenduduk > 0) : ?>
          <?php $no = 1; while ($dp = mysql_fetch_array($qPenduduk)) : ?>
            <?php
            $ttl = trim((isset($dp['tempat_lahir']) ? $dp['tempat_lahir'] : '') . ', ' . desa_tgl_indo(isset($dp['tgl_lahir']) ? $dp['tgl_lahir'] : ''), ', ');
            $noKk = isset($dp['no_kk']) ? $dp['no_kk'] : '';
            ?>
            <tr>
              <td><?php echo $no++; ?></td>
              <td><?php echo desa_e($noKk); ?></td>
              <td><?php echo desa_e(isset($dp['nik']) ? $dp['nik'] : ''); ?></td>
              <td><strong><?php echo desa_e(isset($dp['nama_lengkap']) ? $dp['nama_lengkap'] : ''); ?></strong></td>
              <td><?php echo desa_e(isset($dp['jenis_kelamin']) ? $dp['jenis_kelamin'] : ''); ?></td>
              <td><?php echo desa_e($ttl !== '' ? $ttl : '-'); ?></td>
              <td><?php echo desa_e(isset($dp['pekerjaan']) ? $dp['pekerjaan'] : '-'); ?></td>
              <td><?php echo desa_e(isset($dp['alamat']) ? $dp['alamat'] : '-'); ?></td>
              <td>
                <?php if ($noKk !== '') : ?>
                  <a href="index.php?module=datapenduduk&amp;kk=<?php echo urlencode($noKk); ?>" class="desa-table-btn">
                    Detail keluarga
                  </a>
                <?php else : ?>
                  <span>-</span>
                <?php endif; ?>
              </td>
            </tr>
          <?php endwhile; ?>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
<?php endif; ?>
