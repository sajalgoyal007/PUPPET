import assert from 'node:assert/strict';
import { blank, templates, parseStory, saveStory, sceneAt, recordedLine, storyHash, readStoryHash } from '../lib/show/story';

for (const story of Object.values(templates)) {
  assert.deepEqual(parseStory(saveStory(story)),story);
  assert.deepEqual(readStoryHash(storyHash(story)),story);
  let t=0;
  story.scenes.forEach((s,index)=>{
    assert.deepEqual(sceneAt(story.scenes,t),{index,start:t,end:t+s.seconds*1000});
    t+=s.seconds*1000;
    assert.equal(sceneAt(story.scenes,t-1)?.index,index);
  });
  assert.equal(sceneAt(story.scenes,t), null);
}
assert.equal(recordedLine(templates.jewel.scenes[2].line),'/hi/jewel-3.mp3');
assert.equal(recordedLine(templates.kite.scenes[0].line),'/hi/kite-1.mp3');
assert.equal(recordedLine('A new line'),null);
const max = {title:'🌙'.repeat(28),scenes:Array(8).fill({...blank,line:'प'.repeat(120)})};
assert.deepEqual(readStoryHash(storyHash(max)),max);
for (const scenes of [[],[null],Array(9).fill(blank), ...[{line:55},{line:'a'.repeat(121)},
    {sky:'unused'},{raja:'__proto__'},{speaker:'toString'},{seconds:0},{seconds:2.1},{seconds:13}].map(s=>[{...blank,...s}])]) {
  assert.throws(()=>parseStory(JSON.stringify({format:'kalaverse/story/1',title:'Test',scenes})));
}
for (const hash of ['#create','#story=','https://example.org','#story=!!','#story=123','#story='+'x'.repeat(8001)]) {
  assert.throws(()=>readStoryHash(hash));
}
assert.throws(()=>parseStory('{"format":"kalaverse/1"}'));
console.log('Story templates, timeline boundaries, Unicode links, recorded lines and invalid data passed.');
