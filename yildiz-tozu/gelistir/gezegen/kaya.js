import * as THREE from 'three';
import { ISIK, IC, DIS } from './halka.js';
import { rast } from './doku.js';

// Parçalar optik kesite göre kümelenir. Yakına gelindikçe görünür olan
// küçük parçaları kamera yayının geçtiği dar dilimde daha sık örnekle.
function dagilim(R,profil,yakin) {
  let r=IC;
  for(let i=0;i<14;i++) {
    const n=R()*profil.length/4|0;
    r=IC+(n+.5)*(DIS-IC)*4/profil.length;
    if(R()<.028+.96*profil[n*4+3]/255)break;
  }
  const s=R()<.5?1:-1;
  const a=yakin ? -2.34-.25*(r-1.43)+s*(.011+.36*Math.pow(R(),1.58)) : R()*Math.PI*2;
  const z=yakin ? (.015+.118*Math.pow(R(),3.1)) : (.002+.031*Math.pow(R(),5.2));
  return [r,a,(R()+R()+R()-1.5)*z];
}

const YORUNGE=/* glsl */`
vec3 konum(vec3 q,float r,float t){
  float w=.017*pow(q.x,-1.5);
  float a=q.y+mix(uT*w,.009*sin(uT*.52+r*6.2),t);
  float x=sin(a),z=cos(a);
  float s=q.z+.0017*sin(7.4*a+r*12.+uT*.47);
  return vec3(q.x*x,s,q.x*z);
}
`;

function kutleler(u,R,adet,duzey,yakin,taban,olcek) {
  const geo=new THREE.InstancedBufferGeometry();
  const src=new THREE.IcosahedronGeometry(1,duzey);
  geo.setAttribute('position',src.getAttribute('position'));
  const yer=new Float32Array(adet*4), eksen=new Float32Array(adet*4);
  const profil=u.uHalka.value.image.data;
  for(let i=0;i<adet;i++) {
    const [r,a,y]=dagilim(R,profil,yakin);
    const e=taban+olcek*R()**2;
    yer.set([r,a,y,e],i*4);
    eksen.set([R()-.5,R()-.5,R()-.5,R()],i*4);
  }
  geo.setAttribute('yer',new THREE.InstancedBufferAttribute(yer,4));
  geo.setAttribute('eksen',new THREE.InstancedBufferAttribute(eksen,4));
  geo.instanceCount=adet;
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:u,transparent:true,depthWrite:true,
    vertexShader:`
      in vec4 yer,eksen;
      out vec3 wp,yerel,nn;
      flat out float renk,pik;
      uniform float uOlcek;
      ${ISIK}
      ${YORUNGE}
      void main() {
        const float yak=${yakin?'1.':'0.'};
        float r=eksen.w;
        vec3 p=konum(yer.xyz,r,yak);
        float d=length(cameraPosition-p);
        vec3 z=normalize(eksen.xyz);
        vec3 boy=.72+.82*abs(z);
        vec3 q=position;
        float i=q.x*5.82+r*14.32,j=q.y*4.12+r*32.2,k=q.z*6.37-q.x*3.+r*31.1;
        vec3 kesim=vec3(9.1,7.8,15.3);
        float l=dot(q,kesim)+r*22.;
        float taslak=.94+.166*sin(i)*cos(j)+.110*cos(k)+.045*sin(l);
        vec3 egim=.166*vec3(5.82*cos(i)*cos(j),-4.12*sin(i)*sin(j),0.)
                -.11*sin(k)*vec3(-3.,0.,6.37)+.045*cos(l)*kesim;
        vec3 yon=normalize((q*taslak-(egim-q*dot(q,egim)))/boy);
        yerel=q*taslak*boy;
        float a=uT*(r-.5)*1.13+28.1*r,c=cos(a),s=sin(a);
        vec3 rot=c*yerel+s*cross(z,yerel)+(1.-c)*dot(z,yerel)*z;
        nn=normalize(c*yon+s*cross(z,yon)+(1.-c)*dot(z,yon)*z);
        float dis=smoothstep(.40,.67,uUcus);
        float ol=yer.w*mix(1.,dis,yak);
        // Ay düzeyinde izlenen kayalar yakın planda küçük parçalarla birleşir.
        ol*=smoothstep(1.9*yer.w+.003,3.9*yer.w+.008,d);
        pik=ol*uOlcek/max(.0001,d);
        wp=p+rot*ol;
        renk=r;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        if(pik<.22)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      precision highp float;
      in vec3 wp,yerel,nn;
      uniform highp sampler2D uTas;
      flat in float renk,pik;
      out vec4 o;
      ${ISIK}
      void main(){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 v=normalize(cameraPosition-wp);
        if(dot(n,v)<0.)n=-n;
        // Kırıklı siluet, gerçek yüzey normali ve analitik eğimin karışımı.
        n=normalize(mix(n,normalize(nn),.67));
        vec3 k=abs(normalize(yerel));
        k=k*k*k;
        k/=k.x+k.y+k.z;
        vec3 p=.57*yerel+renk*vec3(.91,1.87,3.123);
        vec4 t=texture(uTas,p.xy)*k.z+texture(uTas,p.yz)*k.x+texture(uTas,p.zx)*k.y;
        vec4 d=texture(uN,vec2(p.x-p.z*.83,p.y+p.z*.74)*2.03);
        float der=t.r+.052*d.b;
        vec3 gor=normalize(dFdx(wp))*dFdx(der)+normalize(dFdy(wp))*dFdy(der);
        n=normalize(n-clamp(gor*(.064*pik),vec3(-.78),vec3(.78)));
        float kir=clamp(.13+.64*t.g+.34*d.r+.18*(d.b-.5),.08,1.);
        float buz=t.a*.72+pow(max(0.,d.g+.55*t.g-.53),2.);
        float gol=golge(wp);
        float a=max(0.,dot(n,uGun));
        float doku=.81*kir+.74*buz;
        vec3 al=mix(vec3(.32,.22,.14),vec3(.30,.389,.438),renk);
        al*=.62+1.13*fract(renk*144.);
        float parlama=pow(max(0.,dot(n,normalize(v+uGun))),14.);
        float kenar=pow(max(0.,1.-dot(v,n)),3.);
        vec3 c=al*doku*(.013+1.41*a)*vec3(1.05,.98,.84)*gol;
        c+=vec3(.74,.61,.47)*parlama*buz*gol;
        c+=vec3(.006,.019,.032)*(.71+.43*dot(-normalize(wp),n))*kir;
        c=c*(.29+.71*t.b)+vec3(.031,.074,.093)*kenar+vec3(.0004,.001,.003);
        float yakin=mix(.32,1.,smoothstep(.31,1.98,pik));
        o=vec4(gorunur(c),uAlfa*yakin*smoothstep(.22,.95,pik));
      }`
  });
  const kaya=new THREE.Mesh(geo,m);
  kaya.userData.yakin=yakin;
  kaya.renderOrder=2;
  kaya.frustumCulled=false;
  return kaya;
}

