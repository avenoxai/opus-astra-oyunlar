// Yerel +Z denize, -Z yamaçtaki bahçe duvarına bakar.
// Kıyı başına izlenecek genel yön. Kesin rıhtım çizgisi yükseklikten bulunur.
import * as T from 'three'
import {grup,mal,ekle,tohumlu} from './bicim.js'
import {bolgeDurum,yukseklik,deniz} from './harita.js'

const {cos,sin,hypot,abs,max,min,floor,sqrt,PI}=Math
const avrupa=[
  [1490,-1580],[1700,-1725],[1840,-1900],[1980,-2085],[2120,-2145],[2410,-2210],
  [2760,-2315],[2960,-2405],[3240,-2410],[3520,-2480],[3800,-2555],[4070,-2700],
  [4360,-2825],[4500,-2865],[4780,-2840],[4920,-2975],[5060,-3055],[5200,-3050],
  [5340,-3185],[5480,-3390],[5620,-3695],[5760,-4115],[5900,-4280],[6040,-4365],
  [6180,-4555],[6320,-4775],[6460,-4810],[6630,-4910],[6680,-5200],[6630,-5400],
  [6610,-5780],[6650,-5970],[6750,-6030],[7030,-6130],[7260,-6160]
]
const anadolu=[
  [2750,80],[2670,-200],[2650,-400],[2820,-620],[2960,-720],[3100,-735],[3240,-695],
  [3380,-760],[3520,-950],[3660,-1070],[3940,-1195],[4220,-1345],[4360,-1425],
  [4500,-1540],[4780,-1715],[5060,-1870],[5340,-1990],[5620,-2185],[5760,-2265],
  [6040,-2340],[6320,-2475],[6600,-2595],[6740,-2630],[6880,-2785],[6830,-3000],
  [6880,-3180],[7020,-3630],[7120,-3810],[7080,-4000],[7160,-4220],[7300,-4365],
  [7440,-4540],[7550,-4800],[7570,-5000],[7520,-5200],[7540,-5420],[7730,-5500]
]

// Cephe genişliği, derinlik ve yan bahçe metre cinsinden.
// Bir köşkün iki modeli de aynı kat ve pencere dizisini kullanır.
const evler=[
  {ad:'yaliSedef',en:20.4,der:11.3,yan:3.1,kat:2,goz:7,cift:true,duvar:0xfff3d7,pervaz:0xfff9ea,kapak:0x2c6259,kiremit:0xa24b33},
  {ad:'yaliAsi',en:17.8,der:10.3,yan:1.9,kat:2,goz:7,cift:false,duvar:0xae3a29,pervaz:0xffedd4,kapak:0x67352f,kiremit:0x874334},
  {ad:'yaliAda',en:15.5,der:10.9,yan:2.2,kat:3,goz:5,cift:false,duvar:0xc2d8ce,pervaz:0xfff9df,kapak:0x3d6059,kiremit:0x95412e},
  {ad:'yaliKosk',en:27.7,der:14.1,yan:4.3,kat:3,goz:9,cift:true,duvar:0xffe8be,pervaz:0xfffae9,kapak:0x307076,kiremit:0x814030},
  {ad:'yaliErguvan',en:21.2,der:11.7,yan:3.7,kat:2,goz:7,cift:false,duvar:0xf3eddf,pervaz:0xfffaf0,kapak:0x585f74,kiremit:0xbd5b3f},
  {ad:'yaliNar',en:13.7,der:9.7,yan:1.9,kat:2,goz:5,cift:false,duvar:0x983225,pervaz:0xefd6b1,kapak:0x6e2c20,kiremit:0x9d4e32}
]
for(const e of evler){
  e.w=e.en*.5+e.yan
  e.d=e.der*.5+3
  e.h=.61+e.kat*3.82
}

// Kıyıya paralel ekseni, köşe örneklerindeki kırıklıklardan arındır.
function sahil(yol,taraf){
  const iz=[0],esik=deniz+.23
  for(let i=1;i<yol.length;i++)iz.push(iz[i-1]+hypot(yol[i][0]-yol[i-1][0],yol[i][1]-yol[i-1][1]))
  const boy=iz[iz.length-1]
  function kenar(s){
    let i=1
    while(i<iz.length-1&&iz[i]<s)i++
    const p=yol[i-1],q=yol[i],d=iz[i]-iz[i-1]
    const dx=(q[0]-p[0])/d,dz=(q[1]-p[1])/d
    const x=p[0]+dx*(s-iz[i-1]),z=p[1]+dz*(s-iz[i-1])
    const nx=-dz*taraf,nz=dx*taraf
    let l=-54,r=54
    if(yukseklik(x+nx*l,z+nz*l)<=esik||yukseklik(x+nx*r,z+nz*r)>=esik)return null
    for(let j=0;j<10;j++){
      const v=.5*(l+r)
      if(yukseklik(x+nx*v,z+nz*v)>esik)l=v
      else r=v
    }
    return {x:x+nx*l,z:z+nz*l}
  }
  function yon(s){
    const p=kenar(s),a=kenar(s-21),b=kenar(s+21)
    if(!p||!a||!b)return null
    const w=hypot(b.x-a.x,b.z-a.z)
    if(w<25||w>69)return null
    const c=taraf*(b.x-a.x)/w,t=taraf*(a.z-b.z)/w
    if(abs((p.x-.5*(a.x+b.x))*t+(p.z-.5*(a.z+b.z))*c)>9)return null
    return {x:p.x,z:p.z,c,t}
  }
  return {boy,yon}
}

