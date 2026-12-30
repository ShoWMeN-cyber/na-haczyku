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
context.handlers={};
context.window.addEventListener=(event,listener)=>context.handlers[event]=listener;
vm.runInContext(js,context);
vm.runInContext(`
eng={rebuild(){}};setupLake(1);cv.clientWidth=1366;cv.clientHeight=768;resumeGame();restoreAdventure(freeTrip());
{
 const hit=(code,options={})=>{
  const evt={code,target:{closest:()=>null,matches:()=>false},preventDefault(){},...options};
  handlers.keydown(evt);handlers.keyup(evt);
 };
 for(const [code,label,page] of shortcuts){
  hit(code);assert.equal(where,page,label);
  assert.ok(book.open&&$("content").innerHTML.length>25);
  hit(code,{repeat:true});assert.ok(book.open);
  hit(code);assert.ok(!book.open);
 }
 hit("KeyT");hit("KeyM");assert.equal(where,"map");hit("KeyM");
 hit("KeyT",{ctrlKey:true});assert.ok(!book.open);
 hit("Digit8");hit("KeyT",{target:{closest:()=>true}});assert.equal(where,"duo");closeBook();
 console.log("PASS: all 18 keyboard panels, toggling, switching, repeats and room input.");
 const old=range;hit("Minus");assert.equal(range,old-1);hit("Equal");assert.equal(range,old);
 const was=sound.enabled;hit("KeyO",{shiftKey:true});assert.equal(sound.enabled,!was);hit("KeyO",{shiftKey:true});
 act();assert.ok(cast);assert.ok(!cast.scope);hit("KeyI");assert.ok(cast.scope);
 hit("KeyI",{shiftKey:true});assert.equal(where,"bag");hit("KeyI");assert.ok(!book.open);
 resetCast();goPlace("pier");interact();assert.ok(me.aboard);hit("KeyE",{shiftKey:true});assert.equal(life.sonar,false);assert.ok(me.aboard);
 console.log("PASS: range, mute, diving, backpack during a cast and boat sonar.");
 cv.requestPointerLock=()=>{document.pointerLockElement=cv};
 document.exitPointerLock=()=>{document.pointerLockElement=null};
 hit("KeyL");assert.equal(document.pointerLockElement,cv);
 hit("KeyT");assert.equal(document.pointerLockElement,null);hit("KeyT");
 hit("KeyL");handlers.keydown({code:"AltLeft",preventDefault(){}});assert.equal(document.pointerLockElement,null);assert.ok(pointerFree);
 handlers.keyup({code:"AltLeft"});assert.ok(!pointerFree);hit("KeyL");pauseInput();assert.equal(document.pointerLockElement,null);
 console.log("PASS: mouse lock released on phone, Alt and blur.");
}
`,context);
