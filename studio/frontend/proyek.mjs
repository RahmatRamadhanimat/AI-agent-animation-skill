import {validateWardrobe} from './variasi.mjs';
import {dimensionsFor} from './adaptor.mjs';
import {styleId} from './gaya.mjs';
import {validateInteractions} from './interaksi.mjs';
import {validateActing} from './lakon.mjs';
import {validateFilm} from './film.mjs';
import {shapes} from './suara.mjs';
import {kinds} from './sinematik.mjs';
import {catalog} from './aset.mjs';
import {profile} from './profil.mjs';
import {ACCESSORY_IDS} from './aksesori.mjs';
import {ACTION_IDS} from './animasi.mjs';
import {WORLD_SETS,EXTRA_PROP_IDS} from './dunia.mjs';

export const fps=24;
export const actions=ACTION_IDS;
export const moods=['netral','ramah','penasaran','kaget','kesal','jahil','sedih'];
export const types=[...catalog.filter(x=>!['pakaian','tokoh'].includes(x.group)).map(x=>x.id),...EXTRA_PROP_IDS];
export const looks=['Sore','Cerah','Malam'];
export const sets=WORLD_SETS;
export const aspects={
  '16:9':{label:'16:9 Horizontal',short:'16:9',w:16,h:9,sizes:[512,768,1280,1920]},
  '9:16':{label:'9:16 Vertikal',short:'9:16',w:9,h:16,sizes:[360,540,720,1080]},
  '1:1':{label:'1:1 Persegi',short:'1:1',w:1,h:1,sizes:[512,720,1024,1080]},
  '4:5':{label:'4:5 Potret',short:'4:5',w:4,h:5,sizes:[512,720,960,1080]}
};
export const aspectKeys=Object.keys(aspects);
export function dimensions(width,aspect='16:9'){
  const cfg=aspects[aspect]||aspects['16:9'];
  const w=Math.max(64,Math.round(width/2)*2);
  const h=Math.max(64,Math.round((w*cfg.h/cfg.w)/2)*2);
  return {width:w,height:h};
}
export const easings=['smooth','linear','easeIn','easeOut','easeInOut','hold','bounce','elastic'];
export const easingLabels={
  smooth:'Halus (Smooth)',
  linear:'Linear',
  easeIn:'Mulai Pelan',
  easeOut:'Akhir Pelan',
  easeInOut:'Pelan-Cepat-Pelan',
  hold:'Tahan (Step)',
  bounce:'Memantul',
  elastic:'Elastis'
};
export function easeValue(type,r){
  const t=Math.max(0,Math.min(1,r));
  switch(type){
    case 'linear': return t;
    case 'easeIn': return t*t*t;
    case 'easeOut': return 1-Math.pow(1-t,3);
    case 'easeInOut': return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    case 'hold': return t>=1?1:0;
    case 'bounce':{
      const n1=7.5625,d1=2.75;
      if(t<1/d1)return n1*t*t;
      if(t<2/d1){const u=t-1.5/d1;return n1*u*u+.75}
      if(t<2.5/d1){const u=t-2.25/d1;return n1*u*u+.9375}
      const u=t-2.625/d1;return n1*u*u+.984375;
    }
    case 'elastic':{
      if(t===0||t===1)return t;
      const c=(2*Math.PI)/3;
      return Math.pow(2,-10*t)*Math.sin((t*10-.75)*c)+1;
    }
    case 'smooth':
    default: return t*t*(3-2*t);
  }
}

export const key=(f=0,x=0,y=0,z=0,yaw=0)=>({f,x,y,z,yaw,action:'diam',mood:'ramah'});
export const shot=(f=0,name='Berdua',x=0,z=.93,d=4.1,angle=0,push=.1)=>({f,name,x,z,d,angle,push});
export function starter(data,empty=false){
  const obj=(id,name,type,k,actor)=>({id,name,type,visible:true,keys:[k],...(actor?{actor}:{})});
  return {version:'rex-1',title:empty?'Proyek baru':'Kopi Bikin Melek',fps,frames:data.frames,
    aspect:'16:9',set:'Kedai Sore',look:'Sore',exposure:1.15,vignette:.25,volume:.91,subtitles:true,
    objects:empty?[]:[
      obj('jalu','Jalu','tokoh',key(0,-1.29,-.12,0,39),data.profiles[0]),
      obj('nara','Nara','tokoh',key(0,1.29,-.12,0,-39),data.profiles[1]),
      obj('meja','Meja kayu','meja',key(0,0,-.08,0,0)),
      obj('kopi','Cangkir','kopi',key(0,-.24,-.08,.78,0)),
      obj('termos','Termos','termos',key(0,.21,-.08,.78,0))],
    shots:empty?[shot()]:[shot(),shot(27,'Jalu',-1.29,1.03,2.13,23),shot(78,'Nara',1.29,1,2.2,-22),shot(111,'Reaksi',-1.29,1.13,1.68,24,.16),shot(134,'Nara',1.29,1,2.18,-18),shot(166,'Berdua')],
    lines:empty?[]:structuredClone(data.lines),music:null};
}
function check(ok,msg){if(!ok)throw new Error(msg)}
const num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
const frame=(f,max)=>Number.isInteger(f)&&num(f,0,max);
function sorted(list,end){
  return Array.isArray(list)&&list.length>0&&list.length<=end&&list[0].f===0&&
    list.every((v,i)=>frame(v.f,end-1)&&(!i||v.f>list[i-1].f));
}
function sound(clip){
  check(num(clip.volume,0,2),'Volume tidak valid');
  check(typeof clip.audio==='string'&&clip.audio.length<=24000000&&/^[A-Za-z0-9+/]*={0,2}$/.test(clip.audio),'Audio tidak valid');
}
export const validVoice=v=>typeof v==='string'&&(!v||/^[A-Za-z0-9_-]{3,64}$/.test(v)&&!/^sk[-_]/i.test(v));
export function voiceFor(p,id){
  return p.objects.find(o=>o.id===id)?.characterMeta?.voiceProfile?.voiceId||'';
}

