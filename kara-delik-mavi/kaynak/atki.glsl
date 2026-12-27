// Yörüngedeki her merkezin ardında bir kol kalır. Beslenen gaz,
// geniş dış kıvrımdan içeriye, dönüş yönünde hızlanarak akar.
void atki(vec3 w,vec3 v,inout vec3 pos,inout vec3 c,inout float alfa,
          inout float size,inout float aci,inout float en){
  int tane=gl_VertexID/6;
  bool soguk=(tane&1)!=0;
  vec4 kaynak=soguk?diger:delik;
  float t=kuvvet.z,d=max(.001,kaynak.w);
  float tur=t*(1.19+.79*t*t);
  float u=fract(w.x-tur*(.96+.092*w.y));
  float g=4.*u*(1.-u);
  float vur=sin(24.*u+21.*tur+1.7*v.y);
  float sac=w.y*w.y*w.y;
  float ara=(v.x+v.y-1.)*(.047+.58*sac*sac);
  float kot=(v.y-v.x)*(.046+.31*sac*sac);
  float faz=kuvvet.w+(soguk?3.14159265:0.);
  float yar=length(kaynak.xz-odak.xz);
  vec3 teget;
  bool bag=(tane/2)%11==0;
  if(bag){
    // İki iç akıntı kütle merkezinde karşılaşır. Delikler
    // yaklaştıkça aradaki geçit gittikçe incelir ve kapanır.
    vec2 eks=vec2(cos(faz),sin(faz));
    vec2 yan=vec2(-eks.y,eks.x);
    float b=.194*yar;
    pos=mix(kaynak.xyz,odak.xyz,u);
    pos.xz+=yan*(b*g+.38*d*ara);
    pos.y+=d*(.055*g+.36*kot);
    teget=odak.xyz-kaynak.xyz;
    teget.xz+=yan*(4.*b*(1.-2.*u));
    teget.y+=.22*d*(1.-2.*u);
    alfa*=.62*smoothstep(1.37*d,2.68*d,odak.w);
  }else{
    // Ana akımın çevresinde örülen ince iplikler ve savrulan toz.
    // Açısal gecikme artarken kuyruk dışa doğru uzar.
    float gec=1.93+2.21*t*t;
    float eg=gec*u;
    vec2 eks=vec2(cos(faz-eg),sin(faz-eg));
    vec2 yan=vec2(-eks.y,eks.x);
    float pay=w.y<.54?-.031:.082;
    float orgu=pay*g;
    float ac=13.*u+7.3*tur+.64*v.z;
    vec2 ip=vec2(sin(ac),cos(ac));
    float adim=.157*odak.w+d*(.61+.43*t);
    float r=yar+u*adim+d*(.104+.22*u*u+orgu*ip.x+ara*(.33+u));
    pos.xz=odak.xz+r*eks;
    pos.y=mix(kaynak.y,odak.y,u)+d*(.169*g+orgu*ip.y+kot*(.42+u));
    float dg=4.*(1.-2.*u);
    vec2 egim=pay*dg*ip+13.*orgu*vec2(ip.y,-ip.x);
    teget.xz=(adim+d*(.44*u+egim.x+ara))*eks-gec*r*yan;
    teget.y=odak.y-kaynak.y+d*(.169*dg+egim.y+kot);
  }
  // Teğeti ekrana yansıt. Merceğin enine ya da boyuna hareketi
  // çizgileri yerinden oynatmasın, telefonda ince uçlar kaybolmasın.
  vec4 p=vp*vec4(pos,1.),q=vp*vec4(teget,0.);
  vec2 yon=(q.xy-p.xy*q.w/max(.001,p.w))*ekran;
  aci=atan(yon.y+.0001,yon.x);
  float kor=v.z*v.z*v.z;
  float parlak=kor*kor*(.61+.39*vur);
  float genis=(.76+.63*w.z*w.z+.61*parlak)*clamp(ekran.y/1080.,.84,1.21);
  size=genis*2.*p.w/max(1.,length(vec2(vp[1].y,vp[2].y))*ekran.y);
  en=1.41+(2.1+2.96*t)*(1.-.45*sac)+2.17*v.x;
  vec3 renk=soguk?vec3(.058,2.55,4.18):vec3(5.73,1.39,.097);
  vec3 isik=soguk?vec3(1.46,6.22,6.48):vec3(7.67,4.4,1.26);
  c=mix(renk,isik,parlak)*(.71+.21*vur+.34*kor);
  float guc=smoothstep(.0,.118,t)*(1.-smoothstep(.949,1.,t));
  float omur=smoothstep(.013,.184,u)*(1.-smoothstep(.689,.992,u));
  alfa*=guc*omur*(.231+.23*v.z+.088*vur)*(1.-.36*sac);
}
