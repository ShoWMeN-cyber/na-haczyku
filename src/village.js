const residents=[
 {coat:0xa46048,pants:0x505a5c,hair:0x523f31,height:.97,route:"pier",offset:3,pack:false},
 {coat:0x738490,pants:0x5a5950,hair:0x5d5147,height:1.02,route:"market",offset:12,pack:true},
 {coat:0xb69560,pants:0x54616b,hair:0x79624a,height:.96,route:"camp",offset:2,pack:true},
 {coat:0x797953,pants:0x4d5758,hair:0x674e3b,height:1.04,route:"pair",offset:19,pack:false},
 {coat:0x935e6c,pants:0x535960,hair:0x453c32,height:.94,route:"pair",offset:19,pack:false},
 {coat:0x668b81,pants:0x746556,hair:0xa0937d,height:1.0,route:"far",offset:8,pack:false}
];
function trailPoint(angle,offset=0){
 const [x,z]=polar(lake(),angle,1.055+.008*Math.sin(angle*9)+offset/lake().rx);
 return {x,z,y:landY(x,z)};
}
const routeCache=new Map();
function footRoute(key){
 const cacheKey=life.lake+"/"+key;
 if(routeCache.has(cacheKey))return routeCache.get(cacheKey);
 if(key==="town"){
  const route=footRoute("restaurant").slice(0,33),lane=townLane();
  for(let i=1;i<lane.length;i++){const a=lane[i-1],b=lane[i],steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/1.35);
   for(let j=1;j<=steps;j++)route.push({x:lerp(a.x,b.x,j/steps),z:lerp(a.z,b.z,j/steps)});}
  routeCache.set(cacheKey,route);return route;
 }
 const inn=key==="restaurant",v=village(),end=v[key],angle=inn?1.25:1.90;
 const route=[{x:0,z:v.tip+1},{x:0,z:v.shore+2}];
 for(let j=0;j<=12;j++)route.push(trailPoint(lerp(Math.PI/2,angle,j/12)));
 const start=route.at(-1);
 for(let j=1;j<=18;j++){const u=j/18;route.push({x:lerp(start.x,end.x,u)+(inn?1.3*Math.sin(u*Math.PI):0),z:lerp(start.z,end.z-(inn?10.75:2.95),u)});}
 if(inn)for(let z=-10;z< -2.5;z+=.6)route.push({x:end.x,z:end.z+z});
 routeCache.set(cacheKey,route);return route;
}
function routeStep(){
 const trail=footRoute(me.guide);let closest=0,min=Infinity;
 for(let j=0;j<trail.length;j++){const d=Math.hypot(trail[j].x-me.x,trail[j].z-me.z);if(d<min){min=d;closest=j;}}
 let next=closest;while(next<trail.length-1&&Math.hypot(trail[next].x-me.x,trail[next].z-me.z)<2.25)next++;
 return {trail,closest,next};
}
function drawRoute(m){
 if(!me.guide)return;
 const {trail,closest}=routeStep();m.at(0,0,0);
 let last=null;
 for(const p of trail.slice(closest)){if(last&&Math.hypot(p.x-last.x,p.z-last.z)<1.12)continue;
  const y=walkHeight(p.x,p.z);if(y===null)continue;
  m.ring(p.x,y+.079,p.z,.14,.053,0xf3c86c);last=p;
 }
}
function buildFootpaths(m){
 m.at(0,0,0);m.material=1;const rand=seeded(lake().seed*718+10);
 for(const [from,to] of [[.85,2.43],[3.48,4.83]]){
  let edge=null;
  for(let i=0;i<=105;i++){
   const angle=lerp(from,to,i/105),pair=[-.74,.74].map(w=>{const p=trailPoint(angle,w+rand()*.13);return [p.x,p.y+.041,p.z];});
   if(edge)m.quad(edge[0],pair[0],pair[1],edge[1],0xa89c79,.95+rand()*.072);
   edge=pair;
  }
 }
 for(const key of ["home","restaurant"]){
  let last=null;for(const p of footRoute(key).slice(14,33)){
   const edge=[-.90,.90].map(dx=>[p.x+dx,landY(p.x+dx,p.z)+.055,p.z]);
   if(last)m.quad(last[0],edge[0],edge[1],last[1],0xbba985);last=edge;
  }
 }
 m.material=0;
 const v=village(),x=2.58,z=v.shore+2.48;m.at(x,landY(x,z),z);
 m.box(0,0,0,.14,2.05,.14,0x725538);
 woodenSign(m,localInn().homeSign,1.25,-.09,.043);woodenSign(m,localInn().sign,1.65,-.09,.043);
 for(const [h,side] of [[1.36,-1],[1.76,1]]){
  m.tri([side*1.26,h,-.16],[side*.99,h+.10,-.16],[side*.99,h-.10,-.16],0xf5d99b);
 }
 m.at(0,0,0);
}
const easeWalk=x=>{x=sat(x);return x*x*(3-2*x);};
const walkPaths=new Map();
function pedestrianRoute(id,t){
 const r=residents[id],night=period(life.time)==="noc",pier=r.route==="pier";
 const key=life.lake+"/"+id;
 if(!walkPaths.has(key)){
  const [a,b]={pier:[0,1],market:[.94,1.54],camp:[1.70,2.22],pair:[1.28,1.86],far:[3.52,4.60]}[r.route];
  const path=[];
  for(let j=0;j<=96;j++){
   const u=j/96,p=pier?{x:-1.14,z:v.shore+1.5-u*9.1,y:.72}:trailPoint(lerp(a,b,u),r.route==="pair"?(id===3?-.46:.46):0);
   const prev=path[j-1];p.d=j?prev.d+Math.hypot(p.x-prev.x,p.z-prev.z):0;path.push(p);
  }
  walkPaths.set(key,path);
 }
 const path=walkPaths.get(key),length=path[96].d,stops=pier?[7.5,4]:[4.2,3.5];
 const speed=(night?.78:r.route==="pair"?.96:1.18)*r.height;
 const duration=length/speed+.58,cycle=duration*2+stops[0]+stops[1],s=(t+r.offset)%cycle;
 const back=s>=duration+stops[0],local=s-(back?duration+stops[0]:0);
 const ramp=.58,remaining=Math.max(0,duration-local);
 const travel=local<ramp?speed*local*local/(2*ramp):remaining<ramp?length-speed*remaining*remaining/(2*ramp):speed*(local-ramp*.5);
 const d=back?length-travel:travel;
 let j=1;while(j<96&&path[j].d<d)j++;
 const a=path[j-1],b=path[j],u=sat((d-a.d)/(b.d-a.d)),x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);
 const before=path[Math.max(0,j-2)],after=path[Math.min(96,j+1)];
 const turn=easeWalk((local-duration-(back?stops[1]:stops[0])+.99)/.95);
 const heading=Math.atan2(after.x-before.x,before.z-after.z)+Math.PI*((back?1:0)+turn);
 const pivoting=turn>0&&turn<1;
 const gait=pivoting?turn:travel/(1.15*r.height);
 const stride=pivoting?.23*Math.sin(Math.PI*turn):easeWalk(Math.min(remaining,local)/.45);
 const wave=pier?easeWalk((local-duration)/.72)*easeWalk((duration+stops[back?1:0]-local-1)/.72):0;
 return {x,z,y:pier?.72:landY(x,z),a:heading,turn,time:t,pose:Math.cos(TAU*gait)*stride,stopped:local>=duration,gait,stride,wave};
}
function stepFoot(phase,stride,k){
 const f=(phase+(k===1?0:.5))%1;
 const flight=sat((f-.52)/.48),lift=Math.sin(Math.PI*flight)*stride;
 const reach=(f<.52?f/.52:1-easeWalk(flight))-.5;
 const dz=.598*reach*stride+k*.056*(1-stride);
 const roll=lift*(.47*Math.cos(flight*Math.PI)+.21);
 const height=lift*(.085+.039*Math.cos(flight*Math.PI));
 return {ankle:[k*(.077+.047*(1-stride)+.014*lift),.104+height,dz],lift,roll};
}
// Two rigid leg segments meet at the knee. The bend is perpendicular to the hip-to-ankle line.
function kneePoint(hip,ankle,k){
 const delta=sub(ankle,hip),span=Math.hypot(...delta);
 const bend=norm(cross([1,0,0],delta));
 const mid=mixPoint(hip,ankle,.496);
 const reach=Math.sqrt(Math.max(.0012,.421*.421-span*span*.25));
 return add(add(mid,mul(bend,reach)),[k*.007,0,0]);
}
// Keep the two closest pairs in the same gait phase as the walking animation.
const stepsNearEye=new Float32Array(16);
function footContacts(people){
 stepsNearEye.fill(1000);
 people.sort((a,b)=>a.distance-b.distance);
 people.slice(0,2).forEach(({p,size},i)=>{
  const c=Math.cos(p.a),s=Math.sin(p.a);
  for(const k of [-1,1]){
   const {ankle,lift}=stepFoot(p.gait,p.stride,k);
   const x=ankle[0]*size,z=(ankle[2]-.053)*size;
   stepsNearEye.set([p.x+x*c-z*s,p.y,p.z+x*s+z*c,1-.75*lift],8*i+(k+1)*2);
  }
 });
}
function pedestrianModel(person,phase,gesture,distant,slot=residents.indexOf(person),stride=1){
 const a=phase*TAU,pose=Math.cos(a)*stride;
 const style=residents.indexOf(person),m=new Geometry();
 const bob=(-.023-.021*Math.cos(a*2-.45))*stride,hip=.936+bob;
 m.faceId=residentFace(slot);m.distant=distant;
 const skin=complexions[m.faceId];
 const rest=1-stride,shift=.027*Math.sin(a-.11)*stride+.019*rest;
 const slim=[1,4].includes(m.faceId%6);
 for(const k of [-1,1]){
  const {ankle,roll}=stepFoot(phase,stride,k);
  const pivot=[k*(slim?.088:.094)+shift*.63,hip,k*pose*-.024];
  const knee=kneePoint(pivot,ankle,k);
  trousers(m,[pivot[0],hip,0],knee,ankle,person.pants,shift);
  walkingShoe(m,ankle,k,style,roll);
 }
 const swing=.099*Math.cos(a-.22)*stride-.047*rest;
 const lean=-.01-.012*stride;
 m.at(shift,0,lean,swing);
 personJacket(m,hip,person.coat,.217,false,style);
 m.at(shift*.85,0,lean-.016*stride,swing*.31);
 m.headSpan=[m.data.length];
 personHead(m,hip,style,person.hair);
 m.headSpan.push(m.data.length);
 m.at(shift,0,lean,swing);
 if(person.pack){m.oval(0,hip+.25,.164,.155,.20,.09,0x6e6047);for(const k of [-1,1])m.pole([k*.125,hip+.10,-.086],[k*.16,hip+.47,-.081],.022,.026,0x5d5844,5);}
 for(const k of [-1,1]){
  const s=k*Math.cos(a-.19)*stride,width=m.outfit.shoulder+(slim?.063:.073);
  const range=.90+.11*Math.sin(slot*2.7),sweep=k*Math.cos(a-.35)*stride*range;
  const elbowArc=.46*s*range+.066,forearmArc=.45*sweep-.374-.076*Math.abs(sweep);
  let el=[k*(width+.004+.008*s*s),hip+.395-.291*Math.cos(elbowArc),.008+.291*Math.sin(elbowArc)+.011*k*rest];
  let hand=[k*(width-.012+.008*s),el[1]-.252*Math.cos(forearmArc)+.012*k*rest,el[2]+.252*Math.sin(forearmArc)];
  if(slot===0&&k===1){hand[0]+=.032;hand[2]=-.153+s*.087;}
  if(gesture&&slot===0){
   el=[k*.268,hip+.279,-.148];
   hand=k===1?[.082,hip+.582,-.116]:[-.068,hip+.526,-.155];
  }
  m.material=style===0?9:6;
  garmentArm(m,[k*m.outfit.shoulder,hip+.394,.006],el,hand,style===2?0xebe4cc:person.coat,skin,style===2||style===4);
  m.material=0;
  const photographer=slot===0;
  relaxedHand(m,hand,k,skin,photographer&&(gesture||k===1),gesture?(k===1?[0,1,0]:[0,.62,-.78]):[-k*.034,-1,-.13+.28*sweep]);
  if(photographer&&k===1)compactCamera(m,hand,gesture);
 }
 return m;
}
const poseCache=new Map(),walkCache=new Map();
function animateWalker(m,id,p,slot=id){
 registerPerson(p.x,p.y,p.z,p.a);
 if(behindEye(p.x,p.z))return;
 const r=residents[id],distance=Math.hypot(p.x-me.x,p.z-me.z),far=distance>11,count=far?8:14;
 const cycle=(p.gait%1)*count,i=Math.floor(cycle),u=cycle-i;
 const sample=frame=>{
  const key=[life.lake,slot,frame,far].join("/");
  if(!walkCache.has(key)){
   const body=pedestrianModel(r,Math.max(0,frame)/count,frame===-2,far,slot,frame<0?0:1);
   body.data=new Float32Array(body.data);
   if(walkCache.size>=112)walkCache.delete(walkCache.keys().next().value);
   walkCache.set(key,body);
  }
  return walkCache.get(key);
 };
 const a=p.wave>0?sample(-1):sample(i);
 const b=p.wave>0?sample(-2):sample((i+1)%count);
 // The eyes follow a passer-by briefly. The torso stays aligned to the route.
 const t=p.time??elapsed,phase=t*(1.42+.07*(slot%5))+slot*1.711;
 const diff=Math.atan2(me.x-p.x,p.z-me.z)-p.a,angle=Math.atan2(Math.sin(diff),Math.cos(diff));
 const glance=easeWalk((5.5-distance)*.41)*easeWalk((1.68-Math.abs(angle))*1.6)*easeWalk(.48+.65*Math.sin(phase*.74));
 const scanning=.10*Math.sin(phase*.61)+.039*Math.sin(phase*1.29);
 const yaw=(scanning+angle*.61*glance+.19*Math.sin(Math.PI*(p.turn||0)))*(1-(p.wave||0));
 const nod=.021*Math.cos(phase*.94)+.024*Math.sin(p.gait*TAU*2-.3)*p.stride;
 const motion=far?null:{yaw,nod,breath:.0048*Math.sin(phase),roll:.019*Math.sin(p.gait*TAU)*p.stride};
 m.between(a,b,p.wave||u,p.x,p.y,p.z,p.a,r.height,p.stride<1&&!p.wave?sample(-1):null,p.stride,motion);
}
function drawVillagers(m,t){
 drawDiners(m,t);
 const nearby=[];
 const night=period(life.time)==="noc";
 for(let i=0;i<residents.length;i++){
  if(life.time>=20&&life.time<23.5&&(i===3||i===4))continue;
  if(night&&i!==1&&i!==2)continue;
  const p=pedestrianRoute(i,t);
  animateWalker(m,i,p);
  nearby.push({p,size:residents[i].height,distance:Math.hypot(me.x-p.x,me.z-p.z)});
  if(i===2){
   m.at(p.x,p.y,p.z,p.a);const w=Math.sin(p.gait*TAU*1.6)*p.stride;
   m.oval(.69,.33,-.52,.106,.155,.30,0x927048,7);
   m.oval(.68,.49,-.74,.112,.13,.13,0x927048,7);
   m.oval(.68,.465,-.851,.067,.061,.087,0x816143,5);
   for(const s of [-1,1]){
    m.oval(.68+s*.103,.46,-.72,.037,.11,.057,0x684e39,5);
    for(const f of [-1,1])m.pole([.69+s*.065,.28,-.52+f*.16],[.69+s*.07,.04,-.52+f*.16+w*s*f*.066],.041,.032,0x826044,5);
   }
   m.pole([.69,.38,-.27],[.69+Math.sin(t*5)*.06,.54,-.07],.042,.023,0x896744,5);
   m.pole([.235,.86,-.035],[.49,.56,-.37],.012,.012,0x655b4c,4);
   m.pole([.49,.56,-.37],[.68,.48,-.67],.012,.012,0x655b4c,4);
  }
 }
 m.at(0,0,0);
 footContacts(nearby);
}
function wake(m,x,z,heading,size,t){
 m.at(x,.034,z,heading);const color=0x98b5ac;
 for(const k of [-1,1])for(let i=0;i<6;i++){
  const s=i/6,e=(i+.72)/6,drift=.042*Math.sin(t*2+i);
  const a=[k*(.64+s*1.25)*size,0,(1.12+s*3.1+drift)*size],b=[k*(.64+e*1.25)*size,0,(1.12+e*3.1+drift)*size];
  m.quad(a,b,[b[0]+k*.036,0,b[2]],[a[0]+k*.042,0,a[2]],color,.91);
 }
}
