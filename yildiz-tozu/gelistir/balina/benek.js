import * as T from 'three'

// Göğe çizilen işareti balinanın değişmeyen gövde koordinatlarına yerleştir.
// Bu ince kaplama yüzeyle birlikte kıvrılır ve ön yüzgecin arkasında kalır.
export function benekKur(){
  const en=640,h=272
  const k=document.createElement('canvas')
  k.width=en;k.height=h
  const c=k.getContext('2d')
  const iz=new T.CanvasTexture(k)
  iz.colorSpace=T.NoColorSpace
  const acik={value:0}
  function boya(yollar,e,W){
    acik.value=e?1:0
    if(!e)return
    const s=Math.min((en-65)/Math.max(e.w*W,.32),(h-49)/Math.max(e.h*1000,.32))
    c.fillStyle='#000';c.fillRect(0,0,en,h)
    c.lineJoin=c.lineCap='round'
    c.strokeStyle=c.fillStyle='#fff'
    const yildizlar=[]
    for(const yol of yollar){
      c.beginPath()
      let once=null,boy=0,aralik=0
      for(const p of yol.n){
        if(p.sil){once=null;aralik=0;continue}
        const x=en*.5+s*W*(p.x-e.x),y=h*.5+s*1000*(p.y-e.y)
        if(once){
          boy+=Math.hypot(once.x-x,once.y-y)
          c.lineTo(x,y)
        }else c.moveTo(x,y)
        if(boy>=aralik){yildizlar.push({x,y});aralik=boy+47}
        once={x,y}
      }
      if(once&&boy>=aralik-14)yildizlar.push(once)
      c.globalAlpha=.48;c.lineWidth=11;c.stroke()
      c.globalAlpha=1;c.lineWidth=4;c.stroke()
    }
    c.globalAlpha=1
    for(const {x,y} of yildizlar){
      c.beginPath()
      c.moveTo(x-16,y)
      c.quadraticCurveTo(x-2,y-3,x,y-17);c.quadraticCurveTo(x+2,y-2,x+16,y)
      c.quadraticCurveTo(x+2,y+2,x,y+17);c.quadraticCurveTo(x-2,y+2,x-16,y)
      c.fill()
    }
    iz.needsUpdate=true
  }
  return {iz,acik,boya}
}
