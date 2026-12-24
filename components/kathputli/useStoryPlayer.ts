'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createShowBus } from '@/lib/show/bus';
import { recordedLine, sceneAt, type Scene } from '@/lib/show/story';
import { voicesFor } from '@/lib/show/narration';

export const scriptLanguage = (line: string) => /[\u0900-\u097f]/.test(line) ? 'hi' : 'en';

export function useStoryPlayer(scenes: Scene[], index: number, select: (i: number) => void) {
  const bus = useRef(createShowBus());
  const audio = useRef<HTMLAudioElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [sound, setSound] = useState(true);
  const [failure, setFailure] = useState(false);
  const [run, setRun] = useState<{first:number; single:boolean; at:number} | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const scene = scenes[index];
  const clip = recordedLine(scene.line);
  const voice = voicesFor(voices,scriptLanguage(scene.line)).find(v => v.localService);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    const refresh = () => setVoices(synth.getVoices());
    refresh();
    synth.addEventListener('voiceschanged',refresh);
    return () => synth.removeEventListener('voiceschanged',refresh);
  }, []);

  const stop = useCallback(() => {
    setRun(null);
    setElapsed(0);
    bus.current.actions = [];
  }, []);

  function play(single: boolean) {
    const first = single ? index : 0;
    select(first);
    setFailure(false);
    setElapsed(0);
    setRun({first,single,at:performance.now()});
  }

  useEffect(() => {
    if (!run) return;
    const timeline = run.single ? [scenes[run.first]] : scenes;
    let timer = 0;
    let last = -1;
    const stage = bus.current;
    function tick() {
      if (!run) return;
      const now = performance.now();
      const ms = Math.max(0,now-run.at);
      const cue = sceneAt(timeline,ms);
      if (!cue) { stop(); return; }
      setElapsed(ms);
      if (last !== cue.index) {
        last = cue.index;
        select(run.first+last);
        const {raja,rani} = timeline[last];
        stage.actions = [];
        if (raja!=='rest') stage.actions.push({slot:0,kind:raja,start:now});
        if (rani!=='rest') stage.actions.push({slot:1,kind:rani,start:now});
      }
      timer = window.setTimeout(tick, Math.min(100, cue.end-ms));
    }
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange',hide);
    tick();
    return () => {
      document.removeEventListener('visibilitychange',hide);
      window.clearTimeout(timer);
      stage.actions = [];
    };
  }, [run, scenes, select, stop]);

  useEffect(() => {
    setFailure(false);
    if (!run || !sound || !scene.line.trim()) return;
    if (clip && audio.current) {
      const player = audio.current;
      let active = true;
      player.src = clip;
      player.play().catch(() => { if (active) setFailure(true); });
      return () => { active = false; player.pause(); };
    }
    if (!voice) return;
    const synth = window.speechSynthesis;
    const line = new SpeechSynthesisUtterance(scene.line);
    line.voice = voice;
    line.lang = voice.lang;
    line.onerror = () => setFailure(true);
    synth.speak(line);
    return () => { line.onerror = null; synth.cancel(); };
  }, [run, sound, scene.line, index, voice, clip]);

  function tryMove(slot: 0 | 1, kind: Scene['raja']) {
    bus.current.actions = bus.current.actions.filter(a => a.slot !== slot);
    if (kind !== 'rest') bus.current.actions.push({slot,kind,start:performance.now()});
  }
  const total = run?.single ? scene.seconds : scenes.reduce((sum,s)=>sum+s.seconds,0);
  const source = failure ? 'Audio unavailable · captions on' : !scene.line.trim() ? 'Silent scene'
    : clip ? 'Built-in Hindi voice' : voice ? 'Device voice · '+voice.name : 'Captions only · no local voice';
  return {bus,audio,play,stop,tryMove,source,sound,setSound,elapsed,total,playing:!!run};
}
