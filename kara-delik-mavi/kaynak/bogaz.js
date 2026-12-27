import {gokdelenler} from './gokdelen.js'
import {yukGemisi} from './yukgemisi.js'
import {tohumlu,yumusak,PI} from './bicim.js'
import {yukseklik,deniz} from './harita.js'

const {abs,sin,cos,min,max}=Math
export function bogazKur(motor,kur){
  const ras=tohumlu(6701)
  for(const [ad,g] of Object.entries({...gokdelenler(),...yukGemisi()}))motor.ekle(ad,g)
  const kat=[216,179,179,203,106,191]
  const kuleler=[]
  function cadde(x,z,yon,t1,t2){
    const a=cos(yon),b=sin(yon)
    for(const yon of [1,-1]){
      const sira=yon===1?t1:t2
      let u=(yon===1?0:39)
      for(const n of sira){
        const v=yon*(57+11*ras())
        const cx=x+a*u-b*v,cz=z+b*u+a*v
        u+=91+ras()*23
        const h=yukseklik(cx,cz)
        if(h<11)continue
        const sc=.87+.2*ras(),sy=.83+.22*ras()
        const o=kur.koy('kule'+n,cx,h-2.6,cz,kat[n]*sy,54,7,'celik',{
          cek:.21,sure:2.26,kiyi:true,a:-Math.atan2(b,a)+ras()*.23-.115,s:sc,sy:sy})
        kuleler.push(o)
      }
    }
  }
  cadde(1760,-2270,-.76,[4,1,0,5,4],[2,4,3,1])
  cadde(2350,-2960,-.32,[4,2,1],[])
  cadde(3170,-3130,-.4,[],[3,5])
  cadde(3380,-4130,-.75,[4,3,2,5,0],[2,4,1,5])
  cadde(925,-2850,-1.62,[2,4,1],[4])
  cadde(5950,-1403,-.5,[4,1],[2])
  cadde(6830,-2270,-.84,[4,3,2,0],[2,1,4])
  kur.gokdelenler=kuleler
  kur.yukGemileri=[]
  for(const [x,z,a,s,hiz] of [[178,-462,1.93,.97,6.79],[2970,-2088,1.88,1.1,5.2],[5400,-3370,-.31,1.03,6.87],[5990,-4836,2.57,.93,7.31],[2812,-1531,-.69,1.04,7.1]]){
    const o=kur.koy('yukGemisi',x,deniz,z,150*s,37,15,'celik',{a,s,cek:.14,sure:2.2,tur:'vapur',kiyi:true})
    kur.yukGemileri.push({o,x,z,hiz})
  }
}
export function bogazGuncelle(s,kur){
  for(const {o,x,z,hiz} of kur.yukGemileri){
    const yas=s.kiyi<0?0:max(0,min(o.bas,s.t)-s.kiyi)
    const yol=191*sin(yas*hiz/191)
    o.x=x+yol*sin(o.a);o.z=z+yol*cos(o.a)
  }
}
export function bogazCiz(s,kur,toz){
  const d=s.cap
  if(d<18||d>=620)return
  for(const {o} of kur.yukGemileri){
    if(o.bas+1<s.t)continue
    const mes=(o.x-s.x)**2+(o.z-s.z)**2
    if(mes>225*d*d)continue
    const s1=o.s*65.5
    const alfa=(1-yumusak(.18,.91,s.t-o.bas))*(1-yumusak(254,614,d))
    toz(13,o.x-sin(o.a)*s1,o.y+26.91*o.s,o.z-cos(o.a)*s1,11,o.id,s.t,1,.5,.5,.5,alfa)
  }
}
