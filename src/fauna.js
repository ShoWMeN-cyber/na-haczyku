// Fixed topology for each pose lets the renderer blend the neck, bill and eyes together.
const animalMeshes=new Map();
function animalMesh(id,draw){
 if(!animalMeshes.has(id)){
  const model=new Geometry();draw(model);model.data=new Float32Array(model.data);
  animalMeshes.set(id,model);
 }
 return animalMeshes.get(id);
}
function contour(m,rows,color,n=12){
 loft(m,rows.map(([z,y,w,h,shade=1,x=0])=>({center:[x,y,z],u:[w,0,0],v:[0,h,0],shade})),color,n);
}
function birdPose(flap,color,swallow){
 const m=new Geometry(),dark=swallow?0x1d313f:0x354151;
 m.material=41;
 contour(m,[[-.33,.047,.012,.02],[-.27,.05,.06,.068],[-.16,.005,.083,.086],[0,0,.079,.077],[.16,0,.043,.045],[.29,.022,.015,.013]],swallow?dark:0xf0f0ec,9);
 contour(m,[[-.23,-.025,.018,.02],[-.1,-.047,.074,.05],[.06,-.036,.045,.036],[.21,0,.005,.004]],0xedece3,7);
 m.material=0;
 m.pole([0,.045,-.301],[0,.03,swallow?-.37:-.438],.022,.002,swallow?dark:0xd9a549,6);
 for(const k of [-1,1]){
  const arm=flap*.38+.06,tip=arm+flap*.28-.13;
  const edge=(x,y,a,b)=>[[k*x,y,a],[k*x,y-.018,b]];
  const spans=[edge(.04,.04,-.086,.16),edge(.29,arm*.6+.02,-.134,.115),edge(.48,arm,-.18,.044),edge(.68,arm*.62+tip*.38,-.1,.092)];
  for(let i=1;i<spans.length;i++)m.quad(...spans[i-1],spans[i][1],spans[i][0],color,1-i*.045);
  const [a,b]=spans[3];
  for(let j=0;j<6;j++){
   const u=j/6,l=1.066-.29*u*u-.086*flap*flap;
   const end=[k*l,tip+(arm-tip)*u*.42,(swallow?.205:.083)+u*.118];
   const p=mixPoint(a,b,u),q=mixPoint(a,b,u+.177);
   m.quad(p,q,add(end,[-k*.032,-.005,.034]),end,swallow||j<3?dark:color,1-.045*j);
  }
  m.quad([0,0,.2],[k*.051,0,.16],[k*.14,.021,swallow?.606:.42],[0,.018,swallow?.285:.45],color);
 }
 return m;
}
function waterBird(kind){
 return animalMesh(kind,m=>{
  const sw=kind==="swan",ch=kind==="chick",dr=kind==="drake",grey=kind==="heron";
  const base=grey?0xb2bdc3:sw?0xeee9db:ch?0xcaaa62:dr?0xb0a79b:0x997552;
  const wing=grey?0x708595:sw?0xf9f7ed:ch?0x685033:dr?0x716c5f:0x634935;
  m.material=41;
  const keel=[[-.295,.105,.004,.006],[-.286,.104,.052,.054],[-.263,.1,.081,.082],[-.226,.095,.113,.113],[-.188,.088,.131,.132],[-.132,.081,.146,.14],[-.074,.074,.155,.143],[.054,.078,.152,.135],[.165,.094,.118,.098],[.245,.123,.082,.054],[.34,.173,.006,.003]];
  if(dr){
   contour(m,keel.slice(0,6),0x754130,14);
   contour(m,keel.slice(5),base,14);
  }else contour(m,keel,base,14);
  for(const s of [-1,1]){
   const lift=sw?.081:0;
   contour(m,[[-.159,.121,.011,.021,.9,s*.097],[-.089,.134,.051,.081,1,s*.107],[.008,.141,.064,.091,1,s*.103],[.103,.151+lift*.26,.062,.083,1,s*.089],[.211,.154+lift*.7,.044,.045,1,s*.063],[.32,.154+lift,.008,.006,1,s*.029]],wing,10);
   if(ch)continue;
   for(let j=0;j<7;j++){
    const u=j/6,h=.102+.091*u,z=.006+.066*u;
    const feather=sw?(j%2?0xedeade:0xe6e4da):grey?(j<3?0x354458:0x667989):j===2?0xf2eee6:j===3?0x304b7a:j===4?0x263855:j%2?0x937856:0x423b33;
    contour(m,[[z-.077,h,.006,.01,.95,s*(.151-.029*u*u)],[z,h,.014,.017,1,s*(.155-.024*u*u)],[z+.102,h+.014+lift*.53,.018,.018,.96,s*(.126-.026*u*u)],[.292-.062*u,.143+.063*u+lift*.8,.002,.003,.85,s*.044]],feather,6);
   }
  }
  if(dr)curvedLimb(m,[[[0,.167,.196],.046],[[0,.208,.279],.027],[[0,.245,.281],.016],[[0,.248,.251],.005]],0x1d2829,6);
 });
}
function birdNeck(kind,d){
 return animalMesh(kind+"head"+d,m=>{
  const sw=kind==="swan",ch=kind==="chick",dr=kind==="drake",grey=kind==="heron";
  const color=grey?0xe1e3dc:sw?0xf6f5ee:dr?0x184b41:ch?0xe5c074:0xb58d5f;
  const y=lerp(grey?.503:sw?.552:ch?.235:.263,grey?-.395:.055,d),z=lerp(grey?-.112:sw?-.119:-.041,grey?-.542:sw?-.498:-.189,d);
  const at=(a,b,c)=>[a,y+b,z+c],scale=ch?1.19:sw?.79:1;
  m.material=41;
  if(grey||sw){
   const line=handCurve(sw&&d?
    [[0,.12,.028],[0,.178,-.128],[0,.18,-.265],[0,.142,-.397],at(0,-.013,.028)]:
    [[0,.12,.028],[0,.205-.222*d,-.068-.111*d],[0,.332-.514*d,-.104-.193*d],[0,.436-.783*d,-.034-.381*d],at(0,-.013,.028)]);
   curvedLimb(m,Array.from({length:15},(_,j)=>{let u=j/14;return [line(u),.037+.061*(1-u)**3,.034+.048*(1-u)**3];}),color,10,[1,0,0]);
  }else{
   curvedLimb(m,[[[0,.108,0],.084],[[0,.17-d*.059,-.02-.077*d],.07],[at(0,-.018,.021),.062]],color,10);
   if(dr)m.pole([0,.19-d*.086,-.035-.056*d],[0,.204-d*.095,-.036-.068*d],.082,.078,0xeee8d7,10);
  }
  contour(m,[[-.105,0,.024,.024],[-.079,.004,.055,.057],[-.036,.01,.074,.075],[.018,.009,.078,.081],[.072,.006,.055,.057],[.099,.003,.003,.007]].map(([a,b,w,h])=>[z+a*scale,y+b,w*scale,h*scale]),color);
  m.material=0;
  const length=grey?.349:sw?.197:ch?.155:.212,drop=(grey?.05:.036)+d*(grey?.17:.073);
  const bill=sw?0xd85b2a:dr?0xd2b049:grey?0xe2a648:ch?0x524336:0x8e6137;
  contour(m,[[z-length,y-drop,.003,.003],[z-length*.91,y-drop*.94,grey?.009:.029,grey?.006:.009],[z-length*.69,y-drop*.65,grey?.016:.035,.013],[z-.064,y-.014,.041,.028]],bill,9);
  if(!grey)m.oval(0,y-drop,z-length+.008,.017,.007,.012,0x2d2726,7);
  for(const s of [-1,1]){
   if(!dr){
    const c=sw||grey?0x22272b:0x493729;
    m.pole(at(.061*s*scale,.019,-.062*scale),at(.067*s*scale,.025,.069*scale),.017,.017,c,7);
    if(grey)m.pole(at(.049*s,.035,.02),at(.01*s,.002,.251),.023,.001,c,7);
    if(sw)m.pole(at(.051*s,.022,-.028),at(.015*s,.006,-.084),.014,.028,c,8);
   }
   const x=.069*s*scale;
   if(grey)m.oval(...at(x,.02,-.041),.011,.016,.016,0xe5bf5b,8);
   m.oval(...at(x+s*.005,.02,-.039*scale),.009,.01,.01,0x161715,8);
   m.oval(...at(x+s*.012,.025,-.043*scale),.003,.003,.003,0xefefde,5);
  }
 });
}
function slipstream(m,x,z,a,k,t){
 m.at(x,.017,z,a);m.material=0;
 for(const side of [-1,1])for(let j=0;j<2;j++){
  const p=(u,w)=>[side*k*(.137+.58*u+.09*j+.016*Math.sin(u*11-t*2)+w*Math.sin(u*Math.PI)),.006*j,k*(u*1.52-.065+.16*j)];
  for(let i=0;i<13;i++)m.quad(p(i/13,0),p(i/13,.021),p((i+1)/13,.021),p((i+1)/13,0),j?0x588789:0x83a6a1);
 }
}
function waterfowl(m,t){
 for(let j=0;j<6;j++){
  const kind=["hen","chick","chick","chick","drake","swan"][j],sw=j===5,k=[.92,.454,.42,.49,1,1.58][j];
  const track=time=>{
   const a=sw?time*.051+1.93:(time-j*1.06)*.092,trail=sw?0:Math.sin(time*.91+j*2.7)*j*.044;
   return [Math.sin(a)*(sw?9:7.8)-1+trail,v.tip-(sw?14:9.6)+Math.cos(a)*(sw?3.4:3.85)+trail+(j===4?1.07:0)];
  };
  let [x,z]=track(t);
  const [xx,zz]=track(t+.09),a=Math.atan2(xx-x,z-zz);
  const dist=Math.hypot(me.x-x,me.z-z),alarm=Math.max(fright(t),sat(1-dist/4));
  if(dist>41)continue;
  x+=(x-me.x)*alarm*1.25/Math.max(1,dist*.4);z+=(z-me.z)*alarm*1.25/Math.max(1,dist*.4);
  if(!lakeWater(x,z,.45))continue;
  const y=.003+k*.011*Math.sin(t*2.56+j),dip=Math.max(0,Math.sin(t*(sw?.36:.52)+j*2.94))**14*(1-alarm);
  slipstream(m,x,z,a,k,t);
  m.instance(waterBird(kind),x,y,z,a,k);
  m.between(birdNeck(kind,0),birdNeck(kind,1),dip,x+.177*k*Math.sin(a),y,z-.177*k*Math.cos(a),a+(.27*Math.sin(t*.92+j)+.21*Math.sin(t*.39+j))*(1-dip),k);
 }
}
function marshHeron(m,t){
 const x=5.41,z=v.tip-5.05,alert=sat(1-Math.hypot(me.x-x,me.z-z)/5);
 const a=-.78,lean=Math.max(0,Math.sin(t*.38-.8))**42*(1-alert);
 const y=.444+.014*Math.sin(t*1.54)-.038*lean;
 m.at(x,0,z,a);m.material=0;
 for(const s of [-1,1]){
  const ankle=[.063*s,.237,.066+.081*s];
  m.pole([.061*s,.51,.018*s],ankle,.023,.013,0x857550,7);
  m.oval(...ankle,.016,.019,.016,0x6d644b,7);
  m.pole(ankle,[.071*s,-.056,.111*s-.052],.012,.011,0x8f8258,7);
 }
 m.instance(waterBird("heron"),x,y,z,a,1.02);
 const yaw=.21*Math.sin(t*.84)+.108*Math.cos(t*2.07)+alert*.46;
 m.between(birdNeck("heron",0),birdNeck("heron",1),lean,x+.183*Math.sin(a),y,z-.183*Math.cos(a),a+yaw*(1-lean),1);
}
function forestPose(fox,frame){
 return animalMesh((fox?"fox":"doe")+frame,m=>{
  const c=fox?0xa64e24:0xa4754e,cream=fox?0xe8d7bf:0xe1c8a7,tip=fox?0x372721:0x544238;
  m.material=42;
  contour(m,[[-.51,.767,.012,.02],[-.474,.755,.124,.173],[-.36,.74,.177,.23],[-.199,.764,.183,.249],[.003,.783,.18,.221],[.17,.799,.148,.181],[.33,.79,.183,.219],[.456,.788,.139,.154],[.504,.783,.013,.024]],c);
  contour(m,[[-.476,.692,.057,.091],[-.345,.609,.117,.127],[-.17,.594,.13,.099],[.027,.639,.125,.09],[.236,.701,.091,.065],[.34,.73,.02,.02]],cream,9);
  const a=frame*TAU/10;
  for(const s of [-1,1])for(const rear of [false,true]){
   const u=a+(s<0?Math.PI:0)+(rear?1.65:0);
   const swing=Math.sin(u)*.199,lift=Math.max(0,Math.cos(u))*.097;
   const x=.119*s,z=rear?.327:-.34,foot=z-swing;
   const knee=[x,.487+.4*lift,z+(rear?-.094:.039)-.33*swing];
   const ankle=[x,.271+.74*lift,z+(rear?.076:.012)-.68*swing];
   curvedLimb(m,[[[x,.938,z],.038,.029],[[x,.844,z],.104,.068],[[x,.713,z],rear?.141:.109,.082],[mixPoint([x,.713,z],knee,.61),rear?.115:.077,.063],[knee,.067,.053],[mixPoint(knee,ankle,.66),.039,.031],[ankle,.033,.026]],c,8,[1,0,0]);
   curvedLimb(m,[[add(ankle,[0,.035,0]),.031,.026],[ankle,.037,.031],[[x,.114+lift,foot+.023],.025],[[x,.061+lift,foot],.032]],fox?tip:0x997458,7);
   m.oval(...ankle,.033,.04,.035,fox?tip:0x997458,8);m.oval(x,.046+lift,foot-.023,fox?.054:.037,.047,fox?.077:.057,tip,8);
  }
  if(fox){
   const f=.097*Math.sin(a);
   curvedLimb(m,[[[0,.862,.398],.053],[[f*.36,.8,.588],.086],[[f,.64,.755],.122],[[f*1.35,.518,.922],.101]],c,10,[1,0,0]);
   curvedLimb(m,[[[f*1.35,.518,.92],.103],[[f*1.56,.469,1.022],.074],[[f*1.65,.465,1.168],.003]],cream,10,[1,0,0]);
  }else{
   contour(m,[[.399,.786,.118,.128],[.478,.779,.105,.114],[.515,.748,.073,.071],[.537,.712,.006,.003]],cream,9);
  }
 });
}
function forestHead(fox,low){
 return animalMesh((fox?"brush":"roe")+low,m=>{
  const c=fox?0xb45527:0xa37349,h=low?(fox?.434:.345):(fox?.966:1.291),z=low?-.619:fox?-.381:-.338;
  const chin=low?.195:fox?.073:.123;
  m.material=42;
  const spine=handCurve([[0,.826,0],[0,.888-.18*low,-.126],[0,h-.092+.175*low,z+.132],[0,h,z+.043]]);
  curvedLimb(m,Array.from({length:8},(_,j)=>[spine(j/7),.181-.084*j/7,.142-.052*j/7]),c,11,[1,0,0]);
  contour(m,[[z-.326,h-chin,.033,.026],[z-.267,h-chin*.92,.065,.063],[z-.181,h-chin*.54,.085,.081],[z-.086,h,.118,.126],[z+.011,h,.132,.149],[z+.121,h,.084,.093],[z+.148,h,.006,.005]],c);
  contour(m,[[z-.302,h-chin-.028,.026,.014],[z-.235,h-chin-.03,.061,.041],[z-.126,h-.096,.083,.061],[z+.027,h-.106,.087,.048],[z+.058,h-.074,.025,.02]],0xead8b9,9);
  for(const s of [-1,1]){
   const e=[s*.067,h+.091,z+.038],end=[s*(fox?.153:.21),h+(fox?.278:.336),z+(fox?.081:.153)];
   curvedLimb(m,[[e,.042,.032],[mixPoint(e,end,.41),.064,.035],[mixPoint(e,end,.77),.036,.022],[end,.003]],fox?0x4c3025:c,8);
   m.tri(add(e,[s*.064,.029,-.035]),add(e,[-s*.032,.045,-.02]),add(end,[0,-.021,-.021]),0xc0987b);
   m.material=0;
   m.oval(.104*s,h+.012,z-.105,.019,.021,.025,0x211d1a,8);
   m.oval(.118*s,h+.02,z-.113,.005,.005,.005,0xe3e1ce,6);m.material=42;
  }
  m.material=0;
  m.oval(0,h-chin+.006,z-.316,.048,.036,.034,0x2a211d,9);
 });
}
function woodland(m,t){
 for(let i=0;i<8;i++){
  const fox=i%2===0,k=fox?.573:1,r=.036,base=[1.39,1.71,2.4,.74,3.8,4.21,5.66,2.95][i];
  const u=t*(fox?.21:.12)+i*2.7;
  const trace=q=>polar(lake(),base+.065*Math.sin(q),1.165+.035*(i%3)+r*Math.cos(q));
  const [x,z]=trace(u);
  const d=Math.hypot(me.x-x,me.z-z);
  if(d>43||inTownClearing(x,z)||nearHouse(x,z,2))continue;
  const [xx,zz]=trace(u+.006),a=Math.atan2(xx-x,z-zz);
  const y=landY(x,z),pace=t*(fox?11.2:5.7)+i*2.16+.44*Math.sin(2*u),step=pace%10,j=Math.floor(step);
  const graze=Math.max(0,Math.cos(u))**6*sat((d-4)*.26);
  const swivel=.18*Math.sin(t*.92+i)+.145*Math.cos(t*1.5+i);
  m.between(forestPose(fox,j),forestPose(fox,(j+1)%10),step-j,x,y,z,a,k);
  m.between(forestHead(fox,0),forestHead(fox,1),graze,x+.347*k*Math.sin(a),y+k*.018*Math.cos(pace*TAU/5),z-.347*k*Math.cos(a),a+swivel,k);
 }
}
