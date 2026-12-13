// Son işleme: ortam gölgelemesi (N8AO, ISC), bloom, ACES, renk, vinyet, SMAA (postprocessing, Zlib).
// Referans videodaki "fotoğraf" hissinin çoğu temas gölgesi ve renk düzeninden gelir.
import * as THREE from 'three';
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  ToneMappingEffect,
  ToneMappingMode,
  HueSaturationEffect,
  BrightnessContrastEffect,
  VignetteEffect,
  SMAAEffect,
} from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

export function createPost(renderer, scene, camera, { quality = 'high' } = {}) {
  // Ton eşleme artık son işlemde yapılır
  renderer.toneMapping = THREE.NoToneMapping;
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
  composer.addPass(new RenderPass(scene, camera));

  const ao = new N8AOPostPass(scene, camera, 1, 1);
  ao.configuration.aoRadius = 2.2;
  ao.configuration.distanceFalloff = 1.2;
  ao.configuration.intensity = 2.4;
  ao.configuration.aoSamples = 12;
  ao.configuration.denoiseSamples = 6;
  ao.configuration.halfRes = true;
  ao.configuration.gammaCorrection = false;
  ao.configuration.color = new THREE.Color(0x1a1410);
  composer.addPass(ao);

  const bloom = new BloomEffect({ intensity: 0.35, luminanceThreshold: 0.82, luminanceSmoothing: 0.2, mipmapBlur: true });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
  const grade = new HueSaturationEffect({ saturation: 0.1 });
  const contrast = new BrightnessContrastEffect({ contrast: 0.06 });
  const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.38 });
  composer.addPass(new EffectPass(camera, bloom, tone, grade, contrast, vignette));
  composer.addPass(new EffectPass(camera, new SMAAEffect()));

  let enabled = quality !== 'low';
  renderer.info.autoReset = false; // çok geçişli karede çizim çağrıları toplansın
  return {
    render(dt) {
      renderer.info.reset();
      if (enabled) composer.render(dt);
      else renderer.render(scene, camera);
    },
    setSize(w, h) {
      composer.setSize(w, h, false);
    },
    set enabled(v) {
      enabled = v;
      renderer.toneMapping = v ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    },
    get enabled() {
      return enabled;
    },
    ao,
  };
}
