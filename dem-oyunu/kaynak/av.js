// Avlar: oyuncunun tek tek yakaladığı eşyalar, her turun yolları ve hareketleri.
// Havuz sabittir, tur yalnız yerleri değiştirir. Hareket hep s.t'nin kapalı
// fonksiyonudur: zaman geri akınca her şey geldiği yoldan döner.
import {avModelleri} from './av-model.js'
import {yukseklik,deniz} from './harita.js'

const {sin,cos,min,max,hypot,atan2,abs,PI,floor,sqrt,sign}=Math,TAU=PI*2
export const avGiris=[.075,.26,1.32,5.9,26,112]
// [model adları, adet, boy, eşik/d0, besin/d0², madde, seçenekler]
// r: yerde kapladığı yarıçap, yer: 'su' 'kara' 'hava', s: model ölçeği
const havuz=[
  {A:[
    [['avZeytin'],5,.034,.33,.1,'yesil',{s:1.3,r:.017}],
    [['avPul','avPulK'],8,.043,.48,.12,'tas',{s:1.12,r:.022}],
    [['avPara'],3,.039,.44,.13,'celik',{s:1.15,r:.021}],
    [['avFindik'],4,.032,.36,.1,'ahsap',{s:1.35,r:.016}],
    [['avLokum'],4,.038,.5,.14,'kagit',{s:1.15,r:.022}]],
   B:[
    [['avBaklava'],2,.09,1.22,.42,'ahsap',{r:.042}],
    [['avLimon'],2,.078,1.05,.34,'yesil',{s:1.05,r:.038}],
    [['avKibrit'],2,.088,1.3,.4,'kagit',{s:1.15,r:.04}]],C:[]},
  {A:[
    [['avPortakal'],10,.14,.36,.1,'yesil',{r:.08}],
    [['avTop'],5,.25,.62,.14,'kagit',{s:1.1,r:.14,top:true}],
    [['avGuvercin'],9,.3,.52,.15,'toz',{s:1.12,r:.15,kacar:1}],
    [['avSaksi','avSaksi1','avSaksi2'],6,.24,.5,.13,'tas',{r:.11}],
    [['avKarpuz'],5,.31,.74,.17,'yesil',{r:.17}],
    [['avGazete'],3,.36,.86,.17,'kagit',{r:.2}]],
   B:[
    [['avTabure'],6,.44,1.28,.34,'ahsap',{r:.21}],
    [['avKarpuzDilim'],2,.38,1.2,.32,'yesil',{s:1.1,r:.19}],
    [['avSepet'],3,.5,1.42,.38,'ahsap',{r:.22}],
    [['avKedi','avKediGri'],2,.46,1.35,.42,'toz',{r:.17,kacar:2}],
    [['avKediUyur'],1,.52,1.5,.44,'toz',{r:.27}],
    [['avTepsi'],2,.54,1.55,.44,'celik',{r:.27}],
    [['avSemaver'],2,.62,1.7,.5,'celik',{r:.2}]],
   C:[
    [['avKup'],3,.92,2.35,.9,'tas',{s:1.04,r:.3,sure:1.1}],
    [['avMeyveKasa'],2,.8,2.1,.95,'ahsap',{r:.37,sure:1}],
    [['avElArabasi'],2,1.3,2.8,1.2,'ahsap',{r:.52,sure:1.25}]]},
  {A:[
    [['avKuka'],12,.78,.4,.1,'kagit',{r:.24}],
    [['avSandik'],8,.92,.56,.13,'ahsap',{s:1.1,r:.4}],
    [['avVaril'],8,1.02,.6,.14,'celik',{r:.32}],
    [['avBisiklet'],5,1.75,.72,.16,'celik',{r:.55,ring:1}],
    [['avMotor','avMotorM'],5,1.75,.8,.17,'celik',{r:.55}],
    [['avCop'],4,1.35,.86,.17,'celik',{r:.55}]],
   B:[
    [['otomobil'],5,4.3,1.62,.42,'celik',{r:1.7,ring:2}],
    [['taksi'],4,4.45,1.66,.44,'celik',{r:1.7,ring:2}],
    [['avKonteyner'],3,2.2,1.3,.34,'celik',{r:.95}],
    [['avSergi'],3,2.5,1.45,.4,'ahsap',{r:1.1}]],
   C:[
    [['minibus'],4,5.7,2.3,.9,'celik',{r:2.2,ring:2,sure:1.3}],
    [['otobus'],2,9.6,2.95,1.3,'celik',{s:.76,r:3,uzun:3,sure:1.55}]]},
  {A:[
    [['avSandal','avSandal1','avSandal2'],20,5,.42,.12,'ahsap',{r:2.4,yer:'su',sal:1}],
    [['avSamandira','avSamandiraY'],9,3.6,.36,.1,'celik',{s:1.1,r:1.4,yer:'su',sal:.6}],
    [['avYelkenli','avYelkenliT'],10,8.6,.78,.16,'kumas',{r:3.4,yer:'su',sal:1,tur:1}],
    [['avKamyon','avKamyonM'],5,7.2,.62,.15,'celik',{r:3.2,yer:'kara'}],
    [['avTir','avTirK','avTirS'],5,6.6,.55,.14,'celik',{r:3,yer:'kara'}]],
   B:[
    [['avRomorkor'],9,15,1.38,.4,'celik',{r:6,yer:'su',sal:1,tur:2,sure:1.3}],
    [['avYelkenli','avYelkenliT'],8,15,1.25,.35,'ahsap',{s:1.9,r:6,yer:'su',sal:1,tur:1,sure:1.2}],
    [['avVinc'],2,17,1.6,.46,'celik',{r:4,yer:'kara',sure:1.3}],
    [['avYigin'],2,14,1.72,.5,'celik',{r:6.4,yer:'su',mavna:1,sure:1.3}]],
   C:[
    [['avKoster'],3,29,2.35,1,'celik',{r:12,yer:'su',sal:.6,tur:2,sure:1.5}],
    [['avYuzerVinc'],3,25,2.6,1.15,'celik',{r:10,yer:'su',sal:.4,sure:1.55}]]},
  {A:[
    [['avBalon','avBalon1','avBalon2'],15,28,.55,.13,'kumas',{r:11,yer:'hava',alt:7}],
    [['avRomorkor'],7,29,.42,.11,'celik',{s:1.9,r:11,yer:'su',tur:2}],
    [['avMavna'],8,37,.72,.16,'ahsap',{r:15,yer:'su',tur:1}],
    [['avYelkenli','avYelkenliT'],6,27,.48,.12,'ahsap',{s:3.4,r:11,yer:'su',tur:1}]],
   B:[
    [['avFeribot'],6,60,1.4,.42,'celik',{r:24,yer:'su',tur:2,sure:1.4}],
    [['avLimanVinc'],4,54,1.62,.46,'celik',{r:20,yer:'su',mavna:1,sure:1.4}],
    [['avZeplin','avZeplinM'],5,68,1.5,.45,'kumas',{r:27,yer:'hava',alt:34,tur:3,sure:1.45}]],
   C:[
    [['avTanker'],3,140,2.45,1,'celik',{r:45,yer:'su',tur:2,sure:1.6}],
    [['avAda'],3,100,2.75,1.25,'tas',{r:50,yer:'su',sure:1.6}]]},
  {A:[
    [['avBulut','avBulutP'],12,130,.7,.15,'toz',{s:1.1,r:60,yer:'hava',alt:70,tur:3}],
    [['avTanker'],9,140,.62,.14,'celik',{r:55,yer:'su',tur:2}],
    [['avZeplin','avZeplinM'],6,122,.5,.12,'kumas',{s:1.8,r:50,yer:'hava',alt:60,tur:3}],
    [['avBalon','avBalon1','avBalon2'],8,92,.42,.11,'kumas',{s:3.4,r:36,yer:'hava',alt:30}]],
   B:[
    [['avBulut','avBulutP'],8,270,1.45,.42,'toz',{s:2.3,r:120,yer:'hava',alt:90,tur:3,sure:1.4,gecis:true}],
    [['avAda'],6,220,1.6,.46,'tas',{s:2.2,r:105,yer:'su',sure:1.5}]],
   C:[
    [['avBulutP','avBulut'],3,460,2.5,1.05,'toz',{s:3.9,r:200,yer:'hava',alt:110,tur:3,sure:1.6,gecis:true}],
    [['avAda'],3,370,2.8,1.25,'tas',{s:3.7,r:180,yer:'su',sure:1.6}]]}
]
// Gezilebilen alan: x0,x1,z0,z1
const oda=[[-.36,.36,-.36,.36],[-4.4,4.4,-7,2.8],[-6.2,6.2,-106,-8],[-145,145,-320,20],[-850,950,-1750,850],[-1000,7300,-5000,1200]]
const baslar=[[-.36,.36,-.36,.36],[-4,4,-6.8,2.8],[1.35,3.1,-45,-9],[-108,108,-288,-128],[-600,680,-1420,-140],[-1000,5000,-4300,900]]

