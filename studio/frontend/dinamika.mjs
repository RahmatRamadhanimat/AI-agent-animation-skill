// Simulasi lokal rex-1. Ruang set Z ke atas, kotak Three.js Y ke atas.
import * as T from 'three';
import {box,move,penetration,sweep} from './bentur.mjs';
import {fall} from './fisika.mjs';
import {floorPlan} from './kendali.mjs';
import {fps,poseAt} from './proyek.mjs';

export const holding=(o,f)=>!!o.hold&&f>=(o.hold.start??0)&&f<=(o.physics?.start??Infinity);
const staticItem=i=>!i.carried&&!i.face&&!i.object.physics&&!i.object.hold&&(i.object.keys?.length??1)===1;
const center=b=>[(b.max.x+b.min.x)/2,-(b.max.z+b.min.z)/2,(b.max.y+b.min.y)/2];
function bounds(id,b){
  return box(id,center(b),[b.max.x-b.min.x,b.max.z-b.min.z,b.max.y-b.min.y].map(v=>Math.max(.0001,v)));
}
function floors(set){
  const solids=[box('lantai',[0,0,-1],[20000,20000,2])];
  const slab=(x,y,w,d,z)=>solids.push(box('pijakan',[x,y,z/2],[w,d,z]));
  if(set==='Gang Melati')slab(0,3.8,28,5.2,.12);
  if(set==='Jalan Raya'){slab(0,5.2,48,5.8,.16);slab(0,-5.2,48,4.2,.16)}
  if(set==='Taman Kota')slab(0,.2,36,2.2,.015);
  return solids;
}
export function drop(p,item,items){
  const o=item.object,{start,velocity,bounce,gravity}=o.physics;
  const origin=item.root.position.toArray();
  let body=bounds(o.id,item.box),v=velocity.slice();
  const offset=body.center.map((n,i)=>n-origin[i]);
  const solids=floors(p.set);
  for(const it of items.filter(staticItem)){
    for(const part of it.parts)solids.push(bounds(it.object.name,part));
  }
  for(const s of solids){
    const q=penetration(body,s);
    if(!q)continue;
    // Beri toleransi kecil pada sol/bagian bawah yang tepat di permukaan.
    const dz=s.center[2]+s.size[2]/2-(body.center[2]-body.size[2]/2);
    if(dz>.012)throw Error(o.name+' bertumpuk dengan '+s.id+' saat lepas');
    body.center[2]+=dz;
  }
  const events=[],positions=[origin],dt=1/(fps*4);
  let asleep=false;
  for(let f=start+1;f<p.frames;f++){
    for(let j=0;j<4&&!asleep;j++){
      v[2]-=gravity*dt;
      // Kandidat di sepanjang sapuan subframe, termasuk arah balik sesudah pantulan.
      const r=Math.hypot(...v)*dt+.001;
      const near=solids.filter(s=>s.center.every((x,k)=>Math.abs(body.center[k]-x)<=r+(s.size[k]+body.size[k])/2));
      const next=move(body,v,dt,near,{bounce,friction:.23,sleep:.32});
      body=next.body;v=next.velocity;
      for(const hit of next.hits){
        if(hit.speed>.33)events.push({frame:f,object:o.id,target:hit.id,speed:hit.speed});
        if(hit.axis===2&&hit.sign===1&&!v[2]&&Math.hypot(v[0],v[1])<.025)asleep=true;
      }
    }
    positions.push(body.center.map((n,i)=>n-offset[i]));
    if(asleep)break;
  }
  const yaw=item.root.rotation.z,scale=item.root.scale.x;
  return {events,apply(root,f){
    root.position.fromArray(positions[Math.min(f-start,positions.length-1)]);
    root.rotation.z=yaw;root.scale.setScalar(scale);root.visible=true;
  }};
}

