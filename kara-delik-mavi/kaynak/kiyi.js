import * as T from 'three'
import {grup,mal,ekle,kirp,yumusak,kaydir,tohumlu} from './bicim.js'
import {yukseklik,deniz} from './harita.js'

const yar=56
function arazi(ic){
  // Her halkanın dışındaki tek numaralı köşeler üst seviyenin örneklerine kapanır.
  const g=grup(),ge=new T.BufferGeometry()
  const p=[],idx=[]
  for(let j=-yar;j<=yar;j++)for(let i=-yar;i<=yar;i++){
    let x=i,z=j
    if(Math.abs(i)===yar&&(z&1))z--
    if(Math.abs(j)===yar&&(x&1))x--
    p.push(x/yar,0,z/yar)
    if(i===yar||j===yar)continue
    if(!ic&&Math.abs(i+.5)<yar/2&&Math.abs(j+.5)<yar/2)continue
    const h=yar*2+1,u=i+yar+(j+yar)*h
    idx.push(u,u+h,u+1,u+1,u+h,u+h+1)
  }
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>Number(i%3===1)),3))
  ge.setIndex(idx)
  ekle(g,ge,mal(0x958474,.87,0,'arazi'))
  return g
}

export function kiyiKur(motor,kur){
  motor.ekle('sahil',sahil())
  motor.ekle('arazi',arazi(true))
  motor.ekle('araziHalka',arazi(false))
}

export function kiyiCiz(s,koy){
  const d=s.cap
  if(d<3.6)return
  if(d>6&&d<2480)koy('sahil',0,0,0)
  const adim=d<38?4:d<140?8:d<532?16:d<1930?32:64
  const k=adim*8
  const x=Math.round(s.x/k)*k,z=Math.round(s.z/k)*k
  // Galata hizasında ikinci kıyının arkasındaki yükseltileri de gör.
  const erim=d*(66+53*yumusak(9,47,d)*(1-yumusak(141,375,d)))
  let boy=yar*adim
  koy('arazi',x,0,z,0,boy,1,boy)
  while(boy<erim){
    boy*=2
    koy('araziHalka',x,0,z,0,boy,1,boy)
  }
}

function sahil(){
  const r=tohumlu(1907),beton=mal(0x88796b,.78,0,'iskeleTas')
  const lamba=mal(0xffce83,.3,.13,'kiyiIsik',3.85)
  const g=grup(),bet={p:[],u:[]},isik={p:[],u:[]}
  const esik=deniz+.23,bol=20,minX=-1890,maxX=8180,minZ=-6910,maxZ=2070
  const say=1+Math.ceil((maxX-minX)/bol)
  let gecen=new Float32Array(say),siradaki=new Float32Array(say)
  const ser=(d,a,b,c,e,u=1,v=1)=>{
    d.p.push(...a,...b,...c,...a,...c,...e)
    d.u.push(0,0,0,v,u,v,0,0,u,v,u,0)
  }
  function isaret(x,y,z,r){
    const h=r*1.87
    ser(isik,[x-r,y,z],[x-r,y+h,z],[x+r,y+h,z],[x+r,y,z])
    ser(isik,[x,y,z-r],[x,y+h,z-r],[x,y+h,z+r],[x,y,z+r])
  }
  function kisim(a,b){
    const mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5
    if(Math.abs(mx)<154&&mz>-177&&mz<125)return
    if(Math.abs(mx-2423)<72&&Math.abs(mz+253)<72)return
    const dx=b[0]-a[0],dz=b[1]-a[1],mes=Math.hypot(dx,dz)
    if(mes<.65)return
    const yon=yukseklik(mx+dz*3/mes,mz-dx*3/mes)>esik?1:-1
    const nx=dz*yon/mes,nz=-dx*yon/mes
    const karada=yukseklik(mx+nx*9,mz+nz*9)
    if(karada< -1.28||karada>7.4)return
    const gen=6.7+2.3*r()
    const yuk=kirp(karada+.38,0,4.2)
    const dip=yukseklik(mx+nx*gen*2.1,mz+nz*gen*2.1)
    const u=(p,o,h)=>[p[0]+o*nx,h,p[1]+o*nz]
    ser(bet,u(a,-1.6,-4.7),u(a,-1.6,.06),u(b,-1.6,.06),u(b,-1.6,-4.7),mes/15,.51)
    ser(bet,u(a,-1.6,.06),u(a,gen,yuk),u(b,gen,yuk),u(b,-1.6,.06),mes/15)
    if(dip>.12)ser(bet,u(a,gen,yuk),u(a,gen*2.1,dip+.14),u(b,gen*2.1,dip+.14),u(b,gen,yuk),mes/15)
    if(mes>6&&r()>.07){
      const boy=.55+r()*.67
      isaret(mx+nx*.6,.65,mz+nz*.6,boy)
      if(mes>16&&r()>.54)isaret(a[0]+nx*gen,yuk+.56,a[1]+nz*gen,.56)
    }
  }
  for(let j=0;minZ+bol*j<=maxZ;j++){
    const z=minZ+j*bol
    for(let i=0;i<say;i++)siradaki[i]=yukseklik(minX+i*bol,z)
    if(j)for(let i=1;i<say;i++){
      const a=gecen[i-1],b=gecen[i],c=siradaki[i],d=siradaki[i-1]
      if(Math.min(a,b,c,d)>=esik||Math.max(a,b,c,d)<esik)continue
      const x=minX+i*bol,ken=[]
      if((a>=esik)!==(b>=esik))ken.push([x-bol+bol*(esik-a)/(b-a),z-bol])
      if((b>=esik)!==(c>=esik))ken.push([x,z-bol+bol*(esik-b)/(c-b)])
      if((c>=esik)!==(d>=esik))ken.push([x-bol+bol*(esik-d)/(c-d),z])
      if((d>=esik)!==(a>=esik))ken.push([x-bol,z-bol+bol*(esik-a)/(d-a)])
      if(ken.length===2)kisim(ken[0],ken[1])
    }
    const y=gecen;gecen=siradaki;siradaki=y
  }
  for(const [k,m] of [[bet,beton],[isik,lamba]]){
    const ge=new T.BufferGeometry()
    ge.setAttribute('position',new T.Float32BufferAttribute(k.p,3))
    ge.setAttribute('uv',new T.Float32BufferAttribute(k.u,2))
    ge.computeVertexNormals()
    ekle(g,ge,m)
  }
  return g
}
