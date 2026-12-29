import{MOTIFS,initial,normalize,layout,toggle,metrics,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(initial(query));
const motif=$("motif"),operation=$("operation"),kernel=$("kernel"),steps=$("steps");
const cells=$("cells"),ns="http://www.w3.org/2000/svg";let draft=history.current;
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function reportDraft(){
  $("draft-count").textContent=String(metrics(draft.grid).count);
  $("draft-status").textContent=JSON.stringify(draft)===JSON.stringify(history.current)?
    "Applied settings":"Draft differs from applied settings";
}
function drawDraft(){
  cells.replaceChildren();
  for(let y=0;y<7;y++)for(let x=0;x<7;x++){
    const button=document.createElement("button");button.type="button";
    const on=()=>Boolean(draft.grid[y][x]);
    button.dataset.x=String(x);button.dataset.y=String(y);
    button.setAttribute("aria-label","Row "+(y+1)+", column "+(x+1));
    button.setAttribute("aria-pressed",String(on()));button.textContent=on()?"■":"·";
    button.addEventListener("click",()=>{
      draft=toggle(draft,x,y);button.setAttribute("aria-pressed",String(on()));
      button.textContent=on()?"■":"·";reportDraft();
    });
    cells.append(button);
  }
  reportDraft();
}
function paint(){
  const m=layout(history.current);
  for(const [id,g] of [["source",m.source],["output",m.output]]){
    const out=$(id);out.replaceChildren();
    g.forEach((r,y)=>r.forEach((v,x)=>out.append(node("rect",{x:25+50*x,y:25+50*y,
      width:49,height:49,"data-x":x,"data-y":y,"data-on":v,class:v?"filled":"vacant"}))));
  }
  $("applied").textContent=m.state.motif+" / "+m.state.operation+" / "+m.state.kernel+
    " / "+m.state.steps;
  for(const [key,metric] of [["count","count"],["perimeter","perimeter"],
    ["components","components"]]){
    $("before-"+key).textContent=String(m.before[metric]);
    $("after-"+key).textContent=String(m.after[metric]);
  }
  $("rows").textContent=m.output.map(r=>r.join("")).join(" / ");
  $("undo").disabled=!history.canUndo;
}
function sync(){
  draft=history.current;motif.value=draft.motif;operation.value=draft.operation;
  kernel.value=draft.kernel;steps.value=String(draft.steps);drawDraft();paint();
}
motif.addEventListener("change",()=>{draft=initial(motif.value);operation.value=draft.operation;
  kernel.value=draft.kernel;steps.value=String(draft.steps);drawDraft();});
for(const e of [operation,kernel,steps])e.addEventListener("change",()=>{
  draft=normalize({...draft,operation:operation.value,kernel:kernel.value,steps:steps.value});
  reportDraft();
});
$("apply").addEventListener("click",()=>{history.apply(draft);sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
