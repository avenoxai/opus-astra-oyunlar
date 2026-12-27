// Şehir GLSL parçaları. `#include <sehirCam>`: pencere arkası (perde, iç mekân, gece ışığı). `#include <sehirCephe>`: uzak LOD yüzeyleri.
import { parca } from '../cekirdek/gl.js'; import './harita.js';
parca('sehirCam', /* glsl */`
// uv: açıklık içinde 0..1, tohum 0..1 (pencere), bayrak 1 ev / 2 lamba / 3 vitrin; Vt: çatkıda bakış (sağ,yukarı,dışarı; kameraya doğru), gece 0..1
// alb: yayınımlı renk, isik: ışıma. Cam yansımasını çağıran ekler (puruz ~0.06, f0 .04).
void sehirCam(vec2 uv,float tohum,float bayrak,vec3 Vt,float gece,out vec3 alb,out vec3 isik){
  float a=h12(vec2(tohum*91.7,3.1)),b=h12(vec2(tohum*53.3,7.7)),c=h12(vec2(tohum*17.9,1.3));isik=vec3(0);
  if(bayrak>1.5&&bayrak<2.5){alb=vec3(.6,.5,.35);isik=vec3(1.,.62,.28)*(1.2+6.*gece);return;}
  vec2 d=-Vt.xy/max(Vt.z,.18);                       // iç mekân paralaksı
  vec2 q=uv+d*.10,r=uv+d*.75;                        // perde ve arka duvar düzlemleri
  vec3 oda=mix(vec3(.030,.026,.022),vec3(.075,.06,.045),smoothstep(.1,.9,r.y))*(.22+.4*b);
  oda*=.55+.45*step(.12,fract(r.x*.9+b))*step(.1,fract(r.y*.8+a));
  if(bayrak>2.5){// vitrin: a türü seçer (raflı, seyrek teşhir, alçak perdeli, kâğıt kaplı)
    float dk=.35+.65*smoothstep(1.1,.2,length((r-vec2(.5+.3*(b-.5),.75))*vec2(.8,1.)));oda=mix(vec3(.020,.015,.011),vec3(.085,.055,.032),dk);float sr=a<.3?6.:4.,sk=a<.3?13.:5.;vec2 ra=vec2(r.x*sk,r.y*sr),m=floor(ra),f=fract(ra);float bo=h12(m+tohum*40.),ob=step(.08+.1*bo,f.x)*step(f.x,.95-.3*h12(m+3.3))*step(.10,f.y)*step(f.y,.35+.5*bo)*step(a<.3?.22:.55,h12(m+tohum*17.))*step(m.y,sr-2.);
    vec3 ur=mix(mix(vec3(.13,.055,.03),vec3(.11,.10,.075),h12(m+7.+tohum*9.)),vec3(.03,.05,.045),step(.7,h12(m+1.7)))*(.35+.9*h12(m+5.));if(a>.3)ur*=.6+.8*sqrt(max(0.,1.-kare1((f.x-.5)*2.2)));oda=mix(oda,ur*(.3+.75*dk),ob);oda+=vec3(.05,.032,.018)*step(f.y,.09)*step(.5,m.y+.5)*(a<.3?1.:.4);
    vec2 lp=vec2(fract(r.x*1.5+b)-.5,(r.y-.93)*1.6);float la=exp(-dot(lp,lp)*90.);isik=oda*vec3(1.,.72,.42)*(.45+7.7*gece)+vec3(1.,.6,.25)*la*1.4;
    if(a>.62&&a<.82){float k=smoothstep(.44,.43,q.y);vec3 t=vec3(.46,.42,.35)*(.55+.45*(.5+.5*sin(q.x*70.+sin(q.x*9.)*2.)));oda=mix(oda,t*.7,k*.9);isik*=1.-k*.85;}else if(a>=.90){float k=step(uv.y,.98);oda=mix(oda,vec3(.30,.26,.19)*(.6+.6*fbm(uv*vec2(6.,3.)+tohum*30.,3)),k);isik*=1.-k;}
    alb=oda*(a>.62&&a<.82||a>=.90?.8:.42);return;}
  // tül: ortadan iki yana toplanmış; kıvrımlar
  float ac=a<.42?0.:a<.72?mix(.10,.36,b):.5;           // yarım açıklık
  float x=abs(q.x-.5),kv=.5+.5*sin(q.x*(46.+30.*b)+sin(q.y*3.+a*9.)*1.2);float perde=smoothstep(ac-.012,ac+.012,x-.03*sin(q.y*2.6+b*5.)*step(.01,ac));if(a>.88)perde=0.;
  vec3 pr=mix(vec3(.50,.47,.41),b<.25?vec3(.42,.30,.18):b<.35?vec3(.34,.14,.10):vec3(.55,.53,.48),.8)*(.45+.4*kv)*(.62+.38*uv.y);
  alb=mix(oda,pr*.62,perde*(.8+.15*kv));
  if(c>.80){float st=.25+.6*h12(vec2(c,tohum));float k=smoothstep(st-.01,st+.01,q.y);alb=mix(alb,vec3(.42,.38,.30)*(.8+.2*step(.5,fract(q.y*26.))),k);}
  alb*=smoothstep(0.,.05,uv.y)*.25+.75;alb*=1.-.4*smoothstep(.75,1.,uv.y); // çerçevenin gölgesi
  float yan=step(h12(vec2(tohum*31.,9.)),.62*gece);isik=yan*(alb*5.+oda*12.)*mix(vec3(1.,.66,.34),vec3(1.,.83,.62),b);
}
`);
parca('sehirCephe', /* glsl */`
#include <sehirCam>
#include <sehirHarita>
float kutuF(vec2 p,vec2 a,vec2 b,vec2 w){vec2 s=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return s.x*s.y;}
float kapl(float x,float a,float b,float w){return clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);} // kutu süzgeciyle kaplama
float kutuK(vec2 p,vec2 a,vec2 b,vec2 w){return kapl(p.x,a.x,b.x,w.x)*kapl(p.y,a.y,b.y,w.y);}
vec3 pencereRenk(float h){return h<.55?mix(vec3(1.,.44,.12),vec3(1.,.62,.27),h/.55):h<.80?vec3(1.,.78,.50):h<.94?vec3(.80,.93,1.10):vec3(.36,.58,1.25);}
// Yanan pencereler: hücre pikselden küçülünce hücreler ikişer ikişer birleşir; toplam ışık aynı kalır, titremez
vec3 gecePencere(vec2 g,vec2 gp,float t,float ofis,float ak,float yo){
  float L=max(0.,log2(max(gp.x,gp.y)*1.25)),k0=floor(L),f=smoothstep(.15,.85,L-k0);vec3 s=vec3(0);
  for(int i=0;i<2;i++){float w=i==0?1.-f:f;if(w<=0.)continue;float e=exp2(k0+float(i));vec2 c=floor(g/e);if(ofis>.5)c.x=floor(c.x/5.);vec3 h=h33(vec3(c+t*13.,t*251.+k0+float(i)));float p=mix(.10+.40*fract(t*17.3)*fract(t*41.9),.30,ofis)*mix(.30,1.45,yo);s+=w*step(h.x,p*ak)*pencereRenk(ofis>.5?.62+.32*h.y:h.y)*(.38+1.5*h.z*h.z*h.z)*(ofis>.5?.62:1.);}
  return s;}
vec3 tabelaRenk(float h){return h<.2?vec3(1.,.16,.07):h<.36?vec3(1.,.62,.12):h<.5?vec3(.12,.75,.42):h<.66?vec3(.18,.5,1.):h<.76?vec3(1.,.25,.55):vec3(1.,.86,.64);}
// Yer: yol haritasından asfalt, kaldırım, avlu, park
void sehirYer(vec3 P,float uz,float eg,vec3 renk,inout vec3 N,out vec3 alb,out float puruz,out vec3 isik){
  vec2 x=P.xz,dx=dFdx(x),dy=dFdy(x);float px=max(sqrt(length(dx)*length(dy)),1e-3),pb=max(length(dx),length(dy)),d;vec4 a=harOku(x,dx,dy,d);float w=max(px*.8,.10),cad=smoothstep(.35,.65,a.a),ince=1.-smoothstep(.25,1.2,pb);
  float n1=fbm(x*.021,4),n2=gur(x*.31),n3=mix(.5,gur(x*2.7),ince),yes=smoothstep(.15,.62,1.-a.g);
  // avlu: beton, toprak, ot; büyük lekelerle
  vec3 bet=vec3(.205,.195,.18)*(.74+.4*n2),top=vec3(.17,.125,.082)*(.7+.6*n2),ot=mix(vec3(.052,.085,.022),vec3(.115,.115,.032),n2)*(.65+.7*n3);
  vec3 c=mix(bet,top,smoothstep(.46,.60,n1));c=mix(c,ot,max(smoothstep(.55,.70,n1+.25*(n2-.5)),yes*(.75+.25*n2)));
  // plak kaldırım
  float ks=1.-smoothstep(2.3-w,2.3+w,d);vec2 k=fract(x*vec2(1.6,1.6));float dz=(1.-smoothstep(.0,.05,min(k.x,k.y)))*(1.-smoothstep(.08,.35,pb));vec3 kal=vec3(.33,.315,.285)*(.82+.3*n2)*(1.-.35*dz)*mix(1.,.86+.28*h12(floor(x*1.6)),1.-smoothstep(.15,.6,pb));c=mix(c,kal,ks*(1.-yes*.35));
  float bor=kapl(d,-.02,.24,max(px,.05));c=mix(c,vec3(.46,.45,.42),bor*.75);
  // yol: cadde asfalt, ara sokak koyu parke; yama, çatlak, yağ, tekerlek izi
  vec3 asf=mix(vec3(.074,.076,.082),vec3(.056,.058,.066),cad)*(.72+.62*fbm(x*.09+7.,3));float yama=step(.80,h12(floor(don(.5)*x/vec2(5.3,3.1))));asf*=mix(1.,.62,yama*(1.-smoothstep(.4,2.,pb)));asf*=1.+.25*(n3-.5);
  vec2 q=don(.7)*x*vec2(5.4,8.);q.x+=.5*mod(floor(q.y),2.);vec2 qf=fract(q);float tas=(1.-smoothstep(.07,.22,pb));vec3 par=vec3(.128,.120,.112)*(.7+.6*n2)*mix(1.,(.72+.5*h12(floor(q)))*(smoothstep(0.,.16,min(qf.x,1.-qf.x))*smoothstep(0.,.2,min(qf.y,1.-qf.y))*.55+.45),tas);
  vec3 yolR=mix(par,asf,max(cad,step(.55,gur(x/260.+3.))));float yl=1.-smoothstep(-w,w,d);
  float iz=kapl(d,-.62,-.48,max(px,.02))*cad;yolR=mix(yolR,vec3(.55),iz*.8*step(.18,n2));
  float su=smoothstep(.66,.74,fbm(x*.17+31.,3))*yl*(1.-smoothstep(.6,3.,pb));c=mix(c,yolR,yl);c=mix(c,c*.45,su);
  puruz=mix(mix(.92,.80,yl),.10,su*.85);N=normalize(mix(N,vec3(0,1,0),su));
  // uzak: haritanın dışı ve kırsal
  float r2=max(abs(x.x),abs(x.y)),dis=smoothstep(6900.,7900.,r2);if(dis>0.){vec2 q2=x/62.;float h=h12(floor(q2)),yg=smoothstep(.38,.62,gur(x*.0016+3.)*.7+gur(x*.006)*.3);vec3 ev=mix(vec3(.33,.30,.27),vec3(.27,.12,.07),step(.55,h))*(.6+.7*h);vec3 kir=mix(vec3(.055,.075,.03),vec3(.12,.11,.055),n1);c=mix(c,mix(mix(kir,ev,.8*(1.-smoothstep(30.,120.,pb))+.35*smoothstep(30.,120.,pb)),kir,yg),dis);}
  alb=mix(c,mix(vec3(.10,.095,.045),vec3(.055,.075,.028),n2),smoothstep(.40,.65,eg));
  float ak=aksamI();isik=ak>.001?mix(alb,vec3(.15,.145,.14),.55)*harIsik(x,dx,dy)*ak*isikGuc():vec3(0);
}
// tur: uzak.js UT. uv metre (duvar dibi v=3), boy: duvar uzunluğu/yüksekliği, oz: tohum(0..255), kat (200: aydınlatılan anıt). N yerinde bozulur.
void sehirYuzey(int tur,vec2 uv,vec2 boy,vec2 oz,vec3 renk,float ao,vec3 P,vec3 V,float gece,inout vec3 N,out vec3 alb,out float puruz,out float metal,out vec3 isik){
  alb=renk*ao;puruz=.85;metal=0.;isik=vec3(0);float uz=length(P-uKam.xyz),ak=aksamI(),t=oz.x/255.;
  if(tur==7){sehirYer(P,uz,1.-N.y,renk,N,alb,puruz,isik);return;}
  vec2 pd=vec2(length(vec2(dFdx(uv.x),dFdy(uv.x))),length(vec2(dFdx(uv.y),dFdy(uv.y))))+1e-4;float px=max(pd.x,pd.y);
  if(boy.x>21.&&max(abs(P.x),abs(P.z))>2100.&&tur<3){ // uzak dolgu yapıları iri: her biri birkaç eve bölünür (cephede dilim, damda ada içi doku)
    if(tur==0){float nb=floor(boy.x/13.+.4),ub=uv.x/boy.x*nb,id=min(floor(ub),nb-1.),h=h12(vec2(id+.5,oz.x*3.7)),h2=h12(vec2(id+9.5,oz.x*1.9)),kd=1.-smoothstep(5.,13.,px);boy.x/=nb;uv.x=(ub-id)*boy.x;t=fract(t+id*.618);renk=mix(renk,mix(renk,vec3(.52,.48,.42),h2*.7)*(.62+.66*h),kd);alb=renk*ao;float al=step(boy.y*(1.-.42*h2*h2),uv.y-3.)*kd;if(al>.5){alb=mix(vec3(.24,.12,.08),vec3(.27,.26,.25),step(.5,h))*.7*ao;isik=vec3(0);return;}}
    else{vec2 b=tur==1?vec2(14.,10.5):vec2(15.,12.),g=uv/b+vec2(0.,oz.x*.13),id=floor(g),f=(g-id)*b;float h=h12(id+oz.x*7.1),h2=h12(id*1.7+oz.x+.3),kd=1.-smoothstep(4.,12.,px);vec3 c=h<.18?renk:h<.36?vec3(.21,.11,.075):h<.52?vec3(.34,.31,.28):h<.68?vec3(.14,.14,.15):h<.86?vec3(.30,.155,.095):vec3(.46,.44,.41);c*=(.70+.55*h2)*((h<.36||(h>.68&&h<.86))?mix(.74,1.16,step(b.y*.5,f.y)):1.);float uzk=smoothstep(.45,1.5,px),al=max(kapl(f.x,0.,1.7,pd.x),kapl(f.y,0.,1.5+2.*h2,pd.y))*mix(.25,1.,uzk);renk=mix(renk,c,kd);alb=renk*mix(1.,.20,al*kd)*ao;t=h;ao*=mix(1.,.5,al*kd);
      if(ak>.001)isik+=vec3(1.,.62,.30)*al*kd*uzk*smoothstep(.50,.80,gur(uv*.16+oz.x))*harYog(P.xz)*.34*ak*isikGuc();}
  }
  vec3 sok=vec3(0);if(ak>.001&&tur!=4)sok=harIsik(P.xz+N.xz*3.5,dFdx(P.xz),dFdy(P.xz))*ak*isikGuc(); // sokaktan duvara vuran ışık
  if(tur==0){
    vec3 U=normalize(vec3(N.z,0.,-N.x));float v=uv.y-3.,kule=step(15.,oz.y),ofis=max(kule,step(.86,fract(t*29.7)));
    float kh=(boy.y-.6)/max(oz.y,1.),n=max(1.,floor(boy.x/mix(2.1,2.9,fract(t*7.3))+.35)),bw=boy.x/n;
    float yk=1.-smoothstep(.12,.5,px);float kir=fbm(vec2(uv.x*.35+t*70.,v*.22),3),akn=gur(vec2(uv.x*2.3+t*31.,v*.11));alb*=mix(.80,1.10,kir)*mix(.90,1.04,akn);alb*=mix(.74,1.,smoothstep(0.,2.2,v));
    float bodrum=kapl(v,-3.,.75,px)*step(.4,fract(t*3.7));alb=mix(alb,vec3(.23,.215,.195),bodrum*.7);
    if(boy.x>2.&&v>0.){
      vec2 gc=vec2(uv.x/bw,v/kh);float f=floor(gc.y),i=floor(gc.x);vec2 c=vec2(fract(gc.x)*bw,v-f*kh);float s=h12(vec2(i+t*97.,f+t*41.));
      float pw=min(bw-.55,mix(.95,1.7,step(.72,fract(t*13.7)))),ph=kh*mix(.50,.58,fract(t*3.1)),y0=kh*.25;if(kule>.5){pw=bw-.16;y0=.45;ph=kh-.75;}float x0=(bw-pw)*.5;bool z=f<.5&&kule<.5,duk=z&&fract(t*5.3)<.62;
      if(duk){x0=.22;pw=bw-.44;y0=.35;ph=kh-1.05;}
      if(f<oz.y){
        vec2 m=smoothstep(vec2(.45)*vec2(bw,kh),vec2(1.1)*vec2(bw,kh),pd);float ort=pw*ph/(bw*kh),ky=mix(kapl(c.x,x0,x0+pw,pd.x),pw/bw,m.x),kz=mix(kapl(c.y,y0,y0+ph,pd.y),ph/kh,m.y),ic=ky*kz;
        if(yk>.01&&kule<.5){
          float soz=kutuK(c,vec2(x0-.17,y0-.12),vec2(x0+pw+.17,y0+ph+.2),pd);alb=mix(alb,min(renk*1.25+.06,vec3(.78)),max(soz-ic,0.)*step(.35,fract(t*5.7))*.85*yk);
          alb*=1.-.38*yk*kutuK(c,vec2(x0-.17,y0-.45),vec2(x0+pw+.17,y0-.12),pd)*step(1.,f); // denizlik altı gölge
          if(!duk&&fract(t*19.7)<.26&&bw-pw>.7){float pj=max(kutuK(c,vec2(x0-.52,y0),vec2(x0-.06,y0+ph),pd),kutuK(c,vec2(x0+pw+.06,y0),vec2(x0+pw+.52,y0+ph),pd));float rr=fract(t*43.1);vec3 rk=rr<.3?vec3(.05,.17,.11):rr<.55?vec3(.07,.15,.26):rr<.8?vec3(.24,.10,.05):vec3(.55,.53,.47);alb=mix(alb,rk*(1.-.35*(.5+.5*sin(c.y*95.))*(1.-smoothstep(.015,.05,px))),pj*yk);}
          if(f>.5&&s>.80){vec2 o=vec2(x0+pw*.5-.42,y0-.74);float kl=kutuK(c,o,o+vec2(.84,.56),pd),gl=kutuK(c,o+vec2(.06,-.34),o+vec2(1.06,.4),pd);alb*=1.-.5*gl*yk*(1.-kl);vec3 kr=vec3(.60,.60,.57)*(.7+.3*smoothstep(.0,.05,abs(length(c-o-vec2(.34,.28))-.2)));alb=mix(alb,kr,kl*yk);} // klima
        }
        vec2 q=(c-vec2(x0,y0))/vec2(pw,ph);vec3 a2=mix(vec3(.030,.036,.044),vec3(.20,.18,.15),step(.62,s)*.6);
        float cer=0.;if(px<.13){vec3 i2,Vt=vec3(dot(V,U),V.y,max(dot(V,N),.05)),a3;sehirCam(clamp(q,0.,1.),s,duk?3.:1.,Vt,0.,a3,i2);a2=mix(a3,a2,smoothstep(.07,.13,px));cer=1.-kutuK(c,vec2(x0+.07,y0+.07),vec2(x0+pw-.07,y0+ph-.07),pd);if(kule<.5){cer=max(cer,kapl(abs(q.x-.5)*pw,-1.,.035,px));cer=max(cer,duk?0.:kapl(abs(q.y-.72)*ph,-1.,.03,px));}cer*=1.-smoothstep(.09,.13,px);}
        vec3 cc=fract(t*11.3)<.5?vec3(.60,.58,.53):vec3(.12,.06,.03);float ustG=smoothstep(ph-.36,ph-.10,c.y-y0)*(1.-m.y);vec3 g=mix(a2,cc,cer)*(1.-.6*ustG);if(kule>.5)g=mix(vec3(.02,.03,.042),g,.3);
        bool kep=duk&&h12(vec2(floor(i*.5),t))>.74;if(kep)g=vec3(.22,.24,.25)*(.8+.2*sin(c.y*70.)*(1.-smoothstep(.01,.05,px)));
        alb=mix(alb,g,ic);puruz=mix(.86,mix(.09,.5,cer),ic*(kep?0.:1.));
        // akşam: pencereler, vitrinler, tabelalar
        if(ak>.001){vec3 w=gecePencere(gc,pd/vec2(bw,kh),t,ofis,ak,harYog(P.xz));float desen=px<.13?mix(clamp(.45+parlaklik(a2)*3.2,0.,1.5),1.,smoothstep(.06,.13,px)):1.;isik=w*ic*(1.-cer)*desen*mix(1.,1.15,m.x)*mix(1.,.62,smoothstep(1.2,5.,px));
          if(duk){float acik=kep?0.:step(h12(vec2(floor(i*.34),t*7.)),.72*ak);vec3 vr=pencereRenk(.3+.6*fract(t*31.7+floor(i*.34)*.37));isik=vr*acik*ic*(1.-cer)*desen*2.1;}}
        if(duk){float hb=h12(vec2(floor(i*.34)+3.,t*9.)),tb=kapl(c.y,kh-.66,kh-.14,pd.y)*step(.22,hb);vec3 tr=tabelaRenk(fract(hb*7.7));float yz=.55+.45*step(.42,gur(vec2(uv.x*5.,floor(c.y*6.))+t*50.));alb=mix(alb,tr*.42+.03,tb*.9);isik+=tr*tb*step(fract(hb*13.),.8*ak)*1.15*mix(yz,.8,smoothstep(.05,.2,px));}
      }
      float kus=kapl(v-f*kh,-.02,.16,px)*step(1.,f)*step(.35,fract(t*9.1))*(1.-kule);alb=mix(alb,min(renk*1.2+.03,vec3(.8)),kus*.7*yk);alb*=1.-.22*yk*kapl(v-f*kh,-.16,-.02,px)*step(.35,fract(t*9.1));
      float bo=kapl(uv.x,.25,.36,px)*yk*step(.5,fract(t*23.));alb=mix(alb,vec3(.20,.19,.18),bo*.8); // yağmur borusu
    }
    alb*=1.-.5*smoothstep(boy.y-.65,boy.y-.25,v)*(1.-smoothstep(boy.y-.2,boy.y-.1,v)); // saçak altı
    isik+=mix(renk,vec3(.42),.35)*sok*(.55*exp(-max(v,0.)/6.5)+.045)*.62;
  } else if(tur==1){
    float k=1.-smoothstep(.06,.24,px),kb=1.-smoothstep(.25,1.1,px),s=sin(uv.x*6.2832/.21),r=fract(uv.y/.34);vec3 U=normalize(vec3(N.z,0.,-N.x)+1e-4);N=normalize(N+U*cos(uv.x*6.2832/.21)*.55*k);alb*=mix(1.,.62+.38*smoothstep(-.9,.2,s),k)*mix(1.,.75+.25*smoothstep(0.,.25,r),k);
    alb*=mix(1.,.62+.76*h12(floor(vec2(uv.x/.21,uv.y/.34))+oz.x),k);alb*=mix(1.,.88+.24*h12(floor(vec2(uv.x/.84,uv.y/.68))+oz.x),kb); // tek tek ve öbek öbek kiremit
    float y=fbm(uv*.42+oz.x,4),y2=gur(vec2(uv.x*1.7+oz.x,uv.y*.23));alb*=mix(.78,1.18,y2);alb=mix(alb,vec3(.115,.125,.05),smoothstep(.56,.74,y)*.55);alb=mix(alb,vec3(.42,.17,.09),step(.88,h12(floor(uv/vec2(2.3,1.7))+oz.x))*.5*kb);alb*=mix(1.,.72,kapl(uv.y,-.1,.22,px)*kb);puruz=.86;isik+=alb*sok*.10;
  } else if(tur==2){ // düz dam: bitüm, membran, karo; ek yerleri, su izi, korkuluk dibi
    float y=fbm(uv*.33,4),y2=gur(uv*1.9);alb*=mix(.68,1.25,y);float tp=fract(t*7.9);vec2 b=don(t*6.)*uv;if(tp<.45)alb*=1.-.35*(1.-smoothstep(.03,.03+px*2.,abs(fract(b.x)-.5)*1.))*(1.-smoothstep(.08,.4,px));else if(tp<.7){vec2 k=fract(b*2.2);alb=mix(alb,vec3(.33,.20,.14)*(.7+.6*y2),.7);alb*=1.-.3*(1.-smoothstep(.03,.1,min(k.x,k.y)))*(1.-smoothstep(.06,.25,px));}else alb=mix(alb,vec3(.44,.44,.43)*(.75+.4*y2),.6);
    float su=smoothstep(.60,.68,fbm(uv*.21+9.,3));alb*=1.-.25*su;puruz=mix(.92,.5,su*.6*(1.-smoothstep(.3,1.,px)));
    if(oz.y>2.5&&fract(t*13.1)<.46){vec2 q=don(t*6.2832)*(uv-120.)-vec2(fract(t*5.7)-.5,fract(t*9.3)-.5)*3.,e=vec2(1.3+1.6*fract(t*3.3),1.1+1.2*fract(t*8.7));float bo=kutuK(q,-e,e,vec2(px)),ke=kutuK(q,-e-.35,e+.35,vec2(px));alb=mix(alb,min(alb*1.5+.05,vec3(.6)),ke*(1.-bo));alb=mix(alb,vec3(.016,.015,.017)+alb*.10*step(0.,q.x+q.y),bo);isik+=bo*vec3(1.,.66,.33)*.30*ak*step(.80,fract(t*77.));}
    if(px>.05&&fract(t*21.7)<.07)isik+=vec3(1.,.70,.40)*ak*.55*smoothstep(2.6+px,1.2,length(uv-120.-vec2(2.5*fract(t*19.)-1.2,2.*fract(t*29.)-1.))); // teras lambası
    isik+=alb*sok*.05;
  } else if(tur==3||tur==9||tur==8){
    float k=1.-smoothstep(.12,.5,px);float sh=.42,r=floor(uv.y/sh);vec2 g=vec2(fract((uv.x+mod(r,2.)*.45)/.9)*.9,fract(uv.y/sh)*sh);float d=min(min(g.x,.9-g.x),min(g.y,sh-g.y));if(abs(N.y)<.6)alb*=mix(1.,smoothstep(.0,.025,d)*.35+.65,k)*mix(1.,.75+.5*h12(vec2(floor((uv.x+mod(r,2.)*.45)/.9),r)),k*.7);
    alb*=mix(.72,1.16,fbm(P*vec3(.35,.12,.35)+oz.x,3));float an=step(199.,oz.y);
    if(tur==9&&boy.x>4.&&abs(N.y)<.5){float n=max(2.,floor(boy.x/4.2)),bw=boy.x/n,x=(fract(uv.x/bw)-.5)*bw,kh=4.6,yy=mod(uv.y,kh);float w=max(px*.5,.03);float pen=smoothstep(.75+w,.75-w,length(vec2(x,max(0.,yy-2.7))))*step(.9,yy)*step(2.,uv.y)*step(uv.y,boy.y-1.2);alb=mix(alb,vec3(.045,.05,.055),pen*.9);puruz=mix(.85,.25,pen);isik=pen*ak*vec3(1.,.55,.20)*1.9;}
    if(an>.5&&ak>.001&&tur!=8){float y=uv.y,yu=abs(N.y)<.5?1.:.45;vec3 pr=mix(vec3(1.,.56,.22),vec3(1.,.74,.44),smoothstep(4.,45.,y));float hav=.55+.45*exp(-mod(y,14.)/6.);isik+=renk*pr*ak*yu*hav*1.55;} // anıt aydınlatması
    else if(tur!=8)isik+=alb*sok*.25;
    if(tur==8){vec2 k2=fract(P.xz*1.3);float ust=step(.6,N.y);alb*=1.-ust*.3*(1.-smoothstep(.02,.07,min(k2.x,k2.y)))*(1.-smoothstep(.08,.3,px));alb=mix(alb,vec3(.07,.085,.05),smoothstep(-.7,-1.5,P.y)*.8);isik+=mix(alb,vec3(.15),.4)*sok*(ust>.5?1.:.35);}
  } else if(tur==4){ metal=.35;puruz=.5;alb*=mix(.75,1.3,fbm(P*.7,3));if(oz.y>199.)isik+=renk*vec3(1.,.72,.42)*ak*.55*(1.-abs(N.y)*.6);
  } else if(tur==5){ // ağaç: yaprak öbekleri; kenarda ışıldamasın diye normal bakışa döner, yalpalama yok
    vec3 q=P*1.7;float yk=1.-smoothstep(250.,1100.,uz),y=fbm(q,3);if(uz<700.&&dot(N,V)<.40*gur(P*2.1)*(.4+gur(P*5.3)))discard;N=normalize(N+(vec3(gur(q*1.9),gur(q*1.9+31.),gur(q*1.9+57.))-.5)*1.5*yk);N=normalize(N+V*max(0.,.42-dot(N,V)));N.y=max(N.y,-.2);N=normalize(N);float ob=mix(.5,gur(P*.55+oz.x),.8);alb*=mix(.62,1.12,ob)*mix(mix(.75,.34,yk),mix(1.25,1.55,yk),y);puruz=1.;isik+=mix(alb,vec3(.10,.12,.04),.5)*sok*.35;
  } else if(tur==6){ metal=.1;puruz=.5;isik+=alb*sok*.3;
  } else if(tur==11){ alb*=mix(.8,1.12,fbm(uv*1.3+oz.x,3));puruz=.7;isik+=alb*sok*.22;
  } else if(tur==12){ alb=mix(alb,vec3(.62,.59,.52),mix(step(.5,fract(uv.x/.62)),.5,smoothstep(.2,.7,px)));puruz=.9;isik+=alb*(sok*.35+vec3(1.,.62,.28)*.35*ak*step(.5,fract(t*37.))); // tente
  }
}
`);
