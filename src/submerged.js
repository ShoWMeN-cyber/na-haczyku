// Macroscopic view of the same rig and visitor that move the float.
const deepSky=`precision highp float;
varying vec2 uv;
uniform float clock,daylight,depth;
uniform sampler2D detail;
float caustic(vec2 p){return texture2D(detail,p*.0023).r;}
void main(){
 vec2 q=uv*.5+.5;
 float t=clock*.14;
 float shafts=caustic(vec2(uv.x*13.-uv.y*5.+t,t))*caustic(vec2(uv.x*6.-uv.y*2.+t*.4,-t*.21));
 vec3 c=mix(vec3(.032,.132,.134),vec3(.113,.414,.415),q.y);
 float sky=smoothstep(.69,1.08,q.y);
 float ca=caustic(vec2(uv.x*4.+t,16./(1.3-uv.y)-t));
 float shaft=uv.x+uv.y*.42+t*.47;
 float rays=.4+.33*sin(shaft*12.)+.15*sin(shaft*25.)+.08*sin(shaft*33.);
 c+=vec3(.22,.26,.18)*shafts*q.y*q.y+sky*vec3(.26,.39,.27)*ca+.14*rays*q.y;
 c=mix(vec3(.054,.227,.226),c,smoothstep(.24,.76,q.y));
 c*=.43+.75*daylight*exp(-.099*depth);
 c*=1.-.19*dot(uv,uv);
 gl_FragColor=vec4(c,1.);
}`;
function deepView(){return !!cast&&!trophy&&cast.scope&&["wait","bite","fight"].includes(phase)&&!cast.netted&&!cast.snagged&&!cast.scooping;}
function deepLens(c){
 const size=c.fish?sat(.28+.204*Math.cbrt(c.fish.mass),.32,.93):.32;
 const aspect=cv.clientWidth/cv.clientHeight||1,d=Math.max(.485,.80*size)/Math.min(1,aspect*1.52);
 return {size,eye:[-.023,.085,d],target:[.274*size,-.017,0],fov:1.04};
}
function hookModel(m,x,y,z,t,c,scale=1){
 const p=(a,b,d=0)=>[x+a*scale,y+b*scale,z+d*scale],tube=(a,b,r,s,color)=>m.pole(a,b,r*scale,s*scale,color,7);
 m.material=29;
 const bend=handCurve([p(0,.044),p(0,.008),p(.003,-.012),p(.022,-.014),p(.03,.003)]);
 for(let j=0;j<11;j++)tube(bend(j/11),bend((j+1)/11),.00165,j===10?.00013:.00165,0x596566);
 tube(p(.029,.002),p(.024,-.006),.0004,.0013,0x9ca5a3);
 for(let j=0;j<9;j++){
  const eye=a=>p(.004*Math.cos(a*TAU/9),.048+.004*Math.sin(a*TAU/9));tube(eye(j),eye(j+1),.0012,.0012,0xa7ac9a);
 }
 m.material=0;
 if(c.method==="spin"||c.bait==="błystka"){
  const s=Math.sin(t*9);
  m.oval(...p(.003*s,.016,.005),(.008+.01*Math.abs(s))*scale,.036*scale,.006*scale,0xe5d598,14);
  m.oval(...p(.004,.003,.011),.005*scale,.008*scale,.001*scale,0xcc4425,9);
 }else if(c.live){
  const pos=p(.042,.006,0);swimmingFish(m,"ukleja",...pos,-Math.PI/2+.24*Math.sin(t*7),.095*scale,t);m.at(0,0,0);
 }else if(c.bait==="robak"){
  const body=Array.from({length:25},(_,j)=>{
   const u=j/24;return p(.012+Math.sin(u*6.28+.3)*.016+.015*Math.sin(t*4+u*5)*u*u,.024-u*.081,.007+.008*Math.cos(u*8+t*1.72));
  });
  for(let i=1;i<body.length;i++)tube(body[i-1],body[i],.0053,.0047-i**7/24**7*.004,i%2?0xa64e3c:0xc27258);
 }else for(let i=0;i<3;i++)m.oval(...p(.008+i*.005,.021-i*.013,.005),.011*scale,.01*scale,.008*scale,c.bait==="kukurydza"?0xfac23c:0xe9d5a5,10);
}
// Skinning the lateral line keeps the UVs fixed as the spine bends.
const reefCache=new Map();
function riverModel(e){
 const key=e.id+(e.myth||"");
 if(reefCache.has(key))return reefCache.get(key);
 const m=new Geometry();showFish(m,{...e,mass:6},1,1.5,0,true);
 const v=new Float32Array(m.data.slice(0,m.fishEnd));
 for(let i=0;i<v.length;i+=9){v[i]/=.93;v[i+1]=(v[i+1]+.086)/.93;v[i+2]=(v[i+2]+fishDistance({...e,mass:6},1.5))/.93;}
 if(reefCache.size>8)reefCache.clear();reefCache.set(key,v);return v;
}
function visitor(m,e,x,y,z,size,heading,t,effort){
 const b=riverModel(e),sn=Math.sin(heading),cs=Math.cos(heading);
 const beat=t*(4.4+5*effort);
 for(let i=0;i<b.length;i+=9){
  const u=b[i]+.417,w=b[i+2],tail=sat((u-.38)*2),fins=tail*tail;
  const breath=.009*Math.sin(t*6)*Math.exp(-((u-.19)**2)*780);
  const a=u*size,h=b[i+1]*size,side=size*(w+Math.sin(beat-u*5.2)*(.032+.11*effort)*fins+breath*Math.sign(w));
  m.data.push(x+a*cs-side*sn,y+h,z+a*sn+side*cs,b[i+3]*cs-b[i+5]*sn,b[i+4],b[i+3]*sn+b[i+5]*cs,b[i+6],b[i+7],b[i+8]);
 }
}
function reefFloor(){
 return animalMesh("riverbed"+life.lake,m=>{
  const r=seeded(544+life.lake);
  m.material=1;
  const point=(i,j)=>{const x=i*.3,z=j*.3;return [x,.013*Math.sin(5*x+z*2)+.034*Math.cos(z*5+x)*sat(-z)+.16*sat(-z-1.6)*Math.sin(2.2*x+z)+.057*Math.max(0,-z-1),z];};
  for(let i=-16;i<16;i++)for(let j=-19;j<4;j++)m.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),[0xa8976d,0x897850,0x82858a][life.lake],.84+.21*r());
  m.material=26;for(let i=0;i<248;i++){
   const x=r()*4-2,z=r()*3.24-2.84,d=.009+(.063+.15*sat(-z-1))*r()**4*(life.lake===2?1.84:.93);
   m.oval(...point(x/.3,z/.3),d,d*(.25+.53*r()),d*(.74+.58*r()),(life.lake===2?[0x647881,0x868988,0x999e9c,0x424d50]:[0x777569,0x928563,0xb6ab8e,0x544e3a])[i%4],6);
  }
  m.material=0;
  for(let i=0;i<[54,72,17][life.lake];i++){
   const x=(r()<.5?-1:1)*(.34+r()*1.8),z=-.49-r()*2.5;
   for(let j=0;j<4;j++){
    const height=.16+r()**2*.91,p=r()*6.28;
    const blade=(u,k)=>[x+.111*u*Math.sin(4*u+p)+.08*u+k*.022*(1-u),-.042+height*u,z+.12*Math.cos(p)*u];
    for(let n=0;n<11;n++)m.quad(blade(n/11,-1),blade(n/11,1),blade((n+1)/11,1),blade((n+1)/11,-1),[0x5e803f,0x858949,0x46724c][i%3],.51+n*.061);
   }
  }
 });
}
function underwaterScene(c,t){
 const m=new Geometry(true),size=deepLens(c).size;
 const margin=Math.max(.16,(c.bottomDepth||2)-(c.baitMeters||.45));
 m.instance(reefFloor(),0,-margin,0,0);
 const wait=c.bite-c.age,grab=phase!=="wait",tap=tapping(c);
 const tug=(c.twitch?.055*Math.exp(-Math.abs(c.age-c.pulseAt-.18)*6):0);
 const x=tug+tap*.022+.006*Math.sin(t*2.7),y=tug*.6+.007*Math.cos(t*2.16)-.025*tap;
 m.pole([-.04,2,0],[x,y+.047,0],.00091,.00088,0xc0e7e5,6);
 hookModel(m,x,y,0,t,c);
 if(c.fish){
  const approach=sat(wait/Math.max(1,c.bite-.52)),examine=Math.sin(approach*Math.PI),rush=grab?Math.abs(c.run||0):0;
  const yaw=grab?.33*Math.sin(t*3)+.45*(c.run||0):-1.25*examine+.1*Math.sin(t*4);
  const shy=c.disturbed?.46*Math.exp(-Math.abs(c.age-c.pulseAt-.42)*2.5):0;
  const retreat=c.retreat==null?0:.15*sat(1-(c.age-c.retreat)/1.45);
  const flee=c.escape==null?0:1.27*(c.age-c.escape);
  const dx=grab?.008:.013+.42*approach+.08*examine-.061*tap+shy+retreat+flee;
  visitor(m,c.fish,x+dx,y+.016+examine*.068,zForVisit(approach),size,yaw,t,grab?.64+rush*.38:.22+approach*.43);
 }else visitor(m,{id:lake().fish[0],mass:.4},-.21+Math.sin(t)*.5,.04,-.48,.35,.1,t,.28);
 for(let j=0;j<63;j++){
  const px=.86*Math.sin(37*j+t*.036),py=((j*.476+t*.024)%1.3)-.57,pz=.31-.23*(j%9);
  const d=.00074+.0011*(j%3);m.tri([px,py,pz],[px+d,py+d,pz],[px+d,py,pz],0x93bdad);
 }
 return m.finish();
}
function zForVisit(u){return -.63*u*u-.14*Math.sin(Math.PI*u);}
function renderBelow(engine,mesh,t){
 const gl=engine.gl,s=engine.deep,u=engine.surface.u;
 const {eye,target,fov}=deepLens(cast),front=norm(sub(target,eye)),rightv=norm(cross(front,[0,1,0])),upv=cross(rightv,front),h=Math.tan(fov*.5);
 const light=sat(Math.sin((life.time-5)*Math.PI/16),.14,1),depth=cast.baitMeters||.5;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,engine.width,engine.height);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(s.p);
 gl.uniform1i(s.u.detail,3);gl.uniform1f(s.u.clock,t);gl.uniform1f(s.u.daylight,light);gl.uniform1f(s.u.depth,depth);
 gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.bindBuffer(gl.ARRAY_BUFFER,engine.full);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(engine.surface.p);
 gl.uniform1f(u.mode,0);gl.uniform1f(u.mirror,1);gl.uniform1f(u.clock,t);gl.uniform1f(u.lighting,.34+.61*light);gl.uniform1f(u.daylight,light);
 gl.uniform4f(u.seasonal,1,0,0,depth);gl.uniform4f(u.weather,0,0,0,.2);
 gl.uniform3f(u.fire,0,80,0);gl.uniform3f(u.square,0,80,0);gl.uniform3f(u.ambient,1.09,1.13,1.08);gl.uniform3f(u.sun,-.31,.84,.42);
 gl.uniform2f(u.lens,h*engine.width/engine.height,h);
 for(const [k,v] of Object.entries({eye,front,rightv,upv}))gl.uniform3fv(u[k],v);
 for(const [k,n] of Object.entries({reflection:0,foliage:1,shadeMap:2,detail:3,faces:4,materials:5,scenery:6,wardrobe:7}))gl.uniform1i(u[k],n);
 engine.draw(engine.entities,engine.load(engine.entities,mesh,true));
}
