let pair=null,pairBusy=false,pairMessage="",pairGuest=null,pairRequest=0;
const pairHost="https://na-haczyku-2.badland-0522.chatgpt.site";
function playerState(){
 return [life.lake,me.x,me.y,me.z,cam%TAU,me.aboard?2:me.room||me.driving?3:me.chair?1:0,cast?1:0,pair?.count||0,pair?.mass||0,life.time];
}
function pairPanel(){
 const peer=pair?.peer;
 return '<p>'+L("Dwie osoby, wspólne łowisko i wynik. Udostępnij kod prywatnie. Obaj gracze muszą otworzyć to samo jezioro. Każdy zachowuje własną pogodę i czas.","Two anglers, one fishing spot and a shared score. Share your code privately and choose the same lake. Each angler keeps their own weather and clock.")+'</p>'+
 (pair?'<div class="tripTitle"><small>'+L("KOD POKOJU","ROOM CODE")+'</small><h3 class="invite">'+pair.code+'</h3>'+ui(lake().name)+'</div>'+row(L("Twój wynik","Your score"),pair.count+" · "+kg(pair.mass))+
 (peer?row(L("Drugi wędkarz","Partner"),ui(lakes[peer[0]].name)+" · "+peer[7]+" · "+kg(peer[8])):row(L("Czekam na drugiego gracza","Waiting for a partner"),"…"))+
 btn(L("Rozłącz","Disconnect"),"duo|leave",pairBusy):'<p>'+L("Pokój przesyła pozycję w grze, stan wędki, godzinę i wynik. Wygasa po 30 minutach bezczynności.","The room shares in-game location, rod state, time and score. Expires after 30 minutes of inactivity.")+'</p>'+btn(L("Utwórz pokój","Create room"),"duo|create",pairBusy,"solid")+
 '<div class="enterPair"><input id="joinPair" autocomplete="off" maxlength="9" placeholder="'+L("Kod pokoju","Room code")+'">'+btn(L("Dołącz","Join"),"duo|join",pairBusy)+'</div>')+
 '<p id="pairNote" role="status">'+pairMessage+'</p>';
}
async function pairCall(action){
 if(action==="leave"?!pair:pairBusy||!pair&&action==="sync")return;
 const viewKey=()=>JSON.stringify([pair?.code,pair?.peer?.[0],pair?.peer?.[7],pair?.peer?.[8],pairMessage]);
 const before=viewKey(),seq=++pairRequest;
 const code=action==="join"?$("joinPair").value.trim().toUpperCase():pair?.code;
 if(action==="join"&&!/^[0-9A-F]{9}$/.test(code)){pairMessage=L("Wpisz 9 znaków kodu.","Enter the 9 character code.");$("pairNote").textContent=pairMessage;return;}
 const old=pair,body=JSON.stringify({action,code,token:pair?.token,state:playerState()});pairBusy=true;
 if(action==="leave"){
  pair=null;pairGuest=null;pairMessage=L("Rozłączanie…","Leaving…");
  if(where==="duo"&&book.open)drawBook();
 }
 try{
  const path=(location.hostname==="showmen-cyber.github.io"||location.protocol==="file:"?pairHost:"")+"/api/pair";
  const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body,keepalive:action==="leave",signal:AbortSignal.timeout(8000)});
  if(seq!==pairRequest)return;
  if(r.status===404&&action==="sync"){pair=null;pairGuest=null;}
  if(!r.ok)throw Error(String(r.status));
  const result=await r.json();if(seq!==pairRequest||action!=="leave"&&old!==pair)return;
  if(action==="create"||action==="join")pair={code:result.code,token:result.token,count:0,mass:0};
  if(action==="leave"){pair=null;pairGuest=null;}
  if(pair){pair.peer=result.peer;if(!pair.peer)pairGuest=null;}
  pairMessage="";
 }catch(e){if(seq!==pairRequest)return;pairMessage=e.message==="409"?L("Pokój jest pełny albo wygasł.","Room full or expired."):L("Brak połączenia. Spróbuj ponownie.","Connection lost. Retry.");if(action==="leave"){pair=null;pairGuest=null;}if(pair)pair.peer=null;}
 finally{
  if(seq===pairRequest){
   pairBusy=false;
   if(action==="sync"&&pair)pair.next=Date.now()+(pair.peer?1400:2600);
   if(where==="duo"&&book.open&&(action!=="sync"||before!==viewKey()))drawBook();
  }
 }
}
function pairPulse(){
 if(!pair||document.hidden||pairBusy)return;
 const now=Date.now();if(now<(pair.next||0))return;pair.next=now+(pair.peer?1400:2600);pairCall("sync");
}
function partnerMesh(m,t){
 const p=pair?.peer;if(!p||p[0]!==life.lake||p[5]===3)return;
 if(!pairGuest)pairGuest={x:p[1],z:p[3],y:p[2],t};
 const g=pairGuest,f=sat((t-g.t)*3);g.t=t;
 g.x=lerp(g.x,p[1],f);g.y=lerp(g.y,p[2],f);g.z=lerp(g.z,p[3],f);
 const close=Math.hypot(me.x-g.x,me.z-g.z)<.87,x=g.x+(close?1.17:0);
 if(p[5]===2){m.at(x,.03,g.z,p[4]);boatDetail(m,false,t,false);}
 angler(m,x,p[5]===2?.18:g.y,g.z,p[4],0xe29d4f,Math.hypot(g.x-p[1],g.z-p[3])>.17?t*8:0,p[6]?.35:0,p[5]===1,!!p[6],12);
}
