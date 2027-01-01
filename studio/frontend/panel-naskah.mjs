import {exampleScript,fromScript} from './naskah.mjs';
import {prepare,play,stop,download} from './media.mjs';
import {sceneAt,current,aspectKeys} from './proyek.mjs';
import {styles} from './sinematik.mjs';

export function episodeDialog({p,media,frame,library,view,canvas,modal,dialog,esc,icon,
  button,sel,num,click,refresh,apply}){
  const $=q=>modal.querySelector(q);
  let draft=null,track=null,f=0,clock=null,applied=false,alive=true,observer;
  const seconds=n=>(n/24).toFixed(1).replace('.',',')+' dtk';
  const source=p.board?.text??exampleScript;
  dialog('Storyboard & Episode Builder',
    '<div class="episode"><section class="ep-source">'+
    '<div class="ep-tools"><label for="ep-text">Naskah</label>'+
    button('ep-example','Contoh','','sm')+button('ep-import','Buka TXT','folder','sm')+
    '<input type="file" accept=".txt,.md,text/plain" id="ep-file" hidden></div>'+
    '<textarea id="ep-text" maxlength="60000" spellcheck="false" placeholder="Nama (emosi): dialog"></textarea>'+
    '<details><summary>Cara menulis adegan</summary>'+
    '<p>Mulai dengan <code># Judul | Lokasi | Suasana</code>. Tanpa judul adegan, pisahkan adegan dengan baris kosong.</p>'+
    '<p>Tulis <code>Nama (emosi): dialog</code> atau <code>* Nama | gerakan | detik</code>. Emosi boleh dikosongkan dengan menghapus tanda kurungnya.</p>'+
    '<p>Kalimat seperti <i>Jalu menguap.</i> atau <i>Nara berkata, “Pagi!”</i> juga bisa dipakai satu per baris.</p>'+
    '<p>Nama yang belum dikenal mendapat pemeran pengganti. Rekaman diambil dari proyek aktif jika nama dan teks cocok.</p></details>'+
    sel('ep-style','Kamera',p.board?.style??'dialog',styles)+sel('ep-aspect','Format',p.aspect??'16:9',aspectKeys)+
    num('ep-speed','Tempo baca',p.board?.tempo??1,.5,2,.1)+
    button('ep-build','Susun draf','layers','primary')+
    '<div id="ep-status" role="status"></div></section>'+
    '<section class="ep-right"><div class="ep-tools"><strong id="ep-title">Pratinjau</strong>'+
    button('ep-archive','Unduh JSON','save','sm')+'</div>'+
    '<div class="director-screen"><canvas id="ep-image" aria-label="Pratinjau episode"></canvas></div>'+
    '<div class="phys-strip">'+button('ep-play','','play','sm')+
    '<input id="ep-range" type="range" min="0" aria-label="Frame episode"><span id="ep-frame"></span></div>'+
    '<div id="ep-summary"></div><div id="ep-cards"></div>'+
    '<div id="ep-shots"></div><div class="ep-tools ep-footer">'+button('ep-cancel','Batal','','sm')+
    button('ep-apply','Buka di editor','right','primary')+'</div></section></div>');
  const input=$('#ep-text'),status=$('#ep-status'),image=$('#ep-image'),range=$('#ep-range');
  input.value=source;
  const halt=()=>{
    if(clock)stop();
    clock=null;$('#ep-play').innerHTML=icon('play');$('#ep-play').setAttribute('aria-label','Putar episode');
  };
  function enable(ready){
    for(const id of ['ep-play','ep-range','ep-archive','ep-apply'])$('#'+id).disabled=!ready;
    $('#ep-cards').inert=$('#ep-shots').inert=!ready;
  }
  function change(){
    halt();enable(false);
    status.textContent='Naskah atau opsi berubah. Susun draf untuk memperbarui gambar.';
  }
  for(const id of ['ep-text','ep-style','ep-aspect','ep-speed'])$('#'+id).oninput=change;
  function render(at,target){
    view.draw(draft,track,at,{exportMode:true});
    const ratio=canvas.width/canvas.height;
    const w=target===image?canvas.width:Math.round(Math.min(340,220*ratio));
    if(target.width!==w||target.height!==Math.round(w/ratio)){
      target.width=w;target.height=Math.round(w/ratio);
    }
    target.getContext('2d').drawImage(canvas,0,0,w,target.height);
  }
  function preview(at){
    f=Math.max(0,Math.min(draft.frames-1,at));
    render(f,image);range.value=f;
    const sc=sceneAt(draft,f),shot=current(draft.shots,f);
    const card=$('[data-scene="'+sc.f+'"]');
    if(!card.dataset.ready){
      const thumb=card.querySelector('canvas');
      thumb.width=272;thumb.height=Math.round(272*image.height/image.width);
      thumb.getContext('2d').drawImage(image,0,0,thumb.width,thumb.height);card.dataset.ready='1';
    }
    $('#ep-frame').textContent='F'+f+' / '+(draft.frames-1);
    $('#ep-title').textContent=draft.title;
    for(const el of modal.querySelectorAll('[data-scene],[data-ep-shot]')){
      const on=el.hasAttribute('data-scene')?+el.dataset.scene===sc.f:+el.dataset.epShot===shot.f;
      el.setAttribute('aria-pressed',on);
      if(on){
        const list=el.parentElement;
        if(el.offsetLeft<list.scrollLeft)list.scrollLeft=el.offsetLeft;
        else if(el.offsetLeft+el.offsetWidth>list.scrollLeft+list.clientWidth)
          list.scrollLeft=el.offsetLeft+el.offsetWidth-list.clientWidth;
      }
    }
  }
  function seek(at){halt();preview(at)}
  function show(start){
    const scenes=draft.board.scenes,missing=draft.lines.filter(l=>!l.audio).length;
    view.sync(draft);range.max=draft.frames-1;
    $('#ep-summary').textContent=[scenes.length+' adegan',draft.shots.length+' bidikan',
      draft.objects.filter(o=>o.actor).length+' tokoh',seconds(draft.frames)].join('  ·  ');
    $('#ep-cards').innerHTML=scenes.map((s,i)=>{
      const end=scenes[i+1]?.f??draft.frames;
      return '<button data-scene="'+s.f+'"><canvas></canvas><b>'+String(i+1).padStart(2,'0')+' &nbsp; '+esc(s.name)+
        '</b><span>'+esc(s.set)+' · '+seconds(end-s.f)+'</span></button>';
    }).join('');
    observer?.disconnect();
    const cards=modal.querySelectorAll('[data-scene]');
    observer=new IntersectionObserver(entries=>{
      if(!alive||!modal.open||clock)return;
      for(const e of entries)if(e.isIntersecting&&e.target.isConnected)e.target.paint();
    },{root:$('#ep-cards')});
    cards.forEach((el,i)=>{
      const s=scenes[i],duration=(scenes[i+1]?.f??draft.frames)-s.f;
      const thumb=()=>{if(!el.dataset.ready){
        render(s.f+Math.floor(duration/2),el.querySelector('canvas'));el.dataset.ready='1';
      }};
      el.paint=thumb;observer.observe(el);
      if(i<4||start>=s.f&&start<s.f+duration)thumb();
      el.onclick=()=>{thumb();seek(s.f)};
    });
    $('#ep-shots').innerHTML=draft.shots.map(s=>'<button class="sm" data-ep-shot="'+s.f+'">F'+s.f+' · '+esc(s.name)+'</button>').join('');
    modal.querySelectorAll('[data-ep-shot]').forEach(el=>el.onclick=()=>seek(+el.dataset.epShot));
    status.textContent=(draft.lines.length-missing)+' dari '+draft.lines.length+' dialog punya rekaman. '+
      (missing?'Tambahkan suara di Audio. ':'')+(draft===p?'Susun ulang membuat draf baru dari naskah awal.':'Buka di editor akan mengganti proyek aktif. Bisa diurungkan.');
    status.classList.toggle('warn',missing>0);
    seek(start);enable(true);
  }
  async function build(existing=false){
    halt();enable(false);status.textContent='Menyiapkan gambar dan suara…';
    const left=$('.ep-source');left.inert=true;
    try{
      const project=existing?p:fromScript(input.value,p,library,{tempo:$('#ep-speed').valueAsNumber,
        style:$('#ep-style').value,aspect:$('#ep-aspect').value});
      const sound=existing?media:await prepare(project);
      if(!alive||!modal.open)return;
      draft=project;track=sound;show(existing?frame:0);
    }catch(e){status.classList.add('warn');status.textContent=e.message}
    finally{left.inert=false}
  }
  range.oninput=()=>seek(+range.value);
  click('ep-play',()=>{
    if(clock){halt();return}
    if(f===draft.frames-1)preview(0);
    const source=clock=play(track.mix,f);
    $('#ep-play').innerHTML=icon('pause');$('#ep-play').setAttribute('aria-label','Jeda');
    function tick(){
      if(!alive||!modal.open||clock!==source)return;
      const at=source();
      if(at>=draft.frames){seek(draft.frames-1);return}
      if(f!==at)preview(at);
      requestAnimationFrame(tick);
    }
    tick();
  });
  click('ep-build',()=>build());
  click('ep-example',()=>{input.value=exampleScript;change()});
  click('ep-import',()=>{$('#ep-file').value='';$('#ep-file').click()});
  $('#ep-file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    if(file.size>240000){status.textContent='Berkas terlalu besar. Batas 60.000 karakter.';return}
    try{input.value=await file.text();change()}catch{status.textContent='Berkas gagal dibaca.'}
  };
  click('ep-archive',()=>download(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),'Episode.json'));
  click('ep-cancel',()=>modal.close());
  click('ep-apply',async()=>{
    halt();enable(false);
    try{await apply(draft,f);applied=true;modal.close()}
    catch(e){status.textContent=e.message;enable(true)}
  });
  modal.addEventListener('close',()=>{
    alive=false;observer?.disconnect();if(clock)stop();clock=null;
    if(!applied)refresh();
  },{once:true});
  return build(!!p.board);
}
