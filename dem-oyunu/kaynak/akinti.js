import * as T from 'three'
import {mal,grup,ekle,yumusak,kaydir,TAU} from './bicim.js'
import {yukseklik,deniz} from './harita.js'

export function akintiKur(motor){
  const kat=grup()
  const govde=mal(0x316577,.166,0,'akinti')
  // Açık uçlu silindir boyunca u kesit açısı, v girdaptaki seyir.
  const ge=new T.CylinderGeometry(1,1,1,12,82,true)
  ekle(kat,ge,govde)
  motor.ekle('akinti',kat)
}
function taban(x,z,d){
  if(d<=6||d>=2500)return 0
  const yar=d*.69
  let alan=0
  for(let i=0;i<8;i++){
    const a=x+yar*Math.cos(i*TAU/8)
    const b=z+yar*Math.sin(i*TAU/8)
    alan+=yumusak(-1.69,-3.9,yukseklik(a,b))*.084
  }
  alan+=yumusak(-1.69,-3.9,yukseklik(x,z))*.328
  return alan*yumusak(6,23,d)*(1-yumusak(663,2390,d))
}
export function suAdim(s){
  s.su=kaydir(s.su,taban(s.x,s.z,s.cap),.074)
  if(s.esCap>0)s.esSu=kaydir(s.esSu,taban(s.esX,s.esZ,s.esCap),.12)
  else s.esSu=0
}
export function suCiz(s,koy,toz){
  if(s.su>=.005)ak(s,koy,toz,s.x,s.y,s.z,s.capAsil||s.cap,s.su*(1-.62*s.asma),1)
  if(s.esSu>=.011&&s.esCap>6)ak(s,koy,toz,s.esX,s.esY,s.esZ,s.esCap,s.esSu*.84,-1)
}
function ak(s,koy,toz,ox,oy,oz,d,yogunluk,yon){
  for(let i=0;i<8;i++){
    const a=i*TAU/8+.157*Math.cos(15.26*i+s.t*.58)
    const x=ox+Math.cos(a)*d*.76
    const z=oz+Math.sin(a)*d*.76
    const bolge=yumusak(1.12,-3.2,yukseklik(x,z))
    if(bolge<.012)continue
    const r=yogunluk*(.73+.32*Math.cos(i*16.13+s.t*1.65))*(i%2?.446:.85)*bolge
    koy('akinti',ox,deniz,oz,a,d,oy-deniz,d,0,yon*(300+i),5,r)
  }
  const yukari=(oy-deniz)/d
  toz(14,ox,deniz,oz,d,114*yon,s.t,yukari,.75,.94,1.,yogunluk)
  toz(18,ox,deniz,oz,d,191*yon,s.t,yukari,.59,.77,.92,yogunluk*(1.-s.gece*.341))
}
