import * as T from 'three';
import {createAvatarKit,EXPR} from './lib/avatar.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {ease} from './gerak.mjs';
import {models} from './model.mjs';
import {action,fps,frames,pick,release,impact} from './aksi.mjs';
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
document.body.append(renderer.domElement);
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
const rig=spawn(kit,ct,await (await fetch('jalu.json')).json());
const body=articulate(T,rig),anim=action(rig.scale);
const red='#ef452b',cream='#fff0c1',navy='#133855',green='#057269',gold='#ffbe16';
const unit=new T.BoxGeometry();
function part(parent,geo,color,x,y,z){
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.66}));
  o.castShadow=o.receiveShadow=true;
  o.position.set(x,y,z);parent.add(o);return o;
}
function box(c,x,y,z,a,b,d,parent=set){
  const m=part(parent,unit,c,x,y,z);
  m.scale.set(a,b,d);
  return m;
}
function label(text,x,y,z,width,height,bg,fg){
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=220;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,960,220);
  ctx.font='900 142px sans-serif';ctx.textAlign='center';ctx.fillStyle=fg;
  ctx.fillText(text,480,161,890);
  const item=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture(canvas)}));
  item.position.set(x,y,z);item.rotation.x=Math.PI/2;set.add(item);
}
function model(id,x,y,paint){
  const o=models(T,id,paint);
  set.add(o);o.position.set(x,y,0);
  o.traverse(n=>{if(n.isMesh)n.castShadow=false});
}
box('#ecbc86',0,1,-.12,32,20,.21);
box('#318c91',0,0,-.046,11,3.8,.092);
for(const y of [-1.69,1.69])box(cream,0,y,.001,10.64,.042,.002);
for(const x of [-3.32,3.32])box(cream,x,0,.001,.048,3.35,.002);
for(let i=-7;i<8;i++)box('#93c4af',i*.45,-1.24,.001,.236,.055,.002);
for(const x of [-7,-1.1,5]){
  model('pohon',x,3.7);
  box('#4c9465',x,2.31,.26,5.99,.53,.55);
}
model('warung',-4.14,3.4);
model('kos',2.12,3.6);
model('bangku',.26,1.96);model('pot',1.32,2.03);
for(let i=-5;i<=5;i++){
  box(i%2?'#6f92ac':'#7689a4',i*2.22,8,1,2,1.4,5.25+1.7*Math.cos(i*3));
  for(let j=-1;j<=1;j++)box('#b6d6d3',i*2.22+j*.55,7.25,2.38,.34,.11,.52);
}
for(let i=-17;i<18;i++){
  const x=i*.39,z=2.6+.019*x*x;
  box(navy,x,2.68,z,.4,.021,.022).rotation.y=-.038*x;
  part(set,new T.ConeGeometry(.166,.286,3),[red,gold,cream][(i+18)%3],x,2.68,z-.143).rotation.x=-Math.PI/2;
}
const [sx,sy,sz]=anim.stand;
const peg=new T.Group();set.add(peg);peg.position.set(sx,sy,0);
box(navy,0,0,.5,.09,.09,1,peg);
box(gold,0,0,.966,.132,.131,.068,peg);
box(red,0,0,.051,.146,.14,.102,peg);
const hurdle=new T.Group();set.add(hurdle);
for(const y of [-.54,.54]){
  box(navy,-.41,y,.026,.26,.095,.052,hurdle);
  box(red,-.41,y,.12,.068,.068,.234,hurdle);
}
for(let i=-5;i<=5;i++)box(i%2?gold:navy,-.41,.1*i,.228,.082,.10,.066,hurdle);
const board=anim.wallX;
box(navy,board+.068,0,1.6,.136,1.65,3.2);
for(let i=0;i<5;i++){
  const disc=part(set,new T.CylinderGeometry(.72-i*.14,.72-i*.14,.006,48),
    [red,cream,red,cream,gold][i],board-.004*i,-.2,2.44);
  disc.rotation.z=Math.PI/2;
}
box(red,board+.062,0,.08,.38,1.93,.16);
label('PANTUL',board+.06,-.845,1.64,.60,.15,red,cream);
const ball=new T.Group();set.add(ball);
part(ball,new T.SphereGeometry(anim.radius,24,18),gold,0,0,0);
for(const a of [0,Math.PI/2]){
  const stripe=part(ball,new T.TorusGeometry(.109,.006,6,32),navy,0,0,0);
  stripe.rotation.y=a;
}
const sparks=new T.Group();set.add(sparks);
for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  const m=box(i%2?gold:cream,Math.cos(a),0,Math.sin(a),i%2?.51:.31,.044,.067,sparks);
  m.rotation.y=-a;
}
const stars=new T.Group();set.add(stars);
const shape=new T.Shape();
for(let i=0;i<10;i++){
  const a=i*Math.PI/5+Math.PI/2,r=i%2?.039:.084;
  shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);
}
shape.closePath();
for(let i=0;i<3;i++){
  const star=part(stars,new T.ExtrudeGeometry(shape,{depth:.026,bevelEnabled:false}),gold,0,0,0);
  star.material.emissive.set('#ff7300');
  star.rotation.x=Math.PI/2;
}
const v=new T.Vector3();
// SET memetakan tinggi lokal ke Y dunia. Ukur titik mesh setelah
// transformasi, supaya kotak kosong di sekitar rambut tidak mengangkat kaki.
function floor(object){
  object.updateWorldMatrix(true,true);
  let z=Infinity;
  object.traverseVisible(m=>{
    if(!m.isMesh)return;
    const e=m.matrixWorld.elements,a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++)z=Math.min(z,e[1]*a.getX(i)+e[5]*a.getY(i)+e[9]*a.getZ(i)+e[13]);
  });
  return z;
}
function settle(p){
  // Miringkan batang tubuh pada panggul saat rambut menyentuh lapangan.
  if(p.tilt>1&&floor(rig.neck)<0){
    let lo=.7,hi=p.tilt;
    for(let i=0;i<11;i++){
      const tilt=(lo+hi)*.5;
      body.apply({...p,tilt});
      if(floor(rig.neck)<0)hi=tilt;
      else lo=tilt;
    }
    body.apply({...p,tilt:lo});
  }
  rig.root.position.z=-Math.min(0,floor(rig.root));
}
function ballGap(mesh){
  // Jarak ke kotak lokal lengan, termasuk skala bagian yang dipotong.
  const geo=mesh.geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  const center=mesh.worldToLocal(set.localToWorld(ball.position.clone()));
  const closest=geo.boundingBox.clampPoint(center,new T.Vector3());
  return mesh.localToWorld(closest).distanceTo(set.localToWorld(ball.position.clone()))-anim.radius;
}
function point(object,x,y,z){
  return set.worldToLocal(object.localToWorld(v.set(x,y,z))).clone();
}
function update(f){
  const p=anim.states[f];
  body.apply(p);
  rig.neck.rotation.set(.11*(ease(f,0,14)-ease(f,23,35))-.21*(ease(f,99,110)-ease(f,115,127)),
    0,-.39-.22*Math.sin(f*.07)-.52*ease(f,142,155));
  kit.setExpr(rig,f>=175?EXPR.sad:f>=141?EXPR.sleep:f>=120?EXPR.scared:f>=93?EXPR.mischief:f>=54&&f<=70?EXPR.laugh:EXPR.smile);
  for(const cb of after)cb(f);
  if(f>impact)settle(p);
  ball.position.fromArray(p.ball);
  ball.rotation.y=f<=pick?0:(f-pick)*.06+Math.max(0,Math.min(f,165)-release)*.31;
  peg.scale.z=sz*(1-.74*ease(f,20,32));
  const burst=f>=impact?f-impact:f-116;
  sparks.visible=burst>=0&&burst<7;
  if(sparks.visible){
    sparks.position.fromArray(anim.states[f>=impact?impact:116].ball);
    sparks.position.y-=.15;
    sparks.scale.setScalar(.17+.064*burst);
  }
  stars.visible=f>=144;
  if(stars.visible)stars.children.forEach((m,i)=>{
    const a=(f-144)*.18+i*2*Math.PI/3;
    m.position.set(p.hip[0]-.71+.31*Math.cos(a),.14*Math.sin(a),.63+.072*Math.sin(2*a));
    m.rotation.z=.4*Math.sin(a);
  });
  const look=(x,y,z,tx,tz)=>{
    camera.position.set(x,z,-y);camera.lookAt(tx,tz,0);
  };
  const x=p.hip[0];
  if(f<32)look(-.39-.01*f,-2.92+.01*f,1.34,-1.78,.74);
  else if(f<94)look(x+1.42,-3.97,1.32,x+.23,.929+.19*Math.sin(Math.PI*ease(f,54,70)));
  else if(f<128)look(-.31,-4.93,2.08,2.37,1.38);
  else if(f<155){
    const shake=.071*Math.exp(-.19*(f-128))*Math.sin(f*2.7);
    look(2.04,-4.25,1.35+shake,1.49,.96-.31*ease(f,139,151));
  }else look(1.55,-2.31+.008*(f-155),1.14,.99,.34);
}
function metrics(f){
  const p=anim.states[f];
  const shoes=body.links.slice(0,2).map(l=>floor(l.shoe));
  const grip=point(body.links[3].joint,0,0,-.1875);
  return {f,shoes,expected:p.feet?.map(a=>a[1]),lowest:floor(rig.root),
    gap:grip.distanceTo(ball.position)-anim.radius,
    clearance:Math.min(...body.links.slice(2).flatMap(l=>l.pieces.map(ballGap)))};
}
window.audit=()=>{
  const rows=[];
  for(let f=0;f<frames;f++){update(f);rows.push(metrics(f))}
  update(index);
  return {rows,events:anim.events,contacts:anim.contacts};
};
let index=0,audio=null,auto=!new URLSearchParams(location.search).has('clean');
function draw(f){index=f;update(f);renderer.render(scene,camera)}
window.animationInfo={width:1280,height:720,fps,frames};
window.setAnimationTime=t=>{
  if(!Number.isFinite(t))throw new TypeError('Waktu tidak valid');
  auto=false;audio?.pause();draw(Math.max(0,Math.min(frames-1,Math.floor(t*fps+1e-6))));
};
draw(0);
window.isReady=true;
if(auto){
  const start=performance.now();
  const button=document.querySelector('button');
  button.hidden=false;
  button.onclick=async()=>{
    audio=new Audio('efek.wav');
    button.hidden=true;
    try{await audio.play()}catch{audio=null;button.hidden=false}
    if(audio)audio.onended=()=>{button.hidden=false;button.textContent='Putar ulang'};
  };
  function tick(now){
    if(!auto)return;
    const f=audio?Math.min(frames-1,Math.floor(audio.currentTime*fps)):
      Math.floor((now-start)*fps/1000)%frames;
    if(f!==index)draw(f);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
