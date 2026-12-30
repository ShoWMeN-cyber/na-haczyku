const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
assert.equal(/switchView|"KeyV"|na-haczyku-view|zza pleców|third person|data-do="view"|aria-keyshortcuts="V"/i.test(html),false);
assert.match(html,/id="shutter" data-do="photo"/);
const js=html.split("<script>")[1].split("</script>")[0].replace(/boot\(\);\s*$/,"");
const elements=new Map(),noop=()=>{};
const fake2d=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function element(id){
 if(!elements.has(id))elements.set(id,{id,style:{},value:"",dataset:{},firstElementChild:{},classList:{add:noop,remove:noop,toggle:noop},querySelector:()=>({}),querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,focus:noop,getContext:()=>fake2d,showModal(){this.open=true;},close(){this.open=false;}});
 return elements.get(id);
}
const data=new Map();
const context=vm.createContext({console,assert,Math:Object.create(Math),document:{getElementById:element,addEventListener:noop,querySelectorAll:()=>[]},window:{addEventListener:noop},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},setTimeout:()=>1,clearTimeout:noop});
context.Math.random=()=>.12;
data.set("na-haczyku-view","third");
vm.runInContext(js,context);
vm.runInContext(`
eng={rebuild(){}};
setupLake(0);assert.equal(findPlace(),"pier");
function hookAndReel(){
 act();assert.equal(phase,"throw");
 for(let f=0;f<850&&phase!=="bite";f++)fishing(.016);
 assert.equal(phase,"bite");act();assert.equal(phase,"fight");
 for(let f=0;f<2300&&phase==="fight";f++){
  if(cast.tension>.73)held=false;if(cast.tension<.39)held=true;
  fishing(.016);
 }
 assert.equal(where,"catch");closeBook();
}
for(let i=0;i<3;i++)hookAndReel();
assert.equal(life.fish.length,3);assert.equal(life.counts.pierwsza,3);assert.ok(life.energy<100);assert.ok(strength()>1);
for(let i=0;i<5;i++)hookAndReel();
goPlace("home");assert.equal(findPlace(),"home");openBook("quests");handle("reward|pierwsza");let after=life.cash;handle("reward|pierwsza");assert.equal(life.cash,after);
goPlace("restaurant");assert.equal(findPlace(),"restaurant");handle("atBar");handle("sellAll");assert.equal(life.fish.length,0);
goPlace("home");openBook("shop");handle("stock|wiosla");assert.equal(life.gear.boat,"wiosla");
goPlace("pier");interact();assert.ok(me.aboard);keys.add("KeyW");let z=me.z;
for(let f=0;f<60;f++)move(.016);keys.clear();assert.ok(me.z<z-1);assert.ok(docked());interact();assert.ok(!me.aboard);
goPlace("restaurant");handle("atBar");handle("buyFood|tin");assert.equal(life.food.tin,1);goPlace("camp");assert.equal(findPlace(),"camp");let hour=life.time;handle("heat");assert.equal(life.food.tin,0);assert.equal(life.food.stew,1);assert.ok(life.time>hour);
openBook("bag");handle("eat|stew");assert.equal(life.food.stew,0);assert.equal(life.energy,100);
goPlace("camp");openBook("sleep");handle("sleep|22");assert.equal(life.time,22);assert.deepEqual(Array.from(eligibleFish(.5,false)),["leszcz"]);
setupLake(2);assert.ok(!eligibleFish(.8,false).includes("sum"));assert.ok(eligibleFish(.8,true).includes("sum"));assert.ok(!eligibleFish(.3,true).includes("sum"));
goPlace("camp");openBook("sleep");handle("sleep|5");assert.equal(life.day,2);assert.equal(life.time,5);assert.ok(!eligibleFish(.9,true).includes("sum"));
for(let i=0;i<3;i++){
 setupLake(i);for(const k of ["restaurant","home","camp"]){goPlace(k);assert.equal(findPlace(),k,"place "+k+" lake "+i);closeBook();}
 let geometry=buildLand();assert.ok(geometry.land.data.length>200000);assert.ok(geometry.land.data.every(Number.isFinite));
 for(let t=0;t<650;t+=2){assert.ok(traffic(t).every(p=>lakeWater(p.x,p.z,1.7)),"boat passage lake "+i+" time "+t);}
}
life.cash=500;goPlace("home");openBook("shop");handle("stock|grill");handle("stock|ruda");assert.equal(life.gear.coat,"ruda");
goPlace("restaurant");handle("atBar");handle("buyFish|okon");goPlace("camp");handle("cook|0");assert.equal(life.food.grilled,1);assert.equal(life.counts.oboz,1);assert.equal(life.fish.length,0);
save();let restored=loadLife();assert.equal(restored.cash,life.cash);assert.ok(restored.owned.includes("grill"));assert.equal(restored.food.grilled,1);
console.log("PASS: casting, hooking, reeling, three catches, energy, strength, nonrepeatable mission reward, sale, boat purchase, rowing, docking, canned meal, campfire, eating, sleep, time-dependent species, deep-water catfish, nine destinations, traffic, finite 3D meshes, restaurant purchase, grilling, clothing, save/load.");
assert.ok(life.log.unlocked.first&&life.log.unlocked.owner&&life.log.unlocked.camp&&life.log.unlocked.explore);
goPlace("pier");interact();assert.ok(me.aboard);
cam=.4;range=11;boat.x=me.x=5;save(slotKey(1));const original=readLife(slotKey(1));
life.cash+=350;life.time=18;save(slotKey(2));restoreAdventure(original);
assert.equal(life.cash,original.cash);assert.equal(me.aboard,true);assert.equal(me.x,5);assert.equal(cam,.4);assert.equal(range,11);assert.equal(boat.x,5);
assert.equal(readLife(slotKey(2)).cash,original.cash+350);
saveAction("store","1");assert.equal(where,"overwrite");assert.equal(readLife(slotKey(1)).cash,original.cash);closeBook();
restoreAdventure(newLife());assert.equal(life.cash,25);assert.ok(!me.aboard);assert.equal(Object.keys(life.log.unlocked).length,0);
assert.equal(readLife(slotKey(1)).cash,original.cash);
act();assert.equal(phase,"throw");save(slotKey(3));resetCast();restoreAdventure(readLife(slotKey(3)));assert.equal(phase,"throw");resetCast();
life.time=22;cast={fish:{id:"sum",mass:6,value:200}};landCatch();assert.ok(life.log.unlocked.heavy&&life.log.unlocked.moon);
for(const id of Object.keys(fish)){cast={fish:{id,mass:1,value:27}};landCatch();}
assert.ok(life.log.unlocked.atlas);closeBook();
for(let i=0;i<3;i++){
 setupLake(i);let f=buildForest(v);assert.ok(f.trees.length>[500,70,300][i]&&f.trees.length<[850,220,700][i]&&f.mesh.data.every(Number.isFinite));
 for(let j=0;j<6;j++){let p=pedestrianRoute(j,0),q=pedestrianRoute(j,8);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.1);}
 let scene=makeScene(7);assert.ok(scene.data.every(Number.isFinite));
}
console.log("PASS: separate manual slots, resume in a boat and during a cast, new game, overwrite confirmation, achievement triggers, all visitor routes, forest and animated mesh integrity.");
const allSpecies=new Set();assert.ok(life.log.unlocked.fullAtlas);
for(let i=0;i<3;i++){
 setupLake(i);
 let available=new Set(),weatherNames=new Set();
 for(let h=0;h<24;h+=.125){life.time=h;eligibleFish(.85,true).forEach(id=>available.add(id));let w=weatherAt();weatherNames.add(w.name);assert.ok([w.rain,w.haze,w.wind,w.cloud].every(n=>n>=0&&n<=1));}
 assert.equal(available.size,10);available.forEach(id=>allSpecies.add(id));assert.equal(weatherNames.size,6);
 const inn=v.restaurant;
 for(const dx of [-5.2,0,5.2])for(const dz of [-9.2,-4,2.9])assert.ok(ratio(inn.x+dx,inn.z+dz)>1.15);
 for(const seat of diningSeats){assert.ok(Math.abs(inn.y-landY(inn.x+seat.x,inn.z+seat.z)-.38)<1e-6);assert.equal(walkHeight(inn.x+seat.x,inn.z+seat.z),null);}
 goPlace("restaurant");assert.equal(findPlace(),"restaurant");assert.ok(makeScene(30).data.every(Number.isFinite));closeBook();
}
assert.equal(allSpecies.size,30);
setupLake(1);assert.ok(!lakeWater(reedIslands[0].x,reedIslands[0].z));
life.gear.boat="wiosla";let legacy={me:{x:-22,y:.21,z:6,a:0,aboard:true},boat:{x:-22,z:6,a:0},cam:0};
setupLake(1,legacy);assert.ok(me.aboard&&lakeWater(me.x,me.z,1));goPlace("pier");interact();assert.ok(!me.aboard);
life.cash=25;life.energy=70;life.buzz=0;goPlace("restaurant");handle("atBar");handle("drink|jasne");assert.equal(life.cash,16);assert.equal(life.buzz,19);handle("drink|porter");assert.equal(life.cash,2);assert.equal(life.buzz,51);
handle("drink|jasne");assert.equal(life.buzz,51);assert.equal(readLife(saveID).buzz,51);passTime(1);assert.equal(life.buzz,38);
life.cash=30;handle("special");assert.equal(life.cash,13);assert.equal(life.energy,100);
goPlace("camp");openBook("sleep");life.time=20;handle("sleep|5");assert.equal(life.buzz,0);
const old=JSON.parse(localStorage.getItem(saveID));delete old.buzz;localStorage.setItem("old",JSON.stringify(old));assert.equal(readLife("old").buzz,0);
console.log("PASS: 30 accessible local fish, all weather regimes, boat routes between islands, migrated boat saves, terrace foundations and seats, dining scene, regional meal, both beers, purchase limits, intoxication, saving and sleep.");
restoreAdventure(newLife());assert.deepEqual(lakeAccess(),[0]);life.cash=5000;handle("lake|1");assert.equal(life.lake,0);
life.cash=449;life.paid=["pierwsza","kosz"];assert.ok(!lakeAccess().includes(1));life.cash=450;save();assert.ok(lakeAccess().includes(1));
life.cash=0;assert.ok(lakeAccess().includes(1));life.paid.push("oboz","trzciny");life.cash=1199;assert.ok(!lakeAccess().includes(2));
life.cash=1200;handle("lake|2");assert.equal(life.cash,1200);assert.equal(life.lake,2);assert.ok(readLife(saveID).openLakes.includes(2));
function walkTo(point,viaStick=false){
 keys.clear();stick.y=viaStick?1:0;if(!viaStick)keys.add("KeyW");
 for(let steps=0;steps<1400;steps++){
  if(me.room)break;let dx=point.x-me.x,dz=point.z-me.z;
  if(Math.hypot(dx,dz)<.09)break;cam=Math.atan2(dx,-dz);move(.016);
 }
 keys.clear();stick.y=0;
 assert.ok(me.room||Math.hypot(point.x-me.x,point.z-me.z)<.16,"blocked on lake "+life.lake+" at "+JSON.stringify(point)+" from "+JSON.stringify(me));
}
for(let i=0;i<3;i++){
 for(const place of ["home","town","restaurant"]){
  setupLake(i);handle("route|"+place);for(const p of footRoute(place))walkTo(p,i===1);
  if(place==="restaurant"){walkTo({x:v.restaurant.x,z:v.restaurant.z-2.36});assert.ok(me.room);}
  else assert.equal(findPlace(),place);
 }
 assert.ok(buildInnRoom().data.every(Number.isFinite));interact();assert.equal(me.room.seated,true);
 handle("speaker|1");handle("ask|spot");handle("pinFish");assert.equal(markedReport().id,dailyReport(1).id);assert.ok(me.room.seated);
 save(slotKey(3));restoreAdventure(readLife(slotKey(3)));assert.ok(me.room.seated);handle("stand");assert.ok(!me.room.seated);
 handle("atBar");assert.equal(where,"restaurant");closeBook();handle("exitInn");assert.ok(!me.room&&walkHeight(me.x,me.z)!==null);
 for(let day=1;day<=3;day++)for(const t of [2,7,13,19])for(const person of [0,1]){let r=dailyReport(person,t,day);assert.ok(lakeWater(r.x,r.z,1));assert.ok(eligibleFish(1-ratio(r.x,r.z),r.afloat,t).includes(r.id));}
 for(const t of [2,7,14,19]){life.time=t;goPlace("town");let m=new Geometry();townPeople(m,23);assert.ok(m.data.length>0&&m.data.every(Number.isFinite));}
}
life.cash=240;goPlace("home");handle("bikes");handle("stock|skladak");assert.equal(life.cash,0);assert.ok(life.owned.includes("skladak"));
goPlace("pier");cam=Math.PI;const z0=me.z;keys.add("KeyW");move(.1);keys.clear();let walk=me.z-z0;
toggleCycle();assert.ok(me.cycling);keys.add("KeyW");move(.1);keys.clear();assert.ok(me.z-z0-walk>walk*1.7);
act();assert.equal(phase,"idle");save(slotKey(3));restoreAdventure(readLife(slotKey(3)));assert.ok(me.cycling);
assert.ok(makeScene(18).data.every(Number.isFinite));toggleCycle();assert.ok(!me.cycling);
for(const [id,f] of Object.entries(fish)){
 assert.ok(fishRanks[id]>=1&&fishRanks[id]<=5);assert.ok(fishValue(id,f[2])<Math.round(12+f[3]*f[2]));
 assert.ok(stock[f[5]]);const c={fish:{id,mass:f[2]},fightAge:1};assert.ok(fightProfile(c).high>fightProfile(c).low);
}
assert.ok(fightProfile({fish:{id:"sum",mass:9}}).window<fightProfile({fish:{id:"ploc",mass:.4}}).window);
const fightDuration={};
for(const [id,info] of Object.entries(fish)){
 resetCast();closeBook();phase="fight";life.energy=100;life.xp=6;
 cast={x:me.x+7,z:me.z-4,age:1,bite:0,fish:{id,mass:info[2],value:fishValue(id,info[2])},tension:.52,progress:0,risk:0,fightAge:0};
 let frames=0;for(;phase==="fight"&&frames<4500;frames++){
  const f=fightProfile(cast);if(cast.tension>f.high-.025)held=false;if(cast.tension<f.low+.029)held=true;fishing(.016);
 }
 assert.equal(where,"catch","catchable "+id);fightDuration[id]=frames*.016;
}
assert.ok(fightDuration.sum>fightDuration.ploc*1.6);closeBook();
console.log("PASS: physical route from every pier to house, square and inn, walking through doors, seated conversations, marked tips in legal water, dawn/noon/evening/night settlement activity, cash and mission locks, mounted/indoor saves, cycling speed and species-specific fight profiles.");
for(let region=0;region<3;region++){
 setupLake(region);
 const ids=[0,...innFaces[region],...Array.from({length:24},(_,i)=>residentFace(i))];
 assert.equal(new Set(ids).size,27);
 assert.ok(ids.every(id=>id>=0&&id<30));
 for(let id=0;id<6;id++){
  let last=pedestrianRoute(id,0);
  for(let f=1;f<=3000;f++){
   const p=pedestrianRoute(id,f/30);
   assert.ok(Math.hypot(last.x-p.x,last.z-p.z)<.06);
   assert.ok(Number.isFinite(p.a)&&Number.isFinite(p.stride));
   last=p;
  }
  const poses=[0,.12,.43,.75].map(t=>pedestrianModel(residents[id],t,false,false,id));
  assert.ok(poses.every(model=>model.data.length===poses[0].data.length&&model.data.every(Number.isFinite)));
 }
 for(let hour of [8,19]){
  life.time=hour;const scene=new Geometry();me.x=v.town.x;me.z=v.town.z;townPeople(scene,5.17);assert.ok(scene.data.every(Number.isFinite));
 }
}
assert.equal(new Set(innFaces.flat()).size,6);
assert.equal(new Set([0,...innFaces.flat(),...Array.from({length:72},(_,i)=>residentFace(i%24,Math.floor(i/24)))]).size,30);
console.log("PASS: 30 identities, no face duplicates within each lake, 6 distinct inn companions, walking, transitions and dancing.");
{
 restoreAdventure(newLife());resumeGame();goPlace("pier");cv.clientWidth=390;cv.clientHeight=844;
 const primary=()=>onPrimaryDown({button:0});
 for(const method of ["float","bottom","spin"]){
  life.summer.method=method;primary();assert.equal(phase,"throw");
  cast.snag=false;cast.fish=spawnCatch("ploc");cast.bite=1.5;
  for(let i=0;i<32;i++)fishing(.02);
  assert.equal(phase,"wait");assert.equal(!$("floatView").hidden,method==="float");
  if(method==="float"){
   const mesh=makeScene(.71);
   assert.ok(mesh.floatRange[0]>0&&mesh.floatRange[1]>100&&mesh.floatRange[0]+mesh.floatRange[1]<=mesh.data.length/9);
   const before=zoomFloat;toggleFloatZoom();assert.notEqual(before,zoomFloat);
   openBook("guide");assert.ok($("floatView").hidden);closeBook();assert.ok(!$("floatView").hidden);
  }
  if(method==="spin"){assert.ok(held);advanceCrank(.1);release();const start=cast.age;fishing(.04);assert.equal(cast.age,start);primary();}
  for(let i=0;i<60&&phase==="wait";i++)fishing(.02);
  assert.equal(phase,"bite");assert.ok(!held);assert.equal(!$("floatView").hidden,method==="float");
  const angle=crankRotation;advanceCrank(.035);assert.equal(angle,crankRotation);primary();
  assert.ok(held&&$("floatView").hidden);advanceCrank(.035);assert.notEqual(angle,crankRotation);
  release();assert.ok(!held);resetCast();
 }
 life.owned.push("net");life.summer.method="bottom";primary();cast.snag=false;
 cast.fish=spawnCatch("ploc");phase="fight";cast.progress=.84;updateHUD();
 assert.ok(!cast.netted&&!$("specialAction").hidden);handle("net");fishing(.1);handle("net");
 assert.equal(cast.netAge,.1);assert.ok($("cast").hidden&&!held);resetCast();
 for(let i=0;i<3;i++){
  setupLake(i);goPlace("camp");assert.equal(findPlace(),"camp");closeBook();
  const p=houndSite();assert.ok(walkHeight(p.x,p.z)!==null);
  for(const time of [0,.45,2.4]){const mesh=new Geometry();drawCampDog(mesh,time);assert.ok(mesh.data.length>10000&&mesh.data.every(Number.isFinite));}
 }
 const pose=(pressure,lift)=>{const mesh=new Geometry();fishingHand(mesh,[0,0,0],[0,0,-1],[1,0,0],[0,1,0],0x526132,false,0,pressure,lift);return mesh.data;};
 // The release bends the finger without extending its bones or entering the cork.
 for(const load of [0,.5,1]){
  let size;
  for(let f=0;f<=10;f++){
   const {curve}=rodFinger(0,.017,load,f/10);
   let length=0;
   for(let j=1;j<=72;j++){
    const p=curve(j/72);
    assert.ok(Math.hypot(p[0],p[1])>.024);
    length+=Math.hypot(...sub(p,curve((j-1)/72)));
   }
   if(!f)size=length;
   assert.ok(Math.abs(size-length)<.001);
  }
 }
 for(const id of ["okon","wegorz","szczupak","karp"]){
  const model=new Geometry();showFish(model,{id,mass:id==="karp"?12:.82},0x526132,.46,1.27);
  assert.ok(model.data.every(Number.isFinite));
 }
 for(const step of [0,.24,.68,.999,1]){
  const m=new Geometry();
  reelHand(m,[.117,-.201,-.62],0x526132,step*TAU,.82,step);
  assert.ok(m.data.every(Number.isFinite));
  assert.equal(m.material,0);
 }
 console.log("PASS: fixed length rod release, cork clearance, grip approach and four trophy shapes.");
 const relaxed=pose(0,0),gripped=pose(1,0),thrown=pose(.2,1);
 assert.ok(thrown.every(Number.isFinite)&&gripped.every(Number.isFinite));
 assert.ok(relaxed.some((x,i)=>i%9<3&&Math.abs(x-gripped[i])>.003));
 assert.ok(relaxed.some((x,i)=>i%9<3&&Math.abs(x-thrown[i])>.017));
 console.log("PASS: live float scope, zoom, bite, line retrieval, holding and releasing through a strike, net lock, finger flexion and hound on every lake.");
}
{
 restoreAdventure(newLife());resumeGame();goPlace("town");closeBook();
 const vendor=streetCar();
 for(const angle of [0,.24,1.04,Math.PI,4.27]){
  const car={...vendor,a:angle};
  for(const k of [-1,1]){
   assert.ok(carGap(carPoint(car,k*.6,1.9),car)<0);
   assert.ok(carGap(carPoint(car,k*1.52,0),car)>.5);
   Object.assign(me,carPoint(vendor,k*1.36,0));
   let goal=carPoint(vendor,k*1.05,0);
   assert.ok(blockedStep(goal.x,goal.z));
   me.cycling=true;assert.ok(blockedStep(goal.x,goal.z));me.cycling=false;
  }
 }
 Object.assign(me,carPoint(vendor,-1.45,0));
 life.owned.push("kombi");life.summer.parked={...vendor,lake:life.lake};
 toggleDrive();assert.ok(me.driving);assert.equal(streetCar(),null);
 toggleDrive();assert.ok(!me.driving);assert.ok(carGap(me,streetCar())>=.3);
 save();restoreAdventure(readLife(saveID));assert.ok(carGap(me,streetCar())>=.3);
 const mesh=new Geometry();parkedEstate(mesh,streetCar());assert.ok(mesh.data.every(Number.isFinite));
 for(let k=1;k<=940;k++)assert.ok(pedalPhase(k*.025,20)>=pedalPhase((k-1)*.025,20));
 for(let i=0;i<3;i++){
  setupLake(i);life.time=11;
  for(let n=0;n<380;n++){
   const t=n*.09;
   streetBodies.length=0;
   const walkers=residents.map((r,j)=>clearRoute(pedestrianRoute(j,t),"walk"+j,t));
   const a=walkers[2];
   if(n%128===0){Object.assign(me,{x:a.x+2,z:a.z+2});const h=new Geometry();walkHound(h,a,t);assert.ok(h.data.every(Number.isFinite));}
   for(let j=1;j<walkers.length;j++)for(let k=0;k<j;k++)
    assert.ok(Math.hypot(walkers[j].x-walkers[k].x,walkers[j].z-walkers[k].z)>.695);
  }
  goPlace("town");closeBook();avoidance.clear();
  for(let n=0;n<100;n++){
   const t=n/25;
   streetBodies.length=0;
   const pass=k=>clearRoute({x:v.town.x+2,z:v.town.z+k*(2-t),y:v.town.y,a:k>0?0:Math.PI},"meeting"+k,t);
   const p=pass(1),q=pass(-1);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.7);
   assert.ok(blockedStep(p.x,p.z));
  }
 }
 console.log("PASS: car clearance, safe exit and reload, walking dog, pedestrian separation, both cycling directions on all lakes.");
}
{
 restoreAdventure(newLife());resumeGame();goPlace("town");
 const dry=outsideActivity(12,{rain:0,storm:0}),wet=outsideActivity(12,{rain:.8,storm:0}),late=outsideActivity(23,{rain:0,storm:0});
 for(const type of ["walk","cycle","bank","terrace","boats","square"]){
  assert.ok(dry[type]>wet[type]&&dry[type]>late[type],type);
 }
 assert.equal(stock.kombi[2],2500);
 openBook("town");life.cash=2499;handle("buyEstate");assert.ok(!life.owned.includes("kombi"));
 life.cash=2500;handle("buyEstate");assert.ok(life.owned.includes("kombi"));assert.equal(life.cash,0);closeBook();
 for(let i=0;i<3;i++){
  setupLake(i);life.time=7.35;
  const docks=reedDocks();assert.equal(docks.length,i===0?4:6);
  for(const p of docks){
   let last=null;
   for(let d=p.start-.03;d<=p.end;d+=.09){
    const q=p.at(d),y=walkHeight(q.x,q.z);
    assert.ok(y!==null&&Number.isFinite(y),"bank "+i+" / "+p.i);
    if(last!==null)assert.ok(Math.abs(y-last)<.26);last=y;
   }
   openBook("map");handle("go|"+p.id);
   assert.ok(!book.open);assert.ok(reedHit(me.x,me.z));assert.ok(!fishingWater(me.x,me.z,.1));
   for(const metres of [5,14,18,20]){
    range=metres;assert.ok(targetPoint().valid,"dock cast "+i+" / "+p.i+" at "+metres);
   }
   act();assert.equal(phase,"throw");resetCast();
   cam+=Math.PI;assert.ok(!targetPoint().valid);
  }
  const planks=new Geometry();makeReedDocks(planks);assert.ok(planks.data.every(Number.isFinite));
 }
 console.log("PASS: day, rain and night attendance, 2500 zl car, all 16 jetties, shore access and 64 cast paths.");
}
`,context);
vm.runInContext(`
restoreAdventure(newLife());goPlace("pier");
assert.equal(language,"pl");const before=JSON.stringify(life);setLanguage("en");assert.equal(JSON.stringify(life),before);
assert.equal(savedLanguage(),"en");assert.equal(ui("Zarzuć wędkę"),"Cast your line");
for(const species of Object.values(fish))assert.notEqual(ui(species[0]),species[0]);
assert.equal(uiMarkup('<button data-do="equip|robak">Załóż</button>'),'<button data-do="equip|robak">Equip</button>');
openBook("map");assert.ok($("content").innerHTML.includes("Farm track"));closeBook();handle("rod");
assert.equal(life.rodStowed,true);assert.equal($("cast").hidden,true);act();assert.equal(phase,"idle");
save(slotKey(1));restoreAdventure(readLife(slotKey(1)));assert.ok(life.rodStowed);handle("rod");act();assert.equal(phase,"throw");
handle("rod");assert.equal(phase,"idle");assert.ok(life.rodStowed);handle("rod");act();
for(let i=0;i<650&&phase!=="bite";i++)fishing(.016);
assert.equal(phase,"bite");toggleRod();assert.equal(phase,"bite");assert.equal(life.rodStowed,false);
act();assert.equal(phase,"fight");toggleRod();assert.equal(phase,"fight");resetCast();
for(let i=0;i<3;i++){
 setupLake(i);const detail=countryside();
 assert.ok(Math.hypot(detail.trail[0].x-detail.trail.at(-1).x,detail.trail[0].z-detail.trail.at(-1).z)<1e-8);
 for(const path of [detail.trail,detail.lane])for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j];for(let u=0;u<=1;u+=.05){let x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);assert.notEqual(walkHeight(x,z),null,"blocked trail at lake "+i+" "+x+","+z);}
 }
 assert.ok(detail.trees.length>500&&detail.props.length>10);goPlace("restaurant");interact();handle("ask|spot");assert.ok($("tableTalk").innerHTML.includes("Where are they biting?"));
 handle("ask|later");assert.ok($("tableTalk").innerHTML.includes("Try again at"));
}
setLanguage("pl");assert.equal(savedLanguage(),"pl");assert.ok($("tableTalk").innerHTML.includes("Gdzie biorą?"));
console.log("PASS: languages, save compatibility, English directions and table talk, stowing and retrieving the rod, protected fish fights, continuous walkable trails on all lakes.");
`,context);
vm.runInContext(`
restoreAdventure(newLife());cv.clientWidth=1280;cv.clientHeight=720;
function checkView(){
 const camera=cameraView(),[x,y,z]=camera.eye;
 assert.ok([...camera.eye,...camera.target,camera.fov].every(Number.isFinite));
 const here=me.room?.seated?tableChairs[2]:(me.room||me);
 assert.ok(Math.hypot(x-here.x,z-here.z)<.13);
 const height=me.room?(me.room.seated?1.31:1.58):me.aboard?1.43:me.y+(me.cycling?1.51:1.68);
 assert.ok(Math.abs(y-height)<.05);
 const mesh=makeScene(1.7);
 assert.ok(mesh.data.every(Number.isFinite));
 if(me.room)assert.equal(mesh.ranges.length,2);
 if(cast&&cast.age>.55){
  const u=reelFraction(),p=[lerp(cast.x,me.x,u),.12,lerp(cast.z,me.z,u)];
  assert.ok(dot(norm(sub(camera.target,camera.eye)),norm(sub(p,camera.eye)))>.999);
 }
}
for(const size of [[1280,720],[390,844],[844,390]]){
 [cv.clientWidth,cv.clientHeight]=size;
 for(let i=0;i<3;i++){
  setupLake(i);checkView();
  assert.ok(Math.abs(eyeCamera().eye[1]-me.y-1.68)<.04);
  act();assert.equal(phase,"throw");
  for(const step of ["throw","wait","bite","fight"]){
   phase=step;cast.age=.37;cast.progress=.46;const original=JSON.stringify(cast);
   checkView();assert.equal(JSON.stringify(cast),original);assert.equal(phase,step);
   if(step==="fight"){
    cast.age=4;cast.progress=.99;checkView();
    const buzz=life.buzz;life.buzz=100;elapsed=1.38;checkView();life.buzz=buzz;
   }
   if(step==="wait"){showMenu();assert.ok(makeScene(1).data.every(Number.isFinite));resumeGame();checkView();}
  }
  resetCast();life.gear.boat="wiosla";interact();assert.ok(me.aboard);checkView();interact();
  me.cycling=true;checkView();me.cycling=false;
  enterInn();checkView();setRoomSeat(true);checkView();exitInn();
 }
}
assert.equal(localStorage.getItem("na-haczyku-view"),"third");
takePhoto();assert.ok(photoPending);checkView();photoPending=false;
console.log("PASS: first-person only, legacy camera preference ignored, rod and reel during casts and fights, boats, bikes, inn seats and photo framing at three screen sizes on all lakes.");
`,context);


