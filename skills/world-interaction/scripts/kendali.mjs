// X dan Y pada denah, Z ke atas. Arah kendaraan nol menuju +X, sudut radian.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const xy=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>a+(b-a)*t;
const pi=Math.PI;
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
export function ease(x,start=0,end=1){
  if(![x,start,end].every(Number.isFinite)||end<=start)throw new Error('Waktu tidak valid');
  const t=clamp((x-start)/(end-start));
  return t*t*(3-2*t);
}

// Sapuan sepanjang segmen, termasuk rintangan yang lebih tipis dari satu langkah.
// Batas luar sudah dikurangi ruang bebas. Menyinggung batas masih diizinkan.
export function floorPlan(bounds,obstacles,radius){
  if(!rect(bounds)||!Array.isArray(obstacles)||!obstacles.every(rect)||
    !Number.isFinite(radius)||radius<0)throw new Error('Denah atau radius salah');
  const expand=([x,y,u,v],r)=>[x-r,y-r,u+r,v+r];
  const area=expand(bounds,-radius),boxes=obstacles.map(o=>expand(o,radius));
  if(!rect(area))throw new Error('Area lebih kecil dari tokoh');
  const inside=p=>xy(p)&&p[0]>=area[0]&&p[0]<=area[2]&&p[1]>=area[1]&&p[1]<=area[3];
  function blocked(a,b,r){
    let lo=0,hi=1;
    for(let k=0;k<2;k++){
      const v=b[k]-a[k],l=r[k]+1e-8,h=r[k+2]-1e-8;
      if(!v){if(a[k]<=l||a[k]>=h)return false;continue}
      const u=(l-a[k])/v,w=(h-a[k])/v;
      lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w));
      if(lo>=hi)return false;
    }
    return true;
  }
  const clear=(a,b=a)=>inside(a)&&inside(b)&&!boxes.some(r=>blocked(a,b,r));
  function route(a,b){
    if(!clear(a)||!clear(b))throw new Error('Titik awal atau tujuan terhalang');
    if(clear(a,b))return [[...a],[...b]];
    const points=[[...a],[...b],...boxes.flatMap(([x,y,u,v])=>[[x,y],[u,y],[u,v],[x,v]]).filter(p=>clear(p))];
    const cost=points.map(()=>Infinity),prev=[],done=new Set();
    cost[0]=0;
    while(!done.has(1)){
      let i=-1;
      for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j;
      if(i<0)throw new Error('Tujuan tidak terhubung');
      done.add(i);
      points.forEach((p,j)=>{
        if(done.has(j))return;
        const alt=cost[i]+dist(points[i],p);
        if(alt<cost[j]&&clear(points[i],p)){prev[j]=i;cost[j]=alt}
      });
    }
    const result=[];
    for(let i=1;i!==undefined;i=prev[i])result.unshift(points[i]);
    return result;
  }
  return {clear,route};
}

export function pathTrack(points){
  if(!Array.isArray(points)||points.length<2||!points.every(xy))throw new Error('Rute tidak valid');
  const segs=[];
  let length=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=dist(a,b);
    if(d){segs.push({a,b,at:length,d});length+=d}
  }
  function at(s){
    if(!Number.isFinite(s))throw new Error('Jarak tidak valid');
    if(!length)return [...points[0]];
    const {a,b,at,d}=segs.find(r=>r.at+r.d>=s)??segs.at(-1);
    return a.map((v,i)=>mix(v,b[i],clamp((s-at)/d)));
  }
  function sample(s){
    const u=clamp(s,0,length),a=at(u-.16),b=at(u+.16);
    return {point:at(u),yaw:Math.atan2(b[1]-a[1],b[0]-a[0])};
  }
  return {length,sample};
}

