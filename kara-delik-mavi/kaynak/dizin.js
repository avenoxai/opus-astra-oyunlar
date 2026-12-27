// Cam kırıkları, kereste ve taşta kırığın merkezi de köşe kimliğine
// dahildir. Bu yüzeylerde ve çelik şeritte ise kırık merkezi okunmaz.
const tekParca=new Set([
  'deniz','arazi','araziHalka','akinti','siglik','sahil','yer','bardak','tabak',
  'cay','dokulen','zerre','kasik','saat','zincir','cark','akrep','yelkovan','saniye','pecete',
  'semsiye','semsiyeAz','korkuluk','korkulukAz','lamba','lambaAz',
  'kopru','kopruAz','galataKoprusu','vapur','vapurAz','yukGemisi','yukGemisiAz',
  'uydu','sonda','ray','direk','tel','duba','hat','tezgah'
])
const duragan=ad=>tekParca.has(ad)||/^(kedi|martı|denizK|denizT|kule[0-9])/.test(ad)
export const ortakKose=ad=>duragan(ad)
export function dizinle(ad,b){
  const w=19,n=b.n
  const tek=duragan(ad)
  if(!tek&&ad!=='ay'&&!ad.startsWith('yali')&&!ad.endsWith('Parca')&&ad!=='iskele'&&ad!=='masa'&&ad!=='simit')return
  const v=b.veri,a=new Uint32Array(v.buffer,v.byteOffset,v.length)
  let genis=1
  while(genis<n*1.52)genis*=2
  const maske=genis-1
  const bas=new Uint32Array(genis)
  const no=new Uint32Array(n)
  let adet=0
  for(let i=0;i<n;i++){
    const k=i*w
    if(tek)a[k+14]=a[k+15]=a[k+16]=0
    let h=13
    for(let j=0;j<w;j++)h=Math.imul(h^a[k+j],16777619)
    let yer=(h^(h>>>16))&maske
    while(bas[yer]){
      const u=w*(bas[yer]-1)
      let j=0
      while(j<w&&a[k+j]===a[u+j])j++
      if(j===w)break
      yer=(yer+1)&maske
    }
    if(!bas[yer]){
      if(adet!==i)a.copyWithin(adet*w,k,k+w)
      bas[yer]=++adet
    }
    no[i]=bas[yer]-1
  }
  b.veri=v.subarray(0,adet*w)
  b.dizin=adet<=65535?new Uint16Array(no):no
}

// Bir topluluktaki bütün değerler sıfırsa o sütunları GPU'ya taşıma.
// Kapalı özniteliklerin ilk üç bileşeni zaten sıfır. Kalan sayılar
// aynı hassasiyette ve aynı sırada yerinde sıkıştırılır.
export function daralt(b){
  const a=b.veri
  let merkez=false,doku=false
  for(let i=0;i<a.length;i+=19){
    if(a[i+14]||a[i+15]||a[i+16])merkez=true
    if(a[i+17]||a[i+18])doku=true
    if(merkez&&doku)return {merkez,doku,adim:19}
  }
  const ilk=merkez?17:14,adim=ilk+(doku?2:0)
  let son=0
  for(let i=0;i<a.length;i+=19){
    for(let j=0;j<ilk;j++)a[son++]=a[i+j]
    if(doku){a[son++]=a[i+17];a[son++]=a[i+18]}
  }
  b.veri=a.subarray(0,son)
  return {merkez,doku,adim}
}
