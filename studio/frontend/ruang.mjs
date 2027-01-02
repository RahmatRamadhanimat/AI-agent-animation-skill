// Koordinat dunia Three.js (Y ke atas). Ukur mesh setelah pose diterapkan.
import {checkSide} from './kamera.mjs';
import * as T from 'three';

export function measure(root,object,rig){
  const box=new T.Box3(),parts=[];
  root.traverseVisible(n=>{
    if(!n.isMesh)return;
    if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
    const b=n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld);
    b.mesh=n;
    box.union(b);
    parts.push(b);
  });
  const face=rig?.neck.localToWorld(new T.Vector3(0,-.14,.16));
  return {object,root,box,parts,face,neck:rig?.neck};
}

function overlap(a,b){
  // Toleransi untuk benda yang bersentuhan, misalnya cangkir di meja.
  return ['x','y','z'].every(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])>.012);
}

// Sumbu pemisah dua kotak berorientasi, termasuk arah silang kedua basis.
function oriented(a,b){
  if(!a.mesh||!b.mesh)return true;
  const edges=m=>[0,1,2].map(i=>new T.Vector3().setFromMatrixColumn(m.matrixWorld,i).normalize());
  const x=edges(a.mesh),y=edges(b.mesh);
  const radius=(m,axes,n)=>{
    const h=m.geometry.boundingBox.getSize(new T.Vector3()).multiply(new T.Vector3().setFromMatrixScale(m.matrixWorld)).multiplyScalar(.5);
    return Math.abs(axes[0].dot(n))*h.x+Math.abs(axes[1].dot(n))*h.y+Math.abs(axes[2].dot(n))*h.z;
  };
  const delta=a.getCenter(new T.Vector3()).sub(b.getCenter(new T.Vector3()));
  for(const n of [...x,...y,...x.flatMap(i=>y.map(j=>i.clone().cross(j)))]){
    if(n.lengthSq()<1e-10)continue;
    n.normalize();
    if(Math.abs(delta.dot(n))>=radius(a.mesh,x,n)+radius(b.mesh,y,n)-.012)return false;
  }
  return true;
}
function intersects(a,b){
  if(a.heldBy===b.object.id||b.heldBy===a.object.id)return false;
  if(!overlap(a.box,b.box))return false;
  return a.parts.some(x=>overlap(x,b.box)&&b.parts.some(y=>overlap(x,y)&&(!(a.precise||b.precise)||oriented(x,y))));
}

export function collisions(items){
  const hits=[];
  for(let i=0;i<items.length;i++){
    for(let j=0;j<i;j++)if(intersects(items[i],items[j]))hits.push([items[i],items[j]]);
  }
  return hits;
}

export function separate(item,others,ground,step=.2){
  const origin=item.root.position;
  function tryAt(x,y){
    if(Math.abs(origin.x+x)>30||Math.abs(origin.y+y)>30)return;
    const delta=new T.Vector3(x,ground(origin.x+x,origin.y+y)-origin.z,-y);
    const shifted={...item,box:item.box.clone().translate(delta)};
    const near=others.filter(b=>overlap(shifted.box,b.box));
    shifted.parts=item.parts.map(b=>b.clone().translate(delta));
    if(!near.some(b=>intersects(shifted,b)))return {x,y,shifted};
  }
  const first=tryAt(0,0);
  if(first)return first;
  for(let i=1;i*step<=8;i++){
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const result=tryAt(dx*i*step,dy*i*step);
      if(result)return result;
    }
  }
  throw Error('Tidak ada ruang kosong di dekat '+item.object.name+'. Geser objek lain lebih dulu.');
}

function corners(box){
  const list=[];
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])
    for(const z of [box.min.z,box.max.z])list.push(new T.Vector3(x,y,z));
  return list;
}

// Sinar dua arah juga menangkap kamera yang berada di dalam kendaraan.
function blocker(person,items,cam){
  const ray=new T.Raycaster(),dir=cam.position.clone().sub(person.face);
  ray.near=.005;
  ray.far=dir.length();
  ray.set(person.face,dir.normalize());
  for(const other of items){
    if(other===person||!ray.ray.intersectsBox(other.box))continue;
    if(!other.parts.some(part=>ray.ray.intersectsBox(part)))continue;
    if(ray.intersectObject(other.root,true).length)return other;
    ray.set(cam.position,dir.clone().negate());
    if(ray.intersectObject(other.root,true).length)return other;
    ray.set(person.face,dir);
  }
}

