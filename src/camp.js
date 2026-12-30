// One set of world-space contacts for all grills. Each shoe meets the terrain separately.
const grills=new Map();
function grillSite(){
 if(grills.has(life.lake))return grills.get(life.lake);
 const x=v.camp.x+1.79,z=v.camp.z+.38,feet=[];
 for(const a of [-1,1])for(const b of [-1,1]){
  const u=a*.398,w=b*.278;
  feet.push({u,w,y:landY(x+u,z+w),a,b});
 }
 const y=Math.max(...feet.map(f=>f.y)),p={x,y,z,feet};
 grills.set(life.lake,p);return p;
}
function makeGrill(p){
 const m=new Geometry(),silver=0xb3b6af,steel=0x535b59,rim=0x313939;
 m.material=29;
 for(const {a,b,u,w,y} of p.feet){
  const base=y-p.y;
  m.material=27;m.pole([u,base-.024,w],[u,base+.032,w],.061,.049,0x282e2a,9);
  m.material=29;
  m.pole([u,base+.017,w],[a*.31,.646,b*.192],.023,.022,steel,8);
  m.pole([u,base+.022,w],[u-a*.008,base+.08,w-b*.008],.029,.026,silver,7);
  m.pole([a*.367,.23,b*.248],[-a*.329,.538,b*.208],.009,.009,steel,5);
  m.pole([a*.356,.31,b*.236],[a*.328,.53,-b*.208],.009,.009,steel,5);
 }
 m.material=27;m.box(0,.587,0,.68,.038,.407,rim);
 for(const s of [-1,1]){
  m.quad([-.34,.60,s*.20],[.34,.60,s*.20],[.427,.823,s*.275],[-.427,.823,s*.275],rim);
  m.quad([s*.34,.60,-.20],[s*.34,.60,.20],[s*.427,.823,.275],[s*.427,.823,-.275],rim);
  m.material=29;
  m.box(0,.804,s*.275,.874,.022,.021,steel);m.box(.425*s,.804,0,.021,.022,.56,steel);
  for(const k of [-1,1])m.pole([s*.395,.746,k*.105],[s*.52,.746,k*.105],.011,.011,silver,6);
  m.material=2;m.pole([s*.52,.746,-.123],[s*.52,.746,.123],.024,.024,0xb87c47,9);
  m.material=27;
  for(let i=-5;i<=5;i++)m.oval(i*.057,.688,s*.233,.016,.018,.006,0x111515,6);
 }
 const rand=seeded(457);
 m.material=26;
 for(let j=0;j<39;j++)m.oval((j%8-3.5)*.084,.689+rand()*.028,(Math.floor(j/8)-2)*.082,.054,.043,.053,j%3?0x343432:0x74746b,6);
 m.material=29;
 for(let k=-1;k<=1;k++)m.pole([-.426,.823,.251*k],[.426,.823,.251*k],.009,.009,steel,7);
 for(let i=-10;i<=10;i++)m.pole([i*.04,.835,-.268],[i*.04,.835,.268],.005,.005,silver,6);
 return m;
}
function drawGrill(m,t){
 if(!life.owned.includes("grill"))return;
 const p=grillSite();
 if(Math.hypot(me.x-p.x,me.z-p.z)>48)return;
 p.mesh??=makeGrill(p);
 m.instance(p.mesh,p.x,p.y,p.z,0);
 if(life.lastBBQ?.lake===life.lake&&life.lastBBQ.until>nowHour()){
  m.at(p.x,p.y,p.z);m.material=22;
  for(let i=0;i<17;i++)m.oval(Math.sin(i*3.4)*.26,.732+.003*Math.cos(i+t*2),Math.cos(i*2.15)*.167,.034,.011,.021,i%4?0xbb4621:0xf88834,5);
  m.at(0,0,0);m.material=0;
 }
}
function campObstacle(x,z){
 const p=v.camp;if(Math.abs(x-p.x)>7||Math.abs(z-p.z)>7)return false;
 const closer=(X,Z,r)=>Math.hypot(x-X,z-Z)<r&&Math.hypot(x-X,z-Z)<Math.hypot(me.x-X,me.z-Z);
 if(closer(p.x,p.z,.97)||closer(p.x-2.5,p.z,1.58)||closer(p.x-4,p.z+3.7,1.22))return true;
 return life.owned.includes("grill")&&closer(grillSite().x,grillSite().z,.73);
}
function campTrim(m){
 const {x,z,y}=v.camp;
 m.at(x,y,z);
 const soil=(u,w)=>landY(x+u,z+w)-y;
 // Firewood, split ends, bark and a strapped stump on the inland side.
 m.material=21;
 for(let j=0;j<3;j++)for(let k=0;k<4-j;k++){
  const u=-.37+k*.216+j*.108,w=2.96,level=.085+j*.173;
  const a=[u,soil(u,w-.37)+level,w-.37],b=[u+.011,soil(u+.011,w+.37)+level,w+.37];
  m.pole(a,b,.104,.10,k%2?0x614533:0x4e3b2e,9);
  m.material=2;m.pole(a,add(a,[0,0,-.008]),.088,.086,0xc48e59,9);m.pole(b,add(b,[0,0,.008]),.084,.083,0xc9a16a,9);
  m.material=21;
 }
 const h=soil(1.13,2.52);
 m.pole([1.13,h-.12,2.52],[1.13,h+.39,2.52],.278,.234,0x5d4636,14);
 m.material=2;m.pole([1.13,h+.39,2.52],[1.13,h+.402,2.52],.219,.216,0xcfac7e,15);
 m.at(0,0,0);m.material=0;
}
function localSoil(m,x,z){
 const p=m.point([x,0,z]);return landY(p[0],p[2])-m.origin[1];
}
function bivouacBase(h){
 const u=Math.cos(h.a),w=Math.sin(h.a);
 return (x,z)=>landY(h.x+x*u-z*w,h.z+z*u+x*w);
}
