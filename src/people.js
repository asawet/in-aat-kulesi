// İskeletli mahalleli: Quaternius Universal Base Characters + Universal Animation Library (CC0).
// Model ve klipler assets.js'te yüklenir; burada kopyalanır ve oynatılır.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assets } from './assets.js';

export const CLIP = {
  idle: 'Idle_Loop',
  talk: 'Idle_Talking_Loop',
  walk: 'Walk_Loop',
  sit: 'Sitting_Idle_Loop',
  sitTalk: 'Sitting_Talking_Loop',
  dance: 'Dance_Loop',
  shock: 'Hit_Chest',
  crouch: 'Crouch_Idle_Loop',
  jump: 'Jump_Loop',
  interact: 'Interact',
};

export function peopleReady() {
  return !!(assets.chars.dayi && assets.chars.teyze && assets.chars.genc && assets.clips.length);
}

/**
 * Bir mahalleli kopyası. Döner: { root, head, mixer, play(name, fade, once), update(dt) }.
 * root'un orijini ayak tabanında, yüz +Z'ye bakar.
 */
export function makePerson(type, { shadow = true } = {}) {
  const src = assets.chars[type];
  const root = skeletonClone(src);
  let head = null;
  root.traverse((o) => {
    if (o.isSkinnedMesh || o.isMesh) {
      o.castShadow = shadow;
      o.receiveShadow = false;
      o.frustumCulled = false; // iskelet pozu bind sınırlarını aşabiliyor (dans, eğilme)
    }
    if (o.isBone && o.name === 'Head') head = o;
  });
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of assets.clips) actions[clip.name] = mixer.clipAction(clip);
  let current = null;
  let onDone = null;
  mixer.addEventListener('finished', (e) => {
    if (e.action === current && onDone) {
      const f = onDone;
      onDone = null;
      f();
    }
  });
  const person = {
    root,
    head,
    mixer,
    type,
    get clip() {
      return current ? current.getClip().name : null;
    },
    /** name: CLIP değeri. once: tek sefer oynat, bitince then() çağrılır. */
    play(name, fade = 0.25, once = false, then = null) {
      const a = actions[name];
      if (!a) return;
      if (current === a && !once) return;
      a.reset();
      a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      a.clampWhenFinished = once;
      a.enabled = true;
      a.setEffectiveWeight(1);
      if (current && current !== a) a.crossFadeFrom(current, fade, false);
      a.play();
      current = a;
      onDone = once ? then : null;
    },
    /** Döngüyü rastgele bir anından başlat: kalabalık aynı anda kıpırdamasın. */
    desync() {
      if (current) current.time = Math.random() * current.getClip().duration;
    },
    update(dt) {
      mixer.update(dt);
    },
  };
  return person;
}
