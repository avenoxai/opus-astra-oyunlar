import * as T from 'three'
import {TAU,tohumlu,grup,mal,ekle,cubuk} from './bicim.js'

// Bahçe kapısındaki kâğıt inceliğinde begonvil yaprakları. Her
// çiçeğin üç kanadı ortadaki çok küçük beyaz çanağa doğru kıvrılır.
export const ilkBahce={solIc:-1,sagIc:-1,solDis:-1,sagDis:-1}

export function bahceAdim(s,kur){
  if(s.cap<.61||s.cap>12)return
  for(const o of kur.dallar){
    if(s[o.gonca]>0)continue
    const dx=o.x-s.x,dz=o.z-s.z
    if(dx*dx+dz*dz<(.37+3.29*s.cap)**2||s.t>=o.bas)s[o.gonca]=s.t
  }
}
export function bahceCiz(s,kur,koy){
  if(s.cap<.128||s.cap>14.5)return
  for(const o of kur.dallar){
    const t=(s.t-o.bas)/o.sure
    const aci=(o.x===-4||o.x===2)?0:Math.PI
    const a=Math.max(0,(t-o.cek)/(1-o.cek))
    if(t<1)koy('begonvil',o.x,0,o.z,aci,1,1,1,a,o.id,7,2)
    const kop=s[o.gonca]
    const k=kop<0?0:(s.t-kop)/3.32
    if(k<1)koy('tac',o.x,0,o.z,aci,1,1,1,k,o.id,7,2)
  }
}
export function begonvilKur(motor,kur,liste){
  kur.dallar=liste.filter(o=>o.ad==='korkuluk'&&Math.abs(o.x)<=4)
  for(const o of kur.dallar)o.gonca=(o.x<0?'sol':'sag')+(Math.abs(o.x)===4?'Dis':'Ic')
  const ras=tohumlu(7613), c=(x,y,z)=>new T.Vector3(x,y,z)
  const {sin,cos}=Math, dal=grup(),tac=grup()
  function yuzey(g,iz,isik){
    const nok=[],renk=[],merkez=[]
    function uc(a,b,d,k,col,v,w,u){
      for(const [p,o] of [[a,v],[b,w],[d,u]]){
        nok.push(p.x,p.y,p.z)
        renk.push(col.r*o,col.g*o,col.b*o)
        merkez.push(k.x,k.y,k.z)
      }
    }
    function bitir(){
      const g0=new T.BufferGeometry()
      const yaz=(ad,l)=>g0.setAttribute(ad,new T.Float32BufferAttribute(l,3))
      yaz('position',nok);yaz('color',renk);yaz('kirik',merkez)
      g0.computeVertexNormals()
      const m=mal(0xffffff,.68,0,'yaprak',isik)
      m.userData.iz=iz
      ekle(g,g0,m)
    }
    return {uc,bitir}
  }
  const bag=yuzey(dal,58,.049),ayri=yuzey(tac,59,.31)
  const odun=mal(0x554529),kabuk=mal(0x586638)
  const renk=liste=>liste.map(r=>new T.Color(r))
  const mor=renk([0xd71954,0xff3082,0xdd085c,0xff779d,0xa60054,0xff4293])
  const ot=renk([0x366039,0x799641,0x94a941,0x345c33,0x577731,0x215a3a])
  const sari=new T.Color(0xffefaf)
  const sec=a=>a[(ras()*a.length)|0]
  function yaprak(kay,k,ileri,yan,buk,col){
    const n=c(0,0,0).crossVectors(ileri,yan).normalize().multiplyScalar(buk)
    const p=(l,x,b)=>k.clone().addScaledVector(ileri,l).addScaledVector(yan,x).addScaledVector(n,b)
    if(kay===ayri){
      // İki omuzdan köke, sivri uçtan ana damara kadar ayrı kıvrımlar.
      const u=p(1.187,.11,-.74)
      const kol=(t)=>[
        k,p(.089,.488*t,-.32),p(.247,.813*t,-.41),p(.438,.938*t,-.19),
        p(.586,.869*t,.01),p(.731,.71*t,.32),p(.917,.38*t,-.22),u
      ]
      const orta=p(.434,0,.63)
      const isik=[.23,.41,.73,.89,1.16,1.41,1.83,2.11]
      for(const t of [-1,1]){
        const a=kol(t)
        for(let j=0;j<7;j++){
          const h=t===1?j:7-j,z=h+t
          kay.uc(orta,a[h],a[z],k,col,.86,isik[h]*(1.+t*.185),isik[z]*(1.+t*.185))
        }
      }
      return
    }
    const sol=p(.41,-1,-.41),sag=p(.41,1,-.53),orta=p(.56,0,.41)
    const u=p(1.04,0,-.51),a=p(.76,-.71,-.1),b=p(.74,.69,-.18)
    const bag=(m,r,l,z)=>kay.uc(orta,m,r,k,col,1.32,l,z)
    bag(k,sol,.37,1.12);bag(sol,a,1.12,.94);bag(a,u,.94,1.39)
    bag(u,b,1.39,.86);bag(b,sag,.86,1.06);bag(sag,k,1.06,.37)
  }
  const kol=(a,r,h)=>c(cos(a)*r,h,sin(a)*r)
  const ilk=c(-.86,.024,-.023)
  function cub(a,b,r1,r2,m=kabuk){cubuk(dal,m,a,b,r1,5,r2)}
  let son=ilk
  for(let i=1;i<7;i++){
    const q=c(-.87+.096*sin(i*2.37),.157*i,-.062*cos(i*2.12))
    cub(son,q,.033-i*.001,.031-i*.001,odun)
    son=q
  }
  const kop=son
  for(let j=0;j<4;j++){
    const l=j===0?21:j===1?12:j===2?8:7
    let dalUcu=kop
    for(let i=0;i<l;i++){
      const u=i/l
      const y=j===0?.041*sin(i*.46):j===1?.491*sin(u*2.34):j===2?-.47*u:.57*u
      const m=c(-.86+.093*i*(j===3?-.5:1)+.038*sin(i),.99+y+.044*cos(i*1.62+j),.124*sin(i*.75+j)+.071*(j-1))
      cub(dalUcu,m,.013-.009*u,.012-.009*u)
      dalUcu=m
      for(let k=0;k<5;k++){
        const a=TAU*(k/5+ras()*.21)
        const q=m.clone().add(kol(a,.036+ras()*.13,ras()*.119-.043))
        const l=.089+.096*ras()
        const d=kol(a,l,l*(.35-1.2*ras()))
        yaprak(bag,q,d,kol(a+1.57,l*.34,l*.41*(ras()-.5)),.039,sec(ot))
      }
      if(ras()<.33&&i<l-3)continue
      const color=sec(mor)
      for(let k=0;k<6;k++){
        const a=k*2.4+i
        const r=.049+ras()*.118
        const q=m.clone().add(kol(a,r,.02+.137*ras()))
        const l=.049+.062*ras()
        for(let b=0;b<3;b++){
          const f=a+b*2.094
          const kay=b===0&&k===1?ayri:bag
          const h=l*(kay===ayri?1.21:1)
          yaprak(kay,q,kol(f,h*.87,h*(.23+.8*ras())),kol(f+1.57,h*(kay===ayri?.435:.48),.006),h*.32,b===2?sec(mor):color)
        }
        bag.uc(q.clone().add(c(-.012,.037,.007)),q.clone().add(c(.012,.042,.017)),
          q.clone().add(c(0,.061,.016)),q,sari,.67,1.11,1.73)
      }
    }
  }
  bag.bitir();ayri.bitir()
  motor.ekle('begonvil',dal)
  motor.ekle('tac',tac)
}