vm.runInContext(`
restoreAdventure(newLife());
for(let i=0;i<3;i++){
 setupLake(i);range=14;cam=0;
 const spot=targetPoint();assert.ok(spot.valid&&spot.landing>0);
 for(let n=0;n<40;n++){
  const u=n/40*spot.landing;
  assert.ok(fishingWater(lerp(spot.x,me.x,u),lerp(spot.z,me.z,u),.10));
 }
 cam=Math.PI;act();assert.equal(phase,"idle");updateHUD();assert.ok($("cast").disabled);
 cam=0;act();assert.equal(phase,"throw");save();const snapshot=JSON.parse(JSON.stringify(life.position));resetCast();
 snapshot.cast.z=v.shore+5;setupLake(i,snapshot,false);assert.equal(phase,"idle");assert.equal(cast,null);
 me.x=0;me.z=v.shore+5;cam=0;assert.ok(lakeWater(0,me.z-14));
 assert.ok(!targetPoint().valid);act();assert.equal(phase,"idle");
 const [sx,sz]=polar(lake(),0,1.012);me.x=sx;me.z=sz;cam=-Math.PI*.5;
 assert.ok(targetPoint().valid,"shore launch "+i);
 cam=Math.PI*.5;assert.ok(!targetPoint().valid);
 setupLake(i);enterInn();setRoomSeat(true);
 for(const lang of ["pl","en"]){
  setLanguage(lang);
  for(let speaker=0;speaker<2;speaker++){
   handle("speaker|"+speaker);handle("ask|spot");assert.equal(speechLine.id,innFaces[i][speaker]);
   const line=speechLine;
   assert.ok(line.text===replyText()&&line.keys.length>12);
   assert.ok(line.keys.some(([u])=>talkPose(line.start+u)[1]>.55));
   assert.equal(talkPose(line.end+1)[1],0);
   assert.equal(talkPose(line.start+.25)[0],line.id);
   assert.ok(innVisitors(line.start+.8).data.every(Number.isFinite));
  }
 }
 exitInn();assert.equal(speechLine,null);
}
setupLake(1);me.aboard=true;me.x=6;me.z=-9;
assert.ok(fishingWater(6,-21,.6));assert.equal(castPath(6,-21),null);
setupLake(2);me.aboard=true;me.x=0;me.z=-.77*lake().rz+9;assert.equal(castPath(0,me.z-12),null);
setupLake(0);const yaw=cam;
const mouse={target:cv,movementX:80,movementY:8,buttons:0};
mouseLook({...mouse,altKey:true});assert.equal(cam,yaw);
mouseLook(mouse);assert.ok(cam>yaw);
openBook("guide");const fixed=cam;mouseLook(mouse);assert.equal(cam,fixed);closeBook();
const outfit=pedestrianModel(residents[0],0,false,false,0);
const snap=pedestrianModel(residents[0],0,true,false,0);
assert.equal(outfit.data.length,snap.data.length);
assert.ok(outfit.data.some((v,i)=>i%9===6&&Math.floor(v/2)===16));
const pants=new Geometry();
for(const k of [-1,1])trousers(pants,[k*.098,.89,0],[k*.114,.43,.10],[k*.10,.11,.21],0x777777,.01);
const half=pants.data.length/2;
for(const i of [0,6,7,8,9,10,11]){
 for(let j=0;j<2;j++){
  const a=(j*12+i)*6*9;
  assert.deepEqual(pants.data.slice(a,a+3),pants.data.slice(half+a,half+a+3));
 }
}
for(let id=0;id<30;id++){
 const head=new Geometry();head.faceId=id;
 personHead(head,0,id%6,0,false);
 let hairVertices=0;
 for(let j=0;j<head.data.length;j+=9){
  const u=head.data[j+6]-26,v=head.data[j+7];
  if(u>=0&&u<2){
   assert.ok(u>.5&&u<1&&v>0&&v<.25);
   hairVertices++;
  }
 }
 assert.ok(hairVertices>1000&&head.data.every(Number.isFinite));
}
// Every hand pose must use matching ring counts, including the camera hand.
assert.equal(complexions.length,landmarks.length);
for(const k of [-1,1])for(const flat of [false,true]){
 let count;
 for(const grip of [false,true]){
  const hand=new Geometry();
  relaxedHand(hand,[0,0,0],k,complexions[6],grip,flat?[0,0,-1]:[0,-1,0],flat,.16);
  assert.ok(hand.data.every(Number.isFinite));
  if(count)assert.equal(count,hand.data.length);
  count=hand.data.length;
  for(let i=0;i<hand.data.length;i+=9){
   assert.ok(Math.hypot(hand.data[i],hand.data[i+1],hand.data[i+2])<.20);
   assert.equal(Math.floor(hand.data[i+6]/2),5);
  }
 }
}
for(const bike of [-1,0,1]){
 const hand=new Geometry();
 fishingHand(hand,[0,0,0],[0,0,-1],[1,0,0],[0,1,0],0x515331,false,bike);
 assert.ok(hand.data.every(Number.isFinite));
}
for(let i=0;i<12;i++){
 const hand=new Geometry(),a=TAU*i/12;
 reelHand(hand,[.073,-.23+.049*Math.cos(a),-.614+.049*Math.sin(a)],0x515331,a);
 assert.ok(hand.data.every(Number.isFinite));
}
for(const scale of [.925,1]){
 for(const pressure of [.57,.72,1]){
  for(let i=0;i<3;i++){
   const outer=cupFinger(i,.02,scale,pressure),inner=cupFinger(i,.78,scale,pressure);
   assert.ok(outer.x>.084&&inner.x>.044+inner.r&&inner.x<.074);
   assert.ok(outer.z<.02&&inner.z<.018);
  }
 }
}
for(let id=0;id<30;id++){
 const plan=hairPlan(id,false,false);
 assert.ok(Math.abs(plan.line(0)-plan.line(TAU))<1e-5);
 assert.ok(plan.line(0)>.045&&plan.line(Math.PI)<-.05);
}
console.log("PASS: handle clearance, both hand sizes, twelve crank angles, continuous hairlines.");
console.log("PASS: skin palettes, relaxed and gripping fingers, camera pose interpolation, rod and handlebar grips.");
const resting=pedestrianModel(residents[0],0,false,false,0,0);
assert.equal(resting.data.length,snap.data.length);
footContacts([{p:{x:1,y:.72,z:1,a:0,gait:.25,stride:0},size:1,distance:1}]);
assert.ok(stepsNearEye[0]<1&&stepsNearEye[4]>1&&stepsNearEye[3]===1&&stepsNearEye[7]===1);
assert.equal(landmarks.length,30);
for(const [x,gap,eye,nose,lip] of landmarks){
 assert.ok(x-gap/2>0&&x+gap/2<1&&eye>0&&eye<nose&&nose<lip&&lip<1);
}
for(const k of [-1,1]){
 let last;
 for(let f=0;f<=160;f++){
  const phase=f/160,foot=stepFoot(phase,1,k);
  const hip=[k*.094,.913-.021*Math.cos(phase*TAU*2-.45),0];
  const knee=kneePoint(hip,foot.ankle,k);
  for(const end of [hip,foot.ankle]){
   const len=Math.hypot(...sub(end,knee));assert.ok(len>.395&&len<.45);
  }
  if(last)assert.ok(Math.hypot(...sub(last,foot.ankle))<.021);
  last=foot.ankle;
 }
}
for(let i=0;i<3;i++){
 setupLake(i);enterInn();setRoomSeat(true);
 const speaker=innFaces[i][0];
 speechLine=prepareSpeech("Przy trzcinach. Poczekaj na branie!",speaker,0);
 const frame=innVisitors(.85),head=frame.ranges[1];
 const before=frame.data.slice(head.start,head.end);
 assert.ok(before.every(Number.isFinite));
 assert.equal(tableGesture(1,speaker,0,[speaker,1,0,1]),0);
 assert.ok(innVisitors(4.65).data.slice(head.start,head.end).some((n,j)=>Math.abs(n-before[j])>.004));
 exitInn();
}
console.log("PASS: aligned portraits, leg lengths through the stride, speech and listening gestures in all three inns.");
for(const [id,style,side] of [[6,0,1],[19,4,-1]]){
 const start=cupPose(0,id,side),sip=cupPose(1,id,side);
 assert.ok(Math.abs(start.point(0,-.059,0)[1]-.822)<.00001);
 const lip=sip.point(0,.053,.04);
 assert.ok(Math.abs(lip[0])<.01&&Math.abs(lip[1]-(1.148+.004*(id%5-1)))<.014&&Math.abs(lip[2]+.19)<.012);
 const wristSpan=Math.hypot(...sub(start.wrist,start.center));
 for(const distant of [false,true]){
  let size;
  for(let i=0;i<=6;i++){
   const pose=cupPose(i/6,id,side);
   assert.ok(Math.abs(Math.hypot(...sub(pose.wrist,pose.center))-wristSpan)<.000001);
   const person=new Geometry();person.faceId=id;person.distant=distant;
   seatedGuest(person,residents[style],style,i/6);
   const at=person.gripStart;
   assert.ok(at>person.headSpan[1]&&person.data.every(Number.isFinite));
   assert.equal(Math.floor(person.data[at+6]/2),18);
   assert.ok(person.data.slice(at).some((n,j)=>j%9===6&&Math.floor(n/2)===5));
   if(size)assert.equal(size,person.data.length);size=person.data.length;
  }
 }
}
console.log("PASS: both mug grips throughout seven lift poses, table height, drinking rim, palm distance and near/far animation.");
console.log("PASS: 30 hair meshes, UV bounds, pose transitions and foot contact.");
console.log("PASS: shore, pier, dam, island crossings, wrong-way casts, landing limits, old saves, PL/EN expressions, pointer movement, camera geometry and continuous trouser seams.");
`,context);
vm.runInContext(`
{
restoreAdventure(newLife());setLanguage("pl");life.cash=5000;
for(let i=0;i<3;i++){
 setupLake(i);
 for(const door of villageDoors()){
  assert.notEqual(walkHeight(door.x,door.z),null);
  openBook("map");handle("shopDoor|"+door.id);assert.equal(findPlace(),door.id);
  assert.equal(where,door.id);closeBook();
 }
}
setupLake(0);
const oldRun=JSON.parse(JSON.stringify(life));delete oldRun.summer;localStorage.setItem("old",JSON.stringify(oldRun));
assert.equal(readLife("old").summer.method,"float");
for(const lang of ["en","pl"]){
 setLanguage(lang);openBook("phone");
 for(const tab of ["today","mail","board","cup"]){
  handle("phoneTab|"+tab);assert.ok(!$("content").innerHTML.includes("undefined"));
 }
 closeBook();
}
life.day=6;life.time=7;openBook("phone");handle("joinCup");assert.ok(joined());
for(let j=0;j<4;j++)recordSummer({id:"ploc",mass:.8});
assert.equal(cupScore(),300);const initial=life.cash;handle("endCup");handle("endCup");assert.equal(life.cash,initial+180);
handle("visitSquare");assert.equal(where,"town");handle("buyEstate");assert.ok(life.owned.includes("kombi"));
openBook("grocer");handle("water");assert.equal(life.summer.water,3);
life.summer.thirst=75;handle("sipWater");assert.equal(life.summer.thirst,20);
life.fish.push(spawnCatch("lin"));openBook("cottage");handle("lease");assert.ok(sheltered());
handle("pack|0");assert.equal(life.fish.length,0);assert.equal(locker("cottage").length,1);passTime(25);
assert.equal(locker("cottage"),null);handle("buyHouse");handle("unpack|0");
openBook("boot");handle("pack|0");assert.equal(locker("boot")[0].id,"lin");
closeBook();toggleDrive();assert.ok(me.driving);keys.add("KeyW");const oldZ=me.z;driveStep(.08);assert.notEqual(me.z,oldZ);keys.clear();
assert.ok(makeScene(4.5).data.every(Number.isFinite));save();restoreAdventure(readLife(saveID));assert.ok(me.driving);const restoredZ=me.z;keys.add("KeyW");driveStep(.08);keys.clear();assert.notEqual(me.z,restoredZ);toggleDrive();
openBook("boot");handle("unpack|0");assert.equal(life.fish[0].id,"lin");closeBook();
life.buzz=17;toggleDrive();assert.ok(!me.driving);life.buzz=0;
goPlace("pier");life.time=10;permitCheck();assert.equal(where,"patrol");closeBook();
goPlace("home");handle("permit");assert.ok(life.summer.card);
const before=life.cash;handle("job");handle("job");assert.equal(life.cash,before+48);
openBook("shop");handle("stock|net");handle("stock|błystka");handle("buyFeed");assert.ok(life.owned.includes("net"));
goPlace("restaurant");setRoomSeat(true);handle("ask|spot");handle("ask|bait");assert.equal(life.summer.friends[0],1);
passTime(24,true);life.energy=100;handle("ask|spot");assert.equal(life.summer.friends[0],2);exitInn();goPlace("pier");
openBook("bait");handle("method|spin");handle("drag|+");handle("prime");assert.equal(life.summer.drag,60);
closeBook();act();assert.equal(cast.method,"spin");assert.ok(!life.summer.primed);
cast.snag=false;for(let i=0;i<50;i++)fishing(.02);assert.equal(cast.retrieve,0);
held=true;for(let i=0;i<350&&phase==="wait";i++)fishing(.018);
assert.equal(phase,"bite");assert.ok(cast.retrieve>0);
act();cast.progress=.84;updateHUD();assert.ok(!$("specialAction").hidden);handle("net");
assert.ok(makeScene(1.7).data.every(Number.isFinite));for(let j=0;j<36;j++)fishing(.018);
assert.equal(where,"catch");handle("pose");assert.ok(trophy);assert.ok(makeScene(2).data.every(Number.isFinite));handle("stowFish");
openBook("bait");handle("method|bottom");closeBook();act();cast.snag=true;
for(let i=0;i<75;i++)fishing(.02);assert.ok(cast.snagged);handle("free");assert.ok(!cast.snagged);resetCast();
life.summer.primed=true;life.gear.bait="kukurydza";const prize={fish:spawnCatch("leszcz"),bite:3,x:0,z:0};
chooseRig(prize);assert.ok(prize.fish.legend);recordSummer(prize.fish);assert.ok(life.summer.best.leszcz);
life.time=17.36;life.day=1;assert.ok(weatherAt().storm>.5);const dampness=life.summer.wet;passTime(.3);assert.ok(life.summer.wet>dampness);
goPlace("camp");handle("warm");assert.equal(life.summer.wet,0);
console.log("PASS: new and legacy saves, drag, spinning, bottom rigs, net, snags, trophy, legends, weekend cup, relationships, car, lockers, housing, village jobs, permits and wet clothing.");
}
`,context);

