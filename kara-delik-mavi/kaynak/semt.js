import * as T from 'three'
import {ekle,grup,kutu,mal} from './bicim.js'

// Uzak evlerle aynı duvar, saçak çizgisi, mahya uçları ve pencere koordinatları.
const evler=[
  ['semtCifte','semtAlinlik','semtFener'],
  ['semtKursun','semtKalkan'],
  ['semtRevak','semtTeras']
]

export function semtSec(o,uz,d){
  if(d>212||uz>498)return o.ad
  const tohum=Math.imul(o.id,2654435769)>>>16
  // Çatı düzlemindeki gerçek boyutu ve kameraya uzaklığı esas al. Komşu
  // damların ayrıntı sınırını biraz dağıt, geri sararken aynı noktada değişsin.
  const boy=.44*o.sx+.26*o.sz+.20*o.sy+.10*o.boy
  const erim=Math.min(24,boy)*19+27+(tohum&31)
  if(uz>erim)return o.ad
  const adlar=evler[o.ad.charCodeAt(4)-48]
  return adlar[(tohum>>5)%adlar.length]
}

export function semtKur(motor){
  const cephe=mal(0xd1c9b5,.76,0,'cephe'),kiremit=mal(0x995540,.86,0,'cati')
  const sirt=mal(0xbd7353,.78,0,'cati'),zemin=mal(0x968673,.81)
  const kesme=mal(0xd3bfa0,.79),tas=mal(0xb09a83,.81),somaki=mal(0x927661,.88)
  const tugla=mal(0x87665a,.84),kizil=mal(0x934d39,.83),toprak=mal(0xb26546,.79)
  const kursun=mal(0x52616a,.58,.36),bakir=mal(0x4f7976,.54,.29)
  const demir=mal(0x31373c,.55,.4),ahsap=mal(0x4f3528,.74),is=mal(0x211d1a,.88)
  const cam=mal(0x294653,.23,.37),aydinlik=mal(0x64808a,.31,.3)
  const lamba=mal(0xffad5c,.39,.08,'',.43),pencere=mal(0xe9ac67,.34,.13,'',.19)
  const w=.514
  function bina(t,tip){
    const g=grup(),yuzler=new Map()
    const yarim=t===0?.218:.038,yuk=t===0?.144:.099
    const silme=[kesme,tas,somaki][tip]
    const ortada=tip===0||t===0&&tip===1
    kutu(g,cephe,0,.29,0,1,1.42,1)
    // Her küçük döşeme parçasının iki üçgeni birlikte kopar.
    function yuz(m,a,b,c,d){
      let v=yuzler.get(m)
      if(!v)yuzler.set(m,v={p:[],k:[]})
      const pay=d?.25:1/3
      const orta=a.map((x,i)=>(x+b[i]+c[i]+(d?d[i]:0))*pay)
      v.p.push(...a,...b,...c)
      if(d)v.p.push(...a,...c,...d)
      for(let i=0;i<(d?6:3);i++)v.k.push(...orta)
    }
    // Dikdörtgen kuşağın üst ve alt köşeleri. Silmelerde açı, parapette
    // içe dönüş, bacalarda kademeli taş başlık için aynı kesit kullanılır.
    function sira(y,r,q=r,x=0,z=0){
      return [[x-r,y,z-q],[x-r,y,z+q],[x+r,y,z+q],[x+r,y,z-q]]
    }
    function bant(m,a,b){
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        yuz(m,a[i],a[j],b[j],b[i])
      }
    }
    function blok(m,x,z,alt,ust,r,q){
      const tavan=sira(ust,r,q,x,z)
      bant(m,sira(alt,r,q,x,z),tavan)
      yuz(m,...tavan)
    }
    function yon(s){
      return (x,y,z)=>[s*x,y,s*z]
    }
    function levha(m,p,x,z,y,u,r){
      yuz(m,p(x-r,y,z),p(x+r,y,z),p(x+r,u,z),p(x-r,u,z))
    }
    function kapi(s,x){
      const p=yon(s),r=tip===1?.093:.076
      const cap=.166
      // Derin taş söve, çift kanat ve aydınlık. Tepe profili girişe gölge verir.
      levha(silme,p,x,.508,-.024,cap,r)
      levha(ahsap,p,x,.511,-.024,.139,r*.71)
      levha(lamba,p,x,.514,.113,.132,r*.58)
      levha(demir,p,x,.515,-.024,.112,.004)
      for(const u of [-1,1]){
        const c=x+r*u
        yuz(tas,p(c,-.024,.499),p(c,-.024,.508),p(c,cap,.508),p(c,cap,.499))
      }
      levha(kesme,p,x,.531,.146,cap,r+.015)
      yuz(tas,p(x-r-.015,cap,.531),p(x+r+.015,cap,.531),p(x+r+.015,cap,.499),p(x-r-.015,cap,.499))
      for(const u of [-1,1]){
        const c=x+u*(r+.015)
        yuz(silme,p(c,.146,.531),p(c,cap,.531),p(c,cap,.499),p(c,.146,.499))
      }
      if(tip!==2)yuz(silme,p(x-r,cap,.506),p(x+r,cap,.506),p(x,cap+.042,.506))
    }
    function vitrin(s,x,r){
      const p=yon(s)
      levha(tas,p,x,.506,-.011,.159,r+.013)
      levha(ahsap,p,x,.509,-.011,.147,r)
      for(const u of [-1,1]){
        levha(u===s?cam:aydinlik,p,x+u*r*.48,.511,.022,.102,r*.433)
        levha(u===s?lamba:cam,p,x+u*r*.48,.511,.107,.136,r*.433)
      }
      const a=x-r-.009,b=x+r+.009
      yuz(tip===0?bakir:kursun,p(a,.14,.54),p(b,.14,.54),p(b,.162,.501),p(a,.162,.501))
      levha(demir,p,x,.54,.127,.14,r+.009)
    }
    function cumba(s,x,r){
      const p=yon(s),dip=t===1?.554:.344,ust=.854
      // Kademeli konsol, ahşap doğrama ve çinko başlık.
      const c=tip===0?tugla:tas
      levha(c,p,x,.544,dip,ust,r)
      for(const u of [-1,1]){
        const a=x+u*r
        yuz(somaki,p(a,dip,.499),p(a,dip,.544),p(a,ust,.544),p(a,ust,.499))
        yuz(tas,p(a,dip-.056,.499),p(a,dip,.544),p(a,dip,.499))
      }
      yuz(tas,p(x-r,dip-.056,.499),p(x+r,dip-.056,.499),p(x+r,dip,.544),p(x-r,dip,.544))
      const kat=t===1?1:2,h=(ust-dip)/kat
      for(let j=0;j<kat;j++){
        const y=dip+h*j
        levha(demir,p,x,.546,y+.035,y+h-.03,r*.855)
        for(const i of [-1,0,1])
          levha(i===j?pencere:cam,p,x+r*i*.54,.548,y+.043,y+h-.039,r*.23)
        levha(kesme,p,x,.55,y+.016,y+.033,r*1.05)
      }
      yuz(kursun,p(x-r-.01,ust,.554),p(x+r+.01,ust,.554),p(x+r+.01,ust+.03,.499),p(x-r-.01,ust+.03,.499))
    }
    function cepheler(){
      const dis=t===2?.51:w
      bant(silme,sira(.949,.5),sira(.974,dis))
      bant(somaki,sira(.974,dis),sira(t===2?.983:.985,dis))
      if(t!==2)bant(demir,sira(.985,dis),sira(1,dis))
      bant(tas,sira(.018,.506),sira(.04,.5))
      for(const s of [-1,1]){
        const p=yon(s)
        // Dar köşe taşları, enine ve boyuna cephede birleşir.
        for(const u of [-1,1]){
          levha(silme,p,u*.488,.503,.012,.957,.015)
          const x=u*.503
          yuz(silme,p(x,.012,.473),p(x,.012,.503),p(x,.957,.503),p(x,.957,.473))
        }
        const x=ortada?0:tip===1?-.286:.242
        if(s===1)kapi(s,x)
        else{
          levha(somaki,p,-x,.506,-.024,.155,.078)
          levha(demir,p,-x,.51,-.024,.14,.063)
          levha(cam,p,-x,.513,.092,.128,.055)
        }
      }
      if(ortada){
        for(const u of [-1,1])vitrin(1,u*.286,.122)
      }else vitrin(1,tip===1?.134:-.16,.188)
      if(tip===0&&t!==2)cumba(1,0,.12)
      else if(tip===1&&t!==0)cumba(-1,.186,.094)
      else{
        const p=yon(1)
        for(const u of [-1,1]){
          const x=u*(tip===1?.198:.39)
          levha(silme,p,x,.51,.178,.956,.016)
          levha(kesme,p,x,.515,.904,.95,.028)
        }
        vitrin(-1,tip===1?-.274:.274,.135)
      }
    }
    function baca(x,z,y,r,q,cift=false){
      const taban=sira(y-.026,r,q,x,z)
      const dis=sira(y-.016,r+.009,q+.009,x,z)
      const bas=sira(y,r+.009,q+.009,x,z)
      bant(cift?kizil:tugla,sira(t===2?1.015:1,r,q,x,z),taban)
      bant(tas,taban,dis)
      bant(cift?toprak:somaki,dis,bas)
      yuz(tas,...bas)
      if(cift){
        for(const u of [-1,1]){
          const a=x+u*r*.52
          const pot=sira(y+.032,r*.34,q*.53,a,z)
          bant(toprak,sira(y,r*.39,q*.59,a,z),pot)
          yuz(is,...pot)
        }
      }else yuz(is,...sira(y+.001,r*.69,q*.67,x,z))
    }
    function mahya(a,b,r){
      const x=b[0]-a[0],z=b[2]-a[2],k=r/Math.hypot(x,z)
      const kenar=([px,y,pz],u)=>[px-u*z*k,y+(u?-.004:.01),pz+u*x*k]
      for(const u of [-1,1])yuz(sirt,kenar(a,u),kenar(b,u),kenar(b,0),kenar(a,0))
    }
    function kirma(){
      const [a,b,c,d]=sira(1,w),e=[-yarim,1+yuk,0],f=[yarim,1+yuk,0]
      yuz(kiremit,a,b,e)
      yuz(kiremit,b,c,f,e)
      yuz(kiremit,c,d,f)
      yuz(kiremit,d,a,e,f)
      mahya(e,f,.013)
      for(const i of [a,b,c,d])mahya(i,i[0]<0?e:f,.011)
    }
    const egim=z=>1+yuk*(1-z/w)
    function isiklik(s,x,z,r,l,mat){
      // Eğim boyunca oturan dökme demir ve camlı çatı ışıklığı.
      const p=yon(s)
      function plaka(m,a,b,c,d,y){
        yuz(m,p(a,egim(c)+y,c),p(b,egim(c)+y,c),p(b,egim(d)+y,d),p(a,egim(d)+y,d))
      }
      plaka(demir,x-r,x+r,z+l,z-l,.008)
      for(const u of [-1,1]){
        const a=x+u*r*.465
        plaka(u>0?cam:mat,a-r*.38,a+r*.38,z+l*.85,z-l*.85,.011)
      }
    }
    function catiKati(s,x,r,z,mat,besik){
      const p=yon(s),h=egim(z),omuz=h+yuk*.38,tepe=omuz+(besik?.036:.008)
      const ic=w*(1-(omuz-1)/yuk),son=Math.max(0,w*(1-(tepe-1)/yuk))
      const l=x-r,a=x+r
      levha(silme,p,x,z,h-.008,omuz,r)
      levha(ahsap,p,x,z+.003,h+.004,omuz-.006,r*.84)
      for(const u of [-1,1]){
        const q=x+u*r*.395
        levha(u<0?mat:cam,p,q,z+.005,h+.01,omuz-.013,r*.34)
        const i=x+u*r
        yuz(tas,p(i,h,z),p(i,omuz,z),p(i,omuz,ic))
      }
      if(besik){
        yuz(kesme,p(l,omuz,z),p(a,omuz,z),p(x,tepe,z))
        for(const u of [-1,1]){
          const i=x+u*(r+.01)
          yuz(kiremit,p(i,omuz,z+.018),p(x,tepe,z+.018),p(x,tepe,son),p(i,omuz,ic))
        }
      }else{
        yuz(kursun,p(l-.008,omuz,z+.018),p(a+.008,omuz,z+.018),p(a+.008,tepe,son),p(l-.008,tepe,son))
      }
    }
    function alinlik(s,x,r){
      const p=yon(s)
      const orta=1.134,l=x-r,a=x+r
      yuz(silme,p(l,.986,.519),p(a,.986,.519),p(x,orta,.519))
      yuz(somaki,p(l+.033,1.004,.521),p(a-.033,1.004,.521),p(x,orta-.026,.521))
      levha(ahsap,p,x,.523,1.012,1.063,r*.29)
      for(const u of [-1,1]){
        levha(cam,p,x+u*r*.125,.525,1.018,1.056,r*.097)
        const i=x+u*r
        yuz(kesme,p(i,.986,.528),p(x,orta,.528),p(x,orta+.009,.528),p(i,.995,.528))
        yuz(kiremit,p(i,.995,.528),p(x,orta+.009,.528),p(x,orta+.009,0),p(i,.995,.494))
      }
    }
    function egimli(){
      kirma()
      if(t===0){
        baca(.24,-.18,tip===2?1.188:1.204,.039,.033,tip===2)
        if(tip===0){
          for(const x of [-.214,.214])catiKati(1,x,.079,.41,x<0?pencere:cam,true)
          isiklik(-1,.114,.275,.097,.092,aydinlik)
        }else if(tip===1){
          alinlik(1,0,.209)
          catiKati(-1,.21,.124,.409,aydinlik,false)
          baca(-.338,.159,1.157,.027,.031)
        }else{
          catiKati(-1,.133,.162,.386,pencere,false)
          isiklik(1,-.258,.304,.068,.107,aydinlik)
          isiklik(1,-.092,.304,.068,.107,cam)
          isiklik(1,.23,.305,.098,.086,cam)
        }
      }else if(tip===0){
        catiKati(-1,0,.135,.402,aydinlik,false)
        isiklik(1,.122,.31,.071,.089,cam)
        baca(-.216,.184,1.133,.043,.031,true)
      }else{
        catiKati(1,.018,.105,.449,pencere,true)
        catiKati(-1,.093,.073,.457,cam,true)
        baca(.255,-.135,1.14,.033,.028)
        baca(-.248,.123,1.128,.024,.027)
      }
    }
    function teras(){
      kutu(g,zemin,0,1,0,1.02,.034,1.02)
      const u=sira(1.057,.506),v=sira(1.057,.481)
      bant(silme,sira(1.017,.506),u)
      bant(kesme,u,v)
      bant(tas,v,sira(1.017,.481))
      baca(-.33,-.18,1.204,.039,.033)
      if(tip===0){
        // Geri çekilmiş camlı çatı katı ve bakır saçak.
        blok(tas,.076,-.149,1.017,1.13,.298,.16)
        const p=yon(1)
        for(let i=-2;i<=2;i++)levha(i===1?pencere:cam,p,.076+i*.111,.014,1.034,1.112,.046)
        levha(cam,yon(-1),-.076,.312,1.061,1.112,.231)
        const kenar=sira(1.13,.328,.188,.076,-.149)
        const tepe=sira(1.164,.201,.047,.076,-.149)
        bant(bakir,kenar,tepe)
        yuz(kursun,...tepe)
        for(let i=-1;i<=1;i++)
          yuz(cam,...sira(1.166,.058,.038,.076+i*.127,-.149))
        for(const x of [-.16,.16])blok(tas,x,.26,1.017,1.045,.089,.068)
        for(const x of [-.16,.16])yuz(cam,...sira(1.046,.079,.058,x,.26))
      }else{
        // Küçük merdiven evi, kurşun örtü ve ahşap pergola.
        blok(kesme,-.208,.186,1.017,1.151,.159,.117)
        blok(kursun,-.208,.186,1.151,1.164,.175,.133)
        levha(demir,yon(1),-.234,.306,1.017,1.126,.052)
        levha(pencere,yon(1),-.234,.309,1.083,1.118,.04)
        for(const x of [.068,.371]){
          for(const z of [-.314,.016])blok(ahsap,x,z,1.017,1.117,.007,.008)
          blok(ahsap,x,-.149,1.117,1.132,.009,.206)
        }
        for(let i=0;i<6;i++)
          yuz(tas,...sira(1.134,.183,.016,.219,-.331+i*.073))
      }
    }
    cepheler()
    if(t===2)teras()
    else egimli()
    for(const [m,{p,k}] of yuzler){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('kirik',new T.Float32BufferAttribute(k,3))
      geo.computeVertexNormals()
      ekle(g,geo,m)
    }
    return g
  }
  for(const [t,adlar] of evler.entries())
    for(const [tip,ad] of adlar.entries())motor.ekle(ad,bina(t,tip))
}
