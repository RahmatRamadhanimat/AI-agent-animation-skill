import * as T from 'three';
export const jenis={shake:'Jabat tangan',pickup:'Ambil benda',pass:'Serah terima'};
const profiles={kopi:[.079,.113],kerupuk:[.147,.18],termos:[.12,.214]};
export const portable=o=>Object.hasOwn(profiles,o.type);
const vec=(...v)=>new T.Vector3(...v);
const ease=u=>{u=T.MathUtils.clamp(u,0,1);return u*u*(3-2*u)};
export function sceneEnd(p,f){
  return p.board?.scenes.find(s=>s.f>f)?.f??p.frames;
}
export function validateInteractions(p,hands){
  if(p.interactions===undefined)return;
  if(!Array.isArray(p.interactions)||p.interactions.length>64)throw Error('Maksimum 64 interaksi.');
  const reserved=new Set();
  for(const [i,v] of p.interactions.entries()){
    const fail=msg=>{throw Error('Interaksi '+(i+1)+' · '+msg)};
    if(!v||typeof v.type!=='string'||!Object.hasOwn(jenis,v.type))fail('Jenis tidak dikenal.');
    const {start,touch,finish,type}=v,end=sceneEnd(p,start);
    if(![start,touch].every(Number.isInteger)||start<0||touch<start+4||touch>=end||
      (type!=='pickup'&&(!Number.isInteger(finish)||finish<touch+(type==='pass'?12:6)||finish>=end)))
      fail('Periksa batas adegan. Beri 4 frame untuk meraih, 6 untuk bersalaman atau 12 untuk mengoper.');
    const scene=p.board?.scenes.findLast(s=>s.f<=start);
    function visible(id){
      const o=p.objects.find(t=>t.id===id);
      if(!o?.visible||scene?.hidden.includes(id))fail('Tampilkan objek terkait atau hapus interaksinya dahulu.');
      if(o.physics)fail('Matikan simulasi jatuh pada '+o.name+' dahulu.');
      return o;
    }
    function reserve(id,hand,a,b){
      const o=visible(id);
      if(!o.actor||!['R','L'].includes(hand))fail('Periksa pemeran dan sisi tangan.');
      const k=id+hand,list=hands.get(k)??[];
      if(list.some(([x,y])=>x<=b&&a<=y))fail('Tangan '+o.name+' sedang dipakai.');
      list.push([a,b]);hands.set(k,list);
    }
    reserve(v.a,v.left,start,type==='pickup'?end-1:type==='shake'?finish:Math.min(end-1,finish+10));
    if(type!=='pickup'){
      if(v.a===v.b)fail('Pilih dua tokoh berbeda.');
      reserve(v.b,v.right,type==='shake'?start:finish-10,type==='shake'?finish:end-1);
    }
    if(type!=='shake'){
      const o=visible(v.prop),k=(scene?.f??0)+'/'+o.id;
      if(!portable(o)||o.hold||reserved.has(k))fail('Pilih cangkir, kerupuk atau termos tanpa pegangan lain di adegan ini.');
      reserved.add(k);
    }
  }
}

