// Replay inputs against the actual bundled scripts. DOM callbacks, storage and
// the two displays use a controlled clock so the full round is deterministic.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const html=fs.readFileSync('release/Gatewake.html','utf8');
for (const [i,font] of ['Speed','Gauge'].entries()){
  const raw=[...html.matchAll(/data:font\/ttf;base64,([^)]*)/g)][i][1]
  GlobalFonts.register(Buffer.from(raw,'base64'),font);
}
const scripts=[...html.matchAll(/<script>([\s\S]+?)<\/script>/g)].map(m=>m[1]);
assert.equal(scripts.length,8);
const channels=[],mem=new Map();
class Bus{
 constructor(){channels.push(this)}
 postMessage(value){for (const ch of channels)if(ch!==this)ch.onmessage?.({data:structuredClone(value)})}
}
function kiosk(wall=false,render=true,deny=false){
 let now=0, next,ui,draw;
 const canvas=createCanvas(1440,810);
 const handlers={},listen=(name,fn)=>handlers[name]=fn;
 const store={setItem(k,v){if(deny)throw Error('Private');mem.set(k,v)},getItem(k){if(deny)throw Error('Private');return mem.get(k)||null}};
 const env={
  document:{fonts:{load:async()=>[]},querySelector:()=>({
    getContext:()=>canvas.getContext('2d'),setPointerCapture(){},addEventListener:listen,
    getBoundingClientRect:()=>({left:0,top:0,width:1440,height:810})}),
    addEventListener:listen,createElement:()=>createCanvas(1,1)},
  window:{addEventListener:listen,open(){}},location:{hash:wall?'#board':'',href:'http://localhost/'},
  requestAnimationFrame:fn=>{next=fn},performance:{now:()=>now},localStorage:store,BroadcastChannel:Bus
 };
 const box=vm.createContext(env);
 for (const src of scripts.slice(0,-1))vm.runInContext(src,box);
 const orig=box.painter;
 box.painter=factory=>{if(render)draw=orig(factory);return(c,u,v)=>{ui=u;draw?.(c,u,v)}};
 const ready=vm.runInContext(scripts.at(-1),box);
 return {canvas,ready,handlers,get ui(){return ui},frame(ms){now=ms;next(now)},time(ms){now=ms},
  input(v){handlers[v?'keydown':'keyup']({code:'Space',preventDefault(){}})}};
}
async function verify(){
 const a=kiosk(false,false),b=kiosk(true,false);
 await Promise.all([a.ready,b.ready]);a.frame(0);b.frame(0);
 assert.equal(a.ui.mode,'title');assert.equal(b.ui.mode,'board');
 let ms=0;
 a.handlers.pointerdown({button:0,pointerId:3,clientX:233,clientY:687});a.frame(ms+=32);
 assert.equal(a.ui.up,true);a.handlers.pointercancel({pointerId:3});
 assert.equal(a.ui.up,false);a.handlers.keydown({code:'Escape'});a.frame(ms+=32);assert.equal(a.ui.mode,'title');
 const pilot=require('./flight.cjs');
 for (let i=1;i<=5;i++){
   a.input(true);
   let choices=0;
   for(let n=0;n<2450;n++){
     const q=a.ui;
     if(q.mode==='play'&&n%2===0){
       const press=pilot(q.s);
       if(press!==q.up)a.input(press)
     }
     if(q.mode==='choose'&&q.elapsed>=.55){
       const index=pilot.pick(q.s);choices++;
       if(i%2)a.handlers.keydown({code:'Digit'+(index+1)});
       else a.handlers.pointerdown({button:0,pointerId:3,clientX:417+index*635,clientY:380});
     }
     ms+=1000/30;
     a.frame(ms);b.frame(ms);
     if(a.ui.mode==='result')break;
     if(n===80)assert.ok(b.ui.live);
   }
   assert.equal(a.ui.mode,'result');assert.equal(choices,2);
   assert.ok(a.ui.s.saved>=2);
   assert.equal(b.ui.board.count,i);assert.equal(b.ui.live,null);assert.equal(a.ui.up,false);
   for(let n=0;n<125;n++)a.frame(ms+=100);
   assert.equal(a.ui.mode,'title');assert.equal(a.ui.s,null)
 }
 const loaded=kiosk(false,false),privateTab=kiosk(false,false,true);
 await Promise.all([loaded.ready,privateTab.ready]);loaded.frame(0);privateTab.frame(0);
 assert.equal(loaded.ui.board.count,5);assert.equal(privateTab.ui.board.count,0);
 console.log('Bundle passed: pointer release, escape, 5 flights, wall updates, 10 equipment picks, handoff, private storage')
}
if(require.main===module)verify().catch(e=>{console.error(e);process.exit(1)});
module.exports=kiosk
