import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
const port=8770,base="http://127.0.0.1:"+port;
const proc=spawn("python",["-m","http.server",String(port),"--bind","127.0.0.1","--directory","docs"],{stdio:"inherit"});
let browser;
await mkdir("test-results",{recursive:true});
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1366,height:900},{width:390,height:844},{width:768,height:900}]){
  const context=await browser.newContext({viewport,reducedMotion:"reduce"});
  const page=await context.newPage(),errors=[],external=[],writes=[];
  page.on("pageerror",e=>errors.push(String(e)));page.on("request",r=>{if(!r.url().startsWith(base+"/"))external.push(r.url());if(r.method()!=="GET")writes.push(r.method())});
  await page.goto(base+"/booking.html");
  await page.getByRole("heading",{name:"The appointment sandbox"}).waitFor();
  assert.equal(await page.locator("#active-count").textContent(),"0");
  await page.screenshot({path:"test-results/start-"+viewport.width+".png",fullPage:true});
  await page.locator("#slots [data-start='600']").click();
  assert.match(await page.locator("#selection-text").textContent(),/10:00–11:00/);
  await page.getByRole("button",{name:"Client B",exact:true}).click();
  await page.locator("#slots [data-start='600']").click();
  await page.getByRole("button",{name:"Client A",exact:true}).click();
  await page.getByRole("button",{name:"Hold demo slot"}).click();
  assert.equal(await page.locator("#active-count").textContent(),"1");
  assert.match(await page.locator('[data-client="A"] .status-badge').textContent(),/HELD/);
  await page.getByRole("button",{name:"Client B",exact:true}).click();
  assert.match(await page.locator("#view-revision").textContent(),/STALE/);
  await page.getByRole("button",{name:"Hold demo slot"}).click();
  assert.match(await page.locator("#feedback").textContent(),/Rejected/);
  assert.match(await page.locator('[data-client="B"] .status-badge').textContent(),/CONFLICT/);
  assert.equal(await page.locator("#active-count").textContent(),"1");
  await page.screenshot({path:"test-results/conflict-"+viewport.width+".png",fullPage:true});
  await page.getByRole("button",{name:"Refresh calendar"}).click();
  assert.equal(await page.locator("#slots [data-start='600']").isDisabled(),true);
  await page.locator('[data-client="A"]').getByRole("button",{name:"Confirm mock appointment"}).click();
  assert.match(await page.locator('[data-client="A"] .status-badge').textContent(),/CONFIRMED/);
  await page.locator('[data-client="A"]').getByRole("button",{name:"Cancel",exact:true}).click();
  assert.equal(await page.locator("#active-count").textContent(),"0");
  await page.getByRole("button",{name:"Refresh calendar"}).click();
  assert.equal(await page.locator("#slots [data-start='600']").isEnabled(),true);
  await page.locator("#slots [data-start='600']").click();await page.getByRole("button",{name:"Hold demo slot"}).click();
  await page.getByRole("button",{name:"Advance 15 min"}).click();
  assert.equal(await page.locator("#active-count").textContent(),"0");
  assert.match(await page.locator('[data-client="B"] .status-badge').textContent(),/EXPIRED/);
  await page.getByRole("button",{name:"Reset sandbox"}).click();
  await page.locator("#duration-80").click();assert.equal(await page.locator("#slots [data-start='600']").isDisabled(),true);
  await page.locator("#slots [data-start='540']").click();await page.getByRole("button",{name:"Hold demo slot"}).click();
  await page.getByRole("button",{name:"Run a double-booking scenario"}).click();
  assert.match(await page.locator("#feedback").textContent(),/rejected/);
  assert.equal(await page.locator("#active-count").textContent(),"1");
  const separate=await browser.newContext();const p2=await separate.newPage();await p2.goto(base+"/booking.html");assert.equal(await p2.locator("#active-count").textContent(),"0");await separate.close();
  assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
  await page.reload();assert.equal(await page.locator("#active-count").textContent(),"0");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal(await page.locator("input,textarea,form").count(),0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(writes,[]);
  // Gallery routes and controls
  await page.goto(base);
  assert.equal(await page.locator("article").count(),15);
  await page.locator("article button").first().click();
  await page.locator("#likes").click();
  assert.equal(await page.locator("article").count(),1);
  await page.locator("#likes").click();
  for(const link of (await page.locator("article a").evaluateAll(els=>els.map(el=>el.href))).slice(0,14)){
    await page.goto(link);
    await page.locator(".action").waitFor();
    await page.locator("fieldset").first().locator("button").nth(1).click();
    await page.locator(".action").click();
    assert.match(await page.locator("[role=status]").innerText(),/₽/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),link);
    await page.locator("[role=status] button").click();
  }
  assert.deepEqual(errors,[]);
  console.log("Gallery passed",viewport);
  await context.close();console.log("Browser passed",viewport);
 }
}finally{await browser?.close();proc.kill()}
