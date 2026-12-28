// Pure synthetic state machine. No DOM, network, storage, or production code.
export const CLIENTS=["A","B"], DURATIONS=[60,80], HOLD_MINUTES=15;
export const DAYS=[{id:"day-1",label:"Day 1",weekday:"Monday"},{id:"day-2",label:"Day 2",weekday:"Tuesday"},{id:"day-3",label:"Day 3",weekday:"Wednesday"}];
export const STARTS=[540,600,660,780,840,900,960];
const WINDOWS=[[540,720],[780,1020]];
const blocked=[{day:"day-1",start:660,end:720},{day:"day-2",start:840,end:900}];
export const time=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
export const overlap=(a,b)=>a.day===b.day&&a.start<b.end&&b.start<a.end;
const validSlot=(day,start,duration)=>DAYS.some(x=>x.id===day)&&STARTS.includes(start)&&DURATIONS.includes(duration)&&WINDOWS.some(([a,b])=>start>=a&&start+duration<=b);
const active=b=>b.status==="held"||b.status==="confirmed";
const copy=b=>({...b});
const event=(state,type,client,detail)=>{state.events.unshift({seq:++state.sequence,minute:state.minute,rev:state.rev,type,client,detail});state.events=state.events.slice(0,40)};
export function createEngine(){
  const state={minute:0,rev:1,sequence:0,nextId:1,bookings:[],events:[]};
  event(state,"INIT","—","Synthetic schedule loaded. No production connection.");
  function expire(){
    for(const b of state.bookings)if(b.status==="held"&&b.expires<=state.minute){b.status="expired";state.rev++;event(state,"EXPIRE",b.client,b.id+" hold expired; interval released")}
  }
  function currentlyAvailable(day,start,duration){
    if(!validSlot(day,start,duration))return {available:false,reason:"outside working interval"};
    const requested={day,start,end:start+duration};
    if(blocked.some(b=>overlap(b,requested)))return {available:false,reason:"fixture unavailable"};
    if(state.bookings.some(b=>active(b)&&overlap(b,requested)))return {available:false,reason:"overlapping active reservation"};
    return {available:true,reason:"available"};
  }
  function snapshot(day,duration){
    expire();
    return {rev:state.rev,day,duration,slots:STARTS.map(start=>({start,...currentlyAvailable(day,start,duration)}))};
  }
  function reject(code,client,detail){event(state,code,client,detail);return {ok:false,code,message:detail,rev:state.rev}}
  function hold(client,day,start,duration,viewRev){
    expire();
    if(!CLIENTS.includes(client)||!validSlot(day,start,duration))return reject("INVALID",client,"The interval is outside the synthetic schedule.");
    if(state.bookings.some(b=>active(b)&&b.client===client))return reject("LIMIT",client,"This client already has an active demo appointment.");
    const check=currentlyAvailable(day,start,duration);
    if(!check.available)return reject("CONFLICT",client,"Rejected at current revision "+state.rev+" — "+check.reason+". Refresh the calendar.");
    const b={id:"DEMO-"+String(state.nextId++).padStart(3,"0"),client,day,start,end:start+duration,duration,status:"held",expires:state.minute+HOLD_MINUTES};
    state.bookings.push(b);state.rev++;event(state,"HOLD",client,b.id+" · "+time(start)+"–"+time(b.end)+" · view r"+viewRev+" → commit r"+state.rev);
    return {ok:true,code:"HELD",booking:copy(b),rev:state.rev,message:"Demo slot held for 15 simulated minutes."};
  }
  function confirm(client,id){
    expire();
    const b=state.bookings.find(x=>x.id===id&&x.client===client);
    if(!b||b.status!=="held")return reject("INVALID",client,"No active hold for this client.");
    // A held booking is already in the active interval set.
    if(state.bookings.some(x=>x.id!==id&&active(x)&&overlap(x,b)))return reject("CONFLICT",client,"An overlapping active reservation exists.");
    b.status="confirmed";state.rev++;event(state,"CONFIRM",client,b.id+" confirmed in memory only");
    return {ok:true,booking:copy(b),rev:state.rev,message:"Mock appointment confirmed. Nothing was sent."};
  }
  function cancel(client,id){
    expire();
    const b=state.bookings.find(x=>x.id===id&&x.client===client);
    if(!b||!active(b))return reject("INVALID",client,"No active appointment for this client.");
    b.status="canceled";state.rev++;event(state,"CANCEL",client,b.id+" canceled; interval released");
    return {ok:true,booking:copy(b),rev:state.rev,message:"Mock appointment canceled; the interval is available again."};
  }
  function advance(minutes){if(!Number.isInteger(minutes)||minutes<1||minutes>60)return;state.minute+=minutes;event(state,"CLOCK","—","Virtual clock advanced by "+minutes+" minutes");expire();}
  function info(){expire();return {...state,bookings:state.bookings.map(copy),events:state.events.map(copy)}}
  return {snapshot,hold,confirm,cancel,advance,info};
}
