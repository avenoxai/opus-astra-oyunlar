export const sin = Math.sin, cos = Math.cos, pi = Math.PI, tam = 2 * pi
export const kis = (x,a=0,b=1) => Math.max(a, Math.min(b,x))
export const kar = (a,b,w) => a + (b-a)*w
export const yum = (a,b,x) => { const u = kis((x-a)/(b-a)); return u*u*(3-2*u) }
export const yum5 = x => { const u = kis(x); return u*u*u*(10+u*(6*u-15)) }
export const yak = (a,b,hiz,dt) => kar(a,b,1-Math.exp(-hiz*dt))
export const rast = (tohum=1) => () => {
  tohum = Math.imul(tohum,1664525)+1013904223 | 0
  return (tohum >>> 0) / 4294967296
}
export const uzak = (p,q) => Math.hypot(p.x-q.x,p.y-q.y)
