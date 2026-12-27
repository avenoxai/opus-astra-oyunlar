import {ayYuzeyi} from './ay-yuzeyi.js'
import {yerYuzeyi} from './gezegen.js'
import {mahalleler} from './mahalle.js'

// Dünyanın ve Ay'ın yüzeylerini oyun başlayınca ikincil iş parçacığında
// üret. Yüzey okunurken renk ve normal verisini ayrıca kopyalamıyoruz.
export function kureler(gl,doku,en){
  const sonuc=[
    doku(1,1,false,false,new Uint8Array([0,120,0,116])),
    doku(1,1,false,false,new Uint8Array([139,128,128,128])),
    doku(1,1,false,false,new Uint8Array([25,71,134,0])),
  ]
  const isler=[mahalleler,ayYuzeyi,yerYuzeyi]
  function gonder(i,n,veri){
    const t=gl.TEXTURE_2D
    gl.bindTexture(t,sonuc[i])
    gl.texImage2D(t,0,gl.RGBA8,n,i===0?n:n/2,0,gl.RGBA,gl.UNSIGNED_BYTE,veri)
    gl.texParameteri(t,gl.TEXTURE_WRAP_T,i===0?gl.REPEAT:gl.CLAMP_TO_EDGE)
    gl.generateMipmap(t)
  }
  function yedek(i){
    if(i>=isler.length)return
    setTimeout(()=>{
      gonder(i,512,isler[i](512))
      yedek(i+1)
    },150)
  }
  const kod=isler.map((f,i)=>'{const a=('+f.toString()+')('+en+');self.postMessage(['+i+',a],[a.buffer]);}').join('\n')
  const url=URL.createObjectURL(new Blob([kod],{type:'application/javascript'}))
  let yapilan=0
  try{
    const isci=new Worker(url)
    isci.onmessage=e=>{
      const [i,v]=e.data
      gonder(i,en,v)
      if(++yapilan===isler.length)isci.terminate()
    }
    isci.onerror=()=>{isci.terminate();yedek(yapilan)}
  }catch{yedek(0)}
  URL.revokeObjectURL(url)
  return sonuc
}
