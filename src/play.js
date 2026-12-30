const $=s=>document.getElementById(s),cv=$("view"),book=$("book"),keys=new Set();
let eng,v,me,boat,where="",shopTab="rod",bagTab="fish",cam=0,pitch=0,phase="idle",cast=null,held=false,walkCycle=0,elapsed=0,prev=0,frameHUD=0,saveTimer=0,range=14,latest=null,timer=0,saveError=false;
let lessonBoat=false,firstHelp=true;
function save(key=saveID){
 if(!me)return false;
 life.worldScale=worldScale;checkAwards();lakeAccess();life.savedAt=Date.now();
 life.position={me:{...me},boat:{...boat},cam,pitch,range,elapsed,phase,cast:cast?{...cast}:null};
 try{localStorage.setItem(key,JSON.stringify(life));saveError=false;return true;}catch{saveError=true;return false;}
}
function say(text){noticeSource=text;$("notice").textContent=ui(text);$("notice").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("notice").hidden=true,3600);}
function resetCast(){phase="idle";cast=null;held=false;}
function clockText(){const m=Math.floor(life.time*60)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");}
function setupLake(i,position=null,write=true){
 charging=null;wetUntil=-1;bareScreen=false;rigShow=-1;
 releaseTime=-1;shoreEcho=[];trophy=null;nearPeople.length=0;streetBodies.length=0;avoidance.clear();poseCache.clear();walkCache.clear();cyclePoses.clear();anglerPoses.clear();
 life.lake=i;v=village();me={x:-.38,y:.72,z:v.tip+1.65,a:0,aboard:false};boat={x:3.08,z:v.tip+2.24,a:0,speed:0};
 cam=0;pitch=0;lessonBoat=false;resetCast();
 if(position&&[position.me?.x,position.me?.z,position.me?.y,position.me?.a,position.boat?.x,position.boat?.z,position.boat?.a,position.cam].every(Number.isFinite)){
  Object.assign(me,position.me);Object.assign(boat,position.boat);boat.speed=0;cam=position.cam;
  if(!["restaurant","home","town"].includes(me.guide))delete me.guide;
  me.cycling=me.cycling===true&&life.owned.includes("skladak")&&!me.room&&!me.aboard;
  me.driving=!!me.driving&&hasAuto()&&!me.aboard&&!me.room&&!me.cycling&&life.buzz<1;
  if(me.room){
   const r=me.room;if(!me.aboard&&r.seated===true)me.room={...tableChairs[2],seated:true};
   else if(!me.aboard&&Number.isFinite(r.x)&&Number.isFinite(r.z)&&roomWalkable(r.x,r.z))me.room={x:r.x,z:r.z,seated:false};
   else delete me.room;
  }
  pitch=sat(position.pitch||0,-1.7,3);range=sat(position.range||14,5,stat("rod"));elapsed=Math.max(0,position.elapsed||0);
  if(position.cast&&["throw","wait","bite","fight"].includes(position.phase)&&Number.isFinite(position.cast.age)&&Number.isFinite(position.cast.x)&&Number.isFinite(position.cast.z)&&
    (!["bite","fight"].includes(position.phase)||fish[position.cast.fish?.id])){phase=position.phase;cast={method:"float",retrieve:0,...position.cast};}
  if(!lakeWater(boat.x,boat.z,.85)||Math.abs(boat.x)<2.45&&boat.z>v.tip-.7)Object.assign(boat,{x:3.08,z:v.tip+2.24,a:0});
  if(me.room){Object.assign(me,{x:v.restaurant.x,z:v.restaurant.z-3.24,y:v.restaurant.y});delete me.guide;resetCast();}
  else if(me.aboard&&life.gear.boat){Object.assign(me,{x:boat.x,z:boat.z,a:boat.a,y:.21});}
  else{
   const ground=walkHeight(me.x,me.z);
   if(ground===null||me.aboard){Object.assign(me,{x:-.38,y:.72,z:v.tip+1.65,a:0,aboard:false});cam=0;resetCast();}
   else me.y=ground;
  }
  const parked=streetCar();
  if(parked&&carGap(me,parked)<.30&&!me.room&&!me.aboard){
   const spot=outsideCar(parked);
   if(spot)Object.assign(me,spot);
  }
  if(cast){const path=cast.ice&&isIce()?{landing:.84}:castPath(cast.x,cast.z);if(path)cast.landing=path.landing;else resetCast();}
 }
 if(!position||!cast||!validSpare(life.spare))life.spare=null;
 if(me.aboard||me.cycling||me.driving||me.room)me.chair=false;
 const log=achievementLog();if(!log.lakes.includes(i))log.lakes.push(i);
 eng.rebuild();if(write)save();updateHUD();
}
function docked(){return Math.hypot(me.x-3.05,me.z-(v.tip+2.25))<(me.aboard?7:5.1);}
function findPlace(){
 if(me.room)return "restaurant";
 if(!me.aboard&&housing()==="owned"&&inCabin(me.x,me.z))return "cottage";
 if(me.aboard)return docked()?"land":"";
 if(Math.hypot(me.x,me.z-v.pier.z)<4.8)return "pier";
 for(const service of villageDoors()){
  if(Math.hypot(me.x-service.x,me.z-service.z)<2.12)return service.id;
 }
 if(Math.hypot(me.x-v.town.x,me.z-v.town.z)<6.3)return "town";
 const p=v.restaurant;if(Math.abs(me.x-p.x)<6.1&&me.z>p.z-12&&me.z<p.z+3.3)return "restaurant";
 for(const k of ["home","camp"]){const p=v[k];if(Math.hypot(me.x-p.x,me.z-p.z)<6.7)return k;}
 return "";
}
function walkHeight(x,z){
 const floor=retreatFloor(x,z);if(floor!==undefined)return floor;
 const dock=reedHit(x,z);if(dock)return dock.site.deck(dock.d);
 if(Math.abs(x)<1.94&&z>v.tip&&z<v.shore+3.1)return .72;
 const inn=v.restaurant,dx=x-inn.x,dz=z-inn.z;
 if(Math.abs(dx)<5.2&&dz>=-9.2&&dz<2.9){
  if(Math.abs(dx)<3.94&&dz> -2.49||diningSeats.some(s=>Math.abs(dx-s.x)<.7&&Math.abs(dz-s.z)<.48)||Math.abs(Math.abs(dx)-2.55)<.91&&Math.abs(dz+5.8)<.55)return null;
  return inn.y;
 }
 if(Math.abs(dx)<1.69&&dz>=-10.65&&dz< -9.2)return lerp(landY(x,inn.z-10.8),inn.y,sat((dz+10.8)/1.6));
 if(isIce()&&fishingWater(x,z,.04))return .069;
 if(ratio(x,z)<1.003||ratio(x,z)>3.7&&!inTownClearing(x,z))return null;
 if(plazaLots.some(([dx,dz])=>Math.abs(x-v.town.x-dx)<2.76&&Math.abs(z-v.town.z-dz)<2.03))return null;
 for(const k of ["home","restaurant"]){let p=v[k];if(Math.abs(x-p.x)<(k==="home"?2.83:4.04)&&Math.abs(z-p.z)<(k==="home"?2.25:2.53))return null;}
 return landY(x,z);
}
function goPlace(key){
 if(!me.aboard&&phase==="idle")me.chair=false;
 const site=reedDocks().find(p=>p.id===key);
 if(site){visitDock(site);return;}
 if(me.aboard){say("Najpierw wróć łodzią do pomostu.");return;}
 delete me.room;delete me.guide;me.cycling=false;me.driving=false;trophy=null;
 const p=v[key];let x=p.x,z=p.z,y;
 if(key!=="pier"){
  if(key==="camp")x-=1.92;
  const dz=key==="camp"?3.04:key==="restaurant"?10.6:2.9;
  z=p.z-dz;y=walkHeight(x,z);
  if(y===null){z=p.z+dz;y=walkHeight(x,z);}
 }else{y=.72;}
 if(y===null){say("Podejdź do tego miejsca wzdłuż brzegu.");return;}
 Object.assign(me,{x,z,y,a:key==="pier"?0:Math.PI});cam=me.a+(key==="camp"?.72:0);pitch=key==="camp"?1.53:0;
 closeBook();if(key==="restaurant")enterInn();else if(key==="town")say(v.town.label+" · "+villageEvent());else if(key!=="pier")openBook(key);else say("Jesteś na pomoście.");
}
function interact(){
 if(me.chair){toggleChair();return;}
 if(trophy){handle("stowFish");return;}
 if(me.driving){toggleDrive();return;}
 if(phase!=="idle")return;
 if(me.room){if(me.room.seated)setRoomSeat(false);else if(me.room.z>3.1&&Math.abs(me.room.x)<.9)exitInn();
  else if(Math.hypot(me.room.x+.72,me.room.z-.49)>2.5){Object.assign(me.room,{x:-.72,z:1.42});cam=0;pitch=0;updateHUD();}else setRoomSeat(true);return;}
 const k=findPlace();
 if(["grocer","cottage","shop"].includes(k)){me.cycling=false;openBook(k);return;}
  if(k==="land"){shoreEcho=[];Object.assign(me,{x:.65,y:.72,z:v.tip+2,a:0,aboard:false});Object.assign(boat,{x:3.08,z:v.tip+2.24,a:0,speed:0});cam=0;lessonBoat=false;sound.play("water");}
 else if(k==="pier"){
  if(isIce()){say(L("Zimą łowisz z lodu. Łodzie czekają na wiosnę.","In winter fish through ice. Boats return in spring."));return;}if(!life.gear.boat){openBook("pier");return;}
  $("notice").hidden=true;shoreEcho=[];lastPing=-1;
  Object.assign(me,{x:boat.x,z:boat.z,y:.21,a:boat.a,aboard:true,cycling:false});delete me.guide;cam=boat.a;sound.play("water");
  if(life.firstBoat){lessonBoat=true;life.firstBoat=false;save();}
 }else if(k==="restaurant"){enterInn();}else if(k){if(me.guide===k)delete me.guide;openBook(k);}
 updateHUD();
}
function move(dt){
 if(phase!=="idle")return;
 if(me.room?.seated||trophy)return;
 if(me.driving){driveStep(dt);return;}
 cam+=(Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")))*dt*1.65;
 pitch=sat(pitch+(Number(keys.has("ArrowDown"))-Number(keys.has("ArrowUp")))*dt*1.5,-1.7,3);
 if(me.chair)return;
 const f=sat(Number(keys.has("KeyW"))-Number(keys.has("KeyS"))+stick.y,-1,1);
 const drift=(life.buzz/100)**1.3*Math.sin(elapsed*1.67)*Math.abs(f)*.39;
 const side=sat(Number(keys.has("KeyD"))-Number(keys.has("KeyA"))+stick.x+drift,-1,1);
 if(me.room){
  if(!f&&!side)return;
  const r=me.room,dir=add(mul(F(cam),f),mul(R(cam),side)),step=mul(dir,dt*2.65/Math.max(1,Math.hypot(f,side)));
  const x=r.x+step[0],z=r.z+step[2];
  if(Math.abs(x)<.65&&z>=3.46){exitInn();return;}
  if(roomWalkable(x,r.z))r.x=x;if(roomWalkable(r.x,z))r.z=z;walkCycle+=dt*8;return;
 }
 if(me.aboard){
  const turn=side*dt*1.42;boat.a+=turn;cam+=turn;
  const rowing=life.gear.boat==="wiosla";
  const target=f*stat("boat")*(f<0?.5:1)*(rowing&&life.energy<10?.56:1);
  boat.speed=lerp(boat.speed,target,sat(dt*(f?2.4:3.1)));
  const step=mul(F(boat.a),boat.speed*dt),x=boat.x+step[0],z=boat.z+step[2];
  if(!privatePier(x,z,1.52)&&!reedHit(x,z,1.52)&&lakeWater(x,z,1.35)&&!(Math.abs(x)<2.68&&z>v.tip-.76)&&trafficClear(x,z)){boat.x=x;boat.z=z;}else boat.speed=0;
  Object.assign(me,{x:boat.x,z:boat.z,a:boat.a});if(rowing&&f&&!life.free)life.energy=sat(life.energy-dt*.105,0,100);
 }else if(f||side){
  const speed=me.cycling?(life.energy<10?4.5:7):3.6;
  const dir=norm(add(mul(F(cam),f),mul(R(cam),side))),d=mul(dir,dt*speed*Math.min(1,Math.hypot(f,side)));
  for(const [x,z] of [[me.x+d[0],me.z+d[2]],[me.x+d[0],me.z],[me.x,me.z+d[2]]]){
   if(Math.abs(x-v.restaurant.x)<.65&&me.z<v.restaurant.z-2.49&&z>=v.restaurant.z-2.60&&z>me.z){enterInn();return;}
   const y=walkHeight(x,z);if(y===null||blockedStep(x,z)||(x===me.x&&z===me.z))continue;
   Object.assign(me,{x,y,z,a:Math.atan2(dir[0],-dir[2])});walkCycle+=dt*11;if(me.cycling&&!life.free)life.energy=Math.max(0,life.energy-dt*.064);break;
  }
 }
}
function fishingWater(x,z,margin){
 if(privatePier(x,z,margin)||reedHit(x,z,margin)||!lakeWater(x,z,margin)||landY(x,z)>.003)return false;
 if(life.lake===2&&z<-.77*lake().rz+2.4+margin)return false;
 if(Math.abs(x)<1.98+margin&&z>v.tip-.1-margin)return false;
 return true;
}
function castPath(x,z){
 const length=Math.hypot(x-me.x,z-me.z);
 if(!Number.isFinite(length)||length<4.99||length>stat("rod")+.01||me.room||me.cycling||me.driving)return null;
 if(!fishingWater(x,z,.68))return null;
 const steps=Math.ceil(length/.32);
 let first=-1;
 for(let j=0;j<=steps;j++){
  const u=j/steps,px=lerp(me.x,x,u),pz=lerp(me.z,z,u);
  if(fishingWater(px,pz,.16)){
   if(first<0)first=u*length;
  }else if(first>=0||me.aboard||u*length>2.65)return null;
 }
 if(first<0)return null;
 return {landing:Math.min(.94,1-(first+.65)/length)};
}
function targetPoint(){return castSpot();}
function reelFraction(){
 const start=cast.retrieve||0;return phase==="fight"?lerp(start,cast.landing,sat(cast.progress)):start;
}
function spawnCatch(id){
 let info=fish[id],mass=Math.round((info[1]+(info[2]-info[1])*Math.random()**1.5)*100)/100;
 return {id,mass,value:fishValue(id,mass)};
}
function toggleRod(){
 if(trophy||me.driving||inMenu||book.open||me.room||me.cycling||phase==="fight"||phase==="bite")return;
 if(cast){life.spare=null;resetCast();}
 life.rodStowed=!life.rodStowed;
 sceneTick=-1;updateHUD();save();cv.focus({preventScroll:true});
}
function act(){
 if(trophy||me.driving||book.open||me.room||me.cycling||life.rodStowed)return;
 if(phase==="idle"){
  if(life.energy<5){say("Brakuje energii. Zjedz coś z plecaka albo prześpij się w namiocie.");return;}
  if(Object.values(gearHealth()).some(v=>v<=0)){openBook("service");return;}
  let p=targetPoint();if(!p.valid){say("Podejdź do brzegu i celuj w otwartą wodę.");return;}
  let id=pickFish(1-ratio(p.x,p.z),me.aboard,p);
  cast={...p,age:0,bite:2.7+Math.random()*2.4,fish:id?spawnCatch(id):null,tension:.52,progress:0,risk:0,fightAge:0};
  chooseRig(cast);settleLure(cast);naturalBite(cast);cast.number=1;phase="throw";me.a=cam;boat.speed=0;sound.play("cast");
 }else if(phase==="bite"){phase="fight";strike(cast);held=false;sound.play("hook");if(!life.free)life.energy=Math.max(0,life.energy-.7);}
 else if(phase==="wait"||phase==="throw"){endLine();say("Zestaw zwinięty.");}
 updateHUD();
}
function landCatch(){
 const e=cast.fish;recordTrip(cast);recordAngling(cast);recordSummer(e);latest=e;life.fish.push(e);life.xp+=Math.max(2,Math.ceil(e.mass));life.tutorial=false;if(!life.free)life.energy=Math.max(0,life.energy-1.7);
 const log=achievementLog();if(!log.species.includes(e.id))log.species.push(e.id);log.best=Math.max(log.best,e.mass);
 if(period(life.time)==="noc")log.night=true;
 const k=e.id==="ploc"?"pierwsza":e.id==="szczupak"&&e.mass>=2?"zęby":e.id==="sum"&&me.aboard?"noc":null;
 if(k)life.counts[k]=(life.counts[k]||0)+1;
 for(const job of ["kosz",...(["ukleja","kielb"].includes(e.id)&&life.lake===0?["drobnica"]:[]),...(life.lake===1?["trzciny"]:[])])life.counts[job]=(life.counts[job]||0)+1;
 const tip=markedReport();if(tip&&e.id===tip.id&&Math.hypot(cast.x-tip.x,cast.z-tip.z)<6)log.tipped=true;
 if(fishRanks[e.id]===5)log.expert=true;
 endLine();save();sound.play("land");openBook("catch");
}
function fightProfile(c){
 const {id,mass}=c.fish,f=fish[id],rank=fishRanks[id],size=sat((mass-f[1])/(f[2]-f[1])),load=(rank-1)/4;
 const t=c.fightAge||0,beat=t*(1.65+load*1.25)+size*2+f[6]*4;
 const pull=Math.max(0,Math.sin(beat))**3,half=.185-.068*load,center=.52+.105*load*Math.sin(beat*.78);
 return {rank,low:center-half,high:center+half,pull,load,size,window:((c.number===2||life.spare?3.7:1.68)-.73*load-.13*size)*(c.fish.myth==="Duch Jeziora"?.81:zen()?1.65:1)};
}
function fishing(dt){
 if(trophy)return;
 spareTick(dt);
 if(!cast)return;cast.age+=dt;
 if(phase==="throw"&&cast.age>.53){birdsScared=tossMoment(cast);phase="wait";sound.play("water");updateHUD();}
 if(rigTick(dt))return;
 if(phase==="wait"&&swimmingDecision(cast))return;
 nibbleTick(cast);
 if(phase==="wait"&&cast.age>cast.bite){if(!cast.fish){endLine();say("Cisza na wodzie. Sprawdź pory żerowania w poradniku.");}else{phase="bite";held=false;ringBite(cast.number||1);}updateHUD();}
 if(phase==="bite"&&cast.age>cast.bite+fightProfile(cast).window){say(cast.method==="spin"?L("Ryba uciekła. Po szarpnięciu puść i naciśnij ponownie.","Fish lost. Release and press again on a tug."):cast.method==="bottom"?L("Ryba uciekła. Zatnij, gdy drgnie szczytówka.","Fish lost. Strike as the tip moves."):"Ryba wypluła przynętę. Zatnij tuż po zanurzeniu spławika.");endLine();updateHUD();}
 if(phase!=="fight")return;
 const c=cast,power=1+Math.min(c.fish.myth?2.45:1.8,c.fish.mass*.083)/(1+strength()*.11);c.fightAge+=dt;
 const control=steerFish(c,dt);
 const q=fightProfile(c),surge=q.pull*(.40+.60*(c.stamina??1))*(.10+.43*q.load)+.065*Math.sin(c.fightAge*4.7);
 c.tension=sat(c.tension+control.strain*dt+dt*(held?(.53+.19*q.load+surge)*power/stat("line")*(.55+life.summer.drag*.009):-.43-.14*q.load+surge*.55));
 tireFish(c,dt,q);
 if(zen())c.tension=sat(c.tension,.23,.79);
 if(held){
  if(!life.free)life.energy=Math.max(0,life.energy-dt*(.32+.35*q.load));
  if(c.tension>=q.low&&c.tension<=q.high)c.progress+=dt*(.75+.0025*gearHealth().reel)*(1+.28*(1-c.stamina))*control.efficiency*(.42-.17*q.load)*stat("reel")*(1+strength()*.048)/(power+.3*q.size);
 }
 if(c.tension>q.high+.11||c.tension<q.low-.14)c.progress=Math.max(0,c.progress-dt*(.014+.025*q.load));
 c.risk=c.tension>.94||c.tension<.09?c.risk+dt*(c.tension<.09?1/stat("hook"):1):Math.max(0,c.risk-dt*1.8);
 battleDetails(c,dt);
 if(c.risk>(.47-.12*q.load)*(.63+.0037*gearHealth().line)){tackleWear(c.fish,3);sound.play("break");say(c.tension>.94?"Żyłka pękła. Puść zwijanie, kiedy ryba szarpie.":"Ryba zeszła z haczyka. Zwijaj, gdy żyłka się luzuje.");endLine();updateHUD();}
 else if(c.progress>=1)landCatch();
}
function traffic(t){
 const l=lake();return [0,1,2,3].slice(0,outsideActivity().boats).map((i)=>{
  const sail=i<2,a=t*(sail?.014:.019)*(i%2?-1:1)+[2.12,-.72,.77,3.73][i]+l.phase*.23;
  const [rx,rz,ox,oz]=life.lake===1?[[6.2,5.1,-3,11],[8.8,3.9,-20,-10],[4,5.1,33,0],[3,3.4,-9,-1]][i]:
   [l.rx*[.57,.39,.66,.41][i],l.rz*[.42,.56,.54,.42][i],[-1,5,-5,1][i],[-6,-3,0,5][i]];
  const dx=-rx*Math.sin(a)*(i%2?-1:1),dz=rz*Math.cos(a)*(i%2?-1:1);
  return {x:ox+rx*Math.cos(a),z:oz+rz*Math.sin(a),a:Math.atan2(dx,-dz),sail};
 });
}
function trafficClear(x,z){return traffic(elapsed).every(p=>Math.hypot(p.x-x,p.z-z)>(p.sail?3.1:2.4));}
function looseLine(mesh,from,to,color,sag){
 let last=from;for(let i=1;i<=8;i++){let t=i/8,pos=from.map((v,j)=>lerp(v,to[j],t));pos[1]-=Math.sin(t*Math.PI)*sag;mesh.pole(last,pos,lerp(.008,.002,t),lerp(.008,.002,t+.125),color,4);last=pos;}
}
function boatDetail(m,motor,t,active){
 hull(m,motor?0x476a70:0x916845,false);
 if(motor){m.box(0,.26,1.82,.44,.7,.43,0x4a514c);m.box(0,.88,1.83,.53,.23,.57,0x6d7064);}
 else for(const k of [-1,1]){
  let stroke=active?Math.sin(t*3.8)*.52:.0;
  m.pole([k*.41,.74,.1],[k*1.46,.20,.48+stroke],.042,.043,0x987954);
  m.pole([k*1.46,.20,.48+stroke],[k*1.84,.025,.76+stroke],.078,.123,0xb09568,5);
 }
}
function swimmingFish(m,id,x,y,z,heading,size,t){
 // Undo the school transform before encoding UV. World positions clamp to
 // one pixel when swimming far away from the origin of the lake.
 const sn=Math.sin(heading),cs=Math.cos(heading);
 const along=(X,Z)=>(Z-z)*cs-(X-x)*sn;
 if(id==="wegorz"){
  m.at(x,y,z,heading);const first=m.data.length;let pt=[0,0,-.60*size];m.oval(0,0,pt[2],.079*size,.072*size,.13*size,fish[id][7],7);
  for(let j=1;j<=9;j++){const f=j/9,q=[Math.sin(t*7-f*5)*f*.22*size,0,(-.61+1.47*f)*size];
   m.pole(pt,q, (.087-.059*(j-1)/9)*size,(.087-.059*f)*size,fish[id][7],7);pt=q;}
  scaleUV(m,first,id,(X,Y,Z)=>[.5+along(X,Z)/(size*1.52),(Y-y)/(size*.08)]);return;
 }
 const col=fish[id][7],long=["sum","sandacz","szczupak"].includes(id),length=size*(long?1.32:1);
 m.at(x,y,z,heading);
 const high=(long?.12:.19)*size,start=m.data.length;
 const form=[[-.54,.06],[-.47,.52],[-.38,.79],[-.26,.95],[-.13,1],[0,.94],[.17,.77],[.31,.54],[.43,.28],[.51,.19],[.54,.045]];
 loft(m,form.map(([d,r])=>({center:[.057*size*Math.sin(t*7.7)*sat(d*2),0,d*length],u:[size*.128*r,0,0],v:[0,high*r,0]})),col,12);
 scaleUV(m,start,id,(X,Y,Z)=>[.5+along(X,Z)/(1.08*length),(Y-y)/high]);
 for(const k of [-1,1]){
  m.oval(k*.098*size,.19*high,-.375*length,.019*size,.028*size,.029*size,0xcca646,7);
  m.oval(k*.109*size,.19*high,-.377*length,.013*size,.02*size,.02*size,0x111618,7);
 }
 const base=[0,0,length*.43],tail=[Math.sin(t*8)*size*.105,0,length*.81];
 const red=["okon","ploc","wzdrega","jaz"].includes(id),fin=red?0xb45d3c:0x787858;
 for(const k of [-1,1]){
  const outer=[tail[0],size*.145*k,tail[2]],inner=[tail[0]*.75,0,tail[2]*.86];
  m.tri(base,outer,inner,fin,.9);
  for(let j=1;j<=4;j++)m.pole(base,mixPoint(inner,outer,j/4),size*.0038,size*.0018,0xb49160,3);
  const root=[k*.114*size,-.11*high,-length*.21];
  m.tri(root,[k*.179*size,-.63*high,-length*.064],[k*.162*size,-.31*high,length*.012],fin);
  for(let j=-2;j<2;j++){
   const gill=q=>[k*size*(.122-.005*q*q),q*high*.27,length*(-.255-.014*q*q)];
   m.pole(gill(j),gill(j+1),.005*size,.004*size,0x423e31,3);
  }
 }
 m.tri([0,high*.9,-length*.09],[0,high*1.62,length*.04],[0,high*.69,length*.21],fin,.82);
}
function makeScene(t){
 if(deepView())return underwaterScene(cast,t);
 if(me.room)return innVisitors(t);
 nearPeople.length=0;const m=new Geometry(true);let k=0;
 for(const p of isIce()?[]:traffic(t)){
  if(p.sail)sailboat(m,p.x,p.z,p.a,t,k?0xd5a981:0xeadcc1);
  else {m.at(p.x,.035+Math.sin(t*1.9+k)*.035,p.z,p.a);boatDetail(m,false,t,false);
   anglersAtWork(m,p.x,.17,p.z,p.a+[.7,-.7][k%2],k%2?0x806844:0x687779,true,22+k-2,t);
  }wake(m,p.x,p.z,p.a,p.sail?1.24:.82,t);k++;
 }
 for(let i=0;i<outsideActivity().bank;i++){
  const [x,z]=polar(lake(),[1.02,2.14,-.7][i],1.031),face=Math.atan2(-x,z);
  anglersAtWork(m,x,landY(x,z),z,face,[0x8d674e,0x65777d,0x8a814e][i],false,19+i,t);
 }
 if(life.gear.boat&&!isIce()){m.at(boat.x,.04+Math.sin(t*1.7)*.027,boat.z,boat.a);boatDetail(m,life.gear.boat==="silnik",t,Math.abs(boat.speed)>.5);}
 if(life.owned.includes("grill")){
  m.at(v.camp.x+1.65,v.camp.y,v.camp.z+.2);m.material=29;
  m.box(0,.64,0,.85,.31,.56,0x464940);
  for(let i=-3;i<=3;i++)m.pole([i*.105,.96,-.27],[i*.105,.96,.27],.018,.018,0x999887,4);
  for(const k of [-1,1])for(const j of [-1,1])m.pole([k*.31,.68,j*.21],[k*.4,0,j*.27],.036,.036,0x6a6a5e);
 }
 m.at(v.camp.x,v.camp.y,v.camp.z);
 m.material=4;
 for(let i=0;i<5;i++)m.pole([Math.sin(i*2.3)*.19,.18,Math.cos(i*2.2)*.15],[Math.sin(t*3+i)*.11,.49+.24*(1+Math.sin(t*5+i)),Math.cos(i)*.1],.13,0,i%2?0xfbb84b:0xda7031,5);
 m.material=0;
 // The title screen has its own landscape shot. Never spawn a player model.
 const tip=!inMenu&&(trophy||me.driving||me.cycling||!life.rodStowed||cast)?handTackle(m,t):null;
 m.at(0,0,0);
 if(cast&&tip&&!trophy){
  let f=reelFraction(),px=lerp(cast.x,me.x,f),pz=lerp(cast.z,me.z,f);
  const b=phase==="throw"?sat(cast.age/.53):1;px=lerp(tip[0],px,b);pz=lerp(tip[2],pz,b);
  if(cast.twitch&&!cast.ice){
   const f=.28*easeWalk(sat((cast.age-cast.pulseAt)/.39))*(1-reelFraction());
   px-=F(cam)[0]*f;pz-=F(cam)[2]*f;
  }
  const run=fishRun(cast);px+=run.x;pz+=run.z;
  if(cast.ice){px=cast.x;pz=cast.z;}
  let py=lerp(tip[1],.13,b)+Math.sin(b*Math.PI)*2.65+.034*Math.sin(t*3.23);
  if(phase==="bite")py-=.14+.096*Math.sin(t*12);
  const markerStart=m.data.length/9;
  let knot=[px,py+.09,pz];
  if(cast.method==="bottom")py-=b*.18;
  else if(cast.method==="spin"){m.oval(px,py-.085,pz,.053,.019,.078,0xd3be7a,8);}
  else{
   const drift=.016*Math.sin(t*2.35);
   py-=.099*b;
   if(phase==="bite")py=.026-.433*easeWalk((cast.age-cast.bite)/.245)+.036*Math.sin(t*12);
   else if(phase==="wait")py=.028+drift-.116*tapping(cast);
   knot=bobber(m,px,py,pz,t);
  }
  if(phase==="wait"&&tapping(cast)>.1)m.ring(px,.023,pz,.064+.142*tapping(cast),.009,0xb7d4be);
  if(run.height>0)knot=[px,run.height,pz];
  looseLine(m,tip,knot,0xb0bcac,phase==="fight"?.04:.22);
  if(!cast.ice&&phase==="fight"&&cast.fish&&!cast.scooping&&!cast.netted){
   const size=Math.min(1.55,.37+Math.sqrt(cast.fish.mass)*.225);
   swimmingFish(m,cast.fish.id,px+Math.sin(t*4)*.16,run.height+Math.sin(t*4.7)*.049,pz+.23,Math.atan2(me.x-px,pz-me.z)+Math.sin(t*4)*.45,size,t);
   m.at(0,0,0);
  }
  if(b===1){const radius=.12+(t*.34%.94);m.ring(px,.026,pz,radius,.011,0x8ab9b0);}
  if(floatVisible())m.floatRange=[markerStart,m.data.length/9-markerStart];
 }else{
  const p=targetPoint();
  if(!expertMode()&&!trophy&&!me.driving&&!photoPending&&!inMenu&&!me.cycling&&!life.rodStowed&&p.valid){
   const size=Math.min(1.24,Math.max(1,range/16));
   m.ring(p.x,.036,p.z,.44*size,.064*size,0xffebb2);
   m.ring(p.x,.037,p.z,.073*size,.057*size,0xf4dd9e);
  }
 }
 expeditionScene(m,t);wildScene(m,t);partnerMesh(m,t);resetStreet();holidayScene(m,t);drawWildlife(m,t);drawCampDog(m,t);
 drawVillagers(m,t);
 townPeople(m,t);drawCycles(m,t);peopleShadows();
 if(!photoPending&&!inMenu)drawRoute(m);
 const remembered=markedReport();if(remembered&&!photoPending&&!inMenu){m.at(0,0,0);m.ring(remembered.x,.047,remembered.z,1.28,.075,0xf2bb68);}
 return m.finish();
}
function cameraView(){
 return me.room?roomCamera():eyeCamera();
}
