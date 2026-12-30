// Cache a contiguous upload buffer for the moving people, boats and birds.
let actorBuffer=new Float32Array(0);
class Geometry {
 constructor(dynamic=false){if(dynamic)this.parts=[];this.data=[];this.origin=[0,0,0];this.angle=0;this.material=0;}
 finish(){
  const size=this.parts.reduce((n,args)=>n+args[0].data.length,this.data.length);
  if(size>actorBuffer.length)actorBuffer=new Float32Array(Math.ceil(size/131072)*131072);
  const target=actorBuffer.subarray(0,size);
  target.set(this.data);
  let cursor=this.data.length;
  this.data={push(x,y,z,a,b,c,r,g,h){
   target[cursor++]=x;target[cursor++]=y;target[cursor++]=z;target[cursor++]=a;target[cursor++]=b;
   target[cursor++]=c;target[cursor++]=r;target[cursor++]=g;target[cursor++]=h;
  }};
  const queued=this.parts;this.parts=null;this.ranges=[];
  for(const args of queued){
   if(args[0].headSpan){const [lo,hi]=args[0].headSpan;this.ranges.push({start:cursor+lo,end:cursor+hi,body:cursor+(args[0].torsoStart??lo),limit:cursor+(args[0].gripStart??args[0].data.length)});}
   if(args.length===6)this.instance(...args);else this.between(...args);
  }
  this.data=target;return this;
 }
 at(x,y,z,a=0){this.origin=[x,y,z];this.angle=a;}
 between(a,b,u,x,y,z,angle,size=1,rest=null,stride=1,motion=null){
  if(!u&&!rest&&!motion||a.data.length!==b.data.length){this.instance(a,x,y,z,angle,size);return;}
  if(this.parts){this.parts.push([a,b,u,x,y,z,angle,size,rest,stride,motion]);return;}
  const ca=Math.cos(angle),sa=Math.sin(angle),p=a.data,q=b.data;
  const cy=motion?Math.cos(motion.yaw):1,sy=motion?Math.sin(motion.yaw):0;
  const ct=motion?Math.cos(motion.nod):1,st=motion?Math.sin(motion.nod):0;
  for(let i=0;i<p.length;i+=9){
   let dx=lerp(p[i],q[i],u),dy=lerp(p[i+1],q[i+1],u),dz=lerp(p[i+2],q[i+2],u);
   if(rest){
    dx=lerp(rest.data[i],dx,stride);dy=lerp(rest.data[i+1],dy,stride);dz=lerp(rest.data[i+2],dz,stride);
   }
   let nx=lerp(p[i+3],q[i+3],u),ny=lerp(p[i+4],q[i+4],u),nz=lerp(p[i+5],q[i+5],u);
   if(motion&&dy>.84){
    const rib=sat((dy-.84)*1.95);
    dx+=motion.roll*rib*.41;
    dy+=motion.breath*rib-dx*motion.roll*rib;
    dz-=motion.breath*rib*.82;
    if(i>=a.headSpan[0]&&i<a.headSpan[1]){
     const f=sat((dy-1.355)*12),px=dx,py=dy-1.465,pz=dz+.028;
     const zz=py*st+pz*ct;
     dx+=f*(px*(cy-1)-zz*sy);dy+=f*(py*(ct-1)-pz*st);dz+=f*(px*sy+zz*cy-pz);
     const rotated=ny*st+nz*ct;
     ny=ny*ct-nz*st;nz=nx*sy+rotated*cy;nx=nx*cy-rotated*sy;
    }
   }
   this.data.push(x+(dx*ca-dz*sa)*size,y+dy*size,z+(dx*sa+dz*ca)*size,
    nx*ca-nz*sa,ny,nx*sa+nz*ca,p[i+6],p[i+7],p[i+8]);
  }
 }
 instance(model,x,y,z,angle,size=1){
  if(this.parts){this.parts.push([model,x,y,z,angle,size]);return;}
  const ca=Math.cos(angle),sa=Math.sin(angle),p=model.data;
  for(let i=0;i<p.length;i+=9)this.data.push(x+(p[i]*ca-p[i+2]*sa)*size,y+p[i+1]*size,z+(p[i]*sa+p[i+2]*ca)*size,
   p[i+3]*ca-p[i+5]*sa,p[i+4],p[i+3]*sa+p[i+5]*ca,p[i+6],p[i+7],p[i+8]);
 }
 point(v){let c=Math.cos(this.angle),s=Math.sin(this.angle);return [this.origin[0]+v[0]*c-v[2]*s,this.origin[1]+v[1],this.origin[2]+v[0]*s+v[2]*c];}
 tri(p,q,r,color,shade=1){
   let a=this.point(p),b=this.point(q),c=this.point(r),n=norm(cross(sub(b,a),sub(c,a))),col=mul(hex(color),shade);
   col[0]+=2*this.material;
   if(this.material===24||this.material>=27&&this.material<=30||this.material>=38&&this.material<=42){
    // Store mesh-space UVs so the finish moves with the frame or wheel.
    for(const [world,local] of [[a,p],[b,q],[c,r]]){
     const u=local[0]+.73*local[2],v=local[1]+.31*local[2]-.16*local[0];
     this.data.push(...world,...n,col[0],col[1]+2*Math.round((u+6)*512),col[2]+2*Math.round((v+6)*512));
    }
   }else if(this.wind){
    for(const [world,local] of [[a,p],[b,q],[c,r]]){
     const weight=sat((local[1]-.08)*this.wind);
     this.data.push(...world,...mul(n,1+weight),...col);
    }
   }else this.data.push(...a,...n,...col,...b,...n,...col,...c,...n,...col);
 }
 quad(a,b,c,d,color,k=1){this.tri(a,b,c,color,k);this.tri(a,c,d,color,k);}
 box(x,y,z,w,h,d,c){
   const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y,z+j*d/2]),top=rim.map(p=>add(p,[0,h,0]));
   for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(rim[i],top[i],top[j],rim[j],c,1-i*.024);}
   this.quad(top[0],top[3],top[2],top[1],c,1.04);
 }
 pole(a,b,r,s,col,sides=6){
   let up=norm(sub(b,a)),u=norm(cross(Math.abs(up[1])>.85?[0,0,1]:[0,1,0],up)),v=cross(up,u);
   const rim=(p,w,i)=>add(p,add(mul(u,w*Math.cos(i*TAU/sides)),mul(v,w*Math.sin(i*TAU/sides))));
   for(let i=0;i<sides;i++){let p=rim(a,r,i),q=rim(a,r,i+1),m=rim(b,s,i+1),n=rim(b,s,i);
     this.tri(p,q,n,col,1+(i%3)*.019);if(s){this.tri(q,m,n,col);this.tri(b,n,m,col,1.04);}
   }
 }
 oval(x,y,z,w,h,d,color,n=8){
   const start=this.data.length,center=this.point([x,y,z]);
   const ring=(k,i)=>{let a=i*TAU/n+k*.23,t=[-.6,-.04,.54][k],r=[.71,1,.78][k];return [x+Math.cos(a)*w*r,y+h*t,z+Math.sin(a)*d*r];};
   for(let i=0;i<n;i++){
    this.tri([x,y-h,z],ring(0,i),ring(0,i+1),color,.81);
    for(let j=0;j<2;j++)this.quad(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),color,.89+j*.1+.045*Math.sin(i*3));
    this.tri(ring(2,i),[x+w*.05,y+h,z],ring(2,i+1),color,1.03);
   }
   const ca=Math.cos(this.angle),sa=Math.sin(this.angle);
   for(let i=start;i<this.data.length;i+=9){
    const dx=this.data[i]-center[0],dy=this.data[i+1]-center[1],dz=this.data[i+2]-center[2];
    const nx=(dx*ca+dz*sa)/(w*w),nz=(-dx*sa+dz*ca)/(d*d);
    const normal=norm([nx*ca-nz*sa,dy/(h*h),nx*sa+nz*ca]);
    const len=Math.hypot(this.data[i+3],this.data[i+4],this.data[i+5]);
    for(let j=0;j<3;j++)this.data[i+3+j]=normal[j]*len;
   }
 }
 ring(x,y,z,r,width,color){
   for(let i=0;i<36;i++){let a=i*TAU/36,b=(i+1)*TAU/36;
    const p=(ang,rad)=>[x+Math.cos(ang)*rad,y,z+Math.sin(ang)*rad];
    this.quad(p(a,r),p(a,r+width),p(b,r+width),p(b,r),color);
   }
 }
}

