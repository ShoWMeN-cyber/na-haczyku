const mythFish=[
 ["sum",2,85,"Król Głębin","Noc · z łodzi nad głęboką wodą · robak","Pod zaporą nocą słychać uderzenia ogona. Zwijaj dopiero, gdy przestanie ciągnąć.",0x5c6551],
 ["karp",1,32,"Złoty Karp","Świt · kukurydza z zanętą · przy dnie","Gospodarz widział go o świcie. Dwa razy próbuje kukurydzy, zanim zaufa zestawowi.",0xd59732],
 ["szczupak",1,24,"Stary Szczupak","Deszcz · błystka na płyciźnie przy brzegu","W deszczu czatuje na skraju szuwarów. Zaraz po zacięciu rusza w bok.",0x526540],
 ["sandacz",2,17,"Duch Jeziora","Mgła · rano do 10 · błystka","Gdy pomost znika we mgle, prowadź błystkę powoli. Jego branie trwa krótko.",0x9ca5aa],
 ["amur",1,41,"Biały Amur","Słonecznie · lato od 12 do 17 · kukurydza","W gorące popołudnia szukaj go wśród roślin. Ostatni zryw robi przy brzegu.",0xb4bca3]
];
const seasonNames=["Wiosna","Lato","Jesień","Zima"];
const season=()=>life.season??1,isIce=()=>season()===3;
const gearHealth=()=>life.health??={rod:100,reel:100,line:100,hook:100};
const zen=()=>life.style==="relax";
const expertMode=()=>life.style==="expert";
let bareScreen=false,wetUntil=-1,rigShow=-1,charging=null,lastVibrate=-1;
function buzzRod(pattern){
 if(life.vibrate!==false&&typeof navigator!=="undefined"&&navigator.vibrate&&elapsed>lastVibrate+.35){
  lastVibrate=elapsed;try{navigator.vibrate(pattern);}catch{}
 }
}
function mythAt(c,primed){
 const sky=weatherAt(),hr=life.time,shore=ratio(c.x,c.z);
 return mythFish.find(([id,region])=>region===life.lake&&({
  sum:period(hr)==="noc"&&me.aboard&&shore<.48&&c.bait==="robak",
  karp:period(hr)==="świt"&&primed&&c.bait==="kukurydza"&&c.layer===3,
  szczupak:sky.rain>.3&&shore>.69&&c.method==="spin",
  sandacz:sky.haze>.61&&hr>=5&&hr<10&&c.method==="spin",
  amur:hr>=12&&hr<17&&season()===1&&sky.cloud<.38&&c.bait==="kukurydza"
 })[id]);
}
function naturalBite(c){
 const myth=mythAt(c,c.fed);
 if(myth&&Math.random()<(life.free?.49:.23)){
  const [id,,mass,name]=myth;
  c.fish={id,mass,value:fishValue(id,mass),legend:true,myth:name};
  c.bite=c.method==="spin"?3.34:6.7;
 }
 c.live=life.minnow&&c.method!=="spin";
 if(c.live&&!c.fish?.legend){
  const hunter=eligibleFish(1-ratio(c.x,c.z),me.aboard).filter(id=>["sum","szczupak","okon","sandacz","wegorz","pstrag"].includes(id));
  if(hunter.length&&Math.random()<.66)c.fish=spawnCatch(hunter[Math.floor(Math.random()*hunter.length)]);
 }
 c.inspect=Math.random();c.interest=+(c.fish&&fish[c.fish.id][5]===c.bait||c.live)*.37+(c.matched?.18:0)+(c.fed?.29:0)+(c.shoal?.14:0);
 c.scope=!!life.dive&&!expertMode();
 if(c.method!=="spin")c.bite+=1.17+c.inspect*1.83+(isIce()?1.25:0);
}
function examine(c){
 if(!c.fish||c.snagged||c.tested||c.age<c.bite-.23||c.inspect===undefined)return false;
 c.tested=true;
 const risk=.23+.135*(1-gearHealth().hook/100)+(c.disturbed?.44:0)-.33*c.interest-(c.nudged?.17:0);
 if(c.fish.myth==="Złoty Karp"||c.inspect<risk&&!life.tutorial&&!c.fish.legend){
  if(c.method==="spin"||c.disturbed&&!c.fish.legend||c.inspect<.047&&!c.fish.legend){
   c.escape=c.age;c.bite=c.age+1.26;
  }else{
   c.retreat=c.age;c.bite+=2.68;c.previewed=c.dipped=false;
  }
  sound.play("nibble");return true;
 }
 return false;
}
function swimmingDecision(c){
 if(c.escape!=null&&c.age>=c.bite){endLine();say(L("Ryba odrzuciła przynętę. Spróbuj innej głębokości.","The fish refused. Try another depth."));updateHUD();return true;}
 if(c.escape==null)examine(c);return false;
}
function windOffset(){
 const w=weatherAt();return isIce()?0:w.wind*Math.sin(life.lake*3.9+life.day*1.47+life.time*.21+elapsed*.097);
}
function castSpot(){
 if(isIce()){
  const x=me.x+F(cam)[0]*2.05,z=me.z+F(cam)[2]*2.05;
  return {x,z,valid:fishingWater(x,z,.15),landing:.84,ice:true};
 }
 const u=charging?castPower():1;
 const r=Math.min(stat("rod")*(.88+.0012*gearHealth().rod),Math.max(5,range*u)),a=cam+.045*windOffset()*r/15+(charging?(u-1)*.056:0);
 const x=me.x+Math.sin(a)*r,z=me.z-Math.cos(a)*r,path=castPath(x,z);
 return {x,z,valid:!!path,landing:path?.landing};
}
function castPower(){return .55+.55*Math.sin(Math.min(1,(elapsed-charging.start)/1.44)*Math.PI*.83);}
function powerRelease(){
 if(!charging)return;
 if(phase==="idle"&&!book.open&&!inMenu){act();if(cast?.method==="spin")held=false;}
 charging=null;updateHUD();
}
function tackleWear(f,stress=1){
 const wear=gearHealth();
 for(const [k,d] of Object.entries({rod:.24,reel:.46,hook:1.04,line:.67}))wear[k]=Math.max(0,wear[k]-d*stress*(1+Math.sqrt(f?.mass||0)*.24));
}
function battleDetails(c,dt){
 const h=gearHealth();
 if(c.tension>.82){h.line=Math.max(0,h.line-dt*.75);buzzRod(44);}
 if(c.tension>.76&&c.stamina>.22){
  const metres=dt*(.18+1.46*(1-life.summer.drag/100))*Math.min(1.7,.32+c.fish.mass*.065);
  c.out=(c.out||0)+metres;c.progress=Math.max(0,c.progress-metres/(c.range||14));
 }
 if(c.fish.myth){
  const id=c.fish.id;
  const peak=id==="szczupak"?c.fightAge<1.6:id==="amur"?c.progress>.7:id==="sum"?c.fightAge%5>3:id==="sandacz"?Math.sin(c.fightAge*4)>.6:c.fightAge%4>3;
  if(peak)c.tension=sat(c.tension+dt*.24*(.4+c.stamina));
 }
 if((life.manualNet||expertMode())&&c.progress>=.96&&life.owned.includes("net"))c.progress=.96;
}
function scoopTarget(c){return .67*Math.sin(c.fightAge*2.7+.3)+.21*Math.sin(c.fightAge*4.05);}
function scoop(c){
 if(!c||phase!=="fight"||c.netted||c.progress<.82||!life.owned.includes("net"))return;
 if(!c.scooping){c.scooping=true;c.scoopX=0;held=false;}
 else if(Math.abs(c.scoopX-scoopTarget(c))<.32){
  c.scooping=false;c.netted=true;c.netAge=0;sound.play("water");buzzRod(70);
 }else{
  c.scooping=false;c.progress=.72;c.tension=.47;say(L("Ryba wyminęła obręcz. Podejdź do niej ponownie.","Missed the rim. Reel closer and try again."));
 }
 updateHUD();
}
function scoopStep(c,dt){
 c.fightAge+=dt;c.scoopX=sat(c.scoopX+dt*1.94*(Number(keys.has("KeyD")||keys.has("ArrowRight"))-Number(keys.has("KeyA")||keys.has("ArrowLeft"))+stick.x),-1,1);
 c.run=scoopTarget(c);c.jump=0;held=false;
}
function recordTrip(c){
 const e=c.fish;wetUntil=elapsed+35;tackleWear(e);
 if(pair){pair.mass+=e.mass;pair.count++;}
 if(e.myth){life.myths??={};life.myths[e.id]=life.day;}
 if(life.survival&&!life.survival.done)life.survival.fish++;
 if(life.style==="league"){
  const p=life.pro??={score:0,round:0,bonus:0};
  const points=Math.round(12+35*Math.min(1,e.mass/fish[e.id][2])+(c.grade==="perfect"?12:0)+(e.myth?60:0));
  p.score+=points;e.points=points;
  if(p.brand){const paid=p.brand==="reed"?c.cleanTime>=.7*c.fightTime:e.mass>=1.2;if(paid){life.cash+=12;p.bonus+=12;}}
 }
}
function mythDetails(m,e,point){
 const id=fishSkin(e.id);
 if(e.myth){
  for(let i=0;i<6;i++)m.pole(point(-.13+i*.016,.43-i*.12,.91),point(-.114+i*.016,.31-i*.12,.94),.0025,.0018,0xe6ccac,6);
 }
 if(id===36&&e.id==="sum")for(const sign of [-1,1]){
  const curve=handCurve([point(-.399,.0,.28*sign),point(-.47,-.28,1.24*sign),point(-.401,-1.03,1.58*sign),point(-.29,-1.15,1.89*sign)]);
  for(let j=0;j<9;j++)m.pole(curve(j/9),curve((j+1)/9),.003-.00027*j,.0026-.00027*j,0x443c2e,6);
 }
}
function aliveFish(local,p,t){
 const a=p.data;for(let i=0;i<a.length;i+=9){
  let x=a[i],y=a[i+1],z=a[i+2];
  if(i<p.fishEnd){
   const tail=sat((x-.142)*4.2),gill=sat(1-Math.abs(x+.18)*31);
   z+=Math.sin(t*5.7)*.0031*gill+.034*Math.sin(t*5-x*5)*tail*tail;
   y+=.005*Math.sin(t*4)*tail;
  }
  local.data.push(x,y+.004*Math.sin(t*1.65),z,a[i+3],a[i+4],a[i+5],a[i+6],a[i+7],a[i+8]);
 }
 for(let j=0;j<9;j++){
  const u=(t*.81+j*.316)%1;
  local.oval(.28*Math.sin(j*21),-.15-u*u*.33,-fishDistance(trophy,cv.clientWidth/cv.clientHeight||1)+.046,.002,.003+u*.007,.002,0xb6d9d4,6);
 }
}
