// Disertakan pada ujung modul adegan oleh demo_v24.py.
import {project,caption} from './proyeksi.mjs';
const subjects={Jalu:a.root,Nara:b.root,wajahJalu:a.neck,wajahNara:b.neck,es:ice};
window.qcFrame=(frame,shot,paint=false)=>{
  setFrame(frame,paint,shot);
  if(paint)return frame;
  const fokus=[...shot.focus],kotak={};
  if(ice.visible&&ice.scale.x>.10&&!fokus.includes('es')&&shot.id==='portal')fokus.push('es');
  for(const key of fokus)kotak[key]=project(T,camera,subjects[key]);
  if(timeline.lines.some(c=>frame>=c.start&&frame<c.end)){
    fokus.push('subtitle');
    kotak.subtitle=caption(text);
  }
  const bodies=[boundsIn(T,SET,a.root,'Jalu'),boundsIn(T,SET,b.root,'Nara')];
  if(ice.visible&&ice.scale.x>.01)bodies.push(boundsIn(T,SET,ice,'es'));
  const tembus=overlaps([...world.solids,...bodies],.0001);
  return {frame,fokus,kotak,tembus};
};
