// Bidang gerak samping [maju, tinggi] dalam meter. Sudut dari bawah ke depan.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
const pos=n=>Number.isFinite(n)&&n>0;
const dir=(angle,len)=>[Math.sin(angle)*len,-Math.cos(angle)*len];
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function solveIK(start,goal,a,b,bend=1){
  if(!pair(start)||!pair(goal)||!pos(a)||!pos(b)||![1,-1].includes(bend))
    throw new TypeError('Periksa titik, panjang ruas dan arah tekuk');
  const dx=goal[0]-start[0],dz=goal[1]-start[1],d=Math.hypot(dx,dz);
  const r=clamp(d,Math.abs(a-b),a+b);
  const axis=d?Math.atan2(dx,-dz):0;
  const spread=r?Math.acos(clamp((a*a+r*r-b*b)/(2*a*r),-1,1)):Math.PI/2;
  const upper=wrap(axis+bend*spread);
  const joint=plus(start,dir(upper,a)),end=plus(start,dir(axis,r));
  const lower=Math.atan2(end[0]-joint[0],joint[1]-end[1]);
  return {upper,lower,joint,end,miss:Math.abs(d-r)};
}

// Ketinggian panggul tertinggi yang masih menjangkau dua mata kaki.
export function plant(x,feet,scale=1,crouch=0){
  if(!Number.isFinite(x)||!Array.isArray(feet)||feet.length!==2||!feet.every(pair)||
     !pos(scale)||!Number.isFinite(crouch)||crouch<0)throw new Error('Pijakan tidak valid');
  const ankle=feet.map(([u,z])=>[u,z+.09*scale]),reach=.41*scale;
  const ceiling=ankle.map(([u,z])=>{
    if(Math.abs(u-x)>reach)throw new RangeError('Langkah terlalu jauh');
    return z+Math.sqrt(Math.max(0,reach*reach-(u-x)**2));
  });
  const hip=[x,Math.min(...ceiling)-crouch];
  if(ankle.some(p=>p[1]>=hip[1]))throw new Error('Target kaki terlalu tinggi');
  const legs=ankle.map(p=>solveIK(hip,p,reach/2,reach/2));
  if(legs.some(l=>l.miss>1e-6))throw new Error('Kaki tidak menjangkau target');
  return {hip,legs};
}

export function leap(t,{start,end,from,to,g=9.81}){
  if(![t,start,end,from,to].every(Number.isFinite)||end<=start||!pos(g))
    throw new Error('Lompatan tidak valid');
  const dt=clamp(t-start,0,end-start);
  return [from+(to-from)*dt/(end-start),.5*g*dt*(end-start-dt)];
}

// Capai gagang pada permukaan bola. Arah normal mengikuti ruas kedua.
export function reachBall(shoulder,center,radius,scale=1){
  if(!pos(radius)||!pos(scale))throw new Error('Ukuran salah');
  const a=.1875*scale;
  const result=solveIK(shoulder,center,a,a+radius,-1);
  return {...result,hand:plus(result.joint,dir(result.lower,a))};
}

// Simpan lintasan saat properti bebas. Titik acuan prop adalah pusat massanya.
export function toss(bake,{id='prop',fps,frames,pick,release,center,size,velocity,solids,
                           bounce=.4,friction=.12,gravity=[0,0,-9.81]}){
  if(![pick,release].every(Number.isInteger)||pick<0||pick>=release||release>=frames||
     typeof center!=='function')throw new Error('Periksa waktu ambil dan lepas');
  const rest=center(pick);
  const free=bake({body:{id,size,center:center(release)},solids,velocity,gravity,
    start:release,fps,frames,substeps:8,bounce,friction});
  const samples=free.samples.map((p,f)=>f<pick?[...rest]:f<release?[...center(f)]:p);
  if(samples.some(p=>p.length!==3||!p.every(Number.isFinite)))throw new Error('Titik pegangan salah');
  return {samples,events:free.events};
}

