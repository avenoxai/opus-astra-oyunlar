import * as T from 'three'
import {grup,ekle,sil,cubuk,top,mal,kirp,yumusak,kaydir} from './bicim.js'

const {sin,cos,PI,hypot,atan2}=Math
const R=1.64,bag=-1.24*R,dugumY=.09,dugumZ=.695
// Sol sıradaki kurşun çatının sokağa yakın bacası.
const ax=-9.51,ay=16.69,az=-35.608
const ip=6.28,al=0xfa2e1b,gunes=0xffd853
const v=(x,y,z)=>new T.Vector3(x,y,z)

// Çıtaların arasındaki her dilim ayrı bir cep yapar. İnce kâğıdın
// kıvrımları ve kenar şeritleri iki yüze de işlenir.
function govde(){
  const g=grup(),p=[],c=[],f=[]
  const tahta=mal(0x573118,.67),pamuk=mal(0xf5cb78,.77,0,'',.26)
  const bol=8,renk=new T.Color()
  function nokta(i,u,t){
    const a=PI/2+PI*i/3,b=a+PI/3
    const x=kaydir(cos(a),cos(b),t)*u,y=kaydir(sin(a),sin(b),t)*u
    const cep=sin(PI*t)*sin(PI*u)
    return v(x,y,-.117*u*u+(.069+.008*sin(i*21))*cep).multiplyScalar(R)
  }
  for(let i=0;i<6;i++){
    const asli=i%2?gunes:al
    const sira=[[.16,0x11374c],[.205,0xffe495],[.814,asli],
      [.878,0xffedc4],[.951,al],[1,0x371b20]]
    let bas=0
    for(const [son,boya] of sira){
      renk.setHex(boya)
      const kat=Math.max(1,Math.round((son-bas)*bol))
      for(let j=0;j<=kat;j++){
        const u=kaydir(bas,son,j/kat)
        for(let k=0;k<=bol;k++){
          const t=k/bol,a=nokta(i,u,t),h=p.length/3
          // Sol üstten süzülen güneş tek kat kâğıdı arkadan aydınlatır.
          // Katlanmış kenarda ve orta düğümde ışık geçişi çok daha az.
          const isik=yumusak(-.24,.91,(a.y-.32*a.x)/R)*(son===1||son===.16?.13:1)
          const ton=.81+.24*sin(PI*t)+.061*sin(7.8*u+9.6*t+i)
          p.push(a.x,a.y,a.z)
          c.push(renk.r*ton*(1+1.58*isik),renk.g*ton*(1+1.31*isik),renk.b*ton*(1+.84*isik))
          if(j*k){
            f.push(h-bol-2,h-1,h)
            if(j>1||bas>0)f.push(h-bol-2,h,h-bol-1)
          }
        }
      }
      bas=son
    }
    let a=v(0,0,.017)
    for(let k=1;k<=3;k++){
      const b=nokta(i,k/3,0)
      b.z+=.017
      cubuk(g,tahta,a,b,.012,4)
      a=b
    }
    top(g,pamuk,a.x,a.y,a.z,.034,.036,.025,5)
    if(i===2||i===4)cubuk(g,pamuk,a,v(0,bag,0),.012,4)
  }
  const ge=new T.BufferGeometry()
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('color',new T.Float32BufferAttribute(c,3))
  ge.setIndex(f)
  ekle(g,ge,mal(0xffffff,.68,0,'kagit',.61))
  for(const i of [0,2,4])cubuk(g,pamuk,nokta(i,.65,0),v(0,dugumY,dugumZ),.009,4)
  top(g,mal(0xf6a134,.49,0,'',.36),0,0,.035,.108,.108,.052,9)
  return g
}

