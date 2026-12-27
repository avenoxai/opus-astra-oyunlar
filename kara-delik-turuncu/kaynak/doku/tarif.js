// Malzeme tarifleri: her küme bir küçük program. `Y yap(int k, vec2 p)`: c doğrusal renk, h yükseklik 0..1, r pürüz, ao ek oyuk kapanması.
// p 0..1; U sağa, V yukarı (duvarda akıntı -V yönünde). uPx = 1/boyut.
const AHSAP = /* glsl */`
// Teğet kesilmiş tahta: halka fazı gürültüyle bükülür, kapalı "katedral" halkaları çıkar. K halka/döşeme.
struct Ah{float gec,hal,bud,bk;};
Ah tahta(vec2 p,int K,float A,vec2 bd,float bb,int s){
  vec2 d=sar(p-bd);float bw=dot(d*vec2(9.,26.)/bb,d*vec2(9.,26.)/bb);
  float dal=fb(p,ivec2(1,4),2,s)*A+fb(p,ivec2(3,14),2,s+5)*A*.09+gg(p,ivec2(5,90),s+9)*.09;
  float z=float(K)*p.y+dal+5.*bb*exp(-bw*.5);
  float i=floor(z),x=z-i;int ii=md1(int(i),K);float w=.5+.5*hf(ivec2(ii,3),s);
  Ah a;a.gec=pow(x,1.6+1.5*w)*(1.-ss(.93,1.,x));a.hal=hf(ivec2(ii,1),s);
  float br=length(d*vec2(20.,30.)/bb*vec2(1.,1.)+.08*vec2(gg(p,ivec2(20,20),s+3),gg(p,ivec2(20,20),s+4)));
  a.bud=1.-ss(.55,1.,br);a.bk=br;return a;}
`;
const PASLAR = /* glsl */`
vec3 pasRenk(vec2 p,float t,int s){float a=doy(t+.35*fb(p,ivec2(60),3,s));vec3 c=mix(vec3(.075,.030,.018),vec3(.25,.085,.028),ss(.1,.5,a));c=mix(c,vec3(.355,.150,.056),ss(.55,1.,a));return c;}
`;
const DUVAR = /* glsl */`
// Sıralı örgü: n sütun/sıra, jit düşey derz oynaması. l: taş merkezinden metre, b: yarı boy (m)
struct Tg{ivec2 id;vec2 l,b;vec4 h;};
float drz(int i,int r,int nx,float j,int s){return float(i)+j*(hf(ivec2(md1(i,nx),r),s)-.5);}
Tg orgu(vec2 p,ivec2 n,vec2 m,float kay,float jit,int s){Tg t;float y=p.y*float(n.y);int r=int(floor(y));int rr=md1(r,n.y);
  float x=p.x*float(n.x)+kay*float(r&1)+(kay==0.?hf(ivec2(rr,77),s)*float(n.x):0.);int i=int(floor(x));
  if(x<drz(i,rr,n.x,jit,s))i--;else if(x>=drz(i+1,rr,n.x,jit,s))i++;
  float a=drz(i,rr,n.x,jit,s),b=drz(i+1,rr,n.x,jit,s);vec2 k=m/vec2(n);
  t.id=ivec2(md1(i,n.x),rr);t.l=vec2((x-.5*(a+b))*k.x,(y-float(r)-.5)*k.y);t.b=vec2(.5*(b-a)*k.x,.5*k.y);t.h=h4(t.id,s+31);return t;}
`;
export const KUMELER = [
{ ad: 'metal', k: [2, 3, 5, 6], glsl: /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==2){ // parlak paslanmaz: her yöne kılcal çizik, parmak lekesi
    float l=fb(p,ivec2(3),4,1),c1=cizik(p,14,.018,.95,-1.,2),c2=cizik(p,30,.03,.9,-1.,3),c3=cizik(p,64,.05,.95,-1.,4),c4=cizik(p,90,.07,.95,.2,5);
    float c=c1*.9+c2*.7+c3*.5+c4*.4,iz=ss(.1,.75,l);
    o.c=vec3(.63,.605,.57)*(1.-.05*iz-.06*c);o.r=.085+.075*iz+.14*doy(c)+.02*gg(p,ivec2(180),9);o.h=.7-.4*c+.08*fb(p,ivec2(8),2,8);
  }else if(k==3){ // fırçalı: U boyunca
    float a=gg(p,ivec2(5,460),1),b=gg(p,ivec2(9,230),2),d=gg(p,ivec2(2,96),3),e=gg(p,ivec2(14,400),4),n=(a+b+.6*d+e)*.4,l=fb(p,ivec2(3),3,5),c=cizik(p,12,.015,.9,-1.,6)*.6;
    o.c=vec3(.57,.55,.525)*(1.+.10*n-.05*ss(.1,.8,l));o.r=.31+.07*n+.06*ss(0.,.8,l)+.08*c;o.h=.5+.32*n-.2*c;
  }else if(k==5){ // pirinç: parlatma izi, kararma, ufak ezik
    float l=fb(p,ivec2(3),5,1),m=fb(p,ivec2(11),4,2),c=cizik(p,16,.02,.95,.3,3)*.6+cizik(p,42,.045,.95,.3,4)*.6+cizik(p,80,.07,.95,-1.,5)*.35;
    float kar=ss(.15,.75,l*.7+m*.5);Vr v=nok(p,ivec2(26),1.,6);float ben=(1.-ss(.0,.04+.12*v.h.x,v.d1+.10*gg(p,ivec2(120),16)))*step(.86-.3*l,v.h.y);
    kar=max(kar,ben*.6);
    o.c=mix(vec3(.88,.70,.37),vec3(.50,.335,.135),kar*.75);o.c=mix(o.c,vec3(.93,.79,.47),doy(c)*.4*(1.-kar));o.r=.17+.20*kar+.12*doy(c)+.04*m;
    Vr z=nok(p,ivec2(9),1.,7);o.h=.6-.25*(1.-ss(0.,.45,z.d1))*step(.5,z.h.x)-.18*c+.1*l;
  }else{ // dövme bakır: çekiç izleri
    vec2 q=p+.004*vec2(gg(p,ivec2(30),1),gg(p,ivec2(30),2));Vr v=vor(q,ivec2(21),.75,3);float l=fb(p,ivec2(4),5,4),c=cizik(p,30,.03,.95,-1.,5)+.6*cizik(p,70,.06,.95,-1.,6);
    float oy=doy(v.d1*v.d1*1.7),kar=ss(-.25,.7,l+.25*(v.h.x-.5));float sr=1.-ss(0.,.13,v.k);
    o.c=mix(vec3(.90,.60,.43),vec3(.47,.235,.135),kar*.62);o.c=mix(o.c,vec3(.93,.67,.50),sr*.16);o.c*=.93+.14*v.h.y;
    o.r=.23+.16*kar-.07*sr+.08*doy(c);o.h=oy*.85+.08*(v.h.z-.5)-.03*c+.02*fb(p,ivec2(60),2,7);
  }
  return o;}` },

{ ad: 'boya', k: [0, 1, 27, 35], glsl: PASLAR + /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==0){float l=fb(p,ivec2(3),5,1),q=fb(p,ivec2(70),3,2),c=cizik(p,14,.02,.95,-1.,3)*.6+cizik(p,34,.035,.9,-1.,4)*.4;Vr v=nok(p,ivec2(34),1.,5);float t=(1.-ss(.02,.05+.05*v.h.x,v.d1))*step(.8,v.h.y);
    o.c=vec3(.80,.795,.78)*(1.+.035*l+.015*q-.05*c);o.c=mix(o.c,vec3(.32,.27,.21),t*.5);o.r=.43+.07*l+.05*q+.12*c;o.h=.5+.3*q+.1*l-.25*c+.2*t;
  }else if(k==1){float l=fb(p,ivec2(3),4,1),c=cizik(p,18,.02,.95,-1.,3)*.5+cizik(p,40,.04,.95,-1.,4)*.3;Vr v=nok(p,ivec2(28),1.,5);float t=(1.-ss(.012,.045,v.d1))*step(.90,v.h.y);
    o.c=vec3(.80,.785,.745)*(1.+.02*l);o.c=mix(o.c,vec3(.22,.14,.08),t*.6);o.r=.095+.045*ss(0.,.8,l)+.12*c;o.h=.6+.25*fb(p,ivec2(9),3,7)-.12*c-.3*t;
  }else if(k==27){float l=fb(p,ivec2(3),4,1),q=fb(p,ivec2(64),2,2),c=cizik(p,18,.012,.95,-1.,3)*.6+cizik(p,44,.03,.95,-1.,4)*.4;Vr v=nok(p,ivec2(60),1.,5);float t=(1.-ss(.03,.05+.1*v.h.x,v.d1))*step(.7,v.h.y);
    float tz=ss(-.3,.9,fb(p,ivec2(5),5,8));o.c=vec3(.80)*(1.-.02*q);o.c=mix(o.c,vec3(.50,.45,.38),.10*tz+.25*t);o.r=.15+.13*tz+.10*c+.12*t;o.h=.5+.35*q-.12*c;
  }else{ // vapur boyası: kat kat fırça, kaynak dikişi, perçin, pas akıntısı
    float l=fb(p,ivec2(3),5,1),fr=gg(p,ivec2(12,170),2)*.6+gg(p,ivec2(7,80),3)*.6,yp=fb(p,ivec2(18),4,4);
    float y=p.y*2.,iy=floor(y),fy=y-iy;int is=md1(int(iy),2);float d=abs(sar(vec2(0,(fy-.5))).y)*1.; // levha eki yarı yükseklikte
    float ek=(fy-.5); // metre cinsinden (0.5*2m=1m sıra)
    float bind=ss(-.004,.004,ek+.0015*yp); // üst levha bindirmesi
    float ux=p.x*32.;int ix=int(floor(ux));vec2 rl=vec2((fract(ux)-.5)*.0625,ek-.035);float rd=length(rl),pr=rd<.0125?sqrt(1.-rd*rd/.00015625):0.;
    vec2 rl2=vec2(rl.x,ek+.035);float rd2=length(rl2);pr=max(pr,rd2<.0125?sqrt(1.-rd2*rd2/.00015625):0.);
    float dk=abs(sar(vec2(p.x-.31*float(is)-.1,0)).x)*2.;float kay=(1.-ss(.004,.010,dk))*(.7+.3*gg(p,ivec2(4,150),6)); // düşey kaynak
    // akıntı: her perçinin altında
    float ak=0.;for(int g=-1;g<=1;g++){vec4 h=h4(ivec2(md1(ix+g,32),is),9);if(h.x<.55)continue;float gx=(ux-float(ix+g)-.5)*.0625+.004*gg(p,ivec2(4,14),7)+.002*gg(p,ivec2(30,40),8);float as=-(ek-.02);as=as<0.?as+1.:as;float L=.08+.75*h.y*h.y;
      ak=max(ak,(1.-ss(.0,.004+.012*h.z+as*.01,abs(gx)))*exp(-as/L*2.2)*(.35+.65*h.w)*ss(-.0,.03,as));}
    float ak2=ss(.25,.9,dg(p,ivec2(90,2),11)*.7+.5*fb(p,ivec2(40,3),3,12))*.5;
    float cip=ss(.80,.84,yp*.5+.5+.35*max(pr*.6,kay*.4)+.12*fb(p,ivec2(90),2,13)-.25*ss(.2,-.4,l));
    o.c=vec3(.745,.735,.71)*(1.+.05*l+.03*fr);o.c*=mix(vec3(1),vec3(.80,.77,.72),ak2*.6);
    float hl=ss(.02,.0125,min(rd,rd2))*(1.-step(.001,pr));o.c*=1.-.25*hl;
    o.c=mix(o.c,vec3(.36,.155,.055)*(1.+.3*yp),doy(ak*1.15));vec3 ps=pasRenk(p,.45+.4*yp,14);o.c=mix(o.c,ps,cip);
    o.r=mix(.36+.05*l+.06*fr+.1*ak2+.15*ak,.85,cip);
    o.h=.35+.12*l+.018*fr+.02*fb(p,ivec2(26),3,15)+.16*bind+.42*pr+.14*kay-.06*cip;
  }
  return o;}` },

