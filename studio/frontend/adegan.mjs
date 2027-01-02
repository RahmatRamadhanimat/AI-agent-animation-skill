import {choices,collection,lookFor} from './variasi.mjs';
import {rigLabels,dimensionsFor,factors} from './adaptor.mjs';
import {visualStyles,withStyle} from './gaya.mjs';
import {openInteractions} from './panel-interaksi.mjs';
import {episodeDialog} from './panel-naskah.mjs';
import {exampleScript,fromScript} from './naskah.mjs';
import {projectAt,sceneAt} from './proyek.mjs';
import {openActing} from './panel-akting.mjs';
import {actingAt,forgetTarget} from './lakon.mjs';
import {defaults,moodsFX,effectsFX,validateFilm} from './film.mjs';
import {openMixer} from './mixer.mjs';
import {setMark,shapes,wav,suggestEmotion} from './suara.mjs';
import {planDialogue,planScenes,kinds,styles,shotLabel} from './sinematik.mjs';
import {validVoice,voiceFor,fps,key,shot,starter,validate,poseAt,current,issues,types,looks,sets,moods,actions,aspects,aspectKeys,dimensions,easings,easingLabels,easeValue,extractFrame} from './proyek.mjs';
import {prepare,play,stop,download,encodeBytes,decode,mp4} from './media.mjs';
import {stage,createCharPreview,floorAt} from './panggung.mjs';
import {saveAutosave,loadAutosave,clearAutosave,loadPrefs,savePrefs,formatTimeAgo} from './penyimpanan.mjs';
import {ACCESSORIES,OUTFIT_PRESETS} from './aksesori.mjs';
import {BUILTIN_CHARACTERS,loadLibrary,saveCharacter,deleteCharacter,exportCharacterJson,parseCharacterJson,randomizeLook,charToObject} from './karakter.mjs';
import {ANIMATION_LIBRARY,ANIMATION_CATEGORIES,getAnimMeta} from './animasi.mjs';
import {WORLD_TEMPLATES,EXTRA_PROPS,PAINT_DEFAULTS} from './dunia.mjs';

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],data=window.studioData;
const icons={
  file:'M5 3h9l5 5v13H5z M13 3v6h6 M9 15h6 M12 12v6',
  folder:'M3 19V5h7l2 3h9v3H6L3 19h16l3-8',
  save:'M4 3h13l4 4v14H3V3z M7 3v6h9V3 M7 21v-8h10v8',
  undo:'M9 5 3 11l6 6 M3 11h11q7 0 7 8',
  redo:'M15 5l6 6-6 6 M21 11H10q-7 0-7 8',
  pen:'M4 16 16 4l4 4L8 20l-5 1z M14 6l4 4',
  check:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6z M8 12l3 3 5-6',
  export:'M12 16V3m-5 5 5-5 5 5 M4 14v6h16v-6',
  plus:'M12 4v16 M4 12h16',
  minus:'M4 12h16',
  x:'M5 5l14 14M5 19 19 5',
  layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  monitor:'M2 4h20v13H2z M12 17v4 M7 21h10',
  frame:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6 M7 8h10v8H7z',
  expand:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  play:'M7 4l13 8-13 8z',
  pause:'M8 5v14M16 5v14',
  prev:'M5 5v14 M19 5 8 12l11 7z',
  next:'M19 5v14 M5 5l11 7-11 7z',
  home:'M18 5v14 M14 12 6 6v12z',
  end:'M6 5v14 M10 12l8-6v12z',
  loop:'M17 2l4 4-4 4 M3 11V9a4 4 0 0 1 4-4h14 M7 22l-4-4 4-4 M21 13v2a4 4 0 0 1-4 4H3',
  cube:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10',
  camera:'M2 6h13v12H2z M15 10l7-4v12l-7-4',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0 M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  timeline:'M2 4h20v16H2z M6 9h12M6 15h5m3 0h4',
  chat:'M3 4h18v13H9l-6 5z M7 9h10M7 13h6',
  cut:'M9 6a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M9 18a3 3 0 1 0-6 0 3 3 0 1 0 6 0 M8 8l13 13M8 16 21 3',
  eye:'M2 12q10-15 20 0-10 15-20 0 M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  hide:'M3 3l18 18 M3 12q6 9 13 5M8 7q7-5 14 5l-2 3',
  lock:'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  unlock:'M6 11h12v10H6z M8 11V7a4 4 0 0 1 7.6-1.7',
  trash:'M3 6h18 M6 6l1 15h10l1-15 M10 10v7m4-7v7M9 6V3h6v3',
  audio:'M3 10v4m4-9v14M12 2v20M17 6v12m4-8v4',
  set:'M3 4h18v16H3z M3 16l6-6 4 5 3-3 5 5M15 8h1',
  key:'M12 2l9 10-9 10-9-10Z',
  copy:'M8 8h13v13H8zM16 5V3H3v13h2',
  paste:'M8 4h8v3H8z M6 6H4v15h16V6h-2 M9 13h6 M9 17h4',
  person:'M16 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21v-2q0-5 8-5t8 5z',
  cursor:'M5 3l14 9-6 2-2 6z',
  move:'M12 2v20M2 12h20 M12 2l-3 3m3-3 3 3 M12 22l-3-3m3 3 3-3 M2 12l3-3m-3 3 3 3 M22 12l-3-3m3 3-3 3',
  rotate:'M21 12a9 9 0 1 1-2.64-6.36 M21 3v6h-6',
  scale:'M15 3h6v6 M9 21H3v-6 M21 3l-7 7 M3 21l7-7',
  grid:'M3 3h18v18H3z M3 9h18M3 15h18M9 3v18M15 3v18',
  magnet:'M6 3v8a6 6 0 0 0 12 0V3 M6 7h4 M14 7h4',
  help:'M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.3-1.5 2.5 M12 17h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
  left:'M15 6l-6 6 6 6',
  right:'M9 6l6 6-6 6',
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ic"><path d="'+(icons[n]||icons.cube)+'"/></svg>';
for(const el of all('[data-i]')){
  el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));
  if(el.title&&!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.title);
}
const esc=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const button=(id,label,symbol='',css='wide')=>'<button id="'+id+'" type="button" class="'+css+'">'+(symbol?icon(symbol):'')+esc(label)+'</button>';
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
function easingSvg(type){
  const pts=[];
  for(let i=0;i<=28;i++){
    const r=i/28,v=easeValue(type,r);
    const x=6+r*64,y=36-v*28;
    pts.push(x.toFixed(1)+','+y.toFixed(1));
  }
  return '<svg viewBox="0 0 76 44" aria-hidden="true"><rect x="6" y="8" width="64" height="28" fill="none" stroke="#2b2f42" stroke-dasharray="2 2"/><polyline fill="none" stroke="#a78bfa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="'+pts.join(' ')+'"/><circle cx="6" cy="36" r="2.5" fill="#5eead4"/><circle cx="70" cy="8" r="2.5" fill="#fde047"/></svg>';
}

