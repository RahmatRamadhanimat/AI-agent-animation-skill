// Pengendali wajah rig Bang. Sudut, kedipan dan tutupan bibir berasal dari frame absolut.
const expressions = {
  netral:    [1, 0, 0, 0.05],
  ramah:     [.9, -.018, 0, .9],
  penasaran: [1.1, -.05, -.13, .35],
  kaget:     [1.34, -.09, .09, -.12],
  kesal:     [.74, .015, .38, -.69],
  jahil:     [.78, -.03, -.23, .99],
  sedih:     [.86, -.018, -.33, -.88]
};
const visemes = {
  REST:[.103,0], MBP:[.109,0], FV:[.134,.034],
  A:[.13,.094], IE:[.164,.06], OU:[.067,.074], MID:[.093,.046]
};
const limit = x=>Math.max(0,Math.min(1,x));

// Pisahkan pembacaan gerak dari penggambaran. Dapat dipakai untuk rig lain.
export function sampleFace(timeline,role,frame,options={}) {
  if (!Number.isInteger(frame)||frame<0||frame>=timeline.frames)
    throw new RangeError('Frame di luar timeline');
  const cue=timeline.lines.find(c=>c.role===role && frame>=c.start && frame<c.end);
  const [shape,level]=cue ? cue.mouth[frame-cue.start] : ['REST',0];
  const mood=options.mood ?? cue?.emotion ?? 'netral';
  if(!Object.hasOwn(expressions,mood)||!Object.hasOwn(visemes,shape)||
     !Number.isFinite(level)||level<0||level>1) throw new RangeError('Data wajah tidak valid');
  const [eyes,brow,angle,smile]=expressions[mood];
  const [width,opening]=visemes[shape];
  const blink=(options.blinks??[]).reduce((amount,f)=>{
    const progress=limit(1-Math.abs(frame-f)/(timeline.fps*.084));
    return Math.max(amount,progress*progress*(3-2*progress));
  },0);
  return {mood,eyes,brow,angle,smile,blink,shape,width,
    gap:opening*level,look:Math.max(-1,Math.min(1,options.look??0))};
}

export function attachFace(actor) {
  const cv=document.createElement('canvas');
  cv.width=384;
  cv.height=434;
  const ctx=cv.getContext('2d'), tex=actor.faceTex;
  const style=actor.identity.face;
  // Satu kanvas per tokoh, geometri kepala dan bahan aslinya tetap dipakai.
  tex.image=cv;
  tex.repeat.set(1,1);
  tex.offset.set(0,0);
  const ink='#211620';
  function ellipse(x,y,rx,ry,color) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function curve(x,y,mx,my,endX,endY,w) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,endX,endY);
    ctx.lineWidth=w;ctx.strokeStyle=ink;ctx.stroke();
  }
  return face=>{
    ctx.setTransform(cv.width,0,0,cv.width,0,0);
    ctx.clearRect(0,0,1,cv.height/cv.width);
    ctx.lineCap='round';
    const {eyes,brow,angle,smile,blink,shape,width,gap,look,mood}=face;
    for (const sign of [-1,1]) {
      const x=.5+sign*.19, y=.623+(face.lookY??0)*.035;
      const bx=x+.037*look;
      const h=.094*eyes*(1-blink);
      if (style.brows!=='none') {
        const up=.368+brow+sign*(face.browBias??(mood==='jahil'?.058:0));
        const a=sign*angle*.17;
        const thick={thin:.027,normal:.041,thick:.056,flat:.04}[style.brows];
        curve(x-.107,up+a,x,up-(style.brows==='flat'?0:.07),x+.107,up-a,thick);
      }
      if(h<.014) curve(x-.075,y,x,y+.035,x+.075,y,.025);
      else if(actor.costume?.eyes==='pixel'){
        ctx.fillStyle=ink;ctx.fillRect(bx-.067,y-h,.134,2*h);
        ctx.fillStyle='#fffbec';ctx.fillRect(bx-.041,y-h*.79,.055,h*.64);
        ctx.fillStyle='#cd8051';ctx.fillRect(bx+.003,y+h*.49,.049,h*.32);
      }else if(actor.costume?.eyes==='binar'){
        ellipse(x,y,.092,h*1.14,ink);ellipse(x,y,.079,h,'#fff7ee');
        ellipse(x+.021*look,y,.061,h,'#723d37');
        ellipse(x+.021*look,y-.08*h,.048,h*.82,ink);
        ellipse(x+.021*look-.02,y-.42*h,.023,.26*h,'#fff');
        ellipse(x+.021*look+.025,y+.45*h,.012,.135*h,'#fff');
      }else if(actor.costume?.eyes==='tajam'){
        ctx.save();ctx.translate(x,y);ctx.rotate(-sign*.16);
        ellipse(0,0,.092,h*.82,ink);ellipse(0,0,.079,h*.68,'#fff7e9');
        ellipse(.027*look,0,.05,h*.72,ink);ellipse(.027*look+.012,-.23*h,.016,h*.18,'#fff');
        curve(-.095,-.46*h,0,-.94*h,.095,-.46*h,.028);ctx.restore();
      }else {
        ellipse(bx,y,.065,h,ink);
        ellipse(bx+.016,y-.37*h,.022,.265*h,'#fffdfa');
        ellipse(bx-.021,y+.29*h,.008,.10*h,'#f5c797');
      }
      if(style.freckles) for(const [dx,dy] of [[0,0],[.044,.015],[-.032,.04]])
        ellipse(.5+sign*(.285+dx),.777+dy,.013,.012,'#ac603e');
      if(style.glasses!=='none') {
        ctx.strokeStyle=ink;ctx.lineWidth=.024;ctx.beginPath();
        if(style.glasses==='round')ctx.arc(x,y,.14,0,2*Math.PI);
        else ctx.roundRect(x-.145,y-.115,.29,.23,.034);
        ctx.stroke();
      }
    }
    if(style.glasses!=='none') curve(.448,.61,.5,.579,.552,.61,.019);
    const y=.891;
    if(gap<.009) {
      const s=shape==='MBP'?0:smile;
      curve(.5-width,y,.50,y+s*.105,.5+width,y-(face.smirk??(mood==='jahil'?.046:0)),.032);
    } else {
      ellipse(.5,y,width+.008,gap+.014,ink);
      ellipse(.5,y,width,gap,'#581b31');
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(.5,y,width,gap,0,0,Math.PI*2);
      ctx.clip();
      ellipse(.5,y+gap,width*.73,gap*.56,'#ff777c');
      if(shape!=='OU'){
        ctx.fillStyle='#fff7e6';
        ctx.fillRect(.5-width,y-gap,2*width,gap*(shape==='FV'?.87:.38));
      }
      ctx.restore();
    }
    tex.needsUpdate=true;
  };
}
