// Local sprite coordinates. Raft and buoy sit on y=0, everything else is centered.
function drawRescue(c,kind,time,variant=0){
  c.save()
  c.lineJoin='round'
  c.lineCap='round'
  const ink='#0c2036', steel='#32556a', snow='#fff8dd', ice='#baffff', orange='#ff6818', gold='#ffbf35', ruby='#d22132'
  const {sin,cos,PI}=Math, t=time, tau=2*PI
  function shade(g,colors){
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  const grad=(x,y,X,Y,...colors)=>shade(c.createLinearGradient(x,y,X,Y),colors)
  const radial=(x,y,r,...colors)=>shade(c.createRadialGradient(x,y,0,x,y,r),colors)
  function paint(f,s,w){
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
  }
  function p(f,d,s,w=1.8){
    c.beginPath();c.moveTo(d[0],d[1])
    for(let i=2;i<d.length;){
      const k=d[i++]
      if(k==='Q')c.quadraticCurveTo(d[i++],d[i++],d[i++],d[i++])
      else if(k==='C')c.bezierCurveTo(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++])
      else if(k==='M')c.moveTo(d[i++],d[i++])
      else c.lineTo(k,d[i++])
    }
    if(f)c.closePath()
    paint(f,s,w)
  }
  function e(f,x,y,a,b,s,w=1.8,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);paint(f,s,w)
  }
  const line=(s,w,...d)=>p(null,d,s,w)
  function light(x,y,r,color){
    e(radial(x,y,r,color,color.slice(0,7)+'00'),x,y,r,r)
  }
  function sparkle(x,y,r){
    p(snow,[x,y-r,x+r*.21,y-r*.21,x+r*.8,y,x+r*.2,y+r*.18,x,y+r,x-r*.2,y+r*.18,x-r*.8,y,x-r*.21,y-r*.21])
  }
  function reflection(r,color){
    e('#09223c85',0,1,r,5)
    for(let j=1;j<9;j++){
      const x=sin(t*3-j*1.6)*r*.16
      c.save();c.globalAlpha*=.6-j*.06
      e(j%3?color:ice,x,j*4,r*(.74-j*.064),1.4)
      c.restore()
    }
  }
  function foam(r){
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      const a=3+sin(t*5+side)*2
      p('#dbfffa',[2,2,'Q',r*.87,2,r+11,-a,r+5,-1,r+21,0,'Q',r*.7,6,2,2])
      line(ice,1.6,r*.5,6,r+12,4)
      for(let i=0;i<5;i++){
        const f=(t*1.5+i*.21+side+1)%1
        e(snow,r-3+f*(13+3*i),-f*(1-f)*(34+i*5),2-f,1.3-f,null,0,-.5+f)
      }
      c.restore()
    }
  }
  // Raised hand pivots at the elbow, with a slower shoulder motion.
  function survivor(x,y,side,waving){
    c.save();c.translate(x,y);c.scale(side,1)
    const phase=t*7+side*1.8, skin=side===1?'#ffba81':'#cf7845'
    const h=16+2*sin(phase*.5), arm=[7,5,h,waving?-2:10,h+(waving?9*sin(phase):-2),waving?-16:16]
    for(const [col,width] of [[ink,10],['#3292b8',6.5],[ice,1.4]])line(col,width,...arm)
    if(waving){
      e(skin,arm[4],arm[5]-2,4.4,5.3,ink,1.4,.5*sin(phase))
      e(skin,arm[4]-3,arm[5]-1,2,2.8)
    }
    line(ink,10,-5,6,-12,15)
    p(grad(-10,0,8,18,gold,orange,ruby),[-12,22,-10,3,-6,-1,7,-1,11,4,12,22],ink)
    line(ink,2,0,2,0,20,'M',-11,15,11,15)
    line(snow,4,-6,7,-6,9,'M',6,7,6,9)
    c.rotate(.1*sin(phase*.5))
    e(skin,0,-7,8.4,9.5,ink,1.9)
    e(ink,-3.6,-6.3,1.1,1.7);e(ink,2.3,-6.3,1.1,1.7)
    e(ink,-.7,-2.2,1.5,1.2)
    p(side===1?gold:snow,[-9,-9,'Q',-9,-19,0,-19,'Q',10,-19,9,-9,7,-8,6,-11,-8,-9],ink,1.6)
    line(snow,1.6,-6,-14,-2,-16)
    c.restore()
  }
  function flare(){
    line(ink,4,-49,-23,-48,-44)
    line(snow,2,-49,-29,-48,-44)
    c.save();c.translate(-48,-44)
    // Wind stretches the plume as the curls move away from the flare.
    for(let j=0;j<3;j++){
      const left=[],right=[]
      for(let i=0;i<=28;i++){
        const u=i/28, a=u*14-t*5
        const x=-57*u*u+u*(11*sin(a)+3*cos(a*2.3))+j*u*5
        const r=(4+18*u+u*4*cos(a*1.9))*(1-j*.34)
        left.push(x-r,-98*u)
        right.unshift(x+r,-98*u)
      }
      const col=['#f9284e','#ff5e4e','#ffc491'][j]
      p(grad(0,0,0,-98,col,col+'df',col+'88',col+'00'),left.concat(right))
    }
    light(0,-2,32+5*sin(t*16),'#ff2032')
    e('#ff5225',0,-2,6,9)
    sparkle(0,-3,10+2*sin(16*t))
    for(let i=0;i<7;i++){
      const f=(t*1.9+i/7)%1
      e(snow,f*16*sin(i*7),-30*f,1.6-f,2-f)
    }
    c.restore()
  }
  function raft(){
    reflection(70,orange)
    c.save();c.translate(0,-1+sin(t*3)*1.6);c.rotate(.045*sin(3*t+.5))
    e(orange,0,-19,66,13,ink,2.5)
    e(ink,0,-18,55,8)
    if(variant!==1){
      flare()
      survivor(-16,-37+sin(t*4),-1,true)
      survivor(16,-34+cos(t*5),1,true)
    }
    const hull=[-66,-15,-60,-3,-49,2,46,2,60,-2,68,-14,'Q',75,-30,55,-27,37,-22,-38,-22,-57,-27,'Q',-72,-29,-66,-15]
    p(grad(0,-26,0,2,gold,'#ff9b20',orange,'#ed3514','#9c1533',ink),hull,ink,2.6)
    line(snow,2.5,-64,-22,-58,-23,-39,-18,35,-18,56,-23)
    line(ink,3,-64,-12,-44,-6,40,-6,63,-12)
    for(const x of [-43,43]){
      const a=x/43
      p(grad(0,-23,0,-4,snow,snow,'#ae7970'),[x-5,-23-a,x+5,-23+a,x+5+4*a,-6,x-5+4*a,-6],ink,1)
    }
    line(ink,2,-54,-17,'Q',-40,-5,-24,-14,'Q',0,-4,24,-14,'Q',40,-5,54,-17)
    for(const x of [-54,-24,24,54])e(steel,x,Math.abs(x)>30?-17:-14,3,2.7,ink,1.5)
    c.restore()
    foam(64)
  }
  function sailor(){
    for(const x of [-27,27]){
      line(ink,4,0,-32,x,10)
      line(ice,1.4,0,-32,x,10)
    }
    e(steel,0,-30,4,4,ink)
    survivor(-11,-7,-1,false);survivor(11,-5,1,false)
    p(grad(0,6,0,32,gold,orange,'#bc2333'),[-29,7,29,7,24,29,19,32,-19,32,-24,29],ink,2)
    for(let x=-15;x<=15;x+=10)line(ink,3,x,16,x,24)
    line(ink,6,-29,8,29,8)
    line(snow,2,-29,7,29,7)
    line(gold,2,-21,29,20,29)
  }
  function ring(x,y,r){
    const w=r*.48
    e(null,x,y,r,r,ink,w+3)
    e(null,x,y,r,r,grad(0,y-r,0,y+r,snow,'#ffe8bb','#b18a74'),w)
    for(let i=0;i<4;i++){
      const a=i*PI/2
      c.beginPath();c.arc(x,y,r,a-.32,a+.32)
      c.save();c.lineCap='butt';paint(null,ruby,w+.2);c.restore()
    }
  }
  function hook(){
    const strap=[0,-17,-26,1,'Q',-31,20,-12,20,12,20,'Q',31,20,26,1,0,-17]
    for(const [f,w] of [[ink,10],[orange,6.5],[gold,2.4]])line(f,w,...strap)
    e(steel,0,-17,6,6,ink,2)
    e(ice,0,-18,2,2)
    ring(0,5,13)
    line(snow,2.3,-26,4,-25,10,'M',26,4,25,10)
  }
  function crate(){
    const drift=sin(3*t)*6, lift=cos(5*t)*2
    for(const x of [-40,-21,21,40]){
      const cord=[drift+x,-54+lift,Math.sign(x)*23,-25]
      line(ink,3,...cord);line(snow,1.4,...cord)
    }
    c.save();c.translate(drift,lift);c.rotate(.05*sin(3*t))
    for(let i=-2;i<=2;i++){
      const x=i*18
      const d=[0,-83,'Q',x*.95,-84,x-9,-51,'Q',x,-60,x+9,-51,'Q',x*.95,-84,0,-83]
      if(i===-2)d.splice(2,5,'Q',-41,-82,-45,-51)
      if(i===2)d.splice(12,5,'Q',41,-82,0,-83)
      p(i%2?grad(0,-82,0,-50,snow,'#bddad2',steel):grad(0,-82,0,-50,gold,orange,ruby),d,ink,1.4)
    }
    c.restore()
    line(ink,7,-12,-24,-12,-31,12,-31,12,-24)
    line(ice,2,-12,-25,-12,-31,12,-31,12,-25)
    p(grad(0,-26,0,28,'#9dfd88','#23ce76','#078159','#004458'),[-34,-19,-28,-26,28,-26,34,-19,34,22,28,28,-28,28,-34,22],ink,3)
    line('#d9ffb2',3,-30,-18,-26,-22,26,-22)
    for(const x of [-25,25]){
      line(ink,8,x,-23,x,25)
      line(steel,3,x,-22,x,24)
      line(gold,7,x,-11,x,-7)
      line(ice,2,x-2,-13,x+2,-13)
    }
    line(ink,1.8,-34,-9,-18,-9,'M',18,-9,34,-9)
    const plus=[-5,-15,5,-15,5,-5,15,-5,15,5,5,5,5,15,-5,15,-5,5,-15,5,-15,-5,-5,-5]
    p('#006649',plus,ink,3)
    p('#ffffff',plus)
    sparkle(31,-21,7+4*sin(4*t))
  }
  function cell(){
    const pulse=Math.pow(.5+.5*sin(t*6+variant),6)
    light(0,-4,115,'#937aff77')
    const edge=[-81,36,'C',-119,33,-122,-20,-83,-25,'Q',-79,-56,-46,-49,'C',-31,-86,25,-84,39,-46,'Q',78,-61,86,-21,'C',123,-16,117,36,82,36,48,38,64,42,-64,42,-46,37]
    p(grad(0,-73,0,41,'#bdaffd','#6264a9','#363567','#151831','#101129'),edge,ink,4)
    line('#e1ddff',3,-109,0,'Q',-105,-21,-82,-24,'Q',-77,-55,-45,-47,'C',-28,-86,26,-80,38,-44,'Q',70,-57,82,-25)
    for(const [x,y,r] of [[-77,4,27],[66,-7,30],[-41,-16,29],[14,-21,34],[83,11,22],[-7,5,34]]){
      const a=y+2*sin(t*3+x)
      e(grad(x-r*.5,a-r,x,a+r*.55,'#827fc0','#43477d','#23274c','#19193300'),x,a,r,r)
    }
    p(grad(0,-22,0,40,'#34325e','#191831','#100f23'),[-102,23,'Q',-87,3,-67,9,'Q',-46,-27,-24,-11,'Q',10,-44,38,-6,'Q',64,-18,76,12,'Q',99,6,105,24,86,34,36,38,-80,35])
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      const q=4*sin(t*9+side)
      line('#8b7afc',4,20,8,47,1+q,42,11,66,3,78,7,97,-6)
      line('#e1edff',1.4,20,8,47,1+q,42,11,66,3,78,7,97,-6)
      line('#a982fd',2,65,3,65,-8,73,-16)
      for(let i=0;i<4;i++){
        const y=(t*54+i*7)%27
        line('#9f99ebba',2,43+i*11-y*.6,35+y,37+i*11-y*.6,44+y)
      }
      c.restore()
    }
    light(0,9,65,'#ff972077')
    c.save();c.globalAlpha*=pulse;light(0,8,93,'#efdcff');c.restore()
    p(grad(0,-40,0,72,'#fffdbd','#ffd437','#ff9615'),[2,-39,34,-39,8,-1,36,-5,-23,73,-8,21,-34,25],ink,4)
    line(snow,3,5,-35,26,-35,'M',-28,19,4,-34,'M',-6,17,23,10)
    sparkle(25,-36,4+9*pulse)
  }
  function buoy(){
    reflection(36,gold)
    c.save();c.translate(0,1.6*sin(t*4));c.rotate(.13*sin(t*3)-.12)
    line(ink,8,0,-26,0,-68)
    line(steel,4,0,-26,0,-68)
    for(const side of [-1,1]){
      line(ink,5,side*15,-28,side*8,-66)
      line(gold,2,side*15,-28,side*8,-66)
    }
    e(radial(-13,-31,41,snow,'#ffe53c','#ffb109','#b55017','#743035'),0,-13,32,21,ink,2.6)
    line(ink,6,-31,-13,'Q',0,-6,31,-13)
    line(snow,2,-28,-19,-23,-25)
    e(ink,0,-32,17,4)
    line(gold,3,-12,-33,12,-33)
    p(grad(-8,-82,8,-78,snow,'#ff5c32',ruby,'#8b0736'),[-9,-66,-8,-80,'Q',0,-94,8,-80,9,-66],ink,2.4)
    line(ink,5,-13,-66,13,-66)
    line(snow,1.6,-11,-67,11,-67)
    const f=Math.pow(.5+.5*cos(t*5),5)
    light(0,-76,15+f*28,'#ff3032')
    sparkle(0,-77,3+9*f)
    c.restore()
    foam(31)
  }
  function balloon(){
    c.save();c.rotate(.08*sin(t*3))
    const x=sin(t*5)*5-12
    line(ink,2,0,36,'C',x,49,0,55,x-12,68)
    p('#167ccf',[-1,32,-6,42,5,42,1,32],ink,1.6)
    p(radial(-13,-23,62,'#b7ffff','#39ceff','#0d89ee','#1141a2','#5cdcff'),[0,36,'C',-15,36,-35,9,-35,-7,'C',-35,-49,35,-49,35,-7,'C',35,9,15,36,0,36],ink,2.6)
    line(ice,3,-28,-19,'Q',-22,-31,-9,-32)
    e(snow,-21,-20,6,3,null,0,-.8)
    const star=[]
    for(let i=0;i<10;i++){
      const a=i*PI/5, r=i%2?10:22
      star.push(sin(a)*r,-cos(a)*r)
    }
    p(grad(0,-20,0,19,snow,'#fff192',gold),star,'#0e3867',2.4)
    sparkle(27,-21,7+5*sin(t*4))
    c.restore()
  }
  switch(kind){
    case 'raft':raft();break
    case 'sailor':sailor();break
    case 'hook':hook();break
    case 'crate':crate();break
    case 'cell':cell();break
    case 'buoy':buoy();break
    case 'balloon':balloon();break
  }
  c.restore()
}
if(typeof module!=='undefined')module.exports={drawRescue};
