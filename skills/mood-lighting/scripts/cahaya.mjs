const presets={
  // warna utama, pinggir, langit, lantai, kekuatan utama, pinggir, isi, eksposur
  sore:['#ffdfb3','#ff9c4d','#c4efff','#fabda3',2.28,3.1,1.41,1.13],
  akrab:['#ffe0b5','#ffba68','#d7f5ff','#ffb7a3',2.14,3.6,1.48,1.19],
  tegang:['#cce8ff','#81b7ff','#72a6e9','#927096',2.9,4.5,1.22,1.04],
  malam:['#a0c6ff','#f093a3','#889ce3','#885e9b',1.95,3.7,1.25,.98]
};

export function lighting(T,track){
  if(!Array.isArray(track)||track[0]?.at!==0)throw new Error('Mulai cahaya di frame nol');
  const rows=track.map(({at,mood},i)=>{
    if(!Object.hasOwn(presets,mood)||!Number.isInteger(at)||(i>0&&track[i-1].at>=at))
      throw new Error('Urutan atau suasana tidak sah');
    return {at,values:presets[mood].map((v,i)=>i<4?new T.Color(v):v)};
  });
  return f=>{
    if(!Number.isFinite(f)||f<0)throw new RangeError('Waktu cahaya tidak sah');
    const i=rows.findIndex(k=>k.at>f);
    const a=i<0?rows.at(-1):rows[i-1],b=rows[i]??a;
    const x=a===b?0:(f-a.at)/(b.at-a.at),t=x*x*(3-2*x);
    const [keyColor,rimColor,sky,ground,key,rim,fill,exposure]=a.values.map((v,k)=>
      k<4?v.clone().lerp(b.values[k],t):v+(b.values[k]-v)*t);
    return {keyColor,rimColor,sky,ground,key,rim,fill,exposure};
  };
}
export function relight(sample,{key,rim,fill,renderer}){
  key.color.copy(sample.keyColor);key.intensity=sample.key;
  rim.color.copy(sample.rimColor);rim.intensity=sample.rim;
  fill.color.copy(sample.sky);fill.groundColor.copy(sample.ground);fill.intensity=sample.fill;
  renderer.toneMappingExposure=sample.exposure;
}
