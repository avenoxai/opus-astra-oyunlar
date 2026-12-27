// İki kanal, aynı sokak şebekesi. Bir evin katkısı tam sayı, böylece
// komşu binanın ışığı geri sararken yanlışlıkla tüm sokağı yakmıyor.
export const hucre=512
export function sebekeyiKur(){
  const n=hucre, adim=n/12800
  const yuk=new Uint16Array(n*n*2),veri=new Uint8Array(n*n*2)
  const kirli={x:n,y:n,u:0,v:0}
  function degistir(o,yon){
    if(!o.eski&&!(o.kiyi&&(o.ad==='galata'||o.ad.startsWith('kule'))))return
    const x=(o.x-2220)*adim+n*.5-.5
    const z=(o.z+1370)*adim+n*.5-.5
    const yaricap=o.ad==='semt3'?54+.73*o.boy:o.eski?18+.69*o.boy:68+.56*o.boy
    const r=yaricap*adim
    const ust=Math.min(n-1,Math.floor(z+r)),sag=Math.min(n-1,Math.floor(x+r))
    const alt=Math.max(0,Math.ceil(z-r)),sol=Math.max(0,Math.ceil(x-r))
    if(sol>sag||alt>ust)return
    kirli.x=Math.min(kirli.x,sol);kirli.u=Math.max(kirli.u,sag+1)
    kirli.y=Math.min(kirli.y,alt);kirli.v=Math.max(kirli.v,ust+1)
    const a=1/(r*r),g=yon*(o.eski?133:212)
    for(let j=alt;j<=ust;j++){
      const b=1-(j-z)*(j-z)*a
      for(let i=sol;i<=sag;i++){
        const q=b-(i-x)*(i-x)*a
        if(q<=0)continue
        const m=2*(j*n+i)+Number(o.es)
        yuk[m]+=Math.trunc(g*q*q)
        veri[m]=Math.min(255,yuk[m])
      }
    }
  }
  return {veri,kirli,degistir}
}

export function kesintiDokusu(gl){
  const n=hucre,t=gl.TEXTURE_2D,ad=gl.createTexture()
  gl.bindTexture(t,ad)
  gl.texImage2D(t,0,gl.RG8,n,n,0,gl.RG,gl.UNSIGNED_BYTE,null)
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  function guncelle({veri,kirli:k}){
    if(k.u<=k.x)return
    gl.activeTexture(gl.TEXTURE5)
    gl.bindTexture(t,ad)
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,n)
    gl.texSubImage2D(t,0,k.x,k.y,k.u-k.x,k.v-k.y,gl.RG,gl.UNSIGNED_BYTE,veri,2*(n*k.y+k.x))
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0)
    k.x=k.y=n;k.u=k.v=0
  }
  return {ad,guncelle}
}
