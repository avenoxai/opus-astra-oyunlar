uniform highp sampler2D ayDoku;
vec3 ayIsigi(vec3 n,vec3 v,int tip){
  vec3 q=normalize(yerel);
  vec2 uv=vec2(.5+atan(q.x,q.z)/(2.*PI),.5+asin(clamp(q.y,-1.,1.))/PI);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=round(dx.x);dy.x-=round(dy.x);
  vec4 m=textureGrad(ayDoku,uv,dx,dy);
  vec2 p=m.gb*2.-1.;
  vec3 d=normalize(delik.xyz-dunya);
  vec3 parlak=vec3(1.,.36,.073);
  vec3 albedo=vec3(.98,.954,.931)*m.r*m.r;
  float cizgi=0.;
  if(tip==24){
    vec3 t=normalize(olculer.xyz);
    vec3 b=normalize(cross(n,t));
    n=normalize(n*sqrt(max(.005,1.-dot(p,p)))+t*p.x+b*p.y);
    // Derzden uzaklaşan sıcak kılcal çatlaklar. Kayalığın açık
    // rengini koruduğu soğuk kısımlarda ince bir yarık görünür.
    vec2 yz=yerel.yz+yerel.x*vec2(.47,-.718);
    float yarik=gur(yz*39.);
    float kesik=gur(yerel.xy*146.+yerel.z*93.+2.15*yarik);
    float tane=gur(yerel.zx*292.+56.*yerel.y);
    float isi=smoothstep(.24,.853,.45*yarik+.42*kesik+.24*tane-.13*olculer.w);
    float ham=doku.x-.163*(kesik-.31)-.155*(yarik-.4)-.057*(tane-.49);
    float sicaklik=toprak*(.18+1.71*isi);
    float kalin=.009+.064*sicaklik;
    float kesit=1.-smoothstep(.0,kalin,abs(ham));
    float kirik=smoothstep(.05,.36,toprak)*(1.-smoothstep(0.,.18+kalin,abs(ham)));
    albedo*=1.-.79*kirik;
    float yan=1.-smoothstep(.0,.047,abs(.127*kesik-.71*yarik+.109*tane+ham));
    cizgi=sicaklik*(kesit*(.19+1.27*kesik+1.13*yarik)+yan*.54*kirik);
    cizgi+=toprak*exp(-doku.x*23.)*(.074+.51*isi);
    // Gerilim bir kaya parçasının kenarından içeri yürür.
    // Yaklaşan yarık önce gölge düşürür, arkasından kor görünür.
    if(toprak>.006){
      vec2 damar=vec2(dot(yerel,vec3(.6,1.13,-.3)),dot(yerel,vec3(-.785,.21,1.06)));
      float kaya=gur0(damar*13.);
      vec2 b=22.*damar+vec2(.89*yarik,.54*kesik+.73*kaya);
      float egri=gur0(b);
      float bozuk=gur0(b*2.83+.94*yarik);
      float kesen=egri-.47+.277*(bozuk-.54)+.12*(tane-.5);
      float dal=gur0(b.yx*1.27+2.41*kaya)-.58+.18*(bozuk-.5);
      float damar1=abs(kesen);
      float iz=min(damar1,abs(dal)+.23*damar1);
      float kirik=1.-smoothstep(.002,.092,iz);
      float parlama=1.-smoothstep(.0,.031+.028*kaya,iz);
      float stres=smoothstep(.02,.58,toprak+.064*bozuk-.67*doku.x);
      float arac=stres*smoothstep(.029,.17,doku.x)*(1.-smoothstep(.71,1.,doku.x));
      float tutus=smoothstep(.257,.79,kaya*.55+kesik*.33+.27*bozuk);
      albedo*=1.-arac*.861*kirik;
      float sicakDal=arac*parlama*toprak*tutus;
      cizgi=cizgi*(.69+.62*kaya)+sicakDal*(.31+.883*bozuk+.49*tane);
    }
  }else{
    vec2 yatak=yerel.zy+yerel.x*vec2(.62,-.53);
    float gurultu=gur(yatak*22.);
    float tabaka=gur(vec2(doku.y*32.,gurultu*13.82));
    float kati=gur(yatak*157.+tabaka*5.);
    albedo=vec3(.175,.172,.169)*(.19+.48*tabaka+.86*kati);
    float ic=1.-smoothstep(.69,.983,doku.y);
    float cevher=gur(yerel.xy*15.13+yerel.z*15.1);
    float kirik=smoothstep(.53,.92,.43*gurultu+.36*cevher+.27*kati+.21*tabaka);
    float az=1.-smoothstep(.19,.61,olculer.w);
    cizgi=(.024+.55*ic+.55*az)*(.017+2.32*kirik*kirik)*toprak;
    cizgi+=.32*exp(-kare((doku.y-.91+.07*kati)*24.))*toprak*cevher;
  }
  vec3 yon=normalize(vec3(-.88,.672,-.334));
  float l=dot(yon,n);
  float lim=pow(1.-doy(dot(n,v)),3.5);
  float aydinlik=smoothstep(-.076,.077,l);
  vec3 col=albedo*vec3(1.51,1.464,1.35)*aydinlik*(.37+.88*doy(l));
  col+=albedo*vec3(.058,.146,.351)*(.39+.57*doy(n.y*-.5+n.z));
  col+=vec3(.062,.094,.147)*lim*(.34+.67*aydinlik);
  float e=length(dunya-delik.xyz)/delik.w;
  col+=parlak*(.14+.96*doy(dot(d,n)))*exp(-1.76*max(.0,e-.48))*albedo*2.61;
  col+=vec3(1.98,.369,.028)*(cizgi*(.79+.25*olculer.w)+sicak*sicak*.119);
  col+=vec3(.72,.6,.51)*max(.0,cizgi-1.13);
  return col;
}
