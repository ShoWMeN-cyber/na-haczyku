import {DatabaseSync} from "node:sqlite";
import {readFileSync} from 'node:fs';
import host from "../multiplayer/worker.mjs";
import assert from "node:assert/strict";
const db=new DatabaseSync(":memory:");db.exec(readFileSync(new URL("../multiplayer/drizzle/0000_lakes.sql",import.meta.url),"utf8"));
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {first:()=>stmt.get(...args),run:()=>stmt.run(...args)};}}},batch(stmts){return stmts.map(x=>x.run())}};
const call=async (action,code,token,total=0,status=200)=>{
 const req=new Request("https://lake.test/api/pair",{method:"POST",headers:{"Content-Type":"application/json","Origin":"https://showmen-cyber.github.io"},body:JSON.stringify({action,code,token,state:[0,-.38,.72,14,0,0,1,1,total,8]})});
 const reply=await host.fetch(req,{DB});assert.equal(reply.status,status);assert.equal(reply.headers.get("Access-Control-Allow-Origin"),"https://showmen-cyber.github.io");return reply.json();
};
const a=await call("create"),b=await call("join",a.code);assert.ok(b.peer);
await call("join",a.code,null,0,409);
await call("sync",a.code,a.token,11);
let upd=await call("sync",a.code,b.token,6);assert.equal(upd.peer[8],11);
assert.equal((await call("sync",a.code,a.token)).peer[8],6);
await call("leave",a.code,b.token);assert.equal((await call("sync",a.code,a.token)).peer,null);
await call("leave",a.code,a.token);assert.equal(db.prepare("select count(*) as n from lake_pairs").get().n,0);
console.log("PASS: room capacity, synchronization, CORS and closing rooms");

import vm from "node:vm";
let endSync;
const pending=new Promise(resolve=>{endSync=resolve});
const sent=[];
const ctx=vm.createContext({location:new URL("https://lake.test/"),book:{open:true},where:"duo",drawBook(){},L:s=>s,AbortSignal,fetch:async(url,{body})=>{
 const msg=JSON.parse(body);
 sent.push(msg.action);
 if(msg.action==="sync")await pending;
 return new Response(JSON.stringify(msg.action==="create"?{code:"AB0000CAB",token:"stub"}:{peer:[0]}));
}});
vm.runInContext(readFileSync(new URL("../src/pair.js",import.meta.url),"utf8")+"\nplayerState=()=>[];",ctx);
await ctx.pairCall("create");
const inflight=ctx.pairCall("sync");
await ctx.pairCall("leave");
endSync();await inflight;
assert.deepEqual(sent,["create","sync","leave"]);
assert.equal(vm.runInContext("pair===null&&!pairBusy",ctx),true);
console.log("PASS: immediate leave while synchronizing and stale response handling");
