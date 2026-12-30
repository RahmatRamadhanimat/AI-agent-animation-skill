// Proyeksikan sudut kotak lokal setiap mesh setelah kamera dan rig diperbarui.
export function project(T,camera,object){
  if(!object)return null;
  for(let p=object;p;p=p.parent)if(!p.visible)return null;
  object.updateWorldMatrix(true,true);
  const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const point=new T.Vector4(),matrix=new T.Matrix4();
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,clipped=false;
  object.traverseVisible(mesh=>{
    const g=mesh.geometry;
    if(!g)return;
    if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.isSprite)
      throw new Error('Sediakan mesh batas untuk '+mesh.name);
    if(!g.boundingBox)g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    matrix.multiplyMatrices(vp,mesh.matrixWorld);
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      point.set(x,y,z,1).applyMatrix4(matrix);
      if(!(point.w>0)||Math.abs(point.z)>=point.w){clipped=true;continue;}
      const u=.5+.5*point.x/point.w, v=.5-.5*point.y/point.w;
      left=Math.min(left,u);top=Math.min(top,v);right=Math.max(right,u);bottom=Math.max(bottom,v);
    }
  });
  if(clipped||!(left<right&&top<bottom))return null;
  return [left,top,right,bottom];
}

export function caption(el){
  if(!el.textContent.trim()||!el.getClientRects().length)return null;
  const style=getComputedStyle(el);
  if(style.visibility==='hidden'||Number(style.opacity)===0)return null;
  const range=document.createRange();
  range.selectNodeContents(el);
  const r=range.getBoundingClientRect();
  if(!r.width||!r.height)return null;
  const pad=(parseFloat(style.webkitTextStrokeWidth)||0)/2+1;
  const shadow=innerWidth*.0045;
  return [(r.left-pad)/innerWidth,(r.top-pad)/innerHeight,
          (r.right+pad)/innerWidth,(r.bottom+pad+shadow)/innerHeight];
}
