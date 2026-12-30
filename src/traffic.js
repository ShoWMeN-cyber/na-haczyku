// Coordinates are in metres. Car dimensions include bumpers and mirrors.
function streetCar(){
 if(me.driving)return null;
 if(!hasAuto())return {x:v.town.x-6,y:v.town.y+.06,z:v.town.z-6.3,a:1.04};
 const p=life.summer.parked;
 return p?.lake===life.lake?p:null;
}
function carPoint(car,u,w){
 return {x:car.x+u*Math.cos(car.a)-w*Math.sin(car.a),z:car.z+u*Math.sin(car.a)+w*Math.cos(car.a)};
}
function carGap(p,car){
 const c=Math.cos(car.a),s=Math.sin(car.a),x=p.x-car.x,z=p.z-car.z;
 const u=Math.abs(x*c+z*s)-.955,w=Math.abs(z*c-x*s)-2.08;
 return Math.hypot(Math.max(0,u),Math.max(0,w))+Math.min(0,Math.max(u,w));
}
function outsideCar(car){
 for(const [u,w] of [[-1.42,-.34],[1.42,-.34],[-1.42,1.08],[1.42,1.08],[0,2.54],[0,-2.54]]){
  const pos=carPoint(car,u,w),y=walkHeight(pos.x,pos.z);
  if(y!==null&&!streetBodies.some(p=>Math.hypot(pos.x-p.x,pos.z-p.z)<p.r+.31))
   return {...pos,y};
 }
 return null;
}
const streetBodies=[],avoidance=new Map();
const addBody=(x,z,r)=>streetBodies.push({x,z,r});
function resetStreet(){
 streetBodies.length=0;dogShadow.set([500,500,1,0]);
 const dog=houndSite();addBody(dog.x,dog.z,.36);
 for(const p of nearPeople)addBody(p.x,p.z,.37);
}
function blockedStep(x,z){
 if(campObstacle(x,z))return true;
 const r=me.cycling?.43:.29,car=streetCar();
 if(car&&carGap({x,z},car)<r&&carGap({x,z},car)<carGap(me,car))return true;
 return streetBodies.some(p=>{
  const d=Math.hypot(x-p.x,z-p.z);
  return d<p.r+r&&d<Math.hypot(me.x-p.x,me.z-p.z);
 });
}
// Choose a side before two routes meet. Keep that offset briefly after
// passing so neighbours do not snap back to the middle of the trail.
function clearRoute(p,id,t,r=.355){
 const car=me.driving?me:streetCar(),prev=avoidance.get(id);
 const dt=prev?t-prev.t:Infinity,keep=dt>=0&&dt<.32;
 const rightX=Math.cos(p.a),rightZ=Math.sin(p.a);
 let dx=keep?prev.dx*Math.exp(-dt*2.7):0,dz=keep?prev.dz*Math.exp(-dt*2.7):0;
 const obstacles=streetBodies.slice();
 if(!me.aboard&&!me.driving&&!me.room)obstacles.push({x:me.x,z:me.z,r:me.cycling?.53:.4});
 if(car&&Math.hypot(car.x-p.x,car.z-p.z)<6){
  for(const z of [-1.4,-.72,0,.72,1.4])obstacles.push({...carPoint(car,0,z),r:1.23});
 }
 for(const q of obstacles){
  const x=p.x-q.x,z=p.z-q.z,side=x*rightX+z*rightZ,along=z*rightX-x*rightZ;
  const sep=r+q.r+.09;
  if(Math.abs(side)>sep||along<-.32||along>sep+1.6)continue;
  const sign=Math.sign(Math.abs(side)<.16?side+dx*rightX+dz*rightZ:side)||1;
  const steer=(sep-Math.abs(side))*easeWalk((sep+1.6-along)/1.52);
  const shift=Math.max(0,steer-sign*(dx*rightX+dz*rightZ));
  dx+=rightX*sign*shift;dz+=rightZ*sign*shift;
 }
 let x=p.x+dx,z=p.z+dz;
 if(keep){
  const len=Math.hypot(x-prev.x,z-prev.z),u=len?Math.min(1,dt*(r>.5?6:2.38)/len):1;
  x=lerp(prev.x,x,u);z=lerp(prev.z,z,u);
 }
 for(let k=0;k<8;k++){
  let clear=true;
  for(const q of obstacles){
   const u=x-q.x,w=z-q.z,len=Math.hypot(u,w),need=q.r+r;
   if(len>=need)continue;
   clear=false;
   x+=(len>1e-5?u/len:rightX)*(need-len+.002);
   z+=(len>1e-5?w/len:rightZ)*(need-len+.002);
  }
  if(clear)break;
 }
 // Stay on the boards while passing someone on the pier.
 if(id==="walk0")x=sat(x,-1.47,1.47);
 const deck=reedHit(x,z);
 const y=id==="walk0"?mainDeck(z):deck?deck.site.deck(deck.d,deck.u):landY(x,z)+(p.y-landY(p.x,p.z));
 avoidance.set(id,{x,z,t,dx:x-p.x,dz:z-p.z});
 addBody(x,z,r);
 return {...p,x,y,z};
}
