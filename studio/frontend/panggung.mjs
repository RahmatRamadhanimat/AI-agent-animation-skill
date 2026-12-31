import * as T from 'three';
import {createAvatarKit} from './lib/avatar.js';
import {HAIR} from './lib/hair.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {idle,pose,wave} from './gerak.mjs';
import {sampleFace,attachFace} from './wajah.mjs';
import {models} from './model.mjs';
import {kedai} from './kedai.mjs';
import {poseAt,cameraAt,fps,current} from './proyek.mjs';

function release(object){
  const resources=new Set();
  object.traverse(n=>{
    if(!n.isMesh)return;
    resources.add(n.geometry);
    for(const mat of [n.material].flat()){
      resources.add(mat);if(mat.map)resources.add(mat.map);
    }
  });
  object.removeFromParent();
  resources.forEach(o=>o.dispose());
  HAIR.list=HAIR.list.filter(({mesh})=>{
    for(let n=mesh;n;n=n.parent)if(n===object)return false;
    return true;
  });
}
export function stage(canvas){
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const ctx=canvas.getContext('2d',{alpha:false});
  const scene=new T.Scene(),set=new T.Group(),cam=new T.PerspectiveCamera(35,16/9,.05,90);
  set.rotation.x=-Math.PI/2;scene.add(set);
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
  r.toneMapping=T.ACESFilmicToneMapping;
  const sun=new T.DirectionalLight(0xffe2c9,2.5),rim=new T.DirectionalLight(0xffbd66,2.4);
  const fill=new T.HemisphereLight(0xfffaff,0xffcab2,1.83);
  sun.position.set(-3,5,3.4);rim.position.set(2,3,-3);
  sun.castShadow=true;sun.shadow.mapSize.set(768,768);sun.shadow.normalBias=.008;
  Object.assign(sun.shadow.camera,{top:5,bottom:-5,left:-6,right:6,near:.2,far:20});
  scene.add(sun,rim,fill);
  const actors=new Map(),after=[];
  const kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:cb=>after.push(cb),
    texture(cv,{repeat=false}={}){
      const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
      return t;
    }});
  let env,name;
  function sync(p){
    if(name!==p.set){
      if(env)release(env);
      env=new T.Group();set.add(env);name=p.set;
      if(name==='Kedai Sore')kedai(env);
      else{
        const ground=new T.Mesh(new T.BoxGeometry(48,38,.1),new T.MeshStandardMaterial({
          color:name==='Lapangan'?'#51a89a':'#a3a8ba'}));
        ground.position.z=-.05;ground.receiveShadow=true;env.add(ground);
        if(name==='Lapangan'){
          for(const x of [-7,-4,3,6]){
            const tree=models(T,'pohon');tree.position.set(x,3.7,0);env.add(tree);
          }
          for(const y of [-3,2]){
            const stripe=new T.Mesh(new T.BoxGeometry(13,.06,.004),new T.MeshBasicMaterial({color:'#fbf5cb'}));
            stripe.position.y=y;env.add(stripe);
          }
        }
      }
    }
    const wanted=new Map(p.objects.map(o=>[o.id,JSON.stringify([o.type,o.actor])]));
    for(const [id,item] of actors)if(wanted.get(id)!==item.sig){release(item.root);actors.delete(id)}
    for(const o of p.objects){
      if(!actors.has(o.id)){
        const rig=o.type==='tokoh'?spawn(kit,ct,o.actor):null;
        const root=rig?rig.root:models(T,o.type);
        if(!rig)set.add(root);
        actors.set(o.id,{sig:wanted.get(o.id),root,rig,face:rig&&attachFace(rig)});
      }
      actors.get(o.id).root.visible=o.visible;
    }
  }
  function resize(width){
    canvas.width=width;canvas.height=width*9/16;
    r.setSize(width,canvas.height,false);
  }
  resize(768);
  function arrange(p,track,f){
    const t=f/fps;
    for(const o of p.objects){
      if(!o.visible)continue;
      const item=actors.get(o.id),k=poseAt(o,f);
      if(!item.rig){
        item.root.position.set(k.x,k.y,k.z);
        item.root.rotation.z=T.MathUtils.degToRad(k.yaw);continue;
      }
      const a=idle([k.x,k.y],T.MathUtils.degToRad(k.yaw));
      const elapsed=(f-current(o.keys,f).f)/fps;
      if(k.action==='jalan'){
        const stride=Math.sin(elapsed*12);
        a.L.angle=.48*stride;a.R.angle=-a.L.angle;
        a.L.lift=Math.max(0,stride)*.054;a.R.lift=Math.max(0,-stride)*.054;
      }
      const cue=track.lines.find(l=>l.role===o.id&&f>=l.start&&f<l.end);
      const mood=cue?.emotion??(k.action==='kaget'?'kaget':k.mood);
      const nod=k.action==='angguk'?.17*Math.sin(elapsed*8):cue?.049*Math.sin(t*11):0;
      pose(item.rig,t,a,{head:.073*Math.sin(t*2+o.actor.seed),nod:nod-(mood==='kaget'?.095:0),
        waveR:k.action==='sapa'?wave(elapsed%2,0,1.96):undefined});
      item.rig.root.position.z=k.z;
      item.face(sampleFace(track,o.id,f,{mood,look:k.yaw/160,blinks:[30+o.actor.seed%24,102,154]}));
    }
    for(const fn of after)fn(f);
    const c=cameraAt(p,f);
    cam.position.set(c.x,c.z,-c.y);cam.lookAt(c.tx,c.tz,0);cam.updateMatrixWorld();
    const night=p.look==='Malam',warm=p.look==='Sore';
    sun.color.set(night?0x9ab3ff:warm?0xffddba:0xfffaff);
    rim.color.set(night?0x61ddff:warm?0xffb26a:0xb1ddff);
    fill.intensity=night?.7:1.85;
    r.toneMappingExposure=p.exposure*(night?.65:1);
    scene.background=new T.Color(night?'#213153':'#92d2ea');
    scene.fog=new T.FogExp2(night?'#182748':warm?'#86524d':'#d8e4ec',.052);
  }
  function draw(p,track,f){
    arrange(p,track,f);r.render(scene,cam);
    const w=canvas.width,h=canvas.height;
    ctx.drawImage(r.domElement,0,0);
    if(p.vignette){
      const g=ctx.createRadialGradient(w*.5,h*.46,.17*w,w*.5,h*.5,.6*w);
      g.addColorStop(0,'#0000');g.addColorStop(1,'rgba(7,6,22,'+p.vignette+')');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    }
    const text=p.subtitles&&p.lines.find(l=>f>=l.start&&f<l.end)?.text;
    if(text){
      ctx.font='900 '+Math.round(w*.033)+'px sans-serif';
      ctx.textAlign='center';ctx.lineWidth=w*.007;ctx.lineJoin='round';
      ctx.strokeStyle='#211727';ctx.fillStyle='#fff4c6';
      const lines=[''];
      for(const word of text.split(/\s+/)){
        const s=lines.at(-1)+' '+word;
        if(ctx.measureText(s).width>w*.82&&lines.at(-1))lines.push(word);
        else lines[lines.length-1]=s.trim();
      }
      lines.forEach((line,i)=>{
        const y=h*.893-(lines.length-i-1)*w*.041;
        ctx.strokeText(line,w/2,y,w*.86);ctx.fillText(line,w/2,y,w*.86);
      });
    }
  }
  function check(p,track){
    const warnings=new Map(),say=(id,msg)=>{if(!warnings.has(id))warnings.set(id,msg)};
    for(let f=0;f<p.frames;f++){
      const c=cameraAt(p,f);
      cam.position.set(c.x,c.z,-c.y);cam.lookAt(c.tx,c.tz,0);cam.updateMatrixWorld();
      const people=[];
      for(const o of p.objects.filter(v=>v.visible&&v.actor)){
        const k=poseAt(o,f);
        for(const prev of people)if(Math.hypot(k.x-prev.x,k.y-prev.y)<.51*(prev.s+o.actor.scale)&&Math.abs(k.z-prev.z)<1){
          say(o.id+prev.id,prev.name+' dan '+o.name+' terlalu dekat pada frame '+f+'.');
        }
        people.push({...k,id:o.id,s:o.actor.scale,name:o.name});
        if(p.lines.some(l=>l.role===o.id&&f>=l.start&&f<l.end)){
          for(const z of [1.03,1.434]){
            const v=new T.Vector3(k.x,k.z+z*o.actor.scale,-k.y).project(cam);
            if(Math.abs(v.x)>.94||Math.abs(v.y)>.96||v.z>1||v.z< -1)
              say(o.id+'crop','Kepala '+o.name+' dekat tepi atau di luar gambar pada frame '+f+'.');
          }
        }
      }
    }
    return [...warnings.values()];
  }
  function pick(x,y){
    const ray=new T.Raycaster();ray.setFromCamera({x,y},cam);
    const roots=new Map([...actors].filter(([,a])=>a.root.visible).map(([id,a])=>[a.root,id]));
    let n=ray.intersectObjects([...roots.keys()],true)[0]?.object;
    while(n&&!roots.has(n))n=n.parent;
    return roots.get(n);
  }
  return {resize,sync,draw,check,pick};
}