const canvas=$('#stage'),modal=$('#modal'),info=$('#toast'),hud=$('#hud-readout');
let timeout;
function toast(msg){
  info.textContent=msg;info.hidden=false;clearTimeout(timeout);
  timeout=setTimeout(()=>info.hidden=true,3800);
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
const click=(id,fn)=>{const el=$('#'+id);if(el)el.onclick=guard(fn)};
const on=(id,fn)=>{const el=$('#'+id);if(el)el.onchange=guard(e=>{
  const t=e.target;
  return fn(t.type==='number'?t.valueAsNumber:t.type==='checkbox'?t.checked:t.value);
})};

// Load preferences & initialize state
const prefs=loadPrefs();
let p=validate(starter(data)),media=await prepare(p);
const view=stage(canvas);
view.setQuality(prefs.quality);
view.setGrid(prefs.grid);
if(!window.VideoEncoder||!window.AudioEncoder)
  $('#export').title='Simpan JSON dan gunakan ekspor FFmpeg bila WebCodecs tidak tersedia.';

let frame=0,selected='jalu',tab='object',leftTab='scene',lineId=null,zoom=1,clock=null,busy=false,cancelled=false;
let loopPlay=false,snapOn=prefs.snap,poseClip=null,dirty=false,autoTimer=null,lastSavedText='';
const back=[],forward=[];
const MAX_HIST=50;
const id=()=> 'i'+crypto.getRandomValues(new Uint32Array(2)).join('');
const object=()=>p.objects.find(o=>o.id===selected);
const shotNow=()=>current(p.shots,frame);
const lineNow=()=>p.lines.find(l=>l.id===lineId);
const stamp=f=>[Math.floor(f/1440),Math.floor(f/24)%60,f%24].map(x=>String(x).padStart(2,'0')).join(':');
const actorList=()=>p.objects.filter(o=>o.actor);
const qualityLabel=q=>q==='low'?'Kentang':q==='medium'?'Sedang':'Tinggi';

// Autosave helpers
function setStatus(text,isDirty=false){
  const el=$('#autosave-status');
  if(!el)return;
  el.textContent=text;
  el.classList.toggle('dirty',isDirty);
}
function scheduleAutosave(){
  dirty=true;
  setStatus('Belum disimpan',true);
  clearTimeout(autoTimer);
  autoTimer=setTimeout(async()=>{
    setStatus('Menyimpan…',true);
    const snapshot=p,ts=await saveAutosave(snapshot);
    if(p!==snapshot)return;
    if(ts){
      dirty=false;
      lastSavedText='Otomatis '+formatTimeAgo(ts);
      setStatus(lastSavedText,false);
    }else{
      setStatus('Gagal menyimpan · unduh JSON',true);
    }
  },1400);
}
setInterval(async()=>{
  if(!dirty||busy)return;
  const snapshot=p,ts=await saveAutosave(snapshot);
  if(ts&&p===snapshot){dirty=false;lastSavedText='Otomatis '+formatTimeAgo(ts);setStatus(lastSavedText,false)}
},30000);

// Aspect ratio visual sync
function syncAspectUI(){
  const asp=p.aspect||'16:9';
  const cfg=aspects[asp]||aspects['16:9'];
  const img=$('#image');
  img.style.setProperty('--ratio',cfg.w+'/'+cfg.h);
  img.style.setProperty('--ratio-num',String(cfg.w/cfg.h));
  $('#aspect-quick').value=asp;
  $('#ratio-chip').textContent=asp;
  $('#rate-info').textContent=asp+'  ·  24 fps';
  $('#safe').classList.toggle('vertical',asp==='9:16'||asp==='4:5');
  $('#quality-quick').value=view.getQuality();
  $('#quality-chip').textContent=qualityLabel(view.getQuality());
  $('#grid-toggle').setAttribute('aria-pressed',String(view.getGrid()));
  $('#rail-snap').setAttribute('aria-pressed',String(snapOn));
  $('#snap-tl').setAttribute('aria-pressed',String(snapOn));
}

function showHud(text){
  if(!text){hud.hidden=true;return}
  hud.textContent=text;hud.hidden=false;
}

let lastScene=null;
function draw(){
  const sc=sceneAt(p,frame);
  if(p.board&&lastScene!==sc){
    lastScene=sc;layers();
    if(tab==='mix')inspect();
  }
  view.draw(p,media,frame,{selectedId:selected});
  $('#clock').innerHTML='<b>'+stamp(frame)+'</b> / '+stamp(p.frames);
  $('#shotname').textContent=(p.board?sc.name+' · ':'')+shotNow().name;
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
  // Highlight current keyframe diamond
  all('.kf-node').forEach(n=>n.classList.toggle('current',+n.dataset.f===frame&&n.dataset.obj===selected));
}
function playback(){
  if(clock){pause();inspect();return}
  if(frame===p.frames-1)frame=0;
  clock=play(media.mix,frame);$('#play').innerHTML=icon('pause');
  let playing=clock;
  function tick(){
    if(clock!==playing)return;
    const f=clock();
    if(f>=p.frames){
      if(loopPlay){frame=0;playing=clock=play(media.mix,0);draw();requestAnimationFrame(tick);return}
      seek(p.frames-1);return;
    }
    if(f!==frame){frame=f;draw()}
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function updateQcBadge(){
  const badge=$('#qc-badge');
  if(!badge)return;
  try{
    const count=issues(p).length+media.warnings.length;
    badge.hidden=count===0;
    badge.textContent=String(count);
  }catch{badge.hidden=true}
}

function refresh(){
  if(!object())selected=p.objects[0]?.id;
  if(tab==='line'&&!lineNow())tab='object';
  frame=Math.min(frame,p.frames-1);
  $('#undo').disabled=!back.length;$('#redo').disabled=!forward.length;
  $('#title').value=p.title;
  syncAspectUI();
  view.sync(p);layers();inspect();timeline();draw();updateQcBadge();
}

function pushHistory(snapshot){
  back.push(snapshot);
  if(back.length>MAX_HIST)back.shift();
  forward.length=0;
}

async function replace(next,{record=true,sound=true,autosave=true}={}){
  if(busy)throw new Error('Tunggu proses sebelumnya.');
  pause();busy=true;
  try{
    validate(next);
    if(new Blob([JSON.stringify(next,null,2)]).size>96000000)
      throw new Error('Ukuran JSON di atas 96 MB. Gunakan klip yang lebih pendek.');
    const track=sound?await prepare(next):media;
    if(record)pushHistory(p);
    p=next;media=track;refresh();
    if(autosave)scheduleAutosave();
    else{clearTimeout(autoTimer);dirty=false}
  }finally{busy=false}
}

async function update(change,sound=false){
  const next=structuredClone(p);
  try{
    change(next);
    for(const old of p.objects)if(!next.objects.some(o=>o.id===old.id)){
      for(const other of next.objects)forgetTarget(other,old.id);
      for(const s of next.board?.scenes??[])s.hidden=s.hidden.filter(id=>id!==old.id);
    }
    for(const o of p.objects)if(o.locked){
      const edited=next.objects.find(a=>a.id===o.id);
      if(!edited||JSON.stringify({...edited,locked:true,visible:o.visible})!==JSON.stringify(o))
        throw Error('Buka kunci '+o.name+' sebelum mengubahnya.');
    }
    if(next.board)for(const added of next.objects.filter(v=>!p.objects.some(o=>o.id===v.id))){
      for(const s of next.board.scenes)if(s!==sceneAt(next,frame))s.hidden.push(added.id);
    }
    validate(next);
    const fresh=next.objects.filter(o=>!o.hold&&!o.locked&&!p.objects.some(a=>a.id===o.id));
    view.place(next,media,frame,fresh.map(o=>o.id));
    await replace(next,{sound});
    return true;
  }catch(e){refresh();error(e);return false}
}

async function history(from,to){
  if(!from.length||busy)return;
  const next=from.pop();to.push(p);await replace(next,{record:false,autosave:true});
  toast(from===back?'Perubahan diurungkan.':'Perubahan diulangi.');
}

function choose(objId,name='object'){
  pause();selected=objId;tab=name;layers();inspect();timeline();draw();
}

// Left panel: Scene Outliner + Draggable Asset Palette
function layers(){
  const scene=sceneAt(p,frame);
  const visible=o=>o.visible&&!scene.hidden?.includes(o.id);
  const row=o=>{
    const locked=Boolean(o.locked);
    return '<div class="row '+(tab==='object'&&o.id===selected?'selected ':'')+(visible(o)?'':'off')+'">'+
      '<button type="button" data-object="'+o.id+'">'+avatar(o)+
      '<span class="meta"><strong>'+esc(o.name)+'</strong><small>'+o.keys.length+' key'+(o.actor?' · '+o.actor.hair.top:' · '+o.type)+'</small></span></button>'+
      '<span class="row-actions">'+
      '<button type="button" title="'+(locked?'Buka kunci':'Kunci objek')+'" data-lock="'+o.id+'">'+icon(locked?'lock':'unlock')+'</button>'+
      '<button type="button" title="Tampilkan atau sembunyikan" data-eye="'+o.id+'">'+icon(visible(o)?'eye':'hide')+'</button>'+
      '</span></div>';
  };
  const list=actorList();
  $('#layers').innerHTML=button('story-studio','Storyboard','timeline','wide key')+
    (p.board?sel('scene-picker','Adegan',String(scene.f),p.board.scenes.map((s,i)=>[String(s.f),(i+1)+' · '+s.name])):'')+
    group('Karakter <span>'+list.length+'</span>')+list.map(row).join('')+
    group('Properti <span>'+(p.objects.length-list.length)+'</span>')+p.objects.filter(o=>!o.actor).map(row).join('')+
    group('Lingkungan')+'<div class="row"><button type="button" id="environment">'+avatar({type:'set'})+'<span class="meta"><strong>'+esc(scene.set)+'</strong><small>'+esc(scene.look)+' · '+esc(p.aspect||'16:9')+'</small></span></button></div>';
  click('story-studio',storyDialog);
  on('scene-picker',v=>seek(Number(v)));
  all('[data-object]').forEach(b=>b.onclick=()=>choose(b.dataset.object));
  all('[data-eye]').forEach(b=>b.onclick=()=>update(d=>{
    const o=d.objects.find(v=>v.id===b.dataset.eye);
    if(!d.board)o.visible=!o.visible;
    else{
      const s=sceneAt(d,frame);
      if(o.visible&&!s.hidden.includes(o.id))s.hidden.push(o.id);
      else{o.visible=true;s.hidden=s.hidden.filter(id=>id!==o.id)}
    }
  }));
  all('[data-lock]').forEach(b=>b.onclick=()=>update(d=>{
    const o=d.objects.find(v=>v.id===b.dataset.lock);o.locked=!o.locked;
  }));
  click('environment',()=>choose(selected,'mix'));
}

let charLibrary=BUILTIN_CHARACTERS.map(c=>structuredClone(c));
async function refreshLibrary(){
  charLibrary=await loadLibrary();
  buildAssetPalette();
}

function buildAssetPalette(){
  const charCards=charLibrary.map((c,i)=>{
    const accTag=c.accessories?.length?' · '+c.accessories.join(', '):'';
    return '<div class="char-card" draggable="true" data-spawn-lib="'+i+'">'+
      '<button type="button" class="char-pick" title="Seret ke panggung atau klik untuk menambah '+esc(c.name)+'">'+
        avatar({actor:c.actor})+
        '<span class="meta"><strong>'+esc(c.name)+(c.builtin?'':' ★')+'</strong><small>'+esc(c.tag)+esc(accTag)+'</small></span>'+
      '</button>'+
      '<button type="button" class="char-edit" data-edit-lib="'+i+'" title="Buka '+esc(c.name)+' di Character Creator">'+icon('pen')+'</button>'+
    '</div>';
  }).join('');
  const propLabel=t=>{
    const extra=EXTRA_PROPS.find(e=>e.id===t);
    return extra?extra.label:(t[0].toUpperCase()+t.slice(1));
  };
  const propCards=types.map(t=>
    '<button type="button" class="asset-card" draggable="true" data-spawn-type="'+t+'" title="Seret ke panggung atau klik untuk menambah '+esc(propLabel(t))+'">'+icon('cube')+'<span>'+esc(propLabel(t))+'</span></button>'
  ).join('');
  const tplCards=WORLD_TEMPLATES.map(tp=>
    '<button type="button" class="anim-card" data-world-tpl="'+tp.id+'">'+
      '<span class="anim-card-top"><strong>'+esc(tp.name)+'</strong><small>'+esc(tp.set)+'</small></span>'+
      '<p>'+esc(tp.desc)+'</p>'+
    '</button>'
  ).join('');
  $('#asset-palette').innerHTML=
    '<p class="palette-hint">Seret karakter atau properti langsung ke panggung 3D, atau klik untuk menambah di pusat adegan.</p>'+
    '<button type="button" id="new-char-btn" class="char-new-btn">'+icon('plus')+'Buat Karakter Baru</button>'+
    group('Perpustakaan Karakter <span>'+charLibrary.length+'</span>')+charCards+
    group('Template Tata Dunia <span>'+WORLD_TEMPLATES.length+'</span>')+tplCards+
    group('Properti, Bangunan & Kendaraan <span>'+types.length+'</span>')+'<div class="asset-grid">'+propCards+'</div>';

  all('[data-world-tpl]').forEach(b=>b.onclick=()=>{
    const tp=WORLD_TEMPLATES.find(x=>x.id===b.dataset.worldTpl);
    if(!tp)return;
    const replaceable=p.objects.filter(o=>!o.actor&&!o.locked&&!sceneAt(p,frame).hidden?.includes(o.id));
    async function apply(replace){
      modal.close();
      const ok=await update(d=>{
        // Satu transaksi agar undo mengembalikan seluruh set, termasuk animasi.
        if(replace&&!d.board)d.objects=d.objects.filter(o=>o.actor||o.locked);
        if(replace&&d.board)sceneAt(d,frame).hidden.push(...replaceable.map(o=>o.id));
        if(d.objects.length+tp.items.length>48)throw Error('Lebih dari 48 objek. Kurangi properti atau pilih Ganti.');
        Object.assign(sceneAt(d,frame),{set:tp.set,look:tp.look});
        for(const it of tp.items){
          d.objects.push({
            id:id(),name:it.name,type:it.type,visible:true,
            keys:[key(0,it.x,it.y,Math.max(it.z,floorAt(tp.set,it.x,it.y)),it.yaw||0)],
            ...(it.paint?{paint:it.paint}:{}),
          });
        }
      });
      if(ok)toast('Tata dunia “'+tp.name+'” diterapkan.');
    }
    if(!replaceable.length)return apply(false);
    pause();
    dialog(tp.name,note('Gabungkan mempertahankan semua properti. Ganti menghapus '+replaceable.length+
      ' properti beserta animasinya. Tokoh, dialog dan objek terkunci tetap disimpan.')+
      button('tpl-merge','Gabungkan','plus','primary')+button('tpl-replace','Ganti properti','layers')+button('tpl-cancel','Batal'));
    click('tpl-merge',()=>apply(false));
    click('tpl-replace',()=>apply(true));
    click('tpl-cancel',()=>modal.close());
  });

  const spawnAt=async(kind,val,x=0,y=0)=>{
    const oid=id(),entry=charLibrary[val];
    let obj;
    if(kind==='lib'&&Number.isInteger(val)&&entry){
      obj=charToObject(entry,oid,x,y,0,0);
    }else if(kind==='type'&&types.includes(val)){
      obj={name:propLabel(val),id:oid,type:val,visible:true,keys:[key(0,+x.toFixed(2),+y.toFixed(2))]};
    }else return;
    if(!await update(d=>d.objects.push(obj)))return;
    choose(oid);
    const pos=poseAt(obj,frame);
    toast(obj.name+' ditambahkan di ('+pos.x.toFixed(1)+', '+pos.y.toFixed(1)+').');
  };
  click('new-char-btn',()=>{
    const base=structuredClone(BUILTIN_CHARACTERS[2]);
    base.uid=null;base.builtin=false;base.name='Karakter Baru';base.tag='Kustom';
    base.history=[{rev:1,at:'baru',note:'Karakter baru'}];
    openCreator(base,null);
  });
  all('[data-spawn-lib]').forEach(el=>{
    const idx=+el.dataset.spawnLib;
    el.querySelector('.char-pick').onclick=()=>spawnAt('lib',idx,0,0);
    el.ondragstart=e=>{
      e.dataTransfer.setData('application/x-rex-asset',JSON.stringify({kind:'lib',val:idx}));
      e.dataTransfer.effectAllowed='copy';
    };
  });
  all('[data-edit-lib]').forEach(el=>{
    el.onclick=e=>{
      e.stopPropagation();
      const entry=charLibrary[+el.dataset.editLib];
      if(entry)openCreator(structuredClone(entry),null);
    };
  });
  all('[data-spawn-type]').forEach(el=>{
    el.onclick=()=>spawnAt('type',el.dataset.spawnType,0,0);
    el.ondragstart=e=>{
      e.dataTransfer.setData('application/x-rex-asset',JSON.stringify({kind:'type',val:el.dataset.spawnType}));
      e.dataTransfer.effectAllowed='copy';
    };
  });
  // Drag-and-drop target on viewport #image
  const dropEl=$('#image'),zone=$('#dropzone');
  dropEl.ondragover=e=>{
    if(e.dataTransfer.types.includes('application/x-rex-asset')){
      e.preventDefault();e.dataTransfer.dropEffect='copy';zone.hidden=false;
    }
  };
  dropEl.ondragleave=e=>{if(!dropEl.contains(e.relatedTarget))zone.hidden=true};
  dropEl.ondrop=e=>{
    zone.hidden=true;
    const raw=e.dataTransfer.getData('application/x-rex-asset');
    if(!raw)return;
    e.preventDefault();
    const rect=canvas.getBoundingClientRect();
    const ndcX=2*(e.clientX-rect.left)/rect.width-1;
    const ndcY=1-2*(e.clientY-rect.top)/rect.height;
    const pt=view.gizmo.projectGround(ndcX,ndcY,0);
    let info;
    try{info=JSON.parse(raw)}catch{return}
    if(!info||typeof info!=='object')return;
    spawnAt(info.kind,info.val,pt?Math.max(-12,Math.min(12,pt.x)):0,pt?Math.max(-12,Math.min(12,pt.y)):0);
  };
}
buildAssetPalette();

let animCat='all',animQuery='';
function buildAnimPalette(){
  const host=$('#anim-palette');
  if(!host)return;
  const o=object();
  const activeAction=o?.actor?poseAt(o,frame).action:null;
  const filtered=ANIMATION_LIBRARY.filter(a=>
    (animCat==='all'||a.category===animCat)&&
    (a.label+' '+a.desc+' '+a.id).toLowerCase().includes(animQuery.toLowerCase())
  );
  host.innerHTML=
    '<p class="palette-hint">Klik gerakan untuk diterapkan sebagai keyframe pada karakter terpilih di frame '+frame+'.</p>'+
    '<input id="anim-search" class="anim-search" placeholder="Cari gerakan…" aria-label="Cari gerakan" value="'+esc(animQuery)+'">'+
    '<div class="anim-cats">'+ANIMATION_CATEGORIES.map(c=>
      '<button type="button" class="anim-cat'+(animCat===c.id?' active':'')+'" data-anim-cat="'+c.id+'">'+esc(c.label)+'</button>'
    ).join('')+'</div>'+
    filtered.map(a=>
      '<button type="button" class="anim-card'+(activeAction===a.id?' active':'')+'" data-apply-anim="'+a.id+'">'+
        '<span class="anim-card-top"><strong>'+esc(a.label)+'</strong><small>'+a.frames+'f</small></span>'+
        '<p>'+esc(a.desc)+'</p>'+
      '</button>'
    ).join('');

  const sEl=$('#anim-search');
  sEl.oninput=()=>{animQuery=sEl.value;buildAnimPalette();const next=$('#anim-search');next.focus();next.setSelectionRange(next.value.length,next.value.length)};
  all('[data-anim-cat]').forEach(b=>b.onclick=()=>{animCat=b.dataset.animCat;buildAnimPalette()});
  all('[data-apply-anim]').forEach(b=>b.onclick=()=>{
    const target=object();
    if(!target||!target.actor){toast('Pilih karakter terlebih dahulu.');return}
    const meta=getAnimMeta(b.dataset.applyAnim);
    changeKey(kv=>{
      kv.action=meta.id;
      if(kv.blend===undefined)kv.blend=8;
    });
    toast(meta.label+' diterapkan ke '+target.name+' (frame '+frame+').');
    buildAnimPalette();
  });
}
buildAnimPalette();

all('[data-left]').forEach(b=>{
  b.onclick=()=>{
    leftTab=b.dataset.left;
    all('[data-left]').forEach(x=>x.classList.toggle('active',x===b));
    $('#layers').hidden=leftTab!=='scene';
    $('#asset-palette').hidden=leftTab!=='assets';
    $('#anim-palette').hidden=leftTab!=='anims';
    if(leftTab==='anims')buildAnimPalette();
  };
});

// Ikuti trotoar saat posisi mendatar berubah. Pertahankan tinggi pose melayang.
function followFloor(set,prev,k){
  if((prev.x!==k.x||prev.y!==k.y)&&prev.z===k.z&&prev.z<=floorAt(set,prev.x,prev.y)){
    k.z=floorAt(set,k.x,k.y);
  }
}

function changeKey(fn,space=false,step=.2){
  update(d=>{
    const o=d.objects.find(o=>o.id===selected);
    let k=o.keys.find(k=>k.f===frame);
    if(!k){k=poseAt(o,frame);o.keys.push(k);o.keys.sort((a,b)=>a.f-b.f)}
    const before={...k};
    fn(k);
    followFloor(sceneAt(d,frame).set,before,k);
    if(space&&!o.locked&&!o.hold){
      validate(d);
      const {x,y}=k;
      view.place(d,media,frame,[o.id],step);
      if(k.x!==x||k.y!==y)toast('Posisi digeser untuk menghindari tabrakan.');
    }
  });
}

function jumpKey(dir){
  const o=object();if(!o)return;
  const target=dir<0
    ? [...o.keys].reverse().find(k=>k.f<frame)
    : o.keys.find(k=>k.f>frame);
  if(target)seek(target.f);
  else toast(dir<0?'Sudah di keyframe pertama.':'Sudah di keyframe terakhir.');
}

function storyDialog(){
  pause();
  return episodeDialog({p,media,frame,library:charLibrary,view,canvas,modal,dialog,esc,icon,
    button,sel,num,click,refresh,apply:async(draft,f)=>{
      if(draft!==p){
        await replace(draft);
        tab='object';lineId=null;setZoom(1);
      }
      frame=f;selected=projectAt(p,frame).objects.find(o=>o.actor&&o.visible)?.id;
      refresh();
    }});
}

function actingDialog(){
  pause();
  if(!p.objects.some(o=>o.actor&&o.visible)){toast('Tampilkan tokoh sebelum mengatur akting.');return}
  openActing({p,media,frame,selected,view,canvas,modal,dialog,esc,icon,button,sel,num,group,note,click,on,refresh,
    apply:async(draft,f)=>{
      const old=frame;
      frame=f;
      if(await update(d=>d.objects=draft.objects))return true;
      frame=old;return false;
    }});
}
click('acting-studio',actingDialog);

function vfxDialog(){
  pause();
  let c=structuredClone(p.cinema??defaults(p.look)),f=frame,applied=false;
  let index=Math.max(0,c.cues.findLastIndex(k=>k.start<=f&&f<k.end));
  dialog('Cahaya & VFX',
    '<div class="physics vfx"><div class="phys-view">'+
    '<div class="director-screen"><canvas id="fx-canvas" aria-label="Hasil efek"></canvas></div>'+
    '<div class="phys-strip">'+button('fx-prev','','left','sm')+
    '<input id="fx-range" type="range" min="0" max="'+(p.frames-1)+'" aria-label="Frame efek">'+
    button('fx-next','','right','sm')+'<b id="fx-time"></b></div>'+
    '<div id="fx-lights"></div>'+group('Tambah efek di kursor')+
    '<div class="fx-row">'+Object.entries(effectsFX).map(([k,v])=>button('fx-add-'+k,v,'','sm')).join('')+
    button('fx-hit','Dari benturan','','sm')+'</div><div id="fx-tracks"></div>'+
    '<div id="fx-status" role="status"></div></div>'+
    '<div class="phys-settings">'+group('Tampilan adegan')+
    num('fx-bloom','Pendar',c.bloom,0,2,.05)+num('fx-softness','Lembut bayangan',c.softness,0,6,.1)+
    num('fx-shake','Guncangan',c.shake,0,1,.05)+'<div id="fx-fields"></div>'+
    button('fx-apply','Terapkan','check','primary')+button('fx-cancel','Batal')+
    (p.cinema?button('fx-off','Pulihkan cahaya biasa dan hapus efek','trash'):'')+'</div></div>');
  const screen=$('#fx-canvas'),status=$('#fx-status');
  function preview(at){
    f=Math.max(0,Math.min(p.frames-1,at));
    view.draw({...p,cinema:c},media,f,{exportMode:true});
    screen.width=canvas.width;screen.height=canvas.height;
    screen.getContext('2d').drawImage(canvas,0,0);
    $('#fx-range').value=f;
    $('#fx-time').textContent='F'+f+' / '+(p.frames-1);
    $('#fx-prev').disabled=!f;$('#fx-next').disabled=f===p.frames-1;
    $('#fx-tracks').style.setProperty('--at',100*f/p.frames+'%');
    const key=c.lights.findLast(k=>k.at<=f);
    $('#fx-lights').innerHTML='<div class="fx-row">'+c.lights.map(k=>
      '<button class="sm" data-light="'+k.at+'" aria-pressed="'+(k===key)+'">F'+k.at+' · '+moodsFX[k.mood]+'</button>').join('')+'</div>'+
      '<div class="fx-edit">'+sel('fx-mood','Cahaya',key.mood,Object.entries(moodsFX))+
      button('fx-set','Pasang di F'+f,'','sm')+(key.at===f&&f?button('fx-delete','','trash','sm'):'')+'</div>';
    $('#fx-delete')?.setAttribute('aria-label','Hapus titik cahaya');
    all('[data-light]').forEach(b=>b.onclick=()=>preview(+b.dataset.light));
    click('fx-set',()=>edit(()=>{
      c.lights=c.lights.filter(k=>k.at!==f);
      c.lights.push({at:f,mood:$('#fx-mood').value});c.lights.sort((a,b)=>a.at-b.at);
    }));
    click('fx-delete',()=>edit(()=>c.lights=c.lights.filter(k=>k.at!==f)));
  }
  function edit(fn,at=f){
    const prev=structuredClone(c),old=index;
    status.textContent='';
    try{fn();validateFilm(c,p.frames)}
    catch(e){c=prev;index=old;status.textContent=e.message;at=f}
    fields();preview(at);
  }
  function fields(){
    for(const name of ['bloom','softness','shake']){
      $('#fx-'+name).value=c[name];
      on('fx-'+name,v=>edit(()=>c[name]=v));
    }
    const k=c.cues[index];
    $('#fx-tracks').innerHTML=c.cues.map((t,i)=>
      '<button data-cue="'+i+'" aria-pressed="'+(i===index)+'"><span>'+effectsFX[t.kind]+'</span>'+
      '<i><b style="left:'+100*t.start/p.frames+'%;width:'+100*(t.end-t.start)/p.frames+'%"></b></i>'+
      '<small>'+t.start+' – '+(t.end-1)+'</small></button>').join('');
    all('[data-cue]').forEach(b=>b.onclick=()=>{
      index=+b.dataset.cue;const t=c.cues[index];
      fields();preview(t.start+(t.kind==='portal'?Math.floor((t.end-t.start)/2):0));
    });
    $('#fx-fields').innerHTML=k?group(effectsFX[k.kind]+' · klip '+(index+1))+
      num('fx-start','Mulai',k.start,0,k.end-1)+num('fx-last','Frame terakhir',k.end-1,k.start,p.frames-1)+
      num('fx-scale','Skala',k.scale,.1,6,.05)+k.point.map((v,i)=>num('fx-axis'+i,['X · samping','Y · kedalaman','Z · tinggi'][i],v,-40,40,.05)).join('')+
      num('fx-seed','Pola acak',k.seed,0,99999)+button('fx-remove','Lepas efek','trash'):
      note('Tambahkan efek di frame pilihan. Dua titik cahaya menghasilkan transisi otomatis.');
    if(!k)return;
    for(const name of ['start','scale','seed'])on('fx-'+name,v=>edit(()=>k[name]=v));
    on('fx-last',v=>edit(()=>k.end=v+1));
    k.point.forEach((_,i)=>on('fx-axis'+i,v=>edit(()=>k.point[i]=v)));
    click('fx-remove',()=>edit(()=>{c.cues.splice(index,1);index=Math.max(0,index-1)}));
  }
  function add(kind,start=f,point=[0,0,kind==='portal'?1.2:0]){
    const end=Math.min(p.frames,start+({bolt:9,burst:24,portal:60}[kind]??96));
    edit(()=>{
      index=c.cues.length;
      c.cues.push({kind,start,end,point,scale:1,seed:(start*31+index*67+19)%100000});
    },start+(kind==='portal'?Math.floor((end-start)/2):0));
  }
  for(const kind of Object.keys(effectsFX))click('fx-add-'+kind,()=>add(kind));
  click('fx-hit',()=>{
    const e=view.inspectPhysics(p,media,f).events.find(v=>v.frame>=f);
    const b=e&&view.inspectPhysics(p,media,e.frame).bodies.find(v=>v.id===e.object);
    if(!b){status.textContent='Tidak ada benturan simulasi dari frame ini hingga akhir.';return}
    add('burst',e.frame,[b.position[0],b.position[1],b.bottom+.07]);
  });
  $('#fx-prev').setAttribute('aria-label','Frame sebelumnya');
  $('#fx-next').setAttribute('aria-label','Frame berikutnya');
  $('#fx-hit').title='Buat ledakan di benturan fisika berikutnya';
  $('#fx-range').oninput=e=>preview(+e.target.value);
  click('fx-prev',()=>preview(f-1));click('fx-next',()=>preview(f+1));
  click('fx-cancel',()=>modal.close());
  async function save(off){
    const old=frame;frame=f;
    if(await update(d=>{if(off)delete d.cinema;else d.cinema=structuredClone(c)})){
      applied=true;modal.close();
    }else frame=old;
  }
  click('fx-apply',()=>save(false));
  click('fx-off',()=>save(true));
  modal.addEventListener('close',()=>{if(!applied)refresh()},{once:true});
  fields();preview(f);
}
click('vfx-studio',vfxDialog);

function physicsDialog(){
  pause();
  let draft=structuredClone(p),active=selected,f=frame,applied=false;
  const visible=draft.objects.filter(o=>o.visible);
  if(!visible.length){toast('Tampilkan setidaknya satu tokoh atau benda.');return}
  if(!visible.some(o=>o.id===active))active=visible[0].id;
  const find=()=>draft.objects.find(o=>o.id===active);
  const name=id=>draft.objects.find(o=>o.id===id)?.name??'latar';
  dialog('Physics & Collision Studio',
    '<div class="physics"><div class="phys-view">'+
      '<div class="director-screen"><canvas id="phys-canvas" aria-label="Pratinjau gerak"></canvas></div>'+
      '<div class="phys-strip">'+button('phys-prev','', 'left','sm')+
      '<input id="phys-range" type="range" min="0" max="'+(p.frames-1)+'" aria-label="Frame simulasi">'+
      button('phys-next','','right','sm')+'<b id="phys-time"></b></div>'+
      '<div id="phys-readout"></div>'+group('Kontak dan benturan')+
      '<div id="phys-events"></div><div id="phys-info" role="status"></div></div>'+
      '<div class="phys-settings">'+sel('phys-object','Objek',active,visible.map(o=>[o.id,o.name]))+
      '<div id="phys-fields"></div>'+
      '<div class="phys-actions">'+button('phys-fix','Rapikan benda statis','grid','wide')+
      button('phys-route','Hindari perabot','move','wide')+'</div>'+
      note('Koreksi berlaku pada draf. Periksa kembali sepanjang linimasa setelah menerapkan.')+
      button('phys-apply','Terapkan fisika','check','primary')+button('phys-cancel','Batal')+'</div></div>');
  const screen=$('#phys-canvas'),info=$('#phys-info');
  function preview(at){
    f=Math.min(p.frames-1,Math.max(0,at));
    const {bodies,events,contacts,failures}=view.inspectPhysics(draft,media,f);
    view.draw(draft,media,f,{exportMode:true});
    screen.width=canvas.width;screen.height=canvas.height;
    screen.getContext('2d').drawImage(canvas,0,0);
    $('#phys-time').textContent='F'+f+' / '+(p.frames-1);
    $('#phys-range').value=f;
    $('#phys-prev').disabled=!f;$('#phys-next').disabled=f===p.frames-1;
    const it=bodies.find(b=>b.id===active);
    const mode=it?.heldBy?'Dipegang '+name(it.heldBy):f>=find().physics?.start?'Simulasi':'Pose';
    $('#phys-readout').innerHTML=it?'<b>'+esc(mode)+'</b><span>Dasar '+it.bottom.toFixed(2)+' m</span><span>Puncak '+it.top.toFixed(2)+' m</span>':'Objek tidak terlihat';
    const unique=[...new Map(events.filter(e=>e.object===active).map(e=>[e.frame,e])).values()];
    $('#phys-events').innerHTML=unique.slice(0,36).map(e=>
      '<button data-contact="'+e.frame+'"><b>F'+e.frame+'</b> '+esc(e.target)+' · '+e.speed.toFixed(1)+' m/s</button>').join('')||note('Belum ada benturan simulasi untuk objek ini.');
    all('[data-contact]').forEach(b=>b.onclick=()=>preview(+b.dataset.contact));
    $('#phys-apply').disabled=!!failures.length;
    info.textContent=failures.length?failures[0].message+' · F'+failures[0].f:
      contacts.length?contacts.slice(0,3).map(pair=>pair.map(name).join(' × ')).join(', '):
      'Tidak ada objek bertumpuk di frame ini.';
    info.classList.toggle('warning',!!(failures.length||contacts.length));
  }
  function change(fn){
    const prev=structuredClone(draft.objects);
    try{
      const msg=fn(find());
      validate(draft);view.sync(draft);fields();preview(f);
      if(typeof msg==='string'&&!$('#phys-apply').disabled)info.textContent=msg;
    }catch(e){
      draft.objects=prev;view.sync(draft);fields();preview(f);info.textContent=e.message;
      info.classList.add('warning');
    }
  }
  function fields(){
    const o=find(),d=o.physics,a=!!o.actor;
    const canHold=['kopi','kerupuk','termos','sandal'].includes(o.type);
    $('#phys-route').hidden=!a;
    $('#phys-route').disabled=!!(o.locked||d||o.keys.length<2);
    $('#phys-fields').innerHTML=o.locked?note('Buka kunci objek untuk mengubah geraknya.'):
      (canHold?sel('phys-hand','Pegangan',o.hold?o.hold.actor+'/'+o.hold.side:'',
        [['','Tanpa tangan'],...draft.objects.filter(v=>v.actor&&v.visible).flatMap(v=>['L','R'].map(side=>
          [v.id+'/'+side,v.name+(side==='L'?' · kiri':' · kanan')]))])+
        (o.hold?num('phys-pick','Ambil',o.hold.start??0,0,d?.start??p.frames-1):''):'')+
      field('phys-enabled',a?'Ragdoll':'Gravitasi',!!d,'checkbox')+
      (d?num('phys-start',a?'Mulai jatuh':o.hold?'Lepas':'Frame awal',d.start,0,p.frames-1)+
        num('phys-gravity','Gravitasi (m/s²)',d.gravity,.5,30,.01)+
        d.velocity.map((v,i)=>num('phys-v'+i,(a?['Maju','Naik']:['X','Y','Naik'])[i]+' (m/s)',v,-30,30,.1)).join('')+
        (a?num('phys-spin','Putar (rad/s)',d.spin,-18,18,.1):num('phys-bounce','Pantulan (%)',d.bounce*100,0,95,1))+
        button('phys-jump','Ke frame '+d.start,'timeline','wide key'):
        note(a?'Aktifkan ragdoll untuk jatuh searah hadap. Dua pose atau lebih dapat dialihkan mengitari perabot.':
          'Aktifkan gravitasi untuk menjatuhkan atau melempar benda dari posisi pada frame awal.'));
    on('phys-enabled',v=>change(o=>{
      if(!v)delete o.physics;
      else o.physics={start:Math.max(f,o.hold?.start??0),gravity:9.81,...(a?
        {velocity:[-.75,.9],spin:4.5}:{velocity:[0,0,0],bounce:.36})};
    }));
    on('phys-hand',v=>change(o=>{
      if(!v)delete o.hold;
      else{const [actor,side]=v.split('/');o.hold={actor,side,start:o.hold?.start??0}}
    }));
    on('phys-pick',v=>change(o=>o.hold.start=v));
    for(const k of ['start','gravity','spin','bounce'])
      on('phys-'+k,v=>change(o=>o.physics[k]=k==='bounce'?v/100:v));
    d?.velocity.forEach((_,i)=>on('phys-v'+i,v=>change(o=>o.physics.velocity[i]=v)));
    click('phys-jump',()=>preview(d.start));
  }
  on('phys-object',v=>{active=v;fields();preview(f)});
  click('phys-fix',()=>change(()=>{
    const moved=view.correct(draft,media,f);
    return moved.length?'Digeser di draf · '+moved.map(m=>m.name).join(', '):'Tidak ada benda statis yang perlu digeser.';
  }));
  click('phys-route',()=>change(()=>{
    const n=view.reroute(draft,media,active);
    return n?n+' titik belok ditambahkan.':'Tidak ada perabot di lintasan datar.';
  }));
  click('phys-prev',()=>preview(f-1));
  click('phys-next',()=>preview(f+1));
  $('#phys-range').oninput=e=>preview(+e.target.value);
  click('phys-cancel',()=>modal.close());
  click('phys-apply',async()=>{
    const oldFrame=frame,oldSelected=selected,oldTab=tab;
    frame=f;selected=active;tab='object';
    if(await update(d=>d.objects=draft.objects)){
      applied=true;modal.close();toast('Fisika diterapkan. Klik Periksa untuk memeriksa semua frame.');
    }else{frame=oldFrame;selected=oldSelected;tab=oldTab}
  });
  modal.addEventListener('close',()=>{if(!applied)refresh()},{once:true});
  view.sync(draft);fields();preview(frame);
}
click('physics-studio',physicsDialog);
click('interaction-studio',()=>{
  pause();
  openInteractions({p,media,data,frame,view,canvas,modal,dialog,button,num,sel,click,on,esc,refresh,
    apply:async(draft,f,demo)=>{
      const was=frame;
      frame=f;
      if(demo){
        try{await replace(draft)}catch(e){frame=was;throw e}
        selected=draft.objects[0].id;tab='object';lineId=null;setZoom(1);refresh();
      }else if(!await update(d=>{
        if(draft.interactions)d.interactions=draft.interactions;
        else delete d.interactions;
      })){frame=was;refresh();return false}
      toast('Interaksi diterapkan. Gunakan Undo untuk kembali.');
      return true;
    }});
});

function audioStudio(){
  pause();
  return openMixer({project:p,frame,modal,dialog,esc,icon,apply:draft=>update(d=>{
    for(const k of ['mixer','lines','effects','music','volume'])d[k]=draft[k];
  },true)});
}
click('audio-studio',audioStudio);

function directorOptions(dir){
  const names=dir.roles.map(id=>p.objects.find(o=>o.id===id).name);
  return kinds.map(k=>[k,shotLabel(k,names)]);
}

function directorDialog(){
  pause();
  const draft={style:p.board?'smart':'dialog',lead:3,minimum:12,side:1};
  let changed=[],clock=null;
  const halt=()=>{
    if(clock)stop();
    clock=null;const btn=$('#dir-play');
    if(btn)btn.innerHTML=icon('play')+' Putar';
  };
  let shots=[],index=0,applied=false;
  dialog('Smart Cinematic Director',
    '<div class="director">'+
      '<section class="director-view">'+
        '<div class="director-screen"><canvas id="director-preview" aria-label="Pratinjau kamera"></canvas></div>'+
        '<div id="director-transport">'+button('shot-back','Sebelumnya','left','sm')+
        button('dir-play','Putar','play','sm')+button('shot-next','Berikutnya','right','sm')+'</div>'+
        '<div id="shot-label"></div><input id="shot-range" type="range" min="0" max="'+(p.frames-1)+'" aria-label="Frame pratinjau">'+
        '<div id="director-list"></div><div id="dir-reason"></div>'+
      '</section>'+
      '<section class="director-settings">'+
        group('Susunan dialog')+
        (p.board?sel('dir-scene','Cakupan','all',[['all','Semua pasangan'],
          ...p.board.scenes.map((s,i)=>[String(s.f),(i+1)+' · '+s.name])]):'')+
        sel('dir-style','Gaya',draft.style,styles)+
        sel('dir-side','Sisi sumbu','1',[['1','Depan'],['-1','Sebaliknya']])+
        num('dir-min','Durasi minimum',draft.minimum,1,96)+num('dir-lead','Antisipasi',draft.lead,0,24)+
        note('Waktu dalam frame. Mengubah opsi di atas menyusun ulang draf.')+
        '<div id="director-edit"></div>'+
        '<div class="note" id="director-status" role="status"></div>'+
        button('apply-director','Terapkan kamera','check','primary')+
        button('cancel-director','Batal')+
      '</section>'+
    '</div>');
  const screen=$('#director-preview'),range=$('#shot-range');
  const end=i=>shots[i+1]?.f??p.frames;
  const status=$('#director-status');
  function preview(f){
    const n=shots.findLastIndex(s=>s.f<=f);
    if(n<0)return;
    if(index!==n){index=n;controls()}
    range.value=String(f);
    const sc=sceneAt(p,f);
    $('#shot-label').textContent=(p.board?sc.name+'   /   ':'')+'Bidikan '+(index+1)+' dari '+shots.length+'   ·   F'+f;
    const draftProject={...p,shots};
    view.draw(draftProject,media,f,{exportMode:true});
    screen.width=canvas.width;screen.height=canvas.height;
    screen.getContext('2d').drawImage(canvas,0,0);
    $('#shot-back').disabled=index===0;
    $('#shot-next').disabled=index===shots.length-1;
    all('[data-shot-preview]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.shotPreview===index)));
  }
  function jump(i){
    if(i<0||i>=shots.length)return;
    halt();preview(Math.floor((shots[i].f+end(i)-1)/2));
    $('[data-shot-preview="'+i+'"]').scrollIntoView({block:'nearest'});
  }
  function controls(){
    const shot=shots[index],dir=shot.director;
    const active=changed.includes(p.board?sceneAt(p,shot.f).f:0);
    const reason=$('#dir-reason');
    if(!active){
      reason.textContent='Bidikan asli dipertahankan di adegan ini.';
      $('#director-edit').innerHTML='';return;
    }
    const focus=dir.kind==='pair'?null:dir.roles[['reaction-b','over-a'].includes(dir.kind)?1:0];
    const line=p.lines.find(l=>l.role===focus&&l.start<end(index)&&l.end>shot.f);
    const prev=line&&p.lines.findLast(l=>l.role!==focus&&l.end<=line.start);
    const early=prev&&prev.start<=shot.f&&prev.end>shot.f;
    reason.textContent=dir.kind==='pair'?'Kedua tokoh terlihat bersama. Perhatikan arah tatapan mereka.':
      (early?'Kamera beralih '+(prev.end-shot.f)+' frame sebelum lawan bicara selesai. ':
        dir.kind.startsWith('over')?'Bahu lawan bicara memberi konteks ruang. ':'Fokus pada ekspresi wajah. ')+
      (line?'“'+line.text+'”':'');
    $('#director-edit').innerHTML=group('Bidikan '+(index+1))+
      sel('dir-kind','Sudut',dir.kind,directorOptions(dir))+
      num('dir-push','Maju (%)',Math.round(dir.dolly*1000)/10,-30,30,.5);
    on('dir-kind',kind=>{
      halt();dir.kind=kind;
      if(dir.smart)shot.framing=kind==='pair'?'full':'portrait';
      shot.name=directorOptions(dir).find(([k])=>k===kind)[1];
      list();controls();preview(+range.value);
    });
    on('dir-push',v=>{
      if(!Number.isFinite(v)||Math.abs(v)>30){controls();return}
      halt();dir.dolly=v/100;preview(+range.value);
    });
  }
  function list(){
    $('#director-list').innerHTML=shots.map((s,i)=>
      '<button type="button" data-shot-preview="'+i+'"><span>'+s.f+'–'+(end(i)-1)+'</span><b>'+esc(s.name)+'</b></button>').join('');
    all('[data-shot-preview]').forEach(el=>el.onclick=()=>jump(+el.dataset.shotPreview));
  }
  function generate(){
    try{
      halt();range.disabled=$('#dir-play').disabled=false;
      ({shots,changed}=planScenes(p,draft,poseAt));
      validate({...p,shots});
      const first=shots.findIndex(s=>s.f===changed[0]);
      const best=shots.findIndex((s,i)=>s.director?.smart&&s.director.kind.startsWith('reaction')&&
        changed.includes(p.board?sceneAt(p,s.f).f:0)&&
        p.lines.some(l=>l.emotion==='kaget'&&l.start>=s.f&&l.start<end(i)));
      const second=shots[first+1];
      const hasSecond=second?.director&&(!p.board||sceneAt(p,second.f).f===changed[0]);
      index=-1;list();jump(best>=0?best:(hasSecond?first+1:first));
      status.textContent=changed.length+' adegan diarahkan. Total '+shots.length+' bidikan. Rekaman dan pose kunci tetap.';
      $('#apply-director').disabled=false;
    }catch(e){
      shots=[];list();screen.width=screen.width;
      range.disabled=$('#dir-play').disabled=true;$('#dir-reason').textContent='';
      $('#shot-back').disabled=$('#shot-next').disabled=true;
      $('#director-edit').innerHTML='';
      $('#apply-director').disabled=true;$('#shot-label').textContent='Belum ada draf';
      status.textContent=e.message;
    }
  }
  click('shot-back',()=>jump(index-1));
  click('shot-next',()=>jump(index+1));
  range.oninput=()=>{halt();preview(+range.value)};
  if(p.board)on('dir-scene',v=>{draft.scene=v==='all'?undefined:Number(v);generate()});
  click('dir-play',()=>{
    if(clock){halt();return}
    const start=+range.value===p.frames-1?0:+range.value;
    const at=clock=play(media.mix,start);
    $('#dir-play').innerHTML=icon('pause')+' Jeda';
    function tick(){
      if(clock!==at||!modal.open)return;
      const f=at();
      if(f>=p.frames){halt();preview(p.frames-1);return}
      if(f!==+range.value)preview(f);
      requestAnimationFrame(tick);
    }
    tick();
  });
  for(const [id,k] of [['dir-style','style'],['dir-side','side'],['dir-min','minimum'],['dir-lead','lead']]){
    on(id,v=>{draft[k]=k==='style'?v:Number(v);generate()});
  }
  click('cancel-director',()=>modal.close());
  click('apply-director',async()=>{
    halt();if(!shots.length)return;
    // update menggambar frame aktif. Hindari dua render tambahan saat modal ditutup.
    const oldFrame=frame;
    frame=+range.value;
    if(await update(d=>d.shots=structuredClone(shots))){
      applied=true;modal.close();toast('Kamera diterapkan. Gunakan Undo untuk memulihkan susunan sebelumnya.');
    }else frame=oldFrame;
  });
  modal.addEventListener('close',()=>{halt();if(!applied)seek(frame)},{once:true});
  generate();
}

function inspect(){
  const el=$('#inspect'),o=object(),c=shotNow(),l=lineNow();
  all('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  if(tab==='object'){
    if(o?.locked){el.innerHTML=note(o.name+' terkunci. Buka kunci di daftar Adegan sebelum mengedit.');return}
    if(!o){el.innerHTML=note('Tambahkan karakter atau properti ke panggung.')+button('first','Tambah objek','plus');click('first',add);return}
    const k=poseAt(o,frame),exact=o.keys.some(v=>v.f===frame),a=o.actor;
    const easeType=k.easing||'smooth';
    el.innerHTML=
      '<div class="person">'+avatar(o)+
        '<input id="name" value="'+esc(o.name)+'" aria-label="Nama objek" maxlength="40">'+
        '<button id="duplicate" type="button" title="Duplikat objek">'+icon('copy')+'</button>'+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Transformasi</span><span class="muted">Frame '+frame+'</span></div>'+
        '<div class="vector">'+['x','y','z'].map(axis=>'<label><i>'+axis.toUpperCase()+'</i><input aria-label="Posisi '+axis+'" type="number" step=".05" id="'+axis+'" value="'+(+k[axis].toFixed(3))+'"></label>').join('')+'</div>'+
        num('yaw','Rotasi (°)',k.yaw,-360,360,5)+
        num('kscale','Skala pose',k.scale??1,.1,8,.05)+
        (a?sel('action','Gerakan',k.action,ANIMATION_LIBRARY.map(m=>[m.id,m.label]))+sel('mood','Ekspresi',k.mood,moods)+button('open-act','Akting tokoh','person','wide key'):'')+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Keyframe & Easing</span><span>'+o.keys.length+' key</span></div>'+
        '<div class="kf-row">'+
          '<button id="prevkey" type="button" title="Keyframe sebelumnya">'+icon('left')+'</button>'+
          '<button id="mark" type="button" class="key">'+icon('key')+(exact?(frame?'Hapus':'Awal'):'Tambah')+' · '+frame+'</button>'+
          '<button id="nextkey" type="button" title="Keyframe berikutnya">'+icon('right')+'</button>'+
        '</div>'+
        '<div class="kf-row">'+
          '<button id="copypose" type="button">'+icon('copy')+'Salin</button>'+
          '<button id="pastepose" type="button"'+(poseClip?'':' disabled')+'>'+icon('paste')+'Tempel</button>'+
        '</div>'+
        num('kblend','Transisi (frame)',(o.keys.find(v=>v.f===frame)?.blend??8),0,48,1)+
        sel('easing','Kurva easing',easeType,easings.map(e=>[e,easingLabels[e]]))+
        '<div class="ease-preview">'+easingSvg(easeType)+'<span>Interpolasi menuju keyframe berikutnya memakai kurva <b>'+esc(easingLabels[easeType])+'</b>.</span></div>'+
      '</div>'+
      (a?'<div class="card"><div class="card-title"><span>Identitas Karakter</span><span>Rev '+a.revision+'</span></div>'+
        sel('rigProfile','Proporsi tubuh',o.rigSpec?.profile??'klasik',Object.entries(rigLabels))+
        note('Ubah detail di Character Creator → Tubuh. Periksa jangkauan setelah mengganti profil.')+
        button('open-creator','Buka Character Creator','person','wide key')+
        field('top','Hoodie',a.outfit.top,'color')+field('pants','Celana',a.outfit.pants,'color')+
        field('skin','Kulit',a.skin,'color')+field('hair','Warna rambut',a.hair.color,'color')+
        sel('style','Rambut',a.hair.top,['messy','flat','spiky','curly','quiff','mohawk','bun'])+
        sel('glasses','Kacamata',a.face.glasses,[['none','Tanpa'],['round','Bulat'],['square','Kotak']])+
        num('scale','Skala dasar',a.scale,.25,4,.05)+
        '<div class="card-title" style="margin-top:10px"><span>Aksesori 3D</span></div>'+
        '<div class="acc-pills">'+ACCESSORIES.map(ac=>{
          const onAcc=(o.accessories||[]).includes(ac.id);
          return '<button type="button" class="acc-pill'+(onAcc?' active':'')+'" data-quick-acc="'+ac.id+'" aria-pressed="'+onAcc+'">'+esc(ac.label)+'</button>';
        }).join('')+'</div>'+
        (o.characterMeta?.altOutfits?.length
          ? '<div class="card-title" style="margin-top:8px"><span>Pakaian Alternatif</span></div><div class="outfit-pills">'+
            o.characterMeta.altOutfits.map((of,oi)=>'<button type="button" class="outfit-pill" data-quick-outfit="'+oi+'"><i style="background:'+esc(of.top)+'"></i>'+esc(of.name)+'</button>').join('')+'</div>'
          : '')+
        (o.characterMeta?.voiceProfile?.tone
          ? note('Suara: '+o.characterMeta.voiceProfile.tone+' ('+o.characterMeta.voiceProfile.style+')'+(o.characterMeta.personality?' · '+o.characterMeta.personality:''))
          : '')+
        '</div>'
        :'<div class="card"><div class="card-title"><span>Tata Dunia & Warna</span><span>'+esc(o.type)+'</span></div>'+
          (PAINT_DEFAULTS[o.type]?field('paint','Warna cat',o.paint??PAINT_DEFAULTS[o.type],'color'):'')+
          '<div class="kf-row">'+
            '<button id="floor-snap" type="button">Taruh di lantai</button>'+
            '<button id="grid-snap" type="button">Ratakan grid</button>'+
          '</div>'+
        '</div>')+
      (['kopi','kerupuk','termos','sandal'].includes(o.type)?
        sel('hand','Pegangan',o.hold?o.hold.actor+'/'+o.hold.side:'',[['','Lepas'],...actorList().flatMap(a=>
          [[a.id+'/L',a.name+' · kiri'],[a.id+'/R',a.name+' · kanan']])]):'')+
      button('open-physics',o.physics?'Fisika · F'+o.physics.start:'Fisika dan benturan','cube','wide key')+
      button('separate','Cari ruang kosong','move')+
      button('remove','Hapus objek','trash','wide danger');

    for(const fld of ['x','y','z','yaw',...(a?['action','mood']:[])])on(fld,v=>changeKey(kv=>kv[fld]=v,['x','y','z','yaw'].includes(fld)));
    on('kscale',v=>changeKey(kv=>kv.scale=v));
    on('kblend',v=>changeKey(kv=>kv.blend=Math.max(0,Math.min(48,Math.round(v)))));
    on('easing',v=>changeKey(kv=>kv.easing=v));
    const item=d=>d.objects.find(v=>v.id===o.id);
    on('hand',v=>update(d=>{
      if(!v)delete item(d).hold;
      else{const [actor,side]=v.split('/');item(d).hold={actor,side}}
    }));
    click('open-physics',physicsDialog);
    click('separate',()=>changeKey(()=>{},true));
    on('name',v=>update(d=>item(d).name=v.trim()));
    if(!a){
      on('paint',v=>update(d=>item(d).paint=v));
      click('floor-snap',()=>changeKey(kv=>{kv.z=floorAt(sceneAt(p,frame).set,kv.x,kv.y)},true));
      click('grid-snap',()=>changeKey(kv=>{kv.x=Math.round(kv.x*2)/2;kv.y=Math.round(kv.y*2)/2},true,.5));
    }
    if(a){
      for(const prop of ['top','pants','hair','skin','style','glasses','scale'])on(prop,v=>update(d=>{
        const actor=item(d).actor;
        if(['top','pants'].includes(prop))actor.outfit[prop]=v;
        else if(prop==='hair')actor.hair.color=v;
        else if(prop==='style')actor.hair.top=v;
        else if(prop==='glasses')actor.face.glasses=v;
        else actor[prop]=v;
        actor.revision++;
      }));
      on('rigProfile',v=>update(d=>{
        const cur=item(d);
        cur.rigSpec={profile:v};
        cur.actor.revision++;
      }));
      click('open-creator',()=>{
        const entry={
          uid:o.characterMeta?.libUid||null,
          name:o.name,
          tag:o.characterMeta?.tag||'Karakter Adegan',
          bio:o.characterMeta?.bio||'',
          personality:o.characterMeta?.personality||'',
          habitAction:o.characterMeta?.habitAction||'diam',
          defaultMood:o.characterMeta?.defaultMood||'ramah',
          voiceProfile:structuredClone(o.characterMeta?.voiceProfile||{tone:'Natural',speed:1,style:'Santai',note:''}),
          accessories:[...(o.accessories||[])],
          accColor:o.accColor||'#ef4444',
          altOutfits:structuredClone(o.characterMeta?.altOutfits||[]),
          actor:structuredClone(o.actor),
          ...(o.wardrobe?{wardrobe:structuredClone(o.wardrobe)}:{}),
          ...(o.rigSpec?{rigSpec:structuredClone(o.rigSpec)}:{}),
          history:structuredClone(o.characterMeta?.history||[{rev:o.actor.revision,at:'adegan',note:'Dari adegan aktif'}]),
          builtin:false,
        };
        openCreator(entry,o.id);
      });
      all('[data-quick-acc]').forEach(b=>b.onclick=()=>update(d=>{
        const cur=item(d);
        const list=new Set(cur.accessories||[]);
        if(list.has(b.dataset.quickAcc))list.delete(b.dataset.quickAcc);
        else list.add(b.dataset.quickAcc);
        cur.accessories=[...list];
        cur.actor.revision++;
      }));
      all('[data-quick-outfit]').forEach(b=>b.onclick=()=>update(d=>{
        const cur=item(d);
        const of=cur.characterMeta?.altOutfits?.[+b.dataset.quickOutfit];
        if(!of)return;
        cur.actor.outfit={top:of.top,pants:of.pants,shoes:of.shoes,badge:of.badge||'none'};
        cur.actor.revision++;
      }));
    }
    $('#mark').disabled=!frame&&exact;
    click('prevkey',()=>jumpKey(-1));
    click('nextkey',()=>jumpKey(1));
    click('mark',()=>exact?update(d=>item(d).keys=item(d).keys.filter(kv=>kv.f!==frame)):changeKey(()=>{}));
    click('open-act',actingDialog);
    click('copypose',()=>{poseClip={...k};delete poseClip.f;toast('Pose frame '+frame+' disalin.');inspect()});
    click('pastepose',()=>{if(!poseClip)return;changeKey(kv=>Object.assign(kv,poseClip));toast('Pose ditempel di frame '+frame+'.')});
    click('duplicate',()=>{
      const copy=structuredClone(o);copy.id=id();copy.name=(o.name+' 2').slice(0,40);
      if(copy.actor)copy.actor.id=copy.id;
      for(const kv of copy.keys)kv.x+=.58;
      selected=copy.id;update(d=>d.objects.push(copy));
    });
    click('remove',()=>confirmBox('Hapus '+o.name+'?','Dialog tokoh ini ikut dihapus dan kamera yang mengikutinya kembali ke mode bebas. Kamu bisa mengurungkan perubahan.',()=>{
      update(d=>{for(const v of d.objects)if(v.hold?.actor===o.id)delete v.hold;
        for(const s of d.shots){
          if(s.follow===o.id)delete s.follow;
          if(s.director?.roles.includes(o.id))delete s.director;
        }
        if(d.mixer)d.mixer.voices=d.mixer.voices.filter(v=>v.role!==o.id);
        d.objects=d.objects.filter(v=>v.id!==o.id);d.lines=d.lines.filter(v=>v.role!==o.id)},true);
    }));
  }else if(tab==='camera'){
    el.innerHTML=
      button('plan-camera','Sutradara dialog','camera','wide key')+
      '<div class="card"><div class="card-title"><span>Kamera Aktif</span><span>Frame '+c.f+'</span></div>'+
        sel('framing','Bingkai',c.framing||'auto',[['auto','Otomatis'],['full','Seluruh tubuh'],['portrait','Wajah & bahu'],['manual','Manual']])+
        field('name','Nama',c.name)+num('at','Frame awal',c.f,0,p.frames-1)+
        (c.director?
          sel('active-kind','Sudut',c.director.kind,directorOptions(c.director))+
          num('active-dolly','Gerak (%)',c.director.dolly*100,-30,30,.5)+
          button('detach','Ganti ke kamera bebas')+ '</div>':
        sel('follow','Ikuti tokoh',c.follow||'',[['','Posisi tetap'],...actorList().map(a=>[a.id,a.name])])+
        num('cx',c.follow?'Offset X':'Sasaran X',c.x,-30,30,.1)+num('cz','Tinggi Z',c.z,-10,30,.05)+
        num('dist','Jarak',c.d,.75,30,.1)+num('angle','Sudut (°)',c.angle,-180,180,5)+
        num('push','Gerak maju',c.push,-2,2,.05)+
        num('arc','Orbit (°)',c.arc??0,-180,180,1)+
        field('smooth','Gerak halus',!!c.smooth,'checkbox')+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Preset Framing</span></div>'+
        '<div class="preset-grid">'+
          '<button type="button" data-cam="wide">Wide</button>'+
          '<button type="button" data-cam="mid">Medium</button>'+
          '<button type="button" data-cam="cu">Close-Up</button>'+
          '<button type="button" data-cam="two">Berdua</button>'+
        '</div>'+
      '</div>')+
      button('split','Potong di frame '+frame,'cut')+
      button('delshot','Hapus bidikan','trash','wide danger')+
      note('Seret batas kanan klip kamera di linimasa untuk menggeser waktu potong.');
    for(const [k,n] of Object.entries({framing:'framing',name:'name',at:'f',cx:'x',cz:'z',dist:'d',angle:'angle',push:'push',arc:'arc',smooth:'smooth'}))
      on(k,v=>update(d=>{
        d.shots.find(s=>s.f===c.f)[n]=v;
        d.shots.sort((a,b)=>a.f-b.f);
        if(n==='f'&&Number.isInteger(v)&&v>=0&&v<p.frames)frame=v;
      }));
    click('plan-camera',directorDialog);
    const changeShot=fn=>update(d=>fn(d.shots.find(s=>s.f===c.f)));
    on('active-kind',v=>changeShot(s=>{
      s.director.kind=v;if(s.director.smart)s.framing=v==='pair'?'full':'portrait';
      s.name=directorOptions(s.director).find(([k])=>k===v)[1];
    }));
    on('active-dolly',v=>changeShot(s=>s.director.dolly=v/100));
    click('detach',()=>changeShot(s=>{delete s.director}));
    on('follow',v=>changeShot(s=>{
      if(v){s.follow=v;s.x=0;s.z=1.03}
      else delete s.follow;
    }));
    all('[data-cam]').forEach(b=>b.onclick=()=>update(d=>{
      const s=d.shots.find(v=>v.f===c.f);
      delete s.follow;delete s.arc;
      const o=d.objects.find(v=>v.id===selected);
      const k=o?poseAt(o,frame):{x:0,z:0};
      if(b.dataset.cam==='wide')Object.assign(s,{x:0,z:.95,d:5.4,angle:0,push:.05});
      if(b.dataset.cam==='mid')Object.assign(s,{x:k.x,z:k.z+.95,d:2.6,angle:12,push:.08});
      if(b.dataset.cam==='cu')Object.assign(s,{x:k.x,z:k.z+1.16,d:1.55,angle:18,push:.12});
      if(b.dataset.cam==='two')Object.assign(s,{x:0,z:.93,d:4.1,angle:0,push:.1});
    }));
    $('#at').disabled=$('#delshot').disabled=!c.f;
    click('split',cut);
    click('delshot',()=>update(d=>d.shots=d.shots.filter(v=>v.f!==c.f)));
  }else if(tab==='mix'){
    el.innerHTML=
      '<div class="card"><div class="card-title"><span>Format & Proyek</span></div>'+
        sel('visualStyle','Gaya visual',p.visualStyle??'roblox',Object.entries(visualStyles))+
        sel('aspect','Rasio video',p.aspect||'16:9',aspectKeys.map(k=>[k,aspects[k].label]))+
        num('frames','Jumlah frame',p.frames,24,7200)+
        note('Durasi: '+(p.frames/fps).toFixed(2)+' detik pada 24 fps.')+
        sel('set','Lokasi',sceneAt(p,frame).set,sets)+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Cahaya & Efek</span></div>'+
        button('open-vfx','Cahaya & VFX','sun','wide key')+
        (p.cinema?note('Cahaya mengikuti linimasa VFX.'):sel('look','Suasana',sceneAt(p,frame).look,looks))+
        num('exposure','Eksposur',p.exposure,.2,2.5,.05)+
        num('vignette','Vinyet',p.vignette,0,1,.05)+
        field('subtitles','Subtitle',p.subtitles,'checkbox')+
        field('smartAnim','Smart Animation (tatap, napas, kedip)',p.smartAnim!==false,'checkbox')+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Audio & Musik Latar</span></div>'+
        button('mixer-open','Audio & Voice Studio','audio','wide key')+
        num('volume','Volume utama',p.volume,0,2,.05)+
        (p.music?note(p.music.name)+num('musicAt','Mulai',p.music.start,0,p.frames-1)+num('gain','Volume latar',p.music.volume,0,2,.05)+button('delAudio','Lepas audio','trash'):'')+
        button('voice-plan','Unduh arahan suara','audio')+
        button('bg','Impor audio latar','audio')+
      '</div>'+
      note('Semua data proyek tersimpan lokal. Audio tertanam dalam JSON.');
    for(const fld of ['visualStyle','set','look','exposure','vignette','volume','frames','subtitles','aspect','smartAnim'])
      on(fld,v=>update(d=>{(['set','look'].includes(fld)?sceneAt(d,frame):d)[fld]=v},['volume','frames'].includes(fld)));
    if(p.music){
      on('musicAt',v=>update(d=>d.music.start=v,true));
      on('gain',v=>update(d=>d.music.volume=v,true));
      click('delAudio',()=>update(d=>d.music=null,true));
    }
    click('open-vfx',vfxDialog);
    click('mixer-open',audioStudio);
    click('voice-plan',()=>download(new Blob([JSON.stringify(window.studio.voicePlan(),null,2)],{type:'application/json'}),'pemeran.json'));
    click('bg',()=>importAudio(null));
  }else if(l){
    el.innerHTML=
      '<div class="card"><div class="card-title"><span>Klip Dialog</span><span>'+(l.end-l.start)+' frame</span></div>'+
        sel('role','Pembicara',l.role,actorList().map(o=>[o.id,o.name]))+
        '<textarea id="text" aria-label="Subtitle" maxlength="220">'+esc(l.text)+'</textarea>'+
        num('start','Mulai',l.start,0,p.frames-1)+
        num('end','Akhir',l.end,1,p.frames)+
        sel('emotion','Ekspresi',l.emotion,moods)+
        (suggestEmotion(l.text)!==l.emotion?button('mood-hint','Saran teks · '+suggestEmotion(l.text)):'')+
        field('spoken','Teks ucap',l.spoken??'','text','maxlength="500" placeholder="Ikuti teks"')+
        num('gain','Volume',l.volume,0,2,.05)+
      '</div>'+
      '<div class="card"><div class="card-title"><span>Rekaman & Lip-sync</span><span>'+(l.audio?l.marks.length+' mark':'Kosong')+'</span></div>'+
        (voiceFor(p,l.role)?note('Voice ID pemeran · '+voiceFor(p,l.role)):'')+
        (l.audio?field('clip-id','Voice ID rekaman',l.voiceId||'','text','maxlength="64"'):'')+
        button('voice',l.audio?'Ganti rekaman':'Impor rekaman','audio')+
        (l.audio?
          field('lip-sync','Bibir Indonesia',!!l.lipSync,'checkbox')+
          (frame>=l.start&&frame<l.end?
            sel('mouth-mark','Bibir F'+frame,l.marks.find(m=>m.start<=frame-l.start&&frame-l.start<m.end)?.shape||'',
              [['','Otomatis'],...shapes.map(s=>[s,s])])+
            note('Bentuk aktif · '+media.lines.find(v=>v.id===l.id).mouth[frame-l.start][0]+' · Saat hening bibir diam.'):
            note('Pilih frame dalam dialog untuk mengoreksi bibir.'))+
          button('silence','Lepas rekaman','minus'):'')+
        button('mixer-open','Audio & Voice Studio','audio','wide key')+
        note('Seret tepi klip di linimasa untuk memotong durasi dialog.')+
      '</div>'+
      button('delLine','Hapus dialog','trash','wide danger');
    const cue=d=>d.lines.find(v=>v.id===l.id);
    click('mixer-open',audioStudio);
    click('mood-hint',()=>update(d=>cue(d).emotion=suggestEmotion(l.text),true));
    on('lip-sync',v=>update(d=>cue(d).lipSync=v,true));
    on('mouth-mark',v=>update(d=>setMark(cue(d),frame-l.start,v),true));
    for(const k of ['role','text','spoken','start','end','emotion','gain'])on(k,v=>update(d=>cue(d)[k==='gain'?'volume':k]=v,true));
    on('clip-id',v=>update(d=>cue(d).voiceId=v.trim()));
    click('voice',()=>{
      const expected=voiceFor(p,l.role);
      if(!expected)return importAudio(l.id);
      dialog('Konfirmasi asal rekaman',note('Masukkan Voice ID yang dipakai saat membuat audio. Studio membandingkan ID, tanpa mengenali suara dari gelombang audio.')+
        field('source-id','Voice ID','','text','maxlength="64"')+button('confirm-voice','Pilih audio'));
      click('confirm-voice',()=>{
        if($('#source-id').value.trim()!==expected){$('#heading').textContent='Voice ID berbeda dari pemeran';return}
        modal.close();importAudio(l.id,expected);
      });
    });
    if(l.audio)click('silence',()=>update(d=>Object.assign(cue(d),{audio:'',marks:[]}),true));
    click('delLine',()=>update(d=>d.lines=d.lines.filter(v=>v.id!==l.id),true));
  }
}

// Multi-track Interactive Timeline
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

function setZoom(val){
  zoom=Math.max(1,Math.min(32,val));
  $('#zoom-range').value=String(zoom);
  timeline();
}

function timeline(){
  const time=$('#time');
  time.style.width=zoom*100+'%';
  $('#zoom').textContent=Math.round(zoom*100)+'%';
  let ruler='',ticks='';
  const step=Math.max(1,Math.ceil(p.frames/(fps*10*zoom)))*fps;
  for(let f=0;f<p.frames;f+=step){
    ruler+='<span style="left:'+pct(f)+'">'+(f/fps)+'s</span>';
    ticks+='<div class="tick" style="left:'+pct(f)+'"></div>';
  }
  let names='<div class="ruler">Track</div>',html='<div class="ruler">'+ruler+'</div>'+ticks;
  function row(n,label,symbol,inside,count='',active=false){
    names+='<button type="button" data-track="'+n+'" class="'+(active?'active-track':'')+'">'+icon(symbol)+'<span style="overflow:hidden;text-overflow:ellipsis">'+esc(label)+'</span>'+(count!==''?'<small>'+count+'</small>':'')+'</button>';
    html+='<div class="track '+(active?'active-track':'')+'" data-track="'+n+'">'+inside+'</div>';
  }
  const camClips=p.shots.map((c,i)=>{
    const end=p.shots[i+1]?.f??p.frames;
    const rightHandle=i<p.shots.length-1?'<span class="handle r" data-drag="cam-end" data-shot-idx="'+i+'" title="Seret batas potong kamera"></span>':'';
    return '<button type="button" data-f="'+c.f+'" title="'+esc(c.name)+' ('+c.f+'–'+end+')" class="clip cam" style="left:'+pct(c.f)+';width:'+pct(end-c.f)+'"><i></i>'+esc(c.name)+rightHandle+'</button>';
  }).join('');
  row('cam','Kamera','camera',camClips,p.shots.length,tab==='camera');

  for(const [i,o] of actorList().entries()){
    const lines=p.lines.filter(l=>l.role===o.id);
    const clips=lines.map(l=>
      '<button type="button" data-line="'+l.id+'" data-drag="line-move" title="'+esc(l.text)+' ('+l.start+'–'+l.end+')" class="clip actor c'+(i%3+1)+(lineId===l.id&&tab==='line'?' active':'')+'" style="left:'+pct(l.start)+';width:'+pct(l.end-l.start)+'">'+
      '<span class="handle l" data-drag="line-l" data-line="'+l.id+'"></span>'+
      '<i></i>'+esc(l.text)+
      '<span class="handle r" data-drag="line-r" data-line="'+l.id+'"></span></button>'
    ).join('');
    row('o-'+o.id,o.name,'person',clips,lines.length,tab==='line'&&lineNow()?.role===o.id);
  }

  // Dedicated Keyframe tracks (show selected object + all animated objects)
  const kfObjects=p.objects.filter(o=>o.id===selected||o.keys.length>1);
  for(const o of kfObjects){
    const span=o.keys.length>1
      ? '<div class="kf-span" style="left:'+pct(o.keys[0].f)+';width:'+pct(o.keys.at(-1).f-o.keys[0].f)+'"></div>'
      : '';
    const nodes=o.keys.map((k,idx)=>
      '<button type="button" class="kf-node'+(k.f===0?' at-zero':'')+(k.f===frame&&o.id===selected?' current':'')+'" '+
      'style="left:'+pct(k.f)+'" data-obj="'+o.id+'" data-f="'+k.f+'" data-kidx="'+idx+'" data-drag="'+(k.f>0?'kf-move':'')+'" '+
      'title="Frame '+k.f+' · '+k.action+' · '+easingLabels[k.easing||'smooth']+'" aria-label="Keyframe frame '+k.f+'"></button>'
    ).join('');
    row('k-'+o.id,'Key · '+o.name,'key',span+nodes,o.keys.length,tab==='object'&&o.id===selected);
  }

  row('sound','Audio','audio',waveform());
  $('#names').innerHTML=names;
  time.innerHTML=html+'<div id="hover-guide" hidden><span>0</span></div><div id="head" style="left:'+pct(frame)+'"></div>';
}

// Timeline drag interactions (scrub, keyframes, dialog move/trim, camera cut edge)
let tlDrag=null;
function frameAtClientX(clientX){
  const rect=$('#time').getBoundingClientRect();
  const raw=(clientX-rect.left)*p.frames/Math.max(1,rect.width);
  let f=Math.max(0,Math.min(p.frames-1,Math.round(raw)));
  if(snapOn&&Math.abs(f%12)<=1)f=Math.round(f/12)*12;
  return Math.max(0,Math.min(p.frames-1,f));
}

$('#time').onpointermove=e=>{
  if(tlDrag){
    const f=frameAtClientX(e.clientX);
    if(tlDrag.type==='scrub'){seek(f,false);return}
    if(tlDrag.type==='kf-move'){
      const o=p.objects.find(v=>v.id===tlDrag.objId);
      const k=o?.keys[tlDrag.kidx];
      if(!k)return;
      const minF=(o.keys[tlDrag.kidx-1]?.f??0)+1;
      const maxF=(o.keys[tlDrag.kidx+1]?.f??p.frames)-1;
      const nf=Math.max(minF,Math.min(maxF,f));
      if(nf!==k.f){
        k.f=nf;tlDrag.el.style.left=pct(nf);tlDrag.changed=true;
        frame=nf;draw();
        showHud('Keyframe → Frame '+nf+' ('+stamp(nf)+')');
      }
      return;
    }
    if(tlDrag.type==='line-move'||tlDrag.type==='line-l'||tlDrag.type==='line-r'){
      const l=p.lines.find(v=>v.id===tlDrag.lineId);
      if(!l)return;
      const df=f-tlDrag.startFrame;
      if(tlDrag.type==='line-move'){
        const len=tlDrag.origEnd-tlDrag.origStart;
        const ns=Math.max(0,Math.min(p.frames-len,tlDrag.origStart+df));
        if(ns!==l.start){
          l.start=ns;l.end=ns+len;tlDrag.changed=true;
          tlDrag.el.style.left=pct(l.start);
          showHud('Dialog → '+l.start+'–'+l.end);
        }
      }else if(tlDrag.type==='line-l'){
        const ns=Math.max(0,Math.min(l.end-1,tlDrag.origStart+df));
        if(ns!==l.start){
          l.start=ns;tlDrag.changed=true;
          tlDrag.el.style.left=pct(l.start);tlDrag.el.style.width=pct(l.end-l.start);
          showHud('Awal dialog → '+l.start);
        }
      }else if(tlDrag.type==='line-r'){
        const ne=Math.max(l.start+1,Math.min(p.frames,tlDrag.origEnd+df));
        if(ne!==l.end){
          l.end=ne;tlDrag.changed=true;
          tlDrag.el.style.width=pct(l.end-l.start);
          showHud('Akhir dialog → '+l.end);
        }
      }
      return;
    }
    if(tlDrag.type==='cam-end'){
      const nextShot=p.shots[tlDrag.shotIdx+1];
      const prevShot=p.shots[tlDrag.shotIdx];
      if(!nextShot||!prevShot)return;
      const minF=prevShot.f+1;
      const maxF=(p.shots[tlDrag.shotIdx+2]?.f??p.frames)-1;
      const nf=Math.max(minF,Math.min(maxF,f));
      if(nf!==nextShot.f){
        nextShot.f=nf;tlDrag.changed=true;
        tlDrag.el.style.width=pct(nf-prevShot.f);
        showHud('Potong kamera → Frame '+nf);
      }
      return;
    }
  }
  const guide=$('#hover-guide');
  if(!guide)return;
  const rect=$('#time').getBoundingClientRect();
  const raw=(e.clientX-rect.left)*p.frames/Math.max(1,rect.width);
  const f=Math.max(0,Math.min(p.frames-1,Math.round(raw)));
  guide.hidden=false;
  guide.style.left=pct(f);
  guide.firstElementChild.textContent=f+' · '+stamp(f);
};
$('#time').onpointerleave=()=>{const g=$('#hover-guide');if(g&&!tlDrag)g.hidden=true};

$('#time').onpointerdown=e=>{
  const dragEl=e.target.closest('[data-drag]');
  const kind=dragEl?.dataset.drag;
  if(e.target.closest('.ruler')){
    e.currentTarget.setPointerCapture(e.pointerId);
    tlDrag={type:'scrub'};
    seek(frameAtClientX(e.clientX),false);
    return;
  }
  if(kind==='kf-move'){
    e.stopPropagation();
    const objId=dragEl.dataset.obj,kidx=+dragEl.dataset.kidx;
    const o=p.objects.find(v=>v.id===objId);
    if(!o||o.locked)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    tlDrag={type:'kf-move',objId,kidx,el:dragEl,before:structuredClone(p),changed:false};
    return;
  }
  if(kind==='line-l'||kind==='line-r'||kind==='line-move'){
    e.stopPropagation();
    const lid=dragEl.dataset.line||dragEl.closest('[data-line]')?.dataset.line;
    const l=p.lines.find(v=>v.id===lid);
    if(!l)return;
    const clipEl=dragEl.closest('.clip');
    e.currentTarget.setPointerCapture(e.pointerId);
    tlDrag={type:kind,lineId:lid,el:clipEl,startFrame:frameAtClientX(e.clientX),origStart:l.start,origEnd:l.end,before:structuredClone(p),changed:false};
    return;
  }
  if(kind==='cam-end'){
    e.stopPropagation();
    const shotIdx=+dragEl.dataset.shotIdx;
    const clipEl=dragEl.closest('.clip');
    e.currentTarget.setPointerCapture(e.pointerId);
    tlDrag={type:'cam-end',shotIdx,el:clipEl,before:structuredClone(p),changed:false};
  }
};

$('#time').onpointerup=guard(async()=>{
  if(!tlDrag)return;
  const done=tlDrag;tlDrag=null;showHud('');
  if(done.type==='scrub'){inspect();return}
  if(done.changed){
    pushHistory(done.before);
    if(done.type.startsWith('line-')){
      media=await prepare(p);
    }
    scheduleAutosave();
    refresh();
  }else{
    if(done.type==='kf-move'){selected=done.objId;tab='object';frame=p.objects.find(o=>o.id===done.objId).keys[done.kidx].f;refresh()}
    else if(done.type.startsWith('line-')){lineId=done.lineId;const l=lineNow();if(l){frame=l.start;choose(l.role,'line')}}
  }
});

$('#time').onpointercancel=()=>{
  if(!tlDrag)return;
  if(tlDrag.before)p=tlDrag.before;
  tlDrag=null;showHud('');refresh();
};

$('#tracks').onclick=e=>{
  if(tlDrag)return;
  const row=e.target.closest('[data-track]');
  if(!row)return;
  const part=e.target.closest('.clip,.kf-node')?.dataset,n=row.dataset.track;
  if(part?.line){
    lineId=part.line;frame=lineNow().start;
    choose(lineNow().role,'line');return;
  }
  if(part?.obj){
    frame=+part.f;choose(part.obj,'object');return;
  }
  if(part?.f!==undefined)frame=+part.f;
  else if(row.classList.contains('track'))seek(frameAtClientX(e.clientX),false);
  if(n==='cam'||n==='sound')choose(selected,n==='cam'?'camera':'mix');
  else if(n.startsWith('k-'))choose(n.slice(2),'object');
  else choose(n.slice(2));
};

// Ctrl + Wheel timeline zoom
$('#scrollTime').addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();
  setZoom(zoom*(e.deltaY<0?1.25:0.8));
},{passive:false});

// Viewport 3D Gizmo + Direct Object Dragging
function canvasNDC(e){
  const rect=canvas.getBoundingClientRect();
  return {x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height};
}

let vpDrag=null;
canvas.onpointermove=e=>{
  const ndc=canvasNDC(e);
  if(vpDrag){
    const snap=snapOn!==e.shiftKey;
    if(vpDrag.kind==='gizmo'){
      const patch=view.gizmo.moveDrag(ndc.x,ndc.y,snap);
      if(patch){
        const o=p.objects.find(v=>v.id===vpDrag.objId);
        let k=o.keys.find(kv=>kv.f===frame);
        if(!k){k=poseAt(o,frame);o.keys.push(k);o.keys.sort((a,b)=>a.f-b.f)}
        Object.assign(k,patch);
        vpDrag.changed=true;
        draw();
        if(patch.yaw!==undefined)showHud('Rotasi: '+patch.yaw.toFixed(1)+'°');
        else if(patch.scale!==undefined)showHud('Skala: '+patch.scale.toFixed(2)+'×');
        else showHud('X: '+k.x.toFixed(2)+'  Y: '+k.y.toFixed(2)+'  Z: '+k.z.toFixed(2));
      }
      return;
    }
    if(vpDrag.kind==='ground'){
      const pt=view.gizmo.projectGround(ndc.x,ndc.y,vpDrag.startZ);
      if(pt){
        const o=p.objects.find(v=>v.id===vpDrag.objId);
        let k=o.keys.find(kv=>kv.f===frame);
        if(!k){k=poseAt(o,frame);o.keys.push(k);o.keys.sort((a,b)=>a.f-b.f)}
        const q=snap?v=>Math.round(v*20)/20:v=>v;
        k.x=+Math.max(-30,Math.min(30,q(vpDrag.origX+(pt.x-vpDrag.startPt.x)))).toFixed(3);
        k.y=+Math.max(-30,Math.min(30,q(vpDrag.origY+(pt.y-vpDrag.startPt.y)))).toFixed(3);
        vpDrag.changed=true;
        draw();
        showHud('X: '+k.x.toFixed(2)+'  Y: '+k.y.toFixed(2)+'  Z: '+k.z.toFixed(2));
      }
      return;
    }
  }
  const hitAxis=view.gizmo.hit(ndc.x,ndc.y);
  view.gizmo.setHover(hitAxis);
  canvas.classList.toggle('pointer',Boolean(hitAxis));
  draw();
};

canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  pause();
  const ndc=canvasNDC(e);
  // Check gizmo hit first
  const hitAxis=view.gizmo.hit(ndc.x,ndc.y);
  const o=object();
  if(hitAxis&&o&&!o.locked){
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
    const k=poseAt(o,frame);
    view.gizmo.startDrag(ndc.x,ndc.y,hitAxis,k);
    vpDrag={kind:'gizmo',objId:o.id,before:structuredClone(p),changed:false};
    return;
  }
  // Check object pick
  const picked=view.pick(ndc.x,ndc.y);
  if(picked){
    selected=picked;tab='object';layers();inspect();timeline();draw();
    const target=p.objects.find(v=>v.id===picked);
    const mode=view.gizmo.getMode();
    if(target&&!target.locked&&!target.hold&&(mode==='select'||mode==='move')){
      const k=poseAt(target,frame);
      const pt=view.gizmo.projectGround(ndc.x,ndc.y,k.z);
      if(pt){
        canvas.setPointerCapture(e.pointerId);
        canvas.classList.add('dragging');
        vpDrag={kind:'ground',objId:picked,startZ:k.z,startPt:pt,origX:k.x,origY:k.y,before:structuredClone(p),changed:false};
      }
    }
  }
};

canvas.onpointerup=()=>{
  if(!vpDrag)return;
  const done=vpDrag;vpDrag=null;
  canvas.classList.remove('dragging');
  view.gizmo.endDrag();
  showHud('');
  if(done.changed){
    try{
      validate(p);
      const prev=done.before.objects.find(o=>o.id===done.objId);
      const k=p.objects.find(o=>o.id===done.objId).keys.find(v=>v.f===frame);
      followFloor(sceneAt(p,frame).set,poseAt(prev,frame),k);
      view.place(p,media,frame,[done.objId]);
      validate(p);
    }catch(e){p=done.before;refresh();error(e);return}
    pushHistory(done.before);
    scheduleAutosave();
    refresh();
  }
};

canvas.onpointercancel=()=>{
  if(!vpDrag)return;
  p=vpDrag.before;vpDrag=null;
  canvas.classList.remove('dragging');view.gizmo.endDrag();showHud('');refresh();
};

// Transform tool rail switching
function setTool(mode){
  view.gizmo.setMode(mode);
  all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===mode)));
  draw();
}
all('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));

function toggleSnap(){
  snapOn=!snapOn;
  prefs.snap=snapOn;savePrefs(prefs);
  syncAspectUI();
  toast(snapOn?'Snap aktif.':'Snap nonaktif.');
}
click('rail-snap',toggleSnap);
click('snap-tl',toggleSnap);

click('grid-toggle',()=>{
  const next=!view.getGrid();
  view.setGrid(next);prefs.grid=next;savePrefs(prefs);
  syncAspectUI();draw();
});

on('aspect-quick',v=>update(d=>d.aspect=v,false));
on('quality-quick',v=>{
  view.setQuality(v);prefs.quality=v;savePrefs(prefs);
  syncAspectUI();draw();
  toast('Pratinjau: '+qualityLabel(v));
});

function cut(){
  pause();tab='camera';
  if(shotNow().f===frame){refresh();return}
  update(d=>{
    d.shots.push({...structuredClone(shotNow()),f:frame,name:'Kamera '+(d.shots.length+1)});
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

function importAudio(lid,voiceId=''){
  file('audio/*',async f=>{
    if(f.size>18000000)throw new Error('Maksimum 18 MB per rekaman.');
    const audio=encodeBytes(await f.arrayBuffer()),samples=await decode(audio);
    await update(d=>{
      if(!lid)d.music={name:f.name,start:frame,volume:.35,audio};
      else{
        const l=d.lines.find(l=>l.id===lid);
        Object.assign(l,{audio,voiceId,lipSync:true,marks:[],end:Math.min(p.frames,l.start+Math.ceil(samples.length/2000))});
      }
    },true);
  });
}

function qc(){
  const messages=[...issues(p),...media.warnings,...view.check(p,media)];
  const badge=$('#qc-badge');
  if(badge){badge.hidden=!messages.length;badge.textContent=String(messages.length)}
  return messages;
}
const slug=()=>p.title.replace(/[^a-zA-Z0-9-]+/g,'-').slice(0,64)||'rex';
const save=()=>{
  download(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}),slug()+'.json');
  dirty=false;setStatus('Tersimpan JSON',false);
};
async function load(project){
  await replace(project,{autosave:false});
  frame=0;selected=p.objects[0]?.id;tab='object';lineId=null;zoom=1;
  $('#zoom-range').value='1';
  refresh();
}

click('new',()=>confirmBox('Mulai proyek kosong?','Simpan JSON untuk menyimpan pekerjaanmu sebelum melanjutkan.',()=>load(starter(data,true))));
click('save',save);
click('open',()=>file('.json',async f=>{
  if(f.size>96000000)throw new Error('Batas ukuran proyek 96 MB.');
  await load(JSON.parse(await f.text()));
}));
click('undo',()=>history(back,forward));
click('redo',()=>history(forward,back));
click('add',add);
click('cut',cut);
click('addkey',()=>{
  const o=object();if(!o)return;
  if(!frame){toast('Pose awal pada frame 0 tidak dapat dihapus.');return}
  const exact=o.keys.some(k=>k.f===frame);
  if(exact)update(d=>d.objects.find(v=>v.id===o.id).keys=d.objects.find(v=>v.id===o.id).keys.filter(k=>k.f!==frame));
  else changeKey(()=>{});
});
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
click('home',()=>seek(0));
click('end',()=>seek(p.frames-1));
click('prev',()=>seek(frame-1));
click('next',()=>seek(frame+1));
click('play',playback);
click('loop',()=>{loopPlay=!loopPlay;$('#loop').setAttribute('aria-pressed',String(loopPlay))});
click('minus',()=>setZoom(zoom/2));
click('plus',()=>setZoom(zoom*2));
click('zoom-fit',()=>setZoom(1));
$('#zoom-range').oninput=e=>{zoom=+e.target.value;timeline()};
click('guides',()=>{
  const next=$('#safe').hidden;
  $('#safe').hidden=!next;
  $('#guides').setAttribute('aria-pressed',String(next));
  prefs.guides=next;savePrefs(prefs);
});
click('expand',()=>document.body.classList.toggle('big'));

click('qc',()=>{
  pause();const messages=qc();draw();
  if(!messages.length){
    dialog('Pemeriksaan · '+p.frames+' frame','<div class="qc-list"><div class="qc-item ok"><span>🟢 Tidak ada masalah terdeteksi pada pemeriksaan otomatis.</span></div></div>'+
      note('Putar ulang untuk memastikan gerak, kontak objek, suara dan framing sesuai.'));
    return;
  }
  const rows=messages.map((m,idx)=>{
    const f=extractFrame(m);
    return '<div class="qc-item err"><span>🔴 '+esc(m)+'</span>'+(f!==null?'<button type="button" data-jump="'+f+'">Frame '+f+'</button>':'')+'</div>';
  }).join('');
  dialog('Pemeriksaan · '+messages.length+' temuan','<div class="qc-list">'+rows+'</div>');
  all('[data-jump]').forEach(b=>b.onclick=()=>{
    const f=+b.dataset.jump;modal.close();seek(f);toast('Berpindah ke frame '+f);
  });
});

click('shortcuts',()=>{
  pause();
  dialog('Pintasan keyboard','<div class="shortcut-grid">'+
    '<kbd>Spasi</kbd><span>Putar / jeda pratinjau</span>'+
    '<kbd>← / →</kbd><span>Mundur / maju 1 frame</span>'+
    '<kbd>Shift + ←/→</kbd><span>Mundur / maju 12 frame (0,5 dtk)</span>'+
    '<kbd>Home / End</kbd><span>Ke frame awal / akhir</span>'+
    '<kbd>Q / W / E / R</kbd><span>Pilih / Geser / Putar / Skala</span>'+
    '<kbd>G</kbd><span>Tampilkan / sembunyikan grid</span>'+
    '<kbd>K</kbd><span>Tambah / hapus keyframe</span>'+
    '<kbd>Ctrl + S</kbd><span>Simpan proyek JSON</span>'+
    '<kbd>Ctrl + Z / Y</kbd><span>Urungkan / ulangi</span>'+
    '<kbd>Ctrl + Scroll</kbd><span>Zoom linimasa</span>'+
    '</div>');
});

$('#skills small').textContent=data.skills.length;
click('skills',()=>{
  pause();dialog('Pustaka skill',note('Panduan untuk AI agent. Tautan membuka GitHub dan memerlukan internet.')+
    '<input id="filter" placeholder="Cari skill…" aria-label="Cari skill"><div id="library"></div>');
  const filter=$('#filter');
  (filter.oninput=()=>$('#library').innerHTML=data.skills.filter(v=>v.join(' ').toLowerCase().includes(filter.value.toLowerCase()))
    .map(([name,desc])=>'<p><a rel="noopener noreferrer" target="_blank" href="https://github.com/RahmatRamadhanimat/AI-agent-animation-skill/tree/main/skills/'+encodeURIComponent(name)+'">'+esc(name)+'</a>'+note(desc)+'</p>').join(''))();
});

click('close',()=>{if(busy)cancelled=true;else modal.close()});
modal.oncancel=e=>{if(busy){e.preventDefault();cancelled=true}};

click('export',()=>{
  pause();
  const asp=p.aspect||'16:9';
  const cfg=aspects[asp]||aspects['16:9'];
  const opts=cfg.sizes.map(w=>{
    const d=dimensions(w,asp);
    return [String(w),d.width+' × '+d.height+' ('+asp+')'];
  });
  const def=String(cfg.sizes[Math.min(2,cfg.sizes.length-1)]);
  const warnings=qc();
  dialog('Ekspor MP4 · '+asp,
    (warnings.length?note(warnings.length+' temuan. '+warnings.slice(0,3).join(' ')):'')+
    sel('width','Resolusi',def,opts)+
    note('24 fps · H.264 · '+(p.frames/fps).toFixed(2)+' detik · '+p.frames+' frame. Biarkan tab aktif selama ekspor.')+
    note('Ekspor selalu memakai kualitas Tinggi tanpa gizmo atau grid.')+
    button('go','Mulai ekspor','export','primary'));
  click('go',async()=>{
    const w=+$('#width').value,oldW=canvas.width,aspNow=p.aspect||'16:9';
    busy=true;cancelled=false;
    try{
      dialog('Mengekspor MP4','<progress id="progress" max="'+p.frames+'" value="0"></progress><p id="status">Menyiapkan enkoder…</p>'+button('cancel','Batalkan'));
      click('cancel',()=>cancelled=true);
      view.resize(w,aspNow);
      const blob=await mp4(canvas,f=>view.draw(p,media,f,{exportMode:true}),media.mix,(f,n)=>{
        $('#progress').value=f;$('#status').textContent='Frame '+f+' / '+n;
      },()=>cancelled);
      download(blob,slug()+'.mp4');modal.close();toast('Ekspor selesai. Periksa unduhan.');
    }finally{busy=false;view.resize(oldW,aspNow);draw()}
  });
});

window.addEventListener('keydown',e=>{
  if(busy||modal.open||e.target.matches('input,select,textarea'))return;
  const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
    if(k==='s'){e.preventDefault();save()}
    else if(k==='z'){e.preventDefault();$('#'+(e.shiftKey?'redo':'undo')).click()}
    else if(k==='y'){e.preventDefault();$('#redo').click()}
  }else if(e.code==='Space'){e.preventDefault();playback()}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(frame+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?12:1))}
  else if(e.key==='Home'){e.preventDefault();seek(0)}
  else if(e.key==='End'){e.preventDefault();seek(p.frames-1)}
  else if(k==='q')setTool('select');
  else if(k==='w')setTool('move');
  else if(k==='e')setTool('rotate');
  else if(k==='r')setTool('scale');
  else if(k==='g')$('#grid-toggle').click();
  else if(k==='k')$('#addkey').click();
  else if(e.key==='?')$('#shortcuts').click();
  else if(e.key==='Escape')document.body.classList.remove('big');
});

