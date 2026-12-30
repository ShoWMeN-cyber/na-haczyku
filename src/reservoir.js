// Distances in metres, measured downstream from the centre of the dam crest.
const damLevel=()=>-.77*lake().rz;
const gates=[
 {x:3.7,head:1.75,reach:2.20,depth:.43},
 {x:8.1,head:2.03,reach:2.83,depth:.66},
 {x:12.5,head:1.64,reach:1.98,depth:.35}
];
const damClearance=x=>Math.abs(x-8.1)<8.6?5.15:2.05;
function reservoirDam(m){
 const z=damLevel();
 let left=0,right=0;
 while(ratio(left,z)<1.07)left-=.5;
 while(ratio(right,z)<1.07)right+=.5;
 const span=right-left,mid=(right+left)*.5,tower=mid-span*.18;
 const concrete=43,metal=44,iron=0x465053,rail=0x788381,deep=0x192224,cap=0xb0afa1;
 const box=(x,y,d,w,h,b,c,material=metal)=>{m.material=material;m.box(x,y,d,w,h,b,c);
  if(y>.01)m.quad([x-w/2,y,d-b/2],[x+w/2,y,d-b/2],[x+w/2,y,d+b/2],[x-w/2,y,d+b/2],c,.64);};
 const pipe=(a,b,r,c=rail)=>{m.material=metal;m.pole(a,b,r,r,c,6);};
 m.at(0,0,z);m.wind=0;
 // Recesses have real reveals, shaded thresholds and separate gate guides.
 box(mid,-.8,-.52,span,6.03,1.52,0x939287,concrete);
 for(const [a,b] of [[left,1.5],[14.7,right]]){
  const n=Math.ceil((b-a)/4.3),step=(b-a)/n;
  for(let i=0;i<n;i++){
   const x=a+(i+.5)*step;
   box(x,-.64,.52,step-.018,5.91,.54,[0xa4a293,0x979789,0x9d9c90][i%3],concrete);
   box(x,.09,1.02,step-.02,.34,.68,0x686b5c,concrete);
   if(i===n-1)continue;
   const X=x+step*.5;
   // Tapered, closed buttresses with a chamfer rather than a single triangle.
   const ring=(y,w,d)=>[[-w,.76],[w,.76],[w,d-.092],[w-.08,d],[-w+.08,d],[-w,d-.092]].map(([u,t])=>[X+u,y,t]);
   const base=ring(-.32,.56,2.24),top=ring(5.14,.28,1.12);
   for(let j=1;j<=5;j++){const k=(j+1)%6;m.quad(base[j],top[j],top[k],base[k],j===3?0x918f80:0x858678);}
   box(X,4.90,.94,.71,.24,.63,0x848577,concrete);
   box(X,4.79,1.02,.16,.12,.43,0x3f4540);
  }
 }
 box(mid,5.08,.04,span+.16,.32,2.29,cap,concrete);
 box(mid,4.97,1.07,span,.13,.19,0x54554b,concrete);
 box(mid,5.34,1.18,span,.087,.07,0x575955);
 const railing=(a,b,d,y)=>{
  const n=Math.ceil((b-a)/1.92);
  for(const h of [.49,1.03])box((a+b)*.5,y+h,d,b-a,.046,.048,rail);
  for(let i=0;i<=n;i++){
   const x=lerp(a,b,i/n);
   box(x,y,d,.047,1.06,.051,iron);box(x,y,d,.143,.06,.14,iron);
  }
 };
 railing(left,right,-.96,5.4);railing(left,tower-1.74,1.03,5.4);
 railing(tower+1.74,1.34,1.03,5.4);railing(14.86,right,1.03,5.4);
 // Access tower, windows with steel mullions, drip flashing and an inspection gallery.
 box(tower,-.24,.58,3.8,6,2.82,0x969586,concrete);
 box(tower,5.71,.56,4.06,2.48,3.12,0xb6b39e,concrete);
 box(tower,8.12,.56,4.58,.22,3.62,0x454947);
 box(tower,8.33,.56,4.47,.085,3.52,0x858577);
 box(tower,6.33,2.14,3.42,1.35,.17,iron);
 for(let i=-2;i<=2;i++)box(tower+.667*i,6.41,2.23,.586,1.17,.064,0x24414c,30);
 box(tower,7.23,2.29,3.4,.046,.06,iron);
 box(tower,6.27,2.2,3.69,.105,.35,0x696d65);
 for(const s of [-1,1]){
  box(tower+s*2.045,6.34,.6,.095,1.32,2.45,iron);
  for(const a of [-1,0,1])box(tower+s*2.106,6.43,.6+.79*a,.05,1.12,.71,0x2d464b,30);
  box(tower+1.62*s,-.2,2,.34,5.75,.41,0x77796d,concrete);
 }
 box(tower,5.43,2.02,4.56,.25,1.65,0x606a66);
 railing(tower-2.23,tower+2.23,2.78,5.68);
 pipe([tower-.82,8.37,0],[tower-.82,10.36,0],.035);
 for(let i=0;i<4;i++){
  const x=1.5+i*4.4;
  box(x,-.52,1.08,.96,5.96,1.8,0x99978c,concrete);
  box(x,.01,1.95,.72,4.86,.19,0x919285,concrete);
  box(x,4.96,1.23,1.17,.48,2.08,cap,concrete);
  for(const s of [-1,1])box(x+.5*s,.22,1.24,.1,4.8,.22,iron);
  // Rounded downstream face and stained splash apron between outlets.
  const ledge=(u,q)=>[x+u*(.4-.15*q),1.79-1.67*q,1.96+q*1.52];
  m.material=concrete;
  m.quad(ledge(-1,0),ledge(-1,1),ledge(1,1),ledge(1,0),0x837f73);
  for(const a of [-1,1])m.quad(ledge(a,0),ledge(a,1),[x+a*.25,-.17,3.48],[x+a*.4,-.17,1.96],0x77776b);
  box(x,-.29,3.43,.5,.415,.12,0x676959,concrete);
  if(i===0||i===3){
   box(x,.18,2.058,.29,4.55,.055,0xe3e0c3);
   for(let j=0;j<45;j++)box(x-.023,.215+j*.1,2.095,j%5?.102:.223,.043,.027,j%10?0x2f3736:0xb44026);
  }
 }
 for(const {x,head,depth} of gates){
  const lip=head-depth;
  box(x,-.28,.65,3.46,5.34,.92,0x101b1f);
  box(x,lip-.29,1.11,3.4,.29,.72,0x414640,concrete);
  box(x,head,.99,3.34,4.98-head,.51,0x354849);
  for(let j=0;j<5;j++){
   const y=lerp(head+.03,4.84,j/4);
   box(x,y,1.33,3.29,.135,.25,0x536363);
   box(x,y-.05,1.448,3.28,.055,.036,deep);
  }
  for(const s of [-1,1])for(const w of [.48,1.34]){
   box(x+s*w,head,1.285,.103,5-head,.17,0x556566);
   for(let j=0;j<5;j++)box(x+s*w-.008,lerp(head+.064,4.89,j/4),1.48,.054,.064,.036,0x8c968d);
  }
  box(x,head-.034,1.28,3.27,.065,.37,deep);
  // Individual gate actuators, drive rods, gearbox and walkable service bridge.
  const ochre=0xb28b47;
  box(x,5.02,1.57,3.32,.14,1.22,iron);
  for(const s of [-1,1]){
   const X=x+1.33*s;
   box(X,5.14,1.57,.156,1.87,.21,ochre);
   box(X,5.14,1.57,.33,.15,.37,iron);
   box(x+.76*s,4.65,1.388,.17,.23,.36,iron);
   pipe([x+.76*s,4.62,1.527],[x+.76*s,7.22,1.527],.051,0x91928c);
   pipe([X,6.31,1.56],[X-s*.57,6.94,1.56],.061,ochre);
   box(x+.76*s,7.04,1.53,.39,.31,.52,iron);
   box(x+.76*s,7.34,1.53,.43,.056,.55,0x798486);
  }
  box(x,6.92,1.57,3.04,.18,.37,ochre);
  box(x,7.11,1.54,.56,.42,.52,0x54605c);
  pipe([x-1.03,7.21,1.54],[x+1.03,7.21,1.54],.053);
  box(x,5.16,2.127,3.38,.13,.06,0x6a6655);
  railing(x-1.69,x+1.69,2.13,5.16);
 }
 // Access ladder, hoops, service conduit and expansion couplings.
 for(const s of [-1,1])box(16.12+s*.28,.23,1.07,.043,5.95,.06,iron);
 for(let j=0;j<20;j++)box(16.12,.36+.286*j,1.08,.572,.045,.045,rail);
 for(const [a,b] of [[left,tower-1.94],[tower+1.94,.97],[15.2,right]]){
  pipe([a,4.58,1.38],[b,4.58,1.38],.09,0x635f4d);
  for(let x=a+.6;x<b;x+=2.72)box(x,4.45,1.11,.075,.26,.7,iron);
 }
 m.at(0,0,0);m.material=0;
}
// A jet leaves the sill horizontally. The vertical component follows g*t²/2.
// Parameter t is flight time divided by time to the lake, not distance along the arc.
function gateProfile(g,u,t,face){
 const h=g.head-(face?0:g.depth);
 const duration=Math.sqrt(2*g.head/9.81),speed=g.reach/duration;
 const spread=1.49+.15*t*t;
 return [g.x+spread*u,h-4.905*(duration*t)**2,1.22+speed*duration*t];
}
let dischargeMesh;
function buildDischarge(){
 const m=new Geometry(),rnd=seeded(7085);
 for(const gate of gates){
  const {x,reach}=gate;
  const vertex=(p,n,id,a,b,c)=>m.data.push(...p,...n,2*id+a,b,c);
  const surface=(W,H,fn,id)=>{
   const rows=Array.from({length:H+1},(_,j)=>Array.from({length:W+1},(_,i)=>fn(i/W,j/H)));
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i+1],d=rows[j+1][i];
    const n=norm(cross(sub(d[0],a[0]),sub(b[0],a[0])));
    for(const [p,u,v,w] of [a,d,c,a,c,b])vertex(p,n,id,u,v,w);
   }
  };
  for(const face of [0,1])surface(18,13,(u,v)=>[gateProfile(gate,2*u-1,v*1.08,face),v*1.08,u,face],45);
  for(const u of [0,1])surface(1,13,(f,v)=>[gateProfile(gate,2*u-1,v*1.08,f),v*1.08,u,f],45);
  // A low crest rolls up at impact. Its edges vanish below the water plane.
  const strike=1.22+reach;
  surface(24,12,(u,v)=>{
   const width=2*u-1,along=2*v-1,peak=Math.max(0,1-width**4-along*along);
   return [[x+2.07*width,(.19+gate.depth*.28)*peak-.096,strike+.12+1.14*along],peak,u,v];
  },46);
  // Small backlit droplets belong to the impact zone only.
  for(let i=0;i<143;i++){
   const a=rnd(),b=rnd(),s=.006+.013*rnd()**3,X=x+(rnd()-.5)*3.29,z=strike+rnd()*.66-.21;
   for(const [dx,y] of [[-s,0],[s,0],[0,s*2.7]])vertex([X+dx,y,z],[0,1,0],47,a,b,.5);
  }
 }
 m.data=new Float32Array(m.data);return m;
}
function spillway(m,t){
 if(life.lake!==2||isIce())return;
 dischargeMesh??=buildDischarge();
 m.instance(dischargeMesh,0,0,damLevel(),0);
}

