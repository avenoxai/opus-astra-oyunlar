// Tekirin patisi. Masadaki kedi küçük deliği oyuncak sanır: önünde oyalanırsan
// kurulur ve vurur. Bütün hali dünya zamanına bağlı, geri sarınca tersten oynar.
import {kirp,yumusak} from './bicim.js'
const {hypot,max,min,pow,sin,cos}=Math
export const PATI={
  menzil:.28,oyalan:.3,kur:.6,ilkKur:1.05,vur:.12,kal:.09,cek:.42,dinlen:2.2,
  kol:.24,isabet:.105,korku:.17,kacis:.185,savur:2.4,kayip:.1,taban:.62,
  // Masadaki kedinin iskemleye göre yeri ve dönüşü, patilerin kediye göre yeri
  kx:-.068,kz:.066,don:.16,pz:.273
}
// patiDin: bu andan önce kurulmaz. Delik uzaktayken hep biraz ileri itilir,
// böylece önünden geçip giden değil, oyalanan pati yer.
export const ilkPati={patiT:-9,patiX:0,patiZ:0,patiVur:0,patiDin:-9,patiKur:.6,patiSay:0}
// Patinin ineceği yer: hedef kolun yetiştiğinden uzaksa yolda kalır.
export function patiYeri(s,kur){
  const ev=patiEvi(kur),hx=s.patiX-ev.x,hz=s.patiZ-ev.z,k=min(1,PATI.kol/(hypot(hx,hz)||1))
  return {x:ev.x+hx*k,z:ev.z+hz*k}
}
export function patiEvi(kur){
  const a=kur.iskemle
  return {x:a.x+PATI.kx+PATI.pz*sin(PATI.don),z:a.z+PATI.kz+PATI.pz*cos(PATI.don)}
}
export function patiAdim(s,kur,A,olay){
  const P=PATI
  if(s.olcek!==0||!s.basladi||s.buyume||s.bitti||s.kacis>=0||kur.masa.bas!==Infinity)return
  const ev=patiEvi(kur),uz=hypot(s.x-ev.x,s.z-ev.z),yas=s.t-s.patiT
  if(s.patiT>=0&&!s.patiVur){
    if(yas<s.patiKur+P.vur-1e-6)return
    s.patiVur=1;s.patiDin=s.t+P.dinlen
    // Kurulurken büyüyen delikten son anda vazgeçer.
    if(s.cap>=P.korku)return
    // Kolun yetiştiği yer: hedef uzaksa pati yolda kalır.
    const {x,z}=patiYeri(s,kur),ara=hypot(s.x-x,s.z-z),sinir=P.isabet+.5*s.cap
    if(ara>sinir){olay('pati',{vurdu:false,x,z,yakin:kirp(2-ara/sinir)});return}
    // Kediden uzağa savrulur. Pati tek başına öldürmez: eriyen deliğe acır.
    const l=hypot(s.x-ev.x,s.z-ev.z)||1
    const h=P.savur*A.hiz*s.d0*pow(s.cap/s.d0,A.hizUs)*(s.guc?.hizli?1.24:1)
    s.vx=(s.x-ev.x)/l*h;s.vz=(s.z-ev.z)/l*h
    // Senden küçük yankı bu yüzden seni geçmez, terazi patiyle dönmez.
    const taban=max(P.taban*s.d0,s.esVar&&s.esCap<s.cap?s.esCap*1.05:0)
    s.alan=max(min(s.alan,taban*taban),s.alan*(1-P.kayip))
    s.donma=max(s.donma,.06);s.vurus=max(s.vurus,.8);s.zincir=0
    olay('pati',{vurdu:true,x:s.x,z:s.z})
    return
  }
  if(s.cap>=P.korku)return
  if(uz>P.menzil){s.patiDin=max(s.patiDin,s.t+P.oyalan);return}
  if(s.t<s.patiDin)return
  // Hedef kurulduğu anda kilitlenir: işareti gören yana çıkıp kurtulur.
  // İlk vuruş ağır gelir: oyuncu kediyi tanısın.
  s.patiT=s.t;s.patiX=s.x;s.patiZ=s.z;s.patiVur=0;s.patiKur=s.patiSay?P.kur:P.ilkKur;s.patiSay++
  olay('patiKur',{x:s.x,z:s.z})
}
// Çizim için: kur 0..1 kurulma, uzan 0..1 uzanma, x,z hedef.
export function patiPoz(s){
  const P=PATI,k=s.patiT>=0?s.t-s.patiT:-1
  if(!(k>=0))return {kur:0,uzan:0,x:0,z:0}
  const K=s.patiKur||P.kur,v=K+P.vur,c=v+P.kal,q=kirp((k-K)/P.vur)
  return {kur:yumusak(0,.3,k)*(1-q*q),uzan:q*q*(1-yumusak(c,c+P.cek,k)),x:s.patiX,z:s.patiZ}
}