// Ragdoll planar dengan proyeksi kendala jarak (PBD). Torso dan kepala
// membentuk satu batang. Bahu kiri dan kanan memakai proyeksi yang sama.
export function fall({hip,tilt=0,legs,arms,velocity=[0,0],spin=0,scale=1,
                       fps=24,frames,ground=0,gravity=9.81,substeps=6}){
  if(!pair(hip)||!pair(velocity)||!pos(scale)||!pos(fps)||!pos(gravity)||
      ![frames,substeps].every(n=>Number.isInteger(n)&&n>0)||
      ![spin,ground,tilt].every(Number.isFinite)||![arms,legs].every(group=>
        Array.isArray(group)&&group.length===2&&group.every(l=>l&&[l.upper,l.lower].every(Number.isFinite))))
    throw new Error('Pose jatuh tidak valid');
  const dt=1/(fps*substeps),points=[],bones=[],events=[],poses=[];
  function point(p,r,mass){
    const [x,z]=p;
    const v=[velocity[0]-spin*(z-hip[1]),velocity[1]+spin*(x-hip[0])];
    const node={x,z,px:x-v[0]*dt,pz:z-v[1]*dt,r:r*scale,w:1/mass};
    points.push(node);
    return node;
  }
  function link(a,b,length){bones.push({a,b,length:length*scale})}
  const pelvis=point(hip,.13,5);
  const head=point(plus(hip,dir(tilt+Math.PI,.66*scale)),.201,4);
  link(pelvis,head,.66);
  // Leher dan bahu mengikuti sumbu batang. Titik bahu tak diberi massa tambahan.
  const shoulder={x:0,z:0,w:0};
  function anchor(){
    const t=.375/.66;
    shoulder.x=pelvis.x+(head.x-pelvis.x)*t;
    shoulder.z=pelvis.z+(head.z-pelvis.z)*t;
  }
  anchor();
  function chain(base,angles,length,radius){
    const mid=point(plus([base.x,base.z],dir(angles.upper,length*scale)),radius,1);
    const tip=point(plus([mid.x,mid.z],dir(angles.lower,length*scale)),radius,.75);
    link(base,mid,length);link(mid,tip,length);
    return {base,mid,tip,length:length*scale};
  }
  const lower=legs.map(l=>chain(pelvis,l,.205,.126));
  const upper=arms.map(l=>chain(shoulder,l,.1875,.102));
  function distance({a,b,length}){
    const dx=b.x-a.x,dz=b.z-a.z,r=Math.hypot(dx,dz);
    if(r<1e-10){b.z=a.z-length;return}
    const delta=(r-length)/(r*(a.w+b.w));
    a.x+=dx*delta*a.w;a.z+=dz*delta*a.w;
    b.x-=dx*delta*b.w;b.z-=dz*delta*b.w;
  }
  const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
  function limit({base,mid,tip,length},sign){
    const u=angle(base,mid),d=wrap(angle(mid,tip)-u);
    const flex=sign*clamp(sign*d,0,2.42);
    if(Math.abs(flex-d)<1e-7)return;
    const v=dir(u+flex,length);
    tip.x=mid.x+v[0];tip.z=mid.z+v[1];
  }
  const angles=({base,mid,tip})=>({upper:angle(base,mid),lower:angle(mid,tip)});
  function sample(){
    return {hip:[pelvis.x,pelvis.z],tilt:Math.atan2(pelvis.x-head.x,head.z-pelvis.z),
      arms:upper.map(angles),legs:lower.map(angles)};
  }
  let quiet=0;
  poses.push(sample());
  for(let f=1;f<frames;f++){
    if(quiet>=Math.ceil(fps*.18)){poses.push(sample());continue}
    const last=points.map(p=>[p.x,p.z]);
    for(let s=0;s<substeps;s++){
      for(const p of points){
        const vx=(p.x-p.px)*Math.exp(-1.05*dt),vz=(p.z-p.pz)*Math.exp(-.54*dt);
        p.px=p.x;p.pz=p.z;
        p.x+=vx;p.z+=vz-gravity*dt*dt;
      }
      for(let i=0;i<16;i++){
        anchor();
        for(const b of bones)distance(b);
        for(const c of lower)limit(c,-1);
        for(const c of upper)limit(c,1);
        for(const p of points)p.z=Math.max(p.z,ground+p.r);
      }
      for(const p of points)if(p.z<=ground+p.r+1e-7){
        const speed=(p.pz-p.z)/dt;
        if(speed>.9)events.push({frame:f,point:points.indexOf(p),speed});
        p.px=p.x-(p.x-p.px)*Math.exp(-13*dt);
        p.pz=p.z-Math.max(speed,0)*dt*.13;
      }
      anchor();
      if(head.z<=ground+head.r+1e-5&&pelvis.z<=ground+pelvis.r+.006*scale){
        for(const p of points)p.px=p.x-(p.x-p.px)*Math.exp(-35*dt);
      }
    }
    const speed=Math.max(...points.map((p,i)=>Math.hypot(p.x-last[i][0],p.z-last[i][1])))*fps;
    quiet=speed<.22*scale&&points.some(p=>p.z<=ground+p.r+.00001)?quiet+1:0;
    poses.push(sample());
  }
  return {poses,events};
}

// Periksa lintasan telapak di antara dua frame. Kotak halangan memakai
// koordinat set dari collision-guard. Jatuh dimulai dari pose aman terakhir.
export function trip(sweep,{states,solids,fps=24,scale=1,lane=0,frames=48,ground=0}){
  if(!Array.isArray(states)||states.length<2||!Array.isArray(solids)||!pos(fps)||
     !pos(scale)||!Number.isFinite(lane)||!Number.isFinite(ground)||
     !Number.isInteger(frames)||frames<2)throw new Error('Periksa lintasan tersandung');
  for(let f=1;f<states.length;f++){
    const a=states[f-1],b=states[f];
    let first;
    for(let i=0;i<2;i++){
      const [x,z]=a.feet[i], [u,v]=b.feet[i];
      const shoe={id:i?'kanan':'kiri',center:[x,lane+(i?-.125:.125)*scale,z+.045*scale],
        size:[.25*scale,.248*scale,.09*scale]};
      for(const solid of solids){
        const hit=sweep(shoe,[u-x,0,v-z],solid);
        if(hit&&(!first||hit.t<first.t))first={...hit,foot:shoe.id};
      }
    }
    if(first){
      const at=(f-1+first.t)/fps;
      if(!first.normal[0])return {kind:'vertikal',frame:f,at,...first};
      const speed=(b.hip[0]-a.hip[0])*fps;
      const response=fall({...a,velocity:[speed*.77,.23],spin:-speed/Math.max(.15,a.hip[1]-ground),
        scale,ground,fps,frames});
      return {kind:'tersandung',frame:f,at,...first,...response};
    }
  }
  return null;
}
