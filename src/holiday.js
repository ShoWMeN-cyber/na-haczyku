function villageDoors(){
 return [[0,"grocer",L("Sklep u Zosi","Zosia’s groceries")],[1,"cottage",ui("Domek pod lipą")],[4,"shop",L("Sklep wędkarski","Tackle shop")]].map(([i,id,label])=>{
  const [dx,dz]=plazaLots[i],side=dz>0?1:-1;
  return {id,label,x:v.town.x+dx-.62*side,z:v.town.z+dz-3.1*side,a:side>0?Math.PI:0};
 });
}
// Conservative horizontal culling. Water reflections do not change X/Z.
function behindEye(x,z,padding=2){
 if(inMenu||cast||!me||me.room)return false;
 return (x-me.x)*Math.sin(cam)-(z-me.z)*Math.cos(cam)<-padding;
}
function toggleDrive(){
 if(!life.owned.includes("kombi")||inMenu||book.open||me.aboard||me.room||phase!=="idle"||trophy)return;
 if(!me.driving&&(life.buzz>=1||ratio(me.x,me.z)<1.028||Math.abs(me.x)<2.8&&me.z<v.shore+2.6)){
  say(life.buzz>=1?L("Po piwie nie prowadzisz.","You cannot drive after drinking."):L("Podejdź dalej od wody.","Move farther inland."));return;
 }
 me.driving=!me.driving;me.cycling=false;me.speed=0;me.a=cam;pitch=0;
 if(!me.driving)life.summer.parked={x:me.x,z:me.z,y:me.y,a:cam,lake:life.lake};
 keys.clear();resetStick();sceneTick=-1;save();updateHUD();
}
function driveStep(dt){
 const f=sat(Number(keys.has("KeyW"))-Number(keys.has("KeyS"))+stick.y,-1,1);
 const side=sat(Number(keys.has("KeyD"))-Number(keys.has("KeyA"))+stick.x,-1,1);
 me.speed=lerp(me.speed||0,f*(f<0?4.5:12),sat(dt*(f?1.86:5)));
 me.a+=dt*side*1.52*sat(me.speed*.7,-1,1);cam=me.a;
 const d=mul(F(cam),me.speed*dt),x=me.x+d[0],z=me.z+d[2],ground=walkHeight(x,z);
 const obstacle=(X,Z,r)=>Math.hypot(X-x,Z-z)<r&&Math.hypot(X-x,Z-z)<Math.hypot(X-me.x,Z-me.z);
 const blocked=nearPeople.some(p=>obstacle(p.x,p.z,1.4))||obstacle(v.town.x+4.2,v.town.z-4.2,2.1)||ground===null||ratio(x,z)<1.028||obstacle(v.restaurant.x,v.restaurant.z-3.3,7.1)||
  [v.camp,v.home].some(p=>obstacle(p.x,p.z,3.7))||
  plazaLots.some(([dx,dz])=>obstacle(v.town.x+dx,v.town.z+dz,3.69))||
  (eng.trees||[]).some(a=>a.h>4.2&&obstacle(a.x,a.z,1.14));
 if(blocked){me.speed=0;return;}
 Object.assign(me,{x,y:ground,z});
}
function dashboard(m,coat){
 m.material=6;m.box(0,-.52,-.96,2.1,.243,.64,0x35362f);m.material=0;
 m.box(0,-.31,-1.34,1.9,.05,.53,0x925432);
 const wheel=a=>[.153*Math.cos(a),-.26+.152*Math.sin(a),-.59-.05*Math.sin(a)];
 for(let i=0;i<32;i++)m.pole(wheel(TAU*i/32),wheel(TAU*(i+1)/32),.014,.014,0x272623,8);
 m.box(0,-.295,-.59,.143,.072,.054,0x393834);
 for(const k of [-1,1]){
  m.pole([0,-.26,-.59],wheel(k<0?Math.PI:0),.019,.025,0x36332f);
  m.pole([k*.84,-.32,-1.1],[k*.64,.6,-.78],.042,.039,0x484740);
  const a=k<0?Math.PI-.29:.29;
  fishingHand(m,wheel(a),[-.27*k,.955,-.31],[k,0,0],[0,0,1],coat,false,k);
 }
 m.box(.31,-.246,-.77,.27,.078,.12,0x242521);
 for(let i=0;i<6;i++)m.box(.21+i*.034,-.228,-.703,.021,.014,.006,0xb7ae89);
 m.box(.305,-.195,-.703,.175,.012,.005,0xaa6531);
 for(let i=0;i<15;i++)m.box(.23+i*.0106,-.194,-.698,.002,.006,.003,0xe3caa5);
 m.box(.23+Math.abs(me.speed||0)*.012,-.196,-.696,.003,.015,.003,0xf8e3b1);
}
function parkedEstate(m,p){
 m.at(p.x,p.y,p.z,p.a);m.material=10;
 m.box(0,.27,0,1.66,.47,3.98,0x954a31);
 m.box(0,.74,-1.41,1.64,.13,1.16,0xab5732);
 m.box(0,.74,.46,1.56,.711,2.88,0x8f4e32);
 m.box(0,1.46,.46,1.62,.098,2.96,0xab5c37);
 m.box(0,.91,-1.0,1.42,.48,.06,0x394b50);
 for(const k of [-1,1]){
  m.box(0,.32,k*2,1.74,.117,.11,0x30312c);
  m.box(k*.55,.51,-1.998,.38,.162,.061,0xe3dbbe);
  m.box(k*.59,.54,1.99,.23,.15,.046,0x9d3023);
  for(let i=0;i<3;i++)m.box(k*.786,.895,-.485+.932*i,.036,.49,.808,0x354954);
  for(const a of [-1.21,1.26]){
   m.pole([k*.67,.303,a],[k*.876,.303,a],.304,.304,0x252526,16);
   m.pole([k*.875,.303,a],[k*.885,.303,a],.158,.158,0x99978c,14);
  }
  m.pole([k*.59,1.607,-.59],[k*.59,1.607,1.56],.024,.024,0x313431,6);
 }
 m.box(0,.536,-2.015,.66,.146,.039,0x242527);
 m.material=0;m.at(0,0,0);
}
function holidayScene(m,t){
 const p=v.town,dist=Math.hypot(p.x-me.x,p.z-me.z);
 const car=life.summer.parked;
 if(!me.driving&&car?.lake===life.lake&&Math.hypot(car.x-me.x,car.z-me.z)>2.35)parkedEstate(m,car);
 if(dist<45){
  if(!life.owned.includes("kombi"))parkedEstate(m,{x:p.x-6,y:p.y+.07,z:p.z-6.3,a:1.04});
  if(life.time>=18){
   m.at(p.x,p.y,p.z);
   m.material=22;
   for(let i=0;i<16;i++)m.oval(-4+i*.5,3.18-.40*Math.sin(Math.PI*i/16),-2.8,.042,.058,.042,i%3?0xffcc89:0xe98e56,6);
   if(weekend()){
    for(let i=0;i<7;i++)m.pole([5+.19*Math.sin(i),.18,3+.19*Math.cos(i)],[5+.14*Math.sin(i+t*2),.53+.22*Math.sin(t*5+i),3],.134,0,i%2?0xef7623:0xffcb38,5);
    m.material=0;
    for(let i=0;i<11;i++)m.oval(5+.64*Math.cos(TAU*i/11),.116,3+.64*Math.sin(TAU*i/11),.18,.16,.15,0x746a60,6);
   }
   m.material=0;
  }
 }
 if(life.time>=20&&life.time<23.5&&Math.hypot(me.x-v.camp.x,me.z-v.camp.z)<25){
  for(const [i,x,z] of [[3,1.49,-1.26],[4,2.08,-.64]]){
   const X=v.camp.x+x,Z=v.camp.z+z;
   animateWalker(m,i,{x:X,y:landY(X,Z),z:Z,a:Math.atan2(-x,z)+.16*Math.sin(t*.55+i),stride:0,gait:0,time:t},i);
  }
 }
 m.at(0,0,0);
}
function villageDetails(m,w,d,i){
 const z=-d*.51-.15;
 m.material=3;
 for(const x of [w*.28,-w*.35]){
  m.box(x,1.047,z,.93,.068,.245,0x8b6550);
  for(const k of [-1,1])m.box(x+k*.514,1.13,z+.056,.21,.76,.048,0x506355);
  m.box(x,1.09,z-.079,.68,.097,.118,0x995138);
  for(let j=0;j<7;j++){
   m.material=0;
   m.oval(x-.31+.104*j,1.201,z-.067,.076,.064,.053,0x546834,5);
   m.oval(x-.31+.104*j,1.254+.023*Math.sin(j),z-.11,.037,.036,.029,j%3?0xcc4a4b:0xf8e8bd,6);
  }
 }
 m.material=3;
 m.pole([-w*.58,2.375,-d*.61],[w*.58,2.375,-d*.61],.044,.044,0x505c58,6);
 m.pole([-w*.53,.06,-d*.61],[-w*.53,2.375,-d*.61],.044,.044,0x505c58,6);
 if(i===0||i===1||i===4)woodenSign(m,["SKLEP","DOM","","","RYBY"][i],2.65,-d*.53-.08,.058);
 m.material=3;
}
function anglersAtWork(m,x,y,z,a,coat,seat,slot,t){
 if(!seat)registerPerson(x,y,z,a);
 if(behindEye(x,z,9))return;
 const u=(t+slot*7.341)%24;
 const lift=gestureBeat(u,24,-15,.94,2.46,1.18),toss=gestureBeat(u,24,-.05,.5,.12,.65);
 const pull=lift*.72+toss*.95;
 const tip=angler(m,x,y,z,a,coat,0,.131+.052*Math.sin(t*1.8+slot)+pull,seat,true,residentFace(slot));
 const dist=lerp(2.26,seat?6:8,easeWalk((u-.38)/1.32)*(1-easeWalk((u-12.6)/3.3)));
 const float=add([x,.061+lift*(y+1),z],mul(F(a),dist));
 float[1]+=Math.sin(Math.PI*sat((u-.55)/1.24))*1.81;
 m.at(0,0,0);looseLine(m,tip,float,0x777e70,.21-.18*lift);
 if(lift>.06)swimmingFish(m,lake().fish[slot%10],float[0],float[1]-.12,float[2],a+.41*Math.sin(t*7),.33,t);
 else m.oval(...float,.032,.093,.032,0xd54726,6);
 m.at(0,0,0);
}


