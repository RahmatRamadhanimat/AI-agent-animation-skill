// Adaptor opsional rig bang-block-v1. Pertahankan UV dan material aslinya.
// Panjang lokal lengan dari bahu 0.375, kaki dari panggul 0.5.
export function articulate(T,rig){
  const links=[];
  for(const name of ['leg_L','leg_R','arm_L','arm_R']){
    const base=rig[name],mesh=base.children.find(c=>c.isMesh);
    if(!mesh||base.userData.articulated)throw new Error('Pivot tidak cocok atau sudah dibagi '+name);
    const leg=name.startsWith('leg'),d=leg?.205:.1875;
    const joint=new T.Group(),shoe=new T.Group();
    base.add(joint);joint.position.z=-d;
    if(leg){joint.add(shoe);shoe.position.z=-d}
    function slice(parent,bottom,top,offset){
      const geo=mesh.geometry.clone(),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,bottom+(top-bottom)*uv.getY(i));
      const part=new T.Mesh(geo,mesh.material);
      part.scale.z=top-bottom;
      part.position.z=offset;
      part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;
      parent.add(part);
      return part;
    }
    const pieces=[slice(base,leg?.59:.375,1,leg?-d/2:(.125-d)/2),
      slice(joint,leg?.18:0,leg?.59:.375,-d/2)];
    if(leg)pieces.push(slice(shoe,0,.18,-.045));
    base.userData.articulated=true;
    base.remove(mesh);
    const idx=rig.ch.meshes.indexOf(mesh);
    if(idx>=0)rig.ch.meshes.splice(idx,1,...pieces);
    links.push({name,base,joint,shoe,pieces});
  }
  // Sumbu X lokal menuju kiri. Sudut IK positif menuju -Y.
  function apply(state,lane=0){
    const {hip,tilt,legs,arms}=state;
    rig.root.position.set(hip[0],lane,0);
    rig.root.rotation.set(0,0,Math.PI/2);
    rig.hips.position.set(0,0,hip[1]/rig.scale);
    rig.hips.rotation.set(-tilt,0,0);
    for(const [i,l] of links.entries()){
      const {upper,lower}=i<2?legs[i]:arms[i-2];
      l.base.position.set((i%2?-1:1)*(i<2?.125:.35),0,i<2?0:.375);
      l.base.rotation.set(-upper+tilt,0,0);
      l.joint.rotation.x=upper-lower;
      l.shoe.rotation.x=lower-(state.freeFeet?lower:0);
    }
    rig.motion?.align();
  }
  return {links,apply};
}