function woodenSign(m,word,y=2.83,z=-3.01,unit=.077){
 const letters={P:["110","101","110","100","100"],O:["010","101","101","101","010"],D:["110","101","101","101","110"],W:["101","101","111","111","101"],I:["111","010","010","010","111"],S:["011","100","010","001","110"],Ł:["100","101","110","100","111"],E:["111","100","110","100","111"],M:["10001","11011","10101","10001","10001"]};
 Object.assign(letters,{C:["011","100","100","100","011"],Z:["111","001","010","100","111"],A:["010","101","111","101","101"],Ą:["010","101","111","101","101","001"],U:["101","101","101","101","111"],F:["111","100","110","100","100"],L:["100","100","100","100","111"],K:["101","110","100","110","101"]});
 letters.Y=["101","101","010","010","010"];letters.B=["110","101","110","101","110"];
 letters.R=["110","101","110","101","101"];letters.T=["111","010","010","010","010"];
 const wide=([...word].reduce((sum,c)=>sum+(c===" "?2.4:letters[c][0].length+1),0)+3)*unit;
 m.box(0,y,z,wide,unit*7.3,.12,0x344239);
 let x=-unit*([...word].reduce((width,ch)=>width+(ch===" "?2.4:letters[ch][0].length+1),0)-2)/2;
 for(const ch of word){
  if(ch===" "){x+=unit*2.4;continue;}
  const pattern=letters[ch];
  pattern.forEach((line,j)=>[...line].forEach((pixel,i)=>{
   if(pixel==="1")m.box(-(x+i*unit),y+unit*(1+4-j),z-.067,unit*.95,unit*.94,.013,0xf1d698);
  }));
  x+=(pattern[0].length+1)*unit;
 }
}
function buildTerrace(m,p){
 const base=Math.min(...[-5.2,0,5.2].flatMap(dx=>[-9.2,-3,2.8].map(dz=>landY(p.x+dx,p.z+dz))))-p.y-.55;
 m.at(p.x,p.y,p.z);
 m.box(0,base,-3.15,10.4,-base-.075,12.1,0x827d6a);
 for(let i=0;i<24;i++)m.box(0,-.08,-9.05+i*.286,10.37,.08,.277,i%4?0xa58e6f:0x9b8265);
 for(let i=0;i<4;i++){
  const dz=-10.45+i*.34,h=lerp(landY(p.x,p.z-10.8)-p.y,0,(i+1)/5);
  m.box(0,base,dz,3.35,h-base,.37,0xa69c82);
 }
 for(const x of [-2.55,2.55]){
  m.oval(x,.001,-5.8,.88,.003,.56,0x8b795d,12);
  m.box(x,.74,-5.8,1.54,.08,.89,0x907354);
  for(const k of [-1,1])for(const f of [-1,1])m.box(x+k*.63,0,-5.8+f*.32,.087,.74,.087,0x6e5b45);
  m.box(x,.818,-5.8,.56,.012,.92,0xab5141);
  for(let j=-3;j<=3;j++)m.box(x,.831,-5.8+j*.13,.56,.004,.015,0xf0d9bd);
  for(const k of [-1,1]){
   m.pole([x,.829,-5.8+k*.25],[x,.846,-5.8+k*.25],.137,.143,0xe5deca,12);
   m.oval(x-.025,.855,-5.8+k*.25,.085,.025,.046,0xae8344,7);
  }
 }
 for(const p of diningSeats){
  const zback=p.a===0?.22:-.22;
  m.oval(p.x,.001,p.z,.30,.003,.27,0x89775d,10);
  for(const k of [-1,1])for(const f of [-1,1])m.box(p.x+k*.19,0,p.z+f*.17,.052,.39,.055,0x63543f);
  m.box(p.x,.39,p.z,.46,.055,.45,0x88704f);
  for(const k of [-1,1])m.box(p.x+k*.19,.43,p.z+zback,.054,.42,.052,0x715e46);
  m.box(p.x,.72,p.z+zback,.43,.104,.05,0x8d7552);
 }
 for(const k of [-1,1]){
  m.box(k*4.98,.26,-5.75,.12,.13,6.46,0x837459);m.box(k*4.98,.83,-5.75,.13,.095,6.46,0x8c795c);
  for(const dz of [-8.9,-6,-3])m.box(k*4.98,0,dz,.11,.97,.11,0x77674f);
  m.box(k*2.38,.99,-2.63,1.52,.21,.32,0x82563f);
  for(let i=-2;i<=2;i++){m.oval(k*2.38+i*.26,1.23,-2.69,.145,.134,.112,0x5c7442,6);m.oval(k*2.38+i*.26,1.32,-2.73,.085,.067,.071,i%2?0xbb4c48:0xd66d59,6);}
  for(const j of [-1,1]){
   const x=k*2.38+j*.89;
   m.box(x,1.01,-2.46,.43,1.26,.08,0x576455);
   for(let row=0;row<5;row++)m.box(x,1.09+row*.226,-2.516,.37,.044,.022,0x69755f);
  }
  m.pole([k*4.22,2.88,-2.91],[0,4.64,-2.91],.082,.081,0x72583f,6);
  m.pole([k*1.17,2.91,-2.92],[0,3.88,-2.92],.060,.057,0xaf8966,5);
  m.pole([k*3.21,.02,-3.60],[k*3.21,2.42,-3.60],.059,.057,0x806c51,7);
 }
 m.pole([0,3.1,-2.92],[0,4.52,-2.92],.064,.064,0x806448,6);
 m.box(0,.25,-2.49,1.23,2.06,.09,0x6d5943);
 m.box(0,1.34,-2.55,.75,.72,.03,0x77908c);m.box(0,1.32,-2.575,.045,.76,.026,0xb7a27d);
 for(const x of [-.26,.26])m.box(x,.42,-2.55,.36,.62,.03,0x7d654a);
 m.box(.45,1.14,-2.59,.11,.035,.06,0xc4ad77);
 woodenSign(m,localInn().sign);
}
function house(m,p,dining){
 const w=dining?7.7:5.3,d=dining?4.8:4.2,h=3,wood=dining?0x985f45:0xa38c68,trim=0xd7c8a5;
 m.at(p.x,p.y-.1,p.z);
 m.box(0,0,0,w+.15,.35,d+.2,0x8b8975);
 for(let i=0;i<12;i++)m.box(0,.35+i*.225,0,w,.22,d,wood);
 const a=[-w*.56,h,-d*.6],b=[w*.56,h,-d*.6],c=[w*.56,h,d*.6],e=[-w*.56,h,d*.6],f=[0,h+1.75,-d*.6],g=[0,h+1.75,d*.6];
 m.quad(a,f,g,e,0x596159);m.quad(f,b,c,g,0x52564e);m.tri(a,b,f,wood);m.tri(c,e,g,wood);
 for(const side of [-1,1]){
   const z=side*(d*.5+.025);
   m.box(0,.3,z,1.22,2.18,.13,0x544f3e);
   for(const x of [-w*.31,w*.31]){
    m.box(x,1.09,z,1.2,1.28,.15,trim);m.box(x,1.19,z+side*.084,1.02,1.05,.025,0x608081);
    m.box(x,1.15,z+side*.11,.07,1.13,.03,trim);m.box(x,1.68,z+side*.11,1.08,.065,.03,trim);
   }
 }
 m.box(w*.28,h+.25,d*.13,.53,1.8,.55,0x9a735a);
 if(dining){
   for(let i=-4;i<4;i++)m.quad([i*.83,2.73,-d*.5],[(i+1)*.83,2.73,-d*.5],[(i+1)*.83,2.49,-d*.5-1.25],[i*.83,2.49,-d*.5-1.25],i%2?0xdcc9a6:0x9a5343);
   buildTerrace(m,p);
 }else woodenSign(m,localInn().homeSign,2.55,-d*.61,.064);
}
function tent(m,x,z,size,color){
 const original=m.material,moss=size<1.1;
 const trim=moss?0x344335:0x443c2e,piping=moss?0xb7b998:0xd9bf82;
 m.at(x,landY(x,z)-.028,z,moss?.8:1.55);
 const panel=(t,q,offset=0)=>{
  const a=(t-.5)*Math.PI;
  const taut=Math.sin(Math.PI*q*2)**2;
  const fold=taut*(.018*Math.cos(t*42+q*7)+.008*Math.sin(t*82-q*14));
  const bow=1-.069*taut+fold+offset;
  return mul([bow*Math.sin(a),(.115+1.29*bow*Math.cos(a))*(1-.07*q),2.52*q-1.26],size);
 };
 const N=26,M=16;
 m.material=15;
 for(let j=0;j<M;j++){
  const q=j/M,r=(j+1)/M;
  for(let i=0;i<N;i++){
   const a=i/N,b=(i+1)/N;
   m.quad(panel(a,q),panel(a,r),panel(b,r),panel(b,q),i===0||i===N-1?trim:color,.987+.025*Math.cos(i*.78+j*.16));
  }
  for(const a of [0,1]){
   const p=panel(a,q),b=panel(a,r);
   m.quad(p,b,[b[0],-.15,b[2]],[p[0],-.15,p[2]],trim);
  }
  for(const a of [.19,.81])m.pole(panel(a,q,.005),panel(a,r,.005),.007,.007,trim,5);
 }
 for(const q of [0,.5,1]){
  const foot=mul([0,.035,2.52*q-1.26],size);
  for(let i=0;i<N;i++){
   const a=i/N,b=(i+1)/N;
   if(q!==.5)m.tri(foot,panel(a,q),panel(b,q),color,q?.84:.74);
   m.pole(panel(a,q,.004),panel(b,q,.004),.021,.021,trim,7);
   m.pole(panel(a,q,.022),panel(b,q,.022),.005,.005,piping,4);
  }
 }
 m.box(0,-.08,0,1.98*size,.19*size,2.53*size,trim);
 // Recessed mesh and a zippered fly with the entrance flap tied back.
 const arch=t=>mul([.66*Math.sin(t),.11+1.01*Math.cos(t),-1.276],size);
 for(let i=0;i<20;i++){
  const a=arch((i/20-.5)*Math.PI),b=arch(((i+1)/20-.5)*Math.PI);
  m.tri(mul([0,.10,-1.276],size),a,b,0x26302b);
  m.pole(a,b,.016,.016,piping,6);
 }
 for(const k of [-1,1]){
  for(let j=0;j<7;j++){
   const edge=u=>mul([k*(.46+.119*Math.sin(u*Math.PI)),.111+u*.785,-1.307-.022*Math.sin(u*11)],size);
   m.pole(edge(j/7),edge((j+1)/7),.051,.055,color,9);
  }
  for(const q of [.02,.98]){
   const from=panel(k<0?.155:.845,q),peg=mul([1.37*k,.03,(q-.5)*3.11],size);
   peg[1]=localSoil(m,peg[0],peg[2])+.018;
   m.material=0;m.pole(from,peg,.008,.008,0xe1ce92,4);
   m.material=10;m.pole(add(peg,[.05*k,-.11,0]),add(peg,[0,.09,0]),.012,.013,0x797f78,6);
   m.material=15;
  }
 }
 m.material=original;
}
function buildLand(){
 const m=new Geometry(),w=new Geometry(),l=lake(),v=village(),rnd=seeded(l.seed),grass=l.ground;
 const {levels,rays}=groundMesh(),sectors=sectorCount;
 m.material=1;
 for(let i=0;i<sectors;i++){
   const a=i*TAU/sectors,b=(i+1)*TAU/sectors;
   const p=(ang,r)=>{const [x,z]=polar(l,ang,r);return [x,landY(x,z),z];};
   const u=p(a,1.016),vv=p(b,1.016);// The interpolated shore distance drives the colour of the shallows.
   const waterTint=hex(l.water);
   for(const [x,z,r] of [[0,0,0],[vv[0],vv[2],1],[u[0],u[2],1]])w.data.push(x,.005,z,0,r,0,...waterTint);
   for(let j=0;j<levels.length-1;j++){
    let color=grass;
    if(life.lake===0&&j<(Math.sin(a)<.45?5:2))color=j<2?0xd8c59d:0xc7be8b;
    if(life.lake===1&&j<3)color=j===0?0x807851:0x9a9153;
    if(life.lake===2&&Math.sin(a)<.30&&j<7)color=[0x7b8589,0x989b95,0x858b8b,0xa2a49a,0x838780,0x92968a,0x858c7e][j];
    if(life.lake===2&&levels[j]>2.6)color=levels[j]>4.55?0x72847e:0x586f5a;
    const mid=(a+b)/2,r=(levels[j]+levels[j+1])/2;
    if(r>1.6&&r<3.38){const [x,z]=polar(l,mid,r);
     if(!inTownClearing(x,z)&&!innClearing(x,z,v))color=countrysideGround(x,z,color,i);
    }
    m.quad(rays[i].pts[j],rays[i+1].pts[j],rays[i+1].pts[j+1],rays[i].pts[j+1],color,.92+rnd()*.1);
   }
 }
 if(life.lake!==2)backdrop(m,rnd);
 const clear=(x,z)=>[v.home,v.restaurant,v.camp,v.pier].every(p=>Math.hypot(p.x-x,p.z-z)>8)&&!(z>v.tip&&Math.abs(x)<6);
 m.material=0;
 m.at(0,0,0);m.material=20;
 for(let i=0;i<(life.lake===1?1450:800);i++){
   const a=rnd()*TAU,[x,z]=polar(l,a,.948+rnd()*.137);
   if(z>0&&Math.abs(x)<4.5||reedHit(x,z,.32)||privatePier(x,z,.45))continue;
   const y=Math.max(-.07,landY(x,z)),h=.36+rnd()*1.0,c=[0x82934c,0x98a05e,0x687c45,0xb0a960][i%4];
   m.at(x,y-.07,z);m.wind=.74;
   m.tri([-.018,0,0],[.023,0,0],[.19,h,.1],c);
   m.tri([0,0,-.016],[0,0,.019],[-.12,h*1.15,.04],c);
   if(i%10===0)m.pole([.13,h*.74,.08],[.17,h*.99,.1],.038,.035,0x755f42,4);
 }
 m.at(0,0,0);m.wind=0;m.material=26;
 for(let i=0;i<155;i++){
  let [x,z]=polar(l,rnd()*TAU,.99+rnd()*.25);if(!clear(x,z))continue;
  let s=.19+rnd()**2*1.15;
  const a=Math.atan2(z/l.rz,x/l.rx),trail=trailPoint(a);
  if(Math.hypot(trail.x-x,trail.z-z)<s+1.23||privatePier(x,z,s+.43)||nearHouse(x,z,s)&&housing()==="owned"||reedHit(x,z,s+.43))continue;
  m.oval(x,landY(x,z),z,s,s*.54,s*.81,0x929383,10);
 }
 m.material=2;
 const pieces=Math.ceil((v.shore+3.1-v.tip)/.3),step=(v.shore+3.1-v.tip)/pieces;
 for(let j=0;j<pieces;j++){
  const z=v.tip+(j+.5)*step,h=mainDeck(z);
  board(m,0,.59,z,3.84+rnd()*.08,.13,step-.012,0x957f65+(Math.floor(rnd()*15)*0x010101),(X,Z)=>mainDeck(Z,X)-.72);
  for(const x of [-1.48,1.48])m.pole([x,mainDeck(z,x),z],[x,mainDeck(z,x)+.003,z],.018,.018,0x635e50,6);
 }
 for(const x of [-1.78,1.78,-.91,.91]){
  for(const [a,b] of [[v.tip,v.shore+.48],[v.shore+.48,v.shore+3.1]])
   m.pole([x,mainDeck(a,x)-.18,a],[x,mainDeck(b,x)-.18,b],.087,.087,0x624633,6);
  const z=v.shore+2.67;m.pole([x,landY(x,z)-.41,z],[x,mainDeck(z,x)-.07,z],.098,.089,0x604731);
 }
 for(let z=v.tip+.4;z<v.shore+2.8;z+=2.7)for(const x of [-1.82,1.82]){m.pole([x,-.65,z],[x,1.05,z],.14,.11,0x73664b,7);m.pole([x,1.045,z],[x,1.08,z],.12,.12,0xb09a71,7);}
 m.material=3;fishMarket(m,v.home);house(m,v.restaurant,true);m.material=0;tent(m,v.camp.x-2.5,v.camp.z,1.25,0xb07439);tent(m,v.camp.x-4,v.camp.z+3.7,1,0x687e63);
 m.material=26;m.at(v.camp.x,v.camp.y,v.camp.z);
 for(let j=0;j<12;j++){
  const a=j*TAU/12,x=Math.cos(a)*.65,z=Math.sin(a)*.65;
  const y=landY(v.camp.x+x,v.camp.z+z)-v.camp.y;
  m.oval(x,y+.045,z,.173+.014*Math.sin(j),.13+.024*Math.cos(j*2.7),.184,0x8f8876,10);
 }
 m.oval(0,.01,0,.57,.084,.57,0x19140e,18);
 m.material=3;m.pole([-.45,.12,-.25],[.48,.15,.3],.11,.1,0x654732);m.pole([-.28,.13,.46],[.3,.12,-.47],.12,.1,0x5b3e30);
 campTrim(m);m.material=0;shoreHabitat(m,v);buildRetreat(m);
 addUndergrowth(m,v);
 buildFootpaths(m);
 addLandmarks(m);regionalBanks(m);
 buildTown(m);
 addCountryside(m);makeReedDocks(m);
 return {land:m,water:w};
}
