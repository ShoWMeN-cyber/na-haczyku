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
eng={mobile:true,rebuild(){}};
cv.clientWidth=393;cv.clientHeight=852;setupLake(0);resumeGame();
function plot(bought){
 const g=new Geometry(),p=retreat().at(0,-8),dock=retreat().at(0,6),pins=[];
 buildRetreat(g);mapRetreat($("chart").getContext("2d"),x=>x,z=>z,pins);
 assert.equal(g.data.length>0,bought);assert.equal(pins.some(p=>p.id==="retreat"),bought);
 assert.equal(privatePier(dock.x,dock.z),bought);
 assert.equal(inCabin(p.x,p.z),bought);
 assert.equal(retreatFloor(dock.x,dock.z)!==undefined,bought);
 assert.equal(housing()==="owned",bought);
 if(!bought){
  const pos=[me.x,me.z];visitRetreat(true);assert.deepEqual([me.x,me.z],pos);
  assert.equal(walkHeight(p.x,p.z),landY(p.x,p.z));
 }
}
for(const mode of [true,false]){
 saveID=mode?holidayID:careerID;
 const start=mode?freeTrip():newLife();
 restoreAdventure(start);
 for(const i of [1,2,0]){
  setupLake(i);plot(false);
  openBook("map");handle("shopDoor|cottage");assert.equal(where,"cottage");
  const initial=life.cash;
  life.cash=34;handle("lease");assert.ok(!sheltered());
  life.cash=649;handle("buyHouse");assert.equal(life.cash,649);plot(false);
  handle("lease");assert.ok(sheltered());plot(false);
  life.cash=mode?initial:1000;
  const amount=life.cash;
  handle("buyHouse");plot(true);handle("buyHouse");assert.equal(life.cash,amount-650);
  closeBook();visitRetreat();save();restoreAdventure(readLife(saveID));
  plot(true);assert.ok(privatePier(me.x,me.z));assert.ok(targetPoint().valid);
 }
 for(let i=0;i<3;i++){setupLake(i);plot(true);}
}
console.log("PASS: shore, rental, insufficient funds, purchase, ownership by lake and reload in both modes");
const old={...freeTrip(),cash:432};delete old.deedsVersion;
old.summer.houses={0:"owned",1:"owned",2:"owned"};old.summer.chests[1]=[{id:"lin",mass:1,value:20}];
localStorage.setItem(holidayID,JSON.stringify(old));
saveID=holidayID;restoreAdventure(readLife(saveID));plot(false);
assert.equal(life.cash,432+1950);assert.equal(life.summer.chests[1].length,1);
save();restoreAdventure(readLife(saveID));assert.equal(life.cash,432+1950);
for(let i=0;i<3;i++){setupLake(i);plot(false);}
const career=readLife(careerID);assert.equal(career.cash,350);assert.equal(career.summer.houses[1],"owned");
console.log("PASS: one-time conversion of 3.0 free houses, contents and career preserved");
for(const i of [1,2]){
 setupLake(i);
 const g=new Geometry();regionalBanks(g);fishMarket(g,v.home);spillway(g,2);
 assert.ok(g.data.every(Number.isFinite)&&g.data.length>150000);
 for(const p of reedDocks()){
  const a=bankProfiles[i][p.i],point=p.at(p.end+10);
  assert.ok(a.slice(2).every(id=>lake().fish.includes(id)&&localHabitat(id,point)>3));
  assert.ok(fishingWater(point.x,point.z,.68));assert.equal(localHabitat("ploc",point),1);
  openBook("map");assert.ok($("content").innerHTML.includes(reedName(p)));handle("go|"+p.id);
  assert.equal(reedHit(me.x,me.z).site.id,p.id);
  for(const time of [5,13,19,23])for(const w of [0,1,2,3,4,5]){
   life.time=time;life.weatherPreset=w;
   for(const r of [5,14,18,20]){range=r;assert.ok(targetPoint().valid,[i,p.id,time,w,r].join(" "));}
  }
 }
}
console.log("PASS: regional geometry, map shortcuts and local fish weighting, 1152 casts across weather and hours");
`,context);
vm.runInContext(`
setupLake(2);
for(const p of escarpment())assert.equal(walkHeight(p.x,p.z),null);
for(let i=0;i<2000;i++){
 const p=trailPoint(i*TAU/2000);assert.ok(!cliffHit(p.x,p.z));
}
console.log("PASS: rock faces stop movement, shoreline path remains clear");
`,context);