// Continuous low roar and fine spray. The listener turns with the first-person camera.
function mixDischarge(ctx,bus,now,quiet){
 const dx=8.1-me.x,dz=damLevel()+3.72-me.z,dist=Math.hypot(dx,dz);
 const active=life.lake===2&&!isIce()&&!me.room&&!inMenu&&!document.hidden&&sound.enabled;
 const weight=active?sat(1-dist/54)**2:0;
 if(!weight&&!sound.discharge)return;
 if(!sound.discharge){
  const source=ctx.createBufferSource(),bed=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.93),ctx.sampleRate);
  const rand=seeded(6882);
  for(let i=0;i<2;i++){
   const data=bed.getChannelData(i);
   for(let j=0;j<data.length;j++)data[j]=rand()*2-1;
  }
  source.buffer=bed;source.loop=true;
  const pan=ctx.createStereoPanner?.();
  if(pan)pan.connect(bus);
  const layer=(hz,q)=>{
   const f=ctx.createBiquadFilter(),g=ctx.createGain();
   f.type="bandpass";f.frequency.value=hz;f.Q.value=q;
   source.connect(f);f.connect(g);g.gain.value=0;g.connect(pan||bus);return g.gain;
  };
  sound.discharge={source,pan,rumble:layer(236,.57),spray:layer(2250,.86)};
  source.start();
 }
 const {source,pan,rumble,spray}=sound.discharge;
 if(pan)pan.pan.setTargetAtTime(.68*(dx*Math.cos(cam)+dz*Math.sin(cam))/Math.max(dist,1),now,.18);
 rumble.setTargetAtTime(.89*weight*quiet*(1+.05*Math.sin(now*1.71)),now,.28);
 spray.setTargetAtTime(.26*weight**1.5*quiet*(1+.088*Math.sin(now*2.7+.9)),now,.2);
 if(!weight){source.stop(now+1.4);sound.discharge=null;}
}
