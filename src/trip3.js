let birdsScared=-12;
function tossMoment(c){return c.ice?-12:elapsed;}
function fright(t){return Math.max(0,Math.sin(Math.PI*sat((t-birdsScared)/3.3)));}
const survivalID="przystan-outdoor-v3";
const tripNames={trip3:"Tajemnice Głębin",service:"Warsztat",myths:"Wielka piątka",pro:"Liga wędkarska",outdoor:"Biwak",decor:"Domek i garaż",duo:"Wspólne łowienie"};
Object.assign(titles,tripNames);
addEnglish(`Tajemnice Głębin|Secrets of the Deep
Warsztat|Workshop
Wielka piątka|The big five
Liga wędkarska|Fishing league
Biwak|Wild camp
Domek i garaż|Cabin and garage
Wspólne łowienie|Fish together
Wiosna|Spring
Lato|Summer
Jesień|Autumn
Zima|Winter
Pod wodą|Dive
Pokaż interfejs|Show interface`);
const tripStyles=()=>[["classic",L("Klasyczny","Classic")],["expert",L("Ekspert","Expert")],["relax",L("Relaks","Relax")],["league",L("Zawodowiec","Pro")]];
function tripLinks(){
 return '<div class="tripHub">'+["trip3","myths","outdoor","service","decor","duo","pro"].map(k=>btn(ui(titles[k]),"open|"+k)).join("")+'</div>';
}
const hab=()=>life.bivouac;
const nearTent=()=>hab()?.lake===life.lake&&Math.hypot(me.x-hab().x,me.z-hab().z)<5.5;
function canPitch(){
 if(me.aboard||me.cycling||me.driving||me.room||me.chair||inMenu||phase!=="idle")return false;
 const x=me.x+Math.sin(cam)*2.6,z=me.z-Math.cos(cam)*2.6;
 for(let a=0;a<6.25;a+=.6){
  const u=x+1.52*Math.cos(a),d=z+1.52*Math.sin(a);
  if(walkHeight(u,d)==null||lakeWater(u,d,.01)||nearHouse(u,d,1)||Math.abs(landY(u,d)-landY(x,z))>.84)return false;
 }
 const h={x,z,y:landY(x,z),a:cam+Math.PI,lake:life.lake},height=bivouacBase(h);
 for(const [u,w] of [[0,0],[-1.6,-1.46],[1.6,-1.46],[-1.12,1],[1.12,1],[1.81,0],[2.30,0],[1.56,.43],[1.56,-.43]]){
  const X=x+Math.cos(h.a)*u-Math.sin(h.a)*w,Z=z+Math.sin(h.a)*u+Math.cos(h.a)*w;
  if(walkHeight(X,Z)==null||lakeWater(X,Z)||privatePier(X,Z,.25)||reedHit(X,Z,.25)||nearHouse(X,Z,.25)||Math.abs(height(u,w)-h.y)>.39)return false;
  if(u>1.5&&w>-.5&&Math.abs(height(u,w)-height(1.81,0))>.12)return false;
  if(Math.hypot(X-v.camp.x,Z-v.camp.z)<1.1||Math.hypot(X-v.camp.x-1.79,Z-v.camp.z-.38)<.85||Math.hypot(X-v.camp.x+2.5,Z-v.camp.z)<1.88||Math.hypot(X-v.camp.x+4,Z-v.camp.z-3.7)<1.61)return false;
 }
 return h;
}
function nowHour(){return life.day*24+life.time;}
function campPanel(){
 const h=hab(),here=nearTent(),hot=here&&h.until>nowHour(),s=life.survival;
 const goal=s?'<section class="tripTitle"><small>72 H</small><h3>'+L("Wyprawa survivalowa","Survival")+'</h3>'+
 (s.done?s.message:L("Złów 6 ryb i upiecz 3 posiłki. Przetrwaj trzy doby bez wyczerpania. Woda i jedzenie są ograniczone.","Catch 6 fish, cook 3 and last three days. Keep your energy up. Food and water are limited."))+
 '<p>'+Math.max(0,Math.ceil(s.end-nowHour()))+' h · '+s.fish+'/6 · '+s.cooked+'/3 · '+L("Energia","Energy")+" "+Math.round(life.energy)+'%</p></section>':"";
 return goal+row(L("Namiot","Tent"),here?L("Obóz w zasięgu","At camp"):L("Znajdź płaskie, suche miejsce. Stań dwa kroki przed nim.","Face a flat, dry patch of land."),btn(here?L("Zwiń","Pack"):L("Rozstaw","Pitch"),"camp3|pitch",!here&&!canPitch()))+
 (h&&!here?row(ui(lakes[h.lake].name),h.lake===life.lake?metric(Math.hypot(h.x-me.x,h.z-me.z)):"",btn(L("Wróć do namiotu","Go to tent"),"camp3|return",h.lake!==life.lake||phase!=="idle"||inMenu||me.aboard||me.room||me.driving||me.cycling)):"")+
 row(L("Ognisko","Campfire"),hot?Math.ceil((h.until-nowHour())*60)+" min":L("Płonie przez 4 godziny.","Burns for 4 hours."),btn(hot?L("Zgaś","Put out"):L("Rozpal","Light"),"camp3|fire",!here))+
 row(L("Kawa z kociołka","Camp coffee"),L("1 woda · +25 energii","1 water · +25 energy"),btn(L("Zaparz","Brew"),"camp3|coffee",!hot||!life.summer.water))+
 row(L("Ryba na ogniu","Fire-roasted fish"),L("Upiecz ostatnią złowioną rybę.","Cook your most recent catch."),btn(L("Piecz","Cook"),"camp3|cook",!hot||!life.fish.length))+
 row(L("Zapas wody","Water supply"),"× "+life.summer.water,btn(L("Zagotuj wodę","Boil water"),"camp3|water",!hot||life.summer.water>=4))+
 row(L("Sen w namiocie","Rest in tent"),"6 h · +52",btn(L("Śpij","Sleep"),"camp3|rest",!here))+btn(L("Prowiant","Supplies"),"open|bag");
}
function servicePanel(){
 const health=gearHealth(),items={rod:L("Blank wędki","Rod blank"),hook:L("Ostrze haczyka","Hook point"),line:L("Żyłka","Line"),reel:L("Kołowrotek","Reel")};
 return '<p>'+L("Zużyta żyłka gorzej znosi przeciążenia. Serwis przywraca sprawność całego zestawu.","Worn line breaks under shorter strain. Service restores all equipment.")+'</p>'+
 Object.entries(health).map(([k,v])=>row(items[k],Math.ceil(v)+"%",'<progress value="'+v+'" max="100"></progress>')).join("")+
 btn(life.free||life.cash<5?L("Napraw w 1 h","Repair in 1 h"):L("Serwis · 5 zł","Service · 5 zł"),"maintain",phase!=="idle","solid");
}
function modePanel(){
 const s=life.style||"classic",on=L("Wł.","On"),off=L("Wył.","Off");
 const toggle=(id,title,help,value)=>row(title,help,btn(value?on:off,"option|"+id,phase!=="idle"||expertMode()&&["manualNet","dive"].includes(id),value?"solid":""));
 const tips={expert:L("Brak mierników holu i kamery. Czytaj ruch szczytówki. Z podbierakiem wykonujesz ręczny manewr.","No gauges or dive camera. Watch the rod. Land manually with an equipped net."),relax:L("Łagodniejszy hol i dłuższe brania. Ukryj interfejs klawiszem H lub dotknij przycisku poniżej.","Gentle fights and longer bites. Press H or use the button below."),league:L("Wyniki połowów budują pozycję w lidze. Wybierz sponsora w zakładce ligi.","Catches earn league points. Pick a sponsor on the league page."),classic:L("Obserwuj przynętę, zatnij w złotym polu i prowadź rybę w zielonej strefie.","Watch the bait. Strike in gold and reel in green.")};
 return '<div class="tripTitle"><small>NA HACZYKU  /  3.2.2</small><h3>'+ui(lake().region)+' · '+ui(seasonNames[season()])+'</h3>'+ (life.survival?L("Biwak · 72 godziny","Camp · 72 hours"):tips[s])+'</div>'+
 (life.survival?"":chipBar(tripStyles(),s,"style"))+
 (zen()?btn(L("Ukryj interfejs","Hide controls"),"hidehud",inMenu):"")+
 '<h3>'+L("Pora roku","Season")+'</h3>'+chipBar(seasonNames.map((x,i)=>[i,ui(x)]),season(),"season")+
 (isIce()?'<p>'+L("Wejdź na lód w grze i ustaw się przy przeręblu. Zestaw trafia pionowo pod lód. By zmienić porę roku, wróć na brzeg.","Walk onto the in-game ice. The rig drops through the hole. Return to shore to change seasons.")+'</p>':"")+
 tripLinks().replace(btn(ui(titles.trip3),"open|trip3"),"")+
 row(L("Wyprawa survivalowa","Survival"),L("3 dni · osobny zapis · skromny ekwipunek","3 days · separate save · basic gear"),btn(life.survival?L("Wróć do kariery","Return to career"):L("Wyrusz","Set out"),"survive",phase!=="idle"))+
 toggle("dive",L("Kamera podwodna","Underwater camera"),L("Włączaj przy każdym rzucie. W trakcie łowienia użyj I.","Auto dive after each cast. I toggles during fishing."),!!life.dive)+
 toggle("power",L("Siła rzutu","Power cast"),L("Przytrzymaj rzut i puść w złotym polu. Wiatr znosi zestaw.","Hold cast and release in gold. Wind shifts the landing."),!!life.power)+
 toggle("manualNet",L("Ręczne podbieranie","Manual net"),L("Od 82% wybierz podbierak. Ustaw obręcz drążkiem lub A i D. Podnieś, gdy ryba znajdzie się w środku.","From 82%, open the net. Align with the stick or A and D. Lift when the fish is inside."),!!life.manualNet||expertMode())+
 toggle("vibrate",L("Wibracje","Vibration"),L("Branie i przeciążenia, jeśli przeglądarka obsługuje wibracje.","Bites and strain on supported devices."),life.vibrate!==false);
}
function proPanel(){
 const p=life.pro||{round:0,score:0,bonus:0},r=p.round;
 return '<div class="tripTitle"><small>'+L("PUNKTY SEZONU","SEASON POINTS")+'</small><h3>'+p.score+' / '+([125,350,700][r]||700)+'</h3>'+[L("Liga regionalna","Regional league"),L("Liga krajowa","National league"),L("Mistrzostwa Polski","Polish championship"),L("Mistrz Polski","Polish champion")][r]+'</div>'+
 '<p>'+L("Zbieraj punkty za rozmiar i precyzję zacięcia. Odbierz nagrodę, by awansować. Sponsor płaci 12 zł za spełnienie warunku.","Size and timing earn points. Claim the prize to advance. A sponsor pays 12 zł per qualifying catch.")+'</p>'+
 (life.style!=="league"?btn(L("Graj w lidze","Enter league"),"style|league",!!life.survival||phase!=="idle","solid"):"")+
 row("Trzcina",L("70% holu w zielonym polu","70% in green"),btn(p.brand==="reed"?"✓":L("Podpisz","Sign"),"pro3|reed"))+
 row("Deep Pike",L("Ryba od 1,2 kg","Fish from 1.2 kg"),btn(p.brand==="pike"?"✓":L("Podpisz","Sign"),"pro3|pike"))+
 row(L("Zarobki sponsorskie","Sponsorship"),zl(p.bonus),r<3?btn(L("Odbierz","Claim")+" "+zl([75,185,420][r]),"pro3|claim",p.score<[125,350,700][r]):"");
}
function decorPanel(){
 const d=life.decor||0;
 return '<h3>'+L("Pies","Dog")+'</h3>'+chipBar([["camp",L("Do obozu","Camp")],["follow",L("Do mnie","Follow")],["stay",L("Zostań","Stay")],["boat",L("Na łódź","Board boat")]],life.dog||"camp","dog")+row(L("Własny pomost","Private pier"),housing()==="owned"?ui(lake().name):L("Kup domek, aby urządzić wnętrze.","Buy a cabin to decorate."),btn(L("Odwiedź","Visit"),"cabin",housing()!=="owned"||inMenu||phase!=="idle"))+
 '<h3>'+L("Wystrój i obicie foteli","Cabin and upholstery")+'</h3>'+chipBar([[0,L("Orzech","Walnut")],[1,L("Sosna","Pine")],[2,L("Grafit","Graphite")]],d,"decor3")+
 row(L("Garaż · silnik","Garage · engine"),L("Większa prędkość o 19%","19% faster"),btn(life.tuning?"✓":life.free?L("Ulepsz","Tune"):"125 zł","tuning",!hasAuto()||!!life.tuning||!life.free&&life.cash<125))+
 '<h3>'+L("Ściana trofeów i zdjęć","Trophy wall")+'</h3><div class="album">'+(life.album||[]).map(x=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x)?'<img alt="Foto" src="'+x+'">':"").join("")+'</div>'+
 '<p>'+L("Użyj aparatu P. Ostatnie cztery zdjęcia trafią do albumu.","Press P for a photo. Your four latest pictures appear here.")+'</p>'+fishingLog();
}
function tripPages(html){
 if(tripNames[where]){
  const panel={trip3:modePanel,service:servicePanel,pro:proPanel,duo:pairPanel,outdoor:campPanel,decor:decorPanel,
   myths:()=>mythFish.map(([id,l,m,name,req,tale])=>'<section class="tripTitle"><small>'+ui(lakes[l].name)+' · '+m+' kg</small><h3>'+(life.myths?.[id]?"✓ ":"")+name+'</h3>'+req+'<p>„'+tale+'”</p></section>').join("")};
  return panel[where]()+consentBack();
 }
 if(where==="catch"&&latest?.points)html+=row(ui(titles.pro),"+"+latest.points+" pkt");
 if(where==="bait")html+=row(L("Żywa przynęta","Live bait"),L("Mała rybka wabi drapieżniki zamiast zwykłej przynęty.","Use a minnow to attract predators."),btn(life.minnow?L("Zdejmij","Remove"):L("Załóż","Equip"),"option|minnow",phase!=="idle"||life.summer.method==="spin"));
 if(["phone","restaurant","cottage","camp"].includes(where))html+=tripLinks();
 return html;
}
function consentBack(){return '<div class="tripBack">'+btn(where==="trip3"?L("Gotowe","Done"):L("Wróć do ustawień","Back to settings"),where==="trip3"?"back":"open|trip3")+'</div>';}
function adventureAction(op,id){
 const idle=phase==="idle"&&!trophy;
 switch(op){
 case "duo":pairCall(id);return true;
 case "scope":if(cast&&!expertMode()){cast.scope=!cast.scope;sceneTick=-1;updateHUD();}return true;
 case "hidehud":if(!inMenu){bareScreen=!bareScreen;if(book.open)closeBook();updateHUD();}return true;
 case "net":if(!life.manualNet&&!expertMode())return false;scoop(cast);return true;
 case "style":if(!idle||life.survival||!tripStyles().some(a=>a[0]===id))return true;life.style=id;if(id==="expert")life.dive=false;break;
 case "season":
  if(!idle||me.aboard||me.driving||me.cycling||isIce()&&fishingWater(me.x,me.z,.01)){
   closeBook();say(L("Wróć na brzeg i zwiń zestaw.","Return to land and retrieve the line."));return true;
  }
  life.season=+id;if(isIce())life.summer.method="float";break;
 case "option":
  if(!idle)return true;life[id]=id==="vibrate"?life[id]===false:!life[id];
  if(id==="minnow"){rigShow=elapsed+1.9;closeBook();}break;
 case "survive":{
  if(!idle)return true;if(eng.unavailable){openBook("graphics");return true;}
  if(started&&!save())return true;
  const exit=!!life.survival;saveID=exit?careerID:survivalID;let next=readLife(saveID);
  if(!next||!exit&&next.survival?.done){
   next=newLife();if(!exit){next.cash=0;next.style="survival";next.survival={end:next.day*24+next.time+72,fish:0,cooked:0};next.summer.card=true;next.summer.water=2;}
  }
  restoreAdventure(next);if(!exit)openBook("outdoor");return true;
 }
 case "maintain":
  if(!idle)return true;if(life.free||life.cash<5)passTime(1);else life.cash-=5;
  delete life.health;break;
 case "pro3":{
  const p=life.pro??={round:0,score:0,bonus:0};
  if(id==="claim"){if(p.score>=[125,350,700][p.round]){life.cash+=[75,185,420][p.round++];life.summer.medals++;}}else p.brand=id;break;
 }
 case "decor3":life.decor=+id;eng.rebuild();break;
 case "tuning":if(hasAuto()&&!life.tuning&&(life.free||life.cash>=125)){if(!life.free)life.cash-=125;life.tuning=true;}break;
 case "dog":life.dog=id;life.stay=id==="stay"?{x:me.x+Math.cos(cam)*1.25,z:me.z+Math.sin(cam)*1.25,a:cam,lake:life.lake}:null;break;
 case "camp3":{
  if(!idle||inMenu)return true;
  const h=hab(),here=nearTent(),s=life.summer;
  if(id==="pitch"){const p=canPitch();if(here)delete life.bivouac;else if(p)life.bivouac=p;}
  else if(id==="return"&&h?.lake===life.lake&&!me.aboard&&!me.room&&!me.driving){Object.assign(me,{x:h.x,z:h.z,y:h.y});cam=h.a;closeBook();}
  else if(here){
   if(id==="fire")h.until=h.until>nowHour()?0:nowHour()+4;
   if(id==="rest"){passTime(6,true);life.energy=Math.min(100,life.energy+52);}
   if(h.until>nowHour()){
    if(id==="coffee"&&s.water){s.water--;passTime(.085);life.energy=Math.min(100,life.energy+25);s.thirst=Math.max(0,s.thirst-38);}
    if(id==="water"&&s.water<4){passTime(.25);s.water++;}
    if(id==="cook"&&life.fish.length){life.fish.pop();life.food.grilled++;passTime(.25);if(life.survival)life.survival.cooked++;}
   }
  }break;
 }
 default:return false;
 }
 save();if(book.open)drawBook();updateHUD();sceneTick=-1;return true;
}
function adventureHUD(){
 const c=cast,game=$("game"),scope=$("scope"),scoopBar=$("scoopBar");
 game.classList.toggle("deep3",!!deepView());game.classList.toggle("pro3",expertMode());
 game.classList.toggle("bare",bareScreen&&!inMenu);$("unhide").hidden=!bareScreen||inMenu;
 const diving=!!deepView();$("diveTag").hidden=!diving;
 scope.hidden=!!(expertMode()||!c||trophy||c.snagged||c.netted||c.scooping||phase==="throw");
 scope.textContent=diving?L("Na brzeg","Surface"):L("Pod wodą","Dive");
 if(diving)$("diveTag").textContent=L("KAMERA","CAMERA")+"  /  "+metric(c.baitMeters||.5);
 if(isIce()&&idleCast()&&targetPoint().valid)$("cast").firstElementChild.textContent=L("Opuść zestaw","Drop rig");
 if(expertMode()&&c&&!c.snagged){$("cast").style.background="";$("cast").firstElementChild.textContent=L("Wędka","Rod");$("floatLabel").textContent=L("Spławik","Float");}
 $("powerBar").hidden=!charging;
 if(charging){$("powerBar").firstElementChild.textContent=metric(Math.min(stat("rod"),Math.max(5,range*castPower())));$("powerBar").querySelector("i").style.left=100*sat((castPower()-.55)/.55)+"%";}
 scoopBar.hidden=!c?.scooping;
 if(c?.scooping){
  $("cast").firstElementChild.textContent=L("Podnieś","Lift");$("specialAction").hidden=true;$("dragBar").hidden=true;
  $("fishStatus").textContent=L("Naprowadź obręcz","Align net");$("fightProgress").textContent=L("Drążek lub A i D","Stick or A and D");
  scoopBar.style.setProperty?.("--fish",50+scoopTarget(c)*42+"%");scoopBar.style.setProperty?.("--net",50+c.scoopX*42+"%");
 }
 const hud=$("lakePulse");hud.hidden=inMenu||!!me.room||!!trophy||!idleCast()||expertMode();
 if(!hud.hidden)hud.textContent=pair?pair.peer?L("Razem","Team")+" · "+kg(pair.mass+pair.peer[8]):pair.code:
 life.survival?Math.max(0,Math.ceil(life.survival.end-nowHour()))+" h · "+life.survival.fish+"/6":ui(seasonNames[season()])+" · "+(isIce()?L("Przerębel","Ice hole"):(windOffset()>0?"→ ":"← ")+Math.abs(windOffset()*6).toFixed(1)+" m/s");
}
function idleCast(){return phase==="idle"&&!me.aboard&&!me.cycling&&!me.driving&&!life.rodStowed;}
function outdoorTick(dt){
 const s=life.survival;
 if(s&&!s.done&&(nowHour()>=s.end||life.energy<=0)){
  s.done=true;s.message=life.energy>0&&s.fish>=6&&s.cooked>=3?L("Ukończono wyprawę","Expedition complete"):L("Wyprawa zakończona bez kompletu celów.","Expedition objectives missed.");
  save();openBook("outdoor");
 }
 natureSound();
}
