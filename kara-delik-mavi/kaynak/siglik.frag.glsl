vec4 karinaRenk(){
  vec3 bak=normalize(kamera-dunya);
  float z=yerel.x;
  float h=max(.0,yerel.y);
  float q=doku.x;
  float yas=doku.y;
  float s=olculer.x;
  float isil=doy(dot(-gunes,bak));
  // İnce akıntılar ve damlalar, gün ışığını ön yüze kadar geçirir.
  if(ozellik.w==66.){
    bool damla=yerel.z>.5;
    vec3 n=normalize(normal+vec3(.0001));
    float ken=1.-abs(dot(n,bak));
    float parlak=pow(doy(dot(reflect(-bak,n),gunes)),12.);
    float iz=gur(vec2(7.3*z,q*8.13+13.*renk.z-10.31*s));
    float kir=damla?.82:smoothstep(.29,.88,.96*iz+.116*ken+.18*yas);
    vec3 mavi=mix(vec3(.04,.41,.57),vec3(.86,1.22,1.35),kir);
    mavi+=vec3(1.,.73,.41)*(.39*ken*ken+2.11*parlak+.51*isil*renk.z);
    float a=damla?.32+.41*renk.z:.29+.38*kir+.14*ken;
    if(!damla)a*=smoothstep(.01,.31,iz+.14-.34*yas);
    return vec4(mavi,a*renk.w);
  }
  // Uzayan sütunun iki ekseninde farklı frekanslar. Kopmadan önce
  // saydam yırtıkların kenarında kabarcıklar birikir.
  float cek=smoothstep(1.7,12.4,h);
  float der=q*(1.49+.23*h);
  vec2 u=vec2(.86*z,der-4.18*s);
  float girdap=gur(u*vec2(.61,.78));
  vec2 yon=u+vec2(.62,.44)*(girdap-.5);
  float lif=gur(yon*vec2(2.26,.87));
  float tane=gur(yon*vec2(7.83,2.31)+lif*.93);
  float dantel=gur(yon*vec2(16.52,8.11)+tane*1.47);
  float pul=gur(yon*vec2(34.12,16.34)+girdap*.873);
  float kat=.39*girdap+.34*lif+.19*tane+.08*dantel;
  float bos=.129*cek+1.1*yas+.087*(1.-q);
  float film=smoothstep(.076,.38,kat-bos);
  float ken=4.*film*(1.-film);
  float hava=.27*lif+.27*tane+.263*dantel+.22*pul+.29*q+.27*ken;
  float kopuk=smoothstep(.473,.978,hava);
  vec3 n=cross(dFdx(dunya),dFdy(dunya));
  n*=inversesqrt(max(1.e-24,dot(n,n)));
  n=normalize(n+vec3(tane-.5,lif+pul-.99,dantel-.5)*.73);
  vec3 r=reflect(-bak,n);
  float fres=pow(1.-doy(abs(dot(bak,n))),3.);
  float gun=pow(doy(dot(r,gunes)),31.);
  vec2 ekranYeri=gl_FragCoord.xy/ekran;
  vec2 sapma=.012*vec2(n.x-n.z*.63,n.y)*vec2(ekran.y/ekran.x,1.);
  vec3 arkasi=texture(kirilim,ekranYeri+sapma).rgb;
  vec3 gol=vec3(.013,.174,.256)+vec3(.052,.376,.453)*kat;
  vec3 su=mix(gol,arkasi*vec3(.36,.77,.81),.234+.29*cek);
  su=mix(su,ortam(r),.089+.412*fres);
  su+=vec3(.191,.67,.68)*(.12+.32*isil)*kat;
  vec3 beyaz=vec3(.76,1.09,1.22)*(.46+.42*kat+.44*pul);
  beyaz+=vec3(1.,.74,.56)*(.18+.42*fres)*isil;
  vec3 renkSu=mix(su,beyaz,kopuk)+vec3(1.93,1.14,.48)*gun;
  float a=.573+.31*kopuk+.091*fres-.19*cek;
  return vec4(renkSu,renk.w*a*film);
}
