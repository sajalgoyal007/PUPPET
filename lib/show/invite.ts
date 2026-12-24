import { COUNT, keys, parsePiece, serialize, starter, type Piece, type Role, type Track, type Tracks } from './duet';
import { REST_POSE } from './puppet-pose';

export const invitePrefix = '#duet=';
const examples: Record<string, Tracks> = {
  raja: [starter.tracks[0], null],
  rani: [null, starter.tracks[1]],
  thar: starter.tracks,
};
const invalid = () => { throw Error('This duet link is incomplete or unsupported.'); };

// v1 samples every third pose (including every beat) plus the final pose.
// Constant channels are stored once. A slot can reference the built-in choreography.
const frames = Array.from({ length: 33 }, (_, i) => Math.min(i * 3, COUNT - 1));
const base = (k: number, role: number) => k === 0 ? (role ? 620 : 380) : 0;
const range = (k: number) => k === 0 ? 180 : k === 1 ? 140 : k < 9 ? 200 : 1.01;

function pack(track: Track | null, role: Role, bytes: number[]) {
  if (!track) return bytes.push(0);
  if (track === starter.tracks[role] || track.every((p, i) =>
    keys.every(k => p[k] === +starter.tracks[role]![i][k].toFixed(3)))) return bytes.push(1);
  bytes.push(2);
  const offset = bytes.length;
  bytes.push(0, 0, 0);
  keys.forEach((k, i) => {
    const column = frames.map(n => 127 + Math.round(127 * (track[n][k] - base(i, role)) / range(i)));
    if (column.every(n => n === column[0])) bytes.push(column[0]);
    else {
      bytes[offset + (i >> 3)] |= 1 << (i % 8);
      bytes.push(...column);
    }
  });
}

// Detect accidental edits or truncated links. This is not an authentication tag.
function checksum(bytes: number[]) {
  return bytes.reduce((sum, n) => (sum * 31 + n) & 65535, 1);
}

export function makeInvite(piece: Piece) {
  const safe = parsePiece(serialize(piece));
  if (!safe.tracks.some(Boolean)) return invalid();
  const title = new TextEncoder().encode(safe.title);
  const bytes = [title.length, ...title];
  pack(safe.tracks[0], 0, bytes);
  pack(safe.tracks[1], 1, bytes);
  if (safe.title === starter.title && bytes.length === title.length + 3) {
    return invitePrefix + (!safe.tracks[0] ? 'rani' : !safe.tracks[1] ? 'raja' : 'thar');
  }
  const check = checksum(bytes);
  bytes.push(check >> 8, check & 255);
  return invitePrefix + '1.' + btoa(String.fromCharCode(...bytes))
    .replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}

export function openInvite(hash: string): Piece {
  if (!hash.startsWith(invitePrefix) || hash.length > 1800) return invalid();
  const token = hash.slice(invitePrefix.length);
  if (Object.hasOwn(examples, token)) return { title: starter.title, tracks: [...examples[token]] };
  if (!/^1\.[\w-]+$/.test(token)) return invalid();
  const str = atob(token.slice(2).replaceAll('-','+').replaceAll('_','/'));
  if (btoa(str).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '') !== token.slice(2)) return invalid();
  const bytes = Array.from(str, c => c.charCodeAt(0));
  const check = bytes.splice(-2);
  if (checksum(bytes) !== check[0] * 256 + check[1]) return invalid();
  let cursor = 0;
  const read = () => bytes[cursor++] ?? invalid();
  const length = read();
  const title = new TextDecoder('utf-8', { fatal: true })
    .decode(Uint8Array.from(bytes.slice(cursor, cursor + length)));
  cursor += length;
  function unpack(role: Role) {
    const tag = read();
    if (tag === 0) return null;
    if (tag === 1) return starter.tracks[role];
    if (tag !== 2) return invalid();
    const mask = read() | (read() << 8) | (read() << 16);
    if (mask >> keys.length) return invalid();
    const track = Array.from({length: COUNT}, () => ({ ...REST_POSE }));
    keys.forEach((key, k) => {
      const varying = mask & (1 << k);
      const value = () => base(k, role) + (read() - 127) / 127 * range(k);
      const first = value();
      let previous = first;
      track[0][key] = first;
      for (let f = 1; f < frames.length; f++) {
        const next = varying ? value() : first;
        const a = frames[f-1], b = frames[f];
        for (let n = a+1; n <= b; n++) track[n][key] = previous + (next-previous) * (n-a)/(b-a);
        previous = next;
      }
    });
    return track;
  }
  const tracks: Tracks = [unpack(0), unpack(1)];
  if (!tracks.some(Boolean) || cursor !== bytes.length) return invalid();
  return parsePiece(serialize({ title, tracks }));
}
