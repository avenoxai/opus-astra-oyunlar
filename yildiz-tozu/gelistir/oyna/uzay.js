import * as T from 'three'
import gece from '../varlik/gece.webp'
import deniz from '../varlik/deniz.webp'
import samanyolu from '../varlik/samanyolu.webp'
import kum from '../varlik/kum.webp'
import {resimler} from './tabaka.js'
import {kis,rast,yum,sin,cos} from './matematik.js'

const VS=`varying vec2 v;
void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}`
const FS=`
varying vec2 v;
uniform sampler2D gok,tul,uzay,sis,alt;
uniform vec4 kamera;
uniform vec4 ak;
uniform vec2 im;
uniform float ayisik;
vec2 uv(vec2 d){return vec2(d.x,1.-d.y);}
float hash12(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 don(vec2 v,float a){return vec2(cos(a)*v.x+sin(a)*v.y,cos(a)*v.y-sin(a)*v.x);}
// Katlanan iki ince kutup ışığı perdesi, arkadaki yıldızlardan
// farklı hızda kayar. Yakına gelen ışın daha derine uzanır.
vec3 kutup(vec2 q,float t,float soluk){
  float x=q.x*.89+q.y*.24;
  float k=t*.112;
  vec3 toplam=vec3(0.);
  for(int i=0;i<2;i++){
    float f=float(i);
    float u=x+.12*sin(x*3.4+k-.6*f)+.8*f-.25*k;
    float h=q.y+.108+.158*f+.117*sin(u*2.43-.2*k)+.058*sin(u*7.4+k);
    h+=.019*sin(u*14.-.66*k)+.011*sin(u*19.7-.58*k);
    vec2 p=vec2(.24+.48*u+.076*k,.36+.21*f-.02*k);
    float a=texture2D(sis,fract(p)).r;
    float b=texture2D(sis,fract(p*vec2(4.83,1.)+.12*cos(k))).r;
    h+=a*.033;
    float dalga=(.23+a*.82+b*.53)*(.69+.31*sin(u*5.21+k+1.7*f));
    float uzun=exp(-abs(h)*(h<0.?6.3:54.));
    vec3 c=mix(vec3(.189,.051,.368),vec3(.055,.69,.632),smoothstep(-.35,.0,h));
    c+=vec3(.075,.25,.17)*exp(-abs(h)*44.);
    toplam+=c*dalga*uzun*(1.-.59*f);
  }
  return toplam*(.56+.21*soluk);
}
void main() {
  float t=kamera.x,oran=kamera.y,yuk=kamera.z,gec=kamera.w;
  float hiz=ak.x, soluk=ak.y, donus=ak.z;
  vec2 boy=vec2(oran/1.777,1.);
  boy/=max(boy.x,boy.y);
  vec2 p=don((v-.5)*boy,.028*sin(.071*t)+.21*donus);
  vec2 d=im*.014+vec2(.032*cos(.087*t),.017*sin(.092*t));
  vec2 c=(p*.878+d)+.5;
  vec2 aa=c+vec2(0.,.093*(1.-yuk)+.037*soluk);
  vec3 tepe=texture2D(gok,uv(aa)).rgb;
  vec3 bulutsu=texture2D(tul,uv(p*.934+.5+.63*d)).rgb;
  vec3 sisli=tepe*vec3(.68,.86,1.)+bulutsu*vec3(.59,.67,.61);
  vec2 u=don(p,-.124*gec)*(.74+.118*gec)+.5+d;
  vec3 gece=texture2D(uzay,uv(u)).rgb;
  vec3 c0=mix(sisli,gece*vec3(1.1,.98,1.12)+.106*bulutsu,gec);
  vec2 q=(v-.5)*vec2(oran,1.);
  vec2 su=.5+vec2(q.x*.38+sin(t*.04)*.07,q.y*.67-.063*cos(t*.116));
  float toz=texture2D(sis,uv(su)).r;
  float vinyet=clamp(1.04-.24*length(p),.68,1.);
  c0*=vinyet*(1.13+.12*soluk);
  c0+=toz*(.036+.025*soluk)*vec3(.35,.9,1.);
  c0+=hiz*(.052+.13*length(q))*vec3(.42,.67,1.);
  if(ayisik>.01){
    vec3 aura=kutup(q+im*.039,t,soluk);
    vec3 ufuk=c0.brg*vec3(.75,.79,1.34);
    c0=mix(ufuk,c0,.22)+aura*(1.-.37*gec);
    c0+=vec3(.008,.002,.031);
  }
  float tohum=hash12(gl_FragCoord.xy+.16*t)-.5;
  c0+=tohum*.017;
  if(yuk<.9999){
    float s=yuk*.83;
    vec2 e=v-vec2(0.,s);
    float f=texture2D(sis,uv(vec2(.5+q.x*.48,.17+v.y*.62))).r;
    vec3 kent=texture2D(alt,uv(e)).rgb;
    float h=smoothstep(-.19,.18,yuk*1.64-.22-v.y+f*.115);
    c0=mix(kent,c0,h);
    c0+=vec3(.52,.66,.9)*f*h*(1.-h);
  }
  gl_FragColor=vec4(c0,1.);
}`
const yVS=`
attribute vec4 dogum;
attribute vec4 renk;
uniform vec4 kamera,ak;
uniform vec2 im;
varying vec4 par;
void main(){
  float t=kamera.x,oran=kamera.y,yuk=kamera.z,gec=kamera.w;
  float hiz=ak.x, soluk=ak.y;
  float z=.34+2.6*fract(dogum.z-.017*t-ak.z*.32);
  vec2 es=dogum.xy-vec2(.5);
  vec2 d=es*vec2(4.6,2.68);
  float ac=.037*t*(.04+renk.a*.15)-ak.z*.17;
  d=vec2(cos(ac)*d.x-sin(ac)*d.y,cos(ac)*d.y+sin(ac)*d.x);
  d+=vec2(0.,(1.-yuk)*1.64)+im*.047+vec2(.028*cos(.14*t),0.);
  float k=(1.+.065*hiz)/z;
  vec2 p=d*k;
  gl_Position=vec4(p*vec2(2./oran,-2.),0.,1.);
  float size=(.78+dogum.w*dogum.w*1.98)*ak.w*k*(.72+hiz*.71);
  float v=sin(2.12*t+dogum.y*11.47+dogum.z*23.);
  gl_PointSize=clamp(size+1.23,.86,9.);
  float a=(.13+.57*dogum.w)*(.76+.24*v)*smoothstep(.34,.76,z)*(1.-smoothstep(2.1,2.94,z));
  a*=smoothstep(.08,.92,yuk);
  par=vec4(renk.rgb,a);
}`
const yFS=`
varying vec4 par;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  gl_FragColor=vec4(par.rgb,par.a*(exp(-3.4*d)-.035));
}`
const kam=new T.Camera()
export async function semaKur(r) {
  const m=await resimler({gok:gece,tul:deniz,uzay:samanyolu,sis:kum})
  const s=new T.Scene(), sil=new T.Scene()
  const u={kamera:{value:new T.Vector4()},im:{value:new T.Vector2()},ak:{value:new T.Vector4()},alt:{value:m.gok},ayisik:{value:0}}
  for(let a in m)u[a]={value:m[a]}
  const ekran=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false}))
  s.add(ekran);ekran.frustumCulled=false
  const g=new T.BufferGeometry()
  const n=24500,R=rast(784)
  const pos=new Float32Array(4*n),renk=new Float32Array(4*n)
  for(let i=0;i<4*n;i+=4) {
    pos[i]=R();pos[i+1]=R();pos[i+2]=R();pos[i+3]=R()**1.83
    const sicak=R()
    renk[i]=.45+.55*sicak;renk[i+1]=.73+R()*.27
    renk[i+2]=1.-Math.pow(sicak,5)*.49;renk[i+3]=R()
  }
  g.setAttribute('dogum',new T.BufferAttribute(pos,4))
  g.setAttribute('renk',new T.BufferAttribute(renk,4))
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3))
  const bulut=new T.Points(g,new T.ShaderMaterial({uniforms:u,vertexShader:yVS,fragmentShader:yFS,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}))
  bulut.frustumCulled=false;sil.add(bulut)
  const boy=new T.Vector2()
  return {
    m,
    ciz({t,x=0,y=0,alt=null,yukselis=1,gecis=0,hiz=0,donus=0,soluk=0,hedef=null}) {
      r.getDrawingBufferSize(boy)
      u.alt.value=alt||m.gok
      u.ayisik.value=this.gece?1:0
      u.im.value.set(x,y)
      u.kamera.value.set(t,boy.x/boy.y,yukselis,gecis)
      u.ak.value.set(hiz,soluk,donus,boy.y/1080)
      r.setRenderTarget(hedef)
      r.render(s,kam); r.render(sil,kam)
    }
  }
}
