'use strict';

// The same deterministic voices run in the booth and the offline replay.
function rotorBed(rate=44100){
 const turn=2*Math.PI/rate, pole=hz=>1-Math.exp(-turn*hz);
 const slow=pole(2), fast=pole(4), swell=pole(11);
 const low=pole(110), mid=pole(750), high=pole(3800);
 let seed=71623, shaft=0, gust=0, drift=0, power=0, flow=0, storm=0, volume=0;
 let rumble=0, breeze=0, hiss=0, drops=0, spray=0;
 return function(length,active,up,stage,wind){
   const out=new Float32Array(length);
   if(!active && volume<.00001)return out;
   const target=Math.max(-1,Math.min(1,wind/200));
   for(let i=0;i<length;i++){
     volume+=swell*((active?1:0)-volume);
     power+=(up?fast:slow)*((up?1:0)-power);
     flow+=slow*(target-flow);
     storm+=slow*(stage-storm);
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const white=seed/2147483648-1;
     rumble+=low*(white-rumble);
     breeze+=mid*(white-breeze);
     hiss+=high*(white-hiss);
     // Sparse impacts on the windshield excite a short burst of spray.
     drops+=high*((white>.996-storm*.004?1:0)-drops);
     spray+=low*(drops-spray);

     gust+=turn*(.37+.13*flow+rumble);
     drift+=turn*(.79-.1*flow);
     const rush=1+.13*Math.sin(gust)+.09*Math.sin(drift)+.3*Math.abs(flow);
     const rpm=31+power*12+storm*2.7+flow*2+1.5*rumble+.5*Math.sin(drift);
     shaft+=turn*rpm;
     if(shaft>2*Math.PI)shaft-=2*Math.PI;
     // Two blade passes per turn with an uneven exhaust pulse and wake.
     const pulse=Math.sin(2*shaft);
     const engine=.064*pulse+.031*Math.sin(4*shaft+.38)+.015*Math.sin(6*shaft)
                +.011*Math.sin(3*shaft)+(.065+.04*pulse)*(breeze-rumble);
     const air=rush*((.13+.06*storm)*rumble+(.056+.029*storm+.03*power)*(breeze-rumble));
     const rain=(.016+.016*storm)*rush*(hiss-breeze)+(.055+storm*.033)*(drops-spray);
     out[i]=volume*((.76+.34*power)*engine+air+rain);
   }
   return out;
 };
}

