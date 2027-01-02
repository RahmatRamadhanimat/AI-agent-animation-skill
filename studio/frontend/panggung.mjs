import {lookFor} from './variasi.mjs';
import {bindRig} from './adaptor.mjs';
import {createVisualLayer} from './gaya.mjs';
import {choreograph,linkHands} from './interaksi.mjs';
import {actingAt} from './lakon.mjs';
import {film,shakeAt} from './film.mjs';
import {articulate} from './ruas.mjs';
import {holding,drop,ragdoll,detour,crossings} from './dinamika.mjs';
import * as T from 'three';
import {createAvatarKit} from './lib/avatar.js';
import {HAIR} from './lib/hair.js';
import * as ct from './lib/codetex.js';
import {spawn} from './profil.mjs';
import {idle,pose,wave} from './gerak.mjs';
import {sampleFace,attachFace} from './wajah.mjs';
import {models} from './model.mjs';
import {kedai} from './kedai.mjs';
import {projectAt,sceneAt,poseAt,cameraAt,fps,current,dimensions} from './proyek.mjs';
import {createGizmo} from './gizmo.mjs';
import {attachAccessories} from './aksesori.mjs';
import {sampleAction,blendPoses,computeSmartLookAt,smartBlinkFrames} from './animasi.mjs';
import {buildWorldSet,buildExtraProp,EXTRA_PROP_IDS} from './dunia.mjs';

import {directedCamera} from './sinematik.mjs';
import {measure,compose,collisions,separate} from './ruang.mjs';

