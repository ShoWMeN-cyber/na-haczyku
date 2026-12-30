const skyTypes=[
 {name:"Pogodnie",cloud:.08,rain:0,haze:.05,wind:.18},
 {name:"Zachmurzenie",cloud:.74,rain:0,haze:.17,wind:.39},
 {name:"Przelotny deszcz",cloud:.95,rain:.86,haze:.51,wind:.67},
 {name:"Wietrznie",cloud:.38,rain:0,haze:.09,wind:.97},
 {name:"Mgła",cloud:.53,rain:0,haze:.97,wind:.10},
 {name:"Burza",cloud:1,rain:1,haze:.58,wind:.94}
];
const weatherFronts=[0,1,2,3,0,4,1,0,3,2,1,0,3,4,0,1,5,1,3];
function weatherAt(day=life.day,hour=life.time,id=life.lake){
 if(life.free&&skyTypes[life.weatherPreset]){
  const type=skyTypes[life.weatherPreset];
  return {...type,storm:type===skyTypes[5]?1:0,damp:type.rain,dawn:Math.exp(-((hour-5.8)**2)/2.4)};
 }
 const t=((day-1)*24+hour-7-1/3)/.62+[0,4,7][id]+weatherFronts.length*5;
 const block=Math.floor(t),phase=t-block,blend=sat((phase-.66)/.34),s=blend*blend*(3-2*blend);
 const first=skyTypes[weatherFronts[block%weatherFronts.length]],next=skyTypes[weatherFronts[(block+1)%weatherFronts.length]];
 const storm=lerp(first===skyTypes[5]?1:0,next===skyTypes[5]?1:0,s);
 const damp=Math.max(0,...[1,2,3,4].map(n=>skyTypes[weatherFronts[(block-n)%weatherFronts.length]].rain*(1-(n-1+phase)/4)));
 return {storm,damp:Math.max(damp,lerp(first.rain,next.rain,s)),dawn:Math.exp(-((hour-5.8)**2)/2.4),name:s>.5?next.name:first.name,cloud:lerp(first.cloud,next.cloud,s),rain:lerp(first.rain,next.rain,s),haze:lerp(first.haze,next.haze,s),wind:lerp(first.wind,next.wind,s)};
}
const rainFS=`precision mediump float;
varying vec2 uv;uniform float clock,intensity;uniform vec2 resolution;
float streak(vec2 p,float seed){
 p.x+=p.y*.17;p.y+=clock*(2.5+seed*.3);
 vec2 cell=floor(p);float h=fract(sin(dot(cell,vec2(13.17,31.7))+seed)*787.42);
 vec2 st=fract(p);return step(.56,h)*(1.-smoothstep(.006,.046,abs(st.x-(.16+.7*h))))*(1.-smoothstep(.03,.23,abs(st.y-.55)));
}
void main(){vec2 p=uv*vec2(resolution.x/resolution.y,1.);
 float alpha=streak(p*vec2(27.,4.8),1.)*.39+streak(p*vec2(45.,8.0)+.37,3.)*.22;
 vec2 glass=p*vec2(7.5,6.8);glass.y+=clock*.083;
 vec2 id=floor(glass);
 float seed=fract(sin(dot(id,vec2(37.34,17.41)))*185.14);
 vec2 d=fract(glass)-vec2(.21+.59*seed,.45+.17*sin(seed*41.));
 float edge=length(d*vec2(1.,.79));
 float bead=(1.-smoothstep(.056,.067,edge))*step(.74,seed);
 float spec=1.-smoothstep(.006,.026,length(d-vec2(-.02,.024)));
 gl_FragColor=vec4(mix(vec3(.79,.85,.88),vec3(.27+.66*spec+.32*smoothstep(.04,.066,edge)),bead),(alpha+bead*(.25+.68*spec))*intensity);}`;

function lightningAt(t){
 const phase=(t+2.17)%14.7;
 return Math.exp(-phase*6.2)+.32*Math.exp(-Math.abs(phase-.31)*14);
}
addEnglish("Burza|Thunderstorm");
// Separate exposure limits for uncovered paths, terrace seats and the lake.
function outsideActivity(hour=life.time,weather=weatherAt()){
 const night=period(hour)==="noc",rain=weather.rain;
 const storm=weather.storm>.46;
 const count=(full,damp,wet,late)=>night?(rain>.32?0:late):storm?0:rain>.55?wet:rain>.12?damp:full;
 return {walk:count(6,4,2,1),cycle:count(3,2,0,0),bank:count(3,2,1,1),
  terrace:count(4,2,0,0),boats:count(4,3,1,0),square:count(6,4,2,2),
  fire:hour>=20&&hour<21&&rain<.19,night};
}
