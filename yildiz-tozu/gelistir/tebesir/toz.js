// Tozlar çerçeve hızına bağlı değil, birim yol başına doğar.
// Her tanenin ilk itişini, sürüklenmesini, dönüşünü ve ömrünü saklıyoruz.
import * as T from 'three';

export const tozVS=/* glsl */`
uniform vec2 boyut;
uniform float zaman, gece, sabit, taban;
in vec4 ilk, it, tur;
out vec2 yer;
out vec4 ton;
flat out vec4 oz;
void main(){
  float yas=zaman-ilk.z;
  float son=it.w;
  if(yas<0. || yas>=son || son<=0.){
    gl_Position=vec4(2.,2.,0.,1.); return;
  }
  float olcek=tur.w;
  float f=yas/son;
  float boy=ilk.w;
  float cins=tur.x, r=tur.y, yay=tur.z;
  float s=0., a=0., parlak=1., gen=1.;
  float evre=r*6.283;
  float don=0., ger=0.;
  float gecis=1.-smoothstep(.31,1.,f);
  vec2 p=ilk.xy;
  if(cins<1.5){
    // İnce tanede hava direnci, iri kopukta parçalı serbest düşüş.
    float sure=it.z;
    float kay=sure*(1.-exp(-yas/sure));
    vec2 de=it.xy*kay;
    float yr;
    if(cins<.5){
      float dus=(365.+760.*yay)*sure;
      float t=4.33*yas;
      float e=1.-exp(-t);
      vec2 hava=sin(vec2(t*.81,t*.76)+ilk.xy/(88.*olcek));
      de+=e*(vec2(11.,5.)*hava+vec2(4.5,5.)*cos(evre+t+vec2(0.,2.)));
      de.y-=dus*(yas-kay);
      p+=de*olcek;
      float b=boy*olcek;
      s=max(.88,b+.45);
      a=(.52+.27*r)*min(1.,b*b+.20)*gecis;
      parlak=.69+.32*yay;
      don=evre*.6+f*3.;
    }else{
      float y0=max(0.,(ilk.y-taban)/olcek);
      float g=2460.+1300.*r;
      float h=it.y;
      float y=y0+yas*(h-yas*.5*g);
      float vy=h-yas*g;
      float t=(h+sqrt(h*h+2.*g*y0))/g;
      float kalan=yas-t;
      if(kalan>0. && y0>0. && taban>0.){
        vy=(g*t-h)*(.18+.19*yay);
        float ikinci=2.*vy/g;
        float sec=min(kalan,ikinci);
        y=sec*(vy-.5*g*sec);
        vy=kalan<ikinci?vy-g*sec:0.;
        de.x+=cos(evre)*35.*min(kalan,.16);
      }
      de.y=y-y0;
      p+=de*olcek;
      s=max(1.35,boy*olcek+.55);
      a=.94*(1.-smoothstep(.73,1.,f));
      don=evre+min(yas,t+.21)*(7.+22.*r);
      ger=min(1.2,abs(vy)*.0014*olcek/s);
      parlak=.79+.19*cos(don);
    }
  } else {
    // İnce bulutlar yukarıdan gelen hava ile ayrı hızlarda kıvrılır.
    float sure=it.z;
    float kay=sure*(1.-exp(-yas/sure));
    vec2 de=it.xy*kay;
    de.y-=(18.+32.*r)*(yas-kay);
    de.x+=9.*yas*cos(zaman*1.9+ilk.x/(105.*olcek));
    p+=de*olcek;
    gen=1.+2.9*(1.-exp(-f*3.4));
    s=boy*olcek*gen;
    a=(.073+.071*r)*gecis/gen*smoothstep(0.,.037,yas);
    don=evre+yas*(yay-.5)*2.;
    parlak=.97;
  }
  float c=cos(don), k=sin(don);
  yer=position.xy;
  vec2 v=s*vec2(c*yer.x-k*yer.y,k*yer.x+c*yer.y);
  v.y*=1.+ger;
  gl_Position=vec4(2.*(p+v)/boyut-1.,0.,1.);
  vec3 gun=mix(vec3(.992,.955,.854),vec3(.713,.837,1.),gece);
  ton=vec4(gun*parlak,a*sabit);
  oz=vec4(cins,r,f,gen);
}`;
export const tozFS=/* glsl */`
uniform highp sampler3D hacim;
in vec2 yer;
in vec4 ton;
flat in vec4 oz;
out vec4 renk;
void main(){
  float d=dot(yer,yer);
  vec3 rgb=ton.rgb;
  float a=ton.a;
  if(oz.x<.5){
    a*=1.-smoothstep(.035,.98,d);
  }else if(oz.x<1.5){
    float kenar=max(abs(yer.x-.14*yer.y)-.71,abs(yer.y+.19*yer.x)-.53);
    float k=max(kenar,d-.72);
    a*=1.-smoothstep(-.15,.18,k);
    rgb*=.88+.29*yer.y-.18*yer.x+.08*step(.19,k+.27);
  } else {
    if(d>1.)discard;
    vec3 z=vec3(yer*oz.w*1.63+oz.y*12.,oz.z*.82+oz.y)*.112;
    vec3 ip=textureLod(hacim,z,0.).rgb-.5;
    vec3 bul=textureLod(hacim,z*.31+ip*.024,0.).rgb-.5;
    a*=pow(max(0.,1.-d),1.6)*clamp(.44+.66*ip.x+.74*ip.y+1.34*bul.g+.51*bul.b,0.,1.6);
  }
  if(a<.00045)discard;
  renk=vec4(rgb,a);
}`;
const adet=3328;
export function tozKur(u){
  const geo=new T.InstancedBufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geo.setIndex([0,1,2,0,2,3]);
  const dizi=new Float32Array(adet*12);
  const buf=new T.InstancedInterleavedBuffer(dizi,12).setUsage(T.DynamicDrawUsage);
  for(const [ad,k] of [['ilk',0],['it',4],['tur',8]])geo.setAttribute(ad,new T.InterleavedBufferAttribute(buf,4,k));
  const m=new T.ShaderMaterial({
    uniforms:u,glslVersion:T.GLSL3,vertexShader:tozVS,fragmentShader:tozFS,
    depthTest:false,depthWrite:false,transparent:true
  });
  const ag=new T.Mesh(geo,m);
  ag.frustumCulled=false;
  ag.renderOrder=1;
  ag.visible=false;
  let son=0,olum=-1e3,artik=0;
  let tohum=6385167;
  const rast=()=>((tohum=Math.imul(1664525,tohum)+1013904223|0)>>>0)*2.3283064365386963e-10;
  function dog(x,y,z,olcek,vx,vy,vur,sil){
    const i=12*(son%adet);
    const a=rast()*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    const r=rast(),o=rast(),h=rast(),e=rast();
    const tur=h<(sil?.111:.033)?2:h>(sil?.994:.978)?1:0;
    const yuk=sil?3:r*2.3+2.5;
    const guc=(vur?520:170)*(o*o+.23);
    const itme=tur===2?.045:tur===1?.08+.24*r:.045+.14*e*e;
    const omur=tur===1?1.43+.41*o:tur===2?.36+.59*e:.34+1.12*o*o;
    const boy=tur===2?5.2+6.3*r:tur===1?1.09+1.82*e*e:.41+.74*e*e;
    dizi[i]=x+c*yuk*olcek;
    dizi[i+1]=y+s*yuk*olcek;
    dizi[i+2]=z;
    dizi[i+3]=boy;
    dizi[i+4]=c*guc+vx*itme;
    dizi[i+5]=s*guc+vy*itme-(sil?86:0);
    dizi[i+6]=tur===1?.39+r*.17:.051+.147*r;
    dizi[i+7]=omur;
    dizi[i+8]=tur;
    dizi[i+9]=rast();
    dizi[i+10]=rast();
    dizi[i+11]=olcek;
    olum=Math.max(olum,z+omur);
    son++;
  }
  function adim({t,dt,x,y,dx,dy,olcek,vur,kaldi,sur,sil,basinc,ac}){
    if(olum<t){ag.visible=false;son=0;}
    if(!(vur||kaldi||sur)||olcek<.08)return;
    const yol=Math.hypot(dx,dy)/olcek;
    const n=vur?(sil?62:158):kaldi?(sil?37:30):0;
    if(vur)artik=0;
    const miktar=sur?Math.min(570,artik+yol*(sil?.87:1.25)*(.76+.47*basinc)):0;
    const tam=Math.floor(miktar);
    artik=miktar-tam;
    if(tam+n<1)return;
    const v=1/Math.max(.006,dt)/olcek;
    const yakin=Math.min(1,2350/(yol*v*olcek+.01));
    const vx=dx*v*yakin,vy=dy*v*yakin;
    const c=Math.cos(ac),s=Math.sin(ac);
    const baslangic=son%adet;
    for(let k=0;k<n+tam;k++){
      const q=k<n?0:(k-n+rast())/tam;
      let px=x-dx*q,py=y-dy*q;
      if(sil){
        const b=(rast()-.5)*147;
        const d=(rast()>.82?1:-1)*(20+rast()*11);
        px+=(b*c-d*s)*olcek;
        py+=(b*s+d*c)*olcek;
      }
      dog(px,py,t-dt*q,olcek,vx,vy,vur&&k<n,sil);
    }
    geo.instanceCount=Math.min(adet,son);
    const ilk=Math.min(n+tam,adet-baslangic);
    if(ilk>0)buf.addUpdateRange(12*baslangic,12*ilk);
    if(n+tam>ilk)buf.addUpdateRange(0,12*(n+tam-ilk));
    buf.needsUpdate=true;
    ag.visible=true;
  }
  function temizle(){ag.visible=false;son=0;olum=-1e3;artik=0;buf.clearUpdateRanges();}
  return {ag,adim,temizle};
}
