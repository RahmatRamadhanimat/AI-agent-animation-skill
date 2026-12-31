// Adegan prosedural, seluruh geometri, warna dan gerak berasal dari waktu lokal.
import * as T from "three";
import {HeroRig, World, makeSky, smooth} from "../kit/worldsKit";

export function warung(): World {
  const root = new T.Group();
  const box = (x:number, y:number, z:number, w:number, h:number, d:number, color:string) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:0.78}));
    mesh.position.set(x,y,z);
    root.add(mesh);
    return mesh;
  };
  root.add(makeSky({bot:"#ffdeac",mid:"#84cdf1",top:"#184b80"}));
  root.add(new T.HemisphereLight(0xfff5db,0x877493,1.85));
  const key=new T.DirectionalLight(0xffdb99,2.15);
  key.position.set(-3,6,4);
  root.add(key);
  box(0,-.11,-3,40,.2,35,"#dec4a0");
  box(0,0,-3.7,40,.02,3.4,"#4c6373");
  for (let i=-6;i<=6;i++) {
    box(i*2,.02,-3.7,1,.01,.08,"#fcdfaa");
    const h=3+(i*i%5)*.8, x=i*3.15;
    box(x,h/2,-8,3,h,4,["#a9ced0","#e58764","#eec887"][Math.abs(i)%3]);
    box(x,h+.08,-8,3.14,.16,4.15,"#524854");
    for(let j=0;j<3;j++)for(let y=1;y<h-.35;y+=1.55){
      box(x-1+j,y,-5.97,.63,1,.08,"#214459");
      box(x-1+j,y+.14,-5.915,.48,.57,.04,"#81b3be");
    }
  }
  // Bidang belakang, kolom, meja, etalase dan kanopi warung.
  box(-2,1.48,-1.65,4.6,2.96,.22,"#287478");
  for (const x of [-4.12,.11]) box(x,1.45,-.38,.13,2.9,.14,"#683a2e");
  box(-2,.52,-.38,4.54,1.04,.86,"#d86b42");
  box(-2,1.1,-.38,4.68,.12,1,"#703b31");
  box(-2,2.9,-.95,4.8,.12,2.1,"#753331");
  for(let j=0;j<12;j++){
    const color=j%2?"#ffe6a5":"#d6432b";
    box(-4.2+j*.4,2.88,-.05,.4,.15,1.4,color).rotation.x=.18;
    box(-4.2+j*.4,2.66,.61,.4,.32,.09,color);
  }
  // Huruf dilukis ke tekstur lokal. Buah dan rak mengikuti perspektif kamera.
  function sign(text:string,x:number,y:number,z:number,w:number,h:number) {
    const canvas = document.createElement("canvas");
    canvas.width=1024; canvas.height=224;
    const g=canvas.getContext("2d")!;
    g.fillStyle="#8e2721"; g.fillRect(0,0,1024,224);
    g.strokeStyle="#ffc668"; g.lineWidth=9; g.strokeRect(16,16,992,192);
    g.fillStyle="#fff4ce"; g.font="900 144px sans-serif"; g.textAlign="center";
    g.fillText(text,512,161,920);
    const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace;
    const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    board.position.set(x,y,z); root.add(board);
  }
  sign("KEDAI BUAH",-2.26,.54,.153,2.62,.58);
  for(let i=0;i<12;i++) box(-4.06+i*.375,.53,.065,.345,.93,.045,i%2?"#e49543":"#e9a44e");
  for(const y of [.14,.94]) box(-2,y,.12,4.52,.09,.1,"#85452f");
  function oval(x:number,y:number,z:number,rx:number,ry:number,rz:number,color:string){
    const obj=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color}));
    obj.scale.set(rx,ry,rz); obj.position.set(x,y,z); root.add(obj); return obj;
  }
  for(let j=0;j<3;j++){
    const x=-3.53+j*.98;
    box(x,1.22,-.29,.92,.12,.62,"#90452c");
    for(const side of [-1,1])box(x,1.29,-.29+side*.31,.95,.15,.06,"#ffbd64");
    for(let n=0;n<3;n++)for(let i=0;i<3-n;i++){
      const u=x+(i-1+n*.5)*.272, v=1.39+n*.216;
      oval(u,v,-.225,.146,.144,.15,["#a3c949","#ff8417","#ee3934"][j]);
      if(n===2) oval(u+.052,v+.15,-.225,.095,.033,.04,"#418454").rotation.z=.48;
    }
  }
  for(const x of [-4.24,.15,3.65]){
    const z=x===.15?.6:.09;
    box(x,.23,z,.48,.46,.49,"#aa4226"); box(x,.46,z,.55,.12,.54,"#ee8350");
    for(let i=-3;i<=3;i++)oval(x+.08*i,.73+.13*Math.cos(i),z+.08*Math.sin(i),.105,.42,.1,
      i%2?"#198677":"#72ad52").rotation.z=-i*.33;
  }
  // Umbul-umbul dan pohon di seberang jalan.
  for(let i=0;i<16;i++){
    const x=i*.65-4.6, y=3.27+.036*(x-1)**2;
    box(x,y,-2,.67,.027,.03,"#533d3a").rotation.z=.072*(x-1);
    const flag=new T.Mesh(new T.ConeGeometry(.26,.45,3),new T.MeshStandardMaterial({
      color:["#e14133","#f5b135","#187e78","#fff5cd"][i%4]}));
    flag.rotation.z=Math.PI; flag.position.set(x,y-.22,-2); root.add(flag);
  }
  for(const x of [-6,-3,2.6,5]){
    box(x,1,-5,.22,2,.22,"#703d31");
    for(let i=-1;i<2;i++)oval(x+i*.64,2.45-.5*Math.abs(i),-5,.84,1,.78,i?"#3d916b":"#95b54f");
  }
  const hero=new HeroRig(root);
  const fan=new T.Group();root.add(fan);fan.position.set(-.45,1.96,.1);
  box(-.45,1.5,0,.07,.7,.1,"#233f50");
  for(let i=0;i<4;i++){
    const blade=box(0,.29,0,.23,.52,.06,"#8ffff2");
    const pivot=new T.Group();pivot.add(blade);fan.add(pivot);
    pivot.rotation.z=i*Math.PI*.5;
  }
  box(-.45,1.96,.19,.23,.23,.16,"#175260");
  const focus=new T.Vector3(.5,1.27,.52);
  return { root, fog:new T.Fog("#ffe2c2",10,30), bloom:{intensity:.15,threshold:1.6}, exposure:1,
    update(t,cam) {
      const spin=smooth((t-1)/1.5), hop=Math.max(0,1-((t-2.6)/.38)**2);
      fan.rotation.z=-(.2*t+spin*12*(t-1));
      cam.position.set(2.05-.2*t,1.52+.04*t,6.65-.105*t);
      cam.fov=40;cam.lookAt(-.81,1.52,0);cam.updateProjectionMatrix();
      hero.update(new T.Vector3(1.24+.22*spin,hop*.35-.046,.6),cam,String(Math.round(t*25)),p=>{
        const coat="#fbad20",shoe="#18344d";
        for(const d of [-1,1]){
          p.line([[300+d*65,692],[302+d*108,917]],shoe,72);
          p.ell(290+d*106,933,68,30,"#e55734");
          p.line([[300+d*100,514],[300+d*210,695-340*hop]],coat,68);
        }
        p.poly([[177,442],[423,442],[438,734],[162,734]],coat);
        p.line([[190,601],[413,601]],"#fff2c8",48);
        p.ell(300,305,194,175,"#ffe0ac");
        p.ell(300,165,197,94,shoe); p.ell(219,189,160,38,"#de4639");
        for(const d of [-1,1]) p.ell(252+d*71,307,18+10*hop,28+15*hop,shoe,0);
        for(const d of [-1,1]) {
          p.ell(256+d*115,367,27,13,"#fc9b77",0);
          p.ell(245+d*71,299,6,7,"#fffaf2",0);
        }
        p.ell(240,392,30,8+24*spin,shoe,0);
      },1.13);
      hero.blob.position.y=.016;
      hero.blob.scale.setScalar(1-.28*hop);
      return {focus,cInf:.003};
    }};
}
