import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const galaxy = await readFile(new URL('../src/scene/GiftGalaxyScene.js', import.meta.url), 'utf8');
const experience = await readFile(new URL('../src/scene/Experience.js', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/style.css', import.meta.url), 'utf8');

test('Gift Galaxy binds the active camera before pointer interactions can enter it', () => {
  assert.match(experience, /this\.giftGalaxy\.bindCamera\(this\.camera\)/);
  assert.match(galaxy, /if\(!this\._camera\)\{this\.onState\('GALAXY_CAMERA_NOT_READY'\)/);
});

test('Gift Galaxy places all twenty gifts on three separated orbital lanes', () => {
  assert.match(galaxy, /const orbits = \[/);
  assert.match(galaxy, /count: 7/);
  assert.match(galaxy, /count: 6/);
  assert.match(galaxy, /giftIndex\+\+/);
  assert.match(galaxy, /makeOrbitTrack\(/);
  assert.match(galaxy, /new THREE\.TubeGeometry/);
});

test('navigation controls remain above the reward overlay', () => {
  assert.match(galaxy, /data-galaxy="back">Back to Tree/);
  assert.match(styles, /gift-galaxy-actions \{ z-index: 12; pointer-events: auto !important;/);
  assert.match(styles, /gift-galaxy-reward \{ z-index: 8; pointer-events: none !important;/);
});
