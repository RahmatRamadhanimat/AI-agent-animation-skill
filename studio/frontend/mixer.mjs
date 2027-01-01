import {validate,moods,voiceFor,fps} from './proyek.mjs';
import {channels,suggestEmotion,wav,step} from './suara.mjs';
import {prepare,play,stop,decode,encodeBytes,download} from './media.mjs';

function wave({bins,duration},clip,frames){
  const scale=20/Math.max(.08,...bins);
  const bars=Array.from(bins,(x,i)=>{
    const y=Math.max(.4,x*scale);
    return 'M'+i+' '+(22-y).toFixed(1)+'v'+(2*y).toFixed(1);
  }).join('');
  const width=duration/frames*100;
  return '<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 '+Math.max(1,bins.length)+' 44" '+
    'style="left:'+clip.start/frames*100+'%;width:'+width+'%"><path stroke="currentColor" stroke-width="1.2" d="'+bars+'"/></svg>';
}

// Semua perubahan di modal dibuat pada salinan. Sekali Terapkan = sekali Undo.
export function openMixer({project,frame,modal,dialog,esc,icon,apply}){
  const draft=structuredClone(project);
  draft.mixer??={voices:[],duck:0};
  draft.effects??=[];
  let pos=frame,clock,media,closed=false,working=false;
  const q=s=>modal.querySelector(s);
  const each=(s,fn)=>modal.querySelectorAll(s).forEach(fn);
  const stamp=f=>Math.floor(f/1440)+':'+String(Math.floor(f/fps)%60).padStart(2,'0')+'.'+String(Math.round((f%fps)*100/fps)).padStart(2,'0');
  const colors=['#42decc','#b69aff','#78bfff','#fe99b7'];
  const percent=(id,title,v,max=200)=>
    '<label class="au-level"><input id="'+id+'" type="range" min="0" max="'+max+'" value="'+Math.round(100*v)+'" aria-label="'+esc(title)+'"><output>'+Math.round(v*100)+'%</output></label>';
  function row(t,i){
    const {kind,name,settings:s,clips,audible}=t;
    const voice=kind==='voice';
    const color=voice?colors[i%colors.length]:kind==='music'?'#ffbc68':'#ff8895';
    const sub=voice?clips.length+' dialog'+(voiceFor(draft,t.role)?' · ID tersimpan':''):kind==='music'?'Latar':'Efek';
    return '<div class="au-row" data-mix="'+i+'" style="--track:'+color+'">'+
      '<div class="au-name"><b title="'+esc(name)+'">'+esc(name)+'</b><small>'+sub+'</small></div>'+
      '<div class="au-switch">'+['mute','solo'].map((key,k)=>{
        const label=(k?'Solo ':'Bisukan ')+name;
        return '<button data-mode="'+key+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-pressed="'+!!s[key]+'">'+(k?'S':'M')+'</button>';
      }).join('')+'</div>'+
      '<div class="au-graph'+(audible?'':' off')+'">'+clips.map(c=>wave(media.waves.get(c),c,draft.frames)).join('')+'</div>'+
      percent('mix-gain-'+i,'Volume '+name,s.volume)+
      (voice?'<small class="au-type">Suara</small>':'<div class="au-at"><input type="number" min="0" max="'+(draft.frames-1)+'" value="'+s.start+'" title="Frame awal" aria-label="Frame awal '+esc(name)+'"><button title="Lepas klip" data-remove>'+icon('trash')+'</button></div>')+
      '</div>';
  }
  function line(l,i){
    const suggestion=suggestEmotion(l.text);
    const name=draft.objects.find(o=>o.id===l.role).name;
    return '<div class="au-line" data-cue="'+i+'">'+
      '<button title="Dengar dialog dalam campuran" data-listen>'+icon('play')+stamp(l.start)+'</button>'+
      '<b>'+esc(name)+'</b><span title="'+esc(l.text)+'">'+esc(l.text)+'</span>'+
      '<select aria-label="Ekspresi '+esc(name)+'">'+moods.map(m=>'<option '+(m===l.emotion?'selected':'')+'>'+m+'</option>').join('')+'</select>'+
      '<button data-hint '+(suggestion===l.emotion?'disabled':'')+' title="Saran dari teks">'+(suggestion===l.emotion?'Sesuai':'Pilih '+suggestion)+'</button>'+
      '<label><input type="checkbox" '+(l.lipSync?'checked ':'')+(l.audio?'':'disabled ')+'> '+(l.audio?'Bibir ID':'Tanpa klip')+'</label></div>';
  }
  function cursor(){
    q('.audio-desk').style.setProperty('--pos',pos/draft.frames*100+'%');
    q('#au-time').textContent=stamp(pos)+' / '+stamp(draft.frames);
    q('#au-seek').value=pos;
  }
  function pause(){
    clock=null;stop();
    if(q('#au-play'))q('#au-play').innerHTML=icon('play')+'Putar';
  }
  function listen(from,end=draft.frames){
    pause();pos=from;cursor();
    const read=clock=play(media.mix.subarray(0,end*step),pos);
    q('#au-play').innerHTML=icon('pause')+'Jeda';
    function tick(){
      if(read!==clock||closed)return;
      pos=read();
      if(pos>=end){pause();pos=from;cursor();return}
      cursor();requestAnimationFrame(tick);
    }
    tick();
  }
  function render(){
    const tracks=channels(draft);
    const db=media.peak?(20*Math.log10(media.peak)).toFixed(1):'−∞';
    const area=q('#content'),scroll=area.scrollTop;
    const html='<div class="audio-desk">'+
      '<div class="au-bar"><button id="au-play">'+icon('play')+'Putar</button><button id="au-home" title="Ke awal">'+icon('left')+'</button>'+
      '<strong id="au-time"></strong><input type="range" id="au-seek" min="0" max="'+(draft.frames-1)+'" aria-label="Posisi audio">'+
      '<button id="au-wav">'+icon('export')+'Unduh WAV</button></div>'+
      '<div class="au-mix"><div class="au-row au-head"><span>Jalur</span><span>Bisu / Solo</span><div class="au-ruler">'+
      [0,.25,.5,.75,1].map(t=>'<span>'+(t*draft.frames/fps).toFixed(1)+'s</span>').join('')+'</div><span>Volume</span><span>Mulai</span></div>'+
      tracks.map(row).join('')+
      '<div class="au-main"><b>Master</b>'+percent('au-master','Volume utama',draft.volume)+
      '<span class="au-meter'+(media.peak>1?' hot':'')+'"><i style="width:'+Math.min(100,media.peak*100)+'%"></i></span><strong>'+db+' dBFS</strong>'+
      '<span>Redam latar</span>'+percent('au-duck','Redam latar saat bicara',draft.mixer.duck,100)+'</div></div>'+
      '<div class="au-files"><button id="au-bg">'+icon('audio')+(draft.music?'Ganti latar':'Tambah latar')+'</button>'+
      '<button id="au-fx" '+(draft.effects.length>=16?'disabled':'')+'>'+icon('plus')+'Efek suara</button>'+
      '<small>Klip baru mulai di posisi putar. Gelombang menunjukkan rekaman asli.</small><input type="file" accept="audio/*" hidden id="au-file"></div>'+
      '<div class="au-bar au-heading"><b>Dialog & ekspresi</b><small>Bibir ID mengikuti ucapan Indonesia dan penanda manual.</small>'+
      '<button id="au-auto">Sinkronkan semua dialog</button></div>'+
      '<div class="au-lines">'+(draft.lines.map(line).join('')||'<p>Tambahkan dialog di linimasa.</p>')+'</div>'+
      '<div class="au-footer"><span id="au-info" role="status"></span><button id="au-cancel">Batal</button><button id="au-apply" class="primary">Terapkan audio</button></div></div>';
    area.innerHTML=html;
    cursor();area.scrollTop=scroll;
    q('#au-info').textContent=media.warnings[0]||'Draf lokal · 48 kHz · mono';
    q('#au-cancel').onclick=()=>modal.close();
    q('#au-apply').onclick=async()=>{
      pause();
      if(await apply(draft))modal.close();
    };
    q('#au-play').onclick=()=>clock?pause():listen(pos);
    q('#au-home').onclick=()=>{pause();pos=0;cursor()};
    q('#au-seek').oninput=e=>{pause();pos=+e.target.value;cursor()};
    q('#au-wav').onclick=()=>download(wav(media.mix),'audio_master.wav');
    q('#au-auto').onclick=()=>change(()=>{for(const l of draft.lines)if(l.audio)l.lipSync=true});
    each('.au-level input',el=>el.oninput=()=>el.nextElementSibling.textContent=el.value+'%');
    q('#au-master').onchange=e=>change(()=>draft.volume=e.target.value/100);
    q('#au-duck').onchange=e=>change(()=>draft.mixer.duck=e.target.value/100);
    each('[data-mix]',el=>{
      const t=tracks[+el.dataset.mix],s=t.settings;
      function adjust(k,v){
        change(()=>{
          if(t.kind==='voice'&&!draft.mixer.voices.includes(s))draft.mixer.voices.push(s);
          s[k]=v;
        });
      }
      el.querySelector('input[type=range]').onchange=e=>adjust('volume',e.target.value/100);
      el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>adjust(b.dataset.mode,!s[b.dataset.mode]));
      el.querySelector('.au-graph').onclick=e=>{
        pause();const rect=e.currentTarget.getBoundingClientRect();
        pos=Math.max(0,Math.min(draft.frames-1,Math.floor((e.clientX-rect.left)/rect.width*draft.frames)));cursor();
      };
      if(t.kind!=='voice'){
        el.querySelector('input[type=number]').onchange=e=>adjust('start',e.target.valueAsNumber);
        el.querySelector('[data-remove]').onclick=()=>change(()=>{
          if(t.kind==='music')draft.music=null;
          else draft.effects.splice(draft.effects.indexOf(s),1);
        });
      }
    });
    each('[data-cue]',el=>{
      const l=draft.lines[+el.dataset.cue];
      el.querySelector('[data-listen]').onclick=()=>listen(l.start,l.end);
      el.querySelector('select').onchange=e=>change(()=>l.emotion=e.target.value);
      el.querySelector('[data-hint]').onclick=()=>change(()=>l.emotion=suggestEmotion(l.text));
      el.querySelector('input').onchange=e=>change(()=>l.lipSync=e.target.checked);
    });
    const picker=q('#au-file');
    for(const key of ['bg','fx'])q('#au-'+key).onclick=()=>{
      pause();picker.value='';
      picker.onchange=()=>change(async()=>{
        const file=picker.files[0];
        if(!file)return;
        if(file.size>18000000)throw Error('Maksimum 18 MB per klip.');
        const audio=encodeBytes(await file.arrayBuffer());
        await decode(audio);
        const clip={audio,name:file.name.slice(0,180),start:pos,volume:key==='bg' ? .3 : .7};
        if(key==='bg')draft.music=clip;
        else draft.effects.push(clip);
      });
      picker.click();
    };
  }
  async function change(fn){
    if(working||closed)return;
    working=true;
    pause();
    const area=q('#content'),prev={...draft,mixer:structuredClone(draft.mixer),
      lines:draft.lines.map(l=>({...l})),effects:draft.effects.map(t=>({...t})),music:draft.music&&{...draft.music}};
    area.inert=true;
    let message='';
    try{
      await fn();validate(draft);media=await prepare(draft);
    }catch(e){
      Object.assign(draft,prev);
      message=e.message;
      media=await prepare(draft);
    }finally{
      working=false;area.inert=false;
    }
    if(!closed){
      render();
      if(message)q('#au-info').textContent=message;
    }
  }
  dialog('Audio & Voice Studio','<div class="audio-desk">Menyiapkan rekaman…</div>');
  modal.addEventListener('close',()=>{closed=true;pause()},{once:true});
  return change(()=>{});
}
