import {dene} from './akis-dene.mjs'
for(const W of [1778,462])for(const sekil of ['ortadan','dönüş','aşağı','yay','dalga','yakın','öte']){
  const sonuc=dene(W,0,(a,t)=>{
    if(t>1.28)return
    const {kaynak:q,ay:b,olcek:s}=a.d
    const u=sekil==='dönüş'?1-t/1.28:t/1.28
    const x=q.x+(b.x-q.x)*u+(sekil==='yakın'?24:sekil==='öte'?115:0)*s*(1-u)
    const oy=sekil==='yay'?72*s*Math.sin(u*Math.PI):sekil==='dalga'?30*s*Math.sin(u*13):0
    const y=q.y+(b.y-q.y)*u+oy+(sekil==='aşağı'?63*s*(1-u):0)
    if(!t)a.basla(x,y)
    else a.uzat(x,y)
  })
  console.log(W,sekil,sonuc.slice(3,5).join(' '))
}
