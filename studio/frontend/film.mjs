// Efek menggunakan frame absolut. Koordinat dalam ruang set, Z ke atas.
import * as T from 'three';
import {lighting,relight} from './cahaya.mjs';
import {debris,sampleImpact,spark} from './efek.mjs';

export const moodsFX={sore:'Senja',akrab:'Hangat',tegang:'Dingin',malam:'Malam'};
export const effectsFX={portal:'Portal',rain:'Hujan',bolt:'Petir',burst:'Ledakan',embers:'Bara'};
export function defaults(look){
  return {lights:[{at:0,mood:look==='Malam'?'malam':look==='Sore'?'sore':'akrab'}],
    bloom:.78,softness:2.5,shake:.45,cues:[]};
}
export function validateFilm(c,n){
  if(c===undefined)return;
  const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
  const valid=f=>Number.isInteger(f)&&f>=0&&f<n;
  if(!c||!inRange(c.bloom,0,2)||!inRange(c.softness,0,6)||!inRange(c.shake,0,1)||
    !Array.isArray(c.lights)||c.lights.length>64||c.lights[0]?.at!==0||
    !c.lights.every((k,i)=>valid(k?.at)&&(!i||k.at>c.lights[i-1].at)&&typeof k.mood==='string'&&Object.hasOwn(moodsFX,k.mood)))
    throw Error('Periksa intensitas dan urutan cahaya. Mulai pada frame 0.');
  if(!Array.isArray(c.cues)||c.cues.length>24||!c.cues.every(k=>
    typeof k?.kind==='string'&&Object.hasOwn(effectsFX,k.kind)&&valid(k.start)&&valid(k.end-1)&&Number.isInteger(k.end)&&
    k.end>k.start&&Array.isArray(k.point)&&k.point.length===3&&k.point.every(v=>inRange(v,-40,40))&&
    inRange(k.scale,.1,6)&&Number.isInteger(k.seed)&&inRange(k.seed,0,99999)))
    throw Error('Periksa posisi, skala dan rentang efek. Maksimum 24 klip dalam durasi proyek.');
}
const clamp=x=>Math.min(1,Math.max(0,x));
function random(seed){
  let x=seed;
  return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
}
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false};
function halo(parent,color){
  const cv=document.createElement('canvas');cv.width=cv.height=96;
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.13,.82],[.32,.43],[.6,.11],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  const s=new T.Sprite(new T.SpriteMaterial({...add,map:new T.CanvasTexture(cv),color}));
  parent.add(s);return s;
}
function ring(parent,color,tube){
  const m=new T.Mesh(new T.TorusGeometry(1,tube,5,96),new T.MeshBasicMaterial({...add,color}));
  parent.add(m);return m;
}
function portal(group,seed){
  const rand=random(seed),inner=new T.Group();
  inner.rotation.x=Math.PI/2;group.add(inner);
  const mat=new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,
    uniforms:{time:{value:0}},vertexShader:`
      varying vec2 coords;
      void main(){coords=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec2 coords;uniform float time;
      void main(){
        float r=length(coords), a=atan(coords.y,coords.x+.00001)+time*2.;
        float arc=a*4.+log(r+.13)*12.;
        float swirl=.5+.5*sin(arc+1.4*sin(arc*2.+time*1.8)+.9*cos(a*7.+r*30.));
        float band=pow(swirl,3.)*(.2+.8*r)*smoothstep(.13,.38,r);
        vec3 c=vec3(.008,.002,.044)+band*vec3(.23,.042,.7);
        c+=pow(r,5.)*vec3(.38,.085,1.25)+pow(r,26.)*vec3(.48,.76,1.);
        c+=vec3(.17,.58,1.)*pow(max(0.,cos(arc*2.5+.45*sin(13.*a))),14.)*r;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `});
  inner.add(new T.Mesh(new T.CircleGeometry(1,96),mat));
  const rings=[ring(inner,0x7efbff,.023),ring(inner,0xb469ff,.013),ring(inner,0x62b6ff,.006)];
  const glow=halo(inner,0x7f2eff);glow.scale.setScalar(4.2);glow.position.z=-.08;
  const arcs=Array.from({length:19},(_,i)=>{
    const m=new T.Mesh(new T.TorusGeometry(.87+rand()*.34,.003+rand()*.01,4,28,.23+rand()*1.26),
      new T.MeshBasicMaterial({...add,color:i%2?0x6ffaff:0xe47aff}));
    m.position.z=.04+rand()*.08;inner.add(m);return m;
  });
  return (t,u,left)=>{
    const power=clamp((t+.034)*2.5)*clamp(left*3.4);
    inner.scale.setScalar(power*(1+.025*Math.sin(t*15)));
    mat.uniforms.time.value=t;
    rings.forEach((m,i)=>{m.scale.setScalar(1+i*.072);m.rotation.x=Math.sin(t*5+i*1.4)*.18});
    arcs.forEach((m,i)=>{m.rotation.z=i*2.39+t*(i%2?-1:1)*(1.8+i*.11)});
    return {power:power*3.5,color:0x7b59ff};
  };
}

