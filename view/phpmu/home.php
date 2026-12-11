<?php
// 1. Strip Akses Cepat (maks 6 menu utama non-beranda & bukan '#')
$qQuick = mysql_query("
    SELECT * FROM menu
    WHERE position='Bottom'
      AND id_parent='0'
      AND aktif='Ya'
      AND link != '#'
      AND link != ''
      AND link != 'index.php'
      AND link != './'
    ORDER BY urutan ASC
    LIMIT 6
");
$quickMenus = array();
if ($qQuick) {
    while ($qm = mysql_fetch_array($qQuick)) {
        $quickMenus[] = $qm;
    }
}

// 2. Sambutan Kepala Desa (halamanstatis id=1)
$qSambutan = mysql_query("SELECT * FROM halamanstatis WHERE id_halaman='1' LIMIT 1");
$sambutan = $qSambutan ? mysql_fetch_array($qSambutan) : array();

// 3. Kategori yang tampil di blok beranda (sidebar=1)
$qKatBlok = mysql_query("SELECT * FROM kategori WHERE sidebar='1' AND aktif='Y' ORDER BY id_kategori ASC");
if ($qKatBlok && mysql_num_rows($qKatBlok) === 0) {
    $qKatBlok = mysql_query("SELECT * FROM kategori WHERE sidebar='1' ORDER BY id_kategori ASC");
}

// 4. Agenda terbaru (3)
$qAgendaHome = mysql_query("SELECT * FROM agenda ORDER BY id_agenda DESC LIMIT 3");

// 5. Proyek / Album terbaru (4)
$qAlbumHome = mysql_query("SELECT * FROM album WHERE aktif='Y' ORDER BY id_album DESC LIMIT 4");

// 6. Video terbaru (2)
$qVideoHome = mysql_query("SELECT * FROM video ORDER BY id_video DESC LIMIT 2");

// 7. Alamat Kantor Desa
$qAlamat = mysql_query("SELECT * FROM mod_alamat LIMIT 1");
$alamatRow = $qAlamat ? mysql_fetch_array($qAlamat) : array();
$mapsRaw = isset($identitas['maps']) ? trim((string) $identitas['maps']) : '';
?>

<?php if (!empty($quickMenus)) : ?>
<section class="desa-quick-wrap" aria-label="Akses cepat layanan dan profil desa">
  <div class="container">
    <nav class="desa-quick-strip" aria-label="Menu akses cepat">
      <?php foreach ($quickMenus as $qm) : ?>
        <?php $icoId = desa_menu_icon($qm['nama_menu']); ?>
        <a href="<?php echo desa_e($qm['link']); ?>" class="desa-quick-item">
          <span class="desa-quick-icon" aria-hidden="true">
            <svg class="desa-ico"><use href="#<?php echo desa_e($icoId); ?>"></use></svg>
          </span>
          <span class="desa-quick-label"><?php echo desa_e($qm['nama_menu']); ?></span>
        </a>
      <?php endforeach; ?>
    </nav>
  </div>
</section>
<?php endif; ?>

<?php if (!empty($sambutan)) : ?>
<?php
$sambutanImg = desa_img_exists($sambutan['gambar'], array('foto_statis', 'foto_berita'));
$rawJudul = str_ireplace(array('<br />', '<br/>', '<BR>', '<BR/>'), '<br>', (string) $sambutan['judul']);
$judulParts = explode('<br>', $rawJudul);
$namaKades = trim(strip_tags($judulParts[0]));
$jabatanKades = isset($judulParts[1]) ? trim(strip_tags($judulParts[1])) : '';
$ringkasanSambutan = desa_excerpt($sambutan['isi_halaman'], 520);
?>
<section class="desa-sambutan" aria-labelledby="judul-sambutan">
  <div class="container">
    <div class="desa-sambutan-grid">
      <div class="desa-sambutan-media">
        <div class="desa-sambutan-frame">
          <?php if ($sambutanImg !== '') : ?>
            <img src="<?php echo desa_e($sambutanImg); ?>" alt="<?php echo desa_e($namaKades); ?>" loading="lazy">
          <?php else : ?>
            <div class="desa-noimg desa-noimg-portrait" aria-hidden="true"></div>
          <?php endif; ?>
        </div>
      </div>

      <div class="desa-sambutan-body">
        <span class="desa-eyebrow">Sambutan Kepala Desa</span>
        <h2 id="judul-sambutan" class="desa-section-title">Selayang pandang</h2>
        <p class="desa-sambutan-text"><?php echo desa_e($ringkasanSambutan); ?></p>

        <div class="desa-sambutan-sign">
          <strong class="desa-sambutan-name"><?php echo desa_e($namaKades); ?></strong>
          <?php if ($jabatanKades !== '') : ?>
            <span class="desa-sambutan-role"><?php echo desa_e($jabatanKades); ?></span>
          <?php endif; ?>
        </div>

        <a href="hal-<?php echo desa_e($sambutan['judul_seo']); ?>.html" class="desa-btn desa-btn-primary">
          <span>Baca selengkapnya</span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
        </a>
      </div>
    </div>
  </div>
</section>
<?php endif; ?>

<section class="desa-home-content">
  <div class="container">
    <div class="row desa-two-col-row">
      <div class="col-md-8 desa-col-content">

        <?php if ($qKatBlok && mysql_num_rows($qKatBlok) > 0) : ?>
          <?php while ($kat = mysql_fetch_array($qKatBlok)) : ?>
            <?php
            $idKat = (int) $kat['id_kategori'];
            $qBeritaKat = mysql_query("
                SELECT b.*, u.nama_lengkap
                FROM berita b
                LEFT JOIN users u ON b.username = u.username
                WHERE b.id_kategori = '$idKat'
                ORDER BY b.id_berita DESC
                LIMIT 3
            ");
            ?>
            <div class="desa-home-block">
              <div class="desa-block-head">
                <h2 class="desa-section-title"><?php echo desa_e($kat['nama_kategori']); ?></h2>
                <a href="kategori-<?php echo $idKat; ?>-<?php echo desa_e($kat['kategori_seo']); ?>.html" class="desa-link-all">
                  <span>Lihat semua</span>
                  <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
                </a>
              </div>

              <?php if ($qBeritaKat && mysql_num_rows($qBeritaKat) > 0) : ?>
                <div class="desa-news-rows">
                  <?php while ($b = mysql_fetch_array($qBeritaKat)) : ?>
                    <?php
                    $bImg = desa_img_exists($b['gambar'], array('foto_berita'));
                    $bExcerpt = desa_excerpt($b['isi_berita'], 155);
                    ?>
                    <article class="desa-news-row">
                      <a href="berita-<?php echo desa_e($b['judul_seo']); ?>.html" class="desa-news-row-img">
                        <?php if ($bImg !== '') : ?>
                          <img src="<?php echo desa_e($bImg); ?>" alt="<?php echo desa_e($b['judul']); ?>" loading="lazy">
                        <?php else : ?>
                          <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
                        <?php endif; ?>
                      </a>
                      <div class="desa-news-row-body">
                        <h3 class="desa-news-row-title">
                          <a href="berita-<?php echo desa_e($b['judul_seo']); ?>.html">
                            <?php echo desa_e($b['judul']); ?>
                          </a>
                        </h3>
                        <p class="desa-news-row-excerpt"><?php echo desa_e($bExcerpt); ?></p>
                        <div class="desa-meta-line">
                          <span>
                            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
                            <?php echo desa_e(desa_tgl_indo($b['tanggal'])); ?>
                          </span>
                          <span>
                            <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
                            <?php echo (int) $b['dibaca']; ?> pembaca
                          </span>
                        </div>
                      </div>
                    </article>
                  <?php endwhile; ?>
                </div>
              <?php else : ?>
                <p class="desa-empty-note">Belum ada berita pada kategori ini.</p>
              <?php endif; ?>
            </div>
          <?php endwhile; ?>
        <?php endif; ?>

        <?php if ($qAgendaHome && mysql_num_rows($qAgendaHome) > 0) : ?>
        <div class="desa-home-block">
          <div class="desa-block-head">
            <h2 class="desa-section-title">Agenda desa</h2>
            <a href="semua-agenda.html" class="desa-link-all">
              <span>Lihat semua</span>
              <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
            </a>
          </div>

          <div class="desa-agenda-list">
            <?php while ($ag = mysql_fetch_array($qAgendaHome)) : ?>
              <?php
              $tglParts = explode('-', substr((string) $ag['tgl_mulai'], 0, 10));
              $agDay = isset($tglParts[2]) ? $tglParts[2] : '--';
              $agMon = isset($tglParts[1]) ? desa_bulan_singkat($tglParts[1]) : '';
              $agYear = isset($tglParts[0]) ? $tglParts[0] : '';
              $agJam = isset($ag['jam']) ? trim((string) $ag['jam']) : '';
              ?>
              <article class="desa-agenda-card">
                <div class="desa-agenda-datebox" aria-label="Tanggal agenda <?php echo desa_e(desa_tgl_indo($ag['tgl_mulai'])); ?>">
                  <span class="desa-agenda-day"><?php echo desa_e($agDay); ?></span>
                  <span class="desa-agenda-my"><?php echo desa_e(trim($agMon . ' ' . $agYear)); ?></span>
                </div>
                <div class="desa-agenda-info">
                  <h3 class="desa-agenda-title">
                    <a href="agenda-<?php echo desa_e($ag['tema_seo']); ?>.html">
                      <?php echo desa_e($ag['tema']); ?>
                    </a>
                  </h3>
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
                  </div>
                </div>
              </article>
            <?php endwhile; ?>
          </div>
        </div>
        <?php endif; ?>

        <?php if ($qAlbumHome && mysql_num_rows($qAlbumHome) > 0) : ?>
        <div class="desa-home-block">
          <div class="desa-block-head">
            <h2 class="desa-section-title">Proyek &amp; galeri desa</h2>
            <a href="semua-album.html" class="desa-link-all">
              <span>Semua album</span>
              <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
            </a>
          </div>

          <div class="desa-mosaic-grid">
            <?php while ($alb = mysql_fetch_array($qAlbumHome)) : ?>
              <?php
              $idAlb = (int) $alb['id_album'];
              $albImg = desa_img_exists($alb['gbr_album'], array('img_album'));
              $qJml = mysql_query("SELECT COUNT(id_galeri) AS total FROM gallery WHERE id_album='$idAlb'");
              $jmlRow = $qJml ? mysql_fetch_array($qJml) : array('total' => 0);
              $totalFoto = isset($jmlRow['total']) ? (int) $jmlRow['total'] : 0;
              ?>
              <a href="album-<?php echo $idAlb; ?>-<?php echo desa_e($alb['album_seo']); ?>.html" class="desa-mosaic-card">
                <?php if ($albImg !== '') : ?>
                  <img src="<?php echo desa_e($albImg); ?>" alt="<?php echo desa_e($alb['jdl_album']); ?>" loading="lazy">
                <?php else : ?>
                  <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
                <?php endif; ?>
                <div class="desa-mosaic-overlay">
                  <span class="desa-mosaic-count">
                    <svg class="desa-ico" aria-hidden="true"><use href="#i-image"></use></svg>
                    <?php echo $totalFoto; ?> foto
                  </span>
                  <h3 class="desa-mosaic-title"><?php echo desa_e($alb['jdl_album']); ?></h3>
                </div>
              </a>
            <?php endwhile; ?>
          </div>
        </div>
        <?php endif; ?>

        <?php if ($qVideoHome && mysql_num_rows($qVideoHome) > 0) : ?>
        <div class="desa-home-block">
          <div class="desa-block-head">
            <h2 class="desa-section-title">Video terbaru</h2>
          </div>

          <div class="desa-video-grid">
            <?php while ($vid = mysql_fetch_array($qVideoHome)) : ?>
              <?php
              $embedUrl = desa_youtube_embed($vid['youtube']);
              $mp4Path = !empty($vid['video']) ? desa_img_exists($vid['video'], array('files', 'video')) : '';
              $vidPoster = !empty($vid['gbr_video']) ? desa_img_exists($vid['gbr_video'], array('img_video')) : '';
              ?>
              <article class="desa-video-card">
                <div class="desa-ratio-16x9">
                  <?php if ($embedUrl !== '') : ?>
                    <iframe src="<?php echo desa_e($embedUrl); ?>"
                            title="<?php echo desa_e($vid['jdl_video']); ?>"
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowfullscreen></iframe>
                  <?php elseif ($mp4Path !== '') : ?>
                    <video controls preload="metadata"<?php if ($vidPoster !== '') : ?> poster="<?php echo desa_e($vidPoster); ?>"<?php endif; ?>>
                      <source src="<?php echo desa_e($mp4Path); ?>" type="video/mp4">
                    </video>
                  <?php else : ?>
                    <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
                  <?php endif; ?>
                </div>
                <div class="desa-video-body">
                  <h3 class="desa-video-title">
                    <a href="play-<?php echo (int) $vid['id_video']; ?>-<?php echo desa_e($vid['video_seo']); ?>.html">
                      <?php echo desa_e($vid['jdl_video']); ?>
                    </a>
                  </h3>
                  <div class="desa-meta-line">
                    <?php if (!empty($vid['tanggal'])) : ?>
                      <span>
                        <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
                        <?php echo desa_e(desa_tgl_indo($vid['tanggal'])); ?>
                      </span>
                    <?php endif; ?>
                    <span>
                      <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
                      <?php echo (int) $vid['dilihat']; ?> kali ditonton
                    </span>
                  </div>
                </div>
              </article>
            <?php endwhile; ?>
          </div>
        </div>
        <?php endif; ?>

      </div>

      <aside class="col-md-4 desa-col-sidebar" aria-label="Bilah samping informasi desa">
        <?php include $f['folder'] . '/sidebar.php'; ?>
      </aside>
    </div>
  </div>
</section>

<section class="desa-lokasi" aria-labelledby="judul-lokasi">
  <div class="container">
    <div class="desa-lokasi-grid<?php echo $mapsRaw === '' ? ' is-no-map' : ''; ?>">
      <div class="desa-lokasi-info">
        <span class="desa-eyebrow desa-eyebrow-light">Kantor Pelayanan Publik</span>
        <h2 id="judul-lokasi" class="desa-section-title desa-section-title-light">Lokasi kantor desa</h2>

        <?php if (!empty($alamatRow['alamat'])) : ?>
          <div class="desa-lokasi-address">
            <?php echo $alamatRow['alamat']; ?>
          </div>
        <?php endif; ?>

        <div class="desa-lokasi-contacts">
          <?php if (!empty($identitas['no_telp'])) : ?>
            <a href="tel:<?php echo desa_e(preg_replace('/[^0-9+]/', '', $identitas['no_telp'])); ?>" class="desa-lokasi-chip">
              <svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg>
              <span><?php echo desa_e($identitas['no_telp']); ?></span>
            </a>
          <?php endif; ?>
          <?php if (!empty($identitas['email'])) : ?>
            <a href="mailto:<?php echo desa_e($identitas['email']); ?>" class="desa-lokasi-chip">
              <svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg>
              <span><?php echo desa_e($identitas['email']); ?></span>
            </a>
          <?php endif; ?>
        </div>
      </div>

      <?php if ($mapsRaw !== '') : ?>
        <div class="desa-lokasi-map">
          <div class="desa-map-frame">
            <?php if (stripos($mapsRaw, '<iframe') !== false) : ?>
              <?php echo preg_replace('/^http:\/\//i', 'https://', $mapsRaw); ?>
            <?php else : ?>
              <iframe src="<?php echo desa_e(preg_replace('/^http:\/\//i', 'https://', $mapsRaw)); ?>"
                      title="Peta lokasi kantor desa"
                      loading="lazy"
                      referrerpolicy="no-referrer-when-downgrade"
                      allowfullscreen></iframe>
            <?php endif; ?>
          </div>
        </div>
      <?php endif; ?>
    </div>
  </div>
</section>
