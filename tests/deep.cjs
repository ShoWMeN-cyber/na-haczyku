const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
assert.equal(/switchView|"KeyV"|na-haczyku-view|zza pleców|third person|data-do="view"|aria-keyshortcuts="V"/i.test(html),false);
assert.match(html,/id="shutter" data-do="photo"/);
const js=html.split("<script>")[1].split("</script>")[0].replace(/boot\(\);\s*$/,"");
const elements=new Map(),noop=()=>{};
const fake2d=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
function element(id){
 if(!elements.has(id))elements.set(id,{id,style:{},value:"",dataset:{},firstElementChild:{},classList:{add:noop,remove:noop,toggle:noop},querySelector:()=>({style:{}}),querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,focus:noop,getContext:()=>fake2d,showModal(){this.open=true;},close(){this.open=false;}});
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
eng={rebuild(){},mobile:true};setupLake(0);cv.clientWidth=393;cv.clientHeight=852;resumeGame();
for(const k of Object.keys(tripNames)){openBook(k);assert.ok($("content").innerHTML.length>100);closeBook();}
life.power=true;onPrimaryDown({button:0});assert.ok(charging);elapsed+=.55;release();assert.equal(phase,"throw");assert.ok(cast.range>6);
fishing(.59);handle("scope");assert.equal(deepView(),true);
const species=cast.fish.id;
for(const [w,h] of [[393,852],[852,393],[1366,768]]){
 cv.clientWidth=w;cv.clientHeight=h;
 for(const id of ["ploc","wegorz","sum","karp","okon","szczupak","sandacz","amur"]){
  cast.fish=spawnCatch(id);cast.live=id==="sum";
  const mesh=makeScene(3);assert.ok(mesh.data.length>1e5);assert.ok(mesh.data.every(Number.isFinite));
 }
}
cast.fish=spawnCatch(species);cast.scope=false;cast.disturbed=true;cast.inspect=.05;cast.age=cast.bite-.16;life.tutorial=false;
fishing(.01);assert.ok(cast.escape);fishing(1.31);assert.equal(cast,null);
console.log("PASS: handheld and desktop dive, visitor geometry, cast force, failed take");
life.power=false;life.manualNet=true;life.owned.push("net");act();phase="fight";cast.fish=spawnCatch("ploc");cast.progress=.93;
handle("net");assert.ok(cast.scooping);fishing(.15);cast.scoopX=scoopTarget(cast);handle("net");assert.ok(cast.netted);fishing(.6);
assert.equal(where,"catch");assert.ok(gearHealth().line<100);closeBook();handle("maintain");assert.equal(gearHealth().line,100);
handle("season|3");assert.ok(isIce());assert.ok(targetPoint().valid);act();assert.ok(cast.ice);assert.ok(cast.range<2.1);
save();restoreAdventure(readLife(saveID));assert.ok(cast.ice);resetCast();handle("season|1");assert.ok(!isIce());
console.log("PASS: manual net, tackle wear, workshop, ice, saved rig");
for(const [id,l,m,name] of mythFish){
 life.free=true;setupLake(l);life.time=({karp:6,sum:23,szczupak:14,amur:15,sandacz:7})[id];life.weatherPreset=id==="szczupak"?2:id==="sandacz"?4:0;
 me.aboard=id==="sum";
 let c={x:0,z:id==="szczupak"?lake().rz*.8:0,method:fish[id][5]==="błystka"?"spin":"float",fed:true,layer:3,bait:fish[id][5],fish:spawnCatch(id),bite:4};
 naturalBite(c);assert.equal(c.fish.myth,name);assert.equal(c.fish.mass,m);
}
restoreAdventure(newLife());life.cash=127;save();handle("survive");assert.ok(life.survival);assert.equal(life.cash,0);assert.equal(readLife(careerID).cash,127);
closeBook();goPlace("camp");closeBook();
for(let j=0;j<20&&!canPitch();j++)cam+=.35;
assert.ok(canPitch());handle("camp3|pitch");assert.ok(nearTent());handle("camp3|fire");life.fish.push(spawnCatch("ploc"));handle("camp3|cook");assert.equal(life.survival.cooked,1);
handle("camp3|coffee");assert.equal(life.summer.water,1);life.survival.end=nowHour();outdoorTick(.1);assert.ok(life.survival.done);handle("survive");assert.equal(life.cash,127);
console.log("PASS: five named specimens, 72 hours, tent, fire, roasting, coffee, career isolation");
handle("style|league");handle("pro3|reed");
for(let j=0;j<12;j++)recordTrip({fish:{id:"ploc",mass:1},cleanTime:2,fightTime:2,grade:"perfect"});
assert.ok(life.pro.score>700);assert.ok(life.pro.bonus>120);
for(let j=0;j<4;j++)handle("pro3|claim");assert.equal(life.pro.round,3);
restoreAdventure(freeTrip());life.owned.push("net");
for(const command of ["stay","boat","follow","camp"]){
 handle("dog|"+command);const model=new Geometry(true);drawCampDog(model,3);model.finish();assert.ok(model.data.every(Number.isFinite));
}
handle("tuning");assert.ok(life.tuning);handle("decor3|2");assert.equal(life.decor,2);
console.log("PASS: contracts, promotion, championship, dog commands, garage and cabin");
`,context);
