layout(location=0) in vec3 P;
layout(location=1) in vec3 N;
layout(location=2) in vec4 C;
layout(location=3) in vec4 M;
layout(location=4) in vec3 merkez;
layout(location=5) in vec2 uv;
layout(location=6) in vec4 konum;
layout(location=7) in vec4 olcek;
layout(location=8) in vec4 his;
layout(location=9) in vec4 egim;
uniform mat4 vp;
uniform vec4 anaDelik,diger;
vec4 delik;
uniform float zaman;
out vec3 dunya, normal, yerel;
out vec4 renk, ozellik;
out vec2 doku;
out float sicak, toprak;
flat out vec4 olculer;
flat out float emilim;
mat2 dondur(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 cevir(vec3 p,vec3 axis,float a){
  float k=cos(a);
  return p*k+sin(a)*cross(axis,p)+(1.-k)*dot(p,axis)*axis;
}
float rast(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
/*CEVRE*/
/*AY*/
// Bardak ağzındaki sıvı, kopan ve birbiri ardına incelen iki kola ayrılır.
// Merkez eğrisinin türevi her kesitin kendi yüzey normalini belirler.
vec3 demYolu(float u,float h,vec3 taban,vec2 yon,vec2 yan,float t){
  float r=clamp(u,0.,1.);
  float b=sin(3.141593*r);
  float lip=smoothstep(.0,.174,r);
  float dus=smoothstep(.096,1.,r);
  float dalga=22.*r-17.*t;
  vec3 yer=taban-delik.xyz;
  yer.xz+=yon*(.0158+.021*lip+.021*b);
  yer.xz+=yan*(.0057*h+.0047*sin(3.76*r+h)*lip+.026*b+.00126*sin(dalga)*b);
  yer.y+=.0798+.0183*lip+.0032*sin(5.13*r+1.87*h)*lip+.00117*b*sin(dalga+.85);
  yer.y-=.0141*b;
  yer.xz=dondur(3.53*dus*dus)*yer.xz;
  yer*=1.-dus;
  yer.y+=.014*sin(3.141593*dus)*sin(4.8*r);
  return delik.xyz+yer;
}
void demDok(inout vec3 pos,inout vec3 n){
  float yas=olcek.w;
  float kol=mod(his.x,2.);
  float h=kol>.5?1.:-1.;
  float ilk=smoothstep(.57,1.,his.w);
  float t=yas-.061*kol;
  float dis=(.076+.038*(1.-kol))*ilk;
  float tas=dis+(1.-dis)*smoothstep(-.037,.418,t);
  float dip=smoothstep(.247,.761,t);
  float b=max(.001,tas-dip);
  float y=.5+P.y;
  float u=dip+b*y;
  vec3 taban=konum.xyz+.084*vec3(-egim.y,0.,egim.x);
  vec2 yon=normalize(delik.xz-taban.xz+vec2(.00001)),yan=vec2(-yon.y,yon.x);
  if(his.x>=15.){
    // Cidar açılınca alt boğumda kalan çay kılcal ipler halinde
    // uzar. Her ip daralır, uçta biriken damla girdaba savrulur.
    vec3 tohum=vec3(his.x,1.46,7.68);
    float k=rast(tohum),e=rast(tohum+5.1),j=rast(tohum-7.2);
    float bas=.176+.209*e;
    float yol=smoothstep(bas,.856+.246*j,yas);
    float ac=his.x*2.39996;
    vec2 dis=vec2(sin(ac),cos(ac));
    float ceper=.019+.0052*cos(7.*e);
    vec3 basla=konum.xyz+vec3(ceper*dis.x,.017+.047*e,ceper*dis.y);
    float uzan=sin(3.141593*smoothstep(.0,.339,yol));
    float dus=smoothstep(.188,.994,yol);
    float sis=smoothstep(0.,.083,yol)*(1.-smoothstep(.711,1.,yol));
    vec3 of=basla-delik.xyz;
    float boy=(.034+.076*k)*smoothstep(.0,.386,yol);
    vec3 ak=vec3(dis.x,.21+.94*j,dis.y);
    of+=ak*(boy+P.y*.037*uzan);
    of.y-=.058*yol*yol;
    vec3 eks=normalize(vec3(.19,.818,.614));
    float don=(2.78+2.28*j)*dus;
    vec3 yer=cevir(of,eks,don)*(1.-dus);
    vec3 ust=normalize(cevir(ak,eks,don));
    vec3 sol=normalize(cross(ust,vec3(0.,1.,.021))+.00001);
    vec3 geri=cross(ust,sol);
    float y=P.y*2.;
    float r=sqrt(max(.0,1.-y*y));
    float w=1.+uzan*(smoothstep(-.36,.943,y)*1.09-.81);
    vec3 govde=sol*P.x+geri*P.z;
    float en=.00119+.00323*k*k;
    float sk=sin(yol*3.141593);
    pos=delik.xyz+yer+en*sis*(r*govde*w+ust*y*(.88+.63*sk));
    n=normalize(r*govde+ust*y/(1.+4.*uzan));
    return;
  }
  if(his.x>=2.){
    // Yandan kaçan damlalar. Kemerden koparken uzar, uçuşta toparlanırlar.
    float k=fract(sin(his.x*39.)*859.76);
    float s=smoothstep(.052+.245*k,.473+.121*k,yas);
    float g=sin(3.141593*s);
    float e=fract(his.x*.6081);
    float i=fract(his.x*.8439);
    vec3 r=demYolu(.144+.741*s,h,taban,yon,yan,t);
    r.y+=g*(.0051+.031*i);
    r.xz+=g*(yan*(e-.53)*.074+yon*(.032+.016*i));
    vec3 w=vec3(P.x*sqrt(max(.0,1.-4.*P.y*P.y)),P.y*2.,P.z*sqrt(max(.0,1.-4.*P.y*P.y)));
    n=normalize(w);
    w.xz+=w.y*yon*(.43+.61*i);
    pos=r+w*(.0008+.0027*e)*smoothstep(.0,.377,g);
    return;
  }
  vec3 yer=demYolu(u,h,taban,yon,yan,t);
  vec3 v=demYolu(u+.0027,h,taban,yon,yan,t)-demYolu(u-.0027,h,taban,yon,yan,t);
  vec3 teget=normalize(v+vec3(.0000001,-.0000003,0.));
  vec3 sag=normalize(cross(teget,vec3(yan.x,.165,yan.y))+vec3(0.,0.,.000001));
  vec3 on=cross(sag,teget);
  float can=ilk*(1.-smoothstep(.543,.691,t));
  float ttl=smoothstep(.0,.21,u);
  float cap=(.00737-.00341*kol)*can;
  float ritim=sin(39.*u-39.*t+h)+.64*sin(93.*u-73.*t+h);
  float bozul=clamp(.967-.531*ttl+.145*ritim+.495*exp(-pow(17.*abs(y-.932),2.)),.007,1.17);
  float incel=sqrt(max(.0,min(1.,min(18.*y,17.*(1.-y)))));
  float kalin=bozul*incel*(1.+.097*P.x*sin(31.*u+18.*t));
  vec3 et=sag*P.x,onY=on*P.z;
  float en=1.63-.59*ttl;
  pos=yer+cap*kalin*(et+en*onY);
  n=normalize(et+onY/en+teget*(.223*ritim+smoothstep(.948,1.,y)));
  sicak=.037*ttl;
}
void main(){
  delik=his.x<0.&&diger.w>0.?diger:anaDelik;
  if(M.w==65.||M.w==66.){karinaSu();return;}
  vec3 p=P*olcek.xyz;
  vec3 n=N/olcek.xyz;
  mat2 ry=dondur(-konum.w);
  mat2 rx=dondur(egim.x),rz=dondur(egim.y);
  p.yz=rx*p.yz; n.yz=rx*n.yz;
  p.xy=rz*p.xy; n.xy=rz*n.xy;
  p.xz=ry*p.xz; n.xz=ry*n.xz;
  float d=delik.w, t=olcek.w;
  vec3 pos=p+konum.xyz;
  float mesafe=length(pos-delik.xyz)/d;
  sicak=0.;
  if(M.w==45.||M.w==46.){
    // Bardağın eğimine sıvı biraz geriden uyar, köpük yüzeyle taşınır.
    float u=smoothstep(.065,.082,P.y);
    float erim=1.-smoothstep(.78,3.21,mesafe);
    float faz=zaman*(5.3+4.8*erim)+his.x;
    float kabar=.00019+.00089*erim+.0032*min(1.,6.*length(egim.xy));
    vec2 dalga=vec2(sin(faz),cos(faz*.79));
    float fark=(P.y-p.y)*.75+dot(P.xz,dalga)*kabar*35.;
    fark+=kabar*.161*sin(dot(P.xz,vec2(224.,137.))+zaman*14.6);
    fark=u*clamp(fark,-.0054,.0054);
    pos.y+=fark;
    pos.xz+=normalize(P.xz+vec2(.00001))*fark*.331*smoothstep(.017,.026,length(P.xz));
    if(M.w==45.&&N.y>.46)n.xz+=u*(vec2(egim.y,-egim.x)*.72-dalga*kabar*35.);
  }
  if(abs(M.z-16.)<.1||abs(M.z-7.)<.1)pos=bolge(pos,konum.xyz,M.z,d);
  if(M.z>19.5&&M.z<21.5){
    float r=length(pos.xz-delik.xz)/d;
    float c=1.-smoothstep(.31,1.29,r);
    pos.xz=delik.xz+dondur(.67*c)*(pos.xz-delik.xz);
    pos.y+=c*d*.39;
    if(M.z>20.5)pos.y+=smoothstep(72.,496.,d)*2.7*uv.y;
  }
  if(abs(M.z-19.)<.1){
    float u=P.y+.5;
    float f=his.z;
    vec3 s=suKolu(u,P.xz,f,konum.w,his.x,olcek.y,d);
    vec3 t=suKolu(u+.003,P.xz,f,konum.w,his.x,olcek.y,d);
    vec3 w=suKolu(u,dondur(.013)*P.xz,f,konum.w,his.x,olcek.y,d);
    pos=konum.xyz+s;
    n=normalize(cross(w-s,t-s));
  }
  if(abs(M.z-14.)<.1){
    float k=sin(pos.x*1.87+pos.z*2.4+zaman*1.83);
    pos.x+=.037*k+.022*sin(zaman*.63+pos.z*3.82);
    pos.y+=.035*sin(pos.z*4.08+zaman*2.7+k*.69);
    pos.z+=.017*k;
  }
  if(M.w==41.||M.w==42.){
    // İp ve etek aynı uzamsal rüzgarı örnekler. Şemsiye çubuklarının
    // arasındaki kumaş çok az esner, saçaklar çekime daha erken uyar.
    float ip=1.-smoothstep(1.88,2.158,P.y);
    float etek=ip*ip*(1.69-.69*ip);
    float dikis=sin(3.14159*uv.x);
    float faz=2.68*zaman+pos.z*3.1-pos.x*1.76;
    float esinti=sin(faz)+.27*sin(2.2*faz+3.*P.y+P.z*6.);
    float guc=smoothstep(.23,1.46,d)*(1.-smoothstep(.39,3.1,mesafe));
    vec3 dir=(delik.xyz-pos)/max(.042,mesafe*d);
    vec3 tut=vec3(.055*esinti,.013*abs(esinti),.044*sin(faz*.79));
    tut+=guc*(dir*.152+vec3(dir.z,.27,-dir.x)*.087);
    pos+=tut*etek;
    float bez=sin(3.14159*clamp((P.y-2.164)*2.21,0.,1.));
    pos.y+=bez*dikis*(.009*esinti+.024*guc*dir.y);
    n+=vec3(.14*ip*esinti,.21*ip*sin(2.*faz),.026*bez*esinti);
  }
  if(M.w==58.||M.w==59.||M.w==60.){
    // Saksı yapraklarının dibi bağlı. Üstündekiler rüzgarın yanında
    // çekim alanının teğet yönüne de yatar.
    bool saksi=M.w==60.;
    float yuk=saksi?smoothstep(.299,.58,P.y):smoothstep(.38,1.24,P.y);
    float h=2.88*zaman+pos.x*7.+pos.z*2.13;
    float eg=yuk*(saksi?.49:1.);
    float v=(1.-smoothstep(.39,2.8,mesafe))*smoothstep(.17,.82,d);
    vec3 it=normalize(delik.xyz-pos+vec3(.0001));
    vec3 yel=vec3(.031*sin(h),.021*cos(1.4*h),.027*sin(.63*h));
    pos+=eg*(yel+.197*v*(it+vec3(it.z,.31,-it.x)*.45));
    n.z+=eg*(.16*sin(h)+.33*v);
  }
  bool ay=(M.z>23.5&&M.z<25.5)||M.z==28.;
  if(ay){
    ayKopar(ry,pos,n);
  }else if(M.w==59.){
    // Her taç yaprağı kendi sapından kalkıp iki eksende kanat çırpar.
    // Oyuncu durur, yanından geçer ya da geri dönerse yörünge de değişir.
    if(t>0.){
      vec3 y=merkez*49.26+his.x*.011;
      float a=rast(y.yxz),h=rast(y+3.01),f=rast(y.zyx-22.41);
      float u=smoothstep(.242*h,.614+.371*f,t);
      vec3 kat=P-merkez;
      kat.xz=ry*kat.xz;
      vec3 dag=pos-kat-delik.xyz;
      float yel=sin(3.14159*pow(u,.682));
      float yuk=.254+.655*h+.696*a;
      float faz=6.283*a+15.61*u;
      float aci=(3.47+2.37*h)*pow(u,1.39);
      vec3 eks=normalize(vec3(1.17*f-.62,1.,.714-.66*a));
      vec3 ara=cevir(dag,eks,aci);
      vec3 yan=normalize(cross(eks,ara)+vec3(.0001));
      float r=min(3.63,d);
      ara=ara*(1.-.53*u-.47*u*u);
      ara.y=abs(ara.y)*(.52+.38*h)*yel+ara.y*(1.-yel)+r*yel*(yuk+.17*sin(faz));
      ara+=r*yel*(yan*(1.28*f-.79)+vec3(.23*cos(faz),.04*sin(2.*faz),.68*(h-.17)));
      float don=u*(23.+18.*a)+1.6*sin(u*24.);
      vec3 eje=normalize(vec3(1.,.75-a,.76-h*1.6));
      float ol=(1.+yel*(.43+1.19*f))*(1.-smoothstep(.86,1.,u));
      kat+=normalize(eje.yzx)*(length(kat)*.063*ol*sin(u*32.19));
      pos=delik.xyz+ara+cevir(kat,eje,don)*ol;
      n=cevir(n,eje,don);
    }
  }else if(M.w==56.||M.w==57.){
    // Hamurun üstüyle masadaki taneler farklı zamanlarda kalkıyor.
    // Her biri kendi uzun ekseni etrafında sallanarak içeri düşer.
    bool masada=M.w==57.;
    if(t>0.||(masada&&his.w<0.)){
      float h=rast(merkez*191.91),a=rast(merkez.zxy*147.63+13.81);
      float k=rast(merkez.yxz*173.11+19.15);
      vec3 tam=merkez+konum.xyz;
      vec3 kol=tam-delik.xyz;
      float erken=masada&&h<.48?smoothstep(.014+.391*a,.683+.284*k,-his.w):0.;
      float u=max(erken,smoothstep((masada?.013:.038)+.256*h,.741+.21*k,t));
      if(u>0.){
        float aci=(4.1+3.66*a)*pow(u,1.7);
        float yuksel=sin(u*3.14159);
        float R=1.-u;
        vec3 eks=normalize(vec3(.24,.847,.578));
        vec3 teg=normalize(cross(vec3(0.,1.,0.),kol)+vec3(.00001));
        float yay=.249-.36*a;
        kol+=teg*yuksel*(.029*k+.14*yay);
        kol.y+=yuksel*((masada?.036:.079)+.111*k);
        vec3 tane=pos-tam;
        vec3 eje=normalize(vec3(.63-h,.56-a,.61-k));
        float don=u*(11.+19.*a);
        pos=delik.xyz+R*cevir(kol,eks,aci)+cevir(tane,eje,don)*min(1.,R*4.6);
        n=cevir(n,eje,don);
        sicak=.376*yuksel;
      }
    }
  }else if(M.w==43.&&t>0.){
    // Keten en yakın kenarından kalkar. Desen ve gevşek iplikler
    // dokumayla birlikte kıvrılır, aralarında kopukluk oluşmaz.
    vec3 kol=pos-delik.xyz;
    float yakin=length(kol.xz)/max(.12,d);
    float bekle=.225*smoothstep(.17,1.48,yakin);
    float u=smoothstep(bekle,.885+.2*bekle,t);
    vec3 eks=normalize(vec3(.19,.818,.614));
    float a=4.01*pow(u,1.63);
    float faz=P.x*61.+P.z*34.-10.*u;
    pos=delik.xyz+cevir(kol,eks,a)*(1.-u);
    pos.y+=sin(3.14159*u)*(.2*min(.2,d)+.008*sin(faz));
    n.xz-=vec2(.431,.25)*cos(faz)*sin(3.14159*u)*n.y;
    n=cevir(n,eks,a);
  }else if(M.w==64.){
    demDok(pos,n);
  }else if(egim.w==11.&&t>0.){
    gunesKanadi(rx,ry,rz,pos,n);
  }else if(egim.w==3.&&(t>0.||his.w>0.)){
    vagonBuk(ry,pos,n);
  }else if(egim.w==7.&&(t>0.||his.w>0.)){
    gemiBuk(ry,pos,n);
  }else if(egim.w==4.&&(t>0.||his.w>0.)){
    kuleYik(ry,pos,n);
  }else if(his.z==1160.&&mod(his.y,16.)==4.&&(t>0.||his.w>0.)){
    kopruBuk(pos,n);
  }else if(t>0.){
    float m=mod(his.y,16.), boy=max(.0001,his.z);
    bool cam=m==1.,odun=m==2.,tas=m==3.,metal=m==4.,sivi=m==5.;
    bool sabit=egim.w==1.||egim.w==2.;
    vec3 q=merkez*olcek.xyz/boy;
    vec3 olcu=odun?vec3(3.,7.,12.):tas?vec3(6.,7.,6.):vec3(7.,5.,7.);
    if(metal)olcu=vec3(3.,3.,2.);
    vec3 merkezN=sabit?q:(floor(q*olcu)+.5)/olcu;
    vec3 tohum=merkezN+his.x*.759;
    float h=rast(tohum+4.913),s=rast(tohum.zyx+18.3),k=rast(tohum.yzx+49.51);
    vec3 kol=merkezN*boy;
    kol.yz=rx*kol.yz;
    kol.xy=rz*kol.xy;
    kol.xz=ry*kol.xz;
    vec3 bas=konum.xyz-delik.xyz;
    vec3 eks=normalize(vec3(.19,.818,.614));
    vec3 of=bas+kol;
    float l=length(of);
    float b=min(d,boy);
    float der=clamp(l/(1.7*boy+.31*d),.0,1.);
    bool kalas=odun&&egim.w==2.&&boy>.6&&kol.y>.65;
    if(kalas){
      float lif=rast(vec3(merkezN.z,his.x*.478,1.18));
      float kaldir=sin(3.141593*smoothstep(.0,.47,t));
      float cek=lif-.5;
      pos.y+=kaldir*(.018+.061*lif)*boy+.096*kaldir*p.x*cek;
      pos.x+=kaldir*.021*(lif-.39)*boy;
    }
    float gec=cam?.053+h*.251:odun?.046+der*.144+.15*h:.07+.161*der+.186*h;
    float hiz=smoothstep(gec,.822+s*.17,t);
    float u=hiz;
    float atis=sin(3.14159*u);
    float R=clamp(1.-u*u*1.19,.0,1.);
    // İskele tabanındaki uzun kirişler dönmeden hemen önce
    // kızaklarından kurtulur. Ahşap uçları çekimle içe katlanır.
    float kiris=odun?smoothstep(13.,23.,boy):0.;
    R*=1.-.614*kiris*smoothstep(.004,.456,u);
    float aci=(3.33+3.1*h)*u*u;
    float fisek=(cam?.32:odun?.2:tas?.154:.09);
    float don=(cam?8.:kalas?4.71:odun?2.49:3.7)*(s-.44)*u;
    vec3 fir=vec3((k-.5)*1.8,.87+s,2.*(h-.5))*b*fisek*atis;
    vec3 yon=normalize(vec3(h-.5,s-.48,k-.47));
    vec3 katil=pos-konum.xyz-kol;
    if(metal||sivi){
      // Çelik kesintisiz bir şerit gibi eğilir. Sıvının üstü önce dökülür.
      float yuk=P.y/boy;
      float yakin=length(pos-delik.xyz)/max(boy,d);
      float bekle=sivi?.53*(1.-clamp(yuk,0.,1.)):.294*min(1.,yakin);
      u=smoothstep(bekle,.879+.1*bekle,t);
      atis=sin(3.14159*u);
      float donme=metal?4.01:4.98;
      float helezon=donme*pow(u,1.63);
      vec3 kuyruk=pos-delik.xyz;
      kuyruk.y+=(sivi?.57:.33)*b*atis;
      if(sivi){
        // Deliğin tarafındaki dudak önce yükselir. Ağırlaşan kenardaki
        // boncukların arası içe çekilir, ince boyundan sonra genişler.
        vec2 r=P.xz*35.8;
        vec2 cek=normalize(delik.xz-konum.xz+vec2(.00001));
        float yakin=dot(r,cek),yan=dot(r,vec2(-cek.y,cek.x));
        float halka=clamp(dot(r,r),0.,1.);
        float ust=smoothstep(.056,.084,P.y);
        float k=sin(5.4*yan+1.81*yakin+u*8.2)*cos(6.7*yakin-2.86*u);
        float tel=sin(9.7*yan+3.2*yakin-1.5*u);
        float ciz=sin(P.y*153.+22.*u+.514*tel);
        float bur=sin(P.y*317.+16.7*u+3.14*yan);
        float boyun=clamp(.769+.172*ciz+.104*bur+.071*tel,0.,.94);
        float avuc=sin(3.14159*smoothstep(.01,.61,t));
        vec2 yer=vec2(k-.28*tel,cos(P.y*126.+u*8.2));
        float kiril=smoothstep(.162,.378,t)*(1.-smoothstep(.474,.706,t))*(1.-ust);
        float bogum=sin(178.*P.y-7.6*t+1.747*k);
        float dal=sin(144.*P.y-9.*t+6.3*yan+3.2*yakin);
        kuyruk.xz+=kiril*(p.xz*(.246*bogum+.134*bur+.145*tel-.113)+.009*cek*dal);
        kuyruk.y+=kiril*(.0043*bur+.003*sin(9.*yakin+4.7*yan+5.*t));
        float cen=1.-smoothstep(.041,.068,P.y);
        kuyruk.xz-=cek*.021*kiril*cen;
        kuyruk.y+=.013*kiril*cen;
        n=normalize(n+vec3(.237*bur,.412*bogum,.29*dal)*kiril);
        kuyruk.xz-=atis*boyun*p.xz;
        kuyruk.xz+=b*atis*(.043*yer+.069*vec2(sin(13.*u+4.1*yuk),cos(7.6*u+1.61*yuk)));
        kuyruk.y+=atis*b*(-.216+.052*sin(P.y*216.+4.8*u));
        float bicim=(.158*yakin+.082*yan+.076*halka*k+.027*tel)*ust;
        float sancak=(.149+.065*k)*ust*avuc;
        kuyruk.y+=b*(bicim*avuc+.083*atis*ust*(1.-halka)-.231*atis*ust);
        kuyruk.xz+=b*sancak*(cek*(.27+.7*yakin)-r*.33);
      }
      vec3 dolan=cevir(kuyruk,eks,helezon);
      pos=delik.xyz+dolan*(1.-u);
      pos.y+=atis*b*(metal?.19:.27);
      n=cevir(n,eks,helezon);
      sicak=atis*(metal?.39:.11);
    }else{
      vec3 serbest=cevir(katil,yon,don);
      float geril=odun?.49:cam?.24:.18;
      vec3 teget=cross(eks,of)/max(.0001,l);
      serbest+=teget*dot(teget,serbest)*geril*atis;
      serbest*=1.-.37*kiris*atis;
      float catlak=smoothstep(.0,.19,t)*(1.-smoothstep(.19,.5,t));
      vec3 once=of+fir+vec3(.0,b*(.24+.41*h)*atis,.0);
      vec3 sarmal=cevir(once,eks,aci);
      sarmal+=serbest*(1.-.82*u);
      sarmal.y+=.21*atis*b;
      sarmal+=yon*.018*b*catlak;
      if(cam){
        sarmal.y+=.04*catlak*b;
        if(sabit&&boy<.102){
          // Patlama, cidara önce dışarı doğru kısa bir itme uygular.
          // Camın iki yüzü aynı hücreyle dönerken akışa geri kapılır.
          vec2 dis=kol.xz/max(.013,length(kol.xz));
          float on=smoothstep(-.001,.016,kol.z);
          float yan=smoothstep(-.016,.012,kol.x);
          float yel=smoothstep(.0,.213,u)*(1.-smoothstep(.263,.819,u));
          float darbe=b*yel*(.294+.496*k+.32*on);
          vec2 doku=dondur(-1.84*t*t)*dis;
          sarmal.xz+=doku*darbe;
          sarmal.z+=.853*on*yan*darbe;
          sarmal.y+=(.048+.22*on-.19*h)*darbe;
        }
      }
      pos=delik.xyz+sarmal*R;
      n=cevir(cevir(n,yon,don),eks,aci);
      sicak=(cam?.46:tas?.17:.28)*atis*atis+.36*u;
    }
  }else if(his.w>0.){
    float a=his.w;
    vec3 dir=delik.xyz-pos;
    pos+=dir*(.12*a*a*exp(-.62*mesafe));
    pos.y+=sin(zaman*45.+his.x)*his.z*.009*a;
  }
  if(!ay){
  emilim=smoothstep(.14,.34,t)*(1.-smoothstep(.84,1.,t));
  if(egim.w==2.&&his.z>.6)emilim*=.71;
  // Ağza sığan nesne eksi değerle işaretlenir, ışığını parça gölgelendiricisi verir.
  if(his.y>15.5&&t<=0.)emilim=-1.;
  olculer=vec4(olcek.xyz,his.x);toprak=egim.z;
  if(M.w==45.||M.w==47.||egim.w==11.)olculer.x=t;
  if(egim.w==11.)olculer.y=M.w-61.;
  if(egim.w==5.){
    float yas=t>0.?.608+t*2.592:his.w*.608;
    // Araçlar fren yaparken kentteki yol hesabıyla aynı saati kullan.
    olculer.xyz=vec3(yas,zaman-yas+.32*(1.-exp(-3.1*yas)),M.w);
  }
  }
  if(cephe.z>=0.)dalgaGec(pos,n);
  dunya=pos;normal=normalize(n);yerel=M.z==7.?kabariklik:P;
  renk=C;ozellik=M;doku=uv;
  if(egim.w>=4.)ozellik.w=egim.w==8.&&M.w==32.?109.:egim.w+100.;
  gl_Position=vp*vec4(pos,1.);
}
