// Na haczyku 2.0. The tackle on the bank has its own timer, signal and hook.
let releaseTime=-1,shoreEcho=[],lastPing=-1,depthLayer=true;
const hasAuto=()=>life.owned.includes("kombi")||life.owned.includes("4x4");
const isSUV=()=>life.owned.includes("4x4")&&life.vehicle!=="kombi";
function freeTrip(){
 const d=newLife();
 Object.assign(d,{free:true,worldScale,openLakes:[0,1,2],owned:Object.keys(stock),vehicle:"4x4",cash:500,tutorial:false,firstBoat:false});
 Object.assign(d.gear,{boat:"silnik",rod:"glebia",reel:"wicher",line:"mocna",hook:"kuty"});
 Object.assign(d.summer,{card:true,hunger:0,thirst:0,houses:{0:"owned",1:"owned",2:"owned"},feed:99});
 return d;
}
function refreshFree(){life.energy=100;Object.assign(life.summer,{thirst:0,hunger:0,wet:0,temp:36.7});}
function switchTrip(){
 if(eng?.unavailable){openBook("graphics");return;}
 if(!inMenu)return;
 sound.start();
 if(started&&!save()){say(L("Nie udało się zapisać gry.","Save failed."));return;}
 const free=!life.free;
 saveID=free?holidayID:careerID;
 const old=readLife(saveID);
 restoreAdventure(old||(free?freeTrip():newLife()));
 if(free&&!old)openBook("expedition");
}
function toggleChair(){
 if(me.aboard||me.cycling||me.driving||me.room||trophy||phase==="fight"||phase==="bite")return;
 me.chair=!me.chair;me.seatYaw=cam;keys.clear();resetStick();sceneTick=-1;save();updateHUD();
}
function validSpare(s){return !!s&&Number.isFinite(s.age)&&Number.isFinite(s.bite)&&!!castPath(s.x,s.z)&&(!s.fish||!!fish[s.fish.id]);}
function ringBite(n,preview=false){
 const f=n===1?995:1610;if(!preview)buzzRod([90,70,130]);
 if(life.bells===false&&!preview)return;
 for(let j=0;j<n+1;j++)sound.tone(f,f+34,.116,.17,.155*j,"sine","bells");
}
function secondRod(){
 if(isIce()||trophy||!cast||!["wait","bite"].includes(phase)||cast.snagged||cast.method==="spin")return;
 if(life.spare){
  const next=life.spare;
  life.spare=cast;cast=next;phase=cast.alert?"bite":"wait";held=false;
  life.spare.alert=life.spare.age>=life.spare.bite;
  if(life.spare.alert)life.spare.bite=life.spare.age;
  if(phase==="bite"){cast.age=Math.min(cast.age,cast.bite+fightProfile(cast).window*.97);act();}
 }else{
  if(phase!=="wait")return;
  const r=Math.hypot(me.x-cast.x,me.z-cast.z),a=Math.atan2(cast.x-me.x,me.z-cast.z);
  let p;
  for(const off of [-.27,.27,-.14,.14,-.07,.07]){
   const x=me.x+r*Math.sin(a+off),z=me.z-r*Math.cos(a+off),path=castPath(x,z);
   if(path){p={x,z,...path};break;}
  }
  if(!p){say(L("Brak miejsca na drugi zestaw.","No room for another line."));return;}
  const id=pickFish(1-ratio(p.x,p.z),me.aboard,p);
  life.spare={...p,number:cast.number===2?1:2,age:0,bite:5.7+Math.random()*5.6,fish:id?spawnCatch(id):null,
   tension:.52,progress:0,risk:0,fightAge:0,method:cast.method,retrieve:0};settleLure(life.spare);
  sound.play("cast");
 }
 sceneTick=-1;save();updateHUD();cv.focus({preventScroll:true});
}
function endLine(){
 const next=life.spare;life.spare=null;resetCast();
 if(next){cast=next;phase=cast.alert?"bite":"wait";if(cast.alert){cast.age=cast.bite;ringBite(cast.number);}}
}
function spareTick(dt){
 const s=life.spare;if(!s||!cast||trophy)return;
 s.age+=dt;
 if(s.age>s.bite&&!s.alert){
  if(!s.fish){life.spare=null;return;}
  s.alert=true;ringBite(s.number);
 }
 if(s.alert&&s.age>s.bite+12){life.spare=null;say(L("Ryba zeszła z odłożonej wędki.","The fish escaped from the rod on the stand."));}
}
function steerFish(c,dt){
 const id=c.fish.id,t=c.fightAge,r=fishRanks[id],speed=1.03+fish[id][6]*1.45+(id==="szczupak"?.8:0);
 const dash=["szczupak","bolen","pstrag","sandacz"].includes(id);
 const deep=["sum","karp","lin","leszcz"].includes(id);
 const rhythm=deep?.70:dash?1.13:1;
 const surge=dash?.72+.36*Math.sin(2.3*t)**4:deep?.89:1;
 c.run=(.61+.39*(c.stamina??1))*Math.sin(t*speed*rhythm+fish[id][6]*8)*(.44+.1*r)*surge;
 const input=sat(Number(keys.has("KeyD")||keys.has("ArrowRight"))-Number(keys.has("KeyA")||keys.has("ArrowLeft"))+stick.x,-1,1);
 c.lean=lerp(c.lean||0,input,1-Math.exp(-dt*8));
 const correction=-c.lean*c.run;
 const wave=(t+(dash?.18:.38))%(dash?2.45:r>2?3.3:4.7);
 c.jump=wave<.62&&!["sum","wegorz","leszcz","lin"].includes(id)&&c.progress<.85?4*wave/.62*(1-wave/.62)*(.23+.09*r):0;
 if((c.prevAir||0)>.01&&c.jump<=.01)sound.play("water");c.prevAir=c.jump;
 return {strain:.04*Math.abs(c.run)-correction*.12,efficiency:sat(.97+.67*correction-(r>=4?.20:0),.32,1.56)};
}
function fishRun(c){
 const length=Math.hypot(c.x-me.x,c.z-me.z)||1;
 const d=phase==="fight"&&!c.netted?(c.run||0)*Math.min(2.4,length*.24)*(1-.9*c.progress):0;
 const x=d*(me.z-c.z)/length,z=d*(c.x-me.x)/length;
 const f=reelFraction();
 return fishingWater(lerp(c.x,me.x,f)+x,lerp(c.z,me.z,f)+z,.11)?{x,z,height:c.jump||0}:{x:0,z:0,height:0};
}
function releaseCatch(){
 const i=life.fish.lastIndexOf(latest);
 if(i<0||where!=="catch")return;
 life.fish.splice(i,1);life.released=(life.released||0)+1;
 if(life.released%3===0)life.summer.honour++;
 trophy=latest;releaseTime=0;closeBook();sceneTick=-1;save();
}
// Separate the forearms from the fish at the waterline and animate both meshes.
function releasePose(m,p,eye,forward,up){
 const t=releaseTime,lower=easeWalk(sat(t/1.12)),swim=sat((t-1.10)/1.07);
 const reach=.105*lower;
 for(let i=0;i<p.data.length;i+=9){
  const v=p.data,body=i<p.fishEnd,x=v[i],y=v[i+1],z=v[i+2];
  const sign=x<0?-1:1,tail=sat((x-.09)*4);
  const a=body?0:swim;
  m.data.push(x+(body?-swim*1.58:sign*a*.35),y+.017*lower-(body?swim*.18:a*.55),
   z-reach+(body?-swim*.62+tail*.086*Math.sin(t*21)*lower:a*(reach+.24)),
   v[i+3],v[i+4],v[i+5],v[i+6],v[i+7],v[i+8]);
 }
}
function tripTick(dt){
 if(releaseTime>=0){
  if(releaseTime<1.10&&releaseTime+dt>=1.10){sound.play("water");soundBurst(690,290,.48,.18);}
  releaseTime+=dt;if(releaseTime>2.2){releaseTime=-1;trophy=null;latest=null;updateHUD();say(L("Ryba wróciła do jeziora.","Fish released."));}
 }
 if(life.free)refreshFree();
 if(me.aboard&&life.sonar!==false&&(elapsed-lastPing>.2||lastPing>elapsed)){lastPing=elapsed;pingLake();}
}
function tripKey(k){
 if(releaseTime>=0)return true;
 if(k==="KeyQ")secondRod();
 else if(k==="KeyF")toggleChair();
 else if(k==="KeyG"&&me.driving&&isSUV())tripAction("low");
 else if(k==="KeyJ")openBook("expedition");
 else return false;
 return true;
}
function tripAction(op,id){
 if(releaseTime>=0&&!inMenu&&op!=="back")return true;
 switch(op){
 case "mode":switchTrip();return true;
 case "spare":secondRod();return true;
 case "unrig":life.spare=null;updateHUD();save();return true;
 case "chair":if(book.open)closeBook();toggleChair();return true;
 case "release":releaseCatch();return true;
 case "low":life.lowGear=!life.lowGear;break;
 case "bell":life.bells=life.bells===false;break;
 case "sonar":life.sonar=life.sonar===false;break;
 case "depth":depthLayer=!depthLayer;drawBook();return true;
 case "go":if(id==="retreat"){visitRetreat();return true;}return false;
 case "cabin":if(housing()==="owned"&&!me.aboard&&phase==="idle")visitRetreat(true);return true;
 case "vehicle":
  if(me.driving||!life.owned.includes(id)||!["kombi","4x4"].includes(id))return true;
  life.vehicle=id;break;
 case "suv":
  if(where!=="town"||life.cash<3200||life.owned.includes("4x4"))return true;
  life.cash-=3200;life.owned.push("4x4");life.vehicle="4x4";life.summer.parked=garagePoint();sound.play("buy");break;
 case "weather":
  if(!life.free)return true;
  life.weatherPreset=Number(id);break;
 case "hour":if(!life.free||phase!=="idle")return true;life.time=Number(id);break;
 default:return false;
 }
 save();if(book.open)drawBook();updateHUD();sceneTick=-1;return true;
}
function tripBook(html){
 const two=L("Dwie wędki","Two rods"),tips=L("Zarzuć spławik lub grunt. Po opadnięciu zestawu naciśnij Q, żeby zarzucić drugą wędkę. Kolejne Q przełącza wędki lub od razu zacina branie na odłożonej. Podczas holu masz 12 s na drugie branie.","Cast a float or bottom rig, then use Q to add a second rod. Use Q to swap rods or strike a bite on the other line. A second bite lasts 12 seconds while you reel.");
 const guide=row(two,tips)+row(L("Kierunek holu","Steering"),L("Trzymaj A lub D zgodnie ze strzałką, przeciwnie do ucieczki ryby. Na telefonie użyj drążka. Zwalniaj kołowrotek przy skokach napięcia.","Hold A or D in the arrow direction, against the fish. Use the joystick on mobile. Ease off when tension rises."))+
 row(L("Podwodny świat","Underwater"),L("Z łodzi obserwuj profil dna i echa ryb w promieniu 8 m. Na mapie włącz izobaty. Co trzecia wypuszczona ryba daje reputację.","View the bottom and echoes within 8 m on a boat. Toggle depth contours on the map. Every third release earns reputation."));
 if(where==="expedition"){
  html='<section class="tripTitle"><small>NA HACZYKU  /  3.0</small><h3>'+L("Tajemnice Głębin","Secrets of the Deep")+'</h3>'+L(life.free?"Tryb swobodny · osobny zapis, bez głodu, pragnienia i zmęczenia.":"Kariera · postęp i zakupy zapisują się osobno.",life.free?"Free fishing · separate save, no hunger, thirst or fatigue.":"Career · separate progress and purchases.")+'</section>';
  html+=tripLinks()+row(L("Fotel nad wodą","Fishing chair"),L("F · usiądź lub wstań","F · sit or stand"),btn(me.chair?L("Wstań","Stand up"):L("Usiądź","Sit down"),"chair",me.aboard||me.room||me.driving||me.cycling||!!trophy||["fight","bite"].includes(phase)))+
   row(L("Sygnalizatory brań","Bite alarms"),L("Wędka 1 · dwa sygnały, wędka 2 · trzy","Rod 1 · two beeps, rod 2 · three"),btn(life.bells===false?L("Włącz","Enable"):L("Wycisz","Mute"),"bell"))+
   row(L("Echosonda","Sonar"),L("Automatycznie po wejściu do łodzi","Automatic on board"),btn(life.sonar===false?L("Włącz","Enable"):L("Wyłącz","Disable"),"sonar"));
  if(life.free){
   html+='<h3>'+L("Pora dnia","Time of day")+'</h3>'+chipBar([[5,"05:00"],[12,"12:00"],[18,"18:00"],[22,"22:00"]],Math.floor(life.time),"hour")+
    '<h3>'+L("Pogoda","Weather")+'</h3>'+chipBar([[-1,L("Zmienna","Dynamic")],...skyTypes.map((p,i)=>[i,ui(p.name)])],life.weatherPreset??-1,"weather");
  }
  html+=guide+btn(L("Wracaj nad wodę","Back to the lake"),"back",false,"solid");
 }
 if(where==="guide"&&guideTab==="start")html+=guide+row("3.0",L("J · ustawienia wyprawy. F · fotel. Na placu kupisz terenówkę 4×4. C · wsiądź, G · reduktor. Własny domek i pomost znajdziesz na mapie.","J · settings. F · chair. Buy the 4×4 at the square. C · enter, G · low gear. Find your cottage and pier on the map."));
 if(where==="catch"&&life.fish.includes(latest))html+='<div class="center">'+btn(L("Wypuść do jeziora","Release fish"),"release",false,"solid")+'</div>';
 if(where==="town"||where==="phone"||where==="bag"&&bagTab==="gear"){
  if(life.owned.includes("4x4"))html+=row(L("Terenówka 4×4","Off-road 4×4"),L("C · wsiądź, G · reduktor","C · enter, G · low gear"),btn("4×4","vehicle|4x4",isSUV()||me.driving)+(life.owned.includes("kombi")?btn("Kombi","vehicle|kombi",!isSUV()||me.driving):""));
  else if(where==="town")html+=row(L("Terenówka 4×4","Off-road 4×4"),L("Napęd na cztery koła i reduktor terenowy","Four-wheel drive with low range"),btn("3200 zł","suv",life.cash<3200));
 }
 if(where==="expedition")html+=row(L("Dźwięk","Audio"),L("Głośność otoczenia i sprzętu","Ambient and equipment volume"),btn(L("Ustawienia","Settings"),"open|mix"))+row(L("Dziennik połowów","Catch log"),L("Gatunek dnia i rekordy","Daily target and records"),btn(L("Otwórz","Open"),"records"));
 if(where==="guide"&&guideTab==="start")html='<div class="tripTitle"><h3>'+L("Czytaj wodę","Read the water")+'</h3>'+L("Dotknij przynęty przy suwaku, żeby ustawić głębokość. Celuj obok ławicy. Podciągnij przynętę raz przed skubaniem. Na skubnięcia jeszcze nie reaguj. Zatnij w złotym polu. W holu pilnuj zielonego pola i prowadź wędkę zgodnie ze strzałką. Procent sił u góry dotyczy ryby.","Tap your bait to set depth. Aim near a shoal. Twitch once before a nibble. Wait through the nibbles, then strike in the gold. Keep tension green and steer with the arrow. Power shows remaining fish stamina.")+'</div>'+html;
 if(where==="catch")html+=catchReport();
 if(where==="cottage"&&housing()==="owned")html=homeRow()+html;
 if(where==="fresh"&&life.free)html='<p>'+L("Zastąpić automatyczny zapis trybu swobodnego? Kariera pozostanie bez zmian.","Replace the free fishing autosave? Career will not change.")+'</p>'+btn(L("Od nowa","Restart"),"restart",false,"solid");
 return html;
}
function tripHUD(){
 const s=life.spare,b=$("spareRod"),a=$("tripButton"),g=$("game");
 a.hidden=!!me.room||!!trophy;
 if(!me.aboard&&housing()==="owned"&&privatePier(me.x,me.z))$("location").textContent=L("Mój pomost","Private pier")+" · "+ui(weatherAt().name);
 g.classList.toggle("relaxed",!!life.free);
 g.classList.toggle("releasing",releaseTime>=0);
 g.classList.toggle("duel",phase==="fight");
 if(me.chair&&!trophy){$("interact").hidden=phase!=="idle";$("interact").textContent=L("Wstań · F","Stand · F");$("ride").hidden=true;}
 if(trophy){$("fightInfo").hidden=true;$("dragBar").hidden=true;}
 if(me.driving&&isSUV())$("location").textContent+=life.lowGear?" · 4L":" · 4H";
 $("lowGear").hidden=!me.driving||!isSUV();$("lowGear").textContent=life.lowGear?"4L → 4H":"4H → 4L";
 b.hidden=isIce()||!!trophy||!cast||cast.method==="spin"||cast.snagged||(!s&&phase!=="wait");
 b.disabled=phase==="fight";b.classList.toggle("alarm",!!s?.alert);
 $("foldRod").hidden=!s||!!trophy||phase==="fight";
 b.textContent=s?(s.alert?L("Branie! ","Strike! ")+s.number+" · "+Math.ceil(12+s.bite-s.age)+" s":L("Wędka ","Rod ")+s.number+" · Q"):L("+ Druga wędka · Q","+ Second rod · Q");
 if(cast&&phase==="fight"&&!cast.netted){
  const dir=(cast.run||0)>.12?"← A":(cast.run||0)<-.12?"D →":"•";
  $("fishStatus").textContent=dir+"   "+L("Hol","Reel")+" "+(cast.number||1);
  $("pad").hidden=false;
 }
 if(phase==="bite")$("fishStatus").textContent=L("Branie · wędka ","Bite · rod ")+(cast.number||1);
 if(phase==="wait"&&s)$("fishStatus").textContent=L("W ręku · wędka ","Active rod ")+(cast.number||1);
 $("echo").hidden=!me.aboard||life.sonar===false||!!trophy||phase!=="idle";
 if(!$("echo").hidden)drawEcho();
}
titles.expedition="Wyprawa";
addEnglish("Terenówka 4×4|Off-road 4×4\nReduktor i napęd na cztery koła|Low range and four-wheel drive\nWyprawa|Trip\nTryb swobodny|Free fishing\nZwiń drugą wędkę|Retrieve spare rod\nKariera|Career\nUstawienia wyprawy|Trip settings");