// Eğimli kıyılarda iki parselin boş köşeleri birbirini engellemesin.
function kesisir(x,z,c,t,w,d,b){
  const dx=b.x-x,dz=b.z-z
  if(abs(dx)>b.r+w+d||abs(dz)>b.r+w+d)return false
  const u=abs(c*b.c+t*b.t),v=abs(c*b.t-t*b.c)
  return abs(dx*c-dz*t)<w+u*b.w+v*b.d &&
         abs(dx*t+dz*c)<d+v*b.w+u*b.d &&
         abs(dx*b.c-dz*b.t)<b.w+u*w+v*d &&
         abs(dx*b.t+dz*b.c)<b.d+v*w+u*d
}
const hucre=(x,z)=>floor(x/160)+10000*floor(z/160)

// Arazi halkaları yakınlaşınca köşe yüksekliklerini farklı aralıklarla
// örnekler. Hücrede kullanılan iki üçgenin düzlemini de denetle.
function zemin(x,z,k){
  const i=floor(x/k)*k,j=floor(z/k)*k,u=(x-i)/k,v=(z-j)/k
  const a=yukseklik(i+k,j),b=yukseklik(i,j+k)
  return u+v<=1?yukseklik(i,j)*(1-u-v)+a*u+b*v:
    yukseklik(i+k,j+k)*(u+v-1)+a*(1-v)+b*(1-u)
}
function yerlesim(kur){
  const binalar=new Map(),sokaklar=new Map()
  function sicil(x,z,a,w,d){
    const k=hucre(x,z)
    if(!binalar.has(k))binalar.set(k,[])
    binalar.get(k).push({x,z,w,d,c:cos(a),t:sin(a),r:w+d})
  }
  for(const ada of kur.adalar){
    if(ada.x<1130||ada.z>400)continue
    for(const e of ada.nesneler)sicil(e.x,e.z,e.a,.52*e.sx,.52*e.sz)
  }
  for(const k of kur.gokdelenler)sicil(k.x,k.z,k.a,43,43)
  const b=kur.kopru
  const bk=cos(b.a),bt=sin(b.a)
  const n=bolgeDurum().noktalar
  for(const ad of ['ortakoy_camii','kiz_kulesi']){
    const [x,z]=n[ad]
    sicil(x,z,0,76,76)
  }
  function bos(x,z,c,t,w,d){
    const k=hucre(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const yer=binalar.get(k+i+j*10000)
      if(yer)for(const e of yer)if(kesisir(x,z,c,t,w,d,e))return false
    }
    return true
  }
  function yerlestir(p,e,sx,sy,sz,aralik){
    const {c,t}=p,w=e.w*sx,d=e.d*sz
    const a=Math.atan2(t,c)
    // Geniş köprü alanı tek bir sokak hücresine sığmaz.
    const kdx=p.x-b.x,kdz=p.z-b.z
    if(abs(kdx*bk-kdz*bt)<892&&abs(kdx*bt+kdz*bk)<106)return false
    for(const pay of [aralik,aralik+5.8,aralik+12.6]){
      const x=p.x-t*(d+pay),z=p.z-c*(d+pay)
      if(!bos(x,z,c,t,w+1.3,d+1.3))continue
      // Bahçe duvarının eğimli kesimi dahil tüm alan kuru zemine oturur.
      let yuk=-Infinity,alt=Infinity,uzak=-Infinity,dip=Infinity
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
        const u=w*i*.5,v=d*j
        const px=x+u*c+v*t,pz=z-u*t+v*c
        const h=yukseklik(px,pz)
        yuk=max(yuk,h);alt=min(alt,h)
        if(i%2)continue
        for(const k of [16,32,64]){
          const y=zemin(px,pz,k)
          uzak=max(uzak,y);dip=min(dip,y)
        }
      }
      if(alt<-.14||yuk>9.4||yuk-alt>3.75||dip<deniz+.46||uzak-alt>4.38)continue
      const y=max(.73,yuk+.38,uzak+.41)
      const boy=1.22*Math.cbrt(e.en*sx*e.der*sz*e.h*sy)
      const kutle=.026*sqrt(e.en*sx*e.der*sz*e.h*sy)
      const o=kur.koy(e.ad,x,y,z,boy,.42*boy,kutle,'ahsap',{
        eski:true,kiyi:true,uzak:e.ad+'Az',a,sx,sy,sz,sure:1.37+sy*.16,cek:.15
      })
      sicil(x,z,a,w,d)
      // Görüş küresinde bahçeyi, saçakları ve istinat duvarını hesaba kat.
      const k=hucre(x,z)
      if(!sokaklar.has(k))sokaklar.set(k,{x:floor(x/160)*160+80,z:floor(z/160)*160+80,y:7,r:0,nesneler:[]})
      const ada=sokaklar.get(k)
      ada.nesneler.push(o)
      const dikey=max(y+(e.h+8.2)*sy-ada.y,ada.y-(y-7.4*sy))
      ada.r=max(ada.r,hypot(x-ada.x,z-ada.z)+hypot(w+.1,d+.1,dikey))
      return true
    }
    return false
  }
  function sirala(yol,taraf){
    const ras=tohumlu(taraf>0?3617:5689),{boy,yon}=sahil(yol,taraf)
    let son=-1,kalan=3
    for(let s=24;s<boy-24;){
      const k=ras()
      let i=k<.31?0:k<.48?1:k<.65?2:k<.79?3:k<.95?4:5
      if(i===son)i=(i+1+floor(4*ras()))%6
      const e=evler[i],sx=.88+.24*ras(),sy=.92+.24*ras(),sz=.87+.21*ras()
      const yer=s+e.w*sx,p=yon(yer),pay=7.8+3.9*ras()
      if(p&&yer<boy-20){
        if(yerlestir(p,e,sx,sy,sz,pay))son=i
        else if(i!==5){
          const dar=son===5||i===1?2:5
          if(yerlestir(p,evler[dar],dar===2?.78:.87,.92,dar===2?.84:.91,pay))son=dar
        }
      }
      s+=e.w*sx*2+3+ras()*5
      if(--kalan===0){s+=22+ras()*53;kalan=3+floor(ras()*5)}
    }
  }
  sirala(avrupa,1)
  sirala(anadolu,-1)
  for(const ada of sokaklar.values())kur.adalar.push(ada)
}

