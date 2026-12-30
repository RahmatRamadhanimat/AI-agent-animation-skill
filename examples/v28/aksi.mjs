import {travel,ease} from './gerak.mjs';
import {plant,reachBall,leap,toss,fall} from './fisika.mjs';
import {bake,box} from './bentur.mjs';

export const fps=24,frames=192,pick=20,release=104,impact=128;
const radius=.11,wallX=3.78,standX=-1.95,finish=1.46;
const vec=(angle,d)=>[Math.sin(angle)*d,-Math.cos(angle)*d];
const add=([x,z],[u,v])=>[x+u,z+v];
const line=(a,b)=>({upper:a,lower:b});
const lerp=(a,b,t)=>a+(b-a)*t;
const ramp=(f,a,b)=>ease(f,a,b);

export function action(scale){
  const lane=-.35*scale,hold=.375*scale+radius;
  const stand=[standX+hold,lane,.83*scale-radius];
  function body(f){
    let x=standX,feet=[[x,0],[x,0]],crouch=.014*scale;
    function walk(start,end,from,to,steps){
      const m=travel(f/fps,{from:[from,0],to:[to,0],start:start/fps,end:end/fps,steps,scale});
      x=m.at[0];feet=[m.L,m.R].map(foot=>[from+foot.along,foot.lift]);
    }
    if(f<31)crouch+=.031*scale*(ramp(f,5,20)-ramp(f,20,30));
    else if(f<54){
      walk(31,49,standX,-1.11,5);
      crouch+=.091*scale*(ramp(f,46,51)-ramp(f,51,54));
    }else if(f<70){
      const [pos,h]=leap(f/fps,{start:54/fps,end:70/fps,from:-1.11,to:.29});
      const s=Math.sin(Math.PI*(f-54)/16);
      x=pos;
      feet=[[x+.11*s,h+.034*s],[x-.15*s,h]];
      crouch+=.052*s;
    }else{
      walk(73,94,.29,finish,6);
      crouch+=.086*scale*(ramp(f,70,72)-ramp(f,72,76));
      crouch+=.052*scale*(ramp(f,94,99)-ramp(f,99,104));
    }
    const {hip,legs}=plant(x,feet,scale,crouch);
    const shoulder=add(hip,[0,.375*scale]);
    const k=ramp(f,20,31),wind=ramp(f,93,99),go=ramp(f,99,104);
    const bob=.045*Math.sin(f*.71)*k*(1-wind);
    const u=1.57079632679-.63*k-.98*wind+2.21*go+bob;
    const l=1.57079632679+.59*k-.68*wind+.94*go+bob;
    const center=add(add(shoulder,vec(u,.1875*scale)),vec(l,.1875*scale+radius));
    const right=reachBall(shoulder,center,radius,scale);
    const before=.05+(Math.PI/2-.05)*ramp(f,7,20);
    const ahead=.05+(Math.PI/2-.05)*ramp(f,3,13);
    const after=ramp(f,104,116);
    const rightArm=f<pick?line(before,ahead):line(lerp(right.upper,-.26,after),lerp(right.lower,.09,after));
    const swing=.36*Math.sin(f*.64)*(ramp(f,30,36)-ramp(f,89,94));
    const left=.06+swing+.76*(wind-go)+.64*(ramp(f,49,55)-ramp(f,66,73));
    return {hip,legs,arms:[line(left,left+.22),rightArm],tilt:0,feet,center:[center[0],lane,center[1]]};
  }
  const poses=Array.from({length:impact+1},(_,i)=>body(i));
  const launch=poses[release].center,p=poses[impact];
  const target=[p.hip[0]+.152*scale+radius,-.04,p.hip[1]+.655*scale];
  const dt=(impact-release)/fps;
  const velocity=[(2*(wallX-radius)-target[0]-launch[0])/dt,
    (target[1]-launch[1])/dt,(target[2]-launch[2])/dt+9.81*(dt+1/(8*fps))*.5];
  const size=[2*radius,2*radius,2*radius];
  const flight=toss(bake,{fps,frames:impact+1,pick,release,center:f=>poses[f].center,
    size,velocity,solids:[box('papan',[wallX+.06,0,1.6],[.12,1.65,3.2])],bounce:1,friction:0});
  const drop=bake({body:box('bola',flight.samples[impact],size),start:impact,frames,fps,
    solids:[box('tanah',[0,0,-.1],[24,6,.2])],velocity:[1.45,-.28,1.66],bounce:.49,friction:.42});
  const rag=fall({...p,scale,frames:frames-impact,fps,velocity:[-.55,1.68],spin:3.68});
  const states=Array.from({length:frames},(_,f)=>{
    const state=f<=impact?poses[f]:{...rag.poses[f-impact],freeFeet:true};
    const ball=f<=impact?flight.samples[f]:drop.samples[f];
    return {...state,ball};
  });
  return {states,stand,wallX,radius,events:[...flight.events,...drop.events],
    contacts:rag.events.map(e=>({...e,frame:impact+e.frame}))};
}
