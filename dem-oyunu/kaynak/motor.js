import {kesintiDokusu} from './kesinti.js'
import {kupHazirla} from './kup.js'
import {kes,eksenler,lifler,kirisler} from './kirik.js'
import * as T from 'three'
import {kaynastir,tohumlu,yumusak} from './bicim.js'
import {yaprakDeseni} from './cinar.js'
import {denizDurumu} from './dalga.js'
import {dizinle,daralt} from './dizin.js'
import {isinTablosu} from './isin.js'
import ortak from './ortak.glsl'
import cevreV from './cevre.vert.glsl'
import cevreF from './cevre.frag.glsl'
import {bolgeDurum,bx,by,deniz,yon as eksen} from './harita.js'
import temelV from './nesne.vert.glsl'
import nesneHam from './nesne.frag.glsl'
import cepheV from './cephe.vert.glsl'
import cepheF from './cephe.frag.glsl'
import atki from './atki.glsl'
import ayV from './ay.vert.glsl'
import tasV from './tas.vert.glsl'
import askiV from './aski.glsl'
import gelgitV from './gelgit.glsl'
import omurga from './omurga.glsl'
import gemiV from './gemi.vert.glsl'
import vagonV from './vagon.vert.glsl'
import siglikV from './siglik.vert.glsl'
import siglikF from './siglik.frag.glsl'
import panelV from './panel.vert.glsl'
import ayF from './ay.frag.glsl'
import demF from './dem.glsl'
import {kureler} from './kureler.js'
import temasF from './temas.glsl'
import huzmeF from './huzme.glsl'
import gokHam from './gok.glsl'
import atmosferF from './atmosfer.glsl'
import kumulusF from './kumulus.glsl'
import yerF from './yeryuzu.glsl'
const gokF=gokHam.replace('/*YER*/',yerF)
import diyaframF from './diyafram.glsl'
import bulanikF from './bulanik.glsl'
import mercekF from './mercek.glsl'
import damlaV from './damla.vert.glsl'
import taneV from './tane.vert.glsl'
import taneF from './tane.frag.glsl'
import filmF from './film.glsl'

const nesneV=temelV.replace('/*CEVRE*/',cevreV+cepheV).replace('/*AY*/',gelgitV+ayV+askiV+tasV+omurga+gemiV+vagonV+panelV+siglikV)
const nesneF=nesneHam.replace('/*AY*/',ayF+demF+cepheF+siglikF)
const giris='#version 300 es\nprecision highp float;\nprecision highp int;\n'
const tamEkran=z=>`out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(uv*2.-1.,${z}.,1.);
}`
const perdeV=tamEkran(0)
const V=T.Vector3
const yon=new V(-.36,.525,-.93).normalize()
const tara=new T.Frustum(),isikAlani=new T.Frustum(),kure=new T.Sphere(), nokta=new V(), hedef=new V()
const kamera=new T.PerspectiveCamera(),gunes=new T.OrthographicCamera()
const vp=new T.Matrix4(),isik=new T.Matrix4()
const suVP=new T.Matrix4(),suDuzlemi=new T.Matrix4().makeScale(1,-1,1).setPosition(0,2*deniz,0)
const baz=new T.Matrix3()