export function yalisirasi(motor,kur){
  for(const e of evler){
    motor.ekle(e.ad,yali(e,false))
    motor.ekle(e.ad+'Az',yali(e,true))
  }
  yerlesim(kur)
}

// Düz yüzeyler malzeme başına tek geometride toplanır. Dörtgenin iki
// üçgenine aynı kırılma merkezini ver, pencere yutulurken tek parça kalsın.
function atolye(){
  const katman=new Map()
  let eksen=null
  function yuz(m,a,b,c,d,alt=1,ust=1,uv){
    let ge=katman.get(m)
    if(!ge){
      ge={p:[],renk:[],uv:[],kirik:[]}
      katman.set(m,ge)
    }
    const merkez=eksen||a.map((q,i)=>d?(q+c[i])*.5:(q+b[i]+c[i])/3)
    const nokta=(p,f,i,u,v)=>{
      ge.p.push(...p)
      ge.renk.push(f,f,f)
      ge.kirik.push(...merkez)
      if(uv)ge.uv.push(uv[i*2],uv[i*2+1])
      else ge.uv.push(u,v)
    }
    nokta(a,alt,0,0,0);nokta(b,alt,1,1,0);nokta(c,ust,2,1,1)
    if(d){nokta(a,alt,0,0,0);nokta(c,ust,2,1,1);nokta(d,ust,3,0,1)}
  }
  function dik(m,x,z,y,h,w,a=0,alt=1,ust=1){
    const u=cos(a)*w*.5,v=-sin(a)*w*.5
    yuz(m,[x-u,y,z-v],[x+u,y,z+v],[x+u,h,z+v],[x-u,h,z-v],alt,ust)
  }
  function duz(m,x,z,y,w,d,asagi=false){
    const u=w*.5,v=d*(asagi?-.5:.5)
    yuz(m,[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v])
  }
  function kutu(m,x,z,y,h,w,d,ust=false,alt=false){
    dik(m,x,z+d*.5,y,h,w,0,.8,1)
    dik(m,x+w*.5,z,y,h,d,PI*.5,.76,.97)
    dik(m,x,z-d*.5,y,h,w,PI,.69,.88)
    dik(m,x-w*.5,z,y,h,d,-PI*.5,.77,.96)
    if(ust)duz(m,x,z,h,w,d)
    if(alt)duz(m,x,z,y,w,d,true)
  }
  function kirma(m,x,z,y,w,d,h){
    const u=w*.5,v=d*.5,r=max(.12,u-d*.377)
    const A=[x-u,y,z+v],B=[x+u,y,z+v],C=[x+u,y,z-v],D=[x-u,y,z-v]
    const E=[x-r,y+h,z],F=[x+r,y+h,z],boy=hypot(v,h)
    const uzun=[0,0,w,0,u+r,boy,u-r,boy],kisa=[0,0,d,0,v,boy]
    yuz(m,A,B,F,E,.67,1.15,uzun);yuz(m,B,C,F,null,.72,1.08,kisa)
    yuz(m,C,D,E,F,.7,1.08,uzun);yuz(m,D,A,E,null,.68,1.14,kisa)
  }
  function halka(m,x,z,y,h,r,t,n=6,baski=1,egim=0){
    let a=[x,y,z+r*baski],b=[x+egim,h,z+t*baski]
    for(let i=1;i<=n;i++){
      const u=sin(i*2*PI/n),v=cos(i*2*PI/n)
      const c=[x+r*u,y,z+r*v*baski],d=[x+egim+t*u,h,z+t*v*baski]
      const f=.82+.13*sin(i*4.3+x)
      yuz(m,a,c,d,t>0?b:null,f*.82,1.06*f)
      a=c;b=d
    }
  }
  function sonuc(){
    const g=grup()
    for(const [m,b] of katman){
      const ge=new T.BufferGeometry()
      for(const [ad,v,d] of [['position',b.p,3],['color',b.renk,3],['uv',b.uv,2],['kirik',b.kirik,3]])
        ge.setAttribute(ad,new T.Float32BufferAttribute(v,d))
      ge.computeVertexNormals()
      m.vertexColors=true
      ekle(g,ge,m)
    }
    return g
  }
  return {yuz,dik,duz,kutu,kirma,halka,eksen:p=>{eksen=p},sonuc}
}

