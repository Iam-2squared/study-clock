function bodyRadius(w,h,moon,era){
  return Math.round(Math.min(w*.097,h*(moon ? .055 : era==='ancient' ? .083 : .068)))
}
function portrait(ctx,x,y,r,moon,t,paused,joy){
  if(y>ctx.canvas.height*.64)return
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  const ink=moon?'#34405a':'#713936'
  function rect(dx,dy,w,h,c){
    ctx.fillStyle=c
    ctx.fillRect(Math.round(dx*r),Math.round(dy*r),Math.max(1,Math.round(w*r)),Math.max(1,Math.round(h*r)))
  }
  const blink=t%4.5>4.28,look=.058*Math.sin(1.8*t),v=.043*Math.sin(2.7*t)
  for(const d of [-1,1]){
    const u=d*.35+look
    rect(u-.11+d*.1,.09+v,.22,.12,moon?'#cfafd9':'#ffab86')
    if(joy){
      rect(u-.12,v-.13,.24,.07,ink)
      rect(u-.12,v-.08,.06,.08,ink)
      rect(u+.06,v-.08,.06,.08,ink)
    }else if(!paused&&blink)rect(u-.1,v,.21,.07,ink)
    else{
      const size=paused ? .25 : .15
      rect(u-size/2,v-size,size,size*1.42,ink)
      rect(u-size/2,v-size,.06,.08,'white')
      if(paused)rect(u-.09,v-.4,.18,.055,ink)
    }
  }
  if(paused)rect(look-.07,v+.16,.15,.18,ink)
  else{
    for(const d of [-1,1])rect(look+.13*d-.03,v+.13,.07,.1,ink)
    rect(look-.1,v+.22,.21,joy ? .12 : .06,ink)
  }
  ctx.restore()
}
function confetti(t){
  const colors=['#ffde72','#ff7599','#97ffde','#fffbe2','#ad99ff']
  for(let i=0;i<150;i++){
    const u=(i*.618+t*.05)%1
    const x=life.width*((i*.3213)%1)+Math.sin(i+t*2)*9
    const y=life.height*u
    pixel(x,y,1+Math.round(Math.abs(Math.sin(i+t*5))*2),3,colors[i%5])
  }
}
// Air traffic, flying creatures and the elevator run on the transparent sprite layer.
function dragon(x,y,t,scale,fire){
  const wing=Math.sin(t*4.8)
  const dark='#281737',green='#399679',gold='#ffcf76'
  fx.save()
  fx.translate(Math.round(x),Math.round(y))
  fx.scale(scale,scale)
  for(let i=0;i<22;i++){
    const v=4+Math.sin(i*.25+t*2)*3
    pixel(-i,v,2,Math.ceil(5-i/5),dark)
    pixel(-i,v,1,1,green)
    if(i%4===0)pixel(-i,v-1,1,1,gold)
  }
  for(let i=0;i<17;i++){
    const top=-Math.sin(i*.115+.28)*(10+wing*7)
    pixel(-i,top,2,Math.ceil(3-top),dark)
    pixel(-i,top+2,1,Math.max(1,Math.round((2-top)*(.5+.22*Math.sin(i)))),green)
    if(i%5===0)pixel(-i,top,2,2,gold)
  }
  sprite(['.......y..y....','.......gygy....','......gggggg...','......gwwwbg...', '......gwybbgggg','.....gggggggggg','....gggnyyyyy..','...gggynnnn....','gggggyyn.......','gggggyn........','gggynn.........','yyyy...........','n..nn..........','nn..nn.........'],1,-6,{g:green,n:dark,y:gold,b:'#111124',w:'#fff'})
  if(fire){
    for(let i=0;i<18;i++){
      const v=Math.sin(i*.7-t*14)*1.4+i*.14
      pixel(16+i,v-2,2,Math.ceil(6-i*.28),'#ff5441')
      if(i<14)pixel(16+i,v-1,1,2,gold)
    }
  }
  fx.restore()
}
function saucer(x,y,t,beam){
  if(beam){
    const length=Math.floor(life.height*.82-y)
    for(let i=0;i<length;i++){
      const d=3+Math.floor(i*.17)
      pixel(x-d,y+i,d*2,1,'#8dffdc58')
    }
    const animalY=y+length*(.5+.3*Math.cos(t*1.5))
    sprite(['.n..n....','nnnnn....','nwbnwwwwn','nwwwnnwnn','.nnwwwwwn','..n....n.'],x-4,animalY,{w:'#fff',b:'#ed8c8c',n:'#352138'})
  }
  for(let j=0;j<10;j++){
    const d=Math.floor(Math.sqrt(100-j*j))
    pixel(x-d,y-j,2*d,1,'#89d8ed')
  }
  sprite(['..ggggg..','.ggggggg.','gbbgggbbg','ggbgggbgg','.ggggggg.','...ggg...'],x-4,y-7,{g:'#a3ff89',b:'#132441'})
  pixel(x-14,y,28,7,'#303461')
  pixel(x-17,y+2,34,3,'#bdd0ff')
  pixel(x-8,y+7,16,2,'#493c78')
  for(let i=-2;i<=2;i++)pixel(x+i*6,y+2,3,2,(Math.floor(t*5)+i)%3?'#ffdb71':'#ff5491')
}
function capsule(t,p){
  const {width:w,height:h}=life,lift=ascent(p)
  const x=Math.round(w*.84)
  const top=h*(.81-.73*clamp((p-.05)/.28))
  const y=Math.round(Math.max(top+8,h*(.77-(w<h ? .60 : .49)*lift)-9-7*Math.sin(t*.25)))
  pixel(x-8,y-8,17,18,'#22234c')
  pixel(x-7,y-6,15,13,'#ffb24d')
  pixel(x-6,y-4,13,8,'#264379')
  pixel(x-4,y-3,3,5,'#b0f8ff')
  pixel(x+2,y-3,3,5,'#b0f8ff')
  pixel(x-4,y+8,9,2,Math.cos(t*2)>0?'#ff5757':'#91fbd8')
  if(lift>.26){
    const ax=x-26+4*Math.sin(t*.4),ay=y+17+Math.sin(t*.7)*5
    for(let i=0;i<=20;i++)pixel(x-4+(ax-x+4)*i/20,y+(ay-y)*i/20+Math.sin(i*.16)*6,1,1,'#fdf6f0')
    sprite(['..wwww..','.wbbbbw.','.wbccbw.','.wbbbbw.','..wwww..','wwowwoww','..wwww..','..w..w..','.ww..ww.'],ax-4,ay-5,{w:'#fff5df',b:'#2b264e',c:'#a9dfff',o:'#ff9d28'})
  }
}
function airship(x,y,t){
  const hull='#533447',brass='#de8242',cream='#fff4be'
  for(let j=-9;j<=9;j++){
    const d=Math.round(18*Math.sqrt(1-(j/9.2)**2))
    pixel(x-d,y+j,2*d+1,1,hull)
    pixel(x-d+1,y+j,2*d-1,1,j>5?brass:j>2?'#ffbb57':cream)
    for(const k of [-1,1]){
      pixel(x+k*d*.56,y+j,2,1,j>2?'#962f3e':'#e94b39')
      pixel(x+k*d*.81,y+j,1,1,brass)
    }
    if(j%5===0)pixel(x-d+1,y+j,2*d-1,1,'#a34b3659')
  }
  pixel(x-8,y-6,11,1,'white')
  pixel(x-4,y-5,10,1,'white')
  for(let i=0;i<7;i++){
    pixel(x-19+i,y-7+i,2+i,1,'#bb4147')
    pixel(x-19+i,y+7-i,2+i,1,'#8f3741')
    pixel(x-12+i*.65,y+6+i,1,1,hull)
    pixel(x+12-i*.65,y+6+i,1,1,hull)
  }
  pixel(x-10,y+11,21,6,hull)
  pixel(x-8,y+17,16,2,hull)
  pixel(x-11,y+11,23,1,brass)
  for(let i=0;i<5;i++)pixel(x-8+i*4,y+13,2,2,cream)
  pixel(x-6,y+17,11,1,brass)
  pixel(x-15,y+14,5,2,hull)
  const blade=Math.round(5*Math.cos(t*12))
  pixel(x-15,y+14-blade,1,blade*2,hull)
  pixel(x-16,y+14,3,1,brass)
  pixel(x+11,y+13,3,1,cream)
}
function rocket(x,y,t){
  sprite(['...r...','..rrr..','..www..','.wwwww.','.wbbbw.','.wbcbw.','.wbbbw.','.wwwww.','rrwwwrr','rrwwwrr','r.ooo.r'],x-3,y-6,{r:'#ee4d64',w:'#faf4e4',b:'#213151',c:'#acedff',o:'#ff9444'})
  for(let j=0;j<6;j++)pixel(x-1,y+5+j,3,2,(j+t*10)%4>2?'#ffc875':'#ff6c35')
  pixel(x,y+9,1,Math.round(4+Math.sin(t*16)*3),'#ffdb75')
}
function flyby(t,seconds){
  const {width:w,height:h}=life
  const {world,progress:p}=scene
  if(world==='modern'&&p>.063) capsule(t,p)
  const action=secret?.kind==='sky'
  const passed=action?(performance.now()-secret.start)/1000:0
  const period=world==='sky'?34:world==='dragon'?23:26
  const duration=world==='sky'?30:world==='dragon'?19:16
  const phase=action?passed/7:((seconds+4)%period)/duration
  if(phase>=1)return
  const u=reduced.matches ? .27 : phase
  const x=(w+100)*u-50
  const y=h*(.56+.04*Math.cos(10*u)) + 3*Math.sin(t*2)
  if(world==='dragon'||world==='medieval' || world==='inferno'){
    dragon(x,y,t,world==='dragon'&&p>.28?2:1,Math.sin(u*20)>.63)
    if(p>.6)dragon(x-49,y+22,t+1,1,false)
  }else if(world==='ancient'||world==='modern'){
    const pos=u<.4?u*1.25:u<.6?.5:(u-.6)*1.25+.5
    saucer((w+50)*pos-25,y,t,u>.39&&u<.61)
  }else if(world==='sky')airship(x,y,t)
  else if(world==='mars')rocket(w*.18,h*(.8-.9*u*u),t)
  else if(world==='egypt')bird(x,y,t)
  else if(world==='atlantis')whale(x,y,t)
  else if(world==='sakura')fox(x,y,t)
  else if(world==='grove')fairy(x,y,t)
  else if(world==='candy')candyBalloon(x,y,t)
  else if(world==='frost')polarTrain(x,h*.79,t)
}
function bird(x,y,t){
  const wing=Math.sin(t*6)
  for(const d of [-1,1]){
    for(let i=0;i<15;i++){
      const v=y+Math.sin(i*.14)*wing*9
      pixel(x+i*d,v,1,Math.ceil((15-i)/4),'#422341')
      if(i<11)pixel(x+i*d,v,1,1,'#fbc763')
    }
  }
  pixel(x-3,y-1,6,6,'#2c2446')
  pixel(x-2,y-4,5,4,'#fff7ca')
  pixel(x+1,y-3,1,1,'#23203b')
  pixel(x+3,y-2,3,2,'#f59438')
  pixel(x-1,y+5,3,4,'#95593d')
}
function whale(x,y,t){
  const blue='#245379'
  for(let i=-21;i<13;i++){
    const d=Math.round(10*Math.sqrt(1-(i+4)**2/289))
    pixel(x+i,y-d,1,2*d,blue)
    pixel(x+i,y+Math.floor(d*.48),1,Math.ceil(d*.5),'#ace9e8')
  }
  for(let i=0;i<12;i++){
    const z=y+Math.sin(t*3)*i*.72
    pixel(x-20-i,z-i*.48,1,i,blue)
  }
  pixel(x+4,y-1,3,3,'#0e1429')
  pixel(x+5,y-1,1,1,'#fff')
  for(let j=0;j<5;j++){
    const n=(t*10+j*6)%30
    pixel(x-4+Math.sin(n/4)*4,y-11-n,2,2,'#cbffff')
  }
}
function fox(x,y,t){
  sprite(['.......n..n..','.......rnnr..','r.....rrrrrr.','rrr...wrnrwww','wrrrrrrrrrrr.','.wrrrrrrww...','...rrrrww....','...n..n......'],x,y,{r:'#fb873e',n:'#432542',w:'#fff0e5'})
  for(let i=0;i<6;i++)pixel(x+i*2,y+8+Math.cos(t*5+i)*2,3,2,'#ff92cc')
}
function fairy(x,y,t){
  const d=2+Math.ceil(Math.abs(Math.sin(t*7))*5)
  for(let i=0;i<d;i++){
    pixel(x+i,y-i,1,6,'#8bf2dc')
    pixel(x-i,y-i,1,6,'#ffc2e4')
  }
  pixel(x-1,y-1,3,6,'#fff5a4')
  for(let j=0;j<16;j++)pixel(x-j*2,y+Math.sin(t*4-j)*4,1,1,'#fff999')
}
function candyBalloon(x,y,t){
  for(let i=-10;i<=10;i++){
    const d=Math.round(Math.sqrt(100-i*i))
    pixel(x-d,y+i,d*2,1,'#ff6878')
    pixel(x-d*.65,y+i,Math.round(d*.8),1,'#fff3cd')
  }
  for(let d of [-1,1])pixel(x+d*4,y+8,1,7,'#77304f')
  pixel(x-5,y+14,11,5,'#993768')
  pixel(x-3,y+15,7,2,'#ffda8a')
}
function polarTrain(x,y,t){
  for(let i=0;i<4;i++){
    const u=x-15*i
    pixel(u-2,y+2,17,4,'#7f3449')
    pixel(u,y-4,12,8,i?'#e23c44':'#286371')
    for(let j=0;j<3;j++)pixel(u+j*4+1,y-3,2,3,'#fff0a0')
    for(const j of [1,8])pixel(u+j,y+5,3,3,'#252248')
  }
  pixel(x+8,y-10,3,8,'#323453')
  for(let i=0;i<8;i++)pixel(x+8-i*3,y-12-i-Math.sin(t*5-i)*2,4,3,'#ffffffbb')
}
function atmosphere(t){
  const {world,progress:p}=scene
  const w=life.width,h=life.height
  const colors={modern:'#b2e8ff',ancient:'#ffbc6f',medieval:'#ffe686',sakura:'#ffd4ef',frost:'#f4fdff',inferno:'#ffb53c',grove:'#ebff88',atlantis:'#d1fafa',candy:'#ffdf8e',dragon:'#a3fff8',egypt:'#ffdb84',sky:'#fff',mars:'#fff3b6'}
  const hue=colors[world]
  if(!hue)return
  const up=['ancient','medieval','inferno','grove','atlantis','dragon'].includes(world)
  for(let i=0;i<Math.min(100,w/26+40*p);i++){
    const v=(i*.618+t*(.018+.003*(i%6)))%1
    const x=(i*137.1+9*Math.sin(t*.7+i)+w)%w
    const y=h*(.48+.46*(up?1-v:v))
    fx.globalAlpha=.32+.4*Math.sin(v*Math.PI)
    if(world==='atlantis'){
      fx.strokeStyle=hue
      fx.strokeRect(Math.round(x)+.5,Math.round(y)+.5,2+i%3,2+i%3)
    }else{
      const length=world==='sakura'||world==='candy'?3:1
      pixel(x,y,length,1,hue)
      if(i%3===0)pixel(x+1,y-1,1,3,hue)
    }
  }
  fx.globalAlpha=1
}
function shootingStar(x,y,u){
  const w=life.width,h=life.height
  for(let i=0;i<24;i++){
    const a=u-i*.009
    const px=x+w*(a-.18)*.58,py=y+h*(a-.18)*.29
    fx.globalAlpha=Math.max(0,(1-u)*(1-i/24))
    pixel(px,py,3,1,i>4?'#ffde93':'white')
    if(!i){
      pixel(px-4,py,9,1,'white')
      pixel(px,py-4,1,9,'white')
    }
  }
  fx.globalAlpha=1
}

