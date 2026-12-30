let trophy=null,zoomFloat=false;
function floatVisible(){
 return !deepView()&&!inMenu&&!book.open&&!trophy&&cast?.method==="float"&&(phase==="wait"||phase==="bite");
}
function floatHUD(){
 const b=$("floatView");
 const visible=floatVisible();
 if(b.hidden!==!visible)sceneTick=-1;
 b.hidden=!visible;
 $("pad").hidden=phase!=="idle";
 if(b.hidden)return;
 const bite=phase==="bite";
 b.classList.toggle("biting",bite);b.setAttribute("aria-pressed",String(zoomFloat));
 b.setAttribute("aria-label",L("Zmień zbliżenie spławika","Change float zoom"));
 $("floatLabel").textContent=bite?L("Zatnij!","Strike!"):L("Spławik","Float");
 $("floatZoom").textContent=(cv.clientWidth>610?"Z · ":"")+(zoomFloat?"−":"+");
}
function toggleFloatZoom(){
 if(floatVisible()){zoomFloat=!zoomFloat;floatHUD();sceneTick=-1;cv.focus({preventScroll:true});}
}
$("floatView").onclick=toggleFloatZoom;
function bobber(m,x,y,z,t){
 const tilt=.066*Math.sin(t*2.7)+.21*tapping(cast)+(phase==="bite"?.42:0);
 const point=u=>[x+tilt*u,y+u,z];
 m.oval(x,y,z,.041,.092,.041,0x432416,12);
 for(const [a,b,r,col] of [[-.11,-.032,.014,0x16190f],[.016,.052,.04,0xf78e21],[.052,.075,.031,0x251d1a],[.07,.145,.013,0xfff9d7],[.145,.168,.013,0x111712],[.168,.218,.014,0xf9eb57],[.218,.241,.014,0x191a14],[.241,.346,.016,0xff4012]]){
  m.material=col===0xff4012||col===0xf9eb57?25:0;
  m.pole(point(a),point(b),r,r,col,12);
 }
 m.material=0;
 return point(.015);
}

