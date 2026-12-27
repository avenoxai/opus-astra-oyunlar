import {palamar,yolVer,pervaneCiz} from './palamar.js'
import * as T from 'three'
import {mal,grup,kutu,ekle,PI,tohumlu,kirp,yumusak,kaydir} from './bicim.js'
import {bogazKur,bogazGuncelle,bogazCiz} from './bogaz.js'
import {bogazVapuru} from './vapur.js'
import {siluet} from './siluet.js'
import {rihtim} from './iskele.js'
import {siglik} from './siglik.js'
import {akintiKur,suAdim,suCiz} from './akinti.js'
import {kiyiKur,kiyiCiz} from './kiyi.js'
import {araclar} from './trafik.js'
import {suruKur,suruCiz,kanatSesi} from './suru.js'
import {koruKur,koruCiz} from './koru.js'
import {semtKur} from './semt.js'
import {yalisirasi} from './yali.js'
import {gecitler,kopruYolu} from './kopru.js'
import {kuleler} from './kule.js'
import {herBina,bolgeDurum,deniz,yukseklik} from './harita.js'

const {min,max,sin,cos,abs,sqrt,hypot}=Math
function mahalle(t){
  const g=grup()
  const duvar=mal(0xd1c9b5,.76,0,'cephe')
  const kiremit=mal(0x995540,.86,0,'cati')
  kutu(g,duvar,0,.29,0,1,1.42,1)
  if(t===3)return g
  if(t===2)kutu(g,mal(0x968673,.81),0,1,0,1.02,.034,1.02)
  else{
    const ge=new T.BufferGeometry()
    const w=.514,a=t===0?.218:.038
    const A=[-w,1,-w],B=[-w,1,w],C=[w,1,w],D=[w,1,-w],E=[-a,t===0?1.144:1.099,0],F=[a,t===0?1.144:1.099,0]
    ge.setAttribute('position',new T.Float32BufferAttribute([A,B,E,B,C,E,E,C,F,F,C,D,D,A,E,F,D,E].flat(),3))
    ge.computeVertexNormals();ekle(g,ge,kiremit)
  }
  if(t!==1)kutu(g,mal(0x87665a),t===0?.24:-.33,1.086,-.18,.078,.236,.066)
  return g
}
function temelKur(){
  const g=grup(),ras=tohumlu(91)
  const toprak=mal(0x4a3b30,.97,0,'tas'),siva=mal(0xc2b09a,.86,0,'tas'),tugla=mal(0x9c5a41,.9,0,'tas'),beton=mal(0x7d7468,.93,0,'tas')
  kutu(g,beton,0,-.1,0,1,.62,1)
  kutu(g,toprak,0,.215,0,.93,.06,.93)
  // Kırık duvar dipleri: her kenarda boyu değişen parçalar, içeride iki bölme
  for(const [x,z,d] of [[0,-.482,0],[0,.482,0],[-.482,0,1],[.482,0,1],[.1,0,1],[-.2,-.12,0]]){
    const ic=abs(x)<.4&&abs(z)<.4,n=ic?3:5
    for(let i=0;i<n;i++){
      if(ras()<.22)continue
      const h=(ic?.25:.4)+(ic?.6:1.25)*ras()**2,u=(i+.5)/n-.5,b=1/n*(.8+.2*ras()),e=ic?.62:1
      kutu(g,ras()<.4?tugla:siva,d?x:u*e+x,.2+h/2,d?u*e+z:z,d?.036:b*e,h,d?b*e:.036)
    }
  }
  for(let i=0;i<7;i++)kutu(g,ras()<.5?tugla:beton,(ras()-.5)*.8,.32,(ras()-.5)*.8,.04+.07*ras(),.18+.3*ras(),.04+.06*ras(),0,ras()*3)
  return g
}
function ortu(yer,tip,bol){
  const g=grup()
  ekle(g,new T.PlaneGeometry(2,2,bol,bol).rotateX(-PI/2),mal(yer,tip==='deniz'?.21:.91,0,tip))
  return g
}
export function kentKur(motor,kur){
  const {koy}=kur
  akintiKur(motor)
  motor.ekle('siglik',siglik())
  motor.ekle('temel',temelKur())
  suruKur(motor,kur)
  semtKur(motor)
  kiyiKur(motor,kur)
  const art={...siluet(),...rihtim(),...araclar(),...bogazVapuru(),...kuleler(),...gecitler(),deniz:ortu(0x286979,'deniz',178)}
  for(let i=0;i<4;i++)art['semt'+i]=mahalle(i)
  for(const [ad,g] of Object.entries(art))motor.ekle(ad,g)
  const ras=tohumlu(6812)
  const noktalar=bolgeDurum().noktalar
  kur.vapur=koy('vapur',-26,deniz,-194,53,13.2,54,'celik',{a:1.31,tur:'vapur',ana:true,cek:.22,sure:2.42,kiyi:true})
  kur.galata=koy('galata',0,yukseklik(0,noktalar.galata_kulesi[1])-.48,noktalar.galata_kulesi[1],65,47,223,'tas',{a:.71,tur:'galata',ana:true,cek:.19,sure:2.98,kiyi:true})
  const [kx,kz]=noktalar.kiz_kulesi
  kur.kiz=koy('kiz',kx,deniz,kz,47,34,159,'tas',{a:.63,cek:.19,sure:1.98,kiyi:true})
  const [x,z]=noktalar.bogaz_koprusu_orta
  kur.kopru=koy('kopru',x,deniz,z,1160,195,1784,'celik',{a:-.45,tur:'kopru',ana:true,cek:.19,sure:3.2,kiyi:true})
  kur.gecit=koy('galataKoprusu',-290,deniz,-486,370,44,121,'celik',{a:PI*.41,tur:'kopru',cek:.24,sure:2.34,kiyi:true})
  const ufaklar=[[-21,-147,1.08],[16,-164,-1.35],[42,-158,-.82],[126,-209,-.41],[71,-134,-.87],[-71,-154,-1.15],[-117,-162,-1.58],[-159,-263,-1.32],[-92,-389,-.81],[29,-381,-2.02],[84,-438,2.22],[-20,-526,.652],[46,-586,1.4]]
  kur.sandal=[]
  for(const [i,[x,z,a]] of ufaklar.entries()){
    const o=koy('taka',x,deniz,z,11.5,4.6,10.2,'ahsap',{a,s:.84+ras()*.31,sure:1.48,cek:.086,kiyi:true})
    palamar(kur,i,o)
  }
  for(const [x,z,a] of [[-51,-334,1.28],[173,-415,-2.03],[21,-568,-1.43],[-178,-600,1.1],[459,-315,2.26],[912,-204,-1.96],[2241,-2587,1.33],[3223,-2715,.12]]){
    koy('vapur',x,deniz,z,56,13.7,43,'celik',{a,s:.87+ras()*.18,sure:1.94,cek:.14,kiyi:true,tur:'vapur'})
  }
  kur.iskele=koy('iskele',21,0,-120,28,8.65,10,'ahsap',{a:0,sure:1.84,cek:.23,kiyi:true})
  koy('iskele',-63,0,-120,28,8.65,10,'ahsap',{s:.94,sure:1.71,cek:.24,kiyi:true})
  for(let i=-15;i<15;i++){
    const x=i*10+5
    koy('rihtim',x,0,-120,10,7.5,1.9,'tas',{sure:1.18,cek:.13,kiyi:true})
    if(i%4===1||i%4===-1)koy('balikci',x,0,-115.93,5.8,2.94,3.4,'ahsap',{sure:1.26,cek:.12,kiyi:true})
    if(i%3===0)koy('lambaAz',x+3,0,-118.5,3.75,1.64,1.35,'celik',{s:1.34,cek:.12,kiyi:true})
  }
  for(let i=0;i<15;i++){
    const x=44*cos(i*.84)+52*(i%2?1:-1)
    koy('duba',x,deniz,-170-i*31,2.7,1.07,1.7,'celik',{sure:.95,kiyi:true})
  }
  const anitlar=[]
  for(const [ad,konum,yon,boy] of [['ayasofya','ayasofya',-.56,84],['sultanahmet','sultanahmet',-.45,91],['ortakoy','ortakoy_camii',-.81,34]]){
    const [x,z]=noktalar[konum]
    const y=max(deniz,yukseklik(x,z))
    const a=koy(ad,x,y-.16,z,boy,boy*.59,boy*.78,'tas',{a:yon,cek:.21,kiyi:true,sure:2.23})
    anitlar.push(a)
  }
  bogazKur(motor,kur)
  const bos=(x,z,r)=>anitlar.some(o=>(x-o.x)**2+(z-o.z)**2<(o.boy*.79+r*.38)**2)
  const adalar=new Map()
  function ekleEv(ad,x,y,z,boy,w,kat,h,a){
    const buyuk=ad==='semt3'
    const e=koy(ad,x,y,z,boy,min(19,max(4,boy*.44)),sqrt(w*h*kat)*(buyuk?.034:.115),'tas',{a,sx:w,sy:kat,sz:h,eski:true,sure:1.12+ras()*.32,cek:.11+ras()*.1,kiyi:true})
    const m=Math.floor(x/160),n=Math.floor(z/160),k=m+10000*n
    if(!adalar.has(k))adalar.set(k,{x:m*160+80,z:n*160+80,nesneler:[]})
    adalar.get(k).nesneler.push(e)
  }
  herBina((x,z,a,w,h,yk,i)=>{
    if(abs(x)<168&&z>-121&&z<28)return
    if(hypot(x,z-kur.galata.z)<14+min(w,h)*.4)return
    const y=yukseklik(x,z)
    if(y<-.92||bos(x,z,max(w,h)))return
    const alan=w*h
    const kat=(yk?min(yk,35):0)||kirp(Math.round(1.44+ras()*3.19+Math.log2(alan)*.245+(z<-1210?.66:0)),2,8)*3.03
    const boy=kirp(Math.cbrt(alan*kat)*1.24,5,49)
    if(w<h){const m=w;w=h;h=m;a+=PI/2}
    ekleEv('semt'+(ras()<.19?2:ras()<.58?1:0),x,y-.38,z,boy,w*.953,kat,h*.954,a)
  })
  // İz sınırının dışındaki tepelerde, yolların çevresinde düşük ayrıntılı mahalleler.
  for(let iz=-10;iz<=7;iz++){
    for(let ix=-6;ix<=15;ix++){
      const x0=ix*510,z0=iz*510
      if(hypot(x0-2520,z0+1490)>5840)continue
      const yon=.24+ras()*.79,c=cos(yon),sn=sin(yon)
      const aralik=54+ras()*26
      for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){
        const x=x0+(u*c-v*sn)*aralik+ras()*14
        const z=z0+(u*sn+v*c)*aralik+ras()*12
        if(abs(x-x0)>239||abs(z-z0)>237)continue
        if(x>-1150&&x<1350&&z>-1970&&z<730)continue
        const h=yukseklik(x,z)
        if(h<.42||h>202||bos(x,z,40)||ras()>.8-.5*yumusak(92,202,h))continue
        if(kur.gokdelenler.some(p=>(p.x-x)**2+(p.z-z)**2<2140))continue
        const merkez=yumusak(2660,3920,-z)*yumusak(820,1970,x)*yumusak(4880,3360,x)
        const kat=10+ras()*19+(ras()>.82?1:0)*merkez*(33+ras()*102)
        const w=20+ras()*21,d=11+ras()*12
        ekleEv('semt3',x,h-1.92,z,max(w,kat),w,kat,d,yon+PI/2*Number(ras()>.58))
        if(ras()>.54&&yukseklik(x+sn*26,z+c*26)>.22)
          ekleEv('semt3',x+sn*26,h-3,z+c*26,w,w*.89,kat*.71,13,yon)
      }
    }
  }
  kur.adalar=Array.from(adalar.values())
  // Bir sokak adasını tek küreyle ele. Kule ve eğimli tabanların
  // kutularını da içine alacak yarıçapı kuruluşta bir kere hesapla.
  for(const a of kur.adalar){
    let dip=Infinity,tepe=-Infinity
    for(const e of a.nesneler){
      dip=min(dip,e.y-.42*e.sy)
      tepe=max(tepe,e.y+1.23*e.sy)
    }
    a.y=(dip+tepe)*.5
    a.r=0
    for(const e of a.nesneler){
      const en=hypot(e.x-a.x,e.z-a.z)+.56*hypot(e.sx,e.sz)
      a.r=max(a.r,hypot(en,(tepe-dip)*.5))
    }
  }
  yalisirasi(motor,kur)
  koruKur(motor,kur)
}

