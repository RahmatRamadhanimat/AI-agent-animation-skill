import * as T from 'three';
import {createAvatarKit,EXPR} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {models} from './model.mjs';
import {articulate} from './ruas.mjs';


const scene=new T.Scene(),set=new T.Group(),camera=new T.PerspectiveCamera(35,16/9,.09,55);
set.rotation.x=-Math.PI/2;
scene.add(set);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const w=Math.min(innerWidth,1280);
renderer.setSize(w,Math.round(w*9/16),false);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.14;
document.querySelector('main').append(renderer.domElement);
scene.background=new T.Color('#8edefb');
scene.fog=new T.FogExp2('#afdce3',.071);
const sun=new T.DirectionalLight(0xffddac,2.9);
sun.position.set(3.5,7,3.5);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.12,far:19});
sun.shadow.normalBias=.006;
sun.shadow.bias=-.0003;
const rim=new T.DirectionalLight(0xffbe7e,2.45);
rim.position.set(-1,3,-4);
scene.add(sun,rim,new T.HemisphereLight(0xf1ffff,0xffd4c5,1.55));
const after=[];
function texture(canvas,{repeat=false}={}){
  const t=new T.CanvasTexture(canvas);
  t.colorSpace=T.SRGBColorSpace;
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}
const kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:f=>after.push(f),texture});
const rig=spawn(kit,ct,window.demoData?.jalu??await (await fetch('jalu.json')).json());
import {ease,drive} from './kendali.mjs';
import {shapes,room,kart,staircase} from './ruang.mjs';
import {script,initial,street,fps,frames,steps} from './rute.mjs';