// Check for autosave recovery on startup
if(prefs.guides){$('#safe').hidden=false;$('#guides').setAttribute('aria-pressed','true')}
refresh();info.hidden=true;
(async()=>{
  const saved=await loadAutosave();
  if(!saved)return;
  const bar=$('#recovery-bar');
  $('#recovery-text').textContent='Ditemukan simpanan otomatis "'+saved.title+'" ('+formatTimeAgo(saved.savedAt)+' · '+saved.aspect+'). Pulihkan proyek?';
  bar.hidden=false;
  click('recover-yes',async()=>{
    bar.hidden=true;
    const proj=JSON.parse(saved.project);
    await load(proj);
    setStatus('Dipulihkan '+formatTimeAgo(saved.savedAt),false);
    toast('Proyek berhasil dipulihkan dari simpanan otomatis.');
  });
  click('recover-no',async()=>{
    bar.hidden=true;
    await clearAutosave();
    toast('Simpanan otomatis lama diabaikan.');
  });
})();

// Character Creator Modal (v3.2)
const creatorModal=$('#creator-modal');
let creatorStyle='roblox',applyStyle=false;
let creatorPreview=null,creatorDraft=null,creatorTargetId=null,creatorTab='look',creatorYaw=18,creatorMood='ramah',creatorAction='diam';

