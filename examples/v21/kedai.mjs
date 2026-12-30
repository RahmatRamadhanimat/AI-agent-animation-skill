// Kedai sore. Semua tekstur dan benda dibuat secara lokal.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export function kedai(set) {
  const mats=new Map(), geos=new Map();
  function mesh(geo,c,x,y,z){
    if (!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));
    const m=new T.Mesh(geo,mats.get(c));
    m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; set.add(m);
    return m;
  }
  function box(x,y,z,w,d,h,c,r=0){
    const key=[w,d,h,r].join(',');
    if (!geos.has(key)) geos.set(key,r?new RoundedBoxGeometry(w,d,h,2,r):new T.BoxGeometry(w,d,h));
    return mesh(geos.get(key),c,x,y,z);
  }
  function pot(x,y,z,s){
    box(x,y,z+s*.38,s,s,.76*s,'#bf5434',s*.06);
    box(x,y,z+s*.76,s*1.09,s*1.09,.17*s,'#fa9356',s*.04);
    for(let i=0;i<8;i++){
      const a=i*2.4;
      const leaf=mesh(new T.SphereGeometry(1,8,5),['#32945a','#73ad42','#186942'][i%3],
        x+.33*s*Math.sin(a),y+.33*s*Math.cos(a),z+s*(1.08+.22*(i%3)));
      leaf.scale.set(s*.17,s*.125,s*.64);
      leaf.rotation.set(-Math.cos(a)*.72,Math.sin(a)*.72,0);
    }
  }
  const cream='#ffe7b6', trim='#492939', wood='#a94e33';
  for(let i=-7;i<8;i++) box(0,i*.46,-.05,12,.457,.1,['#df985a','#e7a667','#d8925e'][(i+9)%3],.008);
  box(0,2.5,1.65,12,.2,3.3,'#176565');
  for(let j=-1;j<=1;j+=2){
    box(j*4.38,0,1.65,.15,5,3.3,'#205058');
    for(let i=0;i<8;i++) box(j*4.28,i*.54-2,1.56,.1,.054,3.13,wood);
    for(let i=0;i<4;i++)box(j*4.17,1.06,.36+i*.6,.29,2.2,.065,'#fab465',.015);
    for(let i=0;i<13;i++)box(j*4.12,.14+(i%5)*.38,.58+Math.floor(i/5)*.6,.16,.23,.36,
      [cream,'#f1623b','#28af9b','#fba930'][i%4],.018);
    box(j*2.94,2.30,1.55,1.61,.15,2.12,trim,.03);
    const glass=box(j*2.94,2.19,1.55,1.45,.08,1.97,'#ffda95');
    glass.material.emissive.set('#ffae6d').multiplyScalar(.62);
    for (const x of [-.46,.12,.58]) box(j*2.94+x,2.12,1.55,.045,.08,1.97,wood);
    box(j*2.94,2.12,1.57,1.5,.08,.067,wood);
    pot(j*2.65,.94,0,.53);
    pot(j*2.21,1.3,0,.29);
    for(const z of [1.21,1.7]){
      box(j*1.23,2.12,z,.89,.42,.055,'#e78d4f',.018);
      for(let i=0;i<4;i++){
        const x=j*1.23+(i-1.5)*.21;
        box(x,2.07,z+.17,.148,.14,.284,[cream,'#e95339','#ffaa1f','#62b497'][i],.013);
        box(x,2.07,z+.32,.154,.145,.035,trim,.01);
        box(x,1.996,z+.18,.104,.004,.09,'#fff4db');
      }
    }
  }
  // Meja kasir dan gelas
  box(0,1.29,.43,3.77,.73,.86,'#4b2633',.03);
  for(let i=-14;i<=14;i++)
    box(i*.128,.91,.43,.118,.08,.79,i%2?wood:'#bd6540',.009);
  box(0,1.28,.874,3.95,.91,.115,'#ffc072',.034);
  for(let i=0;i<3;i++){
    box(-1.31+i*.186,1.12,1.027,.145,.146,.193,cream,.02);
    box(-1.31+i*.186,1.12,1.137,.162,.16,.04,trim,.008);
    box(-1.31+i*.186,1.12,1.033,.152,.152,.079,'#0c826f');
  }
  pot(1.57,1.2,.936,.23);
  box(1.04,1.22,1.029,.49,.36,.192,trim,.025);
  box(1.04,1.18,1.21,.461,.089,.26,'#172c3a',.025).rotation.x=-.22;
  box(1.04,1.129,1.21,.369,.01,.168,'#7be6bc').rotation.x=-.22;
  // Papan nama dicetak ke kanvas agar tak perlu font eksternal.
  box(0,2.22,1.71,1.39,.153,1.035,cream,.05);
  const cv=document.createElement('canvas'); cv.width=768; cv.height=544;
  const ctx=cv.getContext('2d');
  ctx.fillStyle='#132f3b';ctx.fillRect(0,0,768,544);
  ctx.textAlign='center';ctx.fillStyle='#ffc363';ctx.font='bold 59px sans-serif';
  ctx.fillText('•   K E D A I   •',384,146);
  ctx.fillStyle='#fff2cb';ctx.font='900 194px sans-serif';ctx.fillText('SORE',384,345);
  ctx.fillStyle='#6bedc4';ctx.font='bold 47px sans-serif';ctx.fillText('KOPI   /   ROTI',384,450);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(1.3,.929),new T.MeshBasicMaterial({map}));
  board.position.set(0,2.14,1.71);board.rotation.x=Math.PI/2;set.add(board);
  for(let i=-10;i<=10;i++){
    const c=i%2 ? '#e84327' : cream;
    box(i*.435,1.78,2.57,.433,1.45,.12,c,.017).rotation.x=.19;
    box(i*.435,1.094,2.34,.433,.084,.244,c,.038);
  }
  for(const x of [-1.71,1.71]) {
    box(x,.77,2.51,.021,.021,.71,trim);
    const shade=mesh(new T.CylinderGeometry(.09,.257,.18,20),'#f2a335',x,.77,2.11);
    shade.rotation.x=Math.PI/2;
    const bulb=mesh(new T.SphereGeometry(.092,14,12),'#fff7d4',x,.77,2.01);
    bulb.material.emissive.set('#ffda8c').multiplyScalar(2.5);
  }
}
