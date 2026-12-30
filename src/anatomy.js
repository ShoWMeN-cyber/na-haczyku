// Smooth lofts share normals around each contour. Each section carries its own local radius.
function loft(m,rings,color,sides=12){
 const data=m.data,base=hex(color),origin=m.origin,c=Math.cos(m.angle),s=Math.sin(m.angle);
 const rotate=p=>[c*p[0]-s*p[2],p[1],s*p[0]+c*p[2]];
 const points=rings.map(r=>r.outline||Array.from({length:sides},(_,i)=>{
  const a=TAU*i/sides;
  return add(r.center,add(mul(r.u,Math.cos(a)),mul(r.v,Math.sin(a))));
 }));
 // Smooth only the palm surface. Keep the thin nail edges and the
 // contact points of individual fingertips on their original contours.
 if(rings[0].palm){
  for(let pass=0;pass<2;pass++){
   const smoothed=points.map((ring,j)=>j===0||j===points.length-1?ring:
    ring.map((p,i)=>p.map((x,k)=>x*.52+.12*(ring[(i+1)%sides][k]+ring[(i+sides-1)%sides][k]+points[j-1][i][k]+points[j+1][i][k]))));
   for(let j=1;j<points.length-1;j++)points[j]=smoothed[j];
  }
 }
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
  if((rings[j].direction??dot(normal,sub(p,rings[j].center)))<0)normal=mul(normal,-1);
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
   const a=TAU*i/sides,part=rings[j].handPart||0;
   const u=part>1?.5+.5*Math.sin(a):.5-.5*Math.cos(a);
   if(part){
    const dark=(rings[j].occlusion?.[i]??1);
    rgb[0]=10+(rgb[0]-10)*dark;
    rgb[1]*=dark;rgb[2]*=dark;
   }
   const v=rings[j].phalange??j/(rings.length-1);
   rgb[1]+=2*(1+Math.round(255*u));
   rgb[2]+=2*((part?(1+part)*512:m.digit?512:0)+Math.round(255*sat(v)));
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
  if(m.material===40){
   // Mirrored coordinates follow each woven sleeve through the reel cycle.
   const u=1-Math.abs(2*i/sides-1),t=rings[j].cuffUV??j/(rings.length-1);
   rgb[1]+=2*Math.round((6+u)*512);rgb[2]+=2*Math.round((6+t)*512);
  }
  if(m.material===24||m.material===28||m.material===38||m.material===39||m.material===41||m.material===42){
   rgb[1]+=2*Math.round((6+p[0]+p[2]*.73)*512);
   rgb[2]+=2*Math.round((6+p[1]+p[2]*.31-p[0]*.16)*512);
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
// Foreground models, in metres in the coordinate system of the held object.
const handTone=0xca9477;
function playerSleeve(m,forearm,wrist,coat,across){
 const along=t=>mixPoint(forearm,wrist,t);
 const axis=norm(sub(wrist,forearm)),u=norm(cross(axis,across)),v=cross(u,axis);
 const p=(t,a,r,d)=>add(along(t),add(mul(u,r*Math.cos(a)),mul(v,d*Math.sin(a))));
 m.material=40;
 const rings=[[0,.073,.065,.96],[.35,.067,.058,.98],[.5,.063,.053,.94],
  [.56,.065,.057,1.04],[.61,.062,.054,.98],[.68,.056,.052,.85],
  [.71,.058,.051,1],[.79,.051,.046,.95],[.81,.053,.048,.81],
  [.83,.055,.049,1],[.86,.053,.046,.97],[.878,.044,.038,.66],
  [.889,.044,.038,.79],[.903,.045,.039,.92],[.947,.044,.038,.98],
  [.975,.043,.037,.92],[.99,.044,.038,.99],[1,.043,.037,.84],
  [1.003,.036,.03,.62],[.99,.025,.02,.43]];
 const n=32;
 loft(m,rings.map(([t,r,d,shade])=>({center:along(t),cuffUV:t,shade,
  outline:Array.from({length:n},(_,i)=>{
   const a=TAU*i/n;
   const f=t<.88?.003*Math.sin(5*a+11*t)+.002*Math.cos(3*a-t*15):0;
   return p(t+(t<.88?.016*Math.cos(2*a+t*7):0),a,r+f,d+f);
  })
 })),coat,n);
 m.material=38;
 // Bound edge and two rows of stitching around the cuff.
 for(const [t,h,r,d,color] of [[.898,.017,.0456,.0396,0x30372e],[.925,.003,.0454,.0394,0x949174],[.971,.003,.0439,.0379,0x949174]]){
  curvedLimb(m,[[along(t),r,d],[along(t+h),r,d]],color,n,v);
 }
 m.material=5;
}
// Phalanges use a common profile. The dorsal surface carries the nail UV,
// while the flesh of the opposite face flattens under pressure.
function playerDigit(m,path,out,r,pressure=0,thumb=false){
 const cuts=[[-.125,.76,.80],[-.04,1.01,.92],[0,1.062,.98],[.09,1.025,1],[.22,.96,1],
 [.34,.957,1],[.387,.986,1],[.426,1.016,.972],[.455,1.003,.996],[.5,.965,1],
 [.585,.906,1],[.616,.901,.975],[.65,.90,.994],[.69,.921,1],[.716,.924,.974],[.753,.885,1],
 [.786,.877,1],[.81,.88,1],[.851,.88,1],[.89,.858,1],[.918,.827,1],[.947,.746,.999],
 [.969,.619,.985],[.987,.432,.959],[.997,.222,.92],[1,.004,.88]];
 const n=16;
 loft(m,cuts.map(([t,w,shade])=>{
  const center=path(t),axis=norm(sub(path(t+.009),path(t-.009)));
  const lateral=norm(cross(axis,out(t))),back=cross(lateral,axis);
  const joint=(thumb?0:Math.exp(-(((t-.43)/.086)**2)))+.63*Math.exp(-(((t-(thumb?.62:.714))/.062)**2));
  const pad=easeWalk((t-.68)/.17),occlusion=[];
  const outline=Array.from({length:n},(_,i)=>{
   const a=TAU*i/n,s=Math.sin(a),c=Math.cos(a);
   const roll=pad*.05*Math.sin(2*a);
   const depth=s>0?s*(.938+.082*joint-.10*pad*s*s):s*(1+.14*pad-.139*pressure*s*s);
   occlusion.push(1-.13*c**6-.17*Math.max(0,-s)**2-.075*joint*c*c);
   return add(center,add(mul(lateral,r*w*(c+roll)),mul(back,r*w*depth)));
  });
  return {center,outline,shade,occlusion,handPart:thumb?3:2,phalange:t};
 }),handTone,n);
}
// Profile along a sequence of joint centres, with finite tangents at each end.
function handCurve(points){
 return t=>{
  const u=t*(points.length-1);
  if(t<=0)return mixPoint(points[0],points[1],u);
  if(t>=1)return mixPoint(points[points.length-2],points[points.length-1],1+u-(points.length-1));
  const i=Math.floor(u),f=u-i;
  const a=points[i],b=points[i+1],prev=points[i-1]||sub(mul(a,2),b),next=points[i+2]||sub(mul(b,2),a);
  return a.map((x,j)=>lerp(x,b[j],easeWalk(f))+.5*f*(1-f)*((1-f)*(b[j]-prev[j])-f*(next[j]-x)));
 };
}
// Rotate each rigid segment around its joint. A short transition softens
// the skin fold without stretching the finger to reach the casting pose.
function rodFinger(i,radius,load,release){
 const r=[.0106,.0109,.01005,.00885][i],z=[.032,.0104,-.0108,-.0301][i];
 const lift=release*[1,.11,.016,0][i],pressure=load*(1-lift);
 const end=[3.385,3.685,3.845,3.74][i]+(.017-radius)*13+pressure*[.107,.145,.16,.17][i];
 function closed(t){
  const a=lerp(.65+i*.039,end,t)-.094*Math.sin(TAU*t);
  const web=1-easeWalk((t+.14)/.44),pad=easeWalk((t-.47)/.48);
  const joint=.0020*Math.exp(-(((t-.438)/.111)**2))+.0012*Math.exp(-(((t-.716)/.089)**2));
  const radial=radius+r*(1-.118*t)+joint+.011*web+(.0027-.0033*pressure)*pad;
  return [radial*Math.cos(a)+.002*web,-radial*Math.sin(a)-.003*web,z+[.006,.002,.001,-.003][i]*t-.0018*pressure*t*i];
 }
 const pivots=lift?[[.714,.41],[.43,.77],[.01,.28]].map(([u,a])=>[u,a,closed(u)]):[];
 return {r,curve:t=>{
  const p=closed(t);
  for(const [u,a,pivot] of pivots){
   if(t<u-.05)continue;
   const turn=a*lift*easeWalk((t-u+.05)/.10),c=Math.cos(turn),s=Math.sin(turn);
   const dx=p[0]-pivot[0],dy=p[1]-pivot[1];
   p[0]=pivot[0]+c*dx-s*dy;p[1]=pivot[1]+s*dx+c*dy;
  }
  const fan=.32*lift;
  return [p[0],p[1]*Math.cos(fan)+(p[2]-z)*Math.sin(fan),z+(p[2]-z)*Math.cos(fan)-p[1]*Math.sin(fan)];
 }};
}
function shaftGrip(m,point,radius,load,release){
 // A single contour runs from the cuff along the thenar pad to the thumb.
 // The lower half fans out behind the cork to meet the four finger roots.
 const origin=point(0,0,0);
 const direction=Math.sign(dot(cross(sub(point(1,0,0),origin),sub(point(0,1,0),origin)),sub(point(0,0,1),origin)));
 const h=radius+.0135,press=.0033*load-.003*release,slide=.0035*load-.005*release;
 const rows=[
 // x,y,z, thumb width and depth, heel x and y, opposite arc, shade, surface coordinate
 [.064,-.032,-.112,.028,.022,.064,-.032,.028,.022,.56,0],
 [.055,-.021,-.088,.030,.023,.055,-.021,.030,.023,.77,.038],
 [.048,-.015,-.074,.031,.023,.048,-.015,.031,.023,.97,.092],
 [.043,-.009,-.06,.031,.025,.044,-.01,.03,.025,1,.144],
 [.037,.001,-.048,.030,.026,.041,-.009,.028,.026,1,.191],
 [.028,.011,-.038,.026,.024,.039,-.007,.026,.028,1,.238],
 [.015,.021,-.026,.022,.021,.037,-.006,.025,.03,1,.302],
 [.007,h-.004,-.016,.019,.019,.036,-.006,.024,.03,1,.355],
 [.001,h-.001,-.006,.0168,.017,.036,-.006,.024,.03,1,.429],
 [-.004,h,.003,.0154,.0156,.036,-.006,.024,.03,1,.507],
 [-.008,h+.0003-press*.18,.011,.0149,.0144,.036,-.006,.023,.03,.994,.574],
 [-.010,h-press*.28,.015+slide*.2,.0146,.0136,.036,-.006,.023,.029,.97,.616],
 [-.012,h-.0003-press*.4,.019+slide*.36,.0143,.0136,.035,-.007,.023,.028,1,.661],
 [-.014,h-.001-press*.58,.023+slide*.51,.0137,.0132,.035,-.008,.022,.026,1,.714],
 [-.016,h-.002-press*.72,.027+slide*.68,.013,.0126,.034,-.009,.021,.025,1,.766],
 [-.018,h-.003-press*.86,.031+slide*.8,.0123,.0114,.033,-.01,.02,.023,1,.818],
 [-.0195,h-.004-press,.035+slide,.0115,.0103,.033,-.011,.019,.021,1,.878],
 [-.0205,h-.005-press,.038+slide,.0099,.0086,.033,-.012,.017,.018,1,.924],
 [-.021,h-.006-press,.040+slide,.008,.007,.033,-.012,.014,.014,.99,.95],
 [-.0215,h-.0065-press,.042+slide,.005,.0046,.032,-.012,.01,.01,.975,.978],
 [-.022,h-.007-press,.043+slide,.001,.001,.032,-.012,.005,.005,.94,1]];
 const n=36;
 loft(m,rows.map(([x,y,z,r,d,bx,by,bw,bd,shade,t])=>{
  const occlusion=[];
  const outline=Array.from({length:n},(_,i)=>{
   const a=TAU*i/n+.62,u=Math.cos(a),v=Math.sin(a);
   const inner=easeWalk((v*.85-u*.53+.36)/.72),split=easeWalk((t-.35)/.31);
   const f=lerp(inner,easeWalk((v*.85-u*.53+.075)/.15),split);
   const under=(1-f)*easeWalk((t-.15)/.19);
   const nail=easeWalk((t-.671)/.08);
   const edge=Math.sin(a-.62);
   const heel=.0045*Math.exp(-(((t-.27)/.151)**2))*f;
   const crease=.00085*Math.exp(-(((t-.47+.037*u)/.05)**2))*f;
   const fold=.0011*Math.cos(z*310+v*.78)*Math.max(0,u)*under;
   occlusion.push(1-.22*under-.12*(1-edge*edge)*nail);
   return point(lerp(bx+bw*u,x+r*u,f)+fold-heel+crease,lerp(by+bd*v,y+d*v,f)+heel*.7-crease,
    z-.009*u*(1-easeWalk(t/.21))+.004*under+.001*v*nail+.0015*u*nail);
  });
  return {center:point(lerp(bx,x,.5),lerp(by,y,.5),z),outline,shade,occlusion,palm:true,direction,handPart:3,phalange:t};
 }),handTone,n);
 for(let i=0;i<4;i++){
  const {curve,r}=rodFinger(i,radius,load,release);
  const out=t=>{
   const [dx,dy]=sub(curve(t+.008),curve(t-.008));
   return sub(point(-dy,dx,0),point(0,0,0));
  };
  playerDigit(m,t=>point(...curve(t)),out,r,load);
 }
}
// Reuse the two pressure extremes in the local frame of each handle.
// The elbow and sleeve remain independent of the rotation of the grip.
const gripPoses=new Map();
function fittedHand(m,name,build,pressure,center,u,v,w){
 let poses=gripPoses.get(name);
 if(!poses){
  poses=[0,1].map(p=>{
   const hand=new Geometry();hand.material=5;
   build(hand,p);
   return new Float32Array(hand.data);
  });
  gripPoses.set(name,poses);
 }
 const [a,b]=poses;
 for(let j=0;j<a.length;j+=9){
  const x=lerp(a[j],b[j],pressure),y=lerp(a[j+1],b[j+1],pressure),z=lerp(a[j+2],b[j+2],pressure);
  const nx=lerp(a[j+3],b[j+3],pressure),ny=lerp(a[j+4],b[j+4],pressure),nz=lerp(a[j+5],b[j+5],pressure);
  m.data.push(center[0]+x*u[0]+y*v[0]+z*w[0],center[1]+x*u[1]+y*v[1]+z*w[1],center[2]+x*u[2]+y*v[2]+z*w[2],
   nx*u[0]+ny*v[0]+nz*w[0],nx*u[1]+ny*v[1]+nz*w[1],nx*u[2]+ny*v[2]+nz*w[2],a[j+6],a[j+7],a[j+8]);
 }
}
// The knob turns freely on an axle along X. Wrist rotation, pressure and
// the small independent movements of the fingers all follow that axis.
function reelHand(m,center,coat,theta,effort=0,reach=1){
 const old=m.material,away=1-reach;
 const roll=.12*Math.sin(theta)+.392+.031*effort,c=Math.cos(roll),s=Math.sin(roll);
 const point=(x,y,z)=>add(center,[x-.15*away,c*y-s*z-.24*away*away,s*y+c*z+.105*away]);
 const up=[0,c,s],depth=[0,-s,c];
 const wrist=point(-.083,.004,.119);
 playerSleeve(m,[-.32,-.451,-.25],wrist,coat,[0,1,0]);
 if(reach<1)knobGrip(m,point,up,depth,theta,effort,away);
 else fittedHand(m,"knob",(mesh,p)=>knobGrip(mesh,(x,y,z)=>[x,y,z],[0,1,0],[0,0,1],0,p,0),
  effort*(.93+.07*Math.cos(theta)),center,[1,0,0],up,depth);
 m.material=old;
}
function knobGrip(m,point,up,depth,theta,effort,away){
 const rows=[[-.096,-.003,.139,.028,.021,.62],[-.083,.004,.119,.031,.023,.8],
 [-.07,.008,.106,.032,.024,.98],[-.059,.011,.097,.034,.024,1],
 [-.046,.012,.087,.036,.023,1],[-.035,.014,.075,.039,.023,1],
 [-.026,.016,.063,.042,.022,1],[-.018,.018,.052,.043,.021,1],
 [-.013,.019,.042,.044,.019,1],[-.010,.019,.034,.044,.016,1],
 [-.008,.018,.028,.043,.014,1],[-.007,.016,.025,.042,.011,.996],
 [-.006,.014,.024,.041,.009,.99],[-.006,.012,.024,.04,.007,.974],
 [-.006,.01,.024,.04,.005,.96],[-.006,.009,.024,.039,.003,.94],
 [-.006,.008,.024,.038,.001,.88]];
 const n=44;
 loft(m,rows.map(([x,y,z,w,d,shade],k)=>{
  const t=k/(rows.length-1),f=easeWalk(t/.57),tilt=.56*(1-f)+.063;
  const occlusion=[];
  const outline=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,u=Math.cos(a),v=Math.sin(a);
   const bone=Math.cos(13.45*u-2.54+.19*Math.sin(t*5));
   const ridge=(.0006+.00165*f)*bone*Math.max(0,v)*Math.sin(t*2.7);
   const arch=.004*f*u*u,fold=easeWalk((t-.495)/.48);
   const thenar=.003*f*Math.max(0,u)*Math.max(0,-v);
   const taper=.0065*Math.max(0,u)**3*easeWalk((t-.35)/.31);
   const knuckle=Math.max(0,v)*Math.exp(-(((t-.52)/.196)**2));
   occlusion.push(1-.122*(1-v)*fold-.06*f*(1-bone)*Math.max(0,v));
   return point(x+w*u*Math.cos(tilt)-.19*d*v*Math.sin(tilt)+thenar-taper,
    y+d*v*(1-.98*fold)+.005*u*f-arch+ridge+thenar+.0014*bone*knuckle,
    z+w*u*Math.sin(tilt)+d*v*(.1+.52*fold)+.003*bone*fold-.001*u*u*f);
  });
  return {center:point(x,y,z),outline,shade,handPart:1,occlusion,palm:true,direction:-1};
 }),handTone,n);
 for(let i=0;i<4;i++){
  const r=[.0106,.0108,.00995,.00866][i],x=[.024,.0025,-.018,-.0368][i];
  const squeeze=effort*(.79+.21*Math.cos(theta+.67*i));
  const reachAngle=[2.92,3.23,3.08,2.77][i]+squeeze*(.135+.051*i)-away*(.88+.08*i);
  const arc=t=>-.628+.047*i+(reachAngle+.23)*t-.024*Math.sin(TAU*t);
  const path=t=>{
   const a=arc(t),web=1-easeWalk((t+.12)/.5);
   const joint=.0026*Math.exp(-(((t-.43)/.125)**2))+.0015*Math.exp(-(((t-.72)/.081)**2));
   const radial=[.026,.031,.029,.022][i]+joint-.0016*squeeze+(1-squeeze)*t*.003+.012*away*t;
   return point(x-.006*web+(.002-.001*i)*t,
    -radial*Math.sin(a)-.0018*i+.006*web,
    radial*Math.cos(a)+.011*web+.0005*i+.004*t);
  };
  const out=t=>add(mul(up,-Math.sin(arc(t))),mul(depth,Math.cos(arc(t))));
  playerDigit(m,path,out,r,squeeze);
 }
 const press=.003*effort-.012*away;
 const thumb=handCurve([[-.028,.018,.062],[-.009,.025,.052],[.005,.031,.039],
  [.015,.034,.028],[.022,.031,.017],[.025,.028-press,.006],[.027,.023-press,-.005],[.026,.018-press,-.015]].map(a=>point(...a)));
 playerDigit(m,thumb,()=>add(up,[.38,0,0]),.0143,effort,true);
}
function fishingHand(m,center,forward,handSide,up,coat,reeling=false,bikeSide=0,load=0,releaseIndex=0){
 const old=m.material;
 // Orthogonalise the frame also for the slant of the net and steering wheel.
 forward=norm(forward);
 handSide=norm(sub(handSide,mul(forward,dot(handSide,forward))));
 const vertical=norm(cross(handSide,forward));
 up=mul(vertical,dot(vertical,up)<0?-1:1);
 const point=(x,y,z)=>add(center,add(mul(handSide,x),add(mul(up,y),mul(forward,z))));
 const bike=!!bikeSide,car=bike&&Math.abs(forward[1])>.5;
 const radius=car?.014:bike?.025:reeling?.020:.017;
 const wrist=bike?point(.017,.103,-.026):point(.055,-.021,-.088);
 const forearm=bike?add(center,[bikeSide*.11,-.19,.31]):reeling?[-.315,-.46,-.245]:add(wrist,[.101,-.148,.244]);
 playerSleeve(m,forearm,wrist,coat,bike?forward:handSide);
 if(!bike){
  if(releaseIndex||reeling)shaftGrip(m,point,radius,load,reeling?0:releaseIndex);
  else fittedHand(m,"shaft",(mesh,p)=>shaftGrip(mesh,(x,y,z)=>[x,y,-z],radius,p,0),load,
   center,handSide,up,mul(forward,-1));
  m.material=old;return;
 }
 const rows=
  [[.015,.123,-.034,.024,.03,.64],[.017,.103,-.026,.024,.031,.84],
   [.023,.084,-.021,.025,.034,.96],[.031,.067,-.014,.024,.038,1],
   [.039,.048,-.008,.022,.042,1],[.043,.031,-.003,.021,.045,1],
   [.044,.014,0,.019,.045,.99],[.043,.001,0,.018,.043,.98],
   [.04,-.011,0,.016,.042,.98],[.036,-.02,0,.012,.039,.93],
   [.031,-.025,0,.005,.034,.84],[.03,-.026,0,.001,.026,.76]];
 const n=28;
 loft(m,rows.map(([x,y,z,r,d,shade],i)=>{
  const t=i/(rows.length-1),center=point(x,y,z);
  const outline=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,u=Math.cos(a),v=Math.sin(a);
   const along=d*v;
   const ridge=.0011*Math.sin(Math.PI*t)*Math.max(0,u)*Math.cos(305*along+.84*v);
   return point(x+r*u+ridge,y,z+d*v);
  });
  return {center,outline,shade,palm:true,handPart:1};
 }),handTone,n);
 for(let i=0;i<4;i++){
  const z=[.033,.0115,-.0095,-.0285][i],r=[.01035,.01072,.00984,.00873][i];
  const end=[4.07,4.23,4.04,3.82][i]+(.022-radius)*12;
  const angle=t=>lerp(.751+i*.037,end,t);
  const curve=t=>{
   const a=angle(t),web=1-easeWalk((t+.18)/.44);
   const joint=Math.exp(-(((t-.43)/.1)**2))+.58*Math.exp(-(((t-.729)/.07)**2));
   const radial=radius+r*(1-.14*t)+.0028*joint+.011*web;
   const spread=[.006,.002,.0008,-.003][i]*t;
   return point(radial*Math.cos(a)+.002*web,-radial*Math.sin(a)-.005*web,
    z+spread+.0015*Math.sin(t*3.4+i*.47));
  };
  const out=t=>add(mul(handSide,Math.cos(angle(t))),mul(up,-Math.sin(angle(t))));
  playerDigit(m,curve,out,r);
 }
 const q=radius-.025;
 const thumb=handCurve([[.032,.06,.008],[.029,.056,.019],[.024,.048,.03],
  [.016,.041+q*.5,.037],[.005,.037+q,.041],[-.008,.035+q,.043],
  [-.019,.03+q,.044],[-.027,.02+q,.045],[-.03,.01+q,.044]].map(a=>point(...a)));
 playerDigit(m,thumb,()=>norm(sub(up,mul(handSide,.53))),.0144,.66,true);
 m.material=old;
}
