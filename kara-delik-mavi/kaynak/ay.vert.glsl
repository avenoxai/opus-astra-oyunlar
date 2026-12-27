uniform highp sampler2D ayDoku;
vec2 ayUv(vec3 w){
  return vec2(.5+atan(w.x,w.z)/6.283185,.5+asin(clamp(w.y,-1.,1.))/3.141593);
}
// Kabuk ve iç yüzler aynı hücre merkezini taşır. Önce gelgit tüm küreyi
// gerer. Oluşan kama, merkezden kopup ayrı bir yörüngeye girer.
void ayKopar(mat2 ry,inout vec3 pos,inout vec3 n){
  vec3 a=merkez;
  a.xz=ry*a.xz;
  vec3 A=konum.xyz,H=delik.xyz;
  vec3 dir=normalize(vec3(H.x-A.x,-438000.,H.z-A.z));
  float r=olcek.x,t=olcek.w;
  float h=rast(merkez*13.31+3.1),k=rast(merkez.zxy*13.11+6.19);
  if(M.z==28.){
    float u,yas;
    vec3 ras=vec3(uv,rast(vec3(uv,h)));
    vec3 orta=savrul(a,A,r,dir,h,k,ras,t,u,yas);
    vec3 eksen=normalize(vec3(uv,h)-.5);
    float aci=17.*(k-.5)*yas+6.1*uv.x;
    float pay=smoothstep(0.,.118,yas)*(1.-smoothstep(.68,1.,yas));
    pos=orta+cevir(P,eksen,aci)*r*pay;
    n=cevir(N,eksen,aci);
    olculer=vec4(0.,0.,0.,ras.z);
    toprak=pay;
    sicak=pay*(.21+.44*u)*smoothstep(.34,.82,ras.z);
    emilim=.91*pay;
    return;
  }
  vec3 q=normalize(P);
  float yuk=textureLod(ayDoku,ayUv(q),1.).a-.5;
  vec3 v=q;
  v.xz=ry*v.xz;
  float gel=his.w;
  float yuz=dot(dir,a);
  float etki=.5+.5*yuz;
  float bas=catlamaAni(a,dir,h);
  float u=smoothstep(bas,.708+.193*(1.-etki)+.09*k,t);
  float isin=smoothstep(bas-.136,bas+.095,t+.049*gel)*smoothstep(.009,.47,gel);
  float ayir=smoothstep(max(.0,bas-.057),bas+.097,t);
  float m=sin(3.141593*u);
  vec3 kol=a*r;
  vec3 yildiz=v*(length(P)+.01411*yuk)*r;
  vec3 gelgit=r*gel*ayGergi(v,dir)*uv.y;
  vec3 of=A-H+kol;
  vec3 eksen=ayEkseni(h);
  vec3 mil=normalize(merkez.yzx+vec3(.41,-.23,.53));
  float donme=(.53-h)*5.73*u;
  float aci=(4.09+1.49*k)*u*(.18+.82*u);
  vec3 parca=yildiz+gelgit-kol;
  parca+=kol*(1.-uv.y)*ayir*(.659+.238*k);
  parca=cevir(parca,mil,donme);
  vec3 teget=cross(eksen,of)/max(1.,length(of));
  parca+=1.14*m*teget*dot(teget,parca);
  of+=m*r*vec3(.24*(h-.4),.178+.51*k,.69*(h-.4));
  of+=ayir*a*r*(.029+.12*k);
  of+=parca*(1.-.69*u);
  pos=H+cevir(of,eksen,aci)*(1.-u);
  n=cevir(cevir(n,mil,donme),eksen,aci);
  vec3 este=normalize(vec3(q.z,.00001,-q.x));
  este.xz=ry*este.xz;
  olculer=vec4(cevir(cevir(este,mil,donme),eksen,aci),h);
  toprak=isin;
  sicak=ayir*(.43*m+1.21*u);
  emilim=.88*ayir*(1.-smoothstep(.43,.86,u));
}
