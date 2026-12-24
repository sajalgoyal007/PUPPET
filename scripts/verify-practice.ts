import { recordedLine, templates } from '../lib/show/story';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { LESSON_STEPS } from '../lib/show/lesson';
import { PERFORMANCES } from '../lib/show/performances';
import { hindiSteps, narration, voicesFor, hindiTitles, hindiClip } from '../lib/show/narration';

assert.equal(hindiSteps.length, LESSON_STEPS.length);
for (const show of PERFORMANCES) {
  const lines = narration[show.id];
  assert.equal(lines.length, show.beats.length);
  assert.equal(show.beats[0].t, 0);
  show.beats.forEach(({ t }, i) => {
    assert(t < show.duration && (!i || t > show.beats[i-1].t));
    assert(lines[i].en.trim() && /[\u0900-\u097f]/.test(lines[i].hi));
  });
}
console.log('All performance cues and lesson steps have captions.');

const browserVoices = [
  { voiceURI: 'online', lang: 'hi-IN', localService: false },
  { voiceURI: 'other', lang: 'hi', localService: true },
  { voiceURI: 'india', lang: 'hi_IN', localService: true },
  { voiceURI: 'english', lang: 'en-US', localService: true },
];
assert.deepEqual(voicesFor(browserVoices, 'hi').map(v => v.voiceURI), ['india', 'other', 'online']);
assert.deepEqual(voicesFor(browserVoices, 'en').map(v => v.voiceURI), ['english']);
assert.deepEqual(voicesFor([], 'hi'), []);
assert(hindiSteps.every(step => /[\u0900-\u097f]/.test(step)));
for (const show of PERFORMANCES) assert(hindiTitles[show.id]);
console.log('Hindi voice locale, device priority and caption fallback checks passed.');

const clips = [
  ...templates.kite.scenes.map(scene => recordedLine(scene.line)!),
  hindiClip(null, 0, null),
  ...hindiSteps.map((_, step) => hindiClip(null, 0, step)),
  ...PERFORMANCES.flatMap(show => show.beats.map((_, beat) => hindiClip(show.id, beat, null))),
];
assert.deepEqual(clips.sort(), readdirSync('public/hi').map(file => '/hi/' + file).sort());
for (const clip of clips) {
  const data = readFileSync('public' + clip);
  assert(data.length > 1000 && data.toString('ascii', 0, 3) === 'ID3', 'Missing or invalid MP3 ' + clip);
}
console.log(clips.length, 'Hindi audio cues matched to scripts.');
