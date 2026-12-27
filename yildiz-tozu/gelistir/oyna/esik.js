// Tahtadaki vuruşa en yakın noktayı bir kez hesapla. Açılan aralığın biçimini
// ve kameranın önüne savrulan yüzey tanelerinin doğum yerlerini bu alan verir.
import * as T from 'three'
import {kis, kar, rast, yum} from './matematik.js'
const kamera=new T.Camera()
const V=`
varying vec2 v;
void main(){
  v=vec2(uv.x,1.-uv.y);
  gl_Position=vec4(position.xy,0.,1.);
}`
const F=`
precision highp float;
varying vec2 v;
uniform sampler2D once,sonra,alan,kum;
uniform vec2 en;
uniform vec3 kon;
uniform vec4 gec;
float dalga(vec2 p){return texture2D(kum,p/256.).r;}
float kirik(vec2 p){
  mat2 m=mat2(.83,.557,-.557,.83);
  return .51*dalga(p)+.262*dalga(m*p*2.07)+.14*dalga(p*4.9)+.06*dalga(p*10.6)+.028*dalga(p*28.);
}
void main(){
  vec2 uv=vec2(v.x,1.-v.y);
  float p=gec.x;
  if(p<=.001){gl_FragColor=texture2D(once,uv);return;}
  if(p>=.999){gl_FragColor=texture2D(sonra,uv);return;}
  vec2 bord=(v-kon.yz)/kon.x;
  vec3 ref=texture2D(alan,bord).xyz;
  vec2 nokta=ref.xy*kon.x+kon.yz;
  vec2 dv=(v-nokta)*en;
  float d=length(dv);
  float renkX=clamp(dot(v-.5,vec2(.92,.38))+.5,0.,1.);
  float s=kirik(v*en*9.+vec2(-p*1.8,.86*p))-.492;
  float serpil=kirik(v*en*97.-vec2(p*17.1,16.4*p));
  float u=sin(3.14159*p);
  float r=p*(.12+.88*p)*(length(en)*.74+.14);
  float kenar=d-r+u*(s*.30+(serpil-.47)*.074+(renkX-.5)*.085);
  float hale=exp(-16.*abs(kenar))*u;
  vec2 tit=vec2(.5-dalga(244.*v),.5-dalga(244.*v+31.));
  vec2 normal=dv/(.001+d);
  vec2 bak=(v-.5);
  vec2 olduv=uv+(normal*(.034+s*.03)+tit*.007)*vec2(-1.,1.)*hale;
  vec2 yeniuv=uv+bak*vec2(-1.,1.)*u*.084+normal*vec2(1.,-1.)*.017*hale;
  vec3 a=texture2D(once,olduv).rgb;
  vec3 b=texture2D(sonra,yeniuv).rgb;
  vec3 yakin=mix(vec3(.49,.86,1.),vec3(1.,.6,.19),smoothstep(-.48,.32,s+renkX-.54));
  float bel=1.-smoothstep(-.045,.037,kenar);
  vec3 c=mix(a,b,bel);
  float parlak=pow(max(.0,serpil),2.4)*4.8;
  float ince=1.-smoothstep(.0003,.008+abs(s)*.048,abs(kenar));
  c+=yakin*hale*(.12+.88*parlak)+vec3(1.,.94,.81)*ince*parlak*u;
  c+=(.11+.27*s)*yakin*u*exp(-abs(kenar)*5.1);
  gl_FragColor=vec4(c,1.);
}
`
const tozV=`
attribute vec3 vtoz;
attribute vec4 nerede;
uniform vec2 en;
uniform vec3 kon;
uniform vec4 gec;
varying vec4 renk;
void main(){
  vec2 dog=nerede.xy*kon.x+kon.yz;
  float z=nerede.w, gel=gec.y, p=gec.x;
  float t=clamp((gel-nerede.z*.114-z*.074)*1.32,0.,1.2);
  vec3 u=vtoz;
  float ac=(u.x+u.y)*t*1.45+u.z*5.1;
  vec3 yon=normalize(vec3(cos(ac),sin(ac),2.*z-.68));
  float o=sin(t*3.7+u.z*3.3)*.08;
  vec3 kay=vec3((dog-.5)*en,0.);
  float iv=.015+.13*t*t+.039*p+1.25*t*t*t*t;
  vec3 xy=kay + yon*iv*(.32+u.y*1.32)+vec3((o+u.x-.53)*.018*t,-.15*t*t,0.);
  float pers=max(.001,1.-xy.z);
  vec2 k=xy.xy/en/pers;
  gl_Position=vec4(k*vec2(2.,-2.),0.,1.);
  float irilik=(.57+u.x*u.x*2.24)*gec.z*(1.+.28*t*t)/pers;
  gl_PointSize=clamp(irilik,.7,13.);
  float a=smoothstep(.0,.13,t)*(1.-smoothstep(.42,1.,p))*(1.-smoothstep(.95,1.14,t));
  vec3 c=mix(vec3(.41,.71,.86),vec3(1.,.78,.42),smoothstep(.18,.68,z));
  renk=vec4(c,a*(.11+.69*u.y*u.y));
}`
const tozF=`varying vec4 renk;
void main(){
  vec2 v=gl_PointCoord*2.-1.;
  gl_FragColor=vec4(renk.rgb,renk.a*(1.-smoothstep(.11,1.,dot(v,v))));
}`
function veri(n,a){
  const d=new T.DataTexture(a,n,n,T.RGBAFormat)
  d.minFilter=d.magFilter=T.LinearFilter
  d.needsUpdate=true;return d
}
export class Esik{
  constructor(r,w,h){
    this.r=r
    const R=rast(352),n=256,N=34200
    const kum=veri(n,Uint8Array.from({length:n*n*4},()=>R()*256|0))
    kum.wrapS=kum.wrapT=T.RepeatWrapping
    this.alan=veri(n,new Uint8Array(n*n*4))
    this.u={once:{value:null},sonra:{value:null},alan:{value:this.alan},kum:{value:kum},kon:{value:new T.Vector3(1,0,0)},gec:{value:new T.Vector4()},en:{value:new T.Vector2(w/h,1)}}
    this.s=new T.Scene()
    const ekran=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms:this.u,depthTest:false,depthWrite:false}))
    ekran.frustumCulled=false;this.s.add(ekran)
    const G=new T.BufferGeometry()
    this.n=new T.BufferAttribute(new Float32Array(4*N),4)
    G.setAttribute('nerede',this.n)
    G.setAttribute('vtoz',new T.BufferAttribute(Float32Array.from({length:N*3},()=>R()),3))
    G.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3))
    const bulut=new T.Points(G,new T.ShaderMaterial({vertexShader:tozV,fragmentShader:tozF,uniforms:this.u,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending}))
    bulut.frustumCulled=false;bulut.renderOrder=2
    this.s.add(bulut)
    this.once=new T.WebGLRenderTarget(w,h)
    this.sonra=new T.WebGLRenderTarget(w,h)
    this.boyut(w,h)
  }
  boyut(w,h){
    this.w=w;this.h=h
    this.once.setSize(w,h);this.sonra.setSize(w,h)
    this.u.en.value.set(w/h,1)
  }
  baslat(a) {
    this.is=this.hazirla(a)
  }
  // Ay parlarken haritayı şerit şerit hazırla. Taneler tahtadan
  // ayrılmadan önce, ağır bir kare atlanmışsa bile, hesap tamamlanır.
  *hazirla(a) {
    const R=rast(147),n=256,orneks=[]
    const A=this.alan.image.data, oran=a.d.W*.001
    const dx=new Float32Array(n*n).fill(2e9),Y=new Int32Array(n*n)
    for(const iz of a.izler) {
      const p=iz.noktalar
      for(let i=0;i<p.length;i++){
        const v=p[i],u=p[i+1]||v, k=1+Math.ceil(Math.hypot(v.x-u.x,v.y-u.y)/2.8)
        for(let j=0;j<k;j++) {
          const x=kar(v.x,u.x,j/k)/a.d.W, y=kar(v.y,u.y,j/k)*.001
          const l=kis(Math.round(y*(n-1)),0,n-1)*n+kis(Math.round(x*(n-1)),0,n-1)
          Y[l]=orneks.length;dx[l]=0
          orneks.push([x,y])
        }
      }
    }
    if(!orneks.length){orneks.push([.5,.5]);dx[128*n+128]=0}
    yield
    const yon=(i,j,x,y)=>{
      if(dx[j]>=dx[i])return
      const b=Y[j],q=orneks[b],ex=(x/(n-1)-q[0])*oran,ey=y/(n-1)-q[1]
      const d=ex*ex+ey*ey
      if(d<dx[i]){dx[i]=d;Y[i]=b}
    }
    for(const k of [1,-1])for(let a=0;a<n;a++){
      const y=k===1?a:n-1-a
      for(const h of [k,-k])for(let c=0;c<n;c++){
        const x=h===1?c:n-1-c,i=y*n+x
        if(c>0)yon(i,i-h,x,y)
        if(a>0)yon(i,i-k*n,x,y)
      }
      if(a%64===63)yield
    }
    for(let j=0;j<n*n;j++){
      const p=orneks[Y[j]]
      A[j*4]=kis(p[0])*255;A[j*4+1]=kis(p[1])*255;A[j*4+2]=255*Y[j]/orneks.length;A[j*4+3]=255
    }
    this.alan.needsUpdate=true
    yield
    for(let j=0;j<this.n.count;j++){
      if(j===17100)yield
      const s=R(),v=orneks[Math.floor(s*orneks.length)]
      this.n.setXYZW(j,v[0]+(R()-.5)*.003,v[1]+(R()-.5)*.007,s,R())
    }
    this.n.needsUpdate=true
  }
  ciz(p,g,k=1,x=0,y=0,hedef=null) {
    if(this.is)do{
      if(this.is.next().done)this.is=null
    }while(this.is&&(g>0||p>0))
    this.u.gec.value.set(kis(p),kis(g),this.h/1080,0)
    this.u.kon.value.set(k,x,y)
    this.u.once.value=this.once.texture;this.u.sonra.value=this.sonra.texture
    this.r.setRenderTarget(hedef);this.r.render(this.s,kamera)
  }
}
