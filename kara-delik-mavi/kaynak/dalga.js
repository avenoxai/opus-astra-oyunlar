import {TAU,tohumlu,kirp} from './bicim.js'

// R kanalının gürültüsü bağımsız kalır. G ve B yatay türevler, A
// yüzey yüksekliği. Tam sayı dalga vektörleriyle örüntü kenarda kapanır.
export function denizDurumu(dizi) {
  const n=256,adet=n*n
  const ras=tohumlu(34751)
  const dalga=new Float32Array(n)
  for(let i=0;i<n;i++)dalga[i]=Math.sin(i*TAU/n)
  const X=new Float32Array(adet),Z=new Float32Array(adet),Y=new Float32Array(adet)
  const secilen=new Set()
  for(let j=0;j<72;j++){
    // Her aralık benzer eğim gücü taşır. Uzun dalgaların genliği
    // dalga boyu ile orantılı. Rüzgâr kısa dalgaları daha çok dağıtır.
    const k=2.61*Math.pow(26,(j+ras())/72)
    const a=(ras()+ras()+ras()-1.5)*(.88+.69*j/72)
    const f=Math.round(k*Math.sin(a)),g=Math.round(k*Math.cos(a))
    const id=f+256*g
    if(secilen.has(id))continue
    secilen.add(id)
    const gen=(.6+ras()*.82)/Math.hypot(f,g)
    const faz=Math.floor(ras()*n)
    let i=0
    for(let z=0;z<n;z++){
      let p=z*g+faz
      for(let x=0;x<n;x++,i++,p+=f){
        const e=dalga[(p+64)&255]*gen
        X[i]+=e*f
        Z[i]+=e*g
        Y[i]+=dalga[p&255]*gen
      }
    }
  }
  function kaydet(a,k){
    let e=0
    for(let i=0;i<adet;i++)e+=a[i]*a[i]
    const oran=.164/Math.sqrt(e/adet)
    for(let i=0;i<adet;i++)dizi[i*4+k]=Math.round(255*kirp(.5+a[i]*oran))
  }
  kaydet(X,1);kaydet(Z,2);kaydet(Y,3)
  return dizi
}
