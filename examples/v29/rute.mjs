import {ease,floorPlan,pathTrack,swingClear,climb,rest,rider} from './kendali.mjs';
import {hinge,obstacles,roomBounds} from './ruang.mjs';
import {plant,solveIK} from './fisika.mjs';
import {travel} from './gerak.mjs';

export const fps=24,frames=264;
export const steps={origin:-.91,count:4,tread:.36,rise:.114};
export const initial={at:[-3.8,-.72],yaw:0,distance:0,speed:0,turn:0};
export const street=floorPlan([-8,-3.88,8,1.51],[[2.36,.98,6.96,2.05],[-6.36,1.6,-1.66,2.05]],1.11);
const start=[-2.35,-.34],end=[1.46,-2.79];
export function script(scale){
  const radius=.53*scale;
  const world=floorPlan(roomBounds,obstacles(true),radius);
  const route=floorPlan(roomBounds,obstacles(true),radius+.062).route(start,end),track=pathTrack(route);
  const driver=rider(solveIK,scale);
  function sample(f){
    const knobs={windowOpen:ease(f,8,31),doorOpen:ease(f,84,100),
      drawerOpen:ease(f,18,29)-ease(f,34,45),light:1-ease(f,14,36),cutaway:f<85};
    if(f<48)return {mode:'bed',knobs,at:[-2.57,1.02],yaw:0,
      body:rest(scale,.415,ease(f,18,38))};
    if(f<120){
      const step=travel(f,{start:48,end:118,from:[0,0],to:[track.length,0],scale,run:true});
      const path=track.sample(step.at[0]);
      const feet=[step.L,step.R].map(p=>[p.along-step.at[0],p.lift]);
      const legs=plant(0,feet,scale,.018);
      const arms=[step.R,step.L].map(p=>({upper:-p.angle*.92,lower:-p.angle*.92+.45}));
      return {mode:'walk',knobs,at:path.point,yaw:path.yaw,body:{...legs,feet,arms,tilt:-.09}};
    }
    if(f<168){
      const p=climb(plant,(f-120)/46,{...steps,scale});
      const arms=p.legs.slice().reverse().map(l=>({upper:l.upper-.48,lower:l.upper-.08}));
      return {mode:'stairs',at:[0,0],yaw:0,body:{...p,arms,tilt:-.085}};
    }
    const distance=7.25*ease(f,168,237);
    return {mode:'ride',at:[0,0],yaw:0,body:driver,
      car:{...initial,at:[initial.at[0]+distance,initial.at[1]],distance}};
  }
  function check(){
    const issues=[];
    for(let f=48;f<120;f++){
      const a=sample(f),b=sample(Math.min(119,f+1));
      const open=a.knobs.doorOpen===1;
      const plan=open?world:floorPlan(roomBounds,obstacles(false),radius);
      if(!plan.clear(a.at,b.at))issues.push({f,reason:'rute'});
      if(!swingClear({...hinge,from:hinge.to*a.knobs.doorOpen,to:hinge.to*b.knobs.doorOpen},
        [{at:a.at.map((v,i)=>(v+b.at[i])*.5),r:radius+.5*Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])}]))
        issues.push({f,reason:'pintu'});
    }
    return issues;
  }
  return {sample,route,check,driver};
}
