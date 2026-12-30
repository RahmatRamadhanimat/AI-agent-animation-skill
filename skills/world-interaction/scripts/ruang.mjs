// Pembuat set mandiri. Gunakan satuan meter dan Z ke atas.
const teal='#08776e',sun='#ffac23',ink='#182f42',cream='#fff2d9',orange='#ed562e',
  wood='#b26039',oak='#e39e59',wall='#f9d6a0',blue='#327ab2';

export function shapes(T,parent){
  const cube=new T.BoxGeometry(),materials=new Map();
  function add(c,g,x,y,z,p=parent){
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}));
    const m=new T.Mesh(g,materials.get(c));
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m;
  }
  function box(c,x,y,z,w,d,h,p=parent){
    const m=add(c,cube,x,y,z,p);m.scale.set(w,d,h);return m;
  }
  function wheel(c,x,y,z,r,w,p=parent){
    return add(c,new T.CylinderGeometry(r,r,w,24),x,y,z,p);
  }
  function group(x,y,z,p=parent){
    const m=new T.Group();m.position.set(x,y,z);p.add(m);return m;
  }
  function sign(text,x,y,z,w,h,bg=ink,fg=cream,p=parent){
    if(typeof document==="undefined")return;
    const canvas=document.createElement('canvas');
    canvas.height=144;canvas.width=Math.round(144*w/h);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,144);
    ctx.fillStyle=fg;ctx.font='900 102px sans-serif';ctx.textAlign='center';
    ctx.fillText(text,canvas.width/2,108,canvas.width*.9);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.x=Math.PI/2;p.add(m);return m;
  }
  return {box,wheel,group,sign};
}

export const hinge={pivot:[.68,-1.84],width:1.6,thickness:.09,from:0,to:-Math.PI/2};
export const roomBounds=[-4,-3.7,3,2.08];
export function obstacles(open){
  return [[-3.68,.38,-1.64,1.66],[-.38,-1.11,.45,-.18],
    [-4,-1.9,.68,-1.78],[2.28,-1.9,3,-1.78],
    [-1.36,1.35,-.1,2.08],[.18,1.31,2.89,2.08],
    open?[.635,-3.44,.725,-1.78]:[.68,-1.90,2.28,-1.78]];
}

export function room(T,parent){
  const {box,wheel,group,sign}=shapes(T,parent);
  const facade=group(0,0,0);
  for(let i=0;i<14;i++)box(i%2?'#e6ab6d':'#e2a160',-3.75+i*.5,.14,-.06,.499,4,.12);
  box('#dab98d',-.5,-3.96,-.07,19,4.2,.14);
  box('#558e93',-3.99,.12,1.42,.1,4,2.84);
  box(wall,3,.12,1.42,.1,4,2.84);
  // Bukaan asli pada kedua sisi, tanpa panel dinding di baliknya.
  box(wall,-.5,2.13,.51,7,.12,1.02);
  box(wall,-.5,2.13,2.64,7,.12,.40);
  box(wall,-3.77,2.13,1.73,.46,.12,1.42);
  box(wall,.68,2.13,1.73,4.64,.12,1.42);
  box(wood,-2.59,2.03,1.01,2.06,.31,.084);
  const sash=group(-3.54,2.1,1.05);
  for(const x of [.045,.95,1.853])box(teal,x,0,.69,.075,.086,1.38,sash);
  for(const z of [.04,1.34])box(teal,.95,0,z,1.89,.09,.081,sash);
  const pane=box('#92cfe9',.95,0,.69,1.84,.032,1.31,sash);
  pane.material.transparent=true;pane.material.opacity=.45;pane.castShadow=false;
  for(let i=0;i<8;i++){
    box(i%2?'#56848b':'#85aeb2',-7+i*1.4,5.4,.81,1.29,1.4,2+i%3*.68);
    for(const x of [-.27,.27])box('#aecbd0',-7+i*1.4+x,4.68,1.23,.3,.06,.53);
  }
  box(wall,-1.66,-1.84,1.42,4.68,.12,2.84,facade);
  box(wall,4.64,-1.84,1.42,4.72,.12,2.84,facade);
  box(teal,4.07,-1.924,1.35,1.18,.083,1.26,facade);
  box('#89bfcd',4.07,-1.97,1.35,1.08,.04,1.15,facade);
  box(cream,4.07,-2.02,1.35,.045,.07,1.17,facade);
  box(wood,4.07,-2.01,.69,1.32,.26,.085,facade);
  box(teal,1.48,-1.84,2.48,1.60,.12,.72,facade);
  sign('KOS  •  07',1.48,-1.91,2.45,1.17,.39,teal,cream,facade);
  const door=group(.68,-1.84,0,facade);
  box(teal,.8,0,1.061,1.585,.089,2.104,door);
  for(const z of [.53,1.55])box('#11655f',.8,-.05,z,1.25,.028,.79,door);
  wheel(sun,1.4,0,.87,.067,.21,door);
  // Kamar tidur dengan kasur, bantal, meja alarm dan lampu.
  box(wood,-2.66,1.02,.155,2.04,1.28,.31);
  box(cream,-2.66,1.02,.362,2.04,1.28,.104);
  box(teal,-2.66,1.02,.32,2.05,1.29,.048);
  box(wood,-3.69,1.02,.44,.12,1.36,.88);
  box('#fbd68a',-3.195,1.02,.458,.55,.83,.088);
  for(let i=0;i<3;i++)box(i===1?sun:'#f47739',-1.81+i*.048,1.02,.419,.044,1.28,.012);
  box(wood,-1.01,1.69,.34,.67,.68,.68);
  box(oak,-1.01,1.69,.708,.71,.71,.056);
  const drawer=group(-1.01,1.353,.49);
  box(wood,0,.235,0,.58,.49,.18,drawer);
  box(oak,0,-.012,0,.604,.05,.2,drawer);
  wheel(sun,0,-.05,0,.043,.054,drawer);
  box(ink,-1.02,1.51,.86,.478,.21,.24);
  sign('07.30',-1.02,1.398,.86,.442,.188,ink,'#ff7250');
  box(teal,-1.02,1.88,1.05,.061,.068,.62);
  box(sun,-1.02,1.88,1.31,.39,.32,.225);
  // Rak, buku, lemari dua daun dan meja rendah.
  box(wood,2.18,1.64,1.05,1.28,.76,2.1);
  for(const s of [-1,1]){
    box(oak,2.18+.31*s,1.235,1.05,.6,.06,2.03);
    box(teal,2.18+.095*s,1.175,1.04,.038,.062,.23);
  }
  for(let j=0;j<3;j++){
    box(wood,.814,1.72,.28+j*.55,1.23,.62,.068);
    for(let i=0;i<6;i++){
      const h=.258+.037*((i+j)%4);
      box([teal,orange,blue,sun,cream][(i+j)%5],.365+i*.153,1.62,.314+j*.55+h*.5,.138,.30,h);
    }
  }
  for(const x of [.21,1.423])box(ink,x,1.72,.905,.048,.58,1.81);
  box('#cf6941',.02,-.64,.009,1.32,1.36,.018);
  box(oak,.035,-.645,.51,.83,.93,.086);
  for(const x of [-.292,.36])for(const y of [-1.04,-.25])box(teal,x,y,.24,.09,.09,.47);
  box(blue,-.12,-.52,.584,.34,.47,.062);
  box(cream,-.12,-.52,.627,.31,.44,.024);
  sign('BANGUN PAGI',.81,2.05,2.20,1.4,.45,teal);
  const lamp=new T.PointLight(0xffbb54,1.32,3);
  lamp.position.set(-1.02,1.77,1.21);parent.add(lamp);
  function apply({doorOpen,windowOpen,drawerOpen,light,cutaway=false}){
    if(![doorOpen,windowOpen,drawerOpen,light].every(x=>Number.isFinite(x)&&x>=0&&x<=1))
      throw new Error('Nilai kendali harus 0 sampai 1');
    door.rotation.z=hinge.to*doorOpen;
    sash.rotation.z=1.22*windowOpen;
    drawer.position.y=1.353-.29*drawerOpen;
    lamp.intensity=1.32*light;
    facade.visible=!cutaway;
  }
  return {apply,door,sash,drawer,lamp,facade};
}

