// Modul mandiri untuk agen. Tidak mengimpor Studio, DOM atau Three saat dimuat.
export const visualStyles=Object.freeze({
  roblox:'Roblox', 'low-poly':'Low Poly', minecraft:'Minecraft · voxel',
  'cartoon-world':'Cartoon World', flatink:'Flatink'
});
export function styleId(value='roblox'){
  if(typeof value!=='string'||!Object.hasOwn(visualStyles,value))throw new RangeError('Gaya visual tidak dikenal.');
  return value;
}
export function withStyle(project,id){
  if(!project||typeof project!=='object'||Array.isArray(project))throw TypeError('Perlu objek proyek.');
  return {...structuredClone(project),visualStyle:styleId(id)};
}
export function createVisualLayer(T){
  let cache=new WeakMap();
  const resources=new Set();
  function reset(){
    for(const item of resources)item.dispose();
    resources.clear();cache=new WeakMap();
  }
  function keep(item){resources.add(item);return item}
  function get(key,id,make){
    if(!cache.has(key))cache.set(key,new Map());
    const bucket=cache.get(key);
    if(!bucket.has(id))bucket.set(id,make());
    return bucket.get(id);
  }
  // Kepala voxel dan poli memakai bidang depan untuk ekspresi yang sama.
  function solid(rig,voxel){
    const group=new T.Group(),{skin,hair}=rig.identity;
    function piece(color,x,y,z,w,d,h,angle=0,box=voxel){
      const geo=box?new T.BoxGeometry(w,d,h):
        new T.DodecahedronGeometry(1,0).scale(w*.57,d*.57,h*.57);
      const mesh=new T.Mesh(keep(geo),keep(new T.MeshStandardMaterial({color,flatShading:true})));
      mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.castShadow=true;group.add(mesh);
      return mesh;
    }
    const color=new T.Color(hair.color),light=color.clone().multiplyScalar(1.7);
    const cut=rig.costume?.hair;
    if(voxel){
      piece(skin,0,0,.155,.36,.33,.325);
      piece(color,0,0,.315,.382,.36,.09);
      piece(color,0,.122,.208,.381,.117,.17);
      for(let i=0;i<8;i++){
        const h=cut==='jambul'?.018+.008*i:cut==='kembar'?.024+.011*Math.abs(i-4):
          .028*(1+((rig.identity.seed+i*5)%3));
        piece(i%3?color:light,(i-3.5)*.047,-.166,.29-h/2,.047,.032,h);
      }
      for(const s of [-1,1])piece(color,.173*s,.02,.213,.036,.27,.13);
      if(cut==='jambul'){
        piece(light,.01,-.086,.376,.255,.18,.065);
        piece(color,.064,-.115,.425,.145,.14,.05);
      }else if(cut==='ikal'){
        for(let i=0;i<5;i++)piece(i%2?color:light,(i-2)*.076,-.12,.35+i%2*.03,.082,.155,.085);
      }else if(hair.top!=='flat')piece(light,-.047,0,.367,.192,.24,.044);
    }else{
      // Profil segi delapan dengan bidang wajah datar dan rahang bersudut.
      const pts=[[-.10,.002],[.10,.002],[.178,.085],[.178,.232],[.108,.312],[-.108,.312],[-.178,.232],[-.178,.085]];
      const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
      const geo=new T.ExtrudeGeometry(shape,{depth:.185,bevelSegments:1,bevelSize:.013,bevelThickness:.052});
      geo.rotateX(Math.PI/2);geo.translate(0,.092,0);
      const head=new T.Mesh(keep(geo),keep(new T.MeshStandardMaterial({color:skin,flatShading:true})));
      head.castShadow=true;group.add(head);
      piece(color,0,.056,.264,.392,.32,.25);
      for(const s of [-1,1]){
        piece(skin,s*.182,.002,.135,.07,.064,.10);
        piece(color,s*.158,.031,.205,.103,.23,.16);
      }
      for(let i=0;i<5;i++){
        const z=cut==='jambul'?.352-.015*i:.296+.016*Math.sin(i+rig.identity.seed);
        if(cut==='ikal'){
          piece(i%2?light:color,(i-2)*.073,-.106,z,.135,.154,.135);
          piece(i%2?color:light,(i-2)*.064,-.025,z+.063,.115,.14,.11);
          continue;
        }
        piece(i%2?light:color,(i-2)*.069,-.095,z,.138,.178,.138+i*.009,cut==='jambul'?-.93:hair.fringe==='side'?-.74:.68-i*.24);
      }
    }
    if(cut==='kembar'){
      for(const side of [-1,1]){
        piece(color,.165*side,.054,.365,.155,.16,.152);
        piece(light,.163*side,.054,.316,.135,.142,.03);
      }
    }else if(hair.tie!=='none'||hair.top==='bun'){
      piece(color,0,.184,.332,.185,.21,.181);
      if(hair.tie!=='none')piece(light,0,.212,.21,.125,.127,.246);
    }
    let map=rig.faceTex;
    if(voxel){
      const cv=document.createElement('canvas');cv.width=32;cv.height=36;
      map=keep(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;
      map.minFilter=map.magFilter=T.NearestFilter;map.generateMipmaps=false;
    }
    const decal=new T.Mesh(keep(new T.PlaneGeometry(.328,.314)),
      keep(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})));
    decal.rotation.x=Math.PI/2;decal.position.set(0,voxel?-.166:-.146,.153);group.add(decal);
    return {group,update(){
      if(!voxel)return;
      const ctx=map.image.getContext('2d');
      ctx.clearRect(0,0,32,36);
      ctx.drawImage(rig.faceTex.image,0,0,32,36);map.needsUpdate=true;
    }};
  }

  // Kartun pada bidang 3D. Arah wajah mengikuti leher relatif terhadap kamera.
  function drawing(rig,ink){
    const cv=document.createElement('canvas');cv.width=cv.height=512;
    const c=cv.getContext('2d'),map=keep(new T.CanvasTexture(cv));
    map.colorSpace=T.SRGBColorSpace;
    const group=new T.Mesh(keep(new T.PlaneGeometry(.67,.67)),
      keep(new T.MeshBasicMaterial({map,transparent:true,alphaTest:.05,toneMapped:false})));
    group.position.z=.169;
    const {hair,skin}=rig.identity,line=ink?'#20182a':'#42243b',weight=ink?12:7;
    const oval=(x,y,w,h,color,stroke=weight)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);paint(color,stroke);
    };
    function paint(color,width){
      c.fillStyle=color;c.fill();
      if(width){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
    }
    function path(d,color,width=weight){c.fillStyle=color;c.fill(d);c.strokeStyle=line;c.lineWidth=width;c.stroke(d)}
    const locks=new Path2D(ink?
      'M-153 27 L-162 -116 L-100 -114 L-125 -173 L-28 -151 L65 -193 L57 -152 L156 -138 L154 9 L112 -65 L43 -77 L56 -41 L-37 -83 L-111 -60 L-125 18Z':
      'M-139 21 Q-191 -92 -102 -131 L-130 -161 Q-67 -176 -51 -148 Q-25 -203 65 -178 L40 -150 Q188 -154 141 13 Q126 -35 84 -66 Q56 -41 9 -49 L17 -72 Q-22 -48 -87 -58 Q-132 -44 -139 21Z');
    const parted=new Path2D('M-138 19 Q-203 -136 -38 -159 Q152 -197 146 -5 Q102 -24 74 -84 Q20 -39 -111 -41Z');
    const cut=rig.costume?.hair;
    const quiff=new Path2D(ink?
      'M-145 9L-164 -144L-121 -132L-113 -206L-48 -167L64 -211L50 -166L139 -149L151 8L89 -68L-57 -92L-115 -55Z':
      'M-143 6Q-192 -91 -108 -125Q-151 -185 -108 -209Q-79 -172 43 -191Q165 -199 145 -6L88 -68Q-28 -48 -82 -84Z');
    const curls=new Path2D('M-140 8 Q-205 -41 -153 -87 Q-171 -158 -99 -143 Q-72 -207 -12 -162 Q38 -206 83 -154 Q164 -157 151 -88 Q192 -49 143 5 L102 -52 Q69 -31 44 -69 Q5 -27 -39 -67 Q-81 -30 -112 -61Z');
    return {group,update(camera){
      const q=rig.neck.getWorldQuaternion(new T.Quaternion());
      const view=camera.getWorldQuaternion(new T.Quaternion());
      const dir=new T.Vector3(0,-1,0).applyQuaternion(q).applyQuaternion(view.clone().invert());
      const up=new T.Vector3(0,0,1).applyQuaternion(q).applyQuaternion(view.clone().invert());
      group.quaternion.copy(q.invert().multiply(view));
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,512,512);
      c.translate(256,256);c.rotate(Math.atan2(-up.x,up.y));c.lineJoin='round';
      const x=dir.x*65,top=hair.top==='bun'||hair.tie!=='none';
      if(cut==='kembar'){
        for(const s of [-1,1]){
          oval(s*121,-136,60,61,hair.color);
          oval(s*120,-94,46,11,rig.costume.accent);
        }
      }else if(top){
        oval(-x*2,-144,69,65,hair.color);
        oval(-x*2,-96,58,12,'#ffb136');
      }
      oval(0,-23,155,135,hair.color);
      for(const s of [-1,1])oval(134*s,32,30,33,skin);
      c.beginPath();
      if(ink)c.roundRect(-135,-107,270,244,52);
      else c.ellipse(0,9,143,132,0,0,Math.PI*2);
      paint(dir.z<-.16?hair.color:skin,weight);
      if(dir.z>-.16){
        c.save();c.clip();
        c.translate(x,dir.y*-48);
        c.scale(Math.min(1,.52+.76*Math.max(0,dir.z)),1);
        if(!ink){
          for(const s of [-1,1])oval(s*96,57,23,11,'#df765780',0);
        }
        c.drawImage(rig.faceTex.image,-136,-145,272,282);
        c.restore();
      }
      path(cut==='jambul'?quiff:cut==='ikal'?curls:top?parted:locks,hair.color);
      if(!ink)oval(-41,-119,43,9,'#ffffff25',0);
      const {extra,accent}=rig.costume??{};
      if(extra==='pita'){
        c.save();c.translate(94,-133);c.rotate(.27);
        path(new Path2D('M0 0Q-89 -78 -51 25Q-49 43 0 6Q74 57 61 -14Q56 -48 0 0'),accent);
        oval(0,0,20,20,'#fff3c8');c.restore();
      }else if(extra==='audio'){
        c.beginPath();c.ellipse(0,-30,166,156,0,Math.PI,Math.PI*2);
        c.lineWidth=26;c.strokeStyle=line;c.stroke();
        c.lineWidth=11;c.strokeStyle=accent;c.stroke();
        for(const s of [-1,1]){
          oval(s*158,17,33,62,line,0);
          oval(s*168,16,24,47,accent,5);
          oval(s*169,16,8,21,line,0);
        }
      }else if(extra==='goggles'&&dir.z>-.16){
        c.save();c.translate(x*.65,-106);c.rotate(.055);
        c.fillStyle=line;c.fillRect(-136,-12,272,24);
        for(const s of [-1,1]){
          c.beginPath();c.roundRect(s*61-49,-34,98,70,ink?5:19);paint(accent,weight+3);
          c.fillStyle='#fff9';c.fillRect(s*61-30,-17,39,11);
        }
        c.restore();
      }
      map.needsUpdate=true;
    }};
  }

  function extra3D(rig,id){
    const g=new T.Group(),{extra,accent}=rig.costume,edge='#201e34';
    const block=id==='minecraft';
    function part(color,x,y,z,w,d,h,angle=0){
      const mesh=new T.Mesh(keep(new T.BoxGeometry(w,d,h)),
        keep(new T.MeshStandardMaterial({color,roughness:.45})));
      mesh.position.set(x,y,z);mesh.rotation.y=angle;g.add(mesh);
    }
    if(extra==='audio'){
      for(const side of [-1,1]){
        part(edge,side*.194,0,.26,.028,.065,.307);
        part(edge,side*.204,-.012,.141,.063,.15,.169);
        part(accent,side*.233,-.012,.141,.027,.111,.133);
        part('#fff2c1',side*.249,-.013,.141,.01,.06,.057);
        part(accent,side*.199,-.09,.141,.064,.018,.119);
      }
      part(accent,0,0,.414,.41,.068,.032);
    }else if(extra==='pita'){
      for(const side of [-1,1]){
        part(accent,.114+side*.042,-.195,.343,.079,.048,.085,block?0:side*.34);
        part(accent,.114+side*.021,-.177,.3,.035,.032,.092,block?0:-side*.4);
      }
      part('#fff1cc',.114,-.22,.343,.051,.035,.049);
    }else if(extra==='goggles'){
      part(edge,0,-.186,.302,.38,.036,.041);
      for(const side of [-1,1]){
        part(edge,side*.085,-.198,.307,.164,.077,.111);
        part(accent,side*.085,-.238,.307,.135,.018,.079);
        part('#fff7d7',side*.085-.029,-.249,.321,.05,.006,.013);
      }
    }
    return g;
  }

  // Tekstur dibuat sekali per potongan kostum. V lengan tetap merentang
  // dari ujung tangan (0) sampai bahu (1), termasuk saat siku dibagi.
  function costume(rig,part,id){
    const {outfit,skin}=rig.identity;
    const voxel=id==='minecraft',ink=id==='flatink';
    const cv=document.createElement('canvas');
    cv.width=cv.height=voxel?16:256;
    const c=cv.getContext('2d'),size=cv.width;
    c.scale(size/16,size/16);
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const dark='#241830',white='#fff5d9',top=rig.costume?.primary??outfit.top;
    const {shirt,accent}=rig.costume??{};
    rect(0,0,16,16,part==='leg'?outfit.pants:top);
    if(voxel){
      for(let i=0;i<45;i++)rect((i*5+rig.identity.seed)%16,(i*7+Math.floor(i/8))%16,1,1,i%3?'#0001':'#fff2');
    }
    if(part==='leg'){
      rect(0,13,16,3,outfit.shoes);rect(0,15,16,1,'#24183055');
    }else if(part==='arm'){
      rect(0,11,16,1,'#24183066');rect(0,13,16,3,skin);
      rect(0,2,16,1,white);
    }else if(part==='front'){
      for(let i=0;i<3;i++)rect(5+i,i,6-2*i,1,ink?dark:'#34162888');
      rect(4,3,voxel?1:.48,4,white);rect(11,3,voxel?1:.48,4,white);
      rect(3,11,10,4,'#26123033');
      if(outfit.badge==='bolt'){
        if(voxel){
          rect(8,5,2,2,white);rect(7,7,2,1,white);rect(8,8,1,1,white);
        }else{
          c.fillStyle=white;c.fill(new Path2D('M8 5H9.6L8.4 7H9.7L6.8 10L7.6 7.9H6.4Z'));
        }
      }
    }
    if(shirt&&part!=='leg'){
      const front=part==='front',arm=part==='arm';
      rect(0,0,16,arm?13:16,top);
      if(shirt==='tim'){
        if(arm)rect(0,0,16,11,white);
        rect(0,arm?11:14,16,1,accent);
        if(front){
          rect(7,0,2,16,dark);rect(8,0,voxel?1:.45,white);
          for(let i=1;i<=4;i++)rect(6,3*i,1,1,white);
          rect(10,3,4,4,accent);rect(11,4,2,2,top);
          rect(2,11,3,1,accent);rect(11,11,3,1,accent);
        }
      }else if(shirt==='rompi'){
        if(arm)rect(0,3,16,2,accent);
        if(front){
          rect(6,0,4,16,dark);
          for(const i of [1,10]){
            rect(i+1,0,3,11,accent);rect(i,7,5,6,dark);rect(i,8,5,4,top);rect(i+2,8,1,1,white);
          }
          rect(7,1,2,4,white);
        }
      }else if(shirt==='pelaut'){
        rect(0,arm?10:13,16,1,white);
        if(front){
          for(let i=0;i<6;i++)rect(i+1,i,14-2*i,1,white);
          rect(7,5,2,6,accent);rect(6,5,4,2,accent);
        }
      }else if(shirt==='kaus'){
        for(const i of [3,7,11])rect(0,i,16,2,accent);
        if(front){rect(5,0,6,1,dark);rect(6,1,4,1,dark)}
      }
    }
    const map=keep(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;
    if(voxel){map.minFilter=map.magFilter=T.NearestFilter;map.generateMipmaps=false}
    const params={map};
    return keep(ink?new T.MeshBasicMaterial({...params,toneMapped:false}):
      new T.MeshStandardMaterial({...params,flatShading:id==='low-poly',roughness:.92}));
  }
  function facets(original,round){
    const geo=original.clone(),p=geo.attributes.position;
    geo.computeBoundingBox();
    const {max}=geo.boundingBox;
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i)/max.z;
      const x=p.getX(i)/max.x,y=p.getY(i)/max.y;
      const bevel=round?Math.pow(Math.max(1,x*x+y*y+.3*z*z),-.23):1;
      p.setX(i,p.getX(i)*bevel*(round?1.04:.94+z*.088));
      p.setY(i,p.getY(i)*bevel*(round?1:.905+z*.085));
    }
    geo.computeVertexNormals();return keep(geo);
  }
  function flat(m,background){
    if(!m.color||m.isShaderMaterial)return m;
    return get(m,background?'paper':'ink',()=>{
      const color=m.color.clone();
      if(background)color.lerp(new T.Color('#ffe6bc'),.1);
      return keep(new T.MeshBasicMaterial({color,map:m.map,side:m.side,
        opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,
        depthWrite:m.depthWrite,toneMapped:false}));
    });
  }
  function render(style,{scene,camera,actors,env},draw){
    const id=styleId(style);
    if(id==='roblox'&&![...actors.values()].some(it=>it.rig?.costume))return draw();
    const undo=[];
    function swap(node,field,value){
      const old=node[field];
      undo.push(()=>node[field]=old);
      node[field]=value;
    }
    function put(node,part){
      node.add(part);
      undo.push(()=>node.remove(part));
    }
    try{
      scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
      const ink=id==='flatink',cartoon=id==='cartoon-world',voxel=id==='minecraft';
      function paper(root){
        root.traverseVisible(n=>{
          if(!n.isMesh)return;
          const m=n.material;
          swap(n,'material',Array.isArray(m)?m.map(v=>flat(v,true)):flat(m,true));
        });
      }
      if(ink&&env)paper(env);
      for(const {rig,root} of actors.values()){
        if(!root.visible)continue;
        if(!rig){if(ink)paper(root);continue}
        if(rig.costume?.extra){
          for(const n of rig.neck.children)if(n.userData.rexAcc)swap(n,'visible',false);
          if(!ink&&!cartoon)put(rig.neck,get(rig,id+'extra',()=>extra3D(rig,id)));
        }
        if(id!=='roblox'){
          const head=get(rig,id,()=>ink||cartoon?drawing(rig,ink):solid(rig,voxel));
          for(const n of rig.neck.children)if(n.isMesh)swap(n,'visible',false);
          head.update(camera);
          put(rig.neck,head.group);
        }else if(!rig.costume?.shirt)continue;
        const cloth=part=>get(rig,id+part,()=>costume(rig,part,id));
        for(const n of rig.ch.meshes){
          if(!n.visible||n.parent===rig.neck||!n.geometry.attributes.position)continue;
          let pivot=n.parent;
          while(pivot&&pivot.parent!==rig.hips&&pivot!==rig.hips)pivot=pivot.parent;
          const arm=pivot===rig.arm_L||pivot===rig.arm_R;
          const leg=pivot===rig.leg_L||pivot===rig.leg_R;
          if(!arm&&!leg&&pivot!==rig.hips)continue;
          const part=leg?'leg':arm?'arm':'shirt';
          swap(n,'material',part==='shirt'?[0,1,2,3,4,5].map(i=>cloth(i===3?'front':'shirt')):cloth(part));
          if(voxel||id==='roblox')continue;
          swap(n,'geometry',get(n.geometry,id,()=>facets(n.geometry,ink||cartoon)));
          if(!ink&&!cartoon)continue;
          const outline=get(n.geometry,'line',()=>{
            const mesh=new T.Mesh(n.geometry,keep(new T.MeshBasicMaterial({
              color:ink?0x211929:0x392038,side:T.BackSide,toneMapped:false})));
            const d=ink?.025:.013;
            mesh.scale.set(1+d*2,1+d*2,1+d);return mesh;
          });
          put(n,outline);
        }
      }

      return draw();
    }finally{
      for(let i=undo.length-1;i>=0;i--)undo[i]();
    }
  }
  return {render,reset};
}
