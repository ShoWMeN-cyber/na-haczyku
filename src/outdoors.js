// Fabric panels have local texture coordinates, including when a walker turns.
function fieldBag(m,base,style,fishPack=false){
 const old=m.material,side=m.distant?8:16;
 const canvas=[0x675538,0x535e50,0x715242,0x575637,0x765d39,0x3e544b][style%6];
 const trim=0x32382d,webbing=0x98835c;
 const h=base+(fishPack?.248:.237),size=fishPack?.91:1;
 m.material=38;
 profile(m,[[-.215,.103,.057,.181,.64],[-.194,.14,.088,.19,.83],
  [-.143,.151,.104,.191,.95],[.007,.145,.105,.191,1],[.119,.141,.101,.184,1],
  [.176,.139,.085,.179,.94],[.207,.099,.063,.17,.98],[.216,.025,.02,.17,.8]]
  .map(([y,w,d,z,b])=>[h+y*size,w*size,d*size,z,b]),canvas,side);
 for(const k of [-1,1]){
  const X=k*.116;
  curvedLimb(m,[[[X,h+.091,.19],.026,.018],[[X,h+.184,.124],.026,.016],
   [[X,h+.231,.044],.026,.013],[[X,h+.227,-.055],.026,.012],[[X,h+.174,-.112],.023,.014],
   [[k*.147,h+.077,-.129],.024,.012],[[k*.169,h-.037,-.096],.019,.011],
   [[k*.165,h-.133,.082],.018,.011],[[X,h-.143,.166],.02,.013]],trim,8);
  m.box(k*.139,h-.141,.207,.05,.148,.11,canvas);
  m.box(k*.14,h-.021,.207,.054,.03,.118,trim);
 }
 m.box(0,h-.154,.273,.216,.163,.053,canvas);
 m.box(0,h+.029,.276,.238,.106,.039,canvas);
 m.box(0,h+.024,.295,.25,.016,.018,trim);
 for(const k of [-1,1]){
  m.box(k*.077,h-.141,.316,.024,.285,.017,webbing);
  m.box(k*.077,h+.002,.328,.032,.046,.014,trim);
  m.box(k*.077,h+.014,.339,.022,.008,.004,0x9f946f);
 }
 if(!m.distant){
  m.box(0,h-.073,.332,.091,.044,.006,0xa37a48);
  for(const k of [-1,1])m.pole([k*.036,h-.065,.337],[0,h-.039,.337],.003,.003,trim,5);
  for(const y of [-.126,.086]){
   m.pole([-.102,h+y,.33],[.102,h+y,.33],.003,.003,trim,5);
   m.material=29;m.box(.042,h+y-.02,.333,.009,.023,.004,0xb3a282);m.material=38;
  }
  m.material=29;m.pole([.153,h-.004,.195],[.153,h+.074,.195],.031,.031,0x868579,10);
  m.material=28;m.pole([.153,h+.074,.195],[.153,h+.092,.195],.029,.029,trim,10);
 }
 m.material=old;
}
function fishingVest(m,base,style,boat){
 const old=m.material,shade=[0x5b5e41,0x525b3b,0x68705b,0x766648,0x955c2d,0x526653][style];
 const band=boat?0xd89a45:0x484731;
 const dark=0x30392f;
 m.material=38;
 const w=m.outfit.width;
 profile(m,[[.046,w+.008,.163,0,.7],[.059,w+.017,.167,0,.93],[.125,w+.006,.155,0,1],
   [.236,w+.011,.153,0,1],[.338,w+.018,.161,0,1],[.399,w+.016,.143,0,.98],
   [.443,w+.009,.119,0,.95],[.462,w*.904,.103,0,1],[.484,.117,.086,0,1],[.49,.082,.071,0,.95]]
   .map(([y,r,d,z,b])=>[base+y,r,d,z,b]),shade,m.distant?10:22);
 m.box(0,base+.051,-.162,.014,.316,.014,dark);
 for(const k of [-1,1]){
  const x=k*.097;
  m.box(x,base+.089,-.159,.137,.106,.063,shade);
  m.box(x,base+.165,-.161,.145,.039,.073,band);
  m.box(x,base+.243,-.151,.103,.095,.047,shade);
  m.box(x,base+.316,-.151,.112,.032,.06,band);
  if(!m.distant){
   m.box(x,base+.129,-.197,.025,.053,.008,dark);
   m.material=29;
   m.oval(x,base+.166,-.201,.008,.008,.003,0xb19962,7);
   m.oval(x,base+.318,-.184,.007,.007,.003,0xb19962,7);
   m.material=38;
  }
 }
 if(!m.distant){
  for(let i=0;i<3;i++){
   const x=-.067-.024*i;
   m.pole([x,base+.237,-.177],[x,base+.272,-.177],.004,.003,0xdcdcbd,6);
   m.pole([x,base+.27,-.177],[x,base+.295,-.177],.004,.003,[0xe8722c,0xa43d23,0xcbab57][i],6);
  }
  m.material=29;
  for(let j=0;j<12;j++){
   const ring=a=>[.105+.022*Math.cos(a),base+.375+.022*Math.sin(a),-.151];
   m.pole(ring(TAU*j/12),ring(TAU*(j+1)/12),.003,.003,0xbfaa7a,5);
  }
 }
 m.material=old;
}