// Daun pintu memanjang dari engsel sepanjang +X lokal. Uji seluruh busur
// dengan cadangan sejauh gerak ujung per setengah langkah sudut.
export function swingClear({pivot,width,thickness,from,to},people){
  if(!xy(pivot)||![width,thickness,from,to].every(Number.isFinite)||width<=0||thickness<=0||
     Math.abs(to-from)>2*pi||!Array.isArray(people)||
     people.some(p=>!xy(p.at)||!Number.isFinite(p.r)||p.r<0))throw new Error('Data engsel salah');
  const n=Math.max(1,Math.ceil(Math.abs(to-from)*90)),extra=width*Math.abs(to-from)/(2*n);
  for(let i=0;i<=n;i++){
    const a=mix(from,to,i/n),u=Math.cos(a),v=Math.sin(a);
    for(const {at,r} of people){
      const x=at[0]-pivot[0],y=at[1]-pivot[1],s=clamp(x*u+y*v,0,width);
      if(Math.hypot(x-u*s,y-v*s)<r+thickness/2+extra)return false;
    }
  }
  return true;
}

// Telapak mengangkat dahulu, bergerak ke atas anak tangga, lalu menapak.
export function climb(plant,t,{count=4,tread=.34,rise=.105,scale=1,origin=0}={}){
  if(!Number.isInteger(count)||count<1||![t,tread,rise,scale,origin].every(Number.isFinite)||
      scale<=0||rise<=0||tread<=.25*scale)throw new Error('Ukuran tangga tidak sesuai');
  const u=clamp(t)*(count+1),k=Math.min(count,Math.floor(u)),phase=u-k;
  const foot=i=>[origin+i*tread,i*rise];
  const a=foot(Math.max(0,k-1)),b=foot(Math.min(count,k+1));
  const lift=.065*scale;
  const swing=[mix(a[0],b[0],ease(phase,.24,.79)),
    mix(a[1],b[1]+lift,ease(phase,0,.24))-lift*ease(phase,.79,1)];
  const feet=k%2?[foot(k),swing]:[swing,foot(k)];
  const x=(swing[0]+foot(k)[0])*.5;
  return {...plant(x,feet,scale,.016*scale),feet,support:k%2?0:1};
}

// Posisi panggul pada ranjang atau bantalan. rise = 0 tidur, 1 duduk.
export function rest(scale,height,rise){
  if(![scale,height,rise].every(Number.isFinite)||scale<=0)throw new Error('Pose tidak valid');
  const t=clamp(rise),a=1.39*(1-t),arm={upper:a+.19,lower:a+.41};
  const leg={upper:pi/2,lower:pi/2};
  return {hip:[0,height+.125*scale],tilt:a,freeFeet:true,legs:[leg,leg],arms:[arm,arm]};
}

// Kursi dan palang kemudi mengikuti grup yang sama. Telapak menempel di ujung palang.
export function rider(solveIK,scale,{seat=.55,grip=[.35,.97],pedal=[.33,.36]}={}){
  if(!xy(grip)||!xy(pedal)||!Number.isFinite(seat)||!Number.isFinite(scale)||scale<=0)
    throw new Error('Dimensi pengemudi tidak valid');
  const z=seat+.125*scale;
  const arm=solveIK([0,z+.375*scale],grip,.1875*scale,.1875*scale,-1);
  const leg=solveIK([0,z],[pedal[0],pedal[1]+.09*scale],.205*scale,.205*scale,1);
  if(arm.miss>1e-6||leg.miss>1e-6)throw new Error('Atur jarak setang atau pijakan');
  return {hip:[0,z],tilt:0,arms:[arm,arm],legs:[leg,leg]};
}

export function drive(state,{gas,steer},dt,world){
  const {at,yaw,speed,distance}=state;
  if(!xy(at)||![yaw,speed,distance,gas,steer,dt].every(Number.isFinite)||dt<=0||dt>.1||
      !world.clear(at))throw new Error('Kondisi kendaraan tidak valid');
  const turn=clamp(steer,-1,1)*.48;
  const target=gas>0?4*clamp(gas):2*clamp(gas,-1,0);
  const delta=gas?dt*5:dt*7;
  const v=speed+clamp(target-speed,-delta,delta);
  const s=(v+speed)*dt*.5,dYaw=s*Math.tan(turn)/1.12;
  const next=[at[0]+s*Math.cos(yaw+dYaw/2),at[1]+s*Math.sin(yaw+dYaw/2)];
  if(!world.clear(at,next))return {...state,at:[...at],speed:0,turn,blocked:true};
  return {at:next,yaw:yaw+dYaw,speed:v,distance:distance+s,turn,blocked:false};
}
