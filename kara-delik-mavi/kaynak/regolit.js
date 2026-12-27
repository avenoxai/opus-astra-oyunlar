import * as T from 'three'
import {ekle,grup,mal,tohumlu,TAU} from './bicim.js'

const {abs,cos,max,min,sin,sqrt}=Math
// Doğrusal RGB. Soğuk bazalt, gri toz, açık bej ve antrasit.
const bazalt=[.202,.224,.249], toz=[.369,.356,.334]
const bej=[.315,.285,.252], antrasit=[.075,.08,.093]
const sivrilt=(x,k)=>x<0 ? -((-x)**k) : x**k

export function regolit(noktalar){
  const ras=tohumlu(20771), serp=tohumlu(517401)
  // Altı taşın köşe sayıları. Olası yedinci en çok 12 üçgen ekler.
  const adet=[6,7,8,8,9,10]
  const sinir=min(24000,noktalar.length*84)*3
  const p=new Float32Array(sinir*3),normal=new Float32Array(sinir*3)
  const renk=new Float32Array(sinir*3),kirik=new Float32Array(sinir*3)
  const uv=new Float32Array(sinir*2)
  const kose=Array.from({length:10},()=>new T.Vector3())
  const ab=new T.Vector3(),ac=new T.Vector3(),dis=new T.Vector3()
  const merkez=new T.Vector3(),donus=new T.Quaternion()
  const yuz=new Uint8Array(3*16)
  let yaz=0

  // Eşit alanlı enlem kuşaklarında köşeleri altın açıyla sırala.
  // Bileşenlerin işaretli kuvveti, sivri kıymık ve küt bloklar üretir.
  function kabuk(n,k){
    const aci=TAU*ras()
    merkez.setScalar(0)
    for(let j=0;j<n;j++){
      const a=aci+j*2.39996322973+.46*(ras()-.5)
      const y=2*(j+.27+.46*ras())/n-1,r=sqrt(1-y*y)
      merkez.add(kose[j].set(sivrilt(r*cos(a),k),sivrilt(y,k),sivrilt(r*sin(a),k)))
    }
    merkez.multiplyScalar(1/n)
    for(let j=0;j<n;j++)kose[j].sub(merkez)

    // Bir düzlem, kalan bütün köşeleri iç tarafında tutuyorsa dış yüzdür.
    // Küçük bir dışbükey kabukta n köşe tam 2n−4 üçgen verir.
    let son=0
    for(let i=0;i<n-2;i++){
      const a=kose[i]
      for(let j=i+1;j<n-1;j++){
        ab.subVectors(kose[j],a)
        for(let l=j+1;l<n;l++){
          dis.crossVectors(ab,ac.subVectors(kose[l],a))
          const h=dis.dot(a)
          const ters=h<0
          if(ters)dis.negate()
          let kapali=true
          for(let m=0;m<n;m++){
            if(m!==i && m!==j && m!==l && dis.dot(kose[m])>abs(h)){
              kapali=false
              break
            }
          }
          if(kapali){
            yuz[son++]=i
            yuz[son++]=ters?l:j
            yuz[son++]=ters?j:l
          }
        }
      }
    }
    return son
  }

  function tas(n,hucre,u,v){
    const bicim=ras(),ince=bicim<.245,uzun=bicim>.8
    const k=ince ? .45+ras()*.42 : uzun ? .84+ras()*.52 : .47+ras()*.87
    const son=kabuk(n,k)
    const y=(ince ? .27 : uzun ? .35 : .62)+.28*ras()
    const z=(uzun ? .31 : .64)+.33*ras()
    const egim=.54*(ras()-.5),egimZ=.34*(ras()-.5)
    // Radyal çöküntüler taşın yüz sırasını korur, dümdüz silüeti kırar.
    const oyuk=Math.floor(n*ras())
    for(let j=0;j<n;j++){
      const a=kose[j]
      a.set(a.x+a.y*egim,y*a.y,z*a.z+a.x*egimZ)
      a.multiplyScalar(j===oyuk ? .64+.29*ras() : .86+.24*ras())
    }
    // Her üçgenin orijinle yaptığı dört yüzlünün hacmiyle ağırlıklandır.
    // Dönüş ekseni taşın gerçek kütle merkezinden geçsin.
    merkez.setScalar(0)
    let hacim=0
    for(let j=0;j<son;j+=3){
      const a=kose[yuz[j]],b=kose[yuz[j+1]],c=kose[yuz[j+2]]
      const h=dis.crossVectors(b,c).dot(a)
      hacim+=h
      merkez.addScaledVector(a,h).addScaledVector(b,h).addScaledVector(c,h)
    }
    merkez.multiplyScalar(.25/hacim)
    let kisa=Infinity,buyuk=0
    for(let j=0;j<n;j++){
      const r=kose[j].sub(merkez).length()
      kisa=min(kisa,r);buyuk=max(buyuk,r)
    }
    // Büyük v daha hızlı savrulma demek. İri taşlar daha az hızlansın.
    // Ağırlıklı toplamın dağılımını düzelterek iri taşların payını koru.
    const pay=.37,kalan=1-pay,q=kalan*ras()+pay*(1-v)
    let r=(q-.5*pay)/kalan
    if(q<pay)r=q*q/(2*pay*kalan)
    if(q>kalan)r=1-(1-q)**2/(2*pay*kalan)
    const boy=min(.0329/buyuk,max(.00205/kisa,(.00204+.03086*r**2.23)/buyuk))
    const t=ras(),a=TAU*ras(),b=TAU*ras()
    donus.set(sqrt(1-t)*sin(a),sqrt(1-t)*cos(a),sqrt(t)*sin(b),sqrt(t)*cos(b))
    for(let j=0;j<n;j++)kose[j].applyQuaternion(donus).multiplyScalar(boy)

    const tip=ras(),c=tip<.44?bazalt:tip<.74?toz:tip<.925?bej:antrasit
    const aciklik=.83+.33*ras()
    for(let j=0;j<son;j+=3){
      const a=kose[yuz[j]],b=kose[yuz[j+1]],d=kose[yuz[j+2]]
      dis.crossVectors(ab.subVectors(b,a),ac.subVectors(d,a)).normalize()
      const ton=aciklik*(.87+.26*ras())
      for(let q=j;q<j+3;q++){
        const o=yaz*3
        kose[yuz[q]].toArray(p,o)
        dis.toArray(normal,o)
        hucre.toArray(kirik,o)
        renk[o]=c[0]*ton;renk[o+1]=c[1]*ton;renk[o+2]=c[2]*ton
        uv[yaz*2]=u;uv[yaz*2+1]=v
        yaz++
      }
    }
  }

  // Aynı ana parçadan çıkan iki kırıntının hareket tohumlarını ayır.
  const tohum=new Float64Array(14)
  for(const hucre of noktalar){
    const kac=6+(serp()<.51?1:0)
    for(let j=0;j<kac;j++){
      let u,v
      for(let k=0;k<24;k++){
        u=serp();v=serp()
        let uygun=true
        for(let i=0;i<j;i++){
          if((tohum[2*i]-u)**2+(tohum[2*i+1]-v)**2<.0256){uygun=false;break}
        }
        if(uygun)break
      }
      tohum[2*j]=u;tohum[2*j+1]=v
      const n=adet[j]??(ras()<.5?7:8)
      if(yaz+3*(2*n-4)>sinir)break
      tas(n,hucre,u,v)
    }
  }
  const g=grup(),geo=new T.BufferGeometry()
  for(const [ad,d,b] of [['position',p,3],['normal',normal,3],['color',renk,3],['uv',uv,2],['kirik',kirik,3]]){
    geo.setAttribute(ad,new T.BufferAttribute(d.subarray(0,yaz*b),b))
  }
  const m=mal(0xffffff,.89,.01,'regolit')
  m.vertexColors=true
  ekle(g,geo,m)
  return g
}
