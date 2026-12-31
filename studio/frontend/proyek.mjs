import {catalog} from './aset.mjs';
import {profile} from './profil.mjs';

export const fps=24;
export const actions=['diam','sapa','angguk','jalan','kaget'];
export const moods=['netral','ramah','penasaran','kaget','kesal','jahil','sedih'];
export const types=catalog.filter(x=>!['pakaian','tokoh'].includes(x.group)).map(x=>x.id);
export const looks=['Sore','Cerah','Malam'];
export const key=(f=0,x=0,y=0,z=0,yaw=0)=>({f,x,y,z,yaw,action:'diam',mood:'ramah'});
export const shot=(f=0,name='Berdua',x=0,z=.93,d=4.1,angle=0,push=.1)=>({f,name,x,z,d,angle,push});
export function starter(data,empty=false){
  const obj=(id,name,type,k,actor)=>({id,name,type,visible:true,keys:[k],...(actor?{actor}:{})});
  return {version:'rex-1',title:empty?'Proyek baru':'Kopi Bikin Melek',fps,frames:data.frames,
    set:'Kedai Sore',look:'Sore',exposure:1.15,vignette:.25,volume:.91,subtitles:true,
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
export function validate(p){
  check(p?.version==='rex-1'&&p.fps===fps&&frame(p.frames,24*300)&&p.frames>=24,'Perlu proyek rex-1, 24 fps, 1–300 detik');
  check(str(p.title,80)&&['Kedai Sore','Lapangan','Kosong'].includes(p.set)&&looks.includes(p.look)&&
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
    if(o.type==='tokoh'){
      profile(o.actor);cast.add(o.id);
      check(o.actor.id===o.id&&cast.size<=8,'Maksimum 8 tokoh dengan ID profil yang sesuai');
    }else check(!o.actor&&types.includes(o.type),'Model tidak tersedia');
    for(const k of o.keys)check([k.x,k.y,k.z].every(n=>num(n,-30,30))&&num(k.yaw,-360,360)&&
      actions.includes(k.action)&&moods.includes(k.mood),'Pose tidak valid');
  }
  check(sorted(p.shots,p.frames),'Kamera pertama harus pada frame 0 dan urutan harus unik');
  for(const c of p.shots)check(str(c.name,32)&&num(c.x,-30,30)&&num(c.z,-10,30)&&num(c.angle,-180,180)&&
    num(c.d,.75,30)&&num(c.push,-2,2)&&c.d-c.push>=.5,'Kamera tidak valid atau terlalu dekat');
  for(const l of p.lines){
    add(l.id);
    check(cast.has(l.role)&&moods.includes(l.emotion)&&str(l.text,220)&&frame(l.start,p.frames-1)&&
      frame(l.end,p.frames)&&l.end>l.start,'Periksa pemeran, teks dan rentang dialog');
    sound(l);
    check(Array.isArray(l.marks)&&l.marks.length<=10000&&l.marks.every(m=>
      frame(m.start,7200)&&frame(m.end,7200)&&m.end>m.start&&
      ['REST','MID','MBP','FV','IE','OU','A'].includes(m.shape)),'Penanda bibir tidak valid');
  }
  if(p.music!==null){sound(p.music);check(str(p.music.name,180)&&frame(p.music.start,p.frames-1),'Latar suara tidak valid')}
  const total=p.lines.reduce((n,l)=>n+l.audio.length,p.music?.audio.length??0);
  check(total<=90000000,'Jumlah audio terlalu besar. Gunakan rekaman terkompresi atau pecah proyek.');
  return p;
}
export function current(list,f){return list.findLast(v=>v.f<=f)}
export function poseAt(o,f){
  const a=current(o.keys,f),b=o.keys[o.keys.indexOf(a)+1];
  if(!b)return {...a,f};
  const r=(f-a.f)/(b.f-a.f),t=r*r*(3-2*r);
  const out={...a,f};
  for(const k of ['x','y','z','yaw'])out[k]+=t*(b[k]-a[k]);
  return out;
}
export function cameraAt(p,f){
  const c=current(p.shots,f),end=p.shots[p.shots.indexOf(c)+1]?.f??p.frames;
  const d=c.d-c.push*(f-c.f)/Math.max(1,end-c.f-1),a=c.angle*Math.PI/180;
  return {x:c.x+d*Math.sin(a),y:-d*Math.cos(a),z:c.z+d*.135,tx:c.x,tz:c.z};
}
export function issues(p){
  validate(p);
  const list=[];
  if(!p.objects.some(o=>o.visible))list.push('Tidak ada objek yang terlihat.');
  for(const o of p.objects)if(o.visible&&o.keys.some(k=>k.z<-.01&&o.type!=='jalan'))list.push(o.name+' berada di bawah lantai.');
  const sorted=[...p.lines].sort((a,b)=>a.start-b.start);
  let end=0;
  for(const l of sorted){
    if(l.start<end)list.push('Dialog bertumpuk di frame '+l.start+'.');
    end=Math.max(end,l.end);
    if(!l.audio)list.push('Dialog tanpa rekaman di frame '+l.start+'.');
    if(!p.objects.find(o=>o.id===l.role).visible)list.push('Pembicara tersembunyi di frame '+l.start+'.');
  }
  return list;
}
