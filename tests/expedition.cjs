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
assert.ok(!html.includes("FINE_TEXTURE_DATA"));
assert.ok(html.includes('const fineData="data:image/jpeg;base64,/9j/'));
vm.runInContext(js,context);
vm.runInContext(`
eng={rebuild(){}};
setupLake(0);assert.equal(findPlace(),"pier");
cv.clientWidth=1280;cv.clientHeight=720;resumeGame();
life.cash=424;save();save(slotKey(2));showMenu();handle("mode");
assert.ok(life.free);assert.equal(saveID,holidayID);assert.equal(readLife(careerID).cash,424);
assert.equal(life.summer.hunger,0);assert.equal(life.summer.thirst,0);assert.ok(isSUV());
assert.ok(!readLife(slotKey(2)));assert.equal(where,"expedition");closeBook();
for(const lang of ["en","pl"]){
 setLanguage(lang);
 for(const page of ["bag","expedition","town","phone","map","cottage","guide","bait","shop"]){
  openBook(page);if(page==="bag")handle("bagTab|gear");
  assert.ok(!$("content").innerHTML.includes("undefined"),page);closeBook();
 }
}
for(let i=0;i<3;i++){
 setupLake(i);assert.equal(housing(),undefined);openBook("cottage");handle("buyHouse");closeBook();assert.equal(housing(),"owned");
 const g=new Geometry();buildRetreat(g);assert.ok(g.data.length>10000&&g.data.every(Number.isFinite));
 visitRetreat(true);assert.equal(findPlace(),"cottage");
 for(let j=0;j<175;j++){const pos=retreat().at(0,-9.6+j*.1);assert.ok(Number.isFinite(walkHeight(pos.x,pos.z)),"walkway "+i+" "+j);}
 visitRetreat();for(const r of [5,14,20]){range=r;assert.ok(targetPoint().valid,"private pier "+i+" "+r);}
 assert.ok(makeScene(1).data.every(Number.isFinite));
 goPlace("pier");interact();assert.ok(me.aboard);elapsed+=1;tripTick(.1);drawEcho();
 assert.ok(shoreEcho.at(-1).depth>0);
 for(const f of schools(3,me.x,me.z,18)){assert.ok(f.y>0&&f.y<depthAt(f.x,f.z));}
 assert.ok(schools(4,me.x,me.z,15).length>0);
 interact();assert.ok(!me.aboard);openBook("map");handle("depth");handle("depth");closeBook();
}
console.log("PASS: expanded lakes, three private homes with walkable docks, sonar, submerged fish, equipment, map layers, languages");
for(const id of ["ploc","wegorz","okon"]){
 const uv=(a,x,z)=>{
  const g=new Geometry();swimmingFish(g,id,x,-1.7,z,a,.76,1.32);
  const pairs=[];
  for(let i=0;i<g.data.length;i+=9)if(Math.floor(g.data[i+6]/2)===fishSkin(id))pairs.push(Math.floor(g.data[i+7]/2),Math.floor(g.data[i+8]/2));
  return pairs;
 };
 const front=uv(0,0,0),turned=uv(2.42,34,-52);
 assert.ok(new Set(front).size>10);assert.equal(front.length,turned.length);
 assert.ok(front.every((n,i)=>Math.abs(n-turned[i])<=1));
}
console.log("PASS: swimming fish scale coordinates stay attached during translation and rotation");
setupLake(0);toggleChair();assert.ok(me.chair);const y=eyeCamera().eye[1];assert.ok(y<2);
act();fishing(.68);assert.equal(phase,"wait");secondRod();assert.equal(life.spare.number,2);
assert.ok(cast.x!==life.spare.x);assert.ok(makeScene(2).data.every(Number.isFinite));save();
restoreAdventure(readLife(saveID));assert.ok(life.spare&&me.chair);
life.spare.bite=.25;fishing(.3);assert.ok(life.spare.alert);secondRod();assert.equal(phase,"fight");assert.equal(cast.number,2);
assert.ok(life.spare.number===1);cast.fightAge=.08;
keys.add("KeyD");fishing(.05);assert.ok(cast.lean>0);keys.clear();
assert.ok(makeScene(3).data.every(Number.isFinite));
cast.progress=.9;handle("net");fishing(.6);assert.equal(where,"catch");assert.equal(cast.number,1);
handle("release");assert.equal(life.fish.length,0);assert.ok(trophy);
for(const [w,h] of [[393,852],[1280,720],[852,393]]){
 cv.clientWidth=w;cv.clientHeight=h;
 releaseTime=1.1;const camNow=eyeCamera(),forward=sub(camNow.target,camNow.eye);
 const point=add(camNow.eye,mul(forward,fishDistance(trophy,w/h)+.105));
 assert.ok(fishingWater(point[0],point[2],.1));assert.ok(Math.abs(point[1]-.09)<.001);
 const geo=new Geometry();handTackle(geo,4.2);assert.ok(geo.data.every(Number.isFinite));
 const idAt=i=>Math.floor(geo.data[i+6]/2);
 let skin=0,cuff=0,scales=0;
 for(let i=0;i<geo.data.length;i+=9){
  const n=idAt(i);
  if(n===5){skin++;assert.ok(geo.data[i+7]>1);}
  if(n===40){cuff++;assert.ok(geo.data[i+7]>1);}
  if(n>=32&&n<=37)scales++;
 }
 assert.ok(skin>100&&cuff>50&&scales>50);
}
console.log("PASS: skin, sleeve and scale coordinates, waterline release in portrait, landscape and desktop");
releaseTime=0;
for(let f=0;f<6;f++){tripTick(.4);assert.ok(makeScene(4+f*.4).data.every(Number.isFinite));}
assert.ok(!trophy);assert.equal(life.released,1);assert.ok(!life.spare);endLine();toggleChair();
passTime(17);assert.equal(life.energy,100);assert.equal(life.summer.hunger+life.summer.thirst,0);
openBook("expedition");handle("weather|5");assert.equal(weatherAt().storm,1);handle("hour|22");assert.equal(life.time,22);closeBook();
goPlace("town");closeBook();toggleDrive();assert.ok(me.driving);handle("low");assert.ok(life.lowGear);keys.add("KeyW");driveStep(.1);keys.clear();assert.ok(me.speed>0);
toggleDrive();assert.ok(isSUV());const car=new Geometry();parkedSUV(car,streetCar());assert.ok(car.data.every(Number.isFinite));
showMenu();handle("mode");assert.ok(!life.free);assert.equal(life.cash,424);assert.equal(readLife(slotKey(2)).cash,424);
assert.ok(!life.owned.includes("4x4"));assert.equal(saveID,careerID);
life.cash=4000;goPlace("town");openBook("town");handle("suv");assert.ok(isSUV());assert.equal(life.cash,800);
openBook("cottage");handle("buyHouse");assert.equal(housing(),"owned");assert.equal(life.cash,150);
handle("cabin");assert.equal(findPlace(),"cottage");
const old=JSON.parse(JSON.stringify(life));delete old.worldScale;localStorage.setItem("before",JSON.stringify(old));
const copy=readLife("before");assert.ok(!copy.position);assert.equal(copy.cash,life.cash);
console.log("PASS: free mode, separate saves, chair, two rods, secondary strike and return, steering, 3D release, weather, 4x4, low range, purchase and migration");
`,context);
