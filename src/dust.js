// Beton tozu parçacıkları (havuzlu, tek çizim çağrısı).
import * as THREE from 'three';
import { softDotTexture } from './textures.js';

const MAX = 1500;

export function createDust(scene) {
  const pos = new Float32Array(MAX * 3);
  const size = new Float32Array(MAX);
  const alpha = new Float32Array(MAX);
  const vel = new Float32Array(MAX * 3);
  const life = new Float32Array(MAX);
  const maxLife = new Float32Array(MAX);
  const grow = new Float32Array(MAX);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      map: { value: softDotTexture() },
      color: { value: new THREE.Color(0xc9bda8) },
      scale: { value: 600 },
    },
    vertexShader: `attribute float size; attribute float alpha; varying float vA; uniform float scale;
      void main(){ vA = alpha; vec4 mv = modelViewMatrix*vec4(position,1.0);
      gl_PointSize = size*scale/(-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 color; varying float vA;
      void main(){ vec4 t = texture2D(map, gl_PointCoord); if (t.a*vA < 0.01) discard;
      gl_FragColor = vec4(color, t.a*vA*0.75); }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);
  let cursor = 0;

  function spawn(x, y, z, vx, vy, vz, s, l) {
    const i = cursor;
    cursor = (cursor + 1) % MAX;
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    vel[i * 3] = vx;
    vel[i * 3 + 1] = vy;
    vel[i * 3 + 2] = vz;
    size[i] = s;
    grow[i] = s * (1.2 + Math.random());
    life[i] = l;
    maxLife[i] = l;
  }

  return {
    points,
    /** Kat birleşme çizgisinde dikdörtgen halka şeklinde toz. */
    burstRing(cx, y, W, D, strength) {
      const n = Math.min(500, Math.round(25 + strength * 140));
      for (let k = 0; k < n; k++) {
        // Çevre üzerinde rastgele nokta
        const per = 2 * (W + D);
        let u = Math.random() * per;
        let x, z, nx, nz;
        if (u < W) { x = -W / 2 + u; z = D / 2; nx = 0; nz = 1; }
        else if ((u -= W) < D) { x = W / 2; z = D / 2 - u; nx = 1; nz = 0; }
        else if ((u -= D) < W) { x = W / 2 - u; z = -D / 2; nx = 0; nz = -1; }
        else { u -= W; x = -W / 2; z = -D / 2 + u; nx = -1; nz = 0; }
        const sp = (2 + Math.random() * 5) * (0.6 + strength * 0.6);
        spawn(
          cx + x, y + (Math.random() - 0.5) * 0.4, z,
          nx * sp + (Math.random() - 0.5) * 1.5, 0.3 + Math.random() * 1.8, nz * sp + (Math.random() - 0.5) * 1.5,
          0.5 + Math.random() * 0.8, 1.2 + Math.random() * 1.6
        );
      }
    },
    /** Yere çarpan enkaz için büyük bulut. */
    burstGround(x, z, strength) {
      const n = Math.min(500, Math.round(80 + strength * 200));
      for (let k = 0; k < n; k++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 3 + Math.random() * 9;
        spawn(x + Math.cos(a) * 3, 0.5, z + Math.sin(a) * 3, Math.cos(a) * sp, 1 + Math.random() * 4, Math.sin(a) * sp, 1 + Math.random() * 1.5, 2 + Math.random() * 2);
      }
    },
    update(dt) {
      for (let i = 0; i < MAX; i++) {
        if (life[i] <= 0) {
          if (alpha[i] !== 0) alpha[i] = 0;
          continue;
        }
        life[i] -= dt;
        const drag = Math.exp(-2.2 * dt);
        vel[i * 3] *= drag;
        vel[i * 3 + 1] = vel[i * 3 + 1] * drag + 0.25 * dt;
        vel[i * 3 + 2] *= drag;
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        size[i] += grow[i] * dt;
        const f = life[i] / maxLife[i];
        alpha[i] = Math.max(0, Math.min(1, f * 1.6)) * Math.min(1, (1 - f) * 8 + 0.2);
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.size.needsUpdate = true;
      geo.attributes.alpha.needsUpdate = true;
    },
    clear() {
      life.fill(0);
      alpha.fill(0);
    },
  };
}
