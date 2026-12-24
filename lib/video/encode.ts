import { registerAacEncoder } from '@mediabunny/aac-encoder';
import { AudioBufferSource, BufferTarget, CanvasSource, Mp4OutputFormat, Output,
  WebMOutputFormat, canEncodeAudio, canEncodeVideo } from 'mediabunny';
import { fps, sizes, planVideo, type Layout, type Plan } from './plan';
import type { Story } from '../show/story';
import { createPainter } from './paint';

const sampleRate = 48000;
const audioOptions = {sampleRate, numberOfChannels:1, bitrate:96000};
const bitrate = 3_200_000;

async function chooseCodecs(layout:Layout, sound:boolean) {
  const video = {...sizes[layout], bitrate};
  if (await canEncodeVideo('avc',video)) {
    if (sound && !await canEncodeAudio('aac',audioOptions)) {
      try {
        registerAacEncoder();
      } catch { /* Try the native WebM encoders below. */ }
    }
    if (!sound || await canEncodeAudio('aac',audioOptions)) {
      return {format:new Mp4OutputFormat({fastStart:'in-memory'}),video:'avc',audio:'aac',ext:'mp4'} as const;
    }
  }
  if (await canEncodeVideo('vp8',video) && (!sound || await canEncodeAudio('opus',audioOptions))) {
    return {format:new WebMOutputFormat(),video:'vp8',audio:'opus',ext:'webm'} as const;
  }
  throw Error('No compatible video encoder here. Try a recent desktop Chrome or Edge browser.');
}

async function narration(plan:Plan,signal:AbortSignal) {
  const decoder = new OfflineAudioContext(1,1,sampleRate);
  const buffer = new AudioBuffer({numberOfChannels:1,sampleRate,length:plan.seconds*sampleRate});
  const samples = buffer.getChannelData(0);
  const cache = new Map<string, AudioBuffer>();
  for (const {clip,start,scene} of plan.cues) {
    if (!clip) continue;
    signal.throwIfAborted();
    if (!cache.has(clip)) {
      try {
        const response = await fetch(clip,{signal});
        if (!response.ok) throw Error();
        cache.set(clip, await decoder.decodeAudioData(await response.arrayBuffer()));
      } catch {
        signal.throwIfAborted();
        throw Error('Hindi audio could not load. Check your connection or export with narration off.');
      }
    }
    const data = cache.get(clip)!.getChannelData(0);
    const offset = start * sampleRate;
    const length = Math.min(data.length,scene.seconds*sampleRate);
    samples.set(data.subarray(0,length),offset);
    // A shortened scene should finish cleanly without spilling into the next line.
    if (length < data.length) for (let i=0;i<960;i++) samples[offset+length-1-i] *= i/960;
  }
  return buffer;
}

export async function exportMovie(story:Story, layout:Layout, includeVoice:boolean, signal:AbortSignal,
  progress:(percent:number)=>void) {
  const plan = planVideo(story);
  const sound = includeVoice && plan.recorded>0;
  const codecs = await chooseCodecs(layout,sound);
  signal.throwIfAborted();
  const speech = sound ? await narration(plan,signal) : null;
  signal.throwIfAborted();
  const painter = await createPainter(story,layout,signal);
  const target = new BufferTarget();
  const output = new Output({target,format:codecs.format});
  try {
    const video = new CanvasSource(painter.canvas,{codec:codecs.video,bitrate,keyFrameInterval:2});
    output.addVideoTrack(video,{frameRate:fps});
    const audio = speech ? new AudioBufferSource({codec:codecs.audio,bitrate:audioOptions.bitrate}) : null;
    if (audio) output.addAudioTrack(audio);
    await output.start();
    // Feed both tracks concurrently so the muxer can interleave them.
    const render = async () => {
      let last = -1;
      for (let frame=0;frame<plan.frames;frame++) {
        signal.throwIfAborted();
        await painter.draw(frame/fps);
        await video.add(frame/fps,1/fps);
        const percent = Math.floor((frame+1)/plan.frames*99);
        if (percent!==last) { progress(percent); last=percent; }
      }
      video.close();
    };
    await Promise.all([render(), audio && speech && audio.add(speech).then(()=>audio.close())]);
    signal.throwIfAborted();
    await output.finalize();
    signal.throwIfAborted();
    if (!target.buffer?.byteLength) throw Error('Empty video. Please try a shorter story.');
    return {blob:new Blob([target.buffer],{type:'video/'+codecs.ext}),ext:codecs.ext};
  } finally {
    painter.dispose();
    if (output.state==='started') await output.cancel().catch(()=>{});
  }
}
