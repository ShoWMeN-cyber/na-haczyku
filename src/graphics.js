const sceneVS=`attribute vec3 pos,nor,col;uniform vec3 eye,front,rightv,upv;uniform vec2 lens;uniform float mirror,clock,mode;varying vec3 wp,wn,wc;varying float mat;
uniform vec4 weather,voice;
varying vec2 roots;
void main(){roots=vec2(0.);wp=pos;wn=nor;wc=col;mat=floor(col.r*.5);wc.r-=2.*mat;
 if(mode>1.5){
  float height=nor.y/max(1.,col.z),phase=clock*.83+pos.x*.36+pos.z*.19;
  float gust=sin(phase)+.35*sin(phase*2.45+nor.x);
  wp+=rightv*nor.x+vec3(.019*gust*nor.y*height*(.21+weather.w),nor.y,.008*gust*nor.y*height);
  wn=vec3(nor.x/max(1.,col.z),height,0.);wc=vec3(nor.z,col.x,col.y);}
 else{float sway=max(0.,length(nor)-1.);if(sway>.001){float gust=sin(clock*1.6+pos.z*.51+pos.x*.24)*.064+sin(clock*.67+pos.x*.8)*.042;wp.xz+=sway*vec2(gust,gust*.46)*(.52+weather.w*2.9);}}
 if(mode<.5&&mat>13.5&&mat<14.5){
  float h=1.-fract(wc.y*4.);
  wp.xz+=vec2(.068,.035)*sin(clock*1.7+wp.z*1.08+wp.x*.86)*h*h*(.22+weather.w);
 }
 if(mode<.5&&mat>31.5&&mat<37.5){
  vec2 texel=floor(wc.gb*.5);
  wc.gb-=texel*2.;
  roots=texel/vec2(1024.,512.)-vec2(0.,1.);
 }
 if(mode<.5&&((mat>23.5&&mat<24.5)||(mat>26.5&&mat<30.5)||(mat>37.5&&mat<42.5))){
  vec2 uv=floor(wc.gb*.5);
  wc.gb-=2.*uv;roots=uv/512.-6.;
 }
 if(mode<.5&&mat>4.5&&mat<5.5&&wc.g>1.){
  vec2 meshUV=floor(wc.gb*.5);
  wc.gb-=2.*meshUV;
  roots=vec2(meshUV.x-1.,meshUV.y)/255.;
 }
 if(mode<.5&&mat>6.5&&mat<7.5){
  float groom=floor(wc.z*.5);
  roots=vec2(mod(groom,128.)/127.,floor(groom/128.));
  wc.z-=2.*groom;
  vec2 cell=wc.xy*vec2(6.,5.);
  float id=floor(cell.x)+6.*floor(cell.y);
  if(abs(voice.x-id)<.1)wp.y-=voice.y*.0065*smoothstep(.64,.97,fract(cell.y))*wc.z;
 }
 if(mode<.5&&mat>44.5&&mat<47.5){
  if(mat<45.5){
   float u=wc.r,v=pos.x,advance=u*3.58-clock*(pos.x>6.&&pos.x<10.3?5.55:6.16);
   float pulse=sin(v*5.7+advance)*.038+.026*sin(v*13.8-advance*1.72)+.013*sin(v*26.7+advance*3.13);
   wp.y+=pulse*(.26+u);
   wp.x+=u*(.063*sin(advance+v*3.3)+.039*sin(advance*2.7+v));
   wp.z+=u*pulse*.95;
   wp.y-=.11*(1.-wc.b)*u*(.65+.35*sin(19.*v+advance));
   wp.x+=u*(wc.g-.5)*(1.-wc.b)*(.10*sin(2.4*advance+v)+.03);
  }else if(mat<46.5){
   float f=sin(pos.x*8.6+clock*5.1+pos.z*3.5)+.6*sin(pos.x*15.3-clock*6.2-pos.z*9.8);
   wp.y+=wc.r*(f*.096+.06*sin(clock*11.3+pos.z*17.));
   wp.z+=.159*sin(pos.x*6.4+clock*3.8)+.128*sin(pos.z*5.2+pos.x*3.3-clock*2.9);
  }else{
   float speed=1.46+wc.g*2.20;
   float age=fract(clock*4.905/speed+wc.r);
   wp.y+=speed*speed/4.905*age*(1.-age);
   wp.x+=(wc.r-.5)*age*.78;
   wp.z+=age*(.28+wc.g*.67);
  }
 }
 vec3 p=vec3(wp.x,wp.y*mirror,wp.z)-eye;float d=dot(p,front);gl_Position=vec4(dot(p,rightv)/lens.x,dot(p,upv)/lens.y,d*1.00020-.12,d);}`;