function yali(e,az){
  const {yuz,dik,duz,kutu,kirma,halka,eksen,sonuc}=atolye()
  const id=evler.indexOf(e),ras=tohumlu(359+141*id)
  const w=e.en/2,d=e.der/2,W=e.w,D=e.d,z=-1.36,on=z+d,arka=z-d
  const h=e.h,adim=e.en/e.goz,kat=3.82,kursu=.61
  const tahta=az?'':'ahsap'
  const govde=mal(e.duvar,.71,0,tahta,id===1||id===5?.158:.093)
  const krem=mal(e.pervaz,.59,0,'',.117),kara=mal(0x3c2a23,.74,0,tahta)
  const panjur=mal(e.kapak,.61,0,tahta),parmaklik=mal(0x1d3132,.47,.3)
  const tas=mal(0xad9780,.88,0,az?'':'tas'),yol=mal(0xbeb098,.81,0,az?'':'zemin')
  const duvar=mal(0xe9d5b4,.78,0,'',.081),kiremit=mal(e.kiremit,.83,0,az?'':'kiremit',.075)
  const makas=mal(0x723321,.76),perde=mal(0xffefd6,.83,0,'',.205)
  const lacivert=mal(0x224454,.26,.23),cam=mal(0x396779,.32,.19)
  function isik(c,g){
    const m=mal(c,.4,.04,'',g)
    m.userData.iz=31
    return m
  }
  const bal=isik(0xffb663,1.16),sari=isik(0xffdf9d,.98),mavi=isik(0xabdfed,.49)
  const kor=isik(0xffa755,2.55),serit=isik(0xffbc6c,.61)
  const yaprak=mal(0x334f36,.9,0,'yaprak'),servi=mal(0x1e4030,.92,0,'yaprak')
  const filiz=mal(0x587343,.86,0,'yaprak'),erguvan=mal(0xcd5480,.88,0,'yaprak')
  const cicek=mal(id%2?0xee7040:0xc33148,.82),pirinc=mal(0xc69049,.34,.64)
  const pencereRengi=(i,j,cephe)=>{
    const q=sin(475.3*id+211.19*(i+7)+19.86*(j+4)+cephe*6.83)*47289.21
    const t=q-floor(q)
    return t<.16?lacivert:t<.31?cam:t<.54?sari:t<.61?mavi:bal
  }
  function dograma(x,z,y,a,gen,boy,ic,tul=true){
    const c=cos(a),s=sin(a),u=gen*.5
    const p=(i,h,v)=>[x+i*c+v*s,y+h,z-i*s+v*c]
    const levha=(m,l,r,b,t,v,f=.97,g=1)=>yuz(m,p(l,b,v),p(r,b,v),p(r,t,v),p(l,t,v),f,g)
    if(az){
      levha(ic,-u*1.11,u*1.11,-.045,boy+.065,.139,.81,1.17)
      return
    }
    eksen([x,y+boy*.5,z])
    if(a!==0){
      levha(krem,-u-.127,u+.127,-.104,boy+.145,.037)
      levha(ic,-u,u,0,boy,.055,.78,1.1)
      if(tul){
        levha(panjur,-u-.47,-u-.13,0,boy,.061,.73,1.11)
        levha(panjur,u+.13,u+.47,0,boy,.061,.78,1.16)
      }
      levha(krem,-.033,.033,0,boy,.082)
      levha(krem,-u,u,boy*.66,boy*.66+.065,.088)
      levha(krem,-u-.21,u+.21,-.17,-.055,.113)
      eksen(null)
      return
    }
    levha(kara,-u-.17,u+.17,-.149,boy+.179,.019)
    levha(krem,-u-.122,u+.122,-.085,boy+.136,.027)
    levha(ic,-u,u,0,boy,.046,.66,1.19)
    const bel=boy*.38
    for(const v of [-1,1]){
      const l=v*(u+.15),r=v*(u+.51)
      if(tul){
        levha(panjur,min(l,r),max(l,r),-.045,boy+.06,.061,.7,1.2)
        for(let k=0;k<3;k++){
          const h=k*boy*.27+.349
          levha(kara,min(l,r)+.04,max(l,r)-.04,h,h+.043,.072)
        }
      }
      // Tülün beli içeri toplanır. İki kanat arasından oda ışığı görünür.
      const alt=.68*u*v,dis=u*v,ic=.82*u*v,ust=.39*u*v
      if(v>0){
        yuz(perde,p(alt,0,.072),p(dis,0,.072),p(dis,bel,.072),p(ic,bel,.072),.46,.68)
        yuz(perde,p(ic,bel,.072),p(dis,bel,.072),p(dis,boy,.072),p(ust,boy,.072),.63,1)
      }else{
        yuz(perde,p(dis,0,.072),p(alt,0,.072),p(ic,bel,.072),p(dis,bel,.072),.61,.81)
        yuz(perde,p(dis,bel,.072),p(ic,bel,.072),p(ust,boy,.072),p(dis,boy,.072),.77,1)
      }
    }
    levha(krem,-.034,.034,0,boy,.089)
    levha(krem,-u,u,boy*.655,boy*.655+.065,.093)
    levha(krem,-u-.215,u+.215,-.17,-.055,.146)
    yuz(krem,p(-u-.215,-.055,.146),p(u+.215,-.055,.146),p(u+.215,-.055,0),p(-u-.215,-.055,0))
    levha(krem,-u-.201,u+.201,boy+.111,boy+.211,.108)
    eksen(null)
  }
  function kapi(){
    const w=1.12,y=kursu,z=on+.05
    if(!az){
      dik(kara,0,z,y,y+3.02,2*w+.34)
      dik(krem,0,z+.04,y,y+2.97,2*w+.23)
    }
    dik(panjur,0,z+.075,az?0:y,y+2.88,2*w)
    dik(sari,0,z+.17,y+2.05,y+2.76,w*1.73)
    if(az)return
    for(const j of [-1,1]){
      const x=j*w*.5
      dik(kara,x,z+.13,y+.17,y+1.94,w*.83)
      dik(panjur,x,z+.15,y+.27,y+1.83,w*.68)
      dik(bal,x,z+.17,y+1.23,y+1.83,w*.53)
      dik(pirinc,j*.12,z+.18,y+.81,y+1.07,.07)
    }
    for(const x of [-.6,0,.6])dik(krem,x,z+.191,y+2.05,y+2.76,.062)
    dik(krem,0,z+.2,y+2.33,y+2.396,w*1.74)
    kutu(krem,0,z+.073,y+2.97,y+3.14,w*2+.44,.54,true,true)
    for(let k=0;k<3;k++)kutu(tas,0,z+.16+.31*k,.015,y-.196*k,2.9+k*.21,.38,true)
  }
  // Kıyı duvarı ve yapının altında kalan taş temel.
  kutu(tas,0,0,-7.4,-.014,W*2,D*2)
  duz(yol,0,0,0,W*2,D*2)
  if(!az)kutu(tas,0,z,0,kursu,e.en+.22,e.der+.21,true)
  kutu(govde,0,z,az?0:kursu,h,e.en,e.der)
  if(!az){
    for(const v of [-1,1]){
      for(const l of [-1,1])kutu(krem,v*w,z+l*d,kursu,h,.238,.238)
      for(let j=0;j<e.kat;j++)for(let k=1;k<13;k++){
        const y=kursu+j*kat+k*kat/13
        if(v>0)dik(kara,0,on+.004,y,y+.009,e.en)
        dik(kara,v*(w+.005),z,y,y+.009,e.der,v*PI*.5)
      }
    }
    kutu(krem,0,z,kursu-.16,kursu+.06,e.en+.39,e.der+.4,true)
  }
  const pencereler=Array.from({length:e.goz},(_,i)=>-w+adim*(.5+i))
  const cumbalar=e.cift?[0,e.goz-2]:[(e.goz-3)/2]
  const adet=e.cift?2:3,cikma=e.cift?1.89:1.63
  const tasan=i=>cumbalar.some(u=>i>=u&&i<u+adet)
  const salon=kursu+kat
  for(const bas of cumbalar){
    const x=pencereler[bas]+adim*(adet-1)*.5,gen=adet*adim-.28,f=on+cikma
    dik(govde,x,f,salon,h,gen,0,.74,1.06)
    for(const v of [-1,1])dik(govde,x+gen*.5*v,on+cikma*.5,salon,h,cikma,v*PI*.5)
    duz(kara,x,on+cikma*.5,salon,gen,cikma,true)
    if(!az){
      for(const j of [-1,1]){
        const u=x+gen*.5*j
        kutu(krem,u,f,salon,h,.19,.185)
        for(let katNo=1;katNo<e.kat;katNo++)dograma(u,on+cikma*.49,kursu+kat*katNo+.77,j*PI*.5,.88,2.32,bal,false)
        for(const q of [u-j*.32,u-j*1.13]){
          const A=[q,salon,on+.11],B=[q,salon-.98,on+.11],C=[q,salon,f-.13]
          yuz(kara,A,B,C)
          yuz(krem,[q-.057,B[1],B[2]],[q+.057,B[1],B[2]],[q+.057,C[1],C[2]],[q-.057,C[1],C[2]])
        }
      }
      for(let j=1;j<e.kat;j++)kutu(krem,x,on+cikma*.5,kursu+kat*j-.13,kursu+kat*j+.115,gen+.28,cikma+.34,true,true)
    }else dik(krem,x,f+.078,salon-.09,salon+.181,gen+.18)
    const u=gen*.5+.29,y=h+.04
    if(!az)kutu(krem,x,on+cikma*.55,h-.255,y,gen+.65,cikma+.63,true,true)
    dik(serit,x,f+.361,h-.21,h-.018,gen+.58)
    if(e.cift||id===5){
      kirma(kiremit,x,on+cikma*.23,y,gen+.65,cikma*2+.13,1.22)
    }else{
      const A=[x-u,y,f+.35],B=[x+u,y,f+.35],C=[x,y+1.61,f+.35]
      const D=[x-u,y,on-1.07],E=[x+u,y,on-1.07],F=[x,y+1.61,on-1.07]
      yuz(krem,A,B,C)
      yuz(kiremit,A,C,F,D,.82,1,[0,0,0,3.9,3.59,3.9,3.59,0])
      yuz(kiremit,C,B,E,F,.87,1,[0,3.9,0,0,3.59,0,3.59,3.9])
      if(!az){
        yuz(govde,[x-u+.57,y+.13,f+.385],[x+u-.57,y+.13,f+.385],[x,y+1.39,f+.385])
        for(let i=0;i<14;i++){
          const a=2*PI*i/14,b=2*PI*(i+1)/14
          yuz(lacivert,[x,y+.665,f+.414],[x+cos(a)*.353,y+.665+sin(a)*.353,f+.414],[x+cos(b)*.353,y+.665+sin(b)*.353,f+.414])
        }
        for(const q of [-.089,.089])dik(krem,x+q,f+.434,y+.36,y+.98,.038)
      }
    }
  }
  for(let j=0;j<e.kat;j++){
    const y=kursu+j*kat
    if(j>0){
      if(az)dik(krem,0,on+.087,y-.118,y+.137,e.en+.12)
      else kutu(krem,0,z,y-.133,y+.152,e.en+.255,e.der+.272,true,true)
    }
    for(let i=0;i<e.goz;i++){
      if(!j&&i===(e.goz-1)/2){kapi();continue}
      const f=on+(j&&tasan(i)?cikma:0)
      dograma(pencereler[i],f,y+.71,0,adim*.493,2.37,pencereRengi(i,j,0))
    }
    for(const yon of [-1,1]){
      const n=az?2:4
      for(let i=0;i<n;i++){
        const o=z+e.der*((.5+i)/n-.5)
        dograma(yon*w,o,y+.78,yon*PI*.5,az?1.74:1.24,2.23,pencereRengi(i,j,yon))
      }
    }
    const arkaGoz=az?(e.goz>6?3:2):e.goz
    for(let i=0;i<arkaGoz;i++)dograma(e.en*((i+.5)/arkaGoz-.5),arka,y+.76,PI,az?1.93:1.27,2.24,pencereRengi(i,j,2))
  }
  if(e.cift){
    const rw=e.goz===9?5.7:4.01
    const onde=on+1.36
    if(az){
      dik(krem,0,onde,salon-.2,salon+.134,rw)
      for(const q of [-1,1])dik(krem,q*(rw*.46),onde,.1,salon,.295)
    }else{
      kutu(duvar,0,on+.66,salon-.25,salon+.023,rw,1.48,true,true)
      for(const q of [-1,1]){
        const x=q*(rw*.45)
        kutu(krem,x,onde-.192,.14,salon-.19,.231,.239)
        for(const y of [.055,.46,salon-.49])kutu(krem,x,onde-.192,y,y+.194,.374,.39,true,true)
        kutu(panjur,x,onde-.61,salon+.97,salon+1.079,.14,1.49,true)
      }
      for(let j=0;j<21;j++){
        const x=rw*.9*(j/20-.5)
        dik(parmaklik,x,onde,salon,salon+1.01,j%5?.054:.093)
        if(j%2===1)dik(pirinc,x,onde+.025,salon+.47,salon+.585,.124)
      }
      for(const y of [salon+.16,salon+.923])kutu(panjur,0,onde,y,y+.111,rw,.132,true)
    }
  }
  if(id===4){
    const f=on+cikma+.91
    dik(krem,0,f,salon-.178,salon+.12,4.76)
    dik(panjur,0,f,salon+.948,salon+1.112,4.59)
    if(!az){
      duz(krem,0,f-.462,salon+.12,4.76,.94)
      duz(krem,0,f-.462,salon-.178,4.76,.94,true)
      for(let i=-9;i<=9;i++)dik(parmaklik,i*.244,f,salon+.12,salon+.948,i%3?.054:.103)
      for(const v of [-1,1]){
        const x=v*1.584
        kutu(panjur,x,f+.072,salon+.751,salon+.949,.972,.273,true,true)
        for(let i=-2;i<=2;i++)halka(i%2?cicek:filiz,x+i*.18,f+.23,salon+.917,salon+1.164,.101,0,4)
      }
    }
  }
  // Kırma çatı, ahşap saçak ve üstten boğumlu bacalar.
  if(!az){
    kutu(kara,0,z,h-.361,h-.231,e.en+.57,e.der+.57,true,true)
    kutu(krem,0,z,h-.231,h+.058,e.en+1.42,e.der+1.42,true,true)
    for(let i=0;i<15;i++){
      const x=(i-7)*e.en/15
      dik(krem,x,on+.507,h-.431,h-.211,.125)
      dik(krem,x+.062,on+.243,h-.431,h-.211,.528,PI*.5)
      dik(krem,x-.062,on+.243,h-.431,h-.211,.528,-PI*.5)
    }
  }
  dik(serit,0,on+.773,h-.197,h+.039,e.en+1.39)
  const mahya=2.51+(id===3?.85:0)
  kirma(kiremit,0,z,h+(az?0:.058),e.en+1.5,e.der+1.5,mahya)
  for(const v of [-1,1]){
    if(az&&v===1&&id!==3)continue
    const x=(w-2.62)*v,b=h+mahya+.47,z0=z-.78
    if(az){
      dik(duvar,x,z0,h+.5,b,.94)
      dik(duvar,x,z0,h+.5,b,.94,PI*.5)
    }else{
      kutu(duvar,x,z0,h+.5,b,.814,.821,true)
      kutu(makas,x,z0,b-.091,b+.116,.944,.951,true,true)
      kutu(kara,x,z0,b+.121,b+.396,.632,.62,true)
      kutu(krem,x,z0,b+.405,b+.491,.858,.851,true,true)
    }
  }
  if(!az){
    const u=w-(e.der+1.5)*.377+.75
    kutu(makas,0,z,h+mahya-.014,h+mahya+.145,u*2+.146,.223,true)
  }
  if(id===2){
    for(const v of [-1,1]){
      const x=v*4.48,b=z+2.54
      kutu(krem,x,b,h+.94,h+2.43,1.92,2.19)
      kirma(kiremit,x,b,h+2.43,2.25,2.55,.91)
      dik(v<0?bal:lacivert,x,b+1.148,h+1.396,h+2.287,1.084)
      if(!az)dik(krem,x,b+1.167,h+1.39,h+2.29,.072)
    }
  }
  // Büyük köşkün sekizgen cihannüması ve kurşun kaplı çatı külahı.
  if(id===3){
    const alt=h+mahya-1.24,ust=h+mahya+1.98
    const kursun=mal(0x596669,.57,.29)
    const yonler=az?[[-2.81,2.1],[2.81,2.1],[2.81,-2.1],[-2.81,-2.1]]:
      [[-2,2.26],[2,2.26],[3.17,1.18],[3.17,-1.18],[2,-2.26],[-2,-2.26],[-3.17,-1.18],[-3.17,1.18]]
    for(let i=0;i<yonler.length;i++){
      const [x0,z0]=yonler[i],[x1,z1]=yonler[(i+1)%yonler.length]
      const dx=x1-x0,dz=z1-z0,u=(x0+x1)*.5,v=z+(z0+z1)*.5
      const aci=Math.atan2(-dz,dx)
      dik(duvar,u,v,alt,ust,hypot(dx,dz),aci,.61,1.1)
      const n=az?2:i%4===0?3:1
      for(let j=0;j<n;j++){
        const f=(j-(n-1)/2)/n
        dograma(u+dx*f,v+dz*f,ust-1.971,aci,.847,1.56,i%3?bal:sari,false)
      }
      if(!az){
        dik(krem,u*1.1,z+(v-z)*1.1,ust-.22,ust,hypot(dx,dz)*1.1,aci)
        kutu(krem,x0,z+z0,alt,ust,.115,.115)
      }
      yuz(kursun,[x0*1.14,ust,z+z0*1.14],[x1*1.14,ust,z+z1*1.14],[0,ust+1.97,z],null,.74,1.19)
    }
    if(!az){
      halka(pirinc,0,z,ust+1.82,ust+2.45,.112,.049)
      halka(pirinc,0,z,ust+2.43,ust+2.68,.154,0)
    }
  }

  // Bahçe kapısında kandiller. Birkaç evde erguvan dalları deniz
  // cephesine, diğerlerinde servi ağaçları yamaç tarafına yükselir.
  function agac(x,z,boy,r,ince,pembe){
    const ag=ince?servi:pembe?erguvan:filiz,k=ince?.16:.59
    if(!az){
      halka(kara,x,z,.04,boy*k+.29,.168,.092,7,1,.036)
      if(ince){
        halka(ag,x,z,boy*k,boy*.34,.42*r,r,8,.96,.045)
        halka(ag,x+.045,z,boy*.34,boy*.72,r,r*.641,8,.96,-.079)
        halka(yaprak,x-.034,z,boy*.72,boy,r*.641,0,8,.96,.093)
      }else{
        for(let i=0;i<9;i++){
          const a=i*2.41,t=i/9
          const u=x+sin(a)*r*.56*(1-t),v=z+cos(a)*r*.82*(1-t)
          const q=boy*(.557+t*.414),w=r*(.39+.17*ras())
          const m=i%4===1?yaprak:ag
          halka(m,u,v,q-w*.68,q,.38*w,w,6,1.21)
          halka(m,u,v,q,q+.93*w,w,0,6,1.21,.17*w)
        }
      }
    }else if(ince){
      dik(kara,x,z,0,boy*.21,.32)
      halka(servi,x,z,boy*.13,boy*.32,.51*r,r,4)
      halka(yaprak,x,z,boy*.32,boy,r,0,5,.94,.15)
    }else{
      dik(kara,x,z,0,boy*.62,.32)
      halka(ag,x,z,boy*.49,boy*.7,.44*r,r,4,1.23)
      halka(ag,x,z,boy*.7,boy,r,0,4,1.23,.06)
    }
  }
  const sg=id%2===0?1:-1
  agac(sg*(w+e.yan*.556),on+1.29,h+1.45,e.yan*.396,true,false)
  if(e.yan>2.91||!az){
    agac(-sg*(w+e.yan*.53),on+.92,6.82,e.yan*.425,false,id===4||id===3)
    if(!az&&id===3)agac(sg*(w+e.yan*.58),arka+1.7,h-.43,e.yan*.392,true,false)
  }
  for(const v of [-1,1]){
    const gen=W-1.93,x=v*(W-.06-gen*.5)
    if(az){
      dik(duvar,x,D,0,.72,gen)
      dik(kor,v*1.93,D,.72,1.53,.53)
      continue
    }
    kutu(duvar,x,D-.165,.01,.59,gen,.33,true)
    kutu(krem,x,D-.165,.59,.707,gen,.388,true)
    kutu(duvar,v*(W-.16),0,.025,1.141,.319,2*D,true)
    kutu(krem,v*(W-.16),0,1.141,1.238,.344,2*D,true)
    const n=1+floor(gen/.37)
    for(let i=1;i<n;i++)dik(parmaklik,v*(1.9+gen*i/n),D-.158,.695,1.289,.041)
    dik(parmaklik,x,D-.145,1.202,1.28,gen)
    for(const u of [1.92,W-.23]){
      const k=v*u
      kutu(duvar,k,D-.218,.02,1.443,.431,.435,true)
      kutu(krem,k,D-.217,1.443,1.55,.517,.497,true)
      kutu(parmaklik,k,D-.218,1.55,1.68,.34,.361,true)
      kutu(kor,k,D-.218,1.68,2.047,.268,.264,true)
      kirma(parmaklik,k,D-.218,2.047,.48,.43,.166)
    }
    const p=v*(W*.47+.81),y=D-1.11
    kutu(yaprak,p,y,.056,.684,gen*.63,1.026,true)
    for(let i=0;i<9;i++){
      const q=p+(i-4)*gen*.064
      halka(i%3?filiz:cicek,q,y,.54,.88+ras()*.17,.26,.11,4)
    }
  }
  if(!az){
    for(let i=-8;i<=8;i++){
      const b=1.09+.39*(1-(i/8)**2)
      dik(parmaklik,.198*i,D-.134,.08,b,i? .048:.087)
      dik(pirinc,.198*i,D-.111,b-.022,b+.098,.076)
    }
    for(const y of [.29,.893])dik(parmaklik,0,D-.111,y,y+.076,3.52)
    kutu(duvar,0,-D+.122,.01,1.124,2*W,.24,true)
  }
  return sonuc()
}
