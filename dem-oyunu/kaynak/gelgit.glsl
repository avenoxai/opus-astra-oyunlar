// Küçük taşlarla toz aynı kabuk merkezinden ve aynı çekim eğrisinden
// geçer. Hücrenin yeri ayrılma anını, kırıntının kütlesi hızını belirler.
float catlamaAni(vec3 a,vec3 dir,float h){
  return .017+.232*(1.-dot(dir,a))+.116*h;
}
vec3 ayGergi(vec3 q,vec3 dir){
  return .223*dir*dot(q,dir)-.072*q;
}
vec3 ayEkseni(float h){
  return normalize(vec3(-.378,.795,.383+.24*(h-.5)));
}
vec3 kutleDon(vec3 p,vec3 axis,float aci){
  float c=cos(aci);
  return p*c+sin(aci)*cross(axis,p)+(1.-c)*dot(p,axis)*axis;
}
vec3 savrul(vec3 a,vec3 uydu,float yar,vec3 dir,float h,float k,vec3 ras,float t,out float u,out float yas){
  float bas=catlamaAni(a,dir,h)-.037+.095*(ras.z-.36);
  float bit=.661+.135*(1.-dot(dir,a))+.08*k+.064*ras.x;
  bit=min(.996,bit);
  yas=clamp((t-bas)/(bit-bas),0.,1.);
  u=yas*yas*(3.-2.*yas);
  float aralik=sin(3.14159*yas);
  float yuk=sin(3.14159*u);
  vec3 eksen=ayEkseni(h);
  vec3 ilk=a+ayGergi(a,dir);
  vec3 bic=ras-.5;
  vec3 yon=normalize(a+.21*bic);
  vec3 yer=uydu-delik.xyz+yar*(ilk+.073*bic);
  yer+=yar*aralik*(yon*(.087+.621*ras.y)+bic*.67);
  yer+=yuk*yar*vec3(.28*(h-.4),.168+.51*k,.69*(h-.4));
  float aci=(4.19+1.77*k)*u*(.22+.78*u);
  return delik.xyz+kutleDon(yer,eksen,aci)*(1.-u);
}
