// Persistent progress for each holiday. Keep all values serialisable for manual slots.
function newSummer(){
 return {hunger:5,thirst:9,wet:0,temp:36.7,water:2,feed:2,primed:false,drag:50,method:"float",
  card:false,checked:0,friends:{},seen:{},honour:0,houses:{},chests:[[],[],[]],boot:[],
  best:{},cup:null,medals:0,questDay:0};
}
const L=(pl,en)=>language==="en"?en:pl;
const methods={float:"Spławik",bottom:"Grunt",spin:"Spinning"};
const legends=[["leszcz","Mosiężny Król"],["szczupak","Zębaty z Trzcin"],["sum","Wąsacz spod Zapory"]];
const weekday=()=>((life.day-1)%7);
const weekNames=["Poniedziałek","Wtorek","Środa","Czwartek","Piątek","Sobota","Niedziela"];
const weekend=()=>weekday()>=5;
const timeAt=()=>life.day*24+life.time;
const housing=()=>life.summer.houses[life.lake];
const sheltered=()=>housing()==="owned"||Number(housing())>timeAt();
const friendId=i=>life.lake*2+i;
function anglerBond(i){
 const s=life.summer,k=friendId(i);
 if(s.seen[k]===life.day)return;
 s.seen[k]=life.day;s.friends[k]=(s.friends[k]||0)+1;s.honour++;
 if(s.friends[k]%3===0){s.feed+=2;say(L("Prezent od znajomego · 2 porcje zanęty","A friend's gift · 2 portions of groundbait"));}
}
function condition(hours,rest=false){
 if(life.free){refreshFree();return;}
 const s=life.summer,w=weatherAt(),inside=rest||me?.room||me?.driving;
 const exertion=me?.cycling?1.36:phase==="fight"?1.5:1;
 const change=rest?.44:exertion;
 s.hunger=sat(s.hunger+hours*4.5*change,0,100);
 s.thirst=sat(s.thirst+hours*6.8*change,0,100);
 const coat=life.gear.coat==="granat";
 s.wet=sat(s.wet+hours*(inside?-67:w.rain>.01?w.rain*(coat?6:62)-3:-19),0,100);
 const target=36.7+(inside?0:.19*Math.sin((life.time-8)*TAU/24)-s.wet*.017-.42*w.wind);
 s.temp=lerp(s.temp,target,1-Math.exp(-hours*1.6));
 if(!rest){
  const drain=(s.thirst>78?9:0)+(s.hunger>82?6:0)+(s.temp<35.8?8:0);
  life.energy=Math.max(0,life.energy-hours*drain);
 }
}
function vitalsPanel(){
 const s=life.summer;
 const dial=(title,value)=>'<div class="summerMeter">'+title+' <b>'+Math.round(value)+'%</b><i><u style="width:'+Math.ceil(value)+'%"></u></i></div>';
 return '<div class="bodyState">'+dial(L("Głód","Hunger"),s.hunger)+dial(L("Pragnienie","Thirst"),s.thirst)+dial(L("Przemoczenie","Wetness"),s.wet)+'</div>'+
 row(L("Temperatura ciała","Body temperature"),s.temp.toFixed(1)+" °C · "+L("Przemoknięcie, głód i pragnienie odbierają energię.","Wet clothes, hunger and thirst drain energy."),btn(L("Napij się","Drink water")+" × "+s.water,"sipWater",!s.water||s.thirst<1))+
 row(L("Reputacja","Reputation"),s.honour+" · "+L("Co 3 spotkania znajomy przynosi zanętę. Od 5 punktów w sklepie dostajesz 2 dodatkowe porcje.","Every third meeting earns groundbait. At 5 points, shops give you 2 extra portions."));
}
function permitCheck(){
 if(life.free)return;
 const s=life.summer;
 if(trophy||s.checked===life.day||life.day<2||!life.fish.length||phase!=="idle"||inMenu||book.open||me.room||me.driving||me.cycling)return;
 if(life.time<8||life.time>=18||!me.aboard&&ratio(me.x,me.z)>1.16)return;
 s.checked=life.day;
 if(s.card){s.honour++;say(L("Straż rybacka · Karta w porządku. Miłego dnia!","Fishery patrol · Permit valid. Enjoy your day!"));}
 else{life.cash=Math.max(0,life.cash-12);s.honour=Math.max(0,s.honour-1);openBook("patrol");}
 save();
}
function cupOpen(){return weekend()&&life.time>=6&&life.time<18;}
function joined(){return life.summer.cup?.day===life.day&&life.summer.cup.lake===life.lake;}
function recordSummer(e){
 const s=life.summer;
 if(e.legend&&!s.best[e.id])s.honour+=5;
 if(e.legend)s.best[e.id]=Math.max(s.best[e.id]||0,e.mass);
 if(joined()&&cupOpen()&&!s.cup.paid){
  const f=fish[e.id];
  s.cup.scores.push(Math.round(100*e.mass/f[2]));
  s.cup.scores.sort((a,b)=>b-a);s.cup.scores.length=Math.min(3,s.cup.scores.length);
 }
}
function cupScore(){return life.summer.cup?.scores.reduce((a,b)=>a+b,0)||0;}
function cupPanel(){
 const s=life.summer,active=joined(),score=active?cupScore():0;
 return '<h3>'+L("Weekendowy Puchar Jeziora","Weekend Lake Cup")+'</h3>'+
 row(ui(weekNames[weekday()])+" · 06:00 – 18:00",L("Sobota i niedziela. Trzy najlepsze ryby. Za maksymalną wagę gatunku dostajesz 100 pkt. Wynik zgłoś do północy.","Saturday and Sunday. Your best three fish count. A species maximum earns 100 points. Submit by midnight."),btn(active?L("Zapisano","Entered"):L("Dołącz","Enter"),"joinCup",!cupOpen()||s.cup?.day===life.day||phase!=="idle"))+
 row(L("Twój wynik","Your score")+" · "+score,L("Witek 130 · Basia 175 · Leon 230. Nagrody 60, 110 lub 180 zł.","Witek 130 · Basia 175 · Leon 230. Prizes of 60, 110 or 180 zł."),btn(active&&s.cup.paid?L("Odebrano","Claimed"):L("Zakończ i odbierz","Submit & collect"),"endCup",!active||score<131||s.cup.paid||phase!=="idle"));
}
function legendPanel(){
 return '<h3>'+L("Legendy jezior","Lake legends")+'</h3>'+legends.map(([id,n],i)=>row(n,ui(lakes[i].name)+" · "+ui(fish[id][0])+" · "+ui(fish[id][4].split(" ").join(" / "))+" · "+ui(stock[fish[id][5]][0])+(id==="sum"?L(" · z łodzi na głębokiej wodzie"," · from a boat in deep water"):""),life.summer.best[id]?kg(life.summer.best[id]):"—")).join("")+
 '<p>'+L("Dobierz przynętę i użyj zanęty. Przy każdym braniu właściwego gatunku masz 1 szansę na 8 na legendarny okaz.","Match the bait and use groundbait for a 1 in 8 chance when the right species bites.")+'</p>';
}
let phoneTab="today";
function phonePage(){
 const s=life.summer;
 let out=chipBar([["today",L("Dzisiaj","Today")],["mail",L("Wiadomości","Messages")],["board",L("Ogłoszenia","Notices")],["cup",L("Zawody","Cup")]],phoneTab,"phoneTab");
 if(phoneTab==="today"){
  out+='<section class="forecast"><strong>'+ui(weekNames[weekday()])+" · "+clockText()+'</strong><div>';
  for(const off of [0,.5,1,1.5]){
   const h=life.time+off,w=weatherAt(life.day+Math.floor(h/24),h%24);
   out+='<span>'+String(Math.floor(h%24)).padStart(2,"0")+":"+String(Math.floor(h*60)%60).padStart(2,"0")+'<b>'+ui(w.name)+'</b>'+Math.round(w.wind*28)+' km/h</span>';
  }
  out+='</div></section>'+vitalsPanel()+row(L("Twój zestaw","Your rig"),ui(methods[s.method])+" · "+ui(stock[life.gear.bait][0]),btn(L("Zmień","Change"),"open|bait",phase!=="idle"));
  if(hasAuto())out+=row(isSUV()?L("Terenówka 4×4","4×4 truck"):L("Stare kombi","Vintage estate"),L("Na lądzie wsiądziesz klawiszem C.","Press C on land to get in."),btn(me.driving?L("Wysiądź","Get out"):L("Wsiądź","Drive"),"drive",!!me.room||me.aboard||phase!=="idle"||!me.driving&&life.buzz>=1));
 }else if(phoneTab==="mail"){
  out+=row(L("Straż rybacka","Fisheries patrol"),s.card?L("Karta ważna na trzech jeziorach.","Your permit covers all lakes."):L("Od jutra sprawdzamy karty w godzinach 8–18. Kartę kupisz u rybaka za 20 zł. Brak karty kosztuje do 12 zł.","Checks from day two, 8 am–6 pm. A permit costs 20 zł at the fisher's house. Penalty up to 12 zł."));
  localInn().guests.forEach((name,i)=>{
   const bond=s.friends[friendId(i)]||0,r=dailyReport(i);
   out+=row(name+" · "+bond+" ♥",bond>=2?L("Dziś spróbuj tutaj. ","Try this spot today. ")+ui(r.spot)+" · "+ui(fish[r.id][0]):L("Wpadnij do gospody. Opowiem ci, gdzie biorą.","Come to the inn and I'll show you where to fish."),btn(bond>=2?L("Zaznacz","Mark spot"):L("Gospoda","Inn"),bond>=2?"friendSpot|"+i:"go|restaurant",phase!=="idle"||me.aboard));
  });
  out+=row(L("Sąsiedzi","Neighbours"),L("Każdy dzień rozmowy przy stole daje serce. Po dwóch spotkaniach dostaniesz wskazówki przez telefon.","Chat at the table on different days to earn hearts. Two meetings unlock tips by phone."));
  out+="<h3>"+L("Mieszkańcy placu","People of the square")+"</h3>";
  for(const [name,pl,en,start,end] of villagers)out+=row(name+" · "+L(pl,en),start+":00 – "+end+":00 · "+(life.time>=18?L("Na potańcówce","At the dance"):life.time>=start&&life.time<end?L("W pracy","Working"):L("W domu","Home")));
 }else if(phoneTab==="board"){
  out+=row(v.town.label,L("Na placu znajdziesz sklep spożywczy, wędkarski, domek letniskowy i kombi. W weekend od 18:00 festyn z ogniskiem.","Visit the square for groceries, tackle, a cottage or a car. Weekend bonfire festival from 6 pm."),btn(L("Na plac","Visit square"),"visitSquare",phase!=="idle"||me.aboard));
  out+=row(localInn().owner,L("Szukam kogoś do pomocy przy rozładunku ryb. Raz dziennie, godzina pracy, 48 zł.","Help unload fish once a day. One hour for 48 zł."),btn(L("Do rybaka","Visit fisher"),"go|home",phase!=="idle"||me.aboard));
  out+=row(L("Wydarzenia","Events"),L("Codziennie od 18:00 tańce na placu, po 20:00 spotkanie przy ognisku w obozie.","Dancing from 6 pm at the square, then a campfire gathering after 8 pm."));
 }else out+=cupPanel()+legendPanel();
 return out;
}
function squarePage(){
 const s=life.summer;
 return row(L("Spożywczy „U Zosi”","Zosia’s groceries"),L("Woda, kanapki, konserwy","Water, sandwiches and tins"),btn(L("Zakupy","Groceries"),"open|grocer"))+
 row(L("Sklep wędkarski","Tackle shop"),L("Zanęta, podbierak i sprzęt","Groundbait, landing net and tackle"),btn(L("Sprzęt","Tackle"),"open|shop"))+
 row(L("Domek pod lipą","Linden cottage"),sheltered()?L("Masz klucz. Możesz odpocząć i schować ryby.","Your key opens a bed and fish storage."):L("Wynajem na 24 godziny lub zakup na stałe.","Rent for 24 hours or buy permanently."),btn(L("Domek","Cottage"),"open|cottage"))+
 row(L("Kombi z 1987 r.","1987 estate"),L("Klawisz C lub Telefon. W bagażniku przewieziesz 12 ryb.","Press C or use Phone. The boot carries 12 fish."),life.owned.includes("kombi")?btn(L("Bagażnik","Boot"),"open|boot"):btn(zl(stock.kombi[2]),"buyEstate",life.cash<stock.kombi[2]))+
 row(L("Festyn w weekend","Weekend festival"),L("W soboty i niedziele od 18:00. Kiełbasa z ogniska kosztuje 6 zł.","Saturdays and Sundays from 6 pm. A grilled sausage costs 6 zł."),btn(L("Zjedz","Eat"),"festival",life.cash<6||!weekend()||life.time<18));
}
function locker(type){
 const s=life.summer;
 if(type==="boot")return hasAuto()?s.boot:null;
 return sheltered()?(s.chests[life.lake]||=[]):null;
}
function lockerPanel(type){
 const s=life.summer,box=locker(type),car=type==="boot";
 let out="";
 if(!car){
  out+=row(L("Domek nad wodą","Lakeside cottage"),housing()==="owned"?L("Własność","Owned"):sheltered()?L("Pokój na placu · ","Village room · ")+Math.ceil(housing()-timeAt())+" h":L("Wynajem daje dostęp do pokoju i schowka na placu.","Rent a room and storage in the village."),btn(L("Wynajmij","Rent")+" · 35 zł","lease",sheltered()||life.cash<35)+btn(L("Kup","Buy")+" · 650 zł","buyHouse",life.cash<650||housing()==="owned"));
  if(housing()!=="owned")out+='<p>'+ui(lake().name)+' · '+L("Po zakupie nad brzegiem pojawią się domek i prywatny pomost. Cena dotyczy tylko tego jeziora.","Buying adds a cabin and a private pier at this lake only.")+'</p>';
  if(box)out+=row(L("Łóżko i piec","Bed and stove"),L("Wysusz ubranie i prześpij się.","Dry your coat and get some sleep."),btn(L("Ogrzej się","Warm up"),"warm")+btn(L("Śpij","Sleep"),"open|sleep"));
 }
 if(box){
  out+='<h3>'+L("Przechowywanie","Storage")+" · "+box.length+"/12</h3>";
  box.forEach((e,i)=>out+=row(ui(fish[e.id][0]),kg(e.mass),btn(L("Do siatki","Take"),"unpack|"+i)));
  life.fish.forEach((e,i)=>out+=row(ui(fish[e.id][0]),kg(e.mass),btn(L("Schowaj","Store"),"pack|"+i,box.length>=12)));
  if(!box.length&&!life.fish.length)out+='<p>'+L("Nie masz jeszcze ryb.","No fish yet.")+'</p>';
 }
 return out;
}
function kitPanel(){
 const s=life.summer;
 return '<h3>'+L("Metoda połowu","Fishing method")+'</h3>'+'<div class="chips">'+Object.entries(methods).map(([id,name])=>btn(name,"method|"+id,id==="spin"&&!life.owned.includes("błystka"),id===s.method?"on":"")).join("")+"</div>"+
 (!life.owned.includes("błystka")?"<small>"+L("Do spinningu kup błystkę u rybaka lub na placu.","Buy a spinner at the fisher's house or in the square to unlock spinning.")+"</small>":"")+
 '<p>'+[L("Po rzucie dotknij podglądu lub naciśnij Z, aby zmienić zbliżenie. Zatnij, gdy spławik zniknie pod wodą.","Tap the float view or press Z to zoom. Strike when the float goes under."),L("Ciężarek na dnie. Zatnij, gdy drgnie szczytówka.","A sinker on the bed. Strike when the rod tip twitches."),L("Przytrzymaj zwijanie, by prowadzić błystkę. Zatnij po szarpnięciu.","Hold to retrieve the spinner. Strike on a tug.")][Object.keys(methods).indexOf(s.method)]+'</p>'+
 row(L("Zanęta","Groundbait")+" × "+s.feed,L("Skraca oczekiwanie i wabi legendarne ryby.","Shortens the wait and attracts legends."),btn(s.primed?L("Odłóż","Put back"):L("Na kolejny rzut","Next cast"),"prime",!s.feed&&!s.primed))+
 row(L("Hamulec","Drag"),L("Mocniejszy hamulec szybciej napina żyłkę. Zmienisz go także w trakcie holu.","Tighter drag builds tension faster. Adjustable during the fight."),btn("−","drag|−")+s.drag+"%"+btn("+","drag|+"))+
 '<h3>'+L("Przynęta","Bait")+'</h3>';
}
Object.assign(titles,{phone:"Telefon",grocer:"U Zosi",cottage:"Domek pod lipą",boot:"Bagażnik",patrol:"Straż rybacka"});
addEnglish(`Hamulec|Drag
Telefon|Phone
Domek pod lipą|Linden cottage
Bagażnik|Boot
Straż rybacka|Fisheries patrol
Spławik|Float
Grunt|Bottom
Spinning|Spinning
Poniedziałek|Monday
Wtorek|Tuesday
Środa|Wednesday
Czwartek|Thursday
Piątek|Friday
Sobota|Saturday
Niedziela|Sunday
Podbierak|Landing net
Podebranie ryby od 82% holu|Land your catch from 82% progress
Zarzuć gruntówkę|Cast bottom rig
Zarzuć błystkę|Cast spinner`);

