// Palette, architecture and terrain for each world. All measurements are in scene pixels.
function realm(name,sky,ink,light,water,mix=.5,stars=0){
  return {name,sky:sky.split(' ').map(c=>'#'+c),ink,light,water,mix,stars}
}
const realms={
  dragon:realm('Dragon Vale','1e123e 4b286d 8855af c68ce6 78f6dc','#24163d','#a5ffd4','#35195290',.35),
  mars:realm('Mars','0a0c23 20224d 623d72 c06361 ffba7b','#251d35','#89faff','#bb4227bc',.18,.85),
  sky:realm('Sky Castle','124b91 3173b0 64bbe4 b4e6f8 fff3e0','#284269','#fff2ab','#b6e9ff99',.72),
  egypt:realm('Egypt','433458 91505a d67e45 feb451 ffeaae','#48263a','#ffde70','#116776bd',.55),
  inferno:realm('Inferno','110921 380f2e 831a39 da3934 ff9c34','#200e22','#ffb33c','#d82b16af',.12),
  atlantis:realm('Atlantis','041e44 083663 096187 12a9b2 77e6da','#102544','#7affd2','#004067ac',.32),
  sakura:realm('Sakura','432d67 784b91 c872a0 f8adc0 ffe2be','#391f48','#ffcf92','#a1437c7a',.54),
  frost:realm('Frost','0a1738 103968 396394 6bc9cb b8fbec','#11254c','#ffdd96','#3e7fad88',.45,.5),
  grove:realm('Mushroom','112842 234967 33746b 78af76 ffda76','#162c36','#ffe892','#123e4499',.45),
  candy:realm('Candyland','5f3c96 9859b1 d97ebf fba4bf ffe1cf','#592859','#fff5ce','#fb70ad88',.36)
}
const achievements={
  ancient:'Your tribe made first contact!',
  medieval:'Your castle touches the sky!',
  modern:'You reached the Moon!',
  dragon:'The dragons crowned you their guardian!',
  mars:'You made a home among the stars!',
  sky:'Your kingdom floats above the clouds!',
  egypt:'Your pyramids will stand for ages!',
  inferno:'You tamed the fires of the underworld!',
  atlantis:'You restored the lost city!',
  sakura:'Your valley is in full bloom!',
  frost:'You lit up the polar night!',
  grove:'You grew a forest of wonders!',
  candy:'You built the sweetest kingdom!'
}
const clamp=n=>Math.min(1,Math.max(0,n))
// Visual growth is front-loaded. The timer, break penalties and finish still use real milliseconds.
const milestones=[
  [0,0],[3,.03],[10,.085],[30,.16],[60,.225],[180,.31],[600,.4],
  [1500,.49],[3600,.58],[10800,.68],[21600,.77],[43200,.88],[72000,1]
]
function growth(seconds){
  for(let i=1;i<milestones.length;i++){
    const [end,to]=milestones[i]
    if(seconds<=end){
      const [start,from]=milestones[i-1]
      return from+(to-from)*clamp((seconds-start)/(end-start))
    }
  }
  return 1
}
function floorsFor(i,p){
  return 1+(i%3===0?1:0)+Math.floor(p*(3+i*7%5*.55)+(i%5)*.2)
}
function peak({box},x,y,r,height,left,right){
  for(let j=0;j<height;j++){
    const d=Math.ceil(r*(1-j/height))
    box(x-d,y-j,d+1,1,left)
    box(x+1,y-j,d,1,right)
  }
}
function jewel(a,x,y,r,c){
  for(let j=-r;j<=r;j++){
    const d=Math.round((r-Math.abs(j))*.55)
    a.box(x-d,y+j,d+1,1,c)
    a.box(x,y+j,d+1,1,'#ffffff77')
  }
}
function spire(a,x,y,r,size,roof,wall){
  const {box,ink,lit}=a
  const top=y-size
  box(x-r,top,2*r+1,size,ink)
  box(x-r+1,top+1,r,size-1,wall)
  box(x-r-2,top,2*r+5,3,ink)
  peak(a,x,top-1,r+2,r*2+3,ink,roof)
  box(x,top-2*r-7,1,5,ink)
  box(x+1,top-2*r-7,5,2,roof)
  for(let j=top+5;j<y-4;j+=9){
    box(x-2,j,2,4,lit)
    box(x+2,j,1,4,lit)
  }
}
function fortress(a){
  const {w,h,box,shore,progress:p,ink,lit,stage}=a
  const x=Math.round(w*.28),y=shore-8
  const size=Math.floor(h*(.065+p*(w<h ? .225 : .245)))
  const width=Math.round(Math.min(w*.26,29+p*104))
  const towers=1+Math.floor(p*6)
  const wall='#71629a',roof=stage>1?'#572b52':'#ec7064'
  for(let i=-towers;i<=towers;i++){
    const ratio=Math.abs(i)/towers
    const cx=x+Math.round(width*i/towers)
    const tall=Math.round(size*(1-.55*ratio))
    spire(a,cx,y,5+Math.round(4*p),tall,roof,wall)
    if(i%2===0)spire(a,cx+7,y,4,tall-6,'#f49a72','#9d6b90')
  }
  for(let tier=0;tier<1+Math.floor(3*p);tier++){
    const top=y-Math.round(size*(.43-tier*.08)),r=width+tier*5
    box(x-r,top,2*r,y-top,ink)
    box(x-r,top,2*r,2,wall)
    for(let i=x-r;i<x+r;i+=6){
      box(i,top-3,4,4,ink)
      box(i,top+4,2,4,lit)
    }
    for(const k of [-1,1])spire(a,x+k*r,y,6,y-top+12,roof,wall)
  }
  a.disk(x,y-16,8,lit)
  box(x-8,y-16,17,16,lit)
}
function stoneCircle(a){
  const {w,shore,box,progress:p}=a
  const count=1+Math.floor(p*7),x=w*.68
  for(let i=0;i<count;i++){
    const cx=x+(i%2===0?1:-1)*Math.ceil(i/2)*19,top=shore-35-18*p+Math.cos(i*4)*6
    box(cx,top,11,shore-top,'#53303a')
    box(cx,top,4,shore-top,'#90503f')
    if(i)box(cx+(i%2===0?-21:-2),top-4,35,7,'#673540')
    if(p>.45)jewel(a,cx+5,top+10,4,'#53ffdb')
  }
}
function ascent(p){const t=clamp((p-.29)/.65);return t*t*(3-2*t)}
function drawOrbit(a,lift){
  const {ctx,w,h,box,disk}=a
  ctx.save()
  ctx.globalAlpha=clamp(lift*2.5)
  // The horizon moves down past the cabin as the curvature of Earth comes into view.
  for(let x=0;x<w;x++){
    const y=h*(.69+.21*lift+.43*((x-w*.47)/w)**2)
    box(x,y-9,1,h,'#66dfff3b')
    box(x,y-5,1,h,'#96efff')
    box(x,y-2,1,h,'#dfffff')
    box(x,y,1,h,'#358cce')
    for(let j=0;j<h-y;j+=3){
      const d=Math.sin(x/17+j*.07)+Math.cos(x/33-j/8)+Math.sin(x/6+j/6)
      if(d>.5)box(x,y+j,1,3,d>1.7?'#81bea5':'#4c998e')
      if(Math.sin(x*.16+j*.55)+Math.cos(x*.087-j*.18)>1.21)box(x,y+j,1,2,'#dbf6ffb0')
    }
  }
  const r=Math.ceil(Math.min(h*.26,w*.26)*(.15+.85*lift**4)),x=w*.84,y=h*(.12-.06*lift)
  disk(x,y,r+3,'#d4d9ff55')
  disk(x,y,r,'#d5d4ef')
  for(const [u,v,k] of [[-.5,.17,.21],[.4,.58,.14],[.43,-.1,.27],[-.24,.68,.09]]){
    disk(x+u*r,y+v*r,Math.round(r*k),'#a5a4cc')
    disk(x+u*r,y+v*r+2,Math.round(r*k*.84),'#bcbad9')
  }
  ctx.restore()
}
function elevator(a,lift){
  const {w,h,box,progress:p,lit,ink}=a
  const x=Math.round(w*.84),top=Math.round(h*(.81-.73*clamp((p-.05)/.28)))
  const base=Math.round(h*(.82+.65*lift))
  box(x-3,top,7,base-top,ink)
  box(x-2,top,1,base-top,'#b7efff')
  box(x+1,top,1,base-top,'#708cd3')
  for(let y=top;y<Math.min(h,base);y+=12){
    box(x-3,y,7,2,'#37477a')
    box(x-2,y,1,1,lit)
  }
  box(x-8,top-3,17,5,ink)
  box(x-4,top-4,9,2,'#ff9e95')
  if(lift>.12){
    const y=Math.round(h*(.79-(w<h ? .62 : .51)*lift))
    const span=10+Math.round(Math.min(w*.067,31)*lift)
    box(x-span,y,span*2,3,'#b3d6ff')
    for(const k of [-1,1]){
      const sx=x+k*span-10
      box(sx,y-8,20,17,'#1a214a')
      for(let i=0;i<4;i++)box(sx+1+i*5,y-7,3,15,'#5679dd')
    }
    box(x-8,y-7,17,15,'#d2e3ff')
    box(x-7,y-3,15,4,'#465792')
    if(p>.88)box(x-14,y+6,29,2,lit)
  }
}
function cloud(a,x,y,r,c){
  a.disk(x,y,r,c)
  a.disk(x-r,y+3,Math.ceil(r*.63),c)
  a.disk(x+r,y+2,Math.ceil(r*.74),c)
  a.box(x-r,y,r*2,r,c)
}
function island(a,x,y,r){
  const {box,ink}=a
  for(let j=0;j<r*.7;j++){
    const d=Math.round(r-j*1.4)
    box(x-d,y+j,2*d+1,1,j<3?'#94e2ad':ink)
    if(j>3)box(x-d,y+j,d,1,'#565794')
  }
  for(let i=0;i<3;i++)box(x+3*i,y+3,2,Math.round(r*(1.18+i*.2)),'#a6f4ffbd')
}
function toadstool(a,x,y,r,t,c){
  const {disk,box,lit,ink}=a
  box(x-r*.45,y-t,r,t,'#f8c58d')
  box(x+r*.2,y-t,Math.ceil(r*.3),t,'#bd806a')
  for(let j=0;j<r;j++){
    const d=Math.round(Math.sqrt(r*r-j*j))
    box(x-d,y-t-j,2*d+1,1,c)
  }
  for(const k of [-.6,.32])disk(x+k*r,y-t-r*.4,Math.max(1,Math.floor(.21*r)),lit)
  box(x-r,y-t,2*r+1,2,ink)
  box(x-2,y-6,5,6,ink)
  box(x-1,y-6,3,2,lit)
}
function shrine(a,x,y,r,n){
  const {box,ink,lit}=a
  for(let k=0;k<n;k++){
    const d=r-k,top=y-9*k
    box(x-d+4,top-9,d*2-7,10,'#be4146')
    for(let j=-d+6;j<d-4;j+=4)box(x+j,top-7,2,5,lit)
    peak(a,x,top-8,d,6,ink,'#544676')
    for(const side of [-1,1])box(x+side*d,top-11,2,4,ink)
  }
  box(x,y-n*9-13,1,10,ink)
  box(x-1,y-n*9-11,3,2,'#ffc778')
}
function dome(a,x,y,r){
  const {box,disk,lit,ink}=a
  disk(x,y,r,ink)
  disk(x,y,r-2,'#3780a3')
  box(x-4,y-r+3,6,2,lit)
  box(x-r+3,y-r+5,3,3,'#e8ffff')
  for(let i=-1;i<=1;i++)box(x+i*4,y-3,2,3,lit)
  box(x-r,y+1,2*r+1,r+1,ink)
  box(x-r,y,2*r+1,2,'#c4e3ec')
}
function sweet(a,x,y,r,c){
  const {box,disk}=a
  box(x-1,y-3*r,3,3*r,'#fff2db')
  disk(x,y-3*r,r+1,'#ffe3e5')
  disk(x,y-3*r,r,c)
  for(let j=0;j<r*12;j++){
    const t=j/12
    box(x+t*Math.cos(t*1.45),y-3*r+t*Math.sin(t*1.45),2,2,'#fff7ce')
  }
}
function landscape(a){
  const {w,h,box,disk,ink,lit,rand,shore:y,era,progress:p,realm}=a
  const x=Math.round(w*.25),c=Math.round(w*.5),n=1+Math.floor(p*8)
  const dark=realm.sky[1]
  if(era==='frost'||era==='atlantis'){
    for(let j=0;j<w;j++){
      const top=h*(.55+.048*Math.sin(j/24)+.04*Math.sin(j/43))
      if(era==='frost'){
        for(let i=0;i<15;i++)box(j,top-i*3,1,3,'rgba(108,255,196,'+(.032*(15-i))+')')
      }else{
        if(Math.sin(j/12)+Math.cos(j/7)>.9)
          for(let i=0;i<h*.4;i++)box(j-i*.46,top+i-22,1,1,'#aaffff0f')
      }
    }
  }
  if(era==='sky'){
    for(let j=0;j<w;j+=18)cloud(a,j,y-24-rand()*24,12,'#fff9ec')
    for(let j=0;j<3+n;j++){
      const u=Math.round(((j*.38+.17)%1)*w),v=y-55-Math.floor(15*Math.sin(j*2))
      island(a,u,v,11+j%4)
      spire(a,u,v,4,8+j%5+Math.floor(p*15),'#de617e','#c7c4ed')
    }
  }
  for(let k=0;k<2;k++){
    for(let j=0;j<w;j++){
      const top=Math.round(y-(h*(.105-.052*k)+8*Math.sin(j/15+k)+5*Math.cos(j/25)))
      const tone=era==='egypt'?'#ca763d':era==='sky'?'#75b2c7':dark
      box(j,top,1,y-top,k?ink+'aa':tone+'88')
    }
  }
  if(era==='egypt'){
    for(let j=0;j<3+Math.floor(4*p);j++){
      const u=x+(j%2===0?-1:1)*Math.ceil(j/2)*40
      const r=Math.round(37+(w<h?40:26)*p-Math.min(17,j*6))
      peak(a,u,y-14,r,r+13,'#884025','#ea9e47')
      peak(a,u,y-r-20,6,7,'#df954d','#fff3a4')
    }
    // Date palms flank the temple.
    for(const d of [-1,1])a.palm(c+d*39,y-4,35,ink)
  }else if(era==='mars'){
    disk(x,y-69,24,'#b96c97')
    disk(x+3,y-72,21,'#ee9986')
    for(let j=-40;j<41;j++)box(x+j,y-69-j*.29,1,4,'#ffe3b6')
    for(let j=0;j<w;j+=30){
      peak(a,j,y-10,32,34+j%17,'#7c3843','#be5640')
      box(j-6,y-42,13,12,'#7c3843')
    }
    const rx=w*.69,ry=y-10
    box(rx-6,ry-42-25*p,13,43+25*p,'#d4e3ee')
    peak(a,rx,ry-42-25*p,7,15,'#ba2d54','#ff6568')
    disk(rx,ry-32-25*p,4,ink)
    for(const d of [-1,1])peak(a,rx+7*d,ry,6,19,'#b63048','#e74b54')
    for(let j=0;j<n;j++)dome(a,w*.3+25*j,y-18,13)
  }else if(era==='sakura'){
    peak(a,c,y-20,90,54,'#665281','#8d729d')
    peak(a,c,y-59,25,15,'#ffe4f3','#eac6e8')
    for(let d of [-1,1])box(w*.7+d*13,y-48,4,42,'#9d273d')
    box(w*.7-21,y-48,46,5,'#e6453b')
    box(w*.7-23,y-51,50,3,ink)
    box(w*.7-16,y-39,37,3,'#c63237')
  }else if(era==='grove'){
    for(let i=0;i<w;i+=13){
      box(i,y-28,6,26,'#245248')
      disk(i,y-32,12+Math.floor(9*rand()),'#286252')
    }
    for(let i=0;i<n+2;i++){
      toadstool(a,(w*(.25+.36*i))%w,y-13,15+i%5,27+8*(i%3)+20*p,i%2?'#9457bb':'#ca3647')
    }
  }else if(era==='candy'){
    for(let j=0;j<w;j+=19)cloud(a,j,y-19,13,'#ffb3df')
    for(let j=0;j<n+3;j++)sweet(a,(x+j*w*.39)%w,y-8,14+j%4,j%2?'#e45481':'#53cfc3')
    for(let j=-1;j<=1;j++)spire(a,c+j*14,y-10,7,32-12*Math.abs(j)+Math.floor(p*42),'#ff7698','#d26478')
  }else if(era==='inferno'){
    for(let j=0;j<w;j+=18){
      const r=36+Math.floor(rand()*37)
      peak(a,j,y,15,r,'#441028','#8d1b2b')
      peak(a,j,y,5,r-13,'#f34420','#ff971d')
    }
    const top=y-53-40*p
    disk(c,top,24,ink)
    disk(c,top,16,'#fa4414')
    box(c-16,top,33,80,'#ff7422')
    for(const d of [-1,1]){
      const u=c+d*21
      box(u-6,top,13,y-top,ink)
      peak(a,u,top,6,32,ink,'#650f26')
      box(c+d*10-4,top,8,4,ink)
    }
  }else if(era==='dragon'){
    for(let j=0;j<w;j+=22){
      const r=23+Math.floor(rand()*32)
      peak(a,j,y,21,r,'#332358','#6e3a89')
      jewel(a,j,y-r,7,lit)
    }
    for(let j=-1;j<=1;j++)spire(a,x+13*j,y-5,6,64-15*Math.abs(j)+Math.floor(34*p),'#46eab1','#a977d2')
  }else if(era==='atlantis'){
    for(let j=0;j<w;j+=18)box(j,y-20,7,20,'#1a5979')
    for(let j=-3;j<=3;j++){
      const height=54-Math.abs(j)*7+30*p
      box(c+12*j-4,y-height,9,height,ink)
      box(c+12*j-3,y-height,3,height,'#3babb0')
      box(c+12*j-6,y-height,13,4,lit)
    }
    peak(a,c,y-46-30*p,48,19,'#217e92','#49beba')
    for(const d of [-1,0,1])peak(a,c+8*d,y-68-30*p,4,d?12:18,'#d39030','#ffec96')
    box(c-10,y-69-30*p,21,4,'#ffd35a')
  }else if(era==='frost'){
    for(let j=0;j<w;j+=28){
      peak(a,j,y,35,57+j%23,'#69a6ce','#c5eff5')
      peak(a,j,y-39,17,18+j%23,'#d6f8ff','#fff')
    }
    for(let j=-2;j<=2;j++)jewel(a,x+j*11,y-38,46-8*Math.abs(j)+Math.round(p*22),'#3f65bc')
  }
}
function dwelling(a,x,y,f,i){
  const {box,disk,era,ink,lit}=a
  const height=9+f*(era==='egypt'?3:5),top=y-height
  if(era==='grove'){toadstool(a,x,y,11,height,i%2?'#dd546d':'#d6382e');return}
  if(era==='sakura'){shrine(a,x,y,12,f+1);return}
  if(era==='mars'||era==='frost'){
    box(x-10,top,21,height,ink)
    dome(a,x,top,10)
    if(era==='frost')box(x-10,top,21,4,'#edffff')
  }else if(era==='sky'||era==='dragon'){
    spire(a,x,y,8,height,era==='sky'?'#ef717d':'#52d3c3',era==='sky'?'#c7b9e8':'#63488c')
    return
  }else{
    box(x-10,top,21,height,ink)
    if(era==='egypt'){
      box(x-8,top,8,height,'#b46034')
      box(x-11,top-2,23,3,'#e9a755')
      box(x-10,top+1,21,2,'#237d87')
    }else if(era==='candy'){
      box(x-9,top,18,height,'#bf5164')
      for(let j=-8;j<=8;j+=4)disk(x+j,top,j===0?5:3,'#fff1e1')
      disk(x,top-6,3,'#ec2058')
    }else if(era==='inferno'){
      for(const d of [-1,0,1])peak(a,x+7*d,top,4,d?8:15,ink,'#911735')
    }else{
      peak(a,x,top,12,8,'#3692ac','#94f0dc')
      box(x-11,top,23,2,lit)
    }
  }
  for(let j=top+5;j<y-3;j+=7){
    for(let k=-6;k<7;k+=6)box(x+k-1,j,3,4,lit)
  }
  box(x-2,y-7,5,7,ink)
}
function garden(a,x,y,i){
  const {era,box,disk,pine,palm,ink}=a
  const r=9+i%4
  if(era==='sakura'){
    box(x-2,y-24,4,24,ink)
    cloud(a,x,y-24,r,'#bf4d80')
    cloud(a,x-1,y-28,r-1,'#ffadce')
  }else if(era==='egypt')palm(x,y,23+i%14,ink)
  else if(era==='grove')toadstool(a,x,y,r,11,'#984d90')
  else if(era==='sky')cloud(a,x,y-7,10,'#fff3e8')
  else if(era==='candy')sweet(a,x,y,8,'#ec477b')
  else if(era==='frost')pine(x,y,22+i%13,ink)
  else if(era==='mars'){
    box(x,y-18,2,18,ink)
    box(x-8,y-16,17,9,'#243562')
    for(let j=0;j<4;j++)box(x-7+j*4,y-15,3,7,'#4a80bb')
  }else if(era==='atlantis'){
    for(let j=-1;j<=1;j++){
      box(x+5*j,y-18+j*3,3,18-j*3,'#ea5685')
      disk(x+5*j,y-18+j*3,3,'#ff9988')
    }
  }else jewel(a,x,y-9,15,era==='dragon'?'#52d9bf':'#e44921')
}
function foreground(a){
  const {era,box,w,h,ink,shore}=a
  if(era==='sky'){
    for(let i=0;i<w+20;i+=16)cloud(a,i,h-10-6*Math.sin(i/18),14,'#fffbef')
  }else if(era==='inferno'||era==='mars'){
    for(let i=0;i<w;i+=5)box(i,shore+5+i%18,4,1,era==='mars'?'#df6c45':'#ffec58')
  }else if(era==='egypt'){
    for(let x of [4,w-7])a.palm(x,h,Math.round(h*.28),ink)
  }else{
    for(let i=0;i<4;i++)garden(a,i%2?w-6-i*5:4+i*5,h,i+3)
  }
}
// Larger landmarks have their own growth curve beyond the first row of houses.
function landmark(a){
  const {w,h,box,shore:y,ink,lit,era,progress:p}=a
  const wide=Math.min(w/330,1),x=Math.round(w*.22),base=Math.round(y-20-p*14)
  if(era==='sky'){
    const r=Math.round(17+wide*34*p)
    const ground=Math.round(h*(.69-.05*p))
    island(a,x,ground,r)
    box(x-r+3,ground-13,2*r-6,13,'#516991')
    const count=1+Math.floor(wide*p*3)
    for(let j=-count;j<=count;j++){
      const cx=x+(r-5)*j/count
      const size=Math.round(h*(.065+.081*p)*(1-.55*Math.abs(j)/count))
      spire(a,cx,ground,5,size,'#f19a76','#e1def8')
      box(cx-3,ground-size+4,3,Math.max(0,size-4),'#faf4dc')
    }
    for(const d of [-1,1]) cloud(a,x+r*d,ground+4,6,'#fbf4ee')
  }else if(era==='egypt'){
    const sx=Math.round(w*.69),sy=Math.round(y-19-22*p)
    const gold='#ffcf75',orange='#e79342',blue='#1c5168'
    box(sx-30,sy,60,y-sy,'#b55d32')
    box(sx-29,sy-13,40,14,'#c37738')
    box(sx-27,sy-15,36,5,orange)
    box(sx-10,sy-34,17,24,blue)
    for(let j=0;j<5;j++)box(sx-10,sy-32+j*4,10,2,gold)
    box(sx-2,sy-32,15,16,gold)
    box(sx+5,sy-28,7,2,ink)
    box(sx+9,sy-27,2,3,ink)
    box(sx+11,sy-25,5,3,orange)
    box(sx+9,sy-20,5,1,ink)
    box(sx+7,sy-16,5,7,blue)
    box(sx-12,sy-37,25,5,blue)
    box(sx-10,sy-37,22,2,gold)
    box(sx+8,sy-40,4,6,orange)
    for(let j=0;j<3;j++)box(sx+4+j*5,sy-10+j*2,17,4,orange)
    box(sx-31,sy-3,63,4,gold)
    box(sx-34,sy+2,68,4,'#944424')
  }else if(era==='grove'){
    toadstool(a,x,base,Math.round(16+13*p),Math.round(32+30*p),'#e64759')
    for(let j=0;j<p*5;j++)box(x-5,base-14-j*8,6,4,lit)
  }else if(era==='sakura'){
    shrine(a,x,y-9,19,4+Math.floor(p*6))
  }else if(era==='mars'&&p>.1){
    const r=Math.round(10+20*p)
    dome(a,x,base-4,r)
    for(let j=-1;j<=1;j++){
      box(x+8*j-1,base-11,2,6,ink)
      a.disk(x+8*j,base-14,3,'#8ce68f')
    }
  }
}

