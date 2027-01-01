// Isyarat opsional. Semua waktu dalam frame absolut, ujung kanan eksklusif.
import {actorTrack} from './akting.mjs';
import {sampleFace} from './wajah.mjs';
import {smartBlinkFrames,computeSmartLookAt} from './animasi.mjs';

export const gestures={
  diam:'Tatap',angguk:'Angguk',geleng:'Geleng',jelas:'Jelaskan',
  tanya:'Bertanya',kaget:'Terperanjat',kedip:'Kedip',tawa:'Tertawa'
};
export const actingDefaults=partner=>({partner,intensity:1,delay:4,hand:'R',beats:[]});
export const focusable=o=>o.actor||(!o.hold&&!o.physics);
export function validateActing(p,moods){
  const valid=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  for(const o of p.objects){
    const c=o.acting;
    if(c===undefined)continue;
    const other=id=>p.objects.find(v=>v.id===id&&v.id!==o.id);
    if(!o.actor||!c||!(c.partner===null||other(c.partner)?.actor)||
      !Number.isFinite(c.intensity)||c.intensity<.1||c.intensity>1.5||
      !valid(c.delay,0,12)||!['L','R'].includes(c.hand)||!Array.isArray(c.beats)||c.beats.length>128)
      throw Error('Periksa pasangan, intensitas, jeda dan tangan untuk akting '+o.name+'.');
    let end=0;
    for(const b of c.beats){
      const target=other(b?.target);
      if(!b||!valid(b.start,end,p.frames-1)||!valid(b.end,b.start+1,p.frames)||
        !moods.includes(b.mood)||typeof b.gesture!=='string'||!Object.hasOwn(gestures,b.gesture)||
        !(b.target===null||(target&&focusable(target))))
        throw Error('Periksa sasaran dan isyarat '+o.name+'. Urutkan waktu, hindari tumpang tindih dan pilih sasaran tanpa pegangan atau simulasi benda.');
      end=b.end;
    }
  }
}
export function forgetTarget(o,id){
  if(!o.acting)return;
  if(o.acting.partner===id)o.acting.partner=null;
  for(const b of o.acting.beats)if(b.target===id)b.target=null;
}
const limit=(x,min=-1,max=1)=>Math.max(min,Math.min(max,x));
const smooth=x=>{x=limit(x,0,1);return x*x*(3-2*x)};
const mix=(a,b,w)=>a+(b-a)*w;

function gaze(p,k,o,target,f,poseAt){
  const v=p.objects.find(a=>a.id===target&&a.visible);
  if(!v||f>v.physics?.start)return [0,0];
  const dest=poseAt(v,f),dist=Math.hypot(dest.x-k.x,dest.y-k.y);
  const angle=computeSmartLookAt(k,dest,.65);
  const height=(obj,key)=>key.z+(obj.actor?1.28*obj.actor.scale*key.scale:0);
  const down=Math.atan2(height(o,k)-height(v,dest),Math.max(.3,dist));
  return [angle,limit(down,-.32,.38)];
}

