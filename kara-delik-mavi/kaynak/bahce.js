import * as T from 'three'

// Ölçüler metre. Bütün parçalar kendi ekseninde, ayaklar y=0'da.
const pi = Math.PI, tau = 2 * pi, {sin, cos, sqrt, hypot} = Math
const ust = [0, 1, 0], sag = [1, 0, 0], on = [0, 0, 1]
const ekle = (v, u, s=1) => [v[0]+u[0]*s, v[1]+u[1]*s, v[2]+u[2]*s]
const fark = (a, b) => ekle(a, b, -1)
const carp = (v,s) => [v[0]*s, v[1]*s, v[2]*s]
const biri = v => carp(v, 1/(hypot(...v)||1))
const ic = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const dis = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const cevre = (a,r,y) => [r*cos(a),y,r*sin(a)]
const seri = (n,f) => Array.from({length:n},(_,i)=>f(i))

function malzeme(color, roughness=.68, metalness=0, tip='', emissive=0) {
  const m = new T.MeshStandardMaterial({color,roughness,metalness,emissive})
  if (tip) m.userData.tip=tip
  return m
}

function atolye() {
  const hazne = new Map()
  function uc(m,a,b,c,yon,na,nb,nc) {
    let v = dis(fark(b,a),fark(c,a))
    if(ic(v,v)<1e-22) return
    if (yon && ic(yon,v)<0) {
      v=carp(v,-1)
      const q=b, qn=nb
      b=c
      c=q
      nb=nc
      nc=qn
    }
    if (!na || !nb || !nc) na=nb=nc=biri(v)
    let s=hazne.get(m)
    if (!s) hazne.set(m,s={p:[],n:[]})
    s.p.push(...a,...b,...c)
    s.n.push(...na,...nb,...nc)
  }
  function dort(m,a,b,c,d,v,na,nb,nc,nd) {
    uc(m,a,b,c,v,na,nb,nc)
    uc(m,c,d,a,v,nc,nd,na)
  }

  // Ardışık iki halkanın malzemesi ikinci halkadan okunur.
  function torna(m,x,z,profil,n=12,yumusak=true,aci=0) {
    const nokta=([r,y],a) => [x+r*cos(a),y,z+r*sin(a)]
    for (let j=1; j<profil.length; j++) {
      const p=profil[j-1], q=profil[j], mm=q[2]||m
      const normal=a=>biri(cevre(a,q[1]-p[1],p[0]-q[0]))
      for (let i=0; i<n; i++) {
        const a=aci+tau*i/n, b=aci+tau*(i+1)/n
        const u=yumusak?normal(a):null, v=yumusak?normal(b):null
        dort(mm,nokta(p,a),nokta(p,b),nokta(q,b),nokta(q,a),normal((a+b)/2),u,v,v,u)
      }
    }
  }

  function boru(m,iz,r,n=6,kapak=false,yan) {
    const yon = i=>biri(fark(iz[Math.min(i+1,iz.length-1)],iz[Math.max(0,i-1)]))
    let ana=yan||(Math.abs(yon(0)[2])<.94?on:sag), once, onceN
    for(let j=0; j<iz.length; j++) {
      const t=yon(j), k=biri(dis(t,ana))
      ana=dis(k,t)
      const norm=seri(n,i=>ekle(carp(ana,cos(tau*i/n)),k,sin(tau*i/n)))
      const halka=norm.map(v=>ekle(iz[j],v,Array.isArray(r)?r[j]:r))
      for(let i=0;i<n;i++) {
        const h=(i+1)%n
        if (j) dort(m,once[i],once[h],halka[h],halka[i],ekle(norm[i],norm[h]),
          n>=5?onceN[i]:null,onceN[h],norm[h],norm[i])
        if(kapak && (j===0 || j===iz.length-1)) uc(m,iz[j],halka[i],halka[h],carp(t,j?1:-1))
      }
      once=halka
      onceN=norm
    }
  }

  // Pahlı çıta. Kesit y-z düzleminde, uzun yön x boyunca.
  function cita(m,x0,x1,y,z,kalinlik,en,aci=0,pah=.002) {
    const h=kalinlik/2, w=en/2, p=Math.min(h*.45,w*.45,pah)
    const k=cos(aci), s=sin(aci)
    const kesit = p
      ? [[h-p,-w],[h,-w+p],[h,w-p],[h-p,w],[-h+p,w],[-h,w-p],[-h,-w+p],[-h+p,-w]]
      : [[h,-w],[h,w],[-h,w],[-h,-w]]
    const halka=x=>kesit.map(([a,b])=>[x,y+a*k-b*s,z+a*s+b*k])
    const sol=halka(x0), sagU=halka(x1)
    for(let i=0;i<kesit.length;i++) {
      const j=(i+1)%kesit.length
      const d=fark(ekle(sol[i],sol[j]),[2*x0,2*y,2*z])
      dort(m,sol[i],sagU[i],sagU[j],sol[j],d)
      if(i>0 && j) {
        uc(m,sol[0],sol[i],sol[j],[-1,0,0])
        uc(m,sagU[0],sagU[i],sagU[j],sag)
      }
    }
  }

  function bitir(isim) {
    const grup=new T.Group()
    grup.name=isim
    for(const [m,{p,n}] of hazne) {
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      grup.add(new T.Mesh(g,m))
    }
    hazne.clear()
    return grup
  }
  return {uc,dort,torna,boru,cita,bitir}
}

