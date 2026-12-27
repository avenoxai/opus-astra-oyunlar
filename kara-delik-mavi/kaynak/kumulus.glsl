// Sabit bir gök yarımküresinde bulut hacmini bir kere tara. Sonraki
// kareler ışık taşınımını günün saatine göre yeniden renklendirir.
in vec2 uv;
out vec4 cikti;
float perlin(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f*=f*(3.-2.*f);
  vec2 u=i.xz+f.xz+vec2(73.,37.)*i.y;
  return mix(gur0(u),gur0(u+vec2(73.,37.)),f.y);
}
float bulut(vec3 p,bool kaba){
  float h=p.y+.00198*dot(p.xz,p.xz);
  if(h<.93||h>3.34)return 0.;
  vec2 yon=mat2(.92,.392,-.392,.92)*p.xz;
  float alan=gur0(yon*.328+41.);
  float alt=smoothstep(.911,1.312,h+.146*alan+.066*gur0(yon*.92-31.));
  float ust=1.-smoothstep(1.21+1.1*alan,3.34,h);
  vec3 q=p*vec3(1.35,1.242,1.34);
  q.xz+=vec2(.236,-.164)*h;
  float gur=perlin(q);
  float m=.487*gur+.244*perlin(q*2.17+7.78)+.13*perlin(q*4.34+23.481);
  if(kaba)m+=.07;
  else m+=.091*perlin(q*9.12+gur*.74)+.048*perlin(q*19.5+31.8);
  return clamp(((m+.396*alan-.181)*alt*ust-.642)*6.72,0.,1.);
}
float katman(float y,float h){
  return 2.*h/(y+sqrt(y*y+.00792*(1.-y*y)*h));
}
void main(){
  float a=(uv.x-.5)*2.*PI;
  float e=uv.y*uv.y*(1.43-.43*uv.y);
  vec3 v=vec3(sin(a),0.,-cos(a))*sqrt(1.-e*e);
  v.y=e;
  vec3 isik=normalize(vec3(-.36,.37,-.93));
  float bas=katman(e,.93),son=katman(e,3.34);
  const int adet=51;
  float d=(son-bas)/float(adet);
  // Yan yana ışınlar yoğunluk dilimlerine aynı sırayla çarpınca
  // ufka paralel izler kalır. Örnek yerini her dilimde yeniden dağıt.
  float of=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float saydam=1.;
  vec3 renk=vec3(0.);
  for(int i=0;i<adet;i++){
    of=fract(of+.6180339887);
    vec3 p=v*(bas+(float(i)+.055+.89*of)*d);
    float c=bulut(p,false);
    if(c<.008)continue;
    float ortu=1.-exp(-c*d*3.857);
    float koyu=bulut(p+isik*.23,true)*.48+bulut(p+isik*.538,true)*.71+
      bulut(p+isik*1.16,true)*.94+bulut(p+isik*2.24,true)*1.59;
    float G=exp(-koyu*2.368);
    float yuk=smoothstep(.94,2.85,p.y+.00198*dot(p.xz,p.xz));
    renk+=vec3(G,yuk,1.-c)*ortu*saydam;
    saydam*=1.-ortu;
    if(saydam<.013)break;
  }
  cikti=vec4(renk,1.-saydam);
}
