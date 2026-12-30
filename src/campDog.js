// A seated tricolour hound. Local -Z points towards the nose.
const houndColors={tan:0xbd733a,chest:0xeee2ca,ear:0x8c4928,saddle:0x382e28,lip:0x301f1b};
let houndBody=null;
function groundHound(x,y,z,a){
 if(houndBody?.lake===life.lake)return houndBody;
 const model=houndTorso(),d=model.data,c=Math.cos(a),s=Math.sin(a);
 const ground=(dx,dz)=>landY(x+c*dx-s*dz,z+s*dx+c*dz)-y;
 const slopeX=(ground(.21,0)-ground(-.21,0))/.42;
 const slopeZ=(ground(0,.27)-ground(0,-.27))/.54;
 for(let i=0;i<d.length;i+=9){
  d[i+1]+=(d[i]*slopeX+d[i+2]*slopeZ)*(1-easeWalk((d[i+1]-.055)/.34));
 }
 model.lake=life.lake;model.slopeZ=slopeZ;
 return houndBody=model;
}
function houndSite(){
 if(life.dog==="stay"&&life.stay?.lake===life.lake)return life.stay;
 if(life.dog==="boat"&&me.aboard)return {x:boat.x+.63*Math.sin(boat.a),z:boat.z-.63*Math.cos(boat.a),a:boat.a,deck:true};
 return {x:v.camp.x-2.9,z:v.camp.z-1.94,a:1.0};}
