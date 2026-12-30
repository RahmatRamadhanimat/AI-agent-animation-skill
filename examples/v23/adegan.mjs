import {sampleFace,attachFace} from './wajah.mjs';
import * as T from 'three';
import {createAvatarKit} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {ease,idle,pose} from './gerak.mjs';
import {applyCamera} from './kamera.mjs';

const scene=new T.Scene(), SET=new T.Group(), camera=new T.PerspectiveCamera(37,16/9,.04,40);
SET.rotation.x=-Math.PI/2;
scene.add(SET);
scene.background=new T.Color('#ffd794');
scene.fog=new T.FogExp2(0xffc190,.044);
const width=Math.min(1920,Math.round(Math.min(innerWidth,innerHeight*16/9)));
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(width,Math.round(width*9/16),false);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.07;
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
scene.add(sun,rim,new T.HemisphereLight(0xe1faff,0xffcfb4,1.6));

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
import {buildWorld} from './dunia.mjs';
import {boundsIn,overlaps} from './bentur.mjs';
import {impactFX,portalFX} from './efek.mjs';
import {cube,rider} from './properti.mjs';

const params=new URLSearchParams(location.search);
const load=async path=>(await fetch(path)).json();
const plan=await load('denah.json'), sim=await load('gerak-es.json');
const world=buildWorld(T,SET,plan);
const {ice,update}=cube(SET,sim),ride=rider(SET);
const hit=sim.events[0].frame;
const portal=portalFX(T,SET,sim.body.center,{open:sim.portalStart,release:sim.start/FPS});
const burst=impactFX(T,SET,sim.events);
const lamp=new T.PointLight(0x50edff,0,3.5,2);
SET.add(lamp);
const disk=new T.CircleGeometry(1,32);
function shade(x,y,z,rx,ry){
  for(let i=1;i<=5;i++){
    const o=new T.Mesh(disk,new T.MeshBasicMaterial({color:0x271534,transparent:true,opacity:.082,depthWrite:false}));
    const scale=.45+i*.12;
    o.scale.set(rx*scale,ry*scale,1);
    o.position.set(x,y,z);SET.add(o);
  }
}
for(const sign of [-1,1])shade(1.34*sign,.03,.002,.37,.55);
shade(0,0,.001,.90,.52);

function acting(frame){
  const t=frame/FPS;
  const glance=ease(frame,62,79)-ease(frame,87,99);
  const flinch=Math.sin(Math.PI*ease(frame,hit-1,hit+16));
  const ask=Math.sin(Math.PI*ease(frame,20,55));
  const reply=Math.sin(Math.PI*ease(frame,146,188));
  pose(a,t,idle([-1.34,.03],.93),{head:.40-.08*ask,
    waveR:{outward:.18*ask,forward:-1.34*ask},
    nod:.08*ask-.53*glance-.20*flinch+.12*ease(frame,111,132)});
  pose(b,t,idle([1.34,.03],-1.00),{head:-.32+.15*reply,
    waveL:{outward:.17*reply,forward:-.92*reply},
    nod:-.27*glance+.12*Math.sin(Math.PI*ease(frame,163,185))});
  a.arm_R.rotation.y+=flinch*.71;
  a.arm_L.rotation.y-=flinch*.71;
}
function shotAt(f){
  if(f<22)return [[.3,-4.07,1.68],[0,0,.87],35];
  if(f<63)return [[-.10,-1.61,1.36],[-1.23,.03,1.02],32-ease(f,22,62)*2];
  if(f<hit+8)return [[-.38+.53*ease(f,63,hit),-4.20,1.17],[0,0,1.43],43];
  if(f<137)return [[.79,-2.77,1.56],[0,0,1.08],32+ease(f,106,136)*3];
  if(f<190)return [[.08,-1.8,1.48],[1.24,.03,.98],31-ease(f,137,189)*2];
  return [[0,-3.91,1.57],[0,0,.85],36];
}
function setFrame(frame,paint=true,settings={}){
  const t=frame/FPS;
  acting(frame);
  drawA(sampleFace(timeline,'jalu',frame,{mood:frame<63?'ramah':frame<83?'penasaran':'kaget',
    blinks:[14,56,hit+1,161],look:.54}));
  drawB(sampleFace(timeline,'nara',frame,{mood:frame>152?'jahil':'netral',blinks:[25,79,139,198],look:-.55}));
  for(const fn of after)fn(frame);
  const fx=burst(t), power=portal(t);
  update(frame,fx.energy);
  ride(t,plan.room.back+1.85);
  lamp.position.set(0,-.39,Math.min(2.1,ice.position.z+.22));
  lamp.intensity=power*2.7+fx.energy*8;
  const [position,target,fov]=shotAt(frame);
  camera.zoom=settings.zoom??1;
  applyCamera(camera,{position:position.map((v,i)=>v+fx.offset[i]),target,fov:fov+fx.energy*4});
  const line=timeline.lines.find(c=>frame>=c.start&&frame<c.end);
  text.textContent=line?.text??'';
  text.dataset.role=line?.role??'';
  text.style.bottom=settings.bottom==null?'':settings.bottom*100+'%';
  if(paint)renderer.render(scene,camera);
  return frame;
}
// Audit semua pose tanpa membayar biaya render WebGL untuk setiap frame.
window.auditScene=()=>{
  const issues=[];
  for(let f=0;f<frames;f++){
    acting(f);
    const actors=[boundsIn(T,SET,a.root,'jalu'),boundsIn(T,SET,b.root,'nara')];
    const pairs=overlaps([...world.solids,...actors,{...sim.body,center:sim.samples[f]}],.0001);
    if(pairs.length)issues.push({frame:f,pairs});
  }
  setFrame(0);
  return {issues,frames,props:world.propCount,contacts:sim.events.map(e=>e.frame)};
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