export function avKur(motor,kur,liste){
  for(const [ad,g] of Object.entries(avModelleri()))motor.ekle(ad,g)
  const av=kur.av=[]
  havuz.forEach((h,i)=>{
    const d=avGiris[i],O={A:[],B:[],C:[],hepsi:[],gezen:[],engel:null}
    for(const kat of ['A','B','C'])for(const [adlar,adet,boy,esik,besin,madde,ek] of h[kat]){
      const tur=[]
      for(let k=0;k<adet;k++){
        const {s=1,sure=kat==='C'?1.4:kat==='B'?1:.7,uzun,mavna,...t}=ek
        const o=kur.koy(adlar[k%adlar.length],0,i?0:.76,0,boy,esik*d,besin*d*d,madde,{
          s,sure,cek:kat==='C'?.17:kat==='B'?.12:.07,besin:besin*d*d,kiyi:i>1,
          av:{i,kat,uzun,mavna,...t,ad:adlar[k%adlar.length],hop:[],gez:null},gecis:!!t.gecis})
        tur.push(o);O.hepsi.push(o)
      }
      O[kat].push(tur)
    }
    av.push(O)
  })
  kur.karistir=karistir
}

// ---- Yerleştirme ----
const say={yer:1,kaldirim:1,ray:1,tel:1,hat:1,rihtim:1,sahil:1}
const yaricap={masa:.36,sandalye:.27,semsiye:.12,saksi:.23,bank:.5,lamba:.18,lambaAz:.5,korkuluk:.3,direk:.25,agac:.3,agacAz:.3,bankAz:.5,ciceklik:.7,
  tabak:.064,bardak:.045,simit:.095,pecete:.085,kasik:.045,saat:.034,seker:.014,zar:.016,dem:.062,tramvay:0,vapur:31,taka:6.5,iskele:15,balikci:3.4,galataKoprusu:30}