{ ad: 'demir', k: [4, 26, 28, 34], glsl: PASLAR + /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==4){ // kum döküm + kat kat boya, dökülen yerden pas
    float a=fb(p,ivec2(46),4,1),b=fb(p,ivec2(9),4,2),l=fb(p,ivec2(3),5,3);Vr v=nok(p,ivec2(60),1.,4);float cuk=(1.-ss(.0,.10+.24*v.h.y,v.d1+.10*a))*step(.86,v.h.x)*.6;
    float m=l*.55+fb(p,ivec2(14),4,5)*.5+.12*a;float cip=ss(.50,.53,m),kn=ss(.42,.50,m)*(1.-cip);
    o.c=vec3(.036,.043,.040)*(1.+.35*a+.25*l);o.c=mix(o.c,vec3(.115,.10,.082),.35*ss(.2,-.7,a)+.12*ss(0.,.8,b)); // çukurda toz
    vec3 ps=pasRenk(p,.42+.35*a,6);float mt=ss(.68,.8,m);ps=mix(ps,vec3(.21,.20,.19),mt*.6);o.c=mix(o.c,ps,cip);o.c=mix(o.c,vec3(.30,.12,.045),kn*.35);
    o.r=mix(.46+.10*a+.08*b,.82-.3*mt,cip);o.h=.55+.17*a+.12*b-.22*cuk-.22*cip+.08*kn;
  }else if(k==26){ // kubbe kurşunu: düşey kenet, yatay bindirme, beyaz oksit akıntı
    float ux=p.x*5.;int ix=md1(int(floor(ux)),5);float dx=(fract(ux+.5)-.5)*.6;int kx=md1(int(floor(ux)),5);float vy=p.y*2.+(((ix&1)==1)?.5:0.)+.02*hf(ivec2(ix,3),1);float fy=fract(vy);
    vec2 q=p+.004*vec2(fb(p,ivec2(5),2,1),fb(p,ivec2(5),2,2));float dxx=dx+.006*gg(p,ivec2(5,7),3);
    float kn=abs(dxx)<.024?sqrt(1.-dxx*dxx/.000576):0.;float bnd=ss(0.,.012,fy*1.5+.006*gg(p,ivec2(30,4),4))*1.;
    float ez=fb(q,ivec2(7,9),4,5),e2=fb(p,ivec2(26),3,6),l=fb(p,ivec2(4),5,7),ak=fb(p,ivec2(60,3),4,8)*.6+fb(p,ivec2(18,2),3,9)*.6;
    float ok=ss(.0,.75,ak+.35*l);float kir=ss(.1,.8,-l+.3*e2)+.5*exp(-abs(abs(dx)-.03)*60.);kir+=.7*exp(-fy*1.5*22.);kir=doy(kir);
    o.c=vec3(.30,.31,.325)*(1.+.14*l+.08*e2+.12*(hf(ivec2(ix,int(floor(vy))&1),4)-.5));o.c=mix(o.c,vec3(.58,.585,.575),ok*.5);o.c=mix(o.c,vec3(.115,.11,.10),kir*.6);
    o.r=.48+.16*ok+.18*kir+.05*e2-.1*kn;o.h=.18+.05*ez+.015*e2+.62*kn+.09*bnd*(1.-ss(0.,1.,fy))+.04*(1.-fy);
  }else if(k==28){ // lastik: kalıp dişleri, toz
    float l=fb(p,ivec2(3),5,1),a=fb(p,ivec2(90),3,2);float y=p.y*20.;float iy=floor(y),fy=y-iy;float x=p.x*24.+(mod(iy,2.)*.5)+ .35*(fy-.5)*(mod(iy,2.)*2.-1.);float fx=fract(x);
    float ol=min(ss(.0,.10,fy)*ss(1.,.90,fy),ss(.0,.08,fx)*ss(1.,.92,fx));float in1=ss(.03,.07,abs(fx-.5));float bl=ol*(.75+.25*in1);
    float toz=doy(.25+.45*l+.55*(1.-bl)+.25*a);o.c=mix(vec3(.026,.026,.027),vec3(.135,.115,.09),toz*.42)*(1.+.15*a);o.r=.72+.16*toz-.08*bl;o.h=.1+.7*bl+.05*a;
  }else{ // pas: kabuk kabuk kalkmış
    vec2 q=p+.012*vec2(fb(p,ivec2(9),4,1),fb(p,ivec2(9),4,2));float l=fb(q,ivec2(3),6,3),m=fb(q,ivec2(12),5,4),n=fb(p,ivec2(90),3,5);
    float kat=l*.6+m*.45;float s1=ss(.02,.06,kat),s2=ss(.34,.37,kat);Vr v=nok(p,ivec2(90),1.,6);float cuk=(1.-ss(.0,.12+.4*v.h.y,v.d1+.16*n))*step(.80-.35*m,v.h.x);
    float ak=fb(p,ivec2(50,3),3,7);o.c=pasRenk(p,.36+.34*m+.24*n+.14*ak+.12*l,8);o.c=mix(o.c,pasRenk(p,.92+.1*n,9),(1.-s1)*.55*ss(-.8,.1,kat+.5));
    o.c=mix(o.c,vec3(.085,.062,.052)*(1.+.4*n),s2*.75);o.c*=1.-.45*cuk*(1.-s2);
    o.r=.86+.06*n-.22*s2;o.h=.30+.14*m+.09*n+.16*s1+.18*s2-.2*cuk*(1.-s2)+.06*l;
  }
  return o;}` },

{ ad: 'ahsap', k: [7, 8, 9, 33], glsl: AHSAP + /* glsl */`
float yarik(vec2 p,ivec2 f,float yog,float en,int s){p*=vec2(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);float o=0.; // mercek biçimli boyuna çatlak
  for(int x=-1;x<=1;x++){vec4 h=h4(md(n+ivec2(x,0),f),s);if(h.w>yog)continue;float t=(w.x-float(x)-h.x)/(.35+.6*h.z);if(abs(t)>1.)continue;float e=en*(1.-t*t)*(.35+.65*fract(h.w*37.));o=max(o,1.-ss(e*.45,e,abs(w.y-.5-(h.y-.5)*.6)));}return o;}
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==7){ // cilalı
    vec2 q=p+vec2(0.,.0022*fb(p,ivec2(2,9),3,40));Ah a=tahta(q,22,10.,vec2(.71,.34),.62,1);
    float gz=gozenek(p,ivec2(34,300),.62,2),g2=gozenek(p,ivec2(60,420),.55,3),lf=gg(p,ivec2(5,330),4)*.55+gg(p,ivec2(9,160),5)*.45+gg(p,ivec2(3,60),6)*.5;
    // medüller ışın: kısa koyu mekik
    Vr v=nok(p*vec2(1),ivec2(96,150),1.,7);float is=(1.-ss(.25,1.,length(v.r*vec2(1.7,5.))))*step(.45,v.h.x);
    float dl=fb(p,ivec2(11,2),3,8),l=fb(p,ivec2(2,3),4,9);
    float t=doy(.16+.60*a.gec*(.55+.45*a.hal)+.15*(a.hal-.5)+.12*lf+.10*l);
    o.c=mix(vec3(.475,.255,.112),vec3(.195,.080,.030),t);o.c*=1.+.085*dl+.05*lf;o.c=mix(o.c,o.c*vec3(.50,.43,.36),gz*.75*(.4+.6*(1.-a.gec))+g2*.3);o.c=mix(o.c,o.c*vec3(.66,.58,.50),is*.55);
    o.c=mix(o.c,vec3(.085,.034,.015)*(1.+.8*ss(.0,.5,fract(a.bk*4.))),a.bud*.68);
    float c=cizik(p,11,.012,.95,-1.,10)*.7+cizik(p,26,.03,.95,-1.,11)*.5,iz=ss(-.1,.8,fb(p,ivec2(4),4,12));o.c*=1.+.05*c;
    o.r=.235+.10*iz+.16*gz+.12*c+.04*lf;o.h=.72-.30*gz-.12*g2+.07*lf+.07*a.gec-.2*c;
  }else if(k==33){ // kırık iç: tel tel kıymık
    vec2 q=p+vec2(0.,.006*fb(p,ivec2(2,6),3,1));float h=0.,am=.5,kn=0.;ivec2 f=ivec2(3,44);
    for(int i=0;i<4;i++){vec2 z=q*vec2(f);ivec2 n=ivec2(floor(z));int r=md1(n.y,f.y);vec4 e=h4(ivec2(r,i),5);float u=z.x+e.x*float(f.x);ivec2 un=ivec2(floor(u),r);float w=doy(fract(u)+.30*abs(fract(z.y)*2.-1.)-.15+.12*gg(p,ivec2(9,420),40+i));
      float a=hf(ivec2(md1(un.x,f.x),r),6+i),b=hf(ivec2(md1(un.x+1,f.x),r),6+i);float kir=ss(.10+.35*e.y,.90,w);float t=mix(a,b,kir);float yv=1.-pow(abs(fract(z.y)*2.-1.),3.);
      h+=am*t*(.55+.45*yv);kn=max(kn,am*2.*(1.-yv)*.6);am*=.55;f=ivec2(f.x*2+1,f.y*2+i*6);}
    float lf=gg(p,ivec2(7,380),12)*.5+gg(p,ivec2(12,200),13)*.5,l=fb(p,ivec2(3,5),3,14);h=h/1.12;
    float t=doy(.75-h*1.15+.2*lf-.1*l);o.c=mix(vec3(.63,.44,.245),vec3(.30,.165,.075),t);o.c*=(1.-.20*kn)*(1.+.16*lf);o.r=.84+.05*lf;o.h=doy(h*1.05+.04*lf);
  }else{
    bool by=k==9;Ah a=tahta(p+vec2(0.,.0016*fb(p,ivec2(3,11),3,40)),by?44:64,by?12.:15.,by?vec2(.2,.7):vec2(.38,.62),.8,by?21:11);
    float lf=gg(p,ivec2(6,300),2)*.5+gg(p,ivec2(4,120),3)*.4+gg(p,ivec2(10,420),4)*.4,l=fb(p,ivec2(2,5),4,5);
    float w=fb(p,ivec2(2,5),2,6)*.016+.0010*gg(p,ivec2(26,90),36);vec2 q=p+vec2(0.,w);
    float yar=max(yarik(q,ivec2(3,34),.34,.050,7),yarik(q,ivec2(7,90),.30,.10,8)); // boyuna çatlak
    float c2=max(yarik(q,ivec2(13,210),.42,.20,9),ss(.94,.99,1.-abs(gg(q,ivec2(5,110),9)))*ss(.45,.85,dg(p,ivec2(6,30),10))*.7);
    float og=.5*a.gec+.18*a.hal;
    vec3 gri=mix(vec3(.335,.300,.252),vec3(.155,.130,.105),doy(a.gec*.75+.25*lf+.1)),ilk=mix(vec3(.36,.215,.115),vec3(.17,.085,.042),doy(a.gec*.8+.2*lf));
    o.c=mix(gri,ilk,by?.55:ss(-.2,.9,l)*.55);o.c*=1.+.22*lf+.1*l;o.c=mix(o.c,vec3(.095,.068,.05)*(1.+.7*fract(a.bk*3.5)),a.bud*(by?.75:.5));
    o.c*=1.-.82*yar;o.c*=1.-.5*c2;
    o.r=.80+.06*lf;o.h=.45+.25*og+.075*lf-.42*yar-.16*c2-.05*l+.12*a.bud;o.ao=1.-.55*yar;
    if(by){ // kavlayan boya
      float m=fb(p,ivec2(3,9),3,20)*.62+fb(p,ivec2(11,60),4,21)*.42+.18*lf*.6+.30*yar+.18*(a.gec-.4)+.12*c2;
      Vr v=vor(p+vec2(.004,.0016)*vec2(gg(p,ivec2(30),22),gg(p,ivec2(30),23)),ivec2(13,46),.95,24);float ct=(1.-ss(.012,.05,v.k));m+=.16*ct+.10*(v.h.x-.5);
      float bo=1.-ss(.26,.275,m),kn=ss(.10,.26,m)*bo;float fr=gg(p,ivec2(7,190),25);
      vec3 b=vec3(.735,.725,.70)*(1.+.05*l+.04*fr-.05*(v.h.y-.5));b*=mix(vec3(1),vec3(.90,.86,.79),ss(-.3,.7,fb(p,ivec2(2,3),4,27)));b=mix(b,vec3(.34,.315,.28),.34*ss(0.,.9,fb(p,ivec2(5,7),4,26))+.45*ct*ss(-.1,.25,m));
      float ast=ss(.275,.285,m)*(1.-ss(.31,.33,m)); // astar şeridi
      o.c=mix(o.c,vec3(.47,.44,.40),ast*.55);o.c=mix(o.c,b,bo);o.r=mix(o.r,.46+.06*fr+.1*l,bo);o.h=mix(o.h*.62,.62+.04*fr+.08*a.gec+.17*kn*kn-.14*ct*ss(-.2,.2,m)+.05*(v.h.z-.5)*ss(0.,.25,m),bo);o.ao=mix(o.ao*(.75+.25*ss(.275,.33,m)),1.,bo);
    }
  }
  return o;}` },

{ ad: 'tas', k: [10, 31, 32], glsl: /* glsl */`
float yuz(vec2 p,ivec2 f,int s,float sg){p*=vec2(f);ivec2 n=ivec2(floor(p));vec2 w=fract(p);float o=-9.; // komşu eğik çanakların zarfı: sg 1 bloklu, -1 midye kabuğu kırığı
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec4 h=h4(md(n+g,f),s);vec2 r=w-vec2(g)-.5-.8*(h.xy-.5);o=max(o,.35*(fract(h.x*9.7)-.5)+dot(r,h.zw-.5)*.85-.95*dot(r,r));}
  return .5+sg*(o*.95+.17);}
