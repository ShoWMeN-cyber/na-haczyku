function depthAt(x,z){return lakeWater(x,z)?-lakeBed(ratio(x,z)):0;}
function schools(t,x,z,range=13){
 const out=[],grid=8;
 // Near the main pier the shallows shelter a small, easily observed shoal.
 const local=eligibleFish(.18,false);
 for(let j=0;j<4&&local.length;j++){
  const a=t*.44-j*.27,X=2.3*Math.sin(a)-.82,Z=v.tip-3.52+(1.25+.15*j)*Math.cos(a),
   dist=Math.hypot(X-x,Z-z);
  if(dist<range&&fishingWater(X,Z,.16))out.push({id:local[0],x:X,z:Z,dist,y:.22+j*.04,size:.37+.06*(j%2),a:Math.atan2(2.3*Math.cos(a),(1.25+.15*j)*Math.sin(a))});
 }
 // Repeatable world-space shoals. Moving the boat reveals the next cells.
 for(let i=Math.floor((x-range-4)/grid);i<=Math.floor((x+range+4)/grid);i++){
  for(let j=Math.floor((z-range-4)/grid);j<=Math.floor((z+range+4)/grid);j++){
   const rand=seeded(Math.imul(i,260003)^Math.imul(j,43789)^lake().seed*761);
   const cx=(i+.18+.64*rand())*grid,cz=(j+.18+.64*rand())*grid,start=TAU*rand();
   const shoal=eligibleFish(1-ratio(cx,cz),true);if(!shoal.length)continue;
   const id=shoal[Math.floor(rand()*shoal.length)],turn=.25+rand()*.32;
   const size=.25+.23*rand(),shallow=rand()<.72;
   for(let h=0;h<3;h++){
    const a=turn*t+start-.34*h,r=1.6+rand()*1.75,X=cx+Math.sin(a)*r,Z=cz+Math.cos(a)*r;
    const dist=Math.hypot(X-x,Z-z),depth=depthAt(X,Z);
    if(depth<.32||dist>range||!fishingWater(X,Z,.13))continue;
    const y=Math.min(depth-.11,(shallow?.24+rand()*.29:depth*.66)+.07*Math.sin(a*3));
    out.push({id,x:X,z:Z,y,dist,size:size*(1-.12*h),a:Math.PI/2-a});
   }
  }
 }
 return out.sort((a,b)=>a.dist-b.dist);
}
function pingLake(){
 const echoes=schools(elapsed,me.x,me.z,8);
 shoreEcho.push({depth:depthAt(me.x,me.z),echoes});
 if(shoreEcho.length>80)shoreEcho.shift();
}
function drawEcho(){
 const c=$("echo"),g=c.getContext("2d");if(!g)return;
 const cur=shoreEcho.at(-1),d=cur?.depth??depthAt(me.x,me.z),max=[8,6,12][life.lake];
 const py=n=>58+n*135/max;
 const bg=g.createLinearGradient(0,0,0,216);bg.addColorStop(0,"#102d31");bg.addColorStop(1,"#164753");
 g.fillStyle=bg;g.fillRect(0,0,360,216);
 g.fillStyle="#a9dcd4";g.font="bold 17px sans-serif";g.textAlign="left";
 g.fillText(L("SONDA","SONAR")+"   /   8 m",15,33);g.textAlign="right";g.fillStyle="#ffe0a2";g.font="bold 27px sans-serif";
 g.fillText(d.toFixed(1)+" m",344,35);
 for(let i=0;i<=4;i++){
  const y=py(max*i/4);g.fillStyle="#a3d8d733";g.fillRect(12,y,296,1);
  g.fillStyle="#cbe2d9";g.font="16px sans-serif";g.fillText(String(i*max/4),342,y+5);
 }
 const w=3.68;
 shoreEcho.forEach((s,i)=>{
  const x=306-(shoreEcho.length-1-i)*w,y=py(s.depth);
  g.fillStyle="#df885778";g.fillRect(x,y,w+.5,201-y);g.fillStyle="#ffbd6d";g.fillRect(x,y,w+.5,3);
  for(const p of s.echoes){
   const h=py(Math.min(s.depth-.12,p.y+p.dist*.038));
   g.fillStyle=p.dist<4?"#ffee90":"#8cdbc9a6";g.fillRect(x,h,w,1.9+p.size*4);
  }
 });
 g.fillStyle="#b9fff0";g.fillRect(309,56,1.5,145);
}
function drawBathymetry(g,px,pz,scale,contour){
 if(!depthLayer)return;
 const max=[7.5,5.4,11][life.lake],l=lake();
 for(let m=.5;m<max;m+=.5){
  const r=.998-(m-.09)/max;if(r<.03)continue;
  contour(r);g.fillStyle="#05446118";g.fill();g.strokeStyle=m%1?"#eefbfa30":"#d6f5eb87";g.lineWidth=.85;g.stroke();
 }
 g.textAlign="center";g.font="bold 12px system-ui";
 for(let m=1;m<max;m+=scale<1.6?3:2){
  const [x,z]=polar(l,-1.03,.998-(m-.09)/max);if(!lakeWater(x,z))continue;
  g.fillStyle="#13393e";g.fillRect(px(x)-15,pz(z)-9,30,17);
  g.fillStyle="#e0faf0";g.fillText(m+" m",px(x),pz(z)+4);
 }
}
function mapRetreat(g,px,pz,pins){
 if(housing()!=="owned")return;
 const p=retreat(),pt=p.at(0,-8),dock=p.at(0,8),x=px(pt.x),z=pz(pt.z);
 g.strokeStyle="#81492c";g.lineWidth=4;g.beginPath();g.moveTo(x,z);g.lineTo(px(dock.x),pz(dock.z));g.stroke();
 g.fillStyle="#883a20";g.strokeStyle="#fff8d8";g.lineWidth=1.6;
 g.beginPath();g.moveTo(x-12,z-2);g.lineTo(x,z-13);g.lineTo(x+12,z-2);g.lineTo(x+10,z+10);g.lineTo(x-10,z+10);g.closePath();g.fill();g.stroke();
 g.fillStyle="#fff1d2";g.fillRect(x-3,z,6,10);
 pins.push({id:"retreat",x,z});
}
function mapIntro(html){
 const label=depthLayer?L("Ukryj głębokości","Hide depths"):L("Pokaż głębokości","Show depths");
 const y=depthAt(me.x,me.z);
 return html.replace('</div><h3>',btn(label,"depth")+'</div><p class="depthLabel">'+L("Głębokość","Depth")+' · 0–'+(-lakeBed(0)).toFixed(1)+' m'+(y?'   /   '+L("Tutaj","Here")+' '+y.toFixed(1)+' m':'')+'</p>'+
 (housing()==="owned"?homeRow():row(L("Własna przystań","Private jetty"),L("Kup domek na placu, aby odblokować prywatny pomost.","Buy the cottage at the square for a private pier."),btn(L("Oferta · 650 zł","Details · 650 zł"),"shopDoor|cottage",me.aboard||phase!=="idle")))+'<h3>');
}
function secondMesh(m,t){
 const s=life.spare,angle=Math.atan2(s.x-me.x,me.z-s.z),k=s.number===1?1:-1;
 const base=add([me.x,me.aboard?.43:me.y,me.z],add(mul(F(angle),1.04),mul(R(angle),.52*k)));
 m.at(...base,angle);const h=me.chair?.57:.86;
 const flex=s.alert?.13*Math.sin(23*t):.013*Math.sin(t*2.7);
 m.material=39;
 for(const u of [-1,1])m.pole([.18*u,0,.1],[0,h+.04,-.32],.022,.02,0x444b46);
 m.pole([0,h-.19,.28],[0,h+.04,-.38],.032,.023,0xb38349);
 m.pole([0,h+.04,-.38],[0,h+.44,-1.62],.022,.014,0x36554a);
 const end=[0,h+.69+flex,-2.62];
 m.pole([0,h+.44,-1.62],end,.014,.006,0xa3692b);
 m.oval(0,h-.135,-.18,.081,.083,.086,0x494941,12);
 m.pole([0,h-.135,-.23],[0,h-.135,-.34],.067,.064,0xc0ad7b,14);
 for(let j=0;j<5;j++)m.pole([0,h-.135,-.25-.017*j],[0,h-.135,-.257-.017*j],.068,.068,0x707d70,12);
 m.pole([0,h-.13,-.19],[.11,h-.13,-.19],.012,.01,0xd4b877,8);
 m.pole([.11,h-.13,-.19],[.118,h-.18,-.25],.01,.009,0xb19d71,8);
 m.pole([.118,h-.18,-.25],[.18,h-.18,-.25],.019,.016,0x433425,8);
 for(let j=1;j<=5;j++){
  const a=j<3?mixPoint([0,h+.04,-.38],[0,h+.44,-1.62],j/3):mixPoint([0,h+.44,-1.62],end,(j-3)/2);
  const r=.021-.0018*j,ring=u=>add(a,[r*Math.cos(u),-.032+r*Math.sin(u),0]);
  m.pole(a,add(a,[0,-.024,0]),.005,.004,0xb69765);
  for(let n=0;n<8;n++)m.pole(ring(n*TAU/8),ring((n+1)*TAU/8),.0025,.0025,0xcab993,3);
 }
 m.box(0,h-.08,-.32,.097,.14,.12,0x161f21);
 m.material=22;m.oval(0,h+.085,-.25,.029,.026,.027,s.alert?0xff5420:0x75eeae);m.material=0;
 const tip=m.point(end),u=sat(s.age/.49),p=[lerp(tip[0],s.x,u),lerp(tip[1],s.alert?-.07:.05,u)+Math.sin(u*Math.PI)*1.6,lerp(tip[2],s.z,u)];
 m.at(0,0,0);looseLine(m,tip,p,0xcac9a9,.12);m.pole(p,add(p,[0,.19,0]),.022,.015,0xff882f);
 if(s.alert)m.ring(s.x,.035,s.z,.24+(t%1)*.49,.018,0xf5ebca);
}
function expeditionScene(m,t){
 m.material=0;m.at(0,0,0);
 if(!inMenu){
  if(releaseTime>=1.10&&releaseTime<=1.78&&trophy){
   const {eye,target}=eyeCamera(),p=add(eye,mul(sub(target,eye),fishDistance(trophy,cv.clientWidth/cv.clientHeight||1)+.105));
   const u=releaseTime-1.10;
   m.ring(p[0],.024,p[2],.18+u*.88,.013-.014*u,0xb5cbc1);
   if(u>.15)m.ring(p[0],.021,p[2],.13+(u-.15)*.71,.008,0x91b1ad);
  }
  if(me.chair)fishingChair(m);
  if(life.spare)secondMesh(m,t);
  const list=schools(t,me.x,me.z,12);
  for(const p of list.filter(p=>!behindEye(p.x,p.z,.8)).slice(0,eng.mobile?7:12))swimmingFish(m,p.id,p.x,-p.y,p.z,p.a,p.size,t);
 }
 if(!isIce()&&life.time>5&&life.time<21&&weatherAt().storm<.5)waterfowl(m,t);
 woodland(m,t);
 if((life.time>19.65||life.time<5)&&weatherAt().rain<.22){
  m.material=22;m.at(0,0,0);
  for(let j=0;j<35;j++){
   const [x,z]=polar(lake(),1.56+.31*Math.sin(j*4.85)+.02*Math.sin(t+j),1.03+.035*Math.cos(j));
   const b=.011+.022*(.5+.5*Math.sin(t*3+j));m.oval(x,.62+landY(x,z)+.23*Math.sin(t+j),z,b,b,b,0xedfa76,4);
  }
 }
 m.material=0;m.at(0,0,0);
}
