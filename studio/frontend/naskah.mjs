// Kompilasi lokal. Agen dan panel Studio menggunakan jalur dan validasi yang sama.
import {starter,validate,sets,looks,key,shot,moods,actions,fps,voiceFor} from './proyek.mjs';
import {BUILTIN_CHARACTERS,charToObject} from './karakter.mjs';
import {WORLD_TEMPLATES} from './dunia.mjs';
import {actingDefaults} from './lakon.mjs';
import {planDialogue,styles} from './sinematik.mjs';
import {suggestEmotion} from './suara.mjs';

export const exampleScript=`Judul: Kopi Tanpa Diminum

# Masih ngantuk | Kamar Kos | Cerah
* Jalu | menguap | 1,8

# Pesan kopi | Kedai Sore | Sore
Jalu (penasaran): Nar, kopi yang bikin melek, dong!
Nara: Tujuh puluh ribu.
Jalu (kaget): Hah?!
Nara (jahil): Tuh, langsung melek!

# Sepulang ngopi | Taman Kota | Malam
* Jalu | geleng | 1,3`;

const fold=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
const find=(values,s)=>values.find(v=>fold(v)===fold(s));
const fail=(row,msg)=>{throw Error('Baris '+row+' · '+msg)};
const infer=s=>/kamar|kos|tidur/i.test(s)?'Kamar Kos':/taman|bangku/i.test(s)?'Taman Kota':
  /jalan|halte|trotoar/i.test(s)?'Jalan Raya':/lapangan/i.test(s)?'Lapangan':/gang|warung/i.test(s)?'Gang Melati':'Kedai Sore';
