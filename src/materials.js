// Images are embedded at build time. No photo assets are fetched from the network.
const bushData="data:image/png;base64,SHRUBS_DATA";
const wardrobeData="data:image/jpeg;base64,WARDROBE_DATA";
const fineData="data:image/jpeg;base64,FINE_TEXTURE_DATA";
const surfaceData="data:image/jpeg;base64,SURFACES_DATA";
const landscapeData="data:image/jpeg;base64,HORIZON_DATA";
const groveData="data:image/png;base64,GROVE_DATA";
function photoAtlas(engine,slot,source,w,h,texture){
 const gl=engine.gl;
 if(!texture){
  texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([144,154,161,255]));
  gl.activeTexture(gl.TEXTURE0);
 }
 const img=new Image();
 img.onload=()=>{
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const g=canvas.getContext("2d",{willReadFrequently:slot===7});g.imageSmoothingQuality="high";
  if(slot===5){
   // Share a sampler with the existing ground atlas, including on 8-unit WebGL devices.
   canvas.width=2*w;g.imageSmoothingQuality="high";
   g.drawImage(img,0,0,w,h);
   const detail=new Image();
   detail.onload=()=>{
    g.drawImage(detail,w,0,w,h);engine.canvasTexture(slot,texture,canvas,true);
    engine.detailReady=true;sceneTick=-1;
   };
   detail.onerror=()=>{g.drawImage(img,w,0,w,h);engine.canvasTexture(slot,texture,canvas,true);};
   detail.src=fineData;
   return;
  }else if(slot===1){
   // Cut the four species into the eight existing canopy cells, keeping the trunk grounded.
   const cuts=[0,154,307,459,660];
   for(let i=0;i<8;i++){
    const species=(i>>2)*2+i%2,left=cuts[species],right=cuts[species+1];
    g.save();g.translate((i%4+.5)*w/4,Math.floor(i/4)*h/2);
    g.scale(i%4>1?-.89:.98,1);
    g.drawImage(img,left/660*img.width,0,(right-left)/660*img.width,img.height,-w/8,5,w/4,h/2-9);
    g.restore();
   }
  }else if(slot===7){
   g.drawImage(img,0,0,1024,1024);
   paintDetails(g);
   const hair=new Image();
   hair.onload=()=>{
    g.drawImage(hair,1024,0,1024,512);
    engine.canvasTexture(slot,texture,canvas,true);sceneTick=-1;
   };
   hair.src="data:image/jpeg;base64,HAIR_DATA";
   const plants=new Image();
   plants.onload=()=>{
    g.drawImage(plants,0,1024,2048,1024);
    // Key out the pale matte before mipmap generation to avoid white leaf edges.
    const leaves=g.getImageData(0,1024,2048,1024),p=leaves.data;
    for(let i=0;i<p.length;i+=4){
     const matte=Math.min(p[i],p[i+1],p[i+2]);
     const mask=sat((205-matte)/81);
     p[i+3]*=mask;
     if(matte>92){const spill=(matte-92)*.58;p[i]-=spill;p[i+1]-=spill;p[i+2]-=spill;}
    }
    g.putImageData(leaves,0,1024);
    engine.canvasTexture(slot,texture,canvas,true);sceneTick=-1;
   };
   plants.src=bushData;
  }else g.drawImage(img,0,0,w,h);
  engine.canvasTexture(slot,texture,canvas,true);sceneTick=-1;
 };
 if(slot===1)img.onerror=()=>{engine.canvasTexture(1,texture,canopyAtlas(),true);sceneTick=-1;};
 img.src=source;
 return texture;
}
const materialShader=`
uniform sampler2D materials,wardrobe;
vec3 fineTex(float id,vec2 p){
 vec2 cell=vec2(3.+mod(id,3.),floor(id/3.));
 vec2 uv=1.-abs(fract(p*.5)*2.-1.);
 return texture2D(materials,(cell+.036+.928*uv)/vec2(6.,3.),-.38).rgb;
}
float fineGrain(float id,vec2 p){return dot(fineTex(id,p),vec3(.29,.57,.14));}
vec3 strandColor(vec3 coords){
 vec2 uv=coords.xy;
 float direction=sin(uv.x*61.+uv.y*13.);
 uv.x+=.0013*sin(uv.y*32.+direction)+.00029*sin(uv.y*91.+direction*3.);
 vec3 color=texture2D(wardrobe,uv,-.47).rgb;
 // Muted chestnut instead of a uniform copper tint in warm interior light.
 if(coords.x>.625&&coords.x<.75)color=mix(color,vec3(dot(color,vec3(.30,.53,.17))),.28)*.88;
 // Vary coverage across each ribbon in texture space so loose ends stay
 // attached as the camera moves. Blend the thinnest roots into the scalp.
 float phase=uv.x*8673.+sin(uv.y*46.+direction);
 float fiber=.5+.24*sin(phase)+.17*sin(phase*1.71)+.09*sin(phase*3.13);
 float variation=.87+.23*fiber+.042*sin(uv.x*705.+uv.y*14.);
 if(coords.z<1.5){
  if(coords.z<.031*fiber)discard;
  float root=smoothstep(.013,.667,coords.z+.121*(fiber-.53));
  return mix(vec3(.579,.406,.339),color*variation*(.79+.24*coords.z),root);
 }
 float coverage=coords.z-2.;
 if(coverage<.14+.62*fiber)discard;
 float highlight=sin(14.5*coords.y);
 return color*variation*(.945+.037*coverage+.11*highlight);
}
vec3 hairSheen(vec3 n,vec3 v,vec3 key,vec3 base){
 float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),2.);
 vec3 halfway=normalize(key+v);
 vec3 tangent=normalize(vec3(.08,-1.,.04)+n*n.y);
 float band=1.-abs(dot(halfway,tangent));
 float sheen=pow(max(0.,dot(n,halfway)),12.)+.73*pow(max(0.,band),6.);
 return (base+vec3(.095,.071,.047))*(.183*rim+.153*sheen);
}
vec3 skinDetail(vec3 tint){
 // Player hands use continuous UVs over both sides of each finger.
 if(roots.y>3.5){
  float region=floor(roots.y*.5);
  float t=clamp(roots.y-region*(512./255.),0.,1.);
  float u=roots.x;
  float finger=step(2.5,region);
  vec2 p=vec2(u*(1.9-finger*1.12),t*(2.15-finger*.68))+.11*region;
  float inside=mix(smoothstep(.35,.76,u),1.-smoothstep(.17,.62,u),finger);
  if(region>3.5){
   // The thumb shares its proximal contour with the back of the hand.
   inside*=smoothstep(.53,.87,t);
   p=vec2(2.42*u+.34*t,3.8*t-.2*u);
  }
  vec3 skin=mix(fineTex(0.,p),fineTex(1.,p*.91),inside);
  float micro=dot(skin,vec3(.29,.57,.14))-.60-.043*inside;
  float slope=fineGrain(0.,p+.004)-fineGrain(0.,p-.004);
  float patchTone=sin(14.*u+9.*t)*sin(20.*t-5.*u);
  tint*=vec3(.963,1.018,1.061)*clamp(1.+.95*micro+.19*slope+.021*patchTone,.72,1.22);
  tint+=vec3(.013,.021,.024)*inside;
  tint+=vec3(.016,-.009,-.008)*sin(t*3.14)*patchTone;
  if(region<2.5){
   float tendon=u-.47-.104*sin(4.4*t)-.022*sin(15.*t);
   float branch=tendon+.26*(t-.35)+.021*sin(t*24.);
   float vein=min(abs(tendon),abs(branch)+.008);
   float cord=abs(fract((u+.068*sin(t*4.))*4.)-.5);
   tint*=1.+.043*exp(-cord*12.)*smoothstep(.28,.92,t);
   tint*=1.-.071*exp(-abs(t-.22+.032*sin(4.5*u))*83.);
   tint+=vec3(-.052,-.007,.007)*exp(-vein*49.)*sin(t*3.14);
   float fold=abs(t-.124-.023*sin(5.*u));
   tint*=1.-.046*exp(-abs(fold-.018)*135.);
  }else{
   float thumb=step(3.5,region);
   float side=abs(2.*u-1.);
   float arc=.019*cos(6.28*u)+.003*micro;
   float joint=min(abs(t-.43+arc)+thumb,abs(t-mix(.713,.616,thumb)+.74*arc));
   float wrinkle=min(joint,abs(joint-.032)+.004);
   float edge=smoothstep(.18,.8,side);
   tint*=1.-vec3(.125,.18,.165)*exp(-wrinkle*149.)*edge;
   tint+=vec3(.024,-.016,-.009)*exp(-12.*joint);
   tint+=vec3(.019,-.013,-.009)*smoothstep(.76,.94,t);
   // Nail follows the curved distal phalanx with a narrow cuticle and a free edge.
   if(thumb>.5 && t<.51){
    float vein=u-.72-.11*sin(t*9.)-.015*sin(t*44.);
    float fork=vein-.48*(t-.24);
    tint+=vec3(-.052,-.008,.009)*exp(-43.*min(abs(vein),.014+abs(fork)))*(1.-smoothstep(.26,.51,t));
   }
   float base=mix(.781,.684,thumb);
   vec2 nail=vec2((1.-u)*mix(7.5,5.3,thumb),(t-base)/(.948-base)*2.-1.);
   float d=pow(max(0.,nail.x),1.25)+pow(min(3.,abs(nail.y)),3.4);
   float edgeLight=smoothstep(.65,.86,nail.y);
   vec3 plate=mix(tint,vec3(.933,.728,.66),.68)+.078*edgeLight;
   float moon=1.-smoothstep(.20,.29,length(vec2(nail.x*.52,nail.y+.83)));
   plate+=vec3(.059,.073,.082)*moon+.012*sin(113.*nail.x);
   plate+=vec3(.056,.05,.05)*exp(-9.*abs(nail.x-.34))*(1.-abs(nail.y));
   tint=mix(tint,plate,1.-smoothstep(.73,1.14,d));
   tint*=1.-.136*exp(-abs(d-1.11)*4.5)*(1.-edgeLight);
  }
  return tint;
 }
 bool digit=roots.y>1.5;
 float t=digit?roots.y-512./255.:roots.y;
 float u=roots.x;
 vec2 p=vec2(.31+.38*u,.099+.078*t);
 vec3 grain=texture2D(faces,(vec2(0.,1.)+p)/vec2(6.,5.),-.72).rgb;
 float luma=dot(grain,vec3(.32,.54,.14));
 tint*=clamp(.99+.72*(luma-.696)+.94*(fineGrain(0.,vec2(u,t)*1.5)-.60),.77,1.16);
 if(digit){
  // Folds above the PIP and DIP joints arch with the knuckle.
  float curve=.021*cos(5.4*u)+.0035*sin(u*19.);
  float d1=abs(t-.434+curve),d2=abs(t-.726+curve*.61);
  float crease=min(min(d1,d2),min(abs(d1-.032),abs(d2-.027))+.003);
  float fold=exp(-170.*crease)*smoothstep(.03,.24,u)*(1.-smoothstep(.74,.988,u));
  float flush=exp(-10.*min(d1,d2));
  tint*=1.-vec3(.145,.195,.211)*fold;
  tint+=vec3(.017,-.012,-.007)*flush;
  tint*=.88+.12*smoothstep(.0,.18,t);
 }else{
  float vein=u-.41-.12*sin(5.*t)-.025*sin(16.*t);
  tint+=vec3(-.028,.002,.006)*exp(-abs(vein)*36.)*sin(t*3.14);
 }
 return tint;
}
vec3 skinLight(vec3 base,vec3 n,vec3 v,vec3 l,vec3 fill,vec3 key){
 float nl=dot(n,l);
 float wrapped=clamp(.39+.61*nl,0.,1.);
 float facing=clamp(abs(dot(n,v)),0.,1.);
 float glint=pow(max(0.,dot(n,normalize(v+l))),35.);
 float warm=pow(1.-facing,3.)*max(0.,-nl);
 return base*(fill*(.94+.10*n.y)+key*wrapped)+key*(vec3(.122,.102,.091)*glint+vec3(.21,.064,.027)*warm);
}
vec3 shirtColor(vec3 coords){
 return texture2D(wardrobe,coords.xy*.5).rgb*coords.z;
}
vec3 surfaceTex(float id,vec2 p){
 vec2 cell=vec2(mod(id,3.),floor(id/3.));
 vec2 repeatUV=1.-abs(fract(p*.5)*2.-1.);
 return texture2D(materials,(cell+.025+.95*repeatUV)/vec2(6.,3.)).rgb;
}
vec2 projectUV(vec3 pos,vec3 norm){
 vec3 d=abs(norm);
 return d.y>max(d.x,d.z)?pos.xz:(d.x>d.z?pos.zy:pos.xy);
}
float relief(vec3 color){return dot(color,vec3(.29,.57,.14));}
vec3 textile(vec3 tint,vec2 uv){
 vec3 weave=surfaceTex(6.,uv*3.2);
 return tint*(.25+1.15*relief(weave)+.74*fineGrain(2.,uv*5.));
}
`;
