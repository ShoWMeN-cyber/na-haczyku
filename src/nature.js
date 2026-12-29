// Small groups share soil, scale and colour. Open space around paths and the boat stays navigable.
function addUndergrowth(m,v){
 const l=lake(),rnd=seeded(591+l.seed*37);
 m.shrubs=[];
 function isPath(x,z){
  if(inTownClearing(x,z)||innClearing(x,z,v))return true;
  if(Math.abs(x)<3.4&&z>v.tip)return true;
  for(const key of ["home","restaurant","camp"]){const p=v[key];if(Math.hypot(p.x-x,p.z-z)<(key==="restaurant"?7.1:5.1))return true;}
  return false;
 }
 function shrub(x,z,size){
  if(isPath(x,z))return;
  const rotation=rnd()*TAU,kind=Math.floor(rnd()*4),base=landY(x,z)-size*.108;
  const h=size*(.87+.28*rnd()),wide=size*(1.22+rnd()*.56);
  m.shrubs.push({x,z,h,wide});m.at(x,base,z,rotation);
  // A fan of crossing sprays leaves the centre dense, with open space at the edges.
  for(let i=0;i<4;i++){
   const a=i*Math.PI/4,offset=(i%2?.15:-.14)*size,reach=wide*(i%2?.42:.51);
   const top=h*(.87+rnd()*.19),shade=.83+rnd()*.21;
   const point=(u,t)=>{
    const dx=(2*u-1)*reach,dz=offset+t*t*size*.115;
    return m.point([dx*Math.cos(a)-dz*Math.sin(a),top*t,dz*Math.cos(a)+dx*Math.sin(a)]);
   };
   const vert=(u,t)=>{
    const s=i%2?1-u:u;
    m.data.push(...point(u,t),0,1,0,28+(kind%2+.012+.976*s)/2,.5+(Math.floor(kind/2)+.016+.95*(1-t))/4,shade);
   };
   for(const [a,b] of [[0,.49],[.49,1]]){
    vert(0,a);vert(1,a);vert(1,b);vert(0,a);vert(1,b);vert(0,b);
   }
  }
 }
 for(let i=0;i<125;i++){
  const angle=rnd()*TAU,ratio=1.028+rnd()**1.52*.47,[x,z]=polar(l,angle,ratio);
  const size=.42+rnd()**1.15*1.12;
  shrub(x,z,size);
  if(i%3===0)shrub(x+size*1.1,z+size*.39,size*.75);
 }
 for(const k of [-1,1])for(let i=0;i<4;i++){
  const z=v.shore+1.9+i*.83,x=k*(4.25+.8*rnd());shrub(x,z,.88+rnd()*.49);
 }
 // Willows overhang the shallows. The split trunks and trailing sprays break up the forest edge.
 for(const a of (life.lake===2?[2.35]:life.lake===0?[.15,2.53,3.34]:[.15,.69,1.02,2.53,3.34,4.18,5.0,5.76])){
  const [x,z]=polar(l,a,1.044);if(isPath(x,z))continue;
  m.at(x,landY(x,z),z,a);const h=3.6+rnd()*1.4;
  m.pole([0,0,0],[-.38,h*.63,.12],.31,.17,0x756e55,7);
  for(let i=0;i<5;i++){
   const rad=i*TAU/5+.32,dx=-.49+Math.cos(rad)*1.13,dz=Math.sin(rad)*1.12;
   m.pole([-.19,h*.43,.05],[dx,h*.84,dz],.155,.072,0x726e55,5);
   m.wind=.18;m.oval(dx,h*.89,dz,1.39,1.13,1.32,[0x788a53,0x86985e,0x92a066][i%3],7);
   for(let j=0;j<10;j++){let theta=rnd()*TAU,sx=dx+Math.cos(theta)*1.17,sz=dz+Math.sin(theta)*1.16,top=h*.95,base=h*(.39+rnd()*.23);
    m.tri([sx-.14,top,sz],[sx+.11,top,sz],[sx+Math.sin(theta)*.16,base,sz+.14],i%2?0x859458:0x74884f);
   }
   m.wind=0;
  }
 }
 function reedBed(x,z,radius,count){
  for(let i=0;i<count;i++){
   const a=rnd()*TAU,dist=Math.sqrt(rnd())*radius,px=x+Math.cos(a)*dist,pz=z+Math.sin(a)*dist*.68;
   if(Math.abs(px)<2.55&&pz>v.tip-1.2)continue;
   const h=.62+rnd()*.93,base=Math.min(landY(px,pz)-.04,lakeBed(ratio(px,pz))),lean=(rnd()-.5)*.20;
   m.at(px,base,pz,rnd()*TAU);m.wind=.62;m.material=20;
   for(let j=0;j<3;j++){
    const theta=j*2.12,dx=Math.sin(theta),dz=Math.cos(theta),height=h*(.52+j*.145),bend=.32+rnd()*.18;
    const width=.014+rnd()*.013,c=[0x698043,0x89974d,0x788b43][j];
    const leaf=(f,k)=>{
     const w=k*width*(.63+.54*Math.sin(f*3.14))*(1-f**3);
     const d=bend*(.08*f+.92*f*f);
     return [dx*d+dz*w,height*(f*1.49-.55*f*f),dz*d-dx*w+.08*f*f];
    };
    for(let n=0;n<4;n++){
     const a=n/4,b=(n+1)/4;
     m.tri(leaf(a,-1),leaf(a,1),leaf(b,-1),c,.72+.36*b);
     if(n<3)m.tri(leaf(a,1),leaf(b,1),leaf(b,-1),c,.78+.36*b);
    }
   }
   if(i%4===0){
    const top=[lean,h+.15,.07];m.pole([0,0,0],top,.012,.007,0xa29757,6);
    m.pole([lean*.82,h*.76,.056],[lean*.96,h*.98,.067],.021,.019,0x694224,8);
   }
   m.wind=0;m.material=0;
  }
 }
 for(let i=0;i<[22,68,4][life.lake];i++){let [x,z]=polar(l,rnd()*TAU,.938+rnd()*.061);reedBed(x,z,1+rnd()*1.75,13+Math.floor(rnd()*16));}
 if(life.lake===0)reedBed(-4.2,v.tip-.5,.95,18);
 if(life.lake===1){reedBed(-3.9,v.tip-1.2,1.83,62);reedBed(5.36,v.tip-4.4,2.2,77);reedBed(8.1,v.tip-7.2,1.83,45);}
 for(let i=0;i<[37,165,0][life.lake];i++){
  const cluster=i%3,px=[-4.4,6.85,-8.5][cluster]+(rnd()-.5)*4,pz=v.tip-[4,9,10][cluster]+(rnd()-.5)*3.6;
  m.at(px,.024+rnd()*.006,pz,rnd()*TAU);
  const sz=.076+rnd()*.119;
  for(let j=0;j<7;j++){let a=.38+j*TAU/8,b=a+TAU/8;m.tri([0,0,0],[Math.cos(b)*sz,0,Math.sin(b)*sz],[Math.cos(a)*sz,0,Math.sin(a)*sz],j%3?0x789154:0x83975f);}
  if(i%19===0)for(let j=0;j<5;j++){const a=j*TAU/5;m.oval(Math.cos(a)*.036,.024,Math.sin(a)*.036,.042,.043,.039,0xe7dcb4,5);}
 }
 // Shelter for small fish on the two sides of the casting lane.
 const shoreRandom=seeded(826+l.seed);
 for(const side of [-1,1]){
  for(let i=0;i<36;i++){
   const x=side*(4.4+shoreRandom()*3.8),z=v.tip-5.5-shoreRandom()*5;
   if(!lakeWater(x,z,.5)||life.lake===2&&i%3!==0)continue;
   const r=.082+shoreRandom()*.125;
   m.at(x,.026+shoreRandom()*.009,z,shoreRandom()*TAU);
   const edge=a=>[Math.cos(a)*r,.01*Math.sin(3*a),Math.sin(a)*r*.9];
   for(let j=0;j<13;j++)m.tri([0,0,0],edge((j+1)*.45),edge(j*.45),[0x638445,0x718f46,0x4c7549][i%3]);
   if(i%7)continue;
   for(let j=0;j<10;j++){
    const a=TAU*j/10,h=j%2?.052:.088;
    m.oval(Math.cos(a)*.044,h*.54,Math.sin(a)*.044,.031,h*.68,.03,j%2?0xf9eed3:0xf0d6ca,6);
   }
   m.oval(0,.082,0,.03,.024,.03,0xe6b449,7);
  }
 }
 for(let i=0;i<1300;i++){
  const a=shoreRandom()*TAU,r=1.09+shoreRandom()**1.3*.82,[x,z]=polar(l,a,r);
  if(isPath(x,z)||life.lake===2&&r<1.38&&z<8)continue;
  m.at(x,landY(x,z)-.06,z,a);
  const h=.14+shoreRandom()*.36;
  m.wind=1.25;
  for(let j=0;j<10;j++){
   const angle=j*2.4,dx=Math.sin(angle)*j*.032,dz=Math.cos(angle)*j*.032;
   m.tri([dx-.027,0,dz],[dx+.027,0,dz],[dx*1.48,h*(.45+shoreRandom()*.82),dz*1.58], [0x718344,0x9ca857,0x687a42,0xacac60][j%4]);
  }
  m.wind=0;
 }
 // A few fallen branches, ferns and flowers make the walk between buildings readable at eye level.
 for(let i=0;i<210;i++){
  const [x,z]=polar(l,rnd()*TAU,1.055+rnd()*.20);if(isPath(x,z))continue;
  m.at(x,landY(x,z),z,rnd()*TAU);
  if(i%20===0){
   const len=1.25+rnd()*1.34;m.pole([-len*.5,.21,.07],[len*.5,.13,0],.16,.10,0x71674c,7);
   m.pole([len*.13,.16,0],[len*.31,.36,.36],.056,.016,0x81745a,5);
  }else{
   m.wind=.8;
   for(let j=0;j<6;j++){const a=j*TAU/6,s=.19+rnd()*.27,dx=Math.cos(a)*s,dz=Math.sin(a)*s;
    m.tri([0,0,0],[dx*.48+.045,s*.8,dz*.48],[dx,s*.73,dz],j%2?0x64804a:0x859652);
    if(i%8===0)m.oval(dx,s*.76,dz,.045,.038,.047,i%3?0xd9b969:0xd9d2bb,5);
   }m.wind=0;
  }
 }
 m.at(0,0,0);
}

