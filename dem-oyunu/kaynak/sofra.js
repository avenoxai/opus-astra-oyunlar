import {saatKur} from './saat.js'
import {keten} from './keten.js'
import * as T from 'three'
import {grup,ekle,PI,TAU,mal,kutu,sil,top,halka,tohumlu,kaydir,yumusak} from './bicim.js'
import {cayTakimi} from './cay.js'
import {bahceTakimi} from './bahce.js'

function simit(){
  const g=grup(),ras=tohumlu(583)
  const hamur=[mal(0x983f0f,.51,0,'hamur',.049),mal(0xb7511a,.47,0,'hamur',.047)]
  const susam=[0xfad898,0xe6ac62,0xfde4b2,0xffc571].map(c=>mal(c,.74,0,'',.059))
  const kopan=susam.map(m=>{const s=m.clone();s.userData.iz=56;return s})
  const serbest=susam.map(m=>{const s=m.clone();s.userData.iz=57;return s})
  const cos=Math.cos,sin=Math.sin
  const orgu=[], n=480
  for(let k=0;k<2;k++){
    const c=[]
    for(let i=0;i<120;i++){
      const a=TAU*i/120,b=k*PI+a*12
      const r=.074+.0055*cos(b)+.0015*sin(5*a)
      c.push(new T.Vector3(r*cos(a),.018+.0052*sin(b),r*sin(a)))
    }
    const egri=new T.CatmullRomCurve3(c,true)
    const geo=new T.TubeGeometry(egri,168,.013,16,true)
    orgu.push(egri.getPoints(n))
    ekle(g,geo,hamur[k])
  }
  // İki sarmalın da kesiti eğik. Her taneyi, göbekten çıkan
  // ışının iki hamur şeridinden de çıktığı son noktaya yerleştir.
  const seed=new T.OctahedronGeometry(1).scale(.00119,.00074,.00209)
  // Bütün köşeleri aynı tane merkezine bağlı tut.
  seed.setAttribute('kirik',new T.Float32BufferAttribute(new Float32Array(seed.attributes.position.count*3),3))
  for(let i=0;i<2210;i++){
    const a=ras()*TAU,m=ras()*3.51-.23
    const c=cos(a),se=sin(a),yuk=sin(m),yan=cos(m)
    const ilk=.074+.0015*sin(5*a),ilkX=ilk*c,ilkZ=ilk*se
    const k=Math.round(a*n/TAU)
    let dis=0
    for(let j=k-15;j<=k+15;j++){
      const h=(j+n)%n
      for(let l=0;l<2;l++){
        const q=orgu[l][h],x=q.x-ilkX,y=q.y-.018,z=q.z-ilkZ
        const e=(x*c+z*se)*yan+y*yuk
        const kes=.013**2-x*x-y*y-z*z+e*e
        if(kes>0)dis=Math.max(dis,e+Math.sqrt(kes))
      }
    }
    const delta=dis+.00024
    const r=ilk+delta*yan
    const y=.018+delta*sin(m)
    const s=ekle(g,seed,(i%9?susam:kopan)[i%4],r*cos(a),y,r*sin(a))
    s.rotation.set(0,-a,m-PI/2,'YZX')
    s.rotateY(ras()*PI)
    s.scale.setScalar(.788+ras()*.437)
  }
  for(let i=0;i<92;i++){
    const a=ras()*TAU, d=.094+ras()**2*.056
    const s=ekle(g,seed,serbest[i%4],d*cos(a),.00057,d*sin(a))
    s.rotation.y=TAU*ras();s.scale.setScalar(.51+ras()*.5)
  }
  return g
}
function kucukCay(){
  const g=grup()
  sil(g,mal(0xf8f4e2,.23),0,.005,0,.06,.052,.011,20)
  halka(g,mal(0xc3221a,.24),0,.011,0,.052,.004,20,4)
  const dem=mal(0x842008,.14,0,'cay')
  sil(g,dem,0,.032,0,.02,.028,.04,14)
  sil(g,dem,0,.07,0,.028,.02,.036,14)
  sil(g,mal(0xc8cfc7,.12,.27),0,.093,0,.031,.027,.012,14)
  return g
}
function zar(){
  const g=grup()
  const ge=new T.BoxGeometry(.018,.018,.018,10,10,10)
  const nor=ge.attributes.normal,pos=ge.attributes.position
  const nokta=new T.Vector3(), ic=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    nokta.fromBufferAttribute(pos,i)
    ic.copy(nokta).clampScalar(-.00714,.00714)
    nokta.sub(ic).normalize()
    nor.setXYZ(i,nokta.x,nokta.y,nokta.z)
    nokta.multiplyScalar(.00186).add(ic)
    pos.setXYZ(i,nokta.x,nokta.y,nokta.z)
  }
  ekle(g,ge,mal(0xffefce,.25),0,.009,0)
  const n=mal(0x21181a,.28)
  for(let i=-1;i<=1;i++){
    for(let j of [-1,1])sil(g,n,i*.0053,.018,j*.004,.00158,.00155,.0005,10)
    sil(g,n,i*.0053,.009+i*.0053,.009,.00158,.00155,.0005,10,PI/2)
  }
  for(const t of [-1,1])sil(g,n,.009,.009+t*.0048,t*.0048,.00143,.00147,.00043,12,0,0,PI/2)
  sil(g,n,-.009,.009,0,.00167,.00171,.00042,12,0,0,PI/2)
  return g
}
export function sofra(motor,kur){
  const cay=cayTakimi(),b=bahceTakimi()
  const art={...cay,...b,simit:simit(),pecete:keten(),dem:kucukCay(),zar:zar()}
  const yer=grup();kutu(yer,mal(0xb7a78f,.72,0,'zemin'),0,-1.32,10,300,2.64,260)
  const ak=grup(),dem=mal(0x9d2706,.066,0,'cay')
  dem.userData.iz=64
  ekle(ak,new T.CylinderGeometry(1,1,1,13,116,true),dem)
  art.dokulen=ak
  art.zerre=grup()
  ekle(art.zerre,new T.CylinderGeometry(1,1,1,11,10,true),dem)
  art.yer=yer
  for(const [ad,g] of Object.entries(art))motor.ekle(ad,g)
  const {koy}=kur
  const h=.76
  koy('yer',0,0,0,0,0,0,'tas',{sabit:true})
  kur.masa=koy('masa',0,0,0,.9,.295,.91,'ahsap',{tur:'masa',cek:.26,sure:1.27,ana:true})
  koy('pecete',.163,h,-.002,.2,.16,.132,'kagit',{a:.26})
  kur.bardak=koy('bardak',.033,h+.0052,-.029,.086,.062,.113,'cam',{tur:'cay',sure:1.46,ana:true,parcalar:['cay']})
  kur.tabak=koy('tabak',.033,h,-.029,.124,.105,.125,'tas',{sure:.77})
  koy('kasik',.008,h,.069,.11,.088,.075,'celik',{a:-.43})
  koy('seker',-.048,h,.009,.014,.006,.028,'toz',{a:.49})
  koy('seker',-.042,h,.031,.014,.006,.028,'toz',{a:.23})
  koy('seker',.166,h+.002,.025,.014,.009,.029,'toz')
  koy('seker',.19,h+.002,.016,.014,.009,.029,'toz',{a:-.34})
  kur.simit=koy('simit',-.066,h,-.22,.18,.131,.235,'ahsap',{tur:'simit',sure:1.06})
  kur.solBardak=koy('bardak',-.334,h+.0052,-.137,.09,.09,.106,'cam',{tur:'cay',parcalar:['cay']})
  kur.solTabak=koy('tabak',-.334,h,-.137,.124,.10,.082,'tas')
  kur.sagBardak=koy('bardak',.266,h+.0052,-.218,.09,.09,.108,'cam',{tur:'cay',parcalar:['cay']})
  kur.sagTabak=koy('tabak',.266,h,-.218,.124,.10,.084,'tas')
  for(let k=0;k<2;k++)koy('zar',-.209+k*.031,h,.114+.025*Math.sin(k*4),.019,.01,.034,'tas',{a:k*.71})
  const ras=tohumlu(614)
  for(let k=0;k<16;k++){
    const i=k%4
    const x=[-3.67,-1.73,1.85,3.71][i]+ras()*.26-.13
    const z=1.69-Math.floor(k/4)*2.43+ras()*.36
    if(k===1||k===2)continue
    koy('masa',x,0,z,.9,.422,.45,'ahsap',{a:ras()*1.6,cek:.18,tur:'masa'})
    for(let j=0;j<3;j++){
      const a=j*2.094+i
      koy('sandalye',x+.71*Math.sin(a),0,z+.71*Math.cos(a),.62,.311,.26,'ahsap',{a:a+PI+ras()*.57,tur:'sandalye'})
      koy('dem',x+.267*Math.sin(a),h,z+.267*Math.cos(a),.122,.12,.099,'cam')
    }
    if(k%3===0||k===9)koy('semsiye',x,0,z,2.34,.92,1.21,'celik',{cek:.19,a:ras()*2.1})
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2+.15
    const s=koy('sandalye',.738*Math.sin(a),0,.738*Math.cos(a),.64,.302,.32,'ahsap',{a:a+PI+.14,tur:'sandalye'})
    if(i===2)kur.iskemle=s
  }
  for(let i=0;i<5;i++){
    const z=-1.49-i*1.95
    for(const s of [-1,1]){
      koy('saksi',s*(1.046+ras()*.44),0,z,.67,.407,.355,'tas',{a:ras()*PI})
      if(i%2===0)koy('lamba',s*5.5,0,z,2.25,.96,.72,'celik',{cek:.28})
    }
    if(i%2===0&&i<4)koy('bank',i%4===2?-.58:.54,0,z-.4,1.71,.67,.68,'ahsap',{a:.12,cek:.16})
    if(i===3)koy('semsiye',0,0,z,2.45,.91,1.17,'celik',{cek:.28})
  }
  for(let i=-7;i<=7;i++){
    if(i===0)continue
    koy('korkuluk',2*i,0,-7.5,2,.865,.73,'celik',{cek:.32})
  }
  saatKur(motor,kur)
}

