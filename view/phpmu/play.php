<?php
$idVideo = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$qVid = mysql_query("
    SELECT v.*, p.jdl_playlist, u.nama_lengkap
    FROM video v
    LEFT JOIN playlist p ON v.id_playlist = p.id_playlist
    LEFT JOIN users u ON v.username = u.username
    WHERE v.id_video = '$idVideo'
    LIMIT 1
");
$v = $qVid ? mysql_fetch_array($qVid) : array();
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <?php if (!empty($v['jdl_playlist'])) : ?>
      <li><span><?php echo desa_e($v['jdl_playlist']); ?></span></li>
    <?php endif; ?>
    <li aria-current="page"><?php echo !empty($v['jdl_video']) ? desa_e($v['jdl_video']) : 'Putar Video'; ?></li>
  </ol>
</nav>

<?php if (!empty($v)) : ?>
  <?php
  mysql_query("UPDATE video SET dilihat = dilihat + 1 WHERE id_video = '$idVideo'");
  $embedUrl = desa_youtube_embed($v['youtube']);
  $mp4Path = !empty($v['video']) ? desa_img_exists($v['video'], array('files', 'video')) : '';
  $posterPath = !empty($v['gbr_video']) ? desa_img_exists($v['gbr_video'], array('img_video')) : '';
  $penulis = !empty($v['nama_lengkap']) ? $v['nama_lengkap'] : $v['username'];

  $qPrevVid = mysql_query("SELECT id_video, jdl_video, video_seo FROM video WHERE id_video < '$idVideo' ORDER BY id_video DESC LIMIT 1");
  $prevVid = $qPrevVid ? mysql_fetch_array($qPrevVid) : array();

  $qNextVid = mysql_query("SELECT id_video, jdl_video, video_seo FROM video WHERE id_video > '$idVideo' ORDER BY id_video ASC LIMIT 1");
  $nextVid = $qNextVid ? mysql_fetch_array($qNextVid) : array();

  $qOtherVid = mysql_query("SELECT id_video, jdl_video, video_seo, gbr_video, tanggal, dilihat FROM video WHERE id_video != '$idVideo' ORDER BY id_video DESC LIMIT 4");
  ?>

  <article class="desa-article">
    <header class="desa-article-header">
      <h1 class="desa-page-title"><?php echo desa_e($v['jdl_video']); ?></h1>
      <div class="desa-meta-line">
        <?php if (!empty($penulis)) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
            <?php echo desa_e($penulis); ?>
          </span>
        <?php endif; ?>
        <?php if (!empty($v['tanggal'])) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
            <?php echo desa_e(desa_tgl_indo($v['tanggal'])); ?>
          </span>
        <?php endif; ?>
        <span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
          <?php echo ((int) $v['dilihat']) + 1; ?> kali ditonton
        </span>
      </div>
    </header>

    <div class="desa-video-player">
      <div class="desa-ratio-16x9">
        <?php if ($embedUrl !== '') : ?>
          <iframe src="<?php echo desa_e($embedUrl); ?>"
                  title="<?php echo desa_e($v['jdl_video']); ?>"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen></iframe>
        <?php elseif ($mp4Path !== '') : ?>
          <video controls preload="metadata"<?php if ($posterPath !== '') : ?> poster="<?php echo desa_e($posterPath); ?>"<?php endif; ?>>
            <source src="<?php echo desa_e($mp4Path); ?>" type="video/mp4">
            Peramban Anda tidak mendukung pemutaran video MP4.
          </video>
        <?php else : ?>
          <div class="desa-noimg desa-noimg-feature" aria-hidden="true"></div>
        <?php endif; ?>
      </div>
    </div>

    <?php if (!empty($v['keterangan'])) : ?>
      <div class="desa-prose">
        <?php echo $v['keterangan']; ?>
      </div>
    <?php endif; ?>

    <?php if (!empty($prevVid) || !empty($nextVid)) : ?>
      <nav class="desa-post-nav" aria-label="Navigasi video lainnya">
        <div class="desa-post-nav-item is-prev">
          <?php if (!empty($prevVid)) : ?>
            <a href="play-<?php echo (int) $prevVid['id_video']; ?>-<?php echo desa_e($prevVid['video_seo']); ?>.html">
              <span class="desa-post-nav-dir">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-left"></use></svg>
                Video sebelumnya
              </span>
              <span class="desa-post-nav-title"><?php echo desa_e($prevVid['jdl_video']); ?></span>
            </a>
          <?php endif; ?>
        </div>
        <div class="desa-post-nav-item is-next">
          <?php if (!empty($nextVid)) : ?>
            <a href="play-<?php echo (int) $nextVid['id_video']; ?>-<?php echo desa_e($nextVid['video_seo']); ?>.html">
              <span class="desa-post-nav-dir">
                Video berikutnya
                <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
              </span>
              <span class="desa-post-nav-title"><?php echo desa_e($nextVid['jdl_video']); ?></span>
            </a>
          <?php endif; ?>
        </div>
      </nav>
    <?php endif; ?>

    <?php if ($qOtherVid && mysql_num_rows($qOtherVid) > 0) : ?>
      <section class="desa-related-videos" aria-labelledby="judul-video-lain">
        <h2 id="judul-video-lain" class="desa-section-title">Video lainnya</h2>
        <div class="desa-video-grid">
          <?php while ($ov = mysql_fetch_array($qOtherVid)) : ?>
            <?php $ovImg = !empty($ov['gbr_video']) ? desa_img_exists($ov['gbr_video'], array('img_video')) : ''; ?>
            <article class="desa-video-card">
              <a href="play-<?php echo (int) $ov['id_video']; ?>-<?php echo desa_e($ov['video_seo']); ?>.html" class="desa-video-thumb-link">
                <div class="desa-ratio-16x9">
                  <?php if ($ovImg !== '') : ?>
                    <img src="<?php echo desa_e($ovImg); ?>" alt="<?php echo desa_e($ov['jdl_video']); ?>" loading="lazy">
                  <?php else : ?>
                    <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
                  <?php endif; ?>
                  <span class="desa-play-badge" aria-hidden="true">
                    <svg class="desa-ico"><use href="#i-play"></use></svg>
                  </span>
                </div>
              </a>
              <div class="desa-video-body">
                <h3 class="desa-video-title">
                  <a href="play-<?php echo (int) $ov['id_video']; ?>-<?php echo desa_e($ov['video_seo']); ?>.html">
                    <?php echo desa_e($ov['jdl_video']); ?>
                  </a>
                </h3>
                <div class="desa-meta-line">
                  <span>
                    <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
                    <?php echo (int) $ov['dilihat']; ?> ditonton
                  </span>
                </div>
              </div>
            </article>
          <?php endwhile; ?>
        </div>
      </section>
    <?php endif; ?>
  </article>
<?php else : ?>
  <div class="desa-empty-state">
    <h1 class="desa-page-title">Video tidak ditemukan</h1>
    <p>Video yang Anda pilih tidak tersedia.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