export function bahceTakimi() {
  const {uc,dort,torna,boru,cita,bitir}=atolye()
  const dokum=malzeme(0x173537,.44,.58), golge=malzeme(0x101f21,.51,.49)
  const pirinc=malzeme(0xe8ad58,.28,.84), patina=malzeme(0x996532,.44,.74)
  const boya=malzeme(0x255451,.45,.36)
  const tahta=(renk,r=.48)=>malzeme(renk,r,.02,'ahsap')
  const ceviz=[0x994e29,0xab5b30,0x9e542c,0xad6037,0xa4582d].map(c=>tahta(c,.39))
  const firuze=[tahta(0x148482),tahta(0x228e88),tahta(0x187771)]
  const kestane=[tahta(0xc2763e),tahta(0xaf582b),tahta(0xbb6835)]
  const iki=[-1,1]
  const sap = (x,z,h=.015,r=.019) => torna(golge,x,z,
    [[0,0],[r,0],[r,h*.65],[r*.74,h,patina],[0,h]],8)

  function masaYap() {
    const r=.439, kal=.0015, y=.76, alt=.726
    for(let i=0;i<9;i++) {
      const z0=-r+2*r*i/9+(i===0?.0001:.00085)
      const z1=-r+2*r*(i+1)/9-(i===8?.0001:.00085)
      const orta=(z0+z1)/2, m=ceviz[[1,3,2,0,4,2,1,3,4][i]]
      const n=Math.ceil((Math.asin(z1/r)-Math.asin(z0/r))*21)
      function kes(y,u) {
        const a=Math.asin((z0+u)/(r-u)), b=Math.asin((z1-u)/(r-u))
        const c=seri(n+1,j=>cevre(a+(b-a)*j/n,r-u,y))
        return c.concat(c.slice().reverse().map(([x,h,z])=>[-x,h,z]))
      }
      const ustKen=kes(y,kal), pah=kes(y-kal,0), altKen=kes(alt,0)
      for(let j=0;j<ustKen.length;j++) {
        const k=(j+1)%ustKen.length
        const d=ekle(pah[j],pah[k])
        const yan=[d[0],0,d[2]-2*orta]
        uc(m,[0,y,orta],ustKen[j],ustKen[k],ust)
        dort(m,ustKen[j],ustKen[k],pah[k],pah[j],ekle(yan,ust,1))
        dort(m,pah[j],pah[k],altKen[k],altKen[j],yan)
        uc(m,[0,alt,orta],altKen[j],altKen[k],[0,-1,0])
      }
    }
    // Kenar bandının üstünde iki farklı parlaklıkta ince pirinç hatlar var.
    torna(patina,0,0,[[.437,.726],[.446,.726],[.45,.73,pirinc],[.45,.733],
      [.449,.734,golge],[.449,.752,dokum],[.45,.753,pirinc],[.45,.756],
      [.447,.7595,pirinc],[.444,.76],[.442,.76,pirinc],[.439,.758],
      [.439,.726,golge]],96)
    torna(golge,0,0,[[.375,.725],[.39,.704],[.416,.705],[.419,.712,patina],
      [.419,.726],[.375,.726]],48)
    // Kum döküm ayak, dar gövde ve göbekten çıkan dört eğrisel kol.
    torna(dokum,0,0,[[0,.04],[.057,.04],[.067,.057],[.067,.102],[.075,.11,patina],
      [.068,.121,pirinc],[.053,.131],[.042,.153],[.033,.173],[.035,.181,patina],
      [.035,.187,pirinc],[.031,.193],[.025,.558],[.03,.565,patina],[.03,.575,pirinc],
      [.029,.587],[.045,.612],[.048,.625],[.054,.633,patina],[.054,.644],
      [.041,.65],[.059,.686],[.103,.707],[.111,.712,patina],[.111,.726]],16)
    for(let j=0;j<4;j++) {
      const a=pi*(j*.5+.25), u=cevre(a+pi/2,1,0)
      const p=(d,y)=>cevre(a,d,y)
      const f=p(.294,0)
      sap(f[0],f[2],.022,.028)
      boru(dokum,[p(.043,.085),p(.11,.109),p(.16,.1),p(.241,.048),p(.283,.034),p(.294,.02)],
        [.027,.023,.018,.014,.02,.021],8,false,u)
      boru(patina,[p(.078,.065),p(.104,.063),p(.123,.077),p(.125,.088),p(.115,.102)],.007,5,false,u)
      boru(dokum,[p(.044,.636),p(.13,.69),p(.25,.714),p(.395,.714)],.012,6,false,u)
    }
    return bitir('Masa')
  }

  function sandalyeYap() {
    // Dövme demirin S kıvrımı arkalığa kadar tek parça yükselir.
    for(const t of iki) {
      const x=t*.183
      sap(t*.203,.207)
      sap(t*.202,-.22)
      boru(dokum,[[t*.203,.01,.207],[x,.15,.156],[x,.35,.143],[x,.412,.167],
        [x,.423,.176]],.012,6)
      boru(dokum,[[t*.202,.01,-.22],[x,.21,-.144],[x,.402,-.154],[x,.506,-.18],
        [x,.71,-.221],[x,.856,-.233]],.013,7)
      boru(dokum,[[x,.419,-.201],[x,.419,.198]],.013,6,true)
      boru(dokum,[[x,.174,-.155],[x,.189,-.11],[x,.189,.10],[x,.166,.155]],.007,5)
      boru(boya,[[x,.335,-.143],[x,.309,-.117],[x,.318,-.085],[x,.35,-.078],
        [x,.388,-.111],[x,.4,-.052],[x,.402,.045],[x,.366,.1],[x,.353,.147]],.0065,5)
      torna(patina,x,-.233,[[.014,.85],[.02,.86],[.017,.876,pirinc],[0,.881]],7)
    }
    for(let j=0;j<5;j++) {
      const z=(j-2)*.081
      cita(firuze[[2,0,1,0,2][j]],-.219,.219,.435,z,.02,.075,0,.0035)
      for(const t of iki) torna(pirinc,t*.183,z,[[.0046,.445],[.0038,.4464],[0,.4465]],6)
    }
    for(let j=0;j<3;j++) {
      const y=[.608,.716,.814][j], z=[-.182,-.196,-.207][j]
      cita(firuze[[2,0,1][j]],-.224,.224,y,z,j===2?.092:.065,.024,-.135,.004)
      for(const t of iki) boru(pirinc,[[t*.183,y,z+.011],[t*.183,y,z+.015]],[.005,.0038],6,true)
    }
    for(const z of [-.143,.153]) boru(golge,[[-.186,.215,z],[.186,.215,z]],.008,6)
    for(const t of iki) boru(dokum,[[t*.183,.24,-.146],[-t*.183,.404,-.157]],.006,5)
    return bitir('Sandalye')
  }

  function semsiyeYap() {
    const dilim=16, delta=tau/dilim
    const keten=new T.Color(0xffe8bf), nar=new T.Color(0xd43a2e)
    const fitil=new T.Color(0xffdb98), bal=new T.Color(0xc58949)
    const krem=new T.Color(0xffedca), kordon=new T.Color(0xa22e22)
    const mese=tahta(0xb67240,.49), mafsal=malzeme(0xb98954,.37,.61)
    const ip=malzeme(0xffdeb0,.9,0,'kumas'), dugum=malzeme(0xb33223,.84,0,'kumas')
    ip.userData.iz=dugum.userData.iz=42

    // UV her biçki parçasında ayrı. İlk koordinat iki dikiş arasında,
    // ikincisi siper ve saçakta ayrı ayrı yukarıdan aşağıya ilerler.
    function pamuk(iz) {
      const p=[],n=[],uv=[],c=[]
      const m=malzeme(0xffffff,.89,0,'kumas')
      m.userData.iz=iz
      m.vertexColors=true
      function ek(v,renk) {
        p.push(...v.p)
        n.push(...v.n)
        uv.push(v.u,v.v)
        c.push(renk.r*v.k,renk.g*v.k,renk.b*v.k)
      }
      function dik(en,boy,nokta,renk,ton) {
        const ag=boy.map((v,i)=>en(i).map(u=>{
          const h=iz===42?.012:.001
          const du=fark(nokta(Math.min(u+h,1),v),nokta(Math.max(u-h,0),v))
          const dv=fark(nokta(u,Math.min(v+h,1)),nokta(u,Math.max(v-h,0)))
          return {p:nokta(u,v),n:biri(dis(du,dv)),u,v,k:ton(u,v)}
        }))
        // Aynı dilimin tepeye doğru daralan sıralarında daha az düğüm
        // kullan. İki sırayı dikişler kesilmeden sırayla birbirine bağla.
        for(let i=1;i<ag.length;i++){
          const alt=ag[i],ust=ag[i-1]
          let j=0,k=0
          while(j<ust.length-1||k<alt.length-1){
            const a=ust[j],b=alt[k]
            const c=k===alt.length-1||j<ust.length-1&&ust[j+1].u<=alt[k+1].u
              ?ust[++j]:alt[++k]
            const t=renk((a.u+b.u+c.u)/3,i)
            ek(a,t);ek(c,t);ek(b,t)
          }
        }
      }
      function bitirBez(grup) {
        const g=new T.BufferGeometry()
        for(const [ad,dizi] of [['position',p],['normal',n],['color',c],['uv',uv]])
          g.setAttribute(ad,new T.Float32BufferAttribute(dizi,ad==='uv'?2:3))
        grup.add(new T.Mesh(g,m))
      }
      return {dik,bitirBez}
    }
    const siper=pamuk(41), etek=pamuk(42)
    const en=[0,.012,.066,.18,.327,.5,.673,.82,.934,.988,1]
    const omuz=[0,.012,.134,.31,.5,.69,.866,.988,1]
    const kalip=[[0,.012,.988,1],[0,.012,.5,.988,1],
      [0,.012,.245,.5,.755,.988,1],omuz,omuz,en]
    const boy=[0,.172,.383,.603,.813,1]
    const yaricap=v=>.027+1.193*v, yukseklik=v=>2.615-v*(.166+.284*v)

    // Döküm kaide, geçme pirinç yuva, kayar bilezik ve tornalı ceviz topuz.
    torna(dokum,0,0,[[0,0],[.21,0],[.205,.028],[.182,.044,patina],[.063,.05],
      [.034,.065],[.027,.137],[.018,.141,pirinc]],10)
    torna(ceviz[0],0,0,[[.019,.137],[.019,2.596],[.044,2.602,patina],
      [.05,2.623,pirinc],[.021,2.633,patina],[.032,2.649],[.03,2.663],
      [.016,2.68,pirinc],[0,2.69,pirinc]],10)
    torna(patina,0,0,[[.037,.761],[.022,.769,pirinc],[.019,.783]],8)
    torna(patina,0,0,[[.019,1.795],[.032,1.803,pirinc],[.031,1.847],
      [.047,1.854,pirinc],[.046,1.882,mafsal],[.019,1.89]],8)
    torna(mafsal,0,0,[[.019,2.55],[.049,2.567],[.052,2.607,pirinc]],8)

    for(let i=0;i<dilim;i++) {
      // Uzaktaki şemsiye açıları +Z'den +X'e sayar. İlk kırmızı dilimi
      // +X'ten başlatınca ayrıntı geçişinde çizgiler yer değiştirmez.
      const a=i*delta, ana=i%2===0, ton=ana?nar:keten
      const yon=cevre(a+delta*.5,1,0), faz=i*2.39
      // Her dilim iki gerginin kirişinde asılı. Bezin kenarında kabarık
      // kat payı, ortasında düşüm, etek yakınında ince gerilim kırışıkları.
      function ortu(u,v) {
        const r=yaricap(v), b=sin(pi*u)
        const kisim=ekle(cevre(a,r*(1-u),0),cevre(a+delta,r*u,yukseklik(v)))
        const kirisik=sin(5*pi*u+faz+2*v)*v*v*.0043
        const kat=.0038*Math.exp(-Math.min(u,1-u)*78)*v
        const sarkma=b*v*(.017+.021*sin(pi*v)+.003*sin(faz)+kirisik)
        return ekle(ekle(kisim,ust,kat-sarkma),yon,-.0055*b*v*v)
      }
      siper.dik(j=>kalip[j],boy,ortu,u=>u<.012?fitil:u>.988?bal:ton,
        (u,v)=>.94+.05*sin(faz)+.07*sin(pi*u)-.084*v*v+.023*sin(5*pi*u+faz+2*v))
      function sacak(u,v) {
        const b=4*u*(1-u), yay=b**.68
        const y=v*(.111+.071*yay+.003*b*sin(faz+tau*u))
        const pile=(.018*sin(4*pi*u+faz)+.011*sin(2*pi*u+faz))*yay-.008*b
        const kavis=.006*sin(pi*v)+.0045*sin(2*pi*Math.max(0,v-.87)/.26)
        return ekle(ortu(u,1),cevre(a+delta*u,v*(.012+pile)+kavis,-y))
      }
      etek.dik(()=>en,[0,.068,.87,.932,1],sacak,
        (u,k)=>k===1?fitil:k===3?(ana?bal:kordon):k===4?krem:ton,
        (u,v)=>.91+.044*sin(faz)+.072*sin(4*pi*u+faz)*v-.09*sin(pi*v))

      // Bir atlayarak yerleştirilen meşe kaburgalar, ara teller,
      // açma kolları ve bağlantı kelepçeleri.
      const iskelet=v=>cevre(a,yaricap(v),yukseklik(v)-(ana?.019:.009))
      boru(ana?mese:mafsal,[0,.383,.603,.813,.989].map(iskelet),
        ana?[.014,.015,.014,.012,.009]:.006,ana?4:3,false,cevre(a+pi*.5,1,0))
      if(!ana)continue
      const eklem=iskelet(boy[3])
      boru(mese,[cevre(a,.04,1.869),eklem],[.011,.0085],4)
      boru(mafsal,[iskelet(.583),iskelet(.623)],.016,5)
      boru(pirinc,[iskelet(.967),iskelet(.99)],.012,4)
      // Nar rengi iplikle sarılmış pamuk püskül.
      const [x,h,z]=sacak(0,1)
      torna(ip,x,z,[[0,h-.106],[.016,h-.102],[.006,h-.049],
        [.01,h-.04,dugum],[.005,h-.031,dugum],[.003,h+.006]],4,false,pi*.25)
    }
    const grup=bitir('Şemsiye')
    siper.bitirBez(grup)
    etek.bitirBez(grup)
    return grup
  }

  function saksiYap() {
    const kil=malzeme(0xbb5432,.81,0,'tas'), sir=malzeme(0xe48056,.66)
    const mavi=malzeme(0x177e81,.39), kemik=malzeme(0xffdfa6)
    const toprak=malzeme(0x462a1b,.92,0,'tas')
    const ot=[0x214e32,0x3b713e,0xacb865].map(c=>malzeme(c,.8,0,'yaprak'))
    const nar=[0xdc2825,0xff452e,0xb71434,0xff6246,0xff8082].map(c=>malzeme(c,.7,0,'yaprak'))
    torna(kil,0,0,[[0,0],[.147,0],[.158,.03,sir],[.119,.041],
      [.166,.226],[.168,.233,kemik],[.177,.272,mavi],[.178,.277,kemik],
      [.18,.289],[.194,.292],[.194,.329,sir],[.188,.336],[.165,.336,sir],[.163,.3],
      [0,.306,toprak]],20)
    for(let j=0;j<20;j++) {
      const a=j*tau/20, u=pi/20
      uc(kemik,cevre(a,.169,.235),cevre(a+u,.176,.264),
        cevre(a+2*u,.169,.235),cevre(a+u,1,0))
    }
    const p=cevre
    // Sardunyanın yedi yuvarlak dilimi hafif bir çanak yapar. Sapın
    // karşısında koyu bir yay, sap tarafında ise yaprağın çentiği var.
    const yap=[],ton=[],ix=[]
    const palet=[0x246337,0x56883a,0x407637,0x769b42,0x3c8248].map(c=>new T.Color(c))
    const pas=new T.Color(0x733b33),goz=new T.Color(0x90ab53)
    function kose(v,c){
      yap.push(...v)
      ton.push(c.r,c.g,c.b)
      return yap.length/3-1
    }
    for(let j=0;j<22;j++) {
      const a=j*2.4,u=sin(j*7.13),v=cos(j*5.25),eg=.49+.37*v+.13*cos(j*3)
      const orta=p(a,.19+.086*v,.485+.12*u),boy=.074+.008*v,en=.083+.009*u
      const eks=p(a,cos(eg),-sin(eg)),yan=p(a+pi/2,1,0),n=dis(yan,eks)
      boru(ot[1],[p(a,.09,.304),orta],.0038,3)
      const oz=kose(orta,goz),renk=palet[j%5]
      for(let i=0;i<14;i++){
        const b=i*pi/7,c=cos(b),s=sin(b),disi=i%2?.904:1
        const yar=i===7?.26:disi*(1+.24*c)
        const yon=ekle(carp(eks,boy*c*yar),yan,en*s*disi)
        const kiris=.006*cos(7*b)+.005*sin(3*b+j)-.017*c*c+.005*s
        const ic=ekle(ekle(orta,yon,.61),n,.42*kiris+.003)
        const kenar=ekle(ekle(orta,yon),n,kiris)
        kose(ic,renk.clone().lerp(pas,(.36+.09*v)*(1+.33*c)))
        kose(kenar,renk.clone().multiplyScalar(.96+.17*c+.088*sin(i+j)))
        const k=oz+1+i*2,q=oz+1+((i+1)%14)*2
        ix.push(oz,q,k,k,q,q+1,k,q+1,k+1)
        if(i%2===0&&c>-.83){
          const t=carp(biri(dis(n,yon)),.0025),o=ekle(orta,n,.0012)
          uc(ot[2],ekle(o,t),ekle(o,t,-1),ekle(ic,n,.001),n)
        }
      }
    }
    for(let j=0;j<11;j++) {
      const a=j*2.4, h=.664-.016*j+.054*sin(9*j), r=.035+.023*j
      const base=p(a,r,h)
      boru(ot[0],[p(a,.075,.305),p(a,.132,h-.167),base],[.005,.004,.003],3)
      for(let k=0;k<7;k++) {
        const b=k*tau/6+a, L=.024+.007*sin(j+3*k)
        const dir=k===6?ust:p(b,.82,.57)
        const v=p(b+pi/2,1,0), u=dis(dir,v)
        const centro=ekle(base,dir,.034)
        function etek(t,r,y) {
          return ekle(ekle(ekle(centro,v,r*cos(t)),u,r*sin(t)),dir,y)
        }
        for(let i=0;i<5;i++) {
          const c=tau*i/5, m=nar[(j+i%2+k)%4]
          const sol=etek(c,L*.74,.003), sagP=etek(c+tau/5,L*.74,.003)
          const ucP=etek(c+pi/5,L,.009)
          uc(m,centro,sol,ucP,dir)
          uc(m,centro,ucP,sagP,dir)
        }
        if(k<6)uc(nar[2],base,ekle(base,p(b,.038,.018)),ekle(base,p(b+tau/6,.038,.018)),dir)
        uc(nar[4],etek(0,.008,.008),etek(2,.008,.008),etek(4,.008,.008),dir)
      }
    }
    const g=bitir('Saksı'),ge=new T.BufferGeometry()
    ge.setAttribute('position',new T.Float32BufferAttribute(yap,3))
    ge.setAttribute('color',new T.Float32BufferAttribute(ton,3))
    ge.setIndex(ix)
    ge.computeVertexNormals()
    const otlar=malzeme(0xffffff,.79,0,'yaprak')
    otlar.vertexColors=true
    g.add(new T.Mesh(ge,otlar))
    return g
  }

  function korkulukYap() {
    for(const t of iki) {
      const x=t*.946
      torna(dokum,x,0,[[0,0],[.054,0],[.054,.072],[.041,.084,patina],
        [.034,.149],[.027,.156,pirinc],[.026,.877],[.039,.904,patina],[.039,.974],
        [.048,.984],[.047,1.004,patina],[.025,1.019],[.043,1.045,pirinc],
        [.033,1.088,pirinc],[0,1.12,patina]],8,false)
    }
    cita(golge,-1,1,.124,0,.046,.058)
    cita(dokum,-1,1,.874,0,.029,.042,0,0)
    cita(dokum,-1,1,.95,0,.053,.076,0,.008)
    cita(patina,-1,1,.98,0,.008,.067,0,0)
    for(let j=-1;j<=1;j++) {
      const x=j*.472
      torna(dokum,x,0,[[.018,.139],[.018,.191],[.011,.207,patina],[.011,.794],
        [.018,.812,pirinc],[.018,.948]],6,false)
    }
    for(let j=0;j<4;j++) {
      const x=(j-1.5)*.472
      for(const t of iki) {
        const tr=([d,h])=>[x+t*d,h,0]
        boru(dokum,[[0,.145],[0,.203],[.088,.284],[.18,.351],[.205,.405],[.192,.448],
          [.139,.478],[.088,.462],[.078,.429],[.102,.409]].map(tr),.009,4)
        boru(dokum,[[0,.87],[0,.811],[.081,.736],[.184,.668],[.206,.61],[.187,.559],
          [.14,.54],[.094,.551],[.078,.588],[.101,.607]].map(tr),.009,4)
        boru(boya,[[0,.219],[.115,.507],[0,.796]].map(tr),.011,5,true)
        for(const s of iki) {
          const y=.507+s*.232
          boru(dokum,[[x+t*.234,y,0],[x+t*.132,y+s*.102,0],
            [x+t*.105,.507+s*.36,0]],.008,4)
        }
      }
      torna(dokum,x,0,[[.01,.142],[.01,.865]],5)
      boru(patina,[[x,.507,-.019],[x,.507,.019]],.067,8,true)
      for(const s of iki) {
        const u=[x,.507,.032*s]
        for(let k=0;k<8;k++) {
          const a=k*pi*.25
          const d=t=>[x+.063*cos(t),.507+.063*sin(t),.019*s]
          uc(k%2?patina:pirinc,u,d(a),d(a+pi*.25),carp(on,s))
        }
      }
    }
    return bitir('Korkuluk')
  }

  function lambaYap() {
    const cam=malzeme(0xffe3aa,.23,.05,'',0xffab3f)
    // Dilimli sütun, incelen fener ve pirinç örtü.
    torna(dokum,0,0,[[0,0],[.196,0],[.196,.065],[.165,.092,patina],[.165,.113],
      [.138,.122],[.114,.205],[.102,.453],[.115,.482],[.115,.514,patina],
      [.096,.532,pirinc],[.075,.564],[.071,.65],[.08,.665,patina],[.08,.692],
      [.058,.713],[.043,2.156],[.06,2.181,patina],[.064,2.203,pirinc],
      [.053,2.22],[.049,2.35],[.086,2.446],[.087,2.506],[.118,2.53,patina],
      [.119,2.572],[.175,2.606]],12,false)
    const a0=pi/8
    torna(golge,0,0,[[.153,2.602],[.201,2.613],[.206,2.637,patina],
      [.183,2.655,pirinc],[.264,3.124,cam],[.28,3.132],[.29,3.151,patina],
      [.29,3.178],[.305,3.188,pirinc],[.3,3.202,dokum],[.231,3.222],
      [.169,3.289,dokum],[.128,3.324],[.079,3.335,patina],[.071,3.357]],8,false,a0)
    for(let j=0;j<8;j++) {
      const a=j*pi/4+a0
      boru(dokum,[cevre(a,.182,2.651),cevre(a,.27,3.146)],.014,5)
      boru(patina,[cevre(a,.296,3.197),cevre(a,.232,3.229),cevre(a,.171,3.294),
        cevre(a,.079,3.342)],.006,4)
      const b=a+pi/4
      const b1=cevre(a,.237,2.955), b2=cevre(b,.237,2.955)
      boru(dokum,[b1,cevre(a+pi/8,.235,3.064),b2],.007,5)
      if(j%2===0) {
        boru(boya,[[.051,2.28],[.083,2.35],[.154,2.394],[.2,2.46],
          [.205,2.519],[.17,2.552],[.138,2.529],[.147,2.499]].map(([r,y])=>cevre(a,r,y)),.012,6)
      }
    }
    torna(dokum,0,0,[[.048,3.349],[.046,3.389],[.056,3.404,patina],[.05,3.437,pirinc],
      [.025,3.461,patina],[0,3.525]],8)
    return bitir('Fener')
  }

  function bankYap() {
    for(const t of iki) {
      const x=.722*t
      sap(x,.239,.029,.032)
      sap(x,-.242,.029,.032)
      const yol=(d,r,m=dokum)=>boru(m,d.map(([z,y])=>[x,y,z]),r,7,true,sag)
      yol([[-.242,.016],[-.162,.294],[-.174,.409],[-.259,.824],[-.264,.852]],.023)
      yol([[.239,.016],[.167,.252],[.185,.372],[.235,.406]],.022)
      yol([[-.236,.413],[.229,.413]],.022)
      yol([[.177,.331],[.102,.286],[.007,.308],[-.116,.325],[-.17,.274]],.014,boya)
      yol([[-.216,.614],[-.138,.657],[.127,.657],[.215,.643],
        [.245,.607],[.24,.566],[.204,.548],[.166,.557],[.16,.586]],.016)
      yol([[.186,.415],[.184,.503],[.204,.549]],.014,boya)
      yol([[-.173,.416],[-.107,.482],[-.024,.511],[.017,.582],[-.005,.632]],.011,boya)
      yol([[-.132,.662],[.115,.662]],.022,kestane[1])
      boru(patina,[[x-.021,.329,0],[x+.021,.329,0]],.045,8,true)
    }
    cita(golge,-.72,.72,.324,0,.042,.046)
    for(let j=0;j<5;j++) {
      const z=(j-2)*.098
      cita(kestane[[2,0,1,2,0][j]],-.85,.85,.447,z,.031,.088,0,.004)
      for(const t of iki) torna(pirinc,t*.722,z,[[.006,.4625],[0,.466]],6)
    }
    for(let j=0;j<3;j++) {
      const y=.553+.128*j, z=-.177-.026*j
      cita(kestane[[1,2,0][j]],-.85,.85,y,z,.112,.032,-.202,.004)
      for(const t of iki) boru(pirinc,[[t*.722,y,z+.015],[t*.722,y,z+.02]],[.007,.005],6,true)
    }
    return bitir('Bank')
  }

  return {
    masa:masaYap(), sandalye:sandalyeYap(), semsiye:semsiyeYap(),
    saksi:saksiYap(), korkuluk:korkulukYap(), lamba:lambaYap(), bank:bankYap()
  }
}