// In-game sound effects follow movement, distance and time of day.
const ambience={};
function soundBurst(f,end,duration,level,q=1,delay=0){
 const ctx=sound.ctx;
 if(!ctx||!sound.enabled)return;
 if(!sound.noiseBed){
  const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),v=buf.getChannelData(0);
  for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
  sound.noiseBed=buf;
 }
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime+delay;
 source.buffer=sound.noiseBed;source.loop=true;filter.type="bandpass";filter.Q.value=q;
 filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(end,now+duration);
 gain.gain.setValueAtTime(.00001,now);gain.gain.exponentialRampToValueAtTime(level,now+duration*.17);gain.gain.exponentialRampToValueAtTime(.00001,now+duration);
 source.connect(filter);filter.connect(gain);gain.connect(sound.master);source.start(now);source.stop(now+duration+.01);
}
function ambientSounds(t){
 if(!sound.enabled||!sound.ctx)return;
 if(ambience.t>t)for(const k in ambience)delete ambience[k];ambience.t=t;
 const ready=(key,wait)=>{
  if(t<(ambience[key]||0))return false;
  ambience[key]=t+wait;return true;
 };
 if(me.room){
  if(ready("china",6+Math.random()*6)){
   sound.tone(1380,1340,.17,.025);sound.tone(2210,2180,.09,.015,.05);
   soundBurst(700,300,.48,.052,1.4,.21);
  }
  return;
 }
 const w=weatherAt(),dark=life.time>19||life.time<6,shore=ratio(me.x,me.z)<1.17;
 if(ready("breeze",1.94))soundBurst(690+220*w.wind,310,4.2,.046+w.wind*.114,.56);
 if(w.rain>.01&&ready("rain",.82))soundBurst(4400,2650,2.1,w.rain*.071,.48);
 if(w.storm>.2&&lightningAt(t)>.2&&ready("thunder",9))soundBurst(127,38,4.6,.64,1.1,.81);
 if(dark&&ready("crickets",1.25+Math.random()*1.7)){
  for(let i=0;i<5;i++)sound.tone(4130,3870,.08,.019,i*.135);
  if(shore&&ready("frog",5+Math.random()*5))for(let i=0;i<3;i++)soundBurst(275,137,.32,.27,11,i*.29+.38);
 }
 if(me.aboard&&ready("splash",1.65/(1+Math.abs(boat.speed)*.29)))soundBurst(620,256,1.13,.14+.014*Math.abs(boat.speed),.77);
 if(walkCycle!==ambience.walk&&Math.abs(me.x)<1.95&&me.z>v.tip&&me.z<v.shore+3&&ready("creak",.52)){
  soundBurst(322,134,.24,.14,4);sound.tone(211,113,.165,.052,0,"triangle");
 }
 ambience.walk=walkCycle;
 if(me.driving&&ready("motor",.16))soundBurst(77+Math.abs(me.speed)*6,79+Math.abs(me.speed)*6,.45,.34,4);
 if(phase==="fight"&&cast.tension>.68&&ready("strain",.21))sound.tone(290+cast.tension*270,358,.168,.034,0,"triangle");
}


