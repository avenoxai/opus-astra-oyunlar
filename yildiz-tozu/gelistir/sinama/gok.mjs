// node --test gelistir/sinama/gok.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Taneler} from '../gok/taneler.js'

// Düğmelerin kullandığı sahne dokuları bu geometri sınaması için gerekmiyor.
const kanca=registerHooks({load(url,baglam,devam){
  if(/\/varlik\/.*\.(webp|json)$/.test(url))return {format:'module',source:'export default null',shortCircuit:true}
  return devam(url,baglam)
}})
const {Defter}=await import('../gok/defter.js')
kanca.deregister()

function defter(W){
  const d=Object.create(Defter.prototype)
  d.toz=new Taneler({compileAsync:async()=>{},getDrawingBufferSize:v=>v.set(1920,1080),setRenderTarget(){},render(){}})
  d.yollar=[]
  d.ac(W,0)
  return d
}
const yakin=(a,b,pay=1e-8)=>assert.ok(Math.abs(a-b)<pay,a+' ≠ '+b)
const an=iz=>iz.n.map(p=>[p.x,p.y,p.s])
function ayni(iz,ilk){
  assert.equal(iz.n.length,ilk.length)
  iz.n.forEach(({x,y,s},i)=>{
    yakin(x,ilk[i][0]);yakin(y,ilk[i][1]);yakin(s,ilk[i][2])
  })
}
function uyum(d){
  const {n,say,bas,v}=d.toz
  for(const iz of d.yollar)for(const p of iz.n){
    assert.ok(p.x>=-1e-8&&p.x<=1+1e-8&&p.y>=-1e-8&&p.y<=1+1e-8)
    for(let i=Math.max(n-say,p.i);i<p.j;i++){
      const j=i%bas.count
      yakin(bas.getX(j),p.x,1e-6);yakin(bas.getY(j),p.y,1e-6)
      assert.equal(v.getW(j)>=0,!!p.sil)
    }
  }
}
function daire(d){
  const r=Math.min(164,d.W*.285)
  for(let i=0;i<=120;i++){
    const a=i*Math.PI/60,x=.44+Math.cos(a)*r/d.W,y=.526+Math.sin(a)*r/1000
    if(!i)d.basla(x,y,.5,1)
    else d.uzat(x,y,.5,1+i*.01)
  }
  d.birak()
  return d.yollar.at(-1)
}
function alan(d){
  const n=d.yollar.flatMap(iz=>iz.n.filter(p=>!p.sil))
  const x=n.map(p=>p.x),y=n.map(p=>p.y)
  return {w:Math.max(...x)-Math.min(...x),h:Math.max(...y)-Math.min(...y)}
}
for(const [W,V] of [[462,2160],[2160,462],[750,1333],[1333,750],[1079,1080],[1778,400]]){
  test('Dört dönüşte ölçü, yavru yolu ve imza '+W+' / '+V,()=>{
    const d=defter(W),iz=daire(d),ilk=an(iz)
    const t=d.toz
    t.degis=false
    d.boyut(W)
    assert.equal(t.degis,false)
    for(const w of [V,W,V,W]){
      d.boyut(w);uyum(d)
      assert.ok(t.degis)
      const a=alan(d)
      yakin(a.w*w,a.h*1000)
      const sol=d.konum(.5),sag=d.konum(1)
      yakin(sag.x-sol.x,a.w)
      d.kapat()
      yakin(d.eser.w*w,d.eser.h*1000)
      d.imza(5,w,{x:.5,y:.5},null,0)
      const c=t.u.cerceve.value
      yakin((d.eser.x-.5)*c.z+c.x,0)
      yakin((d.eser.y-.5)*c.z+c.y,w<1080?-.059:-.034)
      d.ac(w,6)
    }
    ayni(iz,ilk)
  })
}
test('Silgi kenarı, kalan yol, kapalı imza ve geri alma',()=>{
  const d=defter(1778)
  d.basla(.1,.36,.5,1);d.uzat(.9,.36,.5,2);d.birak()
  d.kapat();d.boyut(462)
  const iz=d.yollar[0],y=iz.n[0].y
  yakin(d.eser.y,y)
  d.ac(462,3);d.aracDegistir()
  d.basla(.65,y,.5,4);d.birak()
  assert.ok(iz.n.some(p=>p.sil))
  assert.ok(d.konum(1).x<.65)
  const v=d.toz.v.array.slice()
  d.boyut(1778);uyum(d)
  assert.deepEqual(d.toz.v.array,v)
  yakin(d.konum(.5).y,.36)
  assert.equal(d.geri(),iz)
  d.kapat();assert.equal(d.eser,null)
})
test('Yeni yönde kenara uzatılan çizgi ve ilk çizgi birlikte sığar',()=>{
  const d=defter(462),iz=daire(d)
  d.boyut(2160)
  const p=iz.n[0]
  d.basla(p.x,p.y,.5,3);d.uzat(.961,.62,.5,4);d.birak()
  const ilk=d.yollar.map(an)
  for(const w of [750,462,1333,2160]){
    d.boyut(w);uyum(d)
    const q=d.yollar[1].n[0]
    yakin(q.x,p.x);yakin(q.y,p.y)
  }
  d.yollar.forEach((z,i)=>ayni(z,ilk[i]))
  d.sifirla()
  assert.equal(d.toz.say,0)
  assert.equal(d.takip,null)
  assert.equal(d.eser,null)
  assert.equal(d.alan,null)
})
test('Vuruş sürerken son nokta da taşınır',()=>{
  const d=defter(1778)
  d.basla(.12,.31,.5,1);d.uzat(.41,.37,.5,1.1)
  d.boyut(462)
  const son=d.aktif.n.at(-1)
  yakin(son.x,d.son.x);yakin(son.y,d.son.y)
  d.uzat(.86,.72,.5,1.4);d.birak();uyum(d)
})
test('Yavru dönüşte kesintisiz izde aynı noktadan devam eder',()=>{
  const d=defter(2160)
  daire(d)
  d.t+=1.2
  const evre=()=>{
    const y=d.takip,sure=Math.min(12,Math.max(1.62,(y.b-y.a)/(266*d.s)))
    return (d.t-y.t)/sure
  }
  const ilk=evre()
  for(const w of [462,1778,750,2160]){
    d.boyut(w)
    yakin(evre(),ilk)
    assert.ok(d.x>=0&&d.x<=1&&d.y>=0&&d.y<=1)
  }
})
test('Dolu bellekte görünmeyen noktalar imzaya ve takibe girmez',()=>{
  const d=defter(750)
  d.basla(.065,.201,.5,1);d.uzat(.931,.201,.5,1.75);d.birak()
  d.basla(.54,.609,.5,2)
  let j=0
  while(d.toz.n<d.toz.bas.count+1300){
    j++
    d.uzat(.717-.176*Math.cos(Math.PI*j/10),.60+.1*Math.sin(.56*j),.5,2+.026*j)
  }
  d.birak();d.boyut(1333);uyum(d)
  d.geri();d.boyut(750);d.kapat()
  const iz=d.yollar[0]
  assert.ok(iz.n[0].j>d.toz.n-d.toz.say)
  yakin(d.konum(0).x,iz.n[0].x)
  yakin(d.eser.x,(iz.n[0].x+iz.n.at(-1).x)/2)
})
