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
eng={rebuild(){},mobile:true};setupLake(0);cv.clientWidth=393;cv.clientHeight=852;resumeGame();
assert.equal(strikeLayer(),0);
for(let z of [.2,1.3,6,12]) for(let i=0;i<4;i++)assert.ok(baitDepth(z,i)>0&&baitDepth(z,i)<z);
life.presentation=1;assert.equal(strikeLayer(),1);life.summer.method="bottom";assert.equal(strikeLayer(),3);
life.summer.method="float";life.presentation=2;
const bed={level:3,near:[]};assert.ok(feedingOdds("karp",bed)>feedingOdds("ukleja",bed));
assert.ok(feedingOdds("karp",{...bed,near:[{id:"karp"}]})>feedingOdds("karp",bed));
act();assert.equal(phase,"throw");assert.equal(cast.layer,2);fishing(.56);assert.equal(phase,"wait");
const original=cast.bite;twitchLure();assert.ok(cast.bite<original);const short=cast.bite;twitchLure();assert.equal(short,cast.bite);
cast.age=cast.bite-1.05;assert.ok(tapping(cast)>.7);nibbleTick(cast);assert.ok(cast.previewed);
fishing(1.06);assert.equal(phase,"bite");assert.equal($("hookGauge").hidden,false);
assert.equal(hookTiming(cast),"early");fishing(.25*fightProfile(cast).window);assert.equal(hookTiming(cast),"perfect");
act();assert.equal(cast.grade,"perfect");assert.ok(cast.progress>0);assert.equal($("hookGauge").hidden,true);
for(let n=0;n<1400&&phase==="fight";n++){
 let q=fightProfile(cast);
 held=cast.tension<(q.low+q.high)/2;fishing(.02);
}
assert.equal(where,"catch");assert.ok(latest.session.record);assert.ok(latest.session.extra>=3);assert.ok(latest.session.clean>=70);
assert.ok(catchReport().includes("Idealne zacięcie"));assert.ok(fishingLog().includes(kg(latest.mass)));
const best=latest.mass,id=latest.id;releaseCatch();assert.equal(life.records[id].mass,best);
tripTick(2.4);assert.equal(trophy,null);
life.day++;const goal=dayGoal();const sample={fish:spawnCatch(goal.id),cleanTime:0,fightTime:4,grade:"late"};
recordAngling(sample);assert.equal(sample.fish.session.extra,8);assert.ok(dayGoal().won);
recordAngling(sample);assert.equal(sample.fish.session.extra,0);assert.equal(sample.fish.session.record,false);
life.day++;assert.ok(!dayGoal().won);
save();assert.ok(readLife(saveID).records[id].mass>=best);
console.log("PASS: depth, species odds, lure movement, nibble, strike, reeling, records, daily XP and release");
assert.equal((mixerPage().match(/data-volume/g)||[]).length,4);
changeVolume({target:{dataset:{volume:"tackle"},value:23}});assert.equal(readMix().tackle,23);
for(const data of Object.values(fieldTakes))assert.ok(data.length>100000);
console.log("PASS: four mixer channels, preference persistence and three bundled tracks");
for(const kind of ["heron","swan","drake","hen","chick"]){
 assert.equal(birdNeck(kind,0).data.length,birdNeck(kind,1).data.length);
 assert.ok(waterBird(kind).data.length>5000);
}
for(const fox of [true,false]){
 for(let j=1;j<10;j++)assert.equal(forestPose(fox,0).data.length,forestPose(fox,j).data.length);
 assert.equal(forestHead(fox,0).data.length,forestHead(fox,1).data.length);
}
for(const m of animalMeshes.values())assert.ok(m.data.every(Number.isFinite));
for(const time of [0,5.1,14.8,53]){
 const m=new Geometry(true);waterfowl(m,time);woodland(m,time);drawWildlife(m,time);m.finish();
 assert.ok(m.data.length>27000);assert.ok(m.data.every(Number.isFinite));
}
console.log("PASS: finite vertices, matching poses and blended wildlife scenes");
`,context);
