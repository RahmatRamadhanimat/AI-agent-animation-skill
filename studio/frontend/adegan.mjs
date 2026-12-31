import {fps,key,shot,starter,validate,poseAt,current,issues,types,looks,moods,actions} from './proyek.mjs';
import {prepare,play,stop,download,encodeBytes,decode,mp4} from './media.mjs';
import {stage} from './panggung.mjs';

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],data=window.studioData;
const icons={
 file:'M5 3h9l5 5v13H5z M13 3v6h6 M9 15h6 M12 12v6',
 folder:'M3 19V5h7l2 3h9v3H6L3 19h16l3-8',save:'M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-8h10v8',
 undo:'M9 5 3 11l6 6 M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8',
 pen:'M4 16 16 4l4 4L8 20l-5 1z M14 6l4 4',
 check:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6z M8 12l3 3 5-6',
 export:'M12 16V3m-5 5 5-5 5 5 M4 14v6h16v-6',plus:'M12 4v16 M4 12h16',minus:'M4 12h16',x:'M5 5l14 14M5 19 19 5',
 layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 monitor:'M2 4h20v13H2z M12 17v4 M7 21h10',
 frame:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M7 8h10v8H7z',
 expand:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 play:'M7 4l13 8-13 8z',pause:'M8 5v14M16 5v14',prev:'M5 5v14 M19 5 8 12l11 7z',next:'M19 5v14 M5 5l11 7-11 7z',
 cube:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10',
 camera:'M2 6h13v12H2z M15 10l7-4v12l-7-4',sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0 M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 timeline:'M2 4h20v16H2z M6 9h12M6 15h5m3 0h4',chat:'M3 4h18v13H9l-6 5z M7 9h10M7 13h6',
 cut:'M9 6a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M9 18a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M8 8l13 13M8 16 21 3',
 eye:'M2 12q10-15 20 0-10 15-20 0 M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',hide:'M3 3l18 18 M3 12q6 9 13 5M8 7q7-5 14 5l-2 3',
 trash:'M3 6h18 M6 6l1 15h10l1-15 M10 10v7m4-7v7M9 6V3h6v3',
 audio:'M3 10v4m4-9v14M12 2v20M17 6v12m4-8v4',
 set:'M3 4h18v16H3z M3 16l6-6 4 5 3-3 5 5M15 8h1',
 key:'M12 2l9 10-9 10-9-10Z M8 12h8 M12 8v8',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',person:'M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21v-2q0-5 8-5t8 5z'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ic"><path d="'+icons[n]+'"/></svg>';
for(const el of all('[data-i]')){
  el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));
  if(el.title)el.setAttribute('aria-label',el.title);
}
const esc=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const button=(id,label,symbol='',css='wide')=>'<button id="'+id+'" class="'+css+'">'+(symbol?icon(symbol):'')+esc(label)+'</button>';
const group=text=>'<div class="group">'+text+'</div>';
const note=text=>'<div class="note">'+esc(text)+'</div>';
const field=(id,label,v,type='text',extra='')=>'<label class="split"><span>'+label+'</span><input id="'+id+'" type="'+type+'" '+(type==='checkbox'?(v?'checked':''):'value="'+esc(v)+'"')+' '+extra+'></label>';
const num=(id,label,v,a,b,s=1)=>field(id,label,+v.toFixed(3),'number','min="'+a+'" max="'+b+'" step="'+s+'"');
const sel=(id,label,v,options)=>'<label class="split"><span>'+label+'</span><select id="'+id+'">'+options.map(opt=>{
  const [value,text]=Array.isArray(opt)?opt:[opt,opt[0].toUpperCase()+opt.slice(1)];
  return '<option value="'+esc(value)+'" '+(v===value?'selected':'')+'>'+esc(text)+'</option>';
}).join('')+'</select></label>';
const avatar=o=>{
  if(!o.actor)return '<span class="avatar">'+icon(o.type==='set'?'set':'cube')+'</span>';
  const {skin,hair,outfit,face}=o.actor;
  return '<span class="avatar"><svg viewBox="0 0 36 36"><rect width="36" height="36" fill="'+outfit.top+'" opacity=".29"/><rect x="3" y="27" width="30" height="15" rx="5" fill="'+outfit.top+'"/><rect x="8" y="7" width="20" height="22" rx="5" fill="'+skin+'"/><path fill="'+hair.color+'" d="M6 17 5 8l4 1L8 4l8 2 7-4-1 3q12-2 8 12l-5-6-3 3-3-4-8 4v-2z"/><path d="M14 18v2m8-2v2m-7 4q3 2 6 0" stroke="#321b25" stroke-linecap="round" stroke-width="1.6" fill="none"/>'+(face.glasses==='none'?'':'<g fill="none" stroke="#25172a"><circle cx="13" cy="19" r="4"/><circle cx="23" cy="19" r="4"/></g>')+'</svg></span>';
};
const canvas=$('#stage'),modal=$('#modal'),info=$('#toast');
let timeout;
function toast(msg){
  info.textContent=msg;info.hidden=false;clearTimeout(timeout);
  timeout=setTimeout(()=>info.hidden=true,4100);
}
function error(e){
  const msg=e.message||String(e);
  if(modal.open){$('#heading').textContent='Periksa kembali';$('#content').innerHTML=note(msg)}
  else toast(msg);
}
function dialog(title,html){
  $('#heading').textContent=title;$('#content').innerHTML=html;
  if(!modal.open)modal.showModal();
}
const guard=fn=>async(...args)=>{try{await fn(...args)}catch(e){error(e)}};
const click=(id,fn)=>{$('#'+id).onclick=guard(fn)};
const on=(id,fn)=>{$('#'+id).onchange=guard(e=>{
  const el=e.target;
  return fn(el.type==='number'?el.valueAsNumber:el.type==='checkbox'?el.checked:el.value);
})};
let p=validate(starter(data)),media=await prepare(p);
const view=stage(canvas);
if(!window.VideoEncoder||!window.AudioEncoder)
  $('#export').title='Simpan JSON dan gunakan ekspor FFmpeg bila WebCodecs tidak tersedia.';