function houndPaw(m,x,y,z,r){
 const old=m.material;
 m.material=24;
 const rows=[[.004,.036,.044,-.004,.54],[.013,.044,.051,-.002,.86],[.028,.044,.05,0,1],[.042,.039,.043,.005,1],[.058,.032,.033,.014,1],[.074,.025,.025,.024,.98],[.083,.015,.017,.024,.92]];
 profile(m,rows.map(([h,w,d,l,b])=>[y+h*r,w*r,d*r,z+l*r,b,x]),0xefe3cb,14);
 // Weight sits on four short toes. Stagger the outer pair and tuck the
 // dark claws into the fur, angled down towards the ground.
 for(const j of [-1.5,-.5,.5,1.5]){
  const outer=Math.abs(j)>1,s=outer?.87:1;
  const X=x+j*.021*r,Z=z-(outer?.033:.046)*r;
  m.oval(X,y+.019*r,Z,.014*r,.018*s*r,.023*r,outer?0xe5d6bd:0xf2e5ce,9);
  m.material=0;
  m.pole([X,y+.015*r,Z-.018*r],[X+j*.0015*r,y+.006*r,Z-.026*r],.0042*r,.001*r,0x645243,6);
  m.material=24;
 }
 m.material=old;
}
function houndTorso(){
 const m=new Geometry(),{tan,chest,saddle}=houndColors;
 m.material=24;
 // Dorsal markings follow the rib cage, with a white bib and underside.
 const sections=[[.026,.061,.084,.144],[.05,.132,.146,.142],[.125,.159,.189,.109],
  [.207,.145,.22,.059],[.30,.126,.222,.004],[.397,.127,.194,-.045],
  [.456,.116,.151,-.078],[.513,.093,.119,-.103],[.577,.077,.091,-.117],[.612,.06,.062,-.129]];
 profile(m,sections,tan,28);
 for(let i=0;i<m.data.length;i+=9){
  const [x,y,z]=m.data.slice(i,i+3);
  const dark=easeWalk((z+.077-.046*Math.cos(9*y)-.052*Math.sin(13*x))/.034)*easeWalk((y-.18)/.06);
  const bib=easeWalk((-z-.113-.31*Math.abs(x)+.016*Math.sin(38*y))/.044);
  const hue=mixPoint(mixPoint(hex(tan),hex(saddle),dark),hex(chest),bib);
  for(let j=0;j<3;j++)m.data[i+6+j]=(j?2*Math.floor(m.data[i+6+j]/2):48)+hue[j]*(.68+.32*sat(y*5));
 }
 for(const k of [-1,1]){
  const X=k*.086;
  // Folded haunch, hock, straight foreleg, wrist and a weight-bearing foot.
  curvedLimb(m,[[[k*.094,.049,.204],.033,.043],[[k*.117,.081,.178],.068,.09],
   [[k*.129,.139,.121],.089,.117],[[k*.123,.194,.074],.083,.116],
   [[k*.108,.227,.032],.069,.093],[[k*.098,.245,.004],.035,.051]],tan,16);
  curvedLimb(m,[[[k*.13,.09,.158],.048],[[k*.154,.05,.077],.043],[[k*.154,.044,-.022],.032]],tan,13);
  curvedLimb(m,[[[X,.429,-.081],.028,.051],[[X,.37,-.116],.056,.081],
   [[X,.295,-.126],.051,.071],[[X,.242,-.136],.042,.05],[[X,.172,-.161],.031,.034],
   [[X,.121,-.171],.029,.03]],tan,16);
  curvedLimb(m,[[[X,.219,-.143],.032,.036],[[X,.163,-.162],.032,.034],
   [[X,.098,-.178],.028,.029],[[X,.069,-.188],.032,.036],[[X,.045,-.208],.036,.041]],chest,15);
  for(const [x,z,r] of [[X,-.212,1],[k*.155,-.042,.9]]){
   houndPaw(m,x,0,z,r);
   
  }
 }
 m.material=6;
 curvedLimb(m,[[[0,.506,-.1],.105,.14],[[0,.512,-.102],.106,.14],
  [[0,.54,-.109],.103,.135],[[0,.544,-.11],.1,.132]],0x285e59,24);
 m.material=10;
 m.oval(0,.499,-.241,.007,.016,.005,0xa58a4d,9);
 m.oval(0,.48,-.244,.017,.018,.004,0xe3aa54,15);
 m.data=new Float32Array(m.data);return m;
}
function houndFace(m,t){
 const {tan,chest,ear,lip}=houndColors;
 m.material=24;
 const start=m.data.length;
 profile(m,[[-.102,.012,.03,.004],[-.086,.072,.078,.001],[-.049,.101,.108,0],
  [-.004,.112,.123,0],[.029,.11,.122,.006],[.065,.104,.119,.009],
  [.102,.084,.097,.012],[.124,.049,.06,.016],[.132,.001,.004,.014]],tan,26);
 for(let i=start;i<m.data.length;i+=9){
  const x=m.data[i],y=m.data[i+1],z=m.data[i+2];
  const blaze=easeWalk((.022+.009*Math.sin(y*31)-Math.abs(x-.004*Math.sin(y*67)))/.008)*sat(-z*22);
  const white=Math.max(blaze,easeWalk((-.018-y)/.051));
  const hue=mixPoint(hex(tan),hex(chest),white);
  for(let j=0;j<3;j++)m.data[i+6+j]=(j?2*Math.floor(m.data[i+6+j]/2):48)+hue[j];
 }
 const blink=1-.96*Math.max(0,Math.cos(t*1.76))**250;
 const breath=Math.sin(t*7)*.006;
 for(const k of [-1,1]){
  const pt=(x,y,z)=>[x*k,y,z];
  const flap=.013*Math.sin(t*2.35+k*.65);
  curvedLimb(m,[[pt(.069,.085,.02),.023,.043],[pt(.092,.077,.011),.027,.058],
   [pt(.111,.045,.009),.023,.069],[pt(.122,.003,.018),.02,.067],
   [pt(.126,-.039,.021+flap*.33),.018,.062],[pt(.13,-.084,.025+flap),.015,.057],
   [pt(.126,-.12,.039+flap),.012,.042],[pt(.121,-.137,.045+flap),.009,.025],
   [pt(.118,-.143,.05+flap),.002,.005]],ear,18);
  curvedLimb(m,[[pt(.025,.048,-.11),.004],[pt(.051,.06,-.099),.013,.018],
   [pt(.069,.054,-.082),.012],[pt(.082,.042,-.067),.005]],0xd29251,10);
  const X=k*.054;
  m.oval(X,.024,-.098,.029,.022*blink+.003,.018,0x613720,15);
  m.material=0;
  m.oval(X,.024,-.106,.021,.017*blink,.015,0x211815,16);
  m.oval(X,.023,-.113,.016,.014*blink,.01,0x754321,14);
  m.oval(X,.026,-.117,.012,.012*blink,.008,0x100f10,12);
  m.oval(X-.005,.026+.005*blink,-.125,.003,.003*blink,.001,0xfffcf4,7);
  m.material=24;
 }
 // Jaw and tongue move independently, with the upper lip resting over them.
 m.oval(0,-.074+breath,-.131,.061,.029,.079,chest,16);
 m.material=0;
 m.oval(0,-.058+breath*.6,-.142,.064,.03,.071,lip,16);
 curvedLimb(m,[[[0,-.057+breath,-.166],.03,.009],[[0,-.06+breath,-.204],.026,.009],
  [[0,-.07+breath,-.225],.026,.007],[[0,-.084+breath,-.235],.022,.006],[[0,-.09+breath,-.238],.01,.003]],0xb96362,14,[0,1,0]);
 m.material=24;
 curvedLimb(m,[[[0,.024,-.068],.061,.061],[[0,.002,-.128],.055,.046],
  [[0,-.006,-.168],.051,.041],[[0,-.011,-.201],.047,.031],[[0,-.011,-.223],.034,.022]],chest,18,[0,1,0]);
 for(const k of [-1,1]){
  m.oval(k*.028,-.021,-.177,.041,.039,.052,chest,14);
  for(let i=0;i<5;i++)m.oval(k*(.029+i*.005),-.031+.008*(i%2),-.228+i*.002,.002,.0016,.001,0x624f42,6);
 }
 m.material=0;
 m.oval(0,.007,-.222,.042,.026,.025,0x241e1b,18);
 for(const k of [-1,1])m.oval(k*.021,.007,-.241,.009,.006,.005,0x0d0e0e,10);
 m.oval(-.008,.024,-.239,.015,.002,.003,0x74675b,9);
}
function drawCampDog(m,t){
 if(life.dog==="follow"&&!me.aboard&&!me.driving&&!me.cycling){
  walkHound(m,{x:me.x-1.11*Math.sin(cam),z:me.z+1.11*Math.cos(cam),a:cam,y:me.y,gait:walkCycle/TAU,stride:+(Math.hypot(stick.x,stick.y)>.2||keys.has("KeyW")||keys.has("KeyS")),pet:true},t);return;
 }
 const {x,z,a,deck}=houndSite(),dist=Math.hypot(me.x-x,me.z-z);
 if(dist>23)return;
 const y=deck?.22+.035*Math.sin(t*1.7):landY(x,z)-.004;
 m.instance(groundHound(x,y,z,a),x,y,z,a);
 const tail=new Geometry(),wag=.75+.63*Math.sin(t*(dist<4?5.4:3.1));
 const tailRing=(s,r)=>[[Math.sin(wag*s)*s*.31,.094+.066*s*s+Math.max(0,houndBody.slopeZ)*(.186+s*.35),.186+Math.cos(wag*s)*s*.35],r];
 tail.material=24;
 curvedLimb(tail,[tailRing(0,.039),tailRing(.25,.037),tailRing(.45,.029),tailRing(.67,.023)],0x985830,10,[0,1,0]);
 curvedLimb(tail,[tailRing(.65,.023),tailRing(.81,.021),tailRing(.95,.015),tailRing(1,.002)],0xf3e7d0,10,[0,1,0]);
 m.instance(tail,x,y,z,a);
 const dx=me.x-x,dz=me.z-z,delta=Math.atan2(dx,-dz)-a;
 const attend=1-easeWalk((dist-2.6)/3.2);
 const yaw=a+.22*Math.sin(t*1.41)*(1-.83*attend)+sat(Math.atan2(Math.sin(delta),Math.cos(delta)),-.85,.85)*attend;
 const tilt=.095*Math.sin(t*1.21)+.045*Math.sin(t*2.66);
 const nod=.043*Math.sin(t*2.34)+attend*sat(Math.atan2(.97,dist)*.66,0,.49);
 renderHoundHead(m,x+.136*Math.sin(a),y+.641+.006*Math.sin(t*3),z-.136*Math.cos(a),yaw,tilt,nod,t);
}
function renderHoundHead(m,x,y,z,yaw,tilt,nod,t){
 const head=new Geometry();houndFace(head,t);
 const ct=Math.cos(tilt),st=Math.sin(tilt),cn=Math.cos(nod),sn=Math.sin(nod);
 const data=head.data;
 for(let i=0;i<data.length;i+=9)for(let j=i;j<i+6;j+=3){
  const a=data[j],b=data[j+1],c=data[j+2],h=a*st+b*ct;
  data[j]=a*ct-b*st;data[j+1]=h*cn-c*sn;data[j+2]=h*sn+c*cn;
 }
 m.instance(head,x,y,z,yaw);
}

