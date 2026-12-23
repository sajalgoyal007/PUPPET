import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { capture, COUNT, MS, keys, maxBytes, midi, parsePiece, phrase, sample, serialize, starter, type Track, type Tracks } from '../lib/show/duet';
import { printSVG } from '../lib/show/print';
import { REST_POSE } from '../lib/show/puppet-pose';

const solo = parsePiece(readFileSync('public/raja-solo.json', 'utf8'));
assert.equal(solo.tracks[1], null);
assert.deepEqual(solo.tracks[0], parsePiece(serialize(starter)).tracks[0]);
const source = serialize(starter);
assert(Buffer.byteLength(source) < maxBytes);
assert.equal(serialize(parsePiece(source)), source);
assert(!source.includes('hands'));
const take: Track = [];
for (let t = 0; t <= MS; t+=40) capture(take,{...REST_POSE,x:380+t/100},t);
assert.equal(take.length,COUNT);
assert.equal(sample(take,0).x,380);
assert.equal(sample(take,MS).x,take.at(-1)?.x);
assert.equal(sample(take,MS / COUNT / 2).x,(take[0].x+take[1].x)/2);
const tracks: Tracks = [take,starter.tracks[1]];
const file = serialize({title:'खम्मा घणी',tracks});
assert.equal(parsePiece(file).title,'खम्मा घणी');
assert.deepEqual(parsePiece(file).tracks[1],parsePiece(source).tracks[1]);
assert.deepEqual(parsePiece(serialize({title:'Solo',tracks:[take,null]})).tracks[1],null);
assert.equal(phrase(tracks).length,16);
assert(phrase(tracks).every(chord => chord.length === 2 && chord.every(n=>n.velocity<128 && n.note<128)));
assert.notDeepEqual(phrase(tracks),phrase(starter.tracks));
for (const t of [tracks,[take,null] as Tracks]) {
  const bytes = Buffer.from(midi(t));
  assert.equal(bytes.toString('ascii',0,4),'MThd');
  assert.equal(bytes.toString('ascii',14,18),'MTrk');
  assert.equal(bytes.readUInt32BE(18),bytes.length-22);
  assert.deepEqual(Array.from(bytes.subarray(-4)),[0,255,47,0]);
}
const svg = printSVG(tracks,'<script>bad</script> & "Rani"');
assert(svg.includes('&lt;script&gt;') && !svg.includes('<script>') && !svg.includes('NaN'));
assert.notEqual(printSVG(tracks,'A'), printSVG(starter.tracks,'A'));
for(const bad of ['{}','null','nope',source.replace('kalaverse/1','kalaverse/2'), 'x'.repeat(maxBytes+1)]) {
  assert.throws(()=>parsePiece(bad));
}
for (const value of [null,1e12,'<img>',{},true]) {
  const o=JSON.parse(source);
  o.tracks[0][0][keys.indexOf('x')]=value;
  assert.throws(()=>parsePiece(JSON.stringify(o)));
}
const o = JSON.parse(source);
o.tracks[0].pop();
assert.throws(()=>parsePiece(JSON.stringify(o)));
console.log('Duet sampling, partner preservation, music, artwork and file validation passed.');
