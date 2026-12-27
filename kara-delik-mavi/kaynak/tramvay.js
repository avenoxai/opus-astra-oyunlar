import * as T from 'three'
import { mal, tohumlu } from './bicim.js'

const { PI, cos, sin, atan2, hypot } = Math
const iki=[-1,1]
const yukari=new T.Vector3(0,1,0)

// Aynı malzemenin sac, döküm ve profil parçaları tek geometride toplanır.
function atolye(){
  const hazne=new Map(), kalip=new Map()
  const v=new T.Vector3(), n=new T.Vector3(), bicim=new T.Matrix4(), normal=new T.Matrix3()
  const yon=new T.Quaternion(), olcek=new T.Vector3(), donus=new T.Euler(), merkez=new T.Vector3()
  let tar=1
  function depo(m){
    if(!hazne.has(m))hazne.set(m,{p:[],n:[]})
    return hazne.get(m)
  }
  function parca(m,geo,x,y,z,w,h,d){
    const b=depo(m)
    bicim.compose(merkez.set(x,y,z),yon,olcek.set(w,h,d))
    normal.getNormalMatrix(bicim)
    const a=geo.attributes,ix=geo.index.array
    for(let i=0;i<ix.length;i++){
      const j=ix[i]
      v.fromBufferAttribute(a.position,j).applyMatrix4(bicim)
      n.fromBufferAttribute(a.normal,j).applyMatrix3(normal).normalize()
      b.p.push(tar*v.x,v.y,tar*v.z)
      b.n.push(tar*n.x,n.y,tar*n.z)
    }
  }
  const kutu=new T.BoxGeometry()
  function blok(m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    yon.setFromEuler(donus.set(rx,ry,rz,'YXZ'))
    parca(m,kutu,x,y,z,w,h,d)
  }
  function mil(m,a,b,r,k=6){
    if(!kalip.has(k))kalip.set(k,new T.CylinderGeometry(1,1,1,k))
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=v.length()
    yon.setFromUnitVectors(yukari,v.normalize())
    parca(m,kalip.get(k),(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,h,r)
  }
  function halka(m,x,y,z,r,b,k=16,s=5,rx=0,rz=0){
    const id=r+'/'+b+'/'+k+'/'+s
    if(!kalip.has(id))kalip.set(id,new T.TorusGeometry(r,b,s,k))
    yon.setFromEuler(donus.set(rx,0,rz,'ZXY'))
    parca(m,kalip.get(id),x,y,z,1,1,1)
  }
  function uc(m,a,b,c){
    const t=depo(m)
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    n.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
    v.cross(n).normalize()
    for(const p of [a,b,c]){
      t.p.push(tar*p[0],p[1],tar*p[2])
      t.n.push(tar*v.x,v.y,tar*v.z)
    }
  }
  function dort(m,a,b,c,d){uc(m,a,b,c);uc(m,c,d,a)}
  function cift(fn){
    fn()
    tar=-1
    fn()
    tar=1
  }
  function bitir(){
    const g=new T.Group()
    for(const [m,{p,n}] of hazne){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      g.add(new T.Mesh(geo,m))
    }
    return g
  }
  return {blok,mil,halka,uc,dort,cift,bitir}
}

function vagon(){
  const {blok,mil,halka,uc,dort,cift,bitir}=atolye()
  const kirmizi=mal(0xc41e24,.31,.16), bordo=mal(0x84151c,.37,.22), yakut=mal(0xe43729,.27,.18)
  const fildisi=mal(0xffe4b2,.46,.1), acik=mal(0xfff1cf,.32,.12)
  const yaldiz=mal(0xf3c766,.28,.54), pirinc=mal(0xc48138,.25,.66), bronz=mal(0x88542e,.37,.56)
  const koyu=mal(0x252934,.6,.28), ray=mal(0x50515a,.27,.63), lastik=mal(0x141822,.78,.08)
  const yesil=mal(0x254346,.34,.21), ahsap=mal(0x79381d,.4,.04,'ahsap')
  const pencere=[mal(0x17343f,.15,.62),mal(0x203d46,.13,.64),mal(0x1b3640,.16,.58)]
  const yansi=mal(0x458484,.18,.62), gok=mal(0x81b4bb,.16,.56), celik=mal(0xc1b9a4,.21,.72)
  const far=mal(0xffd888,.17,.08,'',3.5), isik=mal(0xff9d41,.22,.1,'',1.4), fren=mal(0xff3624,.24,.16,'',1.05)

  // Köşeleri kırılmış gövde, pervaz ve yuvarlatılmış çatı.
  function kesit(y,x,z){
    const u=x-.54,h=z-.29,b=h-.25
    return [[-u,y,z],[u,y,z],[x-.055,y,h],[x,y,b],[x,y,-b],[x-.055,y,-h],
      [u,y,-z],[-u,y,-z],[-x+.055,y,-h],[-x,y,-b],[-x,y,b],[-x+.055,y,h]]
  }
  function sac(tabakalar){
    let alt
    for(const [m,y,x,z] of tabakalar){
      const ust=kesit(y,x,z)
      for(let i=0;i<ust.length;i++){
        const j=(i+1)%ust.length
        if(alt)dort(m,alt[i],alt[j],ust[j],ust[i])
        else uc(m,[0,y,0],ust[j],ust[i])
        if(y===tabakalar[tabakalar.length-1][1])uc(m,[0,y,0],ust[i],ust[j])
      }
      alt=ust
    }
  }
  sac([
    [koyu,.48,.977,3.90],[bordo,.65,1.037,3.99],[kirmizi,.89,1.068,4.02],
    [pirinc,.925,1.079,4.027],[kirmizi,1.501,1.079,4.027],
    [yaldiz,1.519,1.079,4.027],[kirmizi,1.558,1.079,4.027],[fildisi,1.648,1.086,4.032],
    [pirinc,1.673,1.096,4.037],[ahsap,1.715,1.075,4.007],
    [bordo,2.641,1.075,4.007],[kirmizi,2.70,1.095,4.023],[yaldiz,2.738,1.102,4.03],
    [kirmizi,2.872,1.102,4.03],[fildisi,2.93,1.116,4.054],[bronz,2.98,1.125,4.076],
    [acik,3.014,1.125,4.076],[fildisi,3.10,1.067,4.012],[fildisi,3.193,.825,3.76],
    [acik,3.221,.69,3.54]
  ])
  // Camın üst şeridinde gökyüzü, kenarında iki dar yansıma izi.
  function cam(x,z,a,w,h,y,i){
    const c=cos(a),s=sin(a)
    const ko=(u,b,d)=>[x+c*u+s*d,y+b,z-s*u+c*d]
    const cub=(m,u,b,d,l,t,k)=>blok(m,...ko(u,b,d),l,t,k,a)
    const plaka=(m,x1,y1,x2,y2,d)=>dort(m,ko(x1,y1,d),ko(x2,y1,d),ko(x2,y2,d),ko(x1,y2,d))
    const b=w/2,t=h/2
    cub(ahsap,0,0,.012,w+.064,h+.067,.034)
    plaka(pencere[i%3],-b,-t,b,t,.031)
    plaka(yansi,-b,.28*h,b,t,.032)
    plaka(gok,-b,.415*h,b,t,.033)
    cub(pirinc,0,.273*h,.036,w,.019,.015)
    cub(yaldiz,0,-t-.012,.034,w+.03,.022,.015)
    const p=-.446*w+(i%4)*.042*w
    for(const delta of [0,.13]){
      const q=p+w*delta, l=delta?.025*w:.092*w
      dort(yansi,ko(q,-t,.033),ko(q+l,-t,.033),ko(q+l+w*.38,.263*h,.033),ko(q+w*.38,.263*h,.033))
    }
  }
  // Numara fırça vuruşları gibi düzlemsel altın levhalarla çizilir.
  function numara(x,y,z,a,k){
    const cosA=cos(a),sinA=sin(a)
    const v=(u,b)=>[x+u*k*cosA,y+b*k,z-u*k*sinA]
    function iz(p,q,h){
      const du=q[0]-p[0],dy=q[1]-p[1],r=h/hypot(du,dy)
      const b=(t,s)=>v(t[0]-s*dy*r,t[1]+s*du*r)
      dort(yaldiz,b(p,-1),b(q,-1),b(q,1),b(p,1))
    }
    const p=[[-.76,.28],[-.63,.42],[-.37,.47],[-.19,.35],[-.18,.16],[-.78,-.44],[-.16,-.44]]
    for(let i=1;i<p.length;i++)iz(p[i-1],p[i],.066)
    iz([.11,.41],[.77,.41],.074)
    iz([.76,.44],[.30,-.47],.078)
    iz([.24,-.04],[.62,-.04],.044)
  }
  cift(()=>{
    // Ön sahanlık ve iki dar yan cam.
    cam(0,4.008,0,.993,.825,2.164,0)
    for(const s of iki){
      const a=atan2(.29,.485)*s
      cam(.7775*s,3.862,a,.448,.827,2.164,1)
      mil(pirinc,[s*.545,1.676,4.034],[s*.545,2.715,4.034],.021)
      mil(celik,[s*1.004,1.704,3.789],[s*1.004,2.725,3.789],.024)
    }
    // Silecek ve aynalı far.
    mil(koyu,[-.358,1.728,4.065],[.095,2.103,4.065],.012,5)
    mil(koyu,[-.081,2.006,4.068],[.289,2.215,4.068],.018,5)
    blok(bordo,0,2.824,4.067,1.128,.258,.115)
    blok(pirinc,0,2.825,4.126,1.066,.226,.021)
    blok(yesil,0,2.825,4.141,1.034,.199,.013)
    numara(0,2.825,4.15,0,.142)
    for(const s of iki){
      for(const i of [0,1])blok(fildisi,.334*s,2.821+.047*i,4.15,.204-.058*i,.012,.012)
    }
    const lens=(m,z,b,r)=>mil(m,[0,1.225,z],[0,1.225,z+b],r,20)
    lens(bordo,4.019,.098,.21)
    lens(koyu,4.101,.069,.186)
    lens(pirinc,4.16,.045,.16)
    lens(far,4.197,.035,.132)
    halka(yaldiz,0,1.225,4.22,.139,.014,20,5)
    for(const s of iki){
      mil(pirinc,[s*.412,1.349,4.018],[s*.412,1.349,4.101],.055,10)
      mil(isik,[s*.412,1.349,4.099],[s*.412,1.349,4.12],.039,10)
      mil(bronz,[s*.527,.841,4.026],[s*.527,.841,4.09],.071,10)
      mil(fren,[s*.527,.841,4.08],[s*.527,.841,4.105],.054,10)
      mil(pirinc,[s*.29,.98,4.06],[s*.69,.98,4.06],.013)
      mil(pirinc,[s*.69,.98,4.06],[s*.982,.98,3.845],.013)
    }
    // Tampon, koruma ızgarası, çekme kancası.
    blok(koyu,0,.637,4.033,1.738,.145,.196)
    blok(ray,0,.671,4.136,1.61,.061,.025)
    blok(lastik,0,.539,4.129,.282,.173,.276)
    blok(ray,0,.539,4.273,.32,.134,.054)
    blok(koyu,0,.165,4.119,1.47,.054,.082)
    for(let j=-6;j<=6;j++)mil(ray,[j*.128,.588,4.027],[j*.115,.174,4.109],.019,5)
    // Uzun yan yüzey.
    for(let i=0;i<6;i++){
      const z=(i-2.5)*.852
      cam(1.076,z,PI/2,.759,.87,2.164,i)
      if(i<5){
        blok(yakut,1.112,2.176,z+.426,.028,1.049,.046)
        blok(yaldiz,1.126,2.176,z+.426,.006,.974,.012)
      }
    }
    for(const y of [.987,1.443])blok(yaldiz,1.083,y,0,.011,.017,4.97)
    for(const z of [-2.485,-.433,.433,2.485])blok(yaldiz,1.083,1.215,z,.011,.45,.017)
    numara(1.091,1.215,0,PI/2,.269)
    for(const s of iki){
      for(const y of [1.177,1.241])blok(yaldiz,1.09,y,s*1.45,.009,.017,y>1.2?1.472:1.226)
      // Çift kanatlı giriş, dar basamaklar, tutamaklar.
      blok(bordo,1.083,1.671,3.039*s,.026,2.047,.99)
      for(const z of [2.824,3.259]){
        blok(kirmizi,1.10,1.155,z*s,.017,.894,.421)
        cam(1.078,z*s,PI/2,.354,.90,2.131,2)
        blok(ahsap,1.118,1.094,z*s,.015,.618,.038)
      }
      for(const z of [2.58,3.484]){
        mil(yaldiz,[1.146,.945,s*z],[1.146,2.481,s*z],.019)
        for(const h of [.958,2.468])mil(pirinc,[1.07,h,s*z],[1.146,h,s*z],.024)
      }
      for(let i=0;i<2;i++){
        blok(koyu,1.042,.331+.214*i,s*3.021,.254,.063,.978)
        blok(yaldiz,1.173,.351+.214*i,s*3.021,.011,.022,.978)
      }
    }
  })
  // Kısa dingil aralığı ve yay kasetleri.
  blok(koyu,0,.402,0,1.47,.344,5.402)
  for(const z of [-1.593,1.593]){
    mil(ray,[-.83,.331,z],[.83,.331,z],.105,10)
    for(const s of iki){
      const dol=(m,a,b,r,n=18)=>mil(m,[a*s,.331,z],[b*s,.331,z],r,n)
      dol(ray,.476,.624,.331,20)
      dol(lastik,.624,.648,.28)
      dol(pirinc,.647,.686,.175,10)
      blok(koyu,.745*s,.359,z,.186,.244,.337)
      for(let i=0;i<3;i++)blok(ray,.777*s,.377+.064*i,z,.155,.044,1.119-.197*i)
      dol(bronz,.843,.912,.11,8)
    }
  }
  // Çatı feneri, havalandırma ve mafsallı akım toplayıcı.
  blok(ahsap,0,3.237,0,1.253,.144,5.741)
  blok(acik,0,3.353,0,1.358,.088,5.864)
  for(const s of iki){
    blok(pirinc,.696*s,3.193,0,.033,.046,7.021)
    for(let i=-6;i<=6;i++){
      blok(yesil,.63*s,3.262,i*.428,.014,.075,.321)
      blok(yaldiz,.662*s,3.409,i*.428,.025,.027,.038)
    }
    mil(bronz,[s*.37,3.399,-.89],[s*.37,3.399,.973],.041)
    for(const z of [-.83,.86]){
      mil(koyu,[s*.369,3.397,z],[s*.369,3.571,z],.071,8)
      for(const h of [3.436,3.499,3.555])mil(celik,[s*.369,h,z],[s*.369,h+.024,z],.095,8)
    }
    for(const z of [-2.640,-1.856,-1.063,-.33,.416,1.22,2.032,2.765]){
      mil(fildisi,[s*1.042,3.126,z],[s*.692,3.224,z],.021,5)
    }
    mil(koyu,[-.42,3.564,s*.856],[.42,3.564,s*.856],.042)
    mil(ray,[-.42,4.185,s*1.47],[.42,4.185,s*1.47],.032)
    for(const d of iki){
      mil(koyu,[d*.384,3.574,0],[d*.345,4.185,s*1.47],.042)
      mil(koyu,[d*.345,4.185,s*1.47],[d*.29,4.79,.218],.036)
      mil(pirinc,[d*.345,4.185,s*1.47],[d*.421,4.185,s*1.47],.077,8)
    }
  }
  for(const s of iki)mil(koyu,[s*.386,3.56,-.867],[s*.386,3.56,.868],.037)
  mil(bronz,[-.757,4.807,.218],[.757,4.807,.218],.043,8)
  for(const s of iki)mil(bronz,[s*.745,4.807,.218],[s*.853,4.681,.218],.032)
  return bitir()
}

function simitci(){
  const {blok,mil,halka,uc,dort,cift,bitir}=atolye()
  const kiraz=mal(0xbd1e27,.42,.13), nar=mal(0xe53929,.53,.08), koyu=mal(0x80131d,.43,.12)
  const beyaz=mal(0xffe8bf,.55,.12), metal=mal(0x393c43,.32,.56), siyah=mal(0x17212b,.74,.08)
  const yaldiz=mal(0xf6c575,.3,.49), sarimsi=mal(0xd29954,.32,.62), tahta=mal(0xb47342,.57,.07,'ahsap')
  const turkuaz=mal(0x548389,.18,.62), yansi=mal(0xa0c4be,.19,.56)
  const kumas=[mal(0xe3382c,.76,.01,'kumas'),mal(0xffedd6,.77,0,'kumas')]
  const isin=mal(0xffd08e,.24,.15,'',1.06)
  const simitler=[0xbc651e,0xd98a32,0x9c4b1c].map(c=>mal(c,.76,.03,'hamur'))
  const susam=mal(0xffdd87,.69), ras=tohumlu(375)
  blok(koyu,0,.625,0,1.306,.072,.656)
  blok(kiraz,0,.782,0,1.362,.287,.687)
  blok(yaldiz,0,.911,0,1.405,.038,.722)
  blok(tahta,0,.947,0,1.433,.057,.749)
  blok(koyu,0,.973,0,1.419,.013,.741)
  mil(metal,[-.302,.299,-.393],[-.302,.299,.393],.042,8)
  for(const s of iki){
    const j=s*.361
    // Boyalı tekerler, göbek, dingil ve destek çatalı.
    halka(siyah,-.302,.299,j,.279,.02,20,6)
    halka(nar,-.302,.299,j,.257,.018,20,4)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      mil(kiraz,[-.302,.299,j],[-.302+cos(a)*.255,.299+sin(a)*.255,j],.009,4)
    }
    mil(kiraz,[-.302,.299,s*.337],[-.302,.299,s*.402],.062,10)
    mil(yaldiz,[-.302,.299,s*.398],[-.302,.299,s*.425],.038,8)
    for(const d of iki)mil(koyu,[-.302,.299,s*.326],[-.302+.221*d,.608,s*.326],.019)
    blok(kiraz,.479,.332,s*.302,.049,.586,.049)
    blok(metal,.479,.027,s*.302,.079,.054,.075)
    mil(koyu,[.479,.129,s*.302],[.094,.616,s*.302],.017)
    mil(kiraz,[.67,.881,s*.305],[.794,.845,s*.305],.022)
    // Pano ve yaldızlı çerçeve.
    for(const y of [.691,.855])blok(yaldiz,0,y,.349*s,1.246,.012,.011)
    for(const x of [-.62,.62])blok(yaldiz,x,.773,.349*s,.011,.175,.011)
    for(const x of [-.408,.408])blok(beyaz,x,.774,s*.351,.306,.034,.012)
    halka(yaldiz,0,.774,.353*s,.049,.009,12,4)
    for(const x of [-.125,.125])halka(yaldiz,x,.774,s*.353,.033,.008,10,4)
    for(const h of [1.626,1.698])blok(kiraz,0,h,s*.359,1.383,.053,.049)
    blok(turkuaz,0,1.662,s*.358,1.28,.037,.034)
    blok(yaldiz,0,1.594,s*.356,1.382,.018,.042)
    for(const x of [-.67,0,.67]){
      blok(kiraz,x,1.291,s*.352,.041,.661,.041)
      blok(sarimsi,x,1.307,s*.374,.012,.57,.007)
    }
    for(const x of [-.664,.664]){
      for(const b of [-1,1]){
        mil(yaldiz,[x*.954,1.604,s*.345],[x*.954,1.447,s*.345+b*.061],.008,4)
      }
      mil(koyu,[x,1.707,s*.345],[x,1.959,s*.345],.019)
      mil(yaldiz,[x,1.759,s*.345],[x,1.791,s*.345],.033)
    }
  }
  mil(tahta,[.795,.845,-.324],[.795,.845,.324],.028,8)
  blok(kiraz,.479,.226,0,.04,.039,.637)
  cift(()=>{
    blok(kiraz,.669,1.649,0,.049,.099,.72)
    blok(yaldiz,.669,1.598,0,.04,.018,.72)
    blok(isin,0,1.598,.231,1.147,.018,.025)
    // Vitrinin kenarında gökyüzü izleri. Tezgâhın içi görüşe açık kalır.
    for(const x of [-.58,.084]){
      for(const [dx,b] of [[0,.023],[.048,.009]]){
        const a=x+dx
        dort(yansi,[a,1.254,.365],[a+b,1.254,.365],[a+b+.203,1.57,.365],[a+.203,1.57,.365])
      }
    }
    blok(sarimsi,0,1.012,.333,1.323,.049,.016)
    blok(sarimsi,.643,1.012,0,.016,.049,.663)
    blok(tahta,.634,1.313,0,.032,.017,.658)
  })
  blok(yaldiz,0,1.298,-.119,1.255,.024,.428)
  blok(tahta,0,1.314,-.119,1.247,.016,.419)
  // Kıyıya bakan simit dizileri, üzerlerine düzensiz yerleştirilen susamlar.
  function ekmek(x,y,z,kat){
    const a=-PI/2+.018*(ras()-.5),m=simitler[Math.floor(ras()*3)]
    halka(m,x,y,z,.069,.018,kat?11:8,4,a,ras()*.025-.0125)
    if(!kat)return
    for(let j=0;j<7;j++){
      const q=(j+ras())*2*PI/7,r=.068+(ras()-.5)*.005
      const u=x+r*cos(q),v=z+r*sin(q)
      uc(susam,[u-.004,y+.016,v-.002],[u+.002,y+.019,v+.004],[u+.005,y+.017,v-.003])
    }
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.177
    for(let j=0;j<3;j++){
      const z=(j-1)*.191,n=1+(i+j)%3
      for(let k=0;k<n;k++)ekmek(x+.003*ras(),.997+.035*k,z+.008*ras(),k===n-1)
    }
    for(let j=0;j<2;j++)ekmek(x,1.339,-.206+.18*j,1)
  }
  // Kubbeli tente ve dilimlerin tek parça kıvrımlı etekleri.
  const bolum=11,w=1.646/bolum
  const profil=[[0,2.093],[.219,2.026],[.364,1.954],[.478,1.854]]
  for(const s of iki){
    for(let i=0;i<bolum;i++){
      const a=-.823+i*w,b=a+w,m=kumas[i%2]
      for(let j=1;j<profil.length;j++){
        const [z,y]=profil[j-1],[z2,y2]=profil[j]
        dort(m,[s*a,y,s*z],[s*a,y2,s*z2],[s*b,y2,s*z2],[s*b,y,s*z])
      }
      for(let j=0;j<6;j++){
        const p=a+j*w/6,q=p+w/6
        const alt=u=>1.813-.058*sin(PI*u/6)
        dort(m,[s*p,1.854,s*.478],[s*p,alt(j),s*.478],[s*q,alt(j+1),s*.478],[s*q,1.854,s*.478])
      }
    }
    for(let j=1;j<profil.length;j++){
      const [z,y]=profil[j-1],[z2,y2]=profil[j]
      for(const d of iki){
        const a=[s*.823,y,d*z],b=[s*.823,y2,d*z2],c=[s*.823,1.812,d*z2],e=[s*.823,1.812,d*z]
        if(d===s)dort(kumas[(j+1)%2],a,b,c,e)
        else dort(kumas[(j+1)%2],e,c,b,a)
      }
    }
    mil(sarimsi,[s*.794,2.041,0],[s*.794,2.149,0],.019,8)
  }
  mil(koyu,[-.818,2.094,0],[.818,2.094,0],.014,6)
  return bitir()
}

export function sokakAraclari(){
  return {tramvay:vagon(),tezgah:simitci()}
}
