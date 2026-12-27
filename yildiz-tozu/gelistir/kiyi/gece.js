import * as THREE from 'three';
import { rast } from './arazi.js';
import { SU_Y } from './su.js';

function noktalar(g,uniforms,vertexShader,fragmentShader) {
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms,vertexShader,fragmentShader,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  });
  const o=new THREE.Points(g,m);
  o.frustumCulled=false;
  return o;
}

// Gök küresindeki noktalar kamera döndüğünde gerçek gök yönünde kalır.
// Ufka doğru seyrelirler. Bir bölümü büyük bir daire çevresinde kümelenir.
function yildizlar(b) {
  const ras=rast(308),p=[],k=[];
  const n=new THREE.Vector3(.57717,-.73481,.35627).normalize();
  const a=new THREE.Vector3(-.02731,.41866,.90773).normalize();
  const e=new THREE.Vector3().crossVectors(a,n).normalize();
  const v=new THREE.Vector3();
  for(let i=0;i<6600;i++){
    const yol=i>=4100;
    if(!yol){
      const az=-1.85+3.7*ras(), h=ras(), r=Math.sqrt(1.-h*h);
      p.push(r*Math.sin(az),h,r*Math.cos(az));
    }else{
      const az=(ras()-.5)*2.85;
      const pay=(ras()+ras()+ras()+ras()-2)*(.044+.135*ras());
      v.copy(a).multiplyScalar(Math.cos(az)).addScaledVector(e,Math.sin(az));
      v.addScaledVector(n,pay).normalize();
      p.push(v.x,v.y,v.z);
    }
    k.push(ras(),ras(),ras(),yol?1:0);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('tohum',new THREE.Float32BufferAttribute(k,4));
  return noktalar(geo,{...b.gok,...b.U},`
    in vec4 tohum;
    uniform float uTa,uAy;
    uniform vec2 uEkran;
    uniform highp sampler2D uBulut;
    flat out vec3 isik;
    flat out float iz;
    void main() {
      vec4 k=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=vec4(k.xy,k.w,k.w);
      if(k.w<.08||position.y<.055){
        gl_Position=vec4(3.,3.,3.,1.);
        gl_PointSize=1.;
        return;
      }
      float h=position.y;
      float parlak=pow(tohum.x,8.)*(1.-.73*tohum.w);
      float hava=smoothstep(.064,.237,h);
      vec2 p=vec2(atan(position.x,position.z),h);
      float kat=textureLod(uBulut,p*vec2(.81,1.26)+.15,.55).b;
      float titresim=.81+.19*sin(tohum.y*231.+uTa*(1.6+tohum.z*3.1));
      float gen=clamp(uEkran.y/1080.,.69,1.46);
      float renk=tohum.y;
      vec3 c=mix(vec3(.34,.67,1.),vec3(.92,.96,1.),smoothstep(.24,.91,renk));
      c=mix(c,vec3(1.,.73,.37),smoothstep(.88,.993,renk));
      float guc=.015+.024*tohum.x+.41*parlak;
      guc*=mix(1.,.61*smoothstep(.21,.59,kat),tohum.w);
      isik=c*guc*titresim*mix(.36,1.,hava)*hava*uAy;
      iz=smoothstep(.68,.97,parlak);
      gl_PointSize=(2.65+2.13*parlak+5.4*iz)*gen;
    }`,`
    precision highp float;
    flat in vec3 isik;
    flat in float iz;
    out vec4 o;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float d=dot(p,p);
      float kalp=exp(-(5.6+16.*iz)*d);
      float pirlanti=exp(-29.*min(abs(p.x),abs(p.y))-4.1*d);
      float t=kalp+.16*iz*pirlanti;
      o=vec4(isik,t);
    }`);
}

// Dümen suyundaki ince yakamoz taneleri teknenin iz açısında yayılır.
// Her tanenin parladığı süre, su yüzeyinden yükselişine bağlıdır.
function serpinti(b,tekne) {
  const geo=new THREE.BufferGeometry();
  const n=1760,ras=rast(561),p=[],k=[];
  for(let i=0;i<n;i++){
    p.push(ras(),ras(),ras());
    k.push(ras(),ras(),ras(),ras());
  }
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('tohum',new THREE.Float32BufferAttribute(k,4));
  const nok=noktalar(geo,{...b.gok,...b.U,tekne:{value:tekne.matrixWorld}},`
    in vec4 tohum;
    uniform float uTa,uAy,uGecis,uDoluluk;
    uniform vec2 uEkran;
    uniform mat4 tekne;
    flat out vec3 isik;
    void main() {
      float m=fract(position.y+uTa*.025)*119.;
      float yon=position.x<.5?-1.:1.;
      float faz=fract(position.z+uTa*(.42+tohum.w*.64));
      float omur=4.*faz*(1.-faz);
      float iz=mix(2.+.032*m,3.6+.184*m,step(.47,tohum.x));
      float z=iz+(tohum.y-.5)*(3.7+.064*m)+.45*sin(.49*m-uTa*1.65);
      float x=-25.5-m;
      float sicrama=omur*(.17+.57*tohum.y*tohum.y)*exp(-.028*m);
      // Pruvanın iki yanında, henüz havaya kalkmış küçük damlalar.
      if(tohum.x<.19) {
        float h=fract(position.y-uTa*.062);
        x=13.+16.*h;
        z=5.41*(1.-pow(x/29.,2.4))+.22+faz*(.37+1.13*tohum.y);
        sicrama=omur*(.37+.931*tohum.w);
        m=4.;
      }
      vec4 p=tekne*vec4(x,0.,yon*z,1.);
      p.y=${SU_Y.toFixed(3)}+.078+sicrama+.083*sin(m*1.71-2.6*uTa);
      gl_Position=projectionMatrix*viewMatrix*p;
      float k=uAy*pow(omur,5.)*(.19+1.71*pow(tohum.z,4.));
      k*=smoothstep(.0,2.5,m)*(1.-smoothstep(31.,119.,m))*(1.-smoothstep(.01,.27,uGecis));
      k*=.42+.66*uDoluluk;
      isik=mix(vec3(.015,.51,.69),vec3(.27,.93,1.),tohum.y)*k;
      gl_PointSize=(2.1+4.6*tohum.z*omur)*clamp(174./max(gl_Position.w,38.),.47,1.45)*clamp(uEkran.y/1080.,.67,1.5);
    }`,`
    precision highp float;
    flat in vec3 isik;
    out vec4 o;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float d=dot(p,p);
      o=vec4(isik,.91*exp(-12.*d)+.11*exp(-3.7*d));
    }`);
  nok.renderOrder=4;
  return nok;
}

export function geceKur(b,kent) {
  const yildiz=yildizlar(b),tane=serpinti(b,kent.tekne.V[0].g);
  b.sahne.add(yildiz,tane);
  return {guncelle(ay,s){
    yildiz.visible=ay>0;
    tane.visible=ay>0 && s<.27;
  }};
}
