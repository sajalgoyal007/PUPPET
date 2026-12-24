'use client';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { PuppetActionKind, ShowBus } from '@/lib/show/bus';
import { capture, MS, parsePiece, phrase, roles, sample, serialize, starter, type Piece, type Role, type Track, type Tracks } from '@/lib/show/duet';

const storageKey = 'kalaverse.duet.1';
type Mode = 'idle' | 'record' | 'play';
export function useDuet(bus: RefObject<ShowBus>) {
  const [piece, setPiece] = useState(starter);
  const [previous, setPrevious] = useState<Piece | null>(null);
  const [draft, setDraft] = useState<{ piece: Piece; role: Role; previous: Piece | null } | null>(null);
  const [notice, setNotice] = useState('');
  const [mode, setMode] = useState<Mode>('idle');
  const [role, setRole] = useState<Role>(0);
  const [time, setTime] = useState(0);
  const [sound, setSound] = useState(true);
  const [ready, setReady] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const channel = useRef<GainNode | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setPiece(parsePiece(saved));
    } catch { setVolatile(true); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || volatile || draft) return;
    try { localStorage.setItem(storageKey, serialize(piece)); }
    catch { setVolatile(true); }
  }, [piece, ready, volatile, draft]);

  const stop = useCallback(() => {
    bus.current.mix = undefined;
    bus.current.directing = undefined;
    bus.current.actions = [];
    channel.current?.disconnect();
    channel.current = null;
    setTime(0);
    setMode('idle');
  }, [bus]);

  useEffect(() => {
    const b = bus.current;
    function hide() {
      if (document.hidden && b.mix) {
        stop();
        setNotice('Playback or recording stopped when you left the tab. Your saved tracks are safe.');
      }
    }
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      b.mix = undefined;
      b.directing = undefined;
      void audio.current?.close();
      audio.current = null;
    };
  }, [stop,bus]);

  function update(next: Piece, message: string) {
    setPrevious(piece);
    setPiece(next);
    setNotice(message);
  }
  function move(kind: PuppetActionKind) {
    if (mode === 'play') return;
    bus.current.actions = bus.current.actions.filter(a => a.slot !== role);
    bus.current.actions.push({slot: role, kind, start: performance.now()});
  }
  function join(shared: Piece) {
    if (!ready || mode !== 'idle') return;
    const nextRole = shared.tracks[0] ? 1 : 0;
    setDraft(draft ?? { piece, role, previous });
    setPrevious(null);
    setRole(nextRole);
    setPiece(shared);
    start(false, shared);
  }
  function leave() {
    if (!draft || mode !== 'idle') return;
    setPiece(draft.piece);
    setRole(draft.role);
    setPrevious(draft.previous);
    setDraft(null);
    setNotice('Back in your own studio.');
  }
  function start(record: boolean, playbackPiece = piece) {
    const b = bus.current;
    if (!ready || b.mix || b.performance) return;
    const tracks: Tracks = [...playbackPiece.tracks];
    if (record) tracks[role] = null;
    setNotice('');
    const notes = phrase(tracks);
    if (sound) {
      try {
        const ctx = audio.current ??= new AudioContext();
        void ctx.resume().catch(() => setNotice('Your browser blocked sound. The visual track still works.'));
        channel.current = ctx.createGain();
        channel.current.connect(ctx.destination);
      } catch { setNotice('Audio unavailable. The visual track still works.'); }
    }
    const now = performance.now();
    const startAt = now + (record ? 2000 : 0);
    let last = -Infinity, prevBeat = -5;
    const take: Track = [];
    b.actions = [];
    b.directing = record ? role : undefined;
    setMode(record ? 'record' : 'play');
    setTime(record ? -2000 : 0);
    b.mix = (poses, timestamp) => {
      const ms = timestamp - startAt;
      if (ms >= MS) {
        if (record) {
          capture(take,poses[role],MS);
          tracks[role] = take;
          update({...piece, tracks}, roles[role]+' saved. Play it back or record the other part.');
        }
        stop();
        return poses;
      }
      if (ms - last >= 45) { setTime(ms); last = ms; }
      const beat = Math.floor(ms / 500);
      if (beat !== prevBeat && channel.current && audio.current) {
        prevBeat = beat;
        const ctx = audio.current;
        const tick = record ? [{note: beat % 4 === 0 ? 83 : 76, role: 2, velocity: 43}] : [];
        for (const {note,role: part,velocity} of [...(notes[beat] || []), ...tick]) {
          const osc = ctx.createOscillator();
          const volume = ctx.createGain();
          const t = ctx.currentTime;
          const length = part === 2 ? 0.055 : 0.43;
          osc.type = part === 0 ? 'triangle' : 'sine';
          osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
          volume.gain.setValueAtTime(0,t);
          volume.gain.linearRampToValueAtTime(velocity / 580,t+0.008);
          volume.gain.exponentialRampToValueAtTime(0.0001,t+length);
          osc.connect(volume).connect(channel.current);
          osc.start(t);
          osc.stop(t+length);
        }
      }
      if (ms < 0) return poses;
      if (record) capture(take,poses[role],ms);
      return [tracks[0] ? sample(tracks[0],ms) : poses[0], tracks[1] ? sample(tracks[1],ms) : poses[1]];
    };
  }

  return { guest: !!draft, join, leave, piece, role, setRole, start, stop, mode, time, sound, setSound, notice, setNotice,
    update, setPiece, previous, move, volatile, ready, busy: mode !== 'idle', hasTrack: piece.tracks.some(Boolean) };
}
export type Studio = ReturnType<typeof useDuet>;
