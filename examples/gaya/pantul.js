// Adegan orisinal untuk mesin zach-d-films. Semua waktu dalam detik.
import * as THREE from 'three';
import { makeHuman } from './human.js';
import { rippleOverlay } from './props.js';
import { V, cam, place, smooth, range, kf } from './anim.js';
import spec from './galeri.js';

export const DURATION = spec.seconds;
export const CAPTIONS = spec.captions;
export const FADES = [];

function basket() {
  // Tekstur kulit dan alur bola dibangun dari koordinat pada bola satuan.
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(c.width, c.height);
  for (let j = 0; j < c.height; j++) {
    const v = Math.PI * j / c.height;
    for (let i = 0; i < c.width; i++) {
      const u = 2 * Math.PI * i / c.width;
      const x = Math.cos(u) * Math.sin(v), y = Math.cos(v), z = Math.sin(u) * Math.sin(v);
      const seam = Math.min(Math.abs(x), Math.abs(y), Math.abs(Math.abs(z) - .46 - .34*x*x));
      const grain = Math.sin(x*164) * Math.cos(y*150) * Math.sin(z*174);
      const k = .96 + grain*.18;
      img.data.set(seam < .023 ? [27,15,16,255] : [244*k,96*k,19*k,255], (j*c.width+i)*4);
    }
  }
  ctx.putImageData(img,0,0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.12,64,48),
    new THREE.MeshStandardMaterial({map,roughness:.72,bumpMap:map,bumpScale:.001}));
  ball.castShadow = ball.receiveShadow = true;
  const group = new THREE.Group();
  group.add(ball);
  return group;
}

function build({makeStage}) {
  const scene = makeStage({shadowSize:2.1});
  const knight = makeHuman('plate');
  const ball = basket(), camera = cam(43);
  scene.add(knight.root,ball);
  const plate = knight.armor.plate;
  const pulse = rippleOverlay(plate).material.uniforms;
  const ray = new THREE.Raycaster(V(0,1.36,2),V(0,0,-1));
  return {scene,camera,update(t) {
    const hit = 1.55, a = t-hit;
    const recoil = kf(a, [[0,0],[.42,1],[1.3,.38],[2.3,0]]);
    const gasp = kf(a,[[-.3,0],[.26,1],[1.5,.83],[2.3,.27]]);
    const look = kf(a,[[-1.55,0],[-.1,.36],[.65,.42],[1.75,-.05],[2.4,.14]]);
    knight.setPose({
      spine:[-.1*recoil,0,0],chest:[-.11*recoil,0,0],
      neck:[.4*look,0,0],head:[.6*look,.06*Math.sin(t*3),-.05*gasp],
      lSh:[-.08,0,.16+.34*gasp], rSh:[-.1,0,-.17-.34*gasp],
      lEl:[-.29-.55*gasp,0,0], rEl:[-.28-.75*gasp,0,0],
      lHip:[0,0,.08],rHip:[0,0,-.08],drop:-.035*recoil
    });
    knight.setMouth(gasp*.9);
    knight.root.updateMatrixWorld(true);
    const contact = ray.intersectObject(plate,false)[0].point;
    // Leher dan lengan mengikuti pantulan. Tekanan diperbesar untuk gerak lambat.
    const compression = kf(a, [[0,0],[.38,.36],[.87,0],[1.04,-.04],[1.2,0]]);
    const depth = 1-compression;
    const away = Math.max(0,a-.87);
    const gap = a<0 ? -.32*a+.18*a*a : .42*away+.19*away*away;
    ball.scale.set(1/Math.sqrt(depth),1/Math.sqrt(depth),depth);
    ball.position.set(-.06*gap,1.36+.12*gap+.22*away-.13*away*away,contact.z+.12*depth+gap);
    // Pantulan menuju lensa. Akhiri sebelum kamera menembus bola.
    const rush = range(t,3.52,4.16);

    ball.children[0].rotation.set(.4+t*2.8,-.25+t*.7,.5);
    pulse.uCenter.value.copy(plate.worldToLocal(contact.clone()));
    pulse.uAmp.value = kf(a,[[0,0],[.14,1],[.8,.75],[1.15,0]]);
    pulse.uRadius.value = .04+.34*smooth(range(a,0,.8));
    pulse.uTime.value = t;
    const side = kf(t,[[0,-.08],[.8,-.17],[1.7,-1.0],[2.36,-1.07],[3.45,-.09],[4.2,-.08]]);
    const z = kf(t,[[0,2.48],[1.84,1.42],[2.45,1.43],[3.73,1.95]]);
    const shake = a>0 ? .019*Math.sin(46*a)*Math.exp(-a*8) : 0;
    place(camera,[side,1.48+shake,z],[0,1.415,.23]);
    const lens = camera.position.clone().addScaledVector(camera.getWorldDirection(V(0,0,0)), .17);
    ball.position.lerp(lens, rush*rush);
    return {bloom:.35+.2*pulse.uAmp.value,exposure:1.04};
  }};
}
export const SHOTS = [{start:0,end:DURATION,build}];
