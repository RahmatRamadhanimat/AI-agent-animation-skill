import * as T from 'three';
import {createAvatarKit,EXPR} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {pose,idle,wave,ease} from './gerak.mjs';
import {catalog,build,dress,auditSet} from './aset.mjs';
import {boundsIn,overlaps} from './bentur.mjs';

const params=new URLSearchParams(location.search), clean=params.has('clean');
document.body.classList.toggle('clean',clean);
const select=document.querySelector('select'), info=document.querySelector('#info');
const button=document.querySelector('button');
for(const {id,group} of catalog)select.add(new Option(group+'  /  '+id,id));
const load=async id=>{
  if(window.gangData)return window.gangData[id];
  const response=await fetch(id+'.json');
  if(!response.ok)throw new Error('Berkas tidak ada '+id);
  return response.json();
};
const data=await load('gang'),profiles={jalu:await load('jalu'),nara:await load('nara')};
const fps=24,frames=192;
const scene=new T.Scene(),set=new T.Group(),camera=new T.PerspectiveCamera(34,16/9,.02,80);
set.rotation.x=-Math.PI/2;
scene.add(set);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const width=Math.min(innerWidth,1920);
renderer.setSize(width,Math.round(width*9/16),false);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
document.querySelector('main').append(renderer.domElement);
const sun=new T.DirectionalLight(0xffe3bb,2.6);
sun.position.set(-5,8,4);
sun.castShadow=true;
sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.2,far:26});
sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;
const rim=new T.DirectionalLight(0xffca8e,1.8);
rim.position.set(1,4,-4);
scene.add(sun,rim,new T.HemisphereLight(0xf4fcff,0xffd0ae,1.42));
const sets=new Map();
function get(id){
  if(sets.has(id))return sets.get(id);
  const group=catalog.find(row=>row.id===id)?.group;
  if(id&&!group)throw new Error('ID katalog tidak ditemukan '+id);
  const single=group==='pakaian'?{asset:'jalu',outfit:id}:{asset:id};
  const after=[], kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:f=>after.push(f),
    texture(canvas,{repeat=false}={}){
      const tex=new T.CanvasTexture(canvas);
      tex.colorSpace=T.SRGBColorSpace;
      if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
      return tex;
    }});
  const result=build(T,id?{version:1,items:[{id:'model',at:[0,0,0],...single}]}:data,item=>{
    const p=profiles[item.asset];
    return spawn(kit,ct,item.outfit?dress(p,item.outfit):p);
  });
  const {root}=result;
  if(!id){
    const floor=new T.Mesh(new T.BoxGeometry(42,9,.1),new T.MeshStandardMaterial({color:'#e5b985'}));
    floor.position.set(0,2.1,-.05);floor.receiveShadow=true;
    root.add(floor);
    for(let i=-6;i<=6;i++){
      const block=new T.Mesh(new T.BoxGeometry(1.82,2,6),new T.MeshStandardMaterial({color:['#86bfbd','#76a3b6','#f5cda3'][(i+12)%3]}));
      block.position.set(i*2,7,Math.cos(i*3)*1.21);
      root.add(block);
      const windowMat=new T.MeshStandardMaterial({color:'#376184'});
      for(let a=-1;a<=1;a++)for(let j=0;j<4;j++){
        const pane=new T.Mesh(new T.BoxGeometry(.32,.06,.38),windowMat);
        pane.position.set(i*2+a*.52,5.98,block.position.z+2.51-j*.71);
        root.add(pane);
      }
      const cap=new T.Mesh(new T.BoxGeometry(1.88,2.05,.15),windowMat);
      cap.position.set(i*2,7,block.position.z+3);
      root.add(cap);
    }
  }
  if(!id){
    for(const height of [3.88,4.08,4.15]){
      const curve=new T.QuadraticBezierCurve3(new T.Vector3(-9,3,height+.74),
        new T.Vector3(1,3,height-1),new T.Vector3(9,3,height+.74));
      root.add(new T.Mesh(new T.TubeGeometry(curve,30,.014,5),new T.MeshBasicMaterial({color:'#334257'})));
    }
  }
  set.add(root);
  const box=boundsIn(T,set,root,'model');
  const pack={...result,after,kit,box};
  sets.set(id,pack);
  return pack;
}
let current;
function choose(id){
  const next=get(id);
  if(current)current.root.visible=false;
  current=next;
  current.root.visible=true;
  select.value=id;
  scene.background=new T.Color(id?'#ffe8c1':'#9dd6ed');
  scene.fog=id?null:new T.FogExp2(0xb7d5dc,.041);
  info.textContent=id?(catalog.find(x=>x.id===id).group==='pakaian'?'Palet pada Jalu':'Ukuran awal dalam meter')+
    '  ·  '+current.box.size.map(x=>x.toFixed(2)).join(' × '):'Pilih aset untuk melihatnya dari segala sisi.';
}
function look([x,y,z],[a,b,c]){
  camera.position.set(x,z,-y);camera.lookAt(a,c,-b);
}
function frame(f,draw=true){
  const {rigs,items,nodes,after,kit,box}=current;
  const t=f/fps,id=select.value;
  for(const item of items){
    const actor=rigs.get(item.id);
    if(!actor)continue;
    const a=item.id==='pembeli',state=idle(item.at.slice(0,2),item.yaw);
    pose(actor,t,state,id?{}:{head:(a?1:-1)*(.35-.83*ease(t,0,1.4)+.87*ease(t,2.5,3.3)),
      waveR:a?wave(t,1.1,1.55):undefined,waveL:a?undefined:wave(t,6.1,1.76),
      nod:.16*Math.sin(Math.PI*ease(t,5.8,6.5))});
    actor.root.position.z=item.at[2];
    kit.setExpr(actor,(!id&&f>161&&a)?EXPR.laugh:EXPR.smile);
  }
  for(const cb of after)cb(f);
  if(id){
    const theta=t*Math.PI/4+.48, [x,y,z]=box.center;
    const [w,d,h]=box.size;
    const r=1.09*Math.max(Math.hypot(w,d)*1.32, h*1.82+Math.hypot(w,d)*.67);
    camera.near=Math.min(.02,r/20);
    camera.updateProjectionMatrix();
    look([x+r*Math.sin(theta),y-r*Math.cos(theta),z+r*.36],[x,y,z]);
  }else{
    camera.near=.20;camera.updateProjectionMatrix();
    const vehicle=items.find(o=>o.id==='pasar'&&o.asset==='angkot');
    if(vehicle)nodes.get(vehicle.id).position.x=vehicle.at[0]+Math.min(16,3.6*t);
    if(t<3)look([2.9-1.46*t,-13.4+.99*t,5.6-.83*t],[0,-.87,.99]);
    else if(t<4.5)look([2.35+.58*(t-3),-4.27,1.52],[3.874,-1.3,.605]);
    else if(t<6)look([-.48+.56*(t-4.5),-2.76,1.57],[0,-1.49,.96]);
    else look([.55-.53*(t-6),-5.98+.18*(t-6),1.41],[0,-1.27,.99]);
  }
  if(draw)renderer.render(scene,camera);
}
window.audit=()=>auditSet(T,current,overlaps);
window.auditTour=()=>{
  const report=[];
  try{
    for(let f=0;f<frames;f++){
      frame(f,false);
      for(const issue of window.audit().issues)report.push({frame:f,...issue});
    }
    return {frames,report};
  }finally{frame(offset)}
};
let running=!clean,offset=0,start=performance.now();
function seek(seconds){
  if(!Number.isFinite(seconds))throw new TypeError('Waktu harus angka');
  offset=Math.min(frames-1,Math.max(0,Math.floor(seconds*fps+1e-6)));
  frame(offset);
}
function stop(){running=false;button.textContent='Putar'}
window.setAnimationTime=t=>{stop();seek(t)};
window.showAsset=id=>{choose(id);window.setAnimationTime(0)};
window.animationInfo={width:1280,height:720,fps,frames};
choose(params.get('asset')||'');
seek(0);
window.isReady=true;
select.onchange=()=>{choose(select.value);offset=0;start=performance.now();frame(0)};
button.onclick=()=>{
  if(running){stop();return}
  running=true;start=performance.now();button.textContent='Jeda';
};
let base=0,last;
function tick(now){
  if(running){
    if(start!==last){base=offset;last=start}
    offset=(base+Math.max(0,Math.floor((now-start)*fps/1000)))%frames;
    frame(offset);
  }
  requestAnimationFrame(tick);
}
if(!clean)requestAnimationFrame(tick);