export function motorOlustur(canvas,telefon){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  if(!gl)throw new Error('WebGL 2 gerekli')
  const hdr=!!gl.getExtension('EXT_color_buffer_float')
  gl.getExtension('OES_texture_float_linear')
  const genis=telefon?1024:2048
  let W=0,H=0,oran=1,ana,son,ara,yari,kucuk,parla,basla,ufak,ayna
  let u, draw=0,tri=0, kup=null,cekiliyor=false
  const set1=(ad,x)=>{if(u[ad])gl.uniform1f(u[ad],x)}
  const set2=(ad,x,y)=>{if(u[ad])gl.uniform2f(u[ad],x,y)}
  const set3=(ad,x,y,z)=>{if(u[ad])gl.uniform3f(u[ad],x,y,z)}
  const set4=(ad,x,y,z,w)=>{if(u[ad])gl.uniform4f(u[ad],x,y,z,w)}
  const mat=(ad,m)=>{if(u[ad])gl.uniformMatrix4fv(u[ad],false,m.elements)}
  const bagla=(ad,d,i)=>{
    if(!u[ad])return
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,d);gl.uniform1i(u[ad],i)
  }
  function program(v,f){
    function compile(t,s){
      const sh=gl.createShader(t);gl.shaderSource(sh,giris+s)
      gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
      return sh
    }
    const p=gl.createProgram(),a=compile(gl.VERTEX_SHADER,v),b=compile(gl.FRAGMENT_SHADER,f)
    gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
    gl.deleteShader(a);gl.deleteShader(b)
    const l={},adet=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)
    for(let i=0;i<adet;i++){
      const inf=gl.getActiveUniform(p,i)
      for(let j=0;j<inf.size;j++){
        const ad=inf.name.replace('[0]','['+j+']')
        l[ad]=gl.getUniformLocation(p,ad)
      }
    }
    return ()=>{u=l;gl.useProgram(p)}
  }
  const duz=program(nesneV,ortak+cevreF+nesneF)
  const karanlik=program(nesneV,`in vec2 doku;
  in vec4 ozellik;
  uniform sampler2D yaprak;
  uniform vec4 delik;
  in vec3 dunya;
  void main(){
    if(dunya.y>1.07&&delik.w<.89){
      float maske=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      if(maske>smoothstep(.31,.89,delik.w))discard;
    }
    if(abs(ozellik.z-14.)<.1&&texture(yaprak,doku).a<.39)discard;
  }`)
  const gok=program(tamEkran(1),ortak+gokF)
  const bulutlariTara=program(perdeV,ortak+kumulusF)
  const atmosferiTara=program(perdeV,ortak+atmosferF)
  const temas=program(perdeV,ortak+temasF)
  const huzme=program(perdeV,ortak+huzmeF)
  const mercek=program(perdeV,ortak+mercekF)
  const ciftMercek=program(perdeV,ortak+"\n#define CIFT\n"+mercekF)
  const diyafram=program(perdeV,ortak+diyaframF)
  const bulanik=program(perdeV,bulanikF)
  const taneler=program(taneV.replace('/*DAMLA*/',omurga+askiV+gelgitV+damlaV+atki),ortak+taneF)
  const film=program(perdeV,ortak+filmF)
  const tekli=[gl.COLOR_ATTACHMENT0],ikili=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]
  const bos=new Float32Array(4)
  const tex=gl.TEXTURE_2D
  const gececek=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_CUBE_MAP,gececek)
  for(let i=0;i<6;i++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([10,10,10,255]))
  gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.bindTexture(gl.TEXTURE_CUBE_MAP,null)
  function doku(w,h,depth=false,pcf=false,data=null){
    const t=gl.createTexture()
    gl.bindTexture(tex,t)
    const mod=depth&&!pcf?gl.NEAREST:gl.LINEAR
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,mod)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,mod)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,data?gl.REPEAT:gl.CLAMP_TO_EDGE)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,data?gl.REPEAT:gl.CLAMP_TO_EDGE)
    if(depth)gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    else if(!hdr||data)gl.texImage2D(tex,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
    else gl.texImage2D(tex,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null)
    if(data){
      gl.generateMipmap(tex)
      gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }
    if(pcf){
      gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
      gl.texParameteri(tex,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
    }
    return t
  }
  function tampon(w,h,depth=false,shadow=false){
    const f=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,f)
    let renk,derin
    if(!shadow){
      renk=doku(w,h)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,renk,0)
    }else{
      gl.drawBuffers([gl.NONE])
      gl.readBuffer(gl.NONE)
    }
    if(depth){
      derin=doku(w,h,true,shadow)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,derin,0)
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Görüntü tamponu hazırlanamadı')
    return {f,w,h,renk,derin}
  }
  function hazirla(t){
    gl.bindFramebuffer(gl.FRAMEBUFFER,t?.f??null)
    gl.viewport(0,0,t?t.w:W,t?t.h:H)
  }
  const golge=tampon(genis,genis,true,true)
  const ras=tohumlu(347)
  const noise=doku(256,256,false,false,denizDurumu(Uint8Array.from({length:256*256*4},()=>ras()*256)))
  function bulutlar(en,oran,olustur){
    const yuk=en/oran
    const hedef=gl.createTexture()
    gl.bindTexture(tex,hedef)
    gl.texImage2D(tex,0,gl.RGBA8,en,yuk,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.REPEAT)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    const f=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,hedef,0)
    gl.viewport(0,0,en,yuk)
    gl.disable(gl.DEPTH_TEST)
    olustur()
    bagla('gurultu',noise,4)
    kare()
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.deleteFramebuffer(f)
    gl.bindTexture(tex,hedef)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.generateMipmap(tex)
    return hedef
  }
  const katman=bulutlar(telefon?1536:3072,6,bulutlariTara)
  const atmosfer=bulutlar(telefon?1536:2560,2,atmosferiTara)
  function mercekKur(){
    const {w,h,data}=isinTablosu()
    const d=gl.createTexture()
    gl.bindTexture(tex,d)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texImage2D(tex,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.FLOAT,data)
    return d
  }
  function kot(v,n){
    const t=gl.createTexture()
    gl.bindTexture(tex,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texImage2D(tex,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,v)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
    return t
  }
  const {d20,d80}=bolgeDurum()
  const relief=kot(d20,1025),kiyilar=kot(d80,257)
  const yol=mercekKur()
  const yaprak=doku(1024,1024,false,false,new Uint8Array(yaprakDeseni().buffer))
  const kesinti=kesintiDokusu(gl)
  const [semtDoku,ayDoku,yerDoku]=kureler(gl,doku,genis)
  const gruplar=new Map()
  function ekle(ad,g){
    const b=kaynastir(g)
    if(ad==='akinti'||ad==='siglik')b.cam=true
    if(ad==='saksi'||ad==='saksiAz'){
      for(let j=12;j<b.veri.length;j+=19)if(b.veri[j]===6)b.veri[j+1]=60
    }
    if(ad==='bardak'||ad==='tabak')yukle(ad+'Parca',kes(ad,b),1)
    const ahsap=ad==='masa'||ad==='simit'
    if(ahsap)eksenler(ad,b)
    if(ad==='masa')lifler(b)
    if(ad==='iskele')kirisler(b)
    yukle(ad,b,ad==='iskele'?1:ahsap?2:ad==='tramvay'?3:ad.startsWith('galata')&&ad!=='galataKoprusu'?4:ad.startsWith('kopru')?5:ad==='tabak'?6:ad==='vapur'||ad==='vapurAz'?7:ad==='verici'?8:ad==='uydu'?11:0)
  }
  function yukle(ad,b,eksen){
    dizinle(ad,b)
    const blok=daralt(b)
    const vao=gl.createVertexArray()
    gl.bindVertexArray(vao)
    const geo=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,geo);gl.bufferData(gl.ARRAY_BUFFER,b.veri,gl.STATIC_DRAW)
    let k=0
    ;[3,3,4,4,blok.merkez?3:0,blok.doku?2:0].forEach((n,i)=>{
      if(!n)return
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,blok.adim*4,k*4)
      k+=n
    })
    if(b.dizin){
      const ortak=gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ortak)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b.dizin,gl.STATIC_DRAW)
      b.tur=b.dizin.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
      delete b.dizin
    }
    const ins=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,ins)
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(i+6);gl.vertexAttribPointer(i+6,4,gl.FLOAT,false,16*4,i*16);gl.vertexAttribDivisor(i+6,1)
    }
    gl.bindVertexArray(null)
    delete b.veri
    const golgeli=!(b.cam||ad==='yer'||ad==='deniz'||ad.startsWith('arazi'))
    const genisR=b.r+b.odak.length()
    gruplar.set(ad,{...b,ad,eksen,vao,ins,adet:0,golgeAdet:0,genisR,golgeli,matris:new Float32Array(16*16)})
  }
  function boyut(w,h){
    W=canvas.width=w;H=canvas.height=h;oran=W/H
    for(const t of [ana,son,ara,yari,kucuk,parla,basla,ufak,ayna]){
      if(!t)continue
      if(t.renk)gl.deleteTexture(t.renk)
      if(t.on)gl.deleteTexture(t.on)
      if(t.derin)gl.deleteTexture(t.derin)
      gl.deleteFramebuffer(t.f)
    }
    ana=tampon(W,H,true)
    ana.on=gl.createTexture()
    gl.bindTexture(tex,ana.on)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texImage2D(tex,0,gl.R8,W,H,0,gl.RED,gl.UNSIGNED_BYTE,null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,tex,ana.on,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Ön düzlem hazırlanamadı')
    son=tampon(W,H)
    ayna=tampon(W>>1,H>>1,true)
    ara=tampon(W>>1,H>>1)
    yari=tampon(Math.ceil(W/3),Math.ceil(H/3))
    kucuk=tampon(W>>2,H>>2)
    parla=tampon(W>>2,H>>2)
    basla=tampon(W>>3,H>>3)
    ufak=tampon(W>>4,H>>4)
    hazirla()
  }
  function sec(s){
    const d=s.cap, e=s.kamera, G=s.kadraj||d
    nokta.set(s.x,s.y,s.z)
    const mes=e.uzak*d
    const f=e.egim,si=Math.sin(e.don),co=Math.cos(e.don)
    hedef.set(e.x,e.y,e.z)
    kamera.aspect=oran;kamera.fov=e.fov
    kamera.near=G*.16;kamera.far=Math.max(130,G*130)
    kamera.position.set(hedef.x+si*mes*Math.cos(f),hedef.y+mes*Math.sin(f),hedef.z+co*mes*Math.cos(f))
    kamera.lookAt(hedef)
    if(e.yat)kamera.rotateZ(e.yat)
    kamera.updateProjectionMatrix();kamera.updateMatrixWorld()
    vp.multiplyMatrices(kamera.projectionMatrix,kamera.matrixWorldInverse)
    tara.setFromProjectionMatrix(vp)
    const yar=G*(oran<1?7.25:5.7)
    gunes.left=gunes.bottom=-yar;gunes.right=gunes.top=yar;gunes.near=G*.15;gunes.far=yar*8
    gunes.position.copy(hedef).addScaledVector(yon,4*yar)
    gunes.lookAt(hedef)
    gunes.updateProjectionMatrix();gunes.updateMatrixWorld()
    isik.multiplyMatrices(gunes.projectionMatrix,gunes.matrixWorldInverse)
    isikAlani.setFromProjectionMatrix(isik)
    const t=Math.tan(e.fov*Math.PI/360)
    baz.set(
      co*oran*t,-si*Math.sin(f)*t,-si*Math.cos(f),
      0,Math.cos(f)*t,-Math.sin(f),
      -si*oran*t,-co*Math.sin(f)*t,-co*Math.cos(f))
    if(e.yat){
      // Arka plan ışınları da kamera ile aynı eksen çevresinde döner.
      const a=kamera.matrixWorld.elements
      baz.set(a[0]*oran*t,a[4]*t,-a[8],
              a[1]*oran*t,a[5]*t,-a[9],
              a[2]*oran*t,a[6]*t,-a[10])
    }
    const onu=Math.max(.3*d,-nokta.clone().applyMatrix4(kamera.matrixWorldInverse).z)
    nokta.project(kamera)
    s.hx=(nokta.x+1)*.5;s.hy=(1-nokta.y)*.5
    s.hr=d*.5/(2*t*onu)
    s.ex=s.ey=s.er=0
    if(s.esCap>0){
      nokta.set(s.esX,s.esY,s.esZ).applyMatrix4(kamera.matrixWorldInverse)
      const on=-nokta.z
      if(on>.56*s.esCap){
        nokta.applyMatrix4(kamera.projectionMatrix)
        s.ex=(nokta.x+1)*.5;s.ey=(nokta.y+1)*.5
        s.er=s.esCap*.25/(t*on)
        const ger=-nokta.set(s.x,s.y,s.z).applyMatrix4(kamera.matrixWorldInverse).z
        if(s.tutus>=0)s.hr+=yumusak(0,.48,s.t-s.tutus)*(d*.25/(t*ger)-s.hr)
      }
    }
  }
  function koy(ad,x,y,z,yaw=0,sx=1,sy=sx,sz=sx,a=0,id=0,m=0,boy=1,itme=0,rx=0,rz=0,zemin=y){
    const b=gruplar.get(a>0&&(ad==="bardak"||ad==="tabak")?ad+"Parca":ad)
    if(!b||a>=1)return
    kure.center.set(x,y+b.odak.y*sy,z)
    const kat=Math.max(sx,sy,sz)
    kure.radius=b.r*kat
    if(cekiliyor){
      if(ad!=='masa'&&ad!=='yer'&&x*x+z*z<.292)return
    }else if(a===0&&!tara.intersectsSphere(kure))return
    let f=b.matris,k=b.adet*16
    if(f.length<=k){const y=new Float32Array(f.length*2);y.set(f);b.matris=f=y}
    // Işığın görmediği binaları gölge geçişinden çıkar. Aynı tampondaki
    // ilk örnekler iki geçişte de kullanılır. Eğilen ve parçalanan gövde
    // için durağan sınır geçersiz olduğundan o örnekler daima öndedir.
    if(b.golgeli&&!cekiliyor){
      kure.center.y=y
      kure.radius=b.genisR*kat+.091
      if(a>0||itme>0||isikAlani.intersectsSphere(kure)){
        const j=16*b.golgeAdet++
        if(j!==k){f.copyWithin(k,j,j+16);k=j}
      }
    }
    f[k++]=x;f[k++]=y;f[k++]=z;f[k++]=yaw
    f[k++]=sx;f[k++]=sy;f[k++]=sz;f[k++]=a
    f[k++]=id;f[k++]=m;f[k++]=boy;f[k++]=itme
    f[k++]=rx;f[k++]=rz;f[k++]=zemin;f[k++]=b.eksen
    b.adet++
  }
  const izler=[]
  const taneSay=[0,124,87,93,145,128,52,53,32,212,189,205,88,53,2224,1600,416,154,724,2410,1440,4821,1016,6500,382,544,177,0,0,320]
  function toz(tip,x,y,z,boy,id,t,oran=1,r=1,g=.77,b=.55,a=1){
    let buf=izler[tip]
    if(!buf){
      const vao=gl.createVertexArray()
      gl.bindVertexArray(vao)
      const vbo=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
      for(let i=0;i<3;i++){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16)
        gl.vertexAttribDivisor(i,1)
      }
      gl.bindVertexArray(null)
      izler[tip]=buf={vao,vbo,n:0,arr:new Float32Array(12*48)}
    }
    if(buf.n>=48)return
    const f=buf.arr
    let k=buf.n++*12
    f[k++]=x;f[k++]=y;f[k++]=z;f[k++]=boy
    f[k++]=tip;f[k++]=id;f[k++]=t;f[k++]=oran
    f[k++]=r;f[k++]=g;f[k++]=b;f[k++]=a
  }
  function serp(){
    for(let i=1;i<izler.length;i++){
      const b=izler[i];if(!b?.n)continue
      gl.bindVertexArray(b.vao)
      gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo)
      gl.bufferData(gl.ARRAY_BUFFER,b.arr,gl.DYNAMIC_DRAW,0,b.n*12)
      gl.drawArraysInstanced(gl.TRIANGLES,0,taneSay[i]*6,b.n)
      draw++;tri+=2*taneSay[i]*b.n
      b.n=0
    }
    gl.bindVertexArray(null)
  }
  // Yalnız üzerinde çizim olan grupları renk, yansıma ve gölge
  // geçişlerinde dolaş. Görünür sıra ilk kurulumdaki gibi kalır.
  const etkin=[]
  let golgeGerek=false
  function gonder(){
    etkin.length=0
    golgeGerek=false
    let n=0
    for(const b of gruplar.values()){
      if(!b.adet)continue
      etkin.push(b)
      // Ay kabuğu, iç katmanlar ve toz kendi ışıklarını hesaplar.
      // Tek başlarına kaldıklarında gölge dokusunu hiçbir yüzey okumaz.
      if(b.ad!=='ay'&&b.ad!=='regolit')golgeGerek=true
      n+=b.adet
      gl.bindBuffer(gl.ARRAY_BUFFER,b.ins)
      gl.bufferData(gl.ARRAY_BUFFER,b.matris,gl.DYNAMIC_DRAW,0,b.adet*16)
    }
    return n
  }
  function bas(cam=false,isGolge=false,su=false){
    for(const b of etkin){
      const say=isGolge?b.golgeAdet:b.adet
      if(!say||b.cam!==cam||(su&&b.ad==="deniz"))continue
      gl.bindVertexArray(b.vao)
      if(b.tur)gl.drawElementsInstanced(gl.TRIANGLES,b.n,b.tur,0,say)
      else gl.drawArraysInstanced(gl.TRIANGLES,0,b.n,say)
      draw++;tri+=b.n*say/3
    }
    gl.bindVertexArray(null)
  }
  function kare(){gl.drawArrays(gl.TRIANGLES,0,3);draw++}
  function yumusat(from,to,k,esik=0){
    hazirla(to);bulanik()
    bagla('kaynak',from.renk,0)
    set2('adim',k/from.w,k/from.h);set1('esik',esik)
    kare()
  }
  const zamanlayici=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  let sorgu,kat=0,yap=0,sureler=[0,0,0,0]
  function sayac(bolum){
    if(!zamanlayici||yap!==0||kat!==bolum)return
    sorgu=gl.createQuery();gl.beginQuery(zamanlayici.TIME_ELAPSED_EXT,sorgu);yap=1
  }
  function kapat(){
    if(yap!==1)return
    gl.endQuery(zamanlayici.TIME_ELAPSED_EXT);yap=2
  }
  function goster(s,sira){
    const ilk=performance.now()
    if(yap===2&&gl.getQueryParameter(sorgu,gl.QUERY_RESULT_AVAILABLE)){
      if(!gl.getParameter(zamanlayici.GPU_DISJOINT_EXT)){
        const t=gl.getQueryParameter(sorgu,gl.QUERY_RESULT)/1e6
        sureler[kat]=Math.round(100*(sureler[kat]?sureler[kat]*.84+t*.16:t))/100
      }
      gl.deleteQuery(sorgu);yap=0;kat=(kat+1)%4
    }
    let yuzeyVar=true
    draw=0;tri=0
    yon.set(-.36,.525-.44*(s.gece||0),-.93).normalize()
    if(s.cap>24000)yon.set(-.683,.533,.461).normalize()
    sec(s)
    kesinti.guncelle(s.sebeke)
    function ortaklar(){
      set4('devinim',s.donme,s.isi,s.acim,s.kamera.egim)
      set4('hava',s.gece||0,s.kamera.uzak,(s.su||0)*(1-.48*(s.asma||0)),s.uzay||0)
      set4('gokDurum',s.irtifa,s.sehirKopu,s.havaKopu,s.son)
      bagla('ayDoku',ayDoku,12);bagla('yerDoku',yerDoku,13);bagla('disDunya',son.renk,14);bagla('semtDoku',semtDoku,15)
      set4('yeryuzu',bx,by,Math.cos(eksen),Math.sin(eksen))
      set4('vapurIz',s.vx1||0,s.vz1||0,s.va||0,s.viz||0)
      set1('vapurYas',s.vapurYas)
      bagla('sebeke',kesinti.ad,5)
      bagla('relief',relief,8);bagla('kiyilar',kiyilar,9)
      if(u['yukIz[0]']){
        for(let i=0;i<5;i++){
          const o=s.gecenGemiler[i].o
          set4('yukIz['+i+']',o.x,o.z,o.a,o.s*(1-yumusak(.2,1.3,s.t-o.bas)))
        }
      }
      set4('bardak',s.cx,s.cz,s.askida,s.cay);set1('zaman',s.t);set4('delik',s.x,s.y,s.z,s.cap)
      set4('anaDelik',s.x,s.y,s.z,s.cap)
      set4('diger',s.esX,s.esY,s.esZ,s.esCap)
      set1('karsiSu',s.esSu)
      if(s.esCap>0){
        const an=s.t-s.esBas
        const birikim=yumusak(.47,1.23,an)*(1-yumusak(2.04,3.57,an))
        set1('esIsik',birikim*(.65+.43*s.esAtim+1.42*Math.exp(-((an-2.152)**2)*49.)))
      }
      set4('cephe',s.vurusX,s.vurusZ,s.dalgaYasi,s.dalgaS||1)
      set2('vagon',s.tramz,s.tramYas)
      set2('yanCay',s.solCay,s.sagCay)
      set4('sofra',s.tabak,s.solTabak,s.sagTabak,s.simit)
      set3('kamera',kamera.position.x,kamera.position.y,kamera.position.z)
      set3('gunes',yon.x,yon.y,yon.z);set2('ekran',W,H)
      set4('akim',s.ters,s.darbe,s.hiz,yuzeyVar?0:1)
      bagla('gurultu',noise,4);bagla('yaprak',yaprak,7)
      bagla('kumulus',katman,2)
      bagla('bulutDoku',atmosfer,10)
      if(u.odakBulut)set1('odakBulut',(telefon?1536:2560)*Math.tan(kamera.fov*Math.PI/360)/(Math.PI*H))
      if(u.ortamKupu){
        gl.activeTexture(gl.TEXTURE0+11)
        gl.bindTexture(gl.TEXTURE_CUBE_MAP,kup||gececek)
        gl.uniform1i(u.ortamKupu,11)
        set1('kupa',cekiliyor?0:1)
      }
    }
    if(!kup){
      cekiliyor=true
      sira(koy,()=>{})
      gonder()
      hazirla(golge);gl.clear(gl.DEPTH_BUFFER_BIT)
      kup=kupHazirla(gl,hdr,telefon,(m,taban,p,en)=>{
        gl.disable(gl.DEPTH_TEST)
        gok();ortaklar();gl.uniformMatrix3fv(u.bakis,false,taban.elements);kare()
        gl.enable(gl.DEPTH_TEST)
        duz();ortaklar();mat('vp',m);mat('isik',isik)
        set3('kamera',p.x,p.y,p.z)
        set2('ekran',en,en);set1('suGecis',0)
        bagla('yansiyan',ayna.renk,10)
        bagla('golge',golge.derin,3);set1('texel',1/genis)
        bagla('kirilim',ara.renk,6)
        bas()
      })
      cekiliyor=false
    }
    for(const b of etkin)b.adet=b.golgeAdet=0
    sira(koy,toz)
    yuzeyVar=gonder()>0
    sayac(0)
    if(golgeGerek){
      hazirla(golge)
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.POLYGON_OFFSET_FILL)
      gl.polygonOffset(1.3,1.5)
      karanlik();ortaklar();mat('vp',isik);bas(false,true)
      gl.disable(gl.POLYGON_OFFSET_FILL)
    }
    kapat();sayac(1)
    const G=s.kadraj||s.cap
    const yansima=G>6&&G<1680
    if(yansima){
      suVP.multiplyMatrices(vp,suDuzlemi)
      hazirla(ayna)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.frontFace(gl.CW)
      duz();ortaklar();mat('vp',suVP);mat('isik',isik)
      set3('kamera',kamera.position.x,2*deniz-kamera.position.y,kamera.position.z)
      set1('suGecis',-1)
      bagla('yansiyan',kucuk.renk,10)
      bagla('golge',golge.derin,3);set1('texel',1/genis)
      bagla('kirilim',ara.renk,6)
      bas(false,false,true)
      gl.frontFace(gl.CCW)
    }
    hazirla(ana)
    gl.drawBuffers(ikili)
    gl.clearBufferfv(gl.COLOR,1,bos)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.drawBuffers(tekli)
    gl.disable(gl.DEPTH_TEST)
    const gecis=s.cap>1800&&s.cap<14450
    if(gecis){
      // Yükselirken yüzey renginin Dünya'ya geçiş için bu dokuya ihtiyacı var.
      hazirla(son)
      gok();ortaklar();gl.uniformMatrix3fv(u.bakis,false,baz.elements);kare()
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,ana.f)
      gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST)
      hazirla(ana)
    }
    gl.enable(gl.DEPTH_TEST)
    gl.drawBuffers(ikili)
    if(yuzeyVar){
      duz();ortaklar();mat('vp',vp);mat('isik',isik)
      set1('suGecis',yansima?yumusak(6,14,G)*(1-yumusak(855,1680,G)):0)
      bagla('yansiyan',ayna.renk,10)
      bagla('golge',golge.derin,3);set1('texel',1/genis)
      bagla('kirilim',ara.renk,6)
      bas()
    }
    if(!gecis){
      // Önündeki yüzeyler çizildikten sonra yalnız sonsuzdaki pikseller
      // gökyüzüne ait. Cam ve parçacıklar bundan sonra çizilir.
      gl.drawBuffers(tekli);gl.depthFunc(gl.EQUAL)
      gok();ortaklar();gl.uniformMatrix3fv(u.bakis,false,baz.elements);kare()
      gl.depthFunc(gl.LESS);gl.drawBuffers(ikili)
    }
    gl.disable(gl.DEPTH_TEST)
    kapat();sayac(2)
    // Parçacıklar derinlik yazmıyor. Başka bir yüzey yoksa gölge
    // ve temas tam saydam, alan derinliği de tüm gökte aynı.
    if(yuzeyVar){
      hazirla(ara);temas();ortaklar()
      bagla('sahne',ana.renk,0);bagla('derin',ana.derin,1)
      set4('odak',kamera.near,1-kamera.near/kamera.far,2*Math.tan(kamera.fov*Math.PI/360),0)
      kare()
    }
    hazirla(ana);gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false)
    if(yuzeyVar){
      duz();bagla('kirilim',ara.renk,6);bagla('golge',golge.derin,3)
      mat('vp',vp);bas(true)
    }
    gl.drawBuffers(tekli)
    taneler();ortaklar();mat('vp',vp);set1('atim',s.darbe);serp()
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    // Saydam gövdenin arkasındaki sandalye netlik düzlemini
    // belirlemesin. Işık birleştirildikten sonra öndeki camı da ölç.
    if(G<.63){
      gl.drawBuffers([gl.NONE])
      karanlik();ortaklar();mat('vp',vp)
      bas(true)
      gl.drawBuffers(tekli)
    }
    gl.disable(gl.DEPTH_TEST)
    const kosu=s.kacis>=0?yumusak(.046,.275,s.t-s.kacis)*yumusak(.935,.461,s.t-s.kacis):0
    // Açılışta bardağın yanı sıra karşı sandalyedeki tekir de seçilsin.
    const aciklik=.0051-.0071*(s.kamera.acilis||0)-.0081*kosu-.00243*s.galataBak*(1.-s.su)-.00358*s.su*yumusak(29.,49.,G)*yumusak(132.,75.,G)*yumusak(.27,.055,s.kamera.egim)-.00258*yumusak(94,227,G)-.00207*s.uzay+.0094*(1-yumusak(.095,1.25,G))+.003*yumusak(1.5,7,G)*(1-yumusak(27,76,G))
    // Bulanma yarıçapı üst sınırda bile diyaframın .83 piksel
    // eşiğinin altındaysa tüm örnekler saydamdır.
    const net=H*.94*aciklik<=.8299
    if(!net){
      yumusat(ana,kucuk,1.56)
      hazirla(yari);diyafram();ortaklar()
      bagla('resim',kucuk.renk,0);bagla('derin',ana.derin,1)
      set4('odak',kamera.near,1-kamera.near/kamera.far,s.kamera.uzak*s.cap,aciklik)
      kare()
    }
    if(s.cap>.33&&s.cap<11.76){
      // Son birleşimden sonra aynı tampon ışık halesi için boşalır.
      hazirla(parla);huzme();ortaklar()
      gl.uniformMatrix3fv(u.bakis,false,baz.elements)
      mat('isik',isik);set2('yakin',kamera.near,1-kamera.near/kamera.far)
      bagla('derin',ana.derin,1);bagla('golge',golge.derin,3)
      kare()
    }
    kapat();sayac(3)
    hazirla(son)
    const parlama=s.dalgaAk===0?-1:s.dalgaYasi
    if(s.er>0||parlama>=0)ciftMercek();else mercek()
    ortaklar()
    set1('ayYasi',s.ayYasi)
    set4('madde',s.dem,s.kor,s.celik,s.tas)
    bagla('sahne',ana.renk,0);bagla('derin',ana.derin,1);bagla('pus',yari.renk,2);bagla('isin',yol,5);bagla('temas',ara.renk,6)
    bagla('onDuzlem',ana.on,7);bagla('isikYolu',parla.renk,8)
    // Son turda hayatta kalacak mercek sabit kalır. Küçük olanın
    // diski içeri kıvrılır. Merkezle beraber rengini de taşı.
    const mavi=s.kayip||(s.yorunge>.806&&s.er>0&&s.esCap>s.cap)
    if(mavi&&s.er>0){
      const yut=yumusak(.859,.998,s.yorunge)
      set3('merkez',s.ex,s.ey,s.er*H*(1+.108*yut))
      set4('esMerkez',s.hx,1-s.hy,s.hr*H*(1-.71*yut),s.esAtim)
    }else{
      const buyu=s.kayip?
        (1.108*s.sonEsCap+(Math.hypot(s.sonCap,s.sonEsCap)-1.108*s.sonEsCap)*yumusak(0,.52,s.dalgaYasi))/s.cap:1
      set3('merkez',s.hx,1-s.hy,s.hr*H*buyu)
      set4('esMerkez',s.ex,s.ey,s.er*H,s.esAtim)
    }
    set1('maviKalir',mavi?1:0);set1('esTon',s.esTon||0);set1('aclik',s.acGor||0)
    set4('birlik',s.yorunge,parlama,s.aciC,s.esBas<0?0:s.t-s.esBas)
    set4('odak',kamera.near,1-kamera.near/kamera.far,s.kamera.uzak*s.cap,net?0:aciklik)
    kare()
    yumusat(son,kucuk,1.59,.84);yumusat(kucuk,parla,1.47);yumusat(parla,basla,1.67);yumusat(basla,ufak,1.64)
    hazirla();film();ortaklar()
    bagla('kaynak',son.renk,0);bagla('par',parla.renk,1);bagla('hale',ufak.renk,2)
    kare()
    kapat()
    return {cagri:draw,ucgen:tri,gpu_ms:zamanlayici?sureler:null,cpu_ms:Math.round(100*(performance.now()-ilk))/100}
  }
  function yansit(x,y,z){
    nokta.set(x,y,z).project(kamera)
    return [(nokta.x+1)*.5,(1-nokta.y)*.5,nokta.z]
  }
  function yuzey(u,v,y,d,s){
    const p=kamera.position
    const q=nokta.set(u*2-1,1-v*2,.5).unproject(kamera).sub(p).normalize()
    // Göz su seviyesine inince yatay düzlem ekranı arkadan keser.
    // Deliğin içinden geçen düzlemi göz yönüne yatır, merkeze yapılan
    // dokunuşun konumu sabit kalırken sağ ve sol korunur.
    const m=kamera.matrixWorld.elements
    const yatay=(p.x-s.x)*m[8]+(p.z-s.z)*m[10]
    const dik=p.y-y
    const egim=Math.max(0,.36-dik/Math.max(d*.2,yatay))
    const k=-q.y-egim*(m[8]*q.x+m[10]*q.z)
    const t=Math.min(34*d,(dik+egim*yatay)/Math.max(.018,k))
    return {x:p.x+t*q.x,z:p.z+t*q.z}
  }
  function gorunur(x,y,z,r){
    if(cekiliyor)return true
    kure.center.set(x,y,z);kure.radius=r
    return tara.intersectsSphere(kure)
  }
  return {ekle,boyut,goster,yansit,yuzey,gorunur}
}
