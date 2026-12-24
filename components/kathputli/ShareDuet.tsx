'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Play, QrCode, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { type Piece, type Tracks } from '@/lib/show/duet';
import { invitePrefix, makeInvite, openInvite } from '@/lib/show/invite';
import { rosette } from '@/lib/show/print';
import type { Studio } from './useDuet';

const choices = ['Both parts', 'Raja only', 'Rani only'];
function headline([raja, rani]: Tracks) {
  return raja && rani ? 'Watch the duet' : raja ? 'Join as Rani' : 'Join as Raja';
}

// The poster and code stay on this device, including the title and movement data.
function savePoster(qr: HTMLCanvasElement, title: string, action: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1560;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error();
  ctx.fillStyle = '#310f24';
  ctx.fillRect(0, 0, 1200, 1560);
  ctx.strokeStyle = '#ffce77';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1136, 1496);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffce77';
  ctx.font = '64px "Yatra One", serif';
  ctx.fillText('KalaVerse', 600, 138);
  ctx.fillStyle = '#fff1d6';
  ctx.font = '52px "Baloo 2 Variable", sans-serif';
  ctx.fillText(title, 600, 224, 1010);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 100, 270, 1000, 1000);
  ctx.font = 'bold 62px "Baloo 2 Variable", sans-serif';
  ctx.fillText('Scan · ' + action, 600, 1390);
  ctx.font = '34px sans-serif';
  ctx.fillStyle = '#ffce77';
  ctx.fillText('RAJASTHAN    ✦    KATHPUTLI    ✦    8 SECONDS', 600, 1468);
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'KalaVerse-invite.png';
  a.click();
}

export function ShareDuet({ studio: s }: { studio: Studio }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const qr = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState(0);
  const [result, setResult] = useState('');
  const [link, setLink] = useState('');
  const title = s.piece.title.trim() || 'Untitled duet';
  const [raja, rani] = s.piece.tracks;
  const parts: Tracks[] = [[raja,rani],[raja,null],[null,rani]];
  function prepare(i: number) {
    setChoice(i);
    setResult('');
    setLink('');
    try {
      const hash = makeInvite({title, tracks:parts[i]});
      const url = location.origin + location.pathname + hash;
      if (url.length > 2000) throw Error();
      setLink(url);
    } catch { setResult('Use Save duet to share this piece as a file.'); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link); setResult('Link copied'); }
    catch {
      input.current?.focus();
      input.current?.select();
      setResult('Select and copy the link above.');
    }
  }
  return <>
    <button className="share-trigger" disabled={!s.hasTrack || s.busy || !s.ready} onClick={() => {
      prepare(raja && rani ? 0 : raja ? 1 : 2);
      dialog.current?.showModal();
    }}><QrCode size={17}/>Share</button>
    <dialog className="invitation" ref={dialog} aria-labelledby="share-heading" onClose={() => setLink('')}>
      <button className="close-invite" aria-label="Close share" onClick={() => dialog.current?.close()}><X size={18}/></button>
      <small>KALAVERSE · SCAN &amp; DUET</small>
      <h2 id="share-heading">Pass the strings</h2>
      <div className="invite-choices">
        {choices.map((label,i) => <button key={label} disabled={i===0 ? !raja || !rani : !parts[i].some(Boolean)}
          aria-pressed={choice === i} onClick={() => prepare(i)}>{label}</button>)}
      </div>
      {link && <>
        <p><b>{headline(parts[choice])}</b> · {title}</p>
        <QRCodeCanvas key={link} ref={qr} size={1000} marginSize={4} level="M" fgColor="#200919"
          value={link} role="img" aria-label="Scan this code to open the shared performance"/>
        <input ref={input} readOnly value={link} aria-label="Duet link" onFocus={e=>e.currentTarget.select()}/>
        <div className="exports">
          <button className="gold" onClick={copy}>{result==='Link copied' ? <Check size={16}/> : <Copy size={16}/>}Copy link</button>
          <button onClick={() => {
            try { savePoster(qr.current!, title, headline(parts[choice])); setResult('Poster download started'); }
            catch { setResult('Could not save the poster. Copy the link instead.'); }
          }}><Download size={16}/>QR poster</button>
        </div>
      </>}
      <p role="status">{result || 'Anyone with the link can play and remix the title and compact motion data. No camera footage is included.'}</p>
    </dialog>
  </>;
}

export function InviteReceiver({ studio: s, available }: { studio: Studio; available: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [invite, setInvite] = useState<Piece | 'invalid' | null>(null);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    function receive() {
      if (!location.hash.startsWith(invitePrefix)) {
        if (dialog.current?.open) dialog.current.close();
        setInvite(null);
        return;
      }
      setLeaving(false);
      try { setInvite(openInvite(location.hash)); }
      catch { setInvite('invalid'); }
    }
    receive();
    window.addEventListener('hashchange',receive);
    return () => window.removeEventListener('hashchange',receive);
  }, []);
  useEffect(() => {
    if ((invite || leaving) && s.ready && available) dialog.current?.showModal();
  }, [invite, leaving, available, s.ready]);
  function dismiss() {
    setInvite(null);
    setLeaving(false);
    if (location.hash.startsWith(invitePrefix)) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  }
  const shared = invite && invite !== 'invalid' ? invite : null;
  const solo = shared?.tracks.some(t => !t);
  return <>
    {s.guest && <div className="guest-strip">
      <span><strong>Guest duet</strong> · {s.piece.tracks.every(Boolean) ? 'Share both parts to send your reply.' : 'Record the open part, then share your reply.'}</span>
      <button disabled={!available} onClick={() => setLeaving(true)}>Exit duet</button>
    </div>}
    <dialog className="invitation incoming" ref={dialog} aria-labelledby="invite-heading" onClose={dismiss}>
      <small>KALAVERSE · SCAN &amp; DUET</small>
      <h2 id="invite-heading">{leaving ? 'Leave this duet?' : shared ? headline(shared.tracks) : 'Incomplete duet link'}</h2>
      {shared && <>
        <svg viewBox="0 0 300 300" role="img" aria-label="Motion print of the invite">
          <g dangerouslySetInnerHTML={{__html:rosette(shared.tracks)}}/>
        </svg>
        <strong>{shared.title || 'Untitled duet'}</strong>
        <p>{solo ? 'Watch the first part. Record your answer with a finger or keys 1–4.' :
          'Watch both puppets, then pick one to record a new part.'}</p>
        <p>{s.guest ? 'Joining will replace your current guest duet. Save your reply first.' :
          'Your own draft stays separate. Save or share your reply before leaving.'}</p>
        <button className="gold" onClick={() => { s.join(shared); dialog.current?.close(); }}>
          <Play size={16} fill="currentColor"/>Play {solo ? shared.tracks[0] ? 'Raja' : 'Rani' : 'duet'} · 8s
        </button>
      </>}
      {leaving && <>
        <p>Guest edits are temporary. Save a duet file or copy your link before leaving.</p>
        <button className="gold" onClick={() => { s.leave(); dialog.current?.close(); }}>Return to my draft</button>
      </>}
      {invite==='invalid' && <p>Ask for a fresh link or a duet file. Your work is safe.</p>}
      <button onClick={() => dialog.current?.close()}>{shared ? 'Decline' : leaving ? 'Keep editing' : 'Close'}</button>
    </dialog>
  </>;
}