function fiyonk(boya){
  const g=grup(),p=[],f=[]
  const sicim=mal(0xffbb4b,.81,0,'',.41)
  sil(g,sicim,0,0,0,.022,.022,1.025,5)
  for(const y of [-1,1]){
    for(let j=0;j<=4;j++){
      const l=j/4
      for(let k=0;k<=4;k++){
        const w=k/2-1,h=p.length/3
        p.push(y*l*(.267+.054*Math.abs(w)),w*(.032+.199*l)-.067*l*l,
          .048*sin(PI*l)*y+.051*cos(w*4.3)*l+.028*y*w)
        if(j*k)f.push(h-6,h-1,h,h-6,h,h-5)
      }
    }
  }
  const ge=new T.BufferGeometry()
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setIndex(f)
  ekle(g,ge,mal(boya,.62,0,'kagit',.83))
  top(g,sicim,0,0,.01,.055,.109,.053,5)
  return g
}

export function ucurtmaKur(motor,kur){
  motor.ekle('ucurtma',govde())
  motor.ekle('alYay',fiyonk(al))
  motor.ekle('sariYay',fiyonk(gunes))
  const g=grup()
  sil(g,mal(0xf8dba5,.74,0,'',.24),0,0,0,.013,.013,1.01,4)
  motor.ekle('ucIp',g)
}

// Uçuşun tüm serbestlikleri olağan zaman geçmişine katılıyor.
export const ilkUcurtma={
  ucX:-6,ucY:20,ucZ:-35,ucVx:0,ucVy:0,ucVz:0,ucKop:-2,ucTut:0,ucYalpa:.09
}

export function ucurtmaAdim(s,kur,ses){
  const t=s.t,d=s.cap
  if(d<1.6||d>=94||s.ucKop>=0&&t-s.ucKop>13)return
  const dx=s.x-s.ucX,dy=s.y-s.ucY,dz=s.z-s.ucZ
  const l=hypot(dx,dy,dz)||1
  const cek=yumusak(3.85,1.46,l/d)
  const akim=kirp(s.vx/d,-1,1),ileri=kirp(s.vz/d,-1,1)
  s.ucTut=kaydir(s.ucTut,cek,.114)
  if(s.ucKop<0){
    // İp gerginken denge düğümü bacanın çevresindeki küre üzerinde hareket eder.
    const a=.874+.073*sin(2.91*t-.4)+.043*cos(5.51*t)+(.23*dx/l+.057*akim)*cek
    const b=.226+.087*cos(2.33*t)+.036*sin(3.96*t)+(.21*dz/l+.032*ileri)*cek
    const x=ax+ip*cos(b)*sin(a),y=ay+ip*cos(b)*cos(a),z=az+ip*sin(b)
    if(s.ucKop===-2)s.ucKop=-1
    else{
      s.ucVx=60*(x-s.ucX);s.ucVy=60*(y-s.ucY);s.ucVz=60*(z-s.ucZ)
    }
    s.ucX=x;s.ucY=y;s.ucZ=z
    const gerilim=hypot(Math.max(0,s.x-ax,ax-s.x-6),s.z-az)/d
    if(gerilim<1.31&&d>5.4)s.ucKop=t
  }else{
    // Bağ çözülünce kâğıt önce içeri savrulur. Çatı üstünde rıhtıma
    // esen rüzgâr çekimle hızlanır, hafif gövdeyi alıp götürür.
    const u=t-s.ucKop
    const kaldir=yumusak(.062,.51,u)
    const q=cek*(1-.82*kaldir)
    const vx=-(5.9+3.1*cek)*kaldir+1.48*cos(3.91*t)+q*(10.2*dx/l+2.4*akim)
    const vy=8.38*kaldir+.91*sin(3.81*t)+q*4.9*dy/l
    const vz=.31-(10.8+6.8*cek)*kaldir+1.72*sin(2.68*t)+q*(6.73*dz/l+1.3*dx/l+1.7*ileri)
    s.ucVx=kaydir(s.ucVx,vx,.061)
    s.ucVy=kaydir(s.ucVy,vy,.079)
    s.ucVz=kaydir(s.ucVz,vz,.075)
    s.ucX+=s.ucVx/60;s.ucY+=s.ucVy/60;s.ucZ+=s.ucVz/60
  }
  const yat=kirp(-.078*s.ucVx,-.65,.81)+.14*sin(4.3*t)+.07*sin(9.36*t)
  s.ucYalpa=kaydir(s.ucYalpa,yat,.106)
}

