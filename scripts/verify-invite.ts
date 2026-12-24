import assert from 'node:assert/strict';
import { COUNT, keys, parsePiece, serialize, starter, type Piece, type Tracks } from '../lib/show/duet';
import { makeInvite, openInvite } from '../lib/show/invite';

const [raja,rani] = starter.tracks;
for (const [slug, tracks] of Object.entries({thar: starter.tracks, raja: [raja,null], rani: [null,rani]})) {
  const piece = {title:starter.title, tracks:tracks as Tracks};
  assert.equal(makeInvite(piece), '#duet=' + slug);
  assert.deepEqual(openInvite(makeInvite(piece)), piece);
}
for (const invalid of ['#duet=','raja','#duet=constructor','#duet=__proto__','#duet=1.!',
  '#duet=1.ABCD','#duet=2.ABCD','#duet=1.'+'a'.repeat(1900)]) {
  assert.throws(() => openInvite(invalid));
}
assert.throws(() => makeInvite({title:'Empty',tracks:[null,null]}));
const solo: Piece = {title:'थार की शाम 🪷',tracks:[null,rani]};
assert.deepEqual(openInvite(makeInvite(solo)), parsePiece(serialize(solo)));
const custom: Piece = {
  title:'क'.repeat(48),
  tracks:starter.tracks.map((track,role) => track!.map((p,n) => {
    const row = {...p};
    for (const [k,key] of keys.entries()) {
      row[key] = k===0 ? (role ? 620 : 380) + 150*Math.sin(n)
        : k<9 ? 80*Math.cos(n+k) : n/COUNT;
    }
    return row;
  })) as Tracks,
};
const link = makeInvite(custom);
assert(link.length < 1800 && !link.includes('?'));
assert.throws(() => openInvite(link.slice(0,-4)));
assert.throws(() => openInvite(link.slice(0,10)+(link[10]==='A'?'B':'A')+link.slice(11)));
const recovered = openInvite(link);
assert.equal(recovered.title, custom.title);
assert.deepEqual(parsePiece(serialize(recovered)), recovered);
for (let i=0; i<2; i++) {
  assert.equal(recovered.tracks[i]?.length, COUNT);
  for (let n=0; n<COUNT; n++) {
    if (n%3 && n!==COUNT-1) continue;
    for (const [k,key] of keys.entries()) {
      assert(Math.abs(recovered.tracks[i]![n][key]-custom.tracks[i]![n][key]) < (k<9 ? 0.8 : 0.005));
    }
  }
}
assert.equal(makeInvite(recovered),link);
console.log('Solo, duet, Unicode, compact poses and invalid invite checks passed. Largest test hash:',link.length);
