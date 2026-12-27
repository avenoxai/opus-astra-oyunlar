// Bulut gürültü dokuları ve gök panoramasına ışın yürütme. Birim: km.
export const GURULTU3_FS = /* glsl */`
#include <ortak>
uniform float uZ;uniform int uTur;in vec2 vUv;out vec4 o;
vec3 g3(vec3 i,float p){i=mod(i,p);return h33(i+.5)*2.-1.;}
float perlin(vec3 x,float p){vec3 i=floor(x),f=x-i,u=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);
#define Q(E) dot(g3(i+E,p),f-E)
return mix(mix(mix(Q(e.xxx),Q(e.yxx),u.x),mix(Q(e.xyx),Q(e.yyx),u.x),u.y),mix(mix(Q(e.xxy),Q(e.yxy),u.x),mix(Q(e.xyy),Q(e.yyy),u.x),u.y),u.z);}
float worley(vec3 x,float p){vec3 i=floor(x),f=x-i;float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 e=vec3(a,b,c),q=e+h33(mod(i+e,p)+.5)-f;d=min(d,dot(q,q));}return 1.-clamp(sqrt(d),0.,1.);}
void main(){vec3 p=vec3(vUv,uZ);
 if(uTur==0){float s=0.,a=.5,f=4.;for(int i=0;i<4;i++){s+=a*perlin(p*f,f);f*=2.;a*=.5;}
  float w=worley(p*4.,4.)*.625+worley(p*8.,8.)*.25+worley(p*16.,16.)*.125;float w2=worley(p*8.,8.)*.625+worley(p*16.,16.)*.25+worley(p*32.,32.)*.125;
  float b=clamp(s*1.1+.5,0.,1.);b=mix(1.,b,.72);o=vec4(clamp((b-(1.-w))/(w)*1.0,0.,1.),w2,0.,1.);
 }else{float w=worley(p*3.,3.)*.55+worley(p*6.,6.)*.28+worley(p*12.,12.)*.17;o=vec4(w,0,0,1);}
}`;
// 2B: R tüy lifi, G yumuşak fbm (hava haritası), B benek hücreleri, A ince lif
export const GURULTU2_FS = /* glsl */`
#include <ortak>
in vec2 vUv;out vec4 o;
vec2 g2(vec2 i,vec2 p){i=mod(i,p);float a=h12(i+.5)*6.2831853;return vec2(cos(a),sin(a));}
float perlin(vec2 x,vec2 p){vec2 i=floor(x),f=x-i,u=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);return mix(mix(dot(g2(i,p),f),dot(g2(i+e.yx,p),f-e.yx),u.x),mix(dot(g2(i+e.xy,p),f-e.xy),dot(g2(i+1.,p),f-1.),u.x),u.y);}
float pf(vec2 u,vec2 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*perlin(u*p+float(i)*7.,p);p*=2.;a*=.5;}return s;}
float wor(vec2 x,float p){vec2 i=floor(x),f=x-i;float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 e=vec2(a,b),q=e+h22(mod(i+e,p)+.5)*.8+.1-f;d=min(d,dot(q,q));}return 1.-clamp(sqrt(d),0.,1.);}
void main(){vec2 u=vUv;
 vec2 w=vec2(pf(u,vec2(3),4),pf(u+.37,vec2(3),4)),w2=vec2(pf(u+.11,vec2(9),3),pf(u+.71,vec2(9),3));
 vec2 w0=vec2(pf(u,vec2(2),2),pf(u+.37,vec2(2),2));vec2 q=u+w0*vec2(.10,.20)+w2*vec2(.02,.0035); // kıvrılan akış, lifler x boyunca uzar
 float l=pf(q,vec2(3,22),6)*1.35+.5,l2=pf(q+vec2(.3,.6),vec2(5,110),4)*1.5+.5;
 float r=clamp(l*.72+l2*.28,0.,1.);
 float g=clamp(pf(u,vec2(4),6)*1.15+.5,0.,1.);
 vec2 b=u+w2*.03;float c=wor(b*22.,22.)*.6+wor(b*44.+.5,44.)*.28+wor(b*88.,88.)*.12;
 o=vec4(r,g,clamp(c,0.,1.),clamp(l2,0.,1.));
}`;

