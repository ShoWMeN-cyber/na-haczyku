// The cup and hand share a local frame, from the first contact to the sip.
function cupPose(g,id,side=1){
 const arc=Math.sin(Math.PI*g),angle=.405*easeWalk((g-.63)/.37);
 const c=Math.cos(angle),s=Math.sin(angle);
 const lift=.881+(.224+.004*(id%5-1))*g+.058*arc;
 const center=[side*(.177-.174*g+.017*arc),lift,-.574+.326*g-.061*arc];
 const up=[0,c,s],depth=[0,-s,c];
 const point=(x,y,z)=>[center[0]+side*x,center[1]+c*y-s*z,center[2]+s*y+c*z];
 return {point,center,up,depth,side,pressure:.57+.43*easeWalk(g/.24),wrist:point(.093,-.005,.079)};
}
function ceramicCup(m,pose,glaze){
 const {point,depth}=pose,old=m.material,n=m.distant?10:32;
 const shell=(rows,tint)=>{
  const bands=rows.map(([h,r,shade])=>({center:point(0,h,0),u:[r,0,0],v:mul(depth,r),shade}));
  loft(m,bands,tint,n);
 };
 m.material=18;
 m.cupWall=pose.side;
 shell([[-.059,.001,.55],[-.059,.03,.69],[-.058,.034,.79],[-.055,.035,.87],
  [-.052,.038,.9],[-.046,.039,.94],[-.035,.04,.96],[-.016,.041,.99],[.011,.042,1],[.026,.043,1],[.045,.0435,1]],glaze);
 m.cupWall=0;
 shell([[.043,.04365],[.046,.0437],[.05,.044],[.052,.0435],[.053,.042],[.052,.04],[.049,.039],[.025,.038,.61],[.012,.037,.5]],0xe9dfc3);
 // A level meniscus stays just below the lowered lip.
 const level=.044-.029*pose.up[2];
 loft(m,[.039,.035,.00001].map(r=>({
  center:point(0,level,0),u:[r,0,0],v:[0,0,r/pose.up[1]],shade:r>.038?.79:1
 })),0x351e13,n);
 shell([[-.046,.0392],[-.043,.0395]],0xc5a475);
 const loop=Array.from({length:m.distant?7:17},(_,j)=>{
  const a=Math.PI*j/(m.distant?6:16);
  return [point(.038+.043*Math.sin(a),.001+.041*Math.cos(a),0),.0068+.0016*Math.cos(a)**6,.0077,.79+.19*Math.cos(a)**4];
 });
 curvedLimb(m,loop,glaze,m.distant?5:10,depth);
 m.material=old;
}
// The nail follows the last phalanx. Recess the cuticle and round the free edge.
function nailBed(m,base,end,outward,width,tone){
 const along=norm(sub(end,base)),side=norm(cross(along,outward));
 const rows=[[0,.29,-.00075],[.17,.86,.0001],[.50,1,.00052],[.88,.9,.00025],[1,.52,-.0003]];
 loft(m,rows.map(([t,r,h])=>({
  center:add(mixPoint(base,end,t),mul(outward,h)),u:mul(side,width*r),v:mul(outward,.00077),
  shade:t===0?.85:t>.85?1.06:.98
 })),tone,8);
}
// Fingertips are flatter on the nail side and fuller on the pad side.
// The nail follows the same curved surface as the finger all the way to its tip.
function fingerMesh(m,skin,center,across,normal,r){
 const n=12,rows=[
  [-.186,.94,.91],[-.086,1.08,.97],[0,1.08,1.01],[.101,1.03,1.0],[.264,.947,1.0],
  [.354,.953,.972],[.395,.993,.974],[.428,.992,.885],[.449,1.0,.965],[.472,.99,.915],
  [.51,.954,.99],[.61,.87,1],[.671,.872,.978],[.702,.887,.932],[.726,.893,.967],
  [.75,.88,.929],[.776,.862,.979],[.84,.858,.99],[.91,.825,.99],[.957,.72,.984],
  [.991,.473,.953],[1.008,.245,.922],[1.013,.018,.88]
 ];
 const frame=t=>{
  const axis=norm(sub(center(t+.008),center(t-.008)));
  const lateral=norm(sub(across,mul(axis,dot(across,axis))));
  let back=norm(cross(lateral,axis));
  if(dot(back,normal(t))<0)back=mul(back,-1);
  return {p:center(t),lateral,back};
 };
 const rings=rows.map(([t,q,shade])=>{
  const {p,lateral,back}=frame(t);
  const joint=Math.exp(-(((t-.43)/.105)**2))+.7*Math.exp(-(((t-.73)/.049)**2));
  const pad=easeWalk((t-.72)/.18);
  const outline=Array.from({length:n},(_,j)=>{
   const a=j*TAU/n,s=Math.sin(a),c=Math.cos(a);
   const d=s>=0?s*(.906+.106*joint+.051*Math.exp(-(((t-.05)/.12)**2))-.074*s*s*pad):s*(.954+.182*pad);
   return add(p,add(mul(lateral,r*q*c),mul(back,r*q*d)));
  });
  return {center:p,outline,shade,joint,phalange:t};
 });
 m.digit=true;
 loft(m,rings,skin,n);
 m.digit=false;
 // A slightly translucent warm bed, pink cuticle and pale free edge.
 const nail=[[.768,.22,.85],[.787,.51,.913],[.818,.59,.98],[.895,.594,1],[.934,.55,1.015],[.948,.477,1.112],[.96,.29,1.08]];
 const nailRings=nail.map(([t,span,shade])=>{
  const {p,lateral,back}=frame(t);
  const j=rows.findIndex(a=>a[0]>=t),a=rows[j-1],b=rows[j];
  const q=lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]));
  const outline=Array.from({length:12},(_,k)=>{
   const angle=TAU*k/12,x=span*Math.cos(angle);
   const surface=.852*Math.sqrt(Math.max(.01,q*q-x*x));
   const height=surface+.019+.069*Math.sin(angle);
   return add(p,add(mul(lateral,r*x),mul(back,r*height)));
  });
  return {center:add(p,mul(back,r*q*.73)),outline,shade};
 });
 loft(m,nailRings,m.outfit?.slim?0xe4ac9e:0xd9a294,12);
}
// The index and middle fingers thread the handle from the outside.
// Ring and little fingers curl beneath them. Local z points to the wrist.
function cupFinger(i,t,scale,pressure){
 const r=[.0092,.00962,.00892,.0079][i]*scale;
 const height=[.0188,-.00055,-.0191,-.0375][i]*scale;
 const sweep=[3.59,3.88,3.53,3.51][i];
 const a=.14+.112*i+sweep*t+.085*pressure*easeWalk(t);
 const pad=.0073+r*(1.015-.132*t);
 const along=1-easeWalk((t+.18)/.56);
 // Allow room for the first phalanx to leave the palm before hooking in.
 const cx=[.078,.081,.077,.085][i];
 const x=cx+Math.cos(a)*pad+.007*along+.003*(1-pressure)*easeWalk(t);
 const y=height+.0014*Math.sin(a+.83*i)+[.002,-.001,-.002,-.003][i]*t+.0024*along+.0018*i*along;
 const z=-Math.sin(a)*(pad+.0024)+.016*(1-easeWalk((t+.18)/.38))+.004*i*along;
 return {x,y,z,a,r};
}
function cupHand(m,pose,skin){
 const old=m.material,{point,up,depth,side,pressure}=pose;
 const slim=m.outfit?.slim,scale=slim?.925:1,n=m.distant?7:22;
 m.material=5;
 // The heel blends into the sleeve and narrows toward the knuckles.
 const bends=[
  [.092,-.005,.101,.022,.028,.67],[.093,-.005,.079,.023,.029,.78],
  [.093,-.004,.065,.022,.03,.92],[.094,-.004,.048,.021,.034,.98],
  [.097,-.006,.032,.019,.038,1],[.099,-.007,.02,.017,.041,1],
  [.099,-.008,.013,.015,.04,.994],[.098,-.009,.008,.012,.038,.946],
  [.096,-.009,.003,.009,.035,.914],[.095,-.009,.001,.004,.029,.88],
  [.095,-.009,-.0002,.0002,.006,.84]
 ];
 loft(m,bends.map(([x,y,z,r,d,shade],j)=>{
  const center=point(x,y,z);
  const outline=Array.from({length:n},(_,k)=>{
   const a=k*TAU/n,u=Math.cos(a),v=Math.sin(a);
   const tendon=.00145*Math.sin(318*(v*d+.004))*Math.max(0,u)*Math.sin(j*.314);
   return point(x+u*r*scale+tendon,y+v*d*scale,z-.007*v*easeWalk(j/6));
  });
  return {center,outline,shade};
 }),skin,n);
 for(let i=0;i<4;i++){
  const curve=t=>cupFinger(i,t,scale,pressure);
  const center=t=>{const {x,y,z}=curve(t);return point(x,y,z);};
  const outward=t=>{
   const a=curve(t).a;
   return add([side*Math.cos(a),0,0],mul(depth,-Math.sin(a)));
  };
  const r=curve(0).r;
  if(m.distant)curvedLimb(m,[-.16,0,.24,.46,.74,.96,1].map(t=>[center(t),r*(t===1?.44:1)]),skin,6,up);
  else fingerMesh(m,skin,center,up,outward,r);
 }
 // The thumb rests across the top branch of the handle, clear of the rim.
 const q=.002*(1-pressure);
 const thumb=[[.094,.002,.058,.015,.019,.82],[.085,.009,.049,.017,.019,.94],
  [.08,.018,.039,.017,.018,1],[.077,.026,.031,.015,.016,1],
  [.075,.032,.024,.013,.014,.99],[.073,.038,.017,.012,.013,.91],
  [.069,.045+q,.01,.012,.013,.98],[.064,.05+q,.002,.011,.012,1],
  [.06,.052+q,-.005,.01,.011,1],[.057,.054+q,-.01,.008,.009,.95],
  [.055,.052+q,-.013,.005,.006,.93],[.054,.052+q,-.015,.001,.001,.88]];
 curvedLimb(m,thumb.map(([x,y,z,r,d,b])=>[point(x,y,z),r*scale,d*scale,b]),skin,m.distant?6:14,up);
 if(!m.distant){
  const normal=norm(add(up,mul(depth,.21)));
  nailBed(m,point(.069,.0585+q,.011),point(.057,.062+q,-.01),normal,.0066*scale,slim?0xe1ad9f:0xd9a597);
 }
 m.material=old;
}
