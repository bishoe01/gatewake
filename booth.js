'use strict';
(async function booth(){
 const cv=document.querySelector('canvas'),ctx=cv.getContext('2d');
 await Promise.all(['Speed','Gauge'].map(f=>document.fonts.load('42px '+f).catch(()=>[])));
 const paint=painter((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));
 const isWall=location.hash==='#board', key='gatewake-rescue-v2';
 let channel;
 try{channel=new BroadcastChannel(key)}catch{}
 const audio=rotorAudio();
 let ui={mode:isWall?'board':'title',mute:false,board:load(),elapsed:0,live:null};
 let stamp=performance.now(),acc=0,lastLive=-Infinity;
 const keys=new Set();
 function load(){
   try{return Race.valid(JSON.parse(localStorage.getItem(key)))}catch{return Race.empty()}
 }
 function say(data){channel?.postMessage(data)}
 function fx(id){if(!ui.mute)audio.play(id)}
 function clear(){keys.clear();ui.up=false}
 function lobby(){
    clear();ui.mode='title';ui.s=ui.record=null;ui.elapsed=acc=0;
    say({live:null,board:ui.board});
 }
 function start(){
    if(ui.board.day!==Race.day())ui.board=Race.empty();
    ui.mode='play';ui.elapsed=acc=0;ui.record=null;ui.s=Race.create();
    stamp=performance.now();fx('start')
 }
 function finish(){
    clear();ui.record=Race.record(ui.board,ui.s);
    if(ui.record){
      ui.board=ui.record.board;
      try{localStorage.setItem(key,JSON.stringify(ui.board))}catch{}
    }
    ui.mode='result';ui.elapsed=acc=0;
    say({live:null,board:ui.board})
 }
 function pick(k){
   if(ui.mode!=='choose'||ui.elapsed<.32)return;
   Race.choose(ui.s,k);clear();fx('pick');
   ui.mode='play';ui.elapsed=acc=0;stamp=performance.now();
 }
 function tick(now){
    const dt=Math.min(.16,Math.max(0,(now-stamp)/1000));stamp=now;
    ui.elapsed+=dt;
    if(ui.mode==='play'){
      acc+=dt*Race.t.hz;
      while(acc>=1&&ui.mode==='play'){
        acc--;
        const cues=Race.step(ui.s,ui.up);
        cues.forEach(fx);
        if(ui.s.mode==='result')finish();
        if(ui.s.mode==='choose'){
           ui.mode='choose';ui.elapsed=acc=0;clear();
           say({live:{stage:ui.s.stage,points:ui.s.points,saved:ui.s.saved}});
        }
      }
      if(ui.mode==='play'&&now-lastLive>125){
        lastLive=now;say({live:{points:ui.s.points,saved:ui.s.saved,stage:ui.s.stage}})
      }
    }else{
      if(ui.mode==='result'&&ui.elapsed>=12)lobby();
      if(ui.mode==='choose'&&ui.elapsed>=10)pick(0);
      if(isWall&&now-lastLive>1800)ui.live=null;
      if(ui.mode!=='result'&&ui.board.day!==Race.day())ui.board=Race.empty()
    }
 }
 if(channel){
   channel.onmessage=({data})=>{
     if(!isWall){if(data?.hello)say({board:ui.board});return}
     if(data?.board)ui.board=Race.valid(data.board);
     if(data && 'live' in data){ui.live=data.live;lastLive=performance.now()}
   };
   if(isWall)say({hello:true});
 }
 if(isWall)window.addEventListener('storage',e=>{if(e.key===key)ui.board=load()});
 function toggle(){ui.mute=!ui.mute;if(!ui.mute)audio.arm()}
 function scoreboard(){
    if(!isWall)window.open(location.href.split('#')[0]+'#board','gatewake-wall')
 }
 function down(id){
   if(isWall||keys.has(id))return;
   if(ui.mode==='result'&&ui.elapsed<.7)return;
   tick(performance.now());
   if(!ui.mute)audio.arm();
   if(ui.mode==='title'||ui.mode==='result'&&ui.elapsed>=.7)start();
   if(ui.mode==='play'){keys.add(id);ui.up=true}
 }
 function up(id){
   if(keys.has(id)){tick(performance.now());keys.delete(id);ui.up=keys.size>0}
 }
 window.addEventListener('keydown',e=>{
   if(isWall||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==='Space'||e.code==='ArrowUp')e.preventDefault();
   if(e.repeat)return;
   if(e.code==='KeyM')toggle();
   if(ui.mode==='choose'){
      if(e.code==='Digit1'||e.code==='ArrowLeft')pick(0);
      if(e.code==='Digit2'||e.code==='ArrowRight')pick(1);
   }
   if(e.code==='KeyB')scoreboard();
   if(e.code==='Escape')lobby();
   if(e.code==='Space'||e.code==='ArrowUp')down(e.code)
 });
 window.addEventListener('keyup',e=>up(e.code));
 cv.addEventListener('pointerdown',e=>{
   if(isWall||e.button!==0)return;
   const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*1440/r.width,y=(e.clientY-r.top)*810/r.height;
   if(ui.mode==='title'&&y<90&&x>1100){if(x>1265)scoreboard();else toggle();return}
   if(ui.mode==='choose'){
     if(y>=270&&y<602&&x>70&&x<1360)pick(x<720?0:1);
     return
   }
   cv.setPointerCapture(e.pointerId);down(e.pointerId)
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,e=>up(e.pointerId));
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&!isWall)lobby();stamp=performance.now()
 });
 function frame(now){
   tick(now);audio.set(ui.mode==='play',ui.up,ui.s?.stage||0,ui.s?.wind||0,ui.mute);
   paint(ctx,ui,now/1000);requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
})();
