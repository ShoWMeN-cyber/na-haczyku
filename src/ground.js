// The same radial mesh supplies the render vertices, ground contacts and road cuts.
const groundCache=new Map(),sectorCount=192;
function groundMesh(){
 const index=life.lake;
 if(groundCache.has(index))return groundCache.get(index);
 const l=lake(),levels=[.998,1.019,1.06,1.10,1.14,1.20,1.26,1.34,1.46,...Array.from({length:30},(_,i)=>1.50+.045*i),2.9,
  ...(index===2?Array.from({length:34},(_,i)=>3+i*.10):Array.from({length:22},(_,i)=>3+i*.08))];
 const [cx,cz]=polar(l,2.24,index===2?1.165:1.14),cy=groundProfile(cx,cz);
 const rays=Array.from({length:sectorCount},(_,i)=>{
  const [x,z]=polar(l,i*TAU/sectorCount,1);
  const pts=levels.map(r=>{
   const X=x*r,Z=z*r,raw=groundProfile(X,Z);
   // Grade the compacted campsite and feather its edges into the original slope.
   const d=Math.hypot(Math.max(0,Math.abs(X-cx+1.6)-4.5),Math.max(0,Math.abs(Z-cz-1.6)-4.4));
   const u=sat(1-d/3.6)*sat((r-1.014)/.062);
   const y=lerp(raw,cy,u*u*(3-2*u));
   return [X,y,Z];
  });
  return {x,z,pts};
 });
 rays.push(rays[0]);
 const mesh={levels,rays,cx,cz};groundCache.set(index,mesh);return mesh;
}
function groundCell(mesh,x,z){
 const l=lake(),a=Math.atan2(z/l.rz,x/l.rx),i=Math.min(sectorCount-1,Math.floor((a<0?a+TAU:a)*sectorCount/TAU));
 const {levels,rays}=mesh,A=rays[i],B=rays[i+1],det=A.x*B.z-A.z*B.x;
 const v=(A.x*z-A.z*x)/det,u=(B.z*x-B.x*z)/det,r=u+v;
 let j=0,hi=levels.length-1;
 while(hi-j>1){const mid=(j+hi)>>1;if(levels[mid]<=r)j=mid;else hi=mid;}
 return {i,j,r,u,v};
}
function landY(x,z){
 const mesh=groundMesh(),{i,j,r,u,v}=groundCell(mesh,x,z),{levels,rays}=mesh;
 if(r<levels[0]||r>levels.at(-1))return groundProfile(x,z);
 const a=rays[i].pts,b=rays[i+1].pts,p=levels[j],q=levels[j+1],f=(r-p)/(q-p);
 const low=a[j][1],high=b[j+1][1];
 // Diagonal runs from a[j] to b[j+1], exactly as in Geometry.quad.
 return lerp(low,high,f)+(u<(1-f)*p?((1-f)-u/p)*(b[j][1]-low):(f-v/q)*(a[j+1][1]-high));
}
// Cut paths at triangle edges, so a long road never bridges a hollow.
function groundPath(m,p0,p1,p2,p3,color,shade=1,raise=.008){
 const mesh=groundMesh(),{levels,rays}=mesh,quad=[p0,p1,p2,p3];
 const corners=quad.map(p=>groundCell(mesh,p[0],p[2])),s0=corners[0].i;
 const sectors=corners.map(p=>p.i+Math.round((s0-p.i)/sectorCount)*sectorCount);
 const left=Math.min(...sectors),right=Math.max(...sectors);
 const lo=Math.max(0,Math.min(...corners.map(p=>p.j))-2),hi=Math.min(levels.length-2,Math.max(...corners.map(p=>p.j))+2);
 const side=(a,b,p)=>(b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]);
 const sign=side(p0,p1,p2)<0?-1:1;
 function face(a,b,c){
  let poly=[a,b,c];
  for(let k=0;k<4;k++){
   const x=quad[k],y=quad[(k+1)%4],out=[];
   let last=poly.at(-1),d=sign*side(x,y,last);
   for(const p of poly){
    const t=sign*side(x,y,p);
    if((d<0)!==(t<0))out.push(mixPoint(last,p,d/(d-t)));
    if(t>=0)out.push(p);
    last=p;d=t;
   }
   if(out.length<3)return;poly=out;
  }
  const pos=poly.map(p=>[p[0],p[1]+raise,p[2]]);
  for(let j=2;j<pos.length;j++)if(Math.abs(side(pos[0],pos[j-1],pos[j]))>1e-8)m.tri(pos[0],pos[j-1],pos[j],color,shade);
 }
 for(let k=left;k<=right;k++){
  const i=(k+sectorCount)%sectorCount,a=rays[i].pts,b=rays[i+1].pts;
  for(let j=lo;j<=hi;j++){face(a[j],b[j],b[j+1]);face(a[j],b[j+1],a[j+1]);}
 }
}
function mainDeck(z,x=0){
 const end=v.shore+3.1,u=sat((z-v.shore-.48)/2.62);
 return lerp(.72,landY(x,end)+.024,u);
}
function board(m,x,y,z,width,height,depth,color,lift){
 const base=m.data.length;
 m.box(x,y,z,width,height,depth,color);
 for(let i=base;i<m.data.length;i+=9)m.data[i+1]+=lift(m.data[i],m.data[i+2]);
}