const skyVS=`attribute vec2 pt;varying vec2 uv;void main(){uv=pt;gl_Position=vec4(pt,0.,1.);}`;
const roomFS=`precision highp float;varying vec3 wp,wn,wc;varying float mat;uniform vec3 eye;uniform float daylight;
${faceShader}
${materialShader}
uniform sampler2D scenery;
uniform float cloudiness;
uniform vec4 cupShadow;
float spot(vec2 d,float r){return exp(-dot(d,d)/(r*r));}
float grain(vec2 p){return fract(sin(dot(p,vec2(37.1,17.7)))*1315.23);}
void main(){vec3 n=normalize(wn),c=wc;vec3 lamp=vec3(-.72,2.25,-.42)-wp;
 vec2 uv=projectUV(wp,n);
 if(wp.z< -5.){
  vec3 ray=normalize(wp-eye);
  vec2 lakeUV=vec2(.5+ray.x*.48,.744-ray.y*.68);
  vec3 outside=texture2D(scenery,clamp(lakeUV,.005,.998)).rgb;
  outside=mix(outside,vec3(relief(outside)),cloudiness*.7);
  c=outside*mix(vec3(.13,.21,.33),vec3(1.22,1.20,1.11),daylight)*(1.-cloudiness*.32);
  gl_FragColor=vec4(c,1.);return;
 }
 vec3 windowDir=vec3(-1.3,1.72,-3.7)-wp;
 float windowLight=daylight*(1.-cloudiness*.36)*(.32+.68*max(dot(n,normalize(windowDir)),0.))/(1.+.065*dot(windowDir,windowDir));
 float warm=(.43+.57*abs(dot(n,normalize(lamp))))/(1.+dot(lamp,lamp)*.19);
 float bounce=.32+.13*n.y+.07*daylight;
 vec3 viewDir=normalize(eye-wp);
 float skylight=daylight*(1.-.65*cloudiness);
 vec2 pane=wp.xy+vec2(-.23,.39)*(wp.z+3.68)-vec2(-1.3,1.72);
 vec2 frame=1.-smoothstep(vec2(1.13,.53),vec2(1.53,.81),abs(pane));
 float patch=frame.x*frame.y*smoothstep(.03,.13,abs(pane.x))*smoothstep(.02,.12,abs(pane.y-.12));
 vec3 light=vec3(1.,.86,.71)*bounce+vec3(.68,.53,.37)*warm+vec3(.51,.65,.76)*windowLight;
 if(mat>39.5&&mat<40.5)c=wc*(.57+1.35*fineGrain(2.,roots*2.));
 else if(mat>37.5&&mat<38.5)c=wc*(.69+.87*relief(surfaceTex(6.,roots*3.1)));
 else if(mat>11.5&&mat<12.5)c=shirtColor(wc);
 else if(mat>12.5&&mat<13.5)c=strandColor(wc)*(.96+.128*n.y);
 else if(mat>17.5)c=wc;
 else if(mat>16.5)c*=.92+.19*relief(surfaceTex(6.,uv*3.2));
 else if(mat>15.5)c=texture2D(wardrobe,wc.xy).rgb;
 else if(mat>1.5&&mat<3.5){
  vec3 board=mix(surfaceTex(4.,uv*vec2(.67,1.2)),fineTex(3.,uv*vec2(1.13,2.1)),.43);
  c=mix(c,board*wc*vec3(1.91,2.77,3.8),.85);
 }else if(mat>10.5){
  c*=surfaceTex(5.,uv*.51)*vec3(1.16,1.28,1.44);
 }else if(mat>8.5&&mat<9.5)c=surfaceTex(7.,wc.xy)*1.21;
 else if(mat>6.5&&mat<7.5)c=faceColor(wc)*1.025+vec3(.013,.012,.014);
 else if(mat>5.5&&mat<6.5)c=textile(c,uv);
 else if(mat<.5&&wc.r>wc.b*1.35&&wc.g<.62)c*=.46+1.47*relief(surfaceTex(4.,uv));
 if(mat<.5)c*=.82+.31*fineGrain(5.,uv*2.);
 if(mat>6.5&&mat<7.5)light=mix(light,vec3(1.,.96,.935)*(.81+.16*daylight),.32);
 light+=vec3(.26,.205,.117)*patch*skylight*max(.0,dot(n,normalize(windowDir)));
 c*=light;
 if(mat>12.5&&mat<13.5)c+=hairSheen(n,viewDir,normalize(windowDir),c)*(.32+skylight);
 if(mat>4.5&&mat<5.5){
  c=mix(c,wc*vec3(.97,.924,.92),.20);
  c*=vec3(.99,.961,.954)*(.93+.07*n.y);
  c*=.98+.04*grain(floor((wp.xy+wp.zy)*400.));
 }
 if((mat>6.5&&mat<7.5)||(mat>4.5&&mat<5.5)){
  vec3 skin=mat>6.5?faceColor(wc):skinDetail(wc);
  vec3 key=normalize(lamp+vec3(-.72,-.54,.6));
  vec3 lit=skinLight(skin,n,viewDir,key,vec3(.497,.462,.457)+.088*skylight,vec3(.575,.497,.428));
  // Diffuse sky fill from the back window, with a warmer bounce from the tabletop.
  lit+=skin*vec3(.17,.199,.228)*windowLight*max(0.,dot(n,normalize(windowDir)));
  lit+=skin*vec3(.079,.042,.022)*max(0.,-n.y);
  float rim=pow(1.-min(1.,abs(dot(n,viewDir))),2.);
  c=mix(c,lit,.8)+vec3(.15,.16,.165)*rim*windowLight;
  c*=.98+.038*grain(floor((wp.xy+wp.zy)*525.));
 }
 if(mat>4.5&&mat<5.5){
  // Ground the fingertips without projecting the plate shadow onto skin.
  c*=.81+.19*smoothstep(.821,.846,wp.y);
 }
 float gloss=pow(max(0.,dot(n,normalize(normalize(lamp)+normalize(eye-wp)))),36.);
 c+=vec3(1.,.82,.59)*gloss*warm*(mat>17.5?.47:mat<.5?.24:.076);
 if(wp.y<.03)c*=1.-.52*spot((wp.xz+vec2(.72,.52))*vec2(.59,.86),.92);
 if(wp.y>.818&&wp.y<.842&&mat<3.5){
  vec2 d=wp.xz+vec2(.72,.52);
  float occlusion=spot(d,.11);
  vec2 edge=vec2(abs(d.x)-.68,d.y+.40);
  occlusion+=spot(edge,.154)+spot(d-vec2(.02,.44),.154);
  occlusion+=spot(edge-vec2(sign(d.x)*.18,0.),.08)+spot(d-vec2(.2,.44),.08);
  occlusion+=1.36*spot(wp.xz-cupShadow.xy,max(.01,cupShadow.w))*cupShadow.z;
  vec2 handCenter=cupShadow.xy-vec2(.099*sign(cupShadow.x+.72),.019);
  occlusion+=.89*spot(wp.xz-handCenter,.057)*cupShadow.z;
  if(cupShadow.x>-.72)occlusion+=spot(d-vec2(-.435,-.234),.064);
  occlusion+=.68*spot((d-vec2(.869,-.44))*vec2(1.,.61),.065);
  occlusion+=.68*spot((d-vec2(-.328,-.51))*vec2(1.,.65),.064);
  occlusion+=.65*spot((d+vec2(.13,.21))*vec2(1.,.51),.119)*skylight;
  c*=1.-.44*min(occlusion,1.52);
 }
 c*=.98+.04*grain(floor((wp.xy+wp.zy)*195.));
 c*=.74+.26*smoothstep(-.04,.45,min(min(4.65-abs(wp.x),3.72-abs(wp.z)),3.-wp.y));
 if(wc.r>.98&&wc.g>.81&&wp.y>2.1&&mat<.5)c+=vec3(.95,.65,.3);
 gl_FragColor=vec4((c-.35)*1.045+.35,1.);}`;