export function ucurtmaCiz(s,kur,koy,toz){
  const t=s.t,d=s.cap,kop=s.ucKop<0?-1:t-s.ucKop
  if(d<1.6||d>=94||kop>=13)return
  const olcek=yumusak(1.6,3,d)*yumusak(94,55,d)*yumusak(13,9,kop)
  if(olcek<.003)return
  const serbest=yumusak(-.01,.51,kop)
  const bas=.19+.143*sin(2.94*t)+.138*sin(4.57*t+.7)-.081*s.ucTut
  const eg=-.324-.123*serbest+.085*sin(5.61*t)+.048*sin(10.32*t)-.023*kirp(s.ucVz,-2,2)
  const yalpa=s.ucYalpa+.146*serbest*cos(4.3*kop)+.039*sin(t*12.2)
  // Dönme ekseni denge düğümünden geçer. İp gövde yalpalarken de aynı boyda.
  const cs=cos(bas),sn=sin(bas),ce=cos(eg),se=sin(eg),cy=cos(yalpa),sy=sin(yalpa)
  const h=olcek*(dugumY*ce-dugumZ*se),v=olcek*(dugumY*se+dugumZ*ce)
  const X=s.ucX+h*sy*cs-v*sn,Y=s.ucY-h*cy,Z=s.ucZ-h*sy*sn-v*cs
  koy('ucurtma',X,Y,Z,bas,olcek,olcek,olcek,0,0,6,2*R,0,eg,yalpa,0)
  if(kop<.56){
    const u=yumusak(0,.56,kop),gevse=sin(PI*u)
    const dx=(ax-s.ucX)*(1-u),dy=(ay-s.ucY)*(1-u)-.92*gevse,dz=(az-s.ucZ)*(1-u)-.51*gevse
    const l=hypot(dx,dy,dz)
    if(l>.012)koy('ucIp',s.ucX+.5*dx,s.ucY+.5*dy,s.ucZ+.5*dz,atan2(dx,dz),olcek,l,olcek,
      0,0,6,1,0,atan2(hypot(dx,dz),dy),0,0)
  }
  let x=X+olcek*bag*(se*sn-ce*sy*cs)
  let y=Y+olcek*bag*ce*cy
  let z=Z+olcek*bag*(se*cs+ce*sy*sn)
  // Kuyrukta dalga gecikmeli ilerler. Her parçanın uzunluğunu
  // korurken bağ noktasından ucuna doğru tek geçişte çöz.
  const adim=.612*olcek
  for(let i=0;i<13;i++){
    const u=i/12,f=t-.049*i
    const akim=yumusak(.02,.76,kop-.039*i)
    const zorlama=s.ucTut*(.45+.55*u)
    const a=.573+.319*akim+.54*sin(f*5.92+u*1.27)+.247*sin(f*9.73)+.44*yalpa
    const b=.246+.23*sin(4.37*f-.53)+.136*cos(7.44*f)+.27*u
    let dx=sin(a),dy=-cos(a),dz=.64*akim-sin(b)
    const l=hypot(s.x-x,s.y-y,s.z-z)||1
    dx+=zorlama*(s.x-x)/l;dy+=zorlama*(s.y-y)/l;dz+=zorlama*(s.z-z)/l
    const oran=adim/hypot(dx,dy,dz)
    dx*=oran;dy*=oran;dz*=oran
    const don=.47*sin(f*7.26+2.14*u)+.196*cos(f*14.7)+.173*sin(i*8.33)
    const yat=cos(don)*dx-sin(don)*dz
    const der=sin(don)*dx+cos(don)*dz
    const genis=olcek*(.855+.44*u)
    koy(i%2?'sariYay':'alYay',x+dx*.5,y+dy*.5,z+dz*.5,don,genis,adim,olcek,
      0,0,6,.61,0,atan2(der,hypot(yat,dy)),atan2(-yat,dy),0)
    x+=dx;y+=dy;z+=dz
  }
}
