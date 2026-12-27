import * as THREE from 'three';
import { ISIK } from './halka.js';

// Atmosferi de kapsayan kabuğun her pikselinde, gerçek görüş ışınının
// gaz yüzeyini ilk kestiği yer hesaplanır. Derinlik halkalarla ortaktır.
const FS=/* glsl */`
precision highp float;
in vec3 wp;
out vec4 o;
uniform highp sampler2D uDev;
uniform mat4 projectionMatrix;
${ISIK}

vec3 bulut(vec3 n,float l,float mu){
  // Paralellerin her birinin ayrı dönüş hızı var.
  vec2 q=vec2(.5+atan(n.x,n.z)/TAU,.5+asin(clamp(n.y,-1.,1.))/PI);
  float enlem=q.y;
  float jet=sin(66.*enlem+.64*sin(enlem*24.))*.65+.35*cos(101.*enlem);
  q.x+=uT*.00258+.0045*jet*sin(.086*uT);
  float iki=1.-smoothstep(.415,.50,abs(q.y-.5));
  vec4 ince=texture(uN,q*vec2(6.,4.)+vec2(.0024*uT,0.));
  vec4 a=texture(uN,q*vec2(2.,1.27)+vec2(-.0034*uT,.0012*uT));
  q+=iki*(a.rg-.5)*vec2(.004,.0026);
  q+=iki*(ince.gb-.5)*vec2(.00068,.0005);
  vec2 dx=dFdx(q),dy=dFdy(q);
  dx.x-=round(dx.x);dy.x-=round(dy.x);
  vec4 k=textureGrad(uDev,q,dx,dy);
  vec4 u=textureGrad(uDev,q+vec2(.00045,.00041),dx,dy);
  vec4 f=texture(uN,vec2(32.,24.)*q+vec2(.005*uT,-.0008*uT));
  // İnce lifler yaklaştıkça ikinci bir akım tabakasında çözülür.
  float yakin=1.-smoothstep(.28,1.7,l);
  vec2 ak=vec2(q.x*14.,q.y*28.)+vec2(.032,.085)*ince.gr;
  vec4 inceBulut=texture(uN,ak+vec2(.005,-.001)*uT);
  vec4 dokulu=texture(uN,ak*2.+inceBulut.rg*.087);
  float katman=.17*(inceBulut.r-.5)+.13*(inceBulut.b-.5)+.084*(dokulu.b-.5);
  float d=k.r+yakin*katman+.088*(ince.b-.5)+.145*(k.b-.5)+.048*(f.a-.5);
  float cam=clamp(1.-k.g*1.51,0.,1.);
  vec3 mavi=mix(vec3(.006,.032,.079),vec3(.024,.161,.192),smoothstep(-.05,.305,d));
  mavi=mix(mavi,vec3(.13,.44,.38),smoothstep(.29,.62,d));
  mavi=mix(mavi,vec3(.72,.82,.69),smoothstep(.57,.93,d));
  vec3 altin=mix(vec3(.086,.042,.025),vec3(.67,.367,.175),smoothstep(-.16,.41,d));
  altin=mix(altin,vec3(1.,.865,.588),smoothstep(.33,.77,d));
  vec3 c=mix(altin,mavi,pow(cam,.88));
  c*=.79+.43*k.b+.16*(f.g-.5);
  c*=1.+yakin*(.24*(dokulu.r-.5)+.18*(dokulu.a-.5));
  float g=(k.r-u.r)*.64+(k.b-u.b)*.19;
  c*=1.+clamp(g,-.31,.31)*(.61+.44*(1.-smoothstep(.9,5.,l)));
  float firtina=pow(clamp(1.-abs(k.b-.54)*3.1,0.,1.),2.);
  c+=vec3(.045,.052,.041)*firtina*k.r;
  c=mix(c,vec3(.031,.072,.111)*(.54+.8*a.b),smoothstep(.35,.495,abs(enlem-.5)));
  return c;
}

void main() {
  vec3 ro=cameraPosition, rd=normalize(wp-ro);
  float eksen=-dot(rd,ro), b=length(cross(rd,ro));
  float derin=max(0.,1.-b*b);
  float l=eksen-sqrt(derin);
  if(eksen<.0||b>1.24)discard;
  vec3 p=ro+rd*l;
  vec3 n=normalize(p);
  float mu=dot(n,uGun), v=clamp(-dot(n,rd),0.,1.);
  float gor=smoothstep(-.27,.20,mu);
  float gunes=clamp(.5*(mu+sqrt(mu*mu+.009))*smoothstep(-.135,.145,mu),0.,1.);
  float yay=pow(max(.0,dot(uGun,rd)),4.);
  float piksel=max(.000032,.71*fwidth(b));
  float yuzey=1.-smoothstep(1.-piksel,1.+piksel,b);
  float uz=max(0.,b-1.);
  float hav=(.54*exp(-uz*142.)+.30*exp(-uz*40.)+.13*exp(-uz*17.))*(.092+.9*gor)*smoothstep(.0,.26,eksen);
  vec3 sis=mix(vec3(.08,.43,.59),vec3(.66,.95,.91),gunes);
  sis+=vec3(.27,.23,.12)*yay;
  vec3 ana=sis;
  gl_FragDepth=1.;
  if(yuzey>.001) {
    vec4 der=projectionMatrix*viewMatrix*vec4(p,1.);
    if(b<1.)gl_FragDepth=der.z/der.w*.5+.5;
    // Güneşe doğru ilerleyen ışın, ekvator düzleminde
    // karşılaştığı halka parçaları oranında zayıflar.
    float m=-p.y/uGun.y;
    float h=length(p.xz+m*uGun.xz);
    float parca=textureLod(uHalka,vec2((h-IC)/(DIS-IC),.5),2.9).a*step(0.,m);
    float gol=1.-.81*smoothstep(.02,.93,parca);
    vec3 boya=bulut(n,l,mu);
    // Saçılan halkadan gelen dolaylı ışık soğuk yarıküreye düşer.
    float ku=exp(-abs(n.y)*3.2);
    vec3 gece=vec3(.006,.014,.036)*(.69+.75*max(.0,-n.x));
    gece+=vec3(.026,.022,.012)*ku*(.34+.66*gor);
    vec3 direkt=vec3(1.79,1.56,1.29)*pow(gunes,.69)*gol;
    float alacak=smoothstep(-.13,.30,mu);
    vec3 yumusak=vec3(.075,.113,.134)*alacak*sqrt(gol);
    vec3 renk=boya*(gece+direkt+yumusak);
    renk+=vec3(.00038,.0013,.0036)*(.4+.6*ku);
    // Sıyıran görüşte bulutların üzerinde ince bir turkuaz katman.
    float toz=pow(1.-v,3.11);
    float sinir=pow(1.-v,12.);
    float yan=.077+.94*gor;
    renk+=vec3(.063,.215,.324)*toz*yan;
    renk+=vec3(.55,1.09,1.08)*sinir*yan;
    renk+=vec3(.32,.128,.028)*exp(-abs(mu+.024)*20.)*toz;
    renk+=vec3(.018,.029,.042)*yay*toz;
    float alfa=yuzey+(1.-yuzey)*hav;
    ana=mix(sis,gorunur(renk),yuzey/max(alfa,.0001));
  }
  if(uGece>.5) {
    vec3 ikindi=vec3(ana.g*1.21,ana.r*.777,ana.b*.978+.056);
    ana=mix(ikindi,ana.brg*vec3(.86,.88,1.23),smoothstep(.12,.7,ana.b-ana.r));
  }
  o=vec4(ana,uAlfa*(yuzey+(1.-yuzey)*hav));
}`;

export function devKur(u) {
  const g=new THREE.SphereGeometry(1.26,80,40);
  const m=new THREE.ShaderMaterial({
    uniforms:u,glslVersion:THREE.GLSL3,transparent:true,depthWrite:true,side:THREE.BackSide,
    vertexShader:`
      out vec3 wp;
      void main(){
        wp=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:FS
  });
  const dev=new THREE.Mesh(g,m);
  dev.frustumCulled=false;
  dev.renderOrder=1;
  return dev;
}
