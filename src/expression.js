// The text actually shown by the dialogue drives the jaw. All times use the
// simulation clock, so opening the journal freezes both gestures and speech.
let speechLine=null;
function prepareSpeech(text,id,start){
 const keys=[[0,0,0]];
 let t=.14;
 for(const ch of text.toLowerCase()){
  const pause=/[.!?…]/.test(ch)?.34:/[,;:]/.test(ch)?.19:/\s/.test(ch)?.054:0;
  const closed=/[bmp]/.test(ch),open=/[aąeęoóuyią]/.test(ch),round=/[ouóów]/.test(ch);
  const duration=pause||(open?.113:closed?.072:.055);
  const jaw=pause||closed?0:/[aą]/.test(ch)?.97:open?.67:/[szcżś]/.test(ch)?.17:.34;
  if(pause)keys.push([t+.014,0,0]);
  keys.push([t+duration*.48,jaw,round?.81:0]);
  if(pause||closed)keys.push([t+duration*.94,0,0]);
  t+=duration;
 }
 keys.push([t+.05,0,0]);
 return {id,text,start,keys,end:start+t+.14};
}
function talkPose(t){
 const s=speechLine;
 if(!me?.room?.seated||!s||t<s.start||t>s.end)return [-1,0,0,0];
 const age=t-s.start;
 let i=1;
 while(i<s.keys.length-1&&s.keys[i][0]<age)i++;
 const a=s.keys[i-1],b=s.keys[i],f=easeWalk((age-a[0])/(b[0]-a[0]));
 return [s.id,lerp(a[1],b[1],f),lerp(a[2],b[2],f),Math.min(1,age*4,(s.end-t)*5)];
}
// A conversational beat has a short lift, a hold and a slower release.
function gestureBeat(t,period,offset,rise,hold,fall){
 const u=((t+offset)%period+period)%period;
 return easeWalk(u/rise)*(1-easeWalk((u-rise-hold)/fall));
}
function tableGesture(t,id,style,voice){
 const speaking=voice[0]===id?voice[3]:0;
 if(style%2===0)return (1-speaking)*gestureBeat(t,11.37+id*.103,id*.71,.96,.58,1.16);
 const explain=gestureBeat(t,3.04+id*.019,.19*id,.48,.21,.9);
 const quiet=gestureBeat(t,8.91+id*.13,.43*id,.84,.16,1.18);
 return lerp(.35*quiet,.09+.88*explain,speaking);
}
// Model space head pivot. Rotate the jaw, hair, glasses and ears as a unit.
function lookAtTable(mesh,t){
 const data=mesh.data,voice=talkPose(t);
 for(let i=0;i<2;i++){
  const p=tableChairs[i],id=innFaces[life.lake][i],speaking=voice[0]===id,active=voice[0]>=0;
  const side=i===0?-1:1,phase=t*1.1+id*3.1;
  const sip=innWardrobe[life.lake][i]%2===0?tableGesture(t,id,0,voice):0;
  const free=1-easeWalk((sip-.44)/.56);
  const listen=active&&!speaking?voice[3]*free:0;
  const glance=gestureBeat(t,7.1+id*.11,id*.97,.44,1.3,.58);
  const nod=gestureBeat(t,3.71+id*.03,id*.24,.19,.05,.32);
  const yaw=(side*(.157+.53*listen+.094*glance)+Math.sin(phase*.92)*.031)*(1-sip);
  const tilt=free*(.017*Math.sin(phase*.97)+.037*glance+.092*nod*(speaking?.35:listen+.11)
    +(speaking?.022*Math.sin(t*4.3)*voice[3]:0))+.024*sip;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  const pivotY=1.104,pivotZ=p.z+.068;
  const {start,end,body,limit}=mesh.ranges[i];
  // Move the chest with the breath, letting the elbows and hands stay planted.
  const inhale=(Math.sin(phase*1.46)+.16*Math.sin(phase*2.83))*free;
  const reach=.0054*inhale+.021*listen+.013*(speaking?voice[3]:0);
  const shift=side*(.004*Math.sin(phase*.74)-.017*listen);
  const turn=side*.067*listen;
  for(let j=body;j<limit;j+=9){
   const weight=j>=end?1-easeWalk((data[j+2]-p.z-.134)/.245):1;
   const f=easeWalk((data[j+1]-.837)/.215)*weight;
   if(!f)continue;
   const x=data[j]-p.x,z=data[j+2]-pivotZ;
   data[j]+=f*(shift-z*turn);
   data[j+1]+=f*(.005*inhale-.006*listen);
   data[j+2]+=f*(reach+x*turn);
  }
  for(let j=start;j<end;j+=9){
   let weight=sat((data[j+1]-1.018)*13);
   if(data[j+6]>=26&&data[j+6]<28){
    // Longer strands drag behind a head turn and settle onto the shoulders.
    const tip=easeWalk((1.176-data[j+1])/.131);
    weight*=1-.38*tip;
    data[j]+=.0034*tip*Math.sin(phase*1.96+data[j+1]*24);
   }
   if(weight<=0)continue;
   const x=data[j]-p.x-shift,y=data[j+1]-pivotY,z=data[j+2]-pivotZ-reach;
   const dz=z*ct+y*st;
   data[j]+=weight*(x*(cy-1)-dz*sy);
   data[j+1]+=weight*(y*(ct-1)-z*st);
   data[j+2]+=weight*(x*sy+dz*cy-z);
   const nx=data[j+3],ny=data[j+4],nz=data[j+5],zz=nz*ct+ny*st;
   data[j+3]=nx*cy-zz*sy;data[j+4]=ny*ct-nz*st;data[j+5]=nx*sy+zz*cy;
  }
 }
 return mesh;
}
