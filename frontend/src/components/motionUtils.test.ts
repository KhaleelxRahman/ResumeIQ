import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampMotionProgress,
  computeBoundedStagger,
  shouldEnableSmoothMotion,
  splitHeadlineLines,
} from './motionUtils';

test('splitHeadlineLines trims whitespace and preserves deliberate line breaks', () => {
  const lines = splitHeadlineLines('  Your Resume.\n\n  Your Potential. \n  Your Next Opportunity.  ');
  assert.deepEqual(lines, [
    'Your Resume.',
    'Your Potential.',
    'Your Next Opportunity.',
  ]);
});

test('clampMotionProgress handles NaN, Infinity, negative, and out-of-range inputs', () => {
  assert.equal(clampMotionProgress(-0.5), 0);
  assert.equal(clampMotionProgress(0.42), 0.42);
  assert.equal(clampMotionProgress(1.8), 1);
  assert.equal(clampMotionProgress(Number.NaN), 0);
  assert.equal(clampMotionProgress(Number.POSITIVE_INFINITY), 0);
});

test('shouldEnableSmoothMotion strictly respects prefersReducedMotion', () => {
  assert.equal(shouldEnableSmoothMotion({ prefersReducedMotion: true, viewportWidth: 1440 }), false);
  assert.equal(shouldEnableSmoothMotion({ prefersReducedMotion: false, viewportWidth: 1440 }), true);
  assert.equal(shouldEnableSmoothMotion({ prefersReducedMotion: false, viewportWidth: 390 }), true);
  assert.equal(shouldEnableSmoothMotion({ prefersReducedMotion: false, viewportWidth: 200 }), false);
});

test('computeBoundedStagger caps entrance stagger within latency budget', () => {
  const timings = computeBoundedStagger(8, 0.07, 0.25);
  assert.equal(timings.length, 8);
  assert.equal(timings[0].delaySeconds, 0);
  assert.equal(timings[1].delaySeconds, 0.07);
  assert.equal(timings[7].delaySeconds, 0.25);
  assert.deepEqual(computeBoundedStagger(0), []);
});
