const cyclePoses=new Map();
function cycleModel(coat,paint,step,style,far=false){
 const key=[coat,paint,step,style,far].join("/");
 if(cyclePoses.has(key))return cyclePoses.get(key);
 const m=new Geometry(),metal=0xa6aaa2,tire=0x363d38,angle=step*TAU/10;
 for(const z of [-.58,.53]){
  let prev=[0,.357,z+.33],rim=[0,.357,z+.298];
  const count=far?20:36;
  for(let j=1;j<=count;j++){
   const a=j*TAU/count,p=[0,.357+Math.sin(a)*.33,z+Math.cos(a)*.33];
   const q=[0,.357+Math.sin(a)*.298,z+Math.cos(a)*.298];
   m.material=28;m.pole(prev,p,.027,.027,tire,far?5:8);
   m.material=29;m.pole(rim,q,.009,.009,metal,5);
   if(j%2===0)m.pole([j%4?.025:-.025,.357,z],[0,.357+.299*Math.sin(a+angle),z+.299*Math.cos(a+angle)],.0026,.0026,metal,3);
   if(!far&&j===3)m.oval(0,.357+.22*Math.sin(a+angle),z+.22*Math.cos(a+angle),.014,.022,.035,0xf2a745,7);
   prev=p;rim=q;
  }
  m.pole([-.048,.357,z],[.048,.357,z],.029,.029,metal,9);
 }
 const crank=[0,.35,.04],seat=[0,.83,.21],head=[0,.81,-.44],joint=[0,.49,-.18];
 const tube=(a,b,w=.028,c=paint)=>{m.material=c===metal?29:27;m.pole(a,b,w,w,c,far?6:10);m.material=0;};
 m.material=29;
 m.pole([.055,.35,.04],[.073,.35,.04],.093,.093,0x939380,20);
 for(let j=0;j<5;j++){
  const a=angle+j*TAU/5;
  m.pole([.072,.35+.06*Math.sin(a),.04+.06*Math.cos(a)],[.075,.35+.06*Math.sin(a),.04+.06*Math.cos(a)],.017,.017,0x3f4540,7);
 }
 for(const s of [-1,1])tube([.066,.35+s*.087,.04],[.066,.357+s*.041,.53],.005,0x3f4140);
 m.material=0;
 tube([0,.357,.53],crank);tube([0,.357,.53],seat,.022);tube(crank,seat);
 tube(seat,joint,.043);tube(joint,head,.044);
 m.material=29;m.box(0,.473,-.18,.093,.069,.086,metal);
 for(const d of [.23,.28,.59,.65]){
  m.material=27;m.pole(mixPoint(joint,head,d),mixPoint(joint,head,d+.031),.0455,.0455,0xf5df9e,12);
 }
 m.material=29;
 for(const k of [-1,1]){
  m.pole([.045*k,.51,-.18],[.054*k,.51,-.18],.021,.021,0xd3c5a5,8);
  m.pole([k*.084,.875,.208],[k*.127,.875,.208],.009,.009,0xc0ad8e,6);
 }
 m.material=0;
 for(const k of [-1,1])tube([k*.027,.357,-.58],head,.018);
 tube(head,[0,1.07,-.46],.021,metal);tube([-.24,1.08,-.46],[.24,1.08,-.46],.019,metal);
 for(const k of [-1,1]){
  m.material=28;
  m.pole([k*.135,1.08,-.46],[k*.25,1.08,-.46],.023,.023,0x322921,10);
  if(!far)for(let j=0;j<8;j++)m.pole([k*(.149+.013*j),1.08,-.46],[k*(.152+.013*j),1.08,-.46],.024,.024,0x524337,9);
 }
 m.material=28;
 m.oval(0,.875,.20,.126,.049,.144,0x493d32,8);tube(seat,[0,.89,.20],.02,metal);
 m.material=29;
 for(let j=-2;j<=2;j++)m.box(j*.046,.70,.55,.018,.016,.33,metal);
 for(const k of [-1,1])tube([k*.087,.71,.67],[k*.038,.357,.53],.008,metal);
 m.material=27;m.oval(0,.61,.77,.032,.045,.019,0xb55d48,6);

 m.material=0;m.distant=far;
 m.faceId=style?residentFace(15+style):0;
 m.at(0,.915,.12);personJacket(m,0,coat,.207,style===0,style);personHead(m,0,style,0x655742,style===0);
 m.at(0,0,0);
 for(const k of [-1,1]){
  const a=angle+(k===1?0:Math.PI),foot=[k*.14,.36+.134*Math.sin(a),.035+.134*Math.cos(a)],knee=[k*.143,.61+.066*Math.sin(a),-.16+.10*Math.cos(a)];
  trousers(m,[k*.094,.91,.147],knee,foot,style%2?0x354452:0x565c4d,0,.12);
  walkingShoe(m,add(foot,[0,.047,0]),k,style,0,.025);
  const spindle=[k*.087,foot[1]-.044,foot[2]];
  tube([k*.087,.35,.04],spindle,.012,metal);
  m.material=28;m.box(foot[0],foot[1]-.058,foot[2],.125,.022,.081,tire);
  m.material=27;m.box(foot[0],foot[1]-.054,foot[2]+.042,.073,.012,.005,0xffac41);m.material=0;
  const elbow=[k*.22,1.15,-.10],hand=[k*.212,1.115,-.382];
  garmentArm(m,[k*m.outfit.shoulder,1.30,.10],elbow,hand,coat,complexions[m.faceId],style===2);
  residentGrip(m,[k*.19,1.08,-.46],[-k,0,0],[0,1,0],hand,complexions[m.faceId],.019);
 }
 m.data=new Float32Array(m.data);cyclePoses.set(key,m);return m;
}
// Both the outward and return legs add positive distance to the crank.
function pedalPhase(phase,length){
 const leg=Math.floor(phase/Math.PI),frac=phase-leg*Math.PI;
 return (leg+.5-.5*Math.cos(frac))*length*10/3.48;
}
function drawCycles(m,t){
 const routes=[[.63,1.27],[1.64,2.31],[3.56,4.45]],colors=[0x557a79,0xb16648,0x7c814b];
 routes.forEach(([a,b],i)=>{
  if(i>=outsideActivity().cycle)return;
  const phase=t*[.084,.07,.046][i]+i*2.63,u=(1-Math.cos(phase))*.5;
  const ang=lerp(a,b,u),origin=trailPoint(ang),q=trailPoint(ang+.003);
  const turn=easeWalk(.5-Math.sin(phase)*5);
  const heading=Math.atan2(q.x-origin.x,origin.z-q.z)+Math.PI*turn;
  const p=clearRoute({...origin,a:heading},"bike"+i,t,.89);
  if(Math.hypot(p.x-me.x,p.z-me.z)>64)return;
  registerPerson(p.x,p.y,p.z,ang);
  if(behindEye(p.x,p.z,3))return;
  const pedal=pedalPhase(phase,(b-a)*lake().rx)+i;
  const frame=Math.floor(pedal),model=j=>cycleModel(residents[i+1].coat,colors[i],j%10,i+1,Math.hypot(p.x-me.x,p.z-me.z)>12);
  m.between(model(frame),model(frame+1),pedal-frame,p.x,p.y+.045,p.z,heading);
 });
}
function toggleCycle(){
 if(me.chair||me.driving||trophy||!life.owned.includes("skladak")||me.aboard||me.room||phase!=="idle"||book.open||inMenu)return;
 me.cycling=!me.cycling;keys.clear();resetStick();sceneTick=-1;
 if(me.cycling)sound.tone(1130,865,.15,.065);
 say(me.cycling?"Wsiadasz na składak. Kieruj tak jak podczas chodzenia.":"Składasz rower i idziesz pieszo.");save();updateHUD();
}
