import {deniz} from './harita.js'
import {yumusak,kirp} from './bicim.js'

const {sin,cos,min,hypot}=Math
// İlk yön, toplam dümen açısı, alınabilecek yol ve hızlanma süresi.
// Rıhtımın dibindekiler duvara çıkmak yerine kıyı boyunca uzaklaşır.
const rotalar={
  2:[1.742,.853,51,5.47],3:[2.26,.65,61,6.69],
  4:[1.63,.327,47,5.37],5:[-1.15,-1.21,48,5.28],
  6:[-1.58,-.87,63,7.21],7:[-1.32,-1.48,46,5.32],
  8:[-.81,-1.4,53,5.91],10:[2.22,-.55,62,6.42]
}
export function palamar(k,i,o){
  if(!rotalar[i])return
  const [a,don,yol,sure]=rotalar[i]
  o.a=a
  k.sandal.push({o,x:o.x,z:o.z,a,don,yol,sure,uyari:Infinity,hiz:0})
}
export function yolVer(s,k,ileri){
  // Uyarı, deliğin harekete geçtiği gerçek konuma bağlıdır.
  // Uyarı anının gerisine dönülürse rota tekrar serbest kalır.
  for(const b of k.sandal){
    const {o,x,z,a,don,yol,sure}=b
    if(!ileri&&s.t<b.uyari)b.uyari=Infinity
    if(ileri&&b.uyari===Infinity&&o.bas===Infinity&&s.cap>11&&s.cap<210){
      const mesafe=52+1.98*s.cap
      if((x-s.x)**2+(z-s.z)**2<mesafe*mesafe)b.uyari=s.t
    }
    const t=min(s.t,o.bas)-b.uyari
    const u=kirp(t/sure)
    const v=u*u*(3-2*u)
    const q=don*v*.5
    const yolcu=yol*v*(Math.abs(q)<.00001?1:sin(q)/q)
    o.x=x+sin(a+q)*yolcu
    o.z=z+cos(a+q)*yolcu
    o.a=a+q*2
    b.hiz=yol*6*u*(1-u)/sure
    const an=min(o.bas,s.t)
    const dalga=.153*sin(.134*(.317*o.x+.948*o.z)+1.147*an)+.096*sin(.248*(.846*o.z-.534*o.x)+1.56*an)
    o.y=deniz+.027*b.hiz+dalga
  }
}
export function pervaneCiz(s,k,toz){
  if(s.cap<9||s.cap>279)return
  for(const b of k.sandal){
    const {o,uyari,hiz,yol,don}=b
    if(hiz<.06)continue
    const yas=s.t-uyari
    const d=hypot(s.x-o.x,s.z-o.z)
    const oran=yumusak(16.,8.,d/s.cap)*yumusak(.04,2.4,hiz)*yumusak(.43,0,s.t-o.bas)
    if(oran>.004)toz(25,o.x,deniz,o.z,o.s,o.id,yas,o.a,hiz,don/yol,o.y-deniz,oran)
  }
}
