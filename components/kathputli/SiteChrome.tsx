'use client';
import { useRef } from 'react';
import { Camera, CameraOff, Info, X } from 'lucide-react';
import { BrandMark } from './Decor';

export function SiteHeader({ studio, switchMode, camera, toggle, busy }: {
  studio: boolean; switchMode: (studio: boolean) => void;
  camera: boolean; toggle: () => void; busy: boolean;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  return <header className="topbar">
    <div className="brand"><BrandMark className="w-12"/><div><h1>KalaVerse</h1><span>RAJASTHAN · KATHPUTLI</span></div></div>
    <nav aria-label="Workspace">
      <button aria-pressed={studio} disabled={busy} onClick={()=>switchMode(true)}>Duet Studio</button>
      <button aria-pressed={!studio} disabled={busy} onClick={()=>switchMode(false)}>Story Theatre</button>
    </nav>
    <div className="utilities">
      <button aria-pressed={camera} onClick={toggle}>{camera ? <Camera size={18}/> : <CameraOff size={18}/>}Camera {camera?'on':'off'}</button>
      <button aria-label="About KalaVerse" disabled={busy} onClick={()=>dialog.current?.showModal()}><Info size={20}/></button>
    </div>
    <dialog ref={dialog} aria-label="About KalaVerse">
      <button className="float-right" aria-label="Close" onClick={()=>dialog.current?.close()}><X size={17}/></button>
      <h2>Playing the strings</h2>
      <p>Kathputli is a string puppet tradition of Rajasthan. This digital interpretation explores how a gesture can become both music and a picture.</p>
      <p>Start with Play duet. Select a puppet and record for eight seconds. Drag across the stage or use keys 1–4 for a wave, bow, jump or twirl. Your partner’s track stays in time.</p>
      <p>Try Story Theatre for guided hand exercises. Camera access is optional. Hand tracking runs locally and loads its model over the internet. Only the latest puppet poses and title are saved in this browser.</p>
      <p>Built by Sajal Goyal on <a href="https://github.com/anandwana001/kathputli-app" target="_blank" rel="noreferrer">anandwana001’s Kathputli app</a>. The original stage, puppet rig and lessons are adapted here. KalaVerse adds duet recording, musical mapping, motion prints and file exchange.</p>
      <a href="/credits.txt" target="_blank" rel="noreferrer">Credits and licences</a>
    </dialog>
  </header>;
}
