// Smooth lofts share normals around each contour. Each section carries its own local radius.
function loft(m,rings,color,sides=12){
 const data=m.data,base=hex(color),origin=m.origin,c=Math.cos(m.angle),s=Math.sin(m.angle);
 const rotate=p=>[c*p[0]-s*p[2],p[1],s*p[0]+c*p[2]];
 const points=rings.map(r=>r.outline||Array.from({length:sides},(_,i)=>{
  const a=TAU*i/sides;
  return add(r.center,add(mul(r.u,Math.cos(a)),mul(r.v,Math.sin(a))));
 }));
 // Shallow folds gather at the waistband, elbow and cuff.
 if(m.material===12&&!m.distant)points.forEach((row,j)=>{
  const t=j/(points.length-1);
  row.forEach((p,i)=>{
   const a=TAU*i/sides;
   const crease=(m.isSleeve?.039:.024)*Math.sin(31*t+Math.sin(a*2.1)*1.6)*Math.sin(t*Math.PI);
   for(let k=0;k<3;k++)p[k]+=crease*(p[k]-rings[j].center[k]);
  });
 });
 const vertices=points.map((ring,j)=>ring.map((p,i)=>{
  const around=sub(ring[(i+1)%sides],ring[(i+sides-1)%sides]);
  const along=sub(points[Math.min(j+1,rings.length-1)][i],points[Math.max(0,j-1)][i]);
  let normal=norm(cross(around,along));
  if(dot(normal,sub(p,rings[j].center))<0)normal=mul(normal,-1);
  const rgb=mul(base,rings[j].shade??1);rgb[0]+=2*m.material;
  if(m.digit){
   const edge=Math.abs(Math.cos(TAU*i/sides));
   const shade=1-.214*edge**4;
   const flush=(rings[j].joint||0)*.061;
   rgb[1]*=1-flush;rgb[2]*=1-flush*.84;
   rgb[0]=10+(rgb[0]-10)*shade;rgb[1]*=shade;rgb[2]*=shade;
  }
  // Store local skin coordinates alongside the tint. Mesh space keeps
  // pores and joint creases attached to the skin during animation.
  if(m.material===5&&!m.distant){
   const u=.5-.5*Math.cos(TAU*i/sides);
   const v=rings[j].phalange??j/(rings.length-1);
   rgb[1]+=2*(1+Math.round(255*u));
   rgb[2]+=2*((m.digit?512:0)+Math.round(255*sat(v)));
  }
  if(m.cupWall){
   const a=TAU*i/sides;
   const occlusion=easeWalk((Math.cos(a)*m.cupWall-.48)/.54);
   const h=Math.abs(j/(rings.length-1)-.55);
   const shadow=1-.315*occlusion*(1-easeWalk((h-.24)/.28));
   rgb[0]=36+(rgb[0]-36)*shadow;rgb[1]*=shadow;rgb[2]*=shadow;
  }
  if(m.pantLeg&&j>2){
   const angle=TAU*i/sides;
   const crease=1-.18*Math.max(0,-Math.sin(angle))-.09*Math.pow(Math.sin(angle),8);
   rgb[0]=34+(rgb[0]-34)*crease;rgb[1]*=crease;rgb[2]*=crease;
  }
  if(m.material===13){
   const strand=1-Math.abs(2*i/sides-1);
   const [start,span,extent]=m.hairSection||[.033,.934,1];
   rgb[0]=26+.5+(m.hairTone+start+span*strand)*.125;
   rgb[1]=.006+.238*extent*j/(rings.length-1);
   rgb[2]=rings[j].shade??1;
  }
  if(m.material===12){
   const {slot,waist,width}=m.outfit;
   const sleeve=m.isSleeve||p[2]>.045;
   const u=sleeve?.147+.116*Math.cos(TAU*i/sides):sat(.5+p[0]/(2.07*width),.027,.973);
   const v=m.isSleeve?.16+.706*j/(rings.length-1):sat((waist+.492-p[1])/.55,.024,.978);
   rgb[0]=24+(slot%3+u)/3;rgb[1]=(Math.floor(slot/3)+v)/2;
   rgb[2]=(rings[j].shade??1)*1.12*(sleeve?.95:1);
  }
  if(m.material===9){
   rgb[0]=18+.49+(p[0]+p[2]*.38)*1.01;
   rgb[1]=p[1]*1.18;
  }
  return [...add(rotate(p),origin),...rotate(normal),...rgb];
 }));
 for(let j=1;j<vertices.length;j++){
  const a=vertices[j-1],b=vertices[j];
  for(let i=0;i<sides;i++){
   const k=(i+1)%sides;
   data.push(...a[i],...a[k],...b[i],...b[i],...a[k],...b[k]);
  }
 }
}
function profile(m,rows,color,sides=14){
 loft(m,rows.map(([y,w,d,z=0,shade=1,x=0])=>({center:[x,y,z],u:[w,0,0],v:[0,0,d],shade})),color,sides);
}
function curvedLimb(m,rows,color,sides=10,axis=[0,0,1]){
 let normal=axis;
 const rings=rows.map(([center,width,depth=width,shade=1],i)=>{
  const line=norm(sub(rows[Math.min(rows.length-1,i+1)][0],rows[Math.max(i-1,0)][0]));
  if(Math.abs(dot(normal,line))>.98)normal=Math.abs(line[1])<.9?[0,1,0]:[1,0,0];
  const across=norm(cross(line,normal));normal=norm(cross(across,line));
  return {center,u:mul(across,width),v:mul(normal,depth),shade};
 });
 loft(m,rings,color,sides);
}
const mixPoint=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function garmentArm(m,shoulder,elbow,wrist,color,skin,short=false){
 const old=m.material;
 const sleeve=m.outfit&&!m.distant;
 const mid=t=>mixPoint(shoulder,elbow,t),lower=t=>mixPoint(elbow,wrist,t);
 const radius=(m.outfit?.slim?.844:.962)*(m.outfit?.build||1);
 if(sleeve){m.material=12;m.isSleeve=true;}else m.material=6;
 const inset=-Math.sign(shoulder[0]);
 const upper=[[add(shoulder,[inset*.034,.053,0]),.038,.023,.97],[add(shoulder,[inset*.012,.042,0]),.061,.045],[shoulder,.081,.075],[mid(.16),.078,.072],[mid(.33),.071,.064],[mid(.50),.067,.06],[mid(.59),.065,.059]];
 if(short)upper.push([mid(.68),.061],[mid(.715),.065,.065,.82],[mid(.726),.055]);
 else upper.push([mid(.71),.061,.056],[mid(.81),.062,.056,.97],[mid(.88),.059,.054,.9],[mid(.957),.061,.056],[elbow,.059,.054,.98],
  [lower(.08),.062,.056],[lower(.146),.058,.053,.91],[lower(.24),.060,.056],[lower(.46),.055,.052],
  [lower(.69),.05,.046,.95],[lower(.75),.052,.048],[lower(.811),.049,.045,.93],[lower(.84),.041,.039,.71],[lower(.865),.044,.042,.96],[wrist,.041,.039,.88],[lower(1.007),.026,.025,.5]);
 const sampled=m.distant?upper.filter((_,i)=>i%3===0||i===upper.length-1):upper;
 curvedLimb(m,sampled.map(([p,r,d=r,g])=>[p,r*radius,d*radius,g]),color,m.distant?6:14,[1,0,0]);
 m.isSleeve=false;
 if(short){
  m.material=5;
  curvedLimb(m,[[mid(.65),.051],[elbow,.047],[lower(.22),.05],[lower(.64),.038],[wrist,.031]],skin,m.distant?6:12,[1,0,0]);
 }
 m.material=old;
}
// Both halves of the waist share the same centre seam. Below the crotch
// the D-shaped sections turn into full rings around the thigh and shin.
function trousers(m,hip,knee,ankle,color,shift=0,lean=hip[2]){
 const k=Math.sign(hip[0]),y=hip[1],z=hip[2],n=m.distant?6:12;
 const trim=[1,4].includes((m.faceId??0)%6)?.914:1;
 const width=Math.abs(hip[0])+.082*trim;
 const section=(dy,w,d,cx,cz,shade)=>{
  const outline=Array.from({length:n},(_,i)=>{
   const a=TAU*i/n;
   return [i>=n/2?cx:cx+k*w*Math.sin(a),y+dy,cz-d*Math.cos(a)];
  });
  return {center:[cx+k*w*.44,y+dy,cz],outline,shade};
 };
 const rings=[section(.096,width*.76,.106,shift,lean,.69),section(.025,width*.94,.121,shift*.7,lerp(lean,z,.35),.86),section(-.023,width,.127,shift*.38,z,.96)];
 const right=[k,0,0],front=t=>norm(cross([1,0,0],t));
 function band(center,dir,rx,rz,shade=1){
  const u=mul(front(dir),rz),v=mul(right,rx);
  rings.push({center,u:mul(u,trim),v:mul(v,trim),shade});
 }
 const thigh=norm(sub(knee,hip)),shin=norm(sub(ankle,knee));
 const hinge=norm(add(thigh,shin));
 const start=add(hip,[-k*.007,-.049,.003]);
 const thighAt=t=>mixPoint(start,knee,t),calfAt=t=>mixPoint(knee,ankle,t);
 band(thighAt(.127),norm(add(thigh,[0,-.8,0])),.091,.107,.78);
 band(thighAt(.23),thigh,.091,.109,.91);
 band(thighAt(.41),thigh,.086,.102,1);
 if(!m.distant)band(thighAt(.63),thigh,.078,.088,1.04);
 band(thighAt(.82),thigh,.07,.079,.97);
 if(!m.distant)band(thighAt(.91),hinge,.07,.078,1.04);
 band(knee,hinge,.068,.075,1);
 if(!m.distant){
  band(calfAt(.06),shin,.065,.07,.87);
  band(calfAt(.105),shin,.067,.073,.97);
  band(calfAt(.154),shin,.064,.068,.91);
 }
 band(add(calfAt(.31),[0,0,.009]),shin,.067,.076,1);
 band(add(calfAt(.54),[0,0,.006]),shin,.061,.066,.96);
 band(calfAt(.75),shin,.055,.057,.96);
 if(!m.distant){
  band(calfAt(.84),shin,.056,.06,1.01);
  band(calfAt(.89),shin,.053,.055,.83);
  band(calfAt(.943),shin,.059,.068,1);
 }
 band(ankle,shin,.058,.068,.83);
 const old=m.material;m.material=17;
 m.pantLeg=true;loft(m,rings,color,n);m.pantLeg=false;m.material=old;
}
// Rounded heel, broad toe box and sloping instep. Roll around the ankle during the swing.
function walkingShoe(m,ankle,k,style,roll=0,toeOut=.101){
 const old=m.material,side=k*toeOut,cs=Math.cos(side),sn=Math.sin(side);
 const sin=Math.sin(roll),cos=Math.cos(roll),n=m.distant?8:16;
 const point=(x,h,z)=>{
  const y=h-.104,along=z*cos-y*sin;
  return add(ankle,[x*cs-along*sn,y*cos+z*sin,x*sn+along*cs]);
 };
 const shape=(rows,color)=>{
  const rings=rows.map(([h,w,d,z,shade])=>{
   const outline=Array.from({length:n},(_,i)=>{
    const a=TAU*i/n,v=Math.sin(a),u=Math.cos(a);
    return point(w*Math.sign(u)*Math.pow(Math.abs(u),.77)*(1-.109*v),h+.009*Math.max(0,-v)**4,z+d*Math.sign(v)*Math.pow(Math.abs(v),.83));
   });
   return {center:point(0,h,z),outline,shade};
  });
  loft(m,rings,color,n);
 };
 m.material=17;
 const upper=[0x674736,0x443832,0x555754,0x423e32,0x725441,0x483e30][style%6];
 shape([[.001,.055,.134,-.063,.63],[.009,.061,.14,-.063,.88],[.027,.062,.141,-.063,1.05],[.031,.06,.139,-.063,.79]],style===2||style===4?0xbcb8a4:0x39362f);
 shape([[.03,.06,.139,-.063,.77],[.05,.059,.136,-.063],[.066,.057,.12,-.052],[.08,.054,.089,-.025],[.106,.051,.07,-.009],[.136,.048,.057,.002,.82],[.14,.037,.046,.003,.55]],upper);
 if(!m.distant)for(let i=0;i<4;i++){
  const h=.079+i*.009,z=-.132+.016*i;
  const middle=point(0,h+.003,z+.004);
  for(const side of [-1,1])m.pole(point(side*.03,h-.006,z+.004*side),middle,.002,.002,0xb19d78,4);
 }
 m.material=old;
}
// Local wrist frame: length along the palm, width across the four knuckles.
function relaxedHand(m,position,k,skin,gripping=false,direction=[0,-1,0],flat=false,roll=0){
 const old=m.material;m.material=5;
 const f=norm(direction);
 const lateral=flat?norm(cross([0,-k,0],f)):norm(cross([k,0,0],f));
 const palm=flat?mul(cross(f,lateral),k):mul(norm(cross(f,lateral)),-1);
 const across=add(mul(lateral,Math.cos(roll)),mul(palm,-Math.sin(roll)));
 const inside=add(mul(palm,Math.cos(roll)),mul(lateral,Math.sin(roll)));
 const point=(d,x,y)=>add(position,add(mul(f,d),add(mul(across,x),mul(inside,y))));
 const tube=(rows,tint=skin,n=10)=>curvedLimb(m,rows.map(([d,x,y,r,w=r,shade])=>[point(d,x,y),r,w,shade]),tint,n,across);
 if(m.distant){m.oval(...point(.052,0,.005),.033,.048,.036,skin,6);m.material=old;return;}
 const slim=m.outfit?.slim,scale=slim?.936:1;
 const palmRows=[[-.026,0,0,.025,.031,.72],[0,0,0,.022,.03,.91],[.023,-.001,.002,.021,.034,.99],
  [.045,-.002,.002,.021,.039,1],[.06,-.001,.001,.018,.041,1],[.072,0,.001,.015,.04,.983],
  [.081,0,.004,.012,.038,.945],[.087,-.001,.006,.007,.034,.878],[.089,-.002,.007,.001,.027,.805]];
 // Subtle tendons run from the wrist toward the knuckles on the back of the hand.
 const bands=palmRows.map(([d,x,y,r,w,shade])=>{
  const outline=Array.from({length:24},(_,j)=>{
   const a=TAU*j/24,u=w*Math.cos(a),v=Math.sin(a);
   const ridge=.0015*Math.sin(Math.PI*sat(d/.091))*(.5-.5*Math.cos(u*327));
   return point(d,(x+u)*scale,y+v*(r*scale+ridge*(v<0?1:0)));
  });
  return {center:point(d,x,y),outline,shade};
 });
 loft(m,bands,skin,24);
 for(let i=0;i<4;i++){
  const x=[-.0285,-.00945,.0096,.0273][i]*scale,length=[.074,.082,.075,.059][i]*scale,r=[.0093,.00958,.009,.00785][i]*scale,h=[.077,.079,.075,.068][i];
  if(gripping){
   // Share the resting-hand topology so a grip can interpolate through a gesture.
   const curve=t=>{
    const a=2.91*t-.12;
    return point(h+.029*Math.sin(a)+.019*t,x,.005+.031*(1-Math.cos(a)));
   };
   const out=t=>add(mul(f,Math.sin(2.91*t-.12)),mul(inside,-Math.cos(2.91*t-.12)));
   fingerMesh(m,skin,curve,across,out,r);
   continue;
  }
  const sway=flat?.193+.09*roll:.083;
  const curve=flat?.026+(1-scale)*.006+roll*(i-1.34)*.008:.032+i*.003;
  const finger=t=>{
   const bend=.4*t+.45*Math.max(0,t-.405)+.15*Math.max(0,t-.723);
   const y=.004+curve*bend/.714-.006*Math.sin(Math.PI*t);
   const spread=x*(1+sway*t)+Math.sin(i*2.88+.77)*.0019*t;
   const extent=length*t-(flat?.004:.013)*t*t;
   return point(h+extent,spread,y);
  };
  fingerMesh(m,skin,finger,across,()=>mul(inside,-1),r);
 }
 const tip=gripping?.056:.026;
 tube([[.009,-.017,.002,.014,.016,.93],[.023,-.027,.007,.016,.018],
  [.039,-.036,.013,.016,.017],[.053,-.044,.018,.013,.014,.96],
  [.066,-.05,tip*.85,.012,.012],[.074,-.052,tip,.011,.011,.933],
  [.085,-.052,tip,.01,.011],[.094,-.051,tip,.009,.01],[.099,-.05,tip,.006,.008],
  [.101,-.05,tip,.003,.005],[.102,-.05,tip,.0001,.0001]]);
 const outward=norm(add(mul(across,-1),mul(inside,-.42)));
 nailBed(m,add(point(.08,-.052,tip),mul(outward,.0103)),add(point(.096,-.051,tip),mul(outward,.0085)),outward,.0062,0xdba291);
 m.material=old;
}
// A lighter grip for residents seen from outside. Lay the four fingers
// along the actual shaft, leaving the wrist free to follow the elbow.
function residentGrip(m,center,axis,knuckles,wrist,skin,radius){
 const old=m.material;
 m.material=5;
 axis=norm(axis);
 const side=norm(sub(knuckles,mul(axis,dot(axis,knuckles))));
 const forward=norm(cross(side,axis));
 const orient=dot(forward,sub(wrist,center))>0?-1:1;
 const local=(u,h,d)=>add(center,add(mul(axis,u),add(mul(side,h),mul(forward,d*orient))));
 const w=local(0,radius+.016,-.016);
 curvedLimb(m,[[mixPoint(wrist,w,-.26),.023,.028,.75],[wrist,.021,.029,.89],
  [mixPoint(wrist,w,.62),.021,.038],[w,.018,.042],[local(0,radius+.013,.007),.014,.04],
  [local(0,radius+.01,.015),.009,.034],[local(0,radius+.01,.02),.001,.025]],skin,m.distant?6:14,axis);
 for(let i=0;i<4;i++){
  const r=[.0096,.0099,.009,.008][i],u=(1.5-i)*.019;
  const rows=[-.11,.05,.22,.38,.55,.72,.86,.96,1].map(t=>{
   const a=t*(3.46-.1*i),d=radius+r*(1-.12*t);
   return [local(u+.002*t,d*Math.cos(a),d*Math.sin(a)),r*(t===1?.06:t>.9?.72:1-.09*t)];
  });
  curvedLimb(m,m.distant?rows.filter((_,k)=>k%2===0):rows,skin,m.distant?4:8,axis);
 }
 curvedLimb(m,[[mixPoint(wrist,w,.63),.016],[local(.026,radius,-.026),.014],
  [local(.036,.004,-radius-.012),.012],[local(.039,-.012,-radius-.008),.011],
  [local(.041,-.021,-radius+.001),.008],[local(.042,-.025,-radius+.006),.001]],skin,m.distant?5:10,axis);
 m.material=old;
}
// The hand frame is attached to the shaft, not the camera. The outer
// sleeve and wrist use the same tangent all the way through the cuff.
function playerSleeve(m,forearm,wrist,coat,across){
 const along=t=>mixPoint(forearm,wrist,t);
 m.material=6;
 const rings=[[0,.072,.062,.95],[.34,.067,.058,.97],[.48,.062,.054,.92],
  [.55,.064,.057,1.04],[.61,.062,.054,.96],[.69,.056,.053,.88],
  [.74,.058,.051,1],[.81,.051,.046,.95],[.85,.052,.045,.84],
  [.88,.047,.041,.72],[.9,.042,.037,.83],[.98,.042,.036,.89],
  [1,.041,.035,.78],[1.003,.033,.026,.55]];
 curvedLimb(m,rings.map(([t,r,s,b])=>[along(t),r,s,b]),coat,20,across);
 curvedLimb(m,[[along(.912),.043,.038],[along(.924),.043,.038]],0x30372e,18,across);
 m.material=5;
}
// Separate pinch pose for the small spinning-reel knob. The thumb and
// index finger meet across the knob and the three free fingers curl inwards.
function reelHand(m,center,coat,theta){
 const old=m.material,skin=0xc99073;
 const roll=.18*Math.sin(theta)+.19,c=Math.cos(roll),s=Math.sin(roll);
 const point=(x,y,z)=>add(center,[x,c*y-s*z,s*y+c*z]);
 const up=[0,c,s],depth=[0,-s,c];
 const wrist=point(-.119,-.017,.082);
 playerSleeve(m,[-.34,-.458,-.27],wrist,coat,[0,1,0]);
 const rows=[[-.135,-.026,.099,.022,.03,.69],[-.117,-.016,.082,.022,.031,.87],
  [-.099,-.009,.068,.023,.034,.966],[-.083,-.006,.055,.024,.038,1],
  [-.065,-.006,.044,.02,.041,1],[-.054,-.008,.036,.018,.042,.982],
  [-.042,-.01,.026,.014,.039,.965],[-.036,-.011,.023,.011,.036,.94],
  [-.026,-.012,.02,.004,.025,.78]];
 curvedLimb(m,rows.map(([x,y,z,r,d,b])=>[point(x,y,z),r,d,b]),skin,20,up);
 for(let i=0;i<4;i++){
  const h=[.0132,-.0063,-.0248,-.0412][i],r=[.0103,.0101,.0093,.0082][i];
  const arc=t=>lerp(.01,[2.95,3.24,3.56,3.66][i],t);
  const reach=[.036,.033,.026,.021][i],x0=[-.01,-.014,-.027,-.036][i];
  const path=t=>{
   const bend=Math.sin(arc(t)),web=1-easeWalk((t+.18)/.56);
   const rollIn=easeWalk((t-.35)/.48)*i*.002;
   const joint=.0035*Math.exp(-(((t-.43)/.125)**2));
   const rise=.005*easeWalk((t-.05)/.49);
   const curl=.008*Math.max(0,i-1)*Math.sin(3.14*t);
   return point(x0+reach*bend-(.033-.005*i)*web-rollIn+joint-.38*curl,
    h+.002*web-.006*bend+.0015*Math.sin(5*t+i)+rollIn+rise*(i*.31-.69)+curl*.33,
    .004+.027*Math.cos(arc(t))+.005*web+.002*Math.sin(i+4*t)+.002*i-curl);
  };
  const out=t=>add([Math.sin(arc(t)),0,0],mul(depth,Math.cos(arc(t))));
  fingerMesh(m,skin,path,up,out,r);
 }
 const thumb=[[-.098,.004,.062,.013,.018,.85],[-.085,.015,.048,.018,.021,.96],
  [-.068,.022,.035,.017,.019,1],[-.053,.028,.024,.015,.016,1],
  [-.034,.031,.016,.013,.014,1],[-.025,.032,.012,.012,.013,.93],
  [-.018,.031,.01,.012,.013,1],[-.006,.031,.005,.011,.012,1],
  [.003,.03,.001,.009,.01,.98],[.009,.028,-.002,.006,.007,.94],[.012,.026,-.003,.001,.001,.88]];
 curvedLimb(m,thumb.map(([x,y,z,r,d,b])=>[point(x,y,z),r,d,b]),skin,16,up);
 nailBed(m,point(-.016,.042,.015),point(.005,.038,.005),norm(add(up,mul(depth,.42))),.0076,0xe3aa98);
 m.material=old;
}
function fishingHand(m,center,forward,handSide,up,coat,reeling=false,bikeSide=0,load=0){
 const old=m.material,skin=0xc68f72;
 // Orthogonalise the frame also for the slant of the net and steering wheel.
 forward=norm(forward);
 handSide=norm(sub(handSide,mul(forward,dot(handSide,forward))));
 const vertical=norm(cross(handSide,forward));
 up=mul(vertical,dot(vertical,up)<0?-1:1);
 const point=(x,y,z)=>add(center,add(mul(handSide,x),add(mul(up,y),mul(forward,z))));
 const tube=(rows,axis,n=18)=>curvedLimb(m,rows.map(([x,y,z,r,w,b])=>[point(x,y,z),r,w,b]),skin,n,axis);
 const bike=!!bikeSide,car=bike&&Math.abs(forward[1])>.5;
 const radius=car?.014:bike?.025:reeling?.020:.017;
 const wrist=bike?point(.017,.103,-.026):point(.055,-.021,-.088);
 const forearm=bike?add(center,[bikeSide*.11,-.19,.31]):reeling?[-.315,-.46,-.245]:add(wrist,[.101,-.148,.244]);
 playerSleeve(m,forearm,wrist,coat,bike?forward:handSide);
 // Continuous back of hand. The section rotates into the transverse arch
 // of the knuckles instead of ending in a second overlapping sphere.
 const rows=bike?
  [[.015,.123,-.034,.024,.03,.64],[.017,.103,-.026,.024,.031,.84],
   [.023,.084,-.021,.025,.034,.96],[.031,.067,-.014,.024,.038,1],
   [.039,.048,-.008,.022,.042,1],[.043,.031,-.003,.021,.045,1],
   [.044,.014,0,.019,.045,.99],[.043,.001,0,.018,.043,.98],
   [.04,-.011,0,.016,.042,.98],[.036,-.02,0,.012,.039,.93],
   [.031,-.025,0,.005,.034,.84],[.03,-.026,0,.001,.026,.76]]:
  [[.062,-.031,-.106,.029,.022,.62],[.055,-.021,-.088,.03,.022,.83],
   [.05,-.015,-.074,.031,.023,.97],[.045,-.009,-.058,.031,.025,.99],
   [.041,-.005,-.045,.028,.03,1],[.039,-.003,-.032,.024,.033,1],
   [.038,-.002,-.018,.022,.034,1],[.038,-.002,-.002,.021,.034,1],
   [.038,-.003,.011,.021,.033,.99],[.039,-.004,.023,.02,.031,.99],
   [.039,-.006,.032,.018,.028,.99],[.038,-.008,.04,.014,.024,.99],
   [.037,-.009,.045,.01,.018,.97],[.036,-.01,.049,.004,.009,.91],[.036,-.01,.05,.001,.002,.83]];
 const n=28;
 loft(m,rows.map(([x,y,z,r,d,shade],i)=>{
  const t=i/(rows.length-1),center=point(x,y,z);
  const outline=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,u=Math.cos(a),v=Math.sin(a);
   const along=bike?d*v:z;
   const ridge=.0011*Math.sin(Math.PI*t)*Math.max(0,u)*Math.cos(305*along+.84*v);
   if(bike)return point(x+r*u+ridge,y,z+d*v);
   // Rotate the broad axis smoothly into the thenar eminence.
   const transverse=.55*easeWalk((z+.09)/.085);
   const pad=Math.max(0,v)*Math.exp(-(((z+.023)/.038)**2));
   const flex=.0012*Math.cos(3*a+z*28)*pad;
   return point(x+r*u+ridge-transverse*d*v-.010*pad,
      y+d*v+.009*pad+.008*u*transverse+flex,
      z-.009*u*(1-easeWalk(t/.46))+.003*v*t);
  });
  return {center,outline,shade};
 }),skin,n);
 for(let i=0;i<4;i++){
  const z=[.033,.0115,-.0095,-.0285][i],r=[.01035,.01072,.00984,.00873][i];
  const end=[4.07,4.23,4.04,3.82][i]+(.022-radius)*12+load*.114;
  const angle=t=>lerp(.751+i*.037,end,t);
  const curve=t=>{
   const a=angle(t),web=1-easeWalk((t+.18)/.44);
   const joint=Math.exp(-(((t-.43)/.1)**2))+.58*Math.exp(-(((t-.729)/.07)**2));
   const radial=radius+r*(.987-.14*t)+.0028*joint+.011*web;
   const spread=[.006,.002,.0008,-.003][i]*t;
   return point(radial*Math.cos(a)+.002*web,-radial*Math.sin(a)-.005*web,
    z+spread+.0015*Math.sin(t*3.4+i*.47));
  };
  const out=t=>add(mul(handSide,Math.cos(angle(t))),mul(up,-Math.sin(angle(t))));
  fingerMesh(m,skin,curve,forward,out,r);
 }
 const h=radius+.0135,press=.002*load;
 if(bike){
  const q=radius-.025;
  tube([[.027,.058,.004,.008,.013,.92],[.026,.053,.015,.015,.018,.98],
   [.024,.048,.024,.016,.017,1],[.02,.042,.031,.014,.016,1],
   [.011,.038+q,.036,.013,.015,1],[.001,.036+q,.04,.012,.014,.92],
   [-.009,.034+q,.043,.012,.013,1],[-.019,.03+q,.044,.011,.012,1],
   [-.025,.025+q,.044,.009,.01,.99],[-.03,.019+q,.044,.005,.008,.97],[-.031,.016+q,.044,.001,.001,.9]],forward);
  nailBed(m,point(-.01,.046+q,.044),point(-.027,.034+q,.044),norm(sub(up,mul(handSide,.53))),.007,0xd8a08d);
  m.material=old;return;
 }
 tube([[.024,.012,-.041,.006,.006,.96],[.018,.019,-.029,.01,.012,.99],
  [.014,.026,-.018,.012,.014,1],[.008,h-.001,-.009,.013,.015,1],
  [.003,h+.002,.001,.013,.014,1],[-.003,h+.002,.012,.012,.013,.94],
  [-.007,h+.001,.019,.012,.013,1],[-.013,h-.001-press,.031,.011,.012,1],
  [-.016,h-.003-press,.039,.01,.01,.99],[-.017,h-.005-press,.045,.007,.007,.98],
  [-.018,h-.006-press,.048,.002,.002,.88]],up);
 const nailNormal=norm(add(up,mul(handSide,-.38)));
 nailBed(m,add(point(-.007,h+.001,.019),mul(nailNormal,.0126)),
  add(point(-.016,h-.003-press,.041),mul(nailNormal,.0096)),nailNormal,.0072,0xe1aa98);
 m.material=old;
}
