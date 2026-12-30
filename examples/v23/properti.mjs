import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

function block(parent,dims,at,c,r=.01){
  const mat=typeof c==='object'?c:new T.MeshStandardMaterial({color:c,roughness:.54});
  const m=new T.Mesh(new RoundedBoxGeometry(...dims,2,r),mat);
  m.position.set(...at);parent.add(m);m.castShadow=true;m.receiveShadow=true;
  return m;
}

// Bintik putih, garis kristal dan bidang biru pada enam sisi es.
function iceMap(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  const g=ctx.createLinearGradient(60,0,145,512);
  g.addColorStop(0,'#cafcff');g.addColorStop(.32,'#42eaff');
  g.addColorStop(.74,'#008ae6');g.addColorStop(1,'#91feff');
  ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
  ctx.lineJoin='round';ctx.strokeStyle='#f0ffff';ctx.lineWidth=13;
  ctx.strokeRect(16,16,480,480);
  ctx.strokeStyle='#d9ffffaa';ctx.lineWidth=4;ctx.strokeRect(35,35,442,442);
  const facet=(points,c)=>{
    ctx.fillStyle=c;ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fill();
  };
  facet([[0,0],[360,0],[68,310]],'#ffffff52');
  facet([[60,495],[365,310],[510,80],[486,480]],'#ffffff42');
  facet([[43,354],[83,168],[421,63],[312,145]],'#1f8cef49');
  facet([[80,512],[410,0],[474,0],[105,512]],'#ffffff48');
  facet([[176,512],[493,0],[503,0],[200,512]],'#ffffff5e');
  ctx.lineWidth=13;ctx.strokeStyle='#f5ffff';ctx.lineCap='round';
  ctx.save();ctx.translate(255,260);
  for(let k=0;k<6;k++){
    ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,112);
    ctx.moveTo(-33,85);ctx.lineTo(0,56);ctx.lineTo(33,85);ctx.stroke();
  }
  ctx.restore();
  for(let i=0;i<22;i++){
    const a=i*2.4,r=145+47*Math.sin(3*i)**2;
    ctx.beginPath();ctx.arc(256+r*Math.sin(a),256+r*Math.cos(a),3+(7*i%8),0,Math.PI*2);
    ctx.lineWidth=2;ctx.stroke();
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function cube(parent,sim){
  const ice=new T.Group();ice.name='es';parent.add(ice);
  const map=iceMap();
  const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:'#53eaff',roughness:.16,metalness:.19});
  const size=sim.body.size;
  block(ice,size,[0,0,0],mat,.055);
  const highlight=new T.MeshBasicMaterial({color:'#bcffff',toneMapped:false});
  for(const i of [-1,1])for(const j of [-1,1])
    block(ice,[.009,.009,.54],[i*.337,j*.337,0],highlight,.003);
  const streaks=new T.Group();parent.add(streaks);
  for(let i=0;i<24;i++){
    const a=i*2.4,h=.16+.52*Math.cos(i*8)**2;
    const m=block(streaks,[.014,.014,h],[.344*Math.sin(a),.344*Math.cos(a),.25+h/2],
      new T.MeshBasicMaterial({color:i%3?'#56faff':'#e0ffff',transparent:true,
        blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
    m.castShadow=false;
  }
  const frost=new T.Mesh(new T.RingGeometry(.18,.405,40),
    new T.MeshBasicMaterial({color:'#acfbff',transparent:true,depthWrite:false}));
  frost.position.set(0,0,sim.events[0].point[2]+.003);
  parent.add(frost);
  const update=(frame,flash)=>{
    const time=frame/sim.fps, since=time-sim.start/sim.fps;
    const size=T.MathUtils.smoothstep(since,-.57,0);
    ice.visible=size>0;
    ice.scale.setScalar(size);
    ice.position.set(...sim.samples[frame]);
    ice.rotation.z=-2.3*(1-size);
    mat.emissiveIntensity=.28+.61*flash+.07*Math.cos(time*5);
    streaks.visible=since>=0 && time<sim.events[0].at;
    streaks.position.copy(ice.position);
    streaks.rotation.z=since*3;
    for(const s of streaks.children)s.material.opacity=Math.min(1,Math.max(0,since*4.1));
    const age=time-sim.events[0].at;
    frost.visible=age>=0;
    frost.material.opacity=.66*Math.exp(-1.55*Math.max(0,age));
  };
  return {ice,update};
}

export function rider(root){
  const g=new T.Group();root.add(g);
  const red='#f25437',black='#232333',white='#ffedce';
  const wheels=[];
  for(const x of [-.41,.41]){
    const wheel=new T.Group();g.add(wheel);wheel.position.set(x,0,.205);
    const tire=new T.Mesh(new T.TorusGeometry(.155,.05,8,20),new T.MeshStandardMaterial({color:black}));
    tire.rotation.x=Math.PI/2;wheel.add(tire);
    for(let k=0;k<4;k++)block(wheel,[.27,.04,.026],[0,0,0],white).rotation.y=k*Math.PI/4;
    wheels.push(wheel);
  }
  block(g,[.82,.31,.26],[-.1,0,.38],red,.074);
  block(g,[.61,.32,.083],[-.162,0,.54],black,.04);
  block(g,[.15,.29,.53],[.40,0,.535],red,.04).rotation.y=-.28;
  block(g,[.24,.34,.16],[.35,0,.83],white,.05);
  block(g,[.35,.4,.39],[-.49,0,.74],'#feaf22',.04);
  block(g,[.31,.35,.42],[-.03,0,.77],'#12795b',.047);
  block(g,[.306,.32,.315],[.035,0,1.126],'#cb784b',.056);
  block(g,[.36,.42,.238],[.006,0,1.241],'#ffbb0c',.082);
  block(g,[.21,.35,.096],[.112,0,1.144],black,.022);
  for(const s of [-1,1]){
    block(g,[.147,.107,.51],[.127,.163*s,.43],black).rotation.y=-.18;
    block(g,[.392,.122,.155],[.15,.175*s,.858],'#128c66').rotation.y=.25;
  }
  return (t,y)=>{
    const x=-7+4.2*t;
    g.visible=x<8;g.position.set(x,y,.14);
    wheels.forEach(w=>w.rotation.y=x/.205);
  };
}