float damar(vec2 q,ivec2 f,float en,int s){float n=abs(gg(q,f,s)),w=en*(.35+1.9*dg(q,f*2,s+1));return exp(-n/w);}
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==10){ // mermer
    vec2 e=vec2(fb(p,ivec2(2),5,1),fb(p,ivec2(2),5,2)),q=p+.075*e;vec2 g=vec2(q.x+q.y,q.y*1.-0.*q.x); // tam sayılı kaydırma dikişi bozmaz
    vec2 gi=vec2(q.x,q.y+q.x);
    float m=ss(-.45,.45,fb(p,ivec2(2),3,3)),m2=ss(-.2,.5,fb(p,ivec2(3),3,4));
    vec2 gj=gi+.012*vec2(fb(p,ivec2(9),4,30),fb(p,ivec2(9),4,31));
    float a=damar(gj,ivec2(1,4),.030,5)*m,b=damar(gj+.02*e,ivec2(2,9),.030,7)*m2,c=damar(g+.03*e.yx,ivec2(6,5),.014,9)*ss(-.1,.5,fb(p,ivec2(4),2,10));
    float ince=damar(gj+.04*e,ivec2(5,19),.016,11)*ss(-.1,.5,fb(p,ivec2(3),3,12));
    float hale=exp(-abs(gg(gi,ivec2(1,4),5))*4.)*m,bul=fb(q,ivec2(3),6,13),bu2=fb(gj,ivec2(2,13),5,14);
    vec3 z=mix(vec3(.775,.765,.74),vec3(.53,.54,.552),ss(-.45,.85,bul*.45+bu2*.75)*.60+.36*hale);
    float sr=ss(.0,.8,fb(p,ivec2(2),4,15)+.4*hale);z=mix(z,z*vec3(1.0,.925,.78),.55*sr);
    z=mix(z,vec3(.235,.245,.265),doy(a*.80+b*.50));z=mix(z,vec3(.33,.325,.33),c*.40);z=mix(z,vec3(.42,.34,.25),ince*.42);
    float kr1=gg(p,ivec2(230),16)*.6+gg(p,ivec2(400),17)*.5;z*=1.+.028*kr1;
    float cz=cizik(p,9,.007,.95,-1.,18)*.8+cizik(p,20,.018,.95,-1.,19)*.6+cizik(p,44,.035,.95,-1.,20)*.35;
    float iz=ss(-.1,.9,fb(p,ivec2(4),5,21));
    vec2 r1=sar(p-vec2(.29,.66)),r2=sar(p-vec2(.74,.22));float hr=exp(-abs(length(r1)-.0375)*700.)*ss(-.4,.4,gg(p,ivec2(9),22)+.2)+.6*exp(-abs(length(r2)-.039)*600.)*ss(.0,.5,gg(p,ivec2(8),23)+.1); // bardak izi
    Vr v=nok(p,ivec2(38),1.,24);float cuk=(1.-ss(.03,.05+.08*v.h.x,v.d1+.02*kr1))*step(.93,v.h.y);
    z*=1.-.05*cz;z=mix(z,vec3(.40,.33,.25),cuk*.5);z=mix(z,z*vec3(.93,.86,.75),doy(hr)*.45);
    o.c=z;o.r=.135+.075*iz+.17*doy(cz)+.13*doy(hr)+.3*cuk+.03*doy(a+c);o.h=.8-.25*cz-.5*cuk+.05*bul-.06*(a+c);
  }else if(k==31){ // doğal kaya
    vec2 e=vec2(fb(p,ivec2(3),4,1),fb(p,ivec2(3),4,2)),q=p+.05*e;float b=fb(q,ivec2(2),4,3),y1=yuz(q,ivec2(4,6),4,1.),y2=yuz(q+.02*e,ivec2(11,15),5,1.),y3=yuz(p+.012*e,ivec2(31,37),6,1.);
    float n=fb(p,ivec2(40),4,7);float ct=vor(q,ivec2(4,5),.95,8).k;float ca=(1.-ss(.0,.03+.02*n,ct))*ss(-.2,.4,fb(p,ivec2(5),2,9));
    float h=.34*(.5+.5*b)+.36*y1+.19*y2+.07*y3+.035*n;h-=.10*ca;
    float t=doy(.5+.5*b+.3*(y2-.5)+.25*n);o.c=mix(vec3(.175,.16,.14),vec3(.345,.315,.265),t);o.c=mix(o.c,vec3(.36,.27,.165),.45*ss(.1,.8,fb(p,ivec2(4),5,10)));
    float lk=ss(.32,.42,fb(p,ivec2(9),5,11)+.15*n)*ss(.4,.7,h+.1);o.c=mix(o.c,vec3(.40,.40,.31),lk*.55);o.c*=1.+.22*n+.16*(y3-.5);o.c*=(1.-.6*ca)*(.65+.6*h);
    o.r=.90+.05*n;o.h=doy(h);
  }else{ // kırık taş içi: taze, açık, taneli
    vec2 e=vec2(fb(p,ivec2(4),4,1),fb(p,ivec2(4),4,2)),q=p+.03*e;float y1=yuz(q,ivec2(3,4),3,-1.),y2=yuz(q+.03*e.yx,ivec2(9,8),4,-1.),y3=yuz(p+.014*e,ivec2(23,27),5,-1.),y4=yuz(p,ivec2(80,74),6,1.),n=fb(p,ivec2(120),3,7);
    float h=.46*y1+.27*y2+.13*y3+.045*y4+.03*n;Vr t=nok(p,ivec2(240),1.,8);float tn=t.h.x;
    o.c=mix(vec3(.33,.305,.265),vec3(.52,.49,.44),doy(.45+.5*(y3-.5)+.35*fb(p,ivec2(3),4,9)+.25*n));o.c*=.90+.18*tn;o.c=mix(o.c,vec3(.16,.15,.145),step(.93,t.h.y)*.7);o.c=mix(o.c,vec3(.70,.69,.66),step(.94,t.h.z)*.6);
    float ds=damar(q,ivec2(2,3),.02,10);o.c=mix(o.c,vec3(.50,.36,.21),ds*.4);o.r=.92-.25*step(.95,t.h.w);o.h=doy(h);
  }
  return o;}` },

{ ad: 'orgu', k: [11, 12, 13, 16], glsl: DUVAR + /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==11){ // kesme küfeki
    float n=fb(p,ivec2(60),4,1),m=fb(p,ivec2(14),4,2),l=fb(p,ivec2(3),5,3);vec2 e=vec2(gg(p,ivec2(22),4),gg(p,ivec2(22),5));
    Tg t=orgu(p+.0007*e,ivec2(4,6),vec2(2.4),.5,.55,6);float d=kutu(t.l,t.b-.0035,.012)+.0035*m+.0022*n;float yr=ss(.55,.9,fb(p,ivec2(7),4,7)+.3*(t.h.w-.5));
    d+=.010*yr*ss(.05,.0,-d);float tas=ss(.002,-.003,d),pah=ss(0.,-.018,d);
    Vr v=nok(p,ivec2(150),1.,8);float yog=fb(p,ivec2(8),3,18);float fos=(1.-ss(.06,.12+.34*v.h.x*v.h.x,v.d1+.16*gg(p,ivec2(260),17)))*step(.66-.35*yog,v.h.y);Vr v2=nok(p,ivec2(44),1.,9);float oy=(1.-ss(.02,.08+.26*v2.h.x,v2.d1+.22*n+.14*m))*step(.86-.3*yog,v2.h.y);
    float ac=t.h.z>.5?1.:-1.;vec2 tp=vec2(p.x*1.+ac*p.y,p.y);float tr=gg(tp,ivec2(95,6),10)*ss(-.1,.4,fb(p,ivec2(5),2,11)); // tarak izi
    vec3 a=mix(vec3(.50,.435,.33),vec3(.62,.565,.455),t.h.x);a=mix(a,vec3(.47,.44,.385),step(.7,t.h.y));a*=1.+.10*m+.10*n+.10*l;
    a=mix(a,vec3(.52,.37,.20),.30*ss(.1,.8,fb(p,ivec2(6),4,12)));
    float kr=ss(.15,.95,fb(p,ivec2(30,2),4,13)*.6+.6*l);a=mix(a,vec3(.14,.125,.11),kr*.62);a=mix(a,vec3(.22,.185,.14),max(fos*.45,oy*.6));
    a*=1.-.28*ss(-.02,.0,d);vec3 dz=vec3(.40,.365,.30)*(1.+.25*n);dz=mix(dz,vec3(.10,.09,.075),ss(-.2,.6,l)*.6);o.c=mix(dz,a,tas);o.r=.80+.06*n+.06*kr;
    o.h=mix(.22+.06*n,.62+.16*pah+.08*(t.h.w-.5)+.09*m+.06*n+.06*tr-.13*fos-.24*oy-.14*yr*ss(.1,.0,-d),tas);
  }else if(k==12){ // moloz, Galata
    float n=fb(p,ivec2(60),4,1),m=fb(p,ivec2(16),4,2),l=fb(p,ivec2(3),5,3);vec2 e=vec2(fb(p,ivec2(9),3,4),fb(p,ivec2(9),3,5));vec2 q=p+.0050*e;q.y+=.010*gg(p,ivec2(3,12),21);
    Tg t=orgu(q,ivec2(9,12),vec2(3.),0.,.72,6);vec4 h=t.h;vec2 L=t.l,B=t.b; // bazı taşlar ikiye bölünür
    if(h.w>.60){float c=(h.x-.5)*.5*B.y;if(L.y>c){B.y=.5*(B.y-c);L.y-=c+B.y;h=fract(h*7.31+.17);}else{B.y=.5*(B.y+c);L.y-=c-B.y;h=fract(h*5.17+.43);}}
    float r=min(min(B.x,B.y)*.55,.05);float d=kutu(L,B-.007-.006*h.y,r)+.013*m+.012*e.x+.0045*n;float tas=ss(.003,-.004,d),pah=.72*ss(.0,-.016,d)+.28*ss(0.,-.09,d);
    float yz=sirt(p,ivec2(17,21),3,8);vec3 a=h.x<.55?mix(vec3(.345,.305,.235),vec3(.455,.405,.315),h.y):h.x<.86?mix(vec3(.265,.248,.218),vec3(.375,.352,.308),h.y):mix(vec3(.375,.300,.205),vec3(.285,.215,.155),h.y);
    bool tu=h.z>.95&&B.y<.075;if(tu)a=vec3(.265,.155,.108);a*=1.+.16*m+.14*n+.10*(yz-.5)+.12*l;
    float kr=ss(.2,1.,fb(p,ivec2(26,2),4,13)*.6+.6*l);a=mix(a,vec3(.13,.12,.105),kr*.55);float lk=ss(.42,.5,fb(p,ivec2(12),5,14)+.12*n);a=mix(a,vec3(.42,.41,.33),lk*.45);a*=1.-.22*ss(-.02,.0,d);
    float ho=fb(p,ivec2(34),4,15);vec3 dz=vec3(.455,.405,.32)*(1.+.13*ho+.16*n+.12*l);dz=mix(dz,vec3(.17,.15,.12),.55*ss(-.1,.8,-l+.4*ho));dz*=.62+.38*ss(.0,.012,d);o.c=mix(dz,a,tas);o.r=.88+.05*n;
    o.h=mix(.26+.10*ho+.05*n-.08*ss(.012,.0,d),.40+.24*pah+.15*(h.y-.5)+.12*m+.06*n+.20*(yz-.5),tas);
  }else if(k==13){ // Arnavut kaldırımı
    float n=fb(p,ivec2(70),4,1),m=fb(p,ivec2(26),3,2),l=fb(p,ivec2(2),5,3);vec2 e=vec2(gg(p,ivec2(5),4),gg(p,ivec2(5),5));vec2 q=p+.0065*e+.0016*vec2(gg(p,ivec2(40),6),gg(p,ivec2(40),7));
    Tg t=orgu(q,ivec2(17,20),vec2(2.),0.,.46,8);vec4 h=t.h;float d=kutu(t.l,t.b-.0035-.0035*h.yx,.013+.012*h.z)+.0052*m+.0018*n;
    float tas=ss(.0015,-.0025,d),kub=.68*(1.-pow(1.-doy(-d/.022),2.4))+.32*ss(0.,.058,-d);
    vec3 a=h.x<.5?mix(vec3(.20,.198,.20),vec3(.31,.302,.292),h.y):h.x<.78?mix(vec3(.135,.137,.145),vec3(.19,.19,.195),h.y):h.x<.92?mix(vec3(.30,.245,.21),vec3(.35,.30,.265),h.y):vec3(.095,.095,.10);
    Vr g=nok(p,ivec2(560),1.,9),g2=nok(p,ivec2(380),1.,10);a*=.80+.40*g.h.x;a=mix(a,vec3(.46,.445,.42),step(.86,g2.h.x)*.35);a=mix(a,vec3(.05),step(.86,g.h.y)*.45);a*=1.+.12*m+.10*l;
    float cz=ss(.6,.95,kub)*ss(-.35,.5,l+.6*(h.w-.5));a=mix(a*.92,a*1.10+.012,cz); // parlamış tepe
    vec3 dz=mix(vec3(.165,.128,.088),vec3(.245,.20,.145),doy(.5+.7*n));Vr c=nok(p,ivec2(210),1.,11);dz=mix(dz,vec3(.24,.215,.18)*(.5+.7*c.h.x),step(.80,c.h.y)*ss(.42,.3,c.d1));
    float ys=ss(.05,.5,fb(p,ivec2(7),4,12));dz=mix(dz,vec3(.060,.075,.022)*(1.+.5*n),ys*.8);a=mix(a,mix(vec3(.10,.085,.06),vec3(.06,.07,.025),ys),ss(.30,.0,kub)*.75);
    o.c=mix(dz*(.75+.25*ss(0.,.004,d)),a,tas);o.r=mix(.95,.70-.27*cz+.08*n,tas);o.h=mix(.20+.05*n+.035*step(.80,c.h.y)*ss(.42,.2,c.d1)+.05*ys,.22+.58*kub+.15*(h.w-.5)+(h.x-.5)*t.l.x*1.8+(h.y-.5)*t.l.y*1.8+.10*m*kub+.035*n,tas);
  }else{ // tuğla
    float n=fb(p,ivec2(80),4,1),m=fb(p,ivec2(20),4,2),l=fb(p,ivec2(3),5,3);vec2 e=vec2(gg(p,ivec2(26),4),gg(p,ivec2(26),5));Tg t=orgu(p+.0009*e,ivec2(6,20),vec2(1.2),.5,.09,6);vec4 h=t.h;
    vec2 L=t.l;L.y+=(h.w-.5)*.02*L.x;float kp=ss(.35,.7,fb(p,ivec2(16),3,7)+.35*(h.z-.4));float d=kutu(L,t.b-.0052,.004)+.0016*m+.0010*n+.006*kp;float tas=ss(.0012,-.0012,d),pah=ss(0.,-.006,d);
    vec3 a=mix(vec3(.235,.085,.052),vec3(.375,.155,.088),h.x);a=mix(a,vec3(.42,.225,.125),step(.82,h.y)*.7);a=mix(a,vec3(.105,.052,.045),step(.88,h.z)*.75);
    Vr v=nok(p,ivec2(230),1.,8);float ku=(1.-ss(.0,.10+.30*v.h.x,v.d1+.12*n))*step(.90-.18*m,v.h.y);a*=1.+.20*m+.20*n+.10*l;a=mix(a,vec3(.07,.03,.022),ku*.5);a=mix(a,vec3(.50,.36,.27),step(.972,v.h.x)*.35);
    float tz=ss(.15,.9,fb(p,ivec2(5),5,9));a=mix(a,vec3(.52,.46,.40),tz*.34);float is=ss(.2,1.,fb(p,ivec2(22,2),4,10)*.6-.6*l);a*=1.-.5*is;
    vec3 dz=vec3(.43,.40,.345)*(1.+.22*n+.10*m)*(1.-.45*is);dz*=.70+.30*ss(0.,.004,d);o.c=mix(dz,a,tas);o.r=.86+.05*n;
    o.h=mix(.26+.12*n+.08*m,.70+.12*pah+.12*(h.w-.5)+.07*m+.06*n-.16*ku,tas);
  }
  return o;}` },