export function ragdoll(p,o,it,ground){
  const {start,gravity,velocity,spin}=o.physics;
  const {rig,body,root}=it,scale=root.scale.x,yaw=root.rotation.z,tilt=-rig.hips.rotation.x;
  const [x,y,z]=root.position.toArray();
  function limbs(name){
    return ['L','R'].map(s=>{
      const a=tilt-rig[name+'_'+s].rotation.x;
      return {upper:a,lower:a};
    });
  }
  const {poses,events}=fall({hip:[0,z+rig.hips.position.z*scale],tilt,legs:limbs('leg'),arms:limbs('arm'),
    velocity,spin,scale,ground:ground(x,y),fps,frames:p.frames-start,gravity});
  const nod=rig.neck.rotation.clone();
  return {events:events.map(e=>({...e,frame:start+e.frame,object:o.id,target:'lantai'})),apply(_,f){
    const state=poses[f-start],travel=state.hip[0];
    const px=x+travel*Math.sin(yaw),py=y-travel*Math.cos(yaw);
    body.apply({...state,freeFeet:true});
    root.position.set(px,py,0);root.rotation.z=yaw;root.scale.setScalar(scale);
    rig.hips.position.z=state.hip[1]/scale;
    rig.neck.rotation.copy(nod);
    // Sertakan rambut, sol dan aksesori saat menyesuaikan kontak akhir.
    root.updateWorldMatrix(true,true);
    const bottom=new T.Box3().setFromObject(root).min.y;
    const floor=ground(px,py);
    root.position.z=Math.max(0,floor-bottom);
  }};
}

// Hanya lintasan yang melintasi seluruh penghalang di antara dua frame.
// Kontak pada sampel sendiri diperiksa oleh collisions() di ruang.mjs.
export function crossings(prev,items){
  if(!prev)return [];
  const hits=[];
  for(const a of items){
    if(staticItem(a)||a.heldBy||a.object.physics)continue;
    const old=prev.find(it=>it.object.id===a.object.id);
    if(!old||old.heldBy)continue;
    const from=bounds(a.object.id,old.box),to=bounds(a.object.id,a.box);
    const delta=to.center.map((n,i)=>n-from.center[i]);
    if(Math.hypot(...delta)<.025)continue;
    const path=old.box.clone().union(a.box);
    for(const b of items.filter(staticItem)){
      if(!path.intersectsBox(b.box))continue;
      for(const part of b.parts){
        if(!path.intersectsBox(part))continue;
        const solid=bounds(b.object.id,part);
        if(penetration(from,solid)||penetration(to,solid))continue;
        if(sweep(from,delta,solid)){hits.push([a,b]);break}
      }
    }
  }
  return hits;
}

// Sisipkan titik belok hanya pada segmen yang melintasi perabot statis.
export function detour(o,items){
  const obstacles=items.filter(i=>staticItem(i)&&i.object.keys&&i.box.max.y>.18&&i.box.min.y<1.65*o.actor.scale)
    .map(({box:b})=>[b.min.x,-b.max.z,b.max.x,-b.min.z]);
  const next=[];
  for(let i=0;i<o.keys.length;i++){
    const a=o.keys[i],b=o.keys[i+1];next.push(a);
    if(!b||a.x===b.x&&a.y===b.y||a.z>.2||b.z>.2)continue;
    const margin=.55*o.actor.scale*Math.max(a.scale??1,b.scale??1)+.06;
    const map=floorPlan([-30-margin,-30-margin,30+margin,30+margin],obstacles,margin);
    const path=map.route([a.x,a.y],[b.x,b.y]);
    if(path.length===2)continue;
    const dist=[0];
    for(let j=1;j<path.length;j++)
      dist.push(dist.at(-1)+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]));
    if(b.f-a.f<path.length-1)throw Error('Tambah durasi untuk melewati perabot.');
    const extra=[];
    for(let j=1;j<path.length-1;j++){
      const f=Math.min(b.f-(path.length-1-j),Math.max((extra.at(-1)?.f??a.f)+1,
        a.f+Math.round(dist[j]/dist.at(-1)*(b.f-a.f))));
      extra.push({...poseAt(o,f),x:path[j][0],y:path[j][1],f,easing:'linear'});
    }
    next[next.length-1]={...a,easing:'linear'};
    next.push(...extra);
  }
  const count=next.length-o.keys.length;
  o.keys=next;
  return count;
}
