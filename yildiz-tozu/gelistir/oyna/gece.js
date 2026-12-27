import {kis,kar,sin,cos,pi} from './matematik.js'

export const geceler=['Gece dersi','Çifte hilal','İki fırtına','Uzak nefes','Ters kapı','Yörünge','Son parça']
export const sozler=['Tebeşirin az','Üç yıldızı da yak','Aradan geç','Nefese ulaş','Kapıdan yüksel','Gölgeyi aş','Kapıdan iki aya']

// Gece boyunca ay dolsa da üç yıldız yanmadan ders bitmez.
// Her tahtada, o ekran oranı için tek bir parça tebeşir ayrılır.
export function geceKur(d){
  const {i,W,olcek:s,dik}=d
  const yer=(u,y,r)=>({x:u*W,y,r:r*s})
  const ay=(x,h)=>yer(x,h,dik?80:74)
  const kapi=(x,h)=>yer(x,h,dik?76:61)
  const bulut=(x,h,r)=>({...yer(x,h,Math.min(r,W*.091/s)),tur:'bulut',oran:1.53})
  const cizgi=(u,v,x,y,egim=0,dalga=1)=>t=>({x:kar(u,x,t)*W,y:kar(v,y,t)+egim*sin(pi*t*dalga)})
  const kur=(a,m,ys,h)=>{
    d.kaynak=yer(...a,i?43:51)
    d.ay=ay(...m)
    d.hedef=h
    d.yildizlar=ys.map(([x,y,tur])=>({...yer(x,y,33),tur}))
  }
  d.gece=true;d.ad=geceler[i];d.soz=sozler[i]
  if(i===0){
    kur([.197,302],[.815,661],[],1390)
    d.engeller=[bulut(.493,661,111)]
    d.kilavuz=cizgi(dik?.169:.15,387,.779,627,-54)
    d.uc=d.kilavuz(0);d.son=d.kilavuz(1)
  }else if(i===1){
    kur([.49,154],[.14,581],[[.273,443],[.486,254],[.739,458]],1470)
    d.es=ay(.86,651)
    d.kilavuz=t=>{
      const a=Math.abs(t*2-1)
      return {x:(.166+.659*t)*W,y:254+a*(t<.5?293:365)-26*sin(a*pi)}
    }
  }else if(i===2){
    kur([.821,795],[.159,209],[[.753,dik?609:579],[.503,dik?474:489],[.282,dik?343:372]],1410)
    d.yon=-1
    d.engeller=[bulut(.584,697,97),bulut(.391,247,99)]
    d.kilavuz=cizgi(.874,711,.202,249,-kis(.063*W-17,9,49),2)
    if(dik)d.ay.r*=1.15
  }else if(i===3){
    kur([.864,454],[.819,235],[[.767,653],[.302,517,'kapi'],[.696,204,'nefes']],1160)
    d.kapi=[kapi(.683,705),kapi(.137,234)]
    d.kilavuz=cizgi(.911,537,.699,692,18)
    d.ikinci=cizgi(.094,348,.517,597,47)
  }else if(i===4){
    kur([.864,812],[.117,251],[[.778,523],[.258,558,'kapi'],[.168,366]],1380)
    d.yon=-1
    d.kapi=[kapi(.663,246),kapi(.313,768)]
    d.devi=yer(.493,514,151)
    d.kilavuz=cizgi(.919,737,.675,263,15)
    d.ikinci=cizgi(.359,671,.134,277,20)
  }else if(i===5){
    const dar=kis((1150-W)/470)
    kur([.147,154],[.842,837-66*dar],[[.28,267+41*dar],[.51,361+78*dar],[.737,621+14*dar]],1360)
    d.yon=1
    d.kara=yer(.516,557,95)
    d.kilavuz=t=>({x:W*(.089+.739*t),y:kar(233+127*t+432*t**3.53,243+213*t+274*t**2.1,dar)})
    if(dik)d.ay.r*=1.15
    d.orbite=t=>{
      d.kara.x=W*(.505+.051*sin(.719*t))
      d.kara.y=558+62*dar+(79-24*dar)*cos(.719*t)
    }
  }else{
    kur([.331,703],[.121,628],[[.441,817],[.285,436,'kapi'],[.722,442,'kapi']],1430)
    d.es=ay(.879,628)
    d.kapi=[kapi(.658,882),kapi(.5,126)]
    d.kara=yer(.5,477,110)
    d.kilavuz=cizgi(.276,767,.636,869,17)
    d.ikinci=t=>{
      const a=Math.abs(t*2-1)
      // Çatının tepesinden her iki tarafa da pay düşsün.
      return {x:W*(.151+.698*t),y:126+476*a+18*sin(a*pi)}
    }
  }
  let l=0
  for(const f of [d.kilavuz,d.ikinci]){
    if(!f)continue
    let p=f(0)
    for(let i=1;i<=64;i++) {
      const q=f(i/64)
      l+=Math.hypot(p.x-q.x,p.y-q.y)
      p=q
    }
  }
  d.sinir=Math.ceil(l*[1.26,1.29,1.24,1.34,1.21,1.28,1.22][i])
}
