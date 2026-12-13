// Dış (CC0) modellerden instanced çizim için geometri hazırlama.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Bir glTF düğümünü (Mesh ya da alt Mesh'li Group) tek geometriye indirger.
 * Malzeme renkleri köşe rengine yazılır: tüm varyantlar tek malzemeyi paylaşır.
 * Orijin: düğümün kendi orijini; konum sıfırlanır.
 */
export function bakeVertexColors(node, smooth = false) {
  const parts = [];
  const inv = new THREE.Matrix4();
  node.updateMatrixWorld(true);
  inv.copy(node.matrixWorld).invert();
  node.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const groups = g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    for (const gr of groups) {
      const c = mats[gr.materialIndex || 0].color || new THREE.Color(1, 1, 1);
      for (let i = gr.start; i < gr.start + gr.count; i++) col.set([c.r, c.g, c.b], i * 3);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', g.attributes.position);
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (smooth) {
      // Köşeli low-poly taç → yumuşak gölgeli kütle (gerçekçi sahneye uyum)
      const m = mergeVertices(out, 1e-4);
      m.computeVertexNormals();
      parts.push(m.toNonIndexed());
    } else {
      out.setAttribute('normal', g.attributes.normal);
      parts.push(out);
    }
  });
  return parts.length ? mergeGeometries(parts) : null;
}

/** Tek malzemeli doku haritalı düğüm (Kenney): geometri + malzeme, düğüm uzayında. */
export function bakeTextured(node) {
  let mesh = null;
  node.traverse((o) => {
    if (!mesh && o.isMesh) mesh = o;
  });
  if (!mesh) return null;
  node.updateMatrixWorld(true);
  const g = mesh.geometry.clone();
  g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().copy(node.matrixWorld).invert(), mesh.matrixWorld));
  return { geometry: g, material: mesh.material };
}
