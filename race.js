'use strict';
const Race=(function(t){
 const hz=t.hz,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),px=310;
 const day=(date=new Date())=>[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
 function daily(key=day()){
   let n=27;for(const ch of key)n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;return n
 }
 const gear={
   cable:['LONG LINE','Lift crews from 90 px higher.','cable'],
   fins:['STORM FINS','Cut gusts and drift by 65%.','fins'],
   shield:['FARADAY CAGE','Block two lightning strikes.','shield'],
   hull:['REINFORCE','Add a hull plate. Repair all damage.','hull'],
   star:['STAR ENGINE','Balloons grant a 3 s shield.','star'],
   winch:['QUICK WINCH','Double your next four rescue scores.','winch']
 };
 function prepare(s){
   const leg=t.legs[s.stage];
   s.events=leg.events.map(([tick,kind,y],i)=>{
     const j=Math.sin((s.seed%157)*.97+i*3.33+s.stage*1.82);
     return {tick,kind,y:y+(kind==='raft'?0:Math.round(23*j)),hit:false,phase:i*3+s.stage+2*j};
   });
   s.at=0;s.y=392;s.v=0;s.wind=0;s.trail=[];s.lift=-400;s.stun=0;s.inv=0;s.flash=0;s.event=null;s.splash=0;s.legSaved=0;
   s.mode='play';s.offer=null;s.held=false;
 }
 function create(seed=daily()){
   const s={seed,tick:0,stage:0,points:0,saved:0,missed:0,maxHull:4,hull:4,picked:[],streak:0,best:0,
     shields:0,boost:0,pops:0,damage:0,choiceTimes:[],trace:[],dist:0,next:0,alerts:[],replay:[]};
   prepare(s);return s
 }
 function reach(s){return s.picked.includes('cable')?388:478}
 function weather(s,offset=0){
   const elapsed=(s.at+offset)/hz,phase=s.seed%59*.19+2*s.stage;
   const gust=.72*Math.sin(1.84*elapsed+phase)+.27*Math.sin(elapsed*3.97-phase)+.23*Math.sin(4.84*elapsed);
   return Math.round(t.legs[s.stage].wind*gust*(s.picked.includes('fins')?.35:1))
 }
 function position(s,e){
   const sec=s.at/hz;
   return [px+(e.tick-s.at)*t.legs[s.stage].speed/hz,
     e.y+(e.kind==='raft'?5: e.kind==='cell'?22:12)*Math.sin(e.phase+sec*2.6)]
 }
 function offer(s){
   let pool=Object.keys(gear).filter(key=>!s.picked.includes(key));
   // Rotate the draft independently from the weather so practice flights
   // remain comparable on a given day. Prior damage can change the choices.
   let x=(s.seed%97+17*s.stage+s.saved*7+s.pops*11)%pool.length;
   const a=s.hull<=2 && pool.includes('hull')?'hull':pool[x];
   pool=pool.filter(k=>k!==a);
   return [a,pool[(x+2+s.stage)%pool.length]]
 }
 function choose(s,k){
   if(s.mode!=='choose'||(k!==0&&k!==1))return;
   const id=s.offer[k];s.picked.push(id);
   if(id==='hull')s.hull=++s.maxHull;
   if(id==='shield')s.shields+=2;
   if(id==='winch')s.boost=4;
   s.stage++;prepare(s)
 }
 function tell(s,name,msg,pts=0){
    s.points+=pts;
    s.event={tick:s.tick,name,msg,pts};
    s.alerts.push(name)
 }
 function hit(s,sea){
    if(s.inv>0)return;
    if(!sea&&s.shields>0){
      s.shields--;s.inv=118;tell(s,'near','SHIELD HELD');return
    }
    s.damage++;s.hull--;s.streak=0;s.inv=161;s.flash=46;s.stun=10;
    tell(s,'hit',sea?'WAVE STRIKE':'LIGHTNING');
    if(s.hull<=0){s.mode='result';s.alerts.push('fail')}
 }
 function act(s,e){
   const [x,y]=position(s,e),dx=x-px,dy=y-s.y;
   if(e.hit||dx>165||s.mode!=='play')return;
   if(e.kind==='raft'){
     if(dx>=-87&&dx<=70&&s.y>=reach(s)&&s.y<656){
       s.streak++;s.best=Math.max(s.best,s.streak);s.saved+=2;s.legSaved+=2;
       const pts=(500+Math.min(5,s.streak-1)*90)*(s.boost?2:1);
       if(s.boost)s.boost--;
       s.lift=s.tick;s.pickupX=x;s.pickupY=y;e.hit=true;
       tell(s,'rescue','2 RESCUED',pts)
     }else if(dx< -87){
       e.lost=true;e.hit=true;s.missed+=2;s.streak=0;tell(s,'near','OUT OF REACH')
     }
   }else if(e.kind==='cell'){
     if((dx/138)**2+(dy/91)**2<=1){e.hit=true;hit(s,false)}
     else if(dx<0&&dx> -8&&Math.abs(dy)>99&&Math.abs(dy)<137&&!s.inv&&!e.close){
       e.close=true;tell(s,'near','CLOSE CALL',120)
     }
   }else if((dx/80)**2+(dy/69)**2<=1){
     e.hit=true;
     if(e.kind==='balloon'){
       s.pops++;
       if(s.picked.includes('star'))s.inv=360;
       tell(s,'bonus',s.picked.includes('star')?'STAR SHIELD':'STAR',250)
     }else if(s.hull<s.maxHull){
       s.hull++;tell(s,'crate','HULL REPAIRED',100)
     }else{
       tell(s,'crate','SUPPLIES',350)
     }
   }
 }
 function step(s,up){
   if(s.mode!=='play')return [];
   s.alerts=[];s.held=!!up;
   const leg=t.legs[s.stage];
   s.tick++;s.at++;s.dist+=leg.speed/hz;s.wind=weather(s);
   if(s.inv)s.inv--;if(s.flash)s.flash--;if(s.stun)s.stun--;if(s.splash)s.splash--;
   const speed=432+27*s.stage;
   s.v=clamp(s.v+((up?-1:1)*(s.stun?400:1590)-s.v*.99)/hz,-speed,speed);
   s.y+=(s.v+s.wind)/hz;
   if(s.y<139){s.y=139;s.v=Math.max(0,s.v)}
   if(s.y>665){s.y=656;s.v=-510;s.splash=63;hit(s,true)}
   if(s.tick%3===0){
     s.trail.push(s.y);if(s.trail.length>37)s.trail.shift()
   }
   for(const e of s.events)act(s,e);
   if(s.tick%6===0)s.trace.push(Math.round(s.y));
   if(s.mode==='play'&&s.at>=leg.ticks){
      if(s.stage===2){s.mode='result';s.alerts.push('end')}
      else{s.mode='choose';s.offer=offer(s);s.alerts.push('choice')}
   }
   return s.alerts;
 }
 function empty(id=day()){return {day:id,count:0,rows:[],trace:[]}}
 function record(board,s,id=day()){
    if(s.mode!=='result'||!s.saved)return null;
    const b=board.day===id?board:empty(id),n=b.count+1;
    const row={n,saved:s.saved,points:s.points};
    const rows=b.rows.concat(row).sort((a,b)=>b.saved-a.saved||b.points-a.points||a.n-b.n);
    const rank=rows.indexOf(row)+1;
    return {board:{day:id,count:n,rows:rows.slice(0,8),trace:rank===1?s.trace.slice():b.trace},rank:rank>8?0:rank,n}
 }
 function valid(b,id=day()){
    return b&&b.day===id&&Number.isSafeInteger(b.count)&&b.count>=0&&Array.isArray(b.rows)&&b.rows.length<=8&&
      b.rows.every(r=>r&&Number.isInteger(r.n)&&Number.isInteger(r.points)&&Number.isInteger(r.saved)&&r.saved>=2&&r.saved<=24)&&
      Array.isArray(b.trace)&&b.trace.length<=t.total/6&&b.trace.every(y=>Number.isInteger(y)&&y>=130&&y<=665)?b:empty(id)
 }
 return {t,px,hz,create,choose,day,daily,empty,valid,record,step,position,weather,reach,clamp,gear}
})(typeof module!=='undefined'?require('./course.js'):TRACK);
if(typeof module!=='undefined')module.exports=Race;