export function staircase(T,parent,{origin,count,tread,rise}){
  const {box}=shapes(T,parent);
  for(let i=1;i<=count;i++){
    const x=origin+i*tread,h=rise*i;
    box(teal,x,0,h/2,tread,1.42,h);
    box(sun,x,-.717,h-.027,tread,.018,.049);
    box(cream,x-tread/2+.014,0,h-.004,.026,1.42,.008);
    box(ink,x,.66,h+.33,.036,.04,.66);
  }
  const w=count*tread;
  box(wood,origin+w/2+tread*.5,.66,rise*(count+1)/2+.66,
    Math.hypot(w,count*rise),.069,.063).rotation.y=-Math.atan2(rise,tread);
  box(teal,origin+w+tread/2+.8,0,count*rise/2,1.6,1.42,count*rise);
}

export function kart(T,parent,scale){
  const {box,wheel,group,sign}=shapes(T,parent);
  const body=group(0,0,0),wheels=[];
  box(blue,0,0,.287,1.68,.96,.14,body);
  box(ink,-.126,0,.454,.368,.62,.192,body);
  box(ink,-.267,0,.698,.13,.626,.47,body);
  box(blue,-.599,0,.611,.49,.953,.567,body);
  box(sun,-.599,0,.915,.54,.986,.073,body);
  sign('KILAT',-.60,-.485,.65,.472,.164,cream,ink,body);
  box(blue,.724,0,.477,.286,.953,.25,body);
  box(sun,.891,0,.333,.084,1.03,.083,body);
  box(ink,.405,0,.623,.057,.072,.574,body).rotation.y=-.185;
  box(ink,.35,0,.94,.061,.75*scale,.06,body);
  for(const s of [-1,1]){
    box(sun,.35,s*.35*scale,.937,.082,.13,.066,body);
    box(cream,.877,s*.312,.503,.028,.199,.101,body);
    for(const x of [-.56,.56]){
      const pivot=group(x,s*.565,.224,body),spin=group(0,0,0,pivot);
      wheel(ink,0,0,0,.224,.15,spin);
      wheel(cream,0,0,0,.153,.158,spin);
      wheel(blue,0,0,0,.082,.181,spin);
      for(const a of [-.104,.104])box(orange,a,s*.082,0,.06,.016,.052,spin);
      wheels.push({pivot,spin,front:x>0});
    }
  }
  function apply({at,yaw,distance,turn}){
    body.position.set(...at,0);body.rotation.z=yaw;
    for(const {spin,pivot,front} of wheels){
      spin.rotation.y=distance/.224;
      pivot.rotation.z=front?turn:0;
    }
  }
  return {body,wheels,apply};
}
