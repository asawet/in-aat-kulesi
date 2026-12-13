// Sarı kule vinç: kafes direk, kol, araba, kablo, kanca. Bina yükseldikçe uzar.
import * as THREE from 'three';
import { latticeTexture } from './textures.js';

const MAST_X = -17;
const YELLOW = 0xd8a21e; // güneşte solmuş sanayi sarısı

export function createCrane(scene) {
  const lat = latticeTexture();
  const mastTex = lat.clone();
  mastTex.needsUpdate = true;
  const jibTex = lat.clone();
  jibTex.needsUpdate = true;
  jibTex.rotation = Math.PI / 2;
  jibTex.center.set(0.5, 0.5);

  const mastMat = new THREE.MeshStandardMaterial({
    map: mastTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3,
  });
  const jibMat = new THREE.MeshStandardMaterial({
    map: jibTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3,
  });
  const solid = new THREE.MeshStandardMaterial({ color: YELLOW, roughness: 0.5, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.6, metalness: 0.5 });

  const root = new THREE.Group();
  scene.add(root);

  // Direk (yükseklik 1 → ölçeklenir)
  const mastGeo = new THREE.BoxGeometry(1.6, 1, 1.6);
  mastGeo.translate(0, 0.5, 0);
  const mast = new THREE.Mesh(mastGeo, mastMat);
  mast.position.set(MAST_X, 0, 0);
  mast.castShadow = true;
  root.add(mast);

  const base = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 4), new THREE.MeshStandardMaterial({ color: 0x777777 }));
  base.position.set(MAST_X, 0.5, 0);
  root.add(base);

  // Üst kısım: kabin + kol + karşı ağırlık (birlikte y'de hareket eder)
  const top = new THREE.Group();
  root.add(top);
  const jibGeo = new THREE.BoxGeometry(44, 1.4, 1.4);
  const jib = new THREE.Mesh(jibGeo, jibMat);
  jib.position.set(MAST_X + 14, 0.7, 0);
  jib.castShadow = true;
  top.add(jib);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2, 2.2), solid);
  cab.position.set(MAST_X + 1.6, -0.6, 1.4);
  top.add(cab);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshStandardMaterial({ color: 0x334455, metalness: 0.6, roughness: 0.2 }));
  win.position.set(MAST_X + 1.6, -0.4, 2.51);
  top.add(win);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(3, 2, 1.8), new THREE.MeshStandardMaterial({ color: 0x8a8a8a }));
  cw.position.set(MAST_X - 6.5, -0.4, 0);
  top.add(cw);
  const apex = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 4), mastMat);
  apex.position.set(MAST_X, 3.9, 0);
  apex.rotation.y = Math.PI / 4;
  top.add(apex);

  // Araba (trolley) + kablo + kanca
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.8), dark);
  top.add(trolley);
  const cableGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 5);
  cableGeo.translate(0, -0.5, 0);
  const cable = new THREE.Mesh(cableGeo, dark);
  root.add(cable);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), solid);
  root.add(hook);

  // Askı halatları (kancadan katın 4 köşesine)
  const slingMat = new THREE.LineBasicMaterial({ color: 0x222222 });
  const slingGeo = new THREE.BufferGeometry();
  slingGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(8 * 3).fill(0), 3));
  const slings = new THREE.LineSegments(slingGeo, slingMat);
  slings.frustumCulled = false;
  root.add(slings);

  const crane = {
    root,
    /** jibY: kolun yüksekliği; hookX/hookY: kanca; load: asılı kat grubu (veya null). */
    update(jibY, hookX, hookY, load, W, D) {
      mast.scale.y = jibY;
      mastTex.repeat.set(1, jibY / 1.6);
      top.position.y = jibY;
      const tx = THREE.MathUtils.clamp(hookX, MAST_X + 3, MAST_X + 35);
      trolley.position.set(tx, -0.1, 0);
      cable.position.set(hookX, jibY - 0.3, 0);
      cable.scale.y = Math.max(0.1, jibY - 0.3 - hookY);
      hook.position.set(hookX, hookY, 0);
      const arr = slingGeo.attributes.position.array;
      if (load) {
        const ty = load.position.y + 3; // katın tavanı
        const corners = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]];
        corners.forEach(([cx, cz], i) => {
          arr.set([hookX, hookY - 0.25, 0, load.position.x + cx, ty, cz], i * 6);
        });
        slings.visible = true;
      } else {
        slings.visible = false;
      }
      slingGeo.attributes.position.needsUpdate = true;
    },
  };
  return crane;
}
