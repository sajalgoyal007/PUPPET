'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PaperPanel } from './paper/Paper';
import { narration, hindiClip, hindiSteps, hindiTitles, voicesFor, welcome, type Language } from '@/lib/show/narration';
import { LESSON_STEPS } from '@/lib/show/lesson';
import { performanceById, type PerformanceId } from '@/lib/show/performances';

type Props = {
  language: Language;
  setLanguage: (language: Language) => void;
  sound: boolean;
  setSound: (sound: boolean) => void;
  show: PerformanceId | null;
  beat: number;
  step: number | null;
  waiting: string | null;
};

export function PracticeGuide({ language, setLanguage, sound, setSound, show, beat, step, waiting }: Props) {
  const player = useRef<HTMLAudioElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [choice, setChoice] = useState('');
  const [rate, setRate] = useState(1);
  const [repeat, setRepeat] = useState(0);
  const [failed, setFailed] = useState(false);
  const hi = language === 'hi';
  const text = show ? narration[show][beat][language]
    : step !== null ? (waiting || (hi ? hindiSteps[step] : LESSON_STEPS[step].instruction))
    : welcome[language];
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    const refresh = () => setVoices(synth.getVoices());
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, []);
  const options = voicesFor(voices, language);
  const voice = options.find(v => v.voiceURI === choice) ?? (hi ? undefined : options.find(v => v.localService));
  const clip = hi && !voice ? hindiClip(show, beat, step) : null;
  const canPlay = !!clip || !!voice;
  const idle = !show && step === null;
  // Do not start the welcome line again when a show ends or the user presses Stop.
  const [welcomeRequested, setWelcomeRequested] = useState(false);
  useEffect(() => {
    if (!idle) setWelcomeRequested(false);
  }, [idle]);
  useEffect(() => {
    if (!sound || waiting || (idle && !welcomeRequested)) return;
    setFailed(false);
    const fail = () => { setFailed(true); setSound(false); };
    if (clip && player.current) {
      // Reuse one media element for every cue, including on mobile browsers.
      const audio = player.current;
      let active = true;
      audio.src = clip;
      audio.playbackRate = rate;
      audio.play().catch(() => { if (active) fail(); });
      return () => {
        active = false;
        audio.pause();
      };
    }
    if (!voice) return;
    const synth = window.speechSynthesis;
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = rate;
    line.onerror = fail;
    synth.speak(line);
    return () => { line.onerror = null; synth.cancel(); };
  }, [sound, clip, voice, text, waiting, idle, welcomeRequested, rate, repeat, setSound]);

  function listen() {
    setWelcomeRequested(idle);
    setFailed(false);
    setSound(true);
    setRepeat(n => n + 1);
  }

  return (
    <PaperPanel className="h-full" faceClassName="flex h-full flex-col gap-3 p-5">
      <audio ref={player} preload="none" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl text-marigold">{hi ? 'कहानी सुनें' : 'Story guide'}</h2>
        <div className="flex gap-1 text-sm">
          {(['en','hi'] as const).map(lang => (
            <button key={lang} lang={lang} aria-pressed={language===lang} onClick={() => {
              if (lang !== language) { setLanguage(lang); setChoice(''); setFailed(false); }
            }} className={`rounded-full px-3 py-1 ${language===lang ? 'bg-marigold text-ink' : 'bg-plum text-cream'}`}>
              {lang==='en' ? 'EN' : 'हिन्दी'}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-plum-deep p-4 ring-1 ring-marigold/30" lang={language}>
        <p className="text-marigold">
          {show ? (hi ? hindiTitles[show] : performanceById(show).title)
            : step!==null ? (hi ? 'कठपुतली की पाठशाला' : 'Kathputli school') : (hi ? 'राजस्थान · भारत' : 'Rajasthan · India')}
        </p>
        {show ? <p className="text-sand">{hi ? 'भाग' : 'Cue'} {beat+1} / {narration[show].length}</p>
          : <p lang={waiting ? 'en' : language} aria-live="polite" className="mt-1 text-lg leading-relaxed text-cream">{text}</p>}
      </div>
      <div lang={language} className="space-y-3">
        {options.length > 0 && <label className="block text-sm text-sand">
          {hi ? 'आवाज़' : 'Voice'}
          <select className="mt-1 block w-full rounded-lg bg-plum-deep p-2 text-cream"
            value={voice?.voiceURI ?? ''} onChange={e => { setChoice(e.target.value); listen(); }}>
            {hi ? <option value="">कथावाचक · KalaVerse</option>
              : !voice && <option value="" disabled>Choose a voice</option>}
            {options.map(v => <option key={v.voiceURI} value={v.voiceURI}>
              {v.name}{v.localService ? '' : hi ? ' · ऑनलाइन' : ' · online'}
            </option>)}
          </select>
        </label>}
        {options.some(v => !v.localService) && <p className="text-xs text-sand">
          {hi ? 'ऑनलाइन आवाज़ चुनने पर कहानी का पाठ ब्राउज़र की सेवा को भेजा जा सकता है।'
            : 'An online voice may send the script to your browser’s speech service.'}
        </p>}
        {canPlay && <div className="flex flex-wrap items-center gap-2 text-sm text-sand">
          <span>{hi ? 'गति' : 'Speed'}</span>
          {[0.9, 1, 1.15].map(n => <button key={n} aria-pressed={rate===n} onClick={() => setRate(n)}
            className={`rounded-lg px-2 py-1 ${rate===n ? 'bg-marigold text-ink' : 'bg-plum text-cream'}`}>{n}×</button>)}
        </div>}
        <div className="flex gap-2">
          <button type="button" aria-pressed={sound && canPlay} disabled={!canPlay}
            onClick={() => sound ? setSound(false) : listen()}
            className="paper-btn flex-1 bg-plum px-3 py-2 text-cream disabled:opacity-60">
            {sound && canPlay ? <Volume2 size={18}/> : <VolumeX size={18}/>}
            {!canPlay ? (hi ? 'सिर्फ़ पाठ' : 'Captions only') : sound ? (hi ? 'आवाज़ बंद करें' : 'Mute narration') : (hi ? 'सुनें' : 'Read aloud')}
          </button>
          {canPlay && <button type="button" className="paper-btn bg-plum px-3 text-cream" onClick={listen}
            disabled={!!waiting} aria-label={hi ? 'फिर से सुनें' : 'Repeat line'}><RotateCcw size={17}/></button>}
        </div>
        <p className="text-sm text-sand" role="status">
          {failed ? (hi ? 'आवाज़ नहीं चली। फिर से सुनें या पाठ पढ़ें।' : 'Playback failed. Retry or follow the captions.')
            : !canPlay ? 'Choose a voice or install one on this device.'
            : clip ? 'कहानी की आवाज़ इस ऐप में शामिल है।' : hi ? 'हर दृश्य के साथ कहानी सुनें।' : 'Narration follows each scene.'}
        </p>
      </div>
    </PaperPanel>
  );
}
