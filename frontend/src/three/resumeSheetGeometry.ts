import * as THREE from 'three';

export const A4_ASPECT_RATIO = 210 / 297; // ~0.70707

/**
 * Computes smooth architectural paper curl along Z for normalized sheet coordinates
 * u in [-0.5, 0.5] (left -> right) and v in [-0.5, 0.5] (bottom -> top).
 */
export function computeSheetCurlZ(u: number, v: number, curlStrength = 0.085): number {
  // Subtle S-camber across width + gentle diagonal top-right / bottom-right lift
  const horizontalBow = Math.sin(u * Math.PI * 0.9) * 0.35;
  const cornerLift = Math.pow(Math.max(0, u + 0.15), 2) * Math.pow(Math.max(0, 0.25 - v), 1.6) * 1.45;
  const topFeather = Math.pow(Math.max(0, v - 0.1), 2) * 0.32;
  return (horizontalBow + cornerLift - topFeather) * curlStrength;
}

/**
 * Builds a watertight solid A4 sheet BufferGeometry with genuine paper thickness,
 * subtle curl, smooth vertex normals, clean UVs, and two material groups:
 *   Group 0: Front printed face (crisp typography texture)
 *   Group 1: Back face & cut paper edge rim (warm matte cotton paper stock)
 */
export function createCurledA4SheetGeometry(options?: {
  width?: number;
  height?: number;
  thickness?: number;
  segX?: number;
  segY?: number;
  curlStrength?: number;
}): THREE.BufferGeometry {
  const width = options?.width ?? 2.34;
  const height = options?.height ?? width / A4_ASPECT_RATIO; // ~3.309
  const thickness = options?.thickness ?? 0.022;
  const segX = options?.segX ?? 40;
  const segY = options?.segY ?? 56;
  const curlStrength = options?.curlStrength ?? 0.085;

  const cols = segX + 1;
  const rows = segY + 1;
  const gridVerts = cols * rows;

  // Front grid + Back grid + 4 edge strips (top, bottom, left, right)
  const edgeStripVerts = cols * 2 * 2 + rows * 2 * 2;
  const totalVerts = gridVerts * 2 + edgeStripVerts;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  const halfT = thickness / 2;

  const evalPoint = (ix: number, iy: number): { x: number; y: number; z: number; u: number; v: number } => {
    const u = ix / segX;
    const v = iy / segY;
    const nu = u - 0.5;
    const nv = v - 0.5;
    return {
      x: nu * width,
      y: nv * height,
      z: computeSheetCurlZ(nu, nv, curlStrength),
      u,
      v,
    };
  };

  // 1. Front & Back Grid Vertices
  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const idx = iy * cols + ix;
      const p = evalPoint(ix, iy);

      // Front vertex
      positions[idx * 3] = p.x;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = p.z + halfT;
      uvs[idx * 2] = p.u;
      uvs[idx * 2 + 1] = p.v;

      // Back vertex
      const bIdx = gridVerts + idx;
      positions[bIdx * 3] = p.x;
      positions[bIdx * 3 + 1] = p.y;
      positions[bIdx * 3 + 2] = p.z - halfT;
      uvs[bIdx * 2] = 1 - p.u;
      uvs[bIdx * 2 + 1] = p.v;
    }
  }

  const frontIndices: number[] = [];
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      frontIndices.push(a, b, d, a, d, c);
    }
  }

  const backEdgeIndices: number[] = [];
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = gridVerts + iy * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      // Opposite winding for -Z outward face
      backEdgeIndices.push(a, d, b, a, c, d);
    }
  }

  // 2. Perimeter Edge Ribbons (crisp separated vertices for sharp paper edge highlights)
  let cursor = gridVerts * 2;
  const pushEdgeQuadStrip = (
    count: number,
    getEdgeCoord: (k: number) => { ix: number; iy: number; t: number },
    reverseWinding: boolean,
  ) => {
    const base = cursor;
    for (let k = 0; k < count; k++) {
      const { ix, iy, t } = getEdgeCoord(k);
      const p = evalPoint(ix, iy);

      const fVert = cursor++;
      positions[fVert * 3] = p.x;
      positions[fVert * 3 + 1] = p.y;
      positions[fVert * 3 + 2] = p.z + halfT;
      uvs[fVert * 2] = t;
      uvs[fVert * 2 + 1] = 1;

      const bVert = cursor++;
      positions[bVert * 3] = p.x;
      positions[bVert * 3 + 1] = p.y;
      positions[bVert * 3 + 2] = p.z - halfT;
      uvs[bVert * 2] = t;
      uvs[bVert * 2 + 1] = 0;
    }

    for (let k = 0; k < count - 1; k++) {
      const f0 = base + k * 2;
      const b0 = f0 + 1;
      const f1 = f0 + 2;
      const b1 = f0 + 3;
      if (!reverseWinding) {
        backEdgeIndices.push(f0, b0, b1, f0, b1, f1);
      } else {
        backEdgeIndices.push(f0, b1, b0, f0, f1, b1);
      }
    }
  };

  // Bottom edge (iy = 0, ix = 0..segX, normal pointing -Y)
  pushEdgeQuadStrip(cols, (k) => ({ ix: k, iy: 0, t: k / segX }), false);
  // Top edge (iy = segY, ix = 0..segX, normal pointing +Y)
  pushEdgeQuadStrip(cols, (k) => ({ ix: k, iy: segY, t: k / segX }), true);
  // Left edge (ix = 0, iy = 0..segY, normal pointing -X)
  pushEdgeQuadStrip(rows, (k) => ({ ix: 0, iy: k, t: k / segY }), true);
  // Right edge (ix = segX, iy = 0..segY, normal pointing +X)
  pushEdgeQuadStrip(rows, (k) => ({ ix: segX, iy: k, t: k / segY }), false);

  const allIndices = new Uint32Array(frontIndices.length + backEdgeIndices.length);
  allIndices.set(frontIndices, 0);
  allIndices.set(backEdgeIndices, frontIndices.length);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(allIndices, 1));
  geometry.clearGroups();
  geometry.addGroup(0, frontIndices.length, 0);
  geometry.addGroup(frontIndices.length, backEdgeIndices.length, 1);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}
