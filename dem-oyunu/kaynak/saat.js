import * as T from 'three'
import {PI,TAU,grup,kutu,sil,halka,top,mal,ekle,kirp,yumusak} from './bicim.js'

const pirinc=mal(0xd78a32,.236,.837),ipek=mal(0xf3c670,.193,.796)
const mine=mal(0x132731,.38,.31),bakir=mal(0x994d23,.28,.58)
const fildisi=mal(0xf7e8c6,.39,.08),lacivert=mal(0x071e30,.295,.33),nar=mal(0xdb4324,.21,.53)
function govde(){
  const g=grup()
  sil(g,bakir,0,.00118,0,.0241,.0237,.00234,64)
  sil(g,pirinc,0,.00339,0,.0265,.0248,.0042,80)
  sil(g,mine,0,.0059,0,.0251,.0261,.0023,80)
  sil(g,ipek,0,.0073,0,.0247,.025,.00083,80)
  sil(g,fildisi,0,.00788,0,.0234,.0234,.00046,80)
  for(const [radio,y,w,m] of [[.02337,.00847,.00074,pirinc],[.02465,.00824,.00052,ipek],[.02585,.00675,.00044,pirinc],[.02616,.00474,.00067,ipek],[.02445,.00115,.00068,pirinc],[.02208,.00821,.000204,mine],[.01662,.00816,.000133,bakir],[.02275,.00821,.000141,bakir]]){
    halka(g,m,0,y,0,radio,w,76,6)
  }
  for(let i=0;i<60;i++){
    const a=i*TAU/60,u=Math.sin(a),v=Math.cos(a)
    const bes=i%5===0
    const r=bes?.01938:.02122
    kutu(g,bes?lacivert:mine,u*r,.00823,-v*r,bes?.00121:.00036,.00017,bes?.00461:.00122,0,-a)
    if(bes){
      top(g,ipek,.02119*u,.00847,-.02119*v,.000653,.00043,.000653,6)
      top(g,bakir,.01651*u,.0083,-.01651*v,.00039,.00021,.00039,5)
    }
    const ras=i*TAU/60+.04
    kutu(g,ipek,Math.sin(ras)*.02554,.00729,Math.cos(ras)*.02554,.00055,.00088,.00075,0,ras)
  }
  // Açık mekanizmanın yanında lacivert gökte yaldızlı bir hilal.
  const z=-.00947
  sil(g,lacivert,0,.0082,z,.0057,.0057,.00012,40)
  halka(g,pirinc,0,.00837,z,.00567,.00025,32,5)
  sil(g,ipek,0,.00831,z,.00354,.00354,.00013,32)
  sil(g,lacivert,.00132,.00842,z-.00065,.00346,.00346,.00013,32)
  for(let j=0;j<5;j++){
    const a=j*TAU/5
    top(g,ipek,.00165+.00132*Math.cos(a),.00859,z-.00041+.00132*Math.sin(a),.00031,.00016,.00031,5)
  }
  sil(g,mine,0,.00832,.009,.00693,.00692,.00031,34)
  halka(g,pirinc,0,.00853,.009,.00694,.00025,40,6)
  halka(g,bakir,0,.00845,.009,.00623,.00015,36,6)
  for(const h of [-1,1]){
    sil(g,bakir,.0136*h,.00828,0,.00091,.00091,.00034,12)
    kutu(g,ipek,.0136*h,.00848,0,.00154,.00012,.00027,0,.73*h)
  }
  // Kurma kolu ve döner halkası.
  sil(g,pirinc,.02786,.00442,0,.00184,.00218,.00443,12,0,0,-PI*.5)
  sil(g,bakir,.03026,.00442,0,.00306,.00306,.00333,22,0,0,-PI*.5)
  for(let j=0;j<18;j++){
    const a=j*TAU/18
    sil(g,ipek,.03027,.00442+.00296*Math.cos(a),.00296*Math.sin(a),.00029,.00029,.00319,6,0,0,-PI*.5)
  }
  halka(g,pirinc,.03344,.0044,0,.00468,.00076,30)
  sil(g,pirinc,0,.01008,0,.00128,.00139,.00362,16)
  top(g,ipek,0,.01191,0,.00097,.00061,.00097,9)
  return g
}
function ibre(boy,en,y,m){
  const g=grup()
  const uc=boy*.83
  kutu(g,m,0,y,-uc*.41,en,.00023,uc*1.13)
  if(en>.0005){
    const n=ekle(g,new T.CylinderGeometry(.00003,en*.78,boy-uc*.81,4),m,0,y,-.5*(boy+uc*.81),-PI/2,0,0)
    n.scale.z=.31
    halka(g,m,0,y,-uc*.67,en*.79,en*.33,16,4)
    top(g,m,0,y,boy*.138,en*.88,.00025,en*1.46,6)
  }else{
    halka(g,m,0,y,boy*.185,.00119,.00021,14,4)
  }
  return g
}
function cark(){
  const g=grup()
  const z=.009
  halka(g,ipek,0,.00863,z,.00439,.00062,28,5)
  sil(g,bakir,0,.00887,z,.0017,.0017,.0006,14)
  for(let i=0;i<18;i++){
    const a=i*TAU/18
    kutu(g,pirinc,.00496*Math.sin(a),.00868,z+.00496*Math.cos(a),.00076,.00059,.00092,0,a)
    if(i%3===0)kutu(g,ipek,.0026*Math.sin(a),.00869,z+.0026*Math.cos(a),.00058,.00056,.0039,0,a)
  }
  sil(g,nar,0,.00914,z,.00081,.0008,.00043,12)
  // Merkezinde dönmesi için yerel halka eksenini kaydır.
  for(const m of g.children)m.position.z-=z
  return g
}
function zincir(){
  const g=grup()
  const c=new T.CatmullRomCurve3([
    [.037,.0042,.0],[.046,.00155,.003],[.068,.00125,.019],[.093,.00135,.025],[.124,.00155,.008],
    [.142,.00142,.008],[.153,.00143,.022],[.169,.00145,.024],[.178,.0015,.011],[.175,.00132,-.003]
  ].map(p=>new T.Vector3(...p)))
  const n=Math.round(c.getLength()/.00336)
  const e=new T.TorusGeometry(.00144,.000347,5,12).scale(1.51,.85,1)
  for(let i=0;i<=n;i++){
    const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u)
    ekle(g,e,i%3?pirinc:ipek,p.x,p.y,p.z,i%2?.12:1.54,-Math.atan2(t.z,t.x))
  }
  return g
}

export function saatKur(motor,kur){
  const yer={saat:govde(),akrep:ibre(.013,.00136,.0096,lacivert),yelkovan:ibre(.019,.00084,.0102,lacivert),
    saniye:ibre(.021,.00038,.01085,nar),cark:cark(),zincir:zincir()}
  for(const [ad,g] of Object.entries(yer))motor.ekle(ad,g)
  kur.saat=kur.koy('saat',.0235,.76055,.146,.059,.16,.059,'celik',{a:.134,sure:1.43,cek:.12,tur:'saat'})
}

export function saatCiz(o,s,koy,a,it){
  const t=Math.min(o.bas,s.t)
  function parca(ad,yon,y=a,z=0){
    koy(ad,o.x+Math.sin(o.a)*z,o.y,o.z+Math.cos(o.a)*z,o.a+yon,1,1,1,y,o.id,4,o.boy,it,0,0,o.y)
  }
  parca('akrep',.973-t*TAU/43200)
  parca('yelkovan',-1.03-t*TAU/3600)
  parca('saniye',-2.56-(Math.floor(t*4)+yumusak(0,.3,(t*4)%1))*TAU/240)
  parca('cark',t*1.74,a,.009)
  parca('zincir',0,kirp(a*1.13))
}