// Phase is the fraction of a stride. Front and rear paws have staggered
// support phases and travel backwards relative to the body while planted.
function dogStep(phase,front,k,stride){
 const f=(phase+(k===1?.5:0)+(front?.42:0))%1;
 const swing=sat((f-.62)/.38);
 return {advance:stride*.34*((f<.62?f/.62:1-easeWalk(swing))-.5),
  lift:.086*Math.sin(Math.PI*swing)*stride};
}
const dogShadow=new Float32Array(4);
function walkHound(m,p,t){
 const c=Math.cos(p.a),s=Math.sin(p.a);
 const home={x:p.x+.76*c+.47*s,z:p.z+.76*s-.47*c,a:p.a};
 home.y=landY(home.x,home.z);
 const q=p.pet?{...home,y:walkHeight(home.x,home.z)??me.y}:clearRoute(home,"hound",t,.34);
 dogShadow.set([q.x,q.z,c,s]);
 if(Math.hypot(me.x-q.x,me.z-q.z)>29||behindEye(q.x,q.z,2))return;
 const {tan,chest,saddle}=houndColors,phase=(p.gait*2)%1;
 const bounce=.013*Math.sin(phase*TAU*2-.5)*p.stride,y=q.y+bounce;
 const h=new Geometry();h.material=24;
 const start=h.data.length;
 curvedLimb(h,[[[0,.368,.326],.007,.014],[[0,.356,.303],.072,.083],
  [[0,.349,.23],.113,.128],[[0,.351,.156],.115,.124],[[0,.363,.067],.111,.108],
  [[0,.354,-.032],.118,.128],[[0,.337,-.128],.132,.159],[[0,.343,-.208],.122,.156],
  [[0,.373,-.263],.093,.13],[[0,.405,-.288],.051,.071],[[0,.42,-.299],.005,.014]],tan,20,[0,1,0]);
 for(let i=start;i<h.data.length;i+=9){
  const Y=h.data[i+1],Z=h.data[i+2];
  const hue=mixPoint(mixPoint(hex(tan),hex(saddle),easeWalk((Y-.285-.031*Math.sin(23*Z))/.058)*easeWalk((Z+.228)/.112)),hex(chest),easeWalk((.279-Y-.042*Math.sin(12*Z))/.067));
  for(let j=0;j<3;j++)h.data[i+6+j]=(j?2*Math.floor(h.data[i+6+j]/2):48)+hue[j];
 }
 const sniff=Math.max(0,Math.sin(t*1.5))**6*(1-p.stride);
 const headY=.559-.144*sniff+.013*Math.sin(phase*TAU*2+.1)*p.stride;
 curvedLimb(h,[[[0,.313,-.17],.117,.12],[[0,.403,-.217],.116,.122],
   [[0,headY-.059,-.266],.097,.098],[[0,headY,-.296],.073,.082]],chest,18);
 h.material=6;
 curvedLimb(h,[[[0,headY-.092,-.243],.109,.117],[[0,headY-.055,-.265],.104,.108]],0x285e59,20);
 h.material=24;
 for(const k of [-1,1])for(const front of [true,false]){
  const {lift,advance}=dogStep(phase,front,k,p.stride);
  const x=k*.082,z=(front?-.207:.236)+advance;
  const X=q.x+c*x-s*z,Z=q.z+s*x+c*z;
  const angle=Math.atan2(Z/lake().rz,X/lake().rx),trail=trailPoint(angle);
  const road=.041*(1-easeWalk((Math.hypot(X-trail.x,Z-trail.z)-.56)/.38));
  const floor=sat(landY(X,Z)+road-y,-.118,.118)+lift-.004;
  const root=front?-.161:.193;
  const bend=front?.072:-.094;
  const knee=root+.35*(z-root)+bend*(1+lift*3.1);
  const ankle=z+(front?.026:.06);
  const midY=lerp(.369,floor,.43);
  curvedLimb(h,[[[x,.414,root],.036,.053],[[x,.356,root],.059,front?.071:.092],
   [[x,.294,lerp(root,knee,.52)],.054,front?.059:.084],
   [[x,midY,knee],.041,front?.049:.058],[[x,lerp(midY,floor+.117,.56),lerp(knee,ankle,.63)],.026,.036],
   [[x,floor+.109,ankle],.022,.028]],tan,13);
  curvedLimb(h,[[[x,lerp(midY,floor+.113,.48),lerp(knee,ankle,.55)],.028,.034],
   [[x,floor+.113,ankle],.025,.028],[[x,floor+.077,z+.025],.021,.024],
   [[x,floor+.038,z],.029,.03]],chest,13);
  houndPaw(h,x,floor,z-.015,.9);
 }
 const wag=.13*Math.sin(t*6.2),tail=u=>[wag*u*u,.376+.234*u*u,.236+.289*u-.044*u*u];
 curvedLimb(h,[[tail(0),.04],[tail(.3),.038],[tail(.58),.028],[tail(.74),.022]],tan,12,[1,0,0]);
 curvedLimb(h,[[tail(.72),.022],[tail(.91),.015],[tail(1),.003]],chest,12,[1,0,0]);
 m.instance(h,q.x,y,q.z,p.a);
 renderHoundHead(m,q.x+s*.309,y+headY,q.z-c*.309,p.a+.17*Math.sin(t*1.38),.052*Math.sin(t*2.52),-.46*sniff-.063,t);
 if(p.pet)return;
 const swing=.099*Math.cos(p.gait*TAU-.22)*p.stride-.047*(1-p.stride);
 const shift=.027*Math.sin(p.gait*TAU-.11)*p.stride+.019*(1-p.stride);
 const u=shift+.298+.20*swing,w=-.21-.012*p.stride+.287*swing;
 const from=[p.x+(u*c-w*s)*.96,p.y+.801,p.z+(u*s+w*c)*.96];
 const to=[q.x+.26*s,y+headY+.016,q.z-.26*c];
 m.at(0,0,0);m.material=6;
 let a=from;
 for(let j=1;j<=9;j++){
  const b=mixPoint(from,to,j/9);b[1]-=.132*Math.sin(j*Math.PI/9);
  m.pole(a,b,.007,.007,0x71412d,6);a=b;
 }
 m.material=0;
}
