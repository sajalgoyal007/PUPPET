import type { PuppetActionKind } from './bus';
import { hindiClip, narration } from './narration';

export const skies = ['Kites', 'Sunset', 'Moonlight'] as const;
export const speakers = ['Narrator', 'Raja', 'Rani'] as const;
export const moves = ['rest', 'wave', 'nod', 'bow', 'jump', 'twirl'] as const;
export type Sky = typeof skies[number];
export type Scene = {
  speaker: typeof speakers[number];
  line: string;
  sky: Sky;
  seconds: number;
  raja: PuppetActionKind | 'rest';
  rani: PuppetActionKind | 'rest';
};
export type Story = {title: string; scenes: Scene[]};
export const maxScenes = 8;
export const maxStoryBytes = 12000;
export const blank: Scene = {speaker:'Narrator', line:'', sky:'Sunset', seconds:6, raja:'rest', rani:'rest'};

const kite: Story = {
  title: 'पतंग और चाँद',
  scenes: [
    {speaker:'Rani', line:'राजा, मेरी लाल पतंग किले से भी ऊपर चली गई!', sky:'Kites', seconds:5, raja:'nod', rani:'wave'},
    {speaker:'Raja', line:'ज़रा डोर ढीली छोड़ो। देखो, हवा इसे कहाँ ले जाती है।', sky:'Kites', seconds:6, raja:'wave', rani:'nod'},
    {speaker:'Narrator', line:'सूरज ढला। रानी ने डोर खींची तो आसमान में कुछ चमका।', sky:'Sunset', seconds:6, raja:'bow', rani:'jump'},
    {speaker:'Rani', line:'अरे वाह! पतंग तो चाँद को साथ ले आई!', sky:'Moonlight', seconds:5, raja:'jump', rani:'twirl'},
  ],
};
export const templates: Record<'kite'|'english'|'jewel'|'blank',Story> = {
  kite,
  english: {title:'The kite and the moon', scenes:kite.scenes.map((scene,i) => ({...scene, line:[
    'Raja, my red kite is flying higher than the fort!',
    'Give it a little more string. Let’s see where the wind takes it.',
    'The sun set. When Rani tugged the string, something sparkled overhead.',
    'Look! My kite brought the moon home!',
  ][i]}))},
  jewel:{title:'रानी का खोया नीलम', scenes:narration.jewel.map(({hi},i) => ({
    ...blank, line:hi, seconds:7, sky:i>2 ? 'Moonlight' : 'Sunset',
    raja: (['nod','wave','jump','bow','wave'] as const)[i],
    rani: (['bow','nod','jump','twirl','bow'] as const)[i],
  }))},
  blank:{title:'', scenes:[blank]},
};

export function recordedLine(line: string) {
  const kiteIndex = kite.scenes.findIndex(scene => scene.line === line.trim());
  if (kiteIndex >= 0) return '/hi/kite-' + (kiteIndex+1) + '.mp3';
  for (const id of ['jewel','ghoomar','greeting'] as const) {
    const i = narration[id].findIndex(pair => pair.hi === line.trim());
    if (i >= 0) return hindiClip(id,i,null);
  }
  return null;
}

function invalid(): never { throw Error('Invalid story'); }
function clean(value: unknown, max: number) {
  if (typeof value !== 'string' || value.length > max || /[\x00-\x09\x0b-\x1f]/.test(value)) invalid();
  return value;
}
export function saveStory(story: Story) {
  return JSON.stringify({format:'kalaverse/story/1', title:story.title, scenes:story.scenes});
}
export function parseStory(raw: string): Story {
  if (raw.length > maxStoryBytes) invalid();
  const doc = JSON.parse(raw);
  if (doc?.format !== 'kalaverse/story/1' || !Array.isArray(doc.scenes) ||
    !doc.scenes.length || doc.scenes.length > maxScenes) invalid();
  const scenes = doc.scenes.map((scene: Scene) => {
    if (!scene || !speakers.includes(scene.speaker) || !skies.includes(scene.sky) ||
        !moves.includes(scene.raja) || !moves.includes(scene.rani) ||
        !Number.isInteger(scene.seconds) || scene.seconds < 2 || scene.seconds > 12) invalid();
    const {speaker,sky,seconds,raja,rani} = scene;
    return {speaker,sky,seconds,raja,rani,line:clean(scene.line,120)};
  });
  return {title:clean(doc.title,56),scenes};
}

export function storyHash(story: Story) {
  const safe = parseStory(saveStory(story));
  for (const id of ['kite','jewel'] as const) {
    if (saveStory(safe) === saveStory(parseStory(saveStory(templates[id])))) return '#story='+id;
  }
  const bytes = new TextEncoder().encode(saveStory(safe));
  const token = btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  return '#story=' + token;
}
export function readStoryHash(hash: string) {
  if (hash === '#story=kite') return templates.kite;
  if (hash === '#story=jewel') return templates.jewel;
  if (hash.length > 8000 || !/^#story=[\w-]+$/.test(hash)) invalid();
  const raw = atob(hash.slice(7).replaceAll('-','+').replaceAll('_','/'));
  return parseStory(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
}

export function sceneAt(scenes: Scene[], elapsed: number) {
  let start = 0;
  for (let i=0; i<scenes.length; i++) {
    const end = start + scenes[i].seconds * 1000;
    if (elapsed < end) return { index:i, start, end };
    start = end;
  }
  return null;
}