// Bagi mesh pada batas telapak dan siku. Panjang bahu ke ujung tangan tetap 0,375 m.
export function linkHands(rig,sides){
  const result={};
  for(const side of sides){
    const arm=rig['arm_'+side],mesh=arm.children.find(c=>c.isMesh);
    const elbow=new T.Group(),wrist=new T.Group();
    arm.add(elbow);elbow.add(wrist);elbow.position.z=wrist.position.z=-.1375;
    const parts=[];
    function slice(parent,lo,hi,z){
      const geo=mesh.geometry.clone(),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,lo+(hi-lo)*uv.getY(i));
      const part=new T.Mesh(geo,mesh.material);
      part.scale.z=hi-lo;part.position.z=z;part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;
      parent.add(part);parts.push(part);
    }
    slice(arm,.475,1,-.00625);slice(elbow,.2,.475,-.06875);slice(wrist,0,.2,-.05);
    rig.ch.meshes.splice(rig.ch.meshes.indexOf(mesh),1,...parts);
    arm.remove(mesh);mesh.geometry.dispose();
    result[side]={arm,elbow,wrist};
  }
  return result;
}
const point=(set,node,z=0)=>set.worldToLocal(node.localToWorld(vec(0,0,z)));
export function choreograph(p,f,actors,set){
  const events=[];
  for(const [i,v] of (p.interactions??[]).entries()){
    const {start,touch,finish,type}=v,shake=type==='shake',pass=type==='pass';
    if(f<start||f>=sceneEnd(p,start)||shake&&f>finish)continue;
    const event={index:i,type,hands:[],owner:null,prop:shake?null:v.prop};
    events.push(event);
    function hand(id,side){
      const item=actors.get(id),link=item.hands[side];
      const dim=item.rig.motion?.dimensions;
      const length=dim?.arm??1;
      return {...link,id,side,at:point(set,link.arm),length,size:item.root.scale.x*length,
        adapted:!!dim&&[dim.leg,dim.width,dim.arm,dim.torso,dim.thickness].some(n=>n!==1),
        facing:vec(0,-1,0).applyQuaternion(item.root.quaternion)};
    }
    const a=hand(v.a,v.left),b=type==='pickup'?null:hand(v.b,v.right);
    const axis=b?b.at.clone().sub(a.at):a.facing.clone();
    axis.z=0;
    if(axis.length()<.001){event.error='Bahu kedua tokoh berhimpit';continue}
    axis.normalize();
    const lateral=vec(-axis.y,axis.x,0),up=vec(0,0,1);
    function reach(h,target,sign,w){
      if(w<=0)return;
      const forward=axis.clone().multiplyScalar(sign);
      const {arm,elbow,wrist,size,at}=h;
      const approach=ease(Math.min(1,(1-w)*2.4));
      const near=target.clone().addScaledVector(forward,-approach*.084*size);
      near.z+=.048*approach;near.lerp(at,.38*approach);
      const len=.1375*size,delta=near.addScaledVector(forward,-.1*size).sub(at);
      const d=delta.length(),dir=d>.00001?delta.clone().normalize():forward.clone();
      // Inverse kinematics dua ruas dengan arah tekukan menjauhi cangkir.
      const pole=vec(0,0,-1);
      if(!shake){
        const away=forward.clone().negate().addScaledVector(up,h.adapted?.62:.25);
        pole.lerp(away,.82*ease((Math.abs(at.y-target.y)-.036)/.095));
      }
      pole.addScaledVector(dir,-pole.dot(dir));
      if(pole.lengthSq()<1e-9)pole.copy(lateral);
      pole.normalize();
      const half=Math.min(len,d/2),offset=Math.sqrt(Math.max(0,len*len-half*half));
      const upper=dir.clone().multiplyScalar(half).addScaledVector(pole,offset).normalize();
      const lower=dir.clone().multiplyScalar(half).addScaledVector(pole,-offset).normalize();
      function rotation(z){
        const x=lateral.clone().multiplyScalar(sign);
        if(Math.abs(x.dot(z))>.995)x.copy(up);
        const y=x.clone().cross(z).normalize();
        return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(z.clone().cross(y),y,z.clone().negate()));
      }
      const q=rotation(upper),r=rotation(lower),s=rotation(forward);
      const parent=set.getWorldQuaternion(new T.Quaternion()).invert().multiply(arm.parent.getWorldQuaternion(new T.Quaternion()));
      const turn=ease(Math.min(1,w*1.72)),rest=parent.clone().multiply(arm.quaternion);
      const base=rest.clone().slerp(q,turn),fore=rest.clone().slerp(r,turn),palm=rest.slerp(s,turn);
      arm.quaternion.copy(parent.invert().multiply(base));
      elbow.quaternion.copy(base.invert().multiply(fore));
      wrist.quaternion.copy(fore.invert().multiply(palm));
      const tip=point(set,wrist,-.1*h.length),gap=tip.distanceTo(target);
      event.hands.push({actor:h.id,side:h.side,tip:tip.toArray(),target:target.toArray(),gap,contact:w>=.999999});
      if(w>=.999999&&gap>.003)event.error='Di luar jangkauan '+p.objects.find(o=>o.id===h.id).name+
        ' ('+Math.ceil(gap*100)+' cm). Dekatkan bahu atau benda.';
    }
    const lift=ease((f-start)/(touch-start));
    if(shake){
      const release=finish-Math.min(touch-start,Math.ceil((finish-touch)*.4));
      const w=lift*ease((finish-f)/(finish-release));
      const mid=a.at.clone().lerp(b.at,.5);
      const phase=T.MathUtils.clamp((f-touch)/(release-touch),0,1);
      mid.z+=.022+.03*Math.sin(phase*4*Math.PI)*Math.sin(phase*Math.PI);
      reach(a,mid,1,w);reach(b,mid,-1,w);
      continue;
    }
    const prop=actors.get(v.prop).root,kind=p.objects.find(o=>o.id===v.prop).type;
    const [radius,height]=profiles[kind].map(n=>n*prop.scale.x);
    const grip=prop.position.clone();grip.z+=height;
    function carry(h,sign){
      // Sesuaikan jarak genggam dengan panjang lengan pendek. Lengan panjang
      // tetap membawa benda dekat tubuh agar tidak menyentuh lawan bicara.
      const distance=(h.adapted?.264:.294)*h.size/Math.max(1,h.length);
      const pos=h.at.clone().addScaledVector(axis,sign*(distance+radius));
      if(h.adapted){
        // Bawa ke sisi luar bahu pemegang, menjauhi dada lawan bicara.
        const outward=vec(-h.facing.y,h.facing.x,0);
        pos.addScaledVector(outward,(h.side==='L'?1:-1)*.054*h.size);
      }
      pos.z+=(h.adapted?-.048:.027)*h.size;return pos;
    }
    if(pass){
      const u=ease((f-touch)/(finish-touch));
      const mid=a.at.clone().lerp(b.at,.5);mid.z+=.07;
      grip.lerp(mid,u);grip.z+=.055*Math.sin(Math.PI*u);
      grip.lerp(carry(b,-1),ease((f-finish)/14));
    }else grip.lerp(carry(a,1),ease((f-touch)/14));
    prop.position.copy(grip);prop.position.z-=height;
    if(f>=touch)event.owner=pass&&f>=finish?b.id:a.id;
    reach(a,grip.clone().addScaledVector(axis,-radius),1,lift*(pass?ease((finish+10-f)/10):1));
    if(pass)reach(b,grip.clone().addScaledVector(axis,radius),-1,ease((f-finish+10)/10));
  }
  return events;
}
