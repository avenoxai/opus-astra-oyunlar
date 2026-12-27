import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
import {yakala,kavra,buk,birak} from './oyna/buk.js'

const dik=process.argv.includes('--dik')
const z=process.argv.includes('--geri')
const W=dik?780000/1688:16000/9
const d=duzen(W,2)
const a=new Akis(d)
const girdi=[]
function ekle(t,g){girdi.push({t:+t.toFixed(5),...g})}
function bekle(t){while(a.t<t)a.ilerle(1/120)}
const h=+(process.argv.find(q=>/^\d+$/.test(q))||105)
function f(u){return {x:(.134+.616*u)*W,y:239+337*u+((dik?-48:-21)*Math.sin(Math.PI*u))}}
function git(t,v) {
  const p=[+(v.x/W).toFixed(5),+(v.y*.001).toFixed(5)]
  ekle(t,dik?{dokun:p}:{fare:p})
}
function bas(t,p){
  if(!dik)git(t-.24,p)
  git(t,p)
  if(!dik)ekle(t+.001,{basili:true})
}
function bir(t){ekle(t,dik?{kaldir:true}:{basili:false})}
for(let i=0;i<=70;i++){
  const u=i/70,v=f(u*u*(3-2*u)),t=1.22+1.1*u
  bekle(t)
  if(!i){a.basla(v.x,v.y);bas(t,v)}
  else {a.uzat(v.x,v.y);git(t,v)}
}
bir(2.4)
function duzelt(t,dy) {
  const p=f(.5)
  bekle(t)
  const k=yakala(a,p.x,p.y,a.t,dik)
  console.log('Önce',a.izler.length,a.yutulan,a.puan,a.doluluk)
  bas(t,p)
  kavra(k)
  for(let i=0;i<=39;i++) {
    const u=i/39,v={x:p.x,y:p.y+dy*u*u*(3-2*u)},z=t+.48+.65*u
    bekle(z)
    buk(k,v.x,v.y);git(z,v)
  }
  bir(t+1.22)
  birak(k)
}
duzelt(4.69,h)
if(z){
  const t=6.19
  bekle(t)
  if(!dik){ekle(t,{bas:'KeyZ'});ekle(t+.1,{birak:'KeyZ'})}
  else{ekle(t,{dokun:[.78,.058]});ekle(t+.08,{kaldir:true})}
  a.geri()
  duzelt(7,h)
}
bekle(z?11.92:9.85)
console.log('Sonra',a.bukme,a.izler.length,a.yutulan,a.puan,a.doluluk,a.doldu)
fs.writeFileSync('deneme/buk'+(dik?'-dik':'')+(z?'-geri':'')+'.json',JSON.stringify({sure:z?12:10.6,girdi}))
