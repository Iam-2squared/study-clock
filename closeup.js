// A separate, cached bank sits in front of passing traffic. Coordinates are
// measured inward from each edge, with the timber walk at y=0.
const materials={
  ancient: ['#2c1c2a','#884334','#cf7846','#ffc477','#813135'],
  medieval:['#201b36','#724053','#c56b46','#ffe39c','#ad3847'],
  modern:  ['#0e183c','#314684','#779dda','#98fdff','#12a1ac'],
  dragon:  ['#251636','#524172','#946197','#97ffe1','#188c87'],
  mars:    ['#271c34','#804556','#ea8159','#93fbff','#c54938'],
  sky:     ['#13354b','#387278','#d5ad73','#fff4ba','#187f79'],
  egypt:   ['#381d30','#854237','#da904b','#ffe493','#146377'],
  inferno: ['#1d1028','#682038','#b9472f','#ffe375','#ca351c'],
  atlantis:['#0a203a','#175b80','#3da8ab','#91ffe0','#207ca7'],
  sakura:  ['#2a142f','#702746','#ca5453','#ffe6a7','#b42443'],
  frost:   ['#121e42','#35548b','#6099bb','#ffda82','#b44b55'],
  grove:   ['#122b31','#41543c','#ad6b43','#ffe387','#b64733'],
  candy:   ['#441937','#a33e61','#ed8893','#fff6b8','#d74a77']
}

