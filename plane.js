// Sunlit lacquer, enamel and polished aluminium. Local units, nose pointing right.
function drawPlane(c, time, ghost=false) {
  c.save()
  c.lineJoin='round'
  c.lineCap='round'
  const [sun,light,red,mid,dark,wine] = ghost ?
    ['#c7ffff','#5ceeff','#158fea','#0754b1','#143e82','#142854'] :
    ['#ffb477','#ff632b','#f62619','#ca1020','#870e29','#430f2b']
  const ink='#0c2036', blue='#254058', ice='#a2d8df', cream='#fff5d7', gold='#ffb73e'
  function grad(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k))
    return g
  }
  function paint(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function p(fill,d,stroke,w=1){
    c.beginPath()
    for(let i=0;i<d.length;){
      const k=d[i++]
      if(k==='M')c.moveTo(d[i++],d[i++])
      else if(k==='Q')c.quadraticCurveTo(d[i++],d[i++],d[i++],d[i++])
      else if(k==='C')c.bezierCurveTo(d[i++],d[i++],d[i++],d[i++],d[i++],d[i++])
      else if(k==='Z')c.closePath()
      else c.lineTo(k,d[i++])
    }
    paint(fill,stroke,w)
  }
  function e(f,x,y,a,b,s,w=1,t=0){
    c.beginPath();c.ellipse(x,y,a,b,t,0,Math.PI*2);paint(f,s,w)
  }
  const line=(s,w,...d)=>p(null,['M',...d],s,w)
  const mask=d=>{c.save();p(null,d);c.clip()}
  const metal=grad(0,-34,0,40,ice,'#fffdea','#9bc3c9','#628793',ink,'#577989')
  // Far wing and stabilizer.
  const far=['M',-18,-11,86,-108,'Q',98,-120,118,-120,154,-119,'Q',165,-118,162,-107,93,11,'Z']
  p(grad(100,-115,106,-18,light,red,mid,wine),far,ink,2)
  mask(far)
  p(cream,['M',51,-91,180,-89,176,-72,50,-75,'Z'])
  line(cream,3,41,-69,173,-66)
  line('#37133588',1.4,94,-119,-4,-16)
  line('#ffefc488',1,96,-119,-2,-16)
  line(sun,4,105,-119,154,-117,'Q',164,-116,158,-105,114,-31)
  p(ink,['M',74,-117,164,-117,167,-124,82,-129,'Z'])
  c.restore()
  p(grad(-129,-47,-123,-12,light,red,dark),['M',-175,-3,-133,-43,'Q',-124,-50,-99,-46,'Q',-93,-44,-100,-37,-129,-1,'Z'],ink,1.7)
  // Rudder.
  const fin=['M',-171,3,-192,-67,'Q',-194,-76,-183,-76,-167,-76,'C',-142,-77,-137,-29,-102,-13,'Z']
  p(grad(-173,-77,-159,-5,light,red,mid,dark),fin,ink,2)
  mask(fin)
  p(cream,['M',-197,-58,-133,-46,-129,-36,-197,-48,'Z'])
  line(cream,2.7,-192,-41,-130,-30)
  line('#53132e99',1.2,-178,-76,-162,-14)
  line(sun,2.5,-190,-74,-168,-74,'Q',-154,-76,-141,-50)
  c.restore()
  // Pilot beneath a blown canopy.
  const canopy=['M',-85,-16,'C',-63,-24,-56,-57,-15,-57,'Q',10,-57,29,-29,32,-19,-72,-10,'Z']
  p(grad(-20,-56,-14,-15,'#bfffff','#49bacf','#1f5371',ink),canopy,ink,2.4)
  mask(canopy)
  p(ink,['M',-69,-19,-42,-44,-31,-46,-28,-29,-1,-22,-6,-12,'Z'])
  e(ink,-23,-36,11,12)
  e(cream,-23,-37,10,10)
  p(ink,['M',-25,-37,-11,-41,-11,-33,-20,-32,'Z'])
  line(gold,2,-19,-37,-12,-39)
  e(blue,-26,-34,4,4,ink,1.5)
  p('#38b9d93d',['M',-66,-45,29,-64,34,-25,-58,-17,'Z'])
  p('#ffffff66',['M',-49,-51,-28,-57,-42,-26,-61,-22,'Z','M',2,-57,21,-49,26,-32,12,-34,'Z'])
  line(ink,5,3,-53,'Q',-5,-49,-4,-26)
  line(ice,2,4,-54,'Q',-3,-49,-3,-28)
  line(cream,2.8,-51,-44,'Q',-29,-61,-6,-54)
  c.restore()
  // Tapered monocoque.
  const hull=['M',-183,-9,'Q',-177,-16,-135,-16,'C',-58,-17,-22,-34,63,-35,'Q',119,-37,146,-27,'C',159,-22,161,26,145,35,'Q',127,43,62,44,'C',-5,46,-54,23,-113,12,'Q',-167,2,-182,-2,'Q',-188,-5,-183,-9,'Z']
  p(grad(0,-35,0,44,light,red,mid,dark,wine,ink),hull,ink,2.6)
  mask(hull)
  p(grad(0,-32,0,11,sun,light,red,mid),['M',-195,-58,164,-54,170,5,'Q',-20,-15,-190,-4,'Z'])
  p(grad(0,-10,0,29,cream,cream,'#dfc699','#a17865'),['M',-189,-11,'C',-106,-10,51,-16,146,-7,'C',52,-8,33,-2,6,8,'C',-27,20,-53,20,-89,12,-191,-4,'Z'])
  p(ink,['M',-180,-5,'C',-62,10,-48,28,13,10,'Q',88,-7,148,-3,158,4,'C',31,-6,4,54,-80,20,'Z'])
  p('#316081',['M',-59,27,'Q',38,50,157,31,154,37,76,53,'Z'])
  line('#ffddaa',2,-124,-13,'C',-60,-14,42,-43,128,-29)
  p('#fff3ce99',['M',-51,-20,'Q',36,-38,99,-30,'Q',24,-30,-51,-20,'Z'])
  line('#58153199',1.2,35,-37,'Q',26,-24,30,-13)
  line('#ffe8c1aa',1,36,-37,'Q',27,-24,31,-13)
  // Exhaust stacks.
  for(let i=0;i<6;i++){
    let x=47+10*i,y=-18+(i-2)**2*.13
    p(blue,['M',x,y,x+6,y-1,x+9,y+4,x,y+4,'Z'],ink,1)
    line('#fac889',1,x,y,x+6,y-1)
    e(ink,x,y+2,1.6,2.8)
  }
  c.restore()
  // Tailplane.
  p(grad(-159,-8,-149,29,sun,light,red,mid),['M',-172,-8,-132,-7,'Q',-127,-7,-132,-1,-163,24,-175,26,-195,24,'Q',-201,22,-195,16,'Z'],ink,1.7)
  line(cream,2,-186,21,-157,-6)
  line('#ffdb9a',1.6,-172,-7,-134,-6,-161,17)
  // Slanted racing numerals, independent of installed fonts.
  c.save();c.translate(-78,0);c.transform(1,0,-.19,1,0,0)
  e(cream,0,0,21,18.6,ink,1.6)
  e(null,-8,0,5.6,9.7,ink,4.6)
  p(ink,['M',1,-12,16,-12,16,-8,8,12,2,12,10,-7,1,-7,'Z'])
  c.restore()
  // Cowling and spinner backplate.
  p(grad(0,-32,0,40,sun,red,mid,dark,ink),['M',111,-33,'Q',139,-31,150,-24,'C',164,-15,163,23,147,34,'Q',134,41,108,41,'C',92,29,96,-26,111,-33,'Z'],ink,1.7)
  p(grad(0,-33,0,40,'#fff5ce',cream,'#ffe3ab','#ba8760','#663932'),['M',115,-33,128,-31,'C',110,-18,110,30,124,40,112,41,'C',95,27,99,-23,115,-33,'Z'])
  line('#fff2c3',2.6,110,-30,138,-26)
  for(let i=-2;i<=2;i++)e('#ffe6aeaa',129+i*i*1.5,i*11,1,1)
  e(metal,148,4,15.4,30.4,ink,1.6)
  e(ink,152,4,12.6,26.7)
  // Near wing.
  const wing=['M',-22,14,'Q',15,7,86,12,'C',103,13,105,21,94,29,
    -21,111,'Q',-32,119,-46,119,-109,117,'Q',-124,116,-115,105,'Z']
  p(grad(0,10,-8,122,dark,red,light,red,mid),wing,ink,2.4)
  mask(wing)
  p(grad(20,12,-20,68,'#2a142f99','#440e2900'),['M',-56,2,115,4,-116,89,'Z'])
  p(ink,['M',-137,119,-15,124,-9,114,-114,113,'Z'])
  p(grad(0,60,-5,110,cream,'#ffdda3'),['M',-114,69,39,72,24,89,-119,86,'Z'])
  line(cream,3,-111,92,13,95)
  line('#521f3899',1.5,-96,115,-4,24,12,23)
  line('#fffbd880',1,-94,116,-2,25)
  line('#7a1935aa',1,-51,41,6,41)
  line(sun,4,-35,116,93,26,'Q',106,13,69,13)
  line(cream,2.2,-18,104,95,24,'Q',100,18,92,16)
  p('#ffedd139',['M',-84,91,52,21,74,22,-84,91])
  p('#fff3d177',['M',-10,15,'Q',56,10,90,15,'Q',42,13,-10,15])
  line('#ffe8bd88',1.2,-31,110,85,28)
  for(let i=0;i<7;i++)e('#fff3cf99',-25-i*10,43+i*10,.75,.55)
  c.restore()
  // Propeller disk. The rim carries the moving tips.
  c.save()
  c.translate(161,4)
  e('#ebffff30',0,0,29,112,'#fffcea55',1)
  c.scale(29/112,1)
  c.rotate(time*37)
  c.lineCap='butt'
  for(let j=0;j<3;j++){
    c.rotate(Math.PI*2/3)
    for(let i=0;i<6;i++){
      c.beginPath();c.arc(0,0,60,-1.2+i*.2,-1+i*.2)
      paint(null,'rgba(245,255,255,'+(.012+i*.027)+')',99)
    }
    c.beginPath();c.arc(0,0,60,-.09,.02)
    paint(null,'#efffff33',91)
    c.beginPath();c.arc(0,0,110,-1.1,0)
    paint(null,'#fff9dcd9',3)
  }
  c.restore()
  p(grad(0,-16,0,23,sun,light,red,mid,wine),['M',164,-16,'C',179,-16,197,-4,198,4,'C',197,12,180,24,164,24,'C',151,23,152,-16,164,-16,'Z'],ink,1.7)
  p(cream,['M',179,-13,'Q',197,-5,198,4,'Q',195,14,179,20,'Q',192,4,179,-13])
  line('#fff5d5',2.3,163,-11,'Q',173,-12,180,-7)
  e('#fffde7',166,-10.8,3.4,1.9)
  p('#ffffffba',['M',-8,-55,-4,-54,4,-54,-4,-53,-6,-48,-6,-53,-20,-53,-7,-54,-6,-60,'Z'])
  c.restore()
}
if(typeof module!=='undefined')module.exports={drawPlane}