export function kentGuncelle(s,kur,ses){
  if(ses)suAdim(s)
  if(ses&&Math.round((s.t-kur.galata.bas)*60)===1)kanatSesi(s,kur,ses)
  if(ses&&kur.kopru.bas<Infinity){
    const t=s.t-kur.kopru.bas
    if(t<1.5){
      for(const [an,guc,yan] of [[.75,.72,-.12],[.96,.85,.28],[1.18,.77,-.59],[1.42,1,.71]]){
        if(t+1e-7>=an&&t+1e-7<an+1/60)ses.olay('halat',guc,yan)
      }
    }
  }
  if(s.cap>10&&s.kiyi<0&&ses)s.kiyi=s.t
  const v=kur.vapur
  if(ses&&Math.round((s.t-v.bas)*60)===34&&s.cap<112)
    ses.olay('serpinti',yumusak(112,31,s.cap),.62)
  bogazGuncelle(s,kur)
  yolVer(s,kur,!!ses)
  const t=s.kiyi<0?0:max(0,min(s.t,v.bas)-s.kiyi)
  const u=t*4.32
  v.x=s.vx1=-26+sin(u/47)*47
  v.z=s.vz1=-194+6.8*sin(u/27)
  v.a=s.va=1.27+.213*sin(t*.27)
  if(ses&&s.kiyi>=0&&Math.round((s.t-s.kiyi)*60)===48)
    ses.olay('vapur',.87,kirp((v.x-s.x)/78,-.81,.81))
  s.viz=yumusak(2,10,s.cap)*(1-yumusak(90,280,s.cap))*(1-yumusak(.22,1.16,s.t-v.bas))
}
export function kentCiz(s,kur,koy,toz){
  const d=s.cap
  if(d<2.3)return
  kiyiCiz(s,koy)
  koruCiz(s,kur,koy)
  const en=7.64*max(d,s.capAsil||d)
  koy('deniz',s.x,0,s.z,0,en,1,en)
  suCiz(s,koy,toz)
  suruCiz(s,kur,koy)
  bogazCiz(s,kur,toz)
  pervaneCiz(s,kur,toz)
  kopruTrafik(s,kur.gecit,koy,true)
  kopruTrafik(s,kur.kopru,koy,false)
  const b=kur.kopru
  const aski=((s.t-b.bas)/b.sure-b.cek)/(1.-b.cek)
  if(aski>.021&&aski<.651)toz(20,b.x,b.y,b.z,b.boy,314,aski)
  const v=kur.vapur
  const gerilim=(s.t-v.bas)/v.sure
  if(gerilim>0&&gerilim<.96&&d<112)
    toz(19,v.x,deniz,v.z,v.boy,299,gerilim,v.a,.78,1.19,1.44,.97)
  if(d>6&&d<90&&s.viz>.02){
    toz(13,v.x,v.y,v.z,7,380,s.vapurYas,v.a,v.id,0,0,s.viz)
  }
}

