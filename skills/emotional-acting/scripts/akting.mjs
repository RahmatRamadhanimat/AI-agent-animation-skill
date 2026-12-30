const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
const styles={
  // bahu maju, anggukan, miring, jangkauan gestur, asimetri alis
  netral:[0,.043,.014,.18,.006],ramah:[-.032,.072,.044,.49,.011],
  penasaran:[-.073,.065,-.073,.59,.033],kaget:[.21,-.19,.032,1,.028],
  kesal:[-.12,.107,.065,.81,-.016],sedih:[-.064,.171,-.062,.11,.023],
  jahil:[-.036,.092,.089,.47,.044]
};

// sampleFace dari facial-expression. Isyarat emosi tetap terpisah dari viseme.
export function actorTrack(sampleFace,timeline,role,{side=1,rest='netral',beats=[],blinks=[]}={}){
  const {frames,fps,lines}=timeline;
  if(!Number.isSafeInteger(frames)||frames<=0||!Number.isInteger(fps)||fps<1||
     ![-1,1].includes(side)||!Object.hasOwn(styles,rest)||typeof sampleFace!=='function')
    throw new RangeError('Periksa waktu dan keadaan awal pemeran');
  const valid=f=>Number.isInteger(f)&&f>=0&&f<frames;
  if(!blinks.every(valid))throw new RangeError('Jadwal kedip salah');
  for(const b of beats){
    if(!valid(b.at)||!valid(b.end-1)||b.end<=b.at||!Object.hasOwn(styles,b.mood)||
       !Number.isFinite(b.look??0)||!Number.isFinite(b.down??0))
      throw new RangeError('Isyarat emosi tidak valid');
  }
  return f=>{
    if(!valid(f))throw new RangeError('Frame akting di luar durasi');
    const t=f/fps;
    const line=lines.find(c=>c.start<=f&&f<c.end);
    const speaking=line?.role===role, listening=!!line&&!speaking;
    const phase=side>0?0:2.4;
    const read=mood=>sampleFace(timeline,role,f,{mood,blinks});
    const face=read(rest);
    let lean=0,nod=0,tilt=.015*Math.sin(t*2.1+phase),arm=0,bias=0;
    let look=.52*side,down=0;
    // Respons mendengar tertunda sedikit. Ia mereda walaupun giliran bicara sudah beralih.
    let response=0;
    for(const l of lines){
      if(f<l.start-fps*.11||f>=l.end+fps*.26)continue;
      if(l.role!==role){
        const x=(f-l.start)/fps;
        const amount=smooth((x-.12)/.22)*(1-smooth((x-.34)/.27));
        response+=amount;
        nod+=.069*amount;
        tilt+=side*.046*amount;
        continue;
      }
      const a=smooth((f-l.start+fps*.11)/(.22*fps))*(1-smooth((f-l.end)/(.22*fps)));
      const rhythm=.5-.5*Math.cos((f-l.start)*Math.PI*2/(fps*.56));
      arm+=a*(.64+.19*rhythm);
      nod+=a*rhythm*.042;
    }
    let strength=0;
    for(const b of beats){
      const span=Math.min((b.end-b.at)*.36,fps*(b.mood==='kaget'?.125:.24));
      const weight=delay=>smooth((f-b.at-delay)/span)*(1-smooth((f-b.end+span)/span));
      const w=weight(0);
      if(!w)continue;
      const target=read(b.mood);
      for(const k of ['eyes','brow','angle','smile'])face[k]+=(target[k]-face[k])*w;
      const [chest,head,roll,gesture,asymmetry]=styles[b.mood];
      const body=weight(span*.46);
      lean+=(chest-lean)*body;
      nod+=head*weight(span*.22);
      tilt+=side*roll*body;
      arm*=1+(gesture-1)*w;
      bias+=(asymmetry-bias)*w;
      look+=((b.look??side*.56)-look)*w;
      down+=((b.down??0)-down)*w;
      strength=Math.max(strength,w);
    }
    face.eyes=clamp(face.eyes-.055*response,.3,1.55);
    face.browBias=side*bias;
    face.look=clamp(look+.07*Math.sin(t*5.4+phase),-1,1);
    face.lookY=clamp(down,-1,1);
    face.smirk=clamp(bias*1.07,-.05,.05);
    return {face,speaking,listening,response,strength,lean:clamp(lean,-.26,.26),
      nod:clamp(nod,-.32,.32),tilt:clamp(tilt,-.21,.21),arm:clamp(arm)};
  };
}

// Pegangan tetap di telapak, orientasi properti bebas diatur relatif terhadap set.
export function grip(T,hand,prop,local=[0,0,-.34]){
  if(!prop.parent||!hand||!Array.isArray(local)||local.length!==3||!local.every(Number.isFinite))
    throw new Error('Periksa telapak, properti dan titik pegangan');
  const parent=prop.parent,anchor=new T.Vector3(...local),world=new T.Vector3();
  return (yaw=0,pitch=0,roll=0)=>{
    if(prop.parent!==parent||![yaw,pitch,roll].every(Number.isFinite))throw new Error('Pegangan tidak sah');
    hand.localToWorld(world.copy(anchor));
    parent.worldToLocal(prop.position.copy(world));
    prop.rotation.set(pitch,roll,yaw,'ZYX');
    prop.updateMatrixWorld(true);
    return prop.getWorldPosition(new T.Vector3()).distanceTo(world);
  };
}
