// Satu sisi sumbu, dua pemeran. Waktu masukan dan hasil dalam frame global.
export function direct(timeline,roles,{minimum,lead,tail=0,cues={}}={}){
  const {fps,frames,lines}=timeline;
  if(![fps,frames].every(x=>Number.isInteger(x)&&x>0)||!Array.isArray(lines)||
     !Array.isArray(roles)||roles.length!==2||roles[0]===roles[1]||
     roles.some(x=>typeof x!=='string'||!x.trim()))
    throw new Error('Timeline atau pasangan dialog tidak valid');
  minimum??=Math.max(1,Math.round(.45*fps));
  lead??=Math.round(.12*fps);
  if(![minimum,lead,tail].every(x=>Number.isInteger(x)&&x>=0)||minimum===0||tail>frames)
    throw new RangeError('Periksa panjang shot, antisipasi atau penutup');
  const seen=new Set();
  let previous=0;
  const edits=[{start:0,kind:'pair',push:.04,focus:[...roles]}];
  function insert(entry){
    const last=edits.at(-1);
    if(last.kind===entry.kind||frames-entry.start<minimum)return;
    if(entry.start-last.start>=minimum)edits.push(entry);
    else if(last.start===0&&last.kind==='pair')edits[0]={...entry,start:0};
  }
  for(const line of lines){
    const {start,end,id,role}=line;
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<previous||end<=start||end>frames||
       !roles.includes(role)||typeof id!=='string'||!id||seen.has(id))throw new Error('Dialog tidak valid '+id);
    previous=end;seen.add(id);
    const c=Object.hasOwn(cues,id)?cues[id]:{};
    const at=c.at??Math.max(0,start-lead);
    const subject=c.subject??role;
    const push=c.push??(line.emotion==='kaget'?.14:.045);
    if(!roles.includes(subject)||!Number.isInteger(at)||at<edits.at(-1).start||at>=end||
       !Number.isFinite(push)||Math.abs(push)>.25)throw new Error('Arahan kamera salah '+id);
    const side=roles.indexOf(subject);
    const kind=c.shoulder?(side?'over-a':'over-b'):(side?'reaction-b':'reaction-a');
    insert({start:at,kind,push,focus:[subject],line:id});
  }
  if(Object.keys(cues).some(k=>!seen.has(k)))throw new Error('ID arahan tidak dikenal');
  if(tail>=minimum&&frames-tail-edits.at(-1).start>=minimum)
    insert({start:frames-tail,kind:'pair',push:-.055,focus:[...roles]});
  return edits.map((s,i)=>({...s,id:'shot-'+(i+1),end:edits[i+1]?.start??frames}));
}
