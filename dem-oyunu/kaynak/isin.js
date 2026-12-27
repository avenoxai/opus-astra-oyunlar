// Ufuk yarıçapını 1 al. u = 1 / r, u'' = 3u² / 2 - u.
// Sonsuzdan b uzaklığıyla gelen ışın, diskin düzlemiyle her yarım
// devirde bir kesişebilir. Her sütun tek ışının ilk üç kesişimi.
const kritik=1.5*Math.sqrt(3)
export function isinTablosu(w=896,h=241){
  const data=new Float32Array(w*h*4)
  const ivme=u=>u*(1.5*u-1),adim=Math.PI/(h-1)
  const n=h-1
  for(let x=0;x<w;x++){
    const q=2*x/(w-1)-1
    const b=kritik*Math.max(.0001,1+q*q*(q<0?-1:2.4))
    let u=0,v=1/b,aci=0,son=0
    for(let j=0;j<=3*n;j++){
      const i=(j%n*w+x)*4,k=(j/n)|0
      if(k<3)data[i+k]=u*kritik
      if(j&&j%n===0)data[(n*w+x)*4+k-1]=u*kritik
      if(son)continue
      const a=ivme(u)
      const u1=u+.5*adim*v, v1=v+.5*adim*a,a1=ivme(u1)
      const u2=u+.5*adim*v1,v2=v+.5*adim*a1,a2=ivme(u2)
      const u3=u+adim*v2,v3=v+adim*a2,a3=ivme(u3)
      const prev=u
      u+=(v+2*(v1+v2)+v3)*adim/6
      v+=(a+2*(a1+a2)+a3)*adim/6
      if(u>=1){son=1;u=1}
      if(u<=0){
        aci=(j+prev/(prev-u))*adim-Math.PI
        son=2;u=0
      }
    }
    if(!son)aci=2*Math.PI
    for(let y=0;y<h;y++)data[(y*w+x)*4+3]=aci
  }
  return {w,h,data}
}