function kopruTrafik(s,b,koy,kisa){
  const mesafe=hypot(s.x-b.x,s.z-b.z)
  if(mesafe>18*s.cap+b.boy||s.cap>1370)return
  const yas=(s.t-b.bas)/b.sure
  if(yas>=1)return
  const fren=yas>0?1.-Math.exp(-3.1*(s.t-b.bas)):0
  const t=min(s.t,b.bas)+(kisa?0:fren*.32)
  const a=kirp((yas-b.cek)/(1-b.cek)),it=yas>0&&yas<b.cek?yas/b.cek:0
  const c=cos(b.a),sn=sin(b.a)
  const genis=kisa?486:1530
  const yakin=mesafe<400&&s.cap<95
  for(const yon of [-1,1]){
    const serit=kisa?[5.5,8.9,12.2]:[2.2,5.7,9.2]
    for(let u=0;u<3;u++){
      const hiz=kisa?9.6-u*.8:19.9-u*1.5
      const say=kisa?12:27
      for(let i=0;i<say;i++){
        const z=yon*serit[u]
        const k=(i*47+u*113+73*yon+439)%29
        const x=yon*((genis*(i+(k%9)*.049)/say+(u*139+k*1.1)+t*hiz)%genis-genis*.5)
        const y=kisa?9:kopruYolu(x)
        const boy=k%9===0?2.53:k%4===0?1.3:1.
        const ad=yakin?(boy>2?'otobus':boy>1?'minibus':k%3?'otomobil':'taksi'):'trafikAz'
        koy(ad,b.x+x*c+z*sn,b.y+y+.024,b.z-x*sn+z*c,b.a+yon*PI/2,1,yakin?1:sqrt(boy),yakin?1:boy,a,b.id,b.m,b.boy,it,kisa?0:yon*x*.00005,0,b.y)
      }
    }
  }
}
