// The same complexion follows each resident through outfit and activity changes.
const complexions=[
 0xc9977a,0xd7a58d,0xc99579,0xbc8a73,0xd4a48b,0xc99980,
 0xcc967d,0xd5a38c,0xc79378,0xc1947e,0xd9ad95,0xb9876e,
 0xcc9b83,0xd7a48a,0xc59880,0xbf9079,0xdba78d,0xcfa88f,
 0xbf8e71,0xd4a48b,0xc8987e,0xd19c80,0xd7ad94,0xc49278,
 0xc19073,0xd0a187,0xd8ad90,0xc69980,0xd5a78c,0xbf8b75
];
function sculptEar(m,y,k,w,skin){
 const n=24;
 const ear=(a,r,h)=>{
  const t=Math.cos(a),s=Math.sin(a);
  return [k*(w-.003+h+.006*t*r+.006*s*r),y-.021+r*.033*t,.002+r*(.018*s+.006*t)];
 };
 const rings=[[.04,.001,.63],[.42,.004,.69],[.59,.01,.9],[.67,.008,.78],
  [.81,.013,1.01],[.95,.012,.96],[1,.008,.91],[.91,-.003,.74],[.06,-.01,.7]];
 loft(m,rings.map(([r,h,shade])=>({
  center:[k*(w-.006),y-.021,.004],shade,
  outline:Array.from({length:n},(_,i)=>ear(i*TAU/n,r,h))
 })),skin,n);
 curvedLimb(m,[[ear(3.77,.5,.006),.002],[ear(4.29,.69,.012),.005],
  [ear(4.66,.72,.01),.0035],[ear(4.92,.7,.006),.001]],skin,8,[k,0,0]);
}
function personHead(m,base,style,hair,hat=false){
 const id=m.faceId??style;
 const skin=complexions[id],y=base+.649+.004*((id%5)-2),w=[.092,.086,.093,.096,.083,.09][id%6]*(.95+.026*(id%5));
 const older=[5,7,9,11,17,19,21,23,27,29].includes(id);
 const sides=m.distant?8:22,old=m.material;
 m.material=5;
 const neck=m.outfit?.slim?.041:.048;
 profile(m,[[base+.438,.074,.05,.016,.54],[base+.467,neck*1.29,.046,.017,.66],
  [base+.489,neck*1.13,.043,.012,.68],[base+.508,neck*1.07,.044,.011,.78],
  [y-.122,neck,.047,.005,.63],[y-.107,neck*1.02,.051,.003,.48],
  [y-.094,neck*1.08,.054,-.004,.43],[y-.055,neck*1.15,.058,.001,.54]],skin,sides);
 const first=m.data.length,pivot=m.point([0,y,0]);
 const groom=hairPlan(id,older,hat||style===5);
 faceMesh(m,y,w,style,groom);
 if(!m.distant)for(const k of [-1,1])sculptEar(m,y,k,w,skin);
 hairStyle(m,id,y,w,groom);
 m.material=0;
 if(!m.distant&&[2,5,7,13,17,19,26].includes(id))for(const k of [-1,1]){
  const frame=a=>[k*.037+.029*Math.cos(a),y-.003+.019*Math.sin(a),-.121+.005*k*Math.cos(a)];
  for(let i=0;i<16;i++)m.pole(frame(i*TAU/16),frame((i+1)*TAU/16),.0019,.0019,0x443c32,4);
  m.pole([0,y+.004,-.126],[k*.012,y+.004,-.12],.0018,.0018,0x433d35,5);
  m.pole([k*.065,y,-.116],[k*.095,y+.01,.008],.002,.002,0x433d35,4);
 }
 if(hat||style===5)m.material=38;
 if(hat&&style%3!==2){
  const fabric=[0x49553c,0x8e573d,0x42545b,0x435063,0x81785b][style%5];
  profile(m,[[y+.042,.104,.123,0],[y+.055,.111,.133,0],[y+.104,.101,.124,0],[y+.143,.073,.092,0],[y+.158,.01,.015,0]],fabric,sides);
  m.oval(0,y+.047,style%2?-.091:-.008,style%2?.103:.146,.009,style%2?.099:.154,fabric,sides);
  m.oval(0,y+.092,-.13,.027,.02,.004,0xb29b68,7);
 }else if(style===5||hat){
  profile(m,[[y+.026,.106,.127,0,.81],[y+.061,.11,.13,0],[y+.07,.105,.122,0,.77],[y+.14,.087,.10,.01],[y+.182,.044,.059,.018],[y+.195,.004,.005,.02]],older?0x394756:0x94613c,sides);
 }
 // Keep all features, eyewear and headwear in the same adult head frame.
 const data=m.data,scale=m.outfit?.slim?.845:.862;
 for(let j=first;j<data.length;j+=9){
  data[j]=pivot[0]+(data[j]-pivot[0])*scale;
  data[j+1]=pivot[1]+(data[j+1]-pivot[1])*.81;
  data[j+2]=pivot[2]+(data[j+2]-pivot[2])*scale;
  const nx=data[j+3],ny=data[j+4]*(scale/.81),nz=data[j+5],len=Math.hypot(nx,ny,nz)||1;
  data[j+3]=nx/len;data[j+4]=ny/len;data[j+5]=nz/len;
 }
 m.material=old;return skin;
}
function personJacket(m,base,coat,wide,vest=false,style=0){
 const id=m.faceId??style,slim=[1,4].includes(id%6),old=m.material;
 const build=[1.05,.95,1,.985,1.02,.975,1.07][id%7],w=wide*build*(slim?.777:.881);
 const shoulder=w*(slim?.908:.881),depth=(slim?.844:.956)*build;
 const slot=m.faceId===0?(coat===0x9e513e?0:coat===0x45647c?5:3):vest?3:style%6;
 m.outfit={slot,slim,width:w,waist:base,shoulder,build};
 const rows=[
  [-.054,.999,.166,-.002,.68],[-.049,1.027,.17,-.002,.92],[-.034,1.025,.168,-.002,1],
  [.003,1.01,.16,0,.93],[.028,.995,.157,0,1.01],[.052,.966,.145,.002,.94],
  [.108,slim?.89:.947,.13,.004],[.177,slim?.855:.953,.13,.001],
  [.241,.934,.135,-.004],[.302,.991,.144,-.006],[.35,1,.14,-.003],
  [.388,1.017,.127,.003],[.418,1.019,.113,.006],[.437,1.004,.101,.008],
  [.45,.936,.094,.007],[.467,.761,.084,.006],[.485,.514,.074,.004],[.502,.309,.056,.003]
 ];
 m.material=m.distant?6:12;
 profile(m,rows.map(([y,r,d,z,b])=>[base+y,w*r,d*(y<.075?Math.max(depth,.964):depth),z,b]),coat,m.distant?8:24);
 if(!m.distant){
  const collar=slot===0||slot===2||slot===3;
  const H=collar?.506:.502;
  profile(m,[[base+.456,.091,.083,.004,.71],[base+.474,.082,.08,.003,.93],[base+H,.067,.067,0],[base+H+.003,.058,.056,0,.92],[base+H-.004,.043,.039,0,.48]],coat,22);
 }
 if(!m.distant&&[0,2,3].includes(slot)){
  const trim=[0x653334,0,0x535b54,0x535441][slot];
  m.material=6;
  for(const k of [-1,1]){
   const seam=[[k*.016,base+.463,-.087],[k*.049,base+.502,-.049],[k*.101,base+.471,-.061],[k*.063,base+.417,-.112]];
   m.quad(...seam,trim,.91);
   m.pole(seam[2],seam[3],.0018,.0016,trim,5);
  }
 }
 m.material=old;
}
function seatedGuest(m,person,style,gesture,hat=false){
 const hip=.536,shirt=hip+.034,id=m.faceId??style,skin=complexions[id];
 const lift=Math.sin(gesture*Math.PI),lean=.049+.026*gesture;
 for(const k of [-1,1]){
  const knee=[k*.13,.46,-.36],ankle=[k*.14,.103,-.40];
  trousers(m,[k*.096,hip,.003],knee,ankle,person.pants,0,-lean);
  walkingShoe(m,ankle,k,style);
 }
 m.torsoStart=m.data.length;
 m.at(0,0,-lean);
 personJacket(m,shirt,person.coat,.215,hat,style);
 if(m.angler)fishingVest(m,shirt,style%6,false);
 m.at(0,-.009*gesture,-lean-.015,gesture*.062);
 m.headSpan=[m.data.length];
 personHead(m,shirt,style,person.hair,hat);
 m.headSpan.push(m.data.length);
 m.at(0,0,0);
 // Seat four is at the other end of the table. Use the hand facing the centre.
 const side=style===4?-1:1;
 for(const k of [-side,side]){
  const active=k===side,drink=active&&style%2===0,g=active?gesture:0;
  const elbow=[k*(.232+.039*g+.024*lift*(active?1:.18)),.817+g*(drink?.047:.018),-.243-.033*g];
  const grip=drink?cupPose(g,id,side):null;
  const wrist=drink?grip.wrist:
   [k*((active?.222:.266)-.064*g),.858+.098*g+.023*g*lift,-.478+.043*g-.033*lift];
  const shoulder=[k*m.outfit.shoulder,shirt+.401,-lean-.028];
  garmentArm(m,shoulder,elbow,wrist,person.coat,skin,false);
  if(drink){
   m.gripStart=m.data.length;
   ceramicCup(m,grip,style===0?0x376459:0x426078);
   cupHand(m,grip,skin);
  }else{
   const aim=norm([-.06*k-.31*g,.22*g,-1]);
   relaxedHand(m,wrist,k,skin,false,aim,true,g*1.14);
  }
 }
}
const diningSeats=[{x:-2.55,z:-4.87,a:0},{x:-2.55,z:-6.72,a:Math.PI},{x:2.55,z:-4.87,a:0},{x:2.55,z:-6.72,a:Math.PI}];
function drawDiners(m,t){
 if(Math.hypot(me.x-v.restaurant.x,me.z-v.restaurant.z)>36)return;
 for(let i=0;i<Math.min(diningSeats.length,outsideActivity().terrace);i++){
  const far=Math.hypot(me.x-v.restaurant.x,me.z-v.restaurant.z)>16,p=diningSeats[i],motion=4*tableGesture(t,residentFace(12+i),i,[-1,0,0,0]);
  const sample=step=>{
   const key="seat/"+far+"/"+i+"/"+step;
  if(!poseCache.has(key)){const model=new Geometry();model.faceId=residentFace(12+i);model.distant=far;seatedGuest(model,residents[[3,2,5,0][i]],i,step/4);model.data=new Float32Array(model.data);poseCache.set(key,model);}
  return poseCache.get(key);
  };
  m.between(sample(Math.floor(motion)),sample(Math.ceil(motion)),motion%1,v.restaurant.x+p.x,v.restaurant.y,v.restaurant.z+p.z,p.a);
 }
}
