(() => {
  'use strict';

  // 开屏视频与首页音乐尚未提供。设置为空时，页面不会请求任何不存在的媒体文件。
  const HOME_VIDEO_BASE = './assets/homepage/';
  const HOME_VIDEO_SRC = 'audio/开屏视频.mp4';
  const HOME_VIDEO_POSTER = 'poster/开屏视频封面.png';
  const HOME_VIDEO_PRELOAD = 'metadata';
  const HOME_BGM_SRC = '';

  const homeView = document.getElementById('home');
  const timeView = document.getElementById('time');
  const aboutView = document.getElementById('about');
  const siteNav = document.getElementById('siteNav');
  const enterButton = document.getElementById('enterButton');
  const videoStage = document.getElementById('videoStage');
  const videoFallback = document.getElementById('videoFallback');
  const videoStatus = document.getElementById('videoStatus');
  const soundButton = document.getElementById('soundButton');
  const playButton = document.getElementById('playButton');
  const toastEl = document.getElementById('toast');

  let video = null;
  let backgroundMusic = null;
  let toastTimer = null;

  function resolveHomeSrc(src) {
    if (!src) return '';
    return /^(https?:|data:|\/|\.\/|\.\.\/)/.test(src) ? src : HOME_VIDEO_BASE + src;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function applyView() {
    const hash = window.location.hash || '#home';
    const view = hash === '#time' ? timeView : hash === '#about' ? aboutView : homeView;
    const isHome = view === homeView;

    [homeView, timeView, aboutView].forEach(section => {
      if (section) section.hidden = section !== view;
    });

    document.body.classList.toggle('is-home', isHome);
    document.body.classList.toggle('is-content', !isHome);
    document.body.classList.toggle('is-time', hash === '#time');
    if (siteNav) siteNav.hidden = isHome;

    const current = isHome ? '' : hash === '#time' ? 'time' : 'about';
    document.querySelectorAll('.nav-links a[data-nav]').forEach(link => {
      link.classList.toggle('active', link.dataset.nav === current);
    });

    if (isHome) {
      document.title = '梅兰芳与北京｜时空交织中的城市记忆';
    } else if (hash === '#time') {
      document.title = '时间·人生｜梅兰芳与北京';
    } else {
      document.title = '关于·项目｜梅兰芳与北京';
    }

    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('mei:viewchange', { detail: { view: isHome ? 'home' : hash.replace('#', '') } }));
  }

  function initVideo() {
    const src = resolveHomeSrc(HOME_VIDEO_SRC);
    if (!src || !videoStage) return;

    video = document.createElement('video');
    video.className = 'home-video';
    video.src = src;
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.preload = HOME_VIDEO_PRELOAD;
    if (HOME_VIDEO_POSTER) video.poster = resolveHomeSrc(HOME_VIDEO_POSTER);

    video.addEventListener('loadeddata', () => {
      if (videoFallback) videoFallback.hidden = true;
      if (videoStatus) videoStatus.textContent = '当前静音';
      if (playButton) playButton.hidden = false;
      if (soundButton && !backgroundMusic) {
        soundButton.textContent = '开启声音';
        soundButton.setAttribute('aria-pressed', 'false');
      }
    });

    video.addEventListener('error', () => {
      if (video.parentNode) video.parentNode.removeChild(video);
      video = null;
      if (videoFallback) videoFallback.hidden = false;
      if (videoStatus) videoStatus.textContent = '开屏视频加载失败';
      if (playButton) playButton.hidden = true;
      if (soundButton && !backgroundMusic) {
        soundButton.textContent = '开启声音';
        soundButton.setAttribute('aria-pressed', 'false');
      }
      showToast('开屏视频加载失败');
    });

    video.addEventListener('play', () => {
      if (playButton) playButton.textContent = '暂停影像';
    });
    video.addEventListener('pause', () => {
      if (playButton) playButton.textContent = '播放影像';
    });

    videoStage.insertBefore(video, videoFallback);
  }

  function initBackgroundMusic() {
    const src = resolveHomeSrc(HOME_BGM_SRC);
    if (!src) return;
    backgroundMusic = new Audio(src);
    backgroundMusic.preload = 'none';
    backgroundMusic.loop = true;
    if (soundButton) soundButton.textContent = '开启音乐';
  }

  if (enterButton) {
    enterButton.addEventListener('click', () => {
      window.location.hash = '#time';
      applyView();
    });
  }

  if (soundButton) {
    soundButton.addEventListener('click', async () => {
      if (!backgroundMusic && !video) {
        showToast('暂无音频');
        return;
      }

      if (backgroundMusic) {
        if (backgroundMusic.paused) {
          try {
            await backgroundMusic.play();
            soundButton.textContent = '关闭音乐';
            soundButton.setAttribute('aria-pressed', 'true');
          } catch (error) {
            showToast('浏览器阻止了自动播放，请再次点击开启音乐');
          }
        } else {
          backgroundMusic.pause();
          soundButton.textContent = '开启音乐';
          soundButton.setAttribute('aria-pressed', 'false');
        }
        return;
      }

      video.muted = !video.muted;
      soundButton.textContent = video.muted ? '开启声音' : '关闭声音';
      soundButton.setAttribute('aria-pressed', String(!video.muted));
      if (videoStatus) videoStatus.textContent = video.muted ? '当前静音' : '声音开启';
    });
  }

  if (playButton) {
    playButton.addEventListener('click', async () => {
      if (!video) {
        showToast('视频加载失败');
        return;
      }
      if (video.paused) {
        try {
          await video.play();
        } catch (error) {
          showToast('浏览器阻止了播放，请再次点击');
        }
      } else {
        video.pause();
      }
    });
  }

  window.addEventListener('hashchange', applyView);

  initVideo();
  initBackgroundMusic();
  applyView();
})();