{ ad: 'yer', k: [14, 15, 24], glsl: /* glsl */`
float cakil(Vr v,float yog,float r0,float r1){if(v.h.y>yog)return 0.;float r=mix(r0,r1,v.h.x*v.h.x),a=v.h.z*PI;vec2 e=vec2(cos(a),sin(a)),q=vec2(dot(v.r,e),dot(v.r,vec2(-e.y,e.x))*(1.+.7*v.h.w));float d=length(q)/r+.10*sin(q.x*19.+v.h.y*40.)*v.h.x;return d<1.?sqrt(1.-d*d):0.;}
Y yap(int k,vec2 p){Y o;o.ao=1.;
  float l=fb(p,ivec2(3),5,3),n=fb(p,ivec2(90),4,1);
  if(k==14){ // asfalt: agrega + bitüm, çatlak, yağ lekesi
    Vr a=vor(p+.0012*vec2(gg(p,ivec2(90),4),gg(p,ivec2(90),5)),ivec2(170),.95,6),b=vor(p,ivec2(300),.95,7);
    float ya=ss(.03,.24,a.k),yb=ss(.03,.25,b.k),asn=ss(-.5,.7,l+.25*fb(p,ivec2(12),3,8));
    float ac=step(1.-(.30+.42*asn),a.h.x)*ya,bc=step(.55,b.h.x)*yb;vec3 ta=a.h.y<.55?vec3(.115,.113,.11)*(.65+.8*a.h.z):a.h.y<.85?vec3(.19,.175,.155)*(.7+.6*a.h.z):vec3(.075,.078,.085);
    o.c=vec3(.042,.041,.040)*(1.+.3*n);o.c=mix(o.c,vec3(.085,.082,.077)*(.7+.7*b.h.z),bc*.75);o.c=mix(o.c,ta*.88,ac*(.42+.40*asn));o.c=mix(o.c,vec3(.135,.12,.10),.16*asn+.10*ss(0.,.7,fb(p,ivec2(7),4,9)));
    vec2 q=p+.035*vec2(fb(p,ivec2(6),4,10),fb(p,ivec2(6),4,11));Vr c=vor(q,ivec2(3),.95,12);float cm=ss(-.1,.35,fb(p,ivec2(2),2,13));float ct=(1.-ss(.0025,.0075+.004*n,c.k))*cm;c=vor(q,ivec2(11),.95,14);ct=max(ct,(1.-ss(.004,.022,c.k))*ss(.35,.6,fb(p,ivec2(3),3,15)));
    float yag=ss(.45,.75,fb(p,ivec2(4),4,16));o.c*=1.-.45*yag;o.c=mix(o.c,vec3(.018),ct*.85);o.r=.88-.10*ac*asn-.22*yag+.04*n;
    o.h=.36+.24*ac*(.6+.4*a.h.w)+.12*bc*(1.-ac)+.05*n+.05*l-.40*ct;
  }else if(k==15){ // beton: kalıp izi, hava boşluğu, kılcal çatlak
    float m=fb(p,ivec2(12),5,4),bn=floor(p.y*10.);float td=hf(ivec2(int(bn),1),5);float dk=abs(fract(p.y*10.+.5)-.5)/10.;float iz=1.-ss(.0006,.0022,dk+.0004*n);
    float lf=gg(p+vec2(td,0.),ivec2(5,220),6)*.5+gg(p+vec2(td,0.),ivec2(3,90),7)*.5;Vr v=nok(p,ivec2(46),1.,8);float yog=fb(p,ivec2(5),3,18);float hb=(1.-ss(.02,.035+.13*v.h.x*v.h.x,v.d1+.05*n))*step(.82-.45*yog,v.h.y);Vr v2=nok(p,ivec2(130),1.,9);hb=max(hb,(1.-ss(.05,.09+.18*v2.h.x*v2.h.x,v2.d1+.08*n))*step(.945-.35*yog,v2.h.y));
    float ak=fb(p,ivec2(34,2),4,10);o.c=vec3(.365,.352,.328)*(1.+.13*l+.10*m+.07*n+.04*lf+.10*(td-.5));o.c=mix(o.c,vec3(.52,.51,.485),.32*ss(.2,.9,-ak+.5*m));o.c=mix(o.c,vec3(.17,.155,.135),.42*ss(.05,.9,ak*.8+.5*l));
    vec2 q=p+.03*vec2(fb(p,ivec2(7),4,11),fb(p,ivec2(7),4,12));Vr c=vor(q,ivec2(3),.95,13);float ct=(1.-ss(.0012,.0045,c.k))*ss(.0,.4,fb(p,ivec2(3),2,14));
    o.c*=1.-.6*hb;o.c*=1.-.65*ct;o.c*=1.-.14*iz;o.r=.82+.05*n+.05*m;o.h=.66+.05*m+.05*n+.05*lf+.09*(td-.5)+.12*iz-.45*hb-.35*ct;
  }else{ // sıkışmış toprak
    float m=fb(p,ivec2(10),5,4);Vr a=nok(p,ivec2(30),1.,5),b=nok(p,ivec2(80),1.,6),c=nok(p,ivec2(190),1.,7);float ha=cakil(a,.22,.12,.40),hb=cakil(b,.35,.14,.46),hc=cakil(c,.45,.18,.5);
    float tp=fb(p,ivec2(36),4,8);o.c=mix(vec3(.150,.098,.060),vec3(.285,.205,.135),doy(.5+.45*m+.35*l+.25*n));o.c*=1.+.22*tp;
    vec3 ka=mix(vec3(.185,.16,.13),vec3(.33,.295,.245),a.h.w)*(1.+.25*tp),kb=mix(vec3(.16,.13,.10),vec3(.34,.29,.225),b.h.w),kc=mix(vec3(.13,.095,.065),vec3(.34,.28,.21),c.h.w);
    o.c=mix(o.c,kc,step(.05,hc)*.8);o.c=mix(o.c,kb,step(.05,hb)*.9);o.c=mix(o.c,ka*(1.+.2*n),step(.03,ha)*.95);
    Vr s=vor(p+.012*vec2(fb(p,ivec2(12),3,9),fb(p,ivec2(12),3,10)),ivec2(16),.95,11);float ct=(1.-ss(.008,.045,s.k))*ss(.05,.5,fb(p,ivec2(3),3,12))*(1.-step(.03,ha));o.c*=1.-.45*ct;
    float cp=gozenek(vec2(p.x+p.y,p.y-p.x*0.),ivec2(50,120),.10,13);o.c=mix(o.c,vec3(.38,.29,.16),cp*.6);
    o.r=.95-.15*step(.03,ha);o.h=doy(.30+.14*m+.09*tp+.05*n+max(max(ha*.42*(.5+.5*a.h.x),hb*.20),hc*.10)-.20*ct+.04*cp);
  }
  return o;}` },

