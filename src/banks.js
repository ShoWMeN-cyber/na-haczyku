// The same site defines the visual habitat, map legend and local feeding preference.
const bankProfiles=[[],[
 ["Zatoka grążeli","Yellow lily bay","lin","srebrzysty"],
 ["Olszowy przesmyk","Alder narrows","karp","lin"],
 ["Rozlewisko","Floodplain","amur","tolpyga"],
 ["Cypel czapli","Heron point","szczupak","krap"],
 ["Pod wieżą","Lookout channel","szczupak","lin"],
 ["Wierzbowa kosa","Willow spit","karp","wegorz"]
],[
 ["Zatoka potoku","Stream bay","pstrag","klen"],
 ["Żwirowa plaża","Gravel beach","okon","jelec"],
 ["Pod urwiskiem","Cliff face","sandacz","mietus"],
 ["Świerkowy stok","Spruce slope","sieja","pstrag"],
 ["Przelew zapory","Spillway","sandacz","brzana"],
 ["Kamienna grań","Stone ridge","pstrag","okon"]
]];
function bankHint(site){
 if(!life.lake)return "";
 const [, ,a,b]=bankProfiles[life.lake][site.i];
 return ui(fish[a][0])+" · "+ui(fish[b][0])+" · ";
}
function localHabitat(id,p){
 if(!life.lake||!p)return 1;
 let boost=0;
 for(const site of reedDocks()){
  if(!bankProfiles[life.lake][site.i].includes(id,2))continue;
  const x=p.x-site.x,z=p.z-site.z;
  const dis=Math.hypot((x*site.dx+z*site.dz-site.end-10)*.59,z*site.dx-x*site.dz);
  boost=Math.max(boost,sat(1-dis/9));
 }
 return 1+boost*2.7;
}
function fishMarket(m,p){
 const cloth=[0x366866,0x646e39,0x784533][life.lake];
 m.at(p.x,p.y,p.z);m.material=3;
 for(const k of [-1,1])for(const x of [-2.27,2.27])m.pole([x,-1,1.22*k],[x,2.46+.23*k,1.22*k],.072,.065,0x745235,7);
 for(let i=0;i<14;i++){
  const x=-2.59+i*.37,c=i%2?0xefe3b8:cloth;
  m.material=15;m.quad([x,2.24,-1.54],[x,2.79,1.56],[x+.37,2.79,1.56],[x+.37,2.24,-1.54],c);
  m.quad([x,2.24,-1.54],[x+.37,2.24,-1.54],[x+.37,2.07,-1.54],[x,2.07,-1.54],c);
 }
 m.material=2;woodenSign(m,localInn().homeSign,1.96,-1.59,.066);
 for(let j=0;j<6;j++)m.box(0,-.18+j*.181,-1.02,4.35,.17,.69,0x865538+j*0x040505);
 m.box(0,.92,-1.02,4.59,.1,.86,0xd1ae75);
 for(let i=-1;i<=1;i++){
  m.box(i*1.25,1.02,-1,.99,.09,.63,0x624533);
  for(const k of [-1,1])m.box(i*1.25,1.06,-1+.32*k,1.04,.156,.036,0xc79962);
  for(let j=0;j<5;j++){
   const x=i*1.25+(j-2)*.185;
   m.material=26;m.oval(x,1.16,-1,.072,.077,.226,i===1?0x8da0a0:0xc2b99b,7);
   m.tri([x,1.17,-.82],[x-.075,1.19,-.69],[x+.075,1.19,-.69],0x726953);m.material=2;
  }
 }
 for(let j=0;j<4;j++)m.pole([1.62+j*.15,-.28,.6],[1.23+j*.35,2.53,.39],.035,.007,0x473825);
 m.at(0,0,0);m.material=0;
}
function regionalTrees(canopy){
 if(!life.lake)return;
 const rnd=seeded(lake().seed*401),marsh=life.lake===1;
 // Irregular clumps leave gaps between birches and the longer lines of conifers.
 for(let i=0;i<(marsh?76:94);i++){
  const a=TAU*(i+rnd())/(marsh?76:94),r=1.09+rnd()**1.6*(marsh?.55:.75);
  const [x,z]=polar(lake(),a,r);
  for(let j=0;j<5;j++){
   const X=x+8*(rnd()-.5),Z=z+6*(rnd()-.5),h=(.39+rnd()*.69)*(marsh?9:15);
   if(ratio(X,Z)<1.07||inTownClearing(X,Z)||innClearing(X,Z,v)||nearHouse(X,Z,4)||reedHit(X,Z,3.8)||
      [v.home,v.camp,v.pier].some(p=>Math.hypot(X-p.x,Z-p.z)<10)||Math.abs(X)<6&&Z>v.tip)continue;
   canopy(X,landY(X,Z)-h*.105,Z,(marsh?4:0)+j%4,h*(marsh?.99:.62),h,.72+.26*rnd(),i%2);
  }
 }
 if(marsh)for(const p of reedIslands){
  if(p===reedIslands[2])continue;
  for(let j=-1;j<=1;j++){
   const h=(j?2.54:4.7)+rnd()*1.14;
   canopy(p.x+j*1.89,.13,p.z+j*.45,4+(j+3)%4,h*1.02,h,.86+.13*rnd(),j===1);
  }
 }
}
function lilyFan(m,x,z,s,angle,bloom){
 m.at(x,.026,z,angle);m.material=20;
 const R=i=>[s*Math.cos(i*.496),s*.055*Math.sin(i*1.6),s*.88*Math.sin(i*.496)];
 for(let i=0;i<12;i++)m.tri([0,.006,0],R(i),R(i+1),i%3?0x698739:0x819747);
 if(!bloom)return;
 m.material=0;
 for(let k=0;k<2;k++)for(let j=0;j<7;j++){
  const a=j*TAU/7+k*.43,tip=[Math.cos(a)*(.091-.045*k),.076+.037*k,Math.sin(a)*(.091-.045*k)];
  const side=b=>[Math.cos(a+b)*.046,.043,Math.sin(a+b)*.046];
  m.quad([0,.012,0],side(-.46),tip,side(.46),k?0xffdc64:0xfff4ce);
 }
 m.oval(0,.073,0,.022,.035,.022,0xd89925,6);
}
function marshBanks(m,r){
 const patches=[[-4.8,v.tip-1.6],[5.3,v.tip-4.1],[-6,v.tip-9.2]];
 for(const p of reedIslands){
  for(let i=0;i<9;i++){
   const a=i*TAU/9;
   patches.push([p.x+(p.rx+1.4)*Math.cos(a),p.z+(p.rz+1.42)*Math.sin(a)]);
  }
 }
 for(const p of reedDocks())for(const k of [-1,1]){
  const q=p.at(p.end+1.35,3.15*k);patches.push([q.x,q.z]);
 }
 for(const [x,z] of patches)for(let k=0;k<11;k++){
  const X=x+3.1*(r()-.5),Z=z+2.2*(r()-.5);
  if(fishingWater(X,Z,.22))lilyFan(m,X,Z,.117+.157*r(),TAU*r(),k%7===0);
 }
 // Sedges form broken arcs around the bays, not walls across the casting lanes.
 for(let i=0;i<66;i++){
  const a=r()*TAU,[x,z]=polar(lake(),a,.963);
  if(z>v.tip-3&&Math.abs(x)<8||reedHit(x,z,4)||privatePier(x,z,4))continue;
  for(let j=0;j<12;j++){
   const X=x+3*(r()-.5),Z=z+2*(r()-.5);
   if(!lakeWater(X,Z))continue;
   m.at(X,-.12,Z,r()*TAU);m.material=20;m.wind=.61;
   const h=.82+r()*.96;
   for(let k=0;k<4;k++){
    const u=.18*Math.cos(1.57*k),w=.18*Math.sin(1.57*k);
    m.tri([-.037,0,0],[.037,0,.016],[u,h*(.58+r()*.41),w],k%2?0x889543:0x617438);
   }
   m.wind=0;
   if(j%3===0){m.pole([0,0,0],[.026,h,0],.014,.009,0x838348,4);m.pole([.023,h-.21,0],[.026,h,0],.032,.024,0x704627,5);}
  }
 }
 m.at(6,.36,-15,.1);m.material=2;
 for(let i=0;i<11;i++)m.box((i-5)*.24,3.863,0,.23,.053,2.75,0x9e774f);
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++)m.pole([j*.305,4.86,side*1.14],[j*.305,6.03,side*1.14],.032,.031,0x815e38,5);
  m.box(0,5.98,side*1.15,2.88,.18,.18,0x512f25);
  m.box(side*1.16,5.98,0,.18,.18,2.88,0x674733);
 }
}
function granite(m,x,y,z,w,h,d,a,shade){
 m.at(x,y,z,a);m.material=26;
 const point=(i,r,b)=>{
  const t=i*TAU/7;
  return [w*(Math.cos(t)*r+.16*b),h*(b+.13*Math.cos(t+1)*b),d*(Math.sin(t)*r-.16*b)];
 };
 for(let i=0;i<7;i++){
  const p=point(i,1,0),q=point(i+1,1,0),u=point(i,.81,.61),v=point(i+1,.81,.61),j=point(i,.57,.97),k=point(i+1,.57,.97);
  m.quad(p,u,v,q,shade,.67+.07*(i%3));m.quad(u,j,k,v,shade,.86+.05*(i%3));
  m.tri(j,k,[w*.08,h*1.04,0],shade,1.08);
 }
}
let cliffs;
function escarpment(){
 if(cliffs)return cliffs;
 cliffs=[];
 const rng=seeded(109785);
 for(let i=0;i<131;i++){
  const a=2.74+i*.026,[x,z]=polar(lake(),a,1.23+.085*rng());
  if(nearHouse(x,z,9)||reedHit(x,z,6)||inTownClearing(x,z)||Math.sin(7*a+.5)<-.22)continue;
  const h=5+4*rng()+6*sat(Math.sin(a*7-.4)),s=3.12+2.25*rng();
  cliffs.push({x,z,a,h,s,y:landY(x,z)-2.08});
 }
 return cliffs;
}
function cliffHit(x,z){
 if(life.lake!==2||ratio(x,z)<1.101||ratio(x,z)>1.48)return false;
 return escarpment().some(p=>(p.x-x)**2+(p.z-z)**2<(p.s*.95)**2);
}
function mountainBanks(m,r){
 const tones=[0x69757b,0x818c8e,0x798486,0x9c9b8e,0x6a726a];
 for(let i=0;i<134;i++){
  const a=i/134*TAU,[x,z]=polar(lake(),a,1.026);
  if(z>lake().rz*.49||reedHit(x,z,3.8)||nearHouse(x,z,6))continue;
  const scale=(.65+r()*1.23)*(.8+.39*Math.sin(a*7));
  for(let j=0;j<3;j++){
   const [X,Z]=polar(lake(),a+.023*j,1.014+.009*j);
   if(reedHit(X,Z,2.4)||privatePier(X,Z,3))continue;
   const s=scale*(.44+r()*.73);
   granite(m,X,-.33,Z,s,s*(.63+r()*.59)+.43,s*.76,a+.4*r(),tones[(i+j)%5]);
  }
 }
 for(const dock of reedDocks())for(const k of [-1,1])for(let i=0;i<12;i++){
  const p=dock.at(-3+r()*4,k*(1.85+1.85*r())),s=.18+.69*r()**2;
  granite(m,p.x,landY(p.x,p.z)-.13,p.z,s,s*.85+.14,s*.89,r()*TAU,tones[i%5]);
 }
 // The high outcrops sit above the shoreline footpath.
 for(const {x,z,y,a,h,s} of escarpment()){
  const tone=tones[Math.floor(5*r())],angle=a+r()*1.28;
  granite(m,x,y,z,s,h*.78,s*.86,angle,tone);
  granite(m,x+.48*Math.cos(a),y+h*.41,z+.48*Math.sin(a),s*.87,h*.61,s*.78,angle+.35,tone);
  granite(m,x-2.02*Math.cos(a),y-1.42,z-2.02*Math.sin(a),s*.82,h*.64,s*.74,angle-.18,0x687778);
 }
}
function regionalBanks(m){
 if(!life.lake)return;
 const r=seeded(700+lake().seed);
 if(life.lake===1)marshBanks(m,r);else mountainBanks(m,r);
 for(const p of reedDocks()){
  m.at(p.x,0,p.z,p.a);m.material=2;
  // A little painted enamel plate and handrail at the bank end of the boards.
  const h=p.deck(0);
  for(const k of [-1,1]){
   for(const d of [0,1.58])m.pole([k*.61,h-.12,-d],[k*.61,h+.75,-d],.044,.045,0x684a34,6);
   m.pole([k*.61,h+.74,.02],[k*.61,h+.74,-1.62],.053,.053,0xb28352,7);
  }
  m.material=6;m.box(-.61,h+.48,.063,.34,.25,.036,life.lake===1?0x305845:0x255069);
  for(let i=0;i<=p.i;i++)m.box(-.61+(i-p.i*.5)*.045,h+.54,.084,.023,.129,.007,0xf6d8a0);
 }
 m.at(0,0,0);m.material=0;m.wind=0;
}
function bankChart(g,px,pz,scale){
 if(!life.lake)return;
 g.save();g.textAlign="center";g.font="bold 13px system-ui";
 if(life.lake===1){
  for(const p of reedIslands){
   if(p===reedIslands[2])continue;
   g.fillStyle="#4a7150";
   for(let j=-1;j<=1;j++){g.beginPath();g.arc(px(p.x+j*1.94),pz(p.z+.47*j),Math.min(7,scale*1.38),0,TAU);g.fill();}
  }
  const x=px(6),z=pz(-15);
  g.fillStyle="#473e29";g.fillRect(x-4,z-5,8,11);g.fillText(L("Wieża","Tower"),x,z-10);
 }else{
  const z=pz(-.77*lake().rz);
  g.fillStyle="#234859";g.fillText(L("Zapora","Dam"),px(6),z-10);
  for(const x of [3.7,8.1,12.5]){g.fillStyle="#fcf5dd";g.fillRect(px(x)-2,z,4,5);}
 }
 g.restore();
}
