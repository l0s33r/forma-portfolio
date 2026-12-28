import {createEngine,CLIENTS,DAYS,DURATIONS,HOLD_MINUTES,time} from "./engine.mjs";
const $=id=>document.getElementById(id);
let engine,views,client;
function fresh(){
 engine=createEngine();client="A";views=Object.fromEntries(CLIENTS.map(c=>[c,{day:"day-1",duration:60,chosen:null,snapshot:engine.snapshot("day-1",60),last:""}]));
}
fresh();
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const button=(label,fn,cls)=>{const b=make("button",label,cls);b.type="button";b.addEventListener("click",fn);return b};
function rev(n){return "r"+String(n).padStart(2,"0")}
function dayLabel(day){return DAYS.find(d=>d.id===day)?.label||"Demo day"}
function feedback(message,error=false){$("feedback").textContent=message;$("feedback").classList.toggle("error",error)}
function updateSnapshot(view){view.snapshot=engine.snapshot(view.day,view.duration);if(!view.snapshot.slots.some(x=>x.start===view.chosen&&x.available))view.chosen=null;view.last=""}
function selectClient(c){client=c;render();feedback("Switched to Client "+c+". This calendar keeps its own last-viewed revision.")}
function changeDay(day){const v=views[client];v.day=day;v.chosen=null;updateSnapshot(v);render();$("days").querySelector('[data-day="'+day+'"]')?.focus()}
function changeDuration(duration){const v=views[client];v.duration=duration;v.chosen=null;updateSnapshot(v);render()}
function choose(start){const v=views[client];if(!v.snapshot.slots.some(s=>s.start===start&&s.available))return;v.chosen=start;v.last="";render();$("slots").querySelector('[data-start="'+start+'"]')?.focus();feedback("Client "+client+" selected "+time(start)+". The interval is not yet held.")}
function hold(){
 const v=views[client];if(v.chosen===null)return;
 const res=engine.hold(client,v.day,v.chosen,v.duration,v.snapshot.rev);
 v.last=res.ok?"HELD":res.code;
 if(res.ok){v.chosen=null;v.snapshot=engine.snapshot(v.day,v.duration)}
 render();feedback(res.message,!res.ok);
}
function act(c,id,action){
 const res=engine[action](c,id);
 views[c].last=res.ok?(action==="confirm"?"CONFIRMED":"CANCELED"):res.code;
 // Only the active client's action refreshes its local snapshot. Other views stay stale.
 views[c].chosen=null;views[c].snapshot=engine.snapshot(views[c].day,views[c].duration);
 render();feedback(res.message,!res.ok);
}
function render(){
 const s=engine.info(),v=views[client];
 $("revision").textContent=rev(s.rev);$("clock").textContent="+"+String(s.minute).padStart(2,"0")+" min";
 $("active-count").textContent=s.bookings.filter(b=>b.status==="held"||b.status==="confirmed").length;
 for(const c of CLIENTS)$("client-"+c.toLowerCase()).setAttribute("aria-pressed",String(client===c));
 $("view-state").classList.toggle("stale",v.snapshot.rev!==s.rev);
 $("view-revision").textContent="View "+rev(v.snapshot.rev)+" · "+(v.snapshot.rev===s.rev?"fresh":"STALE · shared "+rev(s.rev));
 $("days").replaceChildren();
 for(const d of DAYS){const b=button(d.label,()=>changeDay(d.id));b.dataset.day=d.id;b.setAttribute("aria-pressed",String(d.id===v.day));b.append(make("small",d.weekday+" · fictional"));$("days").append(b)}
 for(const duration of DURATIONS)$("duration-"+duration).setAttribute("aria-pressed",String(v.duration===duration));
 $("slots").replaceChildren();
 for(const slot of v.snapshot.slots){const b=button(time(slot.start),()=>choose(slot.start));b.dataset.start=String(slot.start);b.setAttribute("aria-pressed",String(v.chosen===slot.start));b.disabled=!slot.available;b.setAttribute("aria-label",time(slot.start)+" "+(slot.available?"available":slot.reason));if(!slot.available)b.append(make("small","Unavailable"));$("slots").append(b)}
 $("selection-text").textContent=v.chosen===null?"No time selected":dayLabel(v.day)+" · "+time(v.chosen)+"–"+time(v.chosen+v.duration);
 const mine=s.bookings.find(b=>b.client===client&&(b.status==="held"||b.status==="confirmed"));
 $("hold").disabled=v.chosen===null||Boolean(mine);
 $("client-cards").replaceChildren();
 for(const c of CLIENTS){
  const current=s.bookings.find(b=>b.client===c&&(b.status==="held"||b.status==="confirmed"));
  const last=[...s.bookings].reverse().find(b=>b.client===c);
  const card=make("section",undefined,"client-card"),head=make("div",undefined,"client-card-head"),title=make("h4");title.append(make("i",c),make("span","Client "+c));
  const status=current?current.status.toUpperCase():views[c].last==="CONFLICT"?"CONFLICT":last?last.status.toUpperCase():"EMPTY";
  head.append(title,make("span",status,"status-badge"+(status==="CONFLICT"?" conflict":"")));card.append(head);
  if(current){
    const p=make("p",undefined,"hold-info");p.append(make("strong",current.id),document.createElement("br"),make("span",dayLabel(current.day)+" · "+time(current.start)+"–"+time(current.end)+" · "+current.duration+" min"));
    if(current.status==="held")p.append(document.createElement("br"),make("span",Math.max(0,current.expires-s.minute)+" simulated minutes left"));
    else p.append(document.createElement("br"),make("span","Confirmed in memory only. No real appointment."));
    card.append(p);
    const actions=make("div",undefined,"booking-actions");
    if(current.status==="held")actions.append(button("Confirm mock appointment",()=>act(c,current.id,"confirm"),"small"));
    actions.append(button("Cancel",()=>act(c,current.id,"cancel"),"small"));card.append(actions)
  }else card.append(make("p",status==="CONFLICT"?"Conflicting reservation rejected; no active booking.":last?last.id+" · no active interval.":"No active reservation.","muted"));
  card.dataset.client=c;$("client-cards").append(card);
 }
 $("events").replaceChildren();
 for(const e of s.events){
  const li=make("li"),meta=make("span",String(e.seq).padStart(2,"0")+" · "+rev(e.rev)+" · +"+e.minute+"m","meta"),type=make("span",e.type+" / "+e.client,"event-type"+(e.type==="CONFLICT"?" conflict":""));
  li.append(meta,type,make("p",e.detail));$("events").append(li)
 }
}
function race(){
 fresh();const a=views.A,b=views.B;
 a.chosen=600;b.chosen=600;
 const first=engine.hold("A",a.day,a.chosen,a.duration,a.snapshot.rev);
 if(first.ok){a.last="HELD";a.chosen=null;a.snapshot=engine.snapshot(a.day,a.duration)}
 client="B";
 const second=engine.hold("B",b.day,b.chosen,b.duration,b.snapshot.rev);b.last=second.code;
 render();feedback("Race complete: Client A holds 10:00; Client B tried the stale slot and was rejected. Refresh Client B or cancel/expire Client A’s hold.",true);
 $("sandbox").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
}
for(const c of CLIENTS)$("client-"+c.toLowerCase()).addEventListener("click",()=>selectClient(c));
for(const d of DURATIONS)$("duration-"+d).addEventListener("click",()=>changeDuration(d));
$("refresh").addEventListener("click",()=>{updateSnapshot(views[client]);render();feedback("Client "+client+" refreshed to the current shared revision.")});
$("hold").addEventListener("click",hold);
$("advance").addEventListener("click",()=>{engine.advance(HOLD_MINUTES);render();feedback("Virtual time advanced by 15 minutes. Expired holds release their intervals; refresh stale views.")});
$("reset").addEventListener("click",()=>{fresh();render();feedback("Fresh sandbox. All mock state was reset.")});
$("race").addEventListener("click",race);$("run-race-top").addEventListener("click",race);
render();