{ ad: 'cimen', k: [25], glsl: /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;float n=fb(p,ivec2(80),3,1),l=fb(p,ivec2(3),4,2);
  o.c=mix(vec3(.070,.048,.028),vec3(.13,.09,.055),doy(.5+.8*n));o.h=.04+.05*n;o.r=.95;float en=0.;
  for(int L=0;L<8;L++){int f=15+L*2;vec2 q=p*float(f);ivec2 c=ivec2(floor(q));vec2 w=fract(q);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)for(int j=0;j<3;j++){ivec2 g=ivec2(x,y);vec4 h=h4(md(c+g,ivec2(f)),L*3+j+20),e=fract(h*17.31+h.wxyz*3.7);float a=h.z*6.2832;vec2 t=vec2(cos(a),sin(a)),r=w-vec2(g)-h.xy;
      float u=dot(r,t),v=dot(r,vec2(-t.y,t.x)),B=.55+.5*h.w;u/=B;if(u<0.||u>1.)continue;v-=(e.x-.5)*.7*u*u;float W=(.036+.030*e.y)*(1.-pow(u,3.))*ss(-.35,.3,u);float s=abs(v)/W;if(s>1.)continue;
      float H=.10+.075*float(L)+.26*u*(1.-.42*u)+.08*e.z-.030*s*s;if(H>o.h){o.h=H;
        float ku=ss(.72,.95,e.w+.12*l);vec3 ye=mix(vec3(.080,.140,.028),vec3(.225,.290,.085),doy(.15+.75*e.z+.35*l));ye=mix(ye,vec3(.29,.225,.095),ku);ye*=(.60+.55*u)*(.86+.28*(1.-s))*(.30+.85*H);ye=mix(ye,vec3(.26,.20,.09),ss(.82,1.,u)*.6);o.c=ye;o.r=.62+.2*ku;}}}
  o.h=doy(o.h);return o;}` },

{ ad: 'siva', k: [17, 18], glsl: DUVAR + /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;float l=fb(p,ivec2(2),5,1),m=fb(p,ivec2(9),5,2),n=fb(p,ivec2(110),4,3),ml=fb(p,ivec2(16,22),3,4);
  // sıva yüzeyi: mala izi, akıntı, çatlak
  vec2 q=p+.045*vec2(fb(p,ivec2(4),5,5),fb(p,ivec2(4),5,6));Vr c=vor(q,ivec2(3,2),.95,7);float cm=ss(-.15,.3,fb(p,ivec2(3),3,8));float ct=(1.-ss(.0008,.0032+.0012*n,c.k))*cm;
  Vr c2=vor(q*1.+.01*vec2(m,ml),ivec2(17),.95,9);float km=ss(.25,.55,fb(p,ivec2(3),4,10));ct=max(ct,(1.-ss(.004,.016,c2.k))*km*.7);
  float ak=fb(p,ivec2(42,2),5,11)*.75+.35*fb(p,ivec2(15,1),3,12),ka=ss(.05,.85,ak+.35*l),yg=ss(.2,.8,fb(p,ivec2(5),5,13)); // yağmur izi, rutubet
  vec3 a=vec3(.665,.645,.605)*(1.+.055*l+.045*m+.045*n);a=mix(a,a*vec3(.60,.565,.52),ka*.62);a=mix(a,a*vec3(.80,.765,.70),yg*.55);a=mix(a,vec3(.76,.75,.725),.5*ss(.45,.9,-ak+.4*m));
  float dam=ss(.955,.99,dg(p+vec2(.002*m,0.),ivec2(120,3),14));a=mix(a,a*vec3(.62,.57,.52),dam*.5);
  float yama=ss(.50,.515,fb(p,ivec2(2,3),3,15)+.02*n);a=mix(a,a*vec3(1.05,1.04,1.02)+.01,yama*.8);
  a*=1.-.70*ct;float hs=.80+.045*m+.045*ml+.045*n+.02*yama-.22*ct;float rs=.86+.05*n;
  if(k==17){o.c=a;o.h=hs-.15;o.r=rs;}
  else{ // dökülmüş: boya, kaba sıva, tuğla
    float M=fb(p,ivec2(2),4,20)*.95+.13*fb(p,ivec2(15),3,21)+.045*fb(p,ivec2(60),2,29)+.02*n+.05*ct;
    float ust=1.-ss(.085,.092,M),alt=1.-ss(.155,.163,M);float kal=ss(.0,.085,M)*ust; // kenarda kabaran boya
    float nn=fb(p,ivec2(170),3,22);vec2 e=vec2(gg(p,ivec2(80),23),gg(p,ivec2(80),24));Tg t=orgu(p+.0004*e,ivec2(20,60),vec2(4.),.5,.10,25);vec4 h=t.h;float d=kutu(t.l,t.b-.0055,.006)+.0020*nn+.004*ss(.3,.8,fb(p,ivec2(50),3,26));float tu=ss(.002,-.002,d);
    vec3 b=mix(vec3(.225,.085,.052),vec3(.385,.165,.095),h.x);b=mix(b,vec3(.12,.06,.05),step(.88,h.z)*.7);b*=1.+.25*nn+.15*m;b=mix(b,vec3(.44,.38,.31),.62*ss(.0,.7,fb(p,ivec2(16),5,27)+.25*l));vec3 dz=vec3(.40,.36,.295)*(1.+.25*nn);dz*=.72+.28*ss(0.,.004,d);b=mix(dz,b,tu);
    vec3 ks=vec3(.375,.320,.245)*(1.+.22*nn+.16*m+.12*n);Vr v=nok(p,ivec2(200),1.,28);ks=mix(ks,vec3(.24,.21,.17),step(.8,v.h.x)*ss(.45,.3,v.d1)*.7);
    float hb=.14+.16*tu+.05*(h.w-.5)+.04*nn,hk=.50+.05*m+.06*nn;
    float go=ss(.163,.21,M);b*=.62+.38*go; // sıva kenarının dibi koyu
    o.c=mix(b,ks*(.78+.22*ss(.092,.12,M)),alt);o.h=mix(hb,hk,alt);o.c=mix(o.c,mix(a,vec3(.50,.47,.43),kal*kal*.35),ust);o.h=mix(o.h,hs+.05*kal*kal,ust);o.r=mix(.92,rs,ust);
  }
  return o;}` },

