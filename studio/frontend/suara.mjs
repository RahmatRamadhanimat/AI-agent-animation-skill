// Perkiraan suku kata dari energi take kering dan bobot huruf auto-lipsync.
export const shapes=['REST','MID','MBP','FV','A','IE','OU'];
export const rate=48000, step=2000; // rex-1, 24 fps
export function suggestEmotion(text){
  const s=text.toLowerCase();
  if(/\b(hah|astaga|waduh|gawat|ya ampun|kaget)\b|\?!|!\?/.test(s))return 'kaget';
  if(/\b(kesal|berisik|sebal|nyebelin|diam|capek deh)\b/.test(s))return 'kesal';
  if(/\b(sedih|kehilangan|kangen|menangis|kecewa|maaf)\b/.test(s))return 'sedih';
  if(/\b(hehe|wkwk\w*|kena deh|tuh|bercanda|iseng)\b/.test(s))return 'jahil';
  if(/\?|\b(kok|kenapa|gimana|bagaimana|apaan|dong)\b/.test(s))return 'penasaran';
  if(/\b(halo|hai|terima kasih|makasih|selamat|yuk)\b/.test(s))return 'ramah';
  return 'netral';
}
function units(text){
  let end=0;
  return (text.toLowerCase().match(/ng|ny|sy|kh|[a-z]/g)||[]).map(c=>{
    const [shape,w]=c==='a'?['A',1.65]:'ie'.includes(c)?['IE',c==='i'?1.45:1.35]:
      'uo'.includes(c)?['OU',1.55]:'mbp'.includes(c)?['MBP',.92]:'fv'.includes(c)?['FV',.95]:['MID',.68];
    end+=w;
    return {shape,end};
  });
}
export function lips(clip,samples){
  const count=clip.end-clip.start;
  const rms=Array.from({length:count},(_,f)=>{
    const a=f*step,b=Math.min(a+step,samples.length);
    if(b<=a)return 0;
    let sum=0,energy=0;
    for(let i=a;i<b;i++){const x=samples[i];sum+=x;energy+=x*x}
    return Math.sqrt(Math.max(0,energy/(b-a)-(sum/(b-a))**2));
  });
  const threshold=Math.max(.0009,.049*Math.max(...rms));
  const active=rms.filter(x=>x>threshold).sort((a,b)=>a-b);
  const peak=Math.max(.001,active[Math.floor(active.length*.9)]||0);
  const levels=rms.map(x=>Math.sqrt(Math.max(0,Math.min(1,(x-threshold)/peak))));
  const weights=levels.map(x=>x ? .6+.4*x : 0);
  const total=weights.reduce((a,b)=>a+b,0)||1;
  const letters=units(clip.spoken?.trim()||clip.text);
  const length=letters.at(-1)?.end||0;
  const manual=Array(count);
  for(const m of clip.marks)for(let i=m.start;i<Math.min(m.end,count);i++)manual[i]??=m.shape;
  let pos=0,j=0;
  return levels.map((x,f)=>{
    if(!x)return ['REST',0];
    pos+=weights[f];
    const point=(pos-.5*weights[f])*length/total;
    while(j+1<letters.length&&letters[j].end<point)j++;
    const shape=manual[f]??letters[j]?.shape??(x>.72?'A':'MID');
    return [shape,shape==='REST'||shape==='MBP'?0:.14+.86*x];
  });
}

// Koreksi satu frame tanpa membuang sisa rentang penanda yang sudah ada.
export function setMark(line,f,shape){
  if(!Number.isInteger(f)||f<0||f>=line.end-line.start||shape&&!shapes.includes(shape))
    throw Error('Pilih frame di dalam dialog.');
  const marks=[];
  for(const m of line.marks){
    if(m.start>f||m.end<=f)marks.push(m);
    else{
      if(m.start<f)marks.push({...m,end:f});
      if(m.end>f+1)marks.push({...m,start:f+1});
    }
  }
  if(shape)marks.push({start:f,end:f+1,shape});
  line.marks=marks.sort((a,b)=>a.start-b.start);
}

export function channels(p){
  const tracks=p.objects.filter(o=>o.actor).map(o=>({
    kind:'voice',name:o.name,role:o.id,
    settings:p.mixer?.voices.find(v=>v.role===o.id)??{role:o.id,volume:1},
    clips:p.lines.filter(l=>l.role===o.id)
  }));
  if(p.music)tracks.push({kind:'music',name:p.music.name,settings:p.music,clips:[p.music]});
  for(const effect of p.effects??[])tracks.push({kind:'effect',name:effect.name,settings:effect,clips:[effect]});
  const solo=tracks.some(t=>t.settings.solo);
  for(const t of tracks)t.audible=!t.settings.mute&&(!solo||!!t.settings.solo);
  return tracks;
}

// Puncak per kolom, tanpa menyimpan salinan PCM seluruh jalur.
export function peaks(a,limit){
  const n=Math.min(a.length,limit),bins=new Float32Array(Math.min(720,n));
  for(let i=0;i<n;i++){
    const j=Math.floor(i*bins.length/n);
    bins[j]=Math.max(bins[j],Math.abs(a[i]));
  }
  return bins;
}
export function duckEnvelope(active,amount){
  const levels=new Float32Array(active.length+1).fill(1);
  let gain=1;
  for(let i=0;i<active.length;i++){
    gain=active[i]?1-amount:Math.min(1,gain+amount/8);
    levels[i]=gain;
  }
  for(let i=active.length-1;i>=0;i--)levels[i]=Math.min(levels[i],levels[i+1]+amount/2);
  return levels;
}
export function wav(samples){
  const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer);
  const label=(i,s)=>[...s].forEach((c,k)=>view.setUint8(i+k,c.charCodeAt(0)));
  const word=(i,n)=>view.setUint16(i,n,true),long=(i,n)=>view.setUint32(i,n,true);
  label(0,'RIFF');long(4,buffer.byteLength-8);label(8,'WAVEfmt ');long(16,16);
  word(20,1);word(22,1);long(24,rate);long(28,rate*2);word(32,2);word(34,16);
  label(36,'data');long(40,samples.length*2);
  samples.forEach((x,i)=>view.setInt16(44+i*2,Math.round(x<0?x*32768:x*32767),true));
  return new Blob([buffer],{type:'audio/wav'});
}