const birdPoses=new Map();
function flyingBird(scene,x,y,z,heading,size,flap,color,swallow=false){
 const step=Math.round(flap*6),key=color+"/"+step;
 let m=birdPoses.get(key);
 if(!m){m=birdPose(step/6,color,swallow);m.data=new Float32Array(m.data);birdPoses.set(key,m);}
 scene.instance(m,x,y,z,heading,size);
}
function birdPose(flap,color,swallow){
 const m=new Geometry(),s=1,body=swallow?0x394949:0xdedcd0;
 m.oval(0,0,0,.093*s,.096*s,.33*s,body,6);
 m.oval(0,.053*s,-.243*s,.073*s,.089*s,.105*s,body,6);
 m.pole([0,.048*s,-.285*s],[0,.039*s,-.42*s],.043*s,.002*s,swallow?0x444440:0xc39c59,4);
 for(const sign of [-1,1]){
  const root=[sign*.044*s,.026*s,-.07*s],rear=[sign*.052*s,.005,.18*s],elbow=[sign*.51*s,flap*.26*s+.06*s,-.16*s],joint=[sign*.55*s,flap*.25*s,.085*s];
  const tip=[sign*(swallow?.86:1.07)*s,(flap*.48+.052)*s,(swallow?.28:.19)*s];
  m.quad(root,elbow,joint,rear,color);
  m.tri(elbow,tip,joint,swallow?0x2f4243:0x667475);
  m.tri([0,0,.2*s],[sign*.13*s,.018*s,(swallow?.65:.49)*s],[sign*.03*s,.018*s,.32*s],color);
 }
 return m;
}
function drawWildlife(m,t){
 const l=lake(),night=period(life.time)==="noc";
 if(!night){
  for(let i=0;i<5;i++){
   const a=t*(.097+i*.008)+i*1.19+.78,rx=13+i*1.8,rz=7+i*.89;
   const x=Math.cos(a)*rx+Math.sin(i*2)*7,z=v.tip-24+Math.sin(a)*rz-i*.9;
   const heading=Math.atan2(-Math.sin(a)*rx,-Math.cos(a)*rz),y=4.9+i*.62+Math.sin(a*1.7+i)*.68;
   const flap=Math.sin(t*5.4+i)*sat((Math.sin(t*.53+i)+.35)*1.2)+.17;
   flyingBird(m,x,y,z,heading,.78+i*.035,flap,i%2?0xc1c8bd:0xe3dfcf);
  }
  for(let i=0;i<3;i++){
   const a=t*.21+i*2.2,x=-9+Math.cos(a)*12,z=v.tip-11+Math.sin(a*1.1)*5;
   const y=1.15+1.4*(.5+.5*Math.cos(a*2+i));flyingBird(m,x,y,z,Math.atan2(-12*Math.sin(a),-5.5*Math.cos(a*1.1)),.44,Math.sin(t*12+i),0x465553,true);
  }
  const hx=5.41,hz=v.tip-5.05,nod=Math.sin(t*.70)*.045+Math.max(0,Math.sin(t*.28))**16*.26;
  m.at(hx,0,hz,-.78);
  for(const k of [-1,1]){m.pole([k*.072,-.06,k*.063],[k*.08,.52,k*.02],.023,.023,0x77745b,4);}
  m.oval(0,.59,0,.155,.192,.36,0x939fa1,16);
  for(const k of [-1,1]){
   m.oval(k*.076,.62,.08,.105,.147,.31,0x677a86,14);
   for(let j=0;j<6;j++)m.oval(k*(.118+.006*j),.566+.02*j,.188-.008*j,.026,.041,.217,0x414f59+j*0x080808,9);
  }
  curvedLimb(m,[[[0,.62,-.16],.105],[[0,.74,-.27-nod*.44],.076],[[0,.84-nod*.41,-.36-nod],.062],
    [[0,.928-nod*.68,-.355-nod],.055],[[0,1.005-nod,-.275-nod*1.35],.044],[[0,1.05-nod,-.296-nod*1.35],.046]],0xd7d8cb,12,[1,0,0]);
  const headY=1.045-nod,headZ=-.31-nod*1.35;
  m.oval(0,headY,headZ,.073,.071,.129,0xe3e1d6,16);
  for(const k of [-1,1]){
   m.pole([k*.055,headY+.024,headZ-.051],[k*.012,headY+.055,headZ+.267],.023,.003,0x253137,8);
   m.oval(.063*k,headY+.015,headZ-.046,.012,.014,.014,0xd3a43e,9);
   m.oval(.073*k,headY+.015,headZ-.047,.005,.008,.008,0x202722,8);
  }
  m.pole([0,headY,headZ-.077],[0,headY-.025,headZ-.349],.033,.001,0xc17f31,10);
 }
 // Fish break the surface in different parts of the lake. The same feeding schedule drives the atlas and the catch.
 for(let i=0;i<3;i++){
  const cycle=(t+i*6.3)%(13.6+i*2.7);
  if(cycle>2.15)continue;
  const a=t*.016+1.18+i*1.87,x=Math.cos(a)*l.rx*.40,z=Math.sin(a)*l.rz*.40;
  const available=eligibleFish(1-ratio(x,z),true);if(!available.length)continue;
  if(cycle<.66){
   const u=cycle/.66;swimmingFish(m,available[i%available.length],x+u*.76,Math.sin(u*Math.PI)*.39-.07,z+u*.16,-1.32,.50,t);
  }else{m.at(0,0,0);m.ring(x+.76,.028,z+.16,.084+(cycle-.66)*.67,.014,0x93b7ab);}
 }
 m.at(0,0,0);
}
