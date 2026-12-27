// Sahneyi kurar: hangi nesne, nerede, ne kadar yutulmuş. Yalnız durumu okur.
import {kirp,yumusak} from './bicim.js'
import {bahceCiz} from './begonvil.js'
import {ucurtmaCiz} from './ucurtma.js'
import {uzayCiz} from './uzay.js'
import {semtSec} from './semt.js'
import {saatCiz} from './saat.js'
import {caddeCiz} from './cadde.js'
import {secim} from './uzak.js'
import {kentCiz} from './kent.js'
export function sahneKur(oyun,motor){
  const {s,kur,temel}=oyun
  // Uzaklık ve ayrıntı kararları deliğin değil gözün ölçeğine bakar.
  const g=Object.create(s)
  const tasiyan=new Set(temel.map(o=>o.alti).filter(Boolean))
  return function scene(koy,toz){
    g.cap=s.kadraj;g.capAsil=s.cap
    const G=g.cap,d=s.cap
    caddeCiz(g,kur,koy)
    bahceCiz(g,kur,koy)
    ucurtmaCiz(g,kur,koy,toz)
    if(G<14400)kentCiz(g,kur,koy,toz)
    uzayCiz(g,kur,koy,toz)
    if(s.tramYas<1.35&&G>1.54&&G<10){
      const mes=Math.hypot(s.x,s.z-s.tramz)
      const yakin=yumusak(35.,17.,mes)*yumusak(1.54,2.16,G)
      if(yakin>.001)toz(24,0,.022,s.tramz,6.7,37,s.tramYas,1,1,.77,.55,yakin)
    }
    toz(11,s.x,s.y,s.z,s.cap,74,s.t)
    for(const v of oyun.girdaplar){
      const o=v.o,t=(s.t-o.bas)/2.9
      if(t>0&&t<1)toz(29,o.x,o.y,o.z,o.boy,o.es?-o.id:o.id,t,v.tur,...v.renk,1)
    }
    const cay=kur.bardak
    if(G<.62&&cay.bas>s.t-.38)toz(10,s.cx-.084*s.cevZ,s.cy+.084,s.cz+.084*s.cevX,.053,71,s.t,1,1,1,1,kirp(1-(s.t-cay.bas)/.38))
    if(G<.4){
      const buhar=.39*yumusak(.4,.074,G)
      if(buhar>.04){
        const sol=kur.solBardak,sag=kur.sagBardak
        if(s.solCay>.03)toz(10,sol.x,sol.y+.083,sol.z,.053,72,s.t,0,1,1,1,buhar*s.solCay)
        if(s.sagCay>.03)toz(10,sag.x,sag.y+.083,sag.z,.053,73,s.t,0,1,1,1,buhar*s.sagCay)
      }
    }
    if(G<.65)toz(12,0,.82,0,.099,82,s.t)
    if(s.olcek===6)for(const o of kur.uzayYem){
      const t=o.bas===Infinity?-1:(s.t-o.bas)/o.sure
      if(t>=1)continue
      const it=o.catlak?o.catlak*.5:s.t-o.gerT<.3&&s.t>=o.gerT?o.ger*.8:0
      const w=s.t*o.don
      koy(o.ad,o.x,o.y,o.z,o.a+w,o.s,o.s*.82,o.s*.9,kirp((t-o.cek)/(1-o.cek)),o.es?-o.id:o.id,3,o.boy,it,.3*w,.5*w)
    }
    if(G>13300)return
    // Ağza sığanlara 16 eklenmiş madde numarası gider: gölgelendirici onları ısıtır.
    const agiz=oyun.agizCap(),enAz=d*.18,isi2=(d*9+2)**2,isikAc=!s.sarma&&!s.bitti&&!s.buyukSar&&!s.dondu
    const sigar=(o,q)=>isikAc&&q<isi2&&o.boy>enAz&&!o.sabit&&oyun.esikOran(o)<=agiz?16:0
    const erim=Math.max(10.,G*13.2)
    const derin=G*29
    for(const o of temel){
      if(o.ucus)continue
      const yut=o.bas!==Infinity
      const t=yut?(s.t-o.bas)/o.sure:-1
      if(o.kat&&t>.5&&o.boy>G*.06&&(s.x-o.x)**2+(s.z-o.z)**2<erim*erim)koy('temel',o.x,o.y,o.z,o.a,8.1,1,7.8,0,o.id,3,o.boy,0,0,0,o.y)
      if(t>=1||(!o.sabit&&o.boy<G*.013))continue
      const yar=(o===kur.verici?G*123:o.kiyi?derin:erim)+o.boy
      const q=(s.x-o.x)**2+(s.z-o.z)**2
      if(!o.sabit&&t<0&&q>yar*yar)continue
      const uz=Math.sqrt(q)
      let a=kirp((t-o.cek)/(1-o.cek))
      // Yutulmadan önceki gerilme de aynı sarsıntıyla görünür.
      const taze=s.t-o.gerT<.3&&s.t>=o.gerT
      const ger=t<0&&taze?o.ger*.8:0
      const it=t<0&&tasiyan.has(o)?0:t>=0&&t<o.cek?Math.max(t/o.cek,ger):Math.max(ger,t<0?o.catlak*.5:0)
      if(a>0&&o.boy>G*.039){
        const ton=o.m===2?[.48,.188,.046]:o.m===3?[.68,.52,.35]:[1,.86,.68]
        const x=o===cay?s.cx:o.x,y=o===cay?s.cy:o.y,z=o===cay?s.cz:o.z
        toz(o.m,x,y,z,o.boy,o.es?-o.id:o.id,a,o.tur==='cay'?1.21:.71,...ton)
        if(o.ad==='bardak'){
          const h=o===cay?.083:0
          toz(17,x-h*s.cevZ,y,z+h*s.cevX,.087,o.id+2,a,1,.76,.16,.021,.98)
        }
      }
      if(o===kur.saat&&G>.75)continue
      let ad=secim(o,t,uz,G)
      if(ad==='galata'&&uz>385)ad='galataAz'
      if(ad==='vapur'&&(uz>305||G>120))ad='vapurAz'
      if(ad==='kopru'&&uz>3480)ad='kopruAz'
      if(ad==='yukGemisi'&&(uz>930||G>280))ad='yukGemisiAz'
      const meyil=o.ad==='vapur'?.009:o.ad==='taka'?.056:0
      const sakin=meyil*Math.cos(s.t*1.94+o.id)
      const args=[o.x,o.y,o.z,o.a,o.sx||o.s,o.sy||o.s,o.sz||o.s,a,o.es?-o.id:o.id,o.m+(yut?0:sigar(o,q)),o.boy,it,sakin*.49,sakin,o.y]
      if(o===kur.simit)args[11]=-kirp((s.t-cay.bas)*.5)
      if(o===cay){
        args[0]=s.cx;args[1]=s.cy;args[2]=s.cz
        args[12]=s.cevX;args[13]=s.cevZ
        if(s.askida>.57&&a>.091&&a<.773){
          for(let i=15;i<38;i++)koy('zerre',s.cx,s.cy,s.cz,0,1,1,1,s.t-o.bas,i,5,o.boy,s.askida,s.cevX,s.cevZ)
        }
        if(s.askida>.57&&s.t-o.bas<.768){
          for(let i=0;i<(a>0&&a<.418?15:2);i++)koy(i<2?'dokulen':'zerre',s.cx,s.cy,s.cz,0,1,1,1,Math.max(0.,s.t-o.bas),i,5,o.boy,s.askida,s.cevX,s.cevZ)
        }
      }
      koy(ad,...args)
      if(o===kur.vapur&&t>0&&t<.90&&G<112)koy('siglik',...args)
      if(o===kur.saat)saatCiz(o,s,koy,a,it)
      if(o.parcalar)for(const par of o.parcalar){if(par==="cay"){args[9]=5;args[7]=kirp(a*1.19)}koy(par,...args)}
    }
    if(G>=1.9)evleriCiz(koy,toz,derin,G,sigar)
  }
  function evleriCiz(koy,toz,derin,G,sigar){
    const m=s.kamera,kol=s.cap*m.uzak,ufuk=kol*Math.cos(m.egim)
    const cx=m.x+Math.sin(m.don)*ufuk,cy=m.y+Math.sin(m.egim)*kol,cz=m.z+Math.cos(m.don)*ufuk
    const esik=G*.013,uzak=(derin+182)**2,etki=(G*3.8+220)**2
    const x=s.x,z=s.z
    for(const ada of kur.adalar){
      if(ada.buyuk<esik)continue
      const mes=(ada.x-x)**2+(ada.z-z)**2
      if(mes>uzak)continue
      if(motor.gorunur&&mes>etki&&!motor.gorunur(ada.x,ada.y,ada.z,ada.r))continue
      for(const o of ada.nesneler){
        if(o.boy<esik)continue
        let ad=o.ad
        if(G<35&&ad==='semt3')continue
        const q=(x-o.x)**2+(z-o.z)**2
        let a=0,it=0
        if(o.bas===Infinity){
          if(q>(derin+o.boy)**2)continue
          if(o.catlak||s.t-o.gerT<.3)it=Math.max(o.catlak*.5,s.t-o.gerT<.3&&s.t>=o.gerT?o.ger*.8:0)
        }else{
          const t=(s.t-o.bas)/o.sure
          if(t>.5&&o.boy>G*.06)koy('temel',o.x,o.y,o.z,o.a,o.sx,1,o.sz,0,o.id,3,o.boy,0,0,0,o.y)
          if(t>=1)continue
          if(t<o.cek)it=t/o.cek
          else a=kirp((t-o.cek)/(1-o.cek))
          if(a>0&&o.boy>G*.039){
            if(o.m===2)toz(2,o.x,o.y,o.z,o.boy,o.es?-o.id:o.id,a,.71,.48,.188,.046)
            else toz(3,o.x,o.y,o.z,o.boy,o.es?-o.id:o.id,a,.71,.68,.52,.35)
          }
        }
        if(o.uzak)ad=secim(o,o.bas===Infinity?-1:(s.t-o.bas)/o.sure,Math.sqrt(q),G)
        else if(G<=212&&ad!=='semt3'){
          const k=(cx-o.x)**2+(cy-o.y-o.sy)**2+(cz-o.z)**2
          if(k<498*498)ad=semtSec(o,Math.sqrt(k),G)
        }
        koy(ad,o.x,o.y,o.z,o.a,o.sx,o.sy,o.sz,a,o.es?-o.id:o.id,o.m+(o.bas===Infinity?sigar(o,q):0),o.boy,it,0,0,o.y)
      }
    }
  }
}
