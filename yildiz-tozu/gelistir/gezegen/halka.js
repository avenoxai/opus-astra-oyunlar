import * as THREE from 'three';
import { rast } from './doku.js';

export const IC=1.112, DIS=2.382;
const kis=x=>Math.max(0,Math.min(1,x));
const miks=(a,b,x)=>a+(b-a)*x;

// İç, ana, dış ve çoban halkalarının optik yoğunlukları ve mineral karışımı.
// Bu kesit hem yüzey aydınlatmasına hem de yörüngedeki parçalaşmaya kaynak olur.
export function profilKur(n=8192) {
  const a=new Uint8Array(4*n);
  const R=rast(705);
  const taneler=Float32Array.from({length:n+4},()=>R());
  function ses(i,f){
    const j=i/f|0;
    const w=i/f-j;
    return miks(taneler[j],taneler[j+1],w*w*(3-2*w))-.5;
  }
  for(let i=0;i<n;i++){
    const r=IC+(DIS-IC)*(i+.5)/n;
    function kisim(a,b,w){
      return kis(Math.min((r-a)/w,(b-r)/w));
    }
    const c=kisim(1.117,1.474,.045),b=kisim(1.453,1.873,.010);
    const dis=kisim(1.932,2.229,.010),f=kisim(2.251,2.355,.048);
    let q=.33*c+.88*b+.65*dis+.19*f;
    q*=1.-.83*kisim(1.298,1.337,.003)-.60*kisim(1.502,1.544,.013)
         -.56*kisim(1.591,1.625,.009)-.55*kisim(1.753,1.776,.012)
         -.78*kisim(2.016,2.042,.006)-.91*kisim(2.124,2.144,.006)
         -.68*kisim(2.184,2.192,.001);
    // Hızlı titreşen ince çizgiler. Mip düzeyleri uzakta optik yoğunluğu korur.
    let tane=ses(i,2)*.16+ses(i,6)*.41+ses(i,14)*.29+ses(i,43)*.31+ses(i,136)*.31;
    const yarik=ses(i,14)*.79+ses(i,31)*.5+ses(i,147)*.36;
    q*=Math.max(.015,1.+tane-.89*kis((yarik-.287)*15));
    q+=.31*kisim(1.191,1.199,.002)+.55*kisim(1.363,1.373,.003)+.39*kisim(1.58,1.595,.006)
       +.33*kisim(1.843,1.853,.002)+.58*kisim(1.902,1.908,.001)
       +.36*kisim(1.967,1.98,.004)+.51*kisim(2.14,2.145,.002)
       +.61*kisim(2.279,2.29,.002)+.40*kisim(2.341,2.345,.0009);
    let altin=kis(.26+.50*b+.13*c+.21*f+.51*ses(i,196)+.31*ses(i,42)+.19*ses(i,14));
    let l=Math.max(.42,.84+.42*tane+.095*R());
    a[4*i]=255*kis(miks(.808,1.14,altin)*l);
    a[4*i+1]=255*kis(miks(.915,.926,altin)*l);
    a[4*i+2]=255*kis(miks(1.05,.638,altin)*l);
    a[4*i+3]=255*kis(q);
  }
  const doku=new THREE.DataTexture(a,n,1,THREE.RGBAFormat);
  doku.generateMipmaps=true;
  doku.minFilter=THREE.LinearMipmapLinearFilter;
  doku.magFilter=THREE.LinearFilter;
  doku.needsUpdate=true;
  return doku;
}

export const ISIK=/* glsl */`
const float PI=3.14159265, TAU=6.28318531;
const float IC=${IC.toFixed(4)}, DIS=${DIS.toFixed(4)};
uniform highp sampler2D uN, uHalka;
uniform vec3 uGun;
uniform float uT, uUcus, uAlfa, uGece;
vec3 gorunur(vec3 x){
  return pow(max(vec3(0.),1.-exp(-max(x,vec3(0.)))),vec3(.463));
}
vec4 halka(float r) { return texture(uHalka,vec2((r-IC)/(DIS-IC),.5)); }
float golge(vec3 p){
  // Taneler gezegenin yarı gölgesinden geçerken yumuşakça kararır.
  float a=dot(p,uGun);
  float h=length(p-min(a,0.)*uGun);
  return mix(.045,1.,smoothstep(.956,1.045,h));
}
`;

export function halkaKur(u) {
  const geo=new THREE.RingGeometry(IC,DIS,640,1).rotateX(-Math.PI*.5);
  const m=new THREE.ShaderMaterial({
    uniforms:u,glslVersion:THREE.GLSL3,transparent:true,side:THREE.DoubleSide,
    depthWrite:false,forceSinglePass:true,
    vertexShader:`
      out vec3 wp;
      void main(){
        wp=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      precision highp float;
      in vec3 wp;
      out vec4 o;
      ${ISIK}
      void main(){
        float r=length(wp);
        vec3 d=wp-cameraPosition;
        float l=length(d);
        vec3 g=d/l;
        vec4 h=halka(r);
        float az=atan(wp.x,wp.z)/TAU;
        float a=az-uT*.0047*pow(r,-1.5);
        vec4 f=texture(uN,vec2(a*27.,r*7.77));
        vec4 k=texture(uN,vec2(a*181.,r*51.3)+vec2(.27,.73));
        float y=abs(g.y);
        float hiz=smoothstep(.41,.74,uUcus);
        float yakin=(1.-smoothstep(.18,1.1,l))*hiz;
        float yogun=h.a*(.78+.42*f.b+.13*(k.a-.5));
        float t=1.-pow(1.-clamp(yogun,0.,.995),.57/max(.19,y));
        float ince=textureLod(uHalka,vec2((r-IC)/(DIS-IC),.5),6.2).a;
        t=.943*t+.101*ince;
        float isik=golge(wp);
        // Alt yüzeyde dağınık ışık kalır. Tozun ileri saçılması
        // kameranın güneş tarafına yaklaştığı uçuşta artar.
        float taraf=mix(.31,1.,smoothstep(-.18,.11,cameraPosition.y));
        float sacil=pow(max(0.,dot(g,uGun)),3.);
        float pul=pow(smoothstep(.70,.97,k.a),3.);
        vec3 renk=h.rgb*h.rgb;
        renk*=.31+taraf*1.04+.62*sacil+yakin*1.38*pul;
        renk*=vec3(1.,.97,.89)*isik;
        renk+=vec3(.012,.025,.030)*(1.-isik);
        renk+=vec3(.036,.112,.114)*max(0.,1.55-r);
        // Piksellerin yerini kameraya yakın gerçek parçalar alır.
        t*=1.-yakin*(1.-.21*f.g)*.97;
        t*=smoothstep(.072,.41,l);
        t*=1.-smoothstep(.88,.978,uUcus);
        if(uGece>.5)renk=renk.brg*vec3(.61,.97,1.53)+vec3(.025,.039,.11)*k.a;
        o=vec4(gorunur(renk),uAlfa*t);
      }`
  });
  const halka=new THREE.Mesh(geo,m);
  halka.frustumCulled=false;
  halka.renderOrder=3;
  return halka;
}
