import {Muxer,ArrayBufferTarget} from './mp4-muxer.mjs';
import {fps} from './proyek.mjs';
import {rate,step,channels,peaks,duckEnvelope,lips} from './suara.mjs';
const cache=new Map();
export function encodeBytes(buffer){
  const bytes=new Uint8Array(buffer);
  let bin='';
  for(let i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode(...bytes.subarray(i,i+32768));
  return btoa(bin);
}
export async function decode(data){
  if(cache.has(data))return cache.get(data);
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const ctx=new OfflineAudioContext(1,1,rate);
  const buffer=await ctx.decodeAudioData(bytes.buffer);
  if(buffer.duration>301)throw new Error('Panjang audio melebihi 5 menit.');
  const mono=new Float32Array(buffer.length);
  for(let i=0;i<buffer.numberOfChannels;i++){
    const samples=buffer.getChannelData(i);
    for(let j=0;j<mono.length;j++)mono[j]+=samples[j]/buffer.numberOfChannels;
  }
  if(cache.size>=12)cache.delete(cache.keys().next().value);
  cache.set(data,mono);
  return mono;
}
function legacyMouth(clip,a,n){
  const mouth=[];
  for(let f=0;f<n;f++){
    let sum=0;
    for(let i=f*step;i<Math.min((f+1)*step,a.length);i++)sum+=a[i]**2;
    const level=Math.min(1,Math.sqrt(sum/step)*9);
    const shape=clip.marks.find(m=>m.start<=f&&m.end>f)?.shape??(level>.57?'A':'MID');
    mouth.push([level<.036?'REST':shape,level]);
  }
  return mouth;
}

export async function prepare(p){
  const mix=new Float32Array(p.frames*step),lines=[],warnings=[],waves=new Map();
  const tracks=channels(p),active=new Uint8Array(p.frames);
  const voices=new Map(tracks.filter(t=>t.kind==='voice').map(t=>[t.role,t]));
  const duck=p.mixer?.duck??0;
  // Jalur dialog tetap sesuai urutan proyek. Musik dicampur setelah deteksi ucapan.
  for(const clip of [...p.lines,...(p.effects??[]),...(p.music?[p.music]:[])]){
    const t=tracks.find(t=>t.kind!=='voice'&&t.settings===clip)??voices.get(clip.role);
    const voice=t.kind==='voice';
    const a=clip.audio?await decode(clip.audio):new Float32Array(0);
    const end=voice?clip.end:p.frames,n=end-clip.start;
    if(a.length>n*step)warnings.push('Audio terpotong di frame '+end+'.');
    const len=Math.min(a.length,n*step);
    waves.set(clip,{bins:peaks(a,len),duration:len/step});
    const gain=t.audible?clip.volume*(voice?t.settings.volume:1):0;
    const envelope=t.kind==='music'&&duck?duckEnvelope(active,duck):null;
    for(let i=0;gain&&i<len;i++){
      const sample=clip.start*step+i;
      const v=a[i]*gain*p.volume;
      if(envelope){
        const f=Math.floor(sample/step);
        mix[sample]+=v*(envelope[f]+(envelope[f+1]-envelope[f])*(i%step)/step);
      }else mix[sample]+=v;
      if(voice&&duck&&Math.abs(a[i]*gain)>.008)active[Math.floor(sample/step)]=1;
    }
    // Bisu, solo dan volume tidak mengubah akting wajah.
    if(voice)lines.push({...clip,mouth:clip.lipSync?lips(clip,a):legacyMouth(clip,a,n)});
  }
  let peak=0;
  for(let i=0;i<mix.length;i++){
    peak=Math.max(peak,Math.abs(mix[i]));
    mix[i]=Math.max(-1,Math.min(1,mix[i]));
  }
  if(peak>1)warnings.push('Puncak audio melebihi batas. Kecilkan volume.');
  if(tracks.some(t=>t.settings.solo))warnings.push('Solo aktif. Hanya jalur solo terdengar saat ekspor.');
  return {mix,lines,frames:p.frames,fps,warnings,peak,waves};
}
let ctx,source;
export function stop(){source?.stop();source=null}
export function play(mix,frame){
  stop();
  ctx??=new AudioContext();
  ctx.resume();
  const buffer=ctx.createBuffer(1,mix.length,rate);
  buffer.copyToChannel(mix,0);
  source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
  const start=ctx.currentTime;
  source.start(start,frame/fps);
  return ()=>frame+Math.floor((ctx.currentTime-start)*fps);
}
export function download(blob,name){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
export async function mp4(canvas,draw,audio,progress,cancel){
  const {width,height}=canvas;
  const pixels=width*height;
  const codec=pixels>1280*720?'avc1.420028':'avc1.42001f';
  const video={codec,width,height,bitrate:Math.min(14000000,Math.max(500000,Math.round(pixels*5.5))),framerate:fps};
  const sound={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:1,bitrate:96000};
  const fallback='Peramban ini tidak mendukung enkode MP4. Simpan JSON lalu gunakan studio/backend/render.py.';
  if(!window.VideoEncoder||!window.AudioEncoder||!(await VideoEncoder.isConfigSupported(video)).supported)throw new Error(fallback);
  if(!(await AudioEncoder.isConfigSupported(sound)).supported)sound.codec='opus';
  if(!(await AudioEncoder.isConfigSupported(sound)).supported)throw new Error(fallback);
  const target=new ArrayBufferTarget();
  const mux=new Muxer({target,video:{codec:'avc',width,height,frameRate:fps},
    audio:{codec:sound.codec==='opus'?'opus':'aac',numberOfChannels:1,sampleRate:rate},
    fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let problem;
  const error=e=>{problem=e};
  const encoder=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error});
  const aud=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error});
  try{
    encoder.configure(video);aud.configure(sound);
    for(let i=0;i<audio.length;i+=24000){
      const chunk=audio.subarray(i,i+24000);
      const data=new AudioData({format:'f32',sampleRate:rate,numberOfChannels:1,numberOfFrames:chunk.length,
        timestamp:Math.round(i*1e6/rate),data:chunk});
      aud.encode(data);data.close();
      // Flush di tengah rekaman mengulang waktu paket Opus pada batas blok.
      while(aud.encodeQueueSize>8&&!problem)await new Promise(resolve=>setTimeout(resolve,4));
      if(problem)throw problem;
    }
    await aud.flush();
    const count=audio.length/step;
    for(let f=0;f<count;f++){
      if(cancel())throw new Error('Ekspor dibatalkan.');
      if(problem)throw problem;
      draw(f);
      const image=new VideoFrame(canvas,{timestamp:Math.round(f*1e6/fps),duration:Math.round((f+1)*1e6/fps)-Math.round(f*1e6/fps)});
      encoder.encode(image,{keyFrame:f%48===0});image.close();
      progress(f+1,count);
      if(encoder.encodeQueueSize>8)await encoder.flush();
      if(f%3===0)await new Promise(resolve=>setTimeout(resolve,1));
    }
    await encoder.flush();
    if(problem)throw problem;
    mux.finalize();
    return new Blob([target.buffer],{type:'video/mp4'});
  }finally{
    if(aud.state!=='closed')aud.close();
    if(encoder.state!=='closed')encoder.close();
  }
}
