import * as T from 'three'
import {kis} from './matematik.js'
export const gren=`
float ras(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1361,.1031,.0997));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
`
const duz=new T.PlaneGeometry(1,1)
const kamera=new T.Camera()
const vs=`
uniform vec4 box; uniform vec2 yon, boy;
varying vec2 v;
void main() {
  vec2 q = position.xy*box.zw;
  q=vec2(q.x*yon.x-q.y*yon.y,q.x*yon.y+q.y*yon.x) + box.xy;
  gl_Position=vec4(q/boy*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);
  v=vec2(uv.x,1.-uv.y);
}
`
const fs=`
uniform sampler2D iz;
uniform float alfa, tane, dolu, yonet;
uniform vec3 renk, ust;
varying vec2 v;
${gren}
void main() {
  vec4 c=texture2D(iz,v);
  float a=c.r;
  float n=ras(floor(gl_FragCoord.xy));
  a=clamp(a*(1.0+tane*(n-.54)),0.,1.);
  vec3 r=mix(renk,ust,1.-smoothstep(dolu-.025,dolu+.025,v.y));
  if(yonet>5.5){
    r=renk;
    a*=1.-smoothstep(.026+.95*dolu,.057+.95*dolu,v.x+.023*(n-.5));
  }else if(yonet>4.5) {
    float hat=clamp(1.38*a,0.,1.);
    float golge=(1.-smoothstep(.11,.53,length(v-.5)))*.83;
    r=mix(vec3(.038,.061,.1),renk,hat);
    a=max(hat,golge);
  }else if(yonet>3.5){
    float s=1.-smoothstep(v.x*.55+v.y*.27-.08,v.x*.55+v.y*.27+.12,dolu);
    float e=1.-smoothstep(dolu-.18,dolu+.13,v.x*.71+.08*(n-.5));
    float isik=c.b*e;
    float chalk=c.r*(1.+tane*(n-.55));
    float kablo=(.7+.3*n)*c.g;
    a=(chalk*.83+kablo+isik*1.62)*(1.-s);
    r=mix(renk,ust,clamp(isik*2.+kablo,0.,1.));
    r+=isik*vec3(.54,.27,.08);
  }else if(yonet>2.5){
    r=c.rgb*renk;
    float kor=smoothstep(.012,.34,c.r-c.b);
    r+=ust*kor*dolu;
    a=c.a;
  } else if(yonet>1.5) {
    vec2 p=(v-.5)*2.06;
    float z=sqrt(max(0.,1.-dot(p,p)));
    float ac=mix(2.33,.05,dolu);
    float isik=dot(vec3(p.x,p.y,z),vec3(sin(ac)*.92,sin(ac)*.392,cos(ac)));
    float gun=smoothstep(-.17,.06,isik);
    float kenar=1.-smoothstep(.982,1.008,length(p));
    float parlak=.49+.51*sqrt(max(0.,isik));
    r=mix(vec3(.105,.105,.082),mix(renk,ust,.24+.72*dolu)*(.47+.76*a)*parlak,gun);
    a=kenar*mix(.15,.98,gun);
  } else if(yonet>0.5) {
    float t=dolu-.1;
    float ay = v.y-(.07+.84*t);
    r=mix(renk,ust,1.-smoothstep(-.03,.03,ay));
  }
  gl_FragColor=vec4(r,clamp(a*alfa,0.,1.));
}`
const lfs=`
uniform float alfa, tane, dolu, yonet;
uniform vec3 renk; varying vec2 v;
void main() {
  vec2 p=(v-.5)*2.;
  float d=length(p), h=max(0.,1.-d);
  float a=h*h*(.22+.78*exp(-4.*d));
  if(yonet>.5) {
    vec2 q=abs(p);
    a=pow(max(0.,1.-16.*q.x*q.y-d),4.)*h*1.3+exp(-8.*d)*h;
  }
  gl_FragColor=vec4(renk,clamp(a*alfa,0.,1.));
}`
export function textura(p) {
  const tex=p.isTexture?p:new T.CanvasTexture(p.canvas||p)
  tex.colorSpace=T.NoColorSpace
  tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping
  return tex
}
export async function resimler(liste) {
  const y=new T.TextureLoader(), k={}
  await Promise.all(Object.entries(liste).map(async([ad,uri])=>{
    const t=await y.loadAsync(uri)
    k[ad]=textura(t)
  }))
  return k
}
function rgb(c,v) {return v.set((c>>16&255)/255,(c>>8&255)/255,(c&255)/255)}
export class Ressam{
  constructor(r,W){
    this.r=r;this.alan=new T.Vector2(W,1000)
    this.s=new T.Scene()
    this.katlar=[]
    this.izler=[]
    this.no=0
    this.k=1;this.cx=0;this.cy=0
  }
  boyut(W){ this.alan.x=W }
  konum(k=1,cx=0,cy=0){this.k=k;this.cx=cx;this.cy=cy}
  kart(doku,x,y,w,h,renk=0xfff8de,alfa=1,don=0,tane=.35,ek=false,dolu=-1,ust=renk,tip=0) {
    const li=doku?this.katlar:this.izler
    const i=doku?this.n++:this.z++
    if(!li[i]) {
      const uniforms={box:{value:new T.Vector4()},yon:{value:new T.Vector2()},boy:{value:this.alan},iz:{value:null},alfa:{value:1},tane:{value:0},renk:{value:new T.Vector3()},ust:{value:new T.Vector3()},dolu:{value:-1},yonet:{value:0}}
      const m=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:doku?fs:lfs,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true})
      const o=new T.Mesh(duz,m)
      o.matrixAutoUpdate=false;o.frustumCulled=false
      li[i]=o;this.s.add(o)
    }
    const o=li[i],m=o.material,u=m.uniforms
    o.visible=alfa>.002 && w>0 && h>0
    if(!o.visible) return
    o.renderOrder=this.no++
    m.blending=ek?T.AdditiveBlending:T.NormalBlending
    u.box.value.set(x*this.k+this.cx,y*this.k+this.cy,w*this.k,h*this.k)
    u.yon.value.set(Math.cos(don),Math.sin(don))
    u.iz.value=doku;u.alfa.value=alfa;u.tane.value=tane;u.dolu.value=dolu;u.yonet.value=tip
    rgb(renk,u.renk.value);rgb(ust,u.ust.value)
  }
  isik(x,y,r,renk,alfa=1,bicim=0,en=1,don=0) {
    this.kart(null,x,y,r*2*en,r*2,renk,alfa,don,0,true,0,0,bicim)
  }
  basla(){
    this.n=0;this.z=0;this.no=0
  }
  bitir() {
    for(let i=this.n;i<this.katlar.length;i++)this.katlar[i].visible=false
    for(let i=this.z;i<this.izler.length;i++)this.izler[i].visible=false
    this.r.render(this.s,kamera)
  }
  kapat(){for(const a of [...this.katlar,...this.izler])a.material.dispose()}
}