export function floorAt(set,x,y){
  if(set==='Gang Melati'&&Math.abs(x)<=14&&y>=1.2&&y<=6.4)return .12;
  if(set==='Jalan Raya'&&Math.abs(x)<=24&&((y>=2.3&&y<=8.1)||(y>=-7.3&&y<=-3.1)))return .16;
  if(set==='Taman Kota'&&Math.abs(x)<=18&&y>=-.9&&y<=1.3)return .015;
  return 0;
}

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
  const cinema=film(set,scene,sun,rim,fill,r);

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

  const visual=createVisualLayer(T);
  const actors=new Map(),after=[];
  const kit=createAvatarKit({SET:set,FPS:fps,L:{glow:1},afterFrame:cb=>after.push(cb),
    texture(cv,{repeat=false}={}){
      const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
      if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
      return t;
    }});
  let env,name,quality='high',showGrid=false,currentAspect='16:9',currentWidth=768;
  let lastSelectedId=null,scenery;
  const backdrop={id:'@set',name:'latar'};
  function measures(p,f){
    set.updateMatrixWorld(true);
    if(!scenery){
      scenery=measure(env,backdrop);
      // Lantai dan marka bukan penghalang penempatan.
      scenery.parts=scenery.parts.filter(b=>b.max.y>.18);
    }
    const items=[];
    for(const o of p.objects)if(o.visible){
      const it=actors.get(o.id);
      if(it.root.visible)items.push({...measure(it.root,o,it.rig),heldBy:holding(o,f)?o.hold.actor:null});
    }
    return [...items,scenery];
  }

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
    cam.userData.baseFov=cam.fov;
    cam.updateProjectionMatrix();
  }

  function environment(location){
    if(name===location)return;
    visual.reset();
    if(env)release(env);
    scenery=null;
    env=new T.Group();set.add(env);name=location;
    buildWorldSet(T,env,name,kedai,models);
  }

  function sync(p){
    const targetAspect=p.aspect||'16:9';
    if(targetAspect!==currentAspect){
      currentAspect=targetAspect;
      resize(currentWidth,currentAspect);
    }
    if(!p.board||!env)environment(p.set);
    const sides=new Map(p.objects.map(o=>[o.id,new Set()]));
    for(const v of p.interactions??[]){
      sides.get(v.a).add(v.left);
      if(v.type!=='pickup')sides.get(v.b).add(v.right);
    }
    const wanted=new Map(p.objects.map(o=>[o.id,JSON.stringify([o.type,o.actor,o.rigSpec,o.wardrobe?.[p.visualStyle??'roblox'],(o.wardrobe||o.rigSpec?.profile==='otomatis')?p.visualStyle:null,o.accessories||[],o.accColor||'',o.paint||'',!!(o.actor&&o.physics),...sides.get(o.id)])]));
    for(const [id,item] of actors)if(wanted.get(id)!==item.sig){visual.reset();release(item.root);actors.delete(id)}
    for(const o of p.objects){
      if(!actors.has(o.id)){
        const look=o.type==='tokoh'?lookFor(o,p.visualStyle):null;
        const rig=look?spawn(kit,ct,look.actor):null;
        if(rig)rig.costume=look.look;
        const body=rig&&o.physics?articulate(T,rig):null;
        if(rig)attachAccessories(T,rig,o.accessories||[],o.accColor||'#ef4444',o.actor);
        const root=rig?rig.root:(EXTRA_PROP_IDS.includes(o.type)?buildExtraProp(T,o.type,o.paint):models(T,o.type,o.paint));
        if(!rig)set.add(root);
        const hands=rig?linkHands(rig,sides.get(o.id)):{};
        if(rig)bindRig(rig,look.spec,p.visualStyle);
        actors.set(o.id,{hands,sig:wanted.get(o.id),root,rig,body,face:rig&&attachFace(rig)});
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
  let signature='',plans=new Map(),failures=[];
  function simulate(p,track){
    if(!p.objects.some(o=>o.physics)){
      signature='';plans.clear();failures=[];return;
    }
    const sig=JSON.stringify([p.frames,p.set,p.visualStyle,p.board?.scenes,p.interactions,p.smartAnim,p.objects,p.lines.map(l=>[l.start,l.end,l.emotion,l.role])]);
    if(signature===sig)return;
    signature=sig;plans.clear();failures=[];
    // Simulasikan tubuh sebelum mengambil posisi lepas dari telapak.
    const moving=p.objects.filter(o=>o.visible&&o.physics).sort((a,b)=>Number(!!b.actor)-Number(!!a.actor));
    for(const o of moving){
      const f=o.physics.start;
      const items=arrange(p,track,f,{layout:true,baking:true});
      const item=items.find(i=>i.object===o);
      try{
        if(!item)throw Error('Pemegang '+o.name+' disembunyikan');
        const local=projectAt(p,f);
        plans.set(o.id,o.actor?ragdoll(local,o,actors.get(o.id),(x,y)=>floorAt(local.set,x,y)):drop(local,item,items));
      }catch(e){failures.push({id:o.id,f,message:e.message})}
    }
  }

  function inspectPhysics(p,track,f){
    if(!Number.isInteger(f)||f<0||f>=p.frames)throw Error('Frame di luar proyek.');
    const items=arrange(p,track,f,{layout:true});
    const bodies=items.filter(i=>i.object!==backdrop).map(i=>({
      id:i.object.id,position:i.root.position.toArray(),bottom:i.box.min.y,top:i.box.max.y,heldBy:i.carried??i.heldBy??null
    }));
    return {bodies,interactions:items.interactions,contacts:collisions(items).map(pair=>pair.map(i=>i.object.id)),
      events:[...plans.values()].flatMap(v=>v.events).sort((a,b)=>a.frame-b.frame).map(e=>({...e})),
      failures:failures.map(v=>({...v}))};
  }

  function correct(p,track,f){
    sync(p);
    const items=arrange(p,track,f,{layout:true});
    const fixed=[],moving=[],changes=[];
    for(const item of items){
      const o=item.object;
      if(o===backdrop||o.locked||o.actor||o.physics||o.hold||p.interactions?.some(e=>e.prop===o.id)||o.keys.length!==1)fixed.push(item);
      else moving.push(item);
    }
    // Pertahankan perabot besar, cari ruang untuk benda yang lebih kecil.
    const size=i=>i.box.getSize(new T.Vector3()).lengthSq();
    for(const item of moving.sort((a,b)=>size(b)-size(a))){
      const o=item.object,k=o.keys[0];
      const ground=(x,y)=>Math.max(k.z<=floorAt(sceneAt(p,f).set,k.x,k.y)?0:k.z,floorAt(sceneAt(p,f).set,x,y));
      const {x,y,shifted}=separate(item,fixed,ground);
      if(x||y){
        const z=ground(k.x+x,k.y+y);
        k.x+=x;k.y+=y;k.z=z;
        changes.push({id:o.id,name:o.name,x,y});
      }
      fixed.push(shifted);
    }
    return changes;
  }

  function reroute(p,track,id){
    const o=p.objects.find(a=>a.id===id);
    if(!o?.actor||o.locked||!o.visible||o.physics)throw Error('Pilih tokoh yang terlihat, tidak terkunci dan tanpa ragdoll.');
    sync(p);
    return detour(o,arrange(p,track,0,{layout:true}));
  }

  function arrange(p,track,f,{exportMode=false,selectedId=lastSelectedId,audit=false,layout=false,baking=false}={}){
    if(!baking)simulate(p,track);
    p=projectAt(p,f);
    environment(p.set);
    if(p.board)for(const o of p.objects)actors.get(o.id).root.visible=o.visible;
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
      item.root.visible=true;
      for(const link of Object.values(item.hands)){
        link.elbow.quaternion.identity();link.wrist.quaternion.identity();
      }
      if(item.body)for(const link of item.body.links){
        link.joint.rotation.x=0;link.shoe.rotation.x=0;
      }
      if(!item.rig){
        item.root.position.set(k.x,k.y,Math.max(k.z,floorAt(p.set,k.x,k.y)));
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
      const ground=Math.max(k.z,floorAt(p.set,k.x,k.y));
      const scale=o.actor.scale*ks;
      for(const [side,sign] of [['L',1],['R',-1]]){
        const foot=animPose[side],x=sign*(item.rig.motion?.dimensions.hip??.125)*scale,y=.5*Math.sin(foot.angle)*scale;
        const cos=Math.cos(a.yaw),sin=Math.sin(a.yaw);
        const height=floorAt(p.set,k.x+x*cos-y*sin,k.y+x*sin+y*cos);
        a[side]={...foot,lift:Math.max(foot.lift,animPose.flight)+(Math.max(k.z,height)-ground)/scale};
      }
      a.flight=animPose.flight;
      a.lean=animPose.lean;

      const cue=track.lines.find(l=>l.role===o.id&&f>=l.start&&f<l.end);
      const isListening=smart&&speakerObj&&speakerObj.id!==o.id;
      const lookAt=isListening?computeSmartLookAt(k,speakerPose,0.56):0;
      const listenNod=isListening&&k.action==='diam'?0.032*Math.sin(t*4.2+o.actor.seed):0;
      const speakNod=cue?0.052*Math.sin(t*11):0;
      const mood=cue?.emotion??(k.action==='kaget'?'kaget':k.mood);

      const act=actingAt(p,track,o,f,poseAt);
      if(act)a.lean+=act.lean;
      pose(item.rig,t,a,{
        head:animPose.head+(act?act.yaw:lookAt),
        nod:animPose.nod+(act?act.pitch:listenNod+speakNod-(mood==='kaget'?.085:0)),
        waveL:animPose.waveL,
        waveR:animPose.waveR,
        seat:animPose.seat,
        breath:smart?animPose.breath:0,
      });
      if(act){
        item.rig.neck.rotation.y=act.tilt;
        for(const [side,w] of Object.entries(act.arms)){
          const arm=item.rig['arm_'+side];
          arm.rotation.x+=w.forward;
          arm.rotation.y+=(side==='L'?-1:1)*w.outward;
        }
      }
      item.rig.root.position.z=ground;
      item.rig.root.scale.setScalar(o.actor.scale*ks);
      if(o.physics&&f>o.physics.start)plans.get(o.id)?.apply(item.root,f);
      if(audit||layout)continue;
      const blinks=smart?smartBlinkFrames(o.actor.seed,p.frames):[];
      const eyeLook=isListening?lookAt*0.75:k.yaw/160;
      const face=act?.face??sampleFace(track,o.id,f,{mood,look:eyeLook,blinks});
      if(p.board&&!cue&&k.action==='menguap'){
        const w=Math.sin((elapsed%1.8)*Math.PI/1.8);
        face.blink=Math.max(face.blink,w*w);face.shape='OU';
        face.width=.072;face.gap=.089*w*w;
      }
      item.face(face);
    }
    // Ayun sebelum pelepasan dan turunkan tangan sesudahnya.
    for(const o of p.objects)if(o.hold&&o.physics&&o.visible){
      const a=p.objects.find(v=>v.id===o.hold.actor);
      if(!a.visible||f<(o.hold.start??0)||f>(a.physics?.start??Infinity))continue;
      const t=(f-o.physics.start)/(f<o.physics.start?9:7);
      if(Math.abs(t)>=1)continue;
      const arm=actors.get(a.id).rig['arm_'+o.hold.side];
      const w=.5+.5*Math.cos(t*Math.PI);
      arm.rotation.x+=(-1.32-arm.rotation.x)*w;
    }
    // Hitung kembali titik kontak saat berpindah frame.
    for(const o of p.objects)if(holding(o,f)&&o.visible){
      const owner=actors.get(o.hold.actor),prop=actors.get(o.id).root;
      prop.visible=owner.root.visible;
      const name='arm_'+o.hold.side;
      const elbow=owner.body?.links.find(l=>l.name===name)?.joint;
      const arm=elbow||owner.rig[name];
      const wrist=arm.localToWorld(new T.Vector3(0,-.1,(elbow?-.1375:-.325)*(owner.rig.motion?.dimensions.arm??1)));
      prop.position.copy(set.worldToLocal(wrist));
      prop.rotation.z=owner.root.rotation.z;
    }
    for(const o of p.objects)if(!o.actor&&o.visible&&o.physics&&f>o.physics.start)
      plans.get(o.id)?.apply(actors.get(o.id).root,f);
    const interactions=choreograph(p,f,actors,set);
    for(const fn of after)fn(f);
    const items=measures(p,f);
    items.interactions=interactions;
    for(const item of items){
      item.precise=interactions.some(e=>e.prop===item.object.id||e.hands.some(h=>h.actor===item.object.id));
      const event=interactions.find(v=>v.prop===item.object.id&&v.owner);
      if(event)item.carried=event.owner;
    }
    if(layout)return items;
    const faults=failures.filter(v=>v.f===f).map(v=>['fisika/'+v.id,v.message]);
    for(const e of interactions)if(e.error)faults.push(['grip/'+e.index,e.error]);
    const shot=current(p.shots,f);
    let camera=cameraAt(p,f);
    if(shot.director){
      const end=p.shots[p.shots.indexOf(shot)+1]?.f??p.frames;
      const planned=directedCamera(shot,f,end,items,cam.aspect);
      if(planned.warning)faults.push(['axis/'+shot.f,planned.warning]);
      else camera=planned;
    }else if(shot.follow){
      const subject=items.find(it=>it.object.id===shot.follow);
      if(subject){
        const loc=subject.root.position;
        camera.x+=loc.x;camera.tx+=loc.x;camera.y+=loc.y;camera.ty=loc.y;
        camera.z+=loc.z;camera.tz+=loc.z;
        camera.subjects=[shot.follow];
      }else faults.push(['follow/'+shot.f,'Target kamera disembunyikan']);
    }
    cam.fov=camera.fov??cam.userData.baseFov;
    camera.shake=shakeAt(p,f);
    compose(cam,camera,shot,items,['9:16','4:5'].includes(currentAspect),
      audit?(item,type,msg)=>faults.push([item.object.id+'/'+type,item.object.name+' '+msg]):null);
    if(audit)return {items,faults};

    // Update helper hanya saat mode editor
    const selObj=!exportMode&&selectedId?p.objects.find(o=>o.id===selectedId&&o.visible):null;
    grid.visible=!exportMode&&showGrid;
    if(selObj){
      const sk=poseAt(selObj,f);
      selRing.visible=true;
      const pos=actors.get(selObj.id).root.position;
      selRing.position.set(pos.x,pos.y,pos.z+.015);
      const ringScale=Math.max(0.6,(selObj.actor?selObj.actor.scale:1)*(sk.scale??1));
      selRing.scale.setScalar(ringScale);
      gizmo.attach(pos.x,pos.y,pos.z,sk.yaw,!selObj.locked&&!selObj.hold);
    }else{
      selRing.visible=false;
      gizmo.attach(0,0,0,0,false);
    }

    const night=p.look==='Malam',warm=p.look==='Sore';
    sun.color.set(night?0x9ab3ff:warm?0xffddba:0xfffaff);
    rim.color.set(night?0x61ddff:warm?0xffb26a:0xb1ddff);
    fill.intensity=night?.7:1.85;
    r.toneMappingExposure=p.exposure*(night?(p.board?.scenes?.length ? .95 : .65):1);
    scene.background=new T.Color(night?'#213153':'#92d2ea');
    scene.fog=(!exportMode&&quality==='low')?null:new T.FogExp2(night?'#182748':warm?'#86524d':'#d8e4ec',.052);
    cinema.arrange(p,f);
  }

  let lastDraw;
  function draw(p,track,f,opts={}){
    lastDraw=[p,track,f,opts];
    const {exportMode=false}=opts;
    let savedQuality=null;
    if(exportMode&&quality!=='high'){
      savedQuality=quality;
      quality='high';
      applyRenderScale();
    }
    try{
      arrange(p,track,f,opts);
      visual.render(p.visualStyle,{scene,camera:cam,actors,env},()=>r.render(scene,cam));
      const w=canvas.width,h=canvas.height;
      ctx.imageSmoothingEnabled=quality!=='low';
      ctx.drawImage(r.domElement,0,0,w,h);
      if(p.cinema?.bloom)cinema.bloom(ctx,w,h,p.cinema.bloom);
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
        const portrait=h/w>1.2;
        const baseY=h*(portrait?.76:.90);
        const centerX=w*(portrait?.46:.5),maxWidth=w*(portrait?.72:.82);
        lines.forEach((line,i)=>{
          const y=baseY-(lines.length-i-1)*fontSize*1.26;
          ctx.strokeText(line,centerX,y,maxWidth);ctx.fillText(line,centerX,y,maxWidth);
        });
      }
    }finally{
      if(savedQuality){quality=savedQuality;applyRenderScale()}
    }
  }

  function checkHands(p,track){
    let prev=null;
    for(let f=0;f<p.frames;f++){
      const items=arrange(p,track,f,{layout:true});
      if(p.board&&sceneAt(p,f).f===f)prev=null;
      const problem=items.interactions.find(e=>e.error);
      if(problem)return {f,message:problem.error};
      if(items.interactions.length){
        const hit=[...collisions(items),...crossings(prev,items)].find(([a,b])=>a.precise||b.precise);
        if(hit)return {f,message:hit.map(o=>o.object.name).join(' bertabrakan dengan ')};
      }
      prev=items;
    }
    return null;
  }
  function check(p,track){
    const warnings=new Map();
    let prev=null;
    try{
      for(let f=0;f<p.frames;f++){
        const {items,faults}=arrange(p,track,f,{audit:true});
        for(const [a,b] of collisions(items)){
          faults.push([a.object.id+'/'+b.object.id,a.object.name+' bertabrakan dengan '+b.object.name]);
        }
        if(p.board&&sceneAt(p,f).f===f)prev=null;
        for(const [a,b] of crossings(prev,items))
          faults.push([a.object.id+'/sweep/'+b.object.id,a.object.name+' melintasi '+b.object.name+' di antara frame']);
        prev=items;
        for(const [id,msg] of faults)if(!warnings.has(id))warnings.set(id,msg+' di frame '+f+'.');
      }
      return [...warnings.values()];
    }finally{
      if(lastDraw)arrange(...lastDraw);
    }
  }

  // Jangan menggeser objek saat impor, pemutaran atau undo.
  function place(p,track,f,ids,step=.2){
    if(!ids.length)return;
    sync(p);
    const items=arrange(p,track,f,{layout:true});
    const occupied=items.filter(it=>!ids.includes(it.object.id));
    for(const id of ids){
      const item=items.find(it=>it.object.id===id);
      if(!item)continue;
      const o=item.object;
      const pos=poseAt(o,f);
      const location=sceneAt(p,f).set,grounded=pos.z<=floorAt(location,pos.x,pos.y);
      const ground=(x,y)=>Math.max(grounded?0:pos.z,floorAt(location,x,y));
      const {x,y,shifted}=separate(item,occupied,ground,step);
      if(x||y){
        const k=o.keys.find(v=>v.f===f)??(o.keys.length===1?o.keys[0]:null);
        if(!k)throw Error('Buat pose sebelum menggeser '+o.name+'.');
        k.x=+(k.x+x).toFixed(4);k.y=+(k.y+y).toFixed(4);
        if(grounded)k.z=ground(k.x,k.y);
      }
      occupied.push(shifted);
    }
  }

  function pick(x,y){
    const ray=new T.Raycaster();ray.setFromCamera({x,y},cam);
    const roots=new Map([...actors].filter(([,a])=>a.root.visible).map(([id,a])=>[a.root,id]));
    let n=ray.intersectObjects([...roots.keys()],true)[0]?.object;
    while(n&&!roots.has(n))n=n.parent;
    return roots.get(n);
  }

  return {
    resize,sync,draw,check,checkHands,pick,place,inspectPhysics,correct,reroute,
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

  const visual=createVisualLayer(T);
  let sig='',rig=null,face=null,dims;
  function render(entry,yawDeg=0,mood='ramah',action='diam',style='roblox'){
    const {actor,look,spec}=lookFor(entry,style);
    const safeActor={...actor,id:'preview-actor'};
    const nextSig=JSON.stringify([safeActor,style,look,spec,entry.accessories||[],entry.accColor||'']);
    if(nextSig!==sig){
      visual.reset();
      if(rig)release(rig.root);
      sig=nextSig;
      rig=spawn(kit,ct,safeActor);
      attachAccessories(T,rig,entry.accessories||[],entry.accColor||'#ef4444',safeActor);
      rig.costume=look;
      dims=bindRig(rig,spec,style);
      face=attachFace(rig);
    }
    const a=idle([0,0],T.MathUtils.degToRad(yawDeg));
    pose(rig,0,a,{head:0,nod:0,waveR:action==='sapa'?wave(0.8,0,1.96):undefined});
    const height=(dims.eye+.27*dims.head)*safeActor.scale;
    const dist=Math.max(1.85,height*2.08,safeActor.scale*dims.width*2.2);
    const mid=.51*height;
    cam.position.set(0,mid+0.24,dist);cam.lookAt(0,mid,0);
    face(sampleFace({lines:[]},'preview-actor',0,{mood,look:0,blinks:[]}));
    for(const fn of after)fn(0);
    visual.render(style,{scene,camera:cam,actors:[{rig,root:rig.root}]},()=>r.render(scene,cam));
  }
  function dispose(){
    visual.reset();
    if(rig)release(rig.root);
    release(ped);release(rimRing);
    r.dispose();
  }
  return {render,dispose};
}