{ ad: 'kiremit', k: [19], glsl: /* glsl */`
// Alaturka: altta oluk, üstte kapak; sıralar -V yönüne bindirir. 10 kapak/2 m, 6 sıra.
Y yap(int k,vec2 p){Y o;o.ao=1.;float n=fb(p,ivec2(90),4,1),m=fb(p,ivec2(18),4,2),l=fb(p,ivec2(3),5,3);
  const float P=.2,S=.3333;float bh=-1.;vec3 bc=vec3(0);float br=.8,bao=1.;
  for(int t=0;t<2;t++){ // 0 oluk, 1 kapak
    float x=p.x*10.+(t==0?.5:0.),ix=floor(x);int cx=md1(int(ix),10);float yk=t==0?.45:0.;
    for(int g=0;g<2;g++){ // bu sıra ve üstteki sıranın alt ucu
      float y0=p.y*6.+yk;vec4 hh=h4(ivec2(cx,md1(int(floor(y0))+g,6)),7+t);
      float ucu=(hh.x-.5)*.10,y=y0-float(g)-floor(y0)-ucu; // y: kiremidin alt ucundan yukarı (0..1 görünür, >1 örtülü)
      if(y<0.||y>1.35)continue;vec4 h=hh;float fx=(fract(x)-.5)+(h.y-.5)*.05+(h.z-.5)*.05*(y-.5);float xm=fx*P;float yar=t==1?mix(.074,.060,y):mix(.066,.080,y); // konik
      float u=xm/yar;if(abs(u)>1.)continue;float kv=sqrt(1.-u*u);float H;
      if(t==1)H=.020+.062*kv+.018*(1.-y);else H=.052-.044*kv+.018*(1.-y)*.8;
      float uc=ss(.0,.022,y+.02*m*.3);H-=.012*(1.-uc);float kir=step(.90,h.w)*ss(.02,-.01,y-.12-.16*fract(h.w*37.)*(1.-abs(u))+.05*m);H-=.02*kir;
      if(H>bh){bh=H;vec3 c=mix(vec3(.345,.128,.066),vec3(.47,.215,.112),h.x);c=mix(c,vec3(.245,.105,.070),step(.75,h.y)*.7);c=mix(c,vec3(.52,.32,.19),step(.86,h.z)*.55);
        c*=1.+.18*m+.16*n+.05*sin(y*60.+h.w*9.)*.5;float kr=ss(-.1,.9,l+.45*m+(t==0?.35:0.));c=mix(c,vec3(.085,.068,.055),kr*(t==0?.72:.40));
        float yos=ss(.28,.42,fb(p,ivec2(11),5,9)+(t==0?.12:-.04)+.1*n);c=mix(c,vec3(.115,.115,.040)*(1.+.4*n),yos*.65);float lk=ss(.44,.60,fb(p,ivec2(38),4,10)+.12*n+.15*l)*float(t);c=mix(c,vec3(.40,.375,.30),lk*.45);
        c*=1.-.28*(1.-uc);c=mix(c,vec3(.42,.20,.12),kir*.5);bc=c;br=.82+.06*n+.05*yos;}
      }}
  if(bh<0.){bh=.012;bc=vec3(.05,.04,.03);}
  o.c=bc;o.r=br;o.h=doy((bh+.0016*n+.0012*m)/.11);return o;}` },

