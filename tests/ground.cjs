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
eng={rebuild(){},mobile:true};setupLake(0);cv.clientWidth=393;cv.clientHeight=852;
resumeGame();restoreAdventure(freeTrip());
{
 // Intersect a vertical line with the triangles actually sent to the GPU.
 function surface(mesh,end,x,z){
  for(let i=0;i<end;i+=27){
   const X=mesh[i],Z=mesh[i+2],a=mesh[i+9]-X,b=mesh[i+11]-Z,c=mesh[i+18]-X,d=mesh[i+20]-Z;
   const det=a*d-b*c;
   const u=((x-X)*d-(z-Z)*c)/det,w=(a*(z-Z)-b*(x-X))/det;
   if(u>=-1e-6&&w>=-1e-6&&u+w<=1.000001)return mesh[i+1]*(1-u-w)+mesh[i+10]*u+mesh[i+19]*w;
  }
  assert.fail('No rendered ground at '+[x,z]);
 }
 let docks=0;
 for(let k=0;k<3;k++){
  setupLake(k);
  const end=sectorCount*(groundMesh().levels.length-1)*54;
  const mesh=new Float32Array(buildLand().land.data.slice(0,end));
  const terrain=(x,z)=>surface(mesh,end,x,z);
  const p=grillSite(),saved=life.owned;
  goPlace("camp");closeBook();
  const view=eyeCamera(),front=norm(sub(view.target,view.eye));
  for(const q of [v.camp,p]){
   const line=norm(sub([q.x,q.y+.5,q.z],view.eye));
   assert.ok(dot(front,line)>.96,'Camp camera does not frame the cooking area');
  }
  me.x=p.x+1;me.z=p.z;
  life.owned=saved.filter(t=>t!=="grill");
  const m=new Geometry();
  drawGrill(m,0);assert.equal(m.data.length,0);assert.ok(!campObstacle(p.x,p.z));
  life.owned=saved;
  assert.ok(campObstacle(p.x,p.z));assert.ok(campObstacle(v.camp.x,v.camp.z));
  drawGrill(m,0);assert.ok(m.data.length>0);
  assert.equal(p.feet.length,4);
  for(const f of p.feet){
   const x=p.x+f.u,z=p.z+f.w;
   assert.ok(Math.abs(terrain(x,z)-f.y)<.0001);
   let count=0;
   for(let j=0;j<m.data.length;j+=9){
    const X=m.data[j],Y=m.data[j+1],Z=m.data[j+2];
    if(Math.hypot(X-x,Z-z)<.063&&Y<f.y-.02){
     count++;const gap=Y-terrain(X,Z);
     assert.ok(gap<=0&&gap>-.06,'Boot outside ground '+gap);
    }
   }
   assert.ok(count>=9);
  }
  for(const d of reedDocks()){
   docks++;
   for(const u of [-.60,0,.60]){
    const q=d.at(d.start,u);
    assert.ok(Math.abs(d.deck(d.start,u)-terrain(q.x,q.z)-.017)<.0001);
   }
  }
  const endZ=v.shore+3.1;
  for(const x of [-.85,0,.85])assert.ok(Math.abs(mainDeck(endZ,x)-terrain(x,endZ)-.024)<.0001);
  const cabin=retreat();
  for(let i=-6;i<=6;i++)for(let j=-21;j<=-10;j++){
   const q=cabin.at(i*.5,j*.5);assert.ok(cabin.y-terrain(q.x,q.z)>.1);
  }
  console.log('PASS: lake '+k+', grill ownership, collisions, all four feet, pier entrances and cabin floor clearance.');
 }
 assert.equal(docks,16);
}
`,context);
