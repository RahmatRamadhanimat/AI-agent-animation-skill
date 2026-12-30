// Bentuk orisinal untuk gang Indonesia. Setiap instans memiliki material sendiri.
const ink='#162d3a', cream='#ffe9bd', wood='#a85834', teal='#087770',
  red='#df422c', gold='#ffb432', blue='#488799', glass='#285166', white='#fff9e6';
export function models(T,id,paint){
  const root=new T.Group(),colors=new Map();
  const unit=new T.BoxGeometry(1,1,1);
  function mesh(geo,c,x,y,z){
    if(!colors.has(c))colors.set(c,new T.MeshStandardMaterial({color:c,roughness:c===glass?.26:.74}));
    const node=new T.Mesh(geo,colors.get(c));
    node.position.set(x,y,z);
    node.castShadow=node.receiveShadow=true;
    root.add(node);
    return node;
  }
  function b(c,x,y,z,w,d,h){
    const node=mesh(unit,c,x,y,z);
    node.scale.set(w,d,h);
    return node;
  }
  function cyl(c,x,y,z,r,h,ax='z',n=16){
    const node=mesh(new T.CylinderGeometry(r,r,h,n),c,x,y,z);
    if(ax==='z')node.rotation.x=Math.PI/2;
    if(ax==='x')node.rotation.z=Math.PI/2;
    return node;
  }
  function sign(text,x,y,z,w,h,bg,fg=white){
    const face=b(bg,x,y,z,w,.055,h);
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');
    canvas.height=160;
    canvas.width=Math.round(160*w/h);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,160);
    ctx.font='900 108px sans-serif';ctx.textAlign='center';ctx.fillStyle=fg;
    ctx.fillText(text,canvas.width/2,118,canvas.width*.91);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    label.rotation.x=Math.PI/2;
    label.position.set(x,y-.029,z);
    root.add(label);
    return face;
  }
  const sides=[-1,1];
  function stock(x,y,z,n){
    for(let i=0;i<n;i++){
      const a=x+i*.18,h=.19+.026*(i%3);
      b([red,teal,gold,blue,'#c34f71'][i%5],a,y,z+h/2,.145,.15,h);
      b(cream,a,y-.077,z+h*.57,.105,.007,.064);
      b(white,a,y,z+h,.106,.12,.02);
    }
  }
  function plant(x,y,z){
    cyl('#c55a38',x,y,z+.15,.2,.3,'z',8);
    cyl(cream,x,y,z+.25,.216,.07,'z',8);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      const leaf=b(i%2?'#449253':'#80ad3b',x+.116*Math.cos(a),y+.116*Math.sin(a),z+.46+.04*(i%3),.106,.105,.44);
      leaf.rotation.set(0,.52,a,'ZYX');
    }
  }
  function roof(c){
    b(c,0,1.05,2.91,4.68,2.56,.16);
    b(ink,0,1.05,2.8,4.62,2.5,.075);
    for(let i=-11;i<=11;i++)b(c,i*.2,1.05,3.012,.074,2.57,.06);
  }
  function wheels(x,y,z,r,ax){
    cyl('#202632',x,y,z,r,.155,ax,20);
    cyl(cream,x,y,z,r*.62,.16,ax);
    cyl(ink,x,y,z,r*.43,.17,ax);
    cyl(gold,x,y,z,r*.2,.18,ax);
  }
  switch(id){
    case 'warung': {
      const c=paint??teal;
      b(cream,0,1,.06,4.32,2.25,.12);
      b('#eb9e52',0,2.06,1.45,4.32,.12,2.75);
      for(const s of sides){
        b(c,s*2.08,1,1.45,.16,2.1,2.75);
        b(wood,s*2.05,-.09,1.43,.16,.15,2.82);
      }
      roof(red);
      for(let i=0;i<4;i++){
        const z=.64+i*.46;
        b(wood,0,1.69,z,3.98,.57,.06);
        stock(-1.8,1.57,z+.03,21);
      }
      b(c,0,.08,.49,4,.49,.8);
      b(wood,0,.06,.93,4.12,.58,.08);
      for(let i=-10;i<=10;i++)b('#ffcf83',i*.18,-.172,.51,.024,.02,.62);
      sign('BUKA',0,-.21,.51,.96,.36,red);
      sign('WARUNG   SARI',0,-.22,2.51,4.37,.54,c);
      for(let i=-7;i<=7;i++){
        const stripe=i%2?cream:gold;
        b(stripe,.30*i,-.48,2.205,.3,.78,.084).rotation.x=.2;
        b(stripe,.30*i,-.854,2.045,.3,.055,.18);
      }
      stock(-1.71,.04,.97,6);
      break;
    }
    case 'kos':{
      const c=paint??'#efab55';
      b(c,0,1.3,1.44,4.3,1.7,2.78);
      b(cream,0,.97,.095,4.43,2.42,.19);
      b(teal,0,.425,.346,4.3,.069,.32);
      roof('#a83c2c');
      b(wood,-1.09,.33,1.22,1.12,.2,2.06);
      b(teal,-1.09,.208,1.18,.95,.06,1.96);
      sign('07',-1.09,.155,1.75,.48,.29,ink);
      cyl(gold,-.78,.133,1.12,.062,.115,'y');
      sign('KOS  MELATI',0,.29,2.51,2.21,.4,cream,teal);
      b(wood,.93,.366,1.45,1.7,.18,1.38);
      b(glass,.93,.253,1.45,1.57,.07,1.22);
      for(let i=-1;i<=1;i++)b(cream,.93+.39*i,.18,1.45,.053,.067,1.23);
      b(cream,.93,.18,1.77,1.59,.073,.05);
      b(wood,.93,.147,.76,1.91,.38,.085);
      plant(-1.86,.05,.19);
      break;
    }
    case 'angkot':{
      const c=paint??'#089d86';
      for(const s of sides){
        for(const a of sides)wheels(.786*s,1.16*a,.32,.32,'x');
        b(c,.759*s,0,.92,.09,3.55,.35);
        b(cream,.76*s,0,.862,.105,3.56,.096);
        for(const y of [-1.71,-.68,.41,1.69])b(c,s*.748,y,1.396,.105,.082,.71);
        b(ink,s*.978,-1.51,1.32,.13,.14,.22);
        b(ink,s*.87,-1.5,1.3,.22,.055,.035);
        b(cream,s*.535,-1.806,.763,.365,.073,.185);
        b(gold,s*.642,-1.852,.76,.092,.026,.158);
        b(red,s*.56,1.79,.74,.19,.065,.23);
      }
      b(c,0,0,.75,1.49,3.57,.74);
      b(glass,0,0,1.398,1.48,3.421,.62);
      b(c,0,0,1.735,1.62,3.56,.115);
      b(cream,0,0,1.81,1.54,3.38,.06);
      b(ink,0,-1.8,.452,1.61,.15,.137);
      b(ink,0,-1.807,.72,.599,.097,.195);
      sign('08   •   PASAR',0,-1.742,1.551,1.12,.204,cream,ink);
      sign('B  2781  KS',0,-1.891,.46,.533,.119,gold,ink);
      break;
    }
    case 'skuter':{
      const c=paint??red;
      for(const y of [-.615,.615])wheels(0,y,.247,.247,'x');
      b(ink,0,.02,.31,.281,1.32,.102);
      b(c,0,.394,.549,.51,.88,.269);
      b(ink,0,.37,.725,.473,.816,.117);
      b(cream,0,.434,.625,.515,.613,.048);
      b(c,0,-.434,.595,.45,.171,.64).rotation.x=-.17;
      b(c,0,-.61,.534,.282,.399,.088);
      cyl(ink,0,-.509,.951,.049,.22);
      b(ink,0,-.502,1.02,.802,.082,.077);
      cyl(c,0,-.53,1.024,.158,.21,'y');
      cyl(white,0,-.646,1.024,.124,.04,'y');
      b(red,0,.847,.56,.219,.04,.1);
      for(const s of sides){
        cyl(ink,s*.285,-.51,1.146,.014,.24);
        cyl(glass,s*.285,-.51,1.273,.075,.044,'y');
        cyl(ink,s*.155,-.502,.276,.024,.555).rotation.x=-.316;
      }
      break;
    }
    case 'rak':
      for(const s of sides)b(teal,s*.55,0,.68,.06,.42,1.36);
      for(let i=0;i<4;i++){
        b(wood,0,0,.13+.4*i,1.052,.41,.06);
        if(i<3)stock(-.365,0,.16+i*.4,5);
      }
      break;
    case 'meja':
    case 'dingklik':
    case 'bangku':{
      const table=id==='meja', w=id==='dingklik'?.42:1.38, d=table?.71:.41, h=table?.78:.435;
      for(const s of sides)for(const a of sides)b(teal,s*(w/2-.073),a*(d/2-.079),(h-.08)/2,.078,.078,h-.08);
      for(let i=-1;i<=1;i++)b(i?'#cf7c40':'#de9145',0,i*d/3,h-.04,w,d/3-.004,.08);
      if(id==='bangku'){
        for(const s of sides)b(teal,.608*s,.159,.653,.07,.066,.436);
        for(const z of [.621,.799])b(wood,0,.094,z,w,.066,.126);
      }
      break;
    }
    case 'pot':plant(0,0,0);break;
    case 'pohon':
      cyl(wood,0,0,1.085,.158,2.17,'z',7);
      for(const s of sides){
        cyl(wood,s*.283,0,1.57,.089,.99,'z',7).rotation.y=.65*s;
        b(s>0?'#80aa43':'#388254',s*.61,0,2.34,.976,1.26,1.08).rotation.z=.23*s;
      }
      b('#589941',0,.17,2.93,1.36,1.24,.95).rotation.z=.21;
      b('#95b635',-.12,-.56,2.74,.775,.64,.68);
      break;
    case 'lampu':
      cyl(ink,0,0,1.733,.054,3.466);
      cyl(teal,0,0,.312,.112,.624);
      for(const z of [.61,3.26])cyl(gold,0,0,z,.084,.07);
      b(ink,0,-.383,3.44,.088,.844,.087);
      b(teal,0,-.74,3.368,.349,.546,.111);
      b('#fff3a1',0,-.74,3.28,.293,.482,.065).material.emissive.set('#ffbf52');
      break;
    case 'jalan':
      b('#495565',0,0,-.076,12,4,.152);
      for(const x of [-5,-3,-1,1,3,5]){
        const line=b(cream,x,0,.00002,1.02,.082,.00004);
        Object.assign(line.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
      }
      for(const s of sides)for(let i=0;i<24;i++)
        b(i%2?ink:white,-5.75+i*.5,s*1.915,.046,.5,.17,.092);
      break;
    case 'kopi':
      cyl(cream,0,0,.085,.078,.17);
      cyl('#462317',0,0,.171,.069,.003);
      cyl(teal,0,0,.069,.079,.052);
      for(const z of [.051,.136])b(cream,.094,0,z,.055,.028,.02);
      b(cream,.122,0,.095,.021,.028,.102);
      break;
    case 'kerupuk':
      cyl('#ffd488',0,0,.164,.141,.306);
      for(let i=0;i<18;i++){
        const a=2.4*i;
        cyl(i%2?cream:'#fff4af',.102*Math.cos(a),.102*Math.sin(a),.057+.043*(i%6),.046,.037,'z',8);
      }
      cyl(red,0,0,.338,.154,.046);
      cyl(red,0,0,.369,.046,.044);
      cyl(blue,0,0,.009,.149,.018);
      sign('KRIUK',0,-.143,.171,.215,.067,red);
      break;
    case 'termos':
      cyl(red,0,0,.203,.119,.406);
      cyl(ink,0,0,.031,.126,.062);
      cyl(cream,0,0,.405,.122,.084);
      cyl(red,0,0,.472,.085,.051);
      for(const z of [.123,.36])b(cream,.148,0,z,.082,.043,.034);
      b(cream,.182,0,.242,.033,.049,.263);
      break;
    default:throw new Error('Model belum ada '+id);
  }
  return root;
}
