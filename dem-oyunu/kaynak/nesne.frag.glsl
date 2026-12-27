in vec3 dunya, normal, yerel;
in vec4 renk, ozellik;
in vec2 doku;
in float sicak, toprak;
flat in vec4 olculer;
uniform vec2 vagon;
uniform float esIsik;
uniform highp sampler2DShadow golge;
uniform mat4 isik;
uniform highp sampler2D kirilim;
uniform highp sampler2D yaprak;
uniform float texel;
uniform vec4 bardak;
uniform vec4 sofra;
uniform vec2 yanCay;
uniform highp samplerCube ortamKupu;
uniform float kupa;
layout(location=0) out vec4 cikti;
layout(location=1) out vec4 onde;
flat in float emilim;
float golgeBak(vec3 p,vec3 n){
  vec3 q=(isik*vec4(p+n*.00054*delik.w*hava.y,1.)).xyz*.5+.5;
  float f=smoothstep(.0,.074,min(.5-abs(q.x-.5),.5-abs(q.y-.5)));
  if(f==0.)return .94;
  q.z-=.00036;
  vec2 o=texel*vec2(.86,.39);
  vec2 b=vec2(-o.y,o.x);
  float s=texture(golge,q+vec3(o,0.))+texture(golge,q-vec3(o,0.))+texture(golge,q+vec3(b,0.))+texture(golge,q-vec3(b,0.));
  if(delik.w<.49&&p.y>.755){
    vec2 k=1.41*(o+b),j=1.41*(o-b);
    float yum=texture(golge,q+vec3(k,0.))+texture(golge,q-vec3(k,0.))+texture(golge,q+vec3(j,0.))+texture(golge,q-vec3(j,0.));
    s=mix(s,yum,.41*(1.-smoothstep(.18,.49,delik.w)));
  }
  return mix(.94,s*.25,f);
}
vec3 ceviz(vec3 c,vec3 p,inout vec3 n,inout float rough){
  vec2 uv=vec2(p.x+.4*p.y,p.z+.94*p.y);
  vec2 tel=uv*vec2(8.,48.);
  float lif=gur(tel*.44);
  float a=gur(tel+lif*1.65);
  vec2 damar=tel*vec2(2.1,5.2)+lif*8.+a*1.74;
  float b=gur(damar);
  float i=gur(damar*vec2(2.3,2.8));
  float z=gur(uv*1130.);
  float g=sin((damar.y+a*4.+b*.67)*2.3);
  float por=gur(uv*vec2(195.,1850.)+b*2.);
  float yiv=sin(22.*b+8.4*lif+22.*i+22.*uv.y);
  float carpan=.13+.36*a+.48*b+.4*i+.22*z+.15*g+.27*por+.052*yiv;
  n=normalize(n+vec3(z-.5,z-.5,i+b-.99)*.078);
  rough=clamp(rough+(b-.5)*.23+(z-.5)*.17,.24,.96);
  return .69*c*vec3(carpan,carpan*(.72+.40*lif),carpan*(.71+.53*lif));
}
float kaldirim(vec2 t,inout vec3 n){
  vec2 uv=t*vec2(3.45,5.32);
  // Taşlar pikselden küçülünce yerlerini büyük döşeme, yama ve leke alır.
  vec2 fw=fwidth(uv);
  float uzakta=smoothstep(.22,.62,max(fw.x,fw.y));
  float genel=1.;
  if(uzakta>0.){
    vec2 dos=abs(fract(t*.23+vec2(.13,.31))-.5);
    float derz=smoothstep(.5,.47,max(dos.x,dos.y));
    float yama=gur0(floor(t*.23+vec2(.13,.31)));
    genel=(.56+.42*gur(t*.09)+.26*gur(t*.61)+.13*(yama-.5))*mix(.7,1.,derz);
  }
  if(uzakta>=1.)return genel;
  uv.x+=floor(uv.y)*.5;
  vec2 f=fract(uv);
  vec2 k=min(f,1.-f);
  float a=gur(floor(uv)*3.3);
  float yuz=gur(t*46.);
  float z=min(k.x*1.39,k.y)+.04*(yuz-.5);
  n=normalize(n+(1.-uzakta)*(vec3((f.x-.5)*.36,.05,(f.y-.5)*.45)*exp(-z*7.)+vec3(.08*a,.01,yuz*.075)-.037));
  return mix((.7+.64*a+.33*(yuz-.5))*mix(.27,1.,smoothstep(.008,.09,z)),genel,uzakta);
}
/*AY*/
uniform highp sampler2D disDunya;
// Yolun aynı şeridindeki komşu araçların farı ve stop lambası.
// Yol açıldığında ışık da kıvrılsın diye ölçüler tabliyenin kendi uzayında.
vec3 asmaIsik(vec3 p){
  float yas=olculer.x;
  float y=abs(p.z);
  float x=p.x*(p.z<0.?-1.:1.);
  float serit=clamp(floor((y-.45)/3.5),0.,2.);
  float u=(x+765.-139.*serit-(19.9-1.5*serit)*olculer.y)*(27./1530.);
  float a=floor(u);
  vec2 lamba=vec2(0.);
  for(int i=-1;i<=1;i++){
    float n=a+float(i);
    float k=mod(mod(n,27.)*47.+serit*113.+(p.z<0.?366.:512.),29.);
    float mes=(u-n-.049*mod(k,9.))*(1530./27.)-k*1.1;
    float ek=mod(k,9.)==0.?5.5:mod(k,4.)==0.?2.9:2.2;
    float par=exp(-.0095*kare(mes-ek-4.8))*smoothstep(-1.9,1.4,mes);
    float stop=exp(-.021*kare(mes+ek+3.3))*(1.-smoothstep(-2.5,1.,mes));
    lamba+=vec2(par,stop);
  }
  float kenar=y-(2.2+serit*3.5);
  float fren=smoothstep(.0,.21,yas);
  vec3 far=vec3(1.,.78,.54)*lamba.x*1.28+vec3(1.,.034,.005)*lamba.y*(1.59+3.1*fren);
  float armat=mod(p.x+528.05,35.8)-17.9;
  vec3 tavan=vec3(1.,.391,.13)*(.17+.64*exp(-.008*kare(armat)-kare((y-4.21)*.16)));
  float kopus=yas-.54-.4*abs(p.x)/537.;
  return tavan*(1.-smoothstep(.03,.23,kopus))+
         far*(1.-.38*kare(kenar*.53))*(1.-smoothstep(.11,.49,kopus));
}
void main(){
  if(ozellik.w==65.||ozellik.w==66.){
    cikti=karinaRenk();
    onde=vec4(0.);
    return;
  }
  if(suGecis<0.&&dunya.y< -1.85)discard;
  // Gözün dibindeki gövdeler noktalanarak açılır: şemsiye, ağaç ve çatı
  // oyuncunun önünü kapatamaz. Zemin ve su hep yerinde kalır.
  float kol=hava.y*delik.w,yer=dunya.y-delik.y+.46*delik.w;
  bool ayTasi=ozellik.z>23.5&&ozellik.z<25.5;
  if(!ayTasi&&suGecis>=0.&&kupa>.5&&emilim<=0.&&yer>.055*kol&&delik.w>.23){
    vec3 goz=dunya-kamera,ek=delik.xyz-kamera;
    float mes=length(goz),en=length(ek);
    float boyunca=dot(goz,ek)/en;
    float iz=length(goz-ek/en*boyunca)*en/max(boyunca,.02*en);
    float ac=(1.-smoothstep(.40*kol,.60*kol,mes))*smoothstep(.16*kol,.24*kol,yer);
    // Deliğin önüne giren tente, ağaç ve duvar: geniş bir pencere açılır.
    ac=max(ac,(1.-smoothstep(1.9*delik.w,3.1*delik.w,iz))*(1.-smoothstep(en-1.7*delik.w,en-.95*delik.w,boyunca))*smoothstep(.055*kol,.095*kol,yer));
    if(ac>.01&&ac>fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
  }
  vec3 n=normalize(normal);
  if(!gl_FrontFacing)n=-n;
  vec3 v=normalize(kamera-dunya);
  vec3 l=gunes;
  vec3 c=renk.xyz;
  float rough=ozellik.x, metal=ozellik.y;
  int tip=int(ozellik.z+.5);
  float hd=delik.w;
  if(tip==29){
    float bak=doy(dot(n,v));
    float pur=.62*gur(dunya.xz*.023+dunya.y*.017)+.38*gur(dunya.xz*.081-dunya.y*.06);
    float dolu=smoothstep(.08,.66,bak+.62*(pur-.5));
    if(dolu<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
    float gun=doy(.5+.5*dot(n,l)+.36*(pur-.5));
    float ak=smoothstep(.02,.58,hava.x),ge=smoothstep(.45,.99,hava.x);
    vec3 ust=mix(mix(vec3(1.32,1.22,1.1),vec3(1.34,.74,.52),ak),vec3(.25,.27,.42),ge);
    vec3 alt=mix(mix(vec3(.62,.7,.88),vec3(.43,.33,.52),ak),vec3(.06,.07,.14),ge);
    vec3 col=c*mix(alt,ust,smoothstep(.18,.9,gun));
    float ic=exp(-1.1*max(0.,length(dunya-delik.xyz)/hd-.8));
    col+=vec3(1.1,.52,.2)*ic*.5+vec3(1.2,.5,.16)*max(0.,emilim)*.6;
    cikti=vec4(col,1.);onde=vec4(0.);
    return;
  }
  if(tip==24||tip==25){
    // Delik Ay'ın içine girince kabukta yalnız onun kadar, kenarı kor bir oyuk açılır.
    vec3 goz=dunya-kamera,ek=delik.xyz-kamera;
    float en=length(ek),boyunca=dot(goz,ek)/en;
    float iz=length(goz-ek/en*boyunca)*en/max(boyunca,.02*en)/hd;
    float girinti=gur(yerel.zy*9.+yerel.x*5.3),kum=gur(yerel.xz*41.+yerel.y*23.);
    float oyuk=(1.02+.52*(girinti-.5)+.18*(kum-.5))*(1.-smoothstep(en-.85*hd,en-.2*hd,boyunca));
    if(iz<oyuk)discard;
    float kor=smoothstep(.03,.3,oyuk)*exp(-7.5*max(0.,iz-oyuk));
    vec3 ayR=ayIsigi(n,v,tip);
    if(tip==25){
      float butun=1.-smoothstep(.01,.16,emilim),yakin=exp(-1.7*max(0.,length(dunya-delik.xyz)/hd-.62));
      ayR=mix(ayR,vec3(.021,.018,.02)+vec3(1.7,.37,.045)*yakin*(.2+1.1*girinti*kum),butun);
    }
    ayR+=vec3(2.3,.6,.1)*kor*kor*(.35+.9*kum);
    cikti=vec4(ayR,1.);
    float der=dot(dunya-delik.xyz,normalize(kamera-delik.xyz))/hd;
    onde=vec4(smoothstep(.23,.59,der)*max(0.,emilim),0.,0.,1.);
    return;
  }
  if(tip==28){
    float a=doy(dot(n,normalize(vec3(-.88,.672,-.334))));
    vec3 of=delik.xyz-dunya;
    float sic=doy(dot(n,normalize(of)))*exp(-1.36*length(of)/hd);
    vec3 col=c*(vec3(.081,.158,.293)+vec3(1.16,1.08,.96)*a);
    col+=c*vec3(2.04,.976,.306)*sic+vec3(2.13,.58,.091)*sicak*sicak;
    float der=dot(-of,normalize(kamera-delik.xyz))/hd;
    onde=vec4(smoothstep(.23,.59,der)*max(0.,emilim),0.,0.,1.);
    cikti=vec4(col,1.);
    return;
  }
  float uzak=length(kamera-dunya);
  
  if(tip==14){
    vec4 cinar=texture(yaprak,doku);
    if(cinar.a<.39)discard;
    c*=.48+1.04*cinar.rgb;
    n=normalize(normal+vec3(cinar.g-.6,.25,cinar.r-.42)*.63);
  }
  if(tip==15){
    vec2 k=vec2(yerel.x+yerel.z,yerel.y);
    float r=gur(k*vec2(13.,5.))+.75*gur(k*vec2(46.,22.));
    c*=mix(vec3(.38,.32,.27),vec3(1.8,1.99,1.72),smoothstep(.88,1.,r))*(.83+.33*gur(k*126.));
  }
  if(tip==3)c=ceviz(c,yerel,n,rough);
  if(tip==4)c*=.68+.44*gur(yerel.xz*75.+yerel.y*16.)+.24*gur(yerel.xz*12.);
  if(tip==22){
    vec2 kanal=doku*vec2(5.45,3.69);
    float iz=sin(kanal.x*6.283);
    float yay=1.-smoothstep(.04,.21,max(fwidth(kanal.x),fwidth(kanal.y)));
    float k=gur0(floor(kanal)*1.58);
    float g=fract(kanal.y+.047*iz);
    c*=.92+yay*(.25*iz+.36*(k-.45)-.27*(1.-smoothstep(.03,.2,g)));
    n=normalize(n+yay*vec3(cos(kanal.x*6.283)*.26,.07,iz*.24));
  }
  if(tip==9)c*=kaldirim(dunya.xz,n);
  if(tip==11)c*=.51+.64*gur(yerel.xz*280.+yerel.y*240.)+.26*gur(yerel.xy*115.);
  if(tip==8)c*=.84+.28*gur(yerel.xz*430.+yerel.y*710.);
  if(ozellik.w==43.){
    vec2 ip=yerel.xz*661.;
    float keskin=1.-smoothstep(.37,.83,max(fwidth(ip).x,fwidth(ip).y));
    float yamuk=gur(yerel.xz*59.);
    vec2 lif=sin(6.28318*ip+.43*yamuk);
    c*=.904+.125*yamuk+keskin*(.085*lif.x+.097*lif.y+.083*lif.x*lif.y);
    n=normalize(n+.121*vec3(lif.x,.0,lif.y)*keskin);
  }
  vec3 aydinlik=vec3(0.);
  if(tip==27){
    vec2 cephe=abs(n.x)>.69?yerel.zy:yerel.xy;
    vec2 hucre=cephe*vec2(.537,.278);
    vec2 f=abs(fract(hucre)-.5);
    float bol=clamp(length(fwidth(hucre))*.371,.018,.56);
    float a=1.-smoothstep(.371-bol,.371+bol,max(f.x*.86,f.y));
    float h=gur0(floor(hucre*.5)+olculer.w);
    float q=gur0(floor(hucre)+olculer.w*.18);
    float k=gur0(vec2(floor(hucre.y),olculer.w*1.74));
    float l=smoothstep(.43,.84,k*.6+.39*h+.13*q);
    float ritim=cos(floor(hucre.y)*1.047)*.5+.5;
    vec3 isi=mix(vec3(.369,.678,1.),vec3(1.,.589,.244),smoothstep(.314,.723,h));
    aydinlik=a*isi*mix(.06,1.25,smoothstep(.12,.78,hava.x))*l*(.72+.71*ritim);
    aydinlik+=vec3(.023,.042,.087)*(1.-f.y)*hava.x;
    c*=mix(.53,1.17,a)*(.64+.51*q);
    n=normalize(n+vec3(.015*(h-.5),.021*(k-.5),.0));
  }
  if(tip==17||tip==18){
    float bina=olculer.w;
    float grub=fract(bina*.618033);
    float sap=fract(bina*.38797);
    if(tip==18){
      // Fırın kiremidinin arasında oksitlenmiş bakır ve kurşun kaplı
      // çatılar. Mahyadan aşağı ince kanallar yönlü ışığı kırar.
      float metalCati=smoothstep(.79,.85,fract(grub*7.491+sap*6.38));
      vec3 pismis=mix(vec3(1.06,1.,.843),vec3(.489,.76,.87),sap);
      vec3 bakir=mix(vec3(.184,.816,1.71),vec3(.19,1.35,2.42),grub);
      c*=mix(pismis,bakir,metalCati)*(.57+.81*grub);
      vec2 k=yerel.xz*olculer.xz;
      float ince=1.-smoothstep(142.,363.,uzak);
      float is=gur(k*.39+bina*.139);
      float oluk=.5+.5*cos((k.x+k.y)*24.73);
      c*=.74+.38*is+.17*gur(k*2.31)+.167*ince*(oluk-.5);
      metal+=.46*metalCati;
      rough-=.44*metalCati;
    }else{
      c*=mix(vec3(.67,.47,.44),vec3(1.08,1.01,.97),sap);
      if(grub<.22)c*=vec3(.57,.78,.96);
      if(grub>.74)c*=vec3(1.03,.78,.52);
      if(abs(n.y)<.6){
        bool z=abs(yerel.z)>.4995;
        float u=z?yerel.x:yerel.z;
        float s=z?olculer.x:olculer.z;
        float yu=olculer.y;
        vec2 k=vec2((u+.5)*max(1.,floor(.5+s*.427)),yerel.y*max(1.,floor(.5+yu/3.14)));
        vec2 f=fract(k);
        vec2 b=abs(f-.5);
        float e=clamp(.48*length(fwidth(k)),.015,.49);
        // Aynı katta bile perde, açık kepenk ve tepe camları farklı.
        float baca=fract(4.473*grub+1.36*sap);
        vec2 oran=vec2(1.12+.47*baca,.93+.09*sap);
        float aciklik=max(b.x*oran.x,b.y*oran.y);
        float maske=(1.-smoothstep(.253-e,.253+e,aciklik))*step(.021,yerel.y);
        float cerceve=1.-smoothstep(.316-e,.316+e,aciklik);
        vec2 oda=floor(k);
        float l=gur0(oda+bina*vec2(1.37,2.16));
        float isik=smoothstep(.513,.873,l+.18*hava.x-.172*grub);
        float ayr=1.-smoothstep(.088,.236,e);
        float kanat=1.-smoothstep(.029,.034+e,b.x);
        float tepe=1.-smoothstep(.013,.021+e,abs(f.y-.617));
        float tel=ayr*max(kanat,tepe);
        float cam=maske*(1.-.832*tel);
        vec3 ic=mix(vec3(1.27,.412,.103),vec3(1.1,.837,.509),fract(l*3.87));
        if(grub<.14)ic=vec3(.38,.67,1.);
        float gece=smoothstep(.18,.81,hava.x);
        aydinlik=cam*ic*isik*gece*(.99+.69*ayr*(f.y-.41));
        float kusak=1.-smoothstep(.018,.035+e,abs(f.y-.022));
        c=mix(c,vec3(.78,.617,.449),max(cerceve,kusak)*.51);
        c=mix(c,vec3(.026,.068,.118)*(.56+l),cam);
        c*=.459+.54*smoothstep(.0,.387,yerel.y);
        float serit=max(.04,1.-abs(f.y-.23)*17.);
        c*=1.-ayr*.39*serit;
        rough-=cam*.48;
        metal+=cam*.31;
        aydinlik+=gece*vec3(.207,.089,.018)*isik*(.91-.53*aciklik)*(.336+.52*ayr)*cerceve;
      }
    }
  }
  if(tip==16){c=karaRengi(dunya);n=normalize(cross(dFdx(dunya),dFdy(dunya)))*sign(suGecis+.1);}
  if(tip==7){
    vec2 q=dunya.xz;
    float a=gur(q*vec2(2.,13.)+zaman*.77);
    float b=gur(q*vec2(.47,3.)-zaman*.38);
    n=normalize(vec3(.07*(a-.5),1.,.18*(b-.5)+.47*(a-.5)));
  }
  if(ozellik.w==45.&&olculer.x>.0){
    vec3 geometri=cross(dFdx(dunya),dFdy(dunya));
    float oran=min(.916,smoothstep(.086,.46,olculer.x));
    geometri*=inversesqrt(max(1.e-30,dot(geometri,geometri)));
    n=normalize(n+geometri*oran*4.2);
  }
  if(ozellik.w==45.&&n.y>.44){
    float p=sin(453.*length(yerel.xz)+zaman*8.3);
    n=normalize(n+vec3(.022*p,.0,.021*cos(zaman*4.16+p*1.38)));
  }
  float NoL=dot(n,l);
  float NdotV=max(.002,dot(n,v));
  vec3 r=reflect(-v,n);
  vec3 h=normalize(v+l);
  float gloss=kare(max(.048,rough));
  float a2=gloss*gloss;
  float nh=doy(dot(n,h));
  float nl=doy(NoL);
  float dist=a2/(PI*kare(nh*nh*(a2-1.)+1.)+.000001);
  float k=kare(rough+1.)*.125;
  float vis=.25/((NdotV*(1.-k)+k)*(nl*(1.-k)+k));
  float fres=pow(1.-doy(dot(h,v)),5.);
  float rim=pow(1.-NdotV,4.);
  vec3 spec=mix(vec3(.041),c,metal);
  float s=golgeBak(dunya,n);
  float camalti=1.-smoothstep(.27,1.65,hd);
  float dalGolge=0.;
  // Hareketli yaprakların ışığı ve parlak sıcak yansımalar.
  if(hd<3.6){
    vec2 p=dunya.xz+l.xz*(1.-dunya.y)/l.y+sin(zaman*.87)*vec2(.015,.012);
    float yap=gur(p*5.1)+.6*gur(p*11.25+zaman*.04)+.4*gur(p*28.31+.6);
    float seyrek=1.-smoothstep(.18,.48,length(dunya.xz));
    s*=mix(1.,mix(.075,1.,smoothstep(.66,1.01,yap+seyrek*.32)),1.-smoothstep(1.4,3.6,hd));
    if(camalti>.0){
      // Yukarıdaki dalların hareketini aynı ışın boyunca bir kez örnekle.
      // Güneşin çapı ve masa ile taç arasındaki uzaklık gölgeyi yumuşatır.
      vec2 masa=dunya.xz+l.xz*(.76-dunya.y)/l.y;
      float a=zaman*1.29;
      vec2 sal=vec2(.006*sin(a+.8)+.0038*cos(2.15*a+masa.y*5.),.012*sin(.73*a+masa.x*4.));
      vec2 t=vec2(.236,.044)+mat2(-.47,.248,.248,.47)*masa+sal;
      float tac=textureLod(yaprak,t,3.43).a;
      float iz=textureLod(yaprak,t*.89+vec2(.395,.701)-sal*1.19,4.39).a;
      dalGolge=camalti*smoothstep(.058,.77,tac+.54*iz);
      s*=1.-.864*dalGolge;
    }
  }
  float ao=mix(.54,1.,smoothstep(0.,.16,max(0.,dunya.y-toprak)/max(.01,hd)));
  vec3 hemi=mix(vec3(.155,.116,.099),vec3(.29,.431,.68),.5+.5*n.y);
  vec3 env=ortam(r);
  if(kupa>.5&&hd<1.22&&(tip==1||tip==2||metal>.28||(tip!=3&&rough<.334))){
    vec3 bak=r;
    if(r.y<-.02&&dunya.y>.758){
      vec3 vur=dunya-r*(dunya.y-.7599)/r.y;
      float masa=1.-smoothstep(.328,.446,length(vur.xz));
      bak=mix(r,normalize(vur-vec3(0.,.846,0.)),masa);
    }
    float sev=clamp(rough*5.36+.4,.26,4.56);
    vec3 mir=textureLod(ortamKupu,bak,sev).rgb;
    float pay=1.-smoothstep(.31,1.17,hd);
    pay*=1.-smoothstep(.47,1.26,length(dunya.xz));
    if(metal<.28&&tip!=1&&tip!=2)pay*=1.-smoothstep(.161,.329,rough);
    vec3 bos=delik.xyz-dunya;
    float par=length(cross(r,bos))*2./hd;
    if(dot(r,bos)>0.&&par<2.3){
      float dar=exp(-abs(par-1.09)*8.94);
      mir*=smoothstep(.77,1.21,par);
      mir+=vec3(3.33,1.66,.61)*dar+vec3(.41,.72,1.8)*exp(-abs(par-.973)*19.);
    }
    env=mix(env,.12*env+mir*.93,pay);
  }
  hemi*=mix(vec3(1.),vec3(.076,.129,.292),hava.x);
  vec3 light=mix(vec3(3.66,2.40,1.23),vec3(3.67,1.21,.39),smoothstep(.0,.57,hava.x))*s;
  light*=1.-.987*smoothstep(.38,.93,hava.x);
  light*=mix(vec3(1.),vec3(1.19,1.088,.914),camalti);
  hemi*=mix(vec3(1.),vec3(.634,.742,.825),camalti);
  if(hd>24000.){
    light=vec3(2.39,2.13,1.98)*s;
    hemi=vec3(.12,.183,.267)*(.8-.52*n.y);
    env+=vec3(.31,.51,.89)*max(.0,-r.y)+vec3(3.,1.92,1.06)*pow(doy(dot(gunes,r)),32.);
    if(tip==26){
      float pic=gur(yerel.xy*8.37+yerel.z*4.);
      c*=.54+.92*pic+.25*gur(yerel.zy*41.);
    }
  }
  vec3 diff=(1.-metal)*c*(hemi*ao+light*nl);
  vec3 sunSpec=light*nl*dist*vis*mix(spec,vec3(1.),fres);
  vec3 reflectSpec=env*mix(spec,vec3(1.),rim)*(1.-rough*.87)*mix(.54,1.,s);
  if(tip==3)sunSpec*=.57;
  vec3 col=diff+aydinlik+min(sunSpec,vec3(32.))+reflectSpec+renk.xyz*renk.w;
  if(ozellik.w==67.){
    // Tüy yönündeki kısa çizgiler kenardaki ters ışığı parçalıyor.
    vec2 t=vec2(yerel.y+.328*yerel.z+.6*abs(yerel.x),yerel.z-.38*yerel.y);
    vec2 ip=vec2(497.,114.)*t;
    float yakin=1.-smoothstep(.56,2.52,max(fwidth(ip.x),fwidth(ip.y)));
    float kil=(gur(ip)-.5)*yakin;
    float kenar=kare(1.-NdotV);
    float bel=.21+.69*nl+.19*(1.-n.y);
    col*=1.+.397*kil;
    col+=c*vec3(.328,.236,.176)*(.88-.39*nl);
    col+=mix(c,vec3(.86,.594,.315),.19)*kenar*bel*(1.37+1.77*kil);
  }
  if(ozellik.w==32.)col-=renk.xyz*renk.w*.874*(1.-smoothstep(.68,.94,cos(3.46*zaman+olculer.w)));
  if(ozellik.w==31.)col*=.58+1.19*smoothstep(.25,.79,hava.x);
  float alpha=1.;
  if(ozellik.w==47.){
    float ken=1.-smoothstep(.031,.46,doku.x);
    float par=smoothstep(.05,.184,olculer.x);
    float yan=pow(doy(.51+.49*sin(doku.y*5.48+r.x*7.87-r.z*3.2)),8.);
    float gun=pow(doy(dot(r,l)),15.);
    float yon=.57+.43*sin(doku.y*7.68);
    vec3 parilti=mix(vec3(.27,.814,1.44),vec3(1.71,1.23,.73),yon);
    vec3 fond=texture(kirilim,gl_FragCoord.xy/ekran-.006*n.xy).rgb;
    float damar=.52+.48*smoothstep(-.78,.86,sin(doku.y*12.+3.9*r.z+2.23*r.x));
    col=.36*env+.16*fond+vec3(.018,.051,.071);
    col+=parilti*(.12+ken*(.21+1.21*yan)+2.99*gun+.54*rim)*damar;
    alpha=par*(.32+.37*ken+.22*yan);
  }
  if(ozellik.w==46.){
    float ay=pow(1.-NdotV,1.62);
    col=vec3(.084,.008,.0019)+env*(.17+.57*ay)+vec3(1.47,.69,.21)*ay;
    col+=vec3(1.2,1.22,.91)*pow(doy(dot(r,normalize(vec3(-.45,.52,-.21)))),6.);
  }
  if(ozellik.w==48.){
    float por=gur(yerel.xz*2631.+yerel.y*1447.);
    col*=vec3(.73,.61,.46)*(.6+.71*por);
  }
  if(tip==1||tip==2||metal>.65){
    float a=atan(r.x,r.z);
    float w=sin(a*5.+.6);
    float pencere=smoothstep(.938,.989,w)*smoothstep(-.33,.02,r.y)*(1.-smoothstep(.74,.92,r.y));
    vec3 glint=vec3(1.2,1.05,.84)*pencere;
    glint+=vec3(.35,.7,1.)*smoothstep(.96,.995,sin(8.*a+.72))*.75;
    if(tip==1){
      float dudak=smoothstep(.091,.093,yerel.y);
      float ayak=1.-smoothstep(.002,.013,yerel.y);
      float cidar=doy(abs(dot(n,v)));
      float kenar=pow(1.-cidar,2.15);
      float sert=pow(max(.0,cos(a*2.+.16)),45.);
      vec2 kir=vec2(n.x,n.y*.87-.43*n.z);
      float kalin=.0022+.0016*kenar+.0076*ayak;
      vec2 fark=kir*kalin*ekran.y/(max(.05,uzak)*ekran);
      vec2 t=gl_FragCoord.xy/ekran;
      vec3 arka=texture(kirilim,t-fark).rgb;
      float yildiz=pow(max(0.,dot(normalize(vec3(.41,.54,.6)),r)),58.);
      float yatay=smoothstep(.02,.08,r.y)*(1.-smoothstep(.41,.67,r.y));
      vec3 cevre=env*.55+vec3(.62,.85,1.)*pencere*yatay+vec3(1.,.78,.34)*sert*.38;
      cevre=mix(cevre,vec3(.06,.084,.1),.72*(1.-smoothstep(-.31,.04,r.y)));
      float f=.047+.63*kenar;
      col=mix(arka*vec3(.99,.994,.982),cevre,f)+sunSpec*1.4;
      col+=yildiz*2.+pencere*yatay*vec3(.72,.59,.42)*(.31+f);
      col+=dudak*vec3(.41,.55,.62)*(.44+.57*sin(a*7.));
      col+=vec3(.67,.57,.38)*ayak*sert;
      float sira=smoothstep(.985,.999,sin(5.*a+.6));
      float yan=smoothstep(.94,.996,cos(6.*a-.26));
      float cizgi=pow(max(.0,1.-abs(r.y-.62)*11.),2.);
      col+=vec3(.63,.86,1.)*(.027+kenar*.24+.183*sira+.104*yan+.31*cizgi)*(.12+.88*smoothstep(-.64,.13,r.y));
      col+=vec3(.68,.82,.91)*ayak*(.1+.43*kenar+yildiz+.24*yan);
      // Kalın cam topuğunda içe dönen ışın. Tabağın rengi dış kenarda,
      // dem ise alt kesitin merkezine doğru iki kez kırılır.
      float y=yerel.y;
      float az=atan(yerel.x,yerel.z);
      float taban=1.-smoothstep(.0032,.0127,y);
      float gol=exp(-kare((y-.00221)*547.));
      float iz=exp(-kare((y-.00457)*1220.));
      float asagi=1.-smoothstep(.0006,.0014,y);
      float boncuk=.57+.43*cos(6.4*az-.17);
      vec3 icten=texture(kirilim,t-vec2(.49*fark.x,.016*ekran.y/1080.)+vec2(.0,.034)).rgb;
      float tabanIsigi=pow(doy(cos(az*5.3+.27)),17.);
      vec3 kav=vec3(.016,.024,.032)+env*(.24+.42*boncuk);
      kav+=vec3(.67,.371,.09)*tabanIsigi*2.3;
      kav+=vec3(.28,.739,1.03)*(.4+.6*boncuk)*iz;
      kav=mix(kav,.16*kav+.49*icten*vec3(.96,.559,.29),.62*gol);
      kav+=vec3(.46,.63,.77)*(.77*kenar+.53*iz);
      kav*=1.-.82*asagi;
      col=mix(col,kav,taban);
      float dudakDis=smoothstep(.0917,.09297,y);
      col=mix(col,.068*col+env*.14+vec3(.011,.013,.015),.93*dudak);
      col+=dudakDis*vec3(1.18,1.08,.94)*(.2+.53*boncuk+.86*sert+.89*tabanIsigi);
      col+=dudakDis*vec3(1.22,1.55,1.99)*(.37+.63*yan);
      col+=pencere*vec3(.29,.237,.17)*yatay;
      col+=vec3(1.,.94,.77)*(.35+.78*kenar)*pow(doy(cos(az*4.1-.134)),178.)*smoothstep(.14,.64,kenar);
      // Sıcak sıvının hemen üstündeki iç duvarda küçük yoğuşma damlaları.
      if(y>.0836&&y<.0919&&hd<.265&&gl_FrontFacing){
        vec2 damla=vec2((az+PI)*(89./(2.*PI)),y*497.);
        vec2 hucre=floor(damla);
        float i=gur0(hucre);
        vec2 yer=fract(damla)-.5-.42*(vec2(i,gur0(hucre+vec2(5.,14.)))-.5);
        float su=smoothstep(.53,.86,gur0(hucre*3.+2.))*(1.-smoothstep(.085,.092,y));
        float boy=.057+.21*i;
        float iz=1.-smoothstep(boy*.31,boy+.102,length(yer));
        float isik=1.-smoothstep(.012,.182,length(yer+vec2(.32,-.38)*boy));
        col=col*(1.-.61*su*iz)+vec3(.78,.89,.94)*su*isik;
      }
      col=max(vec3(0.),col);
      alpha=gl_FrontFacing?.48:.096;
      alpha=mix(alpha,gl_FrontFacing?.96:.29,max(taban,.76*dudak));
      alpha=mix(alpha,.51,smoothstep(.04,.55,sicak));
      // Ayrılan kıvrımlı camda tayf iki kenara dağılır. Kalın
      // topuktan geçen renkli ışık üst çeperden daha fazla sapar.
      if(sicak>.002&&hd<.59){
        float ayril=smoothstep(.002,.123,sicak);
        vec2 saptir=(2.13+.94*ayak)*fark;
        vec3 tayf=vec3(texture(kirilim,t-1.161*saptir).r,
                       texture(kirilim,t-saptir).g,
                       texture(kirilim,t-.816*saptir).b);
        vec3 ayna=mix(.271*env,env,.21+.79*kenar);
        float bulut=smoothstep(.08,.67,r.y);
        vec3 sedef=mix(vec3(.016,.037,.052),vec3(.153,.342,.583),bulut)+ayna;
        float pene=smoothstep(.974,.996,sin(15.74*a+.58))*smoothstep(-.27,.28,r.y);
        sedef+=vec3(2.79,3.37,3.91)*pene;
        sedef+=vec3(5.5,3.71,1.74)*pow(doy(dot(r,l)),44.);
        vec3 kirik=mix(.886*tayf,sedef,.28+.66*kenar);
        col=mix(col,kirik+.31*col,.957*ayril);
        alpha=mix(alpha,gl_FrontFacing?.84:.46,ayril);
      }
    }else if(ozellik.w==64.){
      float camKenari=pow(1.-doy(NdotV),1.4);
      float k=gur0(dunya.xz*197.+dunya.y*286.+zaman);
      float isilti=pow(doy(dot(r,l)),51.);
      float yay=pow(doy(dot(r,normalize(vec3(-.32,.77,-.57)))),12.);
      col=vec3(.261,.021,.00087)*(.64+1.09*k);
      col+=vec3(1.26,.374,.027)*(.17+.79*k)*camKenari;
      col+=vec3(4.93,3.81,1.93)*yay*camKenari;
      col+=min(vec3(5.2),sunSpec)+.78*reflectSpec+glint*.119;
      col+=min(env,vec3(6.))*(.093+.231*camKenari)+isilti*vec3(3.8,2.55,1.11);
    }else if(ozellik.w==45.&&hd<1.12){
      col=demRengi(yerel,n,v,l,env,NdotV);
      if(olculer.x>.03){
        float ince=smoothstep(.02,.106,sicak);
        float parlak=pow(1.-doy(NdotV),2.);
        float kesit=gur0(yerel.xy*174.+vec2(olculer.x*4.,yerel.z*67.));
        vec3 kizil=vec3(.824,.097,.008)*(.43+.51*kesit)+
          vec3(1.96,.792,.144)*parlak+env*(.071+.26*parlak);
        col=mix(col,kizil,ince*.65);
      }
      col+=min(sunSpec,vec3(18.))+reflectSpec*mix(.224,.093,smoothstep(.67,.93,n.y))+glint*(rim*.145+.009);
    }else if(tip==2){
      float ic=doy(dot(-l,v));
      float q=smoothstep(.0,.052,yerel.y);
      float gecir=pow(1.-NdotV,1.18);
      col=vec3(.085,.004,.0007)*(.32+.48*q)+vec3(1.45,.21,.008)*(.32+1.32*ic)*(gecir+.05)*q;
      if(n.y>.68)col=vec3(.227,.02,.002)*(.25+s*.75);
      float ust=smoothstep(.075,.084,yerel.y);
      float b=pow(1.-doy(abs(dot(n,v))),2.);
      col*=.61+.29*ust;
      col+=vec3(.74,.17,.008)*(.35*b+.21*ust*gecir);
      col+=sunSpec+reflectSpec*.52+glint*(rim*.26+.024);
    }else col+=c*glint*.74;
  }
  if(tip==14){
    col+=c*vec3(1.23,.91,.23)*(.11+doy(-NoL)*.91)*(.27+.73*s);
    col*=.69+.4*smoothstep(1.93,5.1,yerel.y);
  }
  if(tip==6)col+=c*max(.0,-NoL)*vec3(.97,1.2,.24);
  if(ozellik.w>40.5&&ozellik.w<42.5){
    vec2 dokuma=doku*vec2(83.,ozellik.w<41.5?216.:27.);
    float siklik=1.-smoothstep(.17,.66,length(fwidth(dokuma)));
    float iplik=sin(dokuma.x*6.283)*cos(dokuma.y*6.283);
    col*=.93+.14*gur(yerel.xz*197.+yerel.y*70.)+.11*iplik*siklik;
    col+=c*(.28+.68*s)*vec3(1.03,.66,.317)*max(.0,-NoL)*.75;
  }
  if(ozellik.w==111.){
    float t=olculer.x;
    float p=abs(yerel.x)-2.31;
    if(olculer.y>=0.){
      float b=olculer.y;
      float k=p-2.593*b;
      float u=t-.231-.012*b-.069*step(0.,yerel.x);
      float elektrik=exp(-236.*u*u)*(1.-smoothstep(.0,.39,abs(k)));
      float y=sin(yerel.y*17.13+17.*b);
      col/=1.+col*.147;
      col+=vec3(.63,2.51,6.66)*elektrik*(1.+y*.65);
    }
  }
  if(ozellik.w==104.){
    float a=atan(yerel.x,yerel.z);
    float huzme=.42+.58*pow(.5+.5*sin(a*10.),3.);
    float tas=exp(-kare((yerel.y-25.)*.039));
    col+=c*vec3(1.98,1.01,.365)*(.31+huzme*tas)*smoothstep(.19,.51,hava.x);
    col+=c*vec3(.153,.41,1.14)*smoothstep(42.,49.,yerel.y);
  }
  if(ozellik.w==106.){
    bool yakin=length(dunya.xz-bardak.xy)<.09;
    float r=length(yerel.xz);
    float guc=yakin?bardak.w*(1.-.945*smoothstep(.0,.66,bardak.z)):(dunya.x<0.?yanCay.x:yanCay.y);
    float ici=1.-smoothstep(.016,.021,r);
    float temas=exp(-kare((r-.0195)*650.));
    float gogus=exp(-kare((r-.0234)*314.));
    float a=atan(yerel.x,yerel.z);
    col*=1.-.94*guc*max(ici,temas);
    col*=1.-.56*guc*gogus;
    col+=vec3(1.,.167,.023)*guc*.24*gogus*(.6+.4*sin(a*2.-.4));
  }
  if(ozellik.w==105.){
    float ayak=exp(-kare((abs(yerel.x)-537.)*.075));
    float yu=smoothstep(52.,146.,yerel.y);
    col+=c*vec3(1.,.11,.029)*ayak*(1.54+yu*2.2);
    col+=c*vec3(.64,.86,1.33)*(.28+.25*yu);
    float isik=smoothstep(.52,.93,hava.x);
    if(olculer.z==54.)col+=asmaIsik(yerel)*isik;
    if(olculer.z==53.){
      float kat=sin(.1754*(yerel.y-9.54));
      float bac=1.-smoothstep(2.2,3.93,abs(abs(yerel.x)-537.));
      col+=vec3(.89,.023,.005)*(.61+.41*kat)*isik*(.34+.66*bac);
    }
    if(olculer.z==55.){
      float akim=1.-smoothstep(.52,.8,olculer.x-.00053*abs(yerel.x));
      col+=vec3(1.,.19,.028)*isik*(1.41+.56*sin(yerel.x*.18))*akim;
    }
  }
  if(tip==16)col+=kentIsik(dunya);
  if(tip==20){
    float c=gur(dunya.xz*.065);
    float iz=abs(doku.y-.22);
    float yol=abs(doku.y-.76);
    float a=gur(dunya.xz*1.18);
    col*=.61+.49*c+.14*a;
    float gece=smoothstep(.23,.82,hava.x);
    col+=gece*vec3(.98,.481,.133)*(.15+.87*exp(-iz*4.))*(.14+.66*c)*(.42+a);
    col+=gece*vec3(1.,.77,.51)*exp(-yol*19.)*a*1.26;
  }
  if(tip==21){
    float l=length(doku-.5);
    if(l>.46)discard;
    col=vec3(1.,.613,.229)*(.41+18.*smoothstep(.25,.73,hava.x))*exp(-l*l*16.);
  }
  if((tip==16||tip==20||tip==21)&&hd>6.)col=sonenSokak(dunya,col,tip);
  if(tip==7)col=dalgalar(dunya,v,s,yerel);
  if(tip==19){
    float q=yerel.y+.5;
    vec2 ur=vec2(doku.x*18.,q*14.-zaman*6.);
    float sur=gur(ur+gur(ur*1.4)*1.4);
    float kop=gur(ur*2.57+sur*2.2);
    float kirinti=gur(ur*5.41+kop*2.16+zaman);
    vec3 m=normalize(n+vec3(sur-.5,kirinti+kop-.97,kop-.5)*.85);
    vec2 bu=gl_FragCoord.xy/ekran;
    vec2 of=.014*m.xz*(1.11-q)*vec2(ekran.y/ekran.x,1.);
    vec3 kir=texture(kirilim,bu+of).rgb;
    float ken=pow(1.-doy(abs(dot(v,m))),2.4);
    float fil=smoothstep(.49,1.11,sur*.41+kop*.38+kirinti*.47+ken*.12);
    vec3 ortamSu=ortam(reflect(-v,m));
    vec3 yuz=mix(vec3(.33,.84,.95),vec3(.19,.48,.84),hava.x);
    col=mix(kir*yuz*1.25,ortamSu+.21*yuz,.41+.41*ken);
    col+=fil*vec3(.81,1.09,1.29)*(.36+.83*ken);
    col+=vec3(.13,.26,.31)*ken+(olculer.w<0.?vec3(.14,.59,1.32):vec3(1.,.78,.36))*q*q*.72;
    alpha=(.16+.82*fil+.18*ken)*smoothstep(.063,.28,q)*(1.-smoothstep(.68,.91,q));
    if(olculer.x>131.){
      // Seyrek, rüzgarda ufalanan bir köpük perdesi. Aynı girdapta
      // her kolun uçuşu ve gölgeli yüzü kendi evresinde görünür.
      float yogun=smoothstep(131.,292.,olculer.x);
      vec2 uv=vec2(doku.x*4.+olculer.w*8.31,q*32.-zaman*6.4);
      float buyuk=gur0(uv);
      float ince=gur0(uv*2.23+buyuk*1.91);
      float pul=gur0(uv*5.46+.81*ince+.55*zaman);
      float agir=.39*buyuk+.349*ince+.261*pul;
      float sis=smoothstep(.352,.76,agir+.053*ken);
      float par=smoothstep(.593,.823,agir);
      vec3 yalaz=olculer.w<0.?vec3(.38,.74,1.3):vec3(1.,.64,.38);
      col=mix(col,vec3(.074,.224,.323)*(.49+.89*agir)+
        vec3(.53,.71,.94)*sis*ken+(.87+1.28*q)*yalaz*par,smoothstep(.0,1.,yogun));
      alpha*=mix(1.,.021+.84*sis,yogun);
    }
  }
  if(diger.w>.5){
    vec3 yon=diger.xyz-dunya;
    float l=length(yon)/diger.w;
    col*=1.-.55*exp(-3.41*l*l);
    if(esIsik>.004&&l<8.7){
      // Binaların diske bakan duvarları ve kıyıda kırılan ışık.
      vec3 d=normalize(yon);
      float aci=max(.0,dot(n,d));
      float guc=(1.-smoothstep(1.16,8.7,l))/(1.+.417*l*l);
      float cam=pow(doy(dot(reflect(-v,n),d)),15.);
      float islak=tip==7?.441:1.;
      vec3 soguk=vec3(.063,.61,2.17)*(.12+1.54*aci)*islak;
      col+=esIsik*guc*(soguk+cam*vec3(.32,1.13,2.62));
    }
    col+=vec3(.057,.482,1.24)*(.143+.619*max(.0,dot(n,normalize(yon))))*exp(-2.22*max(.0,l-.43));
  }
  if(hd>1.28&&hd<10.1&&vagon.y<1.46&&dunya.y<.19&&dunya.z< -6.){
    float yan=abs(dunya.x);
    float kay=.273*(1.-pow(1.-doy(vagon.y/.4343),4.));
    float z=dunya.z-vagon.x-kay;
    float acik=1.-smoothstep(.57,1.043,vagon.y);
    vec2 dik=max(vec2(0.),abs(vec2(dunya.x,z))-vec2(.742,3.42));
    float g=.47*exp(-1.67*dot(dik,dik));
    g+=.43*exp(-kare((yan-.55)*3.1)-kare((abs(z)-1.59)*1.47));
    col*=1.-min(.91,g)*acik;
    float l=max(.0,z-4.16);
    if(z>3.32&&l<8.){
      float tayf=gur0(dunya.xz*11.+vec2(19.,3.));
      float merkez=exp(-kare(yan/(.44+.301*l)))*exp(-kare((l-2.1)*.347));
      float iz=exp(-abs(yan-.25)*3.16)*exp(-l*.33)*smoothstep(.0,2.4,l);
      col+=vec3(.176,.086,.027)*(.52+tayf)*(merkez+.261*iz)*acik;
    }
  }
  vec3 delta=dunya-delik.xyz;
  float du=length(delta)/hd;
  col*=1.-.57*exp(-3.5*du*du);
  col+=vec3(1.,.34,.058)*(.085+.34*max(.0,dot(n,-normalize(delta))))*exp(-2.42*max(.0,du-.43));
  col+=(olculer.w<0.&&diger.w>0.?vec3(.058,.51,1.19):vec3(1.,.38,.065))*sicak*sicak*1.44;
  if(emilim<-.5){
    // Ağza sığanın kenarını deliğin sıcak ışığı tutar. Uzaklaştıkça söner, ağır ağır nefes alır.
    float kenar=pow(1.-max(0.,dot(n,v)),3.4);
    float yakin=exp(-.62*max(0.,du-.9));
    float nefes=.78+.22*sin(zaman*2.7-du*1.6);
    float bak=max(0.,dot(n,-normalize(delta)));
    col*=mix(vec3(1.),vec3(1.12,1.04,.94),yakin);
    col+=vec3(1.25,.60,.15)*((.34*kenar+.24*bak)*yakin+.055*kenar)*nefes;
  }
  float derinlik=.022-.0063*smoothstep(.9,3.6,hd)*(1.-smoothstep(35.,109.,hd));
  float sis=1.-exp(-max(.0,uzak-hd*(hava.y+.59))*derinlik/max(1.,hd*.42));
  vec3 pus=mix(vec3(.685,.606,.59),vec3(.71,.42,.35),smoothstep(.01,.55,hava.x));
  pus=mix(pus,vec3(.025,.038,.091),smoothstep(.45,1.,hava.x));
  // Üsküdar'a doğru sırtları birbirinden vadide biriken pus ayırıyor.
  // Yüksekteki ışıklar aynı mesafedeki su çizgisinden daha uzun görünür.
  if(hd>13.&&hd<1570.&&uzak>hd*7.){
    float kat=smoothstep(7.,26.,uzak/hd)*smoothstep(13.,36.,hd)*(1.-smoothstep(930.,1570.,hd));
    float yuk=smoothstep(-2.,143.,dunya.y);
    float gece=smoothstep(.68,.967,hava.x);
    float kor=smoothstep(.21,.59,hava.x)*(1.-gece);
    vec3 sirt=mix(vec3(.56,.55,.63),vec3(.472,.241,.295),kor);
    sirt=mix(sirt,vec3(.018,.022,.071),gece);
    float zirve=smoothstep(114.,224.,dunya.y);
    vec3 vadi=pus*(vec3(1.,.92,.93)+kor*vec3(.184,.028,-.085));
    vadi+=vec3(.024,.006,.002)*gece*(.74+.26*abs(v.x));
    vec3 ton=mix(vadi,sirt,(.23+.69*yuk)*(.77+.19*zirve));
    pus=mix(pus,ton,kat);
    sis*=1.-kat*(.17+.16*yuk+.07*gece)*(1.-smoothstep(63.,116.,uzak/hd));
  }
  if(ozellik.w>=108.&&ozellik.w<=109.){
    float uza=smoothstep(111.,123.,uzak/hd);
    float fener=ozellik.w==109.?smoothstep(.28,.97,cos(3.46*zaman)):.0;
    if(ozellik.w==109.)col*=.12+6.18*fener;
    sis*=mix(.626,1.,uza);
    col*=1.-.63*uza;
  }
  col=mix(col,pus,sis*(1.-hava.w));
  if((tip==3||ozellik.w==43.)&&hd<.49&&abs(dunya.y-.76)<.006){
    vec2 p=dunya.xz-bardak.xy-bardak.z*vec2(.013,.033);
    vec2 sol=dunya.xz-vec2(-.334,-.137),sag=dunya.xz-vec2(.266,-.218);
    vec2 dug=dunya.xz-vec2(.033,-.029);
    float ekmek=length(dunya.xz-vec2(-.066,-.22));
    vec4 r=vec4(length(dug),length(sol),length(sag),abs(ekmek-.074)*2.31);
    float temas=dot(sofra,1.-smoothstep(.021,.059,r));
    col*=1.-.65*temas;
    col+=(bardak.w*demIzi(p)+.58*yanCay.x*demIzi(sol*vec2(.94,1.03))+.44*yanCay.y*demIzi(sag*vec2(1.087,1.)))*(1.-smoothstep(.125,.39,hd))*(1.-.73*dalGolge);
  }
  if(cephe.z>=0.)col=dalgaRenk(col,dunya,n,tip);
  if(hd>1800.&&hd<14450.){
    float yuk=smoothstep(7.497,9.55,log(hd));
    col=mix(col,texture(disDunya,gl_FragCoord.xy/ekran).rgb,yuk);
  }
  cikti=vec4(col,alpha);
  float der=dot(delta,normalize(kamera-delik.xyz))/hd;
  float pay=smoothstep(.265,.714,der)*max(0.,emilim);
  onde=vec4(pay,0.,0.,tip==19?.0:tip==1?.64:1.);

}
