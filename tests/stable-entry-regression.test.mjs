import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const experience = await readFile(new URL('../src/scene/Experience.js', import.meta.url), 'utf8');
const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
const sound = await readFile(new URL('../src/audio/SoundEngine.js', import.meta.url), 'utf8');
const controls = await readFile(new URL('../src/ui/Controls.js', import.meta.url), 'utf8');

test('tree camera is steady by default until the user enables rotation', () => {
  assert.match(experience, /this\.autoRotate = false/);
});

test('first trusted page interaction can unlock and start music without pressing music button', () => {
  assert.match(main, /audioUnlockEvents = \['pointerdown', 'keydown'\]/);
  assert.match(main, /sound\.unlock\(\{ fromGesture: true \}\)/);
  assert.match(sound, /if \(fromGesture\) this\.readyToPlay = true/);
});

test('intro poetry does not launch a second fireworks sequence after the opening finale', () => {
  const poetryBody = controls.slice(controls.indexOf('async playIntroPoetry()'), controls.indexOf('  _initGreeting() {'));
  assert.doesNotMatch(poetryBody, /startPhotoFireworks\(/);
  assert.doesNotMatch(poetryBody, /this\.finale\.play\(/);
  assert.match(poetryBody, /_setOpeningPlaying\(false\)/);
});

test('Gift Galaxy has exclusive camera ownership and cannot be overwritten by the tree camera loop', () => {
  assert.match(experience, /const galaxyActive = this\.giftGalaxy && this\.giftGalaxy\.state !== 'TREE';[\s\S]*?if \(!galaxyActive\) this\._updateCamera\(\);/);
  assert.match(experience, /if \(!galaxyActive\) \{[\s\S]*?this\.targetYaw \+= dt \* rotSpeed;/);
});

test('Gift Galaxy orbital gifts remain spatially fixed unless the user moves the camera', async () => {
  const { readFile } = await import('node:fs/promises');
  const galaxy = await readFile(new URL('../src/scene/GiftGalaxyScene.js', import.meta.url), 'utf8');
  assert.match(galaxy, /g\.position\.set\(o\.x,o\.y,o\.z\)/);
  assert.match(galaxy, /g\.rotation\.y=0;g\.rotation\.z=0/);
  assert.doesNotMatch(galaxy, /g\.rotation\.y\+=dt\*/);
});
