// Çayda soğurma. İç yüzeyin örneklenen profili milimetreden
// metreye çevrildi. Görüş ışınının sıvıdan çıktığı kesiti ara.
float demYari(float h){
  float r=.01767+.00804*(1.-smoothstep(.021,.0507,h));
  return r-.0052*(1.-smoothstep(.0061,.017,h))+.0121*smoothstep(.0507,.095,h);
}
vec3 demRengi(vec3 p,vec3 n,vec3 v,vec3 l,vec3 env,float nv){
  vec3 ray=refract(-v,n,.748);
  float a=0.,b=.079;
  for(int i=0;i<9;i++){
    float k=.5*(a+b);
    vec3 q=p+k*ray;
    float r=demYari(q.y);
    if(q.y<.0061||q.y>.0839||dot(q.xz,q.xz)>r*r)b=k;
    else a=k;
  }
  vec3 q=p+ray*b;
  float e=(demYari(q.y+.001)-demYari(q.y-.001))*500.;
  vec3 dis=normalize(vec3(q.x,-e*length(q.xz),q.z)+vec3(.00001));
  float ayak=1.-smoothstep(.006,.0067,q.y);
  dis=normalize(mix(dis,vec3(0.,-1.,0.),ayak));
  if(q.y>.0837)dis=vec3(0.,1.,0.);
  vec3 cik=refract(ray,-dis,1.3369);
  float icYansi=1.-step(.001,dot(cik,cik));
  vec3 yon=normalize(mix(cik,reflect(ray,dis),icYansi));
  vec3 albedo=ortam(yon);
  if(kupa>.5){
    vec3 bak=yon;
    // Aşağı giden ışın tabağın sırını görür.
    if(yon.y<-.01){
      vec3 vur=q+vec3(0.,.0052,0.)-yon*(q.y+.0052)/yon.y;
      float tabak=1.-smoothstep(.046,.064,length(vur.xz));
      albedo=mix(albedo,vec3(2.36,1.72,1.27),.87*tabak);
    }
    vec3 arka=textureLod(ortamKupu,bak,1.63).rgb;
    albedo=mix(albedo,arka,.45-.21*ayak);
  }
  float kesit=doy(dot(yon,l));
  float h=p.y;
  float kirik=gur0(p.xy*vec2(59.,197.)+vec2(zaman*.31,p.z*169.));
  float karis=gur0(p.zy*vec2(157.,81.)+vec2(h*210.+kirik,zaman*.45));
  vec3 yog=vec3(30.4,73.9,159.)*(.94+.095*kirik+.061*karis);
  float uzun=clamp(b,.003,.079)*(.976+icYansi*.34);
  vec3 ic=exp(-yog*uzun);
  float ken=pow(1.-doy(nv),1.82);
  float isik=pow(kesit,19.)+7.4*pow(kesit,111.);
  float bant=exp(-kare((h-.032+.005*ray.x+.00086*kirik)*93.));
  vec3 ilik=vec3(1.76,1.21,.31);
  vec3 aydin=vec3(.116,.046,.021)+albedo*(.97-.34*icYansi)+isik*ilik;
  aydin+=ilik*(.184+.39*karis)*(.15+1.05*bant+.46*ken);
  float govde=smoothstep(.015,.043,h);
  float bel=exp(-kare((h-.057+.002*ray.x)*126.));
  aydin*=.089+.794*govde-.331*bel;
  aydin*=.68+.53*smoothstep(-.52,.46,dot(n,-l));
  aydin+=ilik*vec3(1.,.86,.36)*(.19+.39*govde)*ken;
  // Cam belindeki sıcak çizgi, tabağa düşen güneşin kırılmış görüntüsü.
  float par=abs(n.x+.149*n.z);
  float yans=exp(-kare((par-.65+.05*karis)*7.9));
  float yans2=exp(-kare((par-.73+.037*karis)*19.));
  float yay=pow(doy(dot(yon,normalize(vec3(-.41,-.36,-.747)))),13.);
  float ates=exp(-kare((h-.051+ray.x*.004+.002*karis)*82.));
  aydin+=vec3(2.6,1.7,.74)*(yans*.64+yans2*1.04+yay*.99)*ates;
  aydin+=vec3(2.19,1.62,.85)*smoothstep(.59,.94,par)*govde*(.41+karis);
  aydin*=.62+.51*smoothstep(.43,.80,par);
  vec3 c=ic*aydin+vec3(.0156,.00119,.0003)*(1.-ic);
  float yuzey=smoothstep(.0831,.0838,h)*smoothstep(.26,.8,n.y);
  float isigim=.62+.52*dot(l,normalize(vec3(p.x,.012,p.z)));
  float hal=exp(-kare((length(p.xz)-.0261)*1007.));
  vec3 yuz=vec3(.103,.013,.0008)*(.19+.46*isigim)+min(env,vec3(3.21))*(.008+.079*ken);
  yuz+=vec3(.91,.28,.012)*hal*(.22+.68*isigim);
  return mix(c,yuz,yuzey);
}
// Bir mercek gibi davranan bardağın gölgesinde, cidardan ve
// içbükey belden gelen ışık iki ayrı yayda toplanır.
vec3 demIzi(vec2 p){
  p=vec2(dot(p,vec2(.36,.93)),dot(p,vec2(-.93,.36)));
  if(p.x<.053||p.x>.231||abs(p.y)>.064)return vec3(0.);
  vec2 q=p-vec2(.126,.0);
  float bel=length(q*vec2(.58,1.47));
  float k=gur0(p*vec2(94.,201.)-vec2(.39,.12)*zaman);
  float odak=exp(-kare((p.y+.0012*sin(p.x*151.)+.0009*k)*179.));
  float yiv=abs(p.y+.0013*(k-.5))-(.011+.103*(p.x-.127)+.0027*sin(p.x*86.));
  float yay=abs(yiv)+.00063*k;
  float ken=exp(-kare((bel-.0225+.0014*k)*437.));
  float ort=exp(-kare(bel*38.));
  float boya=smoothstep(.075,.116,p.x)*(1.-smoothstep(.132,.183,p.x));
  vec3 g=vec3(.87,.116,.007)*(.51*ort+.64*ken);
  g+=vec3(1.23,.36,.04)*boya*(.28*odak+.56*exp(-kare(481.*yay)))*(.62+.71*k);
  g+=vec3(2.4,1.22,.36)*odak*ken*(.83+.36*k);
  return g;
}