function nearBank(a){
  const {w,h,era,progress:p,activity,night}=a
  if(p<.055||!activity)return
  const canvas=activity.bank=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  const box=(x,y,width,height,color)=>{
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),width,height)
  }
  function disk(x,y,r,c){
    for(let j=-r;j<=r;j++){
      const d=Math.round(Math.sqrt(r*r-j*j))
      box(x-d,y+j,2*d+1,1,c)
    }
  }
  const [ink,wall,wood,light,paint]=materials[era]
  const garden={box,disk},shine=blend(wood,'#fff1ba',.58)
  const blueprints=era==='modern'||era==='mars'
  const vine=['#113533','#1a6448','#3e904d','#92bb46','#eade83']
  const ground=h-Math.round(Math.min(h*.043,20))
  const length=Math.min(156,Math.floor(w*.335))
  function lantern(x,y){
    disk(x,y,7,light+'1c')
    disk(x,y,5,light+'35')
    box(x-3,y-5,7,10,ink)
    box(x-2,y-3,5,6,wood)
    box(x-1,y-3,3,5,light)
    box(x-4,y-5,9,1,shine)
    box(x-2,y+4,5,1,paint)
    box(x,y+5,1,2,light)
  }
  function planter(x,y,seed){
    box(x-5,y-5,11,6,ink)
    box(x-4,y-4,9,4,wall)
    box(x-5,y-5,11,1,wood)
    for(let j=0;j<6;j++){
      const u=x-5+j*2,v=y-6-Math.floor(grain(j,seed)*5)
      box(u,v,1,y-5-v,'#60a24a')
      box(u-1,v+2,2,1,'#95d349')
      box(u-1,v,3,2,j%2?'#ff8580':light)
      box(u,v-1,1,2,'#fff3bc')
    }
  }
  function crate(x,y){
    box(x,y-10,11,10,ink)
    box(x+1,y-9,9,8,wall)
    for(let j=0;j<8;j++){
      box(x+j+1,y-9+j,2,1,wood)
      box(x+9-j,y-9+j,1,1,wood)
    }
    box(x+1,y-9,9,1,shine)
  }
  function deck(end){
    box(0,0,end,h-ground,ink)
    for(let j=0;j<end;j+=11){
      const d=Math.min(10,end-j)
      box(j,1,d,3,wall)
      box(j,1,d,1,wood)
      box(j+2,3,Math.max(0,d-5),1,ink)
      box(j,6,d,1,wood)
      if(j%22===0){
        box(j,7,4,h-ground,wall)
        box(j,7,1,h-ground,wood)
        box(j+1,8,1,1,shine)
        for(let k=0;k<6;k++)box(j+4+k,11-k,2,2,wall)
      }
      if(blueprints&&p>.31)box(j+3,4,4,1,light)
    }
    for(let i=0;i<end-4;i+=21){
      box(i,-10,4,12,ink)
      box(i,-10,4,1,wood)
      if(i+21<end){
        for(let j=0;j<=21;j++)box(i+j,-8+3*Math.sin(j*.15),1,2,wall)
      }
    }
  }
  function window(x,y,k){
    box(x-1,y-1,12,15,ink)
    box(x,y,10,12,wall)
    box(x+1,y+1,8,10,k%3?light:'#82b5cb')
    box(x+1,y+1,8,2,wood)
    box(x+4,y,2,12,ink)
    box(x,y+5,10,1,ink)
    box(x-2,y+12,14,1,shine)
    if(k%2)box(x+2,y+7,1,3,'#fff9d7')
  }
  function roof(y){
    if(blueprints){
      box(0,y-5,45,7,ink)
      box(0,y-4,43,2,wood)
      box(0,y-1,36,1,light)
      for(let j=0;j<4;j++)box(4+j*7,y-9,5,4,wall)
      box(26,y-22,2,16,ink)
      box(22,y-18,10,1,wood)
      box(26,y-23,2,2,'#ff6841')
    }else if(era==='grove'||era==='candy'){
      for(let j=0;j<21;j++){
        const d=Math.round(27*Math.sqrt(1-(j/21)**2))
        box(17-d,y-j,d*2,1,ink)
        box(18-d,y-j+1,d*2-2,1,paint)
        box(17-d,y-j,3,1,wood)
      }
      for(const [u,v,r] of [[4,12,3],[16,16,4],[28,10,3],[11,6,2],[35,6,2]])disk(u,y-v,r,light)
      for(let j=0;j<43;j+=5)box(j,y,4,j%3+2,shine)
    }else{
      const pagoda=era==='sakura',snow=era==='frost'
      box(7,y-21,7,15,ink)
      box(8,y-19,3,14,wall)
      box(5,y-22,11,3,ink)
      box(5,y-22,10,1,shine)
      for(let j=0;j<15;j++){
        const right=44-Math.round(j*(pagoda?2:1.3))
        box(0,y-j,right,1,j%4===0?ink:paint)
        if(j%4===1)box(0,y-j,right-1,1,wood)
        for(let i=4*(Math.floor(j/4)%2);i<right-3;i+=8)box(i,y-j,1,1,ink)
        box(right-3,y-j,3,1,snow?'#f4ffff':shine)
      }
      box(0,y-16,25,2,ink)
      box(0,y-17,25,1,snow?'#ecffff':wood)
      if(pagoda)for(let j=0;j<7;j++)box(39+j,y-2-j*.65,2,3,ink)
      if(snow)for(let i=0;i<44;i+=3)box(i,y,2,2+i%5,'#d7ffff')
    }
  }
  function shop(age){
    const stories=1+Math.floor(age*2.15),top=-23-18*(stories-1)
    box(0,top,38,-top,ink)
    for(let j=top+1;j<0;j+=4){
      box(0,j,36,3,wall)
      box(0,j,35,1,wood)
      for(let i=-4;i<36;i+=10)box(i+(j%8?5:0),j,1,3,ink)
    }
    for(let k=1;k<stories;k++){
      const y=-21-18*k
      window(4,y,k)
      window(21,y,k+1)
      box(0,y+14,40,3,ink)
      box(0,y+14,40,1,wood)
      if(age>.68)planter(27,y+14,k)
    }
    roof(top)
    box(2,-19,32,19,ink)
    box(4,-16,28,12,light)
    for(let i=0;i<7;i++)box(4+4*i,-16,3,12,i%2?wood:light)
    box(4,-11,29,1,wall)
    box(5,-15,26,2,paint)
    // Striped canvas with folded edges and a fringe.
    for(let i=0;i<9;i++){
      const c=i%2?paint:'#ffedbf'
      box(i*4,-22,4,6,c)
      box(i*4,-16,4,3,i%2?wall:wood)
      box(i*4,-15,3,2,c)
    }
    box(0,-6,39,7,ink)
    box(1,-5,36,1,shine)
    for(let j=0;j<3;j++){
      box(2+12*j,-4,10,4,wall)
      box(3+12*j,-3,8,1,wood)
    }
    for(let j=0;j<6;j++){
      const x=3+j*5
      box(x,-8,4,3,ink)
      box(x,-9,3,3,['#ff6555','#88bf43','#ffbf56'][j%3])
      box(x+1,-10,1,2,'#daed78')
    }
    box(35,top+4,2,-top-4,ink)
    box(35,-22,14,2,ink)
    box(45,-21,1,5,ink)
    lantern(45,-13)
    if(age>.22){
      box(31,top+1,21,2,ink)
      box(40,top+3,1,4,ink)
      box(48,top+3,1,4,ink)
      box(38,top+6,13,10,ink)
      box(39,top+7,11,8,wood)
      box(40,top+8,9,6,wall)
      for(let i=0;i<5;i++){
        const d=2-Math.abs(i-2)
        box(44-d,top+9+i,d*2+1,1,light)
      }
    }
    if(age>.48&&!blueprints)ivy(garden,35,top,Math.floor(age*19),8)
  }
  for(let side=0;side<2;side++){
    const age=clamp((p-(side ? .094:.055))/(side ? .906:.945))
    if(!age)continue
    const end=Math.round(Math.min(length,12+length*(age**.6)))
    ctx.save()
    ctx.translate(side?w:0,ground)
    ctx.scale(side?-1:1,1)
    deck(end)
    if(end>=14)crate(2,0)
    if(end>=28)crate(14,0)
    if(end>=40){
      if(!side)shop(age)
      else{
        box(6,-30,7,30,ink)
        box(7,-30,2,30,wood)
        box(3,-33,34,4,ink)
        box(4,-33,31,1,shine)
        for(let i=0;i<15;i++)box(12+i,-15-i,2,3,wall)
        box(31,-30,1,14,ink)
        lantern(31,-14)
      }
    }
    if(end>57)planter(end-9,0,side)
    if(end>77){
      crate(51,0)
      crate(63,0)
      crate(58,-10)
    }
    if(end>100){
      box(84,-28,3,28,ink)
      box(85,-27,1,27,wood)
      lantern(85,-30)
      planter(93,0,3)
      for(let i=0;i<48;i++){
        const v=-23-4*i/48+7*Math.sin(i*Math.PI/48)
        box(37+i,v,1,1,ink)
        if(i%7===3)box(37+i,v+1,2,3,i%2?light:paint)
      }
    }
    activity.site('near'+side,side?w-end+8:end-8,ground-13,Math.floor(end/10))
    ctx.restore()
  }
}
