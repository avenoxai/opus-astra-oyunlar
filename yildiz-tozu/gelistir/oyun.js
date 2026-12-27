import {tebesirDugmesi} from './tebesir-dugmesi.js'
import {yavruKur} from './yavru/index.js'
import {serpintiKur} from './yavru/iz.js'
import {Defter} from './gok/defter.js'
import {yuzucu,anaIz} from './oyna/izle.js'
import {yolculuk} from './oyna/yoldas.js'
import {martiKur} from './marti/index.js'
import {Donus} from './oyna/donus.js'
import {yildizlarKur} from './oyna/yildizlar.js'
import * as T from 'three'
import {sinifKur} from './sinif/index.js'
import {kiyiKur} from './kiyi/index.js'
import {tebesirKur} from './tebesir/index.js'
import {Ses} from './ses/index.js'
import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
import {yakala,kavra,buk,bekleme,birak as bukmeyiBitir} from './oyna/buk.js'
import {yukle,Resim,tuslar} from './oyna/resim.js'
import {Esik} from './oyna/esik.js'
import {balinaKur} from './balina/index.js'
import {semaKur} from './oyna/uzay.js'
import {nefesKur} from './oyna/nefes.js'
import {kis,yak,yum,kar,sin,cos,yum5} from './oyna/matematik.js'

