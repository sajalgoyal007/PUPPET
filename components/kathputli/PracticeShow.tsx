'use client';

import { useState } from 'react';
import { GuidePreferences } from './PracticeGuide';
import { ShowExperience } from './ShowExperience';

/** Mount a clean theatre on every opening, with no token or mic request. */
export function PracticeShow() {
  const [open, setOpen] = useState(false);
  return (
    <GuidePreferences>
      <ShowExperience
        key={String(open)}
        practice={open ? 'playing' : 'ready'}
        onStart={() => setOpen(true)}
        onClosePractice={() => setOpen(false)}
      />
    </GuidePreferences>
  );
}
