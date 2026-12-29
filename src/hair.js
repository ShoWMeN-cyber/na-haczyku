// Curved strips follow the scalp. At the edges the shader resolves individual
// fibres, so the tips can cross the silhouette without thick, tubular clumps.
function hairRibbon(m,surface,rand,span,steps=10){
 const offset=.055+rand()*(.884-span),v0=.006+.032*rand(),height=.19+.017*rand();
 const c=Math.cos(m.angle),s=Math.sin(m.angle);
 let last;
 for(let j=0;j<=steps;j++){
  const t=j/steps;
  const row=[-1,-.58,0,.58,1].map(side=>{
   const [point,normal]=surface(t,side);
   const [nx,ny,nz]=norm(normal);
   const u=offset+span*(.5+.5*side);
   const alpha=(1-Math.pow(Math.abs(side),3))*sat((1-t)*4.3)*sat(.11+t*7);
   return [...m.point(point),nx*c-nz*s,ny,nx*s+nz*c,26.5+(m.hairTone+u)*.125,v0+height*t,2+alpha];
  });
  if(last)for(let k=0;k<4;k++){
   m.data.push(...last[k],...last[k+1],...row[k],...row[k],...last[k+1],...row[k+1]);
  }
  last=row;
 }
}
// The forehead and hair share a single growth line and pigment.
function hairPlan(id,older,covered){
 const woman=[1,4].includes(id%6),part=id%2?1:-1;
 const crop=covered||(!woman&&id%4===3);
 const tone=older&&id!==9?3:[0,1,1,0,2,2,0,0,1,3,2,0,1,0,2,1,2,3][id%18];
 const tied=woman&&[4,10,19,25].includes(id);
 const split=part*(woman?.12+.065*(id%4):.48+.034*(id%6));
 const line=a=>{
  const c=Math.cos(a),s=Math.sin(a),temple=Math.abs(Math.atan2(s,c));
  const recession=(woman?.003:older?.016:.009)*Math.exp(-(((temple-.69)/.255)**2));
  const brow=(woman?.071:.065)+(older?.013:0)+.003*Math.cos(1.71*id)+recession
   +.003*Math.sin(a*4+id)+.0016*Math.sin(a*11+id*.43)+.001*Math.sin(a*19+id);
  const side=.017-.038*Math.exp(-(((temple-1.305)/.125)**2));
  const back=lerp(-.086,side,easeWalk((c+.875)/.84));
  return lerp(back,brow,easeWalk((c-.29)/.42));
 };
 return {line,part,woman,covered,crop,split,tied,tone,older};
}
function hairStyle(m,id,y,w,groom){
 const {line,part,woman,covered,crop,split,tied,tone,older}=groom;
 const loose=woman&&!tied&&!covered,rand=seeded(1817+id*233);
 m.material=13;m.hairTone=tone;
 const height=crop?.006:woman?.014:older?.008:.009+.002*Math.sin(id);
 // Match the sections of the head, then add a thin envelope that grows
 // gradually thicker from the hairline. Polar coordinates follow the skull.
 const skull=[[-.10,.81,.083,-.021],[-.052,.94,.10,-.009],[-.025,1,.108,-.004],
  [0,1,.111,0],[.028,1,.116,.001],[.05,1,.115,.003],[.078,.96,.109,.008],
  [.105,.78,.087,.01],[.126,.44,.05,.01],[.132,0,0,.01]];
 function scalp(a,h,extra=0){
  const c=Math.cos(a),s=Math.sin(a),above=easeWalk((h-.042)/.09);
  let i=1;while(i<skull.length-1&&skull[i][0]<h)i++;
  const l=skull[i-1],r=skull[i],u=sat((h-l[0])/(r[0]-l[0]));
  const x=lerp(l[1],r[1],u),d=lerp(l[2],r[2],u),z=lerp(l[3],r[3],u);
  const depth=h-line(a),growth=easeWalk((depth-.003)/.029);
  const density=(crop?.0026:woman?.008:.0045)+.0014*Math.sin(a*8+h*27+id);
  const bulk=growth*density+extra;
  const edge=lerp(-.003,.0024,easeWalk(depth/.016));
  const offset=(bulk+edge)*Math.min(1,x*2.7);
  const axis=split*w*.28*above,shape=above*growth*(height+.0016*Math.sin(a*4)*x);
  return [s*(w*x+offset)+axis,y+h+shape+extra*above,.001+z-c*(d+offset)];
 }
 const n=m.distant?14:84;
 const levels=m.distant?[0,.37,.71,.94,1]:[0,.05,.122,.215,.34,.45,.58,.70,.81,.895,.953,.989,1];
 const bands=levels.map(f=>{
  const outline=Array.from({length:n},(_,i)=>{
   const a=TAU*i/n,b=a+.29*f*part*(crop?.31:1);
   const edge=line(b)+(m.distant?0:.002);
   return scalp(b,lerp(edge,.132,f));
  });
  return {outline,center:[0,y+lerp(0,.132+height,f),.005],shade:.77+.19*easeWalk(f/.33)};
 });
 loft(m,bands,0x413221,n);
 if(!m.distant&&!covered){
  // Flow away from a single off-centre part. Each lock is parallel to its
  // neighbours, with a second sparse layer for the silhouetted hairs.
  for(const k of [-1,1]){
   const count=crop?14:25;
   for(let j=0;j<count;j++){
    const u=(j+rand()*.45)/count;
    const dest=lerp(split,k*2.87,.033+u*.96);
    const start=lerp(split,dest,crop?.74:tied?.5:.23+.23*u);
    const width=(crop?.16:.131)*(.77+.48*rand());
    const height0=.131-(crop?.026:.012)*u-.0018*rand();
    const length=.002+.009*rand(),wave=.04*(rand()-.5);
    const lift=(.0015+rand()*.0034)*(crop?.41:1);
    hairRibbon(m,(t,side)=>{
     const arch=Math.sin(Math.PI*t),drift=wave*Math.sin(6*t);
     const a=lerp(start,dest,t*(1.25-.25*t))+drift+side*width*(.32+.67*arch+.29*t);
     const end=line(dest)+length;
     const h=lerp(height0,end,t*(.29+.71*t))+.002*arch*side;
     const p=scalp(a,h,lift*arch+.0003-.0015*side*side);
     const slope=easeWalk((h-.046)/.088);
     return [p,[Math.sin(a),.04+slope*3.1,-Math.cos(a)]];
    },rand,.094+rand()*.047,11);
   }
  }
  // A loose front section curves down from the part towards the cheek.
  if(loose)for(const k of [-1,1])for(let j=0;j<16;j++){
   const q=j/16,root=split+.125*q*k,drift=.073*rand(),reach=.158+.094*rand();
   hairRibbon(m,(t,side)=>{
    const slide=1-(1-t)**2.4,spread=side*(.085+.049*q)*(1-.72*t);
    const a=lerp(root,k*(1.047+.29*q),slide)+spread+k*drift*Math.sin(t*9);
    const h=.105+.02*q+.012*Math.sin(4.4*t)-.096*t-reach*t*t;
    const p=scalp(a,Math.max(h,-.021),.003+.012*Math.sin(Math.PI*t)-.002*side*side);
    p[1]+=Math.min(h+.021,0);
    p[0]+=k*.008*Math.sin(8*t+q)*t;p[2]-=.058*t*t+.004*Math.sin(t*12);
    return [p,[Math.sin(a),1.2*(1-slide),-Math.cos(a)]];
   },rand,.077,15);
  }
  // Wisps on the temples follow the growth direction. Lower density at
  // the hairline reveals the colour and texture of the skin between them.
  for(let j=0;j<110;j++){
   const a0=(j+rand())/110*2.91-1.455,k=a0<split?-1:1;
   const fall=.001+rand()*.005,span=.017+rand()*.016;
   const flow=k*(.121+.21*rand()),swing=(rand()-.5)*.045;
   const width=.00016+rand()*.00027;
   let last;
   for(let i=0;i<=6;i++){
    const t=i/6,a=a0+flow*t+swing*Math.sin(4*t),h=line(a0)-fall+span*t;
    const p=scalp(a,h,.001+.0047*(1-t)+.0017*Math.sin(Math.PI*t));
    const q=width*(.10+.88*Math.sin(t*2.85)),dx=Math.cos(a)*q,dz=Math.sin(a)*q;
    const normal=norm([Math.sin(a),.16,-Math.cos(a)]),c=Math.cos(m.angle),s=Math.sin(m.angle);
    const row=[-1,1].map(side=>[...m.point([p[0]+side*dx,p[1],p[2]+side*dz]),
     c*normal[0]-s*normal[2],normal[1],s*normal[0]+c*normal[2],
     26.5+(tone+.14+.7*(j%17)/17)*.125,.05+.047*t,.66+.26*t]);
    if(last)m.data.push(...last[0],...last[1],...row[0],...row[0],...last[1],...row[1]);
    last=row;
   }
  }
 }
 if(loose){
  const length=[.186,.209,.162,.196][id%4];
  // Continuous back and side panels with the lower ends curving out over the shoulders.
  const steps=m.distant?12:48;
  const curtain=(a,t)=>{
   const s=Math.sin(a),z=-Math.cos(a),wave=Math.sin(t*7+a*5+id);
   const h=.113-t*(.113+length+.009*Math.sin(a*7)+.01*s);
   const root=easeWalk(t/.4);
   const spread=.643+root*(.262+.046*Math.sin(4.7*t)+.151*t+.041*wave);
   const ends=easeWalk((t-.52)/.48);
   return [s*(w+.019)*spread+.003*wave+.008*s*ends,
     y+h-.012*ends*Math.sin(11*a+id),.01+z*.13*spread-.041*t*Math.abs(s)+.006*wave];
  };
  const hairRings=Array.from({length:8},(_,j)=>{
   const t=j/7*.862;
   const outline=Array.from({length:steps},(_,i)=>{
    const u=i/steps*2,inner=u>1,a=lerp(1.064,TAU-1.064,inner?2-u:u);
    const p=curtain(a,t);
    if(inner){p[0]*=.74;p[2]*=.74;}
    return p;
   });
   return {outline,center:[0,y+.11-t*(length+.11),.04],shade:j===7?.74:.93};
  });
  loft(m,hairRings,0x463525,steps);
  if(!m.distant)for(let i=0;i<=29;i++){
   const a=lerp(.987,TAU-.987,i/29),end=.943+.154*rand(),wave=rand()*2.2;
   const width=.122+rand()*.131;
   hairRibbon(m,(u,side)=>{
    const t=end*u,sway=.071*Math.sin(t*6.4+wave+id);
    const angle=a+sway+width*side*(1-.60*u*u);
    const p=curtain(angle,t);
    const volume=.005+.007*Math.sin(t*5+wave)-.003*side*side;
    p[0]+=Math.sin(angle)*volume;p[2]-=Math.cos(angle)*volume;
    p[1]+=.008*side*u;
    return [p,[Math.sin(angle),.19-.26*t,-Math.cos(angle)]];
   },rand,.089+.07*rand(),12);
  }
  if(!m.distant)for(const k of [-1,1])for(let i=0;i<8;i++){
   const start=.966+.052*i,phase=rand()*4,reach=.65+rand()*.5;
   hairRibbon(m,(u,side)=>{
    const t=u*reach,theta=k*(start+.131*Math.sin(t*5+phase)+.08*t+side*.032*(1-.88*u));
    const p=curtain(theta,t);
    p[0]+=k*.003;p[2]-=.011*t;
    return [p,[Math.sin(theta),.18,-Math.cos(theta)]];
   },rand,.029,10);
  }
 }else if(tied&&!covered){
  const bun=id===19||id===4;
  profile(m,[[y-.014,.021,.022,.126,.79],[y+.01,.057,.046,.138],[y+.059,.063,.052,.134],[y+.095,.046,.038,.129],[y+.111,.004,.004,.122]],0x483829,14);
  if(!bun){
   curvedLimb(m,[[[0,y+.06,.127],.036],[[0,y+.025,.173],.042],[[.014,y-.062,.18],.055],[[.01,y-.155,.178],.045],[[-.008,y-.22,.157],.03],[[-.017,y-.245,.146],.009]],0x483829,12,[1,0,0]);
  }
 }
}
