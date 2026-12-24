'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Download, FolderOpen, Link2, Maximize2, Play, Plus, Square, Trash2, Undo2, Volume2, VolumeX } from 'lucide-react';
import { blank, maxScenes, maxStoryBytes, moves, parseStory, readStoryHash, saveStory, skies, speakers, storyHash, templates, type Scene, type Story } from '@/lib/show/story';
import { VideoExport } from './VideoExport';
import { Stage } from './stage/Stage';
import { scriptLanguage, useStoryPlayer } from './useStoryPlayer';

const storageKey = 'kalaverse.story.1';
const templateNames = {kite:'पतंग और चाँद · Hindi audio', english:'The kite and the moon', jewel:'खोया नीलम · Hindi audio', blank:'New blank story'};

export function StoryCreator({entry}: {entry:string}) {
  const screen = useRef<HTMLDialogElement>(null);
  const [presenting, setPresenting] = useState(false);
  const [story, setStory] = useState<Story>(templates.kite);
  const [index, select] = useState(0);
  const [previous, setPrevious] = useState<{story:Story;index:number} | null>(null);
  const [ready, setReady] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const [shared, setShared] = useState(false);
  const [notice, setNotice] = useState('');
  const [link, setLink] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const {scenes} = story;
  const scene = scenes[index];
  const player = useStoryPlayer(scenes,index,select);
  const {playing} = player;
  const locked = !ready || loading || playing;
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    if (entry) {
      try {
        setStory(readStoryHash(entry));
        setShared(true);
        setReady(true);
        return;
      } catch { setNotice('This story link is incomplete. Ask for another link or a story file.'); }
    }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setStory(parseStory(saved));
    } catch { setVolatile(true); }
    setReady(true);
  }, [entry]);

  useEffect(() => {
    if (!ready || volatile || shared) return;
    try { localStorage.setItem(storageKey,saveStory(story)); }
    catch { setVolatile(true); }
  }, [story,ready,shared,volatile]);

  function change(next: Story, at = index, remember = false) {
    if (remember) setPrevious({story,index});
    setStory(next);
    select(at);
    setNotice('');
    setLink('');
  }
  function edit(patch: Partial<Scene>) {
    change({...story,scenes:scenes.map((s,i)=>i===index ? {...s,...patch} : s)});
  }
  function insert(copy: boolean) {
    const next = [...scenes];
    next.splice(index+1,0,copy ? {...scene} : {...blank,sky:scene.sky});
    change({...story,scenes:next},index+1,true);
  }
  function shift(delta: number) {
    const next = [...scenes];
    const to = index+delta;
    [next[index],next[to]] = [next[to],next[index]];
    change({...story,scenes:next},to,true);
  }
  function download() {
    const a=document.createElement('a');
    a.download='KalaVerse-story.json';
    a.href=URL.createObjectURL(new Blob([saveStory(story)],{type:'application/json'}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  async function open(f: File) {
    setLoading(true);
    try {
      if (f.size>maxStoryBytes) throw Error();
      change(parseStory(await f.text()),0,true);
      setNotice('Story opened. Undo restores the previous story.');
    } catch { setNotice('Choose a KalaVerse story JSON file under 12 KB.'); }
    finally { setLoading(false); }
  }
  async function share() {
    let url: string;
    try { url = location.origin+location.pathname+storyHash(story); }
    catch { setNotice('Could not share. Check your text for unsupported characters.'); return; }
    setLink(url);
    try { await navigator.clipboard.writeText(url); setNotice('Story link copied. Anyone with it can read and remix your script.'); }
    catch { setNotice('Select and copy the link. Anyone with it can read and remix your script.'); }
  }
  function play(single:boolean) {
    setNotice('');
    player.play(single);
    if (!screen.current?.open && stage.current && stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({block:'start'});
  }
  const n = index+1;
  const title = story.title.trim() || 'Untitled story';
  const performanceView = <>
      <Stage live curtainsOpen energy={0.72} sunset={0.25} bus={player.bus} sky={scene.sky}
        label={'Scene '+n+' / '+scenes.length} />
      <div className="dialogue" aria-live="polite" aria-atomic="true">
        <strong>{scene.speaker}</strong>
        <span lang={scriptLanguage(scene.line)} dir="auto">{scene.line || (playing ? '⋯' : 'Write a line or leave this scene silent.')}</span>
      </div>
      <div className="story-player">
        {playing ? <button className="hot" onClick={player.stop}><Square size={15} fill="currentColor"/>Stop story</button>
          : <button className="gold" disabled={locked} onClick={()=>play(false)}><Play size={16} fill="currentColor"/>Play story</button>}
        {!presenting && <button disabled={locked} onClick={()=>play(true)}>Preview scene</button>}
        <button aria-label="Story voice" aria-pressed={player.sound} onClick={()=>player.setSound(!player.sound)}>
          {player.sound ? <Volume2 size={18}/> : <VolumeX size={18}/>}</button>
        <span className="story-time">{Math.floor(player.elapsed/1000)} / {player.total}s</span>
      </div>
  </>;
  return <main className="studio-grid creator">
    <section ref={stage} className="workbench" aria-label="Story stage">
      <div className="line-title">
        <h2 dir="auto">{title}</h2>
        <div className="film-actions">
          <VideoExport story={story} disabled={locked} sound={player.sound}/>
          <button className="present" disabled={locked} onClick={()=>{
            screen.current?.showModal();
            setPresenting(true);
            play(false);
          }}><Maximize2 size={15}/>Present</button>
        </div>
      </div>
      {!presenting && performanceView}
      <dialog className="performance-screen" aria-label="Story presentation" ref={screen}
        onClose={()=>{player.stop(); setPresenting(false);}}>
        <div className="screen-content">
          <div className="line-title"><h2 dir="auto">{title}</h2>
            <button onClick={()=>screen.current?.close()}>Exit</button>
          </div>
          {presenting && performanceView}
        </div>
      </dialog>
      <audio ref={player.audio} preload="none"/>
      <progress aria-label="Story progress" value={player.elapsed} max={player.total*1000}/>
      <div className="story-meta"><span>{player.sound ? player.source : 'Voice off'}</span>
        <span>{shared ? 'Shared copy · save before leaving' : volatile ? 'Storage unavailable · save a file' : 'Autosaved in this browser'}</span>
      </div>
      <div className="storyboard" aria-label="Storyboard">
        {scenes.map((s,i)=><button key={i} aria-label={'Scene '+(i+1)+' · '+s.speaker}
          data-sky={s.sky} aria-pressed={index===i} disabled={locked} onClick={()=>select(i)}>
          <span>{String(i+1).padStart(2,'0')} · {s.seconds}s</span><strong>{s.speaker}</strong>
        </button>)}
        <button className="new-scene" aria-label="Add scene" disabled={locked || scenes.length>=maxScenes} onClick={()=>insert(false)}><Plus size={20}/>Add</button>
      </div>
    </section>
    <aside className="script-panel">
      <div className="line-title"><h2>Story Creator</h2>
        <button aria-label="Undo or redo scene change" title="Undo or redo scene change" disabled={locked || !previous}
          onClick={()=>previous && change(previous.story,previous.index,true)}><Undo2 size={16}/></button>
      </div>
      <fieldset disabled={locked}>
        <label>Start from
          <select value="" onChange={e=>change(templates[e.target.value as keyof typeof templates],0,true)}>
            <option value="" disabled>Choose a template…</option>
            {Object.entries(templateNames).map(([value,label])=><option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Story title<input dir="auto" value={story.title} maxLength={56} placeholder="Name your story"
          onChange={e=>change({...story,title:e.target.value})}/></label>
        <div className="scene-heading"><b>Scene {n}</b>
          <button aria-label="Move scene earlier" disabled={!index} onClick={()=>shift(-1)}><ArrowLeft size={16}/></button>
          <button aria-label="Move scene later" disabled={n===scenes.length} onClick={()=>shift(1)}><ArrowRight size={16}/></button>
          <button aria-label="Duplicate scene" disabled={scenes.length>=maxScenes} onClick={()=>insert(true)}><Copy size={15}/></button>
          <button aria-label="Delete scene" disabled={scenes.length===1}
            onClick={()=>change({...story,scenes:scenes.filter((_,i)=>i!==index)},Math.min(index,scenes.length-2),true)}><Trash2 size={15}/></button>
        </div>
        <div className="speaker-row" role="group" aria-label="Speaker">
          {speakers.map(s=><button key={s} aria-pressed={s===scene.speaker} onClick={()=>edit({speaker:s})}>{s}</button>)}
        </div>
        <label>Dialogue <small>{scene.line.length}/120</small>
          <textarea dir="auto" maxLength={120} rows={2} value={scene.line}
            placeholder="अपनी कहानी लिखें · Write a line" onChange={e=>edit({line:e.target.value})}/>
        </label>
        <div className="puppet-pair">
          {(['raja','rani'] as const).map((role,i)=><label key={role}>{i?'Rani':'Raja'} move
            <select value={scene[role]} onChange={e=>{
              const move=e.target.value as Scene['raja'];
              edit({[role]:move});
              player.tryMove(i===0?0:1,move);
            }}>{moves.map(m=><option key={m} value={m}>{m[0].toUpperCase()+m.slice(1)}</option>)}</select>
          </label>)}
        </div>
        <div className="backdrops" role="group" aria-label="Backdrop">
          {skies.map(s=><button key={s} data-sky={s} aria-pressed={scene.sky===s} onClick={()=>edit({sky:s})}>{s}</button>)}
        </div>
        <label className="duration">Duration
          <input type="range" min="2" max="12" step="1" value={scene.seconds} onChange={e=>edit({seconds:Number(e.target.value)})}/>
          <span>{scene.seconds}s</span>
        </label>
        <div className="story-files">
          <button className="gold" onClick={share}>{link && notice.includes('copied') ? <Check size={16}/> : <Link2 size={16}/>}Copy story link</button>
          <button onClick={download}><Download size={15}/>Save story</button>
          <button onClick={()=>file.current?.click()}><FolderOpen size={15}/>Open story</button>
          <input hidden type="file" ref={file} accept="application/json,.json" onChange={e=>{
            const f=e.target.files?.[0]; e.target.value=''; if(f) void open(f);
          }}/>
        </div>
        {link && <input aria-label="Story link" readOnly value={link} onFocus={e=>e.target.select()}/>}
      </fieldset>
      <p role="status">{notice || (shared ? 'Your own draft is safe. Save or copy this version before leaving.' :
        'Up to 8 scenes. A shared link includes your script and movements.')}</p>
    </aside>
  </main>;
}
