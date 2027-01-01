// The outer settlements appear before the tall city. Smaller windows, cool
// shadows and atmospheric color keep these streets behind the near blocks.
function hinterland(a,haze){
  const {w,h,box,ctx,era,progress:p,night,lit}=a
  if(p<.076)return
  const [ink,stone,wood,,paint]=materials[era]
  const dark=blend(ink,haze,.41),mid=blend(stone,haze,.49)
  const sunlit=blend(wood,haze,.46),roof=blend(paint,haze,.34)
  const glow=blend(lit,haze,.32-night*.28)
  const orchard=era==='sakura'||era==='grove'
  const flying=era==='modern'||era==='sky'
  const industrial=era==='modern'||era==='mars'
  const cliffs=era==='ancient'||era==='egypt'
  const snow=era==='frost'
  const summit=clamp((p-.076)/.57)
  const panels=Math.max(3,Math.round(w/88))
  const span=w/panels
  const layer=(x,y,width,height,c)=>box(x,y,Math.round(width),Math.round(height),c)
  function village(u,v,index,age){
    const id=index%4
    const floors=1+Math.floor((1+index%3)*age)
    const tall=floors*4+2
    const top=v-tall
    layer(u-4,top,9,tall,dark)
    layer(u-3,top,5,tall,mid)
    layer(u-4,top,1,tall,sunlit)
    for(let k=0;k<floors;k++){
      const y=top+2+k*4
      for(let j=-2;j<4;j+=2){
        layer(u+j,y,1,2,grain(j+index,k)<.33+night*.48?glow:dark)
      }
      if(era==='sakura')layer(u-6,y+2,13,1,dark)
    }
    if(industrial||era==='atlantis'){
      layer(u-3,top-2,7,2,mid)
      layer(u-2,top-3,5,1,sunlit)
      layer(u-4,top,9,1,glow)
      if(id===1){
        layer(u+2,top-9,1,7,dark)
        layer(u+1,top-8,3,1,glow)
      }
    }else if(cliffs){
      layer(u-5,top-2,11,3,roof)
      layer(u-3,top-4,7,2,dark)
      layer(u-2,top-5,5,2,sunlit)
      layer(u-5,top,11,1,glow)
    }else if(era==='grove'||era==='candy'){
      for(let j=0;j<5;j++){
        const d=6-Math.floor(j*j/5)
        layer(u-d,top-j,d*2+1,1,roof)
        if(j===2)layer(u-3,top-j,2,1,glow)
      }
    }else{
      peak(a,u,top,6,5+id,dark,snow?'#e1f3ff':roof)
      layer(u-5,top,11,1,sunlit)
      if(id===1&&age>.48){
        layer(u,top-11,1,6,dark)
        layer(u+1,top-11,4,2,glow)
      }
    }
  }
  function terrace(cx,y,d,seed,age){
    // A stepped cut in the rock with a switchback path and lamps.
    const depth=flying?Math.floor(d*.76):Math.round(h*.84-y)
    for(let j=0;j<depth;j++){
      const taper=flying?1-Math.pow(j/depth,1.6):1+j/(depth*2)
      const edge=grain(seed,j>>3)*4+Math.sin(seed+j*.18)*2
      const half=Math.max(1,Math.floor(d*taper+edge))
      layer(cx-half,y+j,2*half+1,1,dark)
      layer(cx-half,y+j,half*.61,1,mid)
      if(j%9===0)layer(cx-half,y+j,2*half,1,mid)
      for(let k=-half+2;k<half-2;k+=6){
        if(grain(k+seed,j>>3)<.26)layer(cx+k,y+j,2,1,ink+'65')
      }
    }
    if(flying){
      for(let i=-2;i<=2;i++){
        const u=cx+i*Math.floor(d*.31)
        const drop=Math.round(depth*(1.03-.11*Math.abs(i)))
        layer(u-1,y+3,3,drop,mid)
        layer(u,y+drop,1,3,glow)
      }
    }else{
      const period=17+Math.round(grain(seed,19)*12)
      const falls=seed%3===1&&!industrial&&!cliffs
      for(let j=0;j<depth;j++){
        const route=2*Math.abs(j/period%2-1)-1
        const x=cx+Math.round(route*d*.57)
        if(falls){
          const tint=era==='inferno'?'#ff7c35':'#ace4ed'
          layer(cx-6,y+j,8,1,tint+'60')
          layer(cx-6,y+j,2,1,tint+'88')
          if(j%7<3)layer(cx-2,y+j,1,1,glow)
        }else if(seed%3===0){
          layer(x-1,y+j,3,1,sunlit)
          if(j%7===3)layer(x,y+j-1,1,2,glow)
        }else{
          for(let k=-1;k<=1;k++)layer(cx+k*8,y+j,3,1,mid)
          if(j%6===3)layer(cx-8,y+j,1,2,glow)
        }
      }
    }
    layer(cx-d-2,y-2,2*d+5,4,dark)
    layer(cx-d-2,y-2,2*d+5,1,snow?'#e2ffff':sunlit)
    for(let j=-d+3;j<d;j+=6){
      layer(cx+j,y,2,3,mid)
      if(orchard||era==='sky'){
        layer(cx+j,y-3,5,2,era==='sakura'?'#f697bc':'#65ab6b')
        if(age>.42)layer(cx+j,y,1,Math.floor(age*7),'#69a98c')
      }
    }
    const count=1+Math.floor(age*(2*d-9)/10)
    for(let j=0;j<count;j++){
      const u=cx+(j%2?1:-1)*Math.ceil(j/2)*10
      village(u,y-2,seed*5+j,age)
    }
    if(age>.57){
      const u=cx-d+3
      layer(u-2,y-24,5,22,dark)
      layer(u-1,y-21,2,18,mid)
      layer(u-3,y-26,7,5,dark)
      layer(u-2,y-25,5,2,glow)
      peak(a,u,y-26,4,6,dark,roof)
      layer(u,y-33,1,3,sunlit)
    }
  }
  ctx.save()
  for(let i=0;i<panels;i++){
    const age=clamp((summit-grain(i,15)*.34)*1.52)
    if(age<=0)continue
    const cx=Math.round((i+.5)*span)
    const radius=Math.round(span*(.14+.28*age))
    const side=Math.abs(2*cx/w-1)
    const height=.06*grain(i,3)+age*(.018+side*.20)+.043*Math.sin(i*4)
    const base=Math.round(h*Math.max(side<.56 ? .5:.34,(flying ? .56:.66)-height))
    ctx.globalAlpha=clamp(age*4)*.86
    terrace(cx,base,radius,i,age)
    if(i%2===0&&age>.36&&side>.3){
      const u=cx+Math.round(span*.33)
      terrace(u,base+Math.floor(h*.085),Math.round(radius*.64),i+4,age-.22)
    }
  }
  ctx.restore()
}

