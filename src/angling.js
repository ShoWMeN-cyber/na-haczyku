// Fishing layers are relative to the bed at the actual cast point, in metres.
const strata=()=>[L("Auto","Auto"),L("Pod taflą","Surface"),L("W toni","Midwater"),L("Przy dnie","Near bed")];
const feedingLayer=id=>["ukleja","wzdrega","jaz","bolen","klen","pstrag","pstragPot","lipien"].includes(id)?1:
 ["lin","karas","karp","leszcz","sum","krap","wegorz","mietus","sandacz","kielb","brzana","jazgarz"].includes(id)?3:2;
function strikeLayer(){
 return life.summer.method==="bottom"?3:[1,2,3].includes(life.presentation)?life.presentation:0;
}
function baitDepth(z,i){return Math.max(.04,Math.min(z*.93,[z*.5,.34,z*.52,z-.15][i]));}
function metric(d){return d.toFixed(1).replace(".",language==="pl"?",":".")+" m";}
function waterColumn(point){
 const bed=depthAt(point.x,point.z),level=strikeLayer();
 const group=schools(elapsed,point.x,point.z,2.7);
 const y=baitDepth(bed,level);
 const near=group.filter(f=>!level||Math.abs(f.y-y)<Math.max(.32,bed*.25));
 return {bed,y,level,near,group};
}
function feedingOdds(id,spot){
 if(!spot)return 1;
 const match=spot.near.some(f=>f.id===id);
 return (match?2.45:1)*(!spot.level?1:[2.85,.78,.26][Math.abs(spot.level-feedingLayer(id))]);
}
function settleLure(c){
 const spot=waterColumn(c);
 c.layer=spot.level;c.bottomDepth=spot.bed;c.baitMeters=spot.y;
 c.range=Math.hypot(me.x-c.x,me.z-c.z);c.bait=life.gear.bait;
 c.shoal=spot.near.length>0;
 c.matched=c.layer>0&&c.fish&&feedingLayer(c.fish.id)===c.layer;
 const factor=(c.matched?.76:c.layer&&c.method==="float"?1.13:1)*(c.shoal?.77:1);
 c.bite=Math.max(c.method==="spin"?1.74:2.45,c.bite*factor);
 c.focus=0;c.stamina=1;c.cleanTime=0;c.fightTime=0;
}
function twitchLure(){
 const c=cast;
 if(!c||phase!=="wait"||c.snagged||c.alert||c.method==="spin"||c.twitch||!c.fish)return;
 c.twitch=true;c.pulseAt=c.age;sound.play("nibble");
 if(c.bite-c.age>1.16){
  c.focus=1;c.bite=Math.max(c.age+1.09,c.bite-.92);c.nudged=true;
 }else{
  c.bite+=.82;c.disturbed=true;c.focus=0;
 }
 updateHUD();sceneTick=-1;
}
function tapping(c){
 if(!c||phase!=="wait"||c.snagged||!c.fish||c.escape!=null)return 0;
 const a=c.bite-c.age;
 const pulse=(t,w)=>Math.exp(-(((a-t)/w)**2));
 return pulse(1.05,.121)*.74+pulse(.56,.103)+pulse(.34,.067)*.41;
}
function nibbleTick(c){
 if(phase!=="wait"||!c.fish||c.snagged)return;
 const dt=c.bite-c.age;
 if(dt<1.17&&!c.previewed){c.previewed=true;sound.play("nibble");updateHUD();}
 if(dt<.62&&!c.dipped){c.dipped=true;sound.play("nibble");}
}
function hookTiming(c){
 const fraction=(c.age-c.bite)/fightProfile(c).window;
 return fraction<.115?"early":fraction<.56?"perfect":"late";
}
function strike(c){
 buzzRod(68);c.grade=hookTiming(c);
 c.bonus=c.grade==="perfect"?.092:0;c.progress=Math.max(c.progress,c.bonus);
 c.tension=c.grade==="perfect"?.47:c.grade==="late"?.41:.52;
 c.stamina=1;c.fightTime=0;c.cleanTime=0;
}
function tireFish(c,dt,q){
 const clean=c.tension>=q.low&&c.tension<=q.high;
 c.cleanTime=(c.cleanTime||0)+(clean?dt:0);
 c.fightTime=(c.fightTime||0)+dt;
 const effort=clean?(held?.183:.073):c.tension<q.low?-.078:0;
 c.stamina=sat((c.stamina??1)-dt*effort*(1-.38*q.load));
 if(c.stamina<.36&&!c.windDown){c.windDown=true;rigSound("nibble");}
}
function dayGoal(){
 const ids=lake().fish.filter(id=>id!=="sum"&&fish[id][5]!=="błystka");
 const id=ids[(life.day-1+life.lake)%ids.length],key=life.lake+"/"+life.day;
 return {key,id,won:life.lastTargets?.[life.lake]===key};
}
function recordAngling(c){
 const e=c.fish,prev=life.records?.[e.id]?.mass||0;
 const clean=Math.round(100*(c.cleanTime||0)/Math.max(.01,c.fightTime||0));
 const goal=dayGoal(),won=e.id===goal.id&&!goal.won;
 if(won){life.lastTargets??={};life.lastTargets[life.lake]=goal.key;}
 const extra=(c.grade==="perfect"?2:0)+(c.nudged?1:0)+(clean>=70?2:0)+(won?8:0);
 life.xp+=extra;
 e.session={grade:c.grade,extra,clean,won,record:e.mass>prev,seconds:(c.fightAge||0).toFixed(1),depth:c.baitMeters,range:c.range};
 if(e.mass>prev){
  life.records??={};
  life.records[e.id]={mass:e.mass,lake:life.lake,day:life.day,clock:clockText(),bait:c.bait||life.gear.bait};
 }
}
function depthPanel(){
 const t=targetPoint(),valid=t.valid,level=strikeLayer(),locked=life.summer.method==="bottom";
 const water=valid?waterColumn(t):null;
 const ids=eligibleFish(1-ratio(t.x,t.z),me.aboard).filter(id=>!level||feedingLayer(id)===level);
 const names=ids.slice(0,4).map(id=>ui(fish[id][0])).join(" · ");
 return '<section class="waterCard"><h3>'+L("Głębokość przynęty","Bait depth")+'</h3>'+
 (locked?'<p>'+L("Zestaw gruntowy leży na dnie.","A bottom rig rests on the bed.")+'</p>':chipBar(strata().map((name,i)=>[i,name]),level,"layer"))+
 (valid?'<div class="depthTrack"><i style="left:'+Math.round(100*water.y/water.bed)+'%"></i></div><div class="depthText"><b>'+metric(water.y)+'</b><span>'+L("Dno","Bed")+' · '+metric(water.bed)+'</span></div><small>'+
 (water.near.length?L("Ławica w zasięgu. ","Shoal in range. "):"")+(names?L("Teraz żerują ","Feeding now ")+names:L("Zmień głębokość lub porę dnia.","Try a different depth or time."))+'</small>':'<p>'+L("Wyceluj w wodę, by zmierzyć głębokość.","Aim at open water to measure depth.")+'</p>')+'</section>';
}
function anglingAction(op,id){
 if(op==="twitch"){twitchLure();return true;}
 if(op==="layer"){
  if(phase==="idle"&&life.summer.method!=="bottom"&&[0,1,2,3].includes(+id)){
   life.presentation=+id;save();drawBook();updateHUD();
  }return true;
 }
 if(op==="records"){openBook("records");return true;}
 return false;
}
function fishingLog(){
 const goal=dayGoal(),f=fish[goal.id],best=Object.entries(life.records||{}).filter(([id])=>fish[id]).sort((a,b)=>b[1].mass-a[1].mass);
 return '<div class="tripTitle"><small>'+L("GATUNEK DNIA","DAILY TARGET")+'</small><h3>'+ui(f[0])+' · '+(goal.won?L("Złowiono","Caught"):"+8 XP")+'</h3>'+ui(stock[f[5]][0])+" · "+strata()[feedingLayer(goal.id)]+' · '+f[4].split(" ").map(ui).join(" / ")+'</div>'+
 '<h3>'+L("Rekordy gatunków","Species records")+' · '+best.length+'</h3>'+
 (best.length?best.map(([id,r])=>row(ui(fish[id][0]),ui(lakes[r.lake].name)+" · "+r.clock+" · "+ui(stock[r.bait][0]),'<b>'+kg(r.mass)+'</b>')).join(""):'<p>'+L("Pierwszy połów zapisze się tutaj. Wypuszczone ryby też się liczą.","Your first catch will appear here. Released fish count too.")+'</p>');
}
function catchReport(){
 const r=latest?.session;if(!r)return "";
 let grades={perfect:L("Idealne zacięcie","Perfect strike"),early:L("Szybkie zacięcie","Quick strike"),late:L("Późne zacięcie","Late strike")};
 const labels=[r.record?L("Rekord gatunku","Personal best"):"",r.won?L("Gatunek dnia","Daily target"):"",grades[r.grade],r.extra?"+"+r.extra+" XP":""].filter(Boolean);
 return '<section class="catchReport">'+(labels.length?'<b>'+labels.join(" · ")+'</b>':"")+'<div>'+L("Hol","Fight")+" "+r.seconds+" s · "+L("W zielonym polu","In the green")+" "+r.clean+"%"+(r.depth?" · "+L("Przynęta","Bait")+" "+metric(r.depth):"")+'</div></section>';
}
function anglingHUD(){
 const c=cast,cmd=$("twitch"),bar=$("hookGauge");
 cmd.hidden=true;bar.hidden=true;
 if(trophy||me.room||me.driving||me.cycling||life.rodStowed)return;
 if(phase==="idle"){
  const t=targetPoint();
  if(t.valid){
   const bed=depthAt(t.x,t.z);
   $("baitBtn").textContent=ui(stock[life.gear.bait][0])+" · "+metric(baitDepth(bed,strikeLayer()));
  }
  return;
 }
 if(!c||c.netted||c.snagged)return;
 const info=$("fightProgress"),label=$("fishStatus");
 if(phase==="wait"){
  const tap=c.fish&&c.bite-c.age<1.17;
  cmd.hidden=!!(c.twitch||!c.fish||c.method==="spin");
  if(tap){
   label.textContent=L("Skubie…","Nibbling…");
   info.textContent=c.method==="spin"?L("Prowadź dalej","Keep retrieving"):L("Poczekaj na branie","Wait for the bite");
  }else if(c.method!=="spin"){
   info.textContent=c.disturbed?L("Ryba się spłoszyła","Fish startled"):c.nudged?L("Przynęta w ruchu","Bait moving"):c.shoal?L("Blisko ławicy","Near a shoal"):c.baitMeters?L("Przynęta","Bait")+" · "+metric(c.baitMeters):"";
  }
 }
 if(phase==="bite"){
  bar.hidden=false;$("hookPin").style.left=100*sat((c.age-c.bite)/fightProfile(c).window)+"%";
  info.textContent=hookTiming(c)==="early"?L("Celuj w złote pole","Aim for the gold"):hookTiming(c)==="perfect"?L("Zatnij teraz!","Strike now!"):L("Szybko, zatnij!","Strike quickly!");
 }
 if(phase==="fight"){
  const q=fightProfile(c),rush=q.pull>.63&&c.stamina>.4;
  const command=c.tension>q.high?L("Odpuść","Ease off"):c.tension<q.low?L("Zwijaj","Reel"):rush?L("Zryw","Run"):c.stamina<.36?L("Słabnie","Tiring"):L("Równo","Steady");
  info.textContent=Math.floor(c.progress*100)+"% · "+command;
  label.textContent+=(c.grade==="perfect"&&c.fightAge<.8?"  ★":"")+"  ·  "+Math.round((c.stamina??1)*100)+"% "+L("sił","power");
 }
}
titles.records="Dziennik połowów";
addEnglish("Dziennik połowów|Catch log\nGatunek dnia|Daily target\nPodciągnij|Twitch\nUstawienia dźwięku|Audio settings");
titles.graphics="Grafika 3D";
addEnglish("Grafika 3D|3D graphics\nZapisy|Saves\nOdznaki|Badges\nDziennik|Logbook\nNa haczyku 3.0 — Tajemnice Głębin|Na haczyku 3.0 — Secrets of the Deep");
