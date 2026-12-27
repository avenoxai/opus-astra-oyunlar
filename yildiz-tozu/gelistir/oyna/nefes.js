import * as T from 'three'
import {rast,yum,sin,kis} from './matematik.js'
// Canlı buhar sütununda su damlacıkları yerçekimiyle tekrar aşağı kıvrılır.
const V=`
attribute vec4 tane;
uniform vec4 q;
uniform vec4 zaman;
varying vec4 renk;
void main(){
  float t=zaman.x, etki=zaman.y;
  float k=fract(t*(.63+.43*tane.b)+tane.a);
  float hiz=.67+.24*tane.b+.14*sin(t*1.79+tane.a*3.)+.09*etki;
  float y=hiz*k-1.22*k*k;
  float x=(tane.r-.5)*(.051+.28*k)*k;
  float sicak=sin(7.*t+7.*tane.b+tane.a*2.7);
  x+=.012*sin(k*10.+4.*tane.r)*k;
  x+=.126*k*k;
  float isik=.47+.26*sicak+.22*tane.g;
  vec2 p=q.xy+vec2(x*q.w/q.z,-y);
  gl_Position=vec4(p*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);
  gl_PointSize=(.69+3.46*pow(tane.g,4.))*zaman.z*(1.+.38*etki);
  vec3 c=mix(vec3(.14,.61,1.),vec3(.64,1.,.98),tane.g);
  renk=vec4(c,zaman.w*(.65+.25*etki)*isik*smoothstep(0.,.07,k)*(1.-smoothstep(.28,.65,k)));
}`
const F=`
varying vec4 renk;
void main(){vec2 p=gl_PointCoord*2.-1.;gl_FragColor=vec4(renk.rgb,renk.a*(1.-smoothstep(.18,1.,dot(p,p))));}
`
export function nefesKur(r){
  const s=new T.Scene(), g=new T.BufferGeometry(),R=rast(53852),n=3100
  const kam=new T.Camera()
  const u={q:{value:new T.Vector4()},zaman:{value:new T.Vector4()}}
  const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,vertexShader:V,fragmentShader:F})
  g.setAttribute('tane',new T.BufferAttribute(Float32Array.from({length:n*4},()=>R()),4))
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3))
  const o=new T.Points(g,m);o.frustumCulled=false;s.add(o)
  const e=new T.Vector2()
  return function ciz(t,d,etki,alfa) {
    r.getDrawingBufferSize(e)
    const q=d.akis
    u.q.value.set(q.x/d.W,q.y*.001,d.W*.001,d.olcek)
    u.zaman.value.set(t,etki,e.y/1080*d.olcek,alfa)
    r.render(s,kam)
  }
}
