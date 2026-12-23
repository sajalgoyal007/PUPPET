'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { GestureEvent } from '@/lib/hands/gestures';
import type { ShowBus } from '@/lib/show/bus';
import {
  LESSON_STEPS,
  type StepDetector,
  type StepState,
} from '@/lib/show/lesson';

// 'free': lesson finished (or skipped). Hands play the puppets, or the troupe performs.
export type LessonMode = 'lesson' | 'free';

// Card updates are throttled; the detector itself runs every frame.
const VIEW_UPDATE_MS = 100;
// A beat between finishing a step and starting the next, so the tick is visible.
const ADVANCE_DELAY_MS = 700;
// Leave enough time to read the instructions.
// Leave time for the longest Hindi instruction at 0.9×.
const MIN_STEP_MS = 5800;

const EMPTY: StepState = { done: false, progress: 0 };

export function useLesson({
  bus,
  active,
  initialMode = 'lesson',
}: {
  initialMode?: LessonMode;
  bus: RefObject<ShowBus>;
  active: boolean;
}) {
  const [mode, setMode] = useState<LessonMode>(initialMode);
  const [stepIndex, setStepIndex] = useState(0);
  const [view, setView] = useState<StepState>(EMPTY);
  const detector = useRef<StepDetector>(LESSON_STEPS[0].detector());
  const advancing = useRef(false);
  const goTo = useCallback((index: number) => {
    advancing.current = false;
    detector.current = LESSON_STEPS[index].detector();
    setView(EMPTY);
    setStepIndex(index);
  }, []);

  // Check the current step every frame while the lesson is running.
  useEffect(() => {
    if (!active || mode !== 'lesson') return;
    let raf = 0;
    let lastView = 0;
    const stepStart = performance.now();
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (advancing.current) return;
      const result = detector.current.update(bus.current.controls, now);
      if (now - lastView > VIEW_UPDATE_MS || result.done) {
        lastView = now;
        setView(result);
      }
      if (!result.done) return;
      advancing.current = true;
      timeout = setTimeout(() => {
        const next = stepIndex + 1;
        if (next >= LESSON_STEPS.length) {
          setMode('free');
        } else {
          goTo(next);
        }
      }, Math.max(ADVANCE_DELAY_MS, MIN_STEP_MS - (now - stepStart)));
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (timeout) clearTimeout(timeout);
      advancing.current = false;
    };
  }, [active, mode, stepIndex, bus, goTo]);

  const onGesture = useCallback((event: GestureEvent) => {
    detector.current.onGesture?.(event);
  }, []);

  const skip = useCallback(() => {
    setMode('free');
  }, []);

  const practiseAgain = useCallback(() => {
    goTo(0);
    setMode('lesson');
  }, [goTo]);

  return {
    mode,
    stepIndex,
    step: LESSON_STEPS[stepIndex],
    view,
    onGesture,
    skip,
    practiseAgain,
  };
}