function weather(group,seed,rain){
  const rand=random(seed),count=rain?850:175;
  const state=Array.from({length:count},()=>[rand()*10-5,rand()*7-3,rand(),rand()]);
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*(rain?6:3)),3);
  geo.setAttribute('position',pos);
  const mesh=rain?new T.LineSegments(geo,new T.LineBasicMaterial({...add,color:0x78bbff})):
    new T.Points(geo,new T.PointsMaterial({...add,color:0xffac4d,size:.034}));
  mesh.frustumCulled=false;group.add(mesh);
  return (t,u,left)=>{
    mesh.material.opacity=clamp((t+.08)*6)*clamp(left*5)*(rain ? .42 : .93);
    state.forEach(([x,y,r,v],i)=>{
      if(rain){
        const z=(1-(r+t*(1.55+v*.64))%1)*5;
        x+=.145*z;
        pos.setXYZ(2*i,x,y,z);pos.setXYZ(2*i+1,x+.027,y,z+.19);
      }else{
        pos.setXYZ(i,x*.5+.32*Math.cos(t*2+i),y*.42+.12*Math.sin(t+i),((r+t*(.22+v*.18))%1)*3);
      }
    });
    pos.needsUpdate=true;
  };
}

function bolt(group,seed){
  const rand=random(seed);
  const core=new T.Group();group.add(core);
  function branch(origin,height,dx,thickness,fork){
    let a=origin;
    for(let i=1;i<=13;i++){
      const b=origin.clone().add(new T.Vector3(dx*i/13+rand()*.28-.14,rand()*.18-.09,height*i/13));
      const delta=b.clone().sub(a);
      for(const width of [1,4]){
        const m=new T.Mesh(new T.CylinderGeometry(thickness*width,thickness*width,delta.length()+.02,5),
          new T.MeshBasicMaterial({...add,color:width===1?0xf0ffff:0x486bff}));
        m.position.lerpVectors(a,b,.5);
        m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
        m.userData.opacity=width===1?1:.27;core.add(m);
      }
      if(fork&&(i===3||i===6))branch(b,1.25,i===3?-.98:.84,.006,false);
      a=b;
    }
  }
  branch(new T.Vector3(),4,.6,.018,true);
  const glow=halo(group,0x84cfff);glow.scale.setScalar(2.3);
  return (t,u)=>{
    const strength=(.75+.25*Math.cos(44*t))*Math.pow(1-u,1.5);
    glow.material.opacity=strength;
    for(const o of core.children)o.material.opacity=strength*o.userData.opacity;
    return {power:strength*14,color:0x83aaff,flash:strength*.38};
  };
}

function burst(group,seed){
  const glow=halo(group,0xff9837),hot=halo(group,0xfff4b3);
  const wave=ring(group,0xffbf4a,.017),edge=ring(group,0xfff1aa,.01);
  const particles=debris(seed,176),dummy=new T.Object3D();
  const gems=new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({...add}),particles.length);
  gems.frustumCulled=false;group.add(gems);
  const gold=new T.Color(0xffc049),red=new T.Color(0xff541e);
  return (t,u,left)=>{
    const state=sampleImpact({at:0,speed:4.8},u*.89);
    const fade=clamp(left*8);
    glow.scale.setScalar(1.8+u*3);glow.material.opacity=(1-u)**2;
    hot.scale.setScalar(1+Math.sin(u*Math.PI)*1.4);hot.material.opacity=(1-u)**4;
    let i=0;
    for(const p of particles){
      const s=spark(p,state);if(!s||s.z<-.02)continue;
      dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.spin,s.spin*.35,i*2.4);
      dummy.scale.set(s.size,s.size,s.size*3.1);dummy.updateMatrix();
      gems.setMatrixAt(i,dummy.matrix);gems.setColorAt(i++,p.hue>.32?gold:red);
    }
    gems.count=i;gems.instanceMatrix.needsUpdate=true;
    if(gems.instanceColor)gems.instanceColor.needsUpdate=true;
    for(const [j,o] of [wave,edge].entries()){
      o.scale.setScalar(state.radius*(1-.11*j));o.position.z=.03+u*(.14+j*.28);
      o.material.opacity=state.opacity*fade;
    }
    return {power:(1-u)**3*16,color:0xff882c,flash:.26*state.flash};
  };
}

