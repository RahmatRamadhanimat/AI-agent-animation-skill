// Jembatan antara linimasa rex-1 dan dua modul kamera yang juga dipakai agen.
import {direct} from './sutradara.mjs';
import {cameraPlan} from './kamera.mjs';

export const kinds=['pair','over-a','over-b','reaction-a','reaction-b'];
export const styles=[['dialog','Percakapan'],['faces','Ekspresi'],['shoulder','Lewat bahu'],['smart','Sinematik cerdas']];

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
    if(style==='smart'){
      // Beralih ke penerima kabar saat kata terakhir masih terdengar.
      const reply=prev&&prev.role!==line.role&&line.start-prev.end<=p.fps*.5;
      let at=line.start-lead;
      if(reply&&reaction&&lead)at=Math.min(at,prev.end-Math.min(lead*2,Math.floor((prev.end-prev.start)*.32)));
      if(reply)at=Math.max(at,prev.start+Math.min(minimum,Math.ceil((prev.end-prev.start)/2)));
      const shoulder=!reaction&&(line.end-line.start>=p.fps*1.3||i===0);
      cues[line.id]={
        at:Math.max(0,at,prev?cues[prev.id].at:0),
        shoulder,push:reaction?(line.emotion==='kaget'?.16:.09):shoulder?.038:.055
      };
      continue;
    }
    const anticipation=style==='dialog'&&reaction?lead*2:lead;
    cues[line.id]={
      at:Math.max(0,line.start-anticipation,prev?cues[prev.id].at:0),
      shoulder:style==='shoulder'||(style==='dialog'&&!reaction&&line.end-line.start>=p.fps)
    };
  }
  const tail=lines.length&&p.frames-lines.at(-1).end>=minimum?p.frames-lines.at(-1).end:0;
  const list=direct({...p,lines},roles,{minimum,lead,tail,cues});
  return list.map(s=>({
    ...(style==='smart'?{framing:s.kind==='pair'?'full':'portrait'}:{}),
    f:s.start,name:shotLabel(s.kind,names),x:0,z:.93,d:s.kind==='pair'?4.1:2.2,angle:0,push:0,
    director:{roles:[...roles],side,kind:s.kind,dolly:s.push,...(style==='smart'?{smart:true}:{})}
  }));
}

// Kamera yang sudah ada di luar cakupan harus tetap identik, termasuk waktunya.
export function planScenes(p,options,poseAt){
  if(!p.board)return {shots:planDialogue(p,options),changed:[0]};
  const {scenes}=p.board,shots=[],changed=[];
  const only=options.scene;
  if(only!=null&&!scenes.some(s=>s.f===only))throw Error('Pilih awal adegan yang valid.');
  for(const [i,s] of scenes.entries()){
    const start=s.f,end=scenes[i+1]?.f??p.frames;
    const original=p.shots.filter(c=>c.f>=start&&c.f<end);
    const dialogue=p.lines.filter(l=>l.start<end&&l.end>start);
    const ids=new Set(dialogue.map(l=>l.role));
    const objects=p.objects.filter(o=>o.actor&&o.visible&&!s.hidden.includes(o.id));
    if(only!=null&&only!==start||ids.size!==2||objects.length!==2||objects.some(o=>!ids.has(o.id))){
      shots.push(...structuredClone(original));continue;
    }
    if(dialogue.some(l=>l.start<start||l.end>end))
      throw Error('Ada dialog melintasi batas adegan '+s.name+'. Geser waktu dialog dahulu.');
    // Potongan manual lintas lokasi tidak dapat dibagi tanpa mengubah lintasan.
    if(start!==original[0]?.f||end<p.frames&&!p.shots.some(c=>c.f===end))
      throw Error('Tambahkan potongan kamera di batas adegan '+s.name+'.');
    objects.sort((a,b)=>poseAt(a,start).x-poseAt(b,start).x);
    const lines=dialogue.map(l=>({...l,start:l.start-start,end:l.end-start}));
    const cuts=planDialogue({objects,frames:end-start,lines,fps:p.fps},options);
    shots.push(...cuts.map(c=>({...c,f:c.f+start})));
    changed.push(start);
  }
  if(!changed.length)throw Error('Pilih adegan dengan dua tokoh terlihat yang saling berbicara.');
  return {shots,changed};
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
  if(shot.director.smart&&kind!=='pair'){
    // Beri ruang ke arah tatapan. Pertahankan sisi sumbu dan jarak bahu depan.
    const leadB=kind==='over-a'||kind==='reaction-b',over=kind.startsWith('over');
    const lead=leadB?b:a,other=leadB?a:b;
    const dx=other[0]-lead[0],dy=other[1]-lead[1],len=Math.hypot(dx,dy);
    const room=portrait?.064:over?.68:.23;
    const depth=over?(portrait?1.02:.71):(portrait?1.26:1.08);
    const u=(f-shot.f)/Math.max(1,duration-1),ease=u*u*(3-2*u);
    const distance=(over?len+.74:portrait?1.36:1.18)*(1-dolly*ease);
    const normal=(leadB?-1:1)*side*depth*(1-dolly*ease);
    s.position=[lead[0]+(distance*dx+normal*dy)/len,lead[1]+(distance*dy-normal*dx)/len,
      lead[2]+.09-.045*ease];
    s.target=[lead[0]+room*dx/len,lead[1]+room*dy/len,lead[2]-(over?.14:.062)];
  }
  const [x,y,z]=s.position,[tx,ty,tz]=s.target;
  const subjects=kind==='pair'?roles:[roles[kind==='over-a'||kind==='reaction-b'?1:0]];
  return {x,y,z,tx,ty,tz,subjects,fov:s.fov,axis:{a,b,side}};
}
