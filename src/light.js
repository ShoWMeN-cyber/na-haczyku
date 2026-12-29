// A tileable, mipmapped noise field gives water and clouds fine detail without external textures.
function surfaceNoise(gl){
 const size=512,pixels=new Uint8Array(size*size*4),rand=seeded(43621);
 for(let i=0;i<pixels.length;i+=4){
  pixels[i]=rand()*256;pixels[i+1]=rand()*256;pixels[i+2]=rand()*256;pixels[i+3]=255;
 }
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);return texture;
}
const lightCommon=`
uniform sampler2D detail;
uniform vec4 weather,climate;
uniform vec3 sun,fog;
uniform float clock,lighting,daylight;
vec3 tex(vec2 p){return texture2D(detail,p/512.).rgb;}
float field(vec2 p){return tex(p).r;}
float fractal(vec2 p){
 mat2 rot=mat2(1.63,1.21,-1.21,1.63);
 float f=.52*field(p);p=rot*p+3.1;
 f+=.26*field(p);p=rot*p-8.3;
 f+=.13*field(p);p=rot*p+19.7;
 f+=.065*field(p)+.025*field(rot*p);
 return f;
}
vec3 finishColor(vec3 color){
 vec3 c=max(color,vec3(0.))*(1.-climate.w*.29)+climate.y*vec3(.39,.47,.63);
 c=(c-.34)*1.075+.34;
 float luma=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(luma),c,1.015);
 c+=vec3(-.011,.004,.019)*(1.-smoothstep(.10,.52,luma));
 return min(c,vec3(.86))+.14*(1.-exp(-max(c-.86,vec3(0.))*6.5));
}
`;
const sceneFS=`precision highp float;
varying vec3 wp,wn,wc;
${faceShader}
${materialShader}
varying float mat;
uniform vec3 eye,ambient,fire,square;
uniform float mode,mirror;
uniform vec2 resolution,actor;
uniform vec4 footprints[4],people[4];
uniform sampler2D reflection,foliage,shadeMap;
${lightCommon}
vec3 waterColor(float dist,vec3 v){
 vec2 p=wp.xz;
 float wind=.35+weather.w*1.02;
 float t=clock*.127;
 vec2 breeze=vec2(.65,.38)*t;
 vec2 broad=tex(p*.45-breeze*.37).rg-.5;
 float wave=sin(dot(p,vec2(.71,1.41))+broad.x*1.3-t*1.9);
 vec2 q=vec2(p.x-.25*p.y,p.y+.25*p.x);
 q+=broad*.19+.047*wave;
 vec2 rip=tex(q*vec2(1.2,4.7)-breeze*1.5).rg-.5;
 vec2 fine=tex(q*vec2(4.5,15.2)+breeze*1.62).gb-.5;
 vec2 micro=tex(p*vec2(13.,38.)-breeze*1.94).rb-.5;
 vec2 slope=(broad*.046+vec2(.012,.036)*wave+rip*vec2(.085,.136)+fine*.048+micro*.025)*wind;
 if(weather.y>.01){
  vec2 grid=p*2.45;
  vec3 drops=tex(floor(grid)+.5);
  vec2 delta=fract(grid)-.23-.54*drops.xy;
  float age=fract(clock*.94+drops.z*11.);
  float radius=length(delta);
  slope+=delta*sin((radius-age*.28)*91.)*(1.-smoothstep(.015,.065,abs(radius-age*.28)))*.32*(1.-age)*weather.y;
 }
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 float facing=clamp(dot(n,v),0.,1.);
 float fresnel=.045+.94*pow(1.-facing,3.35);
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 offset=slope*vec2(.29,.64)*(1.-.6*smoothstep(12.,65.,dist));
 vec3 refl=texture2D(reflection,clamp(uv+offset,vec2(.002),vec2(.998))).rgb;
 float shoal=smoothstep(.72,1.,wn.y);
 float shimmer=field(p*2.8+slope*3.);
 vec3 deep=wc*vec3(.36,.54,.59);
 vec3 shallows=mix(wc*vec3(.94,1.08,.88),vec3(.58,.55,.31),.35+shimmer*.25);
 vec3 body=mix(deep,shallows,shoal)*ambient*(.84+.23*field(p*.25));
 float dockShade=texture2D(shadeMap,clamp(p/256.+.5,.002,.998)).r;
 body*=.66+.34*dockShade;
 vec3 c=mix(body,refl,fresnel);
 c*=.93+.07*dockShade;
 c+=vec3(.064,.10,.079)*shoal*shimmer*(1.-fresnel)*daylight;
 vec3 halfway=normalize(sun+v);
 float highlight=max(0.,dot(n,halfway));
 float spark=pow(highlight,1450.)*2.4+pow(highlight,138.)*.18;
 float path=pow(max(0.,dot(normalize(v.xz),-normalize(sun.xz))),32.);
 c+=vec3(1.,.84,.56)*(spark+path*.05)*lighting*(1.-.85*weather.x);
 c+=vec3(.42,.60,.83)*spark*.22*(1.-daylight)*(1.-weather.x);
 return c;
}
void main(){
 if(mirror<0.&&wp.y<-.01)discard;
 float dist=length(wp-eye);
 vec3 v=normalize(eye-wp),c;
 float towards=pow(max(0.,dot(-v,sun)),6.);
 if(mode>1.5){
  vec4 leaf=texture2D(foliage,wc.xy);
  if(leaf.a<.36)discard;
  vec3 albedo=leaf.rgb/max(leaf.a,.1);
  float crown=1.-fract(wc.y*2.);
  float backlight=towards*lighting*smoothstep(.12,.79,crown);
  float edge=clamp(wn.x*2.7,-1.,1.);
  float sideLight=dot(normalize(vec3(-v.z,0.,v.x)),sun)*edge;
  float leafShade=field(wp.xz*1.4+wp.y*1.23+clock*.045);
  float variation=.71+.24*field(wp.xz*.19+wp.y*.29)+.15*leafShade+.17*sideLight*lighting;
  c=albedo*ambient*wc.z*variation*(.47+.73*crown)*vec3(.93,1.,1.02);
  c+=vec3(.31,.27,.078)*backlight*max(.1,albedo.g)*1.16;
 }else if(mode>.5){
  c=waterColor(dist,v);
 }else{
  vec3 n=normalize(wn);
  float d=max(dot(n,sun),0.);
  float shade=texture2D(shadeMap,clamp(wp.xz/256.+.5,.002,.998)).r;
  vec2 p=wp.xz;
  float gain=1.;
  vec3 base=wc;
  vec2 flatUV=projectUV(wp,n);
  if(mat>.5&&mat<1.5){
   float soil=fractal(p*.9);
   float fleck=field(p*54.);
   gain=.61+.57*soil+.24*field(p*10.)+.15*(fleck-.5);
   base=mix(base,base*vec3(.74,.87,.82),smoothstep(.44,.77,field(p*.17)+soil*.19));
   float grass=smoothstep(-.018,.04,wc.g-wc.r);
   float rock=1.-smoothstep(.05,.17,wc.r-wc.b);
   float type=grass>.43?0.:(rock>.54?2.:1.);
   vec3 grain=surfaceTex(type,flatUV*(type==2.?.41:1.04)+soil*(type==0.?.63:.064));
   if(type==0.){
    vec2 turf=mat2(.84,-.54,.54,.84)*flatUV+vec2(soil,.47*soil);
    vec3 second=surfaceTex(0.,turf*.49+vec2(.31,.43));
    grain=mix(grain,second,.52);
    grain=mix(grain,vec3(.39,.435,.235)*(.83+.32*field(p*.57)),.31);
    gain*=.84+.24*field(p*.23)+.14*soil;
   }
   vec3 tint=type==0.?vec3(.39,.46,.24):(type==1.?vec3(.68,.57,.45):vec3(.45,.43,.42));
   base=mix(base,grain*mix(vec3(1.),base/tint,.49),.83);
   base*=mix(vec3(1.),vec3(.70,.77,.84),weather.y);
  }else if(mat>1.5&&mat<2.5){
   float warp=field(p*vec2(1.5,10.))+.4*field(p*vec2(.52,22.));
   vec2 wood=vec2(p.x*3.,p.y*75.+warp*2.);
   gain=.71+.38*field(wood)+.13*field(wood*3.3)+.09*field(wood*8.);
   gain*=.98+.055*sin(p.y*155.+warp*5.)*(1.-smoothstep(3.,9.,dist));
   vec3 board=surfaceTex(3.,flatUV*vec2(.55,1.35));
   base=mix(base,board*wc*1.93,.89);
   base*=mix(vec3(1.),vec3(.72,.79,.86),weather.y);
  }else if(mat>2.5&&mat<3.5){
   float plaster=step(.73,wc.r)*step(.64,wc.g);
   vec3 timber=surfaceTex(mix(4.,5.,plaster),flatUV*vec2(.58,.94));
   base*=mix(.48+1.50*relief(timber),.4+.76*relief(timber),plaster);
   gain=.76+.34*field(wp.xy*vec2(5.,34.)+wp.zy*vec2(3.,16.))+.16*field(wp.xz*32.);
  }else{
   gain=.96+.08*field((wp.xy+wp.zy)*65.);
  }
  if(mat>7.5&&mat<8.5)base=surfaceTex(8.,wc.xy)*(.52+.48*wc.z);
  if(mat>8.5&&mat<9.5)base=surfaceTex(7.,wc.xy)*1.24;
  if(mat>5.5&&mat<6.5)base=textile(base,flatUV);
  if(mat>11.5&&mat<12.5)base=shirtColor(wc);
  if(mat>12.5&&mat<13.5)base=strandColor(wc);
  if(mat>16.5&&mat<17.5)base*=.94+.20*relief(surfaceTex(6.,flatUV*3.2));
  if(mat>15.5&&mat<16.5)base=texture2D(wardrobe,wc.xy).rgb;
  vec2 local=p-actor;
  float contact=exp(-dot(local,local)*4.5);
  float castShade=mix(1.,shade,mat>.5?.77:.32);
  float ao=1.-.32*contact*step(.5,mat)*(1.-step(3.5,mat));
  float golden=1.-smoothstep(.15,.64,sun.y);
  float dapple=smoothstep(.25,.72,field(p*1.9+clock*.062)+.23*field(p*6.2));
  castShade=mix(castShade,castShade*(.83+.26*dapple),1.-shade);
  vec3 skyLight=vec3(.36,.46,.59)*(.70+.30*n.y);
  vec3 direct=mix(vec3(1.,.91,.73),vec3(1.25,.68,.34),golden)*(.16+.68*d)*lighting*castShade;
  vec3 diffuse=skyLight+direct+vec3(.13,.135,.11)+weather.x*.12;
  c=base*ambient*gain*diffuse*ao;
  if(mat>.5&&mat<1.5&&wp.y>.03)c*=.90+.10*shade;
  if((mat>18.5&&mat<19.5)||(wp.y<.024&&mat>.5&&mat<1.5)){
   vec3 sand=surfaceTex(1.,p*1.36);
   float thread=abs(field(p*2.7+clock*.21)-field(p*3.1-clock*.14));
   vec3 bed=mix((mat<1.5?wc:base),sand,.73)*ambient*vec3(.68,.77,.71)*(.87+.22*exp(-thread*18.)*lighting);
   c=mix(c,bed,mat>18.5?1.:1.-smoothstep(-.088,.024,wp.y));
  }
  if(mat>19.5&&mat<20.5){
   float glow=pow(max(0.,dot(-v,sun)),3.);
   c=base*ambient*(.5+.45*abs(dot(n,sun))*lighting+.34*shade+.4*glow*lighting);
   c+=vec3(.29,.26,.16)*climate.z*pow(max(dot(n,normalize(sun+v)),0.),12.);
  }
  if(mat>20.5&&mat<21.5){
   float bark=field(vec2((p.x+p.y)*13.,wp.y*53.));
   float patch=field(vec2((p.x-p.y)*26.,wp.y*8.));
   c*=.54+.8*patch+.29*bark-.35*step(.82,bark);
  }
  if(mat>13.5&&mat<14.5){
   vec4 leaf=texture2D(wardrobe,wc.xy);
   if(leaf.a<.49)discard;
   vec3 tint=leaf.rgb/leaf.a;
   tint*=vec3(.92,.99,.88);
   float crown=1.-fract(wc.y*4.);
   c=tint*wc.z*ambient*(.56+.61*crown)*(.73+.32*shade);
   c+=vec3(.11,.12,.028)*towards*crown*lighting;
  }
  if(mat>14.5&&mat<15.5){
   vec2 weave=vec2(wp.x+wp.z*.59,wp.y+wp.z*.52);
   float thread=relief(surfaceTex(6.,weave*.93));
   float shadow=.74+.58*thread;
   float sheen=pow(max(0.,dot(n,normalize(sun+v))),16.);
   c=wc*ambient*diffuse*shadow*(.94+.12*field(weave*255.));
   c+=vec3(.14,.125,.11)*sheen*lighting;
   c*=1.-.19*weather.y;
  }
  if(mat>4.5&&mat<5.5){
   float wrap=clamp((dot(n,sun)+.46)/1.46,0.,1.);
   float rim=pow(1.-abs(dot(n,v)),3.);
   float spec=pow(max(0.,dot(n,normalize(sun+v))),32.);
   c=skinDetail(wc)*ambient*(vec3(.535,.505,.50)+vec3(.57,.565,.55)*wrap*lighting+.089*n.y);
   c+=vec3(.04,.023,.019)*max(0.,-n.y)*lighting;
   c+=vec3(.084,.034,.018)*rim+vec3(.104,.085,.064)*spec*lighting;
   c*=.991+.018*field((wp.xy+wp.zy)*410.);
  }
  if(mat>9.5&&mat<10.5){
   vec3 r=reflect(-v,n);
   float sky=smoothstep(-.18,.24,r.y);
   c=mix(c,wc*ambient*(.27+.94*sky),.74);
   c+=vec3(.9,.86,.77)*lighting*(pow(max(dot(r,sun),0.),49.)+pow(1.-abs(dot(v,n)),4.)*.31);
  }
  if(mat>6.5&&mat<7.5){
   vec3 tint=faceColor(wc);
   c=skinLight(tint,n,v,sun,vec3(.67,.68,.71)+.13*weather.x,vec3(.58,.50,.39)*lighting*(.46+.54*shade))*ambient;
  }
  if(mat>12.5&&mat<13.5)c+=hairSheen(n,v,sun,c)*lighting;
  if(mat>11.5&&mat<12.5)c*=1.-.21*climate.x;
  if(mat>5.5&&mat<6.5)c*=.91+.14*field((wp.xy+wp.zy)*300.);
  if(mat<3.5&&n.y>.52&&dist<17.){
   float occlusion=0.;
   for(int i=0;i<4;i++){
    vec4 foot=footprints[i];
    vec3 dp=wp-foot.xyz;
    float r=dot(dp,dp);
    if(r<.62){
     vec2 offset=dp.xz+sun.xz*.19;
     occlusion+=foot.w*(.39*exp(-r*43.)+.14*exp(-dot(offset,offset)*7.5)*lighting);
    }
   }
   for(int i=0;i<4;i++){
    vec4 person=people[i];
    vec3 dp=wp-person.xyz;
    if(abs(dp.y)<.29&&dot(dp,dp)<22.){
     vec2 ray=-sun.xz/max(sun.y,.42);
     float h=clamp(dot(dp.xz,ray)/max(dot(ray,ray),.01),.02,1.63);
     float width=.11+.116*smoothstep(.03,1.,h)-.115*smoothstep(1.34,1.59,h);
     float edge=length(dp.xz-ray*h);
     occlusion+=.44*(1.-smoothstep(width*.57,width+.12,edge))*lighting*(1.-weather.x);
     occlusion+=.28*exp(-dot(dp.xz,dp.xz)*8.);
    }
   }
   c*=1.-min(.59,occlusion)*(1.-smoothstep(11.,17.,dist));
  }
  if(mat>.5&&mat<3.5&&n.y>.54){
   float wet=climate.x;
   float pool=smoothstep(.56,.71,field(p*.57)+.18*field(p*3.8))*wet;
   float sheen=pow(max(0.,dot(n,normalize(sun+v))),48.);
   float moist=max(wet,.65*climate.z);
   if(mat<1.5&&wc.r>wc.g&&n.y>.93){
    c=mix(c,c*vec3(.57,.48,.42)+fog*(.12+.56*pow(1.-abs(dot(n,v)),3.)),pool);
   }
   c+=moist*(.06*pow(1.-abs(dot(n,v)),3.)*fog+vec3(.46,.41,.32)*sheen*lighting);
  }
  float ember=1.+.098*sin(clock*5.2)+.068*sin(clock*12.7);
  vec3 source=fire-wp;
  c+=vec3(.85,.33,.083)*ember*(.31+.69*max(dot(normalize(source),n),0.))/(1.+dot(source,source)*.58);
  vec3 bulbs=square-wp;
  c+=vec3(.52,.28,.11)*(1.-daylight)*(.46+.54*max(dot(normalize(bulbs),n),0.))/(1.+dot(bulbs,bulbs)*.086);
  if(mat>22.5&&mat<23.5){
   vec2 sc=vec2(dot(wp,vec3(1.,.04,.81)),wp.y)*168.;
   sc.x+=.5*mod(floor(sc.y),2.);
   float scales=1.-smoothstep(.38,.48,length(fract(sc)-.5));
   float scaleShade=field(wp.xy*123.+wp.z*81.);
   c=c*(.955+.045*scales+.094*(scaleShade-.5))+vec3(.18,.19,.17)*pow(abs(dot(n,v)),5.)*lighting*(.69+.31*scales);
   c+=vec3(.19,.20,.21)*pow(max(0.,dot(n,normalize(sun+v))),32.)*lighting;
  }
  if(mat>21.5&&mat<22.5)c=wc*(1.55-daylight*.8);
  if(mat>3.5&&mat<4.5)c+=vec3(1.,.55,.18)*(.68+.32*sin(clock*4.+wp.x));
 }
 float mist=exp(-max(0.,wp.y)*.65)*smoothstep(8.,85.,dist)*(.065+.51*weather.z+.46*climate.z)*(.68+.32*field(wp.xz*.11+clock*.014));
 float air=1.-exp(-dist*dist*(.000028+.00025*weather.z*weather.z));
 vec3 skyFog=fog+vec3(.23,.135,.064)*towards*lighting;
 c=mix(c,skyFog,clamp(air*.89+mist,0.,.97)*(mode>.5&&mode<1.5?.24:1.));
 float alpha=1.;
 if(mode>.5&&mode<1.5){
  float transparency=smoothstep(.748,.995,wn.y)*smoothstep(.04,.64,v.y);
  alpha=1.-.68*transparency;
 }
 gl_FragColor=vec4(finishColor(c),alpha);
}`;
const skyFS=`precision highp float;
varying vec2 uv;
uniform vec3 front,rightv,upv,high;
uniform sampler2D scenery;
uniform vec2 lens;
uniform float mirror;
${lightCommon}
void main(){
 vec3 ray=normalize(front+rightv*uv.x*lens.x+upv*uv.y*lens.y);ray.y*=mirror;
 float h=max(ray.y,0.);
 float s=clamp(dot(ray,sun),0.,1.);
 float gold=1.-smoothstep(.18,.61,sun.y);
 vec3 col=mix(fog,high,1.-exp(-h*3.8));
 float angle=atan(ray.x,-ray.z)*.63661977+clock*.00089;
 float azimuth=1.-abs(fract(angle*.5+.28)*2.-1.);
 vec3 skyPhoto=texture2D(scenery,vec2(azimuth,clamp(.689-h*.94,.008,.689))).rgb;
 skyPhoto*=mix(vec3(1.),vec3(1.09,.86,.67),gold*.72);
 col=mix(col,skyPhoto,.86*daylight*(1.-weather.x)*(1.-smoothstep(.51,.78,h)));
 col+=vec3(1.,.64,.27)*(.36*pow(s,9.)+.36*pow(s,94.)+.55*pow(s,780.))*lighting*(.63+.37*gold);
 vec2 p=ray.xz/(h+.09)*2.65+vec2(clock*(.006+.012*weather.w),0.);
 vec2 curl=tex(p*.8).xy-.5;
 float f=fractal(p+curl*.45);
 float ridge=.078*field(p*16.)+.039*field(p*39.);
 float volume=f+ridge+weather.x*.33;
 float mask=smoothstep(.53,.69,volume)*smoothstep(.01,.12,h);
 float sunward=field(p*1.2+sun.xz*.31);
 vec3 cloud=mix(vec3(.48,.58,.68),vec3(1.,.982,.927),clamp(.97-volume*.67+sunward*.48,0.,1.));
 cloud*=mix(vec3(.11,.16,.25),vec3(1.,1.,1.),daylight);
 cloud+=vec3(1.,.68,.37)*(.18+.5*gold)*pow(s,5.)*lighting;
 cloud*=1.-weather.x*.26;
 col=mix(col,cloud,mask*(.17+.77*weather.x));
 float sunDisc=smoothstep(.99972,.99987,s);
 col+=vec3(1.,.92,.76)*sunDisc*lighting*2.3*(1.-mask*.92);
 float star=step(.9982,field(floor(ray.xz/(h+.16)*220.)+.5))*smoothstep(.05,.35,h);
 col+=(star*.68+pow(s,280.)*.16+smoothstep(.99958,.99977,s)*.87)*vec3(.79,.88,1.)*(1.-daylight)*(1.-mask);
 float sunset=gold*daylight*(1.-weather.x);
 col=mix(col,vec3(1.,.50,.25)+.27*col,sunset*(1.-smoothstep(.04,.53,h))*(.21+.53*pow(s,3.)));
 if(climate.y>.03&&h<.7){
  float trace=ray.x+.41+.15*h+.028*sin(44.*h)+.014*sin(h*87.)+.009*sin(h*226.);
  col+=vec3(.72,.79,1.)*climate.y*exp(-abs(trace)*220.)*smoothstep(.03,.11,h)*(1.-smoothstep(.37,.69,h));
 }
 gl_FragColor=vec4(finishColor(col),1.);
}`;
