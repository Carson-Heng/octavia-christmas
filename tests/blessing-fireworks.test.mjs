import assert from 'node:assert/strict';
import test from 'node:test';
import { BlessingFinale } from '../src/ui/BlessingFinale.js';
import { Controls } from '../src/ui/Controls.js';

test('the show without photos mixes single and consecutive bursts half a second apart', (t) => {
  t.mock.method(Math, 'random', () => 0.5);
  const noop = () => {};
  let frame;
  globalThis.requestAnimationFrame = (render) => { frame = render; return 1; };
  globalThis.cancelAnimationFrame = () => { frame = null; };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });

  for (const [width, height, count, minRadius] of [[390, 844, 8, 90], [1280, 720, 10, 155]]) {
    let now = 0;
    let radius = 0;
    const flashes = new Map();
    const ctx = {
      createRadialGradient: () => ({ addColorStop: noop }),
      measureText: () => ({ width: 30 }),
      getImageData: () => ({ data: [] }),
      setTransform: noop, clearRect: noop, fillRect: noop, fillText: noop, strokeText: noop,
      beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop,
      drawImage(_sprite, left, top, diameter) {
        const x = Math.round(left + diameter / 2);
        const y = Math.round(top + diameter / 2);
        if (diameter >= 40 && !flashes.has(`${x},${y}`)) flashes.set(`${x},${y}`, { x, y, now });
        if (now === 1080 && this.strokeStyle === '#ffc877') {
          const first = flashes.values().next().value;
          radius = Math.max(radius, Math.hypot(x - first.x, y - first.y));
        }
      },
    };
    const canvas = { getContext: () => ctx, setAttribute: noop };
    globalThis.window = { innerWidth: width, innerHeight: height, matchMedia: () => ({ matches: false }) };
    globalThis.document = { createElement: () => canvas };
    const finale = new BlessingFinale(canvas, () => ({ accent: '#ffd082', textColor: '#fff7e2' }));
    const complete = t.mock.fn();
    Controls.prototype.playFireworksWithoutPhotos.call({ finale, blessing: {} }, complete);

    for (; frame && now <= 15000; now += 40) frame(now);

    const sideBursts = [...flashes.values()].filter((flash) => flash.x !== width / 2);
    assert.equal(sideBursts.length, count);
    assert.ok(radius > minRadius, `Burst radius ${radius} should exceed ${minRadius}`);
    for (let index = 1; index < sideBursts.length; index++) {
      const gap = sideBursts[index].now - sideBursts[index - 1].now;
      assert.ok(gap >= 460 && gap <= 540, `Unexpected gap of ${gap} ms`);
    }
    const sides = sideBursts.map(({ x }) => x < width / 2 ? 'L' : 'R').join('');
    for (const pattern of ['LL', 'RR', 'LRL', 'RLR']) {
      assert.ok(sides.includes(pattern), `Missing ${pattern} in ${sides}`);
    }
    assert.equal(complete.mock.callCount(), 1);
  }
});

function mockOpening(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const element = () => ({
    children: [],
    textContent: '',
    classList: { add: t.mock.fn(), remove() {}, toggle() {}, contains: () => true },
    appendChild(child) { this.children.push(child); },
    remove() {},
  });
  globalThis.document = { createElement: element };
  globalThis.localStorage = { getItem: () => null };
  globalThis.requestAnimationFrame = () => {};
  t.after(() => {
    delete globalThis.document;
    delete globalThis.localStorage;
    delete globalThis.requestAnimationFrame;
  });

  return Object.assign(Object.create(Controls.prototype), {
    blessing: { to: '雪', lines: ['祝福', ''] },
    blessingModal: element(),
    introPoetry: element(),
    poetryToEl: element(),
    poetryLinesEl: element(),
    poetryRunId: 0,
    poetryTimers: [],
    experience: {
      mode: 'TREE', photoFireworks: { playing: false }, cancelCountdown() {},
      photoWall: { items: [] },
      startCountdown: t.mock.fn(), startPhotoFireworks: t.mock.fn(),
    },
    finale: { cancel() {}, play: t.mock.fn() },
    _preloadBlessingFonts: async () => true,
    _waitForBlessingFonts: async () => true,
  });
}

test('fades the blessing for three seconds after the last character without starting another fireworks sequence', async (t) => {
  const controls = mockOpening(t);
  const playback = [];
  controls.onOpeningPlaybackChange = () => playback.push(controls.openingPlaying);
  await controls.playIntroPoetry();

  const line = controls.poetryLinesEl.children[0];
  const startedFading = () => controls.introPoetry.classList.add.mock.calls
    .some((call) => call.arguments[0] === 'is-fading');
  t.mock.timers.tick(313);
  assert.equal(line.textContent, '祝');
  assert.equal(startedFading(), false);
  t.mock.timers.tick(1);
  assert.equal(line.textContent, '祝福');
  assert.equal(startedFading(), true);
  t.mock.timers.tick(2999);
  assert.equal(controls.finale.play.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(controls.finale.play.mock.callCount(), 0);
  assert.equal(controls.experience.startPhotoFireworks.mock.callCount(), 0);
  assert.equal(controls.experience.startCountdown.mock.callCount(), 0);
  assert.deepEqual(playback, [true, false]);
});

test('keeps the default opening blessing and skips automatic fireworks on an empty first visit', async (t) => {
  const controls = mockOpening(t);
  controls.blessing = controls._loadBlessing();
  const playback = [];
  controls.onOpeningPlaybackChange = () => playback.push(controls.openingPlaying);
  await controls.playIntroPoetry();
  t.mock.timers.tick(3000);
  assert.ok(controls.poetryLinesEl.children[0].textContent.length > 0);
  t.mock.timers.tick(12000);
  t.mock.timers.tick(3000);
  await Promise.resolve();
  assert.equal(controls.finale.play.mock.callCount(), 0);
  assert.deepEqual(playback, [true, false]);
});

test('cancelling the opening stops its playback and pending fireworks', async (t) => {
  const controls = mockOpening(t);
  const playback = [];
  controls.onOpeningPlaybackChange = () => playback.push(controls.openingPlaying);
  await controls.playIntroPoetry();
  controls.cancelIntroPoetry();
  t.mock.timers.tick(5000);
  assert.deepEqual(playback, [true, false]);
  assert.equal(controls.finale.play.mock.callCount(), 0);
});

test('saved blessings and uploaded photos never trigger a second opening fireworks sequence', async (t) => {
  const controls = mockOpening(t);
  const playOpening = async () => {
    await controls.playIntroPoetry();
    t.mock.timers.tick(12000);
    t.mock.timers.tick(3000);
  };
  for (const field of ['sender', 'fireworkText']) {
    controls.blessing = { ...controls._loadBlessing(), [field]: '小雪' };
    controls.finale.play.mock.resetCalls();
    await playOpening();
    assert.equal(controls.finale.play.mock.callCount(), 0);
    assert.equal(controls.experience.startPhotoFireworks.mock.callCount(), 0);
  }
  controls.blessing = controls._loadBlessing();
  controls.finale.play.mock.resetCalls();
  controls.experience.photoWall.items.push({ dataUrl: 'uploaded-photo' });
  await playOpening();
  assert.equal(controls.finale.play.mock.callCount(), 0);
  assert.equal(controls.experience.startPhotoFireworks.mock.callCount(), 0);
});