function linkGL(gl,vs,fs){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s);
 }
 gl.bindAttribLocation(p,0,vs===skyVS?"pt":"pos");if(vs===sceneVS){gl.bindAttribLocation(p,1,"nor");gl.bindAttribLocation(p,2,"col");}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k);}
 return {p,u};
}
class Engine{
 constructor(canvas){
  this.el=canvas;const gl=this.gl=canvas.getContext("webgl",{alpha:false,antialias:true,powerPreference:"high-performance"});
  if(!gl)throw Error("WebGL");this.deep=linkGL(gl,skyVS,deepSky);this.surface=linkGL(gl,sceneVS,sceneFS);this.sky=linkGL(gl,skyVS,skyFS);this.rain=linkGL(gl,skyVS,rainFS);
  this.interior=linkGL(gl,sceneVS,roomFS);this.roomBuffer=gl.createBuffer();
  this.terrain=gl.createBuffer();this.water=gl.createBuffer();this.entities=gl.createBuffer();this.full=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,this.full);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  this.rt=gl.createTexture();this.fb=gl.createFramebuffer();this.depth=gl.createRenderbuffer();this.width=0;
  this.forest=gl.createBuffer();this.treeTexture=gl.createTexture();this.shadowTexture=gl.createTexture();
  this.shadowCanvas=document.createElement("canvas");this.shadowCanvas.width=this.shadowCanvas.height=1024;
  // Only draw the procedural fallback if the embedded tree image fails.
  const blank=document.createElement("canvas");blank.width=blank.height=1;
  this.canvasTexture(1,this.treeTexture,blank,true);
  this.lightStep=-1;this.mobile=matchMedia("(pointer:coarse)").matches;
  this.detail=surfaceNoise(gl);
  this.faceTexture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.faceTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([205,154,121,255]));
  gl.activeTexture(gl.TEXTURE0);
  loadFaces(this);
  this.wardrobe=photoAtlas(this,7,wardrobeData,2048,2048);
  const tileSize=!this.mobile&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096?2048:1024;
  this.surfaces=photoAtlas(this,5,surfaceData,tileSize,tileSize);
  this.landscape=photoAtlas(this,6,landscapeData,2048,1024);
  photoAtlas(this,1,groveData,this.mobile?1024:2048,this.mobile?1024:2048,this.treeTexture);
  this.renderScale=this.mobile?1.35:1.65;
 }
 canvasTexture(unit,texture,source,mips){
  const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,mips);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  if(mips)gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);
 }
 load(buf,mesh,dynamic=false){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mesh.data instanceof Float32Array?mesh.data:new Float32Array(mesh.data),dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return mesh.data.length/9;}
 rebuild(){let {land,water}=buildLand();const f=buildForest(village());treeSkeleton(land,f.trees);this.landCount=this.load(this.terrain,land);this.waterCount=this.load(this.water,water);
  this.trees=f.trees.concat(land.shrubs||[]);this.treeCount=this.load(this.forest,f.mesh);this.lightStep=-1;
  this.roomCount=this.load(this.roomBuffer,buildInnRoom());
 }
 resize(){
  let gl=this.gl,c=this.el,r=Math.min(devicePixelRatio||1,this.renderScale,(this.mobile?1366:2048)/c.clientWidth,(this.mobile?1100:1280)/c.clientHeight),w=Math.max(2,Math.round(c.clientWidth*r)),h=Math.max(2,Math.round(c.clientHeight*r));
  if(this.width===w&&this.height===h)return;this.width=c.width=w;this.height=c.height=h;
  const reflectScale=this.mobile?.51:.72;
  this.rw=Math.max(1,Math.floor(w*reflectScale));this.rh=Math.max(1,Math.floor(h*reflectScale));
  gl.bindTexture(gl.TEXTURE_2D,this.rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.rw,this.rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const t of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,t,gl.LINEAR);
  for(const t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.rw,this.rh);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.rt,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,null);
 }
 draw(buf,count,first=0){
  const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}gl.drawArrays(gl.TRIANGLES,first,count);
 }
 frame(eye,target,fov,mesh,t){
  this.resize();if(deepView())return renderBelow(this,mesh,t);const gl=this.gl,front=norm(sub(target,eye)),rightv=norm(cross(front,[0,1,0])),upv=cross(rightv,front);
  const h=Math.tan(fov*.5),lens=[h*this.width/this.height,h],hour=life.time,alt=hour>=4.8&&hour<=20.7?Math.sin((hour-4.8)/15.9*Math.PI):-Math.sin(((hour+3.3)%24)/8.1*Math.PI);
  if(me.room){
   const u=this.interior.u;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.width,this.height);
   gl.clearColor(.48,.56,.56,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(this.interior.p);
   for(const [key,value] of Object.entries({eye,front,rightv,upv}))gl.uniform3fv(u[key],value);
   gl.uniform2fv(u.lens,lens);gl.uniform1f(u.mirror,1);gl.uniform1f(u.mode,0);gl.uniform1f(u.clock,t);
   gl.uniform1i(u.wardrobe,7);gl.uniform1i(u.materials,5);gl.uniform1i(u.scenery,6);gl.uniform4fv(u.cupShadow,cupShadow);gl.uniform1f(u.cloudiness,weatherAt().cloud);gl.uniform4f(u.weather,0,0,0,0);gl.uniform1f(u.daylight,sat((alt+.2)*2));gl.uniform1i(u.faces,4);gl.uniform1f(u.moment,t);gl.uniform4fv(u.voice,me.room.seated?talkPose(t):outdoorVoice(t));
   this.draw(this.roomBuffer,this.roomCount);const count=this.load(this.entities,mesh,true);this.draw(this.entities,count);return;
  }
  const light=sat((alt+.2)*2.9),warm=sat(1-Math.abs(alt)*2)*light;
  const palette=(a,b,c)=>hex(a).map((v,i)=>lerp(lerp(v,hex(b)[i],light),hex(c)[i],warm*.67));
  const w=weatherAt(),cover=w.cloud;
  // Slow gust fronts drive the waves and the trees with the same wind.
  w.wind=sat(w.wind*(.91+.24*Math.sin(t*.48)+.12*Math.sin(t*1.21)),.04,1.22);
  const overcast=(colors,gain)=>colors.map((c,i)=>lerp(c,(.16+.53*light)*[.93,1,1.03][i],gain));
  const fog=overcast(palette(0x253754,0xb6d4e5,0xffcb93),cover*.65+w.haze*.20);
  const high=overcast(palette(0x0b162e,0x367dbd,0x538db5),cover*.79+w.haze*.16);
  const ambient=overcast(palette(0x657da4,0xfffdf6,0xffdeb5),cover*.67);
  const sun=norm([-.84*Math.cos((hour-6)*TAU/24),Math.max(.095,alt*1.72),-.62]),count=this.load(this.entities,mesh,true);
  if(Math.floor(hour*4)!==this.lightStep){canopyShadows(this.trees,sun,this.shadowCanvas);this.canvasTexture(2,this.shadowTexture,this.shadowCanvas,false);this.lightStep=Math.floor(hour*4);}
  const basis=(u,mirror)=>{gl.uniform1i(u.detail,3);gl.uniform4f(u.climate,w.damp,w.storm*lightningAt(t),w.dawn,w.storm);gl.uniform1f(u.daylight,light);for(const [k,v] of Object.entries({front,rightv,upv,fog,sun}))gl.uniform3fv(u[k],v);gl.uniform2fv(u.lens,lens);gl.uniform4f(u.weather,cover,w.rain,w.haze,w.wind);gl.uniform1f(u.mirror,mirror);gl.uniform1f(u.lighting,light*(1-cover*.55));gl.uniform1f(u.clock,t);};
  for(const mirror of [-1,1]){
   const reflected=mirror===-1;gl.bindTexture(gl.TEXTURE_2D,null);
   gl.bindFramebuffer(gl.FRAMEBUFFER,reflected?this.fb:null);gl.viewport(0,0,reflected?this.rw:this.width,reflected?this.rh:this.height);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.useProgram(this.sky.p);basis(this.sky.u,mirror);gl.uniform1i(this.sky.u.scenery,6);gl.uniform3fv(this.sky.u.high,high);
   gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.bindBuffer(gl.ARRAY_BUFFER,this.full);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
   const u=this.surface.u;gl.useProgram(this.surface.p);basis(u,mirror);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.ambient,ambient);
   const icePos=cast||targetPoint();
   gl.uniform1f(u.damZ,life.lake===2?damLevel():0);gl.uniform1f(u.hasGrill,life.owned.includes("grill")?1:0);gl.uniform4f(u.seasonal,0,season(),sat((wetUntil-elapsed)/22),0);
   gl.uniform4f(u.wakes,boat.x,boat.z,Math.abs(boat.speed),life.gear.boat?boat.a:0);
   gl.uniform2f(u.hole,icePos.x,icePos.z);gl.uniform2f(u.resolution,this.width,this.height);
   gl.uniform1i(u.wardrobe,7);gl.uniform1i(u.materials,5);gl.uniform2f(u.actor,me.x,me.z);gl.uniform3f(u.fire,v.camp.x,v.camp.y+.45,v.camp.z);gl.uniform3f(u.square,v.town.x,v.town.y+2.5,v.town.z);gl.uniform4fv(u["footprints[0]"],stepsNearEye);gl.uniform4fv(u["people[0]"],peopleShadow);
   gl.uniform4fv(u.hound,dogShadow);
   const parked=streetCar();
   if(parked)gl.uniform4f(u.estate,parked.x,parked.z,Math.cos(parked.a),Math.sin(parked.a));
   else gl.uniform4f(u.estate,500.,500.,1.,0.);gl.uniform1i(u.faces,4);gl.uniform1f(u.moment,t);gl.uniform4fv(u.voice,outdoorVoice(t));gl.uniform1i(u.foliage,1);gl.uniform1i(u.scenery,6);gl.uniform1i(u.shadeMap,2);
   gl.enable(gl.DEPTH_TEST);gl.uniform1f(u.mode,0);this.draw(this.terrain,this.landCount);this.draw(this.entities,count);
   gl.uniform1f(u.mode,2);this.draw(this.forest,this.treeCount);
   if(!reflected){gl.bindTexture(gl.TEXTURE_2D,this.rt);gl.uniform1f(u.mode,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);this.draw(this.water,this.waterCount);gl.disable(gl.BLEND);}
  }
  // Magnify the actual line, float and water, reusing the main view's reflection.
  if(mesh.floatRange&&floatVisible()&&!photoPending){
   if($("floatView").hidden)floatHUD();
   const rect=$("floatView").getBoundingClientRect(),rx=this.width/cv.clientWidth,ry=this.height/cv.clientHeight;
   const x=Math.round(rect.left*rx),y=Math.round(this.height-rect.bottom*ry);
   const width=Math.round(rect.width*rx),height=Math.round(rect.height*ry);
   const distance=Math.hypot(eye[0]-cast.x,eye[1]-.12,eye[2]-cast.z);
   const angle=(zoomFloat?.31:.49)/distance;
   const u=this.surface.u;
   gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,width,height);gl.viewport(x,y,width,height);
   gl.clearColor(.15,.26,.24,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform2f(u.lens,angle*width/height,angle);
   const scale=height*h/angle;
   gl.uniform2f(u.resolution,scale*lens[0]/h,scale);
   gl.uniform2f(u.viewOrigin,x+width*.5-scale*.5*lens[0]/h,y+height*.5-scale*.5);
   gl.uniform1f(u.mode,1);this.draw(this.water,this.waterCount);
   gl.uniform1f(u.mode,0);this.draw(this.entities,mesh.floatRange[1],mesh.floatRange[0]);
   gl.uniform2f(u.viewOrigin,0,0);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,this.width,this.height);
  }
  if(w.rain>.01){
   const u=this.rain.u;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.useProgram(this.rain.p);gl.uniform1f(u.clock,t%120);gl.uniform1f(u.intensity,w.rain);gl.uniform2f(u.resolution,this.width,this.height);
   gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.bindBuffer(gl.ARRAY_BUFFER,this.full);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);
  }
 }
}

