// İki ekran boyutu için el hareketleri. Hatalı çizgiyi tutup bük,
// son cümleyi sildikten sonra açık göğe tek bir işaret bırak.
import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
import {yum} from './oyna/matematik.js'
const dik=process.argv.includes('--dik'),W=dik?462:16000/9
const buk=process.argv.includes('--buk')
const girdi=[]
const ekle=(t,olay)=>girdi.push({t:+t.toFixed(5),...olay})
const el=(t,x,y)=>{if(!dik)ekle(t,{fare:[x,y]})}
function nokta(t,x,y) {
  if(dik){ekle(t,{dokun:[x,y]});ekle(t+.094,{kaldir:true})}
  else{el(t-.122,x,y);ekle(t,{basili:true});ekle(t+.08,{basili:false})}
}
function ciz(t,sure,f,once=.24){
  const n=Math.ceil(61*sure)
  for(let i=0;i<=n;i++){
    const v=i/n,p=f(v*v*(3-2*v)),q=[+(p.x/W).toFixed(5),+(p.y/1000).toFixed(5)]
    if(!i)el(t-once,...q)
    ekle(t+sure*v,dik?{dokun:q}:{fare:q})
    if(!dik&&!i)ekle(t+.002,{basili:true})
  }
  ekle(t+sure+.017,dik?{kaldir:true}:{basili:false})
}
const ilk=duzen(W)
ciz(1.54,1.37,u=>{const v=ilk.kilavuz(u);v.y+=16*Math.sin(u*7.8);return v})
el(3.54,.874,.378)
ciz(10.33,1.25,duzen(W,1).kilavuz)
el(12.24,.14,.22)
if(buk){
  const yon=dik?-48:-21
  ciz(18.04,1.02,u=>({x:W*(.134+.616*u),y:239+337*u+yon*Math.sin(Math.PI*u)+(dik?10*(Math.sin(Math.PI*u)+Math.sin(3*Math.PI*u))+24*yum(.64,.95,u):0)}))
  ciz(19.81,1.145,u=>({x:W*.442,y:407.5+yon+(dik?104:103)*Math.max(0,(u-.32)/.68)}),.422)
}else{
  ciz(18.645,.47,u=>({x:W*(.129+.263*u),y:281+58*u+13*Math.sin(u*Math.PI)}))
  nokta(19.38,dik?.781:.915,dik?.058:.064)
  ciz(19.81,1.21,duzen(W,2).kilavuz)
}
el(21.53,.892,.342)
ciz(29.21,1.38,duzen(W,3).kilavuz)
el(31.02,.201,.245)
ciz(37.75,1.04,duzen(W,4).kilavuz)
ciz(39.25,1.09,duzen(W,4).ikinci)
el(40.77,.685,.771)
ciz(47.25,1.21,duzen(W,5).kilavuz)
el(49.08,.626,.19)
const sonYol=duzen(W,6).kilavuz
// Çatının tepesinde yavaşla. Düşük kare hızında da
// parmağın yön değiştirdiği köşeden birkaç örnek alınsın.
ciz(55.03,1.44,u=>sonYol(u+.113*Math.sin(2*Math.PI*u)))
el(57.42,.68,.82)
el(64.75,.831,.636)
ciz(65.41,2.82,u=>{
  const j=Math.min(4,Math.floor(5*u)),v=u*5-j,k=Math.min(1,v/.842),gec=Math.max(0,(v-.842)/.158)
  const x=.5-(.271-.008*Math.cos(j*4))*Math.cos(k*Math.PI)*(j%2?-1:1)
  const y=374+(j+(j===4?0:gec*gec*(3-2*gec)))*(dik?39:48)-37*(x-.5)+4*Math.sin(x*12)
  return {x:W*x,y}
})
el(68.46,.865,.66)
nokta(69.17,.5,.894)
ciz(70.28,2.025,u=>{
  const a=u*Math.PI*2,r=Math.sin(a),v=Math.sin(a*2)
  return {x:W*(.5+(dik?.38:.315)*r),y:453+(dik?97:164)*v-12*r}
})
el(72.61,.131,.733)
nokta(73.79,dik?.099:.037,dik?.058:.065)
el(74.34,.876,.666)
if(girdi.some((a,i)=>i&&a.t<girdi[i-1].t))throw Error('Sırasız girdi')
fs.mkdirSync('deneme',{recursive:true})
fs.writeFileSync('deneme/'+(buk?'dugum':'sonsuz')+(dik?'-dik':'')+'.json',JSON.stringify({sure:75,girdi}))
