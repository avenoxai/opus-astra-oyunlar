// Ana vapurun güverte donanımı. Ön eksen +x, yerel su düzeyi y=0.
import * as THREE from 'three';
import { AYNA_VS } from './kentag.js';
import { fenerKur } from './fener.js';

const krem=[.65,.60,.54], pirinc=[.66,.41,.125], siyah=[.029,.025,.020], ahsap=[.30,.112,.035];
const askilar=[
  [[29.55,5.37,0],[8.6,16.95,0]],
  [[8.6,16.95,0],[-22,11.25,0]],
  [[-22,11.27,0],[-28.7,3.2,0]]
];

// Gergili direk, küpeşte ve askılar için iki ucu arasında ekseni serbest çubuk.
function cubuk(k,a,b,r,renk,tip=12,n=5) {
  const v=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize();
  const w=new THREE.Vector3(0,1,0);
  if(Math.abs(v.y)>.94)w.set(1,0,0);
  w.cross(v).normalize().multiplyScalar(r);
  const t=new THREE.Vector3().crossVectors(v,w);
  const p=(c,i)=>{
    const m=2*Math.PI*i/n,A=Math.cos(m),B=Math.sin(m);
    return [c[0]+w.x*A+t.x*B,c[1]+w.y*A+t.y*B,c[2]+w.z*A+t.z*B];
  };
  k.boya(renk,tip,.76);
  for(let i=0;i<n;i++)k.dort(p(a,i),p(b,i),p(b,i+1),p(a,i+1));
}

function canSimidi(k,x,y,z) {
  const n=24,m=6;
  function p(i,j){
    const a=i*2*Math.PI/n,b=j*2*Math.PI/m,R=.46+.122*Math.cos(b);
    return [x+Math.cos(a)*R,y+Math.sin(a)*R,z+.122*Math.sin(b)];
  }
  for(let i=0;i<n;i++){
    k.boya(i%6<2?krem:[.82,.090,.022],14,.92);
    for(let j=0;j<m;j++) k.dort(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));
  }
}

export function donanim(k) {
  for(const s of [-1,1]){
    for(const [x,y,w] of [[-20,5.88,5.61],[-8.1,5.88,5.61],[12.9,5.88,5.61],[-16.4,8.61,4.77]]){
      canSimidi(k,x,y,w*s);
    }
    // Bordada askılı usturmaçalar.
    for(const x of [-21.1,-11.6,10.2,18.1]){
      const hiz=x/29;
      const z=5.80*(x>0?1-Math.pow(hiz,2.4):1-Math.pow(-hiz,4.2)*.46)*s;
      cubuk(k,[x-.29,3.1,z],[x,2.46,z+.12*s],.032,ahsap);
      cubuk(k,[x+.29,3.1,z],[x,2.46,z+.12*s],.032,ahsap);
      k.boya(siyah,12,.37);
      k.don([[0,1.18],[.22,1.3],[.22,2.24],[.07,2.46],[0,2.46]],8,x,z+.12*s);
    }
    // Kaptan köşkü kanatları ve üst güverte merdiveni.
    k.boya(ahsap,14,.7);
    k.kutu(7.3,11.7,8.05,8.25,Math.min(0,3.8*s),Math.max(0,3.8*s));
    for(const x of [7.4,11.55]) cubuk(k,[x,8.2,s*3.68],[x,9.1,s*3.68],.048,krem);
    cubuk(k,[7.4,9.1,s*3.68],[11.55,9.1,s*3.68],.054,pirinc,14);
    const z=4.33*s;
    for(const h of [0,1.1]) cubuk(k,[-25.2,5.3+h,z],[-21.8,8.03+h,z],.059,pirinc);
    k.boya(ahsap,14,.56);
    for(let i=0;i<10;i++){
      const x=-25.18+i*.34;
      k.kutu(x,x+.344,5.31+.272*i,5.44+.272*i,z-.4,z+.4);
    }
    // Üst güvertenin uzun gölgeliği ve ahşap çerçeve.
    k.boya(ahsap,14,.57);
    k.kutu(-22.98,14.04,7.78,7.99,4.8*s-.06,4.8*s+.06);
    k.kutu(-26.5,21.85,4.89,5.11,5.54*s-.06,5.54*s+.06);
    cubuk(k,[-26.45,6.3,s*5.44],[21.27,6.3,s*5.44],.065,pirinc,14);
    cubuk(k,[-22.78,9.05,s*4.62],[6.21,9.05,s*4.62],.058,pirinc,14);
    // Güverte küpeştesi pruvalık boyunca içeri kıvrılır.
    let once;
    for(let i=0;i<=10;i++) {
      const t=i/10, x=21.9+8.5*t,h=3.55+1.02*t,z=s*(1-Math.pow(.722+.278*t,2.4))*5.55;
      const p=[x,h+1,z];
      cubuk(k,[x,h-.33,z],p,.044,krem);
      if(once) cubuk(k,once,p,.063,pirinc,14);
      once=p;
    }
  }
  // Baca kaplaması ve perçin çemberleri.
  k.boya([.63,.337,.069],14,.79);
  k.don([[1.65,8.02],[1.56,11.93]],28,-3.4,0,0,2*Math.PI,1.5);
  for(const y of [8.47,10.99,11.71,13.94]){
    const r=1.705-(y-8.4)*.027;
    k.boya(y===10.99?siyah:pirinc,14,y===10.99?.17:.8);
    k.don([[r,y],[r,y+(y===10.99?.33:.118)]],28,-3.4,0,0,2*Math.PI,1.5);
  }
  // Bacanın yanında pirinç düdük.
  cubuk(k,[-1.30,8.11,-1.31],[-1.30,13.29,-1.31],.116,pirinc,14,9);
  k.boya(pirinc,14,.93);
  k.don([[.10,13.16],[.23,13.36],[.19,13.79],[.21,13.86],[.24,13.98],[0,14.04]],
    12,-1.30,-1.31);
  // Çanak, seyrüsefer lambası ve askı halatları.
  k.boya(krem,12,1);
  k.don([[.18,14.62],[.67,14.93],[.67,15.06],[.15,15.06]],12,8.6,0);
  for(const [x,y,z] of [[8.6,17.4,0],[-22,11.7,0],[29.55,5.63,0]]){
    k.boya(siyah,12,.3);
    k.don([[.14,y-.66],[.10,y-.1],[.23,y],[.19,y+.14]],8,x,z);
  }
  for(const [a,b] of [
    ...askilar,
    [[8.6,15.2,.0],[6.2,8.22,-3.8]],
    [[8.6,15.2,.0],[6.2,8.22,3.8]]
  ]) cubuk(k,a,b,.037,siyah,12,4);
}

