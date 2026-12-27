import fs from 'node:fs'
import assert from 'node:assert/strict'
const yer=process.argv[2]||'oyun', ad=process.argv[3]
const metin=fs.readFileSync(ad?yer+'/'+ad+'.html':yer+'/index.html','utf8')
const senaryo=JSON.parse(fs.readFileSync(ad?yer+'/'+ad+'.json':yer+'/gosteri.json','utf8'))
if(!ad)assert.deepEqual(fs.readdirSync(yer).filter(q=>q[0]!=='.').sort(),['gosteri.json','index.html'])
assert.ok(Buffer.byteLength(metin)<=60000000)
assert.ok(!/<(?:link|script|img|source|iframe|audio|video)\s+[^>]*(?:href|src)=.(?!data:|#)[^>]+>/i.test(metin))
assert.doesNotMatch(metin,/\b(?:sessionStorage|localStorage|indexedDB|XMLHttpRequest|sendBeacon|WebSocket)\b|\bfetch\s*\(/)
assert.doesNotMatch(metin.replaceAll('http://www.w3.org/1999/xhtml',''),/https?:\/\//)
assert.ok(metin.includes('window.hazir')&&metin.includes('window.durum'))
assert.ok(metin.includes('lang="tr"')&&metin.includes('Yıldız tozu'))
for(const kaynak of ['referans/tebesir/LICENSE','node_modules/three/LICENSE']){
  assert.ok(metin.includes(fs.readFileSync(kaynak,'utf8')))
}
assert.equal(75,senaryo.sure)
let son=-1,basili=false,say=0
for(const e of senaryo.girdi){
  assert.ok(Number.isFinite(e.t)&&e.t>=son&&e.t>=0&&e.t<=75)
  assert.ok(Object.keys(e).every(q=>['t','fare','basili'].includes(q)))
  assert.ok('fare' in e||'basili' in e)
  son=e.t
  if(e.fare)assert.ok(e.fare.length===2&&e.fare.every(x=>Number.isFinite(x)&&x>=0&&x<=1))
  if('basili' in e) {
    assert.equal(typeof e.basili,'boolean')
    assert.notEqual(basili,e.basili)
    basili=e.basili
    if(basili)say++
  }
}
assert.equal(basili,false)
assert.ok(say>0)
console.log('Bayt',Buffer.byteLength(metin),'girdi',senaryo.girdi.length,'vuruş',say,'son',son)
