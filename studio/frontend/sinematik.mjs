// Jembatan antara linimasa rex-1 dan dua modul kamera yang juga dipakai agen.
import {direct} from './sutradara.mjs';
import {cameraPlan} from './kamera.mjs';

export const kinds=['pair','over-a','over-b','reaction-a','reaction-b'];
export const styles=[['dialog','Percakapan'],['faces','Ekspresi'],['shoulder','Lewat bahu']];

export function shotLabel(kind,[a,b]){
  return ({pair:'Berdua','over-a':b+' lewat bahu '+a,'over-b':a+' lewat bahu '+b,
    'reaction-a':'Wajah '+a,'reaction-b':'Wajah '+b})[kind].slice(0,32);
}

export function planDialogue(p,{style='dialog',minimum=12,lead=3,side=1}={}){
  if(!styles.some(([id])=>id===style)||![1,-1].includes(side)||
    !Number.isInteger(minimum)||minimum<1||minimum>96||!Number.isInteger(lead)||lead<0||lead>24)
    throw Error('Periksa gaya, durasi minimum, sisi dan antisipasi kamera.');
  const lines=[...p.lines].sort((a,b)=>a.start-b.start);
  const ids=new Set(lines.map(l=>l.role));
  const cast=p.objects.filter(o=>o.visible&&o.actor&&ids.has(o.id));
  if(ids.size!==2||cast.length!==2)throw Error('Pilih proyek dengan dua tokoh berbicara. Pastikan keduanya terlihat.');
  const roles=cast.map(o=>o.id),names=cast.map(o=>o.name);
  const cues=Object.create(null);
  for(const [i,line] of lines.entries()){
    const prev=lines[i-1];
    if(prev&&prev.end>line.start)throw Error('Dialog bertumpuk di frame '+line.start+'. Geser klip sebelum menyusun kamera.');
    const reaction=['kaget','kesal','sedih','jahil'].includes(line.emotion);
    // Potong sedikit lebih awal untuk menangkap ekspresi pendengar.
    const anticipation=style==='dialog'&&reaction?lead*2:lead;
    cues[line.id]={
      at:Math.max(0,line.start-anticipation,prev?cues[prev.id].at:0),
      shoulder:style==='shoulder'||(style==='dialog'&&!reaction&&line.end-line.start>=p.fps)
    };
  }
  const tail=lines.length&&p.frames-lines.at(-1).end>=minimum?p.frames-lines.at(-1).end:0;
  const list=direct({...p,lines},roles,{minimum,lead,tail,cues});
  return list.map(s=>({
    f:s.start,name:shotLabel(s.kind,names),x:0,z:.93,d:s.kind==='pair'?4.1:2.2,angle:0,push:0,
    director:{roles:[...roles],side,kind:s.kind,dolly:s.push}
  }));
}

// Posisi dalam meter, sumbu Z ke atas. Titik mata dihitung setelah gerak tubuh.
export function directedCamera(shot,f,end,items,aspect){
  const {roles,side,kind,dolly}=shot.director;
  const actors=roles.map(id=>items.find(it=>it.object.id===id&&it.face));
  if(actors.some(a=>!a))return {warning:'Tokoh kamera disembunyikan'};
  const eyes=actors.map(a=>[a.root.position.x,a.root.position.y,a.face.y]);
  const [a,b]=eyes;
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return {warning:'Posisi kedua tokoh berhimpit'};
  const duration=end-shot.f;
  const sample=cameraPlan([{start:0,end:duration,kind,push:dolly}],duration);
  // Format tegak memakai sudut tinggi untuk menumpuk dua tokoh dalam kedalaman.
  const portrait=aspect<.9;
  const s=sample(f-shot.f,a,b,{aspect:portrait?1:aspect,side});
  if(portrait&&kind==='pair'){
    const [x,y,z]=s.target,dx=s.position[0]-x,dy=s.position[1]-y;
    s.position=[x+.61*dx-.79*dy,y+.79*dx+.61*dy,z+.58*Math.hypot(dx,dy)];
  }
  const [x,y,z]=s.position,[tx,ty,tz]=s.target;
  const subjects=kind==='pair'?roles:[roles[kind==='over-a'||kind==='reaction-b'?1:0]];
  return {x,y,z,tx,ty,tz,subjects,fov:s.fov,axis:{a,b,side}};
}
