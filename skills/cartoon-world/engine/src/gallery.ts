// Jalur ringan untuk galeri. Pose dan kamera memakai komposisi yang sama dengan Remotion.
import * as T from "three";
import {warung} from "./worlds/warung";
import {faceHalos} from "./kit/worldsKit";

const world=warung();
const camera=new T.PerspectiveCamera(40,16/9,.15,800);
camera.layers.enableAll();
const scene=new T.Scene();
scene.fog=world.fog;
scene.add(world.root);
const renderer=new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(1920,1080);
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=world.exposure;
document.body.appendChild(renderer.domElement);

// Garis di rusuk benda keras menjaga siluet tanpa menghitung kedalaman seluruh layar.
const line=new T.LineBasicMaterial({color:"#301c24",transparent:true,opacity:.52});
for (const o of world.root.children) {
  if (o instanceof T.Mesh && o.geometry instanceof T.BoxGeometry) {
    const edge=new T.LineSegments(new T.EdgesGeometry(o.geometry),line);
    o.add(edge);
  }
}
Object.assign(window,{draw(t:number){
  world.update(t,camera,renderer);
  camera.updateMatrixWorld();
  faceHalos(world.root,camera);
  renderer.render(scene,camera);
}});
