import {kis,kar,yum,uzak} from './matematik.js'

// Tebeşiri bir vuruşun üstünde tutunca o çizgiyi kavra. Bir kavşakta
// birbirine yakın iki çizgi varsa en yakın olana, eşitlikte üste dokun.
export const bekleme=.272
export function yakala(a,x,y,t,dokun=false) {
  const s=a.d.olcek
  let en=((dokun?40:23)*s)**2,son=null
  for(let i=a.izler.length-1;i>=0;i--){
    const iz=a.izler[i],n=iz.noktalar
    if(iz.uzunluk<41*s)continue
    let l=0
    for(let j=1;j<n.length;j++){
      const p=n[j-1],q=n[j],dx=q.x-p.x,dy=q.y-p.y
      const l2=dx*dx+dy*dy,m=Math.sqrt(l2)
      const u=kis(((x-p.x)*dx+(y-p.y)*dy)/(l2||1))
      const X=p.x+u*dx,Y=p.y+u*dy,d=(X-x)**2+(Y-y)**2
      if(d<en){
        en=d;son={a,iz,t,x,y,X,Y,s:l+m*u,dokun}
      }
      l+=m
    }
  }
  return son
}

// Etkiyi çizginin kendi boyu boyunca dağıt. Düğüm atılmış bir
// vuruşun diğer kolu, ekranda ne kadar yakın olursa olsun yerinde kalır.
export function kavra(k) {
  const {iz,a,s}=k
  const n=iz.noktalar
  const R=kis(iz.uzunluk*.514,177*a.d.olcek,.404*a.d.W+82*a.d.olcek)
  const eski=n.map(p=>({...p}))
  const agirlik=new Float32Array(n.length)
  let l=0
  for(let j=0;j<n.length;j++){
    if(j)l+=uzak(n[j-1],n[j])
    agirlik[j]=1-yum(0,R,Math.abs(l-s))
  }
  Object.assign(k,{eski,agirlik,aktif:true,boy:iz.uzunluk,u:k.X,v:k.Y,sinir:iz.uzunluk+Math.max(0,(a.d.sinir||0)-a.kullanilan)})
}

export function buk(k,x,y){
  const {a,eski,agirlik,iz,sinir}=k
  const dx=x-k.x,dy=y-k.y
  const n=iz.noktalar
  const m=a.d.i?22:66,M=a.d.i?962:931
  // Hep ilk noktaları kullan. Eli geri götürünce vuruş sürünmesin.
  const uygula=f=>{
    let l=0
    for(let i=0;i<n.length;i++){
      const p=n[i],q=eski[i],u=f*agirlik[i]
      p.x=kis(q.x+dx*u,0,a.d.W);p.y=kis(q.y+dy*u,m,M)
      if(i){
        const h=p.x-n[i-1].x,v=p.y-n[i-1].y
        l+=Math.sqrt(h*h+v*v)
      }
    }
    return l
  }
  let f=1,boy=uygula(1)
  if(a.d.sinir&&boy>sinir+1e-6) {
    let alt=0,ust=1
    for(let i=0;i<13;i++){
      const u=(alt+ust)*.5
      if(uygula(u)>sinir)ust=u
      else alt=u
    }
    f=alt;boy=uygula(f)
  }
  k.u=kis(k.X+dx*f,0,a.d.W);k.v=kis(k.Y+dy*f,m,M)
  k.pay=f;iz.uzunluk=boy
  k.oynadi=Math.hypot(dx,dy)*f>2*a.d.olcek
  iz.bukum=(iz.bukum||0)+1
  if(k.oynadi)a.sonCizgi=a.t
  a.yenile()
}

export function birak(k) {
  if(!k?.aktif)return
  const {a,iz,eski,boy}=k
  if(k.oynadi) {
    const y=a.degisiklikler??=[]
    y.push({iz,eski,boy,son:a.izler.at(-1)})
    if(y.length>8)y.shift()
    a.bukme=(a.bukme||0)+1
  }else if(k.pay!==undefined){
    iz.noktalar=eski;iz.uzunluk=boy
    a.yenile()
  }
}

export function geriBuk(a) {
  const q=a.degisiklikler?.at(-1)
  if(!q||q.son!==a.izler.at(-1))return
  a.degisiklikler.pop()
  if(!a.izler.includes(q.iz))return
  q.iz.noktalar=q.eski;q.iz.uzunluk=q.boy
  q.iz.bukum++
  a.sonSil=a.t
  a.yenile()
  return q.iz
}

// İpucu için, çizginin ne başında ne de sonunda kalan gerçek bir nokta.
export function ortada(iz,u=.5) {
  const n=iz.noktalar
  let l=iz.uzunluk*u
  for(let i=1;i<n.length;i++){
    const p=n[i-1],q=n[i],s=uzak(p,q)
    if(l<s)return {x:kar(p.x,q.x,l/s),y:kar(p.y,q.y,l/s)}
    l-=s
  }
  return n.at(-1)
}
