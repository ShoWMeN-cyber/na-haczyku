// Positive run is measured from the shoreline towards open water.
const reedSites=new Map();
function reedDocks(){
 if(!reedSites.has(life.lake)){
  const angles=[[.62,2.77,4.14,5.92],[.32,1.81,3.21,4.38,4.62,5.57],[.53,1.28,3.54,5.97,3.90,5.38]][life.lake];
  reedSites.set(life.lake,angles.map((angle,i)=>{
   const [x,z]=polar(lake(),angle,1),len=Math.hypot(x,z),dx=-x/len,dz=-z/len;
   const a=Math.atan2(dx,-dz),end=[4.08,4.35,3.64,4.44,4.75,4.91][i];
   const start=-Math.min(3.55,len*.059),stand=Math.max(...[-.6,0,.6].map(u=>landY(x+start*dx-u*dz,z+start*dz+u*dx)))+.018;
   const level=Math.max(.46,stand+.07);
   const at=(d,u=0)=>({x:x+d*dx-u*dz,z:z+d*dz+u*dx});
   const deck=(d,u=0)=>lerp(stand,level,sat((d-start)/-start))+sat(1-(d-start)/1.57)*(landY(x+start*dx-u*dz,z+start*dz+u*dx)+.017-stand);
   const width=d=>d>end-1.42?[1.02,.94,.87,1.10,1.38,1.56][i]:.602;
   return {i,x,z,a,dx,dz,end,start,at,deck,width,id:"reed"+i};
  }));
 }
 return reedSites.get(life.lake);
}
function reedHit(x,z,pad=0){
 for(const site of reedDocks()){
  const dx=x-site.x,dz=z-site.z;
  if(Math.abs(dx)>7+pad||Math.abs(dz)>7+pad)continue;
  const d=dx*site.dx+dz*site.dz,u=dz*site.dx-dx*site.dz;
  if(d>=site.start-pad&&d<=site.end+pad&&Math.abs(u)<site.width(d)+pad)return {site,d,u};
 }
 return null;
}
function reedName(p){
 if(life.lake)return L(...bankProfiles[life.lake][p.i].slice(0,2));
 return L(["Zakole","Pod olchą","Cichy kąt","Szuwary"][p.i],["The bend","Alder bank","Quiet corner","The reeds"][p.i]);
}
function visitDock(site){
 if(me.aboard||phase!=="idle")return;
 delete me.room;delete me.guide;trophy=null;
 const d=site.end-.69;
 Object.assign(me,site.at(d),{y:site.deck(d),a:site.a,cycling:false,driving:false});
 cam=site.a;pitch=.12;range=Math.min(18,range);
 closeBook();sceneTick=-1;save();say(L("Kładka","Jetty")+" · "+reedName(site));
}
function makeReedDocks(m){
 const rand=seeded(18940+life.lake);
 for(const p of reedDocks()){
  const {end,start,deck,width}=p;
  m.at(p.x,0,p.z,p.a);m.material=2;
  for(const k of [-1,1]){
   const u=k*.44;
   m.pole([u,deck(start)-.108,-start],[u,deck(0)-.108,0],.066,.066,0x765034,7);
   m.pole([u,deck(0)-.108,0],[u,deck(end)-.108,-end],.069,.071,0x614d39,7);
  }
  const count=Math.ceil((end-start)/.258),spacing=(end-start)/count;
  for(let j=0;j<count;j++){
   const d=start+(j+.5)*spacing,r=width(d),y=deck(d)+rand()*.009;
   const old=[0x937557,0xb18a61,0x836950,0xad977a,0x8f785f][Math.floor(rand()*5)];
   const mid=rand()*.046-.023;
   board(m,mid,y-.069,-d,r*2+rand()*.075,.069,spacing-.011-rand()*.013,old,(X,Z)=>deck(-Z,X)-deck(d));
   for(const k of [-1,1]){const nail=y+deck(d,k*.422)-deck(d);m.pole([k*.422,nail,-d],[k*.422,nail+.005,-d],.013,.011,0x434341,6);}
  }
  for(const k of [-1,1])for(const d of [start+.37,-.35]){const u=k*.46,foot=p.at(d,u);m.pole([u,landY(foot.x,foot.z)-.48,-d],[u,deck(d,u)-.052,-d],.078,.07,0x624734,7);}
  for(const d of [.35,end-1.28,end-.15]){
   for(const k of [-1,1]){
    const x=(width(d)-.065)*k,h=deck(d)+.12+rand()*.25;
    m.material=3;
    m.pole([x+.068*k,-.9,-d+.036],[x,h,-d],.079,.064,0x705038,9);
    m.pole([x,h,-d],[x,h+.01,-d],.062,.062,0xae8965,9);
    m.material=6;
    for(let i=0;i<4;i++)m.pole([x,h-.06-i*.016,-d],[x,h-.073-i*.016,-d],.07,.071,0xafa17c,10);
   }
  }
  m.material=3;
  for(const k of [-1,1]){
   const x=k*.51;
   m.pole([x,.11,-end+.27],[x,deck(end)-.12,-end+1.12],.049,.045,0x745638,6);
   // Clumps leave a free lane down the planks and off the casting end.
   m.material=20;
   for(let j=0;j<(life.lake===2?14:90);j++){
    const d=-.52+rand()*(end+.92),u=k*(width(d)+.29+rand()**1.5*1.86);
    const pos=p.at(d,u),ground=Math.max(-.34,landY(pos.x,pos.z)-.047);
    const h=.71+rand()*.98,lean=rand()*.22*k;
    const c=[0x929448,0x616d36,0x96a35b,0x6a813a][j%4];
    m.wind=.59;
    for(const dir of [-1,1]){
     const bend=dir*.13+lean;
     m.tri([u-.024,ground,-d],[u+.021,ground,-d],[u+bend,ground+h*.85,-d+.11*dir],c);
    }
    m.wind=0;
    if(j%5===0){
     const top=[u+lean,ground+h,-d];
     m.pole([u,ground,-d],top,.011,.008,0x7d8038,4);
     m.pole(top,add(top,[lean*.12,.174,0]),.024,.018,0x5e3c22,6);
    }
   }
   m.material=3;
  }
 }
 m.wind=0;m.material=0;m.at(0,0,0);
}
