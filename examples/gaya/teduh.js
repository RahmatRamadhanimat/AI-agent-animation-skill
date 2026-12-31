// Satu kamera, 540 × 960 satuan gambar. Bentuk, tatapan, cuaca dan fokus mengikuti waktu absolut.
const ctx = document.querySelector('canvas').getContext('2d', {willReadFrequently:true});
const ink='#242b38', fur='#ef8737', cream='#fff0cb', red='#e64936', green='#36565d';
const {sin, cos, PI} = Math;
function ease(t,[a,b]) {
  const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return k*k*(3-2*k);
}
function layer(x,y,angle,fn) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle); fn(); ctx.restore();
}
function paint(p,fill,width,stroke) {
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(width){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,a,b,fill,w=0,angle=0) {
  const p=new Path2D(); p.ellipse(x,y,a,b,angle,0,2*PI); paint(p,fill,w,ink);
}
function path(d,c=null,w=2.4,s=ink){paint(new Path2D(d),c,w,s)}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function rand(i){const x=sin(i*477.2+38.9)*9901;return x-Math.floor(x)}
function street() {
  rect(-50,-50,650,1100,'#305262');
  // Pantulan lampu dan petak jendela kedai.
  for(let x=-174;x<560;x+=204) {
    rect(x,70,187,481,'#182f41');rect(x+9,78,169,461,'#63878a');
    rect(x+17,87,152,202,'#f5c47c');rect(x+17,304,152,224,'#85a29a');
    for(let i=0;i<6;i++) rect(x+20+i*24,522-54*rand(i),19,54,'#496b70');
    rect(x+82,75,10,467,green);rect(x,282,180,14,green);
    layer(x+52,116,0,()=>{
      path('M0 -60 V0');path('M-25 14L-10 -4 H10 L24 14Z',green);
      oval(0,17,12,7,'#fff7c6');
    });
  }
  rect(-50,536,640,23,'#203b4b');
  for(let i=-1;i<11;i++) {
    const x=i*55;
    layer(x,0,0,()=>path('M0 0H55V63 Q26 101 0 63Z',i%2?'#23666a':'#f5dfaf',1.8));
  }
  rect(-50,687,650,340,'#4c777f');
  for(let k=0;k<21;k++) {
    const x=rand(k)*540, y=702+rand(k+9)*225;
    rect(x-25,y,20+rand(k+2)*79,2+rand(k+7)*7,k%2?'#63959a':'#325769');
  }
  for(const x of [0,492]) {
    rect(x,710,14,90,'#dcac68');rect(x-8,806,47,6,'#f2ce82');rect(x+15,731,6,55,'#efb768');
  }
  for(let i=0;i<8;i++) layer(i*83-35,662,0,()=>{
    path('M0 0L17 -71H94L83 0Z','#789595',1.6);
    path('M0 0H83V29H0Z','#263e50',1.6);
    path('M2 1H80',null,3,'#add0bf');
  });
  for(const x of [20,525]) layer(x,510,0,()=>{
    for(let j=-3;j<=3;j++)layer(0,0,j*.35,()=>{
      path('M0 0 Q-47 -79 -6 -120 Q29 -68 0 0Z',j%2?'#558c79':'#397666',2);
      path('M0 0L-6 -93',null,1.5);
    });
    path('M-46 0H47L32 95H-31Z','#b7583b');
    path('M-53 -6H52L49 14H-52Z','#e78653');
  });
}
function umbrella(q) {
  layer(269,539,.1-.215*q,()=>{
    path('M0 -332V77 Q-3 105 -24 99 Q-38 96 -35 80',null,10);
    path('M0 -332V77 Q-3 105 -24 99 Q-38 96 -35 80',null,5,'#ebbc67');
    path('M-220 -170Q-200 -292 0 -323 Q179 -316 220 -170 Q100 -124 0 -144Q-125 -119 -220 -170Z','#8b2b37');
    path('M-220 -170Q-188 -313 0 -323Q177 -315 220 -170Q163 -199 114 -164Q0 -198 -106 -164Q-176 -198 -220 -170Z',red,3);
    path('M-106 -164Q-91 -280 0 -323Q99 -270 114 -164Q0 -198 -106 -164Z','#ff6443',2);
    path('M-183 -224Q-152 -276 -91 -289 M-71 -236Q-62 -257 -43 -275',null,5,'#ffb47b');
    path('M0 -323V-334',null,8);
    for(const x of [-220,-106,114,220])oval(x,Math.abs(x)>200?-169:-163,4,5,ink);
  });
}
function tabby(t,q) {
  const blink=Math.max(...cue.blink.map(b=>Math.max(0,1-Math.abs(t-b)*11)));
  layer(191-14*q,642,0,()=>{
    oval(1,0,103,13,'#283e49');
    layer(-36,-21,-.15+.22*sin(t*4),()=>{
      path('M10 0Q-98 28 -90 -50Q-84 -83 -61 -66Q-54 -59 -61 -45Q-65 -17 8 -29Z',fur,3);
      path('M-76 -39L-75 -44 M-62 -20L-59 -26',null,10,'#b6522a');
    });
    path('M-59 -137Q-93 -75 -66 -18Q-48 11 31 -3Q85 -13 46 -143Z',fur,3);
    oval(11,-72,38,62,cream);
    for(const x of [-37,34]){
      oval(x,-10,25,12,cream,2.6); layer(x,-9,0,()=>path('M-8 2V8M0 2V10',null,1.6));
    }
    layer(4,-148+2*sin(t*3),q*.13-.07,()=>{
      path('M-92 -11L-91 -82Q-86 -96 -42 -54Q-6 -67 42 -55Q88 -95 91 -78L90 -8Q116 64 5 68Q-110 68 -92 -11Z',fur,3);
      path('M-79 -24L-79 -64L-52 -44Z M54 -44L80 -65L78 -24Z','#ffac83',0);
      path('M-28 -58 Q-17 -22 -10 -59L-2 -60 Q4 -10 13 -58L26 -56Q22 -34 39 -55 Q9 -65 -28 -58Z','#b95326',0);
      path('M-80 29Q-73 0 -30 18 Q2 -2 32 18Q78 2 83 32Q72 63 1 65Q-60 64 -80 29',cream,0);
      for(const d of [-1,1]){
        const x=40*d+8+q*8;
        if(blink>.61)layer(x,1,0,()=>path('M-10 0Q0 7 10 0'));
        else {oval(x,0,8,13*(1-blink),ink);oval(x+2,-4,2.5,3,cream)}
        oval(62*d,16,12,5,'#eb895d');
        layer(78*d,18,0,()=>{ctx.scale(d,1);path('M0 0L32 -5 M2 10L31 16',null,2)});
      }
      path('M11 14L29 14L20 22Z',ink);
      path('M5 26Q13 34 20 22Q27 34 36 25');
    });
    path('M19 -86Q30 -31 100 -56Q120 -68 104 -87Q99 -93 79 -85Q49 -66 41 -91',fur,3);
    oval(101,-72,19,20,cream,2.5);
  });
}
function chick(t) {
  const p=ease(t,cue.arrival), hop=Math.abs(sin(PI*p*6)), x=615-248*p;
  const look=ease(t,[2.12,2.5]), nod=Math.max(0,1-Math.abs(t-3)*4);
  oval(x,642,47,7,'#284351');
  layer(x,609-24*hop+nod*3,.08*sin(p*PI*12),()=>{
    for(const d of [-1,1])layer(13*d,0,d*.38*hop,()=>{
      path('M0 -1V29H-8',null,6);path('M0 -1V29H-8',null,3,'#ee9738');
    });
    oval(5,-14,38,31,'#ffd553',2.3);
    layer(0,-42+nod*8,.32*look,()=>{
      path('M-7 -36Q-29 -63 -2 -48Q14 -72 10 -36','#ffd34a');
      oval(-6,0,41,37,'#ffe767',2.5);
      path('M-44 -4L-62 4L-43 11Z','#ff9435');
      oval(-21,-4,5,7,ink);oval(-18,-6,1.5,2,cream);
      oval(-4,10,9,4,'#f79247');
    });
    oval(24,-14,16,10,'#ffb432',2,.43+.4*hop);
  });
}
function rain(t,front) {
  for(let i=0;i<(front?34:300);i++){
    const x=600*rand(i+52)-(t*122)%600;
    const y=(rand(i+273)*1080+t*(674+rand(i)*203))%1080-70;
    const u=((x+640)%600)-40;
    if(front && u>54 && u<490 && y>202 && y<670)continue;
    ctx.fillStyle=front?'#def7f988':'#e8fff647';
    ctx.beginPath();ctx.moveTo(u,y);ctx.lineTo(u-5,y+24);
    ctx.lineWidth=front?2:1.25;ctx.strokeStyle=ctx.fillStyle;ctx.stroke();
  }
  for(let i=0;i<18;i++){
    const u=(rand(i+130)+t*1.8)%1;
    ctx.globalAlpha=.73*(1-u);
    const p=new Path2D(); p.ellipse(540*rand(i+19),720+220*rand(i),6+37*u,1+8*u,0,0,PI*2);
    paint(p,null,1.7,'#c2e2dc');
  }
  ctx.globalAlpha=1;
}
const paper=document.createElement('canvas');
paper.width=1080;paper.height=1920;
const g=paper.getContext('2d');
for(let i=0;i<95000;i++){
  g.fillStyle=i%2?'#feffe01a':'#0c22351f';
  g.fillRect(1080*rand(i+9948),1920*rand(i),1+i%3,1.6);
}
window.draw=t=>{
  ctx.setTransform(2,0,0,2,0,0);
  ctx.lineCap=ctx.lineJoin='round';
  const q=ease(t,cue.share), scale=1+cue.push*ease(t,[0,cue.seconds]);
  layer(270,506,0,()=>{
    ctx.scale(scale,scale);ctx.translate(-270,-506);
    street();rain(t,false);umbrella(q);tabby(t,q);chick(t);rain(t,true);
  });
  ctx.drawImage(paper,0,0,540,960);
};
