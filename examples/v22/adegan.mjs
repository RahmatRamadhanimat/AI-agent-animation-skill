import {presets,lookFor} from './variasi.mjs';
import {rigLabels,rigSwitcher,dimensionsFor} from './adaptor.mjs';
import {visualStyles,createVisualLayer,styleId} from './gaya.mjs';
import {sampleFace,attachFace} from './wajah.mjs';
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {createAvatarKit} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn,profile as actorProfile} from './profil.mjs';
import {ease,travel,idle,turn,wave,pose} from './gerak.mjs';
import {applyCamera,cameraPlan} from './kamera.mjs';
import {kedai} from './kedai.mjs';

const scene=new T.Scene(), SET=new T.Group(), camera=new T.PerspectiveCamera(37,16/9,.04,40);
SET.rotation.x=-Math.PI/2;
scene.add(SET);
scene.background=new T.Color('#194058');
const params=new URLSearchParams(location.search);
const width=Math.min(1920,Math.round(Math.min(innerWidth,innerHeight*16/9)));
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(width,Math.round(width*9/16),false);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.19;
document.querySelector("main").appendChild(renderer.domElement);
const composer=new EffectComposer(renderer);
composer.addPass(new RenderPass(scene,camera));
const blur=new BokehPass(scene,camera,{focus:2.5,aperture:.0035,maxblur:.009});
composer.addPass(blur);
composer.addPass(new OutputPass());

const sun=new T.DirectionalLight(0xffecd2,2.14);
sun.position.set(-3,5,3.5);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.2,far:16});
sun.shadow.normalBias=.009;
sun.shadow.bias=-.0002;
const rim=new T.DirectionalLight(0xffc179,2.3);
rim.position.set(1.4,2,-3);
scene.add(sun,rim,new T.HemisphereLight(0xe1faff,0xffcfb4,1.6));
const env=new T.Group();
SET.add(env);
kedai(env);
const visual=createVisualLayer(T);
let style=styleId(params.get('gaya')??undefined),lastFrame=0;

const timeline=await (await fetch('lipsync.json')).json();
const after=[], FPS=timeline.fps, frames=timeline.frames;
const kit=createAvatarKit({SET,FPS,L:{glow:1},afterFrame:f=>after.push(f),
  texture(canvas,{repeat=false}={}) {
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    if(repeat) texture.wrapS=texture.wrapT=T.RepeatWrapping;
    return texture;
  }
});
const wardrobe=document.documentElement.dataset.koleksi==='1'?[presets(0),presets(1)]:[];
const [a,b]=await Promise.all(['jalu','nara'].map(async (name,index)=>{
  const response=await fetch('./'+name+'.json');
  if (!response.ok) throw new Error('Profil tidak tersedia '+name);
  const person={actor:await response.json(),wardrobe:wardrobe[index]};
  const rig=spawn(kit,ct,lookFor(person).actor);
  rig.person=person;
  return rig;
}));

