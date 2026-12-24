'use client';
import { useRef } from 'react';
import { Camera, CameraOff, Info, X } from 'lucide-react';
import { BrandMark } from './Decor';

export type Workspace = 'duet' | 'theatre' | 'create';

export function SiteHeader({ workspace, switchMode, camera, toggle, busy }: {
  workspace: Workspace; switchMode: (mode: Workspace) => void;
  camera: boolean; toggle: () => void; busy: boolean;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  return <header className="topbar">
    <div className="brand"><BrandMark className="w-12"/><div><h1>KalaVerse</h1><span>RAJASTHAN · KATHPUTLI</span></div></div>
    <nav aria-label="Workspace">
      <button aria-pressed={workspace==='duet'} disabled={busy} onClick={()=>switchMode('duet')}>Duet Studio</button>
      <button aria-pressed={workspace==='theatre'} disabled={busy} onClick={()=>switchMode('theatre')}>Story Theatre</button>
      <button aria-pressed={workspace==='create'} disabled={busy} onClick={()=>switchMode('create')}>Story Creator</button>
    </nav>
    <div className="utilities">
      {workspace!=='create' && <button aria-pressed={camera} onClick={toggle}>{camera ? <Camera size={18}/> : <CameraOff size={18}/>}Camera {camera?'on':'off'}</button>}
      <button aria-label="About KalaVerse" disabled={busy} onClick={()=>dialog.current?.showModal()}><Info size={20}/></button>
    </div>
    <dialog ref={dialog} aria-label="About KalaVerse">
      <button className="float-right" aria-label="Close" onClick={()=>dialog.current?.close()}><X size={17}/></button>
      <h2>Playing the strings</h2>
      <p>Kathputli is a string puppet tradition of Rajasthan. This digital interpretation explores how a gesture can become both music and a picture.</p>
      <p>Start with Play duet. Select a puppet and record for eight seconds. Drag across the stage or use keys 1–4 for a wave, bow, jump or twirl. Your partner’s track stays in time.</p>
      <p>Try Story Theatre for guided hand exercises. Camera access is optional. Hand tracking runs locally and loads its model over the internet. Duet and story drafts are saved separately in this browser.</p>
      <p>In Story Creator, write a line for each scene, choose how both puppets move and play the story. Share a link with anyone you want to read or remix it.</p>
      <p>KalaVerse by Sajal Goyal adapts an open-source puppet stage and lessons. Here you can record a duet, turn motion into sound and prints, and exchange parts with another performer.</p>
      <a href="/credits.txt" target="_blank" rel="noreferrer">Credits and licences</a>
    </dialog>
  </header>;
}
