// Fare, parmak ve klavye aynı üç şeye iner: yön, basılı mı, geri sar.
// Olaylar zaman damgasıyla sıraya girer, her oyun adımı kendi anına kadar
// olanları okur. Böylece aynı hareket her kare hızında aynı turu verir.
import {deligiYansit} from './kamera.js'
export function girdiKur(canvas,s,ses){
  const tus=new Set(),sira=[]
  // vurdu: basıp aynı adım içinde bırakan da basmış sayılır.
  let fare=null,parmak=null,basili=false,vurdu=false,geri=false,yeni=false,gezT
  const BAS=new Set(['Enter','NumpadEnter','Space','KeyR','Backspace']),YON=/^(Arrow.+|Key[WASD])$/
  const sarTus=document.getElementById('sar')
  const dokunma=e=>e.pointerType==='touch'
  const ekle=(e,f)=>{sira.push({t:e.timeStamp||performance.now(),f})}
  canvas.addEventListener('pointerdown',e=>{
    ses.ac()
    const d=dokunma(e),x=Math.floor(e.clientX),y=Math.floor(e.clientY),id=e.pointerId,sag=e.button===2
    ekle(e,()=>{
      yeni=true
      if(sag){geri=true;return}
      // Son dokunan parmak yönetir: kalkışı duyulmayan eski parmak oyunu kilitlemesin.
      if(d)parmak={id,a:x,b:y,x,y}
      else{fare={x,y};basili=true}
      vurdu=true
    })
    try{canvas.setPointerCapture(id)}catch{}
  })
  addEventListener('pointermove',e=>{
    const d=dokunma(e),x=Math.floor(e.clientX),y=Math.floor(e.clientY),id=e.pointerId,t=e.timeStamp||performance.now()
    ekle(e,()=>{
      if(!d){
        // Tur basışla başlar. Yalnız gezdiren de sonsuza kadar beklemesin.
        if(!s.basladi&&!s.bitti&&fare&&Math.hypot(x-fare.x,y-fare.y)>2){gezT??=t;if(t-gezT>700)yeni=true}
        fare={x,y};return
      }
      const p=parmak
      if(p?.id!==id)return
      p.x=x;p.y=y
      // Topuz parmağı izler, hiçbir zaman uzakta kalmaz.
      const dx=p.x-p.a,dy=p.y-p.b,l=Math.hypot(dx,dy),en=52
      if(l>en){p.a+=dx*(1-en/l);p.b+=dy*(1-en/l)}
    })
  })
  // Telefonda sesi açma izni parmak kalkınca doğar.
  const birak=e=>{const d=dokunma(e),id=e.pointerId;ses.ac();ekle(e,()=>{if(d){if(parmak?.id===id)parmak=null}else basili=false})}
  addEventListener('pointerup',birak)
  addEventListener('pointercancel',birak)
  addEventListener('contextmenu',e=>e.preventDefault())
  sarTus?.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ses.ac();ekle(e,()=>{geri=true;yeni=true})})
  addEventListener('keydown',e=>{
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    ses.ac()
    const k=e.code
    if(k==='KeyM'){document.getElementById('ses')?.click();return}
    ekle(e,()=>{
      // Yön tuşu turu başlatır ama ne sonucu kapatır ne son nefeste sarar.
      if(BAS.has(k)||YON.test(k)&&!s.basladi&&!s.bitti)yeni=true
      if(BAS.has(k)&&k!=='Space')geri=true
      if(k==='Space')vurdu=true
      if(YON.test(k))fare=null
      tus.add(k)
    })
  })
  addEventListener('keyup',e=>{const k=e.code;ekle(e,()=>tus.delete(k))})
  addEventListener('blur',()=>{sira.length=0;tus.clear();basili=false;parmak=null})
  const b=(...k)=>k.some(c=>tus.has(c))?1:0
  return {
    get parmak(){return parmak},
    get fare(){return fare},
    // Bekleyen ilk olayın anı: tur o anda başlar, adımlar ona hizalanır.
    get ilkAn(){return sira.length?sira[0].t:Infinity},
    temizle(){geri=false;yeni=false;vurdu=false},
    oku(oran,an=Infinity,W=innerWidth,H=innerHeight){
      while(sira.length&&sira[0].t<=an)sira.shift().f()
      let x=b('KeyD','ArrowRight')-b('KeyA','ArrowLeft'),z=b('KeyS','ArrowDown')-b('KeyW','ArrowUp')
      let cek=b('Space')>0||vurdu,cekG=1
      if(parmak){
        const dx=(parmak.x-parmak.a)/44,dy=(parmak.y-parmak.b)/44,l=Math.hypot(dx,dy)
        if(l>.12){x=dx;z=dy}
        cek=true;cekG=1-.6*Math.min(1,Math.max(0,l-.15)/.85)
      }else{
        cek=cek||basili
        if(fare&&!x&&!z){const y=fareYonu(s,fare.x/W,fare.y/H,oran);x=y.x;z=y.z}
      }
      // Göz hafif dönükken de yukarı her zaman ekranın yukarısı.
      const a=s.kamera.don,c=Math.cos(a),n=Math.sin(a)
      const g={x:x*c+z*n,z:z*c-x*n,cek,geri,yeni,cekG}
      geri=yeni=vurdu=false
      return g
    }
  }
}
// Farenin deliğin ekrandaki yerine göre yönü. Uzaklaştıkça tam hız.
export function fareYonu(s,u,v,oran){
  const y=deligiYansit(s,oran)
  const dx=(u-y.u)*oran,dy=(v-y.v)/Math.max(.45,Math.sin(s.kamera.egim))
  const l=Math.hypot(dx,dy),ic=Math.min(.05,y.r*.45)
  if(l<=ic)return {x:0,z:0}
  const k=Math.min(1,(l-ic)/.15)/l
  return {x:dx*k,z:dy*k}
}
