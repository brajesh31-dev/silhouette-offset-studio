const bits=a=>Object.freeze(a.map(r=>Object.freeze([...r].map(Number))));
export const MOTIFS=Object.freeze({
  arch:bits(["0000000","0111110","0100010","0100010","0100010","0100010","0000000"]),
  notch:bits(["0000000","0111100","0111100","0110000","0111000","0111100","0000000"]),
  cross:bits(["0001000","0001000","0011100","1111111","0011100","0001000","0001000"]),
  islands:bits(["0000000","0110010","0110010","0000000","0011100","0010100","0000000"])
});
export function initial(motif="arch"){
  const key=Object.hasOwn(MOTIFS,motif)?motif:"arch";
  return {motif:key,grid:MOTIFS[key].map(r=>[...r]),operation:"dilate",kernel:"cross",steps:1};
}
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
function offsets(kernel){
  return kernel==="cross"?[[0,0],...N4]:
    Array.from({length:9},(_,i)=>[i%3-1,Math.floor(i/3)-1]);
}
export function normalize(s){
  const base=initial(s.motif),g=s.grid;
  const valid=Array.isArray(g)&&g.length===7&&g.every(r=>Array.isArray(r)&&r.length===7&&
    r.every(v=>v===0||v===1));
  return {...base,grid:valid?g.map(r=>[...r]):base.grid,
    operation:["original","dilate","erode","open","close"].includes(s.operation)?
      s.operation:"dilate",kernel:s.kernel==="square"?"square":"cross",steps:Number(s.steps)===2?2:1};
}
const at=(g,x,y)=>g[y]?.[x]||0;
export function pass(grid,kernel,dilate){
  const o=offsets(kernel);
  return grid.map((r,y)=>r.map((_,x)=>Number(dilate?
    o.some(([dx,dy])=>at(grid,x+dx,y+dy)):o.every(([dx,dy])=>at(grid,x+dx,y+dy)))));
}
export function transform(state){
  const s=normalize(state);let g=s.grid;
  const repeat=d=>{for(let i=0;i<s.steps;i++)g=pass(g,s.kernel,d);};
  if(s.operation==="dilate")repeat(true);
  if(s.operation==="erode")repeat(false);
  if(s.operation==="open"){repeat(false);repeat(true);}
  if(s.operation==="close"){repeat(true);repeat(false);}
  return g;
}
export function metrics(g){
  let count=0,perimeter=0,components=0;
  const seen=new Set(),key=(x,y)=>y*7+x;
  for(let y=0;y<7;y++)for(let x=0;x<7;x++){
    if(!g[y][x])continue;
    count++;perimeter+=N4.filter(([dx,dy])=>!at(g,x+dx,y+dy)).length;
    if(seen.has(key(x,y)))continue;
    components++;const queue=[[x,y]];seen.add(key(x,y));
    while(queue.length){
      const [a,b]=queue.pop();
      for(const [dx,dy] of N4){
        const u=a+dx,v=b+dy,k=key(u,v);
        if(at(g,u,v)&&!seen.has(k)){seen.add(k);queue.push([u,v]);}
      }
    }
  }
  return {count,perimeter,components};
}
export function layout(state){
  const s=normalize(state),output=transform(s);
  return {state:s,source:s.grid,output,before:metrics(s.grid),after:metrics(output)};
}
export function toggle(state,x,y){
  const s=normalize(state);
  if(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<7&&y>=0&&y<7)
    s.grid[y][x]^=1;
  return s;
}
export function createHistory(base=initial()){
  let current=normalize(base),past=[];
  return{
    get current(){return normalize(current);},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(JSON.stringify(next)===JSON.stringify(current))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=initial();}
  };
}
