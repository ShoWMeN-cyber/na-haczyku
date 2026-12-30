// The boardwalk, house, navigation, collisions and map all use one local frame.
const sitesByLake=new Map();
function retreat(){
 if(sitesByLake.has(life.lake))return sitesByLake.get(life.lake);
 const angle=[3.22,2.60,3.04][life.lake],[x,z]=polar(lake(),angle,1),len=Math.hypot(x,z);
 const dx=-x/len,dz=-z/len,a=Math.atan2(dx,-dz);
 const at=(u,d)=>({x:x+dx*d-dz*u,z:z+dz*d+dx*u});
 const uv=(X,Z)=>({u:-(X-x)*dz+(Z-z)*dx,d:(X-x)*dx+(Z-z)*dz});
 const p=at(0,-8);
 let y=landY(p.x,p.z)+.49;
 for(let u=-3.4;u<=3.41;u+=.4)for(let d=-11.1;d<=-4.9;d+=.3){
  const pt=at(u,d);y=Math.max(y,landY(pt.x,pt.z)+.22);
 }
 const deck=d=>lerp(.68,y,sat((1-d)/6));
 const site={x,z,a,at,uv,y,deck};sitesByLake.set(life.lake,site);return site;
}
function nearHouse(x,z,pad=0){const {u,d}=retreat().uv(x,z);return Math.abs(u)<3.54+pad&&Math.abs(d+8)<3.52+pad;}
function inCabin(x,z){if(housing()!=="owned")return false;const {u,d}=retreat().uv(x,z);return Math.abs(u)<3.02&&d< -4.5&&d> -10.8;}
function privatePier(x,z,pad=0){
 if(housing()!=="owned")return false;
 const {u,d}=retreat().uv(x,z);
 return d>=-5.3-pad&&d<=8+pad&&Math.abs(u)<(d>5-pad?2.16:1.04)+pad;
}
function retreatFloor(x,z){
 if(housing()!=="owned")return;
 const {u,d}=retreat().uv(x,z),a=Math.abs(u);
 if(privatePier(x,z))return retreat().deck(d);
 if(a<=3.36&&d>=-11&&d<=-5){
  if(d< -10.52||a>2.91&&d< -6.55||Math.abs(d+6.6)<.2&&a>.84||d< -8.25&&u< -1.32||d< -9.45&&u>1.24)return null;
  return retreat().y;
 }
 if(a<1.6&&d> -5&&d< -4.5)return retreat().deck(d);
}
function visitRetreat(door=false){
 if(housing()!=="owned"||phase!=="idle"||me.aboard)return;
 const p=retreat(),d=door?-7.64:7.09;
 delete me.room;delete me.guide;trophy=null;
 Object.assign(me,p.at(0,d),{a:p.a,y:p.deck(d),driving:false,chair:false,cycling:false});
 cam=p.a;pitch=.12;range=14;sceneTick=-1;closeBook();save();
}
function homeRow(){
 const locked=me.aboard||phase!=="idle";
 return row(L("Mój domek","My cabin"),L("Taras, łóżko i prywatny pomost","Deck, bed and private pier"),btn(L("Domek","Cabin"),"cabin",locked)+btn(L("Pomost","Pier"),"go|retreat",locked,"solid"));
}
function buildRetreat(m){
 if(housing()!=="owned")return;
 const p=retreat(),y=p.y,post=[0x5c4230,0x966438,0x373d40][life.decor||0],trim=[0xe6cf9e,0xffe6b7,0xa4b4b1][life.decor||0],roof=[0x334745,0x754533,0x303646][life.decor||0];
 m.at(p.x,0,p.z,p.a);m.material=2;
 for(let i=0;i<52;i++){
  const d=-5+i*.25,w=d>=5?2.16:1.04;
  board(m,0,-.11,-d-.125,w*2,.11,.243,[0xbc8a58,0xb38054,0xad7951][i%3],(_,Z)=>p.deck(-Z));
 }
 for(const k of [-1,1]){
  for(let i=-5;i<=8;i+=2){
   const u=(i>5?1.99:.90)*k,h=p.deck(i);
   m.pole([u,-1,-i],[u,h+.23,-i],.10,.087,post,8);
   m.pole([u,h+.225,-i],[u,h+.27,-i],.094,.094,trim,8);
  }
  for(const d of [5.1,7.85]){
   m.pole([k*2,-1,-d],[k*2,.94,-d],.085,.085,post);
   m.material=22;m.box(k*2,.94,-d,.12,.19,.12,0xffd485);m.material=2;
  }
 }
 m.at(p.x,y,p.z,p.a);
 for(let i=0;i<27;i++)m.box(-3.24+i*.249,-.15,8,.244,.15,6,0xb78456);
 for(const k of [-1,1]){
  for(const z of [5.18,6.65,10.76]){const pt=p.at(k*3.09,-z),base=landY(pt.x,pt.z)-y-.23;
   m.box(k*3.09,base,z,.17,2.52-base,.17,post);
   m.material=26;m.box(k*3.09,base-.12,z,.36,-base-.27,.36,0x817d72);m.material=2;
  }
  m.box(k*3.09,.86,5.91,.1,.085,1.48,post);
  for(let i=0;i<14;i++){
   const h=i*.18,c=i%2?0x9b6242:0xa87048;
   m.box(k*3.09,h,8.7,.16,.177,4.25,c);
   if(i<5||i>10)m.box(k*2,h,6.64,2.18,.177,.16,c);
   else for(const j of [-1,1])m.box(k*2+j*.89,h,6.64,.42,.177,.16,c);
   m.box(0,h,10.79,3.1,.177,.15,c);m.box(k*2.33,h,10.79,1.58,.177,.15,c);
  }
  for(const z of [6.52,10.85])for(let i=0;i<8;i++){
   const h=2.49+.167*i,w=3.24-i*.396;
   m.quad([0,h,z],[k*w,h,z],[k*(w-.394),h+.163,z],[0,h+.163,z],i%2?0x955734:0x865030);
  }
  m.box(0,2.38,6.53,1.81,.16,.17,post);
  m.box(k*2,.81,6.48,1.68,.083,.32,post);
  m.material=30;m.box(k*2,.91,6.61,1.35,1.07,.025,0x354854);
  m.material=2;
  for(let i=0;i<7;i++)m.box(k*3.09,.04,5.25+.2*i,.055,.82,.055,trim);
  m.box(k*3.09,-.29,8,.21,.17,6.08,post);
  m.material=2;
  for(const j of [5.18,6.55])m.pole([k*3.09,1.82,j],[k*2.52,2.48,j],.056,.059,post,8);
  m.material=10;
  for(const j of [1.73,2.03])m.box(k*1.04,j,6.4,.155,.037,.16,0x41392d);
  m.material=22;m.box(k*1.04,1.77,6.4,.093,.26,.096,0xffd487);
  m.material=2;
  for(const x of [.92,1.35,2,2.65])m.box(x*k,x===.92?0:.89,6.5,.075,x===.92?2.56:1.1,.09,trim);
  for(const h of [.88,1.45,1.99])m.box(k*2,h,6.51,1.49,.065,.09,trim);
  m.material=10;
  m.quad([0,3.87,4.64],[k*3.62,2.41,4.64],[k*3.62,2.41,11.31],[0,3.87,11.31],roof);
  for(let i=0;i<19;i++)m.pole([0,3.88,4.65+i*.37],[k*3.62,2.42,4.65+i*.37],.025,.025,0x4d635c,4);
  m.pole([0,3.85,4.64],[k*3.66,2.4,4.64],.085,.085,trim);
  m.material=2;
 }
 m.material=26;
 for(let j=0;j<13;j++)for(const k of [-1,1]){
  const offset=k*.141;
  m.box(1.86+(j%2?offset:0),2.31+j*.135,9.81+(j%2?0:offset),j%2?.274:.56,.132,j%2?.56:.274,j%3?0xa5654a:0x8e5846);
 }
 m.box(1.86,4.06,9.81,.68,.122,.68,0x968975);
 m.material=2;
 m.box(-2.16,0,9.28,1.38,.35,2.17,post);m.material=15;
 m.box(-2.16,.35,9.28,1.36,.16,2.12,0xe2dabe);m.box(-2.16,.51,8.98,1.37,.11,1.58,0x46685b);
 m.oval(-2.16,.57,10.02,.58,.13,.28,0xf5ebd6);
 for(let i=0;i<8;i++)m.box(-2.16,.62,8.29+.17*i,1.37,.009,.019,0x9eb296);
 m.material=2;
 m.box(2.07,0,10.02,1.38,.74,.72,post);m.box(2.07,.74,10.02,1.44,.05,.79,trim);
 for(let i=0;i<3;i++){m.pole([1.62+i*.32,.8,10.04],[1.68+i*.32,2.4,10.42],.024,.008,0x464e3a);m.oval(1.62+i*.32,1.04,10.06,.06,.09,.06,0xcba365);}
 cabinExtras(m);m.material=15;m.box(0,.01,8.51,2.44,.018,1.21,0x9a4936);
 for(let k=-3;k<=3;k++)m.box(k*.33,.03,8.51,.045,.009,1.18,trim);
 m.material=22;m.oval(0,2.25,8.25,.17,.13,.17,0xffde96);m.pole([0,2.37,8.25],[0,3.84,8.25],.012,.012,post);
 m.material=0;m.at(0,0,0);
}
function garagePoint(){return {x:v.town.x-6,y:v.town.y+.06,z:v.town.z-6.3,a:1.04,lake:life.lake};}
function parkedSUV(m,p){
 m.at(p.x,p.y,p.z,p.a);
 const paint=0x436258,rubber=0x212a2a,glass=0x364856,silver=0xadb8ad;
 m.material=27;m.box(0,.46,0,1.85,.64,4,paint);m.box(0,1.1,.59,1.77,.76,2.74,paint);
 m.material=30;m.box(0,1.16,.58,1.8,.59,2.8,glass);
 m.material=27;m.box(0,1.83,.58,1.89,.105,2.89,0xe1dfcc);
 for(const k of [-1,1]){
  m.material=27;
  for(const z of [-.79,.16,1.33,1.96])m.box(.89*k,1.1,z,.072,.76,.105,paint);
  m.material=28;
  for(const z of [-.76,.17,1.33])m.box(.93*k,.55,z,.012,.55,.013,rubber);
  m.box(.93*k,.64,.31,.023,.047,1.98,rubber);
  m.material=29;
  for(const z of [-.02,1.15])m.box(.96*k,.97,z,.05,.038,.19,silver);
  m.box(.73*k,.54,-2.12,.24,.055,.056,silver);
  m.material=28;
  m.box(.97*k,.41,0,.14,.08,1.58,rubber);
  m.box(.74*k,1.97,.59,.056,.06,2.62,rubber);
  m.box(0,.44,2*k,1.99,.19,.18,rubber);
  m.material=30;m.box(.71*k,.82,-2.02,.32,.2,.08,0xffe6ac);
  m.box(.78*k,.68,2,.19,.31,.06,0xa52b18);
  m.material=28;m.box(1.01*k,1.22,-.67,.22,.15,.13,rubber);
  for(const z of [-1.34,1.32]){
   const axle=(u,r,c)=>m.pole([.78*k,.43,z],[u*k,.43,z],r,r,c,16);
   axle(1.04,.43,rubber);m.material=29;axle(1.05,.235,silver);m.material=28;axle(1.064,.135,rubber);
   m.material=29;
   for(let j=0;j<6;j++){
    const a=TAU*j/6,yy=.43+.092*Math.cos(a),zz=z+.092*Math.sin(a);
    m.pole([k*1.061,yy,zz],[k*1.083,yy,zz],.018,.016,silver,6);
   }
   m.material=28;
   for(let j=0;j<14;j++){const a=j*TAU/14;m.box(k*.96,.393+.42*Math.cos(a),z+.42*Math.sin(a),.22,.075,.081,rubber);}
  }
 }
 for(let j=0;j<6;j++)m.box(0,.74+j*.048,-2.03,1.03,.026,.076,rubber);
 for(let j=0;j<5;j++)m.box(0,2,-.54+j*.55,1.56,.042,.044,rubber);
 m.pole([0,1.1,1.93],[0,1.1,2.23],.425,.425,rubber,16);m.pole([0,1.1,2.22],[0,1.1,2.25],.213,.213,silver,14);
 m.material=0;m.at(0,0,0);
}
function suvDash(m){
 m.material=27;m.box(0,-.46,-1.77,1.97,.18,1.24,0x436258);
 for(const k of [-1,1])m.box(k*.86,-.29,-1.81,.055,.036,1,0x31372f);
 m.material=0;m.box(0,-.33,-.94,.39,.17,.1,0x172b28);
 for(let j=0;j<15;j++)m.box(-.14+j*.019,-.214,-.875,.01,.025,.009,j<Math.abs(me.speed||0)*.86?0xd4eabb:0x50625a);
}
function fishingChair(m){
 m.material=39;m.at(me.x,me.y,me.z,me.seatYaw||0);
 const frame=0x45473c,seat=0x526544;
 for(const k of [-1,1]){
  for(const j of [-1,1])m.pole([k*.31,.018,j*.29],[k*.31,.48,-j*.26],.021,.021,frame);
  m.pole([k*.31,.36,.25],[k*.31,1.02,.36],.021,.021,frame);
  m.box(k*.31,.61,0,.062,.047,.51,frame);
  m.pole([k*.31,.27,-.23],[k*.31,.63,-.23],.019,.019,frame);
 }
 m.material=38;m.box(0,.43,0,.63,.055,.54,seat);
 m.quad([-.31,.46,.25],[.31,.46,.25],[.31,1.02,.36],[-.31,1.02,.36],seat);m.material=0;m.at(0,0,0);
}
