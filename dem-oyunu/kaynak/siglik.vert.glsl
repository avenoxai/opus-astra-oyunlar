// Vapurun en alt saç sırasını omurgayla birlikte değerlendir. Su
// koptuktan sonra artık güncel yalpa yerine ayrıldığı açıyı kullan.
vec3 islakSac(vec3 p,mat2 ry,float t,float tut){
  float boy=p.z/32.5;
  vec4 dip=omurga(t,tut,boy);
  float sal=sin(28.*zaman+p.z*.065)*.014*(sin(3.14159*tut)+.68*sin(3.14159*smoothstep(.0,.358,t)));
  p.xy=dondur(dip.x+egim.y)*p.xy;
  p.yz=dondur(dip.y+sal+egim.x)*p.yz;
  p.xz=ry*dondur(-dip.z)*p.xz;
  p.y+=dip.w;
  float u=smoothstep(.216+.078*boy,.921+.066*boy,t);
  vec3 q=konum.xyz-delik.xyz+p*(1.-.55*u);
  q+=vec3(.166,.62,-.378)*min(delik.w,39.)*sin(3.14159*u);
  return delik.xyz+cevir(q,normalize(vec3(.497,.92,.34)),3.25*u*u)*(1.-u);
}
void karinaSu(){
  float t=olcek.w;
  float tut=t>0.?1.:his.w;
  float yan=sign(P.x);
  float z=P.z+12.45*yan;
  float boy=.5+P.z/60.;
  bool perde=M.w==65.;
  bool damla=uv.y>.5;
  float iri=sin(z*1.383+.52*cos(.516*z));
  float dal=sin(z*.459+yan);
  float q=uv.x;
  // Aynı kesitte ince su, ana kütleden biraz daha uzun süre tutunur.
  float kop=.113+.214*boy+.024*iri+.016*dal;
  kop+=perde?.018*C.x:.058+.086*C.y+.029*uv.y;
  float yas=max(.0,t-kop)*1.8876;
  float cek=smoothstep(.12,.85,tut);
  mat2 ry=dondur(-konum.w);
  vec2 dis=ry*normalize(vec2(yan,1.27*P.z/30.));
  vec2 boyuna=vec2(-dis.y,dis.x);
  vec3 p=P;
  if(perde){
    float e=smoothstep(.0,kop,t);
    p.y+=.69*(1.-e)+.26*iri-.36*e;
    p.x*=1.049-.086*e;
  }
  vec3 ust=islakSac(p,ry,min(t,kop),tut);
  vec2 kol=delik.xz-konum.xz;
  kol*=min(1.,48./max(.01,length(kol)));
  float h=ust.y-konum.y;
  float s=.5324*tut+1.8876*t;
  vec3 v=ust;
  float parlak=cek*(1.-smoothstep(74.,112.,delik.w));
  if(perde){
    // Suyun ortası incelirken eteği dalga olarak yayılır. Baş
    // bodoslamanın suya bastığı tarafta tepe bir süre tersine döner.
    float a=q*q*(1.51-.51*q);
    float u=sin(3.14159*q);
    float girdap=sin(2.16*z-9.3*s+3.3*q+1.08*iri);
    float kaba=sin(.73*z+4.15*q+2.8*s);
    float dam=sin(5.1*z+3.4*iri-6.6*s+2.6*q);
    float basinc=(1.-smoothstep(.0,6.7,h))*cek;
    vec2 iz=konum.xz+ry*P.xz+dis*(4.61+3.5*s+.93*dal+1.06*kaba);
    v.xz=mix(ust.xz,iz,a);
    v.xz+=dis*((2.32+.47*iri)*yas+u*(.56*kaba+.276*dam+.32*girdap+1.24*basinc));
    v.xz+=boyuna*(.39*girdap*u+.56*dal*yas);
    v.xz+=kol*(.22*yas*yas+.085*a*s+.028*u);
    float ini=h+yas*(5.66+1.93*dal-45.*yas);
    v.y=konum.y+mix(max(ini,-1.2),-1.54,q*(1.18-.18*q));
    v.y+=u*cek*(.71+.51*dal+.39*girdap+.31*dam+1.29*basinc);
    parlak*=1.-smoothstep(.13,.36,yas);
    parlak*=1.-smoothstep(27.4,29.4,abs(P.z));
    parlak*=1.-smoothstep(.66,.991,q);
    h=ini;
  }else{
    // Kesitin alanı uzadıkça daralır. Çapı sabit aralıklı olmayan
    // boğumlardan sarkan damlaların yatay hızı omurgadan bağımsız.
    float r=C.x,b=C.y,f=C.z;
    float mes=damla?(.047+1.23*r):q;
    float dalga=sin(14.4*mes-10.7*s+17.*r);
    float omuz=sin(3.14159*mes+9.*f);
    float cap=(damla?.042+.117*f*f:.071+.142*f*f);
    float uzun=min(18.,max(.3,h)*(.366+.74*b)+1.23*r);
    float sarkma=mes*(uzun*(.72+.28*mes)+yas*(1.4+4.15*r));
    float etki=smoothstep(.0,1.4,h);
    v.y+=yas*(4.85+4.3*r-(31.68+21.*f)*yas)-sarkma;
    v.xz+=dis*(mes*(.44+3.1*f+.38*omuz+.073*dalga)+yas*(1.26+4.36*b));
    v.xz+=boyuna*(mes*(1.36*r-.735+.28*omuz)+yas*1.11*dal);
    v.xz+=kol*(.173*yas*yas+.047*mes*mes);
    if(damla){
      float n=mes+yas;
      v.xz+=dis*(n*(b-.17)*2.31)+boyuna*(2.74*n*(f-.61));
      v.y+=N.y*(1.31+1.79*b+1.63*yas)*cap;
    }else{
      cap*=.736+.27*dalga+.195*omuz;
      cap*=1.-smoothstep(.91,1.,q);
    }
    v.xz+=N.xz*cap;
    parlak*=etki*(1.-smoothstep(.18,.57,yas));
    parlak*=smoothstep(.0,1.08,v.y-konum.y);
  }
  dunya=v;
  normal=N;
  yerel=vec3(z,h,uv.y);
  doku=vec2(q,yas);
  renk=vec4(C.xyz,parlak);
  ozellik=M;
  olculer=vec4(s,t,tut,yan);
  sicak=toprak=emilim=0.;
  gl_Position=vp*vec4(v,1.);
}
