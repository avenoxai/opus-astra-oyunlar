import * as T from 'three'
import {sin,cos,tam,kis,yum} from './matematik.js'
import {gren} from './tabaka.js'
import pencere from '../varlik/pencere.json'
const kam=new T.Camera()
// Tek çağrıda tozun sıcak çekirdekleri, hareket çizgileri, haleleri ve yıldız parlamaları.
export class Isik {
  constructor(r) {
    this.r=r;this.s=new T.Scene()
    const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
    const ayar=(ad)=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(4*20000),4)
      a.setUsage(T.DynamicDrawUsage);g.setAttribute(ad,a);return a
    }
    this.a=ayar('yer');this.b=ayar('tane');this.c=ayar('tip')
    this.u={alan:{value:new T.Vector2(1778,1000)},mat:{value:new T.Vector4(1,0,0,1)}}
    const m=new T.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,vertexShader:`
      attribute vec4 yer, tane, tip;
      uniform vec2 alan;
      uniform vec4 mat;
      varying vec2 q;
      varying vec4 k,l;
      void main(){
        vec2 v=yer.zw;
        float hiz=length(v);
        v=hiz<.001?vec2(0.,1.):v/hiz;
        float c=tane.x, z=tane.w;
        q=position.xy*vec2(c*4.,4.*c+z);
        vec2 a=yer.xy + v*(q.y-z*tip.w) + vec2(v.y,-v.x)*q.x;
        vec2 p=mat.x*a+mat.yz;
        gl_Position=vec4(p/alan*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);
        k=vec4(tane.x,tane.y*mat.w,tane.z,z);l=tip;
      }`,
      fragmentShader:`varying vec2 q; varying vec4 k,l;
      void main(){
        float d=length(vec2(q.x,max(0.,abs(q.y)-k.w)));
        float f=1.-smoothstep(.18*k.x,k.x+.36,d);
        float e=exp(-d*1.24/k.x);
        float g=clamp((q.y+1.8*k.x+k.w)/(2.*k.w+k.x),0.,1.);
        float a=k.y*(f*(.35+.65*g)+.26*e);
        vec3 col=mix(l.rgb,vec3(1.,.98,.81),f*.51*k.z);
        gl_FragColor=vec4(col,min(1.,a));
      }`})
    this.g=g;this.o=new T.Mesh(g,m);this.o.frustumCulled=false;this.s.add(this.o)
  }
  ciz(a,alan,k=1,x=0,y=0,alfa=1) {
    const t=a.t
    this.u.mat.value.set(k,x,y,alfa);this.u.alan.value.set(alan,1000)
    let n=0
    for(let i=0;i<a.say;i++){
      const p=a.taneler[i],par=sin(p.faz+t*10.4)
      const l= Math.sqrt(p.vx*p.vx+p.vy*p.vy)
      const buyuk=p.tur===2?1:p.k>.931
      const gor=yum(0,.05,p.yas)*(1-yum(p.son*.68,p.son,p.yas))
      const alt=1-yum(a.d.i?963:886,a.d.i?1000:938,p.y)
      const alpha=kis((p.tur?.66:.29+p.k*.44+par*.19)*gor*alt)
      if(alpha<.005)continue
      this.a.setXYZW(n,p.x,p.y,p.vx,p.vy)
      this.b.setXYZW(n,Math.max(.6,p.boy)*(1+.17*par),alpha,p.k,Math.min(6.2,l*(p.tur?.0025:.0029)))
      const mavi=p.tur===4||p.nefes&&t-p.nefes<.67||p.isin&&p.yas<.77
      if(p.tur===5)this.c.setXYZW(n,.98,.92,.77,.26);else if(mavi)this.c.setXYZW(n,.24,.83,1,.67);else if(p.tur===3)this.c.setXYZW(n,1,.099,.04,.65);else this.c.setXYZW(n,1, .38+p.k*.42,.054+.28*p.k,.78)
      n++
      if(p.k>.69&&p.tur!==5){
        this.a.setXYZW(n,p.x,p.y,p.vx,p.vy)
        this.b.setXYZW(n,Math.max(3,p.boy*6),alpha*.071,.012,0)
        if(mavi)this.c.setXYZW(n,.07,.5,1,0);else this.c.setXYZW(n,1,.35,.04,0)
        n++
      }
      if(buyuk && par>.38) {
        for(let h=0;h<2;h++) {
          this.a.setXYZW(n,p.x,p.y,h?1:0,h?0:1)
          this.b.setXYZW(n,Math.max(.47,p.boy*.38),alpha*(par-.38)*1.26,p.k,p.boy*(h?2.3:3.7))
          this.c.setXYZW(n,1,.91,.65,0);n++
        }
      }
    }
    if(!a.d.i&&a.doluluk>0) {
      const sw=Math.max(865,alan*1.03),sh=sw*.182
      for(const [u,v,d,e,l] of pencere){
        if(d>.0068||v>.86||e<.012||u>.7&&u<.76&&v<.58) continue
        const p=alan*.5+(u-.5)*sw,q=924+(v-.959)*sh
        if(p<0||p>alan)continue
        const z=.5+.5*sin(u*5221+v*342)
        const o=(.27*z+.69*Math.abs(.748-u)*1.27)
        const a0=yum(o,o+.068,a.doluluk)*(.58+.35*z+.093*sin(t*4.+u*789))
        if(a0<.002)continue
        this.a.setXYZW(n,p,q,0,1)
        this.b.setXYZW(n,Math.max(.9,.48*d*sw),a0,.24,Math.max(.44,e*sh*.27))
        this.c.setXYZW(n,1,.51+.31*z,.135+.2*z,0);n++
        this.a.setXYZW(n,p,q,0,1)
        this.b.setXYZW(n,1.7+d*sw*1.53,.23*a0,0,0)
        this.c.setXYZW(n,1,.39,.055,0);n++
      }
    }
    for(const item of [this.a,this.b,this.c]){item.clearUpdateRanges();item.addUpdateRange(0,n*4);item.needsUpdate=true}
    this.g.instanceCount=n
    if(n)this.r.render(this.s,kam)
  }
}
// Çizgi boyunca uca, basınca ve yöne göre kesiti değişen tozlu tebeşir tabakası.
export class Izler {
  constructor(r){
    this.r=r; this.s=new T.Scene()
    const g=this.g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
    this.p=new T.InstancedBufferAttribute(new Float32Array(4*24000),4)
    this.f=new T.InstancedBufferAttribute(new Float32Array(4*24000),4)
    this.p.setUsage(T.DynamicDrawUsage);this.f.setUsage(T.DynamicDrawUsage)
    g.setAttribute('uc',this.p);g.setAttribute('b',this.f)
    const u=this.u={alan:{value:new T.Vector2()},mat:{value:new T.Vector4()},zaman:{value:0},ay:{value:0}}
    const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec4 uc,b;
      varying vec2 v,yer;
      varying vec4 iz;
      uniform vec2 alan;
      uniform vec4 mat;
      void main(){
        vec2 d=uc.zw-uc.xy;
        float l=length(d);
        d=l>.001?d/l:vec2(1.,0.);
        v=position.xy*vec2(.5*l+2.6*b.x,2.6*b.x);
        yer=(uc.xy+uc.zw)*.5+d*v.x+vec2(-d.y,d.x)*v.y;
        vec2 p=mat.x*yer+mat.yz;
        gl_Position=vec4(p/alan*vec2(2.,-2.)-vec2(1.,-1.),0.,1.);
        iz=vec4(l*.5,b.x,b.y,b.z);
      }`,fragmentShader:`
      varying vec2 v,yer;
      varying vec4 iz;
      uniform vec4 mat;
      uniform float zaman,ay;
      ${gren}
      void main(){
        vec2 a=yer*1.18;
        float g=ras(floor(a)),h=ras(floor(a*.6+13.1)), p=ras(floor(a*2.1));
        float d=length(vec2(max(abs(v.x)-iz.x,0.),v.y));
        float k=d/iz.y+(g-.5)*.31+(h-.5)*.24;
        float b=1.-smoothstep(.70,1.18,k);
        float tanecik=smoothstep(.77,.92,p)*(1.-smoothstep(.75,2.43,k));
        float y=clamp(b*(.54+.45*g+.15*h)+tanecik*.48,0.,1.);
        float ray=sin(yer.x*.032+yer.y*.051-zaman*4.);
        vec3 c=mix(vec3(1.,.96,.845),vec3(1.,.79,.37),ay*.57*(.7+.3*ray));
        gl_FragColor=vec4(c,y*mat.w);
      }`})
    const o=new T.Mesh(g,m);o.frustumCulled=false;this.s.add(o)
  }
  ciz(a,W,k=1,x=0,y=0,alfa=1){
    if(a!==this.once || this.son!==a.kare){
      let m=0
      for(const iz of a.izler){
        const n=iz.noktalar
        for(let j=0;j<Math.max(1,n.length-1)&&m<24000;j++){
          const p=n[j],q=n[j+1]||p
          this.p.setXYZW(m,p.x,p.y,q.x,q.y)
          const aci=Math.atan2(q.y-p.y,q.x-p.x)
          const w=a.d.kalin*(.34+.16*Math.abs(sin(aci+.77)))*(.75+.5*p.basinc)
          this.f.setXYZW(m,w,iz.t,j)
          m++
        }
      }
      this.g.instanceCount=m
      for(const a of [this.p,this.f]) {a.clearUpdateRanges();a.addUpdateRange(0,m*4);a.needsUpdate=true}
      this.once=a;this.son=a.kare
    }
    this.u.alan.value.set(W,1000);this.u.mat.value.set(k,x,y,alfa)
    this.u.zaman.value=a.t;this.u.ay.value=a.doluluk
    this.r.render(this.s,kam)
  }
}