export async function baslat(ilk=0,gece=false) {
  const canvas=document.getElementById('tahta')
  const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false})
  r.autoClear=false
  const ses=new Ses()
  tebesirDugmesi(kapali=>ses.tebesir(kapali))
  ses.hazirla()
  const durum=window.durum={sahne:'sınıf'}
  let w,h,W,a,tahta,kiyi,esik,resim,t=0,es=null,ekranEn,ekranBoy,cerceve
  const el={x:0,y:0,basili:false,basinc:.5,dokun:false,kim:-1,hareket:-9}
  let donus,defter,kazandi=false,tek=0,secim=-10,donenIz=-10
  let sus=false,parX=0,parY=0
  let bolumler=[],bolum=ilk
  const turlar=[null,null]
  const tamDers=[false,false]
  const sayfa=i=>duzen(W,i,gece)
  function boyut() {
    if(el.tut)birak()
    // Çok geniş pencerede bile balinanın nefesi aya erişebilsin.
    // İmleç ve çizgi ekranın aynı görünür parçasını kullanır.
    cerceve=canvas.getBoundingClientRect()
    const en=Math.max(1,cerceve.width),boy=Math.max(1,cerceve.height)
    ekranEn=innerWidth;ekranBoy=innerHeight
    const oran=Math.min(window.devicePixelRatio||1,1920/Math.max(en,boy),Math.sqrt(2073600/(en*boy)))
    w=Math.max(1,Math.round(en*oran)); h=Math.max(1,Math.round(boy*oran))
    r.setSize(w,h,false)
    W=w/h*1000
    const d=sayfa(bolum)
    d.tek=tek
    if(!a) a=new Akis(d)
    else a.boyut(d)
    if(es?.yeni)es.yeni.boyut(sayfa(es.yeni.d.i))
    if(el.hareket<0){el.x=d.uc.x/W;el.y=d.uc.y*.001}
    tahta?.boyut(w,h);resim?.boyut(sayfa(0));esik?.boyut(w,h);kiyi?.boyut(w,h)
    if(defter?.acik||defter?.eser)defter.boyut(W)
    // Geçiş sırasında dönen cihazda tamamlanan çizim de yeni enle ölçülür.
    if(bolumler[bolum]?.izler===a.izler)bolumler[bolum].d=a.d
    if(kazandi||es?.bitis)donus.kur(W,bolumler,true)
    Object.assign(durum,{w,h})
  }
  boyut()
  const [oda,depo,sema]=await Promise.all([sinifKur(r,{w,h}),yukle(),semaKur(r)])
  tahta=oda
  // İlk toz aya değdiği karede büyük yüzeyin sıfırdan yüklenmesini önle.
  for(const doku of Object.values(depo))r.initTexture(doku)
  const tebesir=tebesirKur(r)
  resim=new Resim(r,depo,sayfa(0))
  sema.gece=gece
  esik=new Esik(r,w,h)
  const balina=balinaKur(r)
  const yavru=yavruKur(r)
  const serpinti=serpintiKur(r)
  await Promise.all([yavru.hazir,serpinti.hazir])
  const marti=martiKur(r)
  let kiyiBas,sonIz=null,izNo=-1,izNoktalari=null
  const nefes=nefesKur(r)
  donus=new Donus(r,sema,tahta,resim,esik,balina,yavru)
  defter=new Defter(r,sema,balina,yavru,resim)
  donus.gokDefteri=defter
  await Promise.all([donus.hazir,defter.hazir])
  const uzay=yildizlarKur(r,sema,esik)
  await uzay.hazir
  kiyi=await kiyiKur(r,{w,h})
  await balina.hazir
  await ses.hazir
  function nokta(e) {
    el.x=kis((e.clientX-cerceve.left)/Math.max(1,cerceve.width))
    el.y=kis((e.clientY-cerceve.top)/Math.max(1,cerceve.height))
    el.dokun=e.pointerType==='touch';el.basinc=e.pressure||.5;el.hareket=t
  }
  function ustunde() {
    if(es||el.basili)return
    if(defter.acik)return defter.tusa(el.x,el.y)
    if(kazandi)return t-donenIz>.45?donus.tusa(el.x,el.y):null
    return tuslar(a.d).find(p=>Math.hypot(p.x-el.x*W,p.y-el.y*1000)<p.boy*.6 && (p.ad!=='geri'||a.izler.length))
  }
  function sifirla(i=bolum) {
    if(defter.acik)defter.kapat()
    if(i===0) {
      tek=0
      if(!!defter.eser!==!!resim.ozel){
        resim.ozel=!!defter.eser
        resim.boyut(sayfa(0))
      }
      if(kazandi||bolum>0){giris=0;el.hareket=-9}
    }
    bolum=i;kazandi=false
    if(i<=1){kiyi.sifirla?.();kiyiBas=undefined}
    if(!tek)bolumler.length=i
    a=new Akis(sayfa(i));a.d.tek=tek;es=null
    tebesir.temizle()
  }
  // Gündüzün çizimlerini, gece yarıda bırakılan bölümden ayrı sakla.
  // İki defter de yalnız bu sayfada, bellekte durur.
  function dersDegistir(){
    birak()
    turlar[+gece]={a,bolumler,bolum,kazandi,tek,giris}
    gece=!gece
    sema.gece=gece
    resim.ozel=!!defter.eser
    const once=turlar[+gece]
    resim.boyut(sayfa(0));tebesir.temizle()
    ses.yildiz(el.x,gece?2:0)
    secim=t
    if(!once){
      bolumler=[];sifirla(0)
      giris=0;el.hareket=-9
    }else{
      ;({a,bolum,bolumler,kazandi,tek,giris}=once)
      const d=sayfa(bolum)
      d.tek=tek
      a.boyut(d)
      if(bolumler[bolum]?.izler===a.izler)bolumler[bolum].d=d
      if(kazandi){donus.kur(W,bolumler);silgiyeGec()}
      if(bolum<3)kiyiBas=undefined
    }
  }
  function tahtaya() {
    if(es||kazandi)return
    if(!tek) {if(gece)dersDegistir();return}
    birak()
    ses.geri(el.x,.36)
    donus.kur(W,bolumler)
    silgiyeGec()
    secim=t
  }
  function silgiyeGec() {
    kazandi=true
    // Parmak kalktıktan sonra eski çizimin ucunda bir imleç kalmasın.
    if(el.dokun){el.x=donus.imzaAcik>.18?.838:.5;el.y=.853;el.hareket=t}
    tebesir.temizle()
  }
  function sec(dugme) {
    if(dugme.ad==='ses'){sustur();return}
    if(dugme.ad==='imza'){
      defter.ac(W,t)
      tebesir.temizle()
      ses.gecis(el.x,1)
      return
    }
    if(dugme.ad==='ders'){dersDegistir();return}
    if(dugme.ad==='tekrar') {
      ses.geri(el.x,.5)
      sifirla(0)
      return
    }
    tek=dugme.i
    sifirla(tek)
    if(tek===4)uzay.basla(t)
    secim=t
    ses.yildiz(el.x,1)
  }
  function sustur() {ses.sustur(sus=!sus);donus.sus=sus}
  function defteriKapat() {
    birak()
    defter.kapat();donenIz=t
    silgiyeGec()
    ses.geri(el.x,.47)
  }
  function birak() {
    if(el.tut){
      const k=el.tut
      if(k.hedef)buk(k,k.hedef.x,k.hedef.y)
      bukmeyiBitir(k)
      el.tut=null
    }
    if(defter.acik&&el.basili){
      const vur=defter.aktif
      defter.birak()
      if(vur&&vur.boy>23*defter.s)ses.yildiz(el.x,Math.min(2,Math.floor(vur.boy/W*2)))
    }
    if(el.basili)ses.birak()
    el.basili=false;el.kim=-1;el.alan=null;el.bekle=null;el.gecis=null
  }
  function geri() {
    if(defter.acik){
      birak()
      const iz=defter.geri()
      if(iz)ses.geri(el.x,iz.boy/W)
      return
    }
    const alan=oyunAlani()
    if(!alan||kazandi)return
    birak()
    const iz=alan.geri()
    if(iz) ses.geri(iz.noktalar[iz.noktalar.length>>1].x/W,iz.uzunluk/Math.min(W,1000))
  }
  // İlk anda da temas noktası ekranın o an gördüğü tahta düzlemindedir.
  let giris=0,kon={x:.5,y:.5,k:1}
  const girisUzak=()=>!bolum&&giris<1.31?.698*(1-yum5(giris/1.31)):0
  // Her sonraki bulmacanın ilk görünür anı. Kalem tam saydamken bile
  // yakında belirecek yıldızın üstünde tutulan parmak kaybolmasın.
  const gorunme=[3.12,2.91,3.68,2.59,3.56,2.24]
  const oyunAlani=()=>es?es.yeni&&es.t>=gorunme[bolum]-.075?es.yeni:null:a
  const xYeri=()=>(el.alan||a).d.i?el.x:kis(.5+(el.x-kon.x)/kon.k)
  const konum=()=>(el.alan||a).d.i?kis(el.y,.022,.962):kis(.5+(el.y-kon.y)/kon.k,.066,.931)
  const ucu=()=>(el.alan||a).d.i?konum():kon.y+(konum()-.5)*kon.k
  function kavramayiDene(){
    const k=el.tut
    if(!k||k.aktif||t-k.t<bekleme)return
    kavra(k)
    ses.kavra(k.X/W)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(el.kim!==-1 || e.button>0)return
    e.preventDefault()
    ses.ac()
    nokta(e)
    if(kazandi&&!defter.acik)donenIz=-10
    const alan=oyunAlani()
    if(!alan){
      if(es?.yeni){
        canvas.setPointerCapture(e.pointerId)
        el.kim=e.pointerId;el.gecis=es.yeni
      }
      return
    }
    const dugme=ustunde()
    if(defter.acik&&dugme){
      // Kapı açılırken ikinci dokunuş altta kalmış silgiyi seçmesin.
      if(!defter.basladi&&t-defter.t0<.83)return
      if(dugme.ad==='tahta')defteriKapat()
      else if(dugme.ad==='geri')geri()
      else if(dugme.ad==='arac'){defter.aracDegistir();ses.geri(el.x,.25)}
      else if(dugme.ad==='ses')sustur()
      return
    }
    if(dugme&&!kazandi) {
      if(dugme.ad==='ses')sustur()
      else if(dugme.ad==='tahta')tahtaya()
      else geri()
      return
    }
    const tut=!kazandi&&alan.izler.length?yakala(alan,xYeri()*W,konum()*1000,t,el.dokun):null
    if(!kazandi&&!alan.tebesir&&!tut) {
      alan.uyari=alan.t
      ses.kirildi(el.x,false)
      return
    }
    canvas.setPointerCapture(e.pointerId)
    el.kim=e.pointerId;el.basili=true;el.alan=alan
    if(defter.acik){
      defter.basla(el.x,el.y,el.basinc,t)
      ses.bas(el.x,el.y,el.basinc,defter.silgi)
      return
    }
    if(kazandi&&dugme){
      el.bekle={dugme,x:el.x,y:el.y}
      return
    }
    if(kazandi)donus.sil(el.x,el.y,true)
    else if(tut){el.tut=tut;tut.basinc=el.basinc}
    else el.alan.basla(xYeri()*W,konum()*1000,el.basinc)
    ses.bas(el.x,el.y,el.basinc,kazandi)
  })
  function hareketNoktasi(e) {
    const x=el.x,y=el.y
    nokta(e)
    if(!el.basili||(x===el.x&&y===el.y))return
    if(defter.acik){defter.uzat(el.x,el.y,el.basinc,t);return}
    if(el.bekle){
      const q=el.bekle
      if(Math.hypot((q.x-el.x)*W,(q.y-el.y)*1000)<12*a.d.olcek)return
      // Sürükleyenin silgisi bir yazının üstünde de kesilmez.
      donus.sil(q.x,q.y,true)
      ses.bas(q.x,q.y,el.basinc,true)
      el.bekle=null
    }
    if(kazandi){donus.sil(el.x,el.y);return}
    if(el.tut){
      kavramayiDene()
      const k=el.tut,x=xYeri()*W,y=konum()*1000
      if(k.aktif){k.hedef={x,y};return}
      if(Math.hypot(x-k.x,y-k.y)<(k.dokun?18:9)*k.a.d.olcek)return
      el.tut=null
      if(!k.a.basla(k.x,k.y,k.basinc)){ses.kirildi(el.x,false);birak();return}
    }
    el.alan.uzat(xYeri()*W,konum()*1000,el.basinc)
  }
  canvas.addEventListener('pointermove',e=>{
    if(el.kim!==-1 && el.kim!==e.pointerId)return
    const ev=e.getCoalescedEvents?.()
    if(el.basili&&ev?.length)for(const k of ev)hareketNoktasi(k)
    hareketNoktasi(e)
    if(el.basili&&!el.bekle)ses.ciz(el.x,el.y,el.basinc)
  })
  for(const ad of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ad,e=>{
    if(e.pointerId!==el.kim)return
    if(ad==='pointerup'&&el.basili)hareketNoktasi(e)
    const dugme=ad==='pointerup'&&el.bekle?.dugme
    birak()
    if(dugme)sec(dugme)
  })
  window.addEventListener('blur',birak)
  window.addEventListener('resize',boyut)
  if(ekranEn!==innerWidth||ekranBoy!==innerHeight)boyut()
  window.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keydown',e=>{
    if(e.repeat)return
    if(defter.acik) {
      if(e.code==='Escape'){e.preventDefault();defteriKapat();return}
      if(e.code==='KeyR'&&!e.shiftKey){birak();defter.sifirla();ses.geri(.5,1);return}
      if(e.code==='Space'){e.preventDefault();birak();defter.aracDegistir();ses.geri(.5,.25);return}
    }
    if(e.code==='KeyR'){
      birak()
      if(!e.shiftKey&&es?.yeni&&oyunAlani()===es.yeni)es.yeni=new Akis(sayfa(es.yeni.d.i))
      else sifirla(e.shiftKey||kazandi?0:bolum)
    }
    if(e.code==='KeyM'){ses.ac();sustur()}
    if(e.code==='Escape'&&(tek||gece)){e.preventDefault();tahtaya()}
    else if(['Backspace','KeyZ','Escape'].includes(e.code)){e.preventDefault();geri()}
  })
  function lambalar(m) {
    const d=m.d
    const l=[{x:d.kaynak.x/W,y:d.kaynak.y/1000,r:d.kaynak.r/1000,guc:.76},
             ...d.aylar.map((q,i)=>({x:q.x/W,y:q.y/1000,r:q.r/1000,guc:.28+.72*m.oran(i)}))]
    d.yildizlar.forEach((y,i)=>{if(m.yildiz[i].t)l.push({x:y.x/W,y:y.y*.001,r:y.r*.00042,guc:.54})})
    return l
  }
  function oldum() {
    birak()
    ses.basari(a.d.ay.x/W)
    if(!tek&&bolum>=5)uzay.al(a)
    // Biten bölümde yalnız oyuncunun şekli ve puanı saklı kalır.
    if(!tek||bolumler[bolum].puan<=a.puan)bolumler[bolum]={
      d:a.d,izler:a.izler,yildiz:a.yildiz,puan:a.puan,tebesir:a.tebesir,
      pay:a.pay.slice(),doluluk:a.doluluk,kapidan:a.kapidan,yutulan:a.yutulan
    }
    if(bolum<6&&!tek) {
      const yeni=new Akis(sayfa(bolum+1))
      const cizgi=anaIz(a.izler)
      es={yeni,t:0,sure:[3.85,3.7,4.72,3.46,4.38,3.25][bolum],ses:false,iz:cizgi?.noktalar.map(p=>[p.x/W,p.y/1000])}
      if(!bolum)esik.baslat(a)
      if(bolum===3)uzay.basla(t)
      if(bolum===4)es.izler=a.izler.map(iz=>iz.noktalar.map(p=>[p.x/W,p.y*.001]))
    }else{
      es={bitis:true,t:0,sure:tek?2.29:4.87,ses:false}
      if(bolumler.reduce((n,q)=>n+q.puan,0)===18)tamDers[+gece]=true
      defter.iki=tamDers.every(Boolean)
      donus.kur(W,bolumler)
    }
  }
  function arkadas(m,hedef,alfa=1,k=1,x=0,y=0) {
    if(alfa<.001)return
    const q=yuzucu(m,t,el)
    if(q.alfa<.01)return
    if(m.d.i===0&&m.ilk===null)q.nefes=Math.max(q.nefes,.38*(.5+.5*sin(t*2.5-1))**9)
    yavru.ciz({...q,t,hedef,alfa:q.alfa*alfa,x:q.x*k+x/W,y:q.y*k+y*.001,boy:q.boy*k})
  }
  function sinif(m,uzak,hedef=null) {
    const p=tahta.tahta({uzak}),k=p.k,x=(p.x-k*.5)*W,y=(p.y-k*.5)*1000
    const kararma=.4*m.doluluk+uzak*(es?.43:.016)
    tahta.ciz({t,uzak,gece:kararma,ayisigi:+gece,hedef})
    resim.ciz(m,{t,el,sus,x,y,k,tuslarAcik:!es})
    if(defter.eser)defter.tahtada(t,W,el,hedef,k,p.x,p.y,gece)
    arkadas(m,hedef,1,k,x,y)
    return {k,x,y}
  }
  function bogaz(m,gecis,alfa,hedef=null) {
    kiyiBas??=t
    const temas=[]
    if(m.damla&&alfa>.33)temas.push(m.damla)
    if(el.basili&&el.alan===m&&m.tebesir&&m.kare!==izNo&&el.y>.66) {
      temas.push({x:el.x,y:el.y,guc:.76+.24*el.basinc})
      if(el.y>.817)ses.dokunSu(el.x,el.basinc)
    }
    kiyi.ciz({t,gecis,hedef,ayisigi:+gece,doluluk:m.doluluk,x:parX,y:parY,isiklar:lambalar(m),temas})
    const son=m.izler.at(-1)
    if(sonIz!==son||izNo!==m.kare) {
      sonIz=son;izNo=m.kare
      const n=son?.noktalar
      if(n){
        const adim=Math.max(1,Math.ceil(n.length/158))
        izNoktalari=[]
        for(let j=0;j<n.length;j+=adim)izNoktalari.push([n[j].x/W,n[j].y*.001])
      }else izNoktalari=null
    }
    marti.ciz({t:t-kiyiBas,hedef,gecis,doluluk:m.doluluk,el,iz:izNoktalari,alfa:bolum===2&&es?1-yum(.26,1.64,es.t):1})
    if(alfa>0)resim.ciz(m,{t,el,sus,alfa,tuslarAcik:!es})
    arkadas(m,hedef,alfa)
  }
  function yuzus(m,k=1,dagil=0,alfa=1,iz=null) {
    const d=m.d, q=d.akis
    const can=m.doluluk
    const boy=kar(.802,Math.min(.683,902/W),k)
    const son={t,x:.5,y:.5,boy,don:.08*sin(t*.62)+.06-.08*can,dagil,alfa,iz,doluluk:can}
    const delik=balina.nefes(son)
    const nx=.515+.009*cos(t*.72),ny=.628+.009*sin(t*1.47)
    son.x=kar(.491+.037*sin(3.34*k),.5+(nx-delik.x),k)
    son.y=kar(.454-.061*sin(k*4.12),.5+(ny-delik.y),k)
    son.don=kar(-.168+.10*k,son.don,k)
    q.x=nx*W;q.y=ny*1000
    balina.ciz(son)
  }
  function soluk(m,alfa=1) {
    const guc=1-yum(.06,.41,m.t-m.sonNefes)
    nefes(t,m.d,guc,alfa)
    resim.ciz(m,{t,el,sus,alfa,tuslarAcik:!es})
    yoldas(m,alfa)
  }
  function yoldas(m,alfa){
    if(alfa<.001)return
    const q=yolculuk(m,t,el)
    serpinti.ciz(m,q,h,alfa)
    const g=m.gozlem
    if(!g.cagirdi&&g.secilen&&(m.d.i===6||m.d.i===3||q.kapi>.33)){
      g.cagirdi=true
      const hedef=m.d.kapi?m.d.kapi[1].x/W:m.d.aylar[g.hedef].x/W
      ses.yavru(q.x,hedef)
    }
    if(q.alfa>.01)yavru.ciz({...q,alfa:q.alfa*alfa})
  }
  function gokyuzu(m){
    sema.ciz({t,x:parX,y:parY,soluk:m.doluluk})
    yuzus(m)
    soluk(m)
  }
  function ust(m,alfa=1) {
    if(alfa>.001)resim.ciz(m,{t,el,sus,alfa,tuslarAcik:!es})
    yoldas(m,alfa)
  }
  function yildiz(m) {
    const i=m.d.i
    uzay.gok(t,parX,parY,{alt:i>4,donus:i===4?1:i===5?1.75:2,soluk:m.doluluk*.6})
    if(i===4)uzay.halka(t,m.d)
    else uzay.mercek(t,m,i===5?0:1)
    ust(m)
  }
  function arada(dt) {
    const j=es.t
    if(j>(bolum?.65:1.31)&&!es.ses){ses.gecis(.55,es.bitis?-1:1);es.ses=true}
    if(es.bitis) {
      // Harita ve maske dokularını kameranın sınıfa döndüğü kareden ayır.
      if(j>.136&&!es.harita){r.initTexture(donus.u.yazi.value);es.harita=true}
      else if(j>.326&&!es.maske){r.initTexture(donus.u.iz.value);es.maske=true}
      if(tek){
        if(j<1.06) {
          dunya()
          resim.perdele(W,yum(.34,1.06,j))
        }else donus.ciz(t,el,kis((j-1.06)/1.23),false)
        return
      }
      if(j<2.39){
        const u=kis((j-.25)/2.13)
        if(u>.17&&(es.w!==w||es.h!==h)){
          tahta.ciz({t,uzak:.858,gece:.58,ayisigi:+gece,hedef:esik.sonra})
          es.w=w;es.h=h
        }
        uzay.gok(t,parX,parY,{alt:true,donus:2+.48*u,soluk:.6*(1-u)})
        uzay.mercek(t,a,1,1,u)
        ust(a,1-yum(.21,1.12,j))
        uzay.hatirla(j,w,h)
      }else donus.ciz(t,el,kis((j-2.39)/(es.sure-2.39)),false,true)
      return
    }
    const yeni=es.yeni
    if(es.sure-j<.91)yeni.ilerle(dt)
    if(!bolum) {
      const uzak=.79*yum5((j-.16)/2.38)
      const u=yum(1.54,3.68,j)
      const {k,x,y}=sinif(a,uzak,esik.once)
      if(u>0)bogaz(yeni,0,yum(3.12,3.79,j),esik.sonra)
      esik.ciz(u,yum(.71,3.68,j),k,x/W,y*.001)
    }else if(bolum===1) {
      const k=yum5((j-.49)/2.86)
      const alfa=1-yum(.34,.96,j)
      bogaz(j<1.5?a:yeni,k,alfa+yum(2.91,3.65,j))
      marti.kalkis(j,es.iz,w,h)
    }else if(bolum===2){
      const g=yum(.66,3.4,j),nerede=yum(2.46,4.65,j)
      const eski=1-yum(.32,1.26,j)
      if(g<1.)bogaz(a,1,eski,esik.once)
      sema.ciz({t,x:parX,y:parY,yukselis:g,alt:esik.once.texture})
      yuzus(yeni,nerede,1-yum(.48,2.38,j),yum(.27,.71,j),es.iz)
      if(j>3.68)soluk(yeni,yum(3.68,4.67,j))
    }else if(bolum===3){
      const u=yum(.46,3.2,j),v=yum(.37,2.36,j)
      uzay.gok(t,parX,parY,{gecis:u,hiz:1.71*sin(u*Math.PI),donus:u,soluk:1-u})
      if(j<2.53)yuzus(a,1,v,1-yum(.86,2.41,j),es.iz)
      if(j<1.24)soluk(a,1-yum(.21,1.24,j))
      uzay.halka(t,yeni.d,yum5((j-1.13)/2.22))
      ust(yeni,yum(2.59,3.42,j))
    }else if(bolum===4){
      const v=kis((j-.21)/3.83),u=yum(.21,4.22,j)
      uzay.gok(t,parX,parY,{alt:true,hiz:.85*sin(u*Math.PI),donus:1+u*.75,soluk:.6*(1-u)})
      uzay.mercek(t,yeni,0,yum(2.97,4.16,j))
      uzay.halka(t,a.d,1,v,es.izler)
      if(j>=2.81&&!es.kaya){es.kaya=true;ses.oyuk?.(.78,.89)}
      if(j>=3.22&&!es.tas){es.tas=true;ses.oyuk?.(.21,.68)}
      ust(a,1-yum(.22,1.04,j));ust(yeni,yum(3.56,4.31,j))
    }else if(bolum===5){
      const u=yum5((j-.29)/2.62)
      uzay.gok(t,parX,parY,{alt:true,donus:1.75+.25*u,soluk:.6*(1-u)})
      uzay.mercek(t,j<1.56?a:yeni,u)
      ust(a,1-yum(.26,1.13,j));uzay.hatirla(j,w,h);ust(yeni,yum(2.24,3.21,j))
    }
  }
  function hareket(dt) {
    t+=dt
    if(el.tut){
      kavramayiDene()
      const k=el.tut
      if(k.hedef){buk(k,k.hedef.x,k.hedef.y);k.hedef=null}
    }
    if(!el.basili||bolum!==0)giris+=dt
    const bitti=a.doldu
    if(es)es.t+=dt
    if(el.gecis&&oyunAlani()===el.gecis){
      el.alan=el.gecis;el.gecis=null
      el.basili=true
      el.alan.basla(xYeri()*W,konum()*1000,el.basinc)
      ses.bas(el.x,el.y,el.basinc,false)
    }
    if(es && es.t>=es.sure) {
      if(es.bitis) {
        silgiyeGec()
      } else {
        bolum++
        a=es.yeni
      }
      es=null
    }
    if(!kazandi)a.ilerle(dt)
    if(!bitti&&a.doldu)oldum()
    for(const e of a.haber){
      if(e.tip==='yildiz')ses.yildiz?.(e.x,e.n)
      if(e.tip==='tukendi')ses.kirildi(e.x)
    }
    a.haber.length=0
    if(!kazandi){
      ses.akis(a.cx/W,kis(a.carpan/820),kis(a.hiz/810))
      ses.dol((a.yeni?a.varisX/a.yeni:a.d.ay.x)/W,kis(a.yeni/(dt*a.akim||1)),a.doluluk)
      const akim=dt*a.akim||1
      ses.yut?.(a.yuttu?.x??(a.d.kara?a.d.kara.x/W:.48),kis(a.sesYut/akim))
      if(a.d.akis)ses.nefes?.(a.d.akis.x/W,kis(a.nefes/akim))
      if(a.d.kapi)ses.kapi?.(a.d.kapi[0].x/W,a.d.kapi[1].x/W,kis(a.gecti/akim))
    }
    const k=bolum===0?yum(1.6,3.42,es?.t||0):bolum===1?1:bolum===2?1-yum(.68,3.53,es?.t||0):0
    const b=bolum===2?yum(.24,2.02,es?.t||0):bolum===3?1-yum(.68,2.65,es?.t||0):0
    const son=kazandi?1:es?.bitis?yum(tek?.8:1.86,tek?1.82:3.68,es.t):0
    ses.ortam?.({bolum,kiyi:k,uzay:bolum>=2?(1-k)*(1-son):0,balina:kazandi&&donus.cizgi?.38:b,delik:bolum>4?1-son:bolum===4?yum(2.21,3.85,es?.t||0):0,son})
    parX=yak(parX,el.x*2-1,2.1,dt);parY=yak(parY,el.y*2-1,2.1,dt)
  }
  function dunya(){
    if(bolum<3)bogaz(a,bolum===1?0:1,1)
    else if(bolum===3)gokyuzu(a)
    else yildiz(a)
  }
  function ciz(dt) {
    hareket(dt)
    const son=a.doldu?a.t-a.doldu:0
    const donenGok=kazandi&&!defter.acik?1-yum(0,.566,t-donenIz):0
    if(es)arada(dt)
    else if(defter.acik) {
      const k=yum(.025,.83,t-defter.t0)
      if(k<1&&!defter.basladi)donus.ciz(t,el,1,false,false,k)
      else defter.ciz(t,dt,el,sus)
    }
    else if(kazandi)donus.ciz(t,el,1,donenGok<.14,false,donenGok)
    else if(!bolum){
      const uzak=girisUzak()
      kon=tahta.tahta({uzak})
      if(el.hareket<0){
        el.x=kon.x+(a.d.uc.x/W-.5)*kon.k
        el.y=kon.y+(a.d.uc.y*.001-.5)*kon.k
      }
      sinif(a,uzak)
    }
    else dunya()
    if(t-secim<.38)resim.perdele(W,.46*(1-yum(.0,.38,t-secim)))
    const tus=ustunde()
    canvas.style.cursor=tus?'pointer':'none'
    const donen=es?.yeni?yum(gorunme[bolum],gorunme[bolum]+.42,es.t):0
    const gorunur=tus?0:(el.basili?1:Math.max(donen,1-yum(0,.44,son)))*(el.dokun&&!el.basili?1-yum(.12,.41,t-el.hareket):1)
    const karanlik=bolum||gece?1:a.doluluk*.4
    if(defter.acik) {
      const al=el.basili?1:el.dokun?1-yum(.09,.43,t-el.hareket):yum(.63,.95,t-defter.t0)
      tebesir.ciz({...el,t,dt,gorunur:tus?0:al,silgi:defter.silgi,gece:.89,taban:1})
    }else if(es?.bitis&&!tek&&es.t>=2.39&&donus.uc) {
      tebesir.ciz({...donus.uc,t,dt,basinc:.33,uzunluk:.84})
      ses.yazi(donus.uc)
    }
    else if(kazandi)tebesir.ciz({...el,t,dt,gorunur:tus&&!el.dokun?0:1-yum(.066,.54,donenGok),silgi:true,gece:gece?.84:0,taban:1})
    else {
      const k=el.tut?.aktif?el.tut:null
      const x=k?k.u/W:el.basili&&!el.alan.d.i?kon.x+(xYeri()-.5)*kon.k:el.x
      const y=k?k.v*.001:el.basili?ucu():el.y
      tebesir.ciz({...el,basili:el.basili&&(!!k||!!el.alan.tebesir),x,y,boy:bolum?1:.57+.43*kon.k,t,dt,gorunur,gece:karanlik,uzunluk:.24+.76*(el.alan||a).tebesir,sol:!bolum&&(a.d.dik||gece)&&el.hareket<0,isiklar:lambalar(a),taban:bolum?1:.932})
    }
    const goster=kazandi?bolumler[bolum]:a
    const puan=bolumler.reduce((p,e,i)=>p+(i===bolum&&!kazandi?Math.max(e.puan,a.puan):e.puan),0)
    Object.assign(durum,{sahne:kazandi?'Silgi hala sende.':a.d.ad,kazandi,gece,tebesir:Math.round(goster.tebesir*100),silgi:kazandi?donus.cizgi:0,bolum:bolum+1,gecis:!!es,sure:+t.toFixed(2),
      cizgi:goster.izler.length,ay:+(goster.doluluk*100).toFixed(1),tane:kazandi?donus.pencere.say:a.say,akim:kazandi?0:a.carpan,ses:!sus,
      pencere:kazandi?Math.round(donus.pencere.acik*100):0,bukme:a.bukme||0,imza:!!defter.eser,tamDers:tamDers.filter(Boolean).length,
      tekrar:kazandi?0:tek,kapi:goster.kapidan,aylar:goster.pay,yutulan:goster.yutulan,yildiz:goster.puan,puan:puan+(bolumler[bolum]?0:a.puan)})
    if(defter.acik)Object.assign(durum,{sahne:'Göğe çiz',cizgi:defter.yollar.length,tane:defter.toz.say,silgi:+defter.silgi})
  }
  // İlk çizim, malzeme derlemeleri ve dokular yüklenirken gökte bir yıldız var.
  const hazirKare=()=>new Promise(ok=>requestAnimationFrame(ok))
  uzay.isit()
  yavru.ciz({t:0,hedef:esik.sonra})
  marti.ciz({t:0,hedef:esik.sonra})
  sema.ciz({t:0,hedef:esik.sonra})
  balina.ciz({t:0,hedef:esik.sonra})
  nefes(0,duzen(W,3),0,1)
  esik.ciz(0,0)
  ciz(1/60)
  r.getContext().finish()
  await hazirKare()
  ciz(1/60)
  await hazirKare()
  const perde=document.getElementById('bekle')
  perde.style.opacity='0';setTimeout(()=>perde.remove(),580)
  await new Promise(ok=>setTimeout(ok,100))
  window.hazir=true
  let son=performance.now()
  function kare(simdi) {
    const dt=kis((simdi-son)*.001,.0001,.12)
    son=simdi;ciz(dt);requestAnimationFrame(kare)
  }
  requestAnimationFrame(kare)
}
export function ac(ilk=0,gece=false) {
  return baslat(ilk,gece).catch(e=>{
    console.error(e)
    const perde=document.getElementById('bekle')
    const tus=document.createElement('button')
    tus.textContent='Tahta açılamadı. Yeniden dene'
    Object.assign(tus.style,{background:'transparent',border:0,cursor:'pointer',color:'inherit',font:'21px Georgia,serif'})
    tus.onclick=()=>location.reload()
    perde.replaceChildren(tus)
    perde.style.pointerEvents='auto'
    tus.focus()
  })
}