{ ad: 'kumas', k: [20, 21, 22], glsl: /* glsl */`
// bezayağı dokuma: dönen x: hangi iplik üstte (1 çözgü/V, 0 atkı/U), y yükseklik, zw iplik no
vec4 doku1(vec2 p,int N,float ez,out float kes){vec2 q=p*float(N)+ez*vec2(gg(p,ivec2(18,40),1),gg(p,ivec2(40,18),2));vec2 i=floor(q),f=q-i-.5;float s=mod(i.x+i.y,2.)*2.-1.;
  float hv=.30+.70*sqrt(max(0.,1.-f.x*f.x*4.4))*(.5+.5*s*cos(f.y*PI)),hu=.30+.70*sqrt(max(0.,1.-f.y*f.y*4.4))*(.5-.5*s*cos(f.x*PI));
  if(abs(f.x)>.476)hv=0.;if(abs(f.y)>.476)hu=0.;kes=max(hv,hu)<=.02?1.:0.;return hv>hu?vec4(1.,hv,i):vec4(0.,hu,i);}
Y yap(int k,vec2 p){Y o;o.ao=1.;float l=fb(p,ivec2(3),4,3);
  if(k==20||k==21){int N=k==20?200:128;float ks;vec4 d=doku1(p,N,k==20?.18:.30,ks);int ip=md1(int(d.x>.5?d.z:d.w),N);float ir=hf(ivec2(ip,int(d.x)),4);
    float bk=d.x>.5?gg(p,ivec2(N,N*2),5)*.0+gg(vec2(p.x+p.y,p.y),ivec2(N*2,16),5):gg(vec2(p.x,p.y+p.x),ivec2(16,N*2),6); // iplik bükümü
    float slb=d.x>.5?dg(p,ivec2(N,5),7):dg(p,ivec2(5,N),8);float par=.88+.14*ir+.10*bk+.12*(slb-.5);
    if(k==20){float a=d.x>.5?float(ip):float(ip);bool ko=(ip/20)%2==1;vec3 bz=vec3(.735,.72,.685),kr=vec3(.225,.222,.215);o.c=(ko?kr:bz)*par;}
    else o.c=vec3(.70,.69,.66)*par;
    o.c*=.55+.50*d.y;o.c*=1.+.03*l;o.r=.84+.05*ir;o.h=.15+.75*d.y+.05*bk+.06*(slb-.5);if(ks>.5){o.c*=.25;}
  }else{ // hasır: 2 üst 2 alt örgü, her şerit birkaç saz
    const int N=20;vec2 q=p*float(N)+.10*vec2(gg(p,ivec2(5,20),1),gg(p,ivec2(20,5),2));vec2 i=floor(q),f=q-i-.5;float s=mod(i.x+i.y,2.)*2.-1.;
    float hv=.34+.5*(.5+.5*s*cos(f.y*PI))+.2*sqrt(max(0.,1.-f.x*f.x*4.3)),hu=.34+.5*(.5-.5*s*cos(f.x*PI))+.2*sqrt(max(0.,1.-f.y*f.y*4.3));
    float ex=.475+.02*gg(p,ivec2(20,60),3);if(abs(f.x)>ex)hv=0.;if(abs(f.y)>ex)hu=0.;bool v=hv>hu;float H=max(hv,hu);vec2 w=v?vec2(q.y,f.x):vec2(q.x,f.y);int id=v?md1(int(i.x),N):md1(int(i.y),N)+50;
    vec4 h=h4(ivec2(id,3),4);float bu=w.y*4.+.35*sin(w.x*1.5708*2.+h.x*6.28)*.6;float si=floor(bu),sf=fract(bu)-.5;float saz=sqrt(max(0.,1.-sf*sf*3.8));vec4 g=h4(ivec2(id,int(si)+9),5);
    float lf=v?gg(p,ivec2(620,14),6):gg(p,ivec2(14,620),6);float t=doy(.35+.45*(g.x-.5)+.35*(h.y-.5)+.25*l+.18*lf+.25*(1.-saz));o.c=mix(vec3(.60,.44,.215),vec3(.27,.155,.060),t);o.c=mix(o.c,vec3(.36,.34,.14),step(.86,g.y)*.35);
    float yp=v?-s*cos(f.y*PI):s*cos(f.x*PI);o.c*=.50+.55*H;if(H<=.01)o.c=vec3(.03,.02,.01);o.r=.60+.16*t-.08*saz;o.h=doy(H*(.72+.24*saz)+.02*lf);
  }
  return o;}` },

{ ad: 'kabuk', k: [23], glsl: /* glsl */`
// Çınar: kat kat dökülen pullar. Taze krem zemin üstünde sarı-yeşil, zeytin, gri-kahve ada katları; kenar ince, kabartı az.
float ada(vec2 p,ivec2 f,int s){vec2 q=p+.020*vec2(gg(p,ivec2(9,7),s+1),gg(p,ivec2(9,7),s+2));return gg(q,f,s)*.62+gg(q,f*2+1,s+3)*.40+gg(p,ivec2(23,17),s+4)*.17+gg(p,ivec2(61,47),s+5)*.040;}
Y yap(int k,vec2 p){Y o;o.ao=1.;float n=fb(p,ivec2(80),4,1),m=fb(p,ivec2(15),4,2),l=fb(p,ivec2(2),3,3);
  o.c=mix(vec3(.63,.58,.455),vec3(.525,.49,.35),doy(.5+.7*m+.4*l));o.h=.12+.05*l;o.r=.70;
  vec3 R[5];R[0]=vec3(.435,.405,.275);R[1]=vec3(.335,.312,.215);R[2]=vec3(.250,.236,.176);R[3]=vec3(.205,.180,.142);R[4]=vec3(.290,.264,.222);
  float es[5];es[0]=-.06;es[1]=.03;es[2]=-.01;es[3]=.11;es[4]=.33;
  for(int i=0;i<5;i++){float a=ada(p,ivec2(4+i+(i&1)*2,3+i),20+i*11)-es[i]+.10*l;float w=ss(-.006,.010,a),kv=ss(.13,.0,a);
    vec3 c=R[i]*(1.+.24*m+.20*n+.16*fb(p,ivec2(5+i,4),2,80+i));float bn=ss(.30,.52,fb(p,ivec2(20+5*i),3,60+i)+.12*n);c=mix(c,c*vec3(.66,.63,.60),bn*.55);
    c*=1.+.10*kv*w; // kalkık kenar açık
    o.c*=1.-.30*ss(-.055,.0,a)*(1.-w); // pulun attığı ince gölge
    o.c=mix(o.c,c,w);o.h=mix(o.h,o.h*.55+.12+.07*float(i)+.018*kv+.06*m,w);o.r=mix(o.r,.78+.03*float(i),w);}
  Vr g=nok(p,ivec2(50,64),1.,90);float mr=(1.-ss(.2,1.,length(g.r*vec2(1.5,5.)+.12*n)/(.3+.7*g.h.x)))*step(.80,g.h.y);o.c*=1.-.35*mr;o.h+=.05*mr;
  float yt=ss(.90,.985,1.-abs(gg(p+.012*vec2(m,l),ivec2(2,38),91)))*ss(.1,.6,fb(p,ivec2(3,5),3,92));o.c*=1.-.32*yt;o.h-=.07*yt;o.h=doy(o.h+.03*n);return o;}` },

{ ad: 'simit', k: [29], glsl: /* glsl */`
Y yap(int k,vec2 p){Y o;o.ao=1.;float n=fb(p,ivec2(60),4,1),m=fb(p,ivec2(12),4,2),l=fb(p,ivec2(3),4,3);
  float pis=doy(.52+.42*l+.28*m);vec3 c=mix(vec3(.53,.255,.070),vec3(.275,.088,.020),ss(.1,.75,pis));c=mix(c,vec3(.125,.038,.012),ss(.75,1.05,pis));
  Vr kb=nok(p,ivec2(44),1.,4);float kab=(1.-ss(.0,.38,kb.d1))*step(.62,kb.h.x);Vr ka=vor(p+.012*vec2(m,l),ivec2(17),.95,5);float ct=(1.-ss(.0,.035,ka.k))*ss(.1,.6,fb(p,ivec2(5),2,6))*.55;
  c*=1.+.16*n+.12*m;c=mix(c,c*1.35,kab*.35);c=mix(c,vec3(.50,.29,.12),ct*.45);float h=.22+.05*m+.03*n+.07*kab-.05*ct+.05*l;o.r=.36+.12*n+.10*m;float gol=1.;
  for(int L=0;L<4;L++){int f=20+(L*5)%7;vec2 q=p*float(f);ivec2 g0=ivec2(floor(q));vec2 w=fract(q);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 g=ivec2(x,y);vec4 r=h4(md(g0+g,ivec2(f)),30+L*7),e=fract(r*13.7+r.yzwx*5.1);if(e.x>.93-.06*float(L)+.40*l+.2*m)continue;
      vec2 d=(w-vec2(g)-r.xy)/float(f)*.12;float a=r.z*6.2832;d=vec2(d.x*cos(a)+d.y*sin(a),-d.x*sin(a)+d.y*cos(a)); // metre
      float B=.00160+.00034*r.w,E=B*(.58+.10*e.y);float t=d.x/B;float en=E*sqrt(max(0.,1.-t*t))*(1.-.42*t);float s=abs(d.y)/max(en,1e-6);float dis=length(d/vec2(B,E));
      gol=min(gol,.50+.50*ss(.95,1.6,dis));
      if(abs(t)<1.&&s<1.){float H=.245+.05*l+.46*pow(max(0.,1.-s*s)*(1.-t*t*.8),.45)+.10*(e.z-.5)+.04*float(L)+.09*t*(e.w-.5);if(H>h){h=H;
        float kv=doy(.05+.70*e.z*e.z+.5*(pis-.5));c=mix(vec3(.86,.66,.40),vec3(.64,.38,.15),kv);c=mix(c,vec3(.28,.125,.04),ss(.86,1.,e.y)*.7);c*=.92+.10*n;c*=mix(1.,.72,ss(.55,1.,s));c*=1.-.25*ss(.6,1.,t);o.r=.46;gol=1.;}}}}
  o.c=min(c*mix(gol,1.,.25)*vec3(1.86,1.36,.98),vec3(.94));o.h=doy(h);return o;}` },

