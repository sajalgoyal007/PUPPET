import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import { PaperDefs } from '@/components/kathputli/paper/Paper';
import { Puppet } from '@/components/kathputli/puppets/Puppet';
import { StageBackdrop, StageFront, FestivalKites } from '@/components/kathputli/stage/StageScene';
import { sceneAt, type Story, type Sky } from '@/lib/show/story';
import { storyPose } from '@/lib/show/motion';
import type { PuppetPose } from '@/lib/show/puppet-pose';
import { sizes, wrapText, type Layout } from './plan';

type Ctx = CanvasRenderingContext2D;
const cream = '#fff2da', gold = '#ffcd76';
const family = '"Baloo 2 Variable",sans-serif';
const font = (size:number) => '550 '+size+'px '+family;

function surface(width:number,height:number) {
  const canvas = document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  if (!ctx) throw Error('The browser could not create a drawing surface.');
  return ctx;
}

// Render only our own vector components in a detached tree. No screen, browser UI,
// camera frames, arbitrary SVG or user-supplied HTML enter the encoder.
function vectorRenderer(width:number,height:number) {
  const host = document.createElement('div');
  const root = createRoot(host);
  const serializer = new XMLSerializer();
  let definitions = '';
  async function draw(layer: ReactNode) {
    flushSync(()=>root.render(<><PaperDefs/><svg width={width} height={height} viewBox="0 0 1000 560">
      {layer}
    </svg></>));
    if (!definitions) definitions=serializer.serializeToString(host.querySelector('defs')!);
    const markup = serializer.serializeToString(host.lastElementChild!).replace(/^(<svg[^>]*>)/,'$1'+definitions);
    const url=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}));
    try {
      const image=new Image();
      image.src=url;
      await image.decode();
      return image;
    } finally { URL.revokeObjectURL(url); }
  }
  async function still(layer:ReactNode) {
    const ctx = surface(width,height);
    ctx.drawImage(await draw(layer),0,0);
    return ctx.canvas;
  }
  return {draw,still,dispose:()=>root.unmount()};
}

function lettering(ctx:Ctx, text:string, x:number, y:number, width:number, height:number, size:number, color:string) {
  if (!text.trim()) return;
  let lines:string[];
  do {
    ctx.font=font(size);
    lines=wrapText(text,width,s=>ctx.measureText(s).width);
    if (lines.length*size*1.28<=height || size<=14) break;
    size-=2;
  } while (size>0);
  ctx.fillStyle=color;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  lines.forEach((line,i)=>ctx.fillText(line,x,y+(i-(lines.length-1)/2)*size*1.28,width));
}

function trim(ctx:Ctx,y:number) {
  const w=ctx.canvas.width;
  ctx.fillStyle='#e9aa57';
  ctx.fillRect(0,y,w,2);
  for(let x=0;x<w+16;x+=24){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.PI/4);
    ctx.fillStyle=x%48?'#c56a41':'#ffda8d';
    ctx.fillRect(-4,-4,8,8);
    ctx.restore();
  }
}

// Cache the title and dialogue once per scene, including the line breaks. Keep
// the puppets full size in portrait by cropping the outer sides of the set.
function frameArt(story:Story,index:number,layout:Layout,y:number,stageHeight:number) {
  const {width:w,height:h}=sizes[layout];
  const tall=layout==='portrait';
  const ctx=surface(w,h);
  const scene=story.scenes[index];
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#43132b');
  gradient.addColorStop(.5,'#751d35');
  gradient.addColorStop(1,'#260c22');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#ffc07324';
  for (let i=0;i<w;i+=28) for (let j=0;j<h;j+=28) {
    if (tall ? j>94 && j<h-105 : i>86 && i<w-86) continue;
    ctx.beginPath();
    ctx.arc(i+(j%56?14:0),j,2,0,Math.PI*2);
    ctx.fill();
  }
  const title=story.title.trim()||'Untitled story';
  if(tall) {
    lettering(ctx,'✦    K A L A V E R S E    ✦',w/2,110,w-80,46,25,gold);
    lettering(ctx,title,w/2,195,w-80,120,54,cream);
  }
  const bottom=y+stageHeight;
  trim(ctx,bottom);
  if(tall) trim(ctx,y);
  const labelY=tall ? bottom+63 : bottom+30;
  const label=scene.speaker.toUpperCase();
  const tint=scene.speaker==='Rani'?'#ff9d8a':gold;
  lettering(ctx,label,w/2,labelY,290,42,tall?28:22,tint);
  for(const side of [-1,1]) {
    ctx.fillStyle=tint;
    ctx.fillRect(w/2+side*118-25,labelY-2,50,2);
  }
  lettering(ctx,scene.line,w/2,tall?bottom+197:bottom+88,tall?w-108:w-120,tall?222:100,tall?46:38,cream);
  return ctx.canvas;
}

export async function createPainter(story: Story,layout: Layout,signal: AbortSignal) {
  const {width,height}=sizes[layout];
  const tall=layout==='portrait';
  const sw=tall?1020:1000;
  const sh=Math.round(sw*0.56);
  const x=(width-sw)/2, y=tall?275:0;
  const ctx=surface(width,height);
  const renderer=vectorRenderer(sw,sh);
  try {
    await Promise.all([document.fonts.load(font(40),'Raja'),document.fonts.load(font(40),'कहानी')]);
    const skies = new Map<Sky,HTMLCanvasElement>();
    for (const sky of new Set(story.scenes.map(s=>s.sky))) {
      signal.throwIfAborted();
      skies.set(sky,await renderer.still(<StageBackdrop sky={sky} sunset={0.25} still/>));
    }
    const front=await renderer.still(<StageFront curtainsClosed={false}/>);
    const kites=skies.has('Kites')?await renderer.still(<FestivalKites/>):null;
    const duration=story.scenes.reduce((sum,s)=>sum+s.seconds,0);
    let previous=-1;
    let art:HTMLCanvasElement;
    let raja:PuppetPose|undefined, rani:PuppetPose|undefined;
    async function draw(time:number) {
      const {index,start}=sceneAt(story.scenes,time*1000)!;
      const scene=story.scenes[index];
      if (previous!==index) {
        art=frameArt(story,index,layout,y,sh);
        previous=index;
      }
      raja=storyPose(scene,0,time,time-start/1000,raja);
      rani=storyPose(scene,1,time,time-start/1000,rani);
      const puppets=await renderer.draw(<><Puppet kind="raja" pose={raja}/><Puppet kind="rani" pose={rani}/></>);
      signal.throwIfAborted();
      ctx.drawImage(art,0,0);
      ctx.drawImage(skies.get(scene.sky)!,x,y);
      if (scene.sky==='Kites' && kites) ctx.drawImage(kites,x+14*Math.sin(time),y+8*Math.cos(time*1.25));
      ctx.drawImage(puppets,x,y);
      ctx.drawImage(front,x,y);
      if (!tall) {
        ctx.fillStyle='#280d22ed';
        ctx.beginPath();
        ctx.roundRect(width/2-270,9,540,50,23);
        ctx.fill();
        lettering(ctx,story.title.trim()||'Untitled story',width/2,36,494,44,28,gold);
      }
      const lineY=tall?height-98:height-14;
      const margin=tall?64:140;
      ctx.fillStyle='#784154';
      ctx.fillRect(margin,lineY,width-2*margin,4);
      ctx.fillStyle=gold;
      ctx.fillRect(margin,lineY,(width-2*margin)*time/duration,4);
    }
    return {canvas:ctx.canvas,draw,dispose:renderer.dispose};
  } catch (error) { renderer.dispose(); throw error; }
}