function closeCreator(){
  if(creatorPreview){creatorPreview.dispose();creatorPreview=null}
  if(creatorModal.open)creatorModal.close();
}
click('creator-close',closeCreator);
creatorModal.onclose=()=>{if(creatorPreview){creatorPreview.dispose();creatorPreview=null}};

function renderCreatorPreview(){
  if(!creatorDraft||!creatorPreview)return;
  creatorPreview.render(creatorDraft,creatorYaw,creatorMood,creatorAction,creatorStyle);
}

function renderCreator(){
  if(!creatorDraft)return;
  const d=creatorDraft,a=d.actor;
  $('#creator-title').textContent='Character Creator · '+d.name+' (Rev '+a.revision+')';
  const tabs=[['variasi','Gaya'],['look','Wajah'],['rig','Tubuh'],['outfit','Pakaian'],['meta','Identitas']];
  let panelHtml='';
  if(creatorTab==='variasi'){
    const current=d.wardrobe?.[creatorStyle]??{};
    const fields=[['eyes','Mata'],['hair','Rambut'],['shirt','Busana'],['extra','Aksesori'],['build','Tubuh']];
    const packages=collection[creatorStyle];
    panelHtml=sel('cc-visual','Gaya pratinjau',creatorStyle,Object.entries(visualStyles))+
      '<div class="cc-packages">'+packages.map(({title,values},i)=>{
        const active=Object.entries(values).every(([k,v])=>current[k]===v);
        return '<button type="button" data-preset="'+i+'" aria-pressed="'+active+'">'+
          '<i style="--cloth:'+values.primary+';--trim:'+values.accent+'"></i>'+esc(title)+'</button>';
      }).join('')+'</div>'+
      '<div class="creator-grid">'+fields.map(([k,label])=>sel('cc-design-'+k,label,current[k]??'',
        [['','Asli'],...Object.entries(choices[k])])).join('')+
        '<div class="cc-swatches">'+field('cc-design-primary','Baju',current.primary??a.outfit.top,'color')+
        field('cc-design-accent','Aksen',current.accent??'#ffbf42','color')+'</div></div>'+
      button('cc-reset-design','Pulihkan tampilan gaya ini','undo','wide')+
      '<label class="cc-apply-style"><input type="checkbox" id="cc-use-style" '+(applyStyle?'checked':'')+
      '>Ganti gaya seluruh proyek saat diterapkan</label>'+
      note('Tiap gaya menyimpan variasi sendiri. Pilihan Asli mengikuti desain dasar. Aksesori di sini menggantikan aksesori kepala bawaan.');
  }else if(creatorTab==='look'){
    panelHtml='<div class="creator-grid">'+
      field('cc-skin','Warna kulit',a.skin,'color')+
      field('cc-hair-color','Warna rambut',a.hair.color,'color')+
      sel('cc-brows','Alis',a.face.brows,['normal','thick','thin','flat','none'])+
      sel('cc-glasses','Kacamata',a.face.glasses,[['none','Tanpa'],['round','Bulat'],['square','Kotak']])+
      sel('cc-hair-top','Model rambut',a.hair.top,['messy','flat','spiky','curly','quiff','mohawk','bun'])+
      sel('cc-hair-fringe','Poni',a.hair.fringe,['none','straight','side','spiky','curtain','swoop'])+
      sel('cc-hair-tie','Ikatan rambut',a.hair.tie,['none','ponytail','pigtails','braid'])+
      field('cc-freckles','Bintik pipi',a.face.freckles,'checkbox')+
      num('cc-scale','Skala dasar',a.scale,.25,4,.05)+
      num('cc-seed','Seed acak',a.seed,1,99999,1)+
    '</div>';
  }else if(creatorTab==='rig'){
    const dim=dimensionsFor(d.rigSpec,creatorStyle);
    panelHtml=sel('cc-rig','Profil tubuh',d.rigSpec?.profile??'klasik',Object.entries(rigLabels))+
      note('Profil aktif · '+rigLabels[dim.profile]+'. Angka 1 berarti ukuran asli. Memilih profil akan mengatur ulang angka.')+
      '<div class="creator-grid">'+Object.entries(factors).map(([k,label])=>
        num('cc-rig-'+k,label,dim[k],.75,1.4,.005)).join('')+'</div>'+
      button('cc-rig-reset','Pulihkan ukuran profil','undo','wide')+
      note('Untuk pilihan Ikuti gaya visual, nilai yang kamu ubah manual tetap dipakai saat gaya berganti.');
  }else if(creatorTab==='outfit'){
    panelHtml='<div class="creator-grid">'+
      field('cc-top','Baju / Hoodie',a.outfit.top,'color')+
      field('cc-pants','Celana',a.outfit.pants,'color')+
      field('cc-shoes','Sepatu',a.outfit.shoes,'color')+
      sel('cc-badge','Emblem',a.outfit.badge,[['none','Tanpa'],['bolt','Petir']])+
    '</div>'+
    '<div class="card-title" style="margin-top:12px"><span>Preset Pakaian Cepat</span></div>'+
    '<div class="outfit-pills">'+OUTFIT_PRESETS.map(pr=>
      '<button type="button" class="outfit-pill" data-cc-preset="'+pr.id+'"><i style="background:'+pr.top+'"></i>'+esc(pr.name)+'</button>'
    ).join('')+'</div>'+
    '<div class="card-title" style="margin-top:12px"><span>Pakaian Alternatif ('+(d.altOutfits?.length||0)+')</span><button type="button" id="cc-save-outfit" class="sm">+ Simpan saat ini</button></div>'+
    '<div class="outfit-pills">'+(d.altOutfits||[]).map((of,i)=>
      '<button type="button" class="outfit-pill" data-cc-alt="'+i+'"><i style="background:'+esc(of.top)+'"></i>'+esc(of.name)+'</button>'
    ).join('')+'</div>'+
    '<div class="card-title" style="margin-top:12px"><span>Aksesori 3D</span></div>'+
    '<div class="acc-pills">'+ACCESSORIES.map(ac=>{
      const active=(d.accessories||[]).includes(ac.id);
      return '<button type="button" class="acc-pill'+(active?' active':'')+'" data-cc-acc="'+ac.id+'" aria-pressed="'+active+'" title="'+esc(ac.desc)+'">'+esc(ac.label)+'</button>';
    }).join('')+'</div>'+
    field('cc-acc-color','Warna aksesori',d.accColor||'#ef4444','color');
  }else{
    panelHtml='<div class="creator-grid">'+
      field('cc-name','Nama karakter',d.name,'text','maxlength="40"')+
      field('cc-tag','Peran / Tag',d.tag,'text','maxlength="28"')+
      sel('cc-habit','Kebiasaan gerak',d.habitAction||'diam',actions)+
      sel('cc-defmood','Ekspresi bawaan',d.defaultMood||'ramah',moods)+
      field('cc-voice-id','ElevenLabs Voice ID',d.voiceProfile?.voiceId||'','text','maxlength="64"')+
      note('Opsional. Gunakan ID suara pemeran yang disetujui, jangan kunci API.')+
      field('cc-vtone','Profil suara',d.voiceProfile?.tone||'Natural','text','maxlength="40"')+
      field('cc-vstyle','Gaya bicara',d.voiceProfile?.style||'Santai','text','maxlength="40"')+
      num('cc-vspeed','Kecepatan suara',d.voiceProfile?.speed??1,.5,1.6,.05)+
      field('cc-pers','Kepribadian',d.personality||'','text','maxlength="120"')+
    '</div>'+
    '<label class="split" style="margin-top:8px"><span>Bio singkat</span></label>'+
    '<textarea id="cc-bio" maxlength="220">'+esc(d.bio||'')+'</textarea>'+
    '<div class="card-title" style="margin-top:12px"><span>Riwayat Perubahan Desain</span></div>'+
    '<div class="rev-list">'+(d.history||[]).slice().reverse().map(h=>
      '<div class="rev-item"><span><b>Rev '+h.rev+'</b> · '+esc(h.note)+'</span><span>'+esc(h.at)+'</span></div>'
    ).join('')+'</div>';
  }

  const canDelete=!creatorTargetId&&d.uid&&!d.uid.startsWith('builtin-');
  const existingCanvas=$('#creator-canvas');
  if(!existingCanvas){
    $('#creator-body').innerHTML=
      '<div class="creator-layout">'+
        '<div class="creator-stage">'+
          '<strong id="cc-title-style"></strong>'+
          '<canvas id="creator-canvas" width="248" height="290" aria-label="Pratinjau 3D karakter"></canvas>'+
          '<div class="muted" style="font-size:10.5px">Seret untuk memutar 360°</div>'+
          '<div class="creator-moods" id="cc-moods"></div>'+
          '<button type="button" id="cc-wave" class="sm">Pose Sapa</button>'+
        '</div>'+
        '<div class="creator-controls">'+
          '<div class="creator-tabs" id="cc-tabs"></div>'+
          '<div class="creator-scroll" id="cc-panel"></div>'+
          '<div class="creator-footer">'+
            '<div class="tools"><button type="button" id="cc-random" class="sm">Acak</button>'+(canDelete?'<button type="button" id="cc-del" class="sm danger">Hapus</button>':'')+'</div>'+
            '<div class="tools"><button type="button" id="cc-save-lib" class="sm">Simpan ke Perpustakaan</button><button type="button" id="cc-apply" class="primary sm">'+(creatorTargetId?'Terapkan ke Adegan':'Tambahkan ke Adegan')+'</button></div>'+
          '</div>'+
        '</div>'+
      '</div>';
    const cv=$('#creator-canvas');
    creatorPreview=createCharPreview(cv);
    let spinDrag=null;
    cv.onpointerdown=e=>{spinDrag={x:e.clientX,yaw:creatorYaw};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!spinDrag)return;creatorYaw=spinDrag.yaw+(e.clientX-spinDrag.x)*0.9;renderCreatorPreview()};
    cv.onpointerup=()=>{spinDrag=null};
    click('cc-wave',()=>{creatorAction=creatorAction==='sapa'?'diam':'sapa';$('#cc-wave').textContent=creatorAction==='sapa'?'Pose Diam':'Pose Sapa';renderCreatorPreview()});
    click('cc-random',()=>{creatorDraft=randomizeLook(creatorDraft);renderCreator();toast('Tampilan karakter diacak.')});
    click('cc-save-lib',async()=>{
      const saved=await saveCharacter(creatorDraft,'Disimpan dari Character Creator');
      creatorDraft=structuredClone(saved);
      await refreshLibrary();
      renderCreator();
      toast(saved.name+' tersimpan di Perpustakaan Karakter (Rev '+saved.actor.revision+').');
    });
    if(canDelete)click('cc-del',async()=>{
      await deleteCharacter(creatorDraft.uid);
      await refreshLibrary();
      closeCreator();
      toast('Karakter dihapus dari perpustakaan.');
    });
    click('cc-apply',async()=>{
      const entry=structuredClone(creatorDraft);
      if(creatorTargetId){
        const applied=await update(proj=>{
          const idx=proj.objects.findIndex(v=>v.id===creatorTargetId);
          if(idx<0)return;
          const prev=proj.objects[idx];
          const updated=charToObject(entry,prev.id,0,0,0,0);
          updated.keys=prev.keys;
          if(prev.acting)updated.acting=prev.acting;
          if(prev.physics)updated.physics=prev.physics;
          updated.visible=prev.visible;
          if(prev.locked!==undefined)updated.locked=prev.locked;
          updated.actor.revision=Math.max(prev.actor.revision+1,entry.actor.revision);
          if(applyStyle)proj.visualStyle=creatorStyle;
          proj.objects[idx]=updated;
        });
        if(!applied)return;
        toast(entry.name+' diperbarui di adegan.');
      }else{
        const oid=id();
        const obj=charToObject(entry,oid,0,0,0,0);
        selected=oid;tab='object';
        if(!await update(proj=>{
          if(applyStyle)proj.visualStyle=creatorStyle;
          proj.objects.push(obj);
        }))return;
        toast(entry.name+' ditambahkan ke adegan.');
      }
      closeCreator();
    });
  }

  $('#cc-moods').innerHTML=moods.map(m=>'<button type="button" class="'+(creatorMood===m?'active':'')+'" data-cc-mood="'+m+'">'+m[0].toUpperCase()+m.slice(1)+'</button>').join('');
  all('[data-cc-mood]').forEach(b=>b.onclick=()=>{creatorMood=b.dataset.ccMood;all('[data-cc-mood]').forEach(x=>x.classList.toggle('active',x===b));renderCreatorPreview()});
  $('#cc-tabs').innerHTML=tabs.map(([k,lbl])=>'<button type="button" class="'+(creatorTab===k?'active':'')+'" data-cc-tab="'+k+'">'+lbl+'</button>').join('');
  all('[data-cc-tab]').forEach(b=>b.onclick=()=>{creatorTab=b.dataset.ccTab;renderCreator()});
  $('#cc-panel').innerHTML=panelHtml;

  const override=d.wardrobe?.[creatorStyle];
  $('#cc-title-style').textContent=visualStyles[creatorStyle]+(override?' · variasi':' · asli');
  if(creatorTab!=='variasi'&&override)$('#cc-panel').insertAdjacentHTML('afterbegin',
    note('Kamu mengedit desain dasar. Pilihan khusus di tab Gaya tetap diutamakan.'));
  // Bind controls by tab
  if(creatorTab==='variasi'){
    function setDesign(value){
      d.wardrobe??={};
      if(Object.keys(value).length)d.wardrobe[creatorStyle]=value;
      else delete d.wardrobe[creatorStyle];
      if(!Object.keys(d.wardrobe).length)delete d.wardrobe;
      renderCreator();
    }
    on('cc-visual',value=>{creatorStyle=value;renderCreator()});
    on('cc-use-style',v=>applyStyle=v);
    all('#cc-panel [data-preset]').forEach(btn=>btn.onclick=()=>{
      const values=collection[creatorStyle][Number(btn.dataset.preset)].values;
      setDesign({...override,...values});
    });
    for(const key of [...Object.keys(choices),'primary','accent'])on('cc-design-'+key,v=>{
      const next={...override};
      if(v)next[key]=v;
      else delete next[key];
      setDesign(next);
    });
    click('cc-reset-design',()=>setDesign({}));
  }else if(creatorTab==='rig'){
    function reset(profile){d.rigSpec={profile};renderCreator()}
    on('cc-rig',reset);
    click('cc-rig-reset',()=>reset(d.rigSpec?.profile??'klasik'));
    for(const k of Object.keys(factors))on('cc-rig-'+k,v=>{
      const next={...d.rigSpec,[k]:v};
      try{dimensionsFor(next,creatorStyle)}catch(err){renderCreator();throw err}
      d.rigSpec=next;renderCreatorPreview();
    });
  }else if(creatorTab==='look'){
    on('cc-skin',v=>{a.skin=v;renderCreatorPreview()});
    on('cc-hair-color',v=>{a.hair.color=v;renderCreatorPreview()});
    on('cc-brows',v=>{a.face.brows=v;renderCreatorPreview()});
    on('cc-glasses',v=>{a.face.glasses=v;renderCreatorPreview()});
    on('cc-hair-top',v=>{a.hair.top=v;renderCreatorPreview()});
    on('cc-hair-fringe',v=>{a.hair.fringe=v;renderCreatorPreview()});
    on('cc-hair-tie',v=>{a.hair.tie=v;renderCreatorPreview()});
    on('cc-freckles',v=>{a.face.freckles=v;renderCreatorPreview()});
    on('cc-scale',v=>{if(Number.isFinite(v)&&v>=.25&&v<=4){a.scale=v;renderCreatorPreview()}});
    on('cc-seed',v=>{if(Number.isInteger(v)&&v>=1){a.seed=v;renderCreatorPreview()}});
  }else if(creatorTab==='outfit'){
    on('cc-top',v=>{a.outfit.top=v;renderCreatorPreview()});
    on('cc-pants',v=>{a.outfit.pants=v;renderCreatorPreview()});
    on('cc-shoes',v=>{a.outfit.shoes=v;renderCreatorPreview()});
    on('cc-badge',v=>{a.outfit.badge=v;renderCreatorPreview()});
    on('cc-acc-color',v=>{d.accColor=v;renderCreatorPreview()});
    all('[data-cc-preset]').forEach(b=>b.onclick=()=>{
      const pr=OUTFIT_PRESETS.find(x=>x.id===b.dataset.ccPreset);
      if(!pr)return;
      a.outfit={top:pr.top,pants:pr.pants,shoes:pr.shoes,badge:pr.badge};
      renderCreator();
    });
    click('cc-save-outfit',()=>{
      d.altOutfits=Array.isArray(d.altOutfits)?d.altOutfits:[];
      d.altOutfits.push({name:'Outfit '+(d.altOutfits.length+1),...structuredClone(a.outfit)});
      renderCreator();toast('Pakaian alternatif ditambahkan.');
    });
    all('[data-cc-alt]').forEach(b=>b.onclick=()=>{
      const of=d.altOutfits?.[+b.dataset.ccAlt];
      if(!of)return;
      a.outfit={top:of.top,pants:of.pants,shoes:of.shoes,badge:of.badge||'none'};
      renderCreator();
    });
    all('[data-cc-acc]').forEach(b=>b.onclick=()=>{
      const setAcc=new Set(d.accessories||[]);
      if(setAcc.has(b.dataset.ccAcc))setAcc.delete(b.dataset.ccAcc);
      else setAcc.add(b.dataset.ccAcc);
      d.accessories=[...setAcc];
      renderCreator();
    });
  }else{
    on('cc-name',v=>{d.name=v.trim()||'Karakter';$('#creator-title').textContent='Character Creator · '+d.name+' (Rev '+a.revision+')'});
    on('cc-tag',v=>d.tag=v.trim()||'Kustom');
    on('cc-habit',v=>d.habitAction=v);
    on('cc-defmood',v=>{d.defaultMood=v;creatorMood=v;renderCreatorPreview()});
    on('cc-voice-id',v=>{
      if(!validVoice(v.trim()))throw Error('Voice ID tidak valid.');
      d.voiceProfile={...d.voiceProfile,voiceId:v.trim()};
    });
    on('cc-vtone',v=>{d.voiceProfile={...(d.voiceProfile||{}),tone:v}});
    on('cc-vstyle',v=>{d.voiceProfile={...(d.voiceProfile||{}),style:v}});
    on('cc-vspeed',v=>{d.voiceProfile={...(d.voiceProfile||{}),speed:v}});
    on('cc-pers',v=>d.personality=v);
    const bioEl=$('#cc-bio');if(bioEl)bioEl.onchange=()=>d.bio=bioEl.value;
  }
  renderCreatorPreview();
}

