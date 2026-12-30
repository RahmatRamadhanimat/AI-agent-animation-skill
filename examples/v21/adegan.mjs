import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {createAvatarKit,EXPR} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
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
document.body.appendChild(renderer.domElement);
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
kedai(SET);

const after=[], FPS=24, frames=144;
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

const plan=cameraPlan([
  {start:0,end:48,kind:'pair',push:.029},
  {start:48,end:77,kind:'over-b',push:.079},
  {start:77,end:101,kind:'reaction-b',push:.093},
  {start:101,end:125,kind:'over-a',push:.025},
  {start:125,end:144,kind:'pair',push:-.04}
],frames);
const eye=rig=>[rig.root.position.x,rig.root.position.y,rig.scale*1.13];
function setFrame(frame) {
  const t=frame/FPS;
  const j=travel(t,{start:0,end:1.68,from:[-1.99,0],to:[-.8,0],scale:a.scale,steps:6});
  const n=idle([.8,0]);
  const turnA=turn(t,Math.PI/2,1.05,1.69,.42);
  const turnB=turn(t,.27,-1.01,2.48,.81);
  j.yaw=turnA.yaw;
  n.yaw=turnB.yaw;
  pose(a,t,j,{head:turnA.head+.305*ease(t,1.79,2.18),
    waveR:wave(t,1.85,1.6),nod:.09*Math.sin(Math.PI*ease(t,5.29,5.77))});
  pose(b,t,n,{head:turnB.head-.29*ease(t,2.82,3.32),
    waveL:wave(t,3.82,1.84),nod:.18*(1-ease(t,2.47,2.95))-.13*Math.sin(Math.PI*ease(t,3.15,3.9))});
  kit.setExpr(a,frame===29||frame===30 ? EXPR.sleep : frame<44 ? EXPR.smile : EXPR.laugh);
  kit.setExpr(b,frame<63 ? EXPR.smirk : frame<92 ? EXPR.surprised : frame<94 ? EXPR.sleep : EXPR.smile);
  for(const fn of after) fn(frame);
  const shot=plan(frame,eye(a),eye(b));
  applyCamera(camera,shot,blur);
  blur.enabled=shot.kind!=='pair';
  composer.render(0);
  return shot.kind;
}
window.animationInfo={width:1280,height:720,fps:FPS,frames};
let auto=!params.has('clean');
window.setAnimationTime=seconds=>{
  if(!Number.isFinite(seconds))throw new TypeError('Waktu harus berupa angka');
  auto=false;
  return setFrame(Math.max(0,Math.min(frames-1,Math.floor(seconds*FPS+1e-6))));
};
setFrame(0);
window.isReady=true;
const start=performance.now();
function play(now) {
  if(!auto) return;
  setFrame(Math.floor((now-start)*FPS/1000)%frames);
  requestAnimationFrame(play);
}
if(auto)requestAnimationFrame(play);
