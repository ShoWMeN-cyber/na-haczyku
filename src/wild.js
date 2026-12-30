let fieldPan=0;
function routeAudio(g,bus){
 const ctx=sound.ctx,dest=sound.buses[bus];
 if(!ctx.createStereoPanner||!fieldPan){g.connect(dest);return;}
 const p=ctx.createStereoPanner();p.pan.value=sat(fieldPan,-1,1);g.connect(p);p.connect(dest);
}
function natureSound(){
 if(!sound.ctx||!sound.enabled||me.room)return;
 const t=elapsed;
 if(sound.spatialAt>t&&sound.spatialAt-t<4)return;
 sound.spatialAt=t+.33;
 const bearing=p=>Math.sin(Math.atan2(p.x-me.x,me.z-p.z)-cam);
 const dog=houndSite();
 if(Math.floor(t/13)!==ambience.dogTime){
  ambience.dogTime=Math.floor(t/13);fieldPan=bearing(dog);
  const a=.15/(1+Math.hypot(me.x-dog.x,me.z-dog.z)*.11);
  for(const gap of [0,.28]){soundBurst(626,146,.24,a*1.35,3,gap);sound.tone(336,108,.18,a*.68,gap,"triangle");}
 }
 if(!isIce()&&life.time>5&&life.time<20&&t>(ambience.flight||0)){
  ambience.flight=t+4+Math.random()*5;
  for(let i=0;i<6;i++){fieldPan=Math.sin(t*.21+i*.44-cam);soundBurst(1800,410,.13,.06,1.3,i*.131,"nature");}
  sound.tone(1710,2300,.19,.014,.63,"sine","nature");
 }
 const wind=weatherAt().wind;
 if(t>(ambience.reeds||0)){
  fieldPan=Math.sin(.87-cam);ambience.reeds=t+1.53;soundBurst(4310,1410,2.4,.011+.063*wind,1.5,0,"nature");
 }
 if(deepView()){
  fieldPan=Math.sin(t*.73)*.57;soundBurst(340,92,.61,.104,1,0,"nature");
  if(Math.random()<.54)sound.tone(410,790,.107,.026,.13,"sine","nature");
 }
 fieldPan=0;
}
function drawTent(m,t,h){
 m.at(h.x,h.y,h.z,h.a);m.material=6;
 const col=[0x86552c,0x646e40,0x526557][life.decor||0];
 for(const k of [-1,1]){
  const p=(u,z)=>[k*u*1.12,-.07+1.57*Math.cos(u*1.57),z];
  for(let j=0;j<7;j++){
   const a=j/7,b=(j+1)/7;
   m.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),col,1-.043*j);
   m.tri(p(a,1),p(b,1),[0,0,1],col);
   m.tri(p(a,-1),p(b,-1),[0,0,-1],j<4?0x232820:col);
   for(const z of [-1,0,1])m.pole(p(a,z),p(b,z),.014,.014,0xd4c59c,5);
  }
  m.pole(p(.29,-1),[k*1.6,.01,-1.46],.006,.006,0xddb16b,4);
 }
 m.at(h.x,h.y,h.z,h.a);m.material=26;
 for(let j=0;j<11;j++)m.oval(1.81+.37*Math.sin(j*.571),.046,.37*Math.cos(j*.571),.139,.105,.115,0x807566,7);
 m.material=2;
 for(let j=0;j<5;j++)m.pole([1.81+.35*Math.sin(j*1.26),.05,.35*Math.cos(j*1.26)],[1.81,.31,0],.06,.044,0x60432f);
 if(h.until>nowHour()){
  m.material=4;
  for(let j=0;j<7;j++)m.pole([1.81+.135*Math.sin(j),.105,.136*Math.cos(j)],[1.81+.072*Math.sin(t*4+j),.44+.129*Math.cos(j+t*5),.09*Math.sin(t+j)],.096,.001,0xff9633);
 }
 m.material=29;m.pole([1.81,.53,0],[1.81,.77,0],.142,.177,0x505150,14);
 for(let j of [-1,1])m.pole([1.81+.43*j,.005,0],[1.81,.918,0],.013,.013,0x43433b,5);
 m.pole([1.81,.918,0],[1.81,.76,0],.009,.009,0x45473c);
}
function pondLife(m,t){
 const x=-3.85,z=v.tip-4.91;
 if(Math.hypot(me.x-x,me.z-z)>29||isIce())return;
 // Beaver lodge with a woven core at the waterline.
 m.at(x,.014,z,.8);m.material=2;
 for(let j=0;j<22;j++){
  const a=j*2.39;
  m.pole([.62*Math.sin(a),.019,.65*Math.cos(a)],[.24*Math.sin(a+2),.36+.14*Math.sin(a*7),.26*Math.cos(a+2)],.047,.023,j%2?0x6d503a:0x95816a,6);
 }
 const u=t*.41,px=x+1.1+1.24*Math.sin(u),pz=z-1.42+.96*Math.cos(u);
 const a=Math.atan2(1.24*Math.cos(u),.96*Math.sin(u));
 const diving=Math.max(0,Math.sin(.73*t))**7;
 m.at(px,.035-.28*diving,pz,a);m.material=42;
 contour(m,[[-.34,.04,.019,.016],[-.26,.092,.111,.094],[-.16,.093,.132,.132],[.092,.047,.186,.149],[.24,.033,.138,.118],[.33,.012,.034,.027]],0x684729);
 m.material=0;m.oval(0,.01,.46,.104,.022,.184,0x382e24);
 for(const k of [-1,1]){
  m.oval(.073*k,.184,-.187,.033,.042,.026,0x513527,7);
  m.oval(.089*k,.13,-.292,.012,.014,.013,0x17140e,7);
 }
 m.oval(0,.075,-.332,.042,.022,.021,0x28251f);
 if(Math.cos(u)<.74)m.pole([-.42,.063,-.32],[.41,.03,-.33],.027,.023,0xb38a5a,7);
 else{m.at(x,.02,z,.8);m.pole([-.42,.23,-.21],[.41,.35,-.32],.027,.023,0xb38a5a,7);}
 if(diving<.44)slipstream(m,px,pz,a,.8,t);
 m.at(0,0,0);
 for(let j=0;j<5;j++){
  const bx=(j%2?1:-1)*(2.49+.43*j),bz=v.tip-.66*j+.4* Math.cos(j);
  const leap=Math.max(0,Math.sin(.92*t+2.32*j))**14;
  m.oval(bx,.016,bz,.185,.014,.141,0x57713b);
  m.oval(bx,.059+leap*.16,bz,.068,.04,.095,0x687d36,8);
  for(const k of [-1,1]){
   m.oval(bx+k*.041,.091+leap*.16,bz+.037,.016,.018,.014,0xae9f43);
   m.oval(bx+k*.041,.092+leap*.16,bz+.048,.009,.009,.006,0x141510);
   m.pole([bx,.05+leap*.14,bz-.04],[bx+k*.107,.048,bz-.064-.064*leap],.024,.01,0x637332);
  }
 }
}
function meadow(m,t){
 for(let j=0;j<6;j++){
  const kind=j%3,base=1.09+j*.97,near=polar(lake(),base,1.13),alert=sat(1-Math.hypot(near[0]-me.x,near[1]-me.z)/12);
  const u=t*(kind===1?.43:.22)+j;
  const [x,z]=polar(lake(),base+.045*Math.sin(u),1.12+.05*Math.cos(u)+alert*.14);
  if(inTownClearing(x,z)||nearHouse(x,z,2)||Math.hypot(x-me.x,z-me.z)>32)continue;
  const [nx,nz]=polar(lake(),base+.045*Math.sin(u+.01),1.12+.05*Math.cos(u+.01)+alert*.14);
  const a=Math.atan2(nx-x,z-nz),y=landY(x,z);
  if(kind===2){
   const f=t*5.7%10,k=1.17;
   m.between(forestPose(false,Math.floor(f)),forestPose(false,(Math.floor(f)+1)%10),f%1,x,y,z,a,k);
   m.instance(forestHead(false,0),x+.347*k*Math.sin(a),y,z-.347*k*Math.cos(a),a,k);
   m.at(x,y,z,a);m.material=2;
   for(const s of [-1,1])for(let n=0;n<4;n++){
    const p=i=>[s*(.12+i*.071),1.63+i*.112,-.72+.123*i];
    m.pole(p(n),p(n+1),.027-n*.005,.021-n*.005,0xa18b69);
    m.pole(p(n),add(p(n),[s*.042,.173,-.033]),.017,.002,0xb7a586);
   }
   continue;
  }
  const hare=kind===1,k=hare?.52:1,c=hare?0x95775a:0x554435,hop=hare?.17*Math.max(0,Math.sin(t*6))**2:0;
  m.at(x,y+hop,z,a);m.material=42;
  contour(m,[[-.57,.47,.091,.071],[-.37,.581,.162,.183],[-.19,.596,.219,.292],[.063,.61,.236,.253],[.32,.56,.214,.245],[.482,.55,.051,.048]].map(r=>r.map(n=>n*k)),c);
  if(hare)m.oval(0,.31,.248,.041,.045,.04,0xe2d6ca);
  for(const s of [-1,1]){
   m.oval(.132*s*k,.631*k,-.444*k,.026*k,.025*k,.023*k,0x1c1513);
   m.pole([s*.089*k,.71*k,-.315*k],[s*.165*k,(hare?1.26:.885)*k,-.23*k],.061*k,.015*k,c,7);
   if(!hare)m.pole([.081*s,.434,-.501],[.128*s,.509,-.584],.017,.002,0xefe3c1);
   for(const d of [-1,1]){
    const f=t*5.8+d*s*1.57;
    curvedLimb(m,[[[s*.127*k,.55*k,d*.245*k],.094*k],[[s*.122*k,.236*k,(.284*d+.054*Math.sin(f))*k],.048*k],[[s*.124*k,.078*k*Math.max(0,Math.cos(f)),(.243*d+.107*Math.sin(f))*k],.032*k]],c,7);
   }
  }
  m.material=0;m.oval(0,.463*k,-.572*k,.091*k,.068*k,.03*k,0x382828);
 }
}
function wildScene(m,t){
 displayTrophy(m,t);
 if(hab()?.lake===life.lake)drawTent(m,t,hab());
 pondLife(m,t);meadow(m,t);
 m.at(0,0,0);m.material=0;
 if(!isIce()&&period(life.time)!=="noc")for(let j=0;j<21;j++){
  const a=j*2.43+t*.41,x=me.x+4*Math.sin(a)+.21*Math.sin(t*2+j),z=me.z+4.5*Math.cos(a*.94+j),y=Math.max(landY(x,z),0)+.64+.37*Math.sin(a*3.47);
  const b=j%3===0,s=b?.07:.048;
  const w=Math.sin(t*(b?13:26)+j)*s,p=[x,y,z];
  m.pole(p,[x,y,z+s*1.38],.005,.002,b?0x392c1c:0x156d83,4);
  for(const k of [-1,1])m.quad(p,[x+k*s,y+w,z-.024],[x+k*s*.78,y+w,z+.043],[x,y,z+.04],b?(j%2?0xe9aa4c:0xffe6bc):0x99b7b1);
 }
 if(season()===2)for(let i=0;i<53;i++){
  const age=(t*.22+i*.717)%1,x=7*Math.sin(i*238.4)+age*1.2,z=v.tip+5*Math.sin(i*1.71),y=.028+Math.max(0,.8-age)*6;
  m.quad([x,y,z],[x+.062,y+.005,z-.041],[x+.14,y,z+.056],[x+.054,y+.012,z+.058],i%2?0xbe712d:0xcfa450);
 }
 m.at(0,0,0);m.material=0;
}
function cabinExtras(m){
 const accent=[0x864531,0x667344,0x344452][life.decor||0];
 m.material=2;
 for(const x of [-.97,.97]){
  m.box(x,1.09,10.664,1.42,.97,.072,0x533728);
  m.box(x,1.137,10.62,1.34,.875,.035,0xe4d2ab);
  for(let j=0;j<3;j++)m.box(x,.121+j*.156,10.49,.71,.123,.33,accent);
 }
 m.material=15;m.box(-2.87,.15,7.23,.37,.54,.79,accent);m.box(-2.61,.3,7.23,.51,.22,.79,accent);
 for(let i=0;i<3;i++){m.material=2;m.box(-2.938,.85+i*.44,8.42,.22,.035,1.1,0x674532);
  for(let j=0;j<6;j++){m.material=15;m.box(-2.891,.89+i*.44,8.02+j*.137,.175,.21+.115*Math.sin(j*4)**2,.09,[accent,0xc6af78,0x44503d][j%3]);}}
 m.material=0;
}
function displayTrophy(m,t){
 if(housing()!=="owned"||!inCabin(me.x,me.z))return;
 const p=retreat();m.at(p.x,p.y,p.z,p.a);
 const list=Object.entries(life.records||{}).sort((a,b)=>b[1].mass-a[1].mass);
 for(let i=0;i<2;i++){
  const id=list[i]?.[0];
  if(id){const q=m.point([i?.97:-.97,1.55,10.36]);swimmingFish(m,id,...q,p.a+Math.PI*.5,.71,0);m.at(p.x,p.y,p.z,p.a);}
 }
}