// Mata berpindah sebelum kepala.
export function actingAt(p,track,o,f,poseAt){
  const dir=p.shots?.findLast(s=>s.f<=f)?.director;
  const partnerId=p.smartAnim!==false&&dir?.smart&&dir.roles.includes(o.id)?dir.roles.find(id=>id!==o.id):null;
  const c=o.acting??(partnerId?actingDefaults(partnerId):null);
  if(!c||!o.visible||f>o.physics?.start)return null;
  const k=poseAt(o,f);
  let partner=p.objects.find(v=>v.id===c.partner&&v.visible);
  // Tokoh yang sama bisa berbicara dengan orang berbeda di lokasi berikutnya.
  // Biarkan pilihan Sendiri dan sasaran isyarat manual tetap berlaku.
  if(p.board&&c.partner&&!partner){
    const others=p.objects.filter(v=>v.actor&&v.visible&&v.id!==o.id);
    if(others.length===1)partner=others[0];
  }
  const listener=partner?.id??c.partner;
  const lines=[],beats=[];
  for(const l of track.lines){
    if(l.role===o.id){
      lines.push(l);
      beats.push({at:Math.max(0,l.start-3),end:Math.min(p.frames,l.end+4),mood:l.emotion});
    }else if(l.role===partner?.id){
      const start=l.start+c.delay-3;
      lines.push({...l,start,end:Math.max(start+1,l.end)});
    }
  }
  const b=c.beats.find(v=>v.start<=f&&f<v.end);
  const len=b?b.end-b.start:1,age=b?f-b.start:0;
  const ramp=Math.min(5,len*.33);
  const envelope=lag=>b?smooth((age+1-lag)/ramp)*smooth((len-age)/ramp):0;
  const eyes=envelope(0),head=envelope(Math.min(2,len*.14));
  const base=gaze(p,k,o,listener,f,poseAt);
  const target=b?gaze(p,k,o,b.target,f,poseAt):base;
  const side=Math.sign(base[0])||Math.sign(k.yaw)||1;
  const manual=b?.gesture;
  if(b)beats.push({at:b.start,end:b.end,mood:b.mood});
  const timeline={frames:p.frames,fps:p.fps,lines};
  const state=actorTrack(sampleFace,timeline,o.id,{side,rest:k.mood,beats})(f);
  const {face}=state,weight=c.intensity;
  const rest=sampleFace(track,o.id,f,{mood:k.mood});
  // Intensitas mengubah ekspresi tanpa mengubah bentuk bibir dari klip suara.
  for(const prop of ['eyes','brow','angle','smile']){
    face[prop]=mix(rest[prop],face[prop],Math.min(1.15,weight));
  }
  const blinkAt=manual==='kedip'?[b.start+Math.floor(len/2)]:
    p.smartAnim===false?[]:smartBlinkFrames(o.actor.seed,p.frames);
  const surprise=b?.mood==='kaget'||lines.some(l=>l.role===o.id&&l.emotion==='kaget'&&l.start<=f&&f<l.end);
  face.blink=surprise&&manual!=='kedip'?0:sampleFace(track,o.id,f,{blinks:blinkAt}).blink;
  face.look=limit(mix(base[0],target[0],eyes)*1.23+.043*Math.sin(f*.18+o.actor.seed));
  face.lookY=limit(mix(base[1],target[1],eyes)*2.4);
  face.browBias*=weight;face.smirk*=weight;
  const u=(age+.5)/len,pulse=Math.sin(Math.PI*u);
  let yaw=0,nod=state.nod,tilt=state.tilt,lean=state.lean;
  let reach=state.arm*.88*(1-head),open=reach*.28,both=false;
  switch(manual){
    case 'angguk':nod+=head*.23*pulse;break;
    case 'geleng':yaw=.25*head*Math.sin(4*Math.PI*u);break;
    case 'jelas':reach+=head*(.73+.4*pulse);open+=.24*head;break;
    case 'tanya':reach+=.81*head;open+=.42*head;tilt+=side*.085*head;both=true;break;
    case 'kaget':reach+=1.02*head;open+=.48*head;both=true;break;
    case 'tawa':{
      const laugh=head*Math.sin(age*1.06);
      nod+=.096*laugh;lean+=.051*laugh;open+=.24*head;both=true;break;
    }
  }
  // Mata menangkap kabar lebih dulu, lalu badan menahan napas sebelum menjawab.
  // Jangan mengganti bentuk bibir, gerakan manual, pilihan Sendiri atau pegangan.
  let anticipation=0;
  if(partnerId&&partner?.id===partnerId&&!b&&k.action==='diam'&&!state.speaking){
    const next=track.lines.find(l=>l.role===o.id&&l.start>f);
    const last=next&&track.lines.findLast(l=>l.end<=next.start);
    const scene=p.board?.scenes.findLast(s=>s.f<=f);
    if(next&&last?.role===partnerId&&next.start-last.end<=12&&
       (!scene||last.start>=scene.f&&p.board.scenes.findLast(s=>s.f<=next.start)===scene)){
      const at=Math.max(last.start+2,last.end-7,next.start-14);
      const through=next.start-Math.min(3,Math.floor((next.start-at)/3));
      const u=(f-at)/Math.max(1,through-at);
      const peak=Math.sin(Math.PI*limit(u,0,1));
      const strong=['kaget','kesal','sedih'].includes(next.emotion);
      anticipation=strong?peak:peak*.52;
      const recoil=next.emotion==='kaget';
      const body=Math.sin(Math.PI*limit((u-.18)/.82,0,1))*(strong?1:.52);
      if(recoil)face.smile=mix(face.smile,-.12,Math.min(1,anticipation*weight));
      face.brow=limit(face.brow-(recoil?.055:.028)*anticipation*weight,-1,1);
      face.eyes=limit(face.eyes+(recoil?.23:.08)*anticipation*weight,0,1.45);
      if(recoil&&peak>.1)face.blink=0;
      tilt+=side*.073*body;
      nod+=(recoil?-.105:.065)*body;
      lean+=(recoil?-.092:.048)*body;
    }
  }
  const arms={};
  const free=hand=>!p.objects.some(v=>v.visible&&v.hold?.actor===o.id&&v.hold.side===hand&&
    f>=(v.hold.start??0)&&f<=(v.physics?.start??Infinity)+7);
  const preferred=free(c.hand)?c.hand:c.hand==='L'?'R':'L';
  if(k.action==='diam'||k.action==='duduk'){
    for(const hand of ['L','R'])if(free(hand)&&(both||preferred===hand)){
      const factor=weight*(hand===preferred?1:.77);
      arms[hand]={forward:-Math.min(1.34,reach*factor),outward:Math.min(.62,open*factor)};
    }
  }else lean=0;
  return {face,arms,anticipation,gesture:manual??null,target:b?b.target:listener,
    speaking:state.speaking,response:state.response,
    yaw:limit(mix(base[0],target[0],head)*.79+yaw*weight,-.73,.73),
    pitch:limit(mix(base[1],target[1],head)+nod*weight,-.34,.41),
    tilt:limit(tilt*weight,-.22,.22),lean:limit(lean*weight,-.17,.235)};
}
