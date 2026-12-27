import {kar,kis,yum,sin,cos,tam} from './matematik.js'

// Yavru, tahtada kaynağa doğru yüzmüştü. Burada ters yönde,
// oyuncunun açtığı yolda bir toz tanesi ile aynı yönde yüzüyor.
export function yolculuk(m,t,el) {
  const d=m.d,{W,i,gece,dik,kaynak,olcek:s}=d
  const p=m.doluluk,son=m.doldu?m.t-m.doldu:0
  const goz=m.gozlem
  const a=d.aylar[goz.hedef??0]
  const isik=kar(.46,1,yum(.12,.38,p))
  const buyuk=dik?.197:.096
  let x,y,don=.12*sin(2.4*t),yon=a.x>kaynak.x?1:-1
  let boy=buyuk,alfa=.93*yum(.21,1.17,m.t)
  // Bir süre annesinin gölgesinde kalır. Halkada ilk kapıya yaklaşır.
  if(i===3) {
    x=gece?.728:.31;y=gece?.853:.854
    x+=.023*sin(m.t*.97);y+=.019*sin(t*1.32)
    if(!gece)don-=.174
  }else if(i===4){
    x=gece?.814:.146;y=gece?.307:.81
    x+=.028*sin(m.t*.81);y+=.029*sin(t*1.52)
  }else if(i===5){
    x=gece?.177:.754;y=gece?.414:.78
    x+=.021*cos(t*.84);y+=.015*sin(t*1.24)
  }else{
    // Son ışıklar yanana kadar merceğin ortasında tutulan küçük resim.
    const q=d.kara,v=1.31*m.t+1.29
    x=(q.x+q.r*.17*cos(v))/W;y=(q.y+q.r*.228*sin(v))*.001
    yon=gece?1:-1
    don=-.21*cos(v)+.053*sin(t*2)
    boy=q.r/W*(1.017+.062*sin(v))
    alfa*=.88+.12*sin(t*1.63)
  }
  const mesafe=Math.hypot((x-el.x)*W,(y-el.y)*1000)/s
  const ilgi=1-yum(30,230,mesafe)
  x+=ilgi*(el.x-x)*.25;y+=ilgi*(el.y-y)*.25
  let nefes=ilgi*.66,kapi=0
  const uyum=yum(.15,i===6?.446:.307,p)
  // Yeterli akış oluşana kadar örnekler değişebilir. Yavru
  // yola çıktığı an bir taneciği seçer ve sonuna kadar aynı izi izler.
  if(p>=.15&&!goz.secilen&&goz.yol)goz.secilen={ilk:goz.ilk,yol:goz.yol}
  const iz=goz.secilen
  if(iz){
    const u=.39*yum(.25,1,p)+.61*kis((p-.24)/.76)
    const ilk=iz.ilk&&u<.47
    const f=ilk?iz.ilk:iz.yol
    const b=iz.ilk?(ilk?kis(u/.456):kis((u-.488)/.512)):u
    const bas=i===3&&!iz.ilk?.206:i===6?.066:.135
    const bitir=i===6?.932:.864
    const v=kar(ilk?bas:iz.ilk?0:bas,ilk?1:bitir,b)
    const z=f(v),sol=f(v-.045),sag=f(v+.043)
    const yon1=d.kapi?(ilk?Math.sign(d.kapi[0].x-kaynak.x):Math.sign(a.x-d.kapi[1].x)):Math.sign(a.x-kaynak.x)
    const don1=Math.atan2((sag.y-sol.y)*1000*yon1,Math.abs(sag.x-sol.x)*W+16*s)
    const yuk=(i===6||i===5?-.043:i===4?.054:-.052)*(dik?.63:1)
    let pay=1
    if(iz.ilk){
      // Uçlar gerçekten ayrık. Kapı kapanırken kuyruk da küçülür,
      // arkadaki çıkışta önce ışığı, sonra yavruyu görürüz.
      pay=ilk?1-yum(.296,.46,u):yum(.482,.663,u)
      kapi=ilk?1-pay:pay-1
      boy*=.086+.914*pay
      alfa*=yum(.0,.42,pay)
    }
    const dal=sin(tam*.5*uyum)
    x=kar(x,z.x,uyum)
    y=kar(y,z.y+yuk*pay,uyum)-.041*dal
    if(i===6)boy=kar(boy,buyuk,uyum)
    if(uyum>.44)yon=yon1||yon
    don=kar(don,kis(don1,-1.21,1.21),uyum)
    boy*=1-.26*uyum+.09*dal
    if(!iz.ilk&&d.akis)nefes+=.82*(1-yum(.013,.12,Math.abs(v-.59)))
  }
  if(son>0){
    const ac=yum(.023,1.17,son)
    if(i===6){
      const q=d.kara
      x=kar(x,q.x/W,ac);y=kar(y,q.y*.001-.12,ac)-.128*sin(ac*Math.PI)
      boy*=1-ac*.89;don-=1.48*ac*yon
    }else{
      y-=.142*ac;x+=.073*yon*ac;boy*=1+ac*.44
      don=kar(don,-.81*yon,ac)
    }
    alfa*=1-yum(.38,1.08,son)
  }
  return {t,x,y,boy,yon,don,alfa,nefes,isik,kapi}
}
