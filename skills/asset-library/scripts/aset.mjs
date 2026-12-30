// Koordinat set dalam meter. Z atas, depan -Y. Tidak bergantung pada global Three.
import {models} from './model.mjs';
const outfits={
  senja:['#f25d29','#243450','#fff0c1','bolt'],
  pandan:['#008474','#423452','#ffdaa1','none'],
  nila:['#5250a6','#212643','#f3eef9','bolt']
};
const categories={
  tokoh:['jalu','nara'], pakaian:Object.keys(outfits),
  kendaraan:['angkot','skuter'], bangunan:['warung','kos'],
  perabot:['meja','bangku','dingklik','rak'],
  lingkungan:['pohon','pot','lampu','jalan'],
  properti:['kopi','kerupuk','termos']
};
export const catalog=Object.freeze(Object.entries(categories).flatMap(([group,ids])=>
  ids.map(id=>Object.freeze({id,group}))));
const kind=id=>catalog.find(a=>a.id===id)?.group;
const slots={
  meja:{kiri:[-.34,0,.78],tengah:[0,0,.78],kanan:[.34,0,.78]},
  warung:{etalase:[1.44,-.05,.97]},
  rak:{atas:[0,0,1.36]}
};
export function dress(profile,id){
  if(kind(id)!=='pakaian')throw new Error('Pakaian tidak dikenal '+id);
  const [top,pants,shoes,badge]=outfits[id];
  return {...profile,outfit:{top,pants,shoes,badge}};
}
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
function keys(data,list){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Perlu objek');
  for(const k of Object.keys(data))if(!list.includes(k))throw new Error('Atribut asing '+k);
}
export function plan(data){
  keys(data,['version','items']);
  if(data.version!==1||!Array.isArray(data.items)||!data.items.length)throw new Error('Versi atau daftar aset salah');
  const ids=new Map(),occupied=new Set();
  for(const item of data.items){
    keys(item,['id','asset','at','yaw','outfit','paint','on','slot']);
    const {id,asset,at,yaw=0,paint,outfit,on,slot}=item, type=kind(asset);
    if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||ids.has(id))throw new Error('ID salah atau ganda '+id);
    if(!type||type==='pakaian')throw new Error('Aset tidak dapat berdiri sendiri '+asset);
    if(!Number.isFinite(yaw))throw new Error('Sudut salah '+id);
    if(on===undefined ? (!vec(at)||slot!==undefined) :
      (at!==undefined||typeof on!=='string'||typeof slot!=='string'||type!=='properti'))
      throw new Error('Posisi atau dudukan salah '+id);
    if(paint!==undefined&&(!['kendaraan','bangunan'].includes(type)||typeof paint!=='string'||!/^#[0-9a-f]{6}$/i.test(paint)))
      throw new Error('Cat salah '+id);
    if(outfit!==undefined&&(type!=='tokoh'||kind(outfit)!=='pakaian'))throw new Error('Pakaian salah '+id);
    ids.set(id,{...item,yaw,at:at?.slice()});
  }
  const list=[...ids.values()];
  for(const obj of list.filter(o=>o.on!==undefined)){
    const base=ids.get(obj.on),key=obj.on+'/'+obj.slot;
    if(!base||!Object.hasOwn(slots,base.asset)||!Object.hasOwn(slots[base.asset],obj.slot)||occupied.has(key))
      throw new Error('Dudukan hilang atau terisi '+key);
    occupied.add(key);
    obj.at=[...slots[base.asset][obj.slot]];
  }
  return list.sort((a,b)=>Number(a.on!==undefined)-Number(b.on!==undefined));
}

// actor menerima data pemeran, mengembalikan rig dengan root yang bisa dipindah.
export function build(T,data,actor){
  const items=plan(data), root=new T.Group(), nodes=new Map(),rigs=new Map();
  for(const item of items){
    const {asset,id,on,at,yaw}=item;
    let node;
    if(kind(asset)==='tokoh'){
      const rig=actor(item);
      rigs.set(id,rig);
      node=rig.root;
    }else node=models(T,asset,item.paint);
    node.name=id;
    node.position.fromArray(at);
    node.rotation.z=yaw;
    (nodes.get(on)??root).add(node);
    nodes.set(id,node);
  }
  return {root,nodes,rigs,items};
}

// Kotak besar dapat mencakup udara di bawah kanopi. Saring pasangan itu
// lagi menggunakan kotak masing-masing mesh di ruang set, termasuk anak lepas.
export function auditSet(T,{items,root,nodes},overlaps,tolerance=.0001){
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(),owners=new Set(nodes.values()),parts=new Map();
  const boxes=items.map(({id})=>{
    const all=new T.Box3(),pieces=[];
    function visit(node){
      if(!node.visible)return;
      if(node.geometry){
        if(node.isSkinnedMesh||node.isInstancedMesh)throw new Error('Perlu proksi '+id);
        if(!node.geometry.boundingBox)node.geometry.computeBoundingBox();
        const piece=node.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(node.matrixWorld));
        all.union(piece);
        pieces.push(piece);
      }
      for(const c of node.children)if(!owners.has(c))visit(c);
    }
    visit(nodes.get(id));
    if(all.isEmpty())throw new Error('Aset kosong '+id);
    parts.set(id,pieces);
    return {id,center:all.getCenter(new T.Vector3()).toArray(),size:all.getSize(new T.Vector3()).toArray()};
  });
  const issues=[];
  for(const {a,b} of overlaps(boxes,tolerance)){
    let depth=0;
    for(const p of parts.get(a))for(const q of parts.get(b)){
      if(!p.intersectsBox(q))continue;
      const d=p.clone().intersect(q).getSize(new T.Vector3());
      depth=Math.max(depth,Math.min(d.x,d.y,d.z));
    }
    if(depth>tolerance)issues.push({a,b,depth});
  }
  return {boxes,issues};
}