export function compose(cam,c,shot,items,vertical,report){
  const people=items.filter(it=>it.face);
  const wide=shot.framing==='full'||(c.axis?c.subjects.length>1:shot.d>=3);
  const auto=shot.framing!=='manual';
  const focus=c.subjects?people.filter(a=>c.subjects.includes(a.object.id)):wide?people:people.sort((a,b)=>Math.abs(a.root.position.x-c.tx)-Math.abs(b.root.position.x-c.tx)).slice(0,1);
  const limits=vertical?[-.84,.68,-.56,.76]:[-.84,.84,-.84,.84];
  const center=new T.Vector3(c.tx,c.tz,-(c.ty??0));
  const eye=new T.Vector3(c.x,c.z,-c.y);
  const axis=new T.Vector3(0,1,0);
  function place(angle){
    cam.position.copy(eye).sub(center).applyAxisAngle(axis,angle).add(center);
    cam.lookAt(center);cam.updateMatrixWorld();
  }
  place(0);
  if(auto&&focus.some(a=>blocker(a,items,cam))){
    let clear=false;
    for(const angle of [15,-15,30,-30,48,-48,70,-70]){
      place(angle*Math.PI/180);
      if(c.axis){
        const {x,y,z}=cam.position;
        try{checkSide(c.axis.a,c.axis.b,[x,-z,y],c.axis.side)}catch{continue}
      }
      if(!focus.some(a=>blocker(a,items,cam))){clear=true;break}
    }
    if(!clear)place(0);
  }
  cam.zoom=1;
  cam.updateProjectionMatrix();
  const targets=focus.map(actor=>{
    if(shot.framing==='portrait'&&actor.neck){
      // Ukur rambut dan aksesori dalam ruang leher. Lengan yang naik tidak mengubah zoom.
      const points=[];
      actor.neck.traverseVisible(n=>{
        if(n.isMesh)for(const v of corners(n.geometry.boundingBox))points.push(v.applyMatrix4(n.matrixWorld));
      });
      for(const x of [-.24,.24])points.push(actor.neck.localToWorld(new T.Vector3(x,0,-.18)));
      return {actor,points};
    }
    const bounds=actor.box.clone();
    // Bidikan dekat mempertahankan kepala, rambut dan bahu.
    if(!wide)bounds.min.y=Math.max(bounds.min.y,actor.face.y-.43*actor.root.scale.x);
    return {actor,points:corners(bounds)};
  });
  if(auto&&targets.length){
    const points=targets.flatMap(t=>t.points);
    const depth=Math.max(...points.map(v=>v.clone().applyMatrix4(cam.matrixWorldInverse).z));
    if(depth>-.4){cam.translateZ(depth+.4);cam.updateMatrixWorld()}
    const b=new T.Box3().setFromPoints(points.map(v=>v.clone().project(cam)));
    const [left,right,low,high]=limits;
    const size=b.getSize(new T.Vector3());
    cam.zoom=Math.min(1,(right-left-.04)/size.x,(high-low-.04)/size.y);
    cam.updateProjectionMatrix();
    // Geser sumbu optik seminimal mungkin. Gizmo memakai matriks invers.
    const shift=(min,max,l,h)=>T.MathUtils.clamp(0,l+.015-min*cam.zoom,h-.015-max*cam.zoom);
    cam.projectionMatrix.elements[8]-=shift(b.min.x,b.max.x,left,right);
    cam.projectionMatrix.elements[9]-=shift(b.min.y,b.max.y,low,high);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  if(c.shake){
    cam.projectionMatrix.elements[8]+=c.shake[0];
    cam.projectionMatrix.elements[9]+=c.shake[1];
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  if(!report)return;
  for(const {actor,points} of targets){
    const [l,r,b,t]=limits;
    if(points.some(v=>{
      const q=v.project(cam);
      return q.x<l||q.x>r||q.y<b||q.y>t||Math.abs(q.z)>1;
    }))report(actor,'crop','di luar area aman');
    const hit=blocker(actor,items,cam);
    if(hit)report(actor,'blocked','tertutup oleh '+hit.object.name);
  }
}