const makers={portal,burst,bolt,rain:(g,s)=>weather(g,s,true),embers:(g,s)=>weather(g,s,false)};

// Bloom dua radius dari piksel terang, sebelum vinyet dan subtitle.
function makeBloom(){
  const cv=document.createElement('canvas'),blur=document.createElement('canvas');
  const low=cv.getContext('2d',{willReadFrequently:true}),dst=blur.getContext('2d');
  return (ctx,w,h,amount)=>{
    if(!amount)return;
    const scale=Math.min(.5,512/Math.max(w,h)),x=Math.round(w*scale),y=Math.round(h*scale);
    if(cv.width!==x||cv.height!==y){cv.width=blur.width=x;cv.height=blur.height=y}
    low.drawImage(ctx.canvas,0,0,x,y);
    const img=low.getImageData(0,0,x,y),p=img.data;
    for(let i=0;i<p.length;i+=4){
      const peak=Math.max(p[i],p[i+1],p[i+2]),lum=.23*p[i]+.66*p[i+1]+.11*p[i+2];
      const a=clamp((.65*peak+.35*lum-182)/63);
      p[i]*=a;p[i+1]*=a;p[i+2]*=a;
    }
    low.putImageData(img,0,0);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const radius of [.009,.033]){
      dst.clearRect(0,0,x,y);dst.filter='blur('+Math.max(1,radius*Math.min(x,y))+'px)';
      dst.drawImage(cv,0,0);dst.filter='none';
      ctx.globalAlpha=Math.min(1,amount*.48);ctx.drawImage(blur,0,0,w,h);
    }
    ctx.restore();
  };
}

export function film(set,scene,key,rim,fill,renderer){
  const overlay=new T.Group(),flash=new T.PointLight(0xffffff,0,6,1.6);
  const bloom=makeBloom();
  const initial={key:key.intensity,rim:rim.intensity,sky:fill.color.clone(),ground:fill.groundColor.clone()};
  let cache='',clips=[],at;
  function clear(){
    overlay.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(!o.isSprite)o.geometry?.dispose();
      o.material?.map?.dispose();o.material?.dispose();
    });
    overlay.clear();clips=[];cache='';
  }
  function arrange(p,f){
    const c=p.cinema;
    if(!c){
      if(cache){
        clear();overlay.removeFromParent();flash.removeFromParent();
        key.intensity=initial.key;rim.intensity=initial.rim;key.shadow.radius=1;
        fill.color.copy(initial.sky);fill.groundColor.copy(initial.ground);
      }
      return;
    }
    const sig=JSON.stringify([c.lights,c.cues]);
    if(sig!==cache){
      clear();at=lighting(T,c.lights);
      if(!overlay.parent)set.add(overlay,flash);
      clips=c.cues.map(k=>{
        const group=new T.Group();overlay.add(group);
        group.position.fromArray(k.point);group.scale.setScalar(k.scale);
        return {k,group,run:makers[k.kind](group,k.seed)};
      });
      cache=sig;
    }
    const l=at(f);
    relight(l,{key,rim,fill,renderer});renderer.toneMappingExposure*=p.exposure;
    key.shadow.radius=c.softness;
    const cool=clamp((l.keyColor.b-l.keyColor.r+.42)*.98);
    scene.background=new T.Color('#ffc598').lerp(new T.Color('#243467'),cool);
    if(scene.fog){scene.fog.color.copy(scene.background);scene.fog.density=.066}
    flash.intensity=0;
    let energy=0;
    for(const {k,group,run} of clips){
      group.visible=f>=k.start&&f<k.end;
      if(!group.visible)continue;
      const out=run((f-k.start)/p.fps,(f-k.start)/(k.end-k.start),(k.end-f)/p.fps);
      if(!out)continue;
      energy+=out.flash||0;
      if(out.power*k.scale>flash.intensity){
        flash.intensity=out.power*k.scale;flash.color.setHex(out.color);
        flash.position.copy(group.position);flash.position.z+=.24*k.scale;
        flash.distance=5*k.scale;
      }
    }
    renderer.toneMappingExposure*=1+Math.min(.5,energy);
  }
  return {arrange,bloom};
}

// Amplitudo dipakai bersama oleh pemeriksaan area aman dan render akhir.
export function shakeAt(p,f){
  const c=p.cinema;
  if(!c?.shake)return null;
  let x=0,y=0;
  for(const k of c.cues)if(k.kind==='burst'&&f>=k.start&&f<k.end){
    const {offset}=sampleImpact({at:0,speed:4.8},.89*(f-k.start)/(k.end-k.start));
    x+=offset[0];y+=offset[2];
  }
  return [x,y].map(v=>Math.max(-.05,Math.min(.05,v*c.shake)));
}
