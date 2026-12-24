import assert from 'node:assert/strict';
import { blank, maxScenes, moves, sceneAt, templates } from '../lib/show/story';
import { storyPose } from '../lib/show/motion';
import { fps, planVideo, sizes, wrapText } from '../lib/video/plan';

assert.deepEqual(sizes.portrait,{width:720,height:1280});
assert.deepEqual(sizes.landscape,{width:1280,height:720});
assert.equal(fps,24);

const plan = planVideo(templates.kite);
assert.deepEqual(plan.cues.map(c => c.start),[0,5,11,17]);
assert.equal(plan.frames,528);
assert.equal(plan.recorded,4);
assert.equal(plan.custom,0);
for (let i=0; i<plan.frames; i++) {
  const cue=plan.cues[sceneAt(templates.kite.scenes,i*1000/fps)!.index];
  assert(i>=cue.start*fps && i<(cue.start+cue.scene.seconds)*fps);
}
assert.equal(planVideo(templates.jewel).recorded,5);
assert.equal(planVideo(templates.english).recorded,0);
assert.equal(planVideo(templates.blank).custom,0);
const mixed=planVideo({title:'', scenes:[blank, {...blank,line:'Look up!'},templates.kite.scenes[0]]});
assert.equal(mixed.custom,1);
assert.equal(mixed.recorded,1);
assert.deepEqual(mixed.cues.map(c => c.clip),[null,null,'/hi/kite-1.mp3']);
assert.equal(mixed.cues[2].start,12);
assert.equal(planVideo({title:'',scenes:Array(maxScenes).fill({...blank,seconds:12})}).frames,96*fps);

assert.deepEqual(wrapText('  Look   up!  ',8,s=>s.length),['Look up!']);
assert.deepEqual(wrapText('Here comes the moon',10,s=>s.length),['Here comes','the moon']);
assert.deepEqual(wrapText('कि🌙कि',2,s=>s.length),['कि','🌙','कि']);
assert.deepEqual(wrapText('   ',1,s=>s.length),[]);
for (const move of moves) {
  for (const slot of [0,1] as const) {
    const scene={...blank,raja:move,rani:move};
    const pose=storyPose(scene,slot,2.25,0.25);
    assert.deepEqual(pose,storyPose(scene,slot,2.25,0.25));
    assert(Object.values(storyPose(scene,slot,2.5,0.5,pose)).every(Number.isFinite));
    if (move!=='rest') assert.notDeepEqual(pose,storyPose(blank,slot,2.25,0.25));
    assert.deepEqual(storyPose(scene,slot,8,6),storyPose(blank,slot,8,6));
  }
}
console.log('Video timeline, layouts, narration, captions and puppet motion verified.');
