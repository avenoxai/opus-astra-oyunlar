// Tebeşir çizgisi kaybolurken gerçek vuruşun üzerindeki her tanenin
// açısal hızı ve düşme süresi merceğe olan uzaklığına bağlı.
import * as T from 'three'
import {kis,kar,rast} from '../oyna/matematik.js'

const VS=/* glsl */`
attribute vec4 dane;
uniform vec4 saat,mercek;
uniform vec2 o;
varying vec4 renk;
varying vec2 tel;
void main(){
  float t=saat.x,en=saat.y,px=saat.z,son=saat.w;
  vec2 d=vec2(en,1.);
  float r=mercek.z;
  float gevse=position.z;
  float p=length((position.xy-o)*d);
  float gecik=.15+.31*gevse+.06*dane.x;
  float yas=max(0.,t-gecik);
  float omur=mix(1.91,1.29,son)*(.89+.26*dane.y);
  float u=min(1.,yas/omur);
  float k=smoothstep(.02,.985,u);
  vec2 merkez=mix(o,mercek.xy,k);
  vec2 q=(position.xy-merkez)*d;
  float aci=atan(q.y,q.x);
  float bas=length(q);
  float don=1.13/(.48+p*.85);
  float ac=aci-(4.69*u*u+.84*u)*don;
  float sicra=(.27*dane.z+.009)*sin(3.14159*k)*(.84+.16*sin(11.*t+aci));
  float uzunluk=mix(bas,max(bas*.08,.98*r),k*k*(1.86-.86*k));
  uzunluk+=sicra*(dane.y-.45);
  float egim=mix(.68,.11,son)*sin(3.14159*k);
  float yuk=sin(ac)*egim;
  float z=1.-.48*yuk*uzunluk;
  vec2 iz=vec2(cos(ac),sin(ac)*(1.-egim*.43))*uzunluk/z;
  float cevre=length(iz+(merkez-mercek.xy)*d)/r;
  float par=sin(dane.x*68.+t*(5.6+2.6*dane.z));
  vec2 sap=vec2(cos(dane.x*31.),sin(dane.x*31.));
  iz+=sap*(.001+.006*sqrt(u)+.013*k*dane.x)*dane.y;
  vec2 uv=merkez+iz/d;
  float al=smoothstep(.0,.18,yas)*(1.-smoothstep(.67,1.,u));
  al*=smoothstep(.995,1.16,cevre);
  float tane=dane.w;
  vec3 c=mix(vec3(1.,.433,.11),vec3(1.,.948,.69),tane);
  float sogu=smoothstep(.24,.84,u)*smoothstep(-.34,.86,cos(ac+mercek.w));
  c=mix(c,vec3(.29,.82,1.),sogu*.85);
  float isil=pow(tane,14.);
  renk=vec4(c,al*(.43+.52*tane)*(.81+.19*par)*mix(.76,1.03,son));
  tel=vec2(isil,ac);
  gl_Position=vec4(uv*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=clamp(px*(1.75+tane*2.23+6.1*isil)*(1.+.42*u)*(1.+.26*par)/z,1.11,14.);
}`
const FS=/* glsl */`
varying vec4 renk;
varying vec2 tel;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float yar=dot(p,p);
  float c=cos(tel.y),s=sin(tel.y);
  vec2 q=abs(mat2(c,s,-s,c)*p);
  float l=exp2(-14.*yar)+.17*exp2(-6.*yar);
  l+=tel.x*pow(max(0.,1.-sqrt(yar)-15.*q.x*q.y),2.);
  gl_FragColor=vec4(renk.rgb,l*renk.a);
}`

const N=19200
export function hatiraKur(r) {
  const R=rast(3763),cam=new T.Camera(),s=new T.Scene()
  const g=new T.BufferGeometry()
  const yer=new T.BufferAttribute(new Float32Array(N*3),3)
  const dane=new T.BufferAttribute(Float32Array.from({length:N*4},R),4)
  g.setAttribute('position',yer.setUsage(T.DynamicDrawUsage))
  g.setAttribute('dane',dane)
  g.setDrawRange(0,0)
  const saat=new T.Vector4(),mercek=new T.Vector4(),o=new T.Vector2()
  const m=new T.ShaderMaterial({depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
    uniforms:{saat:{value:saat},mercek:{value:mercek},o:{value:o}},vertexShader:VS,fragmentShader:FS})
  const toz=new T.Points(g,m)
  toz.frustumCulled=false
  s.add(toz)
  let son=0
  function al(a) {
    const d=a.d,q=d.kara,W=d.W
    son=d.i===6?1:0
    o.set(q.x/W,q.y*.001)
    const basarili=a.izler.some(p=>p.giden>0)
    const z=[]
    let L=0
    for(const iz of a.izler){
      if(basarili&&!iz.giden)continue
      for(let i=1;i<iz.noktalar.length;i++) {
        const v=iz.noktalar[i-1],b=iz.noktalar[i]
        const l=Math.hypot(v.x-b.x,v.y-b.y)
        if(l<1e-4)continue
        z.push({s:L,v,b,l});L+=l
      }
    }
    if(!z.length){g.setDrawRange(0,0);return}
    const n=Math.min(N,Math.round(1300+13*L))
    for(let i=0,k=0;i<n;i++){
      const h=(i+.5)/n,p=L*h
      while(k<z.length-1&&z[k+1].s<p)k++
      const {s,v,b,l}=z[k]
      const u=kis((p-s)/l)
      const x=kar(v.x,b.x,u)/W,y=kar(v.y,b.y,u)*.001
      const zaman=son?Math.min(1,Math.abs(2*x-1)):1-h
      yer.setXYZ(i,x,y,zaman)
    }
    yer.needsUpdate=true
    g.setDrawRange(0,n)
  }
  function ciz(t,w,h,kon){
    if(t<.14||t>(son?1.99:2.73)||!g.drawRange.count)return
    const en=w/h
    saat.set(t,en,h/1000*kis(en/.98,.55,1),son)
    mercek.set(kon.x,kon.y,kon.r,kon.don)
    r.setRenderTarget(null)
    r.render(s,cam)
  }
  return {al,ciz,hazir:r.compileAsync(s,cam)}
}
