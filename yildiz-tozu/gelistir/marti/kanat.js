import * as THREE from 'three';

// Omuz, dirsek ve bilek için iç içe üç dönme. Kanatlarını toplarken
// uç telekler aşağı kırılır, iniş vuruşunda tekrar gerilip açılır.
const VS=/* glsl */`
in vec3 renk;
in vec4 ayrinti;
uniform float uT;
uniform vec4 uKanat, uDenge;
out vec3 pDunya, nDunya, aRenk, pHam;
out vec4 aTur;
mat2 cevir(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main() {
  vec3 p=position,n=normal;
  float faz=uKanat.x, genlik=uKanat.y, yat=uKanat.z, can=uKanat.w;
  float an=uT+uDenge.x;
  if(ayrinti.x==1.){
    float yon=sign(p.z);
    p.z*=yon;
    n.z*=yon;
    float kol=p.z;
    float dirsek=smoothstep(.132,.247,kol);
    float bilek=smoothstep(.289,.449,kol);
    float uc=smoothstep(.412,.756,kol);
    float yukari=max(0.,cos(faz));
    float katlan=genlik*yukari;
    float esinti=.048*sin(an*2.4+.53*yon)+.018*sin(an*3.23+yon);
    float fark=.066*yat*yon;
    float omuz=.061+.73*genlik*sin(faz)+esinti+fark;
    float onkol=.041+.20*genlik*sin(faz-.82)-.29*katlan;
    float el=-.172+.27*genlik*sin(faz-1.49)-.72*katlan-.065*abs(yat);
    float kiris=(-.071-.15*genlik*cos(faz-.43)+.063*yat*yon);
    float dalga=.025*sin(15.4*an+34.*position.x+yon+.9*kol)*uc;
    // Pronasyon. İnce dış telekler hava akımında ayrı ayrı esner.
    mat2 m=cevir((kiris+dalga)*(dirsek*.3+.7*bilek));
    p.xy=m*(p.xy-vec2(.029,.047))+vec2(.029,.047);
    n.xy=m*n.xy;
    // Bilek gövdeye yaklaşırken el geriye doğru süpürülür.
    m=cevir(bilek*(.41*katlan+.058*sin(faz-1.)*genlik+.046*can));
    p.xz=m*(p.xz-vec2(.058,.367))+vec2(.058,.367);
    n.xz=m*n.xz;
    m=cevir(-bilek*(el+dalga));
    p.yz=m*(p.yz-vec2(.058,.367))+vec2(.058,.367);
    n.yz=m*n.yz;
    // Ön kol.
    m=cevir(.16*dirsek*katlan);
    p.xz=m*(p.xz-vec2(-.028,.187))+vec2(-.028,.187);
    n.xz=m*n.xz;
    m=cevir(-dirsek*onkol);
    p.yz=m*(p.yz-vec2(.039,.187))+vec2(.039,.187);
    n.yz=m*n.yz;
    // Omuzdan ana kaldırma.
    m=cevir(-omuz);
    p.yz=m*(p.yz-vec2(.02,.043))+vec2(.02,.043);
    n.yz=m*n.yz;
    p.z*=yon;
    n.z*=yon;
  }else if(ayrinti.x==2.){
    float yay=smoothstep(.16,.35,-p.x);
    p.z*=1.+yay*(.33*abs(yat)+.36*can-.20*genlik);
    mat2 m=cevir(.13*yat+.038*sin(an*2.3));
    p.xz=m*(p.xz+vec2(.138,0.))-vec2(.138,0.);
    n.xz=m*n.xz;
    m=cevir(.056*genlik*sin(faz-.52)-.081-.28*uDenge.y);
    p.xy=m*(p.xy+vec2(.133,0.))-vec2(.133,0.);
    n.xy=m*n.xy;
  }else if(ayrinti.x==3.){
    // Baş, dönüşte ufka kilitlenir. Boyun gövdenin yatışını karşılar.
    vec3 piv=vec3(.109,.043,0.);
    float bas=smoothstep(.055,.163,p.x);
    p-=piv;
    mat2 m=cevir(-.74*yat*bas);
    p.yz=m*p.yz;n.yz=m*n.yz;
    m=cevir((.19*yat+.046*sin(an*3.13)+uDenge.z)*bas);
    p.xz=m*p.xz;n.xz=m*n.xz;
    m=cevir((-.40*uDenge.y-.024+.025*sin(2.9*an)-.11*can)*bas);
    p.xy=m*p.xy;n.xy=m*n.xy;
    p+=piv;
  }
  vec4 w=modelMatrix*vec4(p,1.);
  pDunya=w.xyz;
  nDunya=mat3(modelMatrix)*n;
  aRenk=renk;
  aTur=ayrinti;
  pHam=position;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

const FS=/* glsl */`
precision highp float;
in vec3 pDunya,nDunya,aRenk,pHam;
in vec4 aTur;
uniform vec4 uKanat, uDenge;
uniform vec2 uPiksel;
uniform float uAlfa,uGecis;
out vec4 o;
float tane(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1273,.1357,.0973));
  p+=dot(p,p.zxy+17.791);
  return fract((p.x+p.y)*p.z);
}
float tuy(vec2 v){
  vec2 q=floor(v),f=fract(v); f=f*f*(3.-2.*f);
  return mix(mix(tane(q),tane(q+vec2(1.,0.)),f.x),
             mix(tane(q+vec2(0.,1.)),tane(q+1.),f.x),f.y);
}
void main() {
  vec3 v=normalize(cameraPosition-pDunya);
  float d=length(cameraPosition-pDunya);
  vec3 n=normalize(nDunya);
  if(dot(n,v)<0.)n=-n;
  vec3 gun=normalize(vec3(-.525,.185,-.85));
  float nv=clamp(dot(n,v),0.,1.);
  float nd=dot(n,gun), dol=pow(1.-nv,3.);
  float ust=.5+.5*n.y;
  vec3 c=aRenk;
  float kenar=0.;
  float gol=1.;
  float on=0.;
  if(aTur.y==1.){
    float g=aTur.w, t=aTur.z;
    float en=max(.008,fwidth(g)*.63);
    float sap=1.-smoothstep(.012,.028+en,abs(g));
    float ince=31.*t-6.5*abs(g)-1.4*g*g;
    float lif=sin(6.28318*ince)*(.145-.095*abs(g))*(1.-smoothstep(.19,.64,fwidth(ince)));
    kenar=smoothstep(.61,1.,abs(g))*.68+.32*smoothstep(.81,1.,t);
    c*=.85+.064*sap+lif+.08*kenar+.05*t;
    c+=vec3(.043,.038,.036)*sap;
    gol=.74+.26*smoothstep(.28,.93,t);
  }else if(aTur.y==4.){
    float g=abs(aTur.w),t=aTur.z;
    float dik=1.-smoothstep(.04,.34,g);
    kenar=.31*smoothstep(.68,.99,g)+.42*smoothstep(.77,1.,t);
    c*=.976+.026*dik+.048*kenar;
    gol=.922+.078*smoothstep(.21,.91,t);
  }
  if(aTur.x==1.){
    float x=abs(pHam.z);
    gol*=.57+.43*smoothstep(.045,.276,x);
    if(aTur.y==0.){
      on=1.-smoothstep(.0,.115,aTur.z);
      float rib=pow(.5+.5*cos(x*289.+pHam.x*7.),5.);
      c*=1.-.031*rib*(1.-smoothstep(.18,.58,fwidth(x)*42.));
    }
  }
  if(aTur.x==3.&&aTur.y==0.){
    // Kanat altı ve gerdanda yumuşak gölge. Kısa tüyler derinin
    // boyuna doğru uzanır. Uzaktan bakınca ince çizgiler yok olur.
    float x=pHam.x;
    gol*=.57+.43*smoothstep(-.139,.089,x);
    vec3 b=(pHam-vec3(.005,.022,0.))/vec3(.134,.063,.15);
    gol*=1.-.47*exp(-dot(b.xy,b.xy))*smoothstep(.0,.055,abs(pHam.z));
    vec2 f=vec2(x*103.,aTur.z*115.+x*13.);
    float lif=tuy(f+vec2(tuy(f*.38),.66*tuy(f*.69)))-.5;
    c*=1.+.124*lif*(1.-smoothstep(.61,1.56,fwidth(f.y)))*(1.-smoothstep(.072,.229,x));
    vec2 goz=(pHam.xy-vec2(.181,.073))/vec2(.018,.008);
    c*=1.-.207*exp(-dot(goz,goz))*smoothstep(.03,.046,abs(pHam.z));
  }
  if(aTur.x==2.)gol*=.53+.47*smoothstep(.25,.91,aTur.z);
  vec3 gok=mix(vec3(.175,.134,.162),vec3(.405,.51,.73),ust);
  vec3 gunes=vec3(1.13,.63,.309)*pow(max(.0,nd),.86);
  vec3 dolgu=vec3(.044,.073,.123)*(.28+.72*nv);
  vec3 a=pow(max(c,vec3(0.)),vec3(1.9));
  vec3 renk=a*(gok+gunes+dolgu)*gol;
  float yarim=pow(max(.0,dot(reflect(-gun,n),v)),18.);
  // Su üstünden vuran gün batımı ışığı teleklerin inceldiği yerde geçer.
  float isin=pow(max(.0,dot(-v,gun)),2.2);
  float gecir=(aTur.x==1.||aTur.x==2.)?1.:.0;
  float yan=smoothstep(-.47,.46,nd);
  renk+=a*vec3(1.,.612,.289)*(dol*(.37+.87*yan)+.121*kenar+.28*on)
    *(.43+.81*isin)*(.86+.14*gecir);
  renk+=gecir*vec3(.071,.04,.023)*pow(kenar,1.6)*(.3+.7*isin);
  // Hilalden geçen ışık ince tüylerde ve ışığa dönük kenarda kırılır.
  vec2 ay=mix(vec2(.225,.438),vec2(.79,.42),uGecis);
  vec2 aci=(ay-gl_FragCoord.xy*uPiksel)*vec2(uPiksel.y/uPiksel.x,1.);
  vec3 l=normalize(vec3(aci,-.32));
  float yakin=.034/(.043+dot(aci,aci));
  float ayIzi=smoothstep(-.43,.83,dot(n,l));
  renk+=vec3(1.,.574,.216)*yakin*(.037+.71*ayIzi*(.38+.62*dol)
    +gecir*(.18+.27*kenar))*(.21+.79*a);
  renk+=a*vec3(.08,.114,.159)*uKanat.w;
  renk+=vec3(.030,.037,.053)*dol;
  if(aTur.y==2.)renk+=vec3(.39,.43,.53)*pow(yarim,2.);
  else if(aTur.y==3.)renk+=vec3(.18,.093,.039)*yarim;
  else renk+=vec3(.034,.017,.012)*yarim*a;
  renk*=1.36-.33*uGecis;
  vec3 srgb=pow(max(1.-exp(-renk),vec3(0.)),vec3(.47));
  // Uzak kuşların gövdesi havaya karışırken koyu kanat uçları seçilir kalır.
  float uzak=smoothstep(8.,66.,d);
  vec3 sis=mix(vec3(.40,.36,.43),vec3(.31,.25,.38),uGecis);
  srgb=mix(srgb,sis,.27*uzak);
  // Çizginin içinden doğan kuşun tebeşir kabuğu uçtukça çözülür.
  float iz=uDenge.w;
  if(iz>.001){
    float kir=tuy(vec2(pHam.x+pHam.y,pHam.z)*109.);
    float damar=smoothstep(.36,1.13,dol+.32*kenar+.41*kir);
    float a=smoothstep(.037,.78,iz+.27*kir-.28);
    srgb=mix(srgb,vec3(1.,.844,.486)*(.73+.25*kir),.86*a);
    srgb+=iz*(vec3(.99,.782,.392)*(.27+damar)+vec3(.052,.105,.271)*kir);
  }
  o=vec4(srgb,uAlfa);
}`;

export function kanatKur(tohum) {
  return new THREE.ShaderMaterial({
    glslVersion:THREE.GLSL3,side:THREE.DoubleSide,depthWrite:true,
    transparent:true,forceSinglePass:true,
    uniforms:{
      uAlfa:{value:1},uT:{value:0},uGecis:{value:0},uPiksel:{value:new THREE.Vector2()},
      uKanat:{value:new THREE.Vector4()},uDenge:{value:new THREE.Vector4(tohum,0,0,0)}
    },
    vertexShader:VS,fragmentShader:FS
  });
}