function openCreator(entry,targetObjId=null){
  pause();
  creatorDraft=structuredClone(entry);
  creatorTargetId=targetObjId;
  creatorStyle=p.visualStyle??'roblox';applyStyle=false;
  creatorTab='look';
  creatorYaw=18;
  creatorMood=creatorDraft.defaultMood||'ramah';
  creatorAction='diam';
  if(creatorPreview){creatorPreview.dispose();creatorPreview=null}
  $('#creator-body').innerHTML='';
  if(!creatorModal.open)creatorModal.showModal();
  renderCreator();
}

click('creator-export',()=>{
  if(!creatorDraft)return;
  const fname=(creatorDraft.name.replace(/[^a-zA-Z0-9-]+/g,'-').slice(0,40)||'karakter')+'.rexchar.json';
  download(new Blob([exportCharacterJson(creatorDraft)],{type:'application/json'}),fname);
  toast('Berkas karakter diekspor.');
});
click('creator-import',()=>file('.json',async f=>{
  const parsed=parseCharacterJson(await f.text());
  creatorDraft=parsed;applyStyle=false;
  renderCreator();
  toast('Karakter '+parsed.name+' dimuat. Klik Simpan ke Perpustakaan untuk menyimpan permanen.');
}));

// Load permanent Character Library on startup
refreshLibrary();

