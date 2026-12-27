// Geometri metre cinsinden. Merkez, üçgenin bütün köşelerinde aynı.
// Cam kırıkları ayrı, ahşaplar birer pervaz, tekerler birer dingil olarak çıkar.
void vagonBuk(mat2 ry,inout vec3 pos,inout vec3 n){
  float t=olcek.w;
  float fren=t>0.?1.:his.w;
  vec3 m=merkez;
  bool makas=m.y>3.43;
  bool cati=!makas&&m.y>2.90&&abs(m.z)<4.08;
  bool cam=M.x<.19&&M.y>.54&&m.y>1.67&&m.y<2.67;
  // Uzun pencere altı kuşağı ve şasi kaplaması sacla birlikte bükülür.
  bool odun=M.z==3.&&m.y<2.71&&abs(m.y-1.687)>.002&&abs(m.y-1.701)>.002;
  bool dingil=m.y<.68&&abs(m.x)<.94&&abs(abs(m.z)-1.593)<.6;
  bool far=abs(m.z)>4.04&&abs(m.x)<.223&&abs(m.y-1.225)<.216;
  bool parca=makas||cam||odun||dingil||far;
  vec3 d=delik.xyz-konum.xyz;
  vec2 cek=d.xz*inversesqrt(dot(d.xz,d.xz)+.36);
  vec2 yer=transpose(ry)*cek;
  vec3 yan=vec3(cek.y,0.,-cek.x);
  vec3 p=P*olcek.xyz;
  vec3 piv=m;
  if(makas)piv=vec3(0.,4.08,.13);
  if(far)piv=vec3(0.,1.225,sign(m.z)*4.127);
  if(dingil)piv=vec3(0.,.331,sign(m.z)*1.593);
  if(odun){
    // Altı geniş yan pencere, çift kanatlı kapılar ve ön sahanlık.
    float z=abs(m.z);
    if(z<2.56)piv=vec3(sign(m.x)*1.088,2.164,(floor(m.z/.852)+.5)*.852);
    else if(z<3.57)piv=vec3(sign(m.x)*1.09,m.y<1.6?1.094:2.131,sign(m.z)*(z<3.04?2.824:3.259));
    else piv=vec3(abs(m.x)<.53?0.:sign(m.x)*.777,2.164,sign(m.z)*(abs(m.x)<.53?4.02:3.88));
  }
  piv*=olcek.xyz;
  // İvme sac boyunca süreklidir. Sağlam parçaların gecikmesini tek
  // mafsaldan ölçmek de eklentilerin kalkarken dağılmasını önler.
  // Delik vagonun altından geçerse baş ve kıç birden yer değiştirmez.
  float orta=1.-dot(cek,cek);
  float boy=dot(vec2(2.36,8.6),abs(yer))+.24+7.4*orta*orta;
  float uzak=clamp(.5-dot((parca?piv:p).xz,yer)/boy,0.,1.);
  float h=parca?rast(piv+12.9):0.;
  float r=parca?rast(piv.zxy+41.7):0.;
  float alt=1.-smoothstep(.55,2.68,p.y);
  vec2 aralik=vec2(.216+.125*uzak+.034*alt,.799+.131*uzak+.052*alt);
  if(makas)aralik=vec2(0.,.502);
  if(cati)aralik=vec2(.038+.086*uzak,.544+.124*uzak);
  if(cam)aralik=vec2(.089+.108*uzak+.068*h,.551+.153*uzak+.093*r);
  if(odun)aralik=vec2(.16+.123*uzak+.043*h,.659+.14*uzak+.092*r);
  if(far)aralik=vec2(.278+.114*uzak,.821+.117*uzak);
  if(dingil)aralik=vec2(.398+.167*uzak,.89+.105*uzak);
  float u=smoothstep(aralik.x,aralik.y,t);
  float atis=4.*u*(1.-u);

  // Önce yaylar yük alır. Bir ucun dingil yatağı açılınca diğer uç hala
  // ray hizasındadır. Yük öteki uca geçerken kabuk boyuna burkulur.
  float ger=fren*fren*(1.-smoothstep(.05,.291,t));
  float kaldir=smoothstep(.003,.343,t);
  float vur=4.*kaldir*(1.-kaldir);
  n.xz=transpose(ry)*n.xz;
  float boyuna=dot((parca?piv:p).xz,yer)/boy;
  if(parca){
    vec3 mil=normalize(vec3(h-.51,r-.423,.31));
    if(makas)mil=vec3(.8,0.,.6);
    if(dingil)mil=vec3(1.,0.,0.);
    float don=(cam?11.2:odun?6.7:2.1)*(r-.5)*u;
    if(makas)don=1.72*u;
    if(dingil)don=-3.72*u;
    // Ahşap damarına doğru yarılır. Camın koyu yüzü daralırken üzerindeki
    // ince, açık renkli yansıma çizgileri bir süre daha seçilir.
    float dar=cam?(M.x>.17?.34:.61):odun?.739:0.;
    float en=1.-dar*smoothstep(.0,.315,u);
    float lif=1.+(odun?.58:cam?.39:0.)*atis;
    if(makas){
      float ez=smoothstep(.455,.733,u);
      en*=1.-.87*ez;
      lif*=1.-.57*ez;
    }
    p.xz=piv.xz+(p.xz-piv.xz)*en;
    p.y=piv.y+(p.y-piv.y)*lif;
    n.xz/=en;
    n.y/=lif;
    p=piv+cevir(p-piv,mil,don);
    n=cevir(n,mil,don);
  }
  if(!dingil){
    float kas=.43*vur+kaldir;
    mat2 eg=dondur(-.158*yer.y*kas+.014*ger);
    mat2 bur=dondur((.286*boyuna-.135*yer.x)*kas+.013*ger*sin(zaman*38.));
    p.y-=.53;
    p.yz=eg*p.yz;
    p.xy=bur*p.xy;
    p.y+=.53;
    n.yz=eg*n.yz;
    n.xy=bur*n.xy;
    p.y+=1.08*kaldir+.393*vur+.014*ger*sin(zaman*46.);
    float kot=parca?mix(P.y,piv.y,u):P.y;
    p.xz+=yer*(.048*ger*P.y+(.145*kot+.75*boyuna*boyuna)*kas);
    if(makas)p.y+=.182*ger*ger+1.21*smoothstep(0.,.224,t);
    if(cati)p.y+=.824*smoothstep(.017,.263,t);
  }
  float kal=1.-fren;
  p.z+=.273*(1.-kal*kal*kal*kal);
  p.xz=ry*p.xz;
  n.xz=ry*n.xz;

  // Şasi şerit gibi uzar. Kırılan camın geniş yayı ve tahta çerçevelerin
  // daha alçak dönüşü aynı sarmalda farklı anlarda kaybolur.
  vec3 eks=normalize(vec3(.056,1.,.268)+.45*yan);
  float devir=3.27;
  if(parca){
    float acil=cam?2.54:odun?1.49:dingil?.84:.36;
    p+=atis*acil*(yan*(h-.58)+vec3(0.,.45+.32*r,0.));
    if(cam||odun)devir=3.49+1.36*r;
    if(dingil)devir=3.96;
  }
  float aci=devir*u*u;
  pos=delik.xyz+cevir(p-d,eks,aci)*(1.-u)*(1.+.39*u);
  pos.y+=(dingil?1.36:.68)*atis;
  n=cevir(n,eks,aci);
  sicak=(odun?.16:.24)*atis+.255*u;
  if(cam)sicak=(.046+.13*C.b)*atis+.057*u;
}