// Two independent rows on the far bank. Each plot keeps its position as it grows.
function districts(a){
  const {era,w,h,shore,progress:p,box,ink,lit,ctx}=a
  if(!era||p<.045)return
  const wall={
    ancient:'#af6044',medieval:'#956386',modern:'#465caa',dragon:'#734796',
    egypt:'#d39157',inferno:'#9e2445',atlantis:'#198ba4',mars:'#995576',
    sakura:'#b44860',grove:'#45936b',candy:'#d56294',frost:'#4579be'
  }[era]
  const trim=blend(wall,lit,.6)
  for(let row=0;row<2;row++){
    const step=row?23:17,slots=Math.ceil(w/step)
    const base=shore-(row?14:31)
    const shade=blend(ink,wall,row ? .32:.65)
    ctx.save()
    ctx.globalAlpha=row ? .96:.75
    for(let i=0;i<slots;i++){
      const x=Math.round((i+.5)*w/slots)
      const start=.045+row*.06+((i*13+7*row)%23)/23*(row ? .69:.54)
      if(p<start)continue
      const age=clamp((p-start)/(.98-start)),r=row?8:5
      // Keep valleys between neighborhoods so the landmarks stay in view.
      const valley=.74+.26*Math.cos(x/w*Math.PI*6)
      const size=Math.round(9+valley*(Math.min(h*.16,62)*(1-Math.exp(-4*age))*(.45+(i*7%13)/16)+age*17))
      const y=base-size
      box(x-r,y,2*r+1,shore-y,shade)
      box(x-r,y,r-1,size,wall)
      if(era==='sakura'){
        shrine(a,x,base,r+3,Math.max(1,Math.floor(size/10)))
      }else if(era==='grove'){
        toadstool(a,x,base,r+2,size,['#d65151','#9756a6','#ed8b45'][i%3])
      }else if(era==='mars'||era==='atlantis'){
        dome(a,x,y,r)
        box(x-r,y+r,2*r+1,2,trim)
      }else if(era==='candy'){
        cloud(a,x,y,Math.ceil(r*.75),'#fff1e2')
        a.disk(x,y-r,3,i%2?'#f54568':'#ffb441')
      }else if(era==='modern'){
        box(x-r+2,y-4,2*r-3,5,shade)
        box(x,y-10,1,7,ink)
        box(x,y-10,1,1,'#ff817b')
        box(x-r,y,2*r+1,1,lit)
      }else if(era==='egypt'||era==='ancient'){
        for(let k=0;k<3;k++){
          const d=r+2-2*k
          box(x-d,y-k*4,2*d+1,4,wall)
          box(x-d,y-k*4,2*d+1,1,trim)
        }
        box(x-1,y-7,3,6,ink)
      }else{
        peak(a,x,y,r+2,r+6+Math.floor(age*10),shade,era==='medieval'?'#c35a75':trim)
        if(era==='dragon'||era==='frost')jewel(a,x,y-r-6,4+Math.floor(age*5),lit)
        if(era==='inferno')box(x-1,y-3,3,size,lit)
      }
      if(era!=='sakura'&&era!=='grove'){
        for(let dy=7;dy<size;dy+=6)
          for(let dx=-r+2;dx<r-1;dx+=4)
            if((dy+i+dx)%5)box(x+dx,y+dy,2,3,lit)
      }
    }
    ctx.restore()
  }
}