function hull(m,color,big){
 const prior=m.material;m.material=3;
 const k=big?1.38:1,rim=[[-.22,-2.12],[-.71,-1.28],[-.8,.8],[-.65,1.73],[.65,1.73],[.8,.8],[.71,-1.28],[.22,-2.12]];
 for(let i=0;i<rim.length;i++){
  const pt=(j,y,s)=>[rim[j%8][0]*k*s,y,rim[j%8][1]*k*s],j=i+1;
  m.quad(pt(i,-.07,.77),pt(i,.48,1),pt(j,.48,1),pt(j,-.07,.77),color);
  m.quad(pt(i,.48,1),pt(i,.55,1.02),pt(j,.55,1.02),pt(j,.48,1),0xd2b58a);
  m.tri([0,.13,0],pt(i,.18,.81),pt(j,.18,.81),0x8b7353);
 }
 for(const z of [-.78,.72])m.box(0,.35,z*k,1.37*k,.1,.3,0xaf946b);
 m.material=prior;
}
function sailboat(m,x,z,a,t,color){
 m.at(x,.045+.045*Math.sin(t*1.4+x),z,a);hull(m,0x516f76,true);
 m.box(0,.39,.5,1.48,.51,1.38,0xc4bd9d);m.box(0,.9,.5,1.55,.10,1.42,0xf0e2c5);m.box(0,.59,-.21,.94,.18,.03,0x476771);
 m.pole([0,.34,-.35],[0,6.3,-.35],.056,.032,0x826d50);
 m.pole([0,1.31,-.35],[.59,1.3,1.91],.046,.039,0x8a7559);
 const top=[0,6.15,-.35],foot=[.07,1.4,-.34],corner=[.59,1.4,1.84];
 // Curved sail panels with reinforced seams and a coloured stripe below the head.
 const canvas=(u,s)=>{
  const end=foot.map((n,j)=>lerp(n,corner[j],s));
  const p=top.map((n,j)=>lerp(n,end[j],u));
  p[0]+=.29*Math.sin(Math.PI*s)*Math.sin(u*2.68);
  return p;
 };
 for(let j=0;j<12;j++){
  const u=j/12,next=(j+1)/12;
  for(let k=0;k<8;k++){
   const s=k/8,q=(k+1)/8;
   m.quad(canvas(u,s),canvas(next,s),canvas(next,q),canvas(u,q),j===3?color:0xf4ead3,1-.028*(k%2));
   if(j===5||j===9)m.pole(canvas(u,s),canvas(u,q),.008,.008,0xb5af91,3);
  }
 }
 m.tri([0,5.47,-.4],[0,.7,-2.63],[.35,1.38,-.81],color);
 for(const k of [-1,1])m.pole([0,6.14,-.35],[k*.84,.51,.2],.012,.012,0x8a8779,3);
 m.pole([0,6.18,-.35],[0,.57,-2.73],.014,.014,0x7f8174,3);
 m.quad([0,6.30,-.34],[.04,6.31,.11],[.04,6.18,.11],[0,6.17,-.34],0xefeadc);
 m.quad([0,6.17,-.34],[.04,6.18,.11],[.04,6.05,.11],[0,6.04,-.34],0xa4423c);
}
const anglerPoses=new Map();
function angler(m,x,y,z,a,coat,walk,bend,seated,rod=true,face=0){
 const distant=Math.hypot(me.x-x,me.z-z)>11,leg=Math.round(Math.sin(walk)*6),arm=Math.round(bend*12),key=[face,coat,leg,arm,seated,rod,distant].join("/");
 let model=anglerPoses.get(key);
 if(!model){
  model=new Geometry();model.faceId=face;model.distant=distant;model.tip=makeAngler(model,0,0,0,0,coat,Math.asin(leg/6),arm/12,seated,rod);
  model.data=new Float32Array(model.data);
  if(anglerPoses.size>=80)anglerPoses.delete(anglerPoses.keys().next().value);
  anglerPoses.set(key,model);
 }
 m.instance(model,x,y,z,a);m.at(x,y,z,a);return m.point(model.tip);
}
function makeAngler(m,x,y,z,a,coat,walk,bend,seated,rod=true){
 m.at(x,y,z,a);const pelvis=seated?.62:.98,shirt=pelvis+.04,sway=.045*Math.sin(walk);
 const style=[0x8d674e,0x65777d,0x8a814e,0x806844,0x687779].indexOf(coat)+1;
 const boot=0x413d33,pants=[0x4d533f,0x354151,0x655a45,0x363f3c,0x4c5546,0x495768][style],skin=complexions[m.faceId??style];

 for(const k of [-1,1]){
   const hip=[k*.105,pelvis,0],knee=[k*.16,seated?.48:.53,seated?-.37:k*sway*3],foot=[k*.17,.17,seated?-.34:-k*sway*4];
   trousers(m,hip,knee,foot,pants);
   walkingShoe(m,[foot[0],.104,foot[2]],k,3,0,.125);
   m.material=28;
   const rim=[lerp(foot[0],knee[0],.72),seated?.386:.431,lerp(foot[2],knee[2],.72)];
   const calf=[foot[0],.076,foot[2]];
   curvedLimb(m,[[0,.054,.072,.77],[.13,.061,.079,.97],[.21,.062,.074,.94],
    [.24,.066,.081,1.02],[.28,.062,.076,.82],[.34,.067,.078,.97],[.55,.073,.083,1],
    [.77,.078,.09,1],[.945,.08,.09,.94],[.95,.084,.093,.82],[1,.084,.093,1],
    [1.01,.07,.08,.66],[.98,.058,.068,.36]].map(([u,w,d,b])=>[mixPoint(calf,rim,u),w,d,b]),boot,16);
   m.material=0;
 }
 personJacket(m,shirt,coat,.236,false,style%2?2:0);
 fishingVest(m,shirt,style,seated);fieldBag(m,shirt,style,true);
 personHead(m,shirt,style,[0x534637,0x785b46,0x756f60][style%3],true);
 const hand=[.17,shirt+.19+bend*.212,-.39],grip=[.034,shirt+.15+bend*.21,-.445];
 const mid=[.36,shirt+.55+bend*1.24,-1.88+bend*.72];
 const axis=norm(sub(mid,hand));
 for(const k of [-1,1]){
   const shoulder=[k*m.outfit.shoulder,shirt+.398,.01],elbow=[k*.252,shirt+.142+.092*bend,rod?-.163:sway*k],end=rod?(k>0?add(hand,add([.039,0,0],mul(axis,-.079))):add(grip,[-.061,-.012,.063])):[k*.26,shirt-.129,sway*k*2-.04];
   garmentArm(m,shoulder,elbow,end,coat,skin,style===1);
   if(rod){
    if(k>0)residentGrip(m,hand,axis,[1,0,0],end,skin,.019);
    else residentGrip(m,grip,[1,0,0],[0,0,1],end,skin,.013);
   }else relaxedHand(m,end,k,skin);
 }
 const tip=[.47,shirt+.86+bend*2.08,-3.15+bend*1.49];
 if(rod){
   m.pole(add(hand,mul(axis,-.211)),hand,.02,.019,0xb89866);
   m.pole(add(grip,[-.035,0,0]),add(grip,[.04,0,0]),.013,.013,0x443832,9);
   m.pole(hand,mid,.019,.012,0x4a4436);m.pole(mid,tip,.012,.005,0x4c4636);
   m.material=39;m.oval(.175,hand[1]-.085,-.42,.058,.054,.068,0x555950);
   m.pole([.175,hand[1]-.085,-.42],grip,.009,.009,0xb6ab92,6);m.material=0;
 }
 return m.point(tip);
}
