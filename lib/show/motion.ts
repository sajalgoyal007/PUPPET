import { ACTION_MS, type PuppetAction } from './bus';
import { REST_POSE, type PuppetPose } from './puppet-pose';
import type { Scene } from './story';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, w: number) => a + (b - a) * w;

// Idle choreography: layered sines with different periods so the two puppets
// never move in lockstep.
export function idlePose(t: number, home: number, phase: number, e: number): PuppetPose {
  return {
    ...REST_POSE,
    x: home + 12 * e * Math.sin(0.55 * t + phase),
    bob: 5 * e * Math.sin(1.7 * t + phase),
    tilt: 3 * e * Math.sin(0.9 * t + phase),
    head: 5 * e * Math.sin(1.1 * t + phase + 1),
    lArm: 18 + 14 * e * Math.sin(1.3 * t + phase),
    lFore: 12 + 18 * e * Math.sin(1.6 * t + phase + 0.5),
    rArm: 18 + 14 * e * Math.sin(1.25 * t + phase + 2),
    rFore: 12 + 18 * e * Math.sin(1.55 * t + phase + 2.5),
    skirt: 5 * e * Math.sin(1.9 * t + phase + 0.8),
    flare: 0.15 + 0.1 * e * Math.sin(1.4 * t + phase),
  };
}

// Layer a choreographed move over the base pose. p runs 0 → 1 over the action.
export function applyAction(base: PuppetPose, a: PuppetAction, p: number, t: number, slot: 0 | 1): PuppetPose {
  const arc = Math.sin(Math.PI * p); // 0 → 1 → 0
  const ease = clamp(Math.min(p, 1 - p) / 0.15, 0, 1); // quick in/out ramp
  const o = { ...base };
  switch (a.kind) {
    case 'bow': // hands pressed together at the chest, dip forward
      o.lArm = lerp(base.lArm, 20, ease);
      o.lFore = lerp(base.lFore, -130, ease);
      o.rArm = lerp(base.rArm, 20, ease);
      o.rFore = lerp(base.rFore, -130, ease);
      o.tilt = lerp(base.tilt, 0, ease);
      o.bow = lerp(base.bow, 1, arc);
      o.headDroop = lerp(base.headDroop, 1, arc);
      break;
    case 'wave': {
      // The outer arm (Raja's left, Rani's right) waves.
      const swing = 22 + 30 * Math.sin(14 * t);
      if (slot === 0) {
        o.lArm = lerp(base.lArm, 150, ease);
        o.lFore = lerp(base.lFore, swing, ease);
      } else {
        o.rArm = lerp(base.rArm, 150, ease);
        o.rFore = lerp(base.rFore, swing, ease);
      }
      break;
    }
    case 'jump':
      o.bob = base.bob - 60 * arc;
      o.lArm = lerp(base.lArm, 140, arc);
      o.rArm = lerp(base.rArm, 140, arc);
      o.skirt = base.skirt + 18 * Math.sin(p * Math.PI * 4);
      break;
    case 'nod':
      o.bob = base.bob + 8 * Math.abs(Math.sin(p * Math.PI * 3)) * (1 - p);
      o.head = base.head + 12 * Math.sin(p * Math.PI * 3) * (1 - p);
      break;
    case 'twirl':
      o.skirt = base.skirt + 32 * Math.sin(p * Math.PI * 6) * (1 - p * 0.6);
      o.tilt = base.tilt + 7 * Math.sin(p * Math.PI * 6) * (1 - p);
      o.lArm = lerp(base.lArm, 100, arc);
      o.rArm = lerp(base.rArm, 100, arc);
      o.flare = lerp(base.flare, 1, arc);
      break;
  }
  return o;
}

// Exponential approach toward the target so poses never snap.
export function approach(cur: PuppetPose, target: PuppetPose, k: number): PuppetPose {
  const out = { ...cur };
  (Object.keys(target) as (keyof PuppetPose)[]).forEach((key) => {
    out[key] = cur[key] + (target[key] - cur[key]) * k;
  });
  return out;
}

// The exporter advances in fixed steps even on devices slower than real time.
export function storyPose(scene: Scene, slot: 0 | 1, time: number, sceneTime: number, previous?: PuppetPose) {
  const kind = slot ? scene.rani : scene.raja;
  let pose = idlePose(time, slot ? 620 : 380, slot ? 1.7 : 0, 0.72);
  if (kind !== 'rest') {
    const p = sceneTime * 1000 / ACTION_MS[kind];
    if (p < 1) pose = applyAction(pose, {kind,slot,start:0},p,time,slot);
  }
  return previous ? approach(previous,pose,0.5) : pose;
}