// Later construction reaches the water, leaving a channel open for passing boats.
function waterfront(a){
  const {w,h,box,shore,progress:p,ink,lit,era}=a
  if(p<.14)return
  const y=shore+Math.round((h-shore)*.32)
  const length=Math.round(w*.43*clamp((p-.14)/.73))
  for(const d of [-1,1]){
    const edge=d<0?w:0
    for(let i=0;i<length;i+=13){
      const x=edge+i*d
      box(x-2,y,5,10,ink)
      box(x-1,y,1,9,lit)
      box(x-4,y,9,3,ink)
      box(x-2,y+11,6,1,ink)
      if(i%39===0){
        box(x,y-13,1,14,ink)
        box(x-2,y-14,5,5,ink)
        box(x-1,y-14,3,4,lit)
        if(era==='sakura'&&i%78===0)garden(a,x,y,i)
        if(era==='sakura'||era==='candy')a.disk(x,y-12,3,'#ff7a77')
      }
    }
    const start=d<0?w-length:0
    box(start,y-3,length,5,ink)
    box(start,y-2,length,1,lit)
    if(p>.36){
      const x=edge+d*length
      box(x-6,y-12,13,15,ink)
      peak(a,x,y-12,8,8,ink,lit)
      box(x-3,y-9,7,5,lit)
      if(p>.71)jewel(a,x,y-24,6,lit)
    }
  }
}