// Public API (100% compatible with v3.0 & v3.1 tools & tests)
window.setAnimationTime=s=>seek(s*fps);
window.studio={
  visualStyles,withStyle,rigLabels,dimensionsFor,collection,lookFor,
  exampleScript,
  fromScript:(text,options)=>fromScript(text,p,charLibrary,options),
  scene:(f=frame)=>p.board?structuredClone(sceneAt(p,f)):null,
  acting:(id,f=frame)=>{
    const actor=p.objects.find(o=>o.id===id&&o.actor);
    if(!actor||!Number.isInteger(f)||f<0||f>=p.frames)throw Error('Tokoh atau frame akting tidak valid.');
    const local=projectAt(p,f);return actingAt(local,media,local.objects.find(o=>o.id===id),f,poseAt);
  },
  checkHands:()=>view.checkHands(p,media),
  physics:f=>view.inspectPhysics(p,media,f??frame),
  corrected:(f=frame)=>{const project=structuredClone(p);return {project,changes:view.correct(project,media,f)}},
  rerouted:id=>{const project=structuredClone(p);return {project,turns:view.reroute(project,media,id)}},
  planDialogue:options=>planDialogue(p,options),
  planScenes:(options={})=>planScenes(p,{style:'smart',...options},poseAt),
  load,
  project:()=>structuredClone(p),
  qc,
  wav:()=>wav(media.mix),
  lips:id=>structuredClone(media.lines.find(l=>l.id===id)?.mouth??[]),
  voicePlan:()=>p.lines.map(({id,role,text,start,end,emotion,spoken,direction})=>({
    spoken:spoken?.trim()||text,direction:direction??'',
    id,role,text,start,end,emotion,voiceId:voiceFor(p,role),model:'eleven_multilingual_v2',language:'id',
    profile:structuredClone(p.objects.find(o=>o.id===role)?.characterMeta?.voiceProfile??{})
  })),
  size:(w,asp)=>view.resize(w,asp||p.aspect||'16:9'),
  frame:f=>{view.draw(p,media,f,{exportMode:true});return canvas.toDataURL('image/jpeg',.97).split(',')[1]},
  sound:()=>encodeBytes(media.mix.buffer),
  setTool,
  setQuality:q=>{view.setQuality(q);prefs.quality=q;savePrefs(prefs);syncAspectUI();draw()},
  autosave:()=>saveAutosave(p),
  library:()=>structuredClone(charLibrary),
  openCreator:(idx=2)=>openCreator(charLibrary[idx]||BUILTIN_CHARACTERS[2],null),
};
window.isReady=true;
