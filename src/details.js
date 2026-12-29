// The upper right of the clothing atlas is reserved for hair and camera parts.
function paintDetails(g){
 const random=seeded(826931);
 ["#36251f","#754631","#b0906a","#90897d"].forEach((color,i)=>{
  g.fillStyle=color;g.fillRect(1024+i*256,0,256,512);
 });
 g.save();g.translate(1024,512);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
 rect(0,0,1024,512,"#222520");
 for(let i=0;i<37000;i++){
  const x=random()*1024,y=random()*512;
  disc(x,y,random()*2,random()<.58?"#141915":"#373939");
 }
 const chrome=g.createLinearGradient(0,0,0,109);
 for(const [a,c] of [[0,"#535953"],[.12,"#ddd9c9"],[.86,"#989d97"],[1,"#353c38"]])chrome.addColorStop(a,c);
 rect(0,0,1024,105,chrome);
 for(let i=0;i<2;i++){
  const x=i*512;
  rect(x+19,22,101,63,"#141815");rect(x+26,29,86,48,"#465958");
  rect(x+34,32,63,7,"#b8c2bb");disc(x+471,48,11,"#91382a");
  for(let j=0;j<12;j++)rect(x+144+j*4,41,2,17,"#252825");
  for(let j=0;j<3;j++){disc(x+458,165+j*62,22,"#696d68");disc(x+458,162+j*62,18,"#151819");}
 }
 rect(60,125,350,330,"#101412");rect(69,134,332,312,"#324646");
 g.fillStyle="#d5cdaf";g.font="bold 27px sans-serif";g.fillText("1/250   F5.6    ISO 100",83,420);
 for(let i=0;i<4;i++){const x=i%2?343:106,y=i<2?194:333;rect(x,y,22,3,"#d4ded2");rect(x,y,3,i<2?20:-20,"#d4ded2");}
 rect(946,109,66,379,"#20231f");
 for(let i=0;i<14;i++)rect(948+i*4,121,2,355,"#434842");
 rect(540,125,90,35,"#c0beb1");rect(546,131,78,22,"#434744");
 g.fillStyle="#aaa995";g.font="bold 24px sans-serif";g.fillText("35 mm",827,468);
 g.restore();
}
function compactCamera(m,hand,raised){
 const old=m.material;
 const centre=add(hand,[-.068,raised?.037:-.046,-.057]);
 const point=(x,y,z)=>add(centre,[x,y,z]);
 m.material=10;
 m.box(centre[0],centre[1]-.047,centre[2],.163,.095,.052,0x353934);
 m.box(centre[0]-.008,centre[1]+.045,centre[2],.061,.017,.041,0x6a726e);
 for(const k of [-1,1]){
  const side=k<0?1:0;
  for(const [u,v] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   const p=m.point(point((u-.5)*.164,(.5-v)*.095,.0265*k));
   const a=m.angle;
   m.data.push(...p,-Math.sin(a)*k,0,Math.cos(a)*k,32+.5+(side+.02+u*.96)*.25,.25+(.02+v*.96)*.25,1);
  }
 }
 const lens=(z,r,next,s,c)=>m.pole(point(-.009,0,z),point(-.009,0,next),r,s,c,m.distant?7:20);
 lens(-.026,.047,-.034,.046,0xb6b8ad);
 lens(-.034,.044,-.066,.042,0x252928);
 lens(-.066,.043,-.071,.041,0x777e81);
 lens(-.071,.039,-.075,.037,0x1d1f1f);
 lens(-.075,.032,-.076,.03,0x214151);
 lens(-.076,.021,-.077,.018,0x131823);
 if(!m.distant){
  for(let j=0;j<20;j++){
   const a=j*TAU/20,edge=z=>point(-.009+.043*Math.sin(a),.043*Math.cos(a),z);
   m.pole(edge(-.039),edge(-.064),.0014,.0014,0x525451,4);
  }
  m.oval(...point(.002,.011,-.078),.008,.005,.0015,0xa0bdd0,6);
 }
 m.pole(point(.053,.046,0),point(.053,.052,0),.011,.011,0xb7b9b1,10);
 m.material=old;
}