function skyLife(t,base,r,p){
  const w=life.width,h=life.height
  if(p<.042)return
  for(const side of [-1,1]){
    for(let j=0;j<1+Math.floor(p*3);j++){
      const x=Math.round(w/2+side*r*(.76-j*.16)),y=base-3
      const length=Math.round((h-y)*(.84+.15*Math.sin(j*5+side)))
      pixel(x-2,y,5,length,'#63edff77')
      pixel(x-1,y,2,length,'#d7ffffbc')
      for(let k=0;k<7;k++){
        const v=(t*34+k*length/7)%length
        pixel(x-2+k%4,y+v,1,4,'#ffffffaf')
        pixel(x-4+k,y+length+Math.sin(t*3+k)*2,2,2,'#e8ffff')
      }
    }
  }
  for(let i=0;i<4+Math.floor(p*16);i++){
    const a=i*2.4+t*.32
    const x=w/2+r*Math.cos(a)*1.16,y=base+r*.11*Math.sin(a)-12-i%3*5
    pixel(x,y,2,2,'#fffbc5')
    if(Math.sin(t*3+i)>.6){
      pixel(x-1,y,4,1,'#fffbc5')
      pixel(x,y-1,1,4,'white')
    }
  }
}

// A second, smaller population at the docks makes the two streets read separately.
function dockWorkers(t,y,p){
  const w=life.width,length=w*.43*clamp((p-.14)/.73)
  for(let i=0;i<Math.floor(length/22);i++){
    for(const side of [-1,1]){
      const x=(side<0?w:0)+side*(10+(length-19)*(.5+.5*Math.sin(t*.19+i*2+side)))
      pixel(x-2,y-6,5,6,'#201e3e')
      pixel(x-1,y-7,3,3,'#ffcc95')
      pixel(x-2,y-8,4,2,'#583751')
      pixel(x-1,y-4,3,3,i%2?'#6bf4ea':'#ff845b')
      pixel(x+Math.floor(t*6+i)%2,y-1,1,2,'#201e3e')
      if(i%3===0)pixel(x+2,y-4,4,4,'#ce8a50')
    }
  }
}
function waterLife(t,shore,p){
  const {width:w,height:h}=life
  const era=scene.world
  if(p<.045||shore>=h-10)return
  const lit=realms[era]?.light||'#ffe7a4',ink=realms[era]?.ink||'#241b3e'
  const count=Math.min(Math.floor(w/54),1+Math.floor(p*7))
  dockWorkers(t,shore+Math.round((h-shore)*.32)-3,p)
  for(let i=0;i<count;i++){
    const lane=i%2
    const dir=lane?-1:1
    const x=((i*.618+.31)*(w+60)+t*(lane?10:14))%(w+60)-30
    const y=Math.round(shore+(h-shore)*(lane ? .87:.64)+Math.sin(t*2+i))
    fx.save()
    fx.translate(Math.round(lane?w-x:x),y)
    fx.scale(dir,1)
    if(era==='atlantis'){
      for(let j=0;j<6;j++){
        const v=Math.sin(t*3+j)*2-j%3*5
        sprite(['r.rrr..','rrrrryb','r.rrr..'],-j*7,v,{r:i%2?'#ff8563':'#ffd060',y:'#fff5bf',b:ink})
      }
    }else if(era==='mars'){
      sprite(['.........w....','.......www....','.........b....','....wwwwwb....','...wgggwb.....','..wwgggwwww...','bwwwwwwwwwwwwb','.bbb..bbb.bbb.','.bgb..bgb.bgb.','.bbb..bbb.bbb.'],-7,-9,{w:'#f8e4cb',g:'#29c9e0',b:ink})
      for(let j=0;j<7;j++)pixel(-10-j*3,-(j+t*7)%4,2,1,'#ffc476')
    }else if(era==='frost'||era==='modern'){
      pixel(-14,-4,28,5,ink)
      pixel(-9,-10,17,7,'#dfebff')
      pixel(-4,-14,8,4,ink)
      for(let j=-7;j<7;j+=4)pixel(j,-8,3,3,'#2971a7')
      pixel(-12,-3,23,2,'#fb6846')
      for(let j=0;j<4;j++)pixel(-5-j*4,-14-(t*5+j*3)%10,3,3,'#ffffffaa')
    }else{
      const sail=era==='inferno'?'#ff7230':era==='sakura'?'#ff9cb3':era==='dragon'?'#86ffdc':'#fff3c4'
      pixel(-10,-3,21,3,ink)
      pixel(-8,0,16,2,ink)
      pixel(-12,-5,4,3,ink)
      pixel(8,-5,5,3,ink)
      pixel(-8,-3,17,1,lit)
      if(era==='grove'||era==='candy'){
        sprite(['....rrrrr....','..rrwwrrrrr..','.rrrwwrrrwwr.','rrrrrrrrrwwrr','rrrrrrrrrrrrr','....wbbbw....','....wybyw....','....wbbbw....'],-6,-11,{r:i%2?'#ffa954':'#e65772',b:ink,w:'#fff4cb',y:lit})
      }else if(era==='ancient'||era==='sakura'){
        for(const dx of [-6,1]){
          pixel(dx,-8,4,5,ink)
          pixel(dx,-10,3,3,'#ffcf96')
          pixel(dx-1,-11,5,2,ink)
          for(let j=0;j<9;j++)pixel(dx+Math.cos(t*3)*j,-7+j,2,2,'#f3ac70')
        }
        if(era==='sakura')pixel(-8,-13,16,3,'#d74055')
      }else{
        pixel(-2,-20,1,16,ink)
        pixel(-1,-20,5,2,'#ff9251')
        for(let j=0;j<12;j++){
          const d=Math.floor((j+1)*.8)
          pixel(0,-17+j,d,1,sail)
          pixel(-3-d*.7,-17+j,Math.ceil(d*.7),1,j%4?lit:ink)
        }
      }
    }
    if(era!=='mars'&&era!=='atlantis'){
      for(let j=0;j<5;j++)pixel(-12-j*5,1+Math.sin(t*5+j)*2,4,1,'#fff4baab')
      pixel(-8,3,16,1,'#ffffff8a')
      pixel(-4+Math.sin(t*3)*2,5,9,1,lit)
    }
    fx.restore()
  }
}

