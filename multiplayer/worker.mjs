// A short-lived two-seat room. Clients share only the latest in-game position and score.
const allowed="https://showmen-cyber.github.io";
const ticket=()=>crypto.randomUUID().replaceAll("-","");
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname!=="/api/pair")return env.ASSETS.fetch(request);
 const origin=request.headers.get("Origin");
 const headers={"Cache-Control":"no-store","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
 const response=(body,status=200)=>Response.json(body,{status,headers});
 if(origin&&origin!==url.origin&&origin!==allowed)return response({},403);
 if(origin)headers["Access-Control-Allow-Origin"]=origin;
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(request.method!=="POST"||!request.headers.get("content-type")?.startsWith("application/json"))return response({},405);
 const raw=await request.text();if(raw.length>900)return response({},413);
 let data;try{data=JSON.parse(raw);}catch{return response({},400);}
 const {action,code,token,state}=data||{},now=Math.floor(Date.now()/1000),db=env.DB;
 const valid=Array.isArray(state)&&state.length===10&&state.every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)&&[0,1,2].includes(state[0]);
 if(!valid)return response({},400);
 const snapshot=JSON.stringify([...state,now]);
 const sql=(q,...a)=>db.prepare(q).bind(...a);
 if(action==="create"){
  const room=ticket().slice(0,9).toUpperCase(),key=ticket();
  await db.batch([sql("DELETE FROM lake_pairs WHERE until<=?",now),sql("INSERT INTO lake_pairs(code,owner,first,until) VALUES(?,?,?,?)",room,key,snapshot,now+1800)]);
  return response({code:room,token:key});
 }
 if(!/^[A-F0-9]{9}$/.test(code))return response({},400);
 if(action==="join"){
  const key=ticket();
  const row=await sql("UPDATE lake_pairs SET guest=?,second=? WHERE code=? AND guest IS NULL AND until>? RETURNING first",key,snapshot,code,now).first();
  return row?response({code,token:key,peer:JSON.parse(row.first)}):response({},409);
 }
 if(!/^[a-f0-9]{32}$/.test(token))return response({},403);
 if(action==="leave"){
  await db.batch([sql("DELETE FROM lake_pairs WHERE code=? AND owner=?",code,token),sql("UPDATE lake_pairs SET guest=NULL,second=NULL WHERE code=? AND guest=?",code,token)]);
  return response({});
 }
 const row=await sql("UPDATE lake_pairs SET first=CASE WHEN owner=? THEN ? ELSE first END,second=CASE WHEN guest=? THEN ? ELSE second END,until=? WHERE code=? AND (owner=? OR guest=?) AND until>? RETURNING CASE WHEN owner=? THEN second ELSE first END AS other",token,snapshot,token,snapshot,now+1800,code,token,token,now,token).first();
 if(!row)return response({},404);
 const peer=JSON.parse(row.other);
 return response({peer:peer&&now-peer[10]<18?peer:null});
}};