export const PANO_FS = /* glsl */`
#include <ortak>
#include <gok_atm>
uniform sampler3D uG3,uG3i;uniform sampler2D uG2;
uniform vec4 uPB;      // en, alt satır, üst satır, ufuk açısı (başucundan)
float gSis; // büyük ölçekli hava sistemi çarpanı
uniform float uYuk,uT;uniform vec3 uGun,uGunE,uAyY,uAyE,uOrtU,uOrtA,uSehir;uniform vec4 uBulut; // küme örtüsü, benek, tüy, adım çarpanı
in vec2 vUv;out vec4 o;
float yuk(vec3 p){return length(p)-RY;}
const float TA=.95,TU=3.6;
// küme bulut yoğunluğu (1/km)
float kume(vec3 p,float h,float uz,bool ince){
 float hn=(h-TA)/(TU-TA);if(hn<=0.||hn>=1.)return 0.;
 vec2 q=p.xz+vec2(.0062,.0021)*uT;
 vec2 hw=textureLod(uG2,q/97.+.13,0.).gb;float hv=hw.x,h2=textureLod(uG2,q.yx/231.+.4,0.).g;
 float r=length(p.xz);
 float ort=uBulut.x*smoothstep(9.,21.,r)*smoothstep(.47,.57,hv*.60+h2*.44)*mix(1.,gSis,smoothstep(70.,260.,r));
 if(ort<.26)return 0.;
 float tepe=mix(.22,1.,smoothstep(.45,.75,hv*.5+h2*.55));
 float hk=hn/tepe;if(hk>=1.)return 0.;float gr=smoothstep(.10*(1.-hv),.10*(1.-hv)+.085,hn);ort*=mix(1.12,.50,smoothstep(.0,1.,hk))*(1.-smoothstep(.75,1.,hk)*.5);ort=min(ort,.97);
 float sv=clamp(log2(uz*(uYuk>20.?.0085:.0016)/.055),0.,5.);
 vec4 n=textureLod(uG3,vec3(q.x,h*.86,q.y)/7.1,sv);
 float b=clamp((n.x+n.y*.18-.09)*1.05,0.,1.)*gr;
 float d=b-(1.-ort);if(d<=0.)return 0.;d/=ort;
 if(ince){vec3 qi=vec3(q.x,h*1.1-uT*.0006,q.y);float e=textureLod(uG3i,qi/1.35,clamp(sv-1.,0.,3.)).x*.62+textureLod(uG3i,qi.zxy/.43+.3,clamp(sv,0.,4.)).x*.38;e=mix(e,1.-e,clamp(hn*6.,0.,1.));float k=e*.80*(1.-d*.75);d=clamp((d-k)/(1.-k),0.,1.);d=min(d*1.7,1.);}
 return d*(.45+hn*1.1)*34.;
}
vec3 hTau(float d,float h0,float h1){float dh=h1-h0;float a=abs(dh)<.01?exp(-h0/8.):(exp(-h0/8.)-exp(-h1/8.))*8./dh,m=abs(dh)<.01?exp(-h0/1.2):(exp(-h0/1.2)-exp(-h1/1.2))*1.2/dh;return exp(-d*(G_BR*a+G_ME*m));}
float faz(float c,float k){return mix(gHG(c,.80*k),gHG(c,-.18*k),.30);}
// ince tabaka: benek (4.6 km) ve tüy (8.6 km)
void tabaka(int tur,vec3 org,vec3 yon,float H,float tKes,inout vec3 L,inout float A,bool onde){
 vec2 k=gKure(org,yon,RY+H);float yk=length(org)-RY;float t=yk<H?k.y:k.x;if(t<=0.||t>tKes||k.y<0.)return;
 vec3 p=org+yon*t,n=normalize(p);float cz=abs(dot(n,yon));
 vec2 q=p.xz+(tur==0?vec2(.009,.002):vec2(.018,.006))*uT;float lod=clamp(log2(t*.0021/max(cz,.12)/(tur==0?.045:.09))+(uYuk>20.?1.3:0.),0.,8.);
 float d;float gol=0.;
 if(tur==0){
  float ort=textureLod(uG2,q/61.+.6,0.).g*.6+textureLod(uG2,q.yx/143.+.2,0.).g*.45;ort=smoothstep(.53,.74,ort)*uBulut.y*mix(1.,gSis,smoothstep(120.,400.,length(p.xz)));if(ort<.01)return;
  vec2 dq=vec2(textureLod(uG2,q/7.3,lod+1.).g,textureLod(uG2,q.yx/6.1+.37,lod+1.).g)-.5;vec2 qa=q+dq*.75;
  float c=textureLod(uG2,qa/15.,lod).b*.66+textureLod(uG2,qa.yx/5.3+.3,lod+1.5).b*.34,f=textureLod(uG2,q/2.3+.5,lod+3.).g;
  d=smoothstep(.70-.32*ort,1.06-.10*ort,c+(f-.5)*.42);
  vec2 s=normalize(uGun.xz+1e-4)*.16;float c3=textureLod(uG2,(qa+s)/15.,lod).b*.66+textureLod(uG2,(qa+s).yx/5.3+.3,lod+1.5).b*.34;gol=clamp((c3-c)*3.2+.9*d,0.,1.6);d*=ort*1.7;
 }else{
  vec2 a=don(.42)*q,b=don(.36)*q;float m=textureLod(uG2,b/183.+.21,0.).g*.62+textureLod(uG2,a.yx/67.+.7,0.).g*.44;
  float ort=smoothstep(.36,.78,m)*uBulut.z*mix(1.,gSis,smoothstep(150.,500.,length(p.xz)));if(ort<.005)return;
  float l=textureLod(uG2,a/64.,lod-1.).r,l2=textureLod(uG2,b/47.+l*.03,lod).a,l3=textureLod(uG2,b/21.,lod+.5).r,l4=textureLod(uG2,a/43.+.37,lod).g;
  d=l*.46+l2*.10+l3*.18+l4*.30;d=clamp((d-.36-.10*(1.-ort))/.50,0.,1.);d=pow(d,1.9)*ort*ort*2.1+ort*ort*.05;if(uYuk>20.)d*=.5;
 }
 float tau=d/max(cz,.16);tau=min(tau,tur==0?6.:2.2);if(tau<.002)return;
 float a=1.-exp(-tau),c=dot(yon,uGun);
 vec3 gl=uGunE*gGecir(H,dot(n,uGun));gl=mix(gl,dot(gl,vec3(.45,.45,.1))*vec3(1.25,.98,.86),.30);
 float ff=tur==0?mix(gHG(c,.74),gHG(c,.1),.5)*exp(-gol*1.9)+.045*exp(-gol*.7):mix(gHG(c,.70),.0796,.45)+.028;
 vec3 S=gl*ff*(tur==0?2.0:2.0)*(1.-.25*a)+uOrtU*(tur==0?.85:.6)+uOrtA*.35+uSehir*.5+uAyE*gHG(dot(yon,uAyY),.6)*2.;
 vec3 th=hTau(t,max(yk,0.),H);float tl=dot(th,vec3(.3,.5,.2));
 if(onde){L=S*a*th+L*(1.-a);A*=1.-a*tl;}else{L+=A*S*a*th;A*=1.-a*tl;}
}
void main(){
 float sat=gl_FragCoord.y,sut=gl_FragCoord.x/uPB.x,ust=PI-uPB.w; // ust: ufkun altındaki açı
 float th;if(sat>=uPB.y){float v=clamp((sat-uPB.y-.5)/(uPB.z-1.),0.,1.);th=uPB.w-v*v*uPB.w;}else{float v=clamp((uPB.y-sat-.5)/(uPB.y-1.),0.,1.);th=uPB.w+v*v*ust;if(uYuk<TA-.05){o=vec4(0,0,0,1);return;}}
 float az=(sut-.5)*2.*PI;vec3 yon=vec3(sin(th)*cos(az),cos(th),sin(th)*sin(az)),org=vec3(0,RY+uYuk,0);
 vec2 yer=gKure(org,yon,RY);gSis=1.;if(uYuk>4.){float ts=yer.x>0.?yer.x:max(0.,-dot(org,yon));vec3 ns=normalize(org+yon*ts);vec3 qs=ns*RY/620.;qs.xz=don(1.1*gur(qs.xz*.6))*qs.xz;gSis=smoothstep(.40,.64,fbm(qs*1.0+vec3(3.1,0,7.7),5))*1.5;}float tYer=yer.x>0.?yer.x:1e9;
 vec3 L=vec3(0);float A=1.;
 // küme tabakası aralığı
 vec2 kA=gKure(org,yon,RY+TA),kU=gKure(org,yon,RY+TU);float t0,t1;
 if(uYuk<TA){t0=kA.y;t1=kU.y;}else if(uYuk<TU){t0=0.;t1=kA.x>0.?kA.x:kU.y;}else{t0=kU.x;t1=kA.x>0.?kA.x:kU.y;}
 t1=min(t1,tYer);
 // kamera yüksekteyse ince tabakalar önde olabilir: arkadan öne sırala
 bool altta=uYuk<TA;
 float c=dot(yon,uGun);bool ayIle=uGun.y<-.12;vec3 S=ayIle?uAyY:uGun;float cs=dot(yon,S);
 if(t0>=0.&&t1>t0&&t0<(uYuk>20.?3000.:130.)){
  float tb=min(t1,t0+(uYuk>20.?400.:130.)),t=t0,T=1.;vec3 Li=vec3(0);float ta=0.,tw=0.;
  float jit=.25+.5*ign(gl_FragCoord.xy,0.);int bos=0;float az2=uYuk>TU?(tb-t0)/70.:0.;
  t+=jit*max(.05,t*.004);
  for(int i=0;i<150;i++){
   float ds=max(max(.055,t*.0065)*uBulut.w,az2);if(t>tb||T<.012)break;
   vec3 p=org+yon*t;float h=yuk(p),d=kume(p,h,t,false);
   if(d<=0.){t+=ds*(bos>3?2.2:1.);bos++;continue;}
   if(bos>3){t-=ds*1.2;bos=0;t=max(t,t0);continue;}bos=0;
   d=kume(p,h,t,true);
   if(d>.001){
    float tl=0.,s=.05,u=0.;for(int j=0;j<6;j++){vec3 q=p+S*(u+s*.5);float hh=yuk(q);if(hh>TU)break;tl+=kume(q,hh,t+u*2.,j<2)*s;u+=s;s*=1.9;}
    vec3 n=p/length(p);float mu=dot(n,S);vec3 E=ayIle?uAyE:uGunE*gGecir(h,mu);
    float a=1.,b=1.,k=1.,sc=0.;for(int j=0;j<4;j++){sc+=a*exp(-tl*b)*faz(cs,k);a*=.62;b*=.32;k*=.62;}
    float hn=(h-TA)/(TU-TA),pd=1.-exp(-d*.30);sc*=mix(1.,.45+.9*pd,.6-.4*max(cs,0.));
    vec3 g=E*sc*2.1+(uOrtU*mix(.35,1.05,clamp(hn*2.2,0.,1.))+uOrtA*mix(.55,.15,hn)+uSehir*mix(1.4,.25,clamp(hn*2.,0.,1.)))*mix(1.,.62,pd);
    float e=exp(-d*ds);Li+=T*g*(1.-e);float w=T*(1.-e);ta+=t*w;tw+=w;T*=e;
   }
   t+=ds;
  }
  if(tw>1e-4){float tm=ta/tw,hm=yuk(org+yon*tm);vec3 th3=hTau(tm,uYuk,hm);float a=1.-T;float uzak=1.-smoothstep(85.,128.,tm-t0+min(t0,60.))*(uYuk>20.?0.:1.);L=Li*th3*uzak;A=1.-a*dot(th3,vec3(.3,.5,.2))*uzak;}
 }
 bool ust1=uYuk>4.6,ust2=uYuk>8.6;float kes=tYer<1e8?tYer:1e9;
 tabaka(0,org,yon,4.6,kes,L,A,ust1);tabaka(1,org,yon,8.6,kes,L,A,ust2);
 if(any(isnan(L))||any(isinf(L))){L=vec3(0);A=1.;}
 o=vec4(min(L,vec3(200.)),clamp(A,0.,1.));
}`;