function orbitLayout(w,h,lift){
  return {base:Math.round(h*(.95-.15*lift)),span:Math.round(w*(.08+.39*lift))}
}
function orbitalCity(a,lift){
  const {w,h,box,ink,lit,progress:p}=a
  const {base,span}=orbitLayout(w,h,lift)
  const cx=Math.round(w/2),age=clamp((p-.4)/.6)
  // Modular habitats, trusses and solar arrays assembled above the planet.
  for(let i=0;i<=Math.floor((span-9)/19)*2;i++){
    const x=cx+(i%2?1:-1)*Math.ceil(i/2)*19
    const size=Math.round(6+age*(20+(i*17%43)))
    const y=base-size
    box(x-7,y,15,size,ink)
    box(x-6,y,4,size,'#98addf')
    box(x-1,y,7,size,'#4562a2')
    for(let v=y+4;v<base-3;v+=7){
      box(x-7,v,15,4,ink)
      box(x-5,v+1,9,2,lit)
    }
    if(i%3===0){
      dome(a,x,y,9)
      box(x,y-17,1,8,'#ccdafa')
      box(x-1,y-18,3,2,'#ff857e')
    }else{
      box(x-9,y-3,19,5,'#d3efff')
      box(x-8,y-2,17,2,'#665f98')
    }
    if(i===0||Math.ceil(i/2)%2===0){
      box(x-2,base,5,17,ink)
      box(x-15,base+12,31,11,'#a1cdff')
      for(let j=-14;j<14;j+=5)box(x+j,base+13,4,9,'#3950b2')
      box(x-15,base+17,31,1,ink)
    }
  }
  box(cx-span,base-3,2*span,10,ink)
  box(cx-span,base-3,2*span,2,'#e0edff')
  for(let x=cx-span;x<cx+span-3;x+=6)box(x,base+2,3,2,lit)
}