function engeller(liste,i){
  const [x0,x1,z0,z1]=oda[i],p=avGiris[i]*3,l=[]
  for(const o of liste){
    if(o.av||o.sabit||o.ucus||say[o.ad]||(i>3&&o.eski)||o.tasinir)continue
    if(o.x0<x0-p||o.x0>x1+p||o.z0<z0-p||o.z0>z1+p)continue
    if((i===0)!==(o.y0>=.75&&o.y0<.8&&hypot(o.x0,o.z0)<.42))continue
    let r=yaricap[o.ad]??.42*o.boy
    if(o.ad.startsWith('ev'))r=6.3
    else if(o.ad.startsWith('yan'))r=6
    if(o.boy<avGiris[i]*.12||r<=0)continue
    l.push([o.x0,o.z0,r])
  }
  // Köprülerin altı ve vapurun yolu
  if(i===3)l.push([-60,-194,24],[8,-194,24])
  if(i===4)for(let k=-3;k<=3;k++)l.push([-290+52*k*cos(PI*.41),-486-52*k*sin(PI*.41),30])
  if(i===5)for(let k=-5;k<=5;k++)l.push([5313.9+110*k*cos(.45),-2556+110*k*sin(.45),70])
  return l
}
const suMu=(x,z,r)=>{
  if(z>-126-r*.6&&abs(x)<200)return false
  for(let k=0;k<5;k++){const a=k*TAU/4,q=k<4?r*.8:0;if(yukseklik(x+q*cos(a),z+q*sin(a))>deniz-.7)return false}
  return true
}
const karaMi=(x,z,r)=>z>-117.5&&z<20&&yukseklik(x,z)>-.6
function yerKur(i,dolu,ras){
  const [x0,x1,z0,z1]=oda[i],d=avGiris[i]
  const olur=(x,z,r,yer,pay)=>{
    if(i===0){if(hypot(x,z)>.375-r*.6)return false}
    else if(x<x0+r*.7||x>x1-r*.7||z<z0+r*.5||z>z1-r*.5)return false
    if(i===2&&yer!=='hepsi'&&abs(x)<1.25+r*.8&&z>-76.5)return false
    // Kaldırım kenarına binmesin: ya yolda ya kaldırımda durur.
    if(i===2&&abs(x)+r*.7>3.3&&(abs(x)-r*.75<3.42||abs(x)+r*.7>5.9||z<-62))return false
    // Bir sonraki ölçeğin devleri, küçükken gezilen suyun üstüne düşüp görüşü kapatmasın.
    if(i===4&&abs(x)<190+r&&z>-385-r)return false
    if(i===5&&x>-640-r&&x<720+r&&z>-1180-r&&z<150+r)return false
    if(yer==='su'&&!suMu(x,z,r))return false
    if(yer==='kara'&&!karaMi(x,z,r))return false
    for(let k=0;k<dolu.length;k++){const e=dolu[k],m=(e[2]+r)*pay;if((e[0]-x)**2+(e[1]-z)**2<m*m&&(yer!=='hava'||e[3]==='hava'))return false}
    return true
  }
  const koyVar=(o,x,z,r,yer)=>{o.x=x;o.z=z;dolu.push([x,z,r,yer])}
  return (o,x,z,a)=>{
    const {r,yer}=o.av
    for(let k=0;k<70;k++){
      const q=sqrt(k)*max(r*.55,d*.12),u=k*2.4+a,X=x+q*cos(u),Z=z+q*sin(u)
      if(olur(X,Z,r,yer,1.04)){koyVar(o,X,Z,r,yer);return true}
    }
    const b=yer==='kara'&&i===3?[-140,140,-117,-111]:i===2?[-5.6,5.6,-46,-8]:yer==='su'&&i===3?baslar[3]:oda[i]
    for(let k=0;k<260;k++){
      const X=b[0]+(b[1]-b[0])*ras(),Z=b[2]+(b[3]-b[2])*ras()
      if(olur(X,Z,r,yer,k<170?1.02:.8)){koyVar(o,X,Z,r,yer);return true}
    }
    koyVar(o,x,z,r,yer)
    o.av.sikisik=true
    return false
  }
}
const kar=(l,ras)=>{for(let i=l.length-1;i>0;i--){const j=floor(ras()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
// Bir çizgi: köşe noktaları, istenirse yumuşak kıvrım. at(u) -> [x,z,yön]
function cizgi(p,sal=0,dalga=1){
  const boy=[0]
  for(let i=1;i<p.length;i++)boy.push(boy[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  const L=boy.at(-1)
  return {L,at(m){
    m=max(0,min(L,m));let i=1
    while(i<p.length-1&&boy[i]<m)i++
    const u=(m-boy[i-1])/max(1e-6,boy[i]-boy[i-1]),dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=hypot(dx,dz)||1
    const w=sal*sin(m/L*TAU*dalga)
    return [p[i-1][0]+dx*u-dz/l*w,p[i-1][1]+dz*u+dx/l*w,atan2(dx,dz)]
  }}
}
const cember=(x,z,r,bas=0,tur=1,n=28)=>Array.from({length:n+1},(_,k)=>[x+r*cos(bas+tur*k/n*TAU),z+r*sin(bas+tur*k/n*TAU)])
// Dizileri çizgilere paylaştırır: aynı eşyalar art arda, aralarında nefes payı.
function diz(kon,turler,yollar,ras,en,ara){
  const d=[]
  for(const t of turler){const l=kar(t.slice(),ras);while(l.length)d.push(l.splice(0,l.length>en+2?en:l.length))}
  kar(d,ras)
  const top=yollar.reduce((n,y)=>n+y.L,0),say=d.reduce((n,l)=>n+l.length,0)
  const bosluk=[]
  let k=0,yer=0
  // Her çizgi boyuna göre pay alır; dizi içinde aralık sabit, artan yol dizilerin arasına kalır.
  const kota=yollar.map(y=>({y,al:[]}))
  for(const l of d){kota.sort((a,b)=>(a.al.reduce((n,q)=>n+q.length+1.5,0)/a.y.L)-(b.al.reduce((n,q)=>n+q.length+1.5,0)/b.y.L));kota[0].al.push(l)}
  for(const {y,al} of kota){
    if(!al.length)continue
    const n=al.reduce((n,l)=>n+l.length-1,0),ad=min(ara,.72*y.L/max(1,n+al.length)),bos=(y.L-n*ad)/al.length
    let m=bos*.35
    for(const l of al){
      for(const o of l){const [x,z,a]=y.at(m);kon(o,x,z,a);o.a=o.av?.ring||o.av?.yer||o.av?.uzun?a:a+(ras()-.5)*.5;m+=ad}
      m-=ad
      const [x,z,a]=y.at(m+bos*.5);bosluk.push([x,z,a]);m+=bos
    }
  }
  return kar(bosluk,ras)
}

function karistir(s,ras,kur,liste){
  for(let i=0;i<6;i++){
    const O=kur.av[i]
    O.gezen.length=0
    for(const o of O.hepsi){const v=o.av;o.ad=v.ad;v.hop.length=0;v.gez=null;v.sikisik=false;o.a=ras()*TAU}
    if(i===0)for(const o of kur.ek||[])o.tasinir=true
    if(i===2)for(const o of liste)if(o.ad==='tezgah')o.tasinir=true
    O.engel=engeller(liste,i)
    const dolu=O.engel.slice(),kon=yerKur(i,dolu,ras)
    ;[masa,bahce,sokak,kiyi,halic,bogaz][i](O,kon,dolu,ras,kur,liste)
    for(const o of O.hepsi){
      const v=o.av
      if(v.yer==='su')o.y=deniz+(v.mavna?.1:0)
      else if(v.yer==='hava')o.y=max(0,yukseklik(o.x,o.z)*(i>3?1:0))+v.alt*(.8+.5*ras())
      else o.y=i?v.yer==='kara'?max(0,yukseklik(o.x,o.z)):i===2&&abs(o.x)>3.35?.125:.012:.76
      if(v.tur&&!v.gez)gezdir(O,o,i,ras)
      v.faz=ras()*TAU
      if(v.sal||v.yer==='hava'||v.gez||v.kacar||v.top)O.gezen.push(o)
      o.x0=o.x;o.y0=o.y;o.z0=o.z;o.a0=o.a
    }
  }
  kur.avBas=s.tohum
  for(let i=0;i<6;i++)grupAdim(s,kur,i,true)
}
// Suda ve havada dönenler: yeri merkez alan basık, yavaş halka. Yarıçapı boş alana sığar.
function gezdir(O,o,i,ras){
  const v=o.av,d=avGiris[i]
  let bos=d*(v.tur===3?9:4.5)
  if(v.yer==='su'){
    for(const e of O.engel)bos=min(bos,hypot(e[0]-o.x,e[1]-o.z)-e[2]-v.r)
    for(const u of O.hepsi)if(u!==o&&u.av.yer==='su')bos=min(bos,(hypot(u.x-o.x,u.z-o.z)-u.av.r-v.r)*.5)
    while(bos>v.r*.15&&!suMu(o.x,o.z,bos+v.r))bos*=.7
  }
  if(bos<v.r*.15)return
  const r=min(bos,d*(v.tur===2?3.4:2.4)),yon=ras()<.5?-1:1
  v.gez={x:o.x,z:o.z,r,ez:.7+.3*ras(),w:yon*d*(v.tur===2?.42:.24)/max(r,d*.8),f:ras()*TAU}
}

function masa(O,kon,dolu,ras,kur,liste){
  dolu.push([-.104,.063,.05])
  const sema=floor(ras()*4),b=ras()*TAU,y=ras()<.5?-1:1
  const ek=kur.ek||[],dem=ek.filter(o=>o.ad==='dem')
  for(const o of ek)o.av||={i:0,r:o.ad==='dem'?.062:o.ad==='zar'?.02:.0165}
  const nokta=[]
  for(const o of kar([...dem,...O.B.flat()],ras)){
    let en=null
    for(let k=0;k<14;k++){const a=ras()*TAU,r=.12+.2*sqrt(ras()),x=r*cos(a),z=r*sin(a);let m=1;for(const e of [...dolu,...nokta])m=min(m,hypot(e[0]-x,e[1]-z)-e[2]);if(!en||m>en[2])en=[x,z,m]}
    kon(o,en[0],en[1],b);o.a=ras()*TAU
  }
  const cizgiler=sema===0?[cember(0,0,.325,b,y*.94),cember(-.05,.03,.15,b+2,y*.8)]
    :sema===1?[Array.from({length:70},(_,k)=>{const u=k/69,a=b+y*u*TAU*2.15,r=.07+.26*u;return [r*cos(a),r*sin(a)]})]
    :sema===2?Array.from({length:5},(_,k)=>{const a=b+k*TAU/5;return Array.from({length:12},(_,j)=>{const u=j/11,r=.1+.235*u,q=a+y*u*.75;return [r*cos(q),r*sin(q)]})})
    :[-.24,-.09,.09,.24].map((h,k)=>{const w=sqrt(.33**2-h*h),c=cos(b),n=sin(b);return Array.from({length:12},(_,j)=>{const u=(j/11*2-1)*w,v=h+.025*sin(j*1.1+k);return [u*c-v*n,u*n+v*c]})})
  // İlk lokmalar elinin altında: başladığın yerin önünde kısa bir yay.
  const yem=kar(O.A[1].slice(),ras),bas=yem.splice(0,3),a0=ras()*TAU
  bas.forEach((o,k)=>{const a=a0+(k-1)*.62;kon(o,-.104+.098*cos(a),.063+.098*sin(a),a)})
  const sekerler=ek.filter(o=>o.ad==='seker'),zarlar=ek.filter(o=>o.ad==='zar')
  diz(kon,[O.A[0],yem,O.A[2],O.A[3],O.A[4],sekerler,zarlar],cizgiler.map(p=>cizgi(p)),ras,5,.052)
  for(const o of ek){o.y=.76;o.x0=o.x;o.y0=o.y;o.z0=o.z;o.a0=o.a}
}

function bahce(O,kon,dolu,ras){
  const sema=floor(ras()*4),y=ras()<.5?-1:1,H=[.62,-1.72,-4.12,-6.55]
  dolu.push([0,0,.3])
  let yollar,ust=[]
  if(sema===0){ // yılan: bütün bahçeyi dolaşan tek uzun yol
    yollar=[cizgi([[y*1.6,2.4],[-y*2.4,2.3],[-y*2.6,H[0]],[y*4,H[0]],[y*2.75,H[1]],[-y*4,H[1]],[-y*2.7,H[2]],[y*4,H[2]],[y*2.7,H[3]],[-y*4,H[3]]],.16,9)]
  }else if(sema===1){ // omurga ve iki yana açılan kollar
    yollar=[cizgi([[0,2.6],[.05,.8],[-.1,-1.2],[.5,-2.9],[0,-4.4],[.5,-5.4],[0,-6.8]],.2,3)]
    H.forEach((h,k)=>{const q=(k%2?1:-1)*y;yollar.push(cizgi([[q*.8,h],[q*4.2,h]],.12,1.5))})
    yollar.push(cizgi(cember(-y*1.7,1.75,.62,0,.9)))
  }else if(sema===2){ // masaların çevresinde halkalar
    const m=kar([[-1.6,-.46],[1.89,-.54],[-1.85,-2.85],[1.75,-3.08],[-1.78,-5.29],[1.9,-5.28],[-3.7,-3.01],[3.6,-3.04]],ras).slice(0,4)
    yollar=[...m,[0,0]].map(([x,z])=>cizgi(cember(x,z,1.08,ras()*TAU,y*.9)))
    yollar.push(cizgi(cember(y*1.8,1.75,.8,ras()*TAU,.9)))
  }else{ // çapraz yaylar
    yollar=[cizgi(cember(-4.2*y,2.9,3.1,y>0?-PI/2:PI,y>0?.25:.25)),cizgi(cember(4.2*y,-1.7,4.2,y>0?PI:-PI/2,.25*(y>0?-1:1)*-1)),cizgi([[-4*y,-4.1],[-2.7*y,-4.2],[0,-4.6],[2.7*y,-6.5],[4*y,-6.6]],.2,2),cizgi([[4*y,.6],[2.8*y,.8],[1.9*y,2.1],[-.5*y,2.4]],.1,2)]
  }
  const uc=kar([[0,1.75],[-2.65,-1.7],[2.75,-1.75],[-2.7,-4.15],[2.7,-4.2],[0,-4.2],[-2.75,-6.6],[2.8,-6.6],[1.9,1.9],[-1.8,1.9]],ras)
  O.C.flat().forEach((o,k)=>{kon(o,...uc[k%uc.length],0);o.a=(ras()-.5)*1.6})
  // İki lokma hemen ayağının dibinde.
  const yakin=kar(O.A[0].slice(),ras),a0=ras()*TAU,ilk=yakin.splice(0,4)
  ilk.forEach((o,k)=>{const a=a0+k*.32;kon(o,1.02*cos(a),1.02*sin(a),a)})
  // Güvercinler meydanda küme halinde yemlenir.
  const [gx,gz]=[[0,1.9],[1.9*y,1.75],[0,-1.25],[2.7*y,-4.15]][floor(ras()*4)],[hx,hz]=[[-2.7*y,-1.7],[0,-3.9],[-1.9*y,-6.6]][floor(ras()*3)]
  kar(O.A[2].slice(),ras).forEach((o,k)=>{const f=k<5,q=k%5,r=.24+.17*q;kon(o,(f?gx:hx)+r*cos(q*2.4),(f?gz:hz)+r*sin(q*2.4),0);o.a=ras()*TAU})
  const bos=diz(kon,[yakin,O.A[1],O.A[3],O.A[4],O.A[5]],yollar,ras,5,.42)
  kar(O.B.flat(),ras).forEach((o,k)=>{const p=k<bos.length?bos[k]:uc[(k+3)%uc.length];kon(o,p[0],p[1],p[2]||0);o.a=(ras()-.5)*2.4})
}

// Caddedeki halka: sağdan gidiş, iki uçta dönüş. u metre -> [x,z]
const halkaBoy=h=>2*(h.z1-h.z0-2*h.r)+TAU*h.r
function halkada(h,u){
  const D=h.z1-h.z0-2*h.r,Y=PI*h.r,L=2*(D+Y)
  u=((u%L)+L)%L
  if(u<D)return [h.x+h.r,h.z1-h.r-u]
  u-=D
  if(u<Y)return [h.x+h.r*cos(u/h.r),h.z0+h.r-h.r*sin(u/h.r)]
  u-=Y
  if(u<D)return [h.x-h.r,h.z0+h.r+u]
  u-=D
  return [h.x-h.r*cos(u/h.r),h.z1-h.r+h.r*sin(u/h.r)]
}
function sokak(O,kon,dolu,ras,kur,liste){
  const sema=floor(ras()*4),y=ras()<.5?-1:1
  // Araçlar tramvayın gerisinde döner; bisikletler bir şeritte kendi halkasında.
  const buyuk={x:0,r:2.3,z0:-108,z1:-47.6},kucuk={x:2.28*y,r:.62,z0:sema===1?-30:-42,z1:sema===2?-22:-12}
  const arac=kar([...O.B[0],...O.B[1],...O.C[0]],ras),L=halkaBoy(buyuk),n=arac.length
  const v=3.1+1.7*ras(),konvoy=sema%2?3+floor(ras()*2):1,faz=ras()*L
  const bosluk=konvoy>1?7.1:L/n,kum=L/Math.ceil(n/konvoy)
  arac.forEach((o,k)=>{o.av.gez={halka:buyuk,u:faz-(floor(k/konvoy)*kum+(k%konvoy)*bosluk),v,L:o.boy*.62};yolda(o,0)})
  const lk=halkaBoy(kucuk),bv=2.2+ras()
  kar(O.A[3].slice(),ras).forEach((o,k)=>{o.av.gez={halka:kucuk,u:(sema%2?k*2.3:k*lk/5)+faz,v:bv,L:1};yolda(o,0)})
  for(let z=kucuk.z0;z<=kucuk.z1;z+=.9)dolu.push([kucuk.x,z,1.02,'ring'])
  for(let z=-107;z<-46;z+=1.6)for(const q of [-1,1])dolu.push([q*2.3,z,1.02,'ring'])
  // Karşı şeritte iki otobüs durakta bekler, dükkanlar ve dizi eşyalar aralarında.
  const x=-2.4*y,ot=kar([-17,-24,-33,-40],ras).slice(0,2);if(abs(ot[0]-ot[1])<10)ot[1]=ot[0]<-28?-17:-40
  O.C[1].forEach((o,k)=>{o.x=x;o.z=ot[k];o.a=y>0?0:PI;for(let z=-4;z<=4;z+=1)dolu.push([x,ot[k]+z,1.05,'ring'])})
  // Tramvay yoluyla kesişmeyen tezgahlar her tur başka köşede.
  const tez=liste.filter(o=>o.ad==='tezgah')
  const orta=sema===0?[cizgi([[-.35,-79],[.35,-99]])]:sema===1?[cizgi([[0,-78.5],[0,-103]],.4,3)]:[cizgi([[-.3,-78.5],[.3,-88]],.2,2),cizgi([[0,-92],[0,-103]],.2,1)]
  const kapi=sema===2?cember(0,-9.4,2.5,PI*.98,.52):[[-2.9,-8.6],[2.9,-8.9]]
  const yan=[cizgi([[x-.45*y,-8.6],[x-.1*y,-45.5]],.55,sema===3?4:2)]
  if(sema===1)yan.push(cizgi([[kucuk.x,-31.5],[kucuk.x,-45]],.4,1))
  if(sema===2)yan.push(cizgi([[kucuk.x,-9],[kucuk.x,-20.5]],.4,1))
  kar([...O.B[3],...O.B[2],...tez],ras).forEach((o,k)=>{
    o.av||={i:2,r:.75}
    const q=[[x,-11.5],[x,-28.5],[x,-45],[kucuk.x,kucuk.z1+2.2],[x,-20.5],[kucuk.x,kucuk.z0-2.2],[x,-36.5],[kucuk.x,-8.9]][k]
    kon(o,q[0],q[1],0);o.a=o.x>0?-PI/2:PI/2
  })
  const kuka=kar(O.A[0].slice(),ras),on=kuka.splice(0,sema===1?0:3)
  diz(kon,[kuka],orta,ras,9,sema===3?1.15:2.1)
  diz(kon,[on,O.A[1],O.A[2],O.A[4],O.A[5]].filter(l=>l.length),[...yan,cizgi(kapi)],ras,4,1.05)
  for(const o of tez){o.x0=o.x;o.z0=o.z;o.a0=o.a}
}
function yolda(o,t){
  const g=o.av.gez,u=g.u+g.v*t
  const a=halkada(g.halka,u+g.L*.5),b=halkada(g.halka,u-g.L*.5)
  o.x=(a[0]+b[0])/2;o.z=(a[1]+b[1])/2;o.a=atan2(a[0]-b[0],a[1]-b[1])
}

// Kıyı ve ötesi: su yolları. Büyükler uzak uçlarda, orta boylar dizilerin arasında.
function suYollari(i,sema,ras,[x0,x1,z0,z1]){
  const y=ras()<.5?-1:1,W=x1-x0,D=z1-z0,X=u=>x0+W*(y>0?u:1-u),Z=u=>z1-D*u
  if(sema===0)return [cizgi([[X(.05),Z(.08)],[X(.9),Z(.16)],[X(.95),Z(.4)],[X(.12),Z(.46)],[X(.06),Z(.7)],[X(.92),Z(.8)]],D*.03,6)]
  if(sema===1)return [[.25,.25],[.72,.28],[.5,.62],[.15,.74],[.86,.74]].map(([a,b])=>cizgi(cember(X(a),Z(b),min(W,D)*.13,ras()*TAU,.92)))
  if(sema===2)return [.16,.4,.66].map((r,k)=>cizgi(Array.from({length:22},(_,j)=>{const a=PI*(.04+.92*j/21);return [X(.5+(r*.72)*cos(a)),Z(.05+r*1.25*sin(a))]}),D*.015,4))
  return [.14,.38,.62,.86].map((u,k)=>cizgi([[X(u),Z(.06)],[X(u+(k%2?.09:-.07)),Z(.92)]],W*.035,2+k%2))
}
function deniz_(i,O,kon,ras,A,kara,en,ara){
  const sema=floor(ras()*4),b=baslar[i],y=suYollari(i,sema,ras,b)
  const uc=kar([[.12,.55],[.88,.5],[.5,.35],[.3,.9],[.75,.88],[.5,.7],[.1,.2],[.9,.18]],ras).map(([u,v])=>[b[0]+(b[1]-b[0])*u,b[3]-(b[3]-b[2])*v])
  O.C.flat().forEach((o,k)=>{kon(o,...uc[k%8],0);o.a=ras()*TAU})
  const bos=diz(kon,A,y,ras,en,ara)
  kar(O.B.flat().filter(o=>!kara.includes(o)),ras).forEach((o,k)=>{const p=k<bos.length?bos[k]:uc[(k+2)%8];kon(o,p[0],p[1],p[2]||0);o.a=ras()*TAU})
}
function kiyi(O,kon,dolu,ras){
  const kara=[...O.A[3],...O.A[4],...O.B[2]]
  // Rıhtım boyunca yük: kamyonlar ve sandıklar sıralı, vinçler aralarında.
  // Cadde araçlarındır, yük yalnız sahil boyunda durur.
  for(let z=-106;z<-44;z+=5)dolu.push([0,z,4.2,'ring'])
  const y=ras()<.5?-1:1
  for(const [k,o] of O.B[2].entries()){kon(o,(k?-1:1)*y*(24+90*ras()),-113,0);o.a=PI}
  diz(kon,[O.A[3],O.A[4]],[cizgi([[-6*y,-113.6],[-138*y,-113.6]]),cizgi([[8*y,-113.6],[138*y,-113.6]])],ras,5,7.6)
  // İlk sandallar iskelenin tam önünde.
  const s=kar(O.A[0].slice(),ras),a=ras()*.6-.3
  s.splice(0,5).forEach((o,k)=>kon(o,-3+(k-2)*6.4,-131-1.5*(k-2)**2*.6,a))
  deniz_(3,O,kon,ras,[s,O.A[1],O.A[2]],kara,5,8.5)
}
function halic(O,kon,dolu,ras){deniz_(4,O,kon,ras,[O.A[0],O.A[1],O.A[2],O.A[3]],[],5,46)}
function bogaz(O,kon,dolu,ras){deniz_(5,O,kon,ras,[O.A[0],O.A[1],O.A[2],O.A[3]],[],5,215)}

// ---- Hareket ----
const dalga=(x,z,t)=>.153*sin(.134*(.317*x+.948*z)+1.147*t)+.096*sin(.248*(.846*z-.534*x)+1.56*t)
const ucus=[0,1.05,.8],yol=[0,2.1,2.7]
// Son sıçrayışın kapalı hali: t anındaki yer.
function hopta(o,t){
  const v=o.av,h=v.hop.at(-1)
  if(!h){o.x=o.x0;o.z=o.z0;o.y=o.y0;o.a=o.a0;return 0}
  const sure=v.top?1.6:ucus[v.kacar],u=max(0,min(1,(t-h.t-(v.top?0:.12))/sure))
  const e=v.top?1-(1-u)**3:u*u*(3-2*u)
  o.x=h.x+h.dx*e;o.z=h.z+h.dz*e
  o.y=o.y0+(v.kacar===1?.75*4*u*(1-u):v.kacar===2?.09*abs(sin(u*PI*4)):.05*abs(sin(u*PI*3))*(1-u))
  o.a=v.top?o.a0:atan2(h.dx,h.dz)
  return u>0&&u<1?1:0
}
function kacir(s,kur,O,o){
  const v=o.av,h=v.hop.at(-1),en=v.top?6:v.kacar===1?3:4
  if(v.hop.length>=en||(h&&s.t-h.t<(v.top?.9:v.kacar===1?2.1:1.7)))return
  let bx=s.x,bz=s.z,c=s.cap,l=hypot(o.x-bx,o.z-bz)
  if(s.esVar){const q=hypot(o.x-s.esX,o.z-s.esZ);if(q-s.esCap<l-c){bx=s.esX;bz=s.esZ;c=s.esCap;l=q}}
  if(c<.2||l>(v.top?.62*c+.16:.52+.95*c))return
  // Kaçacağı yön: önce tam ters, kapalıysa yanlara.
  const a=atan2(o.z-bz,o.x-bx),m=v.top?.9:yol[v.kacar],[x0,x1,z0,z1]=oda[1],k=o.id%2?1:-1
  let en1=-1,X=0,Z=0
  for(const q of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2]){
    const x=o.x+m*cos(a+q*k),z=o.z+m*sin(a+q*k)
    if(x<x0||x>x1||z<z0||z>z1)continue
    let bos=.4
    for(const e of O.engel)bos=min(bos,hypot(e[0]-x,e[1]-z)-e[2]-v.r)
    const p=bos-abs(q)*.1
    if(bos>0&&p>en1){en1=p;X=x;Z=z;if(bos>.12)break}
  }
  if(en1<0)return
  v.hop.push({t:s.t,x:o.x,z:o.z,dx:X-o.x,dz:Z-o.z})
}
function grupAdim(s,kur,i,ileri){
  const O=kur.av[i],g=O.gezen
  if(i===2){for(const l of [O.A[3],O.B[0],O.B[1],O.C[0]])for(const o of l)yolda(o,min(s.t,o.bas))}
  for(let k=0;k<g.length;k++){
    const o=g[k],v=o.av,t=min(s.t,o.bas)
    if(v.gez?.halka)continue
    if(v.gez){
      const q=v.gez,a=q.f+q.w*t,c=cos(q.f),n=sin(q.f)*q.ez
      o.x=q.x+q.r*(cos(a)-c);o.z=q.z+q.r*(q.ez*sin(a)-n)
      o.a=atan2(-sin(a)*q.w,q.ez*cos(a)*q.w)
    }
    if(v.yer==='hava')o.y=o.y0+avGiris[i]*.09*sin(t*.55+v.faz)
    else if(v.sal)o.y=o.y0+v.sal*dalga(o.x,o.z,t)
    else if(v.kacar||v.top){
      while(v.hop.length&&v.hop.at(-1).t>s.t+1e-9)v.hop.pop()
      if(ileri&&o.bas===Infinity&&s.basladi&&!s.sarma){hopta(o,t);kacir(s,kur,O,o)}
      const u=hopta(o,t)
      if(v.kacar===1)o.ad=u?'avGuvercinUc'+(floor(t*13+v.faz)&1):v.ad
    }
  }
}
// Her adımda, dünyanın öteki hareketlerinden sonra. Geri sararken ses verilmez.
export function avAdim(s,kur,ses){
  const i=s.olcek
  if(!kur.av)return
  if(i<=1)grupAdim(s,kur,1,!!ses)
  for(let k=max(2,i-1);k<=min(5,i+1);k++)grupAdim(s,kur,k,!!ses)
  if(ses&&i===1)for(const o of kur.av[1].A[2]){const h=o.av.hop.at(-1);if(h&&h.t===s.t&&o.bas===Infinity){ses.olay('marti',.18,max(-1,min(1,(o.x-s.x)/2)));break}}
}