const verbs={
  'menguap':'menguap','terkejut':'kaget','kaget':'kaget','berpikir':'pikir',
  'terdiam':'diam','duduk':'duduk','mengangguk':'angguk','menggeleng':'geleng',
  'tertawa':'tertawa','tersandung':'tersandung','melompat':'lompat',
  'melambaikan tangan':'sapa','menunjuk':'tunjuk','bertepuk tangan':'tepuk','bersorak':'sorak'
};
function shorthand(s){
  const first=s.match(/^([^:!?.,“”"]{1,40}?)\s+(berkata|bertanya|menjawab|berseru|berbisik|berteriak)\s*[:,]?\s*[“"](.+)[”"]\.?$/i);
  const last=s.match(/^[“"](.+)[”"]\s*,?\s*(kata|tanya|jawab|seru|ujar|sahut)\s+([^:!?.,“”"]{1,40})\.?$/i);
  if(first||last){
    const [,name,verb,text]=first??[null,last[3],last[2],last[1]];
    const mood=/tanya/i.test(verb)?' (penasaran)':'';
    return name.trim()+mood+': '+text;
  }
  if(!s.includes(':')&&!s.startsWith('*')){
    const sentence=s.replace(/[.!]$/,'');
    for(const [verb,action] of Object.entries(verbs)){
      if(sentence.toLowerCase().endsWith(' '+verb)){
        const name=sentence.slice(0,-verb.length).trim();
        if(name.split(/\s+/).length<=3)return '* '+name+' | '+action+' | '+(action==='menguap'?'1.8':'1.4');
      }
    }
  }
  return s;
}

function parse(text){
  if(typeof text!=='string'||!text.trim()||text.length>60000)throw Error('Isi naskah dengan 1–60.000 karakter.');
  const scenes=[],names=new Map();
  const grouped=!/^\s*(?:#+|(?:INT|EXT)\.\s|adegan\s+\d+\s*[:.\-–])/im.test(text);
  let scene,title='Episode baru';
  function open(label,row){
    const [name,loc,light,...rest]=label.split('|').map(v=>v.trim());
    const set=loc?find(sets,loc):infer(name);
    const look=light?find(looks,light):/malam|dini hari/i.test(name)?'Malam':/pagi|siang/i.test(name)?'Cerah':'Sore';
    if(!set||!look||!name||name.length>60||rest.length)fail(row,'Periksa nama adegan, lokasi dan suasana. Lokasi tersedia — '+sets.join(', ')+'.');
    if(scenes.length>=48)fail(row,'Maksimum 48 adegan.');
    scene={row,name,set,look,roles:new Set(),items:[]};scenes.push(scene);
  }
  for(const [i,raw] of text.split(/\r?\n/).entries()){
    const row=i+1;let s=raw.trim();
    if(!s&&grouped&&scene?.items.length)scene=null;
    if(!s||s.startsWith('//'))continue;
    if(/^judul\s*:/i.test(s)){
      title=s.slice(s.indexOf(':')+1).trim();
      if(scenes.length||!title||title.length>80)fail(row,'Letakkan judul sepanjang 1–80 karakter di awal.');
      continue;
    }
    const header=s.match(/^(?:#+\s*|adegan\s+\d+\s*[:.\-–]\s*)(.*)$/i);
    if(header){open(header[1],row);continue}
    if(/^(INT|EXT)\.\s+/i.test(s)){open(s.replace(/^(INT|EXT)\.\s+/i,''),row);continue}
    s=shorthand(s);
    if(!scene)open('Adegan '+(scenes.length+1),row);
    const add=(name,item)=>{
      if(!name||name.length>40||/[|:()]/.test(name))fail(row,'Periksa nama tokoh.');
      const role=fold(name);
      if(!names.has(role))names.set(role,name);
      if(names.size>8)fail(row,'Maksimum delapan tokoh per proyek.');
      scene.roles.add(role);scene.items.push({role,row,...item});
    };
    if(s.startsWith('*')){
      const [name,action='',length='1.5',...extra]=s.slice(1).split('|').map(v=>v.trim());
      const seconds=Number(length.replace(',','.'));
      if(!find(actions,action)||!(seconds>=.25&&seconds<=30)||extra.length)
        fail(row,'Gunakan * Nama | gerakan | detik (0,25–30). Gerakan tersedia — '+actions.join(', ')+'.');
      add(name,{action:find(actions,action),duration:Math.round(seconds*fps)});
      continue;
    }
    const m=s.match(/^([^:()]+?)(?:\s*\(([^()]*)\))?\s*:\s*(.+)$/);
    if(!m||m[3].length>220)fail(row,'Tulis Nama (emosi): dialog, maksimal 220 karakter, atau * Nama | gerakan | detik.');
    const mood=m[2]?find(moods,m[2]):suggestEmotion(m[3]);
    if(!mood)fail(row,'Ekspresi tersedia — '+moods.join(', ')+'.');
    add(m[1].trim(),{text:m[3].replace(/^[“"](.+)[”"]$/,'$1'),mood});
  }
  if(!scenes.length)throw Error('Tambahkan dialog atau aksi.');
  for(const s of scenes)if(!s.items.length)fail(s.row,'Adegan belum memiliki dialog atau aksi.');
  return {title,scenes,names};
}

function castFor(names,source,library,unique){
  const actors=new Map(),used=new Set();
  for(const [role,name] of names){
    const candidates=source.objects.filter(o=>o.actor&&fold(o.name)===role);
    if(candidates.length>1)throw Error('Ada dua tokoh bernama '+name+'. Bedakan nama di proyek acuan.');
    const prior=candidates[0];
    const known=library.find(c=>fold(c.name)===role);
    const spare=BUILTIN_CHARACTERS.find(c=>!names.has(fold(c.name))&&!used.has(c.uid));
    const entry=known??spare??BUILTIN_CHARACTERS[actors.size%BUILTIN_CHARACTERS.length];
    used.add(entry.uid);
    const id=unique(prior?.id,'aktor');
    let o;
    if(prior){
      const {actor,accessories,accColor,characterMeta}=structuredClone(prior);
      o={id,name,type:'tokoh',visible:true,actor};
      if(prior.wardrobe)o.wardrobe=structuredClone(prior.wardrobe);
      if(prior.rigSpec)o.rigSpec=structuredClone(prior.rigSpec);
      if(accessories)o.accessories=accessories;
      if(accColor)o.accColor=accColor;
      if(characterMeta)o.characterMeta=characterMeta;
      actor.id=id;
    }else{
      o=charToObject(entry,id);o.name=name;
      if(!known)delete o.characterMeta;
    }
    o.keys=[];o.acting=actingDefaults(null);actors.set(role,o);
  }
  return actors;
}
function decor(set,n){
  if(set==='Kedai Sore'&&n===2)return [
    {type:'meja',name:'Meja',x:0,y:0,z:0},{type:'kopi',name:'Kopi',x:-.18,y:0,z:.78}];
  const allow={
    'Kamar Kos':['kasur','meja','rak','tv'],'Gang Melati':['warung','skuter'],
    'Jalan Raya':['kos','warung'],'Taman Kota':['bangku','lampu']
  };
  return WORLD_TEMPLATES.find(t=>t.set===set)?.items.filter(v=>allow[set]?.includes(v.type))??[];
}

export function fromScript(text,source,library,{tempo=1,style='dialog',aspect=source.aspect??'16:9'}={}){
  if(!Number.isFinite(tempo)||tempo<.5||tempo>2||!styles.some(([s])=>s===style))throw Error('Periksa tempo dan gaya kamera.');
  const reserved=new Set([...source.objects,...source.lines].map(v=>v.id)),used=new Set();
  let serial=0;
  function unique(id,prefix){
    if(!id||used.has(id)){
      do{id=prefix+'-'+(++serial)}while(reserved.has(id)||used.has(id));
    }
    used.add(id);return id;
  }
  const {scenes,names,title}=parse(text),actors=castFor(names,source,library,unique);
  const p=starter({frames:24},true);
  const board={text,style,tempo,scenes:[]};
  if(source.visualStyle!==undefined)p.visualStyle=source.visualStyle;
  Object.assign(p,{title,aspect,set:scenes[0].set,look:scenes[0].look,board,objects:[...actors.values()],shots:[]});
  const setsOfProps=new Map();
  let f=0;
  for(const scene of scenes){
    const start=f,roles=[...scene.roles].map(id=>actors.get(id)),n=roles.length;
    const id=scene.set+'-'+(n===2?'pair':'group');
    if(!setsOfProps.has(id)){
      const props=decor(scene.set,n).map(v=>{
        const o={id:unique(null,'dekor'),type:v.type,name:v.name,visible:true,
          keys:[key(0,v.x,v.type==='kasur'?1.12:v.y,v.z,v.yaw??0)],...(v.paint?{paint:v.paint}:{})};
        p.objects.push(o);return o;
      });
      setsOfProps.set(id,props);
    }
    const present=[...roles,...setsOfProps.get(id)].map(o=>o.id);
    board.scenes.push({f,name:scene.name,set:scene.set,look:scene.look,present});
    const lineStart=p.lines.length;
    for(const [i,o] of roles.entries()){
      const x=(i-(n-1)/2)*(n===2?2.98:1.45);
      const k={...key(f,x,-.12,0,n===2?(i?-41:41):n===1?12:-Math.sign(x)*22),easing:'hold',blend:0};
      if(!o.keys.length&&f)o.keys.push({...k,f:0});
      o.keys.push(k);
      if(n===2&&o.acting.partner===null)o.acting.partner=roles[1-i].id;
    }
    const setAction=(o,action,frame)=>{
      const k={...o.keys.at(-1),f:frame,action,blend:frame===start?0:4};
      if(k.f===o.keys.at(-1).f)o.keys.pop();
      o.keys.push(k);
    };
    let last=null;
    for(const item of scene.items){
      const o=actors.get(item.role);
      if(last){setAction(last,'diam',f);last=null}
      if(item.action){
        setAction(o,item.action,f);last=o;f+=item.duration;
      }else{
        f+=f===start?16:5;
        const old=source.objects.find(v=>v.actor&&fold(v.name)===item.role);
        const clip=old&&source.lines.find(l=>l.role===old.id&&l.text===item.text&&l.audio&&
          (!voiceFor(source,old.id)||l.voiceId===voiceFor(source,old.id)));
        const words=item.text.split(/\s+/).length;
        const duration=clip?clip.end-clip.start:Math.max(16,Math.round((.32+words/2.8)*fps/tempo));
        const line={...(clip?structuredClone(clip):{audio:'',marks:[],volume:1}),
          id:unique(clip?.id,'ucap'),role:o.id,start:f,end:f+duration,text:item.text,emotion:item.mood,lipSync:true};
        p.lines.push(line);
        const other=roles.find(a=>a!==o);
        if(other){
          const gesture=({kaget:'kaget',penasaran:'tanya',jahil:'jelas',ramah:'jelas'})[item.mood]??'diam';
          o.acting.beats.push({start:f-3,end:line.end,mood:item.mood,target:other.id,gesture});
        }
        f=line.end;
      }
      if(f>7200||p.lines.length>256)fail(item.row,'Batas proyek 300 detik atau 256 dialog. Pisahkan episode.');
    }
    if(!last)f+=12;
    f=Math.max(f,start+12);
    const lines=p.lines.slice(lineStart).map(l=>({...l,start:l.start-start,end:l.end-start}));
    if(n===2&&new Set(lines.map(l=>l.role)).size===2){
      const plan=planDialogue({objects:roles,lines,fps,frames:f-start},{style,minimum:10,lead:3});
      for(const c of plan){
        c.f+=start;if(c.director.kind.startsWith('reaction'))c.framing='portrait';
        p.shots.push(c);
      }
    }else{
      p.shots.push({...shot(start,scene.name.slice(0,32),0,.87,n===1?3.25:4.4,n===1?-8:0,.15),smooth:true,framing:'full'});
      if(n>2)for(const line of lines)if(line.start>=8){
        const name=roles.find(a=>a.id===line.role).name;
        p.shots.push({...shot(start+line.start-3,name,0,1.1,2,0,.1),follow:line.role,framing:'portrait'});
      }
    }
  }
  p.frames=Math.max(24,f);
  if(f>7200)throw Error('Durasi dengan jeda penutup melebihi 300 detik.');
  for(const s of board.scenes){
    s.hidden=p.objects.filter(o=>!s.present.includes(o.id)).map(o=>o.id);delete s.present;
  }
  return validate(p);
}