function chooseRig(c){
 const s=life.summer,method=s.method,feed=s.primed&&s.feed>0;
 c.method=method;c.fed=feed;c.retrieve=0;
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
 if(c.scooping){scoopStep(c,dt);return true;}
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
  c.snagAge+=dt;c.age-=dt;
  if(c.snagAge>5.5){say(L("Zaczep zerwał żyłkę.","Your line broke on a snag."));endLine();updateHUD();}
  return true;
 }
 if(c.method==="spin"){
  if(!held){c.age-=dt;return true;}
  c.retrieve+=dt*.118*stat("reel");
  if(c.retrieve>c.landing){endLine();say(L("Błystka wróciła. Spróbuj dalej.","Spinner back. Try a longer cast."));updateHUD();return true;}
 }
 return false;
}
$("dragSet").oninput=e=>{life.summer.drag=Number(e.target.value);updateHUD();};
function updateSummerHUD(){
 floatHUD();
 const s=life.summer,b=$("specialAction"),c=$("cast"),label=c.firstElementChild;
 $("dragBar").hidden=phase!=="fight"||!!cast?.netted;
 $("dragSet").value=s.drag;$("dragValue").textContent=s.drag+"%";
 const voice=chatter(elapsed);
 $("nearTalk").hidden=phase!=="idle"||!voice||elapsed%5>3.32||trophy!==null;
 if(voice)$("nearTalk").textContent=voice.name+" · "+voice.text;
 b.hidden=true;
 if(phase==="bite"||phase==="fight")$("toggleRod").hidden=true;
 if(me.driving||trophy){
  for(const id of ["rangeLabel","toggleRod","ride","lesson","cast","interact","destination"])$(id).hidden=true;
  b.hidden=false;b.dataset.do=trophy?"stowFish":"drive";
  b.textContent=trophy?L("Odłóż rybę","Put fish away"):L("Wysiądź · C","Get out · C");
  if(trophy)$("location").textContent=ui(fish[trophy.id][0])+" · "+kg(trophy.mass);
  else $("location").textContent=(isSUV()?"4×4 · ":"Kombi · ")+Math.round(Math.abs(me.speed||0)*3.6)+" km/h";
 }else if(phase==="idle"){
  if(!c.disabled&&s.method!=="float")label.textContent=ui(s.method==="bottom"?"Zarzuć gruntówkę":"Zarzuć błystkę");
  if(!me.room&&Math.max(s.hunger,s.thirst)>78)$("location").textContent+=" · "+(s.thirst>78?L("Pij wodę","Drink water"):L("Zjedz coś","Eat food"));
 }else if(cast?.netted){
  c.hidden=true;$("fishStatus").textContent=L("Ryba w podbieraku","Fish in net");
  $("fightProgress").textContent="";$("fightInfo").querySelector(".tension").hidden=true;
 }else if(phase==="bite"&&cast.method==="spin"){
  $("fightProgress").textContent=L("Puść i naciśnij ponownie, żeby zaciąć.","Release and press again to strike.");
 }else if(cast?.snagged){
  label.textContent=L("Odczep","Free line");$("fishStatus").textContent=L("Zaczep!","Snag!");$("fightProgress").textContent="";
 }else if(phase==="wait"&&cast.method==="bottom")$("fishStatus").textContent=L("Obserwuj szczytówkę","Watch the rod tip");
 else if(phase==="wait"&&cast.method==="spin"){
  label.textContent=held?L("Prowadzisz błystkę","Retrieving"):L("Przytrzymaj i prowadź","Hold to retrieve");
  $("fightProgress").textContent=Math.round((1-cast.retrieve)*Math.hypot(me.x-cast.x,me.z-cast.z))+" m";$("fishStatus").textContent=L("Prowadź błystkę","Retrieve spinner");
  b.hidden=false;b.dataset.do="cancelSpin";b.textContent=L("Zakończ rzut","Cancel cast");$("toggleRod").hidden=true;
 }else if(phase==="fight"&&cast.progress>=.82&&life.owned.includes("net")){
  b.hidden=!!cast.netted;b.dataset.do="net";b.textContent=L("Użyj podbieraka · N","Use net · N");
 }
}
function netMesh(m,c,coat){
 const lift=(c.netAge||0)*.26,center=[c.scooping||c.scoopX!=null?.32*c.scoopX:-.23,-.352+lift,-1.13];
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
// Skin coordinates are local to the fish. The markings stay aligned when
// the fish turns in the water, moves onto the palms, or the camera pans.
function fishSkin(id){
 return id==="okon"?33:id==="szczupak"?34:["pstrag","pstragPot","lipien"].includes(id)?35:
  ["sum","wegorz","mietus"].includes(id)?36:["sandacz","bersz"].includes(id)?37:32;
}
function scaleUV(m,start,id,coord){
 const skin=fishSkin(id),data=m.data;
 for(let j=start;j<data.length;j+=9){
  const [u,v]=coord(data[j],data[j+1],data[j+2]);
  data[j+6]=2*skin+data[j+6]%2;
  data[j+7]+=2*Math.round(sat(u)*1024);
  data[j+8]+=2*Math.round((sat(v,-1,1)+1)*512);
 }
}
// A dedicated fish mesh lies across the player's palms in camera space.
function fishDistance(e,aspect){return Math.max(.69,.75*(.64+.29*sat(Math.sqrt(e.mass)*.5))/aspect);}
function showFish(m,e,coat,aspect,t,only=false){
 const slim=["wegorz","szczupak","sandacz","sum","sielawa","ukleja","bolen"].includes(e.id);
 const scale=.64+.29*sat(Math.sqrt(e.mass)*.5),z=-fishDistance(e,aspect);
 const y=-.086+.004*Math.sin(t*1.65),h=scale*(e.id==="wegorz"?.048:slim?.096:.142);
 const C=(e.myth&&mythFish.find(a=>a[0]===e.id)?.[6])||fish[e.id][7],red=["ploc","wzdrega","okon","jaz"].includes(e.id);
 const fin=red?0xd46731:0x887753,point=(u,v,w)=>[u*scale,y+v*h,z+w*h*.56];
 const stations=[[-.417,.075],[-.385,.31],[-.318,.61],[-.25,.84],[-.14,.988],[0,1],[.12,.81],[.22,.55],[.29,.29],[.33,.217],[.355,.19]];
 const body=stations.map(([x,r])=>({center:point(x,0,0),u:[0,h*r,0],v:[0,0,h*r*.55]}));
 m.material=0;const start=m.data.length;loft(m,body,C,26);
 for(let i=start;i<m.data.length;i+=9){
  const u=(m.data[i+1]-y)/h;
  const stripe=1-.12*sat(u+.38);
  for(let j=0;j<3;j++)m.data[i+6+j]=lerp(hex(C)[j]*(1-.47*sat(u))*stripe,[.87,.835,.734][j],sat(-u*1.27));
 }
 scaleUV(m,start,e.id,(X,Y)=>[(X/scale+.417)/.772,(Y-y)/h]);
 m.material=0;
 // Each ray bends away from the base. Vary the fan contour and membrane between rays.
 const fan=(a,b,c,bow)=>{
  const root=point(...a);
  let prev;
  for(let i=0;i<=14;i++){
   const u=i/14,f=Math.sin(Math.PI*u),q=add(mixPoint(b,c,u),mul(bow,f));
   const tip=point(...q),ridge=mixPoint(root,tip,i%2?.978:1);
   const elbow=add(mixPoint(root,ridge,.53),[.007*f,.001*f,.004*f]);
   if(i){
    const shade=.86+.13*f+.04*(i%2);
    m.tri(root,prev.elbow,elbow,fin,shade);
    m.quad(prev.elbow,prev.ridge,ridge,elbow,fin,shade*.92);
   }
   m.pole(root,elbow,.0012,.00085,red?0xd18858:0xb0a27d,3);
   m.pole(elbow,ridge,.00085,.00038,red?0xbe7648:0xb4a175,3);
   prev={ridge,elbow};
  }
 };
 for(const k of [-1,1])fan([.297,0,0],[.477,.85*k,.03],[.411,0,.03],[.009,.044*k,.029]);
 const highFin=["okon","sandacz","bersz"].includes(e.id);
 if(highFin){
  let prev;
  for(let i=0;i<=16;i++){
   const k=i/16,spine=point(-.164+.269*k,.932+.018*Math.sin(k*4),0);
   const tip=point(-.156+.284*k,1.007+.628*Math.sin(Math.pow(k,.72)*Math.PI)**.78,0);
   const edge=mixPoint(spine,tip,i%2?.84:.99);
   if(i)m.quad(prev[0],prev[1],edge,spine,0x897c49,.89+.12*(i%2));
   if(!(i%2))m.pole(spine,tip,.0017,.00037,0xbaa66b,5);
   prev=[spine,edge];
  }
  fan([.108,.82,0],[.182,1.14,0],[.245,.36,0],[.012,.11,.015]);
 }else fan([-.112,.86,0],[-.062,1.39,0],[.161,.73,0],[.012,.115,.026]);
 fan([-.22,-.13,.89],[-.066,-.46,1],[-.13,-.78,.93],[.016,-.078,.031]);
 fan([.09,-.72,0],[.17,-1.09,0],[.201,-.49,0],[.019,-.036,.022]);
 for(const [w,r,col] of [[.62,.020,0xd3b275],[.68,.013,0x182223],[.78,.004,0xf3f4db]])m.oval(...point(-.317,.235,w),r*scale,r*scale,.006,col,12);
 m.oval(...point(-.317,.235,.805),.0027*scale,.0021*scale,.002,0xdfffff,7);
 const lip=handCurve([[-.417,-.029,.025],[-.394,-.05,.268],[-.372,-.096,.445],[-.359,-.075,.528]].map(p=>point(...p)));
 for(let j=0;j<7;j++){
  const a=lip(j/7),b=lip((j+1)/7);
  m.pole(a,b,.0019,.0015,0x483223,5);
  m.pole(add(a,[0,-.002,0]),add(b,[0,-.002,0]),.0015,.0013,0xba9c74,5);
 }
 m.oval(...point(-.377,.19,.427),.0028,.0016,.0023,0x494639,6);
 for(let j=-5;j<5;j++){
  const g=i=>point(-.23-.05*(i/6)**2,i/8,.875*Math.cos(i*.16));
  m.pole(g(j),g(j+1),.0025,.0017,0x604c31);
 }
 // Sample the same cross sections used by the fish body at each finger.
 const belly=x=>{
  const u=x/scale,j=stations.findIndex(([a])=>a>=u);
  const [a,r]=stations[j-1],[b,s]=stations[j];
  return h*lerp(r,s,(u-a)/(b-a));
 };
 mythDetails(m,e,point);m.fishEnd=m.data.length;if(only)return;
 for(const k of [-1,1])supportFish(m,coat,(k<0?-.177:.219)*scale,y,z,k,belly);
}
function supportFish(m,coat,x,y,z,k,belly){
 const old=m.material,H=belly(x),base=y-H;
 const slope=(belly(x-.04)-belly(x+.04))/.08;
 const wrist=[x+k*.037,base-.068,z+.064];
 const extra=Math.max(0,-z-.69);
 playerSleeve(m,[x+k*(.28+extra*.23),base-.39-extra*.36,z+.432+extra*.83],wrist,coat,[1,0,0]);
 const rows=[[.044,-.086,.081,.028,.02,.72],[.037,-.068,.064,.031,.023,.8],
  [.03,-.056,.049,.032,.024,.98],[.021,-.044,.036,.035,.025,1],
  [.014,-.034,.024,.039,.025,1],[.008,-.026,.018,.042,.024,1],
  [.004,-.019,.013,.043,.023,.97],[.001,-.012,.011,.043,.022,.93],
  [0,-.006,.011,.042,.02,.88],[0,.001,.012,.041,.016,.79],
  [0,.006,.013,.04,.008,.68],[0,.008,.014,.038,.001,.56]];
 const n=32;
 loft(m,rows.map(([dx,dy,dz,w,d,shade],i)=>{
  const t=i/(rows.length-1),f=easeWalk(t/.84);
  const center=[x+k*dx,base+dy,z+dz];
  const outline=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,u=Math.cos(a),v=Math.sin(a);
   const bone=.0018*f*Math.cos(13.45*u+1.84*k)*Math.max(0,v);
   return add(center,[u*w,slope*w*u*f+.006*v*(1-f),d*v+bone+.003*f*u*u]);
  });
  return {center,outline,shade,handPart:1};
 }),handTone,n);
 // The opposed thumb rests against the far flank.
 const thumb=handCurve([[.006,-.047,.031],[-.016,-.036,.016],[-.031,-.024,-.007],[-.04,-.006,-.025],
  [-.046,.01,-.036],[-.05,.026,-.044],[-.052,.041,-.052]].map(([u,v,w])=>{
   const X=x+k*u;
   return [X,y-belly(X)+v,z+w*(.57+3.1*H)];
  }));
 playerDigit(m,thumb,()=>[-k*.64,0,-1],.0145,.65,true);
 for(let i=0;i<4;i++){
  const r=[.0106,.0109,.0101,.0089][i],X=x+k*[-.0314,-.01,.011,.0301][i];
  const len=[.075,.082,.074,.058][i],drift=k*[-.009,-.005,-.002,.0008][i];
  const path=handCurve([0,.14,.29,.43,.57,.72,.86,1].map(t=>{
   const pos=X+drift*t*t,height=belly(pos);
   const theta=Math.min(2.21,t*len/(.014+.59*H));
   const rise=(height+r)*(1-Math.cos(theta));
   const tail=Math.max(0,t*len-2.21*(.014+.59*H));
   return [pos,y-height+rise-.006+.004*t+tail*.54,
    z+(.55*height+r)*Math.sin(theta)+.019*(1-easeWalk(t/.53))+.006*t-tail*.55];
  }));
  playerDigit(m,path,t=>{
   const angle=Math.min(2.21,t*len/(.014+.59*H));
   return [0,-Math.cos(angle),Math.sin(angle)];
  },r,.74);
 }
 m.material=old;
}
