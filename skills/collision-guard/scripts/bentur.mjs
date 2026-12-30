// Satuan meter dan detik, Z ke atas. Kotak selalu sejajar sumbu set (AABB).
const EPS=1e-8;
const axes=[0,1,2];
const vec=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]);
const rad=(a,b,i)=>(a.size[i]+b.size[i])*.5;

export function box(id,center,size){
  if(typeof id!=='string'||!id.trim()||!vec(center)||!vec(size)||size.some(v=>v<=0))
    throw new TypeError('Kotak memerlukan ID, pusat dan tiga ukuran positif');
  return {id,center:[...center],size:[...size]};
}
export function penetration(a,b,tolerance=EPS){
  if(!Number.isFinite(tolerance)||tolerance<0)throw new RangeError('Toleransi tidak valid');
  const depth=axes.map(i=>rad(a,b,i)-Math.abs(a.center[i]-b.center[i]));
  const min=Math.min(...depth);
  if(min<=tolerance)return null;
  const axis=depth.indexOf(min),direction=a.center[axis]<b.center[axis]?-1:1;
  return {a:a.id,b:b.id,axis,depth:min,correction:axes.map(i=>i===axis?direction*min:0)};
}
export function overlaps(items,tolerance=EPS){
  const ids=new Set(),issues=[];
  for(const [i,a] of items.entries()){
    box(a.id,a.center,a.size);
    if(ids.has(a.id))throw new Error('ID ganda '+a.id);
    ids.add(a.id);
    for(let j=0;j<i;j++){
      const p=penetration(a,items[j],tolerance);
      if(p)issues.push(p);
    }
  }
  return issues;
}

// Uji perpotongan sepanjang lintasan linear, termasuk dinding lebih tipis dari satu langkah.
export function sweep(a,delta,b){
  if(!vec(delta))throw new TypeError('Perpindahan tidak valid');
  if(penetration(a,b))throw new Error('Posisi awal bertabrakan '+a.id+' dan '+b.id);
  let enter=-Infinity, exit=Infinity;
  const times=[];
  for(const i of axes){
    const p=a.center[i]-b.center[i], r=rad(a,b,i), v=delta[i];
    if(Math.abs(v)<=EPS){
      if(Math.abs(p)>=r-EPS)return null; // meluncur sejajar saat bersentuhan
      continue;
    }
    const t0=(-r-p)/v, t1=(r-p)/v;
    times[i]=Math.min(t0,t1);
    enter=Math.max(enter,times[i]);
    exit=Math.min(exit,Math.max(t0,t1));
  }
  if(enter< -EPS||enter>1+EPS||exit<=Math.max(enter,0)+1e-12)return null;
  const normal=axes.map(i=>Math.abs(times[i]-enter)<1e-10?-Math.sign(delta[i]):0);
  return {id:b.id,t:Math.min(1,Math.max(0,enter)),normal};
}

export function move(body,velocity,dt,solids,{bounce=0,friction=0,sleep=.25}={}){
  if(!vec(velocity)||![dt,bounce,friction,sleep].every(Number.isFinite)||
     dt<=0||bounce<0||bounce>1||friction<0||friction>1||sleep<0)
    throw new RangeError('Parameter gerak tidak valid');
  let a=box(body.id,body.center,body.size),v=[...velocity],left=dt;
  const hits=[];
  for(let part=0;left>1e-10;part++){
    if(part===24)throw new RangeError('Terlalu banyak benturan. Kurangi langkah waktu.');
    const delta=v.map(x=>x*left);
    const contacts=[];
    for(const solid of solids){
      const hit=sweep(a,delta,solid);
      if(hit)contacts.push({...hit,solid});
    }
    contacts.sort((u,w)=>u.t-w.t);
    if(!contacts.length){a.center=add(a.center,delta);break;}
    const first=contacts[0].t;
    a.center=add(a.center,delta,first);
    left*=1-first;
    const blocked=new Set();
    for(const c of contacts){
      if(c.t-first>1e-10)break;
      for(const i of axes){
        if(!c.normal[i]||blocked.has(i))continue;
        blocked.add(i);
        // Pada benturan tepi, pusat sisi benda bisa berada di luar penghalang.
        const point=a.center.map((value,k)=>{
          const middle=c.solid.center[k],half=c.solid.size[k]/2;
          return Math.max(middle-half,Math.min(middle+half,value));
        });
        point[i]=a.center[i]-c.normal[i]*a.size[i]/2;
        hits.push({id:c.id,at:dt-left,axis:i,sign:c.normal[i],speed:Math.abs(v[i]),point});
      }
    }
    for(const i of axes){
      if(blocked.has(i))v[i]=Math.abs(v[i])*bounce<sleep?0:-v[i]*bounce;
      else v[i]*=1-friction;
    }
  }
  const issue=solids.find(obstacle=>penetration(a,obstacle));
  if(issue)throw new Error('Penetrasi sesudah langkah '+issue.id);
  return {body:a,velocity:v,hits};
}

// Satu benda dinamis, penghalang statis. Posisi sampel ke-i tepat pada i/fps.
export function bake({body,solids,velocity=[0,0,0],gravity=[0,0,-9.81],
                      fps,frames,start=0,substeps=6,bounce=.45,friction=.1,sleep=.28}){
  if(![fps,frames,substeps].every(n=>Number.isInteger(n)&&n>0)||
     !Number.isInteger(start)||start<0||start>=frames||!vec(gravity)||!vec(velocity))
    throw new RangeError('Timeline fisika tidak valid');
  for(const solid of solids){
    box(solid.id,solid.center,solid.size);
    if(solid.id===body.id||penetration(body,solid))
      throw new Error('Posisi awal bertabrakan '+solid.id);
  }
  let obj=box(body.id,body.center,body.size),v=[...velocity];
  const dt=1/(fps*substeps), samples=[],events=[];
  for(let f=0;f<frames;f++){
    if(f>start)for(let j=0;j<substeps;j++){
      const step=move(obj,add(v,gravity,dt),dt,solids,{bounce,friction,sleep});
      for(const hit of step.hits){
        if(hit.speed<=Math.max(sleep,1.01*Math.abs(gravity[hit.axis])*dt))continue;
        const time=(f-1)/fps+j*dt+hit.at;
        events.push({...hit,at:time,frame:Math.ceil(time*fps-1e-8)});
      }
      obj=step.body;
      v=step.velocity;
    }
    samples.push([...obj.center]);
  }
  return {fps,frames,start,samples,events};
}

// Proyeksikan geometri Three.js ke ruang set setelah semua transformasi rig dan induk.
export function boundsIn(T,root,object,id=object.name){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),bounds=new T.Box3();
  object.traverseVisible(mesh=>{
    if(!mesh.geometry)return;
    if(mesh.isSkinnedMesh||mesh.isInstancedMesh)throw new Error('Gunakan proxy untuk mesh deformasi atau instans');
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    const transform=inverse.clone().multiply(mesh.matrixWorld);
    bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(transform));
  });
  if(bounds.isEmpty())throw new Error('Geometri kosong '+id);
  return box(id,bounds.getCenter(new T.Vector3()).toArray(),bounds.getSize(new T.Vector3()).toArray());
}
