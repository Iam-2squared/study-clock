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
// All architecture and population use the same completed study intervals.
const BUILD_MS=60_000, HOMES_PER_BUILD=3
function completedStudy(ms){return Math.floor(ms/BUILD_MS)*BUILD_MS}
// Keep the early milestones one build apart, then taper toward the 20-hour finish.
const milestones=[
  [0,0],[60,.05],[120,.085],[180,.115],[360,.175],[540,.225],[1260,.31],
  [3600,.4],[7200,.49],[14400,.58],[21600,.68],[32400,.77],[50400,.88],[72000,1]
]
function constructionPlan(total,debt){
  const checkpoint=completedStudy(total)
  const wealth=checkpoint-debt*Math.min(1,(MAX-checkpoint)/HOUR)
  const credit=completedStudy(Math.max(0,wealth))
  const level=wealth<0?-Math.min(3,Math.ceil(-wealth/45000)):credit/BUILD_MS*HOMES_PER_BUILD
  return {batch:checkpoint/BUILD_MS,level,progress:growth(credit/1000)}
}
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
// After each row fills, the same three crews move on to fittings. Derive
// the last visit to each address from earned work so reloads keep the design.
function renovate(a,id,x,y,index,count,completed,offset=0){
  if(completed<=index||a.stage>=2)return
  const visit=1+Math.floor((completed-index-1)/count)
  const {box,ink,lit,era,progress:p}=a
  const fabric=['#ea6956','#4fb6ad','#eba84e','#a884e0','#e48db0'][(visit+index*2)%5]
  const pattern=(visit+index)%3
  if(era==='modern'||era==='mars'){
    // Edge-lit fins, alternating banks of glass and roof beacons.
    box(x-4,y-7,9,8,ink)
    box(x-3,y-6,7,1,lit)
    for(let j=0;j<3;j++){
      box(x-3+3*j,y-4,1,3,j===pattern?lit:fabric)
    }
    if(p>.48)box(x-2+pattern*2,y-9,1,2,lit)
  }else{
    // Pennants become embroidered, then get their own hanging lights.
    box(x-4,y-9,9,2,ink)
    box(x-3,y-9,7,1,lit)
    box(x-3,y-7,7,7,ink)
    box(x-2,y-7,5,6,fabric)
    box(x-1,y-1,3,2,fabric)
    if(pattern===0){
      box(x-1,y-5,3,1,lit)
      box(x,y-6,1,3,lit)
    }else if(pattern===1){
      box(x-2,y-5,5,2,lit)
    }else{
      box(x-1,y-6,1,4,lit)
      box(x+1,y-6,1,4,lit)
    }
    if(p>.38)box(x-2,y-2,5,1,lit)
    if(p>.64)box(x,y+1,1,2,lit)
  }
  a.activity?.site(id+index,x,y+offset-6,visit)
}
function floorsFor(i,p){
  return 1+(i%3===0&&p>=.045?1:0)+Math.floor(p*(3+i*7%5*.55)+(i%5)*.2)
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
// Wind-cut mountain faces with spurs, shadowed gullies and snow or lava seams.
function crag(a,x,y,r,height,dark,light,rim){
  for(let k=0;k<height;k++){
    const t=k/height
    const d=Math.round(r*t*(.87+.13*Math.sin(k*.23+x))+grain(k>>1,x)*2)
    const center=x+Math.round(Math.sin(k*.15+x)*2+(1-t)*r*Math.sin(x)*.35)
    const v=y-height+k
    const line=center+Math.round(Math.sin(k*.25)*d*.26)
    boxFace(center-d,line,v,dark)
    boxFace(line,center+d,v,light)
    const ridge=center-Math.round(d*.72)
    a.box(ridge,v,Math.ceil(d*.2),1,light)
    if(k<height*.42)a.box(line,v,1+Math.round(grain(x,k)*2),1,rim)
    if(k%3===0)a.box(center+d*.44,v,Math.round(d*.32),1,dark+'66')
  }
  function boxFace(l,r,v,c){a.box(l,v,r-l+1,1,c)}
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
  for(let k=0;k<2;k++){
    for(let j=0;j<w;j++){
      const top=Math.round(y-(h*(.105-.052*k)+8*Math.sin(j/15+k)+5*Math.cos(j/25)))
      const tone=era==='egypt'?'#ca763d':dark
      box(j,top,1,y-top,k?ink+'aa':tone+'88')
    }
  }
  if(era==='egypt'){
    for(let j=0;j<Math.min(7,Math.floor(14*p));j++){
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
      crag(a,j,y,37,31+Math.floor(grain(j,9)*30),'#7c3843','#be5640','#ee8253')
    }
    if(p<.052)return
    const rx=w*.69,ry=y-10
    box(rx-6,ry-42-25*p,13,43+25*p,'#d4e3ee')
    peak(a,rx,ry-42-25*p,7,15,'#ba2d54','#ff6568')
    disk(rx,ry-32-25*p,4,ink)
    for(const d of [-1,1])peak(a,rx+7*d,ry,6,19,'#b63048','#e74b54')
    for(let j=0;j<n;j++)dome(a,w*.3+25*j,y-18,13)
  }else if(era==='sakura'){
    peak(a,c,y-20,90,54,'#665281','#8d729d')
    peak(a,c,y-59,25,15,'#ffe4f3','#eac6e8')
    if(p<.048)return
    for(let d of [-1,1])box(w*.7+d*13,y-48,4,42,'#9d273d')
    box(w*.7-21,y-48,46,5,'#e6453b')
    box(w*.7-23,y-51,50,3,ink)
    box(w*.7-16,y-39,37,3,'#c63237')
  }else if(era==='grove'){
    for(let i=0;i<w;i+=13){
      box(i,y-28,6,26,'#245248')
      disk(i,y-32,12+Math.floor(9*rand()),'#286252')
    }
    for(let i=0;i<Math.floor(p*11);i++){
      toadstool(a,(w*(.25+.36*i))%w,y-13,15+i%5,27+8*(i%3)+20*p,i%2?'#9457bb':'#ca3647')
    }
  }else if(era==='candy'){
    for(let j=0;j<w;j+=19)cloud(a,j,y-19,13,'#ffb3df')
    for(let j=0;j<Math.floor(p*12);j++)sweet(a,(x+j*w*.39)%w,y-8,14+j%4,j%2?'#e45481':'#53cfc3')
    if(p<.081)return
    for(let j=-1;j<=1;j++)spire(a,c+j*14,y-10,7,32-12*Math.abs(j)+Math.floor(p*42),'#ff7698','#d26478')
  }else if(era==='inferno'){
    for(let j=0;j<w;j+=18){
      const r=Math.floor((22+rand()*46)*(.65+p*.49))
      crag(a,j,y,19,r,'#441028','#8d1b2b','#ff971d')
      if(p>.022)for(let i=0;i<r*.54;i++)box(j+3*Math.sin(i*.31+j),y-i,2,1,'#ff6320')
    }
    if(p<.074)return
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
      const r=12+Math.floor(rand()*(22+30*p))
      crag(a,j,y,26,r,'#332358','#6e3a89','#b886de')
      if(j/w<p)jewel(a,j,y-r,7,lit)
    }
    if(p<.072)return
    for(let j=-1;j<=1;j++)spire(a,x+13*j,y-5,6,64-15*Math.abs(j)+Math.floor(34*p),'#46eab1','#a977d2')
  }else if(era==='atlantis'){
    if(p<.041)return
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
      crag(a,j,y,38,33+Math.floor(grain(j,13)*46),'#558ec2','#a0e2eb','#ffffff')
    }
    if(p<.064)return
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
  }else if(era==='dragon'){
    spire(a,x,y,8,height,'#52d3c3','#63488c')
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
const blossom=['#843058','#c34371','#ed709a','#ffb1c0','#ffe5d7']
function garden(a,x,y,i){
  const {era,box,disk,pine,palm,ink}=a
  const r=9+i%4
  if(era==='sakura'){
    box(x-2,y-24,4,24,ink)
    for(let k=-1;k<=1;k++)foliage(a,x+k*6,y-30+Math.abs(k)*5,r-1,blossom,i*3+k)
  }else if(era==='egypt')palm(x,y,23+i%14,ink)
  else if(era==='grove')toadstool(a,x,y,r,11,'#984d90')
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
  if(era==='inferno'||era==='mars'){
    for(let i=0;i<w;i+=5)box(i,shore+5+i%18,4,1,era==='mars'?'#df6c45':'#ffec58')
  }else if(era==='egypt'){
    for(let x of [4,w-7])a.palm(x,h,Math.round(h*.28),ink)
  }else{
    for(let i=0;i<4;i++)garden(a,i%2?w-6-i*5:4+i*5,h,i+3)
  }
}
// Larger landmarks have their own growth curve beyond the first row of houses.
function landmark(a){
  const {w,box,shore:y,ink,lit,era,progress:p}=a
  const x=Math.round(w*.22),base=Math.round(y-20-p*14)
  if(era==='egypt'){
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
      if(era!=='modern'||p<.31)a.activity?.site('bank'+row+'-'+i,x,y,Math.floor(size/8))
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
  const modules=1+Math.floor((span-9)/19)*2
  for(let i=0;i<modules;i++){
    const x=cx+(i%2?1:-1)*Math.ceil(i/2)*19
    const size=Math.round(6+age*(20+(i*17%43)))
    const y=base-size
    a.activity?.site('orbit'+i,x,y,Math.floor(size/8))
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
    if(size>=13)renovate(a,'module',x,y+10,i,modules,a.level)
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

// A repeatable value per tile. Adding a detail in one district never reshuffles another.
function grain(x,y){
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
}
// Paint a broken silhouette with dark undersides and little clusters of sunlit foliage.
function foliage(a,x,y,r,colors,seed){
  const {box}=a
  for(let i=-r;i<=r;i++){
    const top=Math.round(Math.sqrt(r*r-i*i)*.82)
    const ridge=Math.floor(grain(i>>1,seed)*3)
    const shade=i>r*.45?1:0
    box(x+i,y-top-ridge,1,top*2+ridge+Math.floor(grain(seed,i)*3),colors[0])
    box(x+i,y-top-ridge,1,top+ridge+Math.ceil(top*.53),colors[1])
    box(x+i,y-top-ridge,1,top+ridge,colors[3-shade])
    box(x+i,y-top-ridge,1,1+Math.floor(grain(seed+3,i)*2),colors[4-shade])
  }
  for(let i=0;i<r*2;i++){
    const u=Math.round((grain(seed,i)-.5)*r*1.78)
    const v=Math.round((grain(seed+9,i)-.5)*Math.sqrt(r*r-u*u)*1.6)
    const light=v+u*.28<0
    const color=colors[light?i%2+3:i%2+1]
    box(x+u,y+v,2+i%3,1,color)
    if(i%3===0)box(x+u+1,y+v-1,2,1,color)
  }
}
function ivy(a,x,y,size,seed){
  for(let i=0;i<size;i++){
    const dx=Math.round(Math.sin(seed+i*.69))
    a.box(x+dx,y+i,1,2,'#215755')
    if(i%2===0)a.box(x+dx+(i%4?1:-1),y+i,2,1,i%6?'#5dab43':'#9ec952')
    if(i%9===3)a.box(x+dx-1,y+i,1,1,'#ffae94')
  }
}
function awning(a,x,y,tint){
  const {box,ink}=a
  box(x-6,y+2,13,3,ink)
  for(let i=-2;i<=2;i++){
    box(x+i*2-1,y,2,4,i%2?'#fff1bc':tint)
    box(x+i*2-1,y+4,2,1,i%2?'#db9867':ink)
  }
  box(x-7,y+2,2,2,tint)
  box(x+5,y+2,2,2,tint)
  box(x-5,y+5,1,5,ink)
  box(x+4,y+5,1,5,ink)
  box(x-5,y+9,10,2,'#853b38')
  for(let i=-2;i<=1;i++)box(x+2*i,y+7+i%2,2,2,i%2?'#ffbe4d':'#ff7058')
}

// Sky Castle has no shoreline. A ring of hanging gardens grows around a living tree.
function skyLayout(w,h,p){
  const base=Math.round(h*.798)
  const r=Math.round(Math.min(w*.37,h*.43)*(.185+.815*p**.57))
  return {base,r}
}
function skyKingdom(a,night,level){
  const {w,h,box,disk,ink,lit,rand,progress:p,stage}=a
  const {base,r}=skyLayout(w,h,p)
  const x=Math.round(w/2),deep='#163c57',gold='#f2ba65'
  const tone=(color,dark)=>blend(color,dark,night*.78)
  const white=tone('#fff8df','#abb1df'),stone=tone('#e9ce92','#6169a1')
  const shade=tone('#898c83','#333968'),roof=tone('#239c9e','#266384')
  const leaves=['#133f49','#14645b','#21875b','#71b938','#dfed76']
  const lowCloud=tone('#77adce','#464a89')
  const cloudBank=(y,size,c)=>{
    for(let j=-8;j<w+size;j+=size){
      const v=y+Math.round((rand()-.5)*size*1.6)
      const d=Math.floor(size*(.65+rand()*.64))
      cloud(a,j,v,d,c)
      box(j-size,v,2*size,Math.max(0,h-v),c)
      for(let i=0;i<6;i++){
        const u=j+Math.round(grain(i,j)*size),t=v+Math.round((grain(j,i)-.5)*size)
        disk(u,t,Math.floor(d*.42),c)
        box(u,t+3,7+i*2,1,'#ffffff66')
        box(u-5,t+6,9+i,2,lowCloud+'4d')
      }
    }
  }
  cloudBank(base+8,19,tone('#b9e8f4','#6177ad'))
  cloudBank(base+22,14,tone('#fff5db','#819bc5'))
  cloudBank(base+38,19,tone('#86cde5','#4c649e'))

  function bough(u,v,size){
    foliage(a,u,v,size,leaves,size*157+u-x)
  }
  function turret(u,v,size,d){
    const top=v-size
    box(u-d-1,top,2*d+3,size,ink)
    box(u-d,top,2*d+1,size-1,stone)
    box(u+1,top,d,size-1,shade)
    disk(u,top,d+1,ink)
    disk(u,top,d,roof)
    box(u-2,top-d+1,2,d,'#84e2bb')
    box(u-d-2,top,2*d+5,3,ink)
    box(u-d-1,top,2*d+2,1,white)
    box(u,top-d-6,1,5,ink)
    box(u,top-d-7,2,3,gold)
    if(d>3){
      box(u+1,top-d-6,4,3,'#ee7350')
      box(u+5,top-d-5,3,2,'#b3423f')
      box(u+5,top-d-3,2,1,'#ffb756')
    }
    box(u-d,top+3,1,size-4,white)
    box(u+1,top-d+2,d-1,1,'#1d6682')
    for(let j=top+3;j<v-2;j+=4){
      box(u+1,j,2,1,'#a6654a')
      box(u-d+1,j+1,1,1,shade)
    }
    for(let j=top+5;j<v-3;j+=7){
      box(u-2,j,4,5,ink)
      box(u-1,j+1,2,3,lit)
      box(u-2,j+4,5,1,white)
    }
    if(p>.41&&size>11)ivy(a,u+d-1,top+2,Math.floor(size*p*.76),size)
  }
  function arcade(cx,y,width,height){
    for(let j=-width;j<=width;j++){
      const k=Math.round(4*(j/width)**2)
      box(cx+j,y-k+1,1,height,ink)
      box(cx+j,y-k+2,1,height-3,j>width*.46?shade:stone)
      box(cx+j,y-k,1,2,white)
      box(cx+j,y-k-2,1,2,leaves[2])
      if(j%6===0)box(cx+j,y-k-4,4,2,leaves[3])
      if(j%7===0)box(cx+j,y-k+height-3,4,1,shade)
    }
    for(let j=0;j<width-4;j+=10){
      for(const side of j?[-1,1]:[1]){
        const u=cx+side*j,v=y-Math.round(4*(j/width)**2)
        disk(u,v+6,3,shade)
        box(u-3,v+6,7,height-7,shade)
        box(u-2,v+5,5,height-6,deep)
        const age=grain(side*j,y-base)
        box(u-1,v+6,2,height-8,age<p?lit:roof)
        box(u-3,v+9,7,1,white)
        box(u-1,v+3,3,1,ink)
        if(age<p*.88)ivy(a,u+4,v-2,5+Math.floor(age*7),j)
        if(age+.13<p&&j>10&&j%20===0)awning(a,u,v-1,side<0?'#d6563a':'#218c92')
        if(age+.24<p){
          box(u-4,v-4,1,6,deep)
          box(u-5,v-5,3,3,gold)
          box(u-4,v-5,1,2,white)
        }
      }
    }
  }
  // A staggered archipelago develops at several distances, clear of the clock.
  const pairs=Math.max(2,Math.floor(w/98))
  const lastIsland={}
  for(let i=0;i<pairs*2;i++){
    const side=i%2?1:-1,k=Math.floor(i/2)
    const start=.061+(i/(pairs*2))*.87
    if(p<start)continue
    const age=clamp((p-start)/.48),d=Math.round(8+age*(7+i%4))
    const u=Math.round(x+side*(.435-.26*k/pairs)*w)
    const v=Math.round(h*(.54+((k*5+i%2*3)%7)*.031))
    if(age>.34&&lastIsland[side]){
      const [px,py]=lastIsland[side]
      const length=Math.abs(u-px)
      for(let j=0;j<length;j++){
        const bx=px-side*j,by=py+(v-py)*j/length+Math.sin(j/length*Math.PI)*9
        box(bx,by,1,3,ink)
        box(bx,by-4,1,1,gold)
        if(j%5===0)box(bx,by-4,1,5,ink)
      }
    }
    lastIsland[side]=[u,v]
    for(let j=0;j<d;j++){
      const width=Math.round((d-j)*(.74+.32*grain(i,j>>2)))
      box(u-width,v+j,2*width+1,1,ink)
      box(u-width,v+j,width,1,shade)
      box(u-width,v+j,2,1,stone)
      box(u+Math.floor(grain(i,j)*width),v+j,2,1,deep)
    }
    box(u-d,v-2,d*2,3,leaves[2])
    if(age>.23)turret(u,v-2,Math.floor(9+age*16),3)
    if(age>.49&&i%2===0)a.activity?.mills.push([u+3,v-12,d-3])
    a.activity?.site('island'+i,u,v-5,Math.floor(age*5))
    if(age>.67)turret(u+side*9,v,12,3)
    bough(u-4*side,v-4,4)
    if(age>.4)box(u-5,v,2,d*2,'#c6ffffaa')
    for(let n=-d;n<d;n+=3){
      box(u+n,v-2,3,1,leaves[4])
      if(n%2===0)ivy(a,u+n,v-1,Math.round(d*grain(i,n)),i+n)
    }
    if(age>.82&&i%2)awning(a,u+4,v-11,'#d56144')
  }
  if(p<.042){
    for(let j=0;j<r*.7;j++){
      const d=Math.floor(r-j*1.35-grain(j,3)*3)
      box(x-d,base+j,d*2+1,1,ink)
      box(x-d,base+j,d,1,shade)
      box(x-d+1,base+j,2,1,stone)
    }
    box(x-r,base-2,2*r,3,leaves[2])
    box(x-r,base-3,2*r,1,leaves[4])
    box(x-1,base-13,3,11,'#613b37')
    bough(x,base-15,7)
    if(level>0){
      turret(x+10,base-3,8,3)
      a.activity?.site('first',x+10,base-13,1)
    }
    ivy(a,x-7,base,7,4)
    return
  }
  // Hanging rock, exposed roots and a luminous heart.
  const depth=Math.round(Math.min(r*.54,h*.144))
  for(let j=0;j<depth;j++){
    const d=Math.floor(r*Math.sqrt(1-j/depth)*(1-.35*j/depth))
    box(x-d,base+j,2*d+1,1,deep)
    box(x-d,base+j,Math.round(d*.64),1,ink)
    for(let i=-d;i<d-2;i+=4){
      const n=grain((i+d)>>2,j>>2)
      if(n<.2)box(x+i,base+j,4,1,'#0f283d')
      if(n>.8)box(x+i,base+j,3,1,'#406773')
      if((i+j)%7===0)box(x+i,base+j,2,1,'#5c8584')
    }
  }
  for(let i=-6;i<=6;i++){
    for(let j=0;j<depth*(1.14-.11*Math.abs(i));j++){
      const u=x+Math.round(r*i*.14*(1-j/depth*.58)+3*Math.sin(j*.17+i))
      box(u,base+j,3,2,i%2?'#89583a':'#563943')
      box(u,base+j,1,2,'#ca9053')
    }
  }
  for(let i=0;i<Math.floor(p*15);i++){
    const side=i%2?1:-1
    const u=x+side*Math.round(r*(.14+Math.floor(i/2)*.107))
    const v=base+Math.round(depth*(.8-i*.029))
    const length=Math.round(depth*(.11+.31*grain(i,41)))
    for(let j=-5;j<length;j++){
      const d=Math.round(1+3*(length-j)/(length+5))
      box(u-d,v+j,d*2+1,1,ink)
      box(u-d,v+j,1,1,shade)
      if(j%6===0)box(u-d-1,v+j,d*2+3,1,'#ad8558')
      if(j%6===2&&p>.53)box(u-1,v+j,1,2,lit)
    }
    box(u-1,v+length,3,1,gold)
    jewel(a,u,v+length+3,2,'#94faff')
  }
  const core=base+Math.round(depth*.64)
  if(p>.21){
    disk(x,core,12,deep)
    disk(x,core,11,'#986243')
    for(let k=0;k<16;k++){
      const theta=k*Math.PI/8
      box(x+10*Math.cos(theta)-1,core+10*Math.sin(theta)-1,2,2,k%2?gold:lit)
    }
  }
  disk(x,core,9,ink)
  disk(x,core,7,'#197f9b')
  jewel(a,x,core,6,'#5ffff1')
  // Grow the crown and winding trunk independently from the masonry.
  const height=Math.round(Math.min(h*.265,144)*(.29+.71*p**.56))
  const crown=base-height+Math.round(height*.22)
  const spread=Math.round(Math.min(r*.54,height*.79))
  for(let i=-4;i<=4;i++){
    const length=base-crown
    for(let j=0;j<length;j++){
      const u=x+Math.round(i*(.8+spread*.19*(j/length)**4)+Math.sin(j*.16+i)*3)
      box(u-3,base-j,6,2,'#573a37')
      box(u-2,base-j,2,1,'#ae693b')
    }
  }
  for(let j=0;j<base-crown;j++){
    const u=x+Math.round(3*Math.sin(j*.16))
    box(u-4,base-j,3,1,'#96523d')
    box(u-3,base-j,1,1,'#da8951')
    if(j%11<5)box(u+4,base-j,2,1,leaves[1])
  }
  for(let i=-4;i<=4;i++){
    const u=x+Math.round(spread*i/4),v=crown+Math.floor(height*.12)
    ivy(a,u,v,Math.floor(height*(.05+.15*grain(i,35))),i)
  }
  for(let row=0;row<3;row++){
    const d=spread*(1-row*.24)
    const size=Math.max(4,Math.round(height*.107))
    for(let i=-6;i<=6;i++){
      const u=x+Math.round(d*i/6)
      const v=crown+Math.round(height*(.11-row*.1+.078*(i/6)**2)+height*.052*Math.sin(i*17+row))
      bough(u,v,size+Math.abs((i*5+row)%4))
    }
  }
  for(let i=0;i<Math.floor(p*70);i++){
    const u=x+Math.sin(i*2.31)*spread*.93,v=crown+Math.sin(i*7.3)*height*.13
    box(u,v,2,2,i%2?'#ffe393':'#ff9972')
  }
  const tiers=1+Math.floor(3.99*p**.74)
  for(let i=tiers-1;i>=0;i--){
    const width=Math.round(r*(1-i*.18))
    const y=base-10-10*i
    const count=Math.min(Math.max(0,1+level),Math.floor(width/14))
    for(let j=0;j<count;j++){
      const side=j%2?1:-1
      const u=x+side*Math.round(width*(.82-.56*Math.floor(j/2)/Math.ceil(count/2)))
      if(stage>=2&&j%3===1)continue
      turret(u,y,Math.round(7+(j*9%13)+p*11),3+j%3)
    }
    arcade(x,y,width,12)
    a.activity?.site('terrace'+i,x,y,Math.floor(width/6))
  }
  for(let i=-r+4;i<r;i+=8){
    if(Math.abs(i)<9)continue
    bough(x+i,base-1,3+Math.abs(i%3))
    if(i%3===0)ivy(a,x+i,base,6+Math.abs(i%7),i)
    if(p>.39)ivy(a,x+i+3,base,Math.floor(4+p*grain(33,i)*12),i)
  }
  if(r>=39){
    for(let i=0;i<6;i++){
      const u=x+(i%2?1:-1)*Math.round(r*(.27+.23*Math.floor(i/2)))
      renovate(a,'arch',u,base-4,i,6,level-6)
    }
  }
  disk(x,base-5,6,ink)
  box(x-6,base-5,13,6,ink)
  disk(x,base-5,4,lit)
  box(x-4,base-5,9,5,lit)
  if(p>.17){
    for(const side of [-1,1]){
      box(x+side*6,base-10,2,10,stone)
      box(x+side*6-1,base-11,4,2,white)
      box(x+side*6,base-14,2,3,gold)
    }
    box(x-3,base-6,7,6,'#824442')
    box(x,base-6,1,6,deep)
    box(x-2,base-3,1,1,gold)
    box(x+2,base-3,1,1,gold)
    for(let k=0;k<4;k++)box(x-5-k,base+k,11+k*2,1,k%2?shade:stone)
  }
  if(stage===3)for(let i=-2;i<=2;i++)peak(a,x+i*11,base,5,13,'#ff6027','#ffcf5d')
  cloudBank(h+5,11,tone('#fff9e9','#acbfe8'))
}

// A world-specific monument rises above the new districts, to one side of the timer.
function monument(a){
  const {w,h,era,shore,progress:p,box,disk,ink,lit}=a
  if(p<.085||era==='modern')return
  const east=['medieval','dragon','grove','sakura','frost','egypt'].includes(era)
  const narrow=w<h*1.58
  const margin=narrow ? .19:.145
  const x=Math.round(w*(east?1-margin:margin))
  const r=Math.round(Math.min(w*.105,h*(narrow ? .079:.099))*(.34+.66*p))
  const clearance=era==='medieval'?2.7:['ancient','dragon','frost'].includes(era)?2:1.5
  const rise=Math.min(h*.38,shore-h*.435-r*clearance)
  const y=shore-Math.round((narrow?rise:h*.4)*(.26+.74*p**.77))
  const gold='#ffc655',ivory='#fff5c6'
  function column(u,top,d,stone,trim){
    box(u-d-1,top,2*d+3,shore-top,ink)
    box(u-d,top,d+2,shore-top,stone)
    box(u-d+1,top,2,shore-top,trim)
    for(let j=top;j<shore;j+=12){
      box(u-d-2,j,2*d+5,3,ink)
      box(u-d-1,j,2*d+3,1,trim)
      box(u,j+4,2,5,lit)
      for(let k=-d+4;k<d-2;k+=7){
        box(u+k-2,j+3,5,8,ink)
        box(u+k-1,j+4,3,6,grain(k,j-top)>.38?lit:stone)
        box(u+k-2,j+7,5,1,ink)
        box(u+k-2,j+10,5,1,trim)
      }
    }
  }
  function rays(cx,cy,count,inner,outer,color){
    for(let i=0;i<count;i++){
      const angle=2*Math.PI*i/count
      for(let j=inner;j<outer;j++){
        box(cx+Math.cos(angle)*j,cy+Math.sin(angle)*j,2,2,color)
      }
    }
  }
  if(era==='ancient'){
    // Terraced observatory crowned by a sun gate.
    for(let j=0;j<shore-y;j+=9){
      const d=Math.floor(r*.58+j*.43)
      box(x-d,y+j,2*d,9,ink)
      box(x-d,y+j,d,8,'#ac5141')
      box(x-d-2,y+j,2*d+4,2,'#ee9853')
      for(let k=7;k<d-3;k+=6){
        for(const side of [-1,1]){
          box(x+side*k,y+j+3,3,4,ink)
          box(x+side*k+1,y+j+4,1,2,gold)
        }
      }
      box(x-4,y+j,8,9,'#7e4042')
      for(let k=0;k<3;k++)box(x-4,y+j+k*3,8,1,'#ffb558')
    }
    disk(x,y-r+4,r,ink)
    disk(x,y-r+4,r-3,'#c26845')
    rays(x,y-r+4,12,r*.57,r-2,gold)
    disk(x,y-r+4,Math.round(r*.57),ink)
    jewel(a,x,y-r+4,Math.round(r*.46),'#4dffce')
  }else if(era==='medieval'){
    column(x,y-r,r,'#87537b','#d27a77')
    for(let i=-1;i<=1;i++){
      spire(a,x+i*r,y+r,Math.round(r*.23),Math.round(r*(2.86-.54*Math.abs(i))),'#ff8459','#a46a84')
    }
    disk(x,y,r,ink)
    disk(x,y,r-2,gold)
    disk(x,y,r-4,'#44366c')
    for(let j=0;j<60;j++){
      const angle=j*Math.PI/30
      box(x+(r-3)*Math.cos(angle),y+(r-3)*Math.sin(angle),1,1,ivory)
    }
    rays(x,y,12,r*.61,r-4,ivory)
    // The dial follows the same 20-minute day as the sun and moon.
    for(const speed of [2,24]){
      const angle=a.second*Math.PI*speed/600-Math.PI/2
      for(let j=0;j<r*(speed===2 ? .47:.72);j++)
        box(x+j*Math.cos(angle),y+j*Math.sin(angle),2,2,speed===2?ivory:gold)
    }
    disk(x,y,3,'#ef7763')
    for(const d of [-1,1])spire(a,x+d*r,y+2*r,5,r,'#e6637b','#775276')
  }else if(era==='dragon'){
    const v=y+Math.round(r*1.25)
    for(let j=-2;j<=2;j++){
      const u=x+Math.round(j*r*.58)
      spire(a,u,shore-9,5,shore-v+Math.abs(j)*8,'#69ebd3','#8353a9')
      jewel(a,u,v-19-Math.abs(j)*8,Math.max(4,r-10*Math.abs(j)),'#55efdd')
    }
    disk(x,y-r,r+4,'#98fffa26')
    jewel(a,x,y-r,r,'#24edc4')
    jewel(a,x-1,y-r,Math.floor(r*.58),'#b2ffff')
    rays(x,y-r,8,r+2,r+6,ivory)
  }else if(era==='mars'){
    const d=Math.floor(1.36*r)
    column(x,y,d,'#ba746b','#ebae98')
    disk(x,y,d,ink)
    disk(x,y,d-2,'#3682a2')
    disk(x,y,d-5,'#64c7c2')
    for(let j=-3;j<=3;j++){
      const u=x+Math.round(d*j*.25),height=Math.round(d*(.55-.12*Math.abs(j)))
      box(u-1,y-height,3,height,'#70413f')
      disk(u,y-height,Math.round(d*.23),j%2?'#1b9662':'#7fc946')
      disk(u-2,y-height-2,Math.round(d*.11),'#d3f68d')
    }
    for(let i=0;i<d;i++){
      const width=Math.round(Math.sqrt(d*d-i*i))
      box(x-width,y+i,2*width+1,1,i%6?'#1e4857':'#50ae86')
      if(i%6===2)for(let j=3-width;j<width;j+=6)box(x+j,y+i,3,2,lit)
    }
    box(x-d-2,y,2*d+5,6,ink)
    box(x-d-1,y,2*d+3,2,'#f2e6c1')
    box(x-d*.45,y-d*.74,d*.51,2,'#ebffff')
    for(const side of [-1,1]){
      column(x+side*(d+7),y-4,3,'#b34341',ivory)
      peak(a,x+side*(d+7),y-4,4,11,'#f34c33','#ffc264')
    }
  }else if(era==='egypt'){
    const u=Math.round(w*.23)
    const size=shore-y
    peak(a,u,shore,Math.round(size*.76),size,'#ad5136','#f8b540')
    peak(a,u,y+14,11,15,'#fbd34d',ivory)
    for(let j=17;j<size;j+=5){
      const span=Math.floor(j*.73)
      box(u-span,y+j,2*span,1,'#853e3477')
      for(let k=-span+3+j%3;k<span-4;k+=9){
        box(u+k,y+j-4,1,4,'#853e3444')
        if(grain(k,j)>.61)box(u+k,y+j-4,7,1,'#ffe69188')
      }
    }
    for(const d of [-1,1]){
      const cx=x+d*r
      column(cx,y,6,'#d57d3d',gold)
      peak(a,cx,y,8,18,gold,ivory)
    }
    box(x-r,y+8,2*r,7,'#166886')
    disk(x,y,r-2,'#b56235')
    disk(x,y,r-4,gold)
    for(let j=0;j<r*.5;j++){
      const span=Math.round((r-4)*(1-(j/(r*.5))**2))
      box(x-span,y-j,2*span,2*j+1,'#143d57')
    }
    disk(x,y,Math.floor(r*.35),'#47e2dc')
    disk(x,y,Math.floor(r*.18),ink)
  }else if(era==='inferno'){
    for(let j=-1;j<=1;j+=2){
      column(x+j*r,y,7,'#9e1530','#fc5b28')
      for(let k=0;k<r*1.6;k++){
        const u=x+j*(r+Math.sin(k/r*2)*7)
        box(u-6+k*.1,y-k,Math.max(1,14-k*.27),1,ink)
        box(u-3*j,y-k,2,2,'#f44524')
      }
    }
    disk(x,y,r,ink)
    disk(x,y,r-3,'#ee311d')
    disk(x,y,r-6,'#ff8a10')
    for(let j=-r;j<=r;j++){
      const d=Math.max(0,Math.round((r-4-Math.abs(j))*.42))
      box(x+j,y-(j/r)**2*7-d,1,2*d,ivory)
    }
    jewel(a,x,y,Math.floor(r*.52),ink)
  }else if(era==='atlantis'){
    const d=Math.floor(r*.68)
    for(const j of [-1,1,0]){
      const u=x+d*j,top=y+Math.abs(j)*13
      column(u,top,5,'#30adbf','#9bffe8')
      peak(a,u,top,7,19,'#df8230',gold)
      if(j===0)jewel(a,u,top-18,7,ivory)
    }
    box(x-d-6,y+18,2*d+12,7,gold)
    for(let j=0;j<2*r;j++){
      const dx=Math.floor(r*Math.sin(j/r*Math.PI))
      box(x+dx,y+j,2,2,'#9affed')
      box(x-dx,y+j,2,2,'#9affed')
    }
  }else if(era==='sakura'||era==='grove'){
    const cherry=era==='sakura'
    for(let i=-3;i<=3;i++){
      const v=y+Math.round(4*Math.abs(i)+6*Math.cos(i*3))
      const u=x+Math.round(i*r*.42)
      for(let j=0;j<shore-v;j++){
        const dx=u+(x-u)*Math.min(1,j/(r*1.53))+Math.sin(j*.12)*3
        box(dx-3,v+j,7,1,ink)
        box(dx-2,v+j,2,1,'#aa5159')
      }
      if(cherry){
        const d=Math.round(r*.48)
        for(let j=-2;j<=2;j++){
          const depth=Math.abs(j)*Math.floor(r*.17)
          foliage(a,u+j*4,v-8+depth,d,blossom,i*47+j)
        }
        for(let j=0;j<6;j++)box(u+j*3-8,v+Math.floor(grain(i,j)*d)+2,2,1,'#ffd0c7')
        box(u,v+d,1,12,ink)
        disk(u,v+d+12,4,'#f04d44')
        box(u-1,v+d+9,2,6,ivory)
      }else{
        toadstool(a,u,v+12,Math.floor(r*.54),19,i%2?'#ff6941':'#c34392')
        for(let j=0;j<3;j++)box(u-4+j*4,v,2,4,lit)
      }
    }
  }else if(era==='frost'){
    for(let j=-3;j<=3;j++){
      const cx=x+Math.round(j*r*.4),top=y+Math.abs(j)*Math.floor(r*.6)
      column(cx,top,5,'#42ace1','#87f9ff')
      peak(a,cx,top,7,Math.round(r*.86),'#55c4fd','#dfffff')
      jewel(a,cx,top+4,6,lit)
    }
    rays(x,y-r,6,0,r*.7,'#deffff')
    jewel(a,x,y-r,5,'#83f4ff')
  }else if(era==='candy'){
    column(x,y,Math.round(r*.4),'#ec5d79',ivory)
    for(let j=0;j<shore-y;j+=8)box(x-r*.4,y+j,Math.floor(.8*r),3,'#fff1d5')
    disk(x,y,r+2,ivory)
    disk(x,y,r,'#fc4383')
    for(let j=0;j<r;j++){
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4+j*.061
        box(x+j*Math.cos(angle)-1,y+j*Math.sin(angle)-1,2+Math.floor(j*.15),2+Math.floor(j*.15),ivory)
      }
    }
    disk(x,y,5,'#ffda5a')
  }
}

// Beyond the harbor, the skyline spreads up the edges and finally across the sky.
// The center recedes into haze so the clock stays legible even in a full metropolis.
function highCity(a){
  const {w,h,box,disk,ctx,era,progress:p,ink,lit}=a
  if(p<.31)return
  const phase=clamp((p-.31)/.69)
  const space=era==='modern',sky=era==='sky'
  const suspended=sky||space
  const natural=era==='grove'||era==='sakura'
  const paint={
    ancient:['#99574a','#fdb25b'],medieval:['#79618f','#eb735f'],modern:['#3455a6','#84f7ff'],
    dragon:['#7851a6','#62eecf'],sky:['#7099ae','#58d7b0'],inferno:['#7a183c','#ff552e'],
    egypt:['#ae624a','#ffd559'],atlantis:['#24749e','#5ad8cc'],mars:['#a7565e','#ffc49b'],
    sakura:['#934467','#f77c9c'],grove:['#237269','#ed744b'],frost:['#4879aa','#bbffff'],
    candy:['#b95d9c','#ffe5d5']
  }[era]
  const [stone,trim]=paint
  const shadow=blend(ink,stone,.4),edge=blend(stone,lit,.45)
  const glint=blend(trim,'#fff8d3',.49)
  const windowLight=blend(edge,lit,.52+.48*a.night)
  // The glass, masonry and woodwork have separate patterns at each distance.
  function block(x,top,base,r,seed,far){
    const size=base-top
    if(size<1)return
    box(x-r,top,2*r+1,size,ink)
    box(x-r+1,top+1,2*r-1,size,shadow)
    box(x-r+1,top+1,r,size,stone)
    box(x-r+1,top+1,1,size,edge)
    box(x+r-2,top,1,size,stone)
    const unit=far?6:9+seed%4
    for(let j=top+3;j<base-4;j+=unit){
      const floor=Math.floor((j-top)/unit)
      if(floor%3===0){
        box(x-r-2,j-2,2*r+5,3,ink)
        box(x-r-1,j-2,2*r+3,1,edge)
        if(!far&&era==='sakura')peak(a,x,j-1,r+5,5,ink,trim)
        if(!far&&floor>0){
          const overhang=3+(seed+floor)%5
          box(x-r-overhang,j-3,2*(r+overhang)+1,3,shadow)
          box(x-r-overhang,j-3,2*(r+overhang)+1,1,edge)
          if(sky||natural){
            for(let dx=-r;dx<r;dx+=6){
              const v=grain(dx+seed,floor)
              if(v>.42)ivy(a,x+dx,j-2,4+Math.round(v*8),dx)
              box(x+dx,j-4,5,2,'#62ab6d')
            }
          }else if(era==='mars'||space){
            box(x-r-overhang+2,j-2,2*(r+overhang)-3,1,lit)
          }else{
            for(let dx=-r;dx<=r;dx+=6){
              box(x+dx,j-6,2,4,ink)
              box(x+dx,j-6,2,1,lit)
            }
          }
        }
      }
      for(let dx=3-r;dx<r-2;dx+=far?4:5){
        const n=grain(dx+seed,floor)
        box(x+dx-1,j+1,far?3:4,far?4:6,ink)
        const on=n<.21+.41*phase+.3*a.night
        box(x+dx,j+1,far?1:2,far?3:4,on?(n<.19?glint:windowLight):stone)
        if(!far&&on&&a.night>.35)box(x+dx-2,j,6,7,lit+'24')
        if(!far){
          box(x+dx,j+3,2,1,shadow)
          if(n>.58)box(x+dx-1,j+6,4,1,edge)
        }
      }
      if(!far&&floor%3===1&&seed%2)box(x+r-3,j,2,unit,trim)
      if(!far&&grain(seed,floor)<.24&&!space)ivy(a,x-r,j,9+seed%7,seed)
    }
    if(far){
      if(seed%3===0)peak(a,x,top,r+1,11,shadow,stone)
      if(seed%3===1)box(x-r+2,top-6,2*r-3,7,shadow)
      return
    }
    if(seed%3===0&&r>=10){
      for(const side of [-1,1]){
        const u=x+side*(r-1)
        box(u-2,top,5,size,ink)
        box(u-1,top,2,size,edge)
        for(let j=top+8;j<base;j+=15)box(u-3,j,7,2,trim)
        peak(a,u,top,4,11,ink,trim)
      }
    }
    for(let k=-r;k<r;k+=4)box(x+k,top-3,2,3,ink)
    box(x-r-1,top-1,2*r+3,2,trim)
    if(sky&&seed%2===0){
      for(let j=-1;j<=1;j++){
        const u=x+j*Math.floor(.68*r),d=j===0?r:Math.ceil(.38*r)
        const v=top-6-(j===0?10:0)
        disk(u,v,d+1,ink)
        disk(u,v,d,trim)
        for(let k=0;k<d;k++){
          const width=Math.round(Math.sqrt(d*d-k*k))
          box(u-width,v-k,Math.floor(width*.56)+1,1,stone)
          box(u+width*.34,v-k,1,1,glint)
        }
        box(u-d,v,2*d+1,top-v,stone)
        box(u-d,v,2*d+1,2,lit)
        box(u,v-d-8,1,9,lit)
        jewel(a,u,v-d-8,3,glint)
      }
    }else if(era==='sakura'){
      shrine(a,x,top-1,r+3,2+seed%3)
    }else if(era==='grove'){
      toadstool(a,x,top,r+4,11,seed%2?trim:'#aa4e9f')
    }else if(era==='ancient'||era==='egypt'){
      for(let j=0;j<4;j++){
        const d=r-2*j
        box(x-d,top-j*4-5,d*2,5,shadow)
        box(x-d,top-j*4-5,d*2,1,trim)
        box(x-d+1,top-j*4-4,d-1,3,stone)
      }
      jewel(a,x,top-20,6,lit)
    }else if(space&&seed%2===0){
      for(let j=0;j<4;j++){
        box(x-r+j*2,top-j*4-6,r*2-j*4,6,stone)
        box(x-r+j*2,top-j*4-5,r*2-j*4,2,lit)
      }
      box(x,top-36,1,18,trim)
      box(x-1,top-37,3,2,'#ff6d83')
    }else if(era==='atlantis'||era==='mars'||space){
      dome(a,x,top-2,r)
      for(let k=-r+3;k<r;k+=5)box(x+k,top-r,1,r,edge)
      box(x,top-r-9,1,9,lit)
      box(x-1,top-r-10,3,2,trim)
    }else if(era==='candy'){
      sweet(a,x,top,Math.round(r*.8),seed%2?'#f64c7c':'#49bdb1')
      cloud(a,x,top-3,Math.round(r*.68),'#fff3d5')
    }else{
      peak(a,x,top-3,r+2,r*2+2,ink,trim)
      for(let k=1;k<r;k+=3)box(x-k,top-2*r+2*k,2*k,1,stone)
      box(x,top-2*r-13,1,12,glint)
      if(era==='medieval'||sky){
        box(x+1,top-2*r-13,6,3,trim)
        box(x+6,top-2*r-12,4,3,trim)
      }else jewel(a,x,top-2*r-10,6,lit)
    }
  }
  function span(left,right,y,index){
    const len=right-left
    if(len<4)return
    a.activity?.bridges.push([left,right,y,index])
    const arch=Math.min(23,Math.round(len*.26))
    for(let i=0;i<len;i++){
      const v=Math.floor(arch*(1-Math.sqrt(1-(2*i/len-1)**2)))
      const u=left+i
      box(u,y,1,5+v,ink)
      box(u,y+1,1,2,stone)
      box(u,y+4+v,1,1,edge)
      if(i%4===0)box(u,y-4,1,5,shadow)
      if(i%11===0)box(u,y-5,2,2,lit)
      if(i%8===0&&natural)ivy(a,u,y+4+v,5+i%9,i)
    }
    box(left,y-4,len,1,edge)
    if(phase>.68&&index%2){
      box(left,y-7,len,1,ink)
      for(let u=left;u<right;u+=12)box(u,y-8,2,4,trim)
    }
  }
  ctx.save()
  const horizon=Math.round(h*(suspended ? .55:.76))
  const farCount=Math.ceil(w/14)
  ctx.globalAlpha=.43*clamp(phase*5)
  for(let i=0;i<farCount;i++){
    const x=Math.floor((i+.5)*w/farCount)
    const rise=clamp(phase*1.48-.42*grain(i,11))
    if(rise<=0)continue
    const base=suspended?horizon-Math.round(grain(47,Math.floor(i/3))*h*.14):horizon
    const top=Math.round(base-rise*(base-h*(.04+.29*grain(22,i))))
    if(base-top<4)continue
    block(x,top,base,6+i%3,i,true)
    if(i%3)box(x,top-13,1,14,trim)
    if(sky){
      const length=6+Math.floor(12*grain(i,7))
      for(let j=0;j<length;j++){
        const d=Math.round((8+grain(i,j>>2)*3)*(1-j/length))
        box(x-d,base+j,d*2,1,ink)
        box(x-d,base+j,d,1,stone)
      }
      box(x-8,base-2,17,3,'#59b281')
      ivy(a,x+3,base,Math.floor(length*.66),i)
      if(i%3===0)box(x-4,base,1,length+12,'#b8fff5')
    }else if(space){
      box(x-8,base,17,3,ink)
      box(x-6,base,12,1,lit)
      box(x-2,base+2,4,5,stone)
      box(x,base+7,1,5,trim)
    }
  }
  // Anchor the high bridges to buttresses which are built from the outside in.
  const count=2*Math.max(2,Math.round(w/96))
  const step=w/count,r=Math.min(18,Math.floor(step*.32))
  const plots=[]
  ctx.globalAlpha=.9
  for(let i=0;i<count;i++){
    const x=Math.round((i+.5)*step)
    const inset=1-Math.abs(2*x/w-1)
    const start=.32*inset+.13*grain(i,78)
    const local=clamp((phase-start)/(1-start))
    const height=Math.round((horizon-h*(.048+.235*grain(8,i)))*local**.77)
    if(height<12)continue
    const top=horizon-height
    const base=horizon+(suspended?Math.floor(grain(i,4)*h*.076):0)
    const prev=plots[i-1]
    if(prev){
      for(const y of [.48,.29,.12]){
        const v=Math.round(y*h)
        if(Math.max(prev.top,top)+4<v)span(prev.x,x,v,i)
      }
    }
    plots[i]={x,top}
    a.activity?.site('high'+i,x,top,Math.floor(height/9))
    const levelWidth=r-Math.floor(grain(5,i)*4)
    block(x,top,base,levelWidth,i,false)
    if(era==='medieval'&&i%3===1&&height>45&&top>h*.38){
      a.activity?.mills.push([x,top+14,r-1])
    }
    if(local>.5){
      const side=i%2?1:-1
      const v=Math.round(top+height*.32)
      block(x+side*r,v,base,Math.ceil(r*.54),i+11,false)
    }
    if(suspended){
      const d=Math.floor(r*1.55)
      box(x-d,base-2,d*2,5,ink)
      box(x-d,base-1,d*2,1,trim)
      for(let j=0;j<d;j++){
        const dx=Math.round(d*Math.sqrt(1-j/d))
        box(x-dx,base+3+j,dx*2,1,shadow)
        if(j%5===0)box(x-dx,base+3+j,dx*2,1,stone)
      }
      if(sky){
        for(let j=-d;j<d;j+=6)ivy(a,x+j,base,8+Math.floor(grain(i,j)*15),j)
        box(x-r,base,2,d*2,'#bcfffdb5')
      }else{
        for(let j=-d;j<d-3;j+=5)box(x+j,base+6,4,9,'#5877b5')
        box(x,base+d,1,8,lit)
      }
    }
    if(natural&&local>.32){
      const colors=era==='sakura'?blossom:['#0e4240','#176454','#278458','#73b843','#cce877']
      for(let j=-2;j<=2;j++)foliage(a,x+j*8,top+4+Math.abs(j)*2,7,colors,j+i*5)
    }
  }
  ctx.globalAlpha=clamp(phase*2)
  // Keep the numerals readable without a hard-edged panel.
  ctx.translate(w/2,h*.31)
  ctx.scale(w,h)
  const haze=ctx.createRadialGradient(0,0,.05,0,0,.53)
  haze.addColorStop(0,'#0e122ccc')
  haze.addColorStop(.55,'#15193996')
  haze.addColorStop(1,'#1a214000')
  ctx.fillStyle=haze
  ctx.fillRect(-.5,-.31,1,1)
  ctx.restore()
}

// Each address acquires fittings on its own schedule, even after the block fills up.
function finishHome(a,x,y,f,i){
  const {era,box,disk,ink,lit,progress:p}=a
  const age=clamp((p-.045-grain(i,5)*.19)/.74)
  if(!age)return
  const side=i%2?1:-1
  const color=['#da4a49','#3d9796','#ed824c','#bb4c79','#55986d'][i%5]
  const stone=['#e59262','#a17892','#dbc890','#8dbdbc'][i%4]
  function sign(u,v){
    box(u-2,v-2,5,7,ink)
    box(u-1,v-1,3,5,color)
    box(u,v,1,3,lit)
    box(u-1,v+1,3,1,lit)
    box(u,v+5,1,2,'#ffbe50')
  }
  function entrance(u,v){
    disk(u,v-6,3,ink)
    box(u-3,v-6,7,7,ink)
    box(u-2,v-6,5,6,'#a75344')
    box(u-2,v-6,5,2,lit)
    box(u,v-4,1,4,ink)
    box(u+1,v-3,1,1,'#ffdd75')
    box(u-4,v-1,9,1,stone)
  }
  function balcony(u,v){
    box(u-6,v,13,2,ink)
    box(u-5,v,11,1,stone)
    for(let dx=-4;dx<=4;dx+=2)box(u+dx,v-3,1,3,ink)
    box(u-5,v-3,11,1,ink)
    box(u-4,v-4,4,2,'#3e904b')
    box(u-4,v-5,1,1,'#ff6860')
    box(u-2,v-5,1,1,'#ffe57b')
  }
  if(era==='ancient'){
    const height=16+f*5
    for(let j=5;j<height-3;j+=4){
      const d=Math.floor(12*j/height)
      box(x-d,y-height+j,d-1,1,'#eda460')
      box(x+d-1,y-height+j,1,2,'#7c4542')
      if(j<height*.58)box(x+1,y-height+j,2,2,color)
    }
    if(age>.25){
      box(x-10,y-14,1,14,ink)
      sign(x-10,y-12)
    }
    if(age>.59)for(let k=0;k<3;k++){
      box(x+6+k*2,y-4-k%2,2,3,'#d9a261')
      box(x+6+k*2,y-3-k%2,2,1,ink)
    }
    return
  }
  if(era==='modern'||era==='mars'||era==='atlantis'||era==='frost'){
    const city=era==='modern'
    const top=city?y-f*10-5-(i%3?8:22):y-9-f*5
    box(x-10,top+2,1,y-top-2,stone)
    for(let k=top+5;k<y-7;k+=8){
      box(x+7,k,3,1,stone)
      if(i%2)box(x-8,k,16,1,'#55639a')
      if(era==='frost')for(let j=-9;j<9;j+=4)box(x+j,k,1,1+Math.floor(3*grain(j,i)),'#e5fcff')
    }
    if(age>.22){
      box(x+side*9-1,y-15,3,9,ink)
      box(x+side*9,y-14,1,7,lit)
    }
    if(age>.47){
      if(era==='atlantis')for(let j=0;j<5;j++){
        const u=x+side*8+Math.sin(j)*2
        box(u,y-5-j*2,2,4,'#ff8884')
        box(u+side,y-4-j*2,2,1,'#ffbd84')
      }
      else if(era==='mars'){
        box(x-8,y-13,6,5,'#f0ceae')
        box(x-7,y-12,4,3,'#29669f')
        box(x-6,y-12,1,3,lit)
      }else if(city)box(x-8,top+4,2,Math.round((y-top)*.53),color)
      else box(x-9,top,18,2,'#ffffff')
    }
    box(x-4,y-8,9,8,ink)
    box(x-3,y-7,6,7,city?'#f9b15a':'#698caf')
    box(x-2,y-6,4,4,lit)
    box(x,y-7,1,7,ink)
    return
  }
  if(era==='medieval'&&i%3!==0){
    const top=y-10*f-3
    for(let j=top;j<y-7;j+=10){
      box(x-9,j,18,1,ink)
      box(x-9,j+1,18,1,'#cb795e')
      box(x-9,j,1,9,stone)
      if(i%2)box(x+3,j,1,9,ink)
    }
    for(let j=0;j<3;j++){
      box(x-4-j*3,top-5+j*3,3,1,'#ffb67a')
      box(x+3+j*3,top-5+j*3,2,1,'#87334d')
    }
    if(age>.45&&f>1)balcony(x-2,top+9)
  }
  if(era==='sakura'){
    for(let j=0;j<f+1;j++){
      box(x-10+j,y-8-j*9,20-j*2,1,'#fb844c')
      box(x-9+j,y-2-j*9,18-j*2,1,ink)
    }
    for(const d of [-1,1]){
      box(x+d*9,y-10,1,5,ink)
      disk(x+d*9,y-5,2,'#ed4743')
      box(x+d*9,y-6,1,3,'#ffdf79')
    }
  }
  if(era==='egypt'){
    const top=y-9-f*3
    for(let j=-8;j<9;j+=4)box(x+j,top-1,2,2,'#2c8292')
    for(let j=top+3;j<y;j+=4){
      box(x+8,j,1,2,lit)
      box(x-9,j,2,1,'#fab762')
    }
  }
  if(era==='inferno'||era==='dragon'){
    const top=y-9-f*5
    for(const d of [-1,1]){
      box(x+d*7,top+2,1,y-top-3,'#aa6688')
      jewel(a,x+d*7,top+4,3,lit)
    }
    if(age>.54)jewel(a,x,y-10,4,lit)
  }
  if(era==='grove'){
    box(x-4,y-9-f*5,2,f*5,'#ffedaa')
    if(age>.34)ivy(a,x+4,y-8-f*5,Math.floor(f*4),i)
  }
  if(era==='candy'){
    for(const d of [-1,1]){
      box(x+8*d,y-12,2,12,'#fff2d7')
      for(let j=2;j<12;j+=4)box(x+8*d,y-j,2,2,'#fc3872')
    }
  }
  if(age>.14&&i%3===1&&era!=='inferno')awning(a,x,y-11,color)
  else entrance(x,y)
  if(age>.31&&i%3!==1)sign(x+side*6,y-9)
  if(age>.72&&i%2===0&&!['candy','inferno','grove'].includes(era))ivy(a,x-7,y-14,10,i)
}
