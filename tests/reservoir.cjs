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
eng={rebuild(){},mobile:true};setupLake(2);cv.clientWidth=1366;cv.clientHeight=768;resumeGame();
{
 for(let k=0;k<3;k++){
  setupLake(k);
  for(let seasonIndex=0;seasonIndex<4;seasonIndex++){
   life.season=seasonIndex;
   const m=new Geometry();spillway(m,3);
   if(k!==2||seasonIndex===3){assert.equal(m.data.length,0);continue;}
   assert.ok(m.data.length>0&&m.data.every(Number.isFinite));
   for(const g of gates){
    const from=gateProfile(g,0,0,1),p=gateProfile(g,0,.5,1),to=gateProfile(g,0,1,1);
    assert.ok(Math.abs(from[1]-g.head)<1e-6&&Math.abs(to[1])<1e-6);
    assert.ok(Math.abs(p[1]-.75*g.head)<1e-6);
    assert.ok(Math.abs(to[2]-1.22-g.reach)<1e-6);
    assert.equal(lakeWater(g.x,damLevel()+to[2],1.35),false);
    assert.equal(fishingWater(g.x,damLevel()+to[2],0),false);
    assert.equal(lakeWater(g.x,damLevel()+9,1.35),true);
   }
  }
 }
 console.log("PASS: active only on Glebokie in open water, gravity, landing lines, boat and cast limits.");
 const m=new Geometry();reservoirDam(m);assert.ok(m.data.every(Number.isFinite));
 assert.ok(!wildScene.toString().includes("0xe9aa4c")&&!wildScene.toString().includes("0x99b7b1"));
 let stopped=0;
 const param=()=>({setTargetAtTime(v){this.value=v}});
 const node=()=>({connect(){},start(){},stop(){stopped++},frequency:{},Q:{},gain:param(),pan:param()});
 const ctx={sampleRate:1000,createGain:node,createBufferSource:node,createStereoPanner:node,createBiquadFilter:node,createBuffer(){return {getChannelData(){return new Float32Array(500)}}}};
 life.season=1;me.x=15;me.z=damLevel()+11;cam=0;sound.enabled=true;
 mixDischarge(ctx,{},0,1);const r=sound.discharge,level=r.rumble.value;
 assert.ok(level>0&&r.pan.pan.value<0);
 cam=Math.PI;me.z+=15;mixDischarge(ctx,{},1,1);
 assert.ok(r.rumble.value<level&&r.pan.pan.value>0);
 life.season=3;mixDischarge(ctx,{},2,1);assert.equal(sound.discharge,null);
 life.season=1;mixDischarge(ctx,{},3,1);setupLake(1);mixDischarge(ctx,{},4,1);
 assert.equal(stopped,2);assert.equal(sound.discharge,null);
 console.log("PASS: dam materials, no orbiting insects, distance, stereo pan, silence on ice and on map change.");
}
`,context);