{ ad: 'gazete', k: [30], glsl: /* glsl */`
// Tek sayfa: başlık, sütunlar, gri fotoğraf. Harfler okunmaz çizgicik.
float harf(vec2 q,float sik,int s){ // q: satır birimi (x harf eni, y 0..1)
  float i=floor(q.x);vec2 f=vec2(fract(q.x),q.y);vec4 h=h4(ivec2(int(i),s),3),g=h4(ivec2(int(i),s),8);if(h.x<.16)return 0.;float o=0.,w=.13;
  float ust=g.x>.72?.98:.70,alt=g.y>.86?.02:.24;
  if(h.y>.25)o=max(o,step(abs(f.x-.22),w)*step(alt,f.y)*step(f.y,ust));if(h.z>.35)o=max(o,step(abs(f.x-.70),w)*step(.24,f.y)*step(f.y,.70));
  if(g.z>.4)o=max(o,step(abs(f.y-.66),.075)*step(.12,f.x)*step(f.x,.8));if(g.w>.45)o=max(o,step(abs(f.y-.28),.075)*step(.12,f.x)*step(f.x,.8));if(h.w>.6)o=max(o,step(abs(f.y-.47),.06)*step(.12,f.x)*step(f.x,.8));return o;}
Y yap(int k,vec2 p){Y o;o.ao=1.;float l=fb(p,ivec2(3),4,1),n=gg(p,ivec2(260),2)*.5+gg(p,ivec2(420,200),3)*.5;
  vec2 m=p*.4;float mu=0.,gri=0.; // metre; sayfa 0.4 m, 6 sütun
  float sut=6.;float X=(m.x-.012)/(.4-.024)*sut;int cx=int(floor(X));float xc=fract(X)*(.4-.024)/sut;float cw=(.4-.024)/sut-.004;bool ic=X>0.&&X<sut&&m.y>.012&&m.y<.388;
  float y=.388-m.y; // üstten aşağı
  if(ic){
    if(y<.032){float q=m.x-.05;if(q>0.&&q<.30&&y>.004&&y<.028)mu=harf(vec2(q/.0165,1.-(y-.004)/.024),1.,901);}
    else if(y<.0345)mu=step(.0328,y)*step(y,.0337);
    else{ // blok ızgarası: (sütun başı, üst, en, boy, tür)
      bool ev=false;vec4 B[7];B[0]=vec4(0.,.040,4.,.036);B[1]=vec4(0.,.080,3.,.092);B[2]=vec4(4.,.040,2.,.058);B[3]=vec4(2.,.205,4.,.024);B[4]=vec4(3.,.262,2.,.070);B[5]=vec4(0.,.292,2.,.018);B[6]=vec4(5.,.150,1.,.030);
      int tr[7];tr[0]=0;tr[1]=1;tr[2]=1;tr[3]=0;tr[4]=1;tr[5]=0;tr[6]=0;
      for(int i=0;i<7;i++){vec4 b=B[i];float bx=X-b.x,by=y-b.y;if(bx<0.||bx>=b.z||by<-.003||by>b.w+.004)continue;ev=true;float mx=bx*(.4-.024)/sut,bw=b.z*(.4-.024)/sut-.004;if(mx>bw||by<0.||by>b.w)continue;
        if(tr[i]==0){int S=i==0?2:i==6?4:1;float sh=b.w/float(S),sy=by/sh;float fl=floor(sy);float hw=sh*.52;float son=bw*(fl==float(S-1)?.72:.97);if(mx<son)mu=max(mu,harf(vec2(mx/hw,1.-(fract(sy)-.08)/.84),1.,100+i*10+int(fl)));}
        else{ // fotoğraf: yumuşak gri lekeler + tram
          vec2 fp=vec2(mx/bw,by/b.w);float g=.5+.55*fb(p,ivec2(7),4,60+i)+.25*(.5-fp.y);g-=.45*ss(.24,.10,length((fp-vec2(.42,.45))*vec2(1.,.8)));g-=.4*ss(.32,.22,length((fp-vec2(.42,1.02))*vec2(1.,1.1)));
          vec2 tq=vec2(m.x+m.y,m.x-m.y)*640.;float tm=.5+.25*(cos(tq.x*6.2832)+cos(tq.y*6.2832));gri=doy(mix(1.-g,step(tm,1.-g),.35));gri=.12+.78*gri;}
      }
      if(!ev&&xc<cw){float sy=y/.00285;float fl=floor(sy);vec4 h=h4(ivec2(cx,int(fl)),70);float par=step(.90,h.x);float son=par>.5?cw*(.3+.5*h.y):cw;float bas=h4(ivec2(cx,int(fl)-1),70).x>.90?.003:0.;if(xc<son&&xc>bas)mu=max(mu,harf(vec2(xc/.00125,1.-fract(sy)),1.,1000+cx*400+int(fl))*.92);}
      if(!ev&&abs(xc-cw-.002)<.00018)mu=max(mu,.45);
    }}
  mu=max(mu,gri);vec3 ka=vec3(.565,.535,.465)*(1.+.05*l+.075*n);ka=mix(ka,ka*vec3(.92,.84,.68),ss(-.1,.9,fb(p,ivec2(2),4,5))*.7);
  float art=.035*fb(p,ivec2(8),2,6);ka*=.985+art;vec2 kt=abs(sar(p-vec2(.5,.5)));float kat=exp(-min(kt.x,kt.y)*420.);ka*=1.-.10*kat;
  o.c=mix(ka,vec3(.050,.048,.047)*(1.+.3*n),mu*(.86+.10*n));o.r=.90-.08*mu;o.h=.6+.12*n+.18*fb(p,ivec2(4),4,7)-.16*kat;return o;}` },

{ ad: 'ayrinti', k: [36, 37, 38, 39], glsl: /* glsl */`
// Yakın plan ayrıntısı (12 cm döşeme): c ortası 0.5 olan çarpan. 36 tane, 37 lif, 38 kılcal çizik, 39 kristal
Y yap(int k,vec2 p){Y o;o.ao=1.;
  if(k==36){float a=fb(p,ivec2(24),5,1),b=fb(p,ivec2(130),3,2);Vr v=vor(p,ivec2(90),.95,3);float t=ss(.0,.35,v.k);float cu=(1.-ss(.1,.45,v.d1))*step(.82,v.h.y);o.h=doy(.45+.16*a+.12*b+.16*t*v.h.x-.35*cu);o.c=vec3(.5)*(1.+.16*a+.16*b+.32*(v.h.z-.5)-.35*cu);o.r=.5+.12*b;}
  else if(k==37){float a=gg(p,ivec2(4,220),1)*.5+gg(p,ivec2(9,400),2)*.45+gg(p,ivec2(2,70),3)*.5;float g=gozenek(p,ivec2(14,110),.6,4),g2=gozenek(p,ivec2(22,190),.6,5);o.h=doy(.65+.13*a-.45*g-.2*g2);o.c=vec3(.5)*(1.+.20*a-.42*g-.2*g2);o.r=.5+.1*a+.2*g;}
  else if(k==38){float c=cizik(p,5,.007,.95,-1.,1)*.9+cizik(p,11,.012,.95,-1.,2)*.8+cizik(p,24,.022,.95,-1.,3)*.6+cizik(p,50,.045,.95,-1.,4)*.45;float a=fb(p,ivec2(7),4,5);Vr v=nok(p,ivec2(30),1.,6);float t=(1.-ss(.02,.05+.06*v.h.x,v.d1))*step(.75,v.h.y);o.h=doy(.7-.45*c+.03*a+.1*t);o.c=vec3(.5)*(1.-.10*c+.03*a-.2*t);o.r=doy(.5+.22*a+.35*c+.2*t);}
  else{Vr v=vor(p,ivec2(70),.95,1),w=vor(p,ivec2(150),.95,2);float a=fb(p,ivec2(6),5,3),k1=1.-ss(.0,.10,v.k);float c=cizik(p,7,.007,.95,-1.,4)*.7+cizik(p,18,.016,.95,-1.,5)*.5;o.h=doy(.6-.12*k1+.10*(v.h.x-.5)-.35*c+.05*a);o.c=vec3(.5)*(1.+.17*(v.h.y-.5)+.09*(w.h.y-.5)-.09*k1+.07*a-.05*c);o.r=doy(.5+.12*(v.h.z-.5)+.15*a+.3*c);}
  return o;}` },
];
