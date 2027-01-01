import {actingDefaults,actingAt,gestures,focusable,validateActing} from './lakon.mjs';
import {moods,poseAt} from './proyek.mjs';
import {play,stop} from './media.mjs';

export function openActing({p,media,frame,selected,view,canvas,modal,dialog,esc,icon,
  button,sel,num,group,note,click,on,apply,refresh}){
  const $=q=>modal.querySelector(q);
  const draft={...p,objects:structuredClone(p.objects)};
  const cast=draft.objects.filter(o=>o.visible&&o.actor);
  let actor=cast.find(o=>o.id===selected)??cast[0],f=frame,applied=false,clock=null;
  const object=id=>draft.objects.find(o=>o.id===id);
  const options=list=>list.map(o=>[o.id,o.name]);
  const active=()=>actor.acting?.beats.find(b=>b.start<=f&&f<b.end);
  const partner=()=>cast.find(o=>o.id!==actor.id);
  dialog('Akting tokoh',
    '<div class="physics acting"><div class="phys-view">'+
    '<div class="director-screen"><canvas id="act-canvas" aria-label="Pratinjau akting"></canvas></div>'+
    '<div class="phys-strip">'+button('act-play','','play','sm')+button('act-prev','','left','sm')+
    '<input type="range" id="act-range" min="0" max="'+(p.frames-1)+'" aria-label="Frame akting">'+
    button('act-next','','right','sm')+'<b id="act-time"></b></div>'+
    '<div id="act-state"></div>'+group('Dialog dan reaksi')+
    '<div id="act-lines"></div><div id="act-tracks"></div>'+
    '<div id="act-error" role="status"></div></div>'+
    '<div class="phys-settings">'+sel('act-role','Tokoh',actor.id,options(cast))+
    '<div id="act-options"></div><div id="act-cue"></div>'+
    button('act-apply','Terapkan akting','check','primary')+button('act-cancel','Batal')+
    '</div></div>');
  const screen=$('#act-canvas'),status=$('#act-error');
  const lines=[...p.lines].sort((a,b)=>a.start-b.start);
  $('#act-lines').innerHTML=lines.map((l,i)=>'<button data-speech="'+i+'"><b>F'+l.start+
    ' · '+esc(object(l.role).name)+'</b><span>'+esc(l.text)+'</span></button>').join('')||note('Belum ada dialog. Tambahkan isyarat manual di frame pilihan.');
  modal.querySelectorAll('[data-speech]').forEach(el=>el.onclick=()=>seek(lines[+el.dataset.speech].start));
  function pause(){
    if(clock)stop();
    clock=null;$('#act-play').innerHTML=icon('play');
    $('#act-play').setAttribute('aria-label','Putar dengan suara');
  }
  function seek(at){
    pause();preview(at);
  }
  function preview(at){
    const before=active();
    f=Math.max(0,Math.min(p.frames-1,at));
    if(active()!==before)cueFields();
    view.draw(draft,media,f,{exportMode:true});
    if(screen.width!==canvas.width||screen.height!==canvas.height){
      screen.width=canvas.width;screen.height=canvas.height;
    }
    screen.getContext('2d').drawImage(canvas,0,0);
    $('#act-time').textContent='F'+f+' / '+(p.frames-1);
    $('#act-range').value=f;
    const state=actingAt(draft,media,actor,f,poseAt);
    const line=lines.find(l=>l.start<=f&&f<l.end);
    const aim=object(state?.target);
    const action=state?.gesture?gestures[state.gesture]:'Otomatis';
    const speaking=line?.role===actor.id;
    const info=state?(speaking?'Bicara':line?'Menyimak':'Jeda'):'Pose dasar';
    const focus=aim?.visible&&!(f>aim.physics?.start)?aim.name:'Depan';
    $('#act-state').innerHTML='<b>'+esc(actor.name)+' · '+info+'</b>'+
      (state?'<span>'+icon('eye')+esc(focus)+'</span><span>'+action+'</span>':'');
    modal.querySelectorAll('[data-speech]').forEach(el=>el.setAttribute('aria-pressed',lines[+el.dataset.speech]===line));
    modal.querySelectorAll('[data-beat]').forEach(el=>el.setAttribute('aria-pressed',actor.acting.beats[+el.dataset.beat]===active()));
    for(const id of ['#act-lines','#act-tracks']){
      const list=$(id),entry=list.querySelector('[aria-pressed=true]');
      if(entry){
        const bottom=entry.offsetTop+entry.offsetHeight;
        if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight;
        if(entry.offsetTop<list.scrollTop)list.scrollTop=entry.offsetTop;
      }
    }
    $('#act-tracks').style.setProperty('--frame',100*f/p.frames+'%');
  }
  function edit(fn,at=f){
    pause();
    const old=cast.map(o=>structuredClone(o.acting));
    status.textContent='';
    try{fn();validateActing(draft,moods)}
    catch(e){
      cast.forEach((o,i)=>{if(old[i])o.acting=old[i];else delete o.acting});
      status.textContent=e.message;at=f;
    }
    f=at;settings();preview(at);
  }
  function enable(o,id){
    if(o.locked)throw Error('Buka kunci '+o.name+' sebelum mengatur akting.');
    o.acting??=actingDefaults(id);
    o.acting.partner=id;
  }
  function cueFields(){
    const c=actor.acting,b=active(),area=$('#act-cue');
    area.innerHTML='';
    if(!c||actor.locked)return;
    if(!b){
      area.innerHTML=button('act-add','Isyarat di frame ini','plus','wide key')+
        note('Pilih waktu di jeda atau dialog untuk menambahkan reaksi.');
      click('act-add',()=>edit(()=>{
        const next=c.beats.find(v=>v.start>f);
        const line=lines.find(l=>l.start<=f&&f<l.end);
        c.beats.push({start:f,end:Math.min(f+24,p.frames,next?.start??Infinity,line?.end??Infinity),
          mood:line?.role===actor.id?line.emotion:poseAt(actor,f).mood,
          gesture:line?.role===actor.id?'jelas':'angguk',target:c.partner});
        c.beats.sort((x,y)=>x.start-y.start);
      }));
      return;
    }
    const targets=draft.objects.filter(v=>v!==actor&&focusable(v));
    area.innerHTML=group('Isyarat pilihan')+sel('act-target','Tatapan',b.target??'',[['','Depan'],...options(targets)])+
      sel('act-mood','Ekspresi',b.mood,moods)+sel('act-gesture','Gestur',b.gesture,Object.entries(gestures))+
      num('act-start','Mulai',b.start,0,b.end-1)+num('act-last','Frame terakhir',b.end-1,b.start,p.frames-1)+
      button('act-remove','Hapus isyarat','trash');
    on('act-target',v=>edit(()=>b.target=v||null));
    on('act-mood',v=>edit(()=>b.mood=v));
    on('act-gesture',v=>edit(()=>b.gesture=v));
    on('act-start',v=>edit(()=>b.start=v,Math.max(v,f)));
    on('act-last',v=>edit(()=>b.end=v+1,Math.min(v,f)));
    click('act-remove',()=>edit(()=>c.beats.splice(c.beats.indexOf(b),1)));
  }
  function settings(){
    const c=actor.acting,area=$('#act-options'),others=cast.filter(o=>o!==actor);
    const pair=()=>object(actor.acting?.partner)??partner();
    if(actor.locked)area.innerHTML=note('Tokoh terkunci. Buka kuncinya untuk menyunting akting.');
    else{
      area.innerHTML=(c?
        sel('act-partner','Lawan bicara',c.partner??'',[['','Sendiri'],...options(draft.objects.filter(o=>o.actor&&o!==actor))])+
        num('act-intensity','Intensitas',c.intensity,.1,1.5,.01)+num('act-delay','Jeda (frame)',c.delay,0,12)+
        sel('act-hand','Tangan',c.hand,[['L','Kiri'],['R','Kanan']]):
        note('Pilih satu tokoh atau aktifkan tatapan dan reaksi dua arah sekaligus.')+
        button('act-on','Aktifkan untuk '+actor.name,'person','wide key'))+
        ((c?c.partner:others.length)?button('act-pair','Arahkan berdua','eye'):'')+
        (c?button('act-off','Lepas akting tokoh','trash'):'');
      click('act-on',()=>edit(()=>enable(actor,partner()?.id??null)));
      click('act-pair',()=>edit(()=>{
        const v=pair();
        if(!v?.visible)throw Error('Tampilkan lawan bicara lebih dulu.');
        enable(actor,v.id);enable(v,actor.id);
      }));
      click('act-off',()=>edit(()=>delete actor.acting));
      on('act-partner',v=>edit(()=>c.partner=v||null));
      for(const name of ['intensity','delay','hand'])on('act-'+name,v=>edit(()=>c[name]=v));
    }
    $('#act-tracks').innerHTML=(c?.beats??[]).map((b,i)=>
      '<button data-beat="'+i+'"><span>'+gestures[b.gesture]+'</span><i><b style="left:'+
      b.start*100/p.frames+'%;width:'+(b.end-b.start)*100/p.frames+'%"></b></i><small>'+
      b.start+' – '+(b.end-1)+'</small></button>').join('');
    modal.querySelectorAll('[data-beat]').forEach(el=>el.onclick=()=>{
      const b=c.beats[+el.dataset.beat];seek(Math.floor((b.start+b.end)/2));
    });
    cueFields();
  }
  on('act-role',id=>{pause();actor=object(id);status.textContent='';settings();preview(f)});
  $('#act-prev').setAttribute('aria-label','Frame sebelumnya');
  $('#act-next').setAttribute('aria-label','Frame berikutnya');
  $('#act-range').oninput=e=>seek(+e.target.value);
  click('act-prev',()=>seek(f-1));click('act-next',()=>seek(f+1));
  click('act-play',()=>{
    if(clock){pause();return}
    if(f===p.frames-1)preview(0);
    const current=clock=play(media.mix,f);
    $('#act-play').innerHTML=icon('pause');$('#act-play').setAttribute('aria-label','Jeda');
    function tick(){
      if(clock!==current||!modal.open)return;
      const at=current();
      if(at>=p.frames){seek(p.frames-1);return}
      if(f!==at)preview(at);
      requestAnimationFrame(tick);
    }
    tick();
  });
  click('act-cancel',()=>modal.close());
  click('act-apply',async()=>{
    pause();
    if(await apply(draft,f)){applied=true;modal.close()}
  });
  modal.addEventListener('close',()=>{if(clock)stop();clock=null;if(!applied)refresh()},{once:true});
  pause();settings();preview(f);
}
