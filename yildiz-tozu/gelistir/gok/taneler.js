// Göğe çizilen iz. Her tanenin ilk konumu, yüksekliği, vuruş saati,
// tepki süresi ve rengi başka. Harfler de tek noktalar da aynı kalemle.
import * as T from 'three'
import {rast,kis,tam} from '../oyna/matematik.js'

const N=54000
const vs=`
attribute vec4 bas,ucus;
uniform vec4 s,cerceve;
uniform vec3 yavru;
uniform vec2 el;
varying vec4 isik;
varying vec2 tur;
float yum(float x){return smoothstep(0.,1.,x);}
void main(){
  float W=s.x,t=s.y,olcek=s.z;
  float saat=t-bas.z;
  float son=ucus.w;
  float sil=son<0.?0.:max(0.,t-son);
  float k=ucus.z;
  bool buyuk=bas.w>3.;
  float uzak=yum(saat*.85);
  float sicra=16.*saat*exp(-6.75*saat);
  vec2 yon=vec2(cos(ucus.x),sin(ucus.x));
  float boy=ucus.y*olcek;
  vec2 p=bas.xy*vec2(W,1000.);
  // Ucun çevresindeki tebeşir önce savrulur, sonra çekirdeğin
  // etrafında derinliği olan ince bir iplik gibi salınır.
  float derin=sin(ucus.x+t*.67)*boy;
  float m=sin(ucus.x*3.4+t*.49+bas.y*7.);
  p+=yon*boy*(m*.74+.78+sicra*1.85);
  p.y+=boy*.34*uzak*cos(t*.88+3.1*ucus.x);
  p+=el*derin*.46;
  float u=length(p-yavru.xy)/olcek;
  float dokun=(1.-smoothstep(0.,88.,u))*yavru.z;
  p+=yon*olcek*dokun*5.1;
  float acik=1.-smoothstep(.06,.61,sil);
  p+=yon*sil*(108.+276.*k)*olcek;
  p.y-=sil*(76.+215.*k)*olcek;
  float z=1260.+derin-(32.*sicra+13.*dokun);
  p=(p-vec2(W*.5,500.))*1260./max(z,10.);
  float isil=.54+.46*pow(.5+.5*sin(1.7*t+7.5*ucus.x),3.);
  float a=acik*mix(1.,isil,.72*uzak);
  float sira=sin(bas.z*.93+ucus.x*.18+bas.x*1.4);
  vec3 bal=vec3(1.,.605,.187),su=vec3(.25,.79,1.);
  vec3 c=mix(bal,su,smoothstep(-.33,.43,sira));
  c=mix(c,vec3(1.,.956,.799),.24+k*.29);
  c=mix(c,vec3(.42,1.,1.),dokun*.7);
  float r=bas.w*(1.+.46*sicra+.6*dokun)*(1.+.36*sil);
  if(buyuk)r*=.77+.52*isil;
  isik=vec4(c,a*(buyuk?1.21:.29+.54*k)*(1.+.67*sicra+.74*dokun));
  tur=vec2(buyuk?1.:0.,ucus.x*.14);
  p=p*cerceve.z+cerceve.xy*vec2(W,1000.);
  isik.a*=cerceve.w;
  gl_PointSize=max(1.29,sqrt(cerceve.z)*s.w*r*olcek*(buyuk?9.8:5.6));
  gl_Position=acik<.002?vec4(3.,3.,1.,1.):vec4(p/vec2(W,1000.)*vec2(2.,-2.),0.,1.);
}
`
const fs=`
varying vec4 isik;
varying vec2 tur;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>1.)discard;
  float f=exp2(-22.*d)+.205*exp2(-6.8*d);
  if(tur.x>.5){
    float a=tur.y;
    vec2 q=abs(mat2(cos(a),sin(a),-sin(a),cos(a))*p);
    float kol=pow(max(0.,1.-sqrt(d)-23.*q.x*q.y),3.);
    f=.47*exp2(-8.8*d)+1.44*exp2(-128.*d)+1.9*kol;
  }
  gl_FragColor=vec4(isik.rgb+max(0.,f-.5)*.33,min(1.,f*isik.a));
}`

const kamera=new T.Camera()
export class Taneler {
  constructor(r) {
    this.r=r
    this.R=rast(8237)
    this.g=new T.BufferGeometry()
    this.s=new T.Scene()
    this.u={s:{value:new T.Vector4()},cerceve:{value:new T.Vector4()},yavru:{value:new T.Vector3()},el:{value:new T.Vector2()}}
    const attr=isim=>{
      const a=new T.BufferAttribute(new Float32Array(N*4),4)
      a.setUsage(T.DynamicDrawUsage);this.g.setAttribute(isim,a)
      return a
    }
    this.bas=attr('bas');this.v=attr('ucus')
    this.g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3))
    this.g.setDrawRange(0,0)
    const m=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:this.u,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
    const c=new T.Points(this.g,m)
    c.frustumCulled=false;this.s.add(c)
    this.ekran=new T.Vector2()
    this.temizle()
    this.hazir=r.compileAsync(this.s,kamera)
  }
  temizle() {
    this.n=0;this.say=0
    this.g.setDrawRange(0,0)
    this.degis=false
  }
  boyut(kx,ky) {
    // Tanenin doğum saati, büyüklüğü ve silinme durumu aynı kalır.
    const p=this.bas.array
    for(let i=0;i<this.say*4;i+=4){
      p[i]=.5+(p[i]-.5)*kx
      p[i+1]=.5+(p[i+1]-.5)*ky
    }
    this.degis=true
  }
  yaz(x,y,t,b,uzak){
    const i=this.n%N
    this.bas.setXYZW(i,x,y,t,b)
    this.v.setXYZW(i,this.R()*tam,uzak,this.R(),-10)
    this.n++;this.say=Math.min(N,this.n)
    this.degis=true
    return this.n-1
  }
  ekle(x,y,t,yildiz,basinc=.5) {
    const p=kis(.7+basinc*.64,.66,1.38)
    const i=this.yaz(x,y,t,(1.21+.64*this.R())*p,.24+this.R()*.62)
    for(let j=0;j<3;j++)this.yaz(x,y,t,(.51+this.R()**2*1.31)*p,1+this.R()**2.6*16)
    if(yildiz)this.parla(x,y,t)
    return i
  }
  parla(x,y,t){
    this.yaz(x,y,t,7+this.R()*3.7,.06)
    for(let j=0;j<16;j++)this.yaz(x,y,t,.55+this.R()**2*1.66,this.R()**1.5*28)
  }
  sil(i,j,t) {
    const alt=Math.max(0,this.n-N)
    for(let u=Math.max(i,alt);u<j;u++)if(this.v.getW(u%N)<0)this.v.setW(u%N,t)
    this.degis=true
  }
  ciz(t,W,s,el,y,alfa=1,hedef=null,k=1,x=0,v=0,parlak=1) {
    if(!this.say)return
    this.g.setDrawRange(0,this.say)
    if(this.degis) {
      for(const a of [this.bas,this.v]){
        a.clearUpdateRanges()
        a.addUpdateRange(0,this.say*4)
        a.needsUpdate=true
      }
      this.degis=false
    }
    this.r.getDrawingBufferSize(this.ekran)
    this.u.s.value.set(W,t,s,this.ekran.y/1000)
    this.u.cerceve.value.set(x,v,k,parlak)
    this.u.el.value.set(el.x-.5,el.y-.5)
    this.u.yavru.value.set(y.x*W,y.y*1000,alfa)
    this.r.setRenderTarget(hedef);this.r.render(this.s,kamera)
  }
}
