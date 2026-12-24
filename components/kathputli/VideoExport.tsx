'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Film, Monitor, Smartphone, X } from 'lucide-react';
import type { Story } from '@/lib/show/story';
import { planVideo, sizes, type Layout } from '@/lib/video/plan';

type Movie = {url:string; ext:string; bytes:number};

export function VideoExport({ story, disabled, sound }: {story:Story;disabled:boolean;sound:boolean}) {
  const modal = useRef<HTMLDialogElement>(null);
  const job = useRef<AbortController | null>(null);
  const [layout,setLayout] = useState<Layout>('portrait');
  const [voice,setVoice] = useState(true);
  const [percent,setPercent] = useState<number|null>(null);
  const [error,setError] = useState('');
  const [movie,setMovie] = useState<Movie|null>(null);
  const busy = percent !== null;
  const { seconds,recorded,custom } = planVideo(story);
  const {width,height}=sizes[layout];
  const title = story.title.trim() || 'Untitled story';
  const basename = title.replace(/[^\p{L}\p{M}\p{N} _-]/gu,'').trim() || 'KalaVerse';

  useEffect(()=>()=>job.current?.abort(),[]);
  useEffect(()=>()=>{ if (movie) URL.revokeObjectURL(movie.url); },[movie]);

  function cancel() {
    job.current?.abort();
    job.current=null;
    setPercent(null);
  }

  async function render() {
    if (job.current) return;
    const controller=new AbortController();
    job.current=controller;
    setError('');
    setPercent(0);
    try {
      const {exportMovie}=await import('@/lib/video/encode');
      controller.signal.throwIfAborted();
      const result=await exportMovie(story,layout,voice,controller.signal,n=>{
        if (!controller.signal.aborted) setPercent(n);
      });
      if (!controller.signal.aborted) {
        setMovie({url:URL.createObjectURL(result.blob),ext:result.ext,bytes:result.blob.size});
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        const message=e instanceof Error ? e.message : '';
        setError(message.startsWith('Hindi audio') || message.startsWith('No compatible') ? message :
          'Could not create the video. Try a shorter story or a recent desktop Chrome or Edge browser.');
        console.error('Story export failed',e);
      }
    } finally {
      if (job.current===controller) { job.current=null; setPercent(null); }
    }
  }

  return <>
    <button className="export-trigger" disabled={disabled} onClick={()=>{
      setError('');
      setVoice(sound && !!recorded);
      modal.current?.showModal();
    }}><Film size={16}/>Export video</button>
    <dialog ref={modal} className="video-export" aria-labelledby="export-title"
      onClose={()=>{cancel();setMovie(null);}}>
      <button aria-label="Close video export" className="close-video" onClick={()=>modal.current?.close()}><X size={18}/></button>
      <small>KALAVERSE · {seconds} SEC · 24 FPS</small>
      <h2 id="export-title">{movie ? 'Your film is ready' : busy ? 'Making your film' : 'Export video'}</h2>
      <p className="film-title" dir="auto">{title}</p>
      {movie ? <>
        <video aria-label="Exported story preview" controls playsInline src={movie.url} preload="metadata"/>
        <p>{width} × {height} · {movie.ext.toUpperCase()} · {(movie.bytes/1048576).toFixed(1)} MB</p>
        <a className="download-film" href={movie.url} download={basename+'-'+layout+'.'+movie.ext}>
          <Download size={17}/>Download {movie.ext.toUpperCase()}</a>
        <button onClick={()=>setMovie(null)}>Change format</button>
      </> : busy ? <>
        <progress aria-label="Video export progress" max={100} value={percent}/>
        <p role="status">{percent===0 ? 'Preparing the stage…' : percent===99 ? 'Finishing the file…' : 'Rendering · '+percent+'%'}</p>
        <p>Keep this tab open. Your story stays on this device.</p>
        <button onClick={cancel}>Cancel export</button>
      </> : <>
        <div className="film-sizes" role="group" aria-label="Video layout">
          <button aria-pressed={layout==='portrait'} onClick={()=>setLayout('portrait')}>
            <Smartphone size={26}/><b>Vertical · 9:16</b><span>Reels &amp; Shorts</span>
          </button>
          <button aria-pressed={layout==='landscape'} onClick={()=>setLayout('landscape')}>
            <Monitor size={26}/><b>Wide · 16:9</b><span>YouTube &amp; slides</span>
          </button>
        </div>
        <label><input type="checkbox" disabled={!recorded} checked={voice} onChange={e=>setVoice(e.target.checked)}/>
          Include recorded Hindi narration</label>
        <p>{recorded ? recorded+' of '+story.scenes.length+' scenes have recorded audio. ' : ''}
          {voice && recorded ? (custom ? 'Custom lines use captions only.' : 'Captions included.') : 'This video will have captions and no sound.'}
          {' '}Device voices are for live playback only.</p>
        <p>{width} × {height} · MP4 when supported, otherwise WebM.</p>
        {error && <p role="alert">{error}</p>}
        <button className="gold" onClick={render}><Film size={17}/>Create video</button>
      </>}
    </dialog>
  </>;
}
