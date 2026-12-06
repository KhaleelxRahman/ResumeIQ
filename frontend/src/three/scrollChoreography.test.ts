import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAGE_MODE_OPTIONS,
  STORY_SCENES,
  applyPointerParallax,
  evaluateModeVisuals,
  evaluateSceneState,
  getBeatAnnotation,
  getStorySceneAtProgress,
  resolveStoryVisuals,
} from './scrollChoreography';

test('evaluateSceneState preserves exact Gate 1 resting pose at progress 0 and clamps invalid bounds', () => {
  const start = evaluateSceneState(0);
  assert.deepEqual(start.sheetPosition, [0.02, 0.14, 0]);
  assert.deepEqual(start.sheetRotation, [-0.08, -0.34, 0.05]);
  assert.deepEqual(start.cameraPosition, [0.06, -0.02, 5.75]);
  assert.equal(start.cameraFov, 36);
  assert.equal(start.scanProgress, 0);
  assert.equal(start.layerSeparation, 0);
  assert.equal(start.rebuildAccent, 0);
  assert.equal(start.scene.id, 'reveal');

  const clampedLow = evaluateSceneState(-2);
  assert.equal(clampedLow.progress, 0);
  assert.deepEqual(clampedLow.cameraPosition, start.cameraPosition);

  const clampedNaN = evaluateSceneState(Number.NaN);
  assert.equal(clampedNaN.progress, 0);

  const end = evaluateSceneState(2.5);
  assert.equal(end.progress, 1);
  assert.equal(end.scanProgress, 1);
  assert.equal(end.scene.id, 'action');
});

test('six-scene story choreography maps Reveal -> Inspect -> Scan -> Explode -> Rebuild -> Action cleanly and reversibly', () => {
  assert.deepEqual(
    STORY_SCENES.map((s) => s.id),
    ['reveal', 'inspect', 'scan', 'explode', 'rebuild', 'action'],
  );

  assert.equal(getStorySceneAtProgress(0.05).id, 'reveal');
  assert.equal(getStorySceneAtProgress(0.2).id, 'inspect');
  assert.equal(getStorySceneAtProgress(0.38).id, 'scan');
  assert.equal(getStorySceneAtProgress(0.58).id, 'explode');
  assert.equal(getStorySceneAtProgress(0.77).id, 'rebuild');
  assert.equal(getStorySceneAtProgress(0.92).id, 'action');

  const sReveal = evaluateSceneState(0);
  const sInspect = evaluateSceneState(0.2);
  const sScan = evaluateSceneState(0.38);
  const sExplode = evaluateSceneState(0.58);
  const sRebuild = evaluateSceneState(0.77);
  const sAction = evaluateSceneState(1);

  assert.ok(sInspect.cameraPosition[2] < sReveal.cameraPosition[2], 'Inspect moves closer than Reveal');
  assert.ok(sExplode.layerSeparation > 0.9, 'Explode separates layers cleanly in depth');
  assert.equal(sRebuild.layerSeparation, 0, 'Rebuild reassembles all 3 layers to zero Z-offset');
  assert.ok(sRebuild.rebuildAccent > 0.9, 'Rebuild highlights improved alignment lines');
  assert.equal(sAction.layerSeparation, 0, 'Action keeps clean unified sheet');

  // Reversing back from Action -> Reveal yields identical deterministic values
  assert.deepEqual(evaluateSceneState(0.58).sheetRotation, sExplode.sheetRotation);
  assert.deepEqual(evaluateSceneState(0).cameraPosition, sReveal.cameraPosition);

  for (const state of [sReveal, sInspect, sScan, sExplode, sRebuild, sAction]) {
    for (const v of [...state.sheetPosition, ...state.sheetRotation, ...state.cameraPosition, ...state.cameraTarget]) {
      assert.ok(Number.isFinite(v), 'All coordinates stay finite');
    }
  }
});