function spaceTraffic(t,lift){
  const {width:w,height:h}=life
  for(let i=0;i<1+Math.floor(lift*5);i++){
    const x=(i*.38*w+t*(12+4*(i%3)))%(w+60)-30
    const y=h*(i%2 ? .6:.89)+Math.sin(t*.74+i)*5
    fx.save()
    fx.translate(Math.round(i%2?w-x:x),Math.round(y))
    fx.scale(i%2?-1:1,1)
    sprite(['..r...........','..rr..........','..www..wwww...','..wwwwwwbbcw..','fyggwwwwwwwww.','..wwwwwwwwwwww','..rrrrrrrrrr..','.....www......','....ww........'],0,-5,{r:'#ff637f',w:'#e9f3ff',b:'#152447',c:'#91e9ff',g:'#95aad9',y:'#fff296',f:'#ff9600'})
    pixel(-4-Math.sin(t*17)*2,-1,5,2,'#5bf2ff')
    fx.restore()
  }
}

// The scenery reports real locations, so workers and construction effects stay
// aligned with their own buildings even on a resize or a journey into orbit.
let previousBuild=null
function constructionLayer(world,w,h,p){
  const plots=new Map(),old=previousBuild
  const canCelebrate=!!state.start&&!reduced.matches&&old?.world===world&&old.w===w&&old.h===h&&p>old.p&&scene.batch===old.batch+1
  const now=performance.now()
  const bursts=old?.world===world&&old.w===w&&old.h===h&&state.start?
    old.bursts.filter(b=>now-b.start<1500):[]
  previousBuild={world,w,h,p,plots,bursts,batch:scene.batch}
  return {
    bridges:[],mills:[],
    site(id,x,y,phase){
      plots.set(id,phase)
      if(!canCelebrate||bursts.length>=5||old.plots.get(id)===phase||y<.45*h||y>=h)return
      bursts.push({x,y,start:now})
    }
  }
}
function constructionLife(t,now){
  const {bridges,mills}=scene.activity
  if(!reduced.matches&&state.start){
    for(const b of previousBuild.bursts){
      const u=(now-b.start)/1500
      if(u>1)continue
      fx.globalAlpha=Math.min(1,(1-u)*2)
      for(let j=0;j<10;j++){
        const x=b.x+Math.sin(j*7)*17*u
        const y=b.y+Math.cos(j*7)*9*u-19*u+10*u*u
        const c=j%2?'#ffe36d':'#fffde4'
        pixel(x,y,2,2,c)
        if(j%3===0&&u<.66){
          pixel(x-1,y,4,1,c)
          pixel(x,y-1,1,4,c)
        }
      }
    }
    fx.globalAlpha=1
  }
  for(const [x,y,r] of mills){
    pixel(x-1,y,3,r+1,'#624355')
    for(let j=0;j<4;j++){
      const rad=t*(r%2 ? .85:-1)+j*Math.PI/2
      const dx=Math.cos(rad),dy=Math.sin(rad)
      for(let k=0;k<r;k++){
        const u=x+k*dx,v=y+k*dy
        pixel(u,v,2,2,'#855338')
        if(k>r*.32){
          pixel(u-dy,v+dx,2,2,'#fff3bc')
          if(k%3!==0)pixel(u-2*dy,v+2*dx,2,2,'#fffbde')
        }
      }
    }
    pixel(x-1,y-1,4,4,'#54303c')
    pixel(x,y,2,2,'#ffb442')
  }
  for(const [left,right,y,i] of bridges){
    const lane=Math.round(y/life.height*10)
    const u=(t*(3+i%3)+i*11)%(right-left)
    const x=(i%2?left+u:right-u)
    if(lane===3&&Math.abs(x/life.width-.5)<.29)continue
    fx.globalAlpha=.72
    if(scene.world==='modern'||scene.world==='mars'||scene.world==='frost'){
      pixel(x-6,y-7,13,5,'#293656')
      pixel(x-6,y-7,13,1,'#effdff')
      for(let j=-4;j<6;j+=3)pixel(x+j,y-5,2,1,'#83f9ff')
      pixel(x+6,y-5,1,2,'#ff8d60')
    }else{
      for(let k=0;k<2;k++){
        pixel(x+k*5,y-8,2,2,'#ffe3a0')
        pixel(x+k*5-1,y-6,3,3,k?'#ff8840':'#99e4ca')
        pixel(x+k*5+Math.floor(t*4+k)%2,y-3,1,2,'#212347')
      }
    }
    fx.globalAlpha=1
  }
}

