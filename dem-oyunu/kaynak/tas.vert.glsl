// Kubbe ve seyir katı ilk ivmeyi alır. Her yatak derzi açıldıkça
// taşlar ayrı hızlarla yükselir ve dönerek akışa katılır.
void kuleYik(mat2 ry,inout vec3 pos,inout vec3 n){
  float t=olcek.w;
  vec3 he=delik.xyz;
  vec3 a=konum.xyz;
  float d=delik.w, b=his.z;
  vec3 gelen=normalize(vec3(he.x-a.x,.001,he.z-a.z));
  vec3 yan=cross(vec3(0,1,0),gelen);
  float y=merkez.y;
  bool cati=y>49.17;
  float e=clamp(y/63.,0.,1.);
  vec3 olcu=vec3(3.65,2.63,3.65);
  if(y>36.)olcu*=1.56;
  vec3 blog=(floor(merkez/olcu)+.5)*olcu;
  if(cati)blog=vec3(.0,54.12,.0);
  vec3 m=blog*olcek.xyz;
  m.xz=ry*m.xz;
  vec3 tas=pos-(a+m);
  float h=rast(blog+17.45);
  float r=rast(blog.xzy+5.61);
  float k=rast(blog.zyx*1.26+27.47);
  float pay=cati?.0:.071+(1.-e)*.21+.152*h;
  float son=cati?.673:.749+.115*(1.-e)+.125*k;
  float u=smoothstep(pay,son,t);
  float egim=sin(3.14159*u);
  float tut=t>0.?1.:his.w;
  float titr=tut*(1.-smoothstep(.19,.56,t));
  float devir=smoothstep(.0,.31,t);
  float sok=sin(3.14*devir);
  float aralik=smoothstep(.0,.235,t);
  vec3 eks=normalize(vec3(.38,.96,.37));
  float ilk=.055*titr*titr+.41*devir;
  vec3 of=m;
  of.y+=2.86*titr*pow(e,4.)+m.y*(.285+.163*h)*aralik;
  of+=b*sok*((h-.5)*yan*.137+.074*r*gelen);
  of+=b*.00472*titr*vec3(sin(27.*zaman),sin(69.*zaman+30.*h),cos(zaman*33.));
  of=cevir(of,yan,ilk);
  of+=a-he;
  // Kapak tek parça halinde öne gelir. Taşlar kubbenin ardında
  // farklı yaylara savrulur, kulenin konik izi bir an daha görünür.
  float yuk=cati?.548:.41+.82*r;
  float sav=cati?-.62:(h-.5)*.85;
  of+=b*egim*(vec3(0.,yuk,0.)+yan*sav+gelen*(.73*r-.43));
  vec3 tur=normalize(vec3(.5-h,.5-k,r-.5));
  float don=cati?1.75*u:8.42*(k-.5)*u;
  tas=cevir(cevir(tas,yan,ilk),tur,don);
  float q=(cati?3.56:3.79+2.41*r)*u*u;
  pos=he+cevir(of+tas*(1.-.42*u),eks,q)*(1.-u);
  n=cevir(cevir(cevir(n,yan,ilk),tur,don),eks,q);
  sicak=egim*.43+u*.42;
}
// Tabliye ve trafikteki her nokta aynı boyuna yük eğrisini örnekler.
// Orta açıklık yukarı kıvrılırken ankraj kütleleri yerinde kalır.
void kopruBuk(inout vec3 pos,inout vec3 n){
  float t=olcek.w,d=delik.w;
  float b=min(d,416.);
  vec3 he=delik.xyz;
  vec3 ayak=vec3(5313.9,-1.78,-2556.224);
  vec3 kol=pos-ayak;
  vec2 boyuna=vec2(.9004471,.4349655),enine=vec2(-boyuna.y,boyuna.x);
  float x=dot(kol.xz,boyuna);
  float z=dot(kol.xz,enine);
  float k=t>0.?1.:his.w;
  vec4 yuk=asmaYuku(x,kol.y,t,k);
  vec3 p=pos-he;
  float gergi=0.;
  if(M.w>=50.&&M.w<=52.){
    // Her kolda önce tabliye askısı boşalır. Serbest uç yukarı
    // sıçrayıp yana savrulurken öteki uç ana kabloyu izlemeye devam eder.
    float bol=M.w==50.?-1.:M.w==51.?1.:sign(x);
    float gerilim=askiAni(x,z);
    float an=t-gerilim;
    float kop=smoothstep(.0,.083,an);
    float govde=1.-smoothstep(96.,537.,abs(x));
    float yerde=askiYolu(x);
    float alt=clamp((kol.y-yerde)/(71.6+.00032251*x*x-yerde),0.,1.);
    float bos=M.w==52.?1.-alt:.0;
    float ek=kop*bos;
    float cift=sign(z);
    float kiril=smoothstep(.033,.196,t-.019*cift);
    float dalga=sin(3.14159*smoothstep(.0,.61,an));
    float frek=sin(17.31*an-.0086*x+1.62*cift);
    float ger=kiril*govde*(1.-.53*yuk.w);
    float yay=dalga*(1.-smoothstep(388.,537.,abs(x)));
    float fark=1.-bos+ek;
    p.xz+=boyuna*bol*b*(.173*ger+.11*govde*dalga)*fark;
    p.xz+=enine*cift*b*(.34*ger*frek+.211*yay)*fark;
    p.y+=b*(ger*(.353+.12*bol)+.13*yay)*fark;
    p.xz+=ek*(enine*sin(41.*an+.71*cift)*22.+boyuna*frek*35.);
    p.y+=ek*(.22+.46*sin(23.*an+.39*frek))*min(86.,6.6+.00035*x*x);
    n.xz=dondur(frek*ek*.67)*n.xz;
    gergi=.91*exp(-an*an*576.)*(.4+.6*bos)+.54*dalga;
  }else if(M.w==53.){
    // Kuleler iki ayrı temel üzerinde yatıyor. Uzak mesnet önce
    // karşı koyuyor, sonra üstteki çelik çerçeve aşağıdan ayrılıyor.
    float evre=smoothstep(.14,.57,t-.038*sign(x));
    float dir=sin(evre*3.14159);
    float kat=smoothstep(7.,154.,kol.y);
    float bu=dir*kat;
    p.xz-=boyuna*sign(x)*(65.*bu);
    p.xz+=enine*bu*36.;
    p.y+=56.*bu;
    gergi=.27*dir;
  }else if(egim.w==0.){
    // Araçların lastikleri platformdan ayrıldıktan sonra her taşıt
    // kendi kısa balistik eğrisini izler.
    float rastgele=rast(konum.xyz);
    float ivme=smoothstep(.02,.65,t-.21*abs(x)/779.-.113*rastgele);
    float firla=sin(3.14159*ivme);
    p.xz+=enine*sign(z)*firla*(29.+47.*rastgele);
    p.y+=firla*(27.+97.*rastgele);
    gergi=.87*firla;
  }
  p.y+=b*yuk.x;
  p.xz-=b*yuk.y*enine;
  vec3 eks=normalize(donmeEksen);
  pos=he+cevir(p,eks,yuk.z)*(1.-yuk.w);
  n=cevir(n,eks,yuk.z);
  sicak=.29*sin(yuk.w*3.14159)+.39*yuk.w+gergi;
}
