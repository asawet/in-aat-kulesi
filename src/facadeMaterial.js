// Sıva cephe malzemesi: pastel boya + dökük sıva altından tuğla + kir lekeleri.
// MeshStandardMaterial'ı onBeforeCompile ile genişletir; tüm katlar aynı programı paylaşır.
import * as THREE from 'three';
import { NOISE_GLSL, weatherChunk } from './weathering.js';

const NOISE = /* glsl */ `
float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(fh(i),fh(i+vec2(1,0)),f.x), mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*fn(p); p*=2.03; a*=0.5; } return v; }
`;

/**
 * color: pastel boya rengi, damage: 0..1 (dökük sıva miktarı), seed: kat başına farklılık.
 */
export function createFacadeMaterial({ map, brickMap, color, damage = 0.4, seed = 0 }) {
  const mat = new THREE.MeshStandardMaterial({ map, color, roughness: 0.92, metalness: 0 });
  mat.userData.uniforms = {
    brickMap: { value: brickMap },
    damage: { value: damage },
    seed: { value: seed },
    wStrength: { value: 0.75 + damage * 0.6 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, mat.userData.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vObjPos;\nuniform sampler2D brickMap;\nuniform float damage;\nuniform float seed;\nuniform float wStrength;\n${NOISE}\n${NOISE_GLSL}`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          // Cephe düzlemi koordinatı: x+z yatay, y dikey
          vec2 fp = vec2(vObjPos.x + vObjPos.z, vObjPos.y);
          float n = fbm(fp * 0.85 + seed * 17.3);
          float th = 1.0 - damage * 0.42;
          float mask = smoothstep(th, th + 0.035, n);
          #ifdef USE_MAP
            vec3 brick = texture2D(brickMap, vMapUv * 2.6).rgb;
          #else
            vec3 brick = vec3(0.55, 0.28, 0.18);
          #endif
          float rim = smoothstep(th - 0.05, th, n) - mask;
          diffuseColor.rgb = mix(diffuseColor.rgb, brick, mask);
          diffuseColor.rgb *= 1.0 - rim * 0.35;
        }
        { vec3 wp = vObjPos + vec3(seed * 13.7, 1.2, 0.0); ${weatherChunk(3.0)} }
        // Kat derzi: alt ve üst kenarda koyu birleşim gölgesi + kir birikimi
        diffuseColor.rgb *= 1.0 - (1.0 - smoothstep(0.0, 0.25, vObjPos.y)) * 0.45;
        diffuseColor.rgb *= 1.0 - smoothstep(2.82, 3.0, vObjPos.y) * 0.3;`
      );
  };
  mat.customProgramCacheKey = () => 'facade-v3';
  return mat;
}