// One lantern per cumulative hour, retained across breaks and timer-only resets.
// The procession lives above the digits and leaves the home button clear.
function lanterns(t,hours){
  const {width:w,height:h}=life
  const era=scene.world
  const circuit=era==='mars'||era==='modern'
  const gem=era==='dragon'||era==='frost'||era==='atlantis'||era==='sky'
  const ink=realms[era]?.ink||'#322044'
  const glass=gem?'#6ffbec':era==='sakura'||era==='inferno'?'#ff735b':'#ffbe55'
  for(let i=0;i<hours;i++){
    const phase=t*.66+i*2.2
    const x=Math.round(w*(.05+.044*((i*7)%20))+Math.sin(phase)*1.2)
    const y=Math.round(h*(.089+.046*(i%2)) + Math.cos(phase)*2)
    const light=Math.sin(phase*3)>.3?'#fffce0':'#ffec9a'
    fx.globalAlpha=.79+.14*Math.cos(phase)
    for(let j=-6;j<=6;j++){
      const d=Math.round(Math.sqrt(36-j*j))
      pixel(x-d,y+j,2*d+1,1,glass+(Math.abs(j)>4?'14':'26'))
    }
    if(circuit){
      pixel(x-5,y,11,1,light)
      for(const d of [-1,1]){
        pixel(x+d*4-1,y-2,3,5,'#5468c9')
        pixel(x+d*4-1,y-1,3,1,'#a5c5ff')
      }
      pixel(x-1,y-2,3,5,'#ffffff')
      pixel(x-1,y,3,1,'#f29a33')
      pixel(x,y-5,1,3,light)
    }else if(gem){
      sprite(['...l...','..glg..','.gglgg.','gglllgg','.gglgd.','..dgd..','...g...','...l...'],x-3,y-3,{l:light,g:glass,d:'#2badc0'})
    }else{
      sprite(['.ddddd.','.ggggg.','gglllgg','gglllgg','gglllgg','.ggggg.','.ddddd.','...g...'],x-3,y-4,{l:light,g:glass,d:ink})
    }
    if(i%2)pixel(x+Math.sin(phase)*2,y+6,1,2,light)
  }
  fx.globalAlpha=1
}
