// Modul mandiri. Unit tubuh relatif terhadap bang-block-v1, posisi lokal Z ke atas.
export const rigLabels=Object.freeze({
  klasik:'Klasik',otomatis:'Ikuti gaya visual',atlet:'Atlet',voxel:'Voxel',
  mungil:'Mungil',ramping:'Ramping'
});
const styles=Object.freeze({
  roblox:'klasik','low-poly':'atlet',minecraft:'voxel','cartoon-world':'mungil',flatink:'ramping'
});
export const factors=Object.freeze({
  head:'Kepala',width:'Lebar badan',torso:'Tinggi badan',arm:'Panjang lengan',
  leg:'Panjang kaki',swing:'Ayunan lengan'
});
const profiles={
  klasik:[1,1,1,1,1,1],
  atlet:[1,1.04,1,1.085,1.12,1.12],
  voxel:[1.23,.96,.94,1.08,1,.76],
  mungil:[1.35,.98,.975,1.09,.935,1.23],
  ramping:[1.09,.85,.97,1.15,1.17,1.07]
};
export function dimensionsFor(spec={},style='roblox'){
  if(!spec||typeof spec!=='object'||Array.isArray(spec)||
     Object.keys(spec).some(k=>k!=='profile'&&!Object.hasOwn(factors,k)))
    throw TypeError('Pengaturan rig tidak valid.');
  const id=spec.profile===undefined?'klasik':spec.profile;
  if(typeof id!=='string'||!Object.hasOwn(rigLabels,id))throw RangeError('Profil rig tidak dikenal.');
  if(typeof style!=='string'||!Object.hasOwn(styles,style))throw RangeError('Gaya rig tidak dikenal.');
  const profile=id==='otomatis'?styles[style]:id;
  const d={profile};
  for(const [i,key] of Object.keys(factors).entries()){
    const n=Object.hasOwn(spec,key)?spec[key]:profiles[profile][i];
    if(!Number.isFinite(n)||n<.75||n>1.4)throw RangeError(factors[key]+' harus 0,75 sampai 1,40.');
    d[key]=n;
  }
  d.thickness=d.profile==='ramping'?.73:d.profile==='atlet'?.88:d.profile==='mungil'?.92:d.profile==='voxel'?.93:1;
  d.shoulder=.25*d.width+.1*d.thickness;
  d.hip=.125*d.width;
  d.eye=.5*(d.leg+d.torso)+.13*d.head;
  d.classic=d.thickness===1&&Object.keys(factors).every(k=>d[k]===1);
  return Object.freeze(d);
}

const sides=['L','R'];
// Panjang kaki dan sudut baru mempertahankan langkah horizontal gerak asal.
export function footAt(d,angle){
  const ratio=Math.sin(angle)/d.leg;
  if(Math.abs(ratio)>1+1e-8)throw RangeError('Langkah terlalu jauh untuk kaki ini. Tambah jumlah langkah atau panjang kaki.');
  const a=Math.asin(Math.max(-1,Math.min(1,ratio)));
  return {angle:a,bottom:.5*d.leg*Math.cos(a)+.125*Math.abs(Math.sin(a))};
}

// Panggil sekali setelah pemasangan aksesori dan pemisahan siku/lutut.
// Skala dipasang pada mesh dan jarak sendi agar putaran siku tidak terdistorsi.
export function bindRig(rig,spec,style){
  const d=dimensionsFor(spec,style);
  if(!rig?.neck||!rig.hips||!rig.root||rig.motion)throw Error('Perlu rig baru dengan leher dan panggul.');
  const limbs=sides.flatMap(s=>[rig['leg_'+s],rig['arm_'+s]]);
  if(limbs.some(n=>!n||n.parent!==rig.hips))throw Error('Pivot lengan atau kaki tidak sesuai.');
  if(d.classic)return d;
  rig.neck.scale.setScalar(d.head);
  rig.neck.position.z=.5*d.torso+.004;
  for(const node of rig.hips.children){
    if(node===rig.neck||limbs.includes(node))continue;
    node.scale.set(d.width,1,d.torso);
    node.position.z*=d.torso;
  }
  for(const [i,node] of limbs.entries()){
    const arm=i%2===1,length=arm?d.arm:d.leg;
    node.traverse(n=>{
      if(n===node)return;
      n.position.z*=length;
      if(n.isMesh){
        n.scale.x*=arm?d.thickness:d.width;
        if(arm)n.scale.y*=d.thickness;
        n.scale.z*=length;
      }
    });
  }
  function align(){
    for(const side of sides){
      const sign=side==='L'?1:-1;
      rig['arm_'+side].position.set(sign*d.shoulder,0,.375*d.torso);
      rig['leg_'+side].position.x=sign*d.hip;
    }
  }
  align();
  rig.motion={dimensions:d,align,apply(state,seat){
    if(!seat)rig.hips.position.z+=.5*(d.leg-1);
    for(const side of sides){
      const sign=side==='L'?1:-1,foot=state[side],leg=rig['leg_'+side];
      const {angle,bottom}=seat?{angle:-Math.PI/2,bottom:.125}:footAt(d,foot.angle);
      const dz=bottom+(seat?seat/rig.scale:foot.lift)-rig.hips.position.z;
      leg.position.set(sign*d.hip,Math.sin(state.lean)*dz,Math.cos(state.lean)*dz);
      leg.rotation.x=angle-state.lean;
      if(!seat)rig['arm_'+side].rotation.x+=.91*(foot.angle-angle*d.swing);
    }
  }};
  return d;
}

// Transpor rotasi lokal untuk rig luar yang mempunyai sumbu lokal searah.
// Kedua sisi berada di pose acuan saat diikat. Jangan menyalin skala tulang.
export function poseBridge(source,target,mapping){
  if(!mapping||typeof mapping!=='object'||Array.isArray(mapping)||!Object.keys(mapping).length)
    throw TypeError('Pemetaan sendi kosong.');
  const used=new Set(),inputs=new Set();
  const links=Object.entries(mapping).map(([key,name])=>{
    if(!source||!target||typeof name!=='string'||!Object.hasOwn(source,key)||!Object.hasOwn(target,name))
      throw Error('Nama sendi tidak cocok.');
    const a=source[key]?.quaternion,b=target[name]?.quaternion;
    if(!a?.isQuaternion||!b?.isQuaternion||used.has(b)||inputs.has(a))
      throw Error('Sendi tidak valid atau ganda.');
    inputs.add(a);used.add(b);
    return {a,b,offset:b.clone().multiply(a.clone().invert())};
  });
  if([...used].some(b=>inputs.has(b)))throw Error('Pisahkan rig sumber dan tujuan.');
  return ()=>{for(const {a,b,offset} of links)b.copy(offset).multiply(a).normalize()};
}

// Untuk pratinjau berganti profil. Ambil salinan pose acuan sebelum pose pertama.
// Sesudah memilih profil, terapkan lagi pose dari waktu absolut.
export function rigSwitcher(rig){
  if(rig.motion)throw Error('Rekam rig sebelum pemasangan profil.');
  const rest=[];
  rig.hips.traverse(n=>rest.push([n,n.position.clone(),n.scale.clone()]));
  return (spec,style)=>{
    dimensionsFor(spec,style);
    for(const [node,pos,scale] of rest){
      node.position.copy(pos);node.scale.copy(scale);
    }
    delete rig.motion;
    return bindRig(rig,spec,style);
  };
}
