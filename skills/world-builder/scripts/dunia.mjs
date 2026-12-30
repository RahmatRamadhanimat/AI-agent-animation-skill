// Perencana set tanpa dependensi. Ruang Z-up dan lantai z=0.
const kinds=['rack','table','counter','stool','plant'];
const finite=a=>Array.isArray(a)&&a.every(Number.isFinite);
export function inspect(plan){
  const {room,furniture,zones,clear=[],shops}=plan;
  const {width,depth,back,height}=room;
  if(![width,depth,height].every(n=>Number.isFinite(n)&&n>0)||!Number.isFinite(back))
    throw new Error('Ukuran ruang tidak valid');
  if(!Array.isArray(zones)||!zones.length||!Array.isArray(shops)||!shops.length)
    throw new Error('Isi zona dan deretan toko');
  const seen=new Set(), issues=[];
  const claim=id=>{
    if(typeof id!=='string'||!id.trim()||seen.has(id))throw new Error('ID tidak valid atau ganda '+id);
    seen.add(id);
  };
  for(const block of [...furniture,...clear]){
    const {id,center,size}=block;
    claim(id);
    if(!finite(center)||!finite(size)||center.length!==3||size.length!==3||size.some(n=>n<=0))
      throw new Error('Batas tidak valid '+id);
    const [x,y,z]=center,[w,d,h]=size;
    if(Math.abs(x)+w/2>width/2+1e-7||y-d/2<back-depth-1e-7||y+d/2>back+1e-7||
       z+h/2>height+1e-7||z<h/2-1e-7)issues.push('Di luar ruangan '+id);
  }
  for(const {id,kind,center,size} of furniture){
    if(!kinds.includes(kind))issues.push('Jenis perabot tidak tersedia '+id);
    if(Math.abs(center[2]-size[2]/2)>.0001)issues.push('Tidak menapak '+id);
  }
  const blocks=[...furniture,...clear];
  for(let i=0;i<furniture.length;i++)for(const b of blocks.slice(i+1)){
    const a=furniture[i];
    if(a.center.every((v,k)=>Math.abs(v-b.center[k])<(a.size[k]+b.size[k])/2-1e-7))
      issues.push('Tumpang tindih '+a.id+' dan '+b.id);
  }
  for(const {id,bounds,required} of zones){
    claim(id);
    if(!finite(bounds)||bounds.length!==4||bounds[0]>=bounds[2]||bounds[1]>=bounds[3]||
       !Array.isArray(required)||!required.length)throw new Error('Zona tidak valid '+id);
    const here=furniture.filter(({center:[x,y]})=>x>=bounds[0]&&x<bounds[2]&&y>=bounds[1]&&y<bounds[3]);
    for(const kind of required)if(!here.some(item=>item.kind===kind))issues.push('Zona '+id+' kekurangan '+kind);
  }
  for(const [i,s] of shops.entries()){
    if(!Number.isFinite(s.x)||!s.name?.trim()||!/^#[0-9a-f]{6}$/i.test(s.color))
      throw new Error('Data toko tidak valid '+i);
    if(shops.slice(0,i).some(p=>Math.abs(p.x-s.x)<2.96))issues.push('Bangunan bertabrakan '+s.name);
  }
  return issues;
}

export function layout(plan){
  const errors=inspect(plan);
  if(errors.length)throw new Error(errors.join('\n'));
  const {width:w,depth:d,back:y,height:h}=plan.room;
  const walls=[
    {id:'lantai',center:[0,y-d/2,-.06],size:[w,d,.12]},
    {id:'belakang',center:[0,y+.05,h/2],size:[w,.1,h]},
    ...[-1,1].map(s=>({id:'sisi'+s,center:[s*(w+.1)/2,y-d/2,h/2],size:[.1,d,h]}))
  ];
  if(plan.furniture.some(x=>walls.some(wall=>x.id===wall.id)))throw new Error('ID perabot sama dengan pembatas');
  return {solids:[...walls,...plan.furniture],areas:plan.zones.map(z=>z.id)};
}

// Objek berulang digabung per bentuk. Semua koordinat langsung memakai sumbu denah.
export function buildWorld(T,root,plan){
  const result=layout(plan);
  const {width:w,depth:d,back:y,height:h}=plan.room;
  const batches=new Map();
  function put(shape,center,size,color,rotation=[0,0,0]){
    if(!batches.has(shape))batches.set(shape,[]);
    batches.get(shape).push({center,size,color,rotation});
  }
  const block=(x,y,z,w,d,h,c,rot)=>put('box',[x,y,z],[w,d,h],c,rot);
  const wood='#854131',honey='#df9051',dark='#382533',cream='#fff0b6',mint='#207475',brass='#efa537';
  const labels=[];
  function sign(text,x,y,z,w,h,background,ink){
    const cv=document.createElement('canvas'); cv.width=768;cv.height=208;
    const ctx=cv.getContext('2d');
    ctx.fillStyle=background;ctx.fillRect(0,0,768,208);
    ctx.lineWidth=7;ctx.strokeStyle=ink;ctx.strokeRect(10,10,748,188);
    ctx.font='900 124px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=ink;ctx.fillText(text,384,108,690);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    plate.position.set(x,y,z);plate.rotation.x=Math.PI/2;root.add(plate);labels.push(plate);
  }
  let seed=plan.seed??1;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const palette=['#e85639','#f6be49','#25a7a5','#ecd591','#6c5176'];
  const packet=(x,y,z,s,c)=>{
    block(x,y,z+s*.62,s*.83,s*.72,s*1.24,c);
    block(x,y,z+s*1.24,s*.94,s*.79,.06*s,cream);
    block(x,y-s*.37,z+s*.65,s*.59,.02*s,.4*s,cream);
    block(x,y-s*.386,z+s*.65,s*.26,.02*s,.13*s,wood);
  };
  const propCount={};
  for(const item of plan.furniture){
    const {id,kind,center:[x,y],size:[w,d,h]}=item;
    const count=()=>Array.from(batches.values()).reduce((a,b)=>a+b.length,0);
    const before=count();
    const part=(a,b,c,e,f,g,color)=>block(x+a*w,y+b*d,c*h,e*w,f*d,g*h,color);
    if(kind==='table'||kind==='stool'){
      const stool=kind==='stool';
      part(0,0,.94,1,1,.12,stool?'#ec6041':honey);
      part(0,0,.842,.93,.92,.076,stool?wood:'#0e535c');
      part(0,0,.79,.912,.90,.028,brass);
      for(const i of [-1,1])for(const j of [-1,1]){
        part(i*.379,j*.364,.43,.095,.122,.70,mint);
        part(i*.379,j*.364,.04,.098,.126,.08,brass);
      }
      if(!stool)for(let i=-2;i<=2;i++)part(0,i*.186,.999,.97,.007,.002,'#bb6739');
    }
    if(kind==='rack'){
      part(0,.448,.5,1,.09,1,dark);
      for(const i of [-1,1])part(i*.469,0,.5,.062,1,1,wood);
      for(let j=0;j<6;j++){
        const z=.021+j*.191;
        part(0,0,z,.88,1,.042,honey);
        if(j===5)break;
        const s=Math.min(w*.17,d*.77,h*.1);
        for(let k=-2;k<=2;k++)packet(x+k*.176*w,y-.122*d,(z+.021)*h,s,palette[Math.floor(rand()*palette.length)]);
      }
      sign('KEDAI SORE',x,y-d*.5-.004,h*.907,w*.89,h*.12,'#133e48',cream);
    }
    if(kind==='counter'){
      part(0,0,.33,.96,.99,.66,mint);
      part(0,0,.69,1,1,.06,honey);
      part(0,.18,.858,.8,.48,.276,dark);
      part(.4,.18,.92,.03,.43,.067,brass);
      for(let i=0;i<3;i++)packet(x,y-(.16+i*.126)*d,h*.72,Math.min(w*.26,d*.114,h*.19),palette[i]);
    }
    if(kind==='plant'){
      part(0,0,.17,.62,.62,.34,'#ca5b37');
      part(0,0,.356,.71,.71,.068,'#ffab63');
      for(let i=0;i<13;i++){
        const a=i*2.4, f=i%3;
        put('leaf',[x+Math.sin(a)*w*.17,y+Math.cos(a)*d*.17,h*(.55+.09*f)],
          [.185*w,.18*d,Math.min(h*.52,w*.68,d*.68)],['#0e7757','#5bae55','#a6c343'][f],[-Math.cos(a)*.69,Math.sin(a)*.69,a]);
      }
    }
    propCount[id]=count()-before;
    if(!propCount[id])throw new Error('Perabot tanpa geometri '+id);
  }
  block(0,y-d/2,-.062,w,d,.12,wood);
  for(let i=0;i<16;i++)block(0,y-(i+.5)*d/16,-.012,w,d/16-.005,.024,i%2?'#e5a566':'#d89359');
  for(const s of [-1,1]){
    block(s*(w+.1)/2,y-d/2,h*.5,.1,d,h,mint);
    for(let k=0;k<10;k++)block(s*w*.498,y-k*.41,h*.43,.025,.045,h*.86,wood);
  }
  // Vitrage panoramik dengan ambang, tiang dan lampu gantung.
  block(0,y+.05,.238,w,.10,.476,mint);
  block(0,y,.496,w,.22,.06,honey);
  block(0,y+.05,h*.91,w,.1,h*.18,wood);
  for(const x of [-.485,-.245,.245,.485])block(x*w,y+.05,h*.48,.104,.11,h*.79,dark);
  for(let i=-10;i<=10;i++){
    block(i*w/21,y-.124,2.55,w/21-.002,.42,.14,i%2?cream:'#e75236');
    block(i*w/21,y-.3,2.38,w/21-.002,.079,.244,i%2?cream:'#e75236');
  }
  for(const x of [-1.57,1.57]){
    block(x,y-1.07,2.73,.021,.021,1.46,dark);
    put('lamp',[x,y-1.07,2.057],[.50,.50,.18],brass);
    put('bulb',[x,y-1.07,1.95],[.185,.185,.185],'#ffeebe');
  }
  // Jalan, deretan toko dengan rak di balik bukaan, dan lapisan jauh.
  block(0,y+2.22,.07,32,4.2,.14,'#50596a');
  block(0,y+3.45,.18,32,1.02,.16,'#e4b893');
  for(let i=-9;i<=9;i++)block(i*1.45,y+1.82,.144,.73,.061,.008,cream);
  for(let i=0;i<21;i++){
    const height=2.7+rand()*5;
    block(i*1.44-14,y+10,height*.5,1.37,1.2,height,['#c27c81','#8c7a9c','#efb081'][i%3]);
  }
  for(const {x,color,name} of plan.shops){
    block(x,y+5.55,2,2.96,2.9,3.6,color);
    block(x,y+4.02,1.32,2.62,.16,1.95,'#263249');
    for(let i=-1;i<=1;i++)block(x+1.22*i,y+3.96,1.31,.067,.15,1.94,cream);
    for(let j=0;j<2;j++){
      block(x,y+3.80,.73+j*.52,2.39,.22,.067,honey);
      for(let i=0;i<8;i++)packet(x+(i-3.5)*.29,y+3.77,.764+j*.52,.218,palette[(i+j)%5]);
    }
    block(x,y+3.59,2.05,2.87,.85,.17,mint);
    sign(name,x,y+3.94,2.52,2.14,.56,'#77383d',cream);
    for(const i of [-1,1]){
      block(x+i*.69,y+4.023,3.29,.85,.16,.72,cream);
      block(x+i*.69,y+3.935,3.29,.73,.036,.6,'#43768b');
      block(x+i*.69,y+3.912,3.29,.042,.016,.6,cream);
    }
  }
  for(const x of [-4.2,1.48,4.54]){
    block(x,y+3.04,1.13,.16,.16,1.79,wood);
    for(let i=-1;i<=1;i++)put('leaf',[x+i*.37,y+3.04,2.05+(i===0?.39:0)],[1.04,1,1.35],i===0?'#87be52':'#3b9e67');
  }
  for(const [kind,items] of batches){
    const geo=kind==='box'?new T.BoxGeometry():kind==='lamp'?
      new T.CylinderGeometry(.21,.5,1,16).rotateX(Math.PI/2):new T.SphereGeometry(.5,10,7);
    const material=kind==='bulb'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.73});
    const batch=new T.InstancedMesh(geo,material,items.length);
    const tmp=new T.Object3D();
    for(const [index,item] of items.entries()){
      tmp.position.set(...item.center);tmp.scale.set(...item.size);
      tmp.rotation.set(...(item.rotation??[0,0,0]));tmp.updateMatrix();
      batch.setMatrixAt(index,tmp.matrix);batch.setColorAt(index,new T.Color(item.color));
    }
    batch.receiveShadow=true;batch.castShadow=kind==='leaf'||kind==='lamp';
    root.add(batch);
  }
  return {...result,propCount};
}
