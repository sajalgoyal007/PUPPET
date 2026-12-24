# Code map
components/kathputli/Studio.tsx owns the recorder UI and exports. useDuet.ts handles the clock and local state. lib/show/duet.ts defines serialization, sampling and MIDI. print.ts renders art. PracticeGuide.tsx plays the Hindi clips from public/hi or an optional browser voice. lib/show/narration.ts maps each caption to its timed cue. app/credits.txt/route.ts exports the software and font notices. Hand tracking and gesture detection live in lib/hands.

ShareDuet.tsx owns QR posters, copy and invite dialogs. lib/show/invite.ts encodes and validates shared motion.

StoryCreator.tsx owns scene edits and local drafts. useStoryPlayer.ts schedules captions, actions and narration. lib/show/story.ts defines templates, timing and validation. StageScene.tsx renders sky layers.

VideoExport.tsx owns the dialog, cancellation and preview URL. lib/video/plan.ts maps cues and wraps text, paint.tsx draws frames, and encode.ts selects codecs and mixes clips. lib/show/motion.ts shares poses with the live stage.
