import { REST_POSE, type PuppetPose } from './puppet-pose';

export const MS = 8000;
export const COUNT = 96;
export type Role = 0 | 1;
export type Pair = [PuppetPose, PuppetPose];
export type Track = PuppetPose[];
export type Tracks = [Track | null, Track | null];
export type Piece = { title: string; tracks: Tracks };
export const roles = ['Raja', 'Rani'] as const;
export const keys = Object.keys(REST_POSE) as (keyof PuppetPose)[];

export function sample(track: Track, ms: number) {
  const index = Math.max(0, Math.min(COUNT - 1, ms / MS * COUNT));
  const a = track[Math.floor(index)], b = track[Math.ceil(index)];
  const f = index % 1;
  const pose = { ...a };
  for (const k of keys) pose[k] += (b[k] - a[k]) * f;
  return pose;
}

// The two players answer each other one bar apart in the starter duet.
function part(role: Role): Track {
  return Array.from({length: COUNT}, (_, i) => {
    const t = i / COUNT * 2 * Math.PI;
    const direction = role ? -1 : 1;
    const call = (1 + Math.sin(t * 2) * direction) / 2;
    const sway = Math.sin(t * 4 + role * Math.PI / 2);
    const lift = call * (0.6 + 0.4 * Math.cos(8 * t));
    return { ...REST_POSE, x: (role ? 620 : 380) + 75 * direction * Math.sin(t),
      bob: 10 - 48 * lift, tilt: sway * 11, head: -12 * sway,
      lArm: 18 + 126 * lift, rArm: 18 + 111 * call, lFore: 34 * sway,
      rFore: -32 * sway, skirt: 24 * sway, bow: Math.pow(Math.cos(t), 18) * 0.66,
      flare: call, pullLeft: lift, pullRight: call, pullSkirt: call };
  });
}
export const starter: Piece = { title: 'Echoes of the Thar', tracks: [part(0), part(1)] };

// Only named numeric pose fields travel with the file. No video or landmark data.
export function serialize(piece: Piece) {
  return JSON.stringify({ format: 'kalaverse/1', title: piece.title, tracks:
    piece.tracks.map(track => track?.map(pose => keys.map(k => +pose[k].toFixed(3))) ?? null) });
}
export const maxBytes = 65000;
export function parsePiece(raw: string): Piece {
  const invalid = () => { throw new Error('Choose a valid KalaVerse duet file.'); };
  if (raw.length > maxBytes) return invalid();
  const doc = JSON.parse(raw);
  if (doc?.format !== 'kalaverse/1' || typeof doc.title !== 'string' || doc.title.length > 48 ||
    /[\x00-\x1f]/.test(doc.title) || !Array.isArray(doc.tracks) || doc.tracks.length !== 2) return invalid();
  const tracks = doc.tracks.map((rows: unknown, slot: number) => {
    if (rows === null) return null;
    if (!Array.isArray(rows) || rows.length !== COUNT) return invalid();
    return rows.map(row => {
      if (!Array.isArray(row) || row.length !== keys.length) return invalid();
      const pose = { ...REST_POSE };
      keys.forEach((key, i) => {
        const v = row[i];
        const limit = key === 'x' ? 900 : key === 'bob' ? 140 : keys.indexOf(key) >= 9 ? 1.01 : 200;
        if (!Number.isFinite(v) || Math.abs(v) > limit || (key === 'x' && Math.abs(v - (slot ? 620 : 380)) > 180)) invalid();
        pose[key] = v;
      });
      return pose;
    });
  }) as Tracks;
  return { title: doc.title, tracks };
}

export function capture(take: Track, pose: PuppetPose, ms: number) {
  const n = Math.min(COUNT, Math.floor(ms * COUNT / MS) + 1);
  while (take.length < n) take.push({ ...pose });
}

export function level(p: PuppetPose) {
  return Math.max(0, Math.min(1, (p.lArm + p.rArm) / 390 + (35 - p.bob) / 320 + p.bow / 9));
}

// Two pentatonic voices. Arm height chooses pitch and lateral movement sets dynamics.
export function phrase(tracks: Tracks) {
  return Array.from({length: 16}, (_, beat) => tracks.flatMap((track, role) => {
    if (!track) return [];
    const p = track[beat * 6];
    const note = 48 + 12 * role + [0, 2, 4, 7, 9, 12][Math.round(5 * level(p))];
    const velocity = Math.round(54 + Math.min(58, Math.abs(p.x - (role ? 620 : 380)) / 2));
    return [{note, velocity, role}];
  }));
}

// Standard MIDI file, format 0, 96 ticks/quarter, 120 bpm.
export function midi(tracks: Tracks) {
  const events = [0,255,81,3,7,161,32, 0,192,24, 0,193,12];
  for (const chord of phrase(tracks)) {
    if (chord.length === 0) throw Error('Empty duet');
    chord.forEach(({role,note,velocity}) => events.push(0,144+role,note,velocity));
    chord.forEach(({role,note},i) => events.push(i ? 0 : 96,128+role,note,0));
  }
  events.push(0,255,47,0);
  return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,events.length>>8,events.length&255,...events]);
}
