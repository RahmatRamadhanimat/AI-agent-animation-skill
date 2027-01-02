import {jenis,portable,sceneEnd} from './interaksi.mjs';
import {validate,sceneAt} from './proyek.mjs';
import {prepare,play,stop} from './media.mjs';

export function openInteractions({p,media,data,frame,view,canvas,modal,dialog,button,num,sel,click,on,esc,refresh,apply}){
  const $=id=>modal.querySelector('#ix-'+id);
  let draft=structuredClone(p),track=media,f=frame,demo=false,applied=false,valid=false,clock;
  let list=draft.interactions??=[],index=Math.max(0,list.findLastIndex(i=>i.start<=f));
  dialog('Smart Character Interaction',
    '<div class="physics ix"><section class="phys-view">'+
    '<div class="director-screen"><canvas id="ix-image" aria-label="Pratinjau interaksi"></canvas></div>'+
    '<div class="phys-strip">'+button('ix-play','Putar','play','sm')+
    '<input type="range" min="0" id="ix-range" aria-label="Frame interaksi"><span id="ix-frame"></span></div>'+
    '<div id="ix-marks"></div><div id="ix-read"></div><div id="ix-info" role="status"></div></section>'+
    '<section class="phys-settings"><div id="ix-fields"></div>'+
    '<div class="phys-actions">'+button('ix-add','Tambah','','sm')+button('ix-remove','Hapus','','sm')+
    button('ix-demo','Coba demo','','sm')+'</div>'+
    button('ix-apply','Periksa dan terapkan','check','primary')+button('ix-cancel','Batal')+'</section></div>');
  const panel=$('image');
  const halt=()=>{if(clock)stop();clock=null;if(panel.isConnected)$('play').textContent='Putar'};
  const obj=id=>draft.objects.find(o=>o.id===id);
  const info=(msg,warn=false)=>{$('info').textContent=msg;$('info').classList.toggle('warning',warn)};
  function show(at){
    f=Math.min(draft.frames-1,Math.max(0,at));$('range').value=f;
    $('frame').textContent='F'+f+' / '+(draft.frames-1);
    const q=view.inspectPhysics(draft,track,f);
    view.draw(draft,track,f,{exportMode:true});
    panel.width=canvas.width;panel.height=canvas.height;
    panel.getContext('2d').drawImage(canvas,0,0);
    const e=q.interactions.find(v=>v.index===index);
    const held=e?.owner?obj(e.owner).name+' memegang '+obj(e.prop).name:
      e?.hands.some(h=>h.contact)?'Kontak tangan':e?'Gerak tangan':'Di luar interaksi';
    $('read').innerHTML='<b>'+esc(held)+'</b>'+ (e?.hands??[]).map(h=>
      '<span>'+esc(obj(h.actor).name)+' · '+(h.contact?'selisih '+(h.gap*1000).toFixed(1)+' mm':'bergerak')+'</span>').join('');
    const hit=q.contacts[0];
    if(e?.error)info(e.error,true);
    else if(hit)info('Benturan di F'+f+' · '+hit.map(id=>obj(id)?.name??'latar').join(' × '),true);
    else info(demo?'Demo akan mengganti proyek aktif jika diterapkan. Bisa diurungkan.':
      'Cek posisi bahu dan tempatkan benda dekat telapak. Pegangan berlangsung sampai akhir adegan.');
  }
  function seek(n){halt();if(valid)show(n)}
  function fields(){
    halt();
    const select=(id,label,value,arr)=>sel('ix-'+id,label,value,arr);
    const choices=arr=>arr.map(o=>[o.id,o.name]);
    const cast=choices(draft.objects.filter(o=>o.actor)),props=choices(draft.objects.filter(portable));
    const hands=[['R','Kanan'],['L','Kiri']];
    const v=list[index],shake=v?.type==='shake',pick=v?.type==='pickup',max=draft.frames-1;
    $('range').max=max;
    $('remove').disabled=!v;
    $('fields').innerHTML=v?
      select('index','Interaksi',String(index),list.map((k,i)=>[String(i),(i+1)+' · '+jenis[k.type]]))+
      select('type','Gerakan',v.type,Object.entries(jenis))+
      select('a',shake?'Tokoh A':'Pengambil',v.a,cast)+select('left','Tangan A',v.left,hands)+
      (pick?'':select('b',shake?'Tokoh B':'Penerima',v.b,cast)+select('right','Tangan B',v.right,hands))+
      (shake?'':select('prop','Benda',v.prop,props))+
      num('ix-start','Mulai',v.start,0,max)+num('ix-touch',shake?'Bersentuhan':'Ambil',v.touch,0,max)+
      (pick?'':num('ix-finish',shake?'Selesai':'Berpindah',v.finish,0,max)):
      '<p>Pilih Tambah untuk mengatur tangan dan waktu kontak. Coba demo untuk membuka contoh Jalu dan Nara sebagai draf.</p>';
    const marks=v?[['Mulai',v.start],[shake?'Kontak':'Ambil',v.touch],...(pick?[]:[[shake?'Selesai':'Oper',v.finish]])]:[];
    $('marks').innerHTML=marks.map(([label,t],i)=>button('ix-mark'+i,label+' · F'+t,'','sm')).join('');
    marks.forEach(([,t],i)=>click('ix-mark'+i,()=>seek(t)));
    on('ix-index',s=>{index=+s;f=list[index].touch;fields()});
    for(const key of ['type','a','b','left','right','prop','start','touch','finish']){
      on('ix-'+key,x=>{
        if(typeof x==='number'&&!Number.isFinite(x)){fields();return}
        v[key]=x;
        if(key==='type'){
          if(x==='shake')delete v.prop;else v.prop??=props[0]?.[0];
          if(x==='pickup'){delete v.b;delete v.right;delete v.finish}
          else{v.b??=cast.find(([id])=>id!==v.a)?.[0];v.right??='L';v.finish??=v.touch+21}
        }
        if(['start','touch','finish'].includes(key))f=x;
        fields();
      });
    }
    valid=false;
    try{
      validate(draft);view.sync(draft);show(f);valid=true;
    }catch(err){
      info(err.message,true);$('read').textContent='Sesuaikan pilihan untuk memperbarui pratinjau.';
      panel.width=1;
    }
    for(const id of ['play','range','apply'])$(id).disabled=!valid;
  }
  click('ix-add',()=>{
    const scene=sceneAt(draft,f),available=o=>o.visible&&!scene.hidden?.includes(o.id);
    const people=draft.objects.filter(o=>o.actor&&available(o));
    if(!people.length){info('Tambahkan tokoh atau pilih Coba demo.',true);return}
    const start=Math.max(scene.f??0,Math.min(f,sceneEnd(draft,f)-36));
    const v={a:people[0].id,left:'R',start,touch:start+12};
    if(people.length>=2)Object.assign(v,{type:'shake',b:people[1].id,right:'L',finish:Math.min(start+35,sceneEnd(draft,f)-1)});
    else Object.assign(v,{type:'pickup',prop:draft.objects.find(o=>portable(o)&&available(o))?.id});
    list.push(v);index=list.length-1;f=v.touch;fields();
  });
  click('ix-remove',()=>{list.splice(index,1);index=Math.max(0,index-1);fields()});
  click('ix-demo',async()=>{
    halt();$('demo').disabled=true;
    try{
      const sample=structuredClone({...data.interactionDemo,lines:data.lines});
      const audio=await prepare(sample);
      if(!modal.open||!panel.isConnected)return;
      track=audio;draft=sample;list=draft.interactions;index=1;f=list[1].finish;demo=true;fields();
    }finally{if(panel.isConnected)$('demo').disabled=false}
  });
  $('range').oninput=e=>seek(+e.target.value);
  click('ix-play',()=>{
    if(clock){halt();return}
    const source=clock=play(track.mix,f>=draft.frames-1?0:f);
    $('play').textContent='Jeda';
    function tick(){
      if(source!==clock||!modal.open)return;
      const at=source();
      if(at>=draft.frames){seek(draft.frames-1);return}
      if(f!==at)show(at);
      requestAnimationFrame(tick);
    }
    tick();
  });
  click('ix-cancel',()=>modal.close());
  click('ix-apply',async()=>{
    halt();if(!valid)return;
    const failure=list.length&&view.checkHands(draft,track);
    if(failure){show(failure.f);info(failure.message+' · F'+f,true);return}
    if(!list.length)delete draft.interactions;
    if(await apply(draft,f,demo)){applied=true;modal.close()}
  });
  modal.addEventListener('close',()=>{halt();if(!applied)refresh()},{once:true});
  fields();
}