function taneler(u,R) {
  const ad=68000;
  const pos=new Float32Array(ad*3), ritim=new Float32Array(ad*3);
  const profil=u.uHalka.value.image.data;
  for(let i=0;i<ad;i++){
    const yakin=i>=47500;
    pos.set(dagilim(R,profil,yakin),i*3);
    ritim.set([R(),R()**3,yakin?1:0],i*3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('ritim',new THREE.BufferAttribute(ritim,3));
  const m=new THREE.ShaderMaterial({
    uniforms:u,glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,
    vertexShader:`
      in vec3 ritim;
      out vec3 renk;
      out float say;
      uniform float uOlcek;
      ${ISIK}
      ${YORUNGE}
      void main(){
        float h=ritim.x, s=ritim.y;
        vec3 p=konum(position,h,ritim.z);
        float d=length(p-cameraPosition);
        float ac=smoothstep(.44,.70,uUcus);
        float yer=mix(1.,ac,ritim.z)*smoothstep(.002,.021,d);
        float yas=pow(max(0.,cos(uT*(1.1+3.2*h)+h*37.3)),13.);
        float y=.34+.73*s+.24*yas;
        float g=golge(p);
        renk=mix(vec3(.66,.83,.99),vec3(1.,.77,.49),h)*(.48+.72*g);
        float R=uOlcek*(.000044+.00024*s)/max(.0001,d);
        gl_PointSize=clamp(1.83*y+R,1.05,4.1);
        say=yer*(.021+.081*s+.16*s*yas+.18*ac*s)*uAlfa;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        if(say<.002)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      precision highp float;
      in vec3 renk;
      in float say;
      out vec4 o;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        o=vec4(renk,say*max(0.,exp(-dot(q,q)*3.1)-.05));
      }`
  });
  const a=new THREE.Points(geo,m);
  a.renderOrder=4;
  a.frustumCulled=false;
  return a;
}

export function kayaKur(s,u) {
  const R=rast(714649);
  s.add(kutleler(u,R,3800,0,false,.00065,.0034));
  s.add(kutleler(u,R,590,1,false,.00136,.0056));
  s.add(kutleler(u,R,2450,1,true,.00024,.00151));
  s.add(kutleler(u,R,530,4,true,.00116,.00393));
  s.add(kutleler(u,R,115,11,true,.0034,.0127));
  s.add(taneler(u,R));
}
