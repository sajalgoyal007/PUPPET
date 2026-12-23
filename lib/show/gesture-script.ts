import type { GestureEvent } from '@/lib/hands/gestures';
import type { PuppetActionKind } from './bus';

const NAMES = ['Raja', 'Rani'] as const;

type Cue = {
  /** Stage toast. */
  label: string;
  emoji: string;
  /** Moves to play: one per puppet slot it applies to. */
  actions: { slot: 0 | 1; kind: PuppetActionKind }[];
};

/** What each recognised gesture means on stage and in the story. */
export function cueFor(event: GestureEvent): Cue {
  const slot = event.slot ?? 0;
  const who = NAMES[slot];
  switch (event.kind) {
    case 'namaste':
      return {
        label: 'Namaste',
        emoji: '🙏',
        actions: [
          { slot: 0, kind: 'bow' },
          { slot: 1, kind: 'bow' },
        ],
      };
    case 'clap':
      return {
        label: 'Wah wah!',
        emoji: '👏',
        actions: [
          { slot: 0, kind: 'jump' },
          { slot: 1, kind: 'twirl' },
        ],
      };
    case 'wave':
      return {
        label: `${who} waves`,
        emoji: '👋',
        actions: [{ slot, kind: 'wave' }],
      };
  }
}
