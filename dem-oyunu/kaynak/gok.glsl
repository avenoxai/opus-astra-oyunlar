in vec2 uv;
out vec4 cikti;
uniform mat3 bakis;
uniform sampler2D kumulus;
uniform highp sampler2D ayDoku;
// Ufukta yükselen Ay'da da yaklaştığımızda göreceğimiz denizler var.
// Açısal çapını uzaktan seçilebilecek kadar büyüt.
vec3 ayDogusu(vec3 v,vec3 renk){
  float gec=smoothstep(.4,.68,hava.x)*(1.-smoothstep(1220.,5800.,delik.w));
  if(gec<.001||v.x<.43||v.y<.0)return renk;
  float yuk=.025+.164*smoothstep(.36,.77,hava.x)+.132*smoothstep(.77,1.,hava.x);
  vec3 merkez=normalize(vec3(.964,yuk,.266));
  float r=.046;
  vec3 sag=normalize(cross(merkez,vec3(0.,1.,0.)));
  vec2 q=vec2(dot(v,sag),dot(v,cross(sag,merkez)))/r;
  float l=length(q);
  if(l>7.)return renk;
  vec3 isik=mix(vec3(1.23,.694,.36),vec3(.732,.838,1.19),smoothstep(.68,.93,hava.x));
  float a=gec*smoothstep(.012,.097,v.y);
  vec3 c=renk;
  if(l<1.04){
    vec3 p=vec3(q,sqrt(max(0.,1.-dot(q,q))));
    vec2 uv=vec2(.5+atan(p.x,p.z)/(2.*PI),.5+asin(clamp(p.y,-1.,1.))/PI);
    float lod=max(0.,log2(float(textureSize(ayDoku,0).x)/(r*ekran.y*4.1)));
    float m=textureLod(ayDoku,uv,lod).r;
    float lam=dot(p,normalize(vec3(-.46,.33,.835)));
    float f=smoothstep(-.11,.06,lam)*(.54+.62*doy(lam));
    vec3 ay=isik*(.26+3.17*m*m)*f+renk*.42+vec3(.037,.055,.096);
    c=mix(c,ay,a*(1.-smoothstep(.979,1.016,l)));
  }
  return c+isik*a*(.179*exp(-.22*l*l)+.365*exp(-5.7*abs(l-1.)));
}
float gokTohum(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
vec3 yildiz(vec2 v,float k,float esik){
  vec2 uv=v*k;
  vec2 p=floor(uv);
  float sec=gokTohum(p);
  vec2 c=vec2(gokTohum(p+93.),gokTohum(p-51.));
  vec2 r=uv-p-.7*c-.15;
  float l=dot(r,r);
  float par=smoothstep(esik,1.,sec);
  float n=par*par*(.84+.16*sin(zaman*1.4+54.*sec));
  return mix(vec3(.49,.698,1.),vec3(1.,.696,.41),c.x)*n*(2.4*exp(-650.*l)+.147*exp(-63.*l));
}
/*YER*/
vec3 havaTabakasi(vec3 v,vec3 gok,float gece){
  if(v.y<.001)return gok;
  // Kubbenin yatay ekseni azimut. Düşey eksende ufuk daha çok yer tutar.
  vec3 w=normalize(v+vec3(.0071,.0007,-.0017)*v.y*zaman);
  float u=atan(w.x,-w.z)/(2.*PI)+.5;
  float h=sqrt(w.y);
  h=sqrt(w.y/(1.43-.43*h));
  h=sqrt(w.y/(1.43-.43*h));
  vec4 bul=textureLod(kumulus,vec2(u,h),.21);
  float a=smoothstep(.08,.53,hava.x);
  float cosG=doy(dot(v,gunes));
  float sac=pow(cosG,9.);
  vec3 golge=mix(vec3(.285,.378,.537),vec3(.134,.144,.227),a);
  vec3 yuk=mix(vec3(.353,.389,.448),vec3(.177,.125,.151),a);
  vec3 parlak=mix(vec3(1.42,1.25,1.01),vec3(1.49,.705,.259),a);
  vec3 bulut=golge*bul.a+yuk*bul.g+parlak*bul.r*(.896+1.08*sac);
  bulut+=parlak*bul.b*(.243+.77*sac+1.53*pow(cosG,87.));
  bulut+=parlak*bul.r*(1.-bul.a)*.61;
  vec3 karanlik=bul.a*vec3(.022,.018,.051)+vec3(.027,.037,.083)*bul.g;
  karanlik+=bul.r*vec3(.041,.027,.04)+bul.b*vec3(.036,.061,.11);
  bulut=mix(bulut,karanlik,gece);
  float gor=smoothstep(.009,.115,v.y)*(.98-.36*gece);
  return gok*(1.-bul.a*gor)+bulut*gor;
}
void main(){
  vec3 v=normalize(bakis*vec3(uv*2.-1.,1.));
  float gir=smoothstep(7.397,9.54,log(delik.w));
  if(gir>.999){cikti=vec4(evren(v),1.);return;}
  vec3 c=ortam(v);
  float gece=smoothstep(.48,.98,hava.x);
  vec2 p=v.xz/(max(.001,v.y)+.068)*1.87;
  p.x+=zaman*.004;
  float bulut=gur(p)+.5*gur(p*2.13)+.26*gur(p*4.6)+.13*gur(p*8.22);
  float maske=.25*smoothstep(.84,1.31,bulut)*smoothstep(.009,.16,v.y);
  vec3 ince=mix(vec3(1.35,1.06,.89),vec3(1.23,.37,.19),smoothstep(.0,.53,hava.x));
  ince=mix(ince,vec3(.054,.051,.113),gece);
  c=mix(c,ince,maske);
  c+=vec3(8.,5.,3.)*smoothstep(.9995,.9999,dot(gunes,v))*(1.-gece);
  if(gece>.001){
    vec2 t=v.xz/(v.y+1.138);
    vec3 z=yildiz(t,78.,.89)+.39*yildiz(t,132.,.71);
    c+=z*smoothstep(.003,.23,v.y)*gece*(1.-maske);
  }
  if(v.y<.31&&hava.x>.25&&delik.w<1440.){
    float safak=smoothstep(.25,.62,hava.x)*(1.-smoothstep(.66,.965,hava.x));
    float ufuk=exp(-abs(v.y-.006)*12.82);
    c+=vec3(1.,.314,.078)*ufuk*safak*(.42+.37*v.x);
    c+=vec3(.043,.014,.007)*gece*ufuk;
  }
  c=ayDogusu(v,c);
  c=havaTabakasi(v,c,gece);
  if(gir>.0)c=mix(c,evren(v),gir);
  cikti=vec4(c,1.);
}
