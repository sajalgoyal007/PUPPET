'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { PaperPanel } from './paper/Paper';
import { narration, hindiSteps, type Language } from '@/lib/show/narration';
import { LESSON_STEPS } from '@/lib/show/lesson';
import { performanceById, type PerformanceId } from '@/lib/show/performances';

function usePreferences() {
  const [language, setLanguage] = useState<Language>('en');
  const [sound, setSound] = useState(false);
  return { language, setLanguage, sound, setSound };
}

const Preferences = createContext<ReturnType<typeof usePreferences> | null>(null);

// Keep user preferences across stage resets, without persisting personal settings.
export function GuidePreferences({ children }: { children: ReactNode }) {
  const preferences = usePreferences();
  return <Preferences.Provider value={preferences}>{children}</Preferences.Provider>;
}

type Props = {
  open: boolean;
  show: PerformanceId | null;
  beat: number;
  step: number | null;
  waiting: string | null;
};

export function PracticeGuide({ open, show, beat, step, waiting }: Props) {
  const { language, setLanguage, sound, setSound } = useContext(Preferences)!;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [failed, setFailed] = useState(false);
  const hi = language === 'hi';
  const text = show ? narration[show][beat]?.[language]
    : step !== null ? (waiting || (hi ? hindiSteps[step] : LESSON_STEPS[step].instruction))
    : !open ? (hi ? 'खम्मा घणी! पर्दा खोलो और राजा रानी से मिलो।' : 'Khamma ghani! Open the curtains to meet Raja and Rani.')
    : (hi ? 'कोई कहानी चुनो या मंच पर उँगली चलाकर कठपुतलियाँ नचाओ।' : 'Choose a performance or move across the stage to guide the puppets.');
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return;
    const refresh = () => setVoices(synth.getVoices().filter(v => v.localService));
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, []);
  const voice = voices.find(v => v.lang.replace('_','-').toLowerCase() === language+'-in')
    ?? voices.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === language);
  useEffect(() => {
    if (!voice || !sound || !text || (waiting && step !== null)) return;
    const synth = window.speechSynthesis;
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = voice.lang;
    line.onerror = () => { setFailed(true); setSound(false); };
    synth.speak(line);
    return () => { line.onerror = null; synth.cancel(); };
  }, [sound, voice, text, waiting, step, setSound]);

  return (
    <PaperPanel className="h-full" faceClassName="flex h-full flex-col gap-4 overflow-y-auto p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl text-marigold">Story guide</h2>
        <div className="flex gap-1 text-sm">
          {(['en','hi'] as const).map(lang => (
            <button key={lang} aria-pressed={language===lang} onClick={() => { setLanguage(lang); setFailed(false); }}
              className={`rounded-full px-3 py-1 ${language===lang ? 'bg-marigold text-ink' : 'bg-plum text-cream'}`}>
              {lang==='en' ? 'EN' : 'हिन्दी'}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl bg-plum-deep p-4 ring-1 ring-marigold/30">
        <p className="mb-2 text-sm text-marigold">
          {show ? performanceById(show).title : step!==null ? 'Kathputli school' : 'Rajasthan · India'}
        </p>
        <p lang={waiting && step!==null ? 'en' : language} aria-live="polite" className="text-lg leading-relaxed text-cream">{text}</p>
      </div>
      <p className="leading-relaxed text-sand">
        {hi ? 'राजस्थान की कठपुतलियों को डोरियों से नचाया जाता है। यहाँ आपकी उँगलियाँ उन डोरियों का काम करेंगी।' :
          'In Rajasthan’s kathputli theatre, strings bring carved puppets to life. Here, your fingers can pull the strings.'}
      </p>
      <div className="mt-auto space-y-2">
        <button type="button" aria-pressed={sound && Boolean(voice)} disabled={!voice}
          onClick={() => { setFailed(false); setSound(s => !s); }}
          className="paper-btn w-full bg-plum px-3 py-2 text-cream disabled:opacity-60">
          {sound && voice ? <Volume2 size={18}/> : <VolumeX size={18}/>}
          {voice ? (sound ? 'Mute narration' : 'Read aloud') : 'Captions only'}
        </button>
        <p className="text-sm text-sand/90">
          {failed ? 'Voice playback failed. Captions stay on.' : voice ? 'Scripted narration using a voice on this device.' : 'No local voice found for this language. Follow the captions.'}
        </p>
        <details className="text-sm text-sand/90">
          <summary className="cursor-pointer text-marigold">About this stage</summary>
          <p className="mt-2">A digital interpretation of kathputli. Built on Akshay Nandwana’s <a className="underline" href="https://github.com/anandwana001/kathputli-app" target="_blank" rel="noreferrer">open-source app</a>. Story cues are prewritten. Narration uses voices on your device.</p>
        </details>
      </div>
    </PaperPanel>
  );
}
