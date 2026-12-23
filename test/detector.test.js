import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { detectCluster } from '../src/detector.js';

const points = (...xs) => xs.map(x => ({x, y: 0}));
test('ignores a return from a distant point', () => {
  assert.equal(detectCluster(points(0, 400, 1, 0), 4, 56).triggered, false);
});
test('uses only the most recent window', () => {
  assert.equal(detectCluster(points(900, 0, 1, 2, 0), 4, 56).triggered, true);
});
test('includes the Euclidean boundary', () => {
  assert.deepEqual(detectCluster([{x:0,y:0}, {x:3,y:4}], 2, 5),
    {triggered: true, distance: 5, count: 2});
});
test('rejects invalid or incomplete windows', () => {
  for (const n of [0, -1, 2.5, 5]) assert.equal(detectCluster(points(0,1), n, 5).triggered, false);
});
test('browser script registers a constructor and clears click history on stop', () => {
  const window = {};
  const listeners = new Set();
  const document = {addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn)};
  runInNewContext(readFileSync(new URL('../dist/rage-click-fixer.min.js', import.meta.url), 'utf8'),
    {window, document});
  const fixer = new window.RageClickFixer({showHelper: false});
  fixer.start();
  fixer.start();
  assert.equal(listeners.size, 1);
  fixer.handleClick({clientX: 1, clientY: 2});
  fixer.stop();
  assert.equal(fixer.clicks.length, 0);
  assert.equal(listeners.size, 0);
});
