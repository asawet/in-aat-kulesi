// Eskime katmanı: pencere altlarından inen yağmur akıntısı, zemin kiri, geniş ölçekli leke ve hafif solma.
// Referans videodaki prefabrik beton gerçekçiliğinin ana kaynağı bu "yaşanmışlık"tır.
// Herhangi bir MeshStandardMaterial'a onBeforeCompile ile eklenir (dünya ya da nesne koordinatında).

export const NOISE_GLSL = /* glsl */ `
float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(wh(i),wh(i+vec2(1,0)),f.x), mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x), f.y); }
float wfbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*wn(p); p*=2.03; a*=0.5; } return v; }
`;

/**
 * GLSL gövdesi: `wp` (vec3, metre) ve `wStrength` (float) tanımlıyken diffuseColor'ı eskitir.
 * storey: kat yüksekliği (pencere denizliği periyodu için).
 */
export function weatherChunk(storey = 3.0) {
  return /* glsl */ `
  {
    vec2 fp = vec2(wp.x + wp.z, wp.y);
    // 1) Denizlik altından inen akıntılar: her kat periyodunda üstte güçlü, aşağı doğru incelir
    float ph = fract(fp.y / ${storey.toFixed(2)} + 0.62);
    float drip = pow(ph, 2.2);
    float cols = wfbm(vec2(fp.x * 2.3, floor(fp.y / ${storey.toFixed(2)}) * 7.1));
    float lines = smoothstep(0.52, 0.78, wfbm(vec2(fp.x * 6.5, fp.y * 0.22)));
    float streak = lines * drip * smoothstep(0.35, 0.7, cols);
    // 2) Zemin kiri ve sıçrama (ilk 1.6 m)
    float base = 1.0 - smoothstep(0.0, 1.6, wp.y);
    // 3) Geniş ölçekli leke / güneş solması
    float blot = wfbm(fp * 0.18 + 3.7);
    float fade = smoothstep(0.35, 0.75, wfbm(fp * 0.07 + 11.0));
    vec3 c = diffuseColor.rgb;
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, vec3(lum), 0.12 + fade * 0.12 * wStrength);       // solma
    c *= 1.0 - wStrength * (streak * 0.32 + base * 0.22 + (blot - 0.5) * 0.16);
    c = mix(c, c * vec3(0.93, 0.9, 0.84), wStrength * smoothstep(0.55, 0.8, blot)); // sarımsı kir
    diffuseColor.rgb = c;
  }`;
}

/** Var olan bir MeshStandardMaterial'a dünya koordinatlı eskime ekler (mahalle binaları için). */
export function addWorldWeathering(mat, strength = 1, storey = 3.0, key = 'weather-w') {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    if (prev) prev(shader, r);
    shader.uniforms.wStrength = { value: strength };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos;\nuniform float wStrength;\n${NOISE_GLSL}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n{ vec3 wp = vWPos; float _u = 0.0; ${weatherChunk(storey)} }`);
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}
