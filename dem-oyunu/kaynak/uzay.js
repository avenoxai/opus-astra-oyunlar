import * as T from 'three'
import {kirp,kaydir,yumusak,grup,mal,ekle,tohumlu,TAU} from './bicim.js'
import {uydular} from './uydu.js'
import {ayKuresi} from './ay.js'
import {regolit} from './regolit.js'

const {max,min,sin,cos,log,hypot,sqrt,PI}=Math
export const yerR=6371000,ayR=1737400
const genis=(a,b,x)=>yumusak(log(a),log(b),log(max(.001,x)))
const evre=(s,o)=>kirp(((s.t-o.bas)/o.sure-o.cek)/(1-o.cek))
export function uzayKur(motor,k){
  const koy=k.koy
  // Büyük ölçekteki her kütlenin de diğer nesneler gibi eşiği ve
  // konumu var. Atmosfer ve kıyılar yüzey gölgelendiricisinde çizilir.
  k.istanbul=koy('istanbul',5350,0,-2555,6840,940,24100,'tas',{tur:'sokak',ana:true,cek:.16,sure:1.96,ucus:true})
  k.bulut=koy('bulut',49700,16100,-11200,55000,17500,208000,'su',{tur:'uzay',ana:true,cek:.17,sure:1.94,ucus:true})
  k.kusak=koy('kusak',450000,317000,-77500,274000,149000,1430000,'uzay',{tur:'dunya',ana:true,cek:.15,sure:2.31,ucus:true})
  k.ay=koy('ay',6620000,3370000,-1080000,2*ayR,995000,4320000,'uzay',{tur:'ay',ana:true,cek:.211,sure:5.16,ucus:true})
  k.gokCisimleri=[k.istanbul,k.bulut,k.kusak,k.ay]
  for(const [ad,g] of Object.entries(uydular()))motor.ekle(ad,g)
  const hucreler=[]
  motor.ekle('ay',ayKuresi(253,6,hucreler))
  motor.ekle('regolit',regolit(hucreler))
  const ras=tohumlu(78826)
  // Ay'ın çevresinde avlanacak göktaşları: üç kuşak, küçükten büyüğe.
  // Küçükler öbek öbek durur, bir çekimde birkaçı birden gelir; irileri aralarda.
  const uz=k.uzayYem=[],zr=tohumlu(9071)
  const kaya=(kat,x,z,no)=>{
    const boy=[3.2e5,7.8e5,1.45e6][kat]*(.8+.45*zr())
    const o=koy('gokTasi'+(kat===0?2+no%3:no%2),x,k.ay.y+(zr()-.5)*2e5,z,boy,boy*[1.05,1.05,1.1][kat],1,'uzay',{s:boy*.5,besin:[.1,.34,.85][kat]*4.9e11,a:zr()*TAU,sure:1.1,cek:.08,uzayda:true,don:.1+zr()*.4})
    uz.push(o)
  }
  for(let i=0;i<11;i++){
    // İlk öbek deliğin girdiği yerin hemen yanında, sonrakiler Ay'ı dolanır.
    const a=2.36+i*TAU/11,r=[3.0e6,4.3e6,2.6e6][i%3],ox=k.ay.x+cos(a)*r,oz=k.ay.z+sin(a)*r
    for(let j=0;j<5;j++){const b=j*2.4+zr(),u=(.12+.3*sqrt(j/5))*1.5e6;kaya(0,ox+cos(b)*u,oz+sin(b)*u*.8,i+j)}
    const c=a+PI/11,q=[4.4e6,2.9e6,3.7e6][i%3]
    if(i%5===3)kaya(2,k.ay.x+cos(c)*4.9e6,k.ay.z+sin(c)*4.9e6,i)
    else kaya(1,k.ay.x+cos(c)*q,k.ay.z+sin(c)*q,i)
  }
  for(let i=0;i<5;i++){
    const g=grup(),geo=new T.IcosahedronGeometry(1,i<2?2:0)
    const p=geo.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      const r=.83+.12*cos(7*x+12*y+i)+.12*sin(4*y+7*z+i*3.)+.16*cos(3.8*x+2.6*y-2.*z+i)
      p.setXYZ(j,x*r,y*r,z*r)
    }
    geo.computeVertexNormals()
    ekle(g,geo,mal([0x807974,0xc3b19a,0xc8a88b,0x6a6b69,0xadbec8][i],.91,.07,'uzayTasi'))
    motor.ekle('gokTasi'+i,g)
  }
  k.kayalar=Array.from({length:386},(_,i)=>{
    const a=ras()*TAU,b=(ras()-.5)*69700
    const r=201000+ras()*238000
    const x=cos(a)*r,z=sin(a)*r
    const y=b+x*.31-z*.21
    const s=2400+ras()**5*14400
    return {x,y,z,s,k:s*(.55+.41*ras()),l:s*(.54+.72*ras()),a,b:ras(),h:ras(),id:i+770,ad:'gokTasi'+(s>10300?i%2:2+i%3)}
  })
}
export function ucusHizi(s,k){
  const d=s.cap
  const agir=genis(812,4200,d)
  const slow=genis(155000,1140000,d)
  const dur=yumusak(.0,.82,s.t-k.ay.bas)
  const akis=1+.54*yumusak(.47,1.15,d)+.32*yumusak(11,29,d)-.02*yumusak(124,235,d)-.53*yumusak(779,3140,d)
  return kaydir(1.46+1.28*yumusak(112,268,d),1.86-.68*slow,agir)*akis*(1.-dur)
}
export function ucusYon(s,k){
  let hedef=k.kopru
  if(hedef.bas!==Infinity){
    hedef=k.gokCisimleri.find(o=>o.bas===Infinity)
    if(!hedef)return
  }
  if(hypot(s.x-hedef.x,s.z-hedef.z)<s.cap*1.14)return
  const delta=Math.atan2(s.x-hedef.x,s.z-hedef.z)-s.rota
  s.rota+=kirp(Math.atan2(sin(delta),cos(delta))*.024,-.014,.014)
}
export function ucusYukseklik(s){
  return genis(940,24000,s.cap)*.66+genis(26000,915000,s.cap)*.94
}
export function ucusAdim(s,k,ses){
  if(!s.sinyal&&s.cap>86600&&k.kusak.bas===Infinity&&hypot(s.x-k.kusak.x,s.z-k.kusak.z)<5.1*s.cap){
    s.sinyal=1
    ses.olay('sinyal',.62,.57)
  }
  if(k.ay.bas===Infinity)return
  const yas=s.t-k.ay.bas
  if(yas>=k.ay.sure*(k.ay.cek+.016)&&!s.catladi){
    s.catladi=1
    ses.olay('yarilma',.94,.48)
  }
  if(yas>3.806&&!s.kutup){
    s.kutup=1
    ses.olay('kutup',.89,-.42)
  }
  if(yas>k.ay.sure-.18&&!s.bitirdi){
    s.bitirdi=1
    ses.olay('son',.79)
  }
}
// Gökyüzü gölgelendiricilerinin okuduğu evreler. Göz ayrı hesaplanır.
export function uzayAlanlari(s,k){
  const d=s.cap
  s.uzay=genis(1350,79200,d)
  s.irtifa=genis(8900,1.46e6,d)
  s.havaKopu=evre(s,k.bulut)
  s.sehirKopu=evre(s,k.istanbul)
  s.kusakKopu=evre(s,k.kusak)
  s.ayKopu=evre(s,k.ay)
  s.ayYasi=max(0,s.t-k.ay.bas)
  s.son=yumusak(3.77,5.84,s.ayYasi)
}
export function ucusBak(s,k,oran=16/9){
  const d=s.cap
  s.uzay=genis(1350,79200,d)
  s.irtifa=genis(8900,1.46e6,d)
  s.havaKopu=evre(s,k.bulut)
  s.sehirKopu=evre(s,k.istanbul)
  s.kusakKopu=evre(s,k.kusak)
  s.ayKopu=evre(s,k.ay)
  s.ayYasi=max(0,s.t-k.ay.bas)
  s.son=yumusak(3.77,5.84,s.ayYasi)
  if(d<940)return
  const m=s.kamera
  const en=genis(1200,28000,d)
  const gun=genis(6000,178000,d)
  const yo=genis(69000,780000,d)
  const dogus=genis(246000,1130000,d)
  const dolun=dogus*(1-yumusak(2.71,4.39,s.ayYasi))
  // Dikey kadrajda yörüngeye yukarıdan bak. Ay, sağ kenarın
  // dışında kalmak yerine oyuncunun üstünde yükselir.
  const portre=1-yumusak(.465,1.47,oran)
  const dar=portre*dolun
  const bak=.16*gun+.159*yo+.518*dolun-.591*dar
  // Son Ay parçalarından sonra iki gökcisminin arasındaki çizgiyi
  // geniş kadrajın köşegenine yatır. Dikeyde üst üste kalırlar.
  const son=s.son*yumusak(.676,1.536,oran)
  const yan=d*(.19*gun+.64*dolun-.632*dar-.679*s.son+.21*son)
  m.uzak+=-.48*en+.76*yo-.47*dolun-.78*s.son
  m.egim-=.21*en+.398*gun+.063*yo-.135*s.son
  m.yat=-.86*son
  m.uzak+=.08*son
  m.don+=bak+2.04*s.son+.52*son
  m.egim+=.15*yo+.32*s.son+.456*dar-.071*son
  m.x+=cos(m.don)*yan
  m.z-=sin(m.don)*yan
  m.y+=d*(.088*gun+.139*dolun+.692*dar-.889*s.son-.081*son)
  if(dolun>0){
    const dx=k.ay.x-s.x,dz=k.ay.z-s.z,dy=k.ay.y-s.y
    const l=hypot(dx,dz)
    const w=dolun*yumusak(6220000,3990000,l)
    const hedef=Math.atan2(-dx,-dz)+1.549-1.477*portre+.287*yumusak(.23,3.81,s.ayYasi)
    const fark=hedef-m.don
    m.don+=w*Math.atan2(sin(fark),cos(fark))
    m.egim=kaydir(m.egim,.18+.928*portre+.112*yumusak(.4,3.4,s.ayYasi),w)
    const mes=4.72+3.82*portre-.23*yumusak(.14,1.98,s.ayYasi)
    m.uzak=kaydir(m.uzak,mes,w)
    // İki kürenin arasındaki ortak noktaya bak. Yakın taraftaki kaya
    // şeritlerini izlemek için görüşü az miktarda karadeliğe kaydır.
    const ay=.458-.147*yumusak(2.37,4.,s.ayYasi)
    m.x=kaydir(m.x,s.x+ay*dx,w)
    m.z=kaydir(m.z,s.z+ay*dz,w)
    m.y=kaydir(m.y,s.y+ay*dy+.086*d,w)
  }
}
// Görüntü ile dokunma alanı tek yörünge izler.
export function uyduKonumu(s,o){
  const giro=sin(.581*s.t),ust=yumusak(126000,209000,s.cap)
  return {giro,x:o.x-127000,y:o.y+164000+40400*giro+112500*ust,z:o.z+221000+66500*giro+96500*ust,
    sx:o.x+139600,sy:o.y+139696,sz:o.z-396000}
}
export function uzayCiz(s,k,koy,toz){
  const d=s.cap
  if(d<930)return
  if(s.sehirKopu>0&&s.sehirKopu<1){
    const o=k.istanbul
    toz(15,o.x,o.y,o.z,6900,57,s.sehirKopu,1,3.87,1.92,.54,.9)
    toz(15,o.x,o.y,o.z,13900,87,s.sehirKopu,1,1.17,2.21,4.61,.79)
  }
  if(d>2100&&s.havaKopu<1){
    const o=k.bulut
    toz(16,o.x,o.y,o.z,o.boy,237,s.havaKopu,1,.73,.81,1.05,genis(3600,18000,d))
    if(s.havaKopu>0)toz(15,o.x,o.y,o.z,o.boy,151,s.havaKopu,1,1.82,3.89,7.,.86)
  }
  if(d<39100)return
  if(s.kusakKopu<1){
    const o=k.kusak
    const kop=s.kusakKopu
    const yak=genis(45600,104000,d)
    const dal=s.t*.56
    const co=cos(dal*.076),si=sin(dal*.076)
    for(const a of k.kayalar){
      const x=co*a.x+si*a.z,z=co*a.z-si*a.x
      const y=a.y+cos(dal+a.h*3.)*40700
      const t=yumusak(.19*a.h,.74+.26*a.b,kop)
      const r=yak*(1-yumusak(.72,1,t))
      if(r<.001)continue
      koy(a.ad,o.x+x,o.y+y,o.z+z,a.a+dal*a.h,a.s*r,a.k*r,a.l*r,t,a.id,3,a.s*2,0,a.b*dal,a.h*7.+dal*.39)
    }
    const {giro,x,y,z,sx,sy,sz}=uyduKonumu(s,o)
    const r=(.4+.6*yak)*17350
    const bol=kirp((s.t-o.bas)/1.363)
    const a=-1.32+.32*giro,rx=.14+giro*.15,rz=-.44+.15*cos(s.t*.9)
    koy('uydu',x,y,z,a,r,r,r,bol,1002,4,20*r,0,rx,rz)
    if(bol>.189&&bol<.637)toz(26,x,y,z,r,329,bol,1,rx,rz,a)
    const u=r*.74
    koy('sonda',sx,sy,sz,-.56+giro*.7,u,u,u,kop,1003,4,7*u,0,.32,-.53)
    if(kop>0){
      toz(15,o.x,o.y,o.z,475000,241,kop,1,3.,2.39,1.81,.68)
    }
  }
  const o=k.ay
  if(s.ayKopu<1){
    const t=s.ayKopu
    const gel=Math.max(yumusak(-.04,o.sure*o.cek,s.t-o.bas),o.bas===Infinity?.85*(o.ger||0):0)
    const don=-1.412+.034*sin(s.t*.135)
    koy('ay',o.x,o.y,o.z,don,ayR,ayR,ayR,t,o.id,9,o.boy,gel)
    if(t>0){
      koy('regolit',o.x,o.y,o.z,don,ayR,ayR,ayR,t,o.id,9,o.boy,gel)
      toz(22,o.x,o.y,o.z,ayR,791,t,don,.41,.397,.394,.72)
      toz(21,o.x,o.y,o.z,ayR,712,t,don,.78,.71,.62,.94)
      toz(15,o.x,o.y,o.z,ayR*1.32,773,t,1,2.28,1.17,.65,.64)
    }
  }
}
