// Satu peta variasi per tokoh. Tanpa dependensi editor maupun DOM.
export const choices=Object.freeze({
  eyes:{binar:'Binar',pixel:'Piksel',tajam:'Tajam'},
  hair:{ikal:'Ikal',jambul:'Jambul',kembar:'Cepol kembar'},
  shirt:{tim:'Jaket tim',rompi:'Rompi lapangan',pelaut:'Kerah pelaut',kaus:'Kaus garis'},
  extra:{audio:'Headphone',pita:'Pita',goggles:'Gogel'},
  build:{klasik:'Klasik',otomatis:'Ikuti gaya',atlet:'Atlet',mungil:'Mungil',voxel:'Voxel',ramping:'Ramping'}
});
for(const field of Object.values(choices))Object.freeze(field);
const design=(title,eyes,hair,shirt,extra,primary,accent)=>Object.freeze({
  title,values:Object.freeze({eyes,hair,shirt,extra,primary,accent})
});
export const collection=Object.freeze({
  roblox:[
    design('Kapten lapangan','tajam','jambul','tim','audio','#19385e','#ffb42e'),
    design('Klub musik','binar','kembar','kaus','pita','#9f386a','#ffd3a1')],
  'low-poly':[
    design('Penjelajah','tajam','ikal','rompi','goggles','#206457','#ffae31'),
    design('Penerbang','binar','jambul','tim','audio','#8e3c30','#f6d386')],
  minecraft:[
    design('Perakit','pixel','jambul','rompi','goggles','#28336a','#3aeecb'),
    design('Penjaga kebun','pixel','kembar','kaus','pita','#33854d','#ffe359')],
  'cartoon-world':[
    design('Anak pantai','binar','ikal','pelaut','audio','#316fb6','#ff7055'),
    design('Kembang gula','binar','kembar','tim','pita','#ce416b','#ffd567')],
  flatink:[
    design('Anak skena','tajam','jambul','kaus','audio','#29213d','#ece1ac'),
    design('Klub layar','binar','kembar','pelaut','pita','#ad2b32','#ffda74')]
});
for(const row of Object.values(collection))Object.freeze(row);
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&
  [Object.prototype,null].includes(Object.getPrototypeOf(x));
function validStyle(id){
  if(typeof id!=='string'||!Object.hasOwn(collection,id))throw Error('Gaya variasi tidak dikenal.');
}
export function validateWardrobe(data){
  if(data===undefined)return;
  if(!plain(data))throw Error('Variasi tokoh harus berupa objek.');
  for(const [id,options] of Object.entries(data)){
    validStyle(id);
    if(!plain(options))throw Error('Isi variasi tidak valid.');
    for(const [key,value] of Object.entries(options)){
      const ok=typeof value==='string'&&(['primary','accent'].includes(key)?
        /^#[a-f0-9]{6}$/i.test(value):Object.hasOwn(choices,key)&&Object.hasOwn(choices[key],value));
      if(!ok)throw Error('Pilihan variasi tidak valid untuk '+id+'.');
    }
  }
}
export function presets(index){
  if(index!==0&&index!==1)throw RangeError('Pilih paket 0 atau 1.');
  return Object.fromEntries(Object.entries(collection).map(([id,row])=>[id,{...row[index].values}]));
}
export function lookFor(person,style='roblox'){
  validStyle(style);
  validateWardrobe(person.wardrobe);
  const look=person.wardrobe?.[style];
  const actor=person.actor;
  if(!look)return {actor,spec:person.rigSpec,look:null};
  let hair=actor.hair;
  if(look.hair){
    const cut={
      ikal:['curly','none','none'],jambul:['quiff','side','none'],kembar:['bun','curtain','pigtails']
    }[look.hair];
    hair={...hair,top:cut[0],fringe:cut[1],tie:cut[2]};
  }
  const outfit=look.primary?{...actor.outfit,top:look.primary}:actor.outfit;
  return {actor:{...actor,hair,outfit},spec:look.build?{profile:look.build}:person.rigSpec,
    look:{...look,accent:look.accent??'#ffbf42'}};
}
