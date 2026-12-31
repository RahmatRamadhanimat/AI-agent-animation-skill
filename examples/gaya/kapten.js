// Gunakan rig, latar dan kamera dari template, dengan satu adegan pendek.
SHOTS.length = 0;
const deck = document.createElement('canvas');
deck.width = W; deck.height = H;
const bg = deck.getContext('2d', {willReadFrequently: true});

function captain(ctx, lt, t) {
  const [dx, dy] = handheld(t, 3);
  const cam = {x:540+dx, y:915+dy, z:1+.025*t, r:Math.sin(t*.5)*.006};
  // Satukan lapisan dek sebelum memburamkan latar.
  bg.save();
  deckBG(bg,t,cam,{sun:[880,235,84],sunPow:.85});
  applyCam(bg,cam,1);
  drawBarrel(bg,120,1260,1.5);
  drawCannon(bg,990,1240,1.2,-.05,-1);
  bg.restore();
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.filter='blur(4px)';
  ctx.drawImage(deck,-10,-10,W+20,H+20);
  ctx.restore();
  applyCam(ctx,cam,1);

  const lift = kf(t,[[2.82,0],[3.12,1,backOut]]);
  const bob = .004*Math.sin(3*t);
  const tilt = kf(t,[[0,.015],[1.55,-.07],[2.35,0],[3.5,0],[3.95,-.065]]);
  const scale = 1420;
  const y = 1950;
  const arm = 1.28;
  const hand = kf(t,[
    [0,[-.229,-.216]],[2.2,[-.229,-.216]],[2.55,[-.29,-.57]],
    [2.79,[-.119,-.77]],[3.38,[-.119,-.87]],[3.7,[-.29,-.59]],[4.18,[-.229,-.216]]
  ]);
  if(t>=2.79 && t<=3.38) hand[1]=-.77-lift*.10;
  const blink = kf(t,[[1.12,0],[1.2,1],[1.3,0]]);
  drawStick(ctx,C(PATCH,{
    x:540,y,s:scale,bob,headTilt:tilt,armLen:arm,shadow:false,
    patch:{pos:-1,lift}, arms:{L:{ik:hand,bend:-1},R:[.95,-2.1]},
    face:{eyes:'normal',look:[0,0],blink,mouth:t>=3.03?'grin':'smirk',browOne:t>3?-1:1}
  }));

  // Gambar ulang lengan depan di atas wajah saat tangan mengangkat penutup.
  const [a,b] = ik(-1,-.1,-.535,...hand,.14*arm,.13*arm,-1);
  const [shoulder,elbow,palm] = limbPts(-.1,-.535,-1,a,b,.14*arm,.13*arm);
  ctx.save();
  ctx.translate(540,y+scale*bob);ctx.scale(scale,scale);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=.028;
  ctx.strokeStyle=ctx.fillStyle=INK;
  ctx.beginPath();ctx.moveTo(...shoulder);ctx.lineTo(...elbow);ctx.lineTo(...palm);ctx.stroke();
  circle(ctx,...palm,.03);ctx.fill();
  ctx.restore();
  const flash=kf(t,[[3.06,0],[3.21,1],[3.65,0]]);
  sparkle(ctx,540-.072*scale+65,y-.77*scale-65,72*flash,flash);
}
SHOTS.push({start:0,end:4.2,tr:'cut',draw:captain});
