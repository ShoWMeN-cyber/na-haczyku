let crankRotation=1.28,photoPending=false;
function takePhoto(){
 if(inMenu||book.open||photoPending)return;
 photoPending=true;sceneTick=-1;cv.focus({preventScroll:true});
}
function writePhoto(){
 photoPending=false;
 if(document.createElement){
  try{
   const album=document.createElement("canvas");album.width=360;album.height=Math.round(360*cv.height/cv.width);
   album.getContext("2d").drawImage(cv,0,0,album.width,album.height);
   life.album=[album.toDataURL("image/jpeg",.74),...(life.album||[])].slice(0,4);save();
  }catch{}
 }
 const file=lake().name+" - "+life.day+" - "+clockText().replace(":","-")+".jpg";
 cv.toBlob(blob=>{
  if(!blob){say("Nie udało się utworzyć zdjęcia.");return;}
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=file;link.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
 },"image/jpeg",.96);
}
function eyeCamera(){
 const sway=(life.buzz/100)**1.3,roll=Math.sin(elapsed*1.14)*sway;
 const bob=me.aboard?.043*Math.sin(elapsed*1.7):(me.cycling?.006:.021)*Math.sin(walkCycle);
 const head=me.aboard?1.43:me.y+(me.chair?1.06:me.driving?(isSUV()?1.59:1.28):me.cycling?1.51:1.68);
 const eye=add([me.x,head+bob,me.z],mul(R(cam),.115*roll));
 let yaw=cam+.045*roll,down=.095+pitch*.31+.02*sway*Math.sin(elapsed*1.5);
 if(cast&&!trophy){
  const progress=reelFraction();
  const dx=lerp(cast.x,me.x,progress)-eye[0],dz=lerp(cast.z,me.z,progress)-eye[2];
  const u=sat(cast.age*2.7),ease=u*u*(3-2*u);
  const delta=Math.atan2(dx,-dz)-yaw;
  yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*ease;
  down=lerp(down,Math.atan2(eye[1]-.12,Math.hypot(dx,dz)),ease);
 }
 if(releaseTime>=0&&trophy){
  // Kneel over open water. Camera motion keeps the wrists and shoulders together.
  const bend=easeWalk(sat(releaseTime/1.10))*(1-easeWalk(sat((releaseTime-1.76)/.44)));
  const dir=F(yaw),dist=fishDistance(trophy,cv.clientWidth/cv.clientHeight||1)+.105;
  let travel=me.aboard?2.16:.34;
  while(travel<4&&!fishingWater(eye[0]+dir[0]*(travel+.24),eye[2]+dir[2]*(travel+.24),.32))travel+=.16;
  eye[0]+=dir[0]*travel*bend;eye[2]+=dir[2]*travel*bend;
  eye[1]=lerp(eye[1],.09+dist*Math.sin(.73),bend);down=lerp(down,.73,bend);
 }
 const dir=add(mul(F(yaw),Math.cos(down)),[0,-Math.sin(down),0]);
 const aspect=cv.clientWidth/cv.clientHeight||1;
 return {eye,target:add(eye,dir),fov:aspect<.8?1.25:1.04};
}
// Work in camera space so the hand, reel, line guides and tip stay aligned at every pitch.
let reelEffort=0,heldFishPose=null;
function advanceCrank(dt){
 const winding=held&&!cast?.snagged&&!cast?.netted&&(phase==="fight"||phase==="wait"&&cast.method==="spin");
 reelEffort=lerp(reelEffort,winding?1:0,1-Math.exp(-dt*12));
 if(winding)crankRotation=(crankRotation+dt*7.6*stat("reel"))%TAU;
}
function handTackle(scene,t){
 const {eye,target}=eyeCamera(),forward=norm(sub(target,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
 const aspect=cv.clientWidth/cv.clientHeight||1,side=sat(aspect*.84,.44,1);
 const compact=aspect<1.28||eng.mobile||cv.clientHeight<=540;
 const local=new Geometry(),coat=stat("coat");
 const vector=(x,y,z)=>[0,1,2].map(j=>x*right[j]+y*up[j]-z*forward[j]);
 const toWorld=p=>add(eye,vector(...p));
 const grip=(compact?.245:.273)*side;
 const rodOffset=compact?.014:.042;
 const throwLift=phase==="throw"?Math.sin(Math.PI*sat(cast.age/.54)):0;
 const fight=phase==="fight",pull=fight?cast.tension*(.76+.19*Math.sqrt(cast.fish.mass)):phase==="bite"?.18+.15*Math.sin(t*23):0;
 const rise=.032*tapping(cast)+(compact?.083:.051)+.007*Math.sin(t*1.58)+.086*throwLift+.044*pull;

 const tube=(a,b,r,c)=>local.pole(a,b,r,r,c,8);
 let tip;
 if(!trophy)heldFishPose=null;
 if(trophy){
  const key=[trophy.id,trophy.mass,coat,aspect].join("/");
  if(heldFishPose?.key!==key){
   const fishMesh=new Geometry();
   showFish(fishMesh,trophy,coat,aspect,0);
   heldFishPose={key,fishEnd:fishMesh.fishEnd,data:new Float32Array(fishMesh.data)};
  }
  if(releaseTime>=0)releasePose(local,heldFishPose,eye,forward,up);
  else aliveFish(local,heldFishPose,t);
 }
 else if(me.driving){dashboard(local,coat);}
 else if(me.cycling){
  const width=.26*side,y=-.252,z=-.61;
  local.material=29;
  tube([-width,y,z],[width,y,z],.014,0xa2aca6);
  tube([0,y,z],[0,-.59,-.76],.02,0x69716c);
  tube([-.026,y,z],[.026,y,z],.025,0x424742);
  for(const k of [-1,1]){
   const x=k*width,p=[x,y,z],clamp=x-k*.073;
   local.material=28;
   tube([clamp,y,z],[x+k*.078,y,z],.026,0x242923);
   for(let j=0;j<15;j++){
    const d=k*(j-7)*.0096;
    tube([x+d,y,z],[x+d+.002,y,z],.027,0x414039);
   }
   local.material=29;
   for(const a of [-.072,.075])tube([x+k*a,y,z],[x+k*(a+.007),y,z],.028,0x878e83);
   tube([clamp,y,z],[clamp,y-.014,z-.068],.013,0x363a36);
   tube([clamp,y-.014,z-.068],[x+.053*k,y-.022,z-.078],.007,0xbcc0bc);
   const cable=u=>[clamp*(1-u)-.039*k*u,y-.196*u*u,z-.055-.125*Math.sin(Math.PI*u)];
   for(let j=0;j<12;j++)tube(cable(j/12),cable((j+1)/12),.003,0x20231e);
   local.material=0;fishingHand(local,p,[-k,0,0],[0,1,0],[0,0,1],coat,false,k);
  }
 }else{
  const stem=u=>[grip+(.24*side+(cast?.lean||0)*.62)*u,-.206+rise+(.54+throwLift*.95+.38*pull)*u-.105*u*u-pull*.63*u*u*u,-.56-2.85*u];
  const rodColor={leszczyna:0x68422b,trzcina:0x31534a,glebia:0x25364a}[life.gear.rod];
  const butt=local.data.length;
  local.material=8;
  curvedLimb(local,[[stem(-.10),.018],[stem(-.069),.018],[stem(-.027),.017],[stem(.018),.017],[stem(.058),.017],[stem(.066),.016]],0xb37e49,32);
  for(let i=butt;i<local.data.length;i+=9){
   const x=local.data[i],y=local.data[i+1],z=local.data[i+2];
   const offset=(z+.56)/-2.85,pt=stem(offset);
   local.data[i+6]=16.5+offset*4.4;
   local.data[i+7]=(x-pt[0]+y-pt[1])*10+.53;
   local.data[i+8]=.98-.6*Math.exp(-((offset/.018)**2));
  }
  local.material=10;
  for(const u of [-.066,-.037,.057]){
   local.pole(stem(u-.004),stem(u+.004),.0188,.0188,0x313634,28);
   local.pole(stem(u+.001),stem(u+.002),.0191,.0191,0xc79955,28);
  }
  local.material=39;
  for(let i=0;i<15;i++){
   const u=i/15,q=(i+1)/15;
   local.pole(stem(u),stem(q),.016-.012*u,.016-.012*q,rodColor,9);
   if(i%3===1){
    const p=stem(u),r=.012*(1-u)+.005;
    tube(stem(u-.008),stem(u+.008),r+.002,0xc79955);
    tube(p,add(p,[0,-.032,0]),.0035,0x666d66);
    for(let j=0;j<9;j++){
     const rim=a=>add(p,[Math.cos(a)*r,-.037+Math.sin(a)*r,0]);
     tube(rim(j*TAU/9),rim((j+1)*TAU/9),.0025,0x969384);
    }
   }
  }
  tip=toWorld(add(stem(1),[0,0,rodOffset]));
  const shaft=norm(sub(stem(.02),stem(0))),across=norm(cross(shaft,[0,1,0]));
  const pressure=fight?sat(.15+.53*pull+.32*reelEffort):phase==="bite"?sat(.37+pull):.17+.115*Math.sin(t*2.42)+.22*reelEffort;
  const open=phase==="throw"?easeWalk((cast.age-.09)/.14)*(1-easeWalk((cast.age-.29)/.22)):0;
  fishingHand(local,stem(0),shaft,across,cross(across,shaft),coat,false,0,pressure,open);
  const reel=[grip,-.286+rise,-.674],gold=life.gear.reel==="wicher"?0xc49044:0x969d98;
  local.material=39;
  tube(stem(.04),reel,.012,0x323d39);
  local.oval(...reel,.051,.056,.075,0x343e3b,24);
  // Knurled rear drag cap, inset medallion and the screw heads on the gearbox.
  const cap=add(reel,[0,0,.056]);
  const drum=(z,len,r,col)=>local.pole(add(cap,[0,0,z]),add(cap,[0,0,z+len]),r,r,col,26);
  drum(-.011,.012,.043,0x282e2a);drum(.001,.003,.042,gold);
  drum(.004,.008,.038,0x4c5352);drum(.012,.002,.037,0xb5a375);
  drum(.014,.007,.034,0x242f31);drum(.021,.002,.028,gold);drum(.023,.002,.025,0x303d3b);
  for(let i=0;i<24;i++){
   const a=TAU*i/24;
   const notch=z=>add(cap,[.034*Math.cos(a),.034*Math.sin(a),z]);
   tube(notch(.015),notch(.021),.0014,0x8c9188);
  }
  for(const k of [-1,1]){
   const at=add(cap,[.012*k,0,.025]);
   local.pole(at,add(at,[0,0,.001]),.004,.004,0xbbbaab,9);
   tube(add(at,[-.002,-.001,.0012]),add(at,[.002,.001,.0012]),.0007,0x313730);
  }
  for(let i=-1;i<=1;i++)tube(add(cap,[-.003,.009+i*.003,.025]),add(cap,[.005,.014+i*.003,.025]),.0008,0xe2bc75);
  local.material=39;
  const rotor=crankRotation*4;
  for(let j=0;j<20;j++){
   const loop=u=>[grip+.062*Math.cos(u+rotor),reel[1]+.062*Math.sin(u+rotor),-.738-.088*Math.sin(u)];
   if(j===0||j===19){
    const foot=loop(j===0?0:Math.PI);
    tube(foot,[grip,reel[1],-.718],.008,0x535c55);
    local.oval(...foot,.009,.009,.009,gold,8);
   }
   tube(loop(j*Math.PI/20),loop((j+1)*Math.PI/20),.003,0xdfd7bd);
  }
  for(const [z,r,c] of [[-.742,.052,gold],[-.757,.046,0x979e79],[-.789,.052,gold]]){
   local.pole([grip,reel[1],z],[grip,reel[1],z-.023],r,r,c,28);
  }
  for(let i=0;i<9;i++){
   const z=-.762-.003*i;
   local.pole([grip,reel[1],z],[grip,reel[1],z-.0016],.047,.047,0xbbbb9f,22);
  }
  const theta=crankRotation,hub=add(reel,[-.068,0,0]),handle=add(hub,[-.055,Math.cos(theta)*.049,Math.sin(theta)*.049]);
  tube(reel,hub,.01,gold);tube(hub,handle,.009,gold);
  tube(handle,add(handle,[-.052,0,0]),.016,0x2d3530);
  local.material=8;
  const woodStart=local.data.length;
  curvedLimb(local,[[add(handle,[-.014,0,0]),.014],[add(handle,[-.025,0,0]),.019],
   [add(handle,[-.049,0,0]),.021],[add(handle,[-.063,0,0]),.017],
   [add(handle,[-.068,0,0]),.009],[add(handle,[-.069,0,0]),.001]],0x805334,18);
  for(let j=woodStart;j<local.data.length;j+=9){
   local.data[j+6]=16.5+(local.data[j]-handle[0])*7;
   local.data[j+7]=.5+(local.data[j+1]-handle[1])*13+(local.data[j+2]-handle[2])*4;
   local.data[j+8]=.72;
  }
  local.material=39;
  local.pole(add(handle,[-.019,0,0]),add(handle,[-.022,0,0]),.019,.019,gold,16);
  local.material=0;
  if(fight&&(cast.netted||cast.scooping)){
   netMesh(local,cast,coat);
   if(cast.scoopX!=null)visitor(local,cast.fish,.32*(cast.netted?cast.scoopX:scoopTarget(cast))-.13,-.345+(cast.netAge||0)*.26,-1.12,.34,.14,t,.3);
  }
  else if(fight||(phase==="wait"||phase==="bite")&&cast.method==="spin"){
   const reach=cast.method==="spin"?easeWalk((cast.age-.51)/.28):easeWalk((cast.fightAge??1)/.25);
   if(reach>0)reelHand(local,add(handle,[-.042,0,0]),coat,theta,reelEffort,reach);
  }
  for(let i=2;i<local.data.length;i+=9)local.data[i]+=rodOffset;
 }
 if(phase==="idle"&&rigShow>elapsed&&!trophy&&!me.driving&&!me.cycling){
  const u=sat((rigShow-elapsed)/1.9),y=-.12+.05*Math.sin(u*Math.PI);
  hookModel(local,-.055,y,-.395,t,{method:life.summer.method,bait:life.gear.bait,live:life.minnow},1.6);
  local.pole([-.055,y+.077,-.395],[.063,.31,-.5],.0006,.0006,0xc0caca,4);
  fishingHand(local,[-.113-.11*u,y-.066,-.406],[.76,.61,-.3],[-1,0,0],[0,1,0],coat,true);
 }
 const data=local.data;
 for(let j=0;j<data.length;j+=9){
  const x=data[j],y=data[j+1],z=data[j+2],a=data[j+3],b=data[j+4],c=data[j+5];
  scene.data.push(eye[0]+x*right[0]+y*up[0]-z*forward[0],eye[1]+x*right[1]+y*up[1]-z*forward[1],eye[2]+x*right[2]+y*up[2]-z*forward[2],
   a*right[0]+b*up[0]-c*forward[0],a*right[1]+b*up[1]-c*forward[1],a*right[2]+b*up[2]-c*forward[2],data[j+6],data[j+7],data[j+8]);
 }
 return tip;
}
