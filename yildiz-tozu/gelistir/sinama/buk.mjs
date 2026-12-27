import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duzen} from '../oyna/duzen.js'
import {Akis} from '../oyna/akis.js'
import {ortada,yakala,kavra,buk,birak} from '../oyna/buk.js'
import {yolculuk} from '../oyna/yoldas.js'
import {kar} from '../oyna/matematik.js'

function ciz(a,f){
  for(let i=0;i<=62;i++){
    const q=f(i/62)
    if(i===0)a.basla(q.x,q.y)
    else a.uzat(q.x,q.y)
  }
  return a.izler.at(-1)
}
function tut(a,iz,u=.5){
  const q=ortada(iz,u),k=yakala(a,q.x,q.y,a.t,true)
  assert.equal(k.iz,iz)
  kavra(k)
  return k
}
for(const W of [390,462,612,750,1000,1311,1778,2200]){
  test('Bükme ve geri alma, en '+W,()=>{
    for(const gece of [false,true])for(let i=0;i<7;i++){
      const d=duzen(W,i,gece),a=new Akis(d)
      const iz=ciz(a,d.kilavuz),n=structuredClone(iz.noktalar),boy=a.kullanilan
      const k=tut(a,iz)
      const x=k.x+W*.151,y=k.y<500?842:147
      for(let j=1;j<=15;j++){
        buk(k,kar(k.x,x,j/15),kar(k.y,y,j/15))
        assert.ok(!gece||a.kullanilan<=d.sinir+.00001)
        assert.ok(iz.noktalar.every(q=>q.x>=0&&q.x<=W&&q.y>=22&&q.y<=962))
      }
      birak(k)
      assert.ok(k.oynadi)
      assert.notDeepEqual(iz.noktalar,n)
      assert.equal(a.izler.length,1)
      assert.equal(a.geri(),iz)
      assert.deepEqual(iz.noktalar,n)
      assert.ok(Math.abs(a.kullanilan-boy)<.000001)
      a.geri();assert.equal(a.izler.length,0)
      assert.equal(a.tebesir,1)
    }
  })
}
test('Geri al, üstteki çizgiyi silebilir veya önceki bir bükmeyi açabilir',()=>{
  const d=duzen(1778,4),a=new Akis(d)
  const q=ciz(a,d.kilavuz)
  const iz=ciz(a,d.ikinci)
  const n=structuredClone(q.noktalar)
  const k=tut(a,q)
  buk(k,k.x+89,k.y-66);birak(k)
  const z=structuredClone(q.noktalar)
  const h=tut(a,iz)
  buk(h,h.x-180,h.y+80);birak(h)
  const son=ciz(a,d.kilavuz)
  assert.equal(a.geri(),son)
  assert.equal(a.geri(),iz)
  assert.deepEqual(q.noktalar,z)
  assert.equal(a.geri(),q)
  assert.deepEqual(q.noktalar,n)
  assert.equal(a.geri(),iz)
  assert.equal(a.geri(),q)
})
test('Kavrayıp aynı noktaya dönmek tebeşir harcamaz',()=>{
  const a=new Akis(duzen(1333,4,true))
  const q=ciz(a,a.d.kilavuz),k=tut(a,q)
  const boy=a.kullanilan
  buk(k,1190,185);buk(k,k.x,k.y);birak(k)
  assert.ok(Math.abs(a.kullanilan-boy)<1e-6)
  assert.equal(a.degisiklikler?.length||0,0)
})
test('Yolcu iki kapı arasında ekranda sıçramaz',()=>{
  for(const W of [462,1778])for(const gece of [false,true])for(const i of [3,4,5,6]){
    const d=duzen(W,i,gece),a=new Akis(d)
    ciz(a,d.kilavuz)
    if(d.ikinci)ciz(a,d.ikinci)
    let n=0
    for(let j=0;j<369;j++){
      a.ilerle(1/60)
      const p=yolculuk(a,a.t,{x:0,y:0})
      assert.ok([p.x,p.y,p.don,p.boy,p.alfa,p.nefes].every(Number.isFinite))
      if(p.alfa>.1)n++
    }
    assert.ok(n>30)
    assert.ok(a.gozlem.yol,'yol '+W+' '+d.ad)
    if(d.kapi){
      assert.ok(a.gozlem.ilk)
      const u=a.gozlem.ilk(1),v=a.gozlem.yol(0)
      assert.ok(Math.hypot(u.x*W-d.kapi[0].x,u.y*1000-d.kapi[0].y)<.001)
      assert.ok(Math.hypot(v.x*W-d.kapi[1].x,v.y*1000-d.kapi[1].y)<.001)
    }
  }
})
test('Geceye döndükten ve ekran döndükten sonra bükmeyi aç',()=>{
  for(const W of [1778,462,750]){
    const a=new Akis(duzen(1778,4,true))
    const q=ciz(a,a.d.kilavuz),z=ciz(a,a.d.ikinci)
    const n=structuredClone(q.noktalar)
    const k=tut(a,q)
    buk(k,k.x+56,k.y-26);birak(k)
    a.boyut(duzen(W,4,true))
    assert.equal(a.geri(),q)
    assert.equal(a.izler.length,2)
    assert.equal(a.izler.at(-1),z)
    assert.deepEqual(q.noktalar,n.map(p=>({...p,x:p.x*(W/1778)})))
  }
})
test('Tebeşir tükenince uzamayan vuruş yardım süresini sıfırlamaz',()=>{
  const a=new Akis(duzen(1778,0,true))
  a.d.sinir=540
  a.basla(97,627); a.uzat(1486,627)
  const q=a.izler[0],k=tut(a,q)
  const n=structuredClone(q.noktalar)
  assert.equal(a.tebesir,0)
  a.t=3.1
  buk(k,k.x,k.y-212)
  birak(k)
  assert.equal(a.sonCizgi,0)
  assert.deepEqual(q.noktalar,n)
  const h=tut(a,q,1)
  buk(h,h.x-168,h.y)
  birak(h)
  assert.ok(a.tebesir>.2)
  a.geri()
  assert.deepEqual(q.noktalar,n)
})
