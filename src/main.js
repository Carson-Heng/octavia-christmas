import './style.css';
import { Experience } from './scene/Experience.js';
import { HandController } from './interaction/HandController.js';
import { Controls } from './ui/Controls.js';
import { setupMobileLandscape } from './ui/MobileLandscape.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { PhotoStore } from './storage/PhotoStore.js';

document.querySelectorAll('[data-v3-action]').forEach((button) => {
  button.addEventListener('click', () => document.getElementById(button.dataset.v3Action)?.click());
});

const canvas = document.getElementById('scene');
const errorOverlay = document.getElementById('webgl-error');
const errorText = document.getElementById('webgl-error-text');

function showFatalError(msg) {
  errorText.textContent = msg;
  errorOverlay.classList.remove('hidden');
}

async function start() {
  const sound = new SoundEngine({ deferStart: true });
  const audioUnlockEvents = ['pointerdown', 'keydown'];
  const tryUnlockAudio = (e) => {
    if (e.target?.closest?.('#btn-sound, #btn-music-next')) return;
    sound.unlock({ fromGesture: true }).then((playing) => {
      if (!playing) return;
      for (const evt of audioUnlockEvents) {
        window.removeEventListener(evt, tryUnlockAudio, true);
      }
    });
  };
  // Browsers require a real user gesture before audible autoplay is allowed.
  // Start the music on the first page interaction, not only when the music button is pressed.
  for (const evt of audioUnlockEvents) {
    window.addEventListener(evt, tryUnlockAudio, { capture: true, passive: true });
  }
  const unlockInWeChat = () => sound.unlock({ fromGesture: true });
  if (typeof window.WeixinJSBridge?.invoke === 'function') {
    window.WeixinJSBridge.invoke('getNetworkType', {}, unlockInWeChat);
  } else {
    document.addEventListener('WeixinJSBridgeReady', unlockInWeChat, { once: true });
  }
  document.addEventListener('visibilitychange', () => sound.setPageHidden(document.hidden));

  let controls = null;
  let landscape;
  const syncPlayback = () => landscape?.setPlaying(
    !experience.introCompleted || Boolean(controls?.openingPlaying) || experience.photoFireworks.playing
  );

  const photoStore = new PhotoStore();

  const experience = new Experience(canvas, {
    onStatus: (info) => controls?.updateStatus(info),
    onError: (msg) => showFatalError(msg),
    onSpark: () => sound.playSpark((experience._ndc?.x || 0) * 0.65),
    onFireworkSound: (type, detail) => sound.playFireworkEvent(type, detail),
    onFirstFrame: () => {
      sound.markSceneReady();
      setTimeout(() => {
        if (sound.isPendingUnlock) controls?.showAutoplayHint();
      }, 180);
    },
    onIntroStart: () => {
      document.body.classList.add('intro-pending');
      controls?.cancelIntroPoetry();
      syncPlayback();
    },
    onIntroReveal: () => document.body.classList.remove('intro-pending'),
    onIntroComplete: () => {
      controls?.playFireworksWithoutPhotos(() => {
        experience.setMode('SCATTER');
        controls?.syncModeUI();
      });
      syncPlayback();
      handController.schedulePreload();
    },
    onFocusChange: (photoId) => {
      controls?.syncModeUI();
      if (photoId) sound.playSfx('flip');
    },
    onReticleUpdate: (st) => controls?.updateReticle(st),
    onCanvasTap: () => landscape?.toggleControls(),
    onPhotoFireworksChange: (playing, failed) => {
      controls?.syncPhotoFireworksUI(playing, failed);
      syncPlayback();
    },
    playFireworksWithoutPhotos: (complete) => controls.playFireworksWithoutPhotos(complete),
  });

  const handController = new HandController({
    video: document.getElementById('webcam-video'),
    previewCanvas: document.getElementById('webcam-canvas'),
    onStateChange: (st) => controls?.handleCamState(st),
    onGestureLabel: (text, active) => controls?.handleGestureLabel(text, active),
    onFireworksGesture: () => controls?.startFireworks(),
    onModeCommand: (mode) => {
      if (experience.photoFireworks.playing) return;
      if (mode === 'SCATTER' && experience.mode === 'FOCUS') return;
      if (experience.mode !== mode) {
        experience.setMode(mode);
        controls?.syncModeUI();
        sound.playSfx(mode === 'SCATTER' ? 'explode' : 'gather');
      }
    },
    hasPhotos: () =>
      experience.photoWall.hasVisiblePhotos() &&
      (experience.mode === 'SCATTER' || experience.mode === 'FOCUS'),
    onPinchGrab: (ndcX, ndcY) => {
      experience.grabNearestPhoto(ndcX, ndcY, true);
    },
    onPinchRelease: () => experience.releasePinchedPhoto(),
    onPinchSpark: (ndcX, ndcY) => {
      experience.triggerSparkAtNDC(ndcX, ndcY);
    },
    onFrame: (handState, dt) => {
      experience.applyHandInput(handState, dt);
    },
  });

  controls = new Controls({
    experience,
    handController,
    photoStore,
    sound,
    onOpeningPlaybackChange: syncPlayback,
  });

  experience.setTheme('auroraIce');
  controls.applyThemeUI('auroraIce');
  const welcome = document.getElementById('v2-welcome');
  const create = (customize) => {
    if (customize) {
      const name = document.getElementById('v2-name').value.trim();
      const to = document.getElementById('v2-to').value.trim();
      const message = document.getElementById('v2-message').value.trim();
      if (name) {
        controls.savedGreeting = `Merry Christmas, ${name}`;
        controls.greetingEl.textContent = controls.savedGreeting;
        localStorage.setItem('galaxy_tree_greeting', controls.savedGreeting);
      }
      if (to || message || name) {
        const lines = (message || 'May this winter bring peace, joy and beautiful moments.').split(/\n/).map((line) => line.trim()).filter(Boolean);
        controls.blessing = { to: to ? `TO: ${to}` : 'TO: someone special', lines, sender: name, fireworkText: name || 'Merry Christmas' };
        localStorage.setItem('galaxy_tree_blessing', JSON.stringify(controls.blessing));
      }
    }
    welcome?.classList.add('v2-welcome-hidden');
    document.body.classList.remove('v2-welcome-active');
  };
  document.body.classList.add('v2-welcome-active');
  document.getElementById('v2-create')?.addEventListener('click', () => create(true));
  document.getElementById('v2-skip')?.addEventListener('click', () => create(false));
  // 电影式开场优先自动播放；保留用户在短暂提示期间自定义祝福的机会。
  window.setTimeout(() => { if (!welcome?.classList.contains('v2-welcome-hidden')) create(false); }, 1400);

  landscape = setupMobileLandscape(
    document.getElementById('btn-landscape'),
    document.getElementById('btn-toolbar-landscape'),
    experience.mobile,
    () => controls.setToolbarHidden(true)
  );
  syncPlayback();
  controls.updateStatus({
    count: experience.treeParticles.particleCount,
    mode: experience.mode,
    theme: experience.targetTheme.name,
  });
}

start().catch((err) => {
  console.error(err);
  showFatalError(err?.message || 'WebGL initialization failed. Check your browser hardware acceleration settings.');
});
