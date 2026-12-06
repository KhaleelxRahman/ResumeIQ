import test from 'node:test';
import assert from 'node:assert/strict';
import {
  A4_ASPECT_RATIO,
  computeSheetCurlZ,
  createCurledA4SheetGeometry,
} from './resumeSheetGeometry';

test('computeSheetCurlZ stays bounded and finite across normalized sheet coordinates', () => {
  const center = computeSheetCurlZ(0, 0);
  const rightLower = computeSheetCurlZ(0.5, -0.5);
  const leftUpper = computeSheetCurlZ(-0.5, 0.5);

  assert.equal(Number.isFinite(center), true);
  assert.equal(Number.isFinite(rightLower), true);
  assert.equal(Number.isFinite(leftUpper), true);
  assert.ok(Math.abs(rightLower) > 0, 'lower-right corner should exhibit subtle paper curl');
});

test('createCurledA4SheetGeometry enforces A4 proportion, physical thickness, and valid material groups', () => {
  const geo = createCurledA4SheetGeometry({ width: 2.1, thickness: 0.02, segX: 12, segY: 16 });
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const uv = geo.getAttribute('uv');

  assert.ok(pos.count > 0);
  assert.equal(norm.count, pos.count);
  assert.equal(uv.count, pos.count);

  for (let i = 0; i < pos.array.length; i++) {
    assert.equal(Number.isFinite(pos.array[i]), true, 'position contains no NaN');
    assert.equal(Number.isFinite(norm.array[i]), true, 'normal contains no NaN');
  }

  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const actualRatio = (box.max.x - box.min.x) / (box.max.y - box.min.y);
  assert.ok(Math.abs(actualRatio - A4_ASPECT_RATIO) < 0.01, `Expected A4 ratio ~0.707, got ${actualRatio}`);

  // Front and back vertices at index 0 and gridVerts share identical X/Y and differ by exactly thickness on Z
  const cols = 13;
  const rows = 17;
  const gridVerts = cols * rows;
  const frontZ = pos.getZ(0);
  const backZ = pos.getZ(gridVerts);
  assert.ok(Math.abs((frontZ - backZ) - 0.02) < 1e-5);

  // Two material groups: front face (0) and back/edge stock (1)
  assert.equal(geo.groups.length, 2);
  assert.equal(geo.groups[0].materialIndex, 0);
  assert.equal(geo.groups[1].materialIndex, 1);

  geo.dispose();
});
