'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TrackedHand } from '@/lib/hands/geometry';
import { GestureEngine, type GestureEvent } from '@/lib/hands/gestures';
import { HandMapper } from '@/lib/hands/mapping';
import { createShowBus } from '@/lib/show/bus';
import { cueFor } from '@/lib/show/gesture-script';
import { performanceById, type PerformanceId } from '@/lib/show/performances';
import { Headphones } from 'lucide-react';
import { narration, type Language } from '@/lib/show/narration';
import { PracticeGuide } from './PracticeGuide';
import { PaperDefs } from './paper/Paper';
import { SelfView, StringGuide, useCamera } from './ShowControls';
import { StoryCreator } from './StoryCreator';
import { SiteHeader, type Workspace } from './SiteChrome';
import { Stage } from './stage/Stage';
import { LessonCard } from './LessonCard';
import { useHandTracking } from './useHandTracking';
import { useLesson, type LessonMode } from './useLesson';

import { useDuet } from './useDuet';
import { InviteReceiver } from './ShareDuet';
import { Artwork, Mixer } from './Studio';
import { roles } from '@/lib/show/duet';

export function ShowExperience() {
  const [workspace, setWorkspace] = useState<Workspace>('duet');
  const [entry, setEntry] = useState('');
  const studio = workspace==='duet';
  const [language, setLanguage] = useState<Language>('en');
  const [sound, setSound] = useState(false);
  const [beat, setBeat] = useState(0);
  const [cameraOn, setCameraOn] = useState(false);
  const [toast, setToast] = useState('');
  const bus = useRef(createShowBus());
  const duet = useDuet(bus);
  const [mapper] = useState(() => new HandMapper());
  const [gestures] = useState(() => new GestureEngine());
  const camera = useCamera(cameraOn);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 1400);
    return () => clearTimeout(id);
  }, [toast]);
  const lessonRef = useRef<{ mode: LessonMode; onGesture: (e: GestureEvent) => void } | null>(null);
  const handleGesture = useCallback((event: GestureEvent) => {
    if (bus.current.performance || (bus.current.mix && bus.current.directing === undefined)) return;
    const cue = cueFor(event);
    bus.current.actions.push(...cue.actions.map(a => ({ ...a,start: performance.now() })));
    setToast(cue.label);
    if (lessonRef.current?.mode === 'lesson') lessonRef.current.onGesture(event);
  }, []);

  const handleHandFrame = useCallback(
    (hands: TrackedHand[], t: number) => {
      const { controls, assigned } = mapper.update(hands, t);
      bus.current.controls = controls;
      const events = gestures.update(assigned, t);
      if (assigned.length) {
        bus.current.hands = assigned.flatMap(({ slot, hand }) => {
          const control = controls[slot];
          return control
            ? [{ slot, points: hand.points, pulls: control.pulls, leftArmFinger: control.leftArmFinger }]
            : [];
        });
        bus.current.handsAt = t;
      }
      for (const event of events) handleGesture(event);
    },
    [mapper, gestures, handleGesture],
  );

  const tracker = useHandTracking({
    video: camera.video,
    enabled: cameraOn && camera.state === 'on',
    onFrame: handleHandFrame,
  });


  const lessonActive = cameraOn && camera.state === 'on' && tracker.status === 'ready';
  const lesson = useLesson({ bus, active: lessonActive && workspace==='theatre', initialMode: 'free' });
  const lessonFocus = useMemo(() => lesson.mode === 'lesson' ? lesson.step.focus : [], [lesson.mode,lesson.step]);
  useEffect(() => {
    lessonRef.current = { mode: lesson.mode, onGesture: lesson.onGesture };
    bus.current.focus = lessonFocus;
  }, [lesson.mode, lesson.onGesture, lessonFocus]);
  const waiting = !cameraOn ? 'Turn on the camera or skip this lesson.'
    : camera.state === 'blocked' ? 'Camera blocked. Allow access and toggle the camera, or skip.'
    : tracker.status === 'error' ? 'Hand tracking unavailable. Check your connection or use touch.'
    : 'Loading hand tracking…';
  const [activePerf, setActivePerf] = useState<PerformanceId | null>(null);
  const perfTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stopPerformance = useCallback(() => {
    perfTimers.current.forEach(clearTimeout);
    perfTimers.current = [];
    bus.current.performance = null;
    setBeat(0);
    setActivePerf(null);
  }, []);
  const startPerformance = useCallback(
    (id: PerformanceId) => {
      stopPerformance();
      const show = performanceById(id);
      bus.current.performance = { id, start: performance.now() };
      bus.current.actions = [];
      setActivePerf(id);
      perfTimers.current = [
        ...show.beats.map((b, index) => setTimeout(() => {
          setBeat(index);
        }, b.t * 1000)),
        setTimeout(stopPerformance, show.duration * 1000 + 300),
      ];
    },
    [stopPerformance],
  );

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) stopPerformance(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      perfTimers.current.forEach(clearTimeout);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stopPerformance]);

  const skip = lesson.skip;
  const switchWorkspace = useCallback((next: Workspace, shared = '') => {
    stopPerformance();
    skip();
    setToast('');
    if (next==='create') setCameraOn(false);
    setEntry(shared);
    setWorkspace(next);
  }, [stopPerformance, skip]);

  useEffect(() => {
    function navigate() {
      const hash = location.hash;
      if (hash === '#create' || hash.startsWith('#story=')) {
        if (bus.current.mix) return;
        switchWorkspace('create', hash === '#create' ? '' : hash);
      } else if (!hash || hash.startsWith('#duet=')) switchWorkspace('duet');
    }
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [switchWorkspace]);

  function playHindiStory() {
    setWorkspace('theatre');
    setLanguage('hi');
    setSound(true);
    setToast('');
    startPerformance('jewel');
  }

  const step = lesson.mode === 'lesson' ? lesson.stepIndex : null;
  const recording = duet.mode === 'record';
  const label = recording ? 'REC · '+roles[duet.role] : duet.mode === 'play' ? 'Duet playback' : 'Live stage';
  const countdown = duet.time < 0 ? 'Ready · '+Math.ceil(-duet.time/1000) : '';
  return <div className="kp-page kv min-h-dvh">
    <PaperDefs />
    <SiteHeader workspace={workspace} camera={cameraOn} toggle={()=>setCameraOn(!cameraOn)}
      busy={duet.busy} switchMode={v => {
        if (v === workspace) return;
        history.replaceState(history.state,'',location.pathname + location.search + (v==='create' ? '#create' : ''));
        switchWorkspace(v);
      }}/>
    <div className="kp-scallop"/>
    <InviteReceiver studio={duet} available={studio && !duet.busy}/>
    {workspace==='create' ? <StoryCreator key={entry} entry={entry}/> : <main className="studio-grid">
      <section className="workbench" aria-label="Puppet stage">
        <div className="line-title"><h2>{studio ? 'Kathputli duet' : 'Story theatre'}</h2>
          {studio || (!activePerf && step === null)
            ? <button type="button" lang="hi" className="listen-hi" disabled={duet.busy} onClick={playHindiStory}>
                <Headphones size={16} aria-hidden/> हिन्दी में सुनें
              </button>
            : <small>RAJA &amp; RANI</small>}
        </div>
        <div className="theatre">
          <Stage live curtainsOpen energy={1} sunset={activePerf ? beat / 5 : 0.32}
            bus={bus} focus={lessonFocus} label={label}
            banner={(countdown || toast) && <span className="paper-btn bg-cream px-4 py-1.5 text-lg text-ink">{countdown || toast}</span>} />
          {cameraOn && <div className="monitor"><SelfView cameraState={camera.state}
            setVideo={camera.setVideo} bus={bus} trackerStatus={tracker.status} handCount={tracker.handCount}/></div>}
        </div>
        {activePerf && <p className="stage-caption" lang={language} aria-live="polite">
          {narration[activePerf][beat][language]}
        </p>}
        {cameraOn && <div className="camera-note">{lessonActive ? 'Left hand moves Raja · Right hand moves Rani' : waiting}</div>}
        {studio ? <Mixer studio={duet}/> : <LessonCard mode={lesson.mode} stepIndex={lesson.stepIndex} step={lesson.step}
          view={lesson.view} active={lessonActive} waitingReason={waiting} onSkip={lesson.skip}
          onPractise={()=>{stopPerformance();setCameraOn(true);lesson.practiseAgain();}}
          running={activePerf ? performanceById(activePerf) : null} onPerform={startPerformance} onStop={stopPerformance}/>}
      </section>
      {studio ? <Artwork studio={duet}/> : <aside className="story">
        <PracticeGuide language={language} setLanguage={setLanguage} sound={sound} setSound={setSound}
          show={activePerf} beat={beat} step={step}
          waiting={step!==null && !lessonActive ? waiting : null}/>
        <div className="strings"><StringGuide bus={bus} live={lessonActive}/></div>
      </aside>}
    </main>}
  </div>;
}