// High stations gradually rise up the flanks. Only string the cable when
// both termini have reached the same height, above the timer.
function summitLine(a){
  const {w,h,box,ctx,era,progress:p,activity,night}=a
  if(p<.28)return
  const [dark,stone,wood,lit,paint]=materials[era]
  const ink=blend(dark,'#2c2c56',.23)
  const metal=blend(wood,'#ada7bd',.28)
  const tint=blend(stone,lit,.69)
  const glass=blend(metal,lit,.34+.58*night)
  const orbital=era==='modern'||era==='mars'
  const suspended=era==='sky'||era==='modern'
  const start=Math.round(w*.082)
  const right=w-start
  const top=Math.round(h*.17)
  const sag=Math.round(h*.021)
  ctx.save()
  ctx.globalAlpha=.85
  for(let i=0;i<2;i++){
    const age=clamp((p-.28-i*.045)/(.255-i*.045))
    if(age===0)continue
    const x=i?right:start
    const y=top+Math.floor(h*.49*(1-age))
    const base=suspended?y+32:Math.round(h*.755)
    const span=7+Math.floor(age*5)
    const dir=i?-1:1
    // Lattice pylons with riveted cross-braces, lift shaft and maintenance decks.
    for(let j=y+7;j<base;j++){
      const k=(j-y-7)%20
      const d=Math.floor(k*.8)-8
      box(x-9,j,19,1,ink+'85')
      box(x+d,j,2,1,metal)
      box(x-d,j,2,1,stone)
      box(x-3,j,7,1,ink)
      box(x-2,j,2,1,stone)
      if(k===1){
        box(x-12,j,25,4,ink)
        box(x-11,j+1,23,1,metal)
        box(x+1,j+2,2,1,lit)
      }
    }
    for(const side of [-1,1]){
      const u=x+side*9
      box(u-2,y+2,5,base-y,ink)
      box(u-1,y+3,2,base-y-1,stone)
      box(u-2,y+2,1,base-y,metal)
    }
    if(suspended){
      for(let j=0;j<13;j++){
        box(x-12+j,base+j,25-j*2,1,ink)
        box(x-11+j,base+j,Math.max(1,11-j),1,stone)
      }
      if(era==='sky'){
        for(let j=-9;j<10;j+=3)ivy(a,x+j,base,7+Math.abs(j),j)
      }else{
        for(const side of [-1,1]){
          box(x+side*11-3,base,7,6,stone)
          box(x+side*11-2,base+6,5,2,lit)
        }
      }
    }
    box(x-span-3,y+4,span*2+7,5,ink)
    box(x-span-3,y+5,span*2+7,1,metal)
    box(x-span,y-9,span*2+1,13,ink)
    for(let j=1-span;j<span-2;j+=4){
      box(x+j,y-7,3,7,glass)
      box(x+j,y-7,3,2,wood)
      box(x+j,y-3,3,1,stone)
    }
    box(x-span-1,y-10,span*2+3,2,tint)
    if(orbital){
      box(x-8,y-15,17,5,ink)
      box(x-7,y-14,15,1,lit)
      box(x,y-21,1,7,metal)
      box(x-1,y-22,3,2,'#ff8660')
    }else{
      peak(a,x,y-11,span+3,9,ink,paint)
      for(let j=2;j<=7;j+=3)box(x-span+j,y-11-j,(span-j)*2+1,1,metal)
      box(x,y-25,1,8,ink)
      box(x+1,y-25,5,3,lit)
      if(era==='sakura'||era==='grove'||era==='sky')ivy(a,x-span,y-8,12,i)
    }
    if(p>.68){
      const u=x-dir*15
      box(u-3,y-3,7,18,ink)
      box(u-2,y-2,5,15,paint)
      box(u-1,y,3,4,lit)
      box(u-1,y+7,3,3,lit)
    }
  }
  if(p>=.535){
    const cable=Array.from({length:right-start+1},(_,j)=>{
      const u=j/(right-start)
      return top+Math.round(sag*4*u*(1-u))
    })
    for(let j=0;j<cable.length;j++){
      const y=cable[j]
      box(start+j,y,1,1,ink)
      box(start+j,y+3,1,1,stone)
      if(j%14===0)box(start+j,y,1,4,ink)
      if(p>.72&&j%28===0)box(start+j,y+3,2,1,lit)
    }
    if(activity)activity.line={start,cable,orbital}
  }
  ctx.restore()
}

function transit(t){
  const line=scene.activity.line
  if(!line)return
  const {start,cable,orbital}=line
  const [ink,wall,wood,lit,paint]=materials[scene.world]
  const total=scene.progress>.86?4:scene.progress>.65?2:1
  for(let i=0;i<total;i++){
    const phase=(t/29+i*.25)%1
    const travel=clamp((phase-.05)/.9)
    const index=Math.round((cable.length-1)*(.5-.5*Math.cos(travel*2*Math.PI)))
    const x=start+index,y=cable[index]+(travel>.5?0:2)
    pixel(x-3,y,7,2,ink)
    pixel(x-1,y+1,2,5,ink)
    pixel(x-7,y+5,15,8,ink)
    pixel(x-6,y+6,13,6,i%2?wall:paint)
    pixel(x-5,y+13,11,1,ink)
    for(let j=-5;j<=4;j+=4){
      pixel(x+j,y+6,3,4,lit)
      pixel(x+j,y+6,3,1,wood)
    }
    pixel(x-8,y+4,17,1,orbital?lit:wood)
    pixel(x-6,y+11,13,1,orbital?'#7cf6ff':wood)
    if(scene.progress>.78)pixel(x-1,y+14,2,1,lit)
  }
}
