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
uniform vec4 seasonal,wakes; uniform vec2 hole;
uniform vec4 hound,estate;uniform float hasGrill,damZ;
uniform float mode,mirror;
uniform vec2 resolution,actor,viewOrigin;
uniform vec4 footprints[4],people[4];
uniform sampler2D reflection,foliage,shadeMap,scenery;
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
 vec2 back=vec2(-sin(wakes.w),cos(wakes.w)),boatDelta=p-wakes.xy;
 float along=dot(boatDelta,back),off=abs(dot(boatDelta,vec2(back.y,-back.x)))-.31*along;
 float foam=smoothstep(.15,5.,wakes.z)*smoothstep(0.,2.,along)*(1.-smoothstep(3.,16.,along))*exp(-abs(off)*1.9);
 slope+=vec2(.11,.055)*foam*sin(off*15.+clock*4.);
 // Advect air and broken reflections out from the three landing lines.
 float white=0.,aeration=0.,shadowWall=0.;
 if(damZ<-.5&&seasonal.y<2.5&&p.y<damZ+22.){
  float dz=p.y-damZ;
  shadowWall=1.-smoothstep(.8,3.8,dz);
  if(abs(p.x-8.1)<12.){
   vec2 flow=vec2(p.x,dz-clock*1.83);
   vec2 churn=tex(flow*vec2(1.7,1.12)).gb-.5;
   vec2 bend=tex(flow*.69+churn*.6).rg-.5;
   float caustic=field(flow*vec2(5.8,4.6)+churn*2.8);
   float fineAir=field((flow+churn*.33+bend*.71)*17.);
   float ageNoise=field((flow+bend*.62)*2.34);
   vec2 turbulence=vec2(0.);
   for(int j=0;j<3;j++){
    float run=j==1?4.05:(j==0?3.42:3.20);
    float decay=j==1?.159:(j==0?.21:.255);
    float dx=p.x-3.7-float(j)*4.4;
    float y=dz-run;
    float trail=max(0.,y);
    float eddy=dx+bend.x*(.47+trail*.22)+churn.x*.48+.18*sin(y*1.34-clock*1.42+float(j));
    float radial=length(vec2(max(0.,abs(eddy)-1.21),y+churn.y*.32));
    float width=1.48+.165*trail;
    float jet=exp(-pow(abs(eddy/width),2.6)-decay*trail)*smoothstep(-.75,.39,y);
    float wake=1.-smoothstep(.19,1.41,radial);
    float band=sin(radial*12.7-clock*7.5+2.25*ageNoise);
    turbulence+=exp(-radial*.43)*vec2(.068*sign(dx)*band,.094*band)*smoothstep(0.,.9,radial);
    aeration+=.73*jet+.81*wake;
    float froth=jet*(.38+.81*ageNoise)+wake;
    white=max(white,smoothstep(.37,.79,froth+.51*(caustic-.54)+.57*(fineAir-.54))+.42*jet*caustic);
   }
   aeration=min(1.,aeration)*smoothstep(.82,1.84,dz);
   white=min(1.,white)*(.67+.34*fineAir)*(1.-smoothstep(8.,16.,dz))*(1.-smoothstep(8.,11.6,abs(p.x-8.1)));
   slope+=turbulence+aeration*(churn*.41+(tex(flow*9.).rg-.5)*.24);
  }
 }
 vec3 n=normalize(vec3(slope.x,1.,slope.y));
 float facing=clamp(dot(n,v),0.,1.);
 float fresnel=.045+.94*pow(1.-facing,3.35);
 vec2 uv=(gl_FragCoord.xy-viewOrigin)/resolution;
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
 if(seasonal.y>2.5){
  float r=distance(p,hole);
  vec3 ice=vec3(.50,.68,.72)*ambient*(.84+.28*field(p*3.)+.09*field(p*152.));
  ice+=.22*refl+.17*smoothstep(.46,.51,field(p*.52))+.26*exp(-abs(r-.33)*39.);
  c=mix(c,ice,smoothstep(.28,.306,r));
 }
 if(damZ<-.5&&seasonal.y<2.5){
  c*=1.-.49*shadowWall;
  c=mix(c,vec3(.113,.348,.356)*ambient,.49*aeration);
  c=mix(c,vec3(.88,.981,1.)*ambient*(.87+.13*shimmer),white);
 }
 return c+foam*(.08+.39*shimmer);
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
  if(mat<.5&&dist<32.){
   float timber=step(wc.b*1.3+.015,wc.r)*step(wc.g*1.06,wc.r);
   float grit=fineGrain(timber>.5?3.:5.,flatUV*vec2(1.85,3.8));
   float reliefAmt=mix(.62,.49,timber);
   base*=1.+(grit-reliefAmt)*.81*(1.-smoothstep(18.,32.,dist));
  }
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
   vec2 clearing=wp.xz-fire.xz;
   if(dot(clearing,clearing)<58.){
    float edge=length((clearing-vec2(-1.,1.1))*vec2(.78,.97))+.54*field(p*1.52);
    float trampled=1.-smoothstep(2.56,4.35,edge);
    vec3 loam=surfaceTex(1.,flatUV*.76)*vec3(.86,.84,.71)*(.69+.49*soil);
    base=mix(base,loam,trampled*.87);
    vec2 bbq=clearing-vec2(1.79,.38);
    vec2 shoe=abs(bbq)-vec2(.398,.278);
    vec2 penumbra=bbq+sun.xz*.62/max(.47,sun.y);
    float shadow=.44*exp(-dot(shoe,shoe)*220.)+.31*exp(-dot(bbq*bbq,vec2(3.1,5.5)));
    shadow+=.29*lighting*(1.-smoothstep(.72,1.38,length(penumbra*vec2(1.92,2.73))));
    base*=1.-shadow*hasGrill;
    base*=1.-.49*exp(-dot(clearing,clearing)*1.62);
    vec2 canvas=abs(clearing+vec2(2.5,0.))-vec2(1.51,1.24);
    base*=.62+.38*smoothstep(-.05,.34,max(canvas.x,canvas.y));
    vec2 stump=clearing-vec2(1.13,2.52);
    base*=1.-.46*exp(-dot(stump,stump)*12.);
   }
  }else if(mat>1.5&&mat<2.5){
   float warp=field(p*vec2(1.5,10.))+.4*field(p*vec2(.52,22.));
   vec2 wood=vec2(p.x*3.,p.y*75.+warp*2.);
   gain=.71+.38*field(wood)+.13*field(wood*3.3)+.09*field(wood*8.);
   gain*=.98+.055*sin(p.y*155.+warp*5.)*(1.-smoothstep(3.,9.,dist));
   vec3 board=surfaceTex(3.,flatUV*vec2(.55,1.35));
   base=mix(base,board*wc*1.93,.76);
   vec2 knots=flatUV*vec2(.82,2.64)+.031*warp;
   float cut=fineGrain(3.,knots);
   base*=.43+1.09*cut+.32*(cut-fineGrain(3.,knots+vec2(.002,.006)));
   base*=mix(vec3(1.),vec3(.72,.79,.86),weather.y);
  }else if(mat>2.5&&mat<3.5){
   float plaster=step(.73,wc.r)*step(.64,wc.g);
   vec3 timber=surfaceTex(mix(4.,5.,plaster),flatUV*vec2(.58,.94));
   base*=mix(.48+1.50*relief(timber),.4+.76*relief(timber),plaster);
   base*=1.+.71*(fineGrain(3.,flatUV*vec2(.93,2.8))-.49)*(1.-plaster);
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
   float fissure=fineGrain(4.,flatUV*vec2(1.43,.95));
   c*=(.74+.39*patch+.15*bark)*(.33+1.82*fissure)*(1.-weather.y*.24);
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
   float shadow=.51+.59*thread+.7*fineGrain(2.,weave*4.);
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
   c+=vec3(.084,.034,.018)*rim+vec3(.059,.049,.043)*spec*lighting;
   float damp=max(weather.y,seasonal.z);
   float bead=smoothstep(.65,.94,field(roots*vec2(128.,69.)));
   c=c*(1.-damp*.082)+damp*(.34*spec+.13*bead)*vec3(.84,.96,1.);
   if(roots.y>3.5){
    vec2 fingerUV=vec2(roots.x,fract(roots.y*.5)*2.);
    float pores=field(fingerUV*vec2(84.,119.));
    float speckle=field(fingerUV*vec2(38.,55.));
    c*=.961+.078*pores-.109*smoothstep(.868,.99,speckle);
    c+=vec3(.066,.055,.049)*spec*(.21+weather.y)*(.63+.65*pores)*lighting;
   }else c*=.991+.018*field((wp.xy+wp.zy)*410.);
  }
  if(mat>9.5&&mat<10.5){
   vec3 r=reflect(-v,n);
   float sky=smoothstep(-.18,.24,r.y);
   c=mix(c,wc*ambient*(.27+.94*sky),.74)*(.49+.83*fineGrain(5.,flatUV*5.));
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
   vec2 dog=wp.xz-fire.xz-vec2(-2.9,-1.94);
   vec2 along=vec2(dot(dog,vec2(.51,.86)),dot(dog,vec2(-.86,.51)));
   float occlusion=.42*exp(-dot(along*along,vec2(38.,12.)));
   vec2 dog2=wp.xz-hound.xy;
   vec2 back=vec2(dot(dog2,hound.zw),dot(dog2,vec2(-hound.w,hound.z)));
   occlusion+=.38*exp(-dot(back*back,vec2(42.,9.)));
   vec2 road=wp.xz-estate.xy;
   vec2 car=abs(vec2(dot(road,estate.zw),dot(road,vec2(-estate.w,estate.z))));
   occlusion+=.54*(1.-smoothstep(.78,1.25,max(car.x,car.y*.46)));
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
  c+=vec3(.85,.33,.083)*ember*(1.-daylight*.64)*(.31+.69*max(dot(normalize(source),n),0.))/(1.+dot(source,source)*.58);
  vec3 bulbs=square-wp;
  c+=vec3(.52,.28,.11)*(1.-daylight)*(.46+.54*max(dot(normalize(bulbs),n),0.))/(1.+dot(bulbs,bulbs)*.086);
  if(mat>31.5&&mat<37.5){
   float u=roots.x,h=roots.y;
   float flank=smoothstep(.15,.256,u)*(1.-smoothstep(.88,.995,u));
   vec2 skin=vec2(u,h);
   float flecks=field(skin*vec2(130.,42.));
   vec2 sc=vec2(u*53.,h*10.6);
   sc.x+=.5*mod(floor(sc.y),2.);
   vec2 cell=fract(sc)-.5;
   float arc=cell.x+.67*cell.y*cell.y;
   float ridge=exp(-28.*abs(arc-.31));
   float overlap=exp(-14.*abs(arc-.405));
   float grain=.93+.13*flecks+.16*ridge-.23*overlap;
   float shade=smoothstep(-.4,.87,h);
   vec3 tint=mix(wc,vec3(.85,.835,.71),.71*smoothstep(.11,.87,-h))*(1.-.33*shade);
   float marks=field(vec2(u*41.,h*9.));
   if(abs(mat-33.)<.5||mat>36.5){
    float band=cos((u+.014*h+.007*marks)*(mat<34.?56.:76.));
    float bars=smoothstep(.16,.88,band)*smoothstep(-.53,.39,h+.16*marks)*flank;
    tint*=1.-.59*bars;
    if(mat<34.)tint*=vec3(1.05,1.08,.87);
   }else if(abs(mat-34.)<.5){
    tint=mix(tint,vec3(.81,.758,.44),.85*smoothstep(.64,.74,marks)*flank);
   }else if(abs(mat-35.)<.5){
    tint=mix(tint,vec3(.68,.33,.31),.42*exp(-abs(h)*5.));
    tint*=1.-.85*smoothstep(.72,.79,flecks)*smoothstep(-.27,.1,h);
   }else if(abs(mat-36.)<.5){
    grain=.85+.27*marks;
    tint*=.79+.41*field(skin*vec2(18.,4.));
   }
   if(abs(mat-36.)>.5){
    vec3 scaleMap=fineTex(8.,vec2(9.1*u+.27*h,1.64*h));
    grain*=.37+1.08*relief(scaleMap);
    tint+=.35*(scaleMap-vec3(relief(scaleMap)))*flank;
   }
   float line=exp(-abs(h+.09-.04*sin(u*6.))*63.)*flank;
   tint*=mix(1.,grain,flank)*(1.-line*.36);
   vec3 halfRay=normalize(sun+v);
   float sparkle=pow(max(0.,dot(n,halfRay)),45.);
   c=tint*ambient*(diffuse+.077)+ambient*(.35*sparkle+.17*ridge*flank+.13*pow(1.-abs(dot(n,v)),2.));
  }
  if(mat>21.5&&mat<22.5)c=wc*(1.55-daylight*.8);
  if(mat>25.5&&mat<26.5){
   vec3 blend=pow(abs(n),vec3(4.));
   blend/=max(.001,blend.x+blend.y+blend.z);
   vec3 r=wp*1.14;
   vec3 granite=surfaceTex(2.,r.zy)*blend.x+surfaceTex(2.,r.xz)*blend.y+surfaceTex(2.,r.xy)*blend.z;
   float wet=max(weather.y,1.-smoothstep(.02,.23,wp.y));
   float grit=field((wp.xz+wp.y*.65)*239.);
   vec3 moss=vec3(.39,.454,.23)*smoothstep(.58,.8,field(wp.xz*4.7+wp.y)+grit*.12)*max(0.,n.y);
   c=mix(granite*(wc*1.57+.14),moss,.34*length(moss))*ambient*diffuse*(.88+.32*grit)*(1.-wet*.34);
   c+=.25*wet*pow(max(0.,dot(n,normalize(sun+v))),34.)*lighting;
  }
  if(mat>42.5&&mat<43.5){
   vec2 coord=abs(n.x)>.75?wp.zy:wp.xy;
   if(abs(n.y)>.83)coord=wp.xz;
   vec2 cell=coord/vec2(3.125,1.32);
   float pebble=field(coord*89.),stone=relief(surfaceTex(2.,coord*.276));
   vec2 edges=abs(fract(cell+.5)-.5)*vec2(3.125,1.32);
   float seam=(1.-smoothstep(.003,.016+dist*.00047,min(edges.x,edges.y)))*(.61+.38*pebble);
   float pits=length((fract(cell*vec2(4.,2.))-.5)*vec2(.78,.66));
   float ties=(1.-smoothstep(.012,.036,pits))*(1.-smoothstep(14.,42.,dist));
   float coarse=field(coord*vec2(.85,.49));
   float scale=field(coord*vec2(6.7,.67));
   float stripe=field(coord*vec2(31.,1.27)+scale*.7);
   float runoff=smoothstep(.35,.82,scale*.54+.24*stripe+.36*coarse+.067*(wp.y-3.));
   float veins=smoothstep(.71,.95,.43*stripe+.54*scale+.117*pebble);
   float splash=1.-smoothstep(.06,.89,wp.y-.58*scale-.24*pebble);
   float moss=1.-smoothstep(.23,.66,wp.y-.23*stripe-.2*coarse);
   float occl=1.-.54*exp(-abs(wp.y-5.01)*4.6)*step(wp.z,damZ+1.24);
   float wet=max(splash,.7*climate.x);
   float aggregate=.67+.42*stone+.18*pebble+.16*coarse+.083*field(floor(cell)+.5);
   vec3 tint=mix(wc,vec3(.16,.211,.116),.73*moss);
   tint=mix(tint,vec3(.238,.222,.17),runoff*.57);
   tint+=vec3(.12,.115,.103)*veins;
   c=tint*ambient*(diffuse+.091)*aggregate*occl*(1.-.23*seam-.55*ties)*(1.-wet*.34);
   c+=.072*wet*pow(1.-abs(dot(n,v)),2.)*ambient;
  }
  if(mat>43.5&&mat<44.5){
   vec2 f=vec2(wp.x+wp.z*.63,wp.y);
   float grit=field(f*65.);
   float rust=smoothstep(.66,.93,field(f*vec2(6.,1.2))*.51+field(f*17.)*.35+.23*grit);
   float spec=pow(max(0.,dot(n,normalize(sun+v))),42.);
   vec3 steel=mix(wc,vec3(.44,.232,.119),rust*.66);
   c=ambient*(steel*(diffuse+.14)*(.82+.24*grit+.18*field(f*3.))+.086*pow(1.-abs(dot(n,v)),2.)+.38*lighting*spec);
   c*=.64+.36*smoothstep(.21,1.46,wp.y);
  }
  if(mat>44.5&&mat<45.5){
   float fall=wc.r,side=wc.g,travel=fall*4.1-clock*(wp.x>6.&&wp.x<10.3?6.37:7.01);
   float chaos=field(vec2(wp.x*6.3,travel*2.38))-.5;
   float u=wp.x+sign(side-.5)*.49*(1.-wc.b)+.037*sin(11.*side+travel)+.029*sin(wp.x*7.7+travel*1.7)+.143*chaos*fall;
   float a=field(vec2(u*5.1,travel));
   float b=field(vec2(u*17.3,1.73*travel)+a*.88);
   float thread=field(vec2(u*51.7,3.24*travel)+b);
   float bubbles=field(vec2(u*101.,travel*17.8));
   float foamBits=field(vec2(u*26.,travel*9.)+b*2.);
   float oxygen=smoothstep(.07,.96,.31*a+.34*b+.19*thread+.17*foamBits+fall*.51-.29);
   float ends=smoothstep(.375,.52,abs(side-.5));
   if(abs(side-.5)>.498&&wc.b<.64*fall&&bubbles+.28*foamBits<.16+.29*fall)discard;
   float rim=pow(1.-abs(dot(n,v)),3.);
   vec3 tint=mix(vec3(.084,.204,.221),vec3(.525,.693,.729),.8*oxygen+.17*rim);
   float froth=smoothstep(.32,.93,oxygen*.54+.24*thread+.12*ends+.2*bubbles+.19*foamBits-.119);
   tint=mix(tint,vec3(.92,.983,1.),froth);
   float lip=.46+.54*smoothstep(.025,.27,fall);
   c=tint*ambient*lip*(.73+.24*thread+.16*bubbles)*(.72+.28*wc.b);
   c+=.24*lighting*pow(thread,7.)*(.46+.54*rim);
  }
  if(mat>45.5&&mat<46.5){
   vec2 f=wp.xz*vec2(5.8,4.9)-vec2(.42,5.)*clock;
   float boil=field(f+field(f*.55)*1.24);
   float air=field(f*3.9+boil*3.41);
   float bubbles=field(f*13.8);
   float froth=smoothstep(.13,.74,.32*boil+.26*air+.22*bubbles+.38*wc.r);
   c=mix(vec3(.184,.433,.472),vec3(.94,.99,1.),froth)*ambient*(.62+.23*boil+.19*air+.13*bubbles);
  }
  if(mat>46.5&&mat<47.5)c=vec3(.87,.971,1.)*ambient*(.72+.35*wc.g);
  if(mat>37.5&&mat<38.5){
   vec3 cloth=surfaceTex(6.,roots*3.4);
   float thread=field(roots*vec2(210.,650.));
   c=wc*ambient*diffuse*(.43+.98*relief(cloth)+.32*thread)*(.98-.19*weather.y);
   c+=.047*pow(1.-abs(dot(n,v)),2.)*ambient;
  }
  if(mat>39.5&&mat<40.5){
   vec2 thread=roots*vec2(1.74,4.2);
   float twill=fineGrain(2.,thread);
   float seam=abs(roots.x-.38);
   float stitch=smoothstep(.37,.54,fract(roots.y*55.))*exp(-174.*abs(seam-.016));
   float damp=weather.y*field(thread*5.);
   c=wc*ambient*diffuse*(.48+1.62*twill)*(1.-.33*damp-.27*exp(-seam*128.));
   c+=ambient*(.12*stitch+.052*pow(1.-abs(dot(v,n)),3.)+.17*step(.76,damp));
  }
  if(mat>40.5&&mat<42.5){
   bool wing=mat<41.5;
   vec2 uv=roots*(wing?vec2(6.7,-7.3):vec2(4.5,-4.8));
   float pile=fineGrain(wing?7.:6.,uv);
   float fuzz=pow(max(0.,1.-abs(dot(n,v))),3.);
   c=wc*ambient*(diffuse*.91+.087)*(.98+1.26*(pile-(wing?.523:.477)));
   c+=ambient*(.062+.088*pile)*fuzz*lighting;
  }
  if(mat>38.5&&mat<39.5){
   vec3 dir=reflect(-v,n);
   float streak=field(roots*vec2(164.,1490.));
   float etch=field(roots*vec2(1088.,131.));
   float gloss=pow(max(0.,dot(n,normalize(sun+v))),67.)*lighting;
   float lightBand=smoothstep(-.17,.23,dir.y);
   c=wc*ambient*(.36+.24*streak+.17*etch+.58*lightBand);
   c*=.30+1.14*fineGrain(5.,roots*vec2(3.4,6.));
   c+=ambient*(.13*pow(1.-abs(dot(n,v)),3.)+.63*gloss+.07*pow(abs(sin(dir.y*7.)),12.));
  }
  if(mat>26.5&&mat<30.5){
   float grain=field(roots*372.);
   float wear=relief(surfaceTex(2.,roots*3.4));
   float edge=pow(1.-abs(dot(n,v)),3.);
   float sky=smoothstep(-.4,.58,reflect(-v,n).y);
   float glint=pow(max(0.,dot(n,normalize(sun+v))),52.)*lighting;
   if(mat<27.5){
    // Baked enamel, chips and a thin layer of road dust.
    c=wc*ambient*diffuse*(.83+.18*grain+.21*wear)+(.19*sky+.13*edge+.41*glint)*ambient;
    float dirt=field(roots*12.)*.5+.5*field(roots*68.);
    c=mix(c,vec3(.48,.39,.29)*ambient,.32*smoothstep(.46,.79,wear+.18*dirt));
    c*=.93+.18*dirt+.038*sin(roots.y*292.);
    c+=.11*ambient*edge*sky;
   }else if(mat<28.5){
    float grooves=abs(sin(roots.x*260.+abs(fract(roots.y*50.)-.5)*8.));
    c=wc*ambient*diffuse*(.63+.29*grain+.35*grooves+.29*wear)+ambient*(.061*edge+.065*glint);
   }else if(mat<29.5){
    c=wc*ambient*(.39+.65*sky+.18*grain+.11*wear)*(.4+.98*fineGrain(5.,roots*3.))+ambient*(.24*edge+.81*glint);
   }else{
    vec3 dir=reflect(-v,n);
    vec3 pane=texture2D(scenery,vec2(.5+atan(dir.x,dir.z)/6.283,clamp(.66-.59*dir.y,.02,.94))).rgb;
    float dust=field(roots*vec2(46.,9.));
    c=mix(wc*ambient,pane*ambient,.36+.11*sky+.23*edge)*(.84+.17*grain+.13*dust)+.49*glint;
    c+=.19*weather.y*smoothstep(.78,.89,field(roots*vec2(171.,82.)));
   }
  }
  if(mat>24.5&&mat<25.5)c=mix(c,wc, .86);
  if(mat>23.5&&mat<24.5){
   vec2 coatUV=roots;
   float fur=.72*field(coatUV*vec2(395.,109.))+.28*field(coatUV*vec2(870.,272.));
   c*=.36+fur*.34+fineGrain(6.,coatUV*2.7);
   c+=vec3(.11,.087,.059)*pow(1.-abs(dot(v,n)),3.)*lighting;
  }
  if(mat>30.5&&mat<31.5){
   vec2 straw=vec2(wp.x+wp.z*.58,wp.y+.09*sin(wp.x+wp.z));
   c*=.39+.74*field(straw*vec2(23.,349.))+.67*field(straw*vec2(16.,87.));
  }
  if(mat>3.5&&mat<4.5){
   vec2 p=vec2((wp.x+wp.z)*11.,wp.y*6.-clock*4.);
   float hot=field(p*2.3)*.51+field(p)*.49;
   float core=smoothstep(.22,.75,hot+.21*source.y);
   c=mix(vec3(.94,.157,.028),vec3(1.34,.83,.195),core)+vec3(.31,.28,.14)*smoothstep(.59,.86,hot);
  }
 }
 if(seasonal.x>.5){
  float beam=sin(wp.x*15.+wp.z*9.+clock*1.21+field(wp.xz*4.)*2.)*cos(wp.z*24.-clock);
  float caustic=pow(abs(beam),5.);
  float nearLight=1.-smoothstep(.76,2.1,dist);
  vec2 spot=wp.xz*4.6;
  float ca=sin(spot.x*5.+sin(spot.y*3.+clock*.56)+clock*.43)+cos(spot.y*3.1+sin(spot.x*3.-clock*.78));
  c*=vec3(.89,1.025,1.03)*(1.+.27*caustic+.28*exp(-abs(ca)*5.));
  if(mat>31.5&&mat<37.5){
   float glow=pow(1.-abs(dot(normalize(wn),v)),2.);
   c*=1.12+.14*field(wp.xy*190.);
   c+=vec3(.18,.22,.21)*glow+.063*vec3(1.,.86,.52)*smoothstep(.0,.54,roots.y);
  }else if(mat<.5)c*=1.+.48*nearLight;
  c*=.81+.35*nearLight;
  vec3 volume=vec3(.054,.23,.219)*(.57+.55*daylight);
  gl_FragColor=vec4(mix(c,volume,1.-exp(-dist*.29-dist*dist*.107-seasonal.w*.027)),1.);return;
 }
 if(mode>1.5||mat>13.5&&mat<14.5||mat>.5&&mat<1.5){
  if(seasonal.y>2.5)c=mix(c,ambient*vec3(.78,.86,.92),.45+.32*field(wp.xz*2.));
  else if(seasonal.y>1.5)c=mix(c,c*vec3(2.03,.86,.58),.38+.44*field(wp.xz*.19));
  else if(seasonal.y<.5)c*=vec3(1.08,1.14,.91);
 }
 float mist=exp(-max(0.,wp.y)*.65)*smoothstep(8.,85.,dist)*(.065+.51*weather.z+.81*climate.z)*(.68+.32*field(wp.xz*.11+clock*.014));
 float air=1.-exp(-dist*dist*(.000028+.00025*weather.z*weather.z));
 vec3 skyFog=fog+vec3(.23,.135,.064)*towards*lighting;
 c=mix(c,skyFog,clamp(air*.89+mist,0.,.97)*(mode>.5&&mode<1.5?.24:1.));
 float alpha=1.;
 if(mode>.5&&mode<1.5){
  float transparency=smoothstep(.748,.995,wn.y)*smoothstep(.04,.64,v.y);
  float nearby=(1.-smoothstep(4.,15.,dist))*smoothstep(.055,.34,v.y);
  alpha=seasonal.y>2.5?1.:1.-max(.68*transparency,.52*nearby*(1.-.37*weather.y));
  if(damZ<-.5&&seasonal.y<2.5)alpha=mix(alpha,1.,(1.-smoothstep(4.,11.,wp.z-damZ))*(1.-smoothstep(7.,11.,abs(wp.x-8.1))));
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
 // Low sun and retreating rain, centred opposite the light.
 float arc=acos(clamp(dot(ray,-sun),-1.,1.));
 vec3 bow=exp(-pow(abs((arc-vec3(.739,.716,.695))*50.),vec3(2.)));
 col+=.28*bow*daylight*climate.x*(1.-weather.y)*(1.-weather.x)*smoothstep(.015,.13,h);
 gl_FragColor=vec4(finishColor(col),1.);
}`;