// In the square each resident leaves one of the six houses, works a shift and returns.
const villagers=[
 ["Tadek","sadownik","orchard keeper",6,15,3.8,-5.12],
 ["Zosia","sprzedawczyni","grocer",8,18,4.85,-5.12],
 ["Jurek","mechanik","mechanic",7,16,-7.42,-5.4],
 ["Marek","listonosz","postman",6,13,-4.66,1.63],
 ["Ela","wędkarka","angler",9,17,10.95,1.36],
 ["Jan","muzyk","musician",12,18,-2.81,-2.12]
];
function workRoute(i,t){
 const [name,pl,en,start,end,bx,bz]=villagers[i],h=life.time;
 const [hx,hz]=plazaLots[i],front=hz>0?-1:1,az=hz+front*2.52;
 if(h<start-.2||h>=end+.26)return null;
 const walkIn=h<start,walkOut=h>=end;
 const f=walkIn?sat((h-start+.2)/.2):walkOut?sat(1-(h-end)/.26):1;
 const travel=easeWalk(f),bob=!walkIn&&!walkOut;
 const dx=bx-hx,dz=bz-az,distance=Math.hypot(dx,dz);
 const x=lerp(hx,bx,travel),z=lerp(az,bz,travel);
 const heading=Math.atan2(dx,-dz)+(walkOut?Math.PI:0);
 const facing=i<2?Math.PI:i===2?1.38:i===4?-1.79:2.41;
 const diff=facing-heading;
 const a=heading+easeWalk((f-.91)/.09)*(Math.atan2(Math.sin(diff),Math.cos(diff))+.17*Math.sin(t*.68+i));
 return {x:v.town.x+x,z:v.town.z+z,y:v.town.y+.086,a,gait:((walkOut?1-travel:travel)*distance/(1.15*residents[i].height))%1,stride:bob?0:sat(distance*6*f*(1-f)/(walkOut?35:27)),time:t};
}
function registerPerson(x,y,z,a){
 const d=Math.hypot(x-me.x,z-me.z);
 if(d<15)nearPeople.push({x,y,z,a,d});
}
const peopleShadow=new Float32Array(16),nearPeople=[];
function peopleShadows(){
 peopleShadow.fill(999);
 nearPeople.sort((a,b)=>a.d-b.d).slice(0,4).forEach(({x,y,z,a},i)=>peopleShadow.set([x,y,z,a],i*4));
}
function chatter(t){
 if(me.room){
  if(me.room.seated)return null;
  const n=Math.floor(t/5)%4;
  return {id:innFaces[life.lake][n%2],name:localInn().guests[n%2],
   text:L(["Siadaj, jest jeszcze wolne miejsce.","Dzisiaj woda spokojniejsza niż wczoraj.","Kto jutro o świcie idzie na pomost?","Ja. Wezmę kawę dla wszystkich."][n],
    ["There’s a free chair. Join us.","The water’s calmer today.","Who’s going to the pier at dawn?","I am. I’ll bring coffee for everyone."][n])};
 }
 if(me.aboard||me.driving||phase!=="idle")return null;
 const byFire=life.time>=20&&life.time<23.5&&Math.hypot(me.x-v.camp.x,me.z-v.camp.z)<6;
 const square=Math.hypot(me.x-v.town.x,me.z-v.town.z)<8;
 if(byFire||square&&life.time>=18){
  const n=Math.floor(t/5)%4;
  return {id:residentFace(byFire?3+n%2:6+n%2),name:byFire?["Olek","Ula"][n%2]:villagers[n%2][0],
   text:byFire?L(["Witek mówił, że dziś brały przy trzcinach.","Zostawiłam ci miejsce przy ogniu.","Jutro wstaję przed świtem. Kto płynie?","Weź termos. Nad ranem będzie chłodno."][n],["Witek said they were biting by the reeds.","I saved you a spot by the fire.","I’m up before dawn. Who’s coming?","Take a flask. It gets chilly before sunrise."][n]):
    L(["Pamiętasz, jak Jan grał tu do rana?","A kto potem sprzątał cały plac?","Jeszcze jeden taniec?","Tylko do końca tej piosenki!"][n],["Remember when Jan played until morning?","And who swept the square afterwards?","One more dance?","Only until this tune ends!"][n])};
 }
 for(let i=0;i<3;i++){
  const [x,z]=polar(lake(),[1.02,2.14,-.7][i],1.031);
  if(Math.hypot(me.x-x,me.z-z)<4.8){
   const bite=(t+(19+i)*7.341)%24;
   return {id:residentFace(19+i),name:["Jola","Marcin","Andrzej"][i],text:bite>14&&bite<19?L("Jest! Podaj podbierak!","Got one! Pass the net!"):L("Za chwilę zarzucę jeszcze raz.","I’ll cast again in a minute.")};
  }
 }
 return null;
}
function outdoorVoice(t){
 const c=chatter(t);if(!c||t%5>3.32)return [-1,0,0,0];
 return [c.id,.44+.34*Math.sin(16*t)+.18*Math.sin(t*23),.28+.19*Math.sin(t*13),1];
}