let frame=0,selected='jalu',tab='object',lineId=null,zoom=1,clock=null,busy=false,cancelled=false;
const back=[],forward=[];
const id=()=> 'i'+crypto.getRandomValues(new Uint32Array(2)).join('');
const object=()=>p.objects.find(o=>o.id===selected);
const shotNow=()=>current(p.shots,frame);
const lineNow=()=>p.lines.find(l=>l.id===lineId);
const stamp=f=>[Math.floor(f/1440),Math.floor(f/24)%60,f%24].map(x=>String(x).padStart(2,'0')).join(':');
const actorList=()=>p.objects.filter(o=>o.actor);
function draw(){
  view.draw(p,media,frame);
  $('#clock').innerHTML='<b>'+stamp(frame)+'</b> / '+stamp(p.frames);
  $('#shotname').textContent=shotNow().name;
  $('#frame').textContent='Frame '+frame+' / '+(p.frames-1);
  if($('#head'))$('#head').style.left=frame*100/p.frames+'%';
  if(clock&&zoom>1){
    const track=$('#scrollTime'),x=$('#time').offsetWidth*frame/p.frames;
    if(x<track.scrollLeft||x>track.scrollLeft+track.clientWidth-8)track.scrollLeft=x;
  }
}
function pause(){clock=null;stop();$('#play').innerHTML=icon('play')}
function seek(f,refresh=true){
  pause();frame=Math.max(0,Math.min(p.frames-1,Math.round(f)));
  draw();if(refresh)inspect();
}
function playback(){
  if(clock){pause();inspect();return}
  if(frame===p.frames-1)frame=0;
  clock=play(media.mix,frame);$('#play').innerHTML=icon('pause');
  const playing=clock;
  function tick(){
    if(clock!==playing)return;
    const f=clock();
    if(f>=p.frames){seek(p.frames-1);return}
    if(f!==frame){frame=f;draw()}
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
function refresh(){
  if(!object())selected=p.objects[0]?.id;
  if(tab==='line'&&!lineNow())tab='object';
  frame=Math.min(frame,p.frames-1);
  $('#undo').disabled=!back.length;$('#redo').disabled=!forward.length;
  $('#title').value=p.title;view.sync(p);layers();inspect();timeline();draw();
}
async function replace(next,{record=true,sound=true}={}){
  if(busy)throw new Error('Tunggu proses sebelumnya.');
  pause();busy=true;
  try{
    validate(next);
    if(new Blob([JSON.stringify(next,null,2)]).size>96000000)
      throw new Error('Ukuran JSON di atas 96 MB. Gunakan klip yang lebih pendek.');
    const track=sound?await prepare(next):media;
    if(record){back.push(p);if(back.length>24)back.shift();forward.length=0}
    p=next;media=track;refresh();
  }finally{busy=false}
}
async function update(change,sound=false){
  const next=structuredClone(p);
  try{change(next);await replace(next,{sound})}
  catch(e){refresh();error(e)}
}
async function history(from,to){
  if(!from.length||busy)return;
  const next=from.pop();to.push(p);await replace(next,{record:false});
}
function choose(id,name='object'){
  pause();selected=id;tab=name;layers();inspect();timeline();draw();
}
function layers(){
  const row=o=>'<div class="row '+(tab==='object'&&o.id===selected?'selected ':'')+(o.visible?'':'off')+'"><button data-object="'+o.id+'">'+avatar(o)+'<span>'+esc(o.name)+'</span></button><button title="Tampilkan atau sembunyikan" data-eye="'+o.id+'">'+icon(o.visible?'eye':'hide')+'</button></div>';
  const list=actorList();
  $('#layers').innerHTML=group('Karakter <span>'+list.length+'</span>')+list.map(row).join('')+
    group('Properti <span>'+(p.objects.length-list.length)+'</span>')+p.objects.filter(o=>!o.actor).map(row).join('')+
    group('Lingkungan')+'<div class="row"><button id="environment">'+avatar({type:'set'})+p.set+'</button></div>';
  all('[data-object]').forEach(b=>b.onclick=()=>choose(b.dataset.object));
  all('[data-eye]').forEach(b=>b.onclick=()=>update(d=>{
    const o=d.objects.find(v=>v.id===b.dataset.eye);o.visible=!o.visible;
  }));
  click('environment',()=>choose(selected,'mix'));
}
function changeKey(fn){
  update(d=>{
    const o=d.objects.find(o=>o.id===selected);
    let k=o.keys.find(k=>k.f===frame);
    if(!k){k=poseAt(o,frame);o.keys.push(k);o.keys.sort((a,b)=>a.f-b.f)}
    fn(k);
  });
}
function inspect(){
  const el=$('#inspect'),o=object(),c=shotNow(),l=lineNow();
  all('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  if(tab==='object'){
    if(!o){el.innerHTML=note('Tambahkan karakter atau properti ke panggung.')+button('first','Tambah objek','plus');click('first',add);return}
    const k=poseAt(o,frame),exact=o.keys.some(k=>k.f===frame),a=o.actor;
    el.innerHTML='<div class="person">'+avatar(o)+'<input id="name" value="'+esc(o.name)+'" aria-label="Nama objek" maxlength="40"><button id="duplicate" title="Duplikat">'+icon('copy')+'</button></div>'+
      group('Transformasi')+'<div class="vector">'+['x','y','z'].map(axis=>'<label><i>'+axis.toUpperCase()+'</i><input aria-label="Posisi '+axis+'" type="number" step=".05" id="'+axis+'" value="'+(+k[axis].toFixed(3))+'"></label>').join('')+'</div>'+
      num('yaw','Rotasi (°)',k.yaw,-360,360,5)+
      (a?sel('action','Gerakan',k.action,actions)+sel('mood','Ekspresi',k.mood,moods):'')+
      button('mark',(exact?(frame?'Hapus pose':'Pose awal'):'Tambah pose')+' · '+frame,'key','wide key')+
      (a?group('Karakter')+field('top','Hoodie',a.outfit.top,'color')+field('pants','Celana',a.outfit.pants,'color')+
        field('skin','Kulit',a.skin,'color')+field('hair','Warna rambut',a.hair.color,'color')+
        sel('style','Rambut',a.hair.top,['messy','flat','spiky','curly','quiff','mohawk','bun'])+
        sel('glasses','Kacamata',a.face.glasses,[['none','Tanpa'],['round','Bulat'],['square','Kotak']])+
        num('scale','Skala',a.scale,.25,4,.05):'')+
      note('Perubahan posisi disimpan sebagai pose pada frame aktif.')+
      button('remove','Hapus objek','trash','wide danger');
    for(const field of ['x','y','z','yaw',...(a?['action','mood']:[])])on(field,v=>changeKey(k=>k[field]=v));
    const item=d=>d.objects.find(v=>v.id===o.id);
    on('name',v=>update(d=>item(d).name=v.trim()));
    if(a)for(const prop of ['top','pants','hair','skin','style','glasses','scale'])on(prop,v=>update(d=>{
      const actor=item(d).actor;
      if(['top','pants'].includes(prop))actor.outfit[prop]=v;
      else if(prop==='hair')actor.hair.color=v;
      else if(prop==='style')actor.hair.top=v;
      else if(prop==='glasses')actor.face.glasses=v;
      else actor[prop]=v;
      actor.revision++;
    }));
    $('#mark').disabled=!frame;
    click('mark',()=>exact?update(d=>item(d).keys=item(d).keys.filter(k=>k.f!==frame)):changeKey(()=>{}));
    click('duplicate',()=>{
      const copy=structuredClone(o);copy.id=id();copy.name=(o.name+' 2').slice(0,40);
      if(copy.actor)copy.actor.id=copy.id;
      for(const k of copy.keys)k.x+=.58;
      selected=copy.id;update(d=>d.objects.push(copy));
    });
    click('remove',()=>confirmBox('Hapus '+o.name+'?', 'Dialog milik tokoh ini ikut dihapus. Kamu bisa mengurungkan perubahan.',()=>{
      update(d=>{d.objects=d.objects.filter(v=>v.id!==o.id);d.lines=d.lines.filter(v=>v.role!==o.id)},true);
    }));
  }else if(tab==='camera'){
    el.innerHTML=group('Kamera aktif')+field('name','Nama',c.name)+num('at','Frame awal',c.f,0,p.frames-1)+
      num('cx','Sasaran X',c.x,-30,30,.1)+num('cz','Tinggi',c.z,-10,30,.05)+num('dist','Jarak',c.d,.75,30,.1)+
      num('angle','Sudut (°)',c.angle,-180,180,5)+num('push','Gerak maju',c.push,-2,2,.05)+
      button('split','Potong di frame '+frame,'cut')+button('delshot','Hapus bidikan','trash','wide danger')+
      note('Tinggi dan jarak dalam meter. Gerak maju negatif menjauhkan kamera.');
    for(const [k,n] of Object.entries({name:'name',at:'f',cx:'x',cz:'z',dist:'d',angle:'angle',push:'push'}))
      on(k,v=>update(d=>{
        d.shots.find(s=>s.f===c.f)[n]=v;
        d.shots.sort((a,b)=>a.f-b.f);
        if(n==='f'&&Number.isInteger(v)&&v>=0&&v<p.frames)frame=v;
      }));
    $('#at').disabled=$('#delshot').disabled=!c.f;
    click('split',cut);
    click('delshot',()=>update(d=>d.shots=d.shots.filter(v=>v.f!==c.f)));
  }else if(tab==='mix'){
    el.innerHTML=group('Proyek')+num('frames','Jumlah frame',p.frames,24,7200)+sel('set','Lokasi',p.set,['Kedai Sore','Lapangan','Kosong'])+
      group('Cahaya dan efek')+sel('look','Suasana',p.look,looks)+num('exposure','Eksposur',p.exposure,.2,2.5,.05)+num('vignette','Vinyet',p.vignette,0,1,.05)+
      field('subtitles','Subtitle',p.subtitles,'checkbox')+group('Audio')+num('volume','Volume utama',p.volume,0,2,.05)+
      (p.music?note(p.music.name)+num('musicAt','Mulai',p.music.start,0,p.frames-1)+num('gain','Volume latar',p.music.volume,0,2,.05)+button('delAudio','Lepas audio','trash'):'')+
      button('bg','Impor audio latar','audio')+note('Gunakan audio milikmu atau yang izinnya sesuai.');
    for(const field of ['set','look','exposure','vignette','volume','frames','subtitles'])
      on(field,v=>update(d=>d[field]=v,['volume','frames'].includes(field)));
    if(p.music){
      on('musicAt',v=>update(d=>d.music.start=v,true));
      on('gain',v=>update(d=>d.music.volume=v,true));
      click('delAudio',()=>update(d=>d.music=null,true));
    }
    click('bg',()=>importAudio(null));
  }else if(l){
    el.innerHTML=group('Dialog')+sel('role','Pembicara',l.role,actorList().map(o=>[o.id,o.name]))+
      '<input id="text" aria-label="Subtitle" maxlength="220" value="'+esc(l.text)+'">'+
      num('start','Mulai',l.start,0,p.frames-1)+num('end','Akhir',l.end,1,p.frames)+
      sel('emotion','Ekspresi',l.emotion,moods)+num('gain','Volume',l.volume,0,2,.05)+
      button('voice',l.audio?'Ganti rekaman':'Impor rekaman','audio')+
      (l.audio?button('silence','Lepas rekaman','minus'):'')+note('Teks mengatur subtitle. Ganti rekaman bila ucapan berubah. Gerak bibir mengikuti audio.')+
      button('delLine','Hapus dialog','trash','wide danger');
    const cue=d=>d.lines.find(v=>v.id===l.id);
    for(const k of ['role','text','start','end','emotion','gain'])on(k,v=>update(d=>cue(d)[k==='gain'?'volume':k]=v,true));
    click('voice',()=>importAudio(l.id));
    if(l.audio)click('silence',()=>update(d=>Object.assign(cue(d),{audio:'',marks:[]}),true));
    click('delLine',()=>update(d=>d.lines=d.lines.filter(v=>v.id!==l.id),true));
  }
}

let lastMix,wavePath;
function waveform(){
  if(lastMix===media.mix)return wavePath;
  lastMix=media.mix;
  const step=lastMix.length/1200;
  let path='';
  for(let i=0;i<1200;i++){
    let peak=0;
    for(let n=Math.floor(i*step);n<(i+1)*step&&n<lastMix.length;n++)
      peak=Math.max(peak,Math.abs(lastMix[n]));
    const a=Math.min(15,Math.ceil(peak*23));
    path+='M'+i+' '+(16-a)+'v'+(a*2+1);
  }
  return wavePath='<svg class="audio" viewBox="0 0 1200 33" preserveAspectRatio="none"><path stroke="currentColor" d="'+path+'"/></svg>';
}
const pct=f=>f*100/p.frames+'%';
function timeline(){
  const time=$('#time');
  time.style.width=zoom*100+'%';
  $('#zoom').textContent=zoom*100+'%';
  let ruler='',ticks='';
  const step=Math.max(1,Math.ceil(p.frames/(fps*10*zoom)))*fps;
  for(let f=0;f<p.frames;f+=step){
    ruler+='<span style="left:'+pct(f)+'">'+f/fps+' s</span>';
    ticks+='<div class="tick" style="left:'+pct(f)+'"></div>';
  }
  let names='<div class="ruler"></div>',html='<div class="ruler">'+ruler+'</div>'+ticks;
  function row(n,label,symbol,inside){
    names+='<button data-track="'+n+'">'+icon(symbol)+esc(label)+'</button>';
    html+='<div class="track" data-track="'+n+'">'+inside+'</div>';
  }
  const clip=(a,b,label,css,attr)=>'<button '+attr+' title="'+esc(label)+'" class="clip '+css+'" style="left:'+pct(a)+';width:'+pct(b-a)+'"><i></i>'+esc(label)+'</button>';
  row('cam', 'Kamera','camera',p.shots.map((c,i)=>clip(c.f,p.shots[i+1]?.f??p.frames,c.name,'cam','data-f="'+c.f+'"')).join(''));
  for(const [i,o] of actorList().entries()){
    row('o-'+o.id,o.name,'person',p.lines.filter(l=>l.role===o.id).map(l=>
      clip(l.start,l.end,l.text,'actor c'+(i%3+1)+(lineId===l.id&&tab==='line'?' active':''),'data-line="'+l.id+'"')).join(''));
  }
  const o=object();
  if(o?.keys.length>1)row('o-'+o.id,'Pose · '+o.name,'key',o.keys.map((k,i)=>
    clip(k.f,o.keys[i+1]?.f??p.frames,k.f+' · '+k.action,'actor','data-f="'+k.f+'"')).join(''));
  row('sound','Audio','audio',waveform());
  $('#names').innerHTML=names;time.innerHTML=html+'<div id="head" style="left:'+pct(frame)+'"></div>';
}
function scrub(e){
  const rect=$('#time').getBoundingClientRect();
  seek((e.clientX-rect.left)*p.frames/rect.width);
}
$('#time').onpointerdown=e=>{
  if(!e.target.closest('.ruler'))return;
  e.currentTarget.setPointerCapture(e.pointerId);scrub(e);
};
$('#time').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))scrub(e)};
$('#tracks').onclick=e=>{
  const row=e.target.closest('[data-track]');
  if(!row)return;
  const part=e.target.closest('.clip')?.dataset,n=row.dataset.track;
  if(part?.line){
    lineId=part.line;frame=lineNow().start;
    choose(lineNow().role,'line');return;
  }
  if(part?.f!==undefined)frame=+part.f;
  else if(row.classList.contains('track'))scrub(e);
  if(n==='cam'||n==='sound')choose(selected,n==='cam'?'camera':'mix');
  else choose(n.slice(2));
};
function cut(){
  pause();tab='camera';
  if(shotNow().f===frame){refresh();return}
  update(d=>{
    d.shots.push({...shotNow(),f:frame,name:'Kamera '+(d.shots.length+1)});
    d.shots.sort((a,b)=>a.f-b.f);
  });
}
function add(){
  pause();
  dialog('Tambah objek',group('Karakter')+'<div class="grid">'+['Jalu','Nara'].map((n,i)=>
    button('actor'+i,n,'person','')).join('')+'</div>'+group('Properti')+'<div class="grid">'+
    types.map(t=>button('add-'+t,t[0].toUpperCase()+t.slice(1),'','')).join('')+'</div>');
  function create(name,type,actor){
    modal.close();tab='object';selected=id();
    if(actor)actor.id=selected;
    update(d=>d.objects.push({name,id:selected,type,visible:true,keys:[key()],...(actor?{actor}:{})}));
  }
  for(const [i,a] of data.profiles.entries())click('actor'+i,()=>create(i?'Nara':'Jalu','tokoh',structuredClone(a)));
  for(const t of types)click('add-'+t,()=>create(t[0].toUpperCase()+t.slice(1),t));
}
function confirmBox(title,msg,fn){
  pause();dialog(title,note(msg)+button('yes','Lanjutkan','','primary'));
  click('yes',()=>{modal.close();return fn()});
}
function file(accept,fn){
  pause();
  const picker=$('#picker');picker.value='';picker.accept=accept;
  picker.onchange=guard(async()=>{
    const f=picker.files[0];
    if(f)await fn(f);
  });
  picker.click();
}
function importAudio(lid){
  file('audio/*',async f=>{
    if(f.size>18000000)throw new Error('Maksimum 18 MB per rekaman.');
    const audio=encodeBytes(await f.arrayBuffer()),samples=await decode(audio);
    await update(d=>{
      if(!lid)d.music={name:f.name,start:frame,volume:.35,audio};
      else{
        const l=d.lines.find(l=>l.id===lid);
        Object.assign(l,{audio,marks:[],end:Math.min(p.frames,l.start+Math.ceil(samples.length/2000))});
      }
    },true);
  });
}
const qc=()=>[...issues(p),...media.warnings,...view.check(p,media)];
const slug=()=>p.title.replace(/[^a-zA-Z0-9-]+/g,'-').slice(0,64)||'rex';
const save=()=>download(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}),slug()+'.json');
async function load(project){
  await replace(project);
  frame=0;selected=p.objects[0]?.id;tab='object';lineId=null;zoom=1;refresh();
}
click('new',()=>confirmBox('Mulai proyek kosong?','Simpan JSON untuk menyimpan pekerjaanmu sebelum melanjutkan.',()=>load(starter(data,true))));
click('save',save);
click('open',()=>file('.json',async f=>{
  if(f.size>96000000)throw new Error('Batas ukuran proyek 96 MB.');
  await load(JSON.parse(await f.text()));
}));
click('undo',()=>history(back,forward));click('redo',()=>history(forward,back));
click('add',add);click('cut',cut);
on('title',v=>update(d=>d.title=v.trim()));
for(const b of all('[data-tab]'))b.onclick=()=>choose(selected,b.dataset.tab);
click('line',()=>{
  pause();
  const a=object()?.actor?object():actorList()[0];
  if(!a){toast('Tambahkan karakter lebih dulu.');add();return}
  lineId=id();selected=a.id;tab='line';
  update(d=>d.lines.push({id:lineId,role:a.id,text:'Dialog baru',start:frame,end:Math.min(frame+36,d.frames),
    emotion:'netral',audio:'',marks:[],volume:1}),true);
});
click('prev',()=>seek(frame-1));click('next',()=>seek(frame+1));click('play',playback);
click('minus',()=>{zoom=Math.max(1,zoom/2);timeline()});
click('plus',()=>{zoom=Math.min(32,zoom*2);timeline()});
click('guides',()=>$('#safe').hidden=!$('#safe').hidden);
click('expand',()=>document.body.classList.toggle('big'));
canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect();
  const n=view.pick(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
  if(n)choose(n);
};
click('qc',()=>{
  pause();const messages=qc();draw();
  dialog('Pemeriksaan · '+p.frames+' frame',messages.map(note).join('')||note('Tidak ada masalah terdeteksi pada pemeriksaan otomatis.')+
    note('Putar ulang untuk memastikan gerak, kontak objek, suara dan framing sesuai.'));
});
$('#skills small').textContent=data.skills.length;
click('skills',()=>{
  pause();dialog('Pustaka skill',note('Panduan untuk AI agent. Tautan membuka GitHub dan memerlukan internet.')+
    '<input id="filter" placeholder="Cari skill…" aria-label="Cari skill"><div id="library"></div>');
  const filter=$('#filter');
  (filter.oninput=()=>$('#library').innerHTML=data.skills.filter(v=>v.join(' ').toLowerCase().includes(filter.value.toLowerCase()))
    .map(([name,desc])=>'<p><a rel="noopener noreferrer" target="_blank" href="https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/tree/v3.0.0/skills/'+encodeURIComponent(name)+'">'+esc(name)+'</a>'+note(desc)+'</p>').join(''))();
});
click('close',()=>{if(busy)cancelled=true;else modal.close()});
modal.oncancel=e=>{if(busy){e.preventDefault();cancelled=true}};
click('export',()=>{
  pause();
  dialog('Ekspor MP4',sel('width','Ukuran','1280',[512,768,1280,1920].map(w=>[String(w),w+' × '+w*9/16]))+
    note('24 fps · H.264 · '+(p.frames/fps).toFixed(2)+' detik. Biarkan tab tetap aktif selama ekspor.')+button('go','Mulai ekspor','export','primary'));
  click('go',async()=>{
    const w=+$('#width').value,old=canvas.width;
    busy=true;cancelled=false;
    try{
      dialog('Mengekspor MP4','<progress id="progress" max="'+p.frames+'" value="0"></progress><p id="status">Menyiapkan enkoder…</p>'+button('cancel','Batalkan'));
      click('cancel',()=>cancelled=true);
      view.resize(w);
      const blob=await mp4(canvas,f=>view.draw(p,media,f),media.mix,(f,n)=>{
        $('#progress').value=f;$('#status').textContent='Frame '+f+' / '+n;
      },()=>cancelled);
      download(blob,slug()+'.mp4');modal.close();toast('Ekspor selesai. Periksa unduhan.');
    }finally{busy=false;view.resize(old);draw()}
  });
});
window.addEventListener('keydown',e=>{
  if(busy||modal.open||e.target.matches('input,select,textarea'))return;
  if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='s'){e.preventDefault();save()}
    if(e.key.toLowerCase()==='z'){e.preventDefault();$('#'+(e.shiftKey?'redo':'undo')).click()}
  }else if(e.code==='Space'){e.preventDefault();playback()}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(frame+(e.key==='ArrowRight'?1:-1))}
  else if(e.key==='Escape')document.body.classList.remove('big');
});
refresh();info.hidden=true;
window.setAnimationTime=s=>seek(s*fps);
window.studio={load,project:()=>structuredClone(p),qc,size:view.resize,
  frame:f=>{view.draw(p,media,f);return canvas.toDataURL('image/jpeg',.97).split(',')[1]},
  sound:()=>encodeBytes(media.mix.buffer)};
window.isReady=true;
