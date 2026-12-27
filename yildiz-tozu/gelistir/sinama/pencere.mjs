import test from 'node:test'
import assert from 'node:assert/strict'
import {Pencere} from '../oyna/pencere.js'

const k=Math.exp(-1.38*.124)
const p={x:.5,y:.5+.086*.124*k/1.62,k}
function sur(a,W,x,y,u=x,v=y) {
  const boy=Math.hypot((u-x)*W,(v-y)*1000)
  const n=Math.ceil(boy/6)||1
  for(let j=0;j<=n;j++){
    const X=x+(u-x)*j/n,Y=y+(v-y)*j/n
    a.sil((.5+(X-p.x)/k)*W,(.5+(Y-p.y)/k)*1000,Math.min(155,W*.24)/k,W,p)
  }
}
const imza={x:.32,y:.52,w:.49,h:.23}
function icinde(a,W,eser=imza){
  const q=a.yer(W,eser)
  assert.ok(q.k>0&&q.k<=1)
  for(let i=-30;i<=30;i++)for(let j=-30;j<=30;j++){
    const x=q.x+eser.w*q.k*i/60,y=q.y+eser.h*q.k*j/60
    const no=Math.floor(y*77)*114+Math.floor(x*114)
    assert.equal(a.alan[no],1)
  }
  assert.equal(a.yer(W,eser),q)
  return q
}
for(const W of [390,462,800,1778,2370]){
  test('Silinen kenarda tek geçişle göğe açıl ve izi oraya sığdır '+W,()=>{
    const a=new Pencere()
    sur(a,W,.121,.652,.616,.641)
    assert.equal(a.gecit,true)
    assert.ok(a.acik<.18)
    const q=icinde(a,W)
    assert.ok(q.y>.61)
    const say=a.silinen
    for(let j=0;j<10;j++)sur(a,W,.121,.652,.616,.641)
    assert.equal(a.silinen,say)
    assert.equal(a.yer(W,imza),q)
    a.sifirla()
    assert.equal(a.gecit,false)
    assert.equal(a.yuva,null)
  })
  test('Ayrı silme izleri arasında imza kaybolmaz '+W,()=>{
    const a=new Pencere()
    for(const u of [.157,.831])sur(a,W,u,.164,u,.812)
    const q=icinde(a,W)
    assert.ok(Math.abs(q.x-.5)>.2)
    const b=icinde(a,W,{w:.001,h:.84})
    assert.ok(b.y>.31&&b.y<.68)
    assert.ok(Math.abs(b.x-.5)>.2)
    for(let j=0;j<12;j++)sur(a,W,.141,.323+j*.024,.86,.315+j*.024)
    const g=icinde(a,W)
    assert.ok(Math.abs(g.x-.5)<.02)
    assert.ok(Math.abs(g.y-(W<1080?.441:.466))<.018)
    assert.ok(a.acik>.8)
  })
}
test('Çerçevede ve duvarda silgi izi açılamaz',()=>{
  const a=new Pencere()
  for(const x of [0,.996])sur(a,1778,x,.005,x,.995)
  for(const y of [.001,.995])sur(a,1778,0,y,1,y)
  assert.equal(a.silinen,0)
  assert.equal(a.gecit,false)
})
