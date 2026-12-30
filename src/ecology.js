// The depth stations are shared by the sand shelf and submerged plants.
function lakeBed(r){return -.09-Math.max(0,.998-r)*[7.5,5.4,11][life.lake];}
function shoreHabitat(m,v){
 const rnd=seeded(10924+life.lake),l=lake(),mobile=eng?.mobile;
 const sand=[0xbba880,0x928354,0x727d7b][life.lake];
 m.at(0,0,0);m.material=19;
 const pos=(i,r)=>{const [x,z]=polar(l,i*TAU/192,r);return [x,lakeBed(r),z];};
 for(let i=0;i<192;i++){
  for(const [a,b] of [[0,.40],[.40,.69],[.69,.874],[.874,.998]])m.quad(pos(i,a),pos(i+1,a),pos(i+1,b),pos(i,b),sand);
 }
 for(let i=0;i<(mobile?350:650);i++){
  const a=rnd()*TAU,r=.876+.119*rnd(),[x,z]=polar(l,a,r),y=lakeBed(r);
  m.at(x,y,z,a);
  if(i%4===0||life.lake===2&&i%2){
   const s=.036+Math.pow(rnd(),2)*.22;
   m.material=26;m.oval(0,.01,0,s,s*.57,s*.88,[0x868575,0x817662,0xa59f94,0xaca78e,0x6a6b60][i%5],6);m.material=19;
  }else{
   for(let j=0;j<4;j++){
    const h=Math.min(-y-.04,.13+rnd()*.36),dx=(rnd()-.5)*.24;
    m.tri([dx-.018,0,0],[dx+.018,0,0],[dx*2+.06,h,(rnd()-.5)*.19],j%2?0x657635:0x516438);
   }
  }
 }
 // Tapered arched blades and seed heads, planted in drifts instead of a uniform lawn.
 m.material=20;
 for(let i=0;i<(mobile?710:1320);i++){
  const a=TAU*rnd(),r=1.023+.53*rnd()**1.9,[x,z]=polar(l,a,r);
  if(inTownClearing(x,z)||innClearing(x,z,v)||Math.abs(x)<2.5&&z>v.tip||
   Math.abs(r-1.055-.008*Math.sin(a*9))<.026||[v.camp,v.home].some(p=>Math.hypot(x-p.x,z-p.z)<3))continue;
  const lush=.65+.35*Math.sin(x*.77+Math.sin(z));
  for(let j=0;j<9;j++){
   const X=x+(rnd()-.5)*1.02,Z=z+(rnd()-.5)*.76;
   m.at(X,landY(X,Z)-.035,Z,rnd()*TAU);
   const h=(.19+rnd()*.38)*lush,dx=h*(rnd()-.5)*1.3,b=h*.074;
   const col=[0x82944c,0x77873e,0x95a656,0x6a803b,0xb6ab68][i%5];
   m.wind=1.8;
   m.tri([-b,0,0],[b,0,0],[dx*.3+b*.68,h*.69,h*.2],col,.78);
   m.tri([-b,0,0],[dx*.3+b*.68,h*.69,h*.2],[dx*.3-b*.68,h*.69,h*.2],col,.85);
   m.tri([dx*.3-b*.68,h*.69,h*.2],[dx*.3+b*.68,h*.69,h*.2],[dx,h,h*.49],col,1.14);
   if(j===0&&i%5===0){
    m.tri([-.005,0,0],[.005,0,0],[.041,h*1.35,.04],0x819450);
    for(let k=0;k<5;k++)m.tri([.04,h*1.32,.04],[.04,h*1.36,.055],[.04+.04*Math.cos(k*1.26),h*1.38,.04+.04*Math.sin(k*1.26)],i%3?0xffefcb:0xf2bc4e);
   }
   m.wind=0;
  }
 }
 m.at(0,0,0);m.material=0;
}
// Woody foreground structure underneath the foliage. Keep the distant canopy cheap.
function treeSkeleton(m,trees){
 const rnd=seeded(712+life.lake);m.material=21;
 for(const t of trees){
  if(ratio(t.x,t.z)>1.65||t.h<4.2)continue;
  const h=t.h,k=h*.012,color=t.birch?0xc1bba8:0x665747;
  m.at(t.x,landY(t.x,t.z)-.13,t.z,rnd()*TAU);
  m.pole([0,0,0],[0,h*.66,0],k*1.15,k*.43,color,6);
  for(let j=0;j<4;j++){
   const a=j*2.4,r=t.wide*(.15+.09*rnd()),y=h*(.25+.068*j);
   m.pole([0,y,0],[r*Math.cos(a),y+h*.16,r*Math.sin(a)],k*.39,k*.07,color,4);
  }
 }
 m.at(0,0,0);m.material=0;
}