const actors=[a,b].map(rig=>({rig,root:rig.root}));
const switches=[rigSwitcher(a),rigSwitcher(b)];
let profile=params.get('rig')??'klasik';
function applyProfile(){
  for(const rig of [a,b]){
    const selected=lookFor(rig.person,style);
    rig.identity=actorProfile(selected.actor);
    rig.costume=selected.look;
  }
  for(const setRig of switches)setRig({profile},style);
}
applyProfile();
const drawA=attachFace(a), drawB=attachFace(b);
const text=document.querySelector('#teks');
const [order,price,shock,joke]=timeline.lines;
const plan=cameraPlan([
  {start:0,end:order.start+6,kind:'pair',push:.025},
  {start:order.start+6,end:price.start-3,kind:'over-b',push:.092},
  {start:price.start-3,end:shock.start-5,kind:'over-a',push:.05},
  {start:shock.start-5,end:joke.start-3,kind:'reaction-a',push:.12},
  {start:joke.start-3,end:frames-10,kind:'reaction-b',push:.045},
  {start:frames-10,end:frames,kind:'pair',push:-.035}
],frames);
const eye=rig=>[rig.root.position.x,rig.root.position.y,rig.scale*(rig.motion?.dimensions.eye??1.13)];
function setFrame(frame) {
  const t=frame/FPS;
  const j=travel(t,{start:0,end:.9,from:[-1.45,0],to:[-.8,0],scale:a.scale,steps:4});
  const n=idle([.8,0]);
  const turnA=turn(t,Math.PI/2,1.03,.92,.41);
  const turnB=turn(t,.22,-1.01,.81,.59);
  j.yaw=turnA.yaw;
  n.yaw=turnB.yaw;
  const recoil=Math.sin(Math.PI*ease(frame,shock.start-5,shock.start+10));
  const nodB=Math.sin(Math.PI*ease(frame,price.start,price.start+18));
  pose(a,t,j,{head:turnA.head+.29*ease(t,1,1.4),waveR:wave(t,.86,1.24),
    nod:.074*Math.sin(Math.PI*ease(t,2.1,2.61))-.196*recoil});
  pose(b,t,n,{head:turnB.head-.29*ease(t,1,1.45),waveL:{outward:.36*Math.sin(Math.PI*ease(frame,joke.start,joke.end)),forward:-.64*Math.sin(Math.PI*ease(frame,joke.start,joke.end))},
    nod:.139*(1-ease(t,.89,1.39))+.074*nodB+.065*Math.sin(Math.PI*ease(frame,joke.start,joke.end))});
  a.arm_R.rotation.y+=.39*recoil;
  a.arm_L.rotation.y-=.39*recoil;
  const attitudeA=frame<order.start?'ramah':frame<price.start?'penasaran':
    frame<shock.start-4?'netral':frame<joke.start+13?'kaget':'sedih';
  const attitudeB=frame<joke.start-4?'netral':'jahil';
  drawA(sampleFace(timeline,'jalu',frame,{mood:attitudeA,blinks:[18,87,158],look:.44}));
  drawB(sampleFace(timeline,'nara',frame,{mood:attitudeB,blinks:[19,75,130,176],look:-.47}));
  const line=timeline.lines.find(c=>frame>=c.start && frame<c.end);
  text.dataset.role=line?.role??'';
  text.textContent=line?.text??'';
  for(const fn of after) fn(frame);
  const shot=plan(frame,eye(a),eye(b));
  applyCamera(camera,shot,blur);
  blur.enabled=shot.kind!=='pair';
  visual.render(style,{scene,camera,actors,env},()=>composer.render(0));
  lastFrame=frame;
  return shot.kind;
}
const audio=new Audio('./audio_master.wav'), button=document.querySelector('button');
const seek=t=>setFrame(Math.max(0,Math.min(frames-1,Math.floor(t*FPS+1e-6))));
window.rigLabels=rigLabels;
window.setRigProfile=id=>{
  dimensionsFor({profile:id},style);
  profile=id;
  applyProfile();
  setFrame(lastFrame);
  return profile;
};
window.visualStyles=visualStyles;
window.setVisualStyle=id=>{
  style=styleId(id);
  applyProfile();
  setFrame(lastFrame);
  return style;
};
window.animationInfo={width:1280,height:720,fps:FPS,frames};
window.setAnimationTime=t=>{
  if (!Number.isFinite(t)) throw new TypeError('Waktu harus berupa angka');
  audio.pause();
  button.hidden=true;
  return seek(t);
};
function step() {
  if(audio.paused) return;
  seek(audio.currentTime);
  requestAnimationFrame(step);
}
button.onclick=async()=>{
  button.hidden=true;
  audio.currentTime=0;
  try { await audio.play();step(); }
  catch(err){button.hidden=false;throw err;}
};
audio.onended=()=>{setFrame(frames-1);button.textContent='Putar lagi';button.hidden=false;};
setFrame(0);
button.hidden=params.has('clean');
window.isReady=true;
