const faceData="data:image/jpeg;base64,FACE_TEXTURE_DATA";
const friendlyData="data:image/jpeg;base64,SMILES_DATA";
const friendlyIds=[1,6,2,19,21,16];
const extraFaces="data:image/jpeg;base64,PORTRAITS_DATA";
// Portrait landmarks in each source tile: midpoint, pupil spacing, eye line, base of nose and lips.
// Align them once so a blink or a syllable always moves the right part of the portrait.
const landmarks=[
 [.50,.486,.226,.547,.728],[.52,.480,.404,.623,.732],[.532,.481,.393,.620,.748],
 [.51,.499,.221,.547,.733],[.51,.504,.245,.580,.785],[.52,.511,.232,.536,.746],
 [.517,.478,.394,.615,.722],[.52,.57,.316,.58,.725],[.508,.59,.294,.575,.736],
 [.515,.613,.288,.55,.69],[.50,.59,.309,.59,.75],[.515,.59,.286,.58,.723],
 [.50,.563,.277,.56,.71],[.52,.57,.30,.566,.727],[.52,.571,.284,.56,.744],
 [.53,.58,.268,.55,.70],[.548,.481,.403,.631,.755],[.52,.56,.312,.57,.73],
 [.50,.59,.28,.555,.698],[.512,.47,.40,.604,.722],[.50,.58,.28,.574,.736],
 [.524,.462,.38,.592,.707],[.52,.59,.306,.599,.75],[.53,.575,.30,.58,.745],
 [.50,.59,.288,.562,.72],[.506,.58,.312,.586,.742],[.518,.57,.287,.562,.747],
 [.51,.61,.298,.566,.695],[.50,.58,.316,.601,.765],[.516,.60,.29,.578,.72]
];
function loadFaces(engine){
 const atlas=new Image(),more=new Image(),smiles=new Image();
 const sheet=document.createElement("canvas");sheet.width=sheet.height=2048;
 const g=sheet.getContext("2d");
 function load(){
  if(!atlas.naturalWidth||!more.naturalWidth||!smiles.naturalWidth)return;
  for(let id=0;id<30;id++){
   const ix=friendlyIds.indexOf(id),extra=ix<0&&id>=6;
   const source=ix>=0?smiles:extra?more:atlas;
   const slot=ix>=0?ix:extra?id-6:id,cols=extra?6:3;
   const w=source.width/cols,h=source.height/(extra?4:2),x=slot%cols*w,y=Math.floor(slot/cols)*h;
   const [cx,spacing,eye,nose,lip]=landmarks[id];
   const sy=[0,eye,nose,lip,1],ty=[0,.35,.57,.72,1];
   const sx=[0,cx-spacing/2,cx+spacing/2,1],tx=[0,.25,.75,1];
   const at=(i,t,n)=>Math.round((i+t)*2048/n);
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const a=at(id%6,tx[i],6),b=at(Math.floor(id/6),ty[j],5);
    g.drawImage(source,x+w*sx[i],y+h*sy[j],w*(sx[i+1]-sx[i]),h*(sy[j+1]-sy[j]),
      a,b,at(id%6,tx[i+1],6)-a,at(Math.floor(id/6),ty[j+1],5)-b);
   }
  }
  engine.canvasTexture(4,engine.faceTexture,sheet,true);sceneTick=-1;
 }
 atlas.onload=more.onload=smiles.onload=load;smiles.src=friendlyData;atlas.src=faceData;more.src=extraFaces;
}
const innFaces=[[1,6],[19,21],[16,9]];
// Fixed slots for walkers, villagers, terrace guests, cyclists, shore and boat anglers.
const femaleSlots=new Set([1,4,7,10,13,16,19,23]);
function residentFace(slot,region=life.lake){
 const women=femaleSlots.has(slot),candidates=[];
 for(let id=1;id<30;id++){
  const female=id%6===1||id%6===4;
  if(female===women&&!innFaces[region].includes(id))candidates.push(id);
 }
 let index=region*(women?3:7);
 for(let i=0;i<slot;i++)if(femaleSlots.has(i)===women)index++;
 return candidates[index%candidates.length];
}
const faceShader=`
uniform sampler2D faces;
varying vec2 roots;
uniform vec4 voice;
uniform float moment;
vec3 faceColor(vec3 coords){
 vec2 grid=vec2(6.,5.),cell=floor(coords.xy*grid),p=fract(coords.xy*grid);
 float id=cell.x+cell.y*6.,seed=id*1.713;
 float speaking=1.-step(.25,abs(id-voice.x));
 float jaw=speaking*voice.y,rounding=speaking*voice.z;
 bool gentle=id==1.||id==6.||id==2.||id==19.||id==21.||id==16.;
 // Look at one point for a while, then make a quick, small eye movement.
 float clockEye=moment*(.73+.19*fract(seed))+.86*id;
 float cycle=floor(clockEye),jump=smoothstep(.03,.112,fract(clockEye));
 vec2 gaze=mix(sin(vec2(1.81,4.35)*cycle+seed),sin(vec2(1.81,4.35)*(cycle+1.)+seed),jump);
 gaze*=1.-.66*speaking*voice.w;
 float smile=.5+.5*sin(moment*.69+seed+.47*sin(moment*.47+seed));
 float mood=(gentle?-.57:.04)+.37*smile+.24*voice.w*speaking;
 vec2 at=p;
 float x=abs(p.x-.5),ex=abs(x-.25),ey=p.y-.35;
 float period=5.6+fract(seed)*3.1,age=mod(moment+seed,period);
 float beat=min(abs(age-.44),abs(age-3.1-1.6*fract(seed*.78)));
 float blink=1.-smoothstep(.008,.102,beat);
 float squint=.0045*smile+.003*speaking*voice.w;
 float asym=sin(seed+moment*1.41)*sign(p.x-.5);
 float lid=1.-smoothstep(.072,.144,ex);
 float socket=lid*(1.-smoothstep(.023,.081,abs(ey)));
 float iris=(1.-smoothstep(.021,.088,ex))*(1.-smoothstep(.012,.043,abs(ey)));
 at.xy+=iris*gaze*vec2(.014,.005);
 float brow=(1.-smoothstep(.014,.072,abs(ey+.089)))*smoothstep(.045,.15,x);
 at.y+=brow*(.004*sin(moment*1.35+seed)+.012*speaking*voice.w*(.59+.41*sin(moment*3.1+seed)));
 at.y+=socket*(ey*(squint*36.)-.009*blink+.0018*asym);
 at.y+=brow*(.003*asym+.004*rounding);
 float centre=.72;
 float corner=smoothstep(.05,.218,x);
 float dy=p.y-centre+(.041*mood+.005*asym)*corner-.012*jaw;
 float breadth=.211-.071*rounding;
 float shape=1.-smoothstep(.0,1.,x/breadth);
 float opening=.032*jaw*pow(shape,.64);
 float lips=(1.-smoothstep(.055,.185,abs(dy)))*(1.-smoothstep(.16,.29,x));
 at.y+=lips*(dy-(p.y-centre)-opening*clamp(dy/.01,-1.,1.));
 at.x+=lips*(p.x-.5)*(.24*rounding-.086*mood);
 vec3 facial=texture2D(faces,(cell+clamp(at,.022,.978))/grid,-.76).rgb;
 // Retain a small catchlight when the portrait is minified.
 vec2 glint=(at-vec2(.5+sign(p.x-.5)*.25-.008,.342))*vec2(1.,1.4);
 facial+=vec3(.19,.21,.23)*exp(-dot(glint,glint)*10600.)*(1.-blink);
 // A curved wet margin catches sky light below the iris.
 float tear=ey-.017+ex*ex*1.28;
 facial+=vec3(.039,.032,.028)*exp(-abs(tear)*330.)*lid*(1.-blink);
 if(blink>.005&&socket>.001){
  float crease=.015-.93*ex*ex;
  float seam=mix(-.037,crease,blink);
  float mask=(1.-smoothstep(seam-.004,seam+.008,ey))*lid*smoothstep(-.068,-.031,ey);
  vec3 skin=texture2D(faces,(cell+vec2(p.x,.302+ey*.18))/grid).rgb;
  float lashes=exp(-abs(ey-seam)*210.)*lid*blink;
  facial=mix(facial,skin*(.90+.084*smoothstep(-.026,.0,ey)),mask*smoothstep(.04,.62,blink));
  facial*=1.-.59*lashes;
 }
 if(opening>.002){
  float tooth=(1.-smoothstep(-.71,-.28,dy/opening))*smoothstep(.39,.84,jaw);
  float tongue=smoothstep(.08,.98,dy/opening);
  vec3 mouth=mix(vec3(.117,.044,.036),vec3(.41,.152,.135),tongue);
  mouth=mix(mouth,vec3(.72,.64,.59)*(.91+.06*cos(p.x*156.)),tooth);
  mouth*=.74+.26*shape;
  facial=mix(facial,mouth,(1.-smoothstep(opening*.68,opening+.004,abs(dy)))*smoothstep(.002,.011,opening));
 }
 // Blend toward nearby skin before the photograph reaches the modeled temples.
 float temple=.5+sign(p.x-.5)*.159;
 float feather=smoothstep(.194,.319,x)*(1.-smoothstep(.15,.246,p.y));
 feather=max(feather,smoothstep(.346,.445,x)*(1.-smoothstep(.49,.76,p.y)));
 vec2 cheek=vec2(temple+sign(p.x-.5)*(.045*sin(11.*x)+.057),.519+.034*sin(6.*p.y+3.*x));
 vec3 skinAtSide=mix(texture2D(faces,(cell+vec2(temple,.165))/grid,3.8).rgb,
    texture2D(faces,(cell+cheek)/grid,3.6).rgb,smoothstep(.15,.43,p.y));
 // Portraits with loose bangs need extra separation above the outer brow.
 if(id==1.||id==19.||id==16.){
  float ends=smoothstep(.277,.358,x)*(1.-smoothstep(.246,.32,p.y));
  feather=max(feather,ends);
 }
 facial=mix(facial,skinAtSide,feather);
 facial=(facial-.43)*.977+.43;
 // Bring out the cheek turning away from the mouth, soften the brow and temples.
 float sideplane=smoothstep(.29,.463,x);
 facial*=1.-.075*sideplane-.052*exp(-abs(p.y-.243)*16.)*lid;
 facial*=1.-.046*exp(-pow((abs(x-.212)*24.),2.)-pow(abs(p.y-.745)*16.,2.));
 facial*=.80+.20*smoothstep(.018,.158,p.y);
 facial*=1.-.11*smoothstep(.864,.983,p.y);
 // Bring the tones at the temples and jaw back to the same portrait.
 vec3 edgeTone=mix(vec3(.772,.55,.457),skinAtSide,.64);
 edgeTone*=1.-.084*smoothstep(.35,.91,p.y);
 facial*=1.-.065*socket*(1.-iris)-.045*exp(-abs(p.y-.588)*52.)*(1.-smoothstep(.0,.122,x));
 facial+=vec3(.022,-.005,-.006)*exp(-pow(abs(p.y-.517)*9.,2.)-pow(abs(x-.27)*8.,2.));
 if(id==0.||id==3.||id==6.||id==11.||id==12.||id==15.||id==18.||id==21.||id==27.||id==29.){
  float beard=smoothstep(.49,.81,p.y)*smoothstep(.23,.41,x);
  float jawHair=smoothstep(.85,.96,p.y);
  float strand=sin((p.x+.035*p.y)*877.+.92*sin(p.y*70.));
  beard=max(beard,jawHair);
  edgeTone*=.94+.033*strand;
  edgeTone=mix(edgeTone,texture2D(faces,(cell+vec2(.5+sign(p.x-.5)*min(x,.381),mix(.713+.15*sin(p.y*5.-2.),.922,jawHair)))/grid,1.9).rgb,beard*.72);
 }
 float edge=smoothstep(.905,.977,p.y);
 vec3 skin=mix(edgeTone,facial,clamp(coords.z,0.,1.))*(1.-.16*edge);
 // Project the shortest hairs straight onto the temples. The density field
 // is in head space, so the roots cannot slide when the actor turns.
 if(roots.x>.001){
  float distanceToLine=roots.x-.5;
  float u=p.x+.127*p.y+.009*sin(18.*p.y+id)+.006*distanceToLine;
  float fine=sin(u*925.)*.52+sin(u*1687.+id)*.27+sin(u*2564.)*.21;
  float tufts=.032*sin(u*161.+id)+.051*sin(64.*u);
  float mask=smoothstep(-.19,.215,distanceToLine+tufts+.066*fine);
  vec3 rootTone=roots.y<.5?vec3(.195,.137,.107):roots.y<1.5?vec3(.32,.213,.146):
   roots.y<2.5?vec3(.483,.37,.242):vec3(.355,.33,.31);
  skin=mix(skin*(1.-.106*smoothstep(-.43,.04,distanceToLine)),rootTone*(1.+fine*.16),mask);
 }
 return skin;
}`;
// The cheeks wrap around the skull. The texture stays registered to the eyes and mouth.
function faceMesh(m,y,w,style,groom){
 const id=m.faceId??style,slim=id%6===1||id%6===4;
 const cheekWidth=slim?.99:1.02,jawWidth=(slim?.922:1.012)+.034*Math.cos(id*3.9);
 const eyeGap=.037+.0016*Math.sin(id*4.71);
 const rows=[
  [-.137,.025,.009,-.062],[-.136,.193,.032,-.054],[-.132,.344,.047,-.047],[-.124,.514,.064,-.037],[-.114,.678,.076,-.029],
  [-.093,.83,.089,-.018],[-.082,.854,.094,-.014],[-.076,.88,.097,-.013],[-.071,.89,.097,-.012],[-.065,.90,.097,-.011],
  [-.052,.94,.10,-.009],[-.045,.95,.101,-.008],[-.040,.962,.103,-.007],[-.036,.98,.105,-.006],
  [-.025,1,.108,-.004],[-.018,1,.109,-.002],[-.011,1,.11,-.001],[-.007,1,.11,0],[-.003,1,.11,0],[.002,1,.111,0],[.006,1,.111,.001],[.014,.99,.112,.002],[.028,1,.116,.001],
  [.05,1,.115,.003],[.078,.96,.109,.008],[.105,.78,.087,.01],[.126,.44,.05,.01],[.132,.01,.004,.01]
 ];
 // Give the transition from skin to hair enough samples along the temples.
 if(!m.distant)for(const h of [.039,.059,.069,.086,.096]){
  const j=rows.findIndex(r=>r[0]>h),l=rows[j-1],r=rows[j];
  rows.splice(j,0,mixPoint(l,r,(h-l[0])/(r[0]-l[0])));
 }
 const detail=m.distant?10:64,points=[];
 for(let j=0;j<rows.length;j++){
  if(m.distant&&j%3&&j!==rows.length-1)continue;
  const [dy,radius,depth,shift]=rows[j],ring=[];
  for(let i=0;i<detail;i++){
   const angle=TAU*i/detail;
   // Spend more vertices on the eye sockets, lips, nostrils and nose bridge.
   const a=angle-(m.distant?0:.51)*Math.sin(angle),front=Math.cos(a);
   const maxilla=lerp(cheekWidth,jawWidth,easeWalk((-dy-.035)/.081));
   const x=Math.sin(a)*w*radius*lerp(1,maxilla,sat((.048-dy)*21));
   const distance=Math.abs(x),bump=(rx,ry,cx,cy)=>Math.exp(-(((distance-cx)/rx)**2+((dy-cy)/ry)**2));
   const bridge=(.85+.082*(id%4))*(.016*bump(.013,.035,0,-.021)+.015*bump(.014,.012,0,-.037));
   const nostril=.010*bump(.009,.007,.015,-.043)-.004*bump(.005,.004,.009,-.047);
   const eyes=.009*bump(.024,.014,eyeGap,-.001)-.0058*bump(.015,.008,eyeGap,-.002);
   const bone=.0053*bump(.029,.012,eyeGap,.017)+.0065*bump(.024,.023,.049,-.03);
   const lip=.0054*bump(.027,.005,0,-.07)+.006*bump(.026,.007,0,-.082)
     +.006*bump(.032,.015,0,-.112)-.002*bump(.023,.005,0,-.093)
     +.002*bump(.004,.01,.005,-.059)-.0022*bump(.008,.011,.029,-.076);
   const lid=.0021*bump(.016,.0039,eyeGap,.004)+.0018*bump(.017,.0037,eyeGap,-.008);
   const hollow=.0036*bump(.018,.021,.063,-.059);
   // Flatten the front plane of the skull around the sockets, round out the muzzle.
   const plane=.009*bump(.032,.052,.045,.002)+.005*bump(.028,.036,.027,-.076);
   const asym=.0017*Math.sin(id*2.9)*Math.sin(a*2.4)*bump(.05,.037,.036,-.02);
   const z=shift-depth*front+Math.max(front,0)*(eyes-bridge-nostril-lip-bone-lid+hollow+asym-plane);
   const widen=1+.046*easeWalk((-dy-.05)/.045);
   // Compress the last few millimetres into the tile instead of stretching
   // a single vertical line of the portrait all the way around the temples.
   const uvx=distance*widen/(4*eyeGap);
   const u=.5+Math.sign(x)*(uvx<.345?uvx:.345+.126*(1-Math.exp(-7.94*(uvx-.345))));
   const v=sat(dy>0?.35-dy*4.53:dy<-.076?.72-(dy+.076)*4.42:.35-dy*4.869,.023,.977);
   const fade=easeWalk((front-.42)/.366)*easeWalk((.092-dy)/.026)*easeWalk((dy+.143)/.016);
   // Pack density separately from the portrait weight before interpolation.
   const density=Math.round(127*sat(.5+(dy-groom.line(a))/.043));
   const tag=2*(density+128*groom.tone);
   ring.push({p:[x,y+dy,z],uv:[14+(id%6+u)/6,(Math.floor(id/6)+v)/5,tag+fade]});
  }
  points.push(ring);
 }
 const cos=Math.cos(m.angle),sin=Math.sin(m.angle);
 for(let j=0;j<points.length;j++){
  const ring=points[j];
  for(let i=0;i<detail;i++){
   const horiz=sub(ring[(i+1)%detail].p,ring[(i+detail-1)%detail].p);
   const vert=sub(points[Math.min(j+1,points.length-1)][i].p,points[Math.max(0,j-1)][i].p);
   const [nx,ny,nz]=norm(cross(vert,horiz)),p=ring[i];
   p.vertex=[...m.point(p.p),nx*cos-nz*sin,ny,nx*sin+nz*cos,...p.uv];
  }
  if(j===0)continue;
  const prev=points[j-1];
  for(let i=0;i<detail;i++){
   const k=(i+1)%detail;
   m.data.push(...prev[i].vertex,...ring[i].vertex,...ring[k].vertex,...prev[i].vertex,...ring[k].vertex,...prev[k].vertex);
  }
 }
}
