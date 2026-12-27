// Oyun alanının uçları, dik ve yatay düzenlerin kesişimi, birkaç
// yaygın pencere oranı. Her bulmacada kendi okunun gösterdiği yolu çiz.
import test from 'node:test'
import assert from 'node:assert/strict'
import {duzen} from '../oyna/duzen.js'
import {Akis} from '../oyna/akis.js'

function cozum(d) {
  const a=new Akis(d)
  for(let j=0;j<820&&!a.doldu;j++) {
    const ikinci=j>=170,u=(j-60-(ikinci?110:0))/60
    const f=ikinci?d.ikinci:d.kilavuz
    if(u>=0&&u<=1&&f) {
      const q=f(u*u*(3-2*u))
      if(u===0)a.basla(q.x,q.y)
      else a.uzat(q.x,q.y)
    }
    a.ilerle(1/60)
    if(j===59)assert.equal(a.doluluk,0)
  }
  return a
}
for(const W of [1000/2.7,390,780000/1688,750,1079,1080,4000/3,16000/9,2170,2500]){
  for(const gece of [false,true]){
    test((gece?'Gece':'Gündüz')+' dersinde bütün yıldızlar '+W.toFixed(2),()=>{
      let toplam=0
      for(let i=0;i<7;i++){
        const d=duzen(W,i,gece)
        const a=cozum(d)
        assert.ok(a.doldu,d.ad)
        assert.equal(a.puan,d.yildizlar.length,d.ad)
        if(d.kapi)assert.ok(a.kapidan>0)
        if(d.akis)assert.ok(a.sicrayan>0)
        toplam+=a.puan
      }
      assert.equal(toplam,18)
    })
  }
}
