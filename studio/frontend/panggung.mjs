import * as T from 'three';
import {createAvatarKit} from './lib/avatar.js';
import {HAIR} from './lib/hair.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {idle,pose,wave} from './gerak.mjs';
import {sampleFace,attachFace} from './wajah.mjs';
import {models} from './model.mjs';
import {kedai} from './kedai.mjs';
import {poseAt,cameraAt,fps,current,dimensions} from './proyek.mjs';
import {createGizmo} from './gizmo.mjs';
import {attachAccessories} from './aksesori.mjs';
import {sampleAction,blendPoses,computeSmartLookAt,smartBlinkFrames} from './animasi.mjs';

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

const QUALITY_SCALE={low:0.5,medium:0.75,high:1};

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

  // Grid bantu penempatan 3D (hanya tampil di editor, disembunyikan saat ekspor)
  const grid=new T.GridHelper(16,32,0x7c5cff,0x444963);
  grid.rotation.x=Math.PI/2;
  grid.position.z=0.004;
  grid.material.opacity=0.38;
  grid.material.transparent=true;
  grid.visible=false;
  set.add(grid);

  // Cincin indikator objek aktif
  const ringMat=new T.MeshBasicMaterial({color:0x9b87ff,transparent:true,opacity:0.85,side:T.DoubleSide,depthTest:false});
  const selRing=new T.Mesh(new T.RingGeometry(0.46,0.54,48),ringMat);
  selRing.position.z=0.015;
  selRing.renderOrder=950;
  selRing.visible=false;
  set.add(selRing);

  const gizmo=createGizmo(T,set,cam);

  const actors=new Map(),after=[];
  const kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:cb=>after.push(cb),
    texture(cv,{repeat=false}={}){
      const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
      return t;
    }});
  let env,name,quality='high',showGrid=false,currentAspect='16:9',currentWidth=768;
  let lastSelectedId=null;

  function applyRenderScale(){
    const qScale=QUALITY_SCALE[quality]??1;
    const rw=Math.max(160,Math.round((canvas.width*qScale)/2)*2);
    const rh=Math.max(120,Math.round((canvas.height*qScale)/2)*2);
    r.setSize(rw,rh,false);
    r.shadowMap.enabled=quality!=='low';
    sun.castShadow=quality!=='low';
  }

  function applyCameraAspect(aspect){
    const {width,height}=dimensions(currentWidth,aspect);
    const ratio=width/height;
    cam.aspect=ratio;
    // Sesuaikan FOV agar adegan vertikal/persegi tetap nyaman tanpa memotong karakter di tepi
    cam.fov=ratio>=1.5?35:Math.min(70,Math.max(35,Math.round(35*(1.6/Math.sqrt(ratio)))));
    cam.updateProjectionMatrix();
  }

  function sync(p){
    const targetAspect=p.aspect||'16:9';
    if(targetAspect!==currentAspect){
      currentAspect=targetAspect;
      resize(currentWidth,currentAspect);
    }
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
    const wanted=new Map(p.objects.map(o=>[o.id,JSON.stringify([o.type,o.actor,o.accessories||[],o.accColor||''])]));
    for(const [id,item] of actors)if(wanted.get(id)!==item.sig){release(item.root);actors.delete(id)}
    for(const o of p.objects){
      if(!actors.has(o.id)){
        const rig=o.type==='tokoh'?spawn(kit,ct,o.actor):null;
        if(rig)attachAccessories(T,rig,o.accessories||[],o.accColor||'#ef4444',o.actor);
        const root=rig?rig.root:models(T,o.type);
        if(!rig)set.add(root);
        actors.set(o.id,{sig:wanted.get(o.id),root,rig,face:rig&&attachFace(rig)});
      }
      actors.get(o.id).root.visible=o.visible;
    }
  }

  function resize(width,aspect=currentAspect){
    currentWidth=width;
    currentAspect=aspect;
    const dim=dimensions(width,aspect);
    canvas.width=dim.width;canvas.height=dim.height;
    applyCameraAspect(aspect);
    applyRenderScale();
    return dim;
  }
  resize(768,'16:9');

  function setQuality(q){
    if(!QUALITY_SCALE[q])return;
    quality=q;
    applyRenderScale();
  }
  function setGrid(v){
    showGrid=Boolean(v);
    grid.visible=showGrid;
  }
  function arrange(p,track,f,{exportMode=false,selectedId=lastSelectedId}={}){
    lastSelectedId=selectedId;
    const targetAspect=p.aspect||'16:9';
    if(targetAspect!==currentAspect)resize(currentWidth,targetAspect);

    const t=f/fps;
    const smart=p.smartAnim!==false;
    // Cari pembicara aktif untuk Smart Look-At dan reaksi pendengar
    const activeCue=track.lines.find(l=>f>=l.start&&f<l.end);
    const speakerObj=smart&&activeCue?p.objects.find(o=>o.id===activeCue.role&&o.visible&&o.actor):null;
    const speakerPose=speakerObj?poseAt(speakerObj,f):null;

    for(const o of p.objects){
      if(!o.visible)continue;
      const item=actors.get(o.id),k=poseAt(o,f);
      const ks=k.scale??1;
      if(!item.rig){
        item.root.position.set(k.x,k.y,k.z);
        item.root.rotation.z=T.MathUtils.degToRad(k.yaw);
        item.root.scale.setScalar(ks);
        continue;
      }
      const curKey=current(o.keys,f);
      const curIdx=o.keys.indexOf(curKey);
      const prevKey=curIdx>0?o.keys[curIdx-1]:null;
      const elapsed=(f-curKey.f)/fps;
      let animPose=sampleAction(k.action,elapsed,o.actor.seed);

      // Transisi halus antargerakan (blend window)
      const blendFrames=curKey.blend??8;
      if(prevKey&&blendFrames>0&&(f-curKey.f)<blendFrames&&prevKey.action!==curKey.action){
        const prevElapsed=(f-prevKey.f)/fps;
        const prevPose=sampleAction(prevKey.action,prevElapsed,o.actor.seed);
        animPose=blendPoses(prevPose,animPose,(f-curKey.f)/blendFrames);
      }

      const a=idle([k.x,k.y],T.MathUtils.degToRad(k.yaw));
      a.L=animPose.L;
      a.R=animPose.R;
      a.flight=animPose.flight;
      a.lean=animPose.lean;

      const cue=track.lines.find(l=>l.role===o.id&&f>=l.start&&f<l.end);
      const isListening=smart&&speakerObj&&speakerObj.id!==o.id;
      const lookAt=isListening?computeSmartLookAt(k,speakerPose,0.56):0;
      const listenNod=isListening&&k.action==='diam'?0.032*Math.sin(t*4.2+o.actor.seed):0;
      const speakNod=cue?0.052*Math.sin(t*11):0;
      const mood=cue?.emotion??(k.action==='kaget'?'kaget':k.mood);

      pose(item.rig,t,a,{
        head:animPose.head+lookAt,
        nod:animPose.nod+listenNod+speakNod-(mood==='kaget'?.085:0),
        waveL:animPose.waveL,
        waveR:animPose.waveR,
        seat:animPose.seat,
        breath:smart?animPose.breath:0,
      });
      item.rig.root.position.z=k.z;
      item.rig.root.scale.setScalar(o.actor.scale*ks);
      const blinks=smart?smartBlinkFrames(o.actor.seed,p.frames):[];
      const eyeLook=isListening?lookAt*0.75:k.yaw/160;
      item.face(sampleFace(track,o.id,f,{mood,look:eyeLook,blinks}));
    }
    for(const fn of after)fn(f);
    const c=cameraAt(p,f);
    cam.position.set(c.x,c.z,-c.y);cam.lookAt(c.tx,c.tz,0);cam.updateMatrixWorld();

    // Update helper hanya saat mode editor
    const selObj=!exportMode&&selectedId?p.objects.find(o=>o.id===selectedId&&o.visible):null;
    grid.visible=!exportMode&&showGrid;
    if(selObj){
      const sk=poseAt(selObj,f);
      selRing.visible=true;
      selRing.position.set(sk.x,sk.y,sk.z+0.015);
      const ringScale=Math.max(0.6,(selObj.actor?selObj.actor.scale:1)*(sk.scale??1));
      selRing.scale.setScalar(ringScale);
      gizmo.attach(sk.x,sk.y,sk.z,sk.yaw,!selObj.locked);
    }else{
      selRing.visible=false;
      gizmo.attach(0,0,0,0,false);
    }

    const night=p.look==='Malam',warm=p.look==='Sore';
    sun.color.set(night?0x9ab3ff:warm?0xffddba:0xfffaff);
    rim.color.set(night?0x61ddff:warm?0xffb26a:0xb1ddff);
    fill.intensity=night?.7:1.85;
    r.toneMappingExposure=p.exposure*(night?.65:1);
    scene.background=new T.Color(night?'#213153':'#92d2ea');
    scene.fog=(!exportMode&&quality==='low')?null:new T.FogExp2(night?'#182748':warm?'#86524d':'#d8e4ec',.052);
  }

  function draw(p,track,f,opts={}){
    const {exportMode=false}=opts;
    let savedQuality=null;
    if(exportMode&&quality!=='high'){
      savedQuality=quality;
      quality='high';
      applyRenderScale();
    }
    try{
      arrange(p,track,f,opts);r.render(scene,cam);
      const w=canvas.width,h=canvas.height;
      ctx.imageSmoothingEnabled=quality!=='low';
      ctx.drawImage(r.domElement,0,0,w,h);
      if(p.vignette){
        const g=ctx.createRadialGradient(w*.5,h*.46,.17*Math.min(w,h),w*.5,h*.5,.68*Math.max(w,h));
        g.addColorStop(0,'#0000');g.addColorStop(1,'rgba(7,6,22,'+p.vignette+')');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      }
      const text=p.subtitles&&p.lines.find(l=>f>=l.start&&f<l.end)?.text;
      if(text){
        const fontSize=Math.round(Math.min(w,h*1.1)*.04);
        ctx.font='900 '+fontSize+'px sans-serif';
        ctx.textAlign='center';ctx.lineWidth=Math.max(2,fontSize*.21);ctx.lineJoin='round';
        ctx.strokeStyle='#211727';ctx.fillStyle='#fff4c6';
        const lines=[''];
        for(const word of text.split(/\s+/)){
          const s=lines.at(-1)+' '+word;
          if(ctx.measureText(s).width>w*.84&&lines.at(-1))lines.push(word);
          else lines[lines.length-1]=s.trim();
        }
        const baseY=h/w>1.2?h*.80:h*.893;
        lines.forEach((line,i)=>{
          const y=baseY-(lines.length-i-1)*fontSize*1.26;
          ctx.strokeText(line,w/2,y,w*.88);ctx.fillText(line,w/2,y,w*.88);
        });
      }
    }finally{
      if(savedQuality){quality=savedQuality;applyRenderScale()}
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
        const effScale=o.actor.scale*(k.scale??1);
        for(const prev of people)if(Math.hypot(k.x-prev.x,k.y-prev.y)<.51*(prev.s+effScale)&&Math.abs(k.z-prev.z)<1){
          say(o.id+prev.id,prev.name+' dan '+o.name+' terlalu dekat pada frame '+f+'.');
        }
        people.push({...k,id:o.id,s:effScale,name:o.name});
        if(p.lines.some(l=>l.role===o.id&&f>=l.start&&f<l.end)){
          for(const z of [1.03,1.434]){
            const v=new T.Vector3(k.x,k.z+z*effScale,-k.y).project(cam);
            if(Math.abs(v.x)>.94||Math.abs(v.y)>.96||v.z>1||v.z<-1)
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

  return {
    resize,sync,draw,check,pick,
    setQuality,getQuality:()=>quality,
    setGrid,getGrid:()=>showGrid,
    gizmo,
  };
}

// Pratinjau 3D turntable ringan untuk Character Creator modal
export function createCharPreview(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true});
  r.setSize(canvas.width||300,canvas.height||340,false);
  r.toneMapping=T.ACESFilmicToneMapping;
  r.toneMappingExposure=1.18;
  r.shadowMap.enabled=false;
  const scene=new T.Scene();
  scene.background=new T.Color('#141726');
  const set=new T.Group();set.rotation.x=-Math.PI/2;scene.add(set);

  // Pedestal halus di bawah kaki karakter
  const ped=new T.Mesh(
    new T.CylinderGeometry(0.68,0.74,0.08,32),
    new T.MeshStandardMaterial({color:'#23273d',roughness:0.75,metalness:0.15})
  );
  ped.rotation.x=Math.PI/2;ped.position.z=-0.04;set.add(ped);
  const rimRing=new T.Mesh(
    new T.TorusGeometry(0.7,0.012,8,48),
    new T.MeshBasicMaterial({color:'#7c5cff'})
  );
  rimRing.position.z=0.002;set.add(rimRing);

  const cam=new T.PerspectiveCamera(34,(canvas.width||300)/(canvas.height||340),0.05,40);
  cam.position.set(0,1.02,2.75);cam.lookAt(0,0.76,0);

  const keyL=new T.DirectionalLight(0xffe8d6,2.4);keyL.position.set(-2.2,3.5,3.0);
  const rimL=new T.DirectionalLight(0x9b87ff,2.0);rimL.position.set(2.2,2.4,-2.5);
  const fillL=new T.HemisphereLight(0xfffaff,0x33364f,1.65);
  scene.add(keyL,rimL,fillL);

  const after=[];
  const kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:cb=>after.push(cb),
    texture(cv,{repeat=false}={}){
      const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
      return t;
    }});

  let sig='',rig=null,face=null;
  function render(entry,yawDeg=0,mood='ramah',action='diam'){
    const safeActor={...entry.actor,id:'preview-actor'};
    const nextSig=JSON.stringify([safeActor,entry.accessories||[],entry.accColor||'']);
    if(nextSig!==sig){
      if(rig)release(rig.root);
      sig=nextSig;
      rig=spawn(kit,ct,safeActor);
      attachAccessories(T,rig,entry.accessories||[],entry.accColor||'#ef4444',safeActor);
      face=attachFace(rig);
    }
    const a=idle([0,0],T.MathUtils.degToRad(yawDeg));
    pose(rig,0,a,{head:0,nod:0,waveR:action==='sapa'?wave(0.8,0,1.96):undefined});
    const dist=Math.max(1.85,Math.min(3.8,2.75*Math.max(0.7,safeActor.scale)));
    const mid=0.76*safeActor.scale;
    cam.position.set(0,mid+0.24,dist);cam.lookAt(0,mid,0);
    face(sampleFace({lines:[]},'preview-actor',0,{mood,look:0,blinks:[]}));
    for(const fn of after)fn(0);
    r.render(scene,cam);
  }
  function dispose(){
    if(rig)release(rig.root);
    release(ped);release(rimRing);
    r.dispose();
  }
  return {render,dispose};
}
