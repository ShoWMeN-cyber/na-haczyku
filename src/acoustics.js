// Three continuous outdoor layers. Leave the existing event engine available before decoding.
const fieldTakes={shore:"SHORE_AUDIO",night:"NIGHT_AUDIO",rain:"RAIN_AUDIO"};
const mixKey="na-haczyku-mix-v1";
function readMix(){
 const v={nature:67,tackle:86,world:63,bells:85,enabled:true};
 try{
  const d=JSON.parse(localStorage.getItem(mixKey));
  if(d){for(const k of ["nature","tackle","world","bells"])if(Number.isFinite(d[k]))v[k]=sat(d[k],0,100);v.enabled=d.enabled!==false;}
 }catch{}
 return v;
}
const mixSettings=readMix();
const trackNames=()=>({nature:L("Jezioro i pogoda","Lake and weather"),tackle:L("Wędka i kołowrotek","Rod and reel"),world:L("Kroki, pojazdy i osada","Steps, vehicles and village"),bells:L("Sygnalizatory brań","Bite alarms")});
function persistMix(){try{localStorage.setItem(mixKey,JSON.stringify(mixSettings));}catch{}}
function writeVolumes(){
 if(!sound.master)return;
 const t=sound.ctx.currentTime;
 sound.master.gain.setTargetAtTime(sound.enabled&&!document.hidden?.7:0,t,.024);
 for(const key of Object.keys(sound.buses)){
  const gain=sound.buses[key].gain;
  gain.setTargetAtTime((mixSettings[key]/100)**1.5,t,.03);
 }
}
function setupAudio(s){
 const ctx=s.ctx,master=s.master=ctx.createGain(),limit=ctx.createDynamicsCompressor();
 limit.threshold.value=-12;limit.ratio.value=5;limit.attack.value=.005;limit.release.value=.24;
 master.gain.value=0;master.connect(limit);limit.connect(ctx.destination);
 s.buses={};s.layers={};
 for(const k in trackNames()){const g=ctx.createGain();g.gain.value=0;g.connect(master);s.buses[k]=g;}
 writeVolumes();
 for(const [name,encoded] of Object.entries(fieldTakes)){
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  ctx.decodeAudioData(bytes.buffer,buffer=>{
   // Crossfade the tail and start on the sample grid, avoiding a click at the seam.
   const rate=buffer.sampleRate,n=Math.min(buffer.length,Math.floor(rate*(name==="shore"?14:99)));
   const tail=Math.floor(.86*rate),length=n-tail;
   const bed=ctx.createBuffer(buffer.numberOfChannels,length,rate);
   for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const a=buffer.getChannelData(ch),b=bed.getChannelData(ch);
    b.set(a.subarray(tail,n));
    for(let i=0;i<tail;i++){
     const phase=i/(tail-1)*Math.PI*.5;
     b[length-tail+i]=b[length-tail+i]*Math.cos(phase)+a[i]*Math.sin(phase);
    }
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();gain.gain.value=0;
   src.buffer=bed;src.loop=true;src.connect(gain);gain.connect(s.buses.nature);src.start();
   s.layers[name]={src,gain:gain.gain};blendNature(true);
  },()=>{ /* Procedural breeze and rain continue if MPEG decoding is unavailable. */ });
 }
}
function blendNature(force=false){
 if(!sound.ctx||!sound.layers||!me)return;
 const now=sound.ctx.currentTime;
 if(!force&&sound.nextMix>now)return;
 sound.nextMix=now+.25;
 const w=weatherAt(),hr=life.time,night=1-sat(Math.min(hr-4.9,21.2-hr)/1.53);
 const near=me.aboard?1:sat((1.32-ratio(me.x,me.z))*3.8,.12,1);
 const quiet=(me.room?.085:me.driving?.44:1)*(book.open&&where!=="mix"?.5:inMenu?.74:1);
 mixDischarge(sound.ctx,sound.buses.nature,now,quiet);
 const vol={shore:(.15+.62*near)*(1-.89*night)*(1-.56*w.rain),night:night*.76*(1-.48*w.rain),rain:w.rain*.52};
 for(const [id,layer] of Object.entries(sound.layers)){
  layer.gain.setTargetAtTime(quiet*vol[id],now,.42);
  layer.src.playbackRate.setTargetAtTime(.968+life.lake*.019+.034*w.wind,now,.33);
 }
}
function syncSoundUI(){
 for(const id of ["sound","menuSound"]){
  const b=$(id);b.setAttribute("aria-label",L(sound.enabled?"Wycisz dźwięk":"Włącz dźwięk",sound.enabled?"Mute sound":"Enable sound"));
  b.setAttribute("aria-pressed",String(sound.enabled));b.style.opacity=sound.enabled?1:.6;
 }
 $("sound").textContent=sound.enabled?"♪":"×";
}
function toggleMix(){
 sound.enabled=!sound.enabled;mixSettings.enabled=sound.enabled;persistMix();
 if(sound.enabled)sound.start();writeVolumes();syncSoundUI();if(where==="mix")drawBook();
}
function mixerPage(){
 const tracks=Object.entries(trackNames()).map(([k,name])=>'<label class="volume"><span>'+name+'</span><output id="vol-'+k+'">'+mixSettings[k]+'%</output><input type="range" min="0" max="100" step="1" value="'+mixSettings[k]+'" data-volume="'+k+'"></label>').join("");
 return '<section class="mixer">'+row(L("Dźwięk gry","Game audio"),L("Ustawienia wspólne dla obu trybów.","Settings apply to both modes."),btn(sound.enabled?L("Wycisz","Mute"):L("Włącz","Enable"),"mute",false,"solid"))+tracks+
 '<div class="mixbuttons">'+btn(L("Odsłuch brania","Test bite alarm"),"testAlarm")+btn(L("Przywróć domyślne","Reset levels"),"resetMix")+'</div></section>';
}
function changeVolume(e){
 const k=e.target.dataset?.volume;
 if(!["nature","tackle","world","bells"].includes(k))return;
 mixSettings[k]=sat(Number(e.target.value),0,100);$("vol-"+k).textContent=mixSettings[k]+"%";
 persistMix();sound.start();writeVolumes();
}
function rigSound(id){
 if(!sound.ctx||!sound.enabled)return;
 const rand=Math.random(),hit=(f,end,d,v,q=1,delay=0)=>soundBurst(f,end,d,v,q,delay,"tackle");
 const ping=(f,to,d,v,dt=0)=>sound.tone(f,to,d,v,dt,"sine","tackle");
 if(id==="cast"){
  hit(470,3680,.28,.18,.85);hit(2900,760,.39,.093,2,.105);hit(975,640,.06,.17,3,.04);
 }else if(id==="water"||id==="land"){
  const big=id==="land"||phase==="fight"||releaseTime>=0,amp=big?1:.62;
  hit(590,129,.48,.41*amp,.77);hit(4080,580,.32,.16*amp,1.3,.03);
  ping(248+rand*42,88,.142,.085*amp);
  for(let i=0;i<(big?11:5);i++){const f=360+Math.random()*1240;ping(f,f*1.72,.044+.043*rand,.026*amp,.04+i*.041+Math.random()*.04);}
  if(big)hit(1860,261,.43,.13,1.4,.21);
 }else if(id==="hook"){
  hit(890,4500,.11,.21);hit(250,91,.119,.32,3);hit(3700,1020,.18,.104,4,.07);
 }else if(id==="nibble"){
  ping(490+rand*130,845,.061,.038);hit(1720,830,.094,.069,2);
 }else if(id==="buy"||id==="tap"){
  soundBurst(1730,850,.065,.098,2,0,"world");
  if(id==="buy"){sound.tone(1733,1700,.23,.033,.02);sound.tone(2270,2210,.17,.025,.089);}
 }else if(id==="break"){hit(3600,240,.146,.26,2);ping(1560,178,.155,.065);}
 else if(id==="bite")ringBite(1);
}
function tickReel(t){
 const drag=phase==="fight"&&!cast?.netted&&cast?.tension>.73;
 if(drag||held&&(phase==="fight"||phase==="wait"&&cast?.method==="spin")&&!cast?.snagged&&!cast?.netted){
  if(t>=(sound.nextRatchet||0)){
   const v=drag?.135:.088,rate=drag?.049:.096/stat("reel");
   const pitch=(drag?3300:1810)*(1+Math.random()*.14);
   sound.nextRatchet=t+rate;
   for(let i=0;i<2;i++){
    soundBurst(pitch,pitch*.45,.032,v,3.8,rate*i*.48,"tackle");
    soundBurst(480,237,.044,.08,4,rate*i*.48+.004,"tackle");
   }
   soundBurst(580,960,.16,.061,1.2,0,"tackle");
  }
 }else sound.nextRatchet=t;
}
titles.mix="Dźwięk";
document.addEventListener("input",changeVolume);
document.addEventListener("visibilitychange",()=>{writeVolumes();if(!document.hidden&&sound.ctx&&sound.enabled)sound.start();});