function summerAction(op,id){
 const s=life.summer;
 const pay=n=>{if(life.cash<n)return false;life.cash-=n;sound.play("buy");return true;};
 switch(op){
 case "phoneTab":phoneTab=id;break;
 case "visitSquare":if(!me.aboard&&phase==="idle"){goPlace("town");openBook("town");}return true;
 case "shopDoor":{
  const p=villageDoors().find(a=>a.id===id);
  if(!p||me.aboard||phase!=="idle")return true;
  goPlace("town");Object.assign(me,{x:p.x,z:p.z,y:walkHeight(p.x,p.z),a:p.a});cam=p.a;interact();save();return true;
 }
 case "drive":if(book.open)closeBook();toggleDrive();return true;
 case "method":
  if(phase!=="idle"||!Object.hasOwn(methods,id))return true;
  if(id==="spin"&&!life.owned.includes("błystka"))return true;
  s.method=id;if(id==="spin")life.gear.bait="błystka";break;
 case "cancelSpin":if(phase==="wait"&&cast.method==="spin")act();return true;
 case "prime":if(phase==="idle"&&s.feed)s.primed=!s.primed;break;
 case "drag":s.drag=sat(s.drag+(id==="+"?10:-10),10,90);break;
 case "buyFeed":if(where==="shop"&&pay(9))s.feed+=s.honour>=5?6:4;break;
 case "permit":if(where==="home"&&!s.card&&pay(20))s.card=true;break;
 case "job":
  if(where==="home"&&phase==="idle"&&s.questDay!==life.day&&life.time>=5&&life.time<20){
   s.questDay=life.day;passTime(1);life.cash+=48;s.honour++;if(!life.free)life.energy=Math.max(0,life.energy-9);
  }break;
 case "water":if(where==="grocer"&&pay(3))s.water++;break;
 case "sipWater":if(s.water&&s.thirst>=1){s.water--;s.thirst=Math.max(0,s.thirst-55);}break;
 case "warm":if(where==="camp"||where==="cottage"&&sheltered()){passTime(.25);s.temp=36.7;s.wet=0;}break;
 case "buyEstate":if(where==="town"&&!life.owned.includes("kombi")&&pay(stock.kombi[2])){s.parked={...streetCar(),lake:life.lake};life.owned.push("kombi");}break;
 case "lease":if(where==="cottage"&&!sheltered()&&pay(35))s.houses[life.lake]=timeAt()+24;break;
 case "buyHouse":if(where==="cottage"&&housing()!=="owned"&&pay(650)){s.houses[life.lake]="owned";eng.rebuild();sceneTick=-1;say(L("Domek i prywatny pomost są już na mapie.","Your cabin and private pier are on the map."));}break;
 case "pack":case "unpack":{
  if(!["boot","cottage"].includes(where))return true;
  const box=locker(where);if(!box)return true;
  const [to,from]=op==="pack"?[box,life.fish]:[life.fish,box];
  if(from[+id]&&(op==="unpack"||box.length<12))to.push(...from.splice(+id,1));
  break;
 }
 case "festival":if(where==="town"&&weekend()&&life.time>=18&&pay(6)){s.hunger=Math.max(0,s.hunger-35);life.energy=Math.min(100,life.energy+23);}break;
 case "friendSpot":if((s.friends[friendId(+id)]||0)>=2){
   const r=dailyReport(+id);life.fishingTip={lake:r.lake,day:r.day,period:r.period,speaker:+id};openBook("map");
  }break;
 case "joinCup":if(phase==="idle"&&cupOpen()&&!joined()&&s.cup?.day!==life.day)s.cup={day:life.day,lake:life.lake,scores:[],paid:false};break;
 case "endCup":if(phase==="idle"&&joined()&&!s.cup.paid&&cupScore()>130){
   life.cash+=cupScore()>230?180:cupScore()>175?110:60;s.medals++;s.cup.paid=true;s.honour+=3;
  }break;
 case "pose":if(where==="catch"&&latest){closeBook();trophy=latest;sceneTick=-1;updateHUD();}return true;
 case "stowFish":trophy=null;sceneTick=-1;updateHUD();return true;
 case "net":if(phase==="fight"&&!cast.netted&&cast.progress>=.82&&life.owned.includes("net")){cast.netted=true;held=false;cast.netAge=0;updateHUD();}return true;
 case "free":if(cast?.snagged){cast.snagged=false;cast.snagAge=0;sound.play("water");updateHUD();}return true;
 default:return false;
 }
 save();if(book.open)drawBook();updateHUD();return true;
}
function summerPage(){
 const s=life.summer;
 if(where==="phone")return phonePage();
 if(where==="patrol")return '<p>'+L("Dzień dobry, straż rybacka. Nie masz karty. Kara w grze wynosi do 12 zł. U rybaka wykupisz kartę na wszystkie jeziora.","Permit check. No permit found. In-game penalty up to 12 zł. The fisher sells a permit for all three lakes.")+'</p>'+btn(L("Rozumiem","Got it"),"back");
 if(where==="grocer")return row(L("Woda źródlana","Spring water"),"−55%",btn("3 zł","water",life.cash<3))+["sand","tin"].map(id=>row(foods[id][0],L("Do plecaka","For the backpack"),btn(zl(foods[id][1]),"buyFood|"+id,life.cash<foods[id][1]))).join("")+btn(L("Plac","Square"),"open|town");
 if(where==="cottage"||where==="boot")return lockerPanel(where);
 return "";
}
function summerExtras(){
 const s=life.summer;
 if(where==="map")return "<h3>"+L("Przy placu","Around the square")+"</h3>"+villageDoors().map(p=>row(p.label,Math.round(Math.hypot(me.x-p.x,me.z-p.z))+" m",btn(L("Przejdź","Go"),"shopDoor|"+p.id,phase!=="idle"||me.aboard))).join("");
 if(where==="camp")return row(L("Suszenie ubrania","Dry your coat"),"15 min",btn(L("Ogrzej się","Warm up"),"warm",!s.wet&&s.temp>=36.7));
 if(where==="home")return row(L("Karta wędkarska","Fishing permit"),L("Na wszystkie trzy jeziora","Valid at all three lakes"),btn(s.card?"✓":"20 zł","permit",s.card||life.cash<20))+
  row(L("Pomoc w rozładunku","Help unload fish"),"05:00–20:00 · 1 h · +48 zł",btn(s.questDay===life.day?"✓":L("Pracuj","Work"),"job",s.questDay===life.day||life.time<5||life.time>=20));
 if(where==="shop")return row(L("Zanęta","Groundbait")+" × "+(s.honour>=5?6:4),L("Dodaj w pudełku przynęt.","Enable in the bait box."),btn("9 zł","buyFeed",life.cash<9))+
  (!life.owned.includes("net")?row("Podbierak",stock.net[4],btn("55 zł","stock|net",life.cash<55)):"");
 if(where==="bag"&&bagTab==="stats")return vitalsPanel();
 if(where==="bag"&&bagTab==="food")return row(L("Woda źródlana","Spring water"),"−55%",btn(L("Napij się","Drink water")+" × "+s.water,"sipWater",!s.water||s.thirst<1));
 if(where==="bag"&&bagTab==="gear"&&hasAuto())return btn("Bagażnik","open|boot");
 if(where==="guide"&&guideTab==="world")return '<h3>'+L("Telefon i życie we wsi","Phone and village life")+'</h3><p>'+L("Otwórz Telefon (T). Sprawdzisz pogodę, głód, pragnienie, ubrania i zawody. W wiadomościach czekają wskazówki znajomych. Na placu możesz wynająć lub kupić domek i kupić kombi. Wsiadaj klawiszem C lub przez telefon. W i S odpowiadają za jazdę, A i D za skręcanie. Ryby schowasz w bagażniku przez Plecak → Wyposażenie. Od drugiego dnia straż sprawdza karty. U rybaka kupisz kartę i dorobisz przy rozładunku.","Open Phone (T) for weather, hunger, thirst, clothes and tournaments. Check messages for friends’ tips. Rent or buy a cottage and buy a car at the square. Use C or Phone to drive. W/S controls speed and A/D steers. Store fish in Backpack → Equipment. Permit checks begin on day two. Visit the fisher to buy a permit and help unload fish.")+'</p>'+legendPanel();
 if(where==="guide"&&guideTab==="start")return '<h3>'+L("Metody i podbierak","Methods and net")+'</h3><p>'+L("Kliknij nazwę przynęty przy suwaku, żeby wybrać grunt, spławik lub spinning. Do spinningu kup błystkę. Przytrzymuj zwijanie z przerwami, potem puść i zatnij. Zanęta przyspiesza brania. Na zaczepie naciśnij Odczep. W trakcie holu zmieniaj hamulec suwakiem lub klawiszami [ i ]. Od 82% możesz użyć kupionego podbieraka (N). Po złowieniu wybierz Pokaż okaz i naciśnij P lub aparat.","Select the bait name next to the slider to change methods. Buy a spinner for spinning. Hold and pause retrieval, then release and strike. Groundbait speeds up bites. Tap Free line on snags. Set drag with the slider or [ and ]. Use a purchased landing net (N) at 82%. After landing a fish, select Show catch and use P or the camera.")+'</p>';
 return "";
}