const body=articulate(T,rig),story=script(rig.scale),$=q=>document.querySelector(q);
const {group}=shapes(T,set),indoors=group(0,0,0),landing=group(0,0,0),outdoors=group(0,0,0);
const home=room(T,indoors),car=kart(T,outdoors,rig.scale),anchor=group(0,0,0);
anchor.add(rig.root);
const navy='#153653',cream='#fff1c6',red='#e64f32',green='#11765f';
function prop(parent,id,x,y,z=0){
  const o=models(T,id);parent.add(o);o.position.set(x,y,z);
  o.traverse(m=>{if(m.isMesh)m.castShadow=false});return o;
}
staircase(T,landing,steps);
const yard=shapes(T,landing);
yard.box('#ddab75',0,0,-.07,17,11,.14);
yard.box('#60a1a2',0,2.4,1.5,12,.16,3);
for(let i=-12;i<=12;i++)yard.box('#458487',i*.43,2.27,1.34,.047,.16,2.68);
yard.sign('GARASI   →',.54,2.17,1.65,1.59,.41,navy);
prop(landing,'pot',-1.66,.91);
prop(landing,'rak',-2.04,1.69);
prop(landing,'termos',-2.07,1.72,1.36);
prop(landing,'pohon',2.6,1.33);
const road=shapes(T,outdoors);
const border=road.box('#d9b787',0,-6.64,-.06,34,5.06,.12);
border.visible=false;
road.box('#576a76',0,-1,-.055,34,6.22,.11);
for(const x of [-10,-8,-6,-4,-2,0,2,4,6,8,10])road.box(cream,x,-2.22,.003,.88,.082,.006);
road.box('#e9bf8a',0,3.81,-.05,32,4,.1);
for(let i=-18;i<18;i++)road.box(i%2?navy:cream,i*.62,1.66,.044,.62,.28,.088);
for(let i=-8;i<=8;i++){
  road.box(i%2?'#7ba29a':'#82a3b3',i*2.18,6.6,1.23,2.1,2.3,5.2+1.5*Math.cos(i*2));
  for(const dx of [-.5,0,.5])road.box('#c1e0df',i*2.18+dx,5.425,2.54,.28,.073,.62);
}
// Warung tutup. Tutupi tulisan BUKA dengan papan pada sisi depan etalase.
prop(outdoors,'warung',4.66,2.66);
prop(outdoors,'kos',-4.32,2.1);
for(const x of [-8.22,-.35,8.31])prop(outdoors,'pohon',x,3.3);
prop(outdoors,'bangku',.91,2.12);
prop(outdoors,'lampu',-1.8,1.95);
prop(outdoors,'pot',2.07,2.28);
road.box(navy,4.66,2.313,.62,3.12,.125,.98);
road.sign('TUTUP',4.66,2.243,.636,2.97,.844,red);
const clean=new URLSearchParams(location.search).has('clean');
document.body.classList.toggle('clean',clean);
function look(x,y,z,tx,ty,tz){
  camera.position.set(x,z,-y);camera.lookAt(tx,tz,-ty);
}
let focus='all';
let mode='film',index=0,running=!clean,manual={...initial},audio=null;
const pressed=new Set(),knobs={doorOpen:0,windowOpen:0,drawerOpen:0,light:1},desired={...knobs};
function pose(f){
  const demo=mode==='room',driveMode=mode==='drive';
  const a=story.sample(demo?42:driveMode?168:f);
  const ride=a.mode==='ride',bed=a.mode==='bed',stairs=a.mode==='stairs';
  const state=driveMode?manual:a.car;
  border.visible=driveMode;
  indoors.visible=bed||a.mode==='walk';landing.visible=stairs;outdoors.visible=ride;
  if(indoors.visible)home.apply(demo?{...knobs,cutaway:false}:a.knobs);
  if(ride)car.apply(state);
  const [x,y]=ride?state.at:a.at;
  anchor.position.set(x,y,0);anchor.rotation.z=ride?state.yaw:a.yaw;
  body.apply(a.body);
  const view=bed?(demo?-.81:-.54-.34*ease(f,18,40)):ride?(driveMode?-.42:-.37+.94*ease(f,218,238)-1.36*ease(f,241,256)):-.29;
  rig.neck.rotation.set(bed?.026*Math.sin(f*.31):ride?.1*Math.sin(f*.18)*ease(f,233,240):.012,0,view);
  kit.setExpr(rig,bed&&!demo&&f<17?EXPR.sleep:bed?EXPR.surprised:
    ride&&f>242&&!driveMode?EXPR.sad:ride&&f>231&&!driveMode?EXPR.surprised:EXPR.smile);
  for(const cb of after)cb(f);
  const day=bed?(demo?.66:.3+.68*ease(f,9,34)):1;
  renderer.toneMappingExposure=1.09*day;
  if(demo){
    if(focus==='windowOpen')look(-1.62,-1.42,2.34,-2.55,2.28,1.55);
    else if(focus==='light'||focus==='drawerOpen')look(-.39,-.9,1.52,-1.05,1.51,.795);
    else if(focus==='doorOpen')look(2.76,-6.35,2.11,1.46,-2.19,1.15);
    else look(-.47,-3.18,12.74,-.47,-.18,.4);
  }
  else if(bed)look(-1.26-.44*ease(f,0,38),-1.73,2.08,-2.406,1,.863);
  else if(a.mode==='walk'&&f<85)look(-.36,-4.69,5.61,-.41,.065,.51);
  else if(a.mode==='walk')look(1.64,-6.39,1.54,1.449,-1.71,.904);
  else if(stairs){
    const u=a.body.hip[0];
    look(u+1.85,-3.78,1.78,u+.37,0,.86+a.body.hip[1]-.5);
  }else if(driveMode)look(x+3.6,y-5.22,5.26,x,y,.58);
  else if(f<222)look(x+2.24,-4.75,1.56,x+.29,y,.858);
  else if(f<248)look(5.58,-6.96,2.38,3.94,.17,1.04);
  else look(x+1.60,-2.23,1.42,x,y,1.202);
  return a;
}
function render(f){
  index=f;pose(f);renderer.render(scene,camera);
  if(!clean){
    $('input').value=f;
    $('#status').textContent=mode==='room'?'Coba sakelar kamar':mode==='drive'?
      (manual.blocked?'Batas jalan · pindah arah':'Tombol panah  ·  '+Math.round(Math.abs(manual.speed)*3.6)+' km/jam'):
      (f<48?'01  Bangun':f<120?'02  Jalan keluar':f<168?'03  Naik tangga':'04  Ke warung')+'  /  '+(f/fps).toFixed(1)+' dtk';
  }
}
function xyz(m,p){return set.worldToLocal(m.localToWorld(new T.Vector3(...p)))}
window.audit=()=>{
  const old=mode;
  mode='film';
  let stairError=0,gripError=0,wheelError=0,blocked=0;
  try{
    for(let f=0;f<frames;f++){
      const a=pose(f);
      if(a.mode==='stairs'){
        for(let i=0;i<2;i++){
          const foot=xyz(body.links[i].shoe,[0,0,-.09]);
          stairError=Math.max(stairError,Math.abs(foot.z-a.body.feet[i][1]),Math.abs(foot.x-a.body.feet[i][0]));
        }
      }
      if(a.car){
        if(!street.clear(a.car.at))blocked++;
        for(let i=0;i<2;i++){
          const grip=xyz(body.links[i+2].joint,[0,0,-.1875]);
          gripError=Math.max(gripError,grip.distanceTo(xyz(car.body,[.35,(i?-1:1)*.35*rig.scale,.97])));
        }
        for(const {pivot} of car.wheels)wheelError=Math.max(wheelError,Math.abs(xyz(pivot,[0,0,0]).z-.224));
      }
    }
    return {stairError,gripError,wheelError,blocked,issues:story.check(),route:story.route};
  }finally{mode=old;pose(index)}
};
function stop(){
  running=false;audio?.pause();audio=null;$('#toggle').textContent='Putar';
}
window.setAnimationTime=seconds=>{
  if(!Number.isFinite(seconds))throw new Error('Detik harus berupa angka');
  if(mode!=='film')choose('film');
  stop();
  render(Math.max(0,Math.min(frames-1,Math.floor(seconds*fps+1e-6))));
};
let start=performance.now(),last=start;
function choose(id){
  stop();mode=id;pressed.clear();
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('selected',b.id===id);
  $('#playback').hidden=id!=='film';$('#car').hidden=id!=='drive';$('#house').hidden=id!=='room';
  if(id==='film'){start=performance.now();running=!clean;$('#toggle').textContent='Jeda'}
  if(id==='room')focus='all';
  if(id==='drive')manual={...initial};
}
function key(k,down){
  if(down)pressed.add(k);else pressed.delete(k);
}
if(!clean){
  for(const b of document.querySelectorAll('nav button'))b.onclick=()=>{choose(b.id);render(0)};
  $('#toggle').onclick=()=>{
    if(running){stop();return}
    start=performance.now()-index*1000/fps;running=true;$('#toggle').textContent='Jeda';
  };
  $('input').oninput=e=>{stop();render(+e.target.value)};
  $('#sound').onclick=async()=>{
    choose('film');
    audio=new Audio(window.demoData?.audio??'efek.wav');
    try{await audio.play()}catch{audio=null}
  };
  $('#reset').onclick=()=>{manual={...initial};pressed.clear();render(168)};
  $('#all').onclick=()=>{focus='all';render(42)};
  for(const b of document.querySelectorAll('[data-part]')){
    b.classList.toggle('selected',Boolean(desired[b.dataset.part]));
    b.onclick=()=>{
      const prop=b.dataset.part;focus=prop;desired[prop]=1-desired[prop];
      b.classList.toggle('selected',Boolean(desired[prop]));
    };
  }
  for(const b of document.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key(b.dataset.key,true)};
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>key(b.dataset.key,false);
  }
  for(const event of ['keydown','keyup'])addEventListener(event,e=>{
    if(mode==='drive'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();key(e.key,event==='keydown');
    }
  });
  addEventListener('blur',()=>pressed.clear());
  const axis=(p,n)=>Number(pressed.has('Arrow'+p))-Number(pressed.has('Arrow'+n));
  function tick(now){
    const dt=Math.max(.0001,Math.min(.08,(now-last)/1000));last=now;
    if(mode==='film'&&running){
      if(audio?.ended)stop();
      else{
        const f=audio?Math.min(frames-1,Math.floor(audio.currentTime*fps)):
          Math.floor(Math.max(0,now-start)*fps/1000)%frames;
        if(f!==index)render(f);
      }
    }else if(mode==='room'){
      let changed=false;
      for(const k of Object.keys(desired)){
        const v=desired[k]-knobs[k];
        if(v){knobs[k]+=Math.sign(v)*Math.min(Math.abs(v),dt*1.65);changed=true}
      }
      if(changed)render(42);
    }else if(mode==='drive'&&(pressed.size||manual.speed||manual.turn)){
      manual=drive(manual,{gas:axis('Up','Down'),steer:axis('Left','Right')},dt,street);
      render(168);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
window.animationInfo={fps,frames,width:1280,height:720};
render(0);
window.isReady=true;
