'use strict'
function makeWeather(factory) {
  const TAU = Math.PI * 2
  const layers = []
  let seed
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function sheet(w, h, paint) {
    const canvas = factory(w, h)
    paint(canvas.getContext('2d'), w, h)
    return canvas
  }
  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  const wash = (c, a, b, ...colors) => gradient(c.createLinearGradient(0,a,0,b), colors)
  function rect(c, color, x,y,w,h) {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  function poly(c, color, ...points) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(points[0],points[1])
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
    c.closePath()
    c.fill()
  }
  function oval(c,color,x,y,w,h,angle=0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x,y,w,h,angle,0,TAU)
    c.fill()
  }
  function glow(c,x,y,r,color) {
    const g = gradient(c.createRadialGradient(x,y,0,x,y,r), [color+'de',color+'37',color+'00'])
    rect(c,g,x-r,y-r,r*2,r*2)
  }
  function wrap(v,w) {return (v%w+w)%w}
  function tile(c,img,offset,y) {
    const x = -Math.round(wrap(offset,img.width))
    c.drawImage(img,x,y)
    if (x+img.width<1440) c.drawImage(img,x+img.width,y)
  }

  // Paint a wind-sheared cloud bank, then fold smaller turrets over its shaded face.
  function bank(c, x,y,s, colors, flip, shear) {
    c.save()
    c.translate(x,y)
    c.scale(s,flip ? -s : s)
    c.transform(1,0,shear,1,0,0)
    const curls = []
    function curl(u,v,r) {
      curls.push([u,v,r])
      for (let j=0;j<6;j++) {
        const a = -Math.PI + j*.59 + random()*.24
        const t = r*(.2+.32*random())
        curls.push([u+Math.cos(a)*r*.81,v+Math.sin(a)*r*.8,t])
      }
    }
    for (let i=-5;i<=5;i++) {
      const h = Math.exp(-i*i*.135)
      curl(i*55,-11-h*(56+random()*89),21+random()*20+h*47)
      curl(i*55,-10,24+random()*23+h*30)
    }
    function rolls(start,stop) {
      for(let k=start;k<stop;k++) {
        const offset=[0,4,18,46,76][k]
        const color = k===2 ? wash(c,-200,30,colors[2],colors[3]) : colors[k]
        for (const [u,v,r] of curls) {
          oval(c,color,u-offset*.38,v+offset,r*1.14,r)
        }
      }
    }
    c.save()
    c.beginPath()
    c.rect(-500,-360,1000,366)
    c.clip()
    rolls(0,5)
    curls.length = 0
    for (let j=0;j<13;j++) curl(j*39-222,12-random()*55,15+random()*32)
    rolls(2,5)
    c.restore()
    for(let j=0;j<40;j++) {
      const u=random()*540-290,v=random()*27-13,r=random()*100+19
      oval(c,colors[j%4===0 ? 2 : 4],u,v,r,random()*5+.7,-.045)
    }
    for(let j=0;j<14;j++){
      const u=random()*730-365,v=random()*49+3
      poly(c,colors[j%2 ? 3 : 4],u,v,u+random()*205,v-10,u+65,v-1)
    }
    c.restore()
  }

  function build(stage) {
    seed = 31576
    const storm = stage>0, night = stage===2
    const choose = (a,b,d) => [a,b,d][stage]
    const skyColors = choose(
      ['#194471','#327e9b','#93c5bc','#ffcb8a','#ff9452','#ffdb8a'],
      ['#101a39','#2a365e','#496694','#829abb','#82c4ce','#f5e2c9'],
      ['#0d112a','#221d47','#44377a','#6f61b0','#ad89c5','#f38d9d'])
    const vapor = choose(
      ['#ffffd4','#ffcb76','#ff9e63','#de6060','#98455e'],
      ['#eedad4','#95ceda','#6d96b6','#44577e','#293151'],
      ['#ffb9de','#bca4ff','#7c6ac3','#423578','#241e4b'])
    const foam = choose('#ffecac','#befaff','#cbbaff')
    const sky = sheet(1440,810,c=>{
      rect(c,wash(c,0,700,...skyColors),0,0,1440,701)
      for(let i=0;i<95;i++){
        const x=random()*2050-620,y=random()*550
        const length=45+random()*625
        poly(c,choose('#fff1ae12','#a1eeff0e','#d3c1ff0f'),x,y,x+length,y-length*.125,x+length*.4,y-length*.042+random()*9)
      }
      const base=storm ? 745 : 678
      c.globalAlpha=.46
      for(let i=0;i<10;i++) bank(c,i*181-55,base+random()*24,.36+random()*.6,vapor,false,.42)
      c.globalAlpha=1
      if (!storm) {
        const sunset=gradient(c.createRadialGradient(1020,470,55,1020,470,590),
          ['#fff6a3','#ffae4fbf','#ff9f534a','#ff9f5300'])
        rect(c,sunset,400,0,1040,700)
        for(let j=0;j<28;j++){
          const x=random()*2000-150
          poly(c,'#fffbb81a',1020,470,x,0,x+random()*115,0)
        }
        oval(c,'#fffbd1',1020,470,70,70)
        for(let j=0;j<29;j++){
          const x=580+random()*682,y=491+random()*97
          oval(c,'#ffae5b9c',x,y,random()*151,random()*3+.1,-.018)
        }
      } else {
        glow(c,940,483,530,night?'#8d83ee':'#9ddcee')
        for(let i=0;i<56;i++){
          const x=random()*1900-100,w=random()*125
          poly(c,night?'#29235a12':'#26447413',x,150,x+w,150,x+w-355,700,x-348,700)
        }
      }
      rect(c,wash(c,699,810,...choose(
        ['#f79454','#ac5a5d','#543e58','#1a364c'],
        ['#6599a9','#2a6986','#175379','#0f294c'],
        ['#a1699a','#553877','#24275c','#181735'])),0,699,1440,111)
      for(let i=0;i<780;i++){
        const h=random()*112
        const x=(random()+random()-1)*(110+h*1.7)
        oval(c,choose('#fff895b5','#adeaf960','#ffcdec5a'),1020+x,700+h,random()*(12+h*.3),.25+random()*(.26+h*.009))
      }
    })
    const clouds = sheet(2370,700,(c,w)=>{
      const shapes=storm ?
        [[65,90,1.22],[550,43,.78],[927,-43,1.28],[1420,35,1.66],[1910,62,.94]] :
        [[-10,581,1.64],[441,611,.87],[695,629,.42],[1565,572,1.58],[1920,592,1.21]]
      c.globalAlpha=storm ? .88 : .77
      for(const [x,y,r] of shapes) {
        const state=seed
        for(const dx of [-w,0,w]){
          if(x+dx<-r*530 || x+dx>w+r*530) continue
          seed=state
          bank(c,x+dx,y,r,vapor,storm,storm?1.05:.4)
        }
      }
      c.globalAlpha=1
      rect(c,wash(c,storm?0:322,storm?421:665,...choose(
        ['#ffb77000','#ffb77000','#ff89596a'],
        ['#091431ec','#161f468e','#38578200'],
        ['#050b23ef','#19133993','#4f3e8500'])),0,0,w,700)
      for(let i=0;i<55;i++) {
        const x=random()*w,y=random()*298+59,d=random()*345
        for(const a of [x,x-w]) poly(c,storm?'#1d213f27':'#ffeab531',a,y,a+d,y-d*.16,a+42,y-random()*14)
      }
    })
    const dark=choose('#292740','#121e39','#120f28')
    const wall=choose('#70405b','#304a68','#32224e')
    const cliff=choose('#462f4e','#243651','#23193e')
    const light=choose('#ffb45f','#7aafbe','#9c68a3')
    const lamp=choose('#ffe8a3','#fff3bc','#ffd38e')
    const far=sheet(2100,182,(c,w)=>{
      for(let j=0;j<2;j++){
        const ground=169+j*5
        const edge=[0,ground]
        let n=0
        for(let i=0;i<=w;i+=6) {
          const x=TAU*i/w
          n=n*.75+(random()-.5)*8
          const ridge=.53+.34*Math.cos(x*3+j*1.9)+.09*Math.sin(x*12)+.04*Math.cos(x*32)
          edge.push(i,ground-(135-j*55)*ridge+n*Math.sin(x))
        }
        poly(c,wash(c,40,ground,wall,choose('#d8816c','#5a8ca5','#875a99')), ...edge,w,ground)
        for(let i=4;i<edge.length;i+=2){
          const x=edge[i],y=edge[i+1]
          if(y<edge[i-1])poly(c,'#f4c4bb14',x,y,x-8,edge[i-1]+2,x-35,ground,x-17,ground)
        }
        rect(c,foam+'77',0,ground,w,1)
      }
    })
    const coast=sheet(2640,304,c=>{
      function cottage(x,y,s){
        c.save()
        c.translate(x,y)
        c.scale(s,s)
        rect(c,wall,-12,-10,23,12)
        poly(c,light,-12,0,-12,-11,-7,-16,-1,-11,-1,0)
        poly(c,dark,-8,-16,7,-16,14,-9,-1,-9)
        rect(c,dark,-8,-6,3,6)
        for(let j=0;j<2;j++)rect(c,random()<.45?lamp:dark,2+5*j,-7,2,3)
        c.restore()
      }
      function headland(x,y,s,tower){
        c.save()
        c.translate(x,y)
        c.scale(s,s)
        if(tower){
          rect(c,dark,-2,-123,2,33)
          poly(c,dark,-15,-89,0,-104,15,-89)
          rect(c,dark,-11,-89,22,16)
          rect(c,lamp,-9,-87,18,12)
          rect(c,dark,-6,-87,2,12)
          rect(c,dark,5,-87,2,12)
          poly(c,wall,-10,-71,10,-71,18,5,-19,5)
          poly(c,lamp,-10,-71,-3,-71,0,5,-19,5)
          for(let j=0;j<2;j++){
            const h=-63+j*36,r=11+j*4
            poly(c,'#922d45',-r,h,r,h,r+2,h+15,-r-2,h+15)
            poly(c,'#fe6140',-r,h,-3,h,-2,h+15,-r-2,h+15)
            rect(c,dark,-7,h+18,3,6)
          }
          rect(c,dark,-17,-75,34,5)
          rect(c,dark,-17,-81,34,1)
          for(let j=-16;j<=16;j+=4)rect(c,dark,j,-81,1,7)
          glow(c,0,-81,33,lamp)
          cottage(-29,2,1.24)
        }
        const points=[-360,106,-331,82,-303,78,-269,51,-232,49,-190,33,-156,36,-128,25,-77,17,-51,1,-24,2,8,-3,46,1,62,22,104,26,116,63,168,69,175,90,213,100,223,110]
        for(let i=0;i<25;i++){
          const u=random()*168-250,v=47-(u+250)*.17
          cottage(u,v-random()*9,.5+random()*.55)
          rect(c,wall,u-9,v-4,18,46)
        }
        for(let i=0;i<22;i++){
          const k=2*Math.floor(random()*7+1),u=points[k],v=points[k+1]
          const h=10+random()*32
          poly(c,dark,u-6,v+1,u-1,v-h,u+6,v+5)
          cottage(u+random()*30,v,random()*.6+.45)
        }
        poly(c,cliff,...points,-360,110)
        c.save()
        c.clip()
        for(let j=0;j<100;j++){
          const x=random()*607-365,y=random()*135-31,w=3+random()**3*39
          poly(c,j%3?dark:wall,x,y,x+w,y-13,x+w-5,y+29,x+w+5,y+35,x-15,y+131)
          if(j%4===0)poly(c,light+'6a',x,y,x+7,y-4,x-7,y+45)
        }
        poly(c,wall,...points,206,114,101,74,30,24,-19,22,-170,51,-330,99)
        for(let k=2;k<points.length;k+=2){
          const x=points[k],v=points[k+1]
          poly(c,light,points[k-2],points[k-1],x,v,x-8,v+5)
        }
        c.restore()
        for(let j=0;j<45;j++){
          const x=random()*678-409,v=110+random()*6
          if(j%3===0)poly(c,dark,x,v,x+9,v-random()*17,x+33,v)
          oval(c,foam+'99',x,v,random()*44+7,.4+random())
        }
        c.restore()
      }
      headland(1200,159,1,true)
      headland(422,205,.52,false)
      headland(2138,157,.96,false)
    })
    const sea = Array.from({length:3},(_,j)=>sheet(1710,95,(c,w)=>{
      for(let i=0;i<196;i++){
        const x=random()*w,y=random()*59+9,r=(j+1)*(4+random()*17)
        const h=r*(storm ? .24 : .075)*random()
        for(const dx of [x,x-w,x+w]){
          if(dx+r*2<0 || dx-r>w)continue
          poly(c,choose('#17264177','#091e436b','#100a276e'),dx-r,y,dx,y-h,dx+r*.3,y-h*.4,dx+r,y,dx+r*1.6,y+h*.42)
          if(i%3===0) {
            poly(c,foam+'ab',dx-r,y,dx+5,y-h-1,dx-1,y-h+2)
            oval(c,foam+'84',dx-5,y-h-2,random()*5+.5,.7)
          }
        }
      }
    }))
    const mist = storm && sheet(1700,155,(c,w)=>{
      for(let i=0;i<32;i++){
        const x=random()*w,y=random()*87+41,r=random()*250+71
        for(const u of [x-w,x,x+w]){
          if(u+r<0 || u-r>w)continue
          c.save()
          c.translate(u,y)
          c.rotate(-.048)
          c.scale(1,.11)
          c.globalAlpha=.12
          glow(c,0,0,r,night?'#ebbbff':'#aff9ff')
          c.restore()
        }
      }
    })
    return {sky,clouds,far,coast,sea,mist}
  }

  seed = 145372
  const drops=Array.from({length:570},()=>[random()*1550,random()*890,random()])
  function squall(c,time,dist,stage,wind) {
    const night=stage===2
    if(night) {
      const t=wrap(time+1,8.3)
      if(t<1.23) {
        c.save()
        c.globalAlpha=Math.min(1,t*8)*(1-t/1.23)**2
        const x=820+Math.sin(Math.floor((time+1)/8.3)*57)*392
        glow(c,x,240,330,'#c3dafa')
        seed=98+Math.floor((time+1)/8.3)
        function bolt(x,y,n,drift,w){
          const forks=[]
          c.beginPath()
          c.moveTo(x,y)
          for(let i=0;i<n;i++){
            x+=drift+random()*47-23.5
            y+=random()*16+5
            c.lineTo(x,y)
            if(w>2 && i%8===5)forks.push([x,y,i])
          }
          c.strokeStyle='#adacff46'
          c.lineWidth=w*3
          c.stroke()
          c.strokeStyle='#d8edff'
          c.lineWidth=w
          c.stroke()
          for(const [u,r,i] of forks)bolt(u,r,14-i*.3,i%3?14:-12,1.3)
        }
        bolt(x,145,38,-5,2.8)
        c.restore()
      }
    }
    for(let j=0;j<3;j++){
      c.beginPath()
      for(let i=0;i<190;i++){
        const [u,r,k]=drops[j*190+i]
        const v=(1+j*.55)*(1+k*.55)
        const x=wrap(u-(dist*.29+time*345)*v,1550)
        const y=wrap(r+time*498*v,890)-66
        c.moveTo(x,y)
        c.lineTo(x-v*10,y+(14+wind*.018)*v)
      }
      c.strokeStyle=['#c6edff1a','#d5eaff28','#d5f3ff33'][j]
      c.lineWidth=.65+j*.19
      c.stroke()
    }
  }

  return (c,dist,time,stage=0,wind=0)=>{
    const {sky,clouds,far,coast,sea,mist}=layers[stage] || (layers[stage]=build(stage))
    const storm=stage>0
    c.save()
    c.drawImage(sky,0,0)
    tile(c,clouds,dist*.034+time*(storm?31:5),Math.round(wind*.015))
    if(storm) squall(c,time,dist,stage,wind)
    else {
      c.globalAlpha=.57
      glow(c,1020,470,184,'#ffd267')
      c.globalAlpha=1
      for(let i=0;i<74;i++){
        const [u,r,k]=drops[i]
        const h=wrap(r,109)
        const x=1020+(u/775-1)*(85+h*1.15)
        const t=Math.sin(k*32+time*4-dist*.006)
        if(t>0)oval(c,'#fffbca',x,h+700,17*t*t,.45+t*.61)
      }
    }
    tile(c,far,dist*.088,528)
    if(mist)tile(c,mist,dist*.123+time*57,547)
    const shift=dist*.176
    if(storm){
      const x=wrap(1200-shift+550,coast.width)-550
      const a=-.22+Math.sin(time*.89)*.18
      c.save()
      c.translate(x,528)
      c.rotate(-a)
      const beam=gradient(c.createLinearGradient(0,0,-678,0),['#fff9cbd1','#fff8c540','#fffbc000'])
      poly(c,beam,0,-3,-678,-62,-678,62,0,3)
      c.restore()
    }
    tile(c,coast,shift,450)
    for(let i=0;i<92;i++){
      const [u,r,k]=drops[230+i]
      const v=.51+k*.77
      const x=wrap(u-dist*v-time*(storm?185:44)*v,1710)-255
      const y=wrap(r+12*Math.sin(time+u),885)
      const d=v*(storm?70:52)
      poly(c,storm?'#b8dbff29':'#fff4b437',x,y,x+d,y-wind*.065,x+3,y+.6+k)
    }
    for(let j=0;j<3;j++){
      const y=696+j*28+Math.sin(time*(2+j*.7))*(storm?3:1)
      tile(c,sea[j],dist*(.24+j*.25)+time*(j+1)*15,Math.round(y))
    }
    c.restore()
  }
}
if(typeof module!=='undefined')module.exports={makeWeather}