// İki direk arasındaki halata asılı açık hava ampulleri.
export function dizgi(ortak){
  const liste=[];
  for(const [a,b] of askilar){
    const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.06);
    for(let i=1;i<n;i++){
      const m=liste.length;
      const p=a.map((v,j)=>v+(b[j]-v)*i/n);
      p[1]-=.128;
      liste.push([p,1.,.5+.5*Math.cos(m*14.31),.5+.5*Math.sin(m*7.067)]);
    }
  }
  return fenerKur(liste,ortak,true);
}

// Düdük açıldığında iki kısa su buharı sütunu. Basınçla önce
// dikey yükselirler, genleşirken vapurun arkasına savrulurlar.
export function duduk(ortak){
  const n=25;
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(
    [-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3));
  geo.instanceCount=n*2;
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:ortak,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float uTa, uGecis;
      uniform vec2 uDuduk;
      ${AYNA_VS}
      out vec2 q, kat;
      out float hava, tohum;
      void main(){
        float j=step(${n.toFixed(1)},float(gl_InstanceID));
        float s=float(gl_InstanceID)-j*${n.toFixed(1)};
        float a=uTa-mix(uDuduk.x,uDuduk.y,j)-s*(.021+.009*j);
        if(a<0.||a>2.55||uGecis>.42){gl_Position=vec4(3.,3.,3.,1.);return;}
        tohum=s*2.315;
        float f=a/2.55;
        float r=.24+1.51*a+.47*sqrt(a);
        vec3 p=vec3(-1.30-.62*a-(5.3+.76*sin(tohum))*a*a,13.88+6.2*sqrt(a)+2.*a,-1.31+.72*a);
        p+=vec3(.37*r*cos(tohum),(.48*r+.15)*sin(2.*a+tohum),.62*r*sin(tohum));
        vec3 w=(modelMatrix*vec4(p,1.)).xyz;
        vec4 k=perde(w);
        k.xy+=position.xy*vec2(.97*r,r)*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        gl_Position=k;
        q=position.xy;
        kat=(vec2(-p.x,p.y)+position.xy*r)*.045-uTa*vec2(.31,.12);
        hava=(1.-smoothstep(.035,.42,uGecis))*(1.-smoothstep(.09,.885,f))
          *(.163-.112*f)*(.75+.25*j);
      }`,
    fragmentShader:`
      precision highp float;
      uniform highp sampler2D uBulut;
      uniform float uTa,uAy;
      in vec2 q, kat;
      in float hava, tohum;
      out vec4 o;
      void main(){
        vec4 g=texture(uBulut,q*.122+vec2(.041,-.037)*uTa+tohum);
        vec4 ruzgar=texture(uBulut,kat);
        float sis=smoothstep(.16,.79,g.r*.29+g.a*.27+.25*ruzgar.r+.31*ruzgar.a+.21-.61*dot(q,q));
        vec3 c=mix(vec3(.092,.123,.197),vec3(.42,.379,.332),.55*g.r+.45*g.a);
        c=mix(c,mix(vec3(.025,.071,.137),vec3(.217,.331,.516),.48*g.r+.52*g.a),uAy);
        o=vec4(c,hava*sis);
      }`
  });
  const o=new THREE.Mesh(geo,m);
  o.frustumCulled=false;
  o.renderOrder=5;
  return o;
}

// Buhar, baca ağzından çıkıp rüzgarla arkaya dağılan yarı saydam kıvrımlar.
export function buhar(ortak) {
  const n=34;
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(
    [-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3));
  geo.instanceCount=n;
  const m=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:ortak,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float uTa;
      ${AYNA_VS}
      out vec2 q;
      out float faz, tohum;
      void main(){
        float i=float(gl_InstanceID);
        float a=fract(i/${n.toFixed(1)}+uTa*.134);
        float ruzgar=.62*sin(4.2*a-.72*uTa)+.38*sin(11.2*a-1.47*uTa);
        vec3 p=vec3(-3.4-31.*a*(.28+.72*a),14.3+14.6*pow(a,.73),0.);
        p+=vec3(sin(i*16.01)*.48,ruzgar*(2.4*a+.18),sin(i*3.81)*.46+3.1*a);
        vec3 w=(modelMatrix*vec4(p,1.)).xyz;
        vec4 k=perde(w);
        float s=1.38+7.5*pow(a,.91);
        k.xy+=position.xy*vec2(s*1.04,s*.91)*vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        gl_Position=k;
        q=position.xy;
        faz=a;
        tohum=i*.854;
      }`,
    fragmentShader:`
      precision highp float;
      uniform highp sampler2D uBulut;
      uniform float uTa,uAy;
      in vec2 q;
      in float faz, tohum;
      out vec4 o;
      void main() {
        float aa=tohum*4.+uTa*.16;
        mat2 don=mat2(cos(aa),sin(aa),-sin(aa),cos(aa));
        vec4 g=texture(uBulut,don*q*.127+tohum+vec2(.043,-.017)*uTa);
        float k=smoothstep(.11,.84,.5*g.r+.5*g.a+.16-dot(q,q)*.57);
        float f=(1.-smoothstep(.24,1.,faz))*smoothstep(.0,.051,faz);
        vec3 c=mix(vec3(.008,.009,.017),vec3(.071,.084,.12),smoothstep(.26,.87,g.a)*(.42+.55*faz));
        c*=mix(vec3(1.),vec3(.51,.74,1.13),uAy);
        o=vec4(c,k*f*(.23-.125*faz));
      }`
  });
  const o=new THREE.Mesh(geo,m);
  o.frustumCulled=false;
  o.renderOrder=4;
  return o;
}