export function validate(p){
  check(p?.version==='rex-1'&&p.fps===fps&&frame(p.frames,24*300)&&p.frames>=24,'Perlu proyek rex-1, 24 fps, 1–300 detik');
  validateFilm(p.cinema,p.frames);
  styleId(p.visualStyle);
  if(p.aspect!==undefined)check(aspectKeys.includes(p.aspect),'Rasio aspek tidak valid');
  if(p.smartAnim!==undefined)check(typeof p.smartAnim==='boolean','Pengaturan Smart Animation tidak valid');
  check(str(p.title,80)&&sets.includes(p.set)&&looks.includes(p.look)&&
    num(p.volume,0,2)&&num(p.vignette,0,1)&&num(p.exposure,.2,2.5)&&typeof p.subtitles==='boolean','Pengaturan proyek tidak valid');
  check(Array.isArray(p.objects)&&p.objects.length<=48&&Array.isArray(p.lines)&&p.lines.length<=256,'Maksimum 48 objek dan 256 dialog');
  const ids=new Set(),cast=new Set();
  function add(id){
    check(str(id,60)&&/^[a-z][a-z0-9-]*$|^[0-9]+-[a-z0-9-]+$/.test(id)&&!ids.has(id),'ID ganda atau tidak valid');
    ids.add(id);
  }
  for(const o of p.objects){
    add(o.id);
    check(str(o.name,40)&&typeof o.visible==='boolean'&&sorted(o.keys,p.frames),'Nama atau urutan pose tidak valid');
    if(o.locked!==undefined)check(typeof o.locked==='boolean','Status kunci objek tidak valid');
    if(o.wardrobe!==undefined){
      check(o.type==='tokoh','Variasi gaya hanya untuk tokoh.');
      validateWardrobe(o.wardrobe);
    }
    if(o.rigSpec!==undefined){
      check(o.type==='tokoh','Hanya tokoh boleh memakai profil rig.');
      dimensionsFor(o.rigSpec,p.visualStyle);
    }
    if(o.type==='tokoh'){
      const voice=o.characterMeta?.voiceProfile?.voiceId;
      if(voice!==undefined)check(validVoice(voice),'Voice ID tidak valid. Jangan masukkan kunci API.');
      profile(o.actor);cast.add(o.id);
      check(o.actor.id===o.id&&cast.size<=8,'Maksimum 8 tokoh dengan ID profil yang sesuai');
      if(o.accessories!==undefined){
        check(Array.isArray(o.accessories)&&o.accessories.length<=8&&o.accessories.every(id=>ACCESSORY_IDS.includes(id)),'Aksesori karakter tidak valid');
      }
      if(o.accColor!==undefined){
        check(typeof o.accColor==='string'&&/^#[0-9a-f]{6}$/i.test(o.accColor),'Warna aksesori tidak valid');
      }
      if(o.characterMeta!==undefined){
        check(o.characterMeta&&typeof o.characterMeta==='object'&&!Array.isArray(o.characterMeta),'Metadata karakter tidak valid');
      }
    }else{
      check(!o.actor&&types.includes(o.type),'Model tidak tersedia');
      if(o.paint!==undefined)check(typeof o.paint==='string'&&/^#[0-9a-f]{6}$/i.test(o.paint),'Warna cat objek tidak valid');
    }
    for(const k of o.keys){
      check([k.x,k.y,k.z].every(n=>num(n,-30,30))&&num(k.yaw,-360,360)&&
        actions.includes(k.action)&&moods.includes(k.mood),'Pose tidak valid');
      if(k.scale!==undefined)check(num(k.scale,.1,8),'Skala keyframe harus 0.1–8');
      if(k.easing!==undefined)check(easings.includes(k.easing),'Easing keyframe tidak valid');
      if(k.blend!==undefined)check(frame(k.blend,48),'Durasi transisi harus 0–48 frame');
    }
  }
  for(const o of p.objects)if(o.physics!==undefined){
    const d=o.physics;
    check(d&&frame(d.start,p.frames-1)&&num(d.gravity,.5,30)&&
      Array.isArray(d.velocity)&&d.velocity.length===(o.actor?2:3)&&d.velocity.every(v=>num(v,-30,30))&&
      (o.actor?num(d.spin,-18,18):num(d.bounce,0,.95)),'Periksa waktu, gravitasi dan kecepatan fisika '+o.name);
  }
  if(p.board!==undefined){
    const b=p.board;
    check(b&&str(b.text,60000)&&num(b.tempo,.5,2)&&['dialog','faces','shoulder','smart'].includes(b.style)&&
      Array.isArray(b.scenes)&&b.scenes.length<=48&&b.scenes.every(s=>s&&str(s.name,60)&&
        sets.includes(s.set)&&looks.includes(s.look)&&Array.isArray(s.hidden)&&s.hidden.length<=48&&
        s.hidden.every(id=>ids.has(id))&&new Set(s.hidden).size===s.hidden.length)&&sorted(b.scenes,p.frames),
      'Periksa lokasi, pemeran dan urutan adegan. Adegan pertama dimulai di frame nol.');
  }
  validateActing(p,moods);
  const hands=new Map();
  for(const o of p.objects)if(o.hold!==undefined){
    check(['kopi','kerupuk','termos','sandal'].includes(o.type)&&cast.has(o.hold?.actor)&&
      ['L','R'].includes(o.hold.side),'Periksa properti, tokoh dan tangan yang memegangnya.');
    const hand=o.hold.actor+o.hold.side;
    const start=o.hold.start===undefined?0:o.hold.start,end=o.physics?.start??p.frames-1;
    check(frame(start,end),'Frame ambil harus sebelum atau saat pelepasan.');
    if(!hands.has(hand))hands.set(hand,[]);
    const intervals=hands.get(hand);
    check(!intervals.some(([a,b])=>a<=end&&b>=start),'Tangan ini sudah memegang benda lain.');
    intervals.push([start,end]);
  }
  validateInteractions(p,hands);
  check(sorted(p.shots,p.frames),'Kamera pertama harus pada frame 0 dan urutan harus unik');
  for(const c of p.shots){
    if(c.arc!==undefined)check(num(c.arc,-180,180),'Orbit kamera harus antara -180° dan 180°');
    if(c.smooth!==undefined)check(typeof c.smooth==='boolean','Kurva gerak tidak valid');
    if(c.follow!==undefined)check(cast.has(c.follow),'Target kamera tidak ditemukan');
    if(c.director!==undefined){
      const d=c.director;
      check(!c.follow&&Array.isArray(d?.roles)&&d.roles.length===2&&d.roles[0]!==d.roles[1]&&
        d.roles.every(id=>cast.has(id))&&kinds.includes(d.kind)&&[1,-1].includes(d.side)&&
        (d.smart===undefined||typeof d.smart==='boolean')&&num(d.dolly,-.3,.3),'Periksa kedua pemeran dan arahan kamera di frame '+c.f);
    }
  }
  for(const c of p.shots)check(c.framing===undefined||['auto','full','portrait','manual'].includes(c.framing),'Pilihan kamera tidak valid');
  for(const c of p.shots)check(str(c.name,32)&&num(c.x,-30,30)&&num(c.z,-10,30)&&num(c.angle,-180,180)&&
    num(c.d,.75,30)&&num(c.push,-2,2)&&c.d-c.push>=.5,'Kamera tidak valid atau terlalu dekat');
  for(const l of p.lines){
    add(l.id);
    check(cast.has(l.role)&&moods.includes(l.emotion)&&str(l.text,220)&&frame(l.start,p.frames-1)&&
      frame(l.end,p.frames)&&l.end>l.start,'Periksa pemeran, teks dan rentang dialog');
    if(l.voiceId!==undefined)check(validVoice(l.voiceId),'Voice ID rekaman tidak valid.');
    if(l.lipSync!==undefined)check(typeof l.lipSync==='boolean','Mode bibir tidak valid');
    if(l.spoken!==undefined)check(typeof l.spoken==='string'&&l.spoken.length<=500,'Teks ucap terlalu panjang');
    sound(l);
    check(Array.isArray(l.marks)&&l.marks.length<=10000&&l.marks.every(m=>
      frame(m.start,7200)&&frame(m.end,7200)&&m.end>m.start&&
      shapes.includes(m.shape)),'Penanda bibir tidak valid');
  }
  const flags=t=>check(['mute','solo'].every(k=>t[k]===undefined||typeof t[k]==='boolean'),
    'Pengaturan bisu atau solo tidak valid');
  if(p.mixer!==undefined){
    check(Array.isArray(p.mixer?.voices)&&p.mixer.voices.length<=8&&num(p.mixer.duck,0,1),'Mixer tidak valid');
    const seen=new Set();
    for(const v of p.mixer.voices){
      check(cast.has(v?.role)&&!seen.has(v.role)&&num(v.volume,0,2),'Jalur pemeran tidak valid');
      seen.add(v.role);flags(v);
    }
  }
  check(p.effects===undefined||Array.isArray(p.effects)&&p.effects.length<=16,'Maksimum 16 klip efek suara.');
  let total=p.lines.reduce((n,l)=>n+l.audio.length,0);
  for(const t of [...(p.music===null?[]:[p.music]),...(p.effects??[])]){
    sound(t);flags(t);
    check(str(t.name,180)&&frame(t.start,p.frames-1),'Nama atau waktu audio tidak valid');
    total+=t.audio.length;
  }
  check(total<=90000000,'Jumlah audio terlalu besar. Gunakan rekaman terkompresi atau pecah proyek.');
  return p;
}
export function current(list,f){return list.findLast(v=>v.f<=f)}
export function sceneAt(p,f){
  return p.board?current(p.board.scenes,f):p;
}
export function projectAt(p,f){
  if(!p.board)return p;
  const {set,look,hidden}=sceneAt(p,f);
  return {...p,set,look,objects:p.objects.map(o=>hidden.includes(o.id)?{...o,visible:false}:o)};
}
export function poseAt(o,f){
  const a=current(o.keys,f),b=o.keys[o.keys.indexOf(a)+1];
  const baseScale=a.scale??1;
  const baseEasing=a.easing??'smooth';
  if(!b)return {...a,scale:baseScale,easing:baseEasing,f};
  const r=(f-a.f)/(b.f-a.f);
  const t=easeValue(baseEasing,r);
  const out={...a,scale:baseScale,easing:baseEasing,f};
  for(const k of ['x','y','z','yaw'])out[k]+=t*(b[k]-a[k]);
  const nextScale=b.scale??1;
  out.scale=Math.min(8,Math.max(.1,baseScale+t*(nextScale-baseScale)));
  return out;
}
export function cameraAt(p,f){
  const c=current(p.shots,f),end=p.shots[p.shots.indexOf(c)+1]?.f??p.frames;
  const r=(f-c.f)/Math.max(1,end-c.f-1);
  const t=c.smooth?r*r*(3-2*r):r;
  const d=c.d-(c.smooth?c.push*t:c.push*(f-c.f)/Math.max(1,end-c.f-1));
  const a=(c.angle+(c.arc??0)*t)*Math.PI/180;
  return {x:c.x+d*Math.sin(a),y:-d*Math.cos(a),z:c.z+d*.135,tx:c.x,tz:c.z};
}
export function extractFrame(msg){
  const m=String(msg).match(/frame\s+(\d+)/i);
  return m?Number(m[1]):null;
}
export function issues(p){
  validate(p);
  const list=[];
  if(!p.objects.some(o=>o.visible))list.push('Tidak ada objek yang terlihat.');
  for(const o of p.objects)if(o.visible){
    const bad=o.keys.find(k=>k.z<-.01&&o.type!=='jalan');
    if(bad)list.push(o.name+' berada di bawah lantai di frame '+bad.f+'.');
  }
  const sortedLines=[...p.lines].sort((a,b)=>a.start-b.start);
  let end=0;
  for(const l of sortedLines){
    if(l.start<end)list.push('Dialog bertumpuk di frame '+l.start+'.');
    end=Math.max(end,l.end);
    const voice=voiceFor(p,l.role);
    if(l.audio&&voice&&voice!==l.voiceId)list.push('Voice ID rekaman '+(l.voiceId?'berbeda':'belum dikonfirmasi')+' di frame '+l.start+'.');
    if(l.audio&&(p.mixer?.voices??[]).some(v=>v.role===l.role&&v.mute))
      list.push('Jalur pembicara dibisukan di frame '+l.start+'.');
    if(!l.audio)list.push('Dialog tanpa rekaman di frame '+l.start+'.');
    if(!p.objects.find(o=>o.id===l.role).visible||p.board?.scenes.some((s,i)=>s.f<l.end&&(p.board.scenes[i+1]?.f??p.frames)>l.start&&s.hidden.includes(l.role)))list.push('Pembicara tersembunyi di frame '+l.start+'.');
  }
  return list;
}
