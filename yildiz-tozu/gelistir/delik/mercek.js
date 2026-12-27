// Merceğin örttüğü gök ile önündeki tozu aynı alıcıda birleştir.
// Arka doku ekranın renk değerleriyle gelir. Dışarıda bunları olduğu gibi koru.
import {isinGLSL} from '../../referans/tebesir/src/sahne/galaksi/isin.js';
import {ortak} from './yuzey.js';

export const mercekFS=/* glsl */`
in vec2 vUv;
out vec4 yaz;
uniform highp sampler2D uIsik,uArka,uOda;
uniform float uAlfa,uCikis;
${isinGLSL}
${ortak}
vec3 yay(float k){
  vec2 f=exp2(k)*.65/vec2(textureSize(uIsik,0));
  return .25*(textureLod(uIsik,vUv+f,k).rgb
             +textureLod(uIsik,vUv-f,k).rgb
             +textureLod(uIsik,vUv+vec2(f.x,-f.y),k).rgb
             +textureLod(uIsik,vUv+vec2(-f.x,f.y),k).rgb);
}
vec2 kis(vec2 a){return 1.-abs(mod(a,2.)-1.);}
float doku(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
// Sınıfa doğru geri açılan görüntüde kenarın eğimi ve renk ayrımı azalır.
vec4 sinif(vec2 q,float rho){
  float ac=smoothstep(.175,.474,uCikis);
  float don=1.-smoothstep(.34,.979,uCikis);
  float sis=1.-smoothstep(.68,.994,uCikis);
  float r2=rho*rho;
  float aci=don*(.093+.258*r2);
  vec2 yon=cevir(q,vec2(cos(aci),sin(aci)))/vec2(uEn,1.);
  float k=mix(uR,min(uEn,1.)*(.367+.162*r2),don);
  vec2 p=.5+yon*k;
  vec2 fark=yon*(.0083*r2*don);
  vec3 oda=textureLod(uOda,p,0.).rgb;
  oda.r=textureLod(uOda,p+fark,0.).r;
  oda.b=textureLod(uOda,p-fark,0.).b;
  float kenar=(1.-smoothstep(.737,.989,rho))*sis+1.-sis;
  float yansima=smoothstep(.03,.86,ac-.34*rho)*.91+.09*ac;
  float iz=r2*r2*r2;
  oda*=1.+don*(.49-.32*r2);
  oda+=vec3(1.,.7,.43)*(.46*iz+.081*r2)*sis;
  return vec4(oda,kenar*mix(yansima,1.,1.-sis));
}
void main(){
  yaz=textureLod(uArka,vUv,0.);
  if(uAlfa<.00001)return;
  vec2 q=(vUv-uOrt)*vec2(uEn,1.)/uR;
  float rho=length(q);
  // Burada kenar ve yansıma katsayılarının ikisi de 1. Arka katman kapalı.
  if(uCikis>=.474&&rho<.408&&uAlfa>=1.){
    yaz=vec4(clamp(sinif(q,rho).rgb,vec3(0.),vec3(1.)),1.);
    return;
  }
  vec4 toz=textureLod(uIsik,vUv,0.);
  vec3 gok=yaz.rgb;
  if(rho>1.&&rho<10.){
    // Kaçan ışının toplam sapması. İkinci yıldız görüntüsü
    // Einstein çemberinin içinde ters yönde hareket eder.
    float tg=rho*kritik(),ca=inversesqrt(1.+tg*tg),sa=tg*ca;
    float e=sqrt(1.-1./D)/(D*sa);
    float sapma=jOku(jKolon(e*e),0.).y-J_PI+atan(tg)-jFi(atan(tg),sa,ca,e);
    float r=rho-4.16*atan(1.21*max(.0,sapma))*(1.-smoothstep(5.18,10.,rho));
    vec2 nokta=uOrt+(vUv-uOrt)*r/rho;
    vec3 k=textureLod(uArka,kis(nokta),0.).rgb;
    float ic=1.-smoothstep(.92,1.99,rho);
    vec2 gen=.46*(vUv-uOrt)*ic*7.5/(rho*uPx*uR);
    k+=ic*.33*(textureLod(uArka,kis(nokta+gen),0.).rgb+textureLod(uArka,kis(nokta-gen),0.).rgb-2.*k);
    gok=k*(1.-.63*ic);
  }
  float cam=smoothstep(.65,1.14,rho);
  vec3 sis=.042*yay(2.2)+.061*yay(4.1)+.072*yay(6.35);
  vec3 isik=toz.rgb+sis*mix(.025,1.,cam);
  vec3 renk=1.-exp(-1.394*pow(max(vec3(0.),isik),vec3(.662)));
  vec3 arka=gok*toz.a;
  vec3 c=1.-(1.-renk)*(1.-arka);
  // İki ay da dolduğunda deliğin bu yanında yine sınıf var.
  // Kavis kenarda artıp eşikten geçerken sıfırlanır. Son piksel
  // sınıf kamerasının doğrudan göreceği aynı nokta olmalı.
  if(uCikis>.175&&rho<1.){
    vec4 oda=sinif(q,rho);
    c=mix(c,oda.rgb,oda.a);
  }
  float gren=.019*doku(gl_FragCoord.xy)*smoothstep(.005,.195,renk.g);
  yaz=vec4(mix(yaz.rgb,clamp(c+gren,vec3(0.),vec3(1.)),uAlfa),1.);
}
`;
