<?php
// 1. Banner Iklan / Pengumuman Visual
$qIklan = mysql_query("SELECT * FROM pasangiklan ORDER BY id_pasangiklan DESC");

// 2. Berita untuk Tab Terbaru, Terpopuler, Acak
$qTabTerbaru = mysql_query("SELECT id_berita, judul, judul_seo, tanggal, gambar FROM berita ORDER BY id_berita DESC LIMIT 5");
$qTabPopuler = mysql_query("SELECT id_berita, judul, judul_seo, tanggal, dibaca, gambar FROM berita ORDER BY dibaca DESC LIMIT 5");
$qTabAcak = mysql_query("SELECT id_berita, judul, judul_seo, tanggal, gambar FROM berita ORDER BY RAND() LIMIT 5");

// 3. Daftar Kategori
$qSidebarKat = mysql_query("
    SELECT k.id_kategori, k.nama_kategori, k.kategori_seo, COUNT(b.id_berita) AS jml
    FROM kategori k
    LEFT JOIN berita b ON k.id_kategori = b.id_kategori
    GROUP BY k.id_kategori
    ORDER BY k.nama_kategori ASC
");

// 4. Nomor Telepon Penting
$qNoPenting = mysql_query("SELECT * FROM no_penting ORDER BY id_no ASC");
?>

<?php if ($qIklan && mysql_num_rows($qIklan) > 0) : ?>
  <div class="desa-widget desa-widget-banners">
    <?php while ($ik = mysql_fetch_array($qIklan)) : ?>
      <?php $ikImg = desa_img_exists($ik['gambar'], array('foto_pasangiklan')); ?>
      <?php if ($ikImg !== '') : ?>
        <div class="desa-banner-item">
          <?php if (!empty($ik['url']) && $ik['url'] !== '#') : ?>
            <a href="<?php echo desa_e($ik['url']); ?>" target="_blank" rel="noopener noreferrer">
              <img src="<?php echo desa_e($ikImg); ?>" alt="<?php echo desa_e($ik['judul']); ?>" loading="lazy">
            </a>
          <?php else : ?>
            <img src="<?php echo desa_e($ikImg); ?>" alt="<?php echo desa_e($ik['judul']); ?>" loading="lazy">
          <?php endif; ?>
        </div>
      <?php endif; ?>
    <?php endwhile; ?>
  </div>
<?php endif; ?>

<section class="desa-widget desa-widget-tabs" aria-label="Sorotan berita">
  <div class="desa-tablist" role="tablist" aria-label="Filter daftar berita">
    <button type="button"
            role="tab"
            id="tab-btn-terbaru"
            class="desa-tab-btn is-active"
            aria-selected="true"
            aria-controls="tab-panel-terbaru"
            tabindex="0">Terbaru</button>
    <button type="button"
            role="tab"
            id="tab-btn-populer"
            class="desa-tab-btn"
            aria-selected="false"
            aria-controls="tab-panel-populer"
            tabindex="-1">Terpopuler</button>
    <button type="button"
            role="tab"
            id="tab-btn-acak"
            class="desa-tab-btn"
            aria-selected="false"
            aria-controls="tab-panel-acak"
            tabindex="-1">Acak</button>
  </div>

  <div id="tab-panel-terbaru" class="desa-tabpanel is-active" role="tabpanel" aria-labelledby="tab-btn-terbaru">
    <ul class="desa-side-news-list">
      <?php if ($qTabTerbaru) : while ($tb = mysql_fetch_array($qTabTerbaru)) : ?>
        <?php $tImg = desa_img_exists($tb['gambar'], array('foto_berita')); ?>
        <li>
          <a href="berita-<?php echo desa_e($tb['judul_seo']); ?>.html" class="desa-side-news-link">
            <span class="desa-side-thumb">
              <?php if ($tImg !== '') : ?>
                <img src="<?php echo desa_e($tImg); ?>" alt="" loading="lazy">
              <?php else : ?>
                <span class="desa-noimg desa-noimg-thumb" aria-hidden="true"></span>
              <?php endif; ?>
            </span>
            <span class="desa-side-news-text">
              <span class="desa-side-news-title"><?php echo desa_e($tb['judul']); ?></span>
              <span class="desa-side-news-meta"><?php echo desa_e(desa_tgl_indo($tb['tanggal'])); ?></span>
            </span>
          </a>
        </li>
      <?php endwhile; endif; ?>
    </ul>
  </div>

  <div id="tab-panel-populer" class="desa-tabpanel" role="tabpanel" aria-labelledby="tab-btn-populer" hidden>
    <ul class="desa-side-news-list">
      <?php if ($qTabPopuler) : while ($tp = mysql_fetch_array($qTabPopuler)) : ?>
        <?php $pImg = desa_img_exists($tp['gambar'], array('foto_berita')); ?>
        <li>
          <a href="berita-<?php echo desa_e($tp['judul_seo']); ?>.html" class="desa-side-news-link">
            <span class="desa-side-thumb">
              <?php if ($pImg !== '') : ?>
                <img src="<?php echo desa_e($pImg); ?>" alt="" loading="lazy">
              <?php else : ?>
                <span class="desa-noimg desa-noimg-thumb" aria-hidden="true"></span>
              <?php endif; ?>
            </span>
            <span class="desa-side-news-text">
              <span class="desa-side-news-title"><?php echo desa_e($tp['judul']); ?></span>
              <span class="desa-side-news-meta"><?php echo (int) $tp['dibaca']; ?> pembaca</span>
            </span>
          </a>
        </li>
      <?php endwhile; endif; ?>
    </ul>
  </div>

  <div id="tab-panel-acak" class="desa-tabpanel" role="tabpanel" aria-labelledby="tab-btn-acak" hidden>
    <ul class="desa-side-news-list">
      <?php if ($qTabAcak) : while ($ta = mysql_fetch_array($qTabAcak)) : ?>
        <?php $aImg = desa_img_exists($ta['gambar'], array('foto_berita')); ?>
        <li>
          <a href="berita-<?php echo desa_e($ta['judul_seo']); ?>.html" class="desa-side-news-link">
            <span class="desa-side-thumb">
              <?php if ($aImg !== '') : ?>
                <img src="<?php echo desa_e($aImg); ?>" alt="" loading="lazy">
              <?php else : ?>
                <span class="desa-noimg desa-noimg-thumb" aria-hidden="true"></span>
              <?php endif; ?>
            </span>
            <span class="desa-side-news-text">
              <span class="desa-side-news-title"><?php echo desa_e($ta['judul']); ?></span>
              <span class="desa-side-news-meta"><?php echo desa_e(desa_tgl_indo($ta['tanggal'])); ?></span>
            </span>
          </a>
        </li>
      <?php endwhile; endif; ?>
    </ul>
  </div>
</section>

<?php if ($qSidebarKat && mysql_num_rows($qSidebarKat) > 0) : ?>
<section class="desa-widget">
  <h3 class="desa-widget-title">Kategori informasi</h3>
  <div class="desa-cat-pills">
    <?php while ($sk = mysql_fetch_array($qSidebarKat)) : ?>
      <a href="kategori-<?php echo (int) $sk['id_kategori']; ?>-<?php echo desa_e($sk['kategori_seo']); ?>.html" class="desa-cat-pill">
        <span><?php echo desa_e($sk['nama_kategori']); ?></span>
        <span class="desa-cat-count"><?php echo (int) $sk['jml']; ?></span>
      </a>
    <?php endwhile; ?>
  </div>
</section>
<?php endif; ?>

<section class="desa-widget desa-widget-pengaduan" aria-labelledby="judul-pengaduan-sidebar">
  <h3 id="judul-pengaduan-sidebar" class="desa-widget-title">Form pengaduan masyarakat</h3>
  <p class="desa-widget-desc">Sampaikan laporan, keluhan fasilitas, atau aspirasi langsung kepada pemerintah desa.</p>
  <form method="POST" action="hubungi-aksi.html" class="desa-side-form">
    <div class="desa-side-form-group">
      <label for="side-adu-nama">Nama pelapor <span class="desa-req">*</span></label>
      <input type="text" id="side-adu-nama" name="nama" class="desa-input" placeholder="Nama lengkap Anda" required>
    </div>
    <div class="desa-side-form-group">
      <label for="side-adu-email">Email / No. HP <span class="desa-req">*</span></label>
      <input type="text" id="side-adu-email" name="emailr" class="desa-input" placeholder="Email atau 08xx-xxxx-xxxx" required>
    </div>
    <div class="desa-side-form-group">
      <label for="side-adu-kategori">Kategori pengaduan <span class="desa-req">*</span></label>
      <select id="side-adu-kategori" name="subjek" class="desa-input" required>
        <option value="[Pengaduan] Infrastruktur & Jalan">Infrastruktur &amp; Jalan</option>
        <option value="[Pengaduan] Pelayanan & Administrasi">Pelayanan &amp; Administrasi</option>
        <option value="[Pengaduan] Kebersihan & Drainase">Kebersihan &amp; Drainase</option>
        <option value="[Pengaduan] Keamanan & Ketertiban">Keamanan &amp; Ketertiban</option>
        <option value="[Pengaduan] Bantuan Sosial & Kesehatan">Bantuan Sosial &amp; Kesehatan</option>
        <option value="[Pengaduan] Lainnya">Lainnya</option>
      </select>
    </div>
    <div class="desa-side-form-group">
      <label for="side-adu-pesan">Isi pengaduan <span class="desa-req">*</span></label>
      <textarea id="side-adu-pesan" name="pesan" rows="3" class="desa-input" placeholder="Jelaskan keluhan dan lokasi kejadian..." required></textarea>
    </div>
    <div class="desa-side-form-group">
      <label for="side-adu-kode">Kode keamanan <span class="desa-req">*</span></label>
      <div class="desa-side-captcha">
        <img src="captcha.php" alt="Kode keamanan captcha" class="desa-captcha-img">
        <input type="text" id="side-adu-kode" name="kode" class="desa-input" placeholder="Ketik kode" autocomplete="off" required>
      </div>
    </div>
    <button type="submit" name="submit" class="desa-btn desa-btn-primary desa-btn-block">
      <svg class="desa-ico" aria-hidden="true"><use href="#i-send"></use></svg>
      <span>Kirim pengaduan</span>
    </button>
  </form>
</section>

<?php if ($qNoPenting && mysql_num_rows($qNoPenting) > 0) : ?>
<section class="desa-widget desa-widget-nopenting">
  <h3 class="desa-widget-title">Nomor telepon penting</h3>
  <ul class="desa-phone-list">
    <?php while ($np = mysql_fetch_array($qNoPenting)) : ?>
      <?php
      $namaLayanan = isset($np['nama']) ? $np['nama'] : (isset($np['keterangan']) ? $np['keterangan'] : '');
      $nomor = isset($np['no_telp']) ? $np['no_telp'] : (isset($np['telp']) ? $np['telp'] : '');
      $telHref = preg_replace('/[^0-9+]/', '', (string) $nomor);
      if ($namaLayanan === '' && $nomor === '') {
          continue;
      }
      ?>
      <li class="desa-phone-item">
        <span class="desa-phone-label"><?php echo desa_e($namaLayanan); ?></span>
        <?php if ($telHref !== '') : ?>
          <a href="tel:<?php echo desa_e($telHref); ?>" class="desa-phone-link">
            <svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg>
            <span><?php echo desa_e($nomor); ?></span>
          </a>
        <?php endif; ?>
      </li>
    <?php endwhile; ?>
  </ul>
</section>
<?php endif; ?>
