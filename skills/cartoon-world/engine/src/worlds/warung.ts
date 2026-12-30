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
  for(let j=0;j<6;j++){
    const x=-3.8+j*.49;
    box(x,1.35,-.34,.34,.38,.37,j%2?"#ffc056":"#fff4dd");
    box(x,1.58,-.34,.36,.08,.39,"#90553d");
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
      cam.position.set(2.05-.2*t,1.52+.04*t,6.3-.13*t);
      cam.fov=37;cam.lookAt(-.6,1.49,0);cam.updateProjectionMatrix();
      hero.update(new T.Vector3(1.24+.22*spin,hop*.35,.6),cam,String(Math.round(t*25)),p=>{
        const coat="#fbad20",shoe="#18344d";
        for(const d of [-1,1]){
          p.line([[300+d*65,692],[302+d*108,917]],shoe,72);
          p.ell(290+d*106,933,68,30,"#e55734");
          p.line([[300+d*100,514],[300+d*210,695-340*hop]],coat,68);
        }
        p.poly([[177,442],[423,442],[438,734],[162,734]],coat);
        p.ell(300,305,194,175,"#ffe0ac");
        p.ell(300,165,197,94,shoe); p.ell(219,189,160,38,"#de4639");
        for(const d of [-1,1]) p.ell(252+d*71,307,18+10*hop,28+15*hop,shoe,0);
        p.ell(240,392,30,8+24*spin,shoe,0);
      },1.13);
      return {focus,cInf:.003};
    }};
}
