'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Circle, Download, FileMusic, FolderOpen, Pause, Play, RotateCcw, Undo2, Volume2, VolumeX } from 'lucide-react';
import { MS, level, roles, starter, maxBytes, parsePiece, midi, serialize, type Role } from '@/lib/show/duet';
import { printSVG, rosette } from '@/lib/show/print';
import { ShareDuet } from './ShareDuet';
import type { Studio } from './useDuet';

const moves = ['wave', 'bow', 'jump', 'twirl'] as const;
function download(name: string, blob: Blob) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),30000);
}

export function Mixer({ studio: s }: { studio: Studio }) {
  const { busy, role, time, mode, piece, move } = s;
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as Element)?.closest('input,textarea,dialog')) return;
      const kind = moves[Number(e.key)-1];
      if (kind) move(kind);
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [move]);
  return <section className="mixer" aria-label="Duet recorder">
    <div className="tools">
      <div className="role-picker">
        {roles.map((name,i) => <button key={name} disabled={busy} aria-pressed={role===i}
          onClick={() => s.setRole(i as Role)}>{name}</button>)}
      </div>
      <div className="moves">
        {moves.map((m,i) => <button key={m} disabled={mode==='play'} onClick={() => move(m)}><kbd>{i+1}</kbd>{m}</button>)}
      </div>
    </div>
    <div className="timeline">
      {roles.map((r,i) => <div className={'lane lane'+i} key={r}>
        <span>{r}</span>
        <div className="rail">
          {piece.tracks[i]?.map((p,j) => <i key={j} style={{height:(10+88*level(p))+'%'}}/>)}
          {!piece.tracks[i] && <small>Open part</small>}
          {busy && <b style={{left:Math.max(0,time/MS)*100+'%'}}/>}
        </div>
      </div>)}
    </div>
    <div className="transport">
      {busy ? <button className="hot" onClick={() => {s.stop(); s.setNotice(mode==='record' ? 'Take cancelled. Your previous track is safe.' : '');}}>
        <Pause size={16}/>{mode==='record' ? 'Cancel take' : 'Stop'}
      </button> : <>
        <button className="gold" disabled={!s.hasTrack} onClick={() => s.start(false)}><Play fill="currentColor" size={15}/>Play duet</button>
        <button className="hot" onClick={() => s.start(true)}><Circle fill="currentColor" size={12}/>Record {roles[role]}</button>
      </>}
      <ShareDuet studio={s}/>
      <span className="clock">{time<0 ? 'In '+Math.ceil(-time/1000) : (time/1000).toFixed(1)+' / 8s'}</span>
      <button className="square" disabled={busy} aria-label="Music" title="Music" aria-pressed={s.sound}
        onClick={() => s.setSound(!s.sound)}>{s.sound ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button>
      <button className="square" disabled={!s.previous || busy} title="Undo or redo last take" aria-label="Undo or redo"
        onClick={() => s.previous && s.update(s.previous, 'Swapped with the previous version.')}><Undo2 size={18}/></button>
    </div>
    <p className="feedback" role="status">{s.notice || (s.guest && mode==='idle' && piece.tracks.every(Boolean) ? 'Your duet is ready. Press Share to send both parts back.' : mode==='record' ? 'Move across the stage or tap a move. The other part plays along.' : mode==='play' ? 'Arm height sets the notes. Sideways movement changes their volume.' : 'Pick a puppet, press Record, then drag anywhere on stage or tap a move.')}</p>
  </section>;
}

export function Artwork({ studio: s }: { studio: Studio }) {
  const { piece, busy, hasTrack } = s;
  const [loading,setLoading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const art = useMemo(() => rosette(piece.tracks), [piece.tracks]);
  const title = piece.title.trim() || 'Untitled duet';
  const filename = title.replace(/[^\p{L}\p{M}\p{N} -]/gu,'').trim() || 'KalaVerse';
  return <aside className="artwork">
    <div className="line-title"><span>Motion print</span><small>16 BEATS</small></div>
    <svg viewBox="0 0 300 300" className="rosette" role="img" aria-label="Two woven paths reflecting the movement of the recorded puppets"
      >
      <g dangerouslySetInnerHTML={{__html:art}} />
      {s.mode === 'play' && <g transform={'rotate('+s.time*360/MS+' 150 150)'}>
        <path d="M150 109V10" stroke="#fff2c8" strokeWidth="1.2"/>
        <circle cx="150" cy="10" r="4" fill="#fff2c8"/>
      </g>}
    </svg>
    <label htmlFor="duet-title">YOUR PIECE</label>
    <input id="duet-title" value={piece.title} placeholder="Name your duet" maxLength={48} disabled={busy}
      onChange={e => s.setPiece({...piece,title:e.target.value})}/>
    <p>Each spoke follows an arm movement. Gold traces Raja and coral traces Rani.</p>
    <div className="exports">
      <button disabled={!hasTrack || busy} className="gold" onClick={() => download(filename+'.svg',new Blob([printSVG(piece.tracks,title)],{type:'image/svg+xml'}))}><Download size={16}/>Art · SVG</button>
      <button disabled={!hasTrack || busy} onClick={() => download(filename+'.mid',new Blob([midi(piece.tracks)],{type:'audio/midi'}))}><FileMusic size={16}/>Music · MIDI</button>
    </div>
    <div className="exports files">
      <button disabled={!hasTrack || busy} onClick={() => download(filename+'.json',new Blob([serialize(piece)],{type:'application/json'}))}><Download size={16}/>Save duet</button>
      <button disabled={busy || loading} onClick={() => file.current?.click()}><FolderOpen size={16}/>Open duet</button>
      <input hidden ref={file} type="file" accept=".json,application/json" onChange={async e => {
        const f=e.target.files?.[0]; e.target.value='';
        if (!f) return;
        setLoading(true);
        try {
          if (f.size>maxBytes) throw Error();
          const parsed=parsePiece(await f.text());
          s.update(parsed,'Duet opened. Choose a part to remix.');
        } catch { s.setNotice('Could not open this file. Use a KalaVerse duet JSON under 65 KB.'); }
        finally { setLoading(false); }
      }}/>
    </div>
    <p>Choose <strong>Share</strong> for a QR or link. Save a file for full motion detail.</p>
    <div className="resets">
      <button disabled={busy} onClick={() => s.update({title:'', tracks:[null,null]},'Ready for your first take. Choose Raja or Rani.')}>New piece</button>
      <button disabled={busy} onClick={() => s.update(starter,'Example restored. Play it or replace either part.')}><RotateCcw size={13}/>Load example</button>
    </div>
    <small>{s.guest ? 'Guest session · Save a copy before leaving' : s.volatile ? 'Storage unavailable. Save a file before leaving.' : 'Autosaved in this browser · No video stored'}</small>
  </aside>;
}
