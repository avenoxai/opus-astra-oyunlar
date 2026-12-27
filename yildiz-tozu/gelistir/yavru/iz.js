import * as T from 'three'
import {rast,sin,cos,kis,kar,tam,yum} from '../oyna/matematik.js'

// Kuyruk her vuruşta az miktarda ışık bırakır. Taneler doğdukları
// yerde kalır, yavru kapıdan geçerse havada fazladan çizgi oluşmaz.
const N=1280
const vs=`
attribute vec4 toz;
attribute vec4 g;
uniform vec4 z;
varying vec4 renk;
void main(){
  float yas=z.x-position.z;
  float u=clamp(yas/(.32+.42*g.z),0.,1.);
  float guc=toz.z*(1.-smoothstep(.11,1.,u))*step(0.,yas);
  vec2 kon=position.xy+(toz.xy*u+vec2(sin(g.x*6.28+4.*u),cos(g.y*6.28+6.*u))*u*8.)*z.z;
  gl_Position=vec4(kon/vec2(z.y,1000.)*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);
  gl_PointSize=clamp((2.4+pow(g.w,5.)*11.)*(1.-.51*u)*z.z*z.w,1.,19.);
  vec3 c=mix(vec3(1.,.79,.38),vec3(.28,.78,1.),toz.w);
  renk=vec4(mix(c,vec3(1.),g.x*.83),guc*(.44+.56*g.y));
}`
const fs=`
varying vec4 renk;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=length(p);
  float a=1.-smoothstep(.04,1.,d);
  float b=max(0.,1.-d-9.*abs(p.x*p.y));
  gl_FragColor=vec4(renk.rgb,renk.a*(a*a+.9*b*b));
}`
export function serpintiKur(r) {
  const geo=new T.BufferGeometry(),s=new T.Scene(),kamera=new T.Camera()
  const R=rast(711)
  const p=new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage)
  const h=new T.BufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',p);geo.setAttribute('toz',h)
  geo.setAttribute('g',new T.BufferAttribute(Float32Array.from({length:4*N},R),4))
  const z=new T.Vector4()
  const o=new T.Points(geo,new T.ShaderMaterial({uniforms:{z:{value:z}},depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending,vertexShader:vs,fragmentShader:fs}))
  o.frustumCulled=false;s.add(o)
  let once,son,c=0
  function ciz(m,q,boy,alfa){
    const {W,olcek:k}=m.d
    if(son!==m||q.t-once.t>.29||once.W!==W){
      once=null;c=0;h.array.fill(0);h.needsUpdate=true;son=m
    }
    const yer=q.x*W,qy=q.y*1000
    const x=yer-q.boy*W*.356*q.yon*cos(q.don)
    const y=qy-q.boy*W*.356*q.yon*sin(q.don)+q.boy*W*.07*cos(q.t*5.1)
    const v=Math.abs(q.kapi),a=once?Math.hypot(x-once.x,y-once.y):0
    const aralik=once?q.t-once.t:0
    const akim=yum(.145,.237,m.doluluk)
    const miktar=kis(a/(k*16))*akim
    const g=kis((v*.8+q.alfa*(.33+.46*miktar+.23*akim))*alfa)
    const yakin=a<k*148&&once&&once.kapi*q.kapi>=0
    const n=Math.round((36+546*miktar+157*akim+v*990)*kis(aralik,0,.059)+(yakin?a*.27/k:0))
    if(g>.01&&n>0) {
      for(let j=0;j<n;j++) {
        const u=(j+R())/n,t=tam*R(),s=(R()-.49)*(7+11*v+5*akim)*k
        const X=(yakin?kar(once.x,x,u):x)+s*cos(t)
        const Y=(yakin?kar(once.y,y,u):y)+s*sin(t)
        const d=7+12*R()+34*v
        const i=c++%N
        p.setXYZ(i,X,Y,q.t-aralik*(1-u))
        h.setXYZW(i,cos(t)*d-22*q.yon,sin(t)*d-9,g,Math.max(v,m.d.i===6?.74:.24))
      }
      h.needsUpdate=true;p.needsUpdate=true
    }
    once={t:q.t,x,y,kapi:q.kapi,W}
    if(!c)return
    geo.setDrawRange(0,Math.min(c,N))
    z.set(q.t,W,k,boy*.001)
    r.render(s,kamera)
  }
  return {ciz,hazir:r.compileAsync(s,kamera)}
}