function rotorSFX(name,rate=44100){
 const duration={start:.83,rescue:.77,crate:.48,hit:1.03,bonus:.39,pick:.55,end:1.12,fail:1.22,choice:.52,near:.4}[name];
 if(typeof duration!=='number')return new Float32Array(1);
 const out=new Float32Array(Math.ceil(duration*rate));
 let seed=25213;
 // A decaying impact or accelerating motor. Each mode rings independently.
 function mode(at,span,gain,hz,to=hz,attack=.001,decay=6){
   let phase=0;
   const offset=Math.round(at*rate);
   for(let j=0;j<span*rate && offset+j<out.length;j++){
     const t=j/rate, x=t/span;
     phase+=2*Math.PI/rate*(hz+(to-hz)*x);
     out[offset+j]+=gain*Math.sin(phase)*Math.min(1,t/attack)*Math.exp(-decay*x);
   }
 }
 // Two one-pole filters shape the bandwidth of each transient.
 function burst(at,span,gain,lo,hi,attack=.002,decay=5){
   const a=1-Math.exp(-2*Math.PI*lo/rate), b=1-Math.exp(-2*Math.PI*hi/rate);
   let bottom=0,top=0;
   const offset=Math.round(at*rate);
   for(let j=0;j<span*rate && offset+j<out.length;j++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const white=seed/2147483648-1;
     bottom+=a*(white-bottom);
     top+=b*(white-top);
     const t=j/rate;
     out[offset+j]+=gain*(top-bottom)*Math.min(1,t/attack)*Math.exp(-decay*t/span);
   }
 }
 function latch(at,gain,f){
   burst(at,.048,.36*gain,600,8400);
   mode(at,.1,.132*gain,f);
   mode(at,.19,.077*gain,2.41*f);
   mode(at,.077,.055*gain,3.74*f);
 }
 function wash(at,gain){
   burst(at,.56,.63*gain,90,1850,.04);
   burst(at+.021,.4,.32*gain,1750,6800,.075);
   for(let j=0;j<8;j++){
     const f=350+(j*173)%610;
     mode(at+.067+j*.024,.073,.047*gain,f,f*2.65,.004);
   }
 }
 switch(name){
   case 'start':
     latch(0,.72,354);
     for(let j=0;j<6;j++)burst(.04+j*(.064-.004*j),.07,.58,65,1200);
     mode(.07,.73,.23,41,127,.17,2.7);
     mode(.07,.73,.1,82,254,.18,3);
     burst(.15,.68,.6,120,2200,.14,3);
     break;
   case 'rescue':
     wash(0,1);
     latch(.136,.7,631);
     latch(.181,1,441);
     mode(.186,.55,.155,212,836,.074,3.6);
     mode(.186,.55,.052,425,1647,.074,4);
     for(let j=0;j<7;j++)burst(.204+j*(.036-.00165*j),.02,.12,450,4700);
     break;
   case 'crate':
     mode(0,.33,.26,126,54);
     mode(0,.19,.12,238,175);
     burst(0,.27,.74,56,1260);
     latch(.082,.77,298);
     latch(.155,.54,362);
     burst(.17,.31,.27,100,1600,.022);
     break;
   case 'hit':
     burst(0,.15,.62,550,9800,.0007);
     mode(.015,.43,.27,104,26);
     burst(.022,1,.99,24,520,.018);
     burst(.15,.79,.68,42,275,.076);
     for(let j=0;j<11;j++)burst(.04+j*.023+.007*Math.sin(j*8),.034,.4-j*.019,1400,11500,.0003);
     break;
   case 'bonus':
     // Rubber membrane snapping, followed by escaping air.
     mode(0,.077,.33,477,47);
     mode(.008,.13,.17,183,77);
     burst(.003,.071,.51,150,6500,.0005);
     burst(.028,.35,.36,820,6400,.024);
     break;
   case 'pick':
     for(let j=0;j<5;j++)latch(.006+j*.043,.45+j*.038,775-j*46);
     latch(.277,1,378);
     mode(.278,.26,.14,139,82);
     break;
   case 'choice':
     burst(0,.41,.58,260,4500,.12,3.5);
     for(let j=0;j<3;j++)latch(.07+j*.069,.59,620+j*13);
     break;
   case 'near':
     burst(0,.4,1.05,78,970,.125,3.1);
     burst(.032,.35,.39,850,4900,.099,3.2);
     mode(.02,.35,.084,251,76,.117,3.3);
     break;
   case 'end':
     burst(0,.9,.88,120,2100,.23,3.5);
     mode(0,.83,.19,93,315,.13,3.7);
     latch(.33,.75,347);
     latch(.41,1,541);
     burst(.43,.67,.4,710,5900,.062);
     mode(.43,.68,.16,167,47);
     break;
   case 'fail':
     mode(0,.78,.19,152,32,.04,2.9);
     mode(0,.78,.07,304,64,.04,3);
     for(let j=0;j<5;j++)burst(j*(.062+.009*j),.13,.5,77,1030);
     wash(.43,1.18);
     burst(.44,.78,.9,21,390);
     break;
 }
 // Smooth the tail and cap individual transients without normalizing quiet cues.
 for(let i=0;i<out.length;i++){
   out[i]=.56*Math.tanh(out[i]/.56)*Math.min(1,(out.length-i-1)/(.02*rate));
 }
 return out;
}

function rotorAudio(){
 let ctx,master,render,next=0,muted=false;
 const clips=new Map();
 function buffer(samples){
   const b=ctx.createBuffer(1,samples.length,ctx.sampleRate);
   b.getChannelData(0).set(samples);
   return b;
 }
 function send(b,at){
   const source=ctx.createBufferSource();
   source.buffer=b;
   source.connect(master);
   source.start(at);
 }
 function arm(){
   try{
     if(!ctx){
       const C=globalThis.AudioContext||globalThis.webkitAudioContext;
       if(!C)return;
       ctx=new C();
       master=ctx.createGain();
       master.gain.value=muted?0:1;
       // Soft knee for several overlapping collisions.
       const ceiling=ctx.createWaveShaper();
       ceiling.curve=Float32Array.from({length:2049},(_,i)=>.87*Math.tanh((i-1024)/891));
       master.connect(ceiling);
       ceiling.connect(ctx.destination);
       render=rotorBed(ctx.sampleRate);
     }
     if(ctx.state!=='running')ctx.resume().catch(()=>{});
   }catch{}
 }
 function set(active,up,stage,wind,silent){
   const changed=muted!==!!silent;
   muted=!!silent;
   if(!ctx||!render)return;
   try{
     const now=ctx.currentTime;
     if(changed)master.gain.setTargetAtTime(muted?0:1,now,.008);
     if(muted||ctx.state!=='running')return;
     // Schedule short contiguous buffers against the audio clock, independent of FPS.
     if(next<=now){
       if(!active)return;
       next=now+.006;
     }
     while(next<now+.072){
       const data=render(1536,active,up,stage,wind);
       if(!active && data.every(v=>v===0))break;
       send(buffer(data),next);
       next+=data.length/ctx.sampleRate;
     }
   }catch{}
 }
 function play(name){
   if(!ctx||!render||muted||ctx.state==='closed')return;
   try{
     if(!clips.has(name))clips.set(name,buffer(rotorSFX(name,ctx.sampleRate)));
     send(clips.get(name),ctx.currentTime);
   }catch{}
 }
 return {arm,set,play};
}
if(typeof module!=='undefined')module.exports={rotorSFX,rotorBed};
