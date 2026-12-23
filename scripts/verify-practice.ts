import assert from 'node:assert/strict';
import { LESSON_STEPS } from '../lib/show/lesson';
import { PERFORMANCES } from '../lib/show/performances';
import { hindiSteps, narration } from '../lib/show/narration';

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
