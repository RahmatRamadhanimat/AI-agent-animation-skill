import {sampleFace,attachFace} from './wajah.mjs';
import * as T from 'three';
import {createAvatarKit} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {ease,idle,pose} from './gerak.mjs';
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
const sun=new T.DirectionalLight(0xffecd2,2.14);
sun.position.set(-3,5,3.5);
sun.castShadow=true;
sun.shadow.mapSize.set(768,768);
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.2,far:16});
sun.shadow.normalBias=.009;
sun.shadow.bias=-.0002;
const rim=new T.DirectionalLight(0xffc179,2.3);
rim.position.set(1.4,2,-3);
const fill=new T.HemisphereLight(0xe1faff,0xffcfb4,1.6);
const bounce=new T.DirectionalLight(0xffe4ce,.48);
bounce.position.set(1.7,1.5,4);
scene.add(sun,rim,fill,bounce);
scene.fog=new T.FogExp2(0x451a29,.072);
kedai(SET);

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
const [a,b]=await Promise.all(['jalu','nara'].map(async name=>{
  const response=await fetch('./'+name+'.json');
  if (!response.ok) throw new Error('Profil tidak tersedia '+name);
  return spawn(kit,ct,await response.json());
}));

const drawA=attachFace(a), drawB=attachFace(b);
const text=document.querySelector('#teks');
const [,price,shock]=timeline.lines;
import {plan} from './rencana.mjs';
import {actorTrack,grip} from './akting.mjs';
import {lighting,relight} from './cahaya.mjs';
import {project,caption} from './proyeksi.mjs';
import {priceCard,lens} from './properti.mjs';
import {boundsIn,overlaps} from './bentur.mjs';

const scenePlan=plan(timeline);
const cameraAt=cameraPlan(scenePlan.shots,frames);
const lightAt=lighting(T,[
  {at:0,mood:'sore'},{at:63,mood:'akrab'},{at:105,mood:'akrab'},
  {at:114,mood:'tegang'},{at:126,mood:'tegang'},{at:138,mood:'akrab'},
  {at:179,mood:'sore'}
]);
const {group:board,sign}=priceCard(SET,b.identity.skin);
const hold=grip(T,b.arm_R,board,[-.092,0,-.365]);
const render=lens(renderer,scene,camera,width,Math.round(width*9/16));
const playA=actorTrack(sampleFace,timeline,'jalu',{blinks:[12,47,93,151],beats:[
  {at:0,end:28,mood:'sedih',look:.33,down:.6},
  {at:16,end:78,mood:'penasaran'},
  {at:72,end:107,mood:'ramah',down:.32},
  {at:104,end:150,mood:'kaget',look:.85},
  {at:143,end:180,mood:'sedih',look:.35,down:.49}
]});
const playB=actorTrack(sampleFace,timeline,'nara',{side:-1,blinks:[19,73,120,172],beats:[
  {at:0,end:32,mood:'ramah'},
  {at:33,end:83,mood:'penasaran',look:-.63},
  {at:79,end:117,mood:'netral'},
  {at:112,end:180,mood:'jahil'}
]});
const subjects={jalu:a.neck,nara:b.neck,harga:sign};
function setFrame(f,paint=true,settings={}){
  const t=f/FPS;
  const j=playA(f),n=playB(f);
  const lift=ease(f,71,90)-ease(f,111,134);
  const recoil=Math.sin(Math.PI*ease(f,107,129));
  const point=Math.sin(Math.PI*ease(f,133,166));
  const idleA=idle([-.81,0],.98),idleB=idle([.81,0],-1.04);
  idleA.lean=j.lean+.073*recoil;
  idleB.lean=n.lean;
  pose(a,t,idleA,{head:.36-.16*recoil,nod:j.nod,
    waveR:{outward:.12*j.arm+.25*recoil,forward:-1.88*j.arm-.52*recoil},
    waveL:{outward:.21*recoil,forward:-.11*j.arm-.56*recoil}});
  pose(b,t,idleB,{head:-.31+.1*lift,nod:n.nod,
    waveL:{outward:.09+.33*point,forward:-.34*n.arm-1.19*point},
    waveR:{outward:.45-.28*lift,forward:-.28-1.36*lift-.085*Math.sin(9*t)*lift}});
  a.neck.rotation.y=j.tilt;
  b.neck.rotation.y=n.tilt;
  drawA(j.face);drawB(n.face);
  for(const fn of after)fn(f);
  const gap=hold(-2.87+2.34*lift,.024*lift,1.62*(1-lift)+.045*Math.sin(6*t)*lift);
  const line=timeline.lines.find(c=>c.start<=f&&f<c.end);
  text.textContent=line?.text??'';
  text.dataset.role=line?.role??'';
  text.style.bottom=(settings.bottom??.135)*100+'%';
  const shot=cameraAt(f,[-.81,0,1.185],[.81,0,1.086]);
  if(shot.kind==='reaction-b'&&f<shock.start){
    shot.target=[.54,0,1.01];shot.position=[-.36,-1.54,1.21];shot.fov=33-ease(f,70,106)*1.4;
    shot.focus=1.71;
  }else if(shot.kind==='reaction-a'&&f>=price.end-4){
    shot.target=[-.83,0,1.20];
    shot.fov=36.9-1.1*recoil;
  }else if(shot.kind==='reaction-b'){
    shot.fov=37.5;
    shot.target[2]-=.04;
  }
  camera.zoom=settings.zoom??1;
  applyCamera(camera,shot);
  relight(lightAt(f),{key:sun,rim,fill,renderer});
  bounce.intensity=.38+1.26*(ease(f,105,114)-ease(f,126,138));
  if(paint)render(shot.focus);
  return gap;
}

window.qcFrame=(frame,shot,paint=false)=>{
  const gap=setFrame(frame,paint,shot);
  if(gap>.0001)throw new Error('Pegangan bergeser '+frame);
  if(paint)return frame;
  const fokus=[...shot.focus],kotak={};
  if(frame>=85&&frame<107)fokus.push('harga');
  for(const key of fokus)kotak[key]=project(T,camera,subjects[key]);
  if(timeline.lines.some(c=>frame>=c.start&&frame<c.end)){
    fokus.push('subtitle');kotak.subtitle=caption(text);
  }
  const tembus=overlaps([boundsIn(T,SET,a.root,'Jalu'),boundsIn(T,SET,b.root,'Nara')],.0001);
  tembus.push(...overlaps([boundsIn(T,SET,board,'Papan'),boundsIn(T,SET,a.neck,'Jalu'),
    boundsIn(T,SET,b.neck,'Nara')],.0001));
  return {frame,fokus,kotak,tembus};
};
const audio=new Audio('./audio_master.wav'), button=document.querySelector('button');
const seek=t=>setFrame(Math.max(0,Math.min(frames-1,Math.floor(t*FPS+1e-6))));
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