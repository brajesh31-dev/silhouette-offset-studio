import assert from "node:assert/strict";
import{test}from "node:test";
import{MOTIFS,initial,layout,toggle,metrics,createHistory}from "../site/model.mjs";
const coords=Array.from({length:49},(_,i)=>[i%7,Math.floor(i/7)]);
const distance=(x,y,u,v,k)=>k==="cross"?Math.abs(x-u)+Math.abs(y-v):
  Math.max(Math.abs(x-u),Math.abs(y-v));
function stage(g,k,dilate){
  const occupied=coords.filter(([x,y])=>g[y][x]);
  return Array.from({length:7},(_,y)=>Array.from({length:7},(_,x)=>{
    if(dilate)return Number(occupied.some(([u,v])=>distance(x,y,u,v,k)<=1));
    const points=coords.filter(([u,v])=>distance(x,y,u,v,k)<=1);
    const need=k==="cross"?5:9;
    return Number(points.length===need&&points.every(([u,v])=>g[v][u]));
  }));
}
function oracle(s){
  let g=s.grid,ops={original:[],dilate:[true],erode:[false],
    open:[false,true],close:[true,false]}[s.operation];
  for(const d of ops)for(let i=0;i<s.steps;i++)g=stage(g,s.kernel,d);
  return g;
}
// Independent connected components by set merging of touching occupied coordinates.
function stats(g){
  const p=coords.filter(([x,y])=>g[y][x]);
  let groups=p.map(v=>[v]),pairs=0;
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
    if(distance(...p[i],...p[j],"cross")!==1)continue;
    pairs++;
    const a=groups.findIndex(z=>z.includes(p[i])),b=groups.findIndex(z=>z.includes(p[j]));
    if(a!==b){groups[a].push(...groups[b]);groups.splice(b,1);}
  }
  return {count:p.length,perimeter:4*p.length-2*pairs,components:groups.length};
}
test("all motifs and single-cell edits, operations, kernels and steps",()=>{
  for(const motif of Object.keys(MOTIFS))for(let edit=-1;edit<49;edit++){
    const base=initial(motif),s=edit<0?base:toggle(base,edit%7,Math.floor(edit/7));
    for(const operation of ["original","dilate","erode","open","close"]){
      for(const kernel of ["cross","square"])for(const steps of [1,2]){
        const state={...s,operation,kernel,steps},m=layout(state),e=oracle(state);
        assert.deepEqual(m.output,e);assert.deepEqual(m.after,stats(e));
        assert.deepEqual(m.before,stats(s.grid));
      }
    }
  }
});
test("empty/full and history",()=>{
  const b=initial(),empty=Array.from({length:7},()=>Array(7).fill(0));
  const full=empty.map(r=>r.map(()=>1));
  assert.deepEqual(metrics(empty),{count:0,perimeter:0,components:0});
  assert.deepEqual(metrics(full),{count:49,perimeter:28,components:1});
  const h=createHistory();assert.equal(h.apply(b),false);
  assert.equal(h.apply(toggle(b,0,0)),true);assert.equal(h.undo(),true);
  assert.deepEqual(h.current,b);h.reset();assert.equal(h.canUndo,false);
});
