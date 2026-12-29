const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/silhouette-offset-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const grid=async(id,rows)=>{
    const a=await l(id).locator("rect").evaluateAll(es=>es.map(e=>({
      x:Number(e.dataset.x),y:Number(e.dataset.y),on:Number(e.dataset.on),
      coords:["x","y","width","height"].map(k=>Number(e.getAttribute(k))),
      fill:getComputedStyle(e).fill
    })));
    assert.equal(a.length,49);
    for(const c of a){
      assert.equal(c.on,Number(rows[c.y][c.x]));
      assert.deepEqual(c.coords,[25+50*c.x,25+50*c.y,49,49]);
      assert.equal(c.fill,c.on?(id==="source"?"rgb(35, 45, 83)":"rgb(174, 88, 75)"):
        "rgb(228, 224, 216)");
    }
  };
  const original=["0000000","0111110","0100010","0100010","0100010","0100010","0000000"];
  const baseOut=["0111110","1111111","1111111","1110111","1110111","1110111","0100010"];
  await text("applied","arch / dilate / cross / 1");await text("before-count",13);
  await text("after-count",39);await text("before-perimeter",28);
  await text("after-perimeter",36);await text("after-components",1);
  await grid("source",original);await grid("output",baseOut);
  const first=l("cells").locator('button[data-x="0"][data-y="0"]');
  await first.focus();await page.keyboard.press("Space");
  assert.equal(await first.getAttribute("aria-pressed"),"true");
  assert.equal(await first.evaluate(e=>e===document.activeElement),true);
  await text("draft-count",14);await text("before-count",13);
  await l("kernel").focus();await page.keyboard.press("End");
  await l("steps").focus();await page.keyboard.press("End");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","arch / dilate / square / 2");await text("before-count",14);
  await text("before-components",2);await text("after-count",49);
  await text("after-perimeter",28);await text("after-components",1);
  await grid("output",Array(7).fill("1111111"));
  await l("undo").click();await grid("output",baseOut);
  await l("operation").selectOption("erode");await l("apply").click();
  await text("after-count",0);await text("after-perimeter",0);await text("after-components",0);
  await grid("output",Array(7).fill("0000000"));
  await l("reset").click();await grid("output",baseOut);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=islands"]').click();
  await text("applied","islands / dilate / cross / 1");
  await text("before-count",11);await text("before-components",3);
  await text("after-count",34);await text("after-perimeter",32);await text("after-components",1);
  await grid("output",["0110010","1111111","1111111","0111110","0111110","0111110","0010100"]);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted silhouette journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
