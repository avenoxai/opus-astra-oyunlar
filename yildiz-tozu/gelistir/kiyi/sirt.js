// İstanbul'un gerisindeki üç sırt. Kıyı modelinin bittiği yerde
// deniz ile göğün tek bir çizgide buluşmasını önler.
import * as THREE from 'three';
import { eg } from './arazi.js';
import { AYNA_VS } from './kentag.js';

export function ufukKur(ortak){
  const pos=[], kat=[], indis=[];
  for(let i=0;i<3;i++){
    const fan=1.66, n=1728, r=[7240,9420,12300][i];
    const bas=pos.length/3;
    for(let j=0;j<=n;j++){
      const a=-fan+2*fan*j/n;
      const x=-1120+Math.sin(a)*r,z=90+Math.cos(a)*r;
      const k=18.85*i+a;
      const g=eg(4.67*k,1.42,342),h=eg(11.52*k,8.34,712);
      const v=eg(38*k,3.2,702),q=eg(123*k,7.86,322);
      const tepe=170+i*84+g*121+h*46+v*21+q*9;
      pos.push(x,tepe,z,x,-170,z);
      kat.push(i,i);
      if(j<n) {
        const p=bas+2*j;
        indis.push(p,p+1,p+2,p+1,p+2,p+3);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('kat',new THREE.Float32BufferAttribute(kat,1));
  g.setIndex(indis);
  const mal=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,
    side:THREE.DoubleSide,
    uniforms:ortak,
    vertexShader:`
      ${AYNA_VS}
      in float kat;
      out float sira;
      out vec3 yer;
      void main(){
        yer=position;
        sira=kat;
        gl_Position=perde(yer);
      }`,
    fragmentShader:`
      precision highp float;
      in float sira;
      in vec3 yer;
      out vec4 o;
      uniform float uGecis,uAy;
      uniform vec3 uGoz, uGunes;
      void main(){
        vec3 d=normalize(yer-uGoz);
        float y=pow(clamp(dot(d,uGunes),0.,1.),5.);
        float k=clamp(.88*sira/2.+.22*y-.09,0.,1.);
        float sis=1.-smoothstep(-18.,273.,yer.y);
        vec3 a=vec3(.050,.031,.055), b=mix(vec3(.25,.116,.109),vec3(.19,.066,.082),uGecis);
        a=mix(a,vec3(.004,.011,.023),uAy);
        b=mix(b,vec3(.012,.044,.067),uAy);
        o=vec4(mix(a,b,k)*(.73+.32*y+.28*sis),1.);
      }`
  });
  const m=new THREE.Mesh(g,mal);
  m.frustumCulled=false;
  m.renderOrder=8;
  return m;
}

// Seyir terasının aydınlık pencereleri ve bakır külah.
export function kule(k,x,y,z,ekle) {
  const tas=[.49,.38,.26],bant=[.28,.25,.21],kursun=[.10,.145,.165];
  k.yer(0,x,y-5,z);
  k.boya(tas,1,1.28);
  k.don([[11.6,0],[9.8,35],[9.1,45.7]],28);
  for(const h of [19,33,44]){
    k.boya(bant,1,.75);
    k.don([[10.8,h-.3],[11.14,h],[11.2,h+.62],[10.,h+1.1]],28);
  }
  k.boya(tas,1,.86);
  k.don([[9.,44],[12.04,46],[12.04,48],[10.5,48.7]],28);
  k.boya(tas,3,.95);
  k.don([[9.8,48.5],[9.75,54.6]],30);
  k.boya(kursun,2,.26);
  k.don([[9.8,54.4],[12.3,55.4],[12.1,56.1],[2.5,75.1],[.43,79.3],[0,79.5]],30);
  k.boya([.87,.57,.18],14,.93);
  k.don([[.34,78.65],[.32,82.94],[0,83.6]],8);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    ekle.push(x+Math.cos(a)*10.8,y+46,z+Math.sin(a)*10.8,.18,.84,a,.32,.08*i);
  }
}
