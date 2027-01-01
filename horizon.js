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
