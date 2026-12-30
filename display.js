'use strict';
function painter(factory) {
 const server = typeof module!=='undefined';
 const R=server?require('./race.js'):Race;
 const plane=server?require('./plane.js').drawPlane:drawPlane;
 const landscape=(server?require('./weather.js').makeWeather:makeWeather)(factory);
 const sprite=server?require('./rescue.js').drawRescue:drawRescue;
 const ink='#082944',navy='#073050',white='#fff8de',sun='#ffdb4f',red='#ed4832',aqua='#62f7ea';
 const t=R.t,px=R.px;
 const p2=x=>String(x).padStart(2,'0'),num=x=>Number(x).toLocaleString('en-US');
 let c;
 function type(s,x,y,h,color=ink,slant=false,align='left',max=1500){
   c.font=h+'px '+(slant?'Speed':'Gauge')+',sans-serif';c.textAlign=align;c.textBaseline='alphabetic';
   c.fillStyle=color;c.fillText(s,x,y,max)
 }
 function path(a,color,width=0){
   c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
 }
 function slab(x,y,w,h,col,k=14){path([x+k,y,x+w,y,x+w-k,y+h,x,y+h],col)}
 function line(x,y,X,Y,color,w=2){path([x,y,X,Y],color,w)}
 function jet(x,y,size,angle,time,ghost=false){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(size/400,size/400);plane(c,time,ghost);c.restore()
 }
 function badge(x,y){
   c.save();c.translate(x,y); for(let i=0;i<3;i++)slab(i*11,0,16,22,i===2?sun:white,8);
   c.restore()
 }
 function thing(id,x,y,tm,scale=1,variant=0,angle=0){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);sprite(c,id,tm,variant);c.restore()
 }
 function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,6.29);c.fillStyle=col;c.fill()}
 function halo(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
 function label(txt,x,y,k=28,col=white,base=ink,w=160){
   slab(x-w/2,y-k-6,w,k+15,base,11);type(txt,x,y,k,col,true,'center',w-26)
 }
 function tether(x,y,X,Y){
   c.save();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-5,(y+Y)/2-5,X,Y);c.lineWidth=6;c.strokeStyle=ink;c.stroke();
   c.lineWidth=2.3;c.strokeStyle=white;c.setLineDash([8,7]);c.stroke();c.restore();
 }
 function title(ui,tm){
   const h=Math.sin(tm*1.5)*13;
   c.save();c.translate(0,h);c.rotate(-.015);
   for(let i=0;i<3;i++){
     c.beginPath();c.moveTo(-50,656+68*i);c.bezierCurveTo(473,624+66*i,496,322+27*i,849,279+10*i);
     c.lineWidth=32-6*i;c.strokeStyle=['#fff5ceaa','#ff693879','#fffaed96'][i];c.stroke()
   }
   c.restore();
   const a=tm*1.84;
   tether(1045,354+h,915+32*Math.sin(a),609+h);
   thing('sailor',915+32*Math.sin(a),638+h,tm,1.86,0,.09*Math.cos(a));
   jet(1040,290+h,637,-.19,tm);
   thing('raft',1274,721+6*Math.sin(a),tm,1.61);
   c.save();c.translate(58,86);c.rotate(-.055);
   slab(36,-20,420,51,ink);badge(64,-6);
   type('COASTAL RESCUE   /   UNIT 07',116,15,29,white,false,'left',309);
   for (let i=0;i<2;i++) {
     const x=i?0:22,y=i?373:201;
     type(i?'WAKE':'GATE',x-6,y+10,219,ink,true,'left',585);
     type(i?'WAKE':'GATE',x,y,219,i?sun:white,true,'left',585);
   }
   c.restore();
   slab(43,480,586,60,ink,18);
   type('FLY LOW TO LIFT STRANDED CREWS',87,524,40,white,true,'left',504);
   slab(27,540,554,55,white);
   type('HOLD TO CLIMB',78,578,31);type('RELEASE TO DIVE',333,578,31);
   path([49,579,59,559,69,579],red);path([305,559,315,579,325,559],red);
   const y=662+Math.sin(tm*3)*3;
   slab(28,y+8,525,85,ink,24);slab(33,y,525,85,sun,24);
   type('LAUNCH',85,y+61,52,ink,true);type('SPACE  /  TAP',297,y+55,31,ink);path([490,y+24,511,y+42,490,y+60],ink,6);
   const top=ui.board.rows[0];
   slab(619,690,438,56,ink);
   type(top?'BEST   '+top.saved+'  RESCUED    /    '+num(top.points):'3 FRONTS     /     24 LIVES',839,729,31,white,true,'center',388);
   slab(1094,22,318,50,ink); type(ui.mute?'M   MUTED':'M   SOUND',1126,57,25,white);type('B   BOARD',1261,57,25,aqua);
 }
 function hud(ui,s){
   c.fillStyle=ink;c.fillRect(0,0,1440,86);
   badge(32,33);type('0'+(s.stage+1),85,60,45,sun,true);
   type(t.legs[s.stage].name.toUpperCase(),149,55,30,white,true,'left',249);
   type('HULL',447,53,24,aqua);
   for(let j=0;j<s.maxHull;j++)slab(512+j*28,28,29,32,j<s.hull?s.hull<=1?'#ff684e':sun:'#31516b',8);
   type('RESCUED',735,54,25,aqua);type(s.saved+' / 24',838,61,44,white,true);
   type('SCORE',1046,55,25,aqua);type(num(s.points),1263,61,45,white,true,'right');
   type(Math.ceil((t.total-s.tick)/120)+'s',1400,59,42,sun,true,'right');
   c.fillStyle='#25475e';c.fillRect(0,86,1440,6);c.fillStyle=sun;c.fillRect(0,86,1440*s.at/t.legs[s.stage].ticks,6);
   const power=Math.abs(s.wind),down=s.wind>0;
   slab(-14,111,250,55,ink);
   const v=down?1:-1;line(33,137-v*13,33,137+v*12,down?sun:aqua,4);path([23,137+v*3,33,137+v*14,43,137+v*3],down?sun:aqua,4);
   type(power<10?'CALM':(down?'DOWNDRAFT':'UPDRAFT'),62,147,24,white);
   type(''+Math.round(power/5),208,148,30,down?sun:aqua,true,'right');
   if(s.event){
     const e=s.event,age=(s.tick-e.tick)/120;
     if(age<1.12){
       c.save();c.globalAlpha=Math.min(1,(1.12-age)*5);
       const bad=e.name==='hit'||e.msg==='OUT OF REACH';
       label(e.msg+(e.pts?'   +'+e.pts:''),735,184-12*Math.min(1,age*5),39,bad?white:sun,bad?'#ba2e20':ink,386);c.restore()
     }
   }
   slab(-30,751,588,59,ink);
   type(ui.up?'CLIMBING':'DIVING',30,791,29,ui.up?aqua:sun,true);
   type('STREAK   '+s.streak,202,790,28,white,true);
   if(s.shields||s.boost)type(s.shields?'SHIELD ×'+s.shields:'2× LEFT   '+s.boost,394,790,26,aqua);
   else type('LEG   '+s.legSaved+' / '+(6+2*s.stage),387,790,26,aqua);
   if(s.picked.length){
     slab(939,751,535,59,ink);
     type(s.picked.map(k=>R.gear[k][0]).join('    /    '),1393,790,28,sun,true,'right',420)
   }
 }
 function flight(ui,tm){
   const s=ui.s,low=R.reach(s),ready=s.y>=low&&s.y<656;
   const nearby=s.events.find(e=>e.kind==='raft'&&!e.hit&&R.position(s,e)[0]<1360);
   const ty=R.clamp(s.y+11,150,641);
   const shake=s.flash>19?6*(s.flash-19)/27:0;
   c.save();c.translate(Math.sin(tm*137)*shake,Math.cos(tm*125)*shake);
   if(nearby){
     const bx=R.position(s,nearby)[0];
     const l=px-58;
     const g=c.createLinearGradient(l,0,Math.max(l+1,bx),0);g.addColorStop(0,ready?'#31fdda3f':'#ffe35935');g.addColorStop(1,'#ffe0650a');
     c.fillStyle=g;c.fillRect(l,low,bx-l,655-low);
     c.save();c.setLineDash([12,12]);line(l,low,bx,low,ready?aqua:sun,3);line(l,655,bx,655,'#ff8a5f',2);c.restore();
     path([l+28,low,l,low,l,655,l+28,655],ink,8);
     path([l+28,low,l,low,l,655,l+28,655],ready?aqua:sun,4);
     if(bx>470){
       label(ready?'HOLD LEVEL':s.y>=656?'PULL UP':'FLY LOWER',R.clamp(bx,548,1290),low-21,27,ready?aqua:sun,ink,180)
     }
   }
   const leg=t.legs[s.stage];
   const leader=ui.board.trace[Math.floor(s.tick/6)];
   if(leader&&Math.abs(s.y-leader)>66){
      c.save();c.globalAlpha=.38;jet(px,leader,103,0,tm,true);c.restore()
   }
   for(let i=0;i<4;i++){
     let bx=1440-(s.dist+i*752)%3008;
     if(bx>0&&bx<1500)thing('buoy',bx,726+Math.sin(tm*3)*3,tm,.71)
   }
   for(const e of s.events){
     const [x,y]=R.position(s,e);if(x< -160||x>1640)continue;
     if(e.kind==='raft'){
       thing('raft',x,y,tm,1.07,e.hit&&!e.lost?1:0);
       if(!e.hit)label('SOS   ×2',x,610+5*Math.sin(tm*5),25,white,'#bd351d',123);
     }else if(!e.hit){
       if(e.kind==='cell')halo(x,y,144,'#6544e674');
       else halo(x,y,89,e.kind==='crate'?'#e7ff9571':'#ffef7180');
       thing(e.kind,x,y,tm,e.kind==='cell'?1.07:.93);
     }
   }
   const trail=s.trail;
   for(let i=1;i<trail.length;i++){
     const x=px-35-(trail.length-i)*leg.speed/40;
     c.save();c.globalAlpha=(i/trail.length)*.78;
     line(x-leg.speed/40,trail[i-1],x,trail[i],s.hull===1?'#5e4553':'#fffcec',2+9*i/trail.length);c.restore();
   }
   const lift=(s.tick-s.lift)/120;
   if(lift<.95){
      const a=1-(1-lift/.95)**2,X=px+(s.pickupX-px)*(1-a)-36*a,Y=(1-a)*(s.pickupY-30)+a*ty;
      tether(px-5,ty,X,Y-18);thing('sailor',X,Y,tm,Math.min(1,(.95-lift)*3))
   }else if(nearby){
      const X=px-21+9*Math.sin(tm*4),Y=Math.min(676,ty+(s.picked.includes('cable')?264:173));
      tether(px,ty,X,Y-19);thing('hook',X,Y,tm,.87,0,.21*Math.sin(tm*5));
   }
   if(s.inv>0||s.shields){
      dot(px,s.y,78,'#41f7ff30');c.beginPath();c.arc(px,s.y,78,-1.6,-1.6+6.28*(s.shields?1:Math.min(1,s.inv/161)));c.lineWidth=3;c.strokeStyle=aqua;c.stroke()
   }
   jet(px,s.y,151,R.clamp((s.v+s.wind)*.00102,-.52,.51),tm);
   if(s.splash||lift<.7){
     let p=s.splash?1-s.splash/63:lift/.7;
     c.save();c.globalAlpha=1-p;
     for(let i=0;i<32;i++){
       const v=i*7.7;dot(px-90*p+130*p*Math.sin(v),701-(1-p)*p*(105+320*Math.cos(v)**2),1+i%5,white)
     }c.restore()
   }
   if(s.y>601&&s.v+s.wind>60)label('PULL UP',px,Math.min(567,s.y-75),28,white,'#c12d1b',166);
   if(s.flash){c.fillStyle='rgba(205,39,31,'+s.flash/190+')';c.fillRect(-8,-8,1456,826)}
   if(s.hull===1){
     const g=c.createLinearGradient(0,0,0,810);g.addColorStop(.76,'#fe431a00');g.addColorStop(1,'#f32c2580');c.fillStyle=g;c.fillRect(0,480,1440,330)
   }
   c.restore();hud(ui,s)
 }
 function perk(ui,tm){
   const s=ui.s;c.fillStyle='#071a34a9';c.fillRect(0,0,1440,810);
   type(s.legSaved+' RESCUED   /   '+t.legs[s.stage].name.toUpperCase(),719,130,37,sun,true,'center');
   type('PICK AN UPGRADE',720,230,103,white,true,'center');
   for(let i=0;i<2;i++){
     const x=100+635*i,k=s.offer[i],d=R.gear[k],col=i?white:sun;
     slab(x-5,298,606,282,ink,40);slab(x,287,605,281,col,40);
     slab(x+58,320,88,67,ink,15);type(''+(i+1),x+98,372,55,col,true,'center');
     if(k==='star'||k==='hull'||k==='cable')thing(k==='star'?'balloon':k==='hull'?'crate':'hook',x+488,396+8*Math.sin(tm),tm,1.38);
     else if(k==='winch')thing('sailor',x+494,358+5*Math.sin(tm),tm,1.24);
     else jet(x+466,368,147,-.21,tm,true);
     type(d[0],x+57,466,62,ink,true,'left',501);type(d[1],x+55,524,32,ink,false,'left',504);
   }
   type('TAP A CARD  /  PRESS 1 OR 2',720,664,34,white,true,'center');
   type('Next up    '+t.legs[s.stage+1].name+'     •     Auto-pick in '+Math.ceil(10-ui.elapsed)+'s',720,720,28,aqua,false,'center')
 }
 function board(ui,tm,wall){
   c.fillStyle='#0a21399a';c.fillRect(0,0,1440,810);
   if(wall){
     type('GATEWAKE',52,162,109,white,true);type('STORM RESCUE',62,223,42,sun,true);
     jet(350,392+14*Math.sin(tm),482,-.19,tm);
     if(ui.live){
       slab(30,562,608,179,ink,26);
       type('LIVE    /    '+t.legs[ui.live.stage].name.toUpperCase(),86,625,33,aqua);
       type(ui.live.saved+' RESCUED',79,702,69,white,true)
     }else type('HOLD TO CLIMB   /   RELEASE TO DIVE',60,659,31,white,true)
   }else{
     const s=ui.s;
     slab(43,82,630,508,ink,52);
     type(!s.hull?'FORCED LANDING':s.saved===24?'ALL SAFE':ui.record?.rank===1?'NEW LEADER':'BACK AT BASE',122,185,61,sun,true,'left',468);
     type(s.saved+' / 24',100,346,164,white,true,'left',479);
     type('PEOPLE RESCUED',109,403,37,aqua,true);
     type(num(s.points)+' PTS',99,497,49,white,true);type(s.best+' STREAK',561,497,36,white,true,'right');
     type(ui.record?'FLIGHT   #'+p2(ui.record.n):'Fly low over a boat to lift its crew.',95,555,29,sun);
     if(ui.record?.rank)type('RANK  '+ui.record.rank,560,554,32,sun,true,'right');
     slab(41,626,552,84,sun,22);type('FLY AGAIN',85,685,52,ink,true);type('SPACE  /  TAP',363,678,30);
     type('NEXT PILOT IN  '+Math.ceil(12-ui.elapsed)+'s',67,761,27,white)
   }
   slab(668,82,715,641,ink,51);
   type('RESCUE BOARD',762,165,62,white,true);type('TODAY',1307,159,28,aqua,false,'right');
   for(const [x,l] of [[763,'RANK'],[871,'FLIGHT'],[1022,'SAVED'],[1233,'SCORE']])type(l,x,223,24,aqua);
   if(!ui.board.rows.length)type('The first rescue takes the lead.',759,354,34,white);
   ui.board.rows.forEach((r,i)=>{
     const y=282+i*54,on=!wall&&ui.record?.n===r.n,col=on?ink:white;
     if(on)slab(730,y-39,582,50,sun);
     else line(748,y+12,1306,y+12,'#31526c',1);
     type(p2(i+1),766,y,35,on?ink:i===0?sun:aqua,true);type('#'+p2(r.n),875,y,31,col);type(r.saved+'/24',1026,y,32,col);type(num(r.points),1284,y,35,col,true,'right')
   });
 }
 return (ctx,ui,tm)=>{
   c=ctx;c.save();c.lineJoin='round';c.lineCap='round';
   const mode=ui.mode,s=ui.s;
   landscape(c,s?s.dist:tm*85,tm,s?s.stage:ui.live?.stage||0,s?.wind||0);
   if(mode==='play')flight(ui,tm);
   else if(mode==='choose')perk(ui,tm);
   else if(mode==='board'||mode==='result')board(ui,tm,mode==='board');
   else title(ui,tm);
   c.restore()
 }
}
if(typeof module!=='undefined')module.exports={painter};