// Sacın suya girdiği eğri boyunca ince ve düzensiz bir köpük dudağı.
// Pruvadan kıça yürüyen dalga, salma yanlarında sönerek su izine karışır.
export function pruva(ortak) {
  const p=[],uv=[],ind=[],n=120,m=5;
  for(const s of [-1,1]) {
    const bas=p.length/3;
    for(let i=0;i<=n;i++) {
      const t=2*i/n-1;
      const x=t*29+(t>0?1.64*t*t:-.6*t*t);
      const z=5.43*(t>0?1-Math.pow(t,2.4):1-.46*Math.pow(-t,4.2));
      for(let j=0;j<=m;j++) {
        const e=j/m;
        p.push(x,0,s*(z+.055+e*(1.31+.75*Math.sin(t*2.6))));
        uv.push(t,e);
        if(i<n&&j<m){
          const k=bas+i*(m+1)+j;
          ind.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(ind);
  const mtl=new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,uniforms:ortak,side:THREE.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float uTa;
      ${AYNA_VS}
      out vec2 q;
      out float kop;
      void main() {
        vec3 w=(modelMatrix*vec4(position,1.)).xyz;
        float x=uv.x, y=uv.y;
        float bas=smoothstep(.12,.87,x)*(1.-smoothstep(.91,1.01,x));
        float dalga=.16*sin(21.*x+uTa*2.84)+.11*cos(39.*x+uTa*4.03)+.063*sin(129.*x+uTa*6.5);
        float k=(.24+.39*bas+.17*x*x+dalga)*(1.-y)*(1.-y);
        w.y=-38.00+max(k,.0)+.073*sin(10.*x+uTa+3.*y)-.14*y;
        q=uv;
        kop=bas;
        gl_Position=perde(w);
      }`,
    fragmentShader:`
      precision highp float;
      uniform float uTa,uAy;
      uniform highp sampler2D uBulut;
      in vec2 q;
      in float kop;
      out vec4 o;
      void main(){
        float u=q.x+.093*uTa;
        vec4 a=texture(uBulut,vec2(u*2.4,q.y*.32));
        vec4 b=texture(uBulut,vec2(q.x+u*6.,q.y*.51-uTa*.16));
        float m=smoothstep(.16,.78,.35*a.r+.33*a.b+.5*b.a-.42*q.y);
        vec3 c=mix(vec3(.054,.071,.10),vec3(.42,.33,.194),kop*.51);
        c=mix(c,mix(vec3(.033,.125,.186),vec3(.092,.38,.53),kop),uAy);
        c*=.68+1.75*b.a;
        o=vec4(c,m*(1.-q.y*q.y)*(.73+.19*kop)*(1.-smoothstep(.91,1.,abs(q.x))));
      }`
  });
  const o=new THREE.Mesh(geo,mtl);
  o.frustumCulled=false;
  o.renderOrder=3;
  return o;
}
