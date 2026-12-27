// Dünya için farklı genişlikte cepheler. Her nokta küre üzerinde,
// dolayısıyla doku boylam sınırında kapanır. Kırmızı kanalda optik
// kalınlık, yeşilde kabartı, mavide yüksek tüller var.
in vec2 uv;
out vec4 cikti;

float oruntu(vec3 r){
  vec3 i=floor(r),f=fract(r);
  f*=f*(3.-2.*f);
  vec2 q=i.xy+f.xy+i.z*vec2(91.,37.);
  return mix(gur0(q),gur0(q+vec2(91.,37.)),f.z);
}
vec3 eksen(float dogu,float kuzey){
  float y=radians(kuzey),x=radians(dogu);
  return vec3(cos(y)*cos(x),sin(y),cos(y)*sin(x));
}
vec3 merkezRuzgari(vec3 n,vec3 m,float r,float yon,inout vec3 firtina){
  vec3 y=n-m;
  float u=length(y)/r;
  if(u>2.18)return n;
  vec3 dogu=normalize(cross(m,vec3(0.,1.,0.)));
  vec3 kuzey=cross(dogu,m);
  float a=atan(dot(y,kuzey),dot(y,dogu));
  float e=1.-smoothstep(.26,2.18,u);
  float h=yon*(4.31*exp(-1.74*u)+.831*e);
  float kip=oruntu(n*58.+41.6)+.34*oruntu(n*231.29);
  float p=a+yon*(3.24*log(.12+u)+.719*(kip-.67));
  float bas=.577*sin(p*2.+.72*sin(p*3.+a)+.32*sin(5.*p))+.423*cos(3.*p+2.13*a+4.629*kip);
  float dis=1.-smoothstep(.39,1.94,u);
  float k=exp(-5.61*u);
  firtina.x=max(firtina.x,(.117+.179*bas+.161*(kip-.72))*dis+.617*k);
  firtina.y=max(firtina.y,1.-smoothstep(.041,.117,u));
  firtina.z=max(firtina.z,dis*(.26+.23*bas+.24*kip));
  return n+cross(m,n)*sin(h)*e-(n-dot(n,m)*m)*(1.-cos(h))*e;
}
void main(){
  float boy=(uv.x-.5)*2.*PI,en=(uv.y-.5)*PI;
  vec3 n=vec3(cos(en)*cos(boy),sin(en),cos(en)*sin(boy));
  vec3 firtina=vec3(.0);
  n=merkezRuzgari(n,eksen(62.8,11.95),.103,1.,firtina);
  n=merkezRuzgari(n,eksen(83.7,-29.6),.157,-1.,firtina);
  n=merkezRuzgari(n,eksen(147.3,34.6),.179,1.,firtina);
  n=merkezRuzgari(n,eksen(-37.9,47.2),.172,1.,firtina);
  n=merkezRuzgari(n,eksen(-128.6,-22.2),.137,-1.,firtina);

  // Eğilen batı rüzgarları, alan boyunca uzanan ince tül ve
  // alçakta kümelenmiş, gölge düşüren yoğun bulut kümeleri.
  float buyuk=oruntu(4.8*n+7.6);
  float ruzgar=oruntu(9.76*n+53.66);
  float orta=oruntu(24.18*n+7.58);
  float k=sin(9.4*n.y+2.*buyuk)+.83*sin(18.8*n.y-3.5*ruzgar);
  float x=.076*k+.114*buyuk+.045*orta;
  vec3 q=n;
  q.xz=mat2(cos(x),sin(x),-sin(x),cos(x))*n.xz;
  q.y+=.127*(ruzgar-.5)+.036*(orta-.5);
  float hali=oruntu(q*vec3(8.31,15.8,8.31)+3.49);
  float bant=oruntu(q*vec3(14.7,36.26,14.7)+68.67);
  float islak=oruntu(4.57*q+11.7);
  float y=abs(n.y);
  float kuru=.088*exp(-kare((y-.37)*5.96));
  float nem=.079*exp(-kare((y-.808)*4.8));
  float dagil=.5+.5*sin(q.y*68.+7.52*ruzgar+3.69*buyuk+2.5*orta);
  vec3 d=n*84.+vec3(41.,5.,15.)+.91*orta;
  float ayrinti=.465*oruntu(d)+.273*oruntu(d*2.11+7.21)+.178*oruntu(d*4.39)+.084*oruntu(d*9.05);
  float ince=oruntu(vec3(q.x,q.y*2.2,q.z)*53.+2.9*orta);
  float tabaka=.256*hali+.237*bant+.098*islak+.164*orta+.245*ayrinti;
  tabaka+=nem-kuru+.068*(dagil-.5)+.78*firtina.x;
  float kap=smoothstep(.49,.698,tabaka);
  float topar=.23+.77*smoothstep(.298,.692,ayrinti+.32*firtina.x);
  float tul=smoothstep(.474,.824,.44*ince+.326*bant+.234*orta+.06*dagil);
  float yuk=.54*ayrinti+.19*ince+.14*orta+.13*kap;
  float a=1.-firtina.y;
  cikti=vec4(kap*topar*a,yuk,(.213*tul+.286*firtina.z)*a,kap*a);
}