// Baskı merkezi havalanırken deliğe doğru gider. Ayrıldıktan sonra o
// anki eğimle kırılır, geri dönüşte taban tabağın tam ortasına yerleşir.
export function sofraAdim(s,k,ses){
  if(!s.basladi||s.cap>.64)return
  if(k.saat.bas===Infinity&&s.cap<.27&&Math.round(s.t*60)%15===0){
    const tik=(Math.round(s.t*4)&1)
    ses.olay('tiktak',tik?.37:.57,.39)
  }
  const o=k.bardak
  if(s.t-o.bas>.34)return
  const dx=s.x-o.x,dz=s.z-o.z
  const l=Math.max(.0001,Math.hypot(dx,dz))
  const agir=l/(.632*s.cap+.43*Math.min(s.cap,o.boy))
  const cek=o.bas===Infinity?yumusak(1.817,1.256,agir):1
  const once=s.askida
  s.askida=kaydir(s.askida,cek,.143)
  if(o.bas===Infinity||s.t===o.bas){
    s.ux=kaydir(s.ux,dx/l*cek,.181)
    s.uz=kaydir(s.uz,dz/l*cek,.181)
  }
  if(once<=.041&&s.askida>.041)ses.olay('ince',.55,-dx*3.)
  if(once>.055&&s.askida<=.055)ses.olay('dem',.31,-dx*3.)
}
export function bardakKonumu(s,c){
  const h=s.askida
  const fis=.0015*Math.sin(33.*s.t)+.00057*Math.cos(57.*s.t)
  const e=h*(.019+fis)
  s.cx=c.x+.0084*s.ux
  s.cz=c.z+.0084*s.uz
  s.cy=c.y+Math.max(0.,e)
  s.cevX=s.uz*(.136+9.*fis)
  s.cevZ=-s.ux*(.136+9.*fis)
}
