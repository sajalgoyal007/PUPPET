import { recordedLine, type Story } from '../show/story';

export const fps = 24;
export const sizes = {
  landscape: { width: 1280, height: 720 },
  portrait: { width: 720, height: 1280 },
};
export type Layout = keyof typeof sizes;

export function planVideo(story: Story) {
  let seconds = 0;
  const cues = story.scenes.map(scene => {
    const start = seconds;
    seconds += scene.seconds;
    return {scene,start,clip:recordedLine(scene.line)};
  });
  return {
    seconds, frames:seconds*fps, cues,
    recorded:cues.filter(c=>c.clip).length,
    custom:cues.filter(c=>!c.clip && c.scene.line.trim()).length,
  };
}
export type Plan = ReturnType<typeof planVideo>;

// Never split a Devanagari conjunct or emoji just to make a long word fit.
export function wrapText(text:string, maxWidth:number, measure:(s:string)=>number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    const joined = line ? line+' '+word : word;
    if (measure(joined) <= maxWidth) { line = joined; continue; }
    if (line) lines.push(line);
    line = '';
    if (measure(word) <= maxWidth) { line=word; continue; }
    const clusters = new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word);
    for (const {segment} of Array.from(clusters)) {
      if (line && measure(line+segment) > maxWidth) { lines.push(line); line=''; }
      line += segment;
    }
  }
  if (line) lines.push(line);
  return lines;
}
