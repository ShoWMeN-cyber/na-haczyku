let trophy=null;
function chooseRig(c){
 const s=life.summer,method=s.method,feed=s.primed&&s.feed>0;
 c.method=method;c.retrieve=0;
 if(feed){s.feed--;s.primed=false;}
 c.bite*=method==="bottom"?1.22:method==="spin"?.92:1;
 if(feed)c.bite*=.66;
 c.snag=(method!=="float"||ratio(c.x,c.z)>.89)&&Math.random()<(method==="bottom"?.15:.073);
 const e=c.fish;
 if(e&&feed&&e.id===legends[life.lake][0]&&fish[e.id][5]===life.gear.bait&&Math.random()<.125){
  e.mass=Math.round(fish[e.id][2]*118)/100;e.legend=true;e.value=fishValue(e.id,e.mass);
 }
}
function rigTick(dt){
 const c=cast;
 if(c.netted){
  c.netAge+=dt;c.progress=lerp(c.progress,1,dt*6);
  if(c.netAge>.52)landCatch();
  return true;
 }
 if(phase!=="wait")return false;
 if(c.snag&&c.age>1.16){
  c.snag=false;c.snagged=true;c.snagAge=0;held=false;updateHUD();
 }
 if(c.snagged){
  c.snagAge+=dt;
  if(c.snagAge>5.5){say(L("Zaczep zerwał żyłkę.","Your line broke on a snag."));resetCast();updateHUD();}
  return true;
 }
 if(c.method==="spin"){
  if(!held){c.age-=dt;return true;}
  c.retrieve+=dt*.118*stat("reel");
  if(c.retrieve>c.landing){resetCast();say(L("Błystka wróciła. Spróbuj dalej.","Spinner back. Try a longer cast."));updateHUD();return true;}
 }
 return false;
}
$("dragSet").oninput=e=>{life.summer.drag=Number(e.target.value);updateHUD();};
function updateSummerHUD(){
 const s=life.summer,b=$("specialAction"),c=$("cast"),label=c.firstElementChild;
 $("dragBar").hidden=phase!=="fight"||!!cast?.netted;
 $("dragSet").value=s.drag;$("dragValue").textContent=s.drag+"%";
 const voice=chatter(elapsed);
 $("nearTalk").hidden=!voice||elapsed%5>3.32||trophy!==null;
 if(voice)$("nearTalk").textContent=voice.name+" · "+voice.text;
 b.hidden=true;
 if(me.driving||trophy){
  for(const id of ["rangeLabel","toggleRod","ride","lesson","cast","interact","destination"])$(id).hidden=true;
  b.hidden=false;b.dataset.do=trophy?"stowFish":"drive";
  b.textContent=trophy?L("Odłóż rybę","Put fish away"):L("Wysiądź · C","Get out · C");
  if(trophy)$("location").textContent=ui(fish[trophy.id][0])+" · "+kg(trophy.mass);
  else $("location").textContent="Kombi · "+Math.round(Math.abs(me.speed||0)*3.6)+" km/h";
 }else if(phase==="idle"){
  if(!c.disabled&&s.method!=="float")label.textContent=ui(s.method==="bottom"?"Zarzuć gruntówkę":"Zarzuć błystkę");
  if(!me.room&&Math.max(s.hunger,s.thirst)>78)$("location").textContent+=" · "+(s.thirst>78?L("Pij wodę","Drink water"):L("Zjedz coś","Eat food"));
 }else if(cast?.snagged){
  label.textContent=L("Odczep","Free line");$("fishStatus").textContent=L("Zaczep!","Snag!");$("fightProgress").textContent="";
 }else if(phase==="wait"&&cast.method==="bottom")$("fishStatus").textContent=L("Obserwuj szczytówkę","Watch the rod tip");
 else if(phase==="wait"&&cast.method==="spin"){
  label.textContent=L("Przytrzymaj i prowadź","Hold to retrieve");$("fishStatus").textContent=L("Prowadź błystkę","Retrieve spinner");
  b.hidden=false;b.dataset.do="cancelSpin";b.textContent=L("Zakończ rzut","Cancel cast");$("toggleRod").hidden=true;
 }else if(phase==="fight"&&cast.progress>=.82&&life.owned.includes("net")){
  b.hidden=!!cast.netted;b.dataset.do="net";b.textContent=L("Użyj podbieraka · N","Use net · N");
 }
}
function netMesh(m,c,coat){
 const lift=(c.netAge||0)*.26,center=[-.23,-.352+lift,-1.13];
 const ring=(a,r)=>add(center,[Math.cos(a)*r*.275,-(1-r)*.22,Math.sin(a)*r*.32]);
 for(let j=0;j<20;j++){
  const a=j*TAU/20,b=(j+1)*TAU/20;
  m.pole(ring(a,1),ring(b,1),.01,.01,0x443f34,6);
  m.pole(ring(a,1),ring(a+.21,.13),.002,.002,0xb7af8e,3);
  for(const r of [.4,.64,.85])m.pole(ring(a,r),ring(b,r),.002,.002,0xb7af8e,3);
 }
 const grip=[-.26,-.231+lift,-.5],axis=norm(sub(ring(Math.PI/2,1),grip));
 m.pole(add(grip,mul(axis,-.22)),ring(Math.PI/2,1),.021,.012,0x836039,9);
 fishingHand(m,grip,axis,[-1,0,0],[0,1,0],coat,true);
}
// A dedicated fish mesh lies across the player's palms in camera space.
function showFish(m,e,coat,aspect,t){
 const slim=["wegorz","szczupak","sandacz","sum","sielawa","ukleja","bolen"].includes(e.id);
 const scale=.64+.29*sat(Math.sqrt(e.mass)*.5),z=-Math.max(.69,.75*scale/aspect);
 const y=-.086+.004*Math.sin(t*1.65),h=scale*(e.id==="wegorz"?.048:slim?.096:.142);
 const C=fish[e.id][7],red=["ploc","wzdrega","okon","jaz"].includes(e.id);
 const fin=red?0xb66039:0x887753,point=(u,v,w)=>[u*scale,y+v*h,z+w*h*.56];
 const stations=[[-.417,.075],[-.385,.31],[-.318,.61],[-.25,.84],[-.14,.988],[0,1],[.12,.81],[.22,.55],[.29,.29],[.33,.217],[.355,.19]];
 const body=stations.map(([x,r])=>({center:point(x,0,0),u:[0,h*r,0],v:[0,0,h*r*.55]}));
 m.material=23;const start=m.data.length;loft(m,body,C,26);
 for(let i=start;i<m.data.length;i+=9){
  const u=(m.data[i+1]-y)/h,x=m.data[i]/scale;
  const stripe=e.id==="okon"&&x>-.21?1-.41*sat(u+.61)*Math.max(0,Math.cos(x*81))**3:1;
  for(let j=0;j<3;j++)m.data[i+6+j]=(j?0:46)+lerp(hex(C)[j]*(1-.47*sat(u))*stripe,[.87,.835,.734][j],sat(-u*1.27));
 }
 m.material=0;
 const fan=(a,b,c)=>{
  m.tri(point(...a),point(...b),point(...c),fin);
  for(let i=0;i<9;i++)m.pole(point(...a),mixPoint(point(...b),point(...c),i/9),.0014,.0008,0xc0a37c,3);
 };
 for(const k of [-1,1])fan([.297,0,0],[.477,.85*k,.03],[.423,0,.03]);
 fan([.13,.77,0],[-.12,.97,0],[.04,1.56,0]);
 fan([-.22,-.13,.89],[-.066,-.46,1],[-.13,-.78,.93]);
 fan([.09,-.72,0],[.19,-1.1,0],[.178,-.61,0]);
 for(const [w,r,col] of [[.62,.020,0xd3b275],[.68,.013,0x182223],[.78,.004,0xf3f4db]])m.oval(...point(-.317,.235,w),r*scale,r*scale,.006,col,12);
 m.pole(point(-.415,-.04,.02),point(-.362,-.12,.45),.002,.001,0x4c3a2a);
 for(let j=-5;j<5;j++){
  const g=i=>point(-.23-.05*(i/6)**2,i/8,.875*Math.cos(i*.16));
  m.pole(g(j),g(j+1),.0025,.0017,0x604c31);
 }
 for(const k of [-1,1]){
  const x=(k<0?-.188:.218)*scale,base=y-h*(k<0?.76:.52),wrist=[x+k*.031,base-.059,z+.107];
  m.material=6;
  curvedLimb(m,[[[x+k*.28,-.48,z+.48],.094],[[x+k*.057,base-.112,z+.193],.073],[wrist,.05]],coat,16,[1,0,0]);
  m.material=5;
  curvedLimb(m,[[wrist,.04,.04],[[x+.014*k,base-.025,z+.087],.034,.046],[[x,base-.012,z+.058],.027,.049],[[x,base-.005,z+.033],.014,.042]],0xc38b6d,16,[1,0,0]);
  curvedLimb(m,[[[x-k*.022,base-.036,z+.076],.021],[[x-k*.042,base-.02,z+.051],.018],[[x-k*.065,base+.008,z+.029],.015],[[x-k*.081,base+.028,z+.01],.011]],0xc48e70,12,[1,0,0]);
  for(let j=0;j<4;j++){
   const X=x+(j-1.5)*.021,len=[.069,.082,.074,.055][k>0?j:3-j];
   const skinZ=z+h*(k<0?.50:.33);
   const p=[[X,base-.024,z+.075],[X-.003*k,base+.009,skinZ+.024],[X-.009*k,base+len*.59,skinZ+.016],[X-.017*k,base+len,skinZ+.006],[X-.021*k,base+len+.006,skinZ-.001]];
   curvedLimb(m,p.map((a,i)=>[a,[.014,.012,.011,.009,.003][i]]),0xc99375,10,[1,0,0]);
   nailBed(m,add(p[2],[0,.008,.01]),add(p[3],[0,0,.009]),[0,0,1],.005,0xe3b19c);
  }
  m.material=0;
 }
}

