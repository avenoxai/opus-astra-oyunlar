import * as T from 'three'
import {ekle,grup,mal,tohumlu,PI} from './bicim.js'

// Birbirine kilitlenen küresel hücreler. Teğet düzlemde iki merkeze
// eşit açılı doğrularla kesip köşeleri küreye geri taşı.
export function ayKuresi(n=253,bol=6,noktalar=[]){
  const V=T.Vector3,ras=tohumlu(160522)
  for(let i=0;i<n;i++){
    let j=0,c
    const aralik=i%6===0?.0037:.0071
    do{
      const y=2*ras()-1,a=2*PI*ras(),r=Math.sqrt(1-y*y)
      c=new V(r*Math.cos(a),y,r*Math.sin(a))
      j++
    }while(j<64&&noktalar.some(v=>v.distanceToSquared(c)<aralik))
    noktalar.push(c)
  }
  const g=grup()
  const tas={p:[],uv:[],norm:[],k:[]},ic={p:[],uv:[],norm:[],k:[]}
  function parcala(merkez,kenar1,kenar2){
    // Aynı sınır, iki komşu parçadan gelindiğinde de aynı yeri bulur.
    // Kaymayı yüzey boyunca sürekli tut, çatlakları düz çizgiden kurtar.
    function o(u,v){
      const p=merkez.clone().multiplyScalar(1-u-v).addScaledVector(kenar1,u).addScaledVector(kenar2,v).normalize()
      const {x,y,z}=p
      // Büyük kırıkları daha çok saptır. Ufak basamaklarda gerilimi
      // sınırlamak, en ince dilimlerin yüzünü dışarıda tutar.
      p.x+=.0126*Math.sin(y*18.+z*11.)+.00195*Math.cos(51.*z-14.*x)+.00048*Math.sin(121.*x+59.*y)
      p.y+=.0091*Math.cos(17.*x-13.*z)+.0021*Math.sin(x*38.+z*18.)+.00051*Math.sin(24.*x-132.*z)
      p.z+=.0112*Math.cos(y*20.+x*9.)+.00144*Math.sin(58.*y+11.*x)+.00063*Math.cos(81.*x-112.*y)
      return p.normalize()
    }
    function at(x,y){
      const p=o(x/bol,y/bol)
      tas.p.push(p.x,p.y,p.z)
      tas.norm.push(p.x,p.y,p.z)
      tas.uv.push((bol-x-y)/bol,1)
      tas.k.push(merkez.x,merkez.y,merkez.z)
    }
    for(let i=0;i<bol;i++){
      for(let j=0;j<bol-i;j++){
        at(i,j);at(i+1,j);at(i,j+1)
        if(j+i+1<bol){
          at(i+1,j);at(i+1,j+1);at(i,j+1)
        }
      }
    }
    const normal=new V(),e=new V(),f=new V()
    function yuz(p){
      ic.p.push(p.x,p.y,p.z)
      ic.norm.push(normal.x,normal.y,normal.z)
      ic.uv.push(0,p.length())
      ic.k.push(merkez.x,merkez.y,merkez.z)
    }
    function uc(a,b,c){
      normal.crossVectors(e.subVectors(b,a),f.subVectors(c,a)).normalize()
      yuz(a);yuz(b);yuz(c)
    }
    // Kırık yüzeyde dış kabuğu ve daha derindeki yatakları ayrı kur.
    // Teraslar komşu taşın kenarından geçerken aynı noktada birleşir.
    function kat(p,r,f){
      const {x,y,z}=p
      const k=r+f*(.62*Math.cos(45*x-33*y+8*r)+.38*Math.sin(102*z+24*x-29*y))
      return new V(x*k+.28*f*Math.sin(64*z+39*y),y*k+.162*f*Math.sin(83*x+58*y),z*k+.19*f*Math.cos(59*x-25*z))
    }
    const dip=merkez.clone().multiplyScalar(.14+.17*Math.sin(54*merkez.x+23*merkez.y)**2)
    for(let j=0;j<bol;j++){
      const a=o(j/bol,1-j/bol),b=o((j+1)/bol,1-(j+1)/bol)
      const c=kat(a,.913,.043),d=kat(b,.913,.043)
      const u=kat(a,.614,.074),v=kat(b,.614,.074)
      uc(a,b,c);uc(b,d,c)
      uc(c,d,u);uc(d,v,u);uc(u,v,dip)
    }
  }
  for(const c of noktalar){
    const a=new V().crossVectors(c,Math.abs(c.y)>.85?new V(1,0,0):new V(0,1,0)).normalize()
    const b=new V().crossVectors(c,a)
    let pol=[[-2,-2],[2,-2],[2,2],[-2,2]]
    for(const m of noktalar){
      if(m===c)continue
      const fark=new V().subVectors(c,m)
      const x=a.dot(fark),y=b.dot(fark),s=c.dot(fark)
      const yeni=[]
      let p=pol[pol.length-1],u=x*p[0]+y*p[1]+s
      for(const q of pol){
        const v=x*q[0]+y*q[1]+s
        if((u<0)!==(v<0)){
          const t=u/(u-v)
          yeni.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])
        }
        if(v>=0)yeni.push(q)
        p=q;u=v
      }
      pol=yeni
    }
    const acilar=pol.map(([x,y])=>c.clone().addScaledVector(a,x).addScaledVector(b,y).normalize())
    for(let j=0;j<acilar.length;j++)parcala(c,acilar[j],acilar[(j+1)%acilar.length])
  }
  for(const [d,m] of [[tas,'ay'],[ic,'ayIci']]){
    const geo=new T.BufferGeometry()
    for(const [ad,buf,boy] of [['position',d.p,3],['normal',d.norm,3],['uv',d.uv,2],['kirik',d.k,3]])
      geo.setAttribute(ad,new T.Float32BufferAttribute(buf,boy))
    ekle(g,geo,mal(0xffffff,.97,0,m))
  }
  return g
}