test('resolveStoryVisuals drives Scan sweep, Explode layers, and Rebuild accent from scroll while honoring explicit mode tabs', () => {
  const revealAuto = resolveStoryVisuals(0.04, null);
  assert.equal(revealAuto.mode, 'document');
  assert.equal(revealAuto.scanActive, false);
  assert.equal(revealAuto.layerSeparation, 0);

  const scanEarly = resolveStoryVisuals(0.3, null);
  const scanLate = resolveStoryVisuals(0.45, null);
  assert.equal(scanEarly.mode, 'ats-scan');
  assert.equal(scanEarly.scanActive, true);
  assert.ok(scanLate.scanPosition > scanEarly.scanPosition, 'Scroll drives optical scan sweep downward cleanly');

  const explodeAuto = resolveStoryVisuals(0.58, null);
  assert.equal(explodeAuto.mode, 'layers');
  assert.ok(explodeAuto.layerSeparation > 0.9);
  assert.ok(explodeAuto.layerGridOpacity > 0.8);

  const explodeLate = resolveStoryVisuals(0.63, null);
  assert.equal(explodeLate.rebuildHighlight, 0, 'Rebuild overlay never leaks before p=0.68');

  const rebuildAuto = resolveStoryVisuals(0.77, null);
  assert.equal(rebuildAuto.mode, 'document');
  assert.equal(rebuildAuto.layerSeparation, 0);
  assert.ok(rebuildAuto.rebuildHighlight > 0.9);

  // Explicit mode selection overrides auto scene presentation at any scroll position
  const explicitLayersAtTop = resolveStoryVisuals(0, 'layers', 0, true);
  assert.equal(explicitLayersAtTop.mode, 'layers');
  assert.equal(explicitLayersAtTop.layerSeparation, 1);
});

test('applyPointerParallax bounds micro-tilt and handles non-finite inputs safely', () => {
  const base: [number, number, number] = [-0.08, -0.34, 0.05];
  const tilted = applyPointerParallax(base, 5, -5, 0.04);
  assert.ok(Math.abs(tilted[1] - base[1]) <= 0.04 + 1e-9);
  assert.ok(Math.abs(tilted[0] - base[0]) <= 0.04 + 1e-9);

  const safe = applyPointerParallax(base, Number.NaN, Number.POSITIVE_INFINITY, 0.04);
  assert.deepEqual(safe, base);
});

test('getBeatAnnotation tracks all 6 scenes and explicit inspection modes', () => {
  assert.equal(getBeatAnnotation(0).sceneId, 'reveal');
  assert.equal(getBeatAnnotation(0.2).sceneId, 'inspect');
  assert.equal(getBeatAnnotation(0.38).sceneId, 'scan');
  assert.equal(getBeatAnnotation(0.58).sceneId, 'explode');
  assert.equal(getBeatAnnotation(0.77).sceneId, 'rebuild');
  assert.equal(getBeatAnnotation(0.95).sceneId, 'action');

  assert.equal(getBeatAnnotation(0, 'ats-scan').detail, 'Linear order · Optical parse');
  assert.equal(getBeatAnnotation(0, 'layers').detail, 'Paper depth · 3-layer stack');
});

test('evaluateModeVisuals drives genuine state differences for document, ats-scan, and layers modes', () => {
  assert.deepEqual(
    STAGE_MODE_OPTIONS.map((opt) => opt.id),
    ['document', 'ats-scan', 'layers'],
  );

  const doc = evaluateModeVisuals('document', 1.2, false);
  assert.equal(doc.scanActive, false);
  assert.equal(doc.layerSeparation, 0);

  const scanA = evaluateModeVisuals('ats-scan', 0, false);
  const scanB = evaluateModeVisuals('ats-scan', 1.8, false);
  assert.equal(scanA.scanActive, true);
  assert.notEqual(scanA.scanPosition, scanB.scanPosition);
  assert.equal(scanA.layerSeparation, 0);

  const scanReduced = evaluateModeVisuals('ats-scan', 5.0, true);
  assert.equal(scanReduced.scanActive, true);
  assert.equal(scanReduced.scanPosition, 0.44);

  const layers = evaluateModeVisuals('layers', 0, false);
  assert.equal(layers.scanActive, false);
  assert.equal(layers.layerSeparation, 1);
  assert.ok(layers.layerGridOpacity > 0.5);
});
