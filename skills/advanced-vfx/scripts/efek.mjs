// Semua fungsi waktu absolut, satuan SI. Semua partikel mengikuti seed dan indeks.
const TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{ const u=clamp(x);return u*u*(3-2*u); };
function random(seed){
  let s=seed>>>0;
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}

export function sampleImpact(hit,t){
  if(!Number.isFinite(hit.at)||!Number.isFinite(hit.speed)||hit.speed<0||!Number.isFinite(t))
    throw new RangeError('Waktu atau laju kontak tidak valid');
  const dt=t-hit.at;
  const strength=clamp(hit.speed/4.8);
  const life=.37+.52*strength;
  const active=dt>=0&&dt<life&&strength>0;
  const k=active?strength:0, u=clamp(dt/life);
  const shake=k*.052*Math.exp(-11*clamp(dt))*(1-u);
  return {
    active,dt,strength,life,flash:k*Math.exp(-14*clamp(dt)),
    radius:(.12+2.45*(1-(1-u)**3))*(.55+.45*strength),
    opacity:k*(1-ease(u/.8)),
    offset:[Math.cos(138*dt)*shake,Math.sin(119*dt)*shake*.41,Math.sin(156*dt)*shake]
  };
}
export function debris(seed,count){
  if(!Number.isInteger(count)||count<1||count>4096||!Number.isInteger(seed))
    throw new RangeError('Periksa seed dan jumlah partikel');
  const rand=random(seed);
  return Array.from({length:count},()=>{
    const angle=TAU*rand(),speed=1.65+rand()*3.45;
    return {vx:Math.sin(angle)*speed,vy:Math.cos(angle)*speed,vz:.85+rand()*4.7,
      spin:rand()*12-6,life:.26+rand()*.62,size:.011+rand()*.035,hue:rand()};
  });
}
export function spark(p,state){
  if(!state.active||state.dt>=p.life)return null;
  const t=state.dt,strength=.45+.55*state.strength;
  return {x:p.vx*t*strength,y:p.vy*t*strength,z:p.vz*t*strength-4.905*t*t,
    size:p.size*strength*(1-t/p.life),spin:p.spin*t};
}

function lightMap(T){
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [at,a] of [[0,1],[.15,.67],[.42,.24],[.74,.07],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  return new T.CanvasTexture(cv);
}
const additive=T=>({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
function halo(T,map,parent,color){
  const o=new T.Sprite(new T.SpriteMaterial({...additive(T),map,color}));
  parent.add(o);return o;
}
function ring(T,parent,radius,tube,color){
  const m=new T.MeshBasicMaterial({...additive(T),color});
  const o=new T.Mesh(new T.TorusGeometry(radius,tube,6,80),m);
  parent.add(o);return o;
}

export function impactFX(T,parent,events,{seed=73,count=100}={}){
  const map=lightMap(T),tmp=new T.Object3D(),gem=new T.OctahedronGeometry(1);
  const flashes=events.map((hit,i)=>{
    if(!Array.isArray(hit.point)||hit.point.length!==3||!hit.point.every(Number.isFinite))
      throw new Error('Titik kontak tidak valid');
    const base=new T.Group(); parent.add(base);base.position.set(...hit.point);
    const up=new T.Vector3(0,0,1),normal=new T.Vector3();
    normal.setComponent(hit.axis??2,hit.sign??1);
    base.quaternion.setFromUnitVectors(up,normal);
    const points=debris(seed+i*143,Math.max(1,Math.round(count*clamp(hit.speed/4))));
    const sparks=new T.InstancedMesh(gem,new T.MeshBasicMaterial({toneMapped:false}),points.length);
    sparks.frustumCulled=false;
    for(const [idx,p] of points.entries())
      sparks.setColorAt(idx,new T.Color(p.hue<.28?'#ffb745':p.hue<.60?'#63fbff':'#fcfaff'));
    base.add(sparks);
    const rings=[ring(T,base,1,.027,'#4bfaff'),ring(T,base,1,.012,'#fff7a9')];
    const glow=halo(T,map,base,'#7deeff');
    glow.position.z=.15;
    return {hit,base,points,sparks,rings,glow};
  });
  return t=>{
    const offset=[0,0,0];
    let energy=0;
    for(const {hit,base,points,sparks,rings,glow} of flashes){
      const state=sampleImpact(hit,t);
      base.visible=state.active;
      if(!state.active)continue;
      energy+=state.flash;
      for(let k=0;k<3;k++)offset[k]+=state.offset[k];
      rings.forEach((r,i)=>{
        r.position.z=.026+.08*i+state.dt*.21;
        r.scale.setScalar(state.radius*(1-.14*i));r.material.opacity=state.opacity;
      });
      glow.scale.setScalar(2.25+state.dt*2.4);glow.material.opacity=state.flash;
      let n=0;
      points.forEach((p,i)=>{
        const q=spark(p,state);
        if(!q)return;
        tmp.position.set(q.x,q.y,q.z);
        tmp.rotation.set(q.spin,q.spin*.8,TAU*i/points.length);
        tmp.scale.set(q.size,q.size*.7,q.size*2.8);
        tmp.updateMatrix();sparks.setMatrixAt(n,tmp.matrix);
        sparks.setColorAt(n++,new T.Color(p.hue<.28?'#ffb745':p.hue<.60?'#63fbff':'#fcfaff'));
      });
      sparks.count=n;sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true;
    }
    return {offset,energy:clamp(energy)};
  };
}

export function portalFX(T,parent,center,{open,release,seed=12}){
  if(!Number.isFinite(open)||!Number.isFinite(release)||release<=open)
    throw new RangeError('Waktu portal terbalik');
  const portal=new T.Group();
  parent.add(portal);portal.position.set(...center);portal.rotation.x=-.33;
  const map=lightMap(T),glow=halo(T,map,portal,'#a15dff');
  glow.scale.set(2.64,2.12,1);
  const disc=new T.Mesh(new T.CircleGeometry(.78,80),
    new T.MeshBasicMaterial({color:'#321573',side:T.DoubleSide,toneMapped:false}));
  portal.add(disc);
  const rings=[ring(T,portal,.78,.043,'#9d4eff'),ring(T,portal,.72,.019,'#6bf9ff'),
    ring(T,portal,.61,.008,'#fff4b0'),ring(T,portal,.84,.009,'#ffaceb')];
  const rays=[],rand=random(seed);
  for(let i=0;i<25;i++){
    const r=.5+rand()*.44;
    const ray=new T.Mesh(new T.TorusGeometry(r,.003+rand()*.009,4,18,.15+rand()*.52),
      new T.MeshBasicMaterial({...additive(T),color:i%3?'#87edff':'#ec82ff'}));
    ray.position.z=i%2?-.06:.026;
    portal.add(ray);rays.push(ray);
  }
  return t=>{
    const dt=t-open;
    const power=ease(dt/.43)*(1-ease((t-release)/.45));
    portal.visible=power>0;
    portal.scale.setScalar(power*(1+.037*Math.sin(18*dt)));
    glow.material.opacity=power*.83;
    rays.forEach((o,i)=>o.rotation.z=i*2.4+dt*(i%2?-1:1)*(2.3+i*.17));
    rings.forEach((o,i)=>o.rotation.y=.12*Math.sin(dt*8+i*1.1));
    return power;
  };
}
