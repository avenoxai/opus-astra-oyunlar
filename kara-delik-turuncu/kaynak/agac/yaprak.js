// Çınar yaprağı: tek yaprak geometrisi (3 ayrıntı) ve GLSL parçaları (duruş, rüzgar, delik çekimi, renk/damar).
import { parca } from '../cekirdek/gl.js';

export const SAP = 0.34; // sap payı (yaprak boyu birimi); aya y=SAP'tan başlar
// Yaprak ekseni: x yan, y uca doğru, z üst yüz. Loplar: orta, iki yan, iki dip.
const UCLAR = [[-.50, .10], [-.60, .66], [0, 1.0], [.60, .66], [.50, .10]];
const KOYLAR = [[-.13, -.07], [-.25, .25], [-.195, .49], [.195, .49], [.25, .25], [.13, -.07]]; // loplar arası oyuklar
// dis: kenar başına diş sayısı (0 = uzak LOD)
export function yaprakGeo(dis = 1, sap = true) {
  const K = [], D = []; const ek = (x, y, z) => { K.push(x, y, z); return K.length / 3 - 1; };
  const kat = (x, y) => { // lop boyunca hafif oluk: orta damar çukur, kenar yukarı
    let en = 9; for (const u of UCLAR) { const l = Math.hypot(...u), s = Math.max(0, (x * u[0] + y * u[1]) / l), dx = x - u[0] / l * s, dy = y - u[1] / l * s; en = Math.min(en, Math.hypot(dx, dy)); } return en * .42 - .10 * (x * x) ; };
  const O = ek(0, 0, 0);
  UCLAR.forEach((T, i) => {
    const A = KOYLAR[i], B = KOYLAR[i + 1]; if (!dis) { const a = ek(A[0], A[1], kat(...A)), t = ek(T[0], T[1], -.05), b = ek(B[0], B[1], kat(...B)); D.push(O, t, a, O, b, t); return; }
    const M = ek(T[0] * .56, T[1] * .56, 0), uc = ek(T[0], T[1], -.06); const M2 = dis > 1 ? ek(T[0] * .8, T[1] * .8, -.02) : M;
    for (const [N, yon] of [[A, 1], [B, -1]]) {
      const dx = T[0] - N[0], dy = T[1] - N[1], l = Math.hypot(dx, dy), nx = -dy / l * yon, ny = dx / l * yon, n0 = ek(N[0], N[1], kat(...N)); const dizi = [n0]; const kisa = (i === 0 && yon === 1) || (i === 4 && yon === -1) ? .8 : 1;
      for (let k = 0; k < dis; k++) { const t0 = (k + .62) / (dis + .55), t1 = (k + .92) / (dis + .55), sis = l * .30 * kisa * Math.pow(Math.sin(Math.PI * Math.min(1, t0 * .9 + .12)), .8), kes = l * .15 * kisa * Math.sin(Math.PI * Math.min(1, t1 * .9 + .1)); const p = [N[0] + dx * t0 + nx * sis, N[1] + dy * t0 + ny * sis], v = [N[0] + dx * t1 + nx * kes, N[1] + dy * t1 + ny * kes]; dizi.push(ek(p[0], p[1], kat(...p)), ek(v[0], v[1], kat(...v))); }
      dizi.push(uc); const uclu = (a, b, c) => yon > 0 ? D.push(a, c, b) : D.push(a, b, c); uclu(O, n0, M); const orta = Math.floor(dizi.length / 2); if (dis > 1) { for (let q = 0; q < dizi.length - 1; q++) uclu(q < orta ? M : M2, dizi[q], dizi[q + 1]); uclu(M, dizi[orta], M2); } else for (let q = 0; q < dizi.length - 1; q++) uclu(M, dizi[q], dizi[q + 1]);
    }
  });
  if (sap) { const w = dis ? .013 : .018, a = ek(-w, -SAP, .05), b = ek(w, -SAP, .05), c = ek(-w * .8, .02, .004), d = ek(w * .8, .02, .004); D.push(a, b, c, b, d, c); }
  const n = K.length / 3, G = new Float32Array(n * 2); // z eğimi (merkezi fark)
  for (let i = 0; i < n; i++) { const x = K[i * 3], y = K[i * 3 + 1], h = .02; if (y > -.1) { G[i * 2] = (kat(x + h, y) - kat(x - h, y)) / (2 * h); G[i * 2 + 1] = (kat(x, y + h) - kat(x, y - h)) / (2 * h); } }
  const V = new Float32Array(n * 5); for (let i = 0; i < n; i++) V.set([K[i * 3], K[i * 3 + 1], K[i * 3 + 2], G[i * 2], G[i * 2 + 1]], i * 5);
  // üst yüz +z: sarımı denetle
  for (let t = 0; t < D.length; t += 3) { const [a, b, c] = [D[t] * 3, D[t + 1] * 3, D[t + 2] * 3]; if ((K[b] - K[a]) * (K[c + 1] - K[a + 1]) - (K[b + 1] - K[a + 1]) * (K[c] - K[a]) < 0) { const q = D[t + 1]; D[t + 1] = D[t + 2]; D[t + 2] = q; } }
  return { kose: V, dizin: new Uint16Array(D), ucgen: D.length / 3 };
}

parca('agacHareket', /* glsl */`
uniform vec4 uAgac;     // ağacın yeri xyz, w: y çevresinde dönüş (rad)
uniform vec4 uAgacYut;  // tYut, süre, hasar, tohum (yutulmadıysa tYut=1e9)
uniform vec4 uAgacDelik;// yakalanma anındaki delik xyz, R
uniform vec4 uAgacHiz;  // o andaki hız, w: menzil paketi
#ifdef YUTMA
Nesne agacNesne(float kopma){ Nesne o; o.konum=uAgac.xyz; o.olcek=1.; o.donme=vec4(0,0,0,1); o.sure=uAgacYut.y*.45; o.tYut=uAgacYut.x+kopma*uAgacYut.y*.55; o.hasar=uAgacYut.z; o.tohum=uAgacYut.w; o.delikK=uAgacDelik.xyz; o.delikR=uAgacDelik.w; o.hiz=uAgacHiz.xyz; o.bayrak=0.; o.renk=vec4(1.,1.,1.,uAgacHiz.w); return o; }
#endif
vec3 agacDon(vec3 v){ float c=cos(uAgac.w),s=sin(uAgac.w); return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z); }
float agacEsinti(vec3 p,float T){ float f=dot(p.xz,uRuzgar.xy); return clamp(.45+.35*sin(T*.41-f*.16+sin(T*.17)*1.6)+.25*sin(T*.83-f*.31+p.y*.1+2.1),0.,1.); }
// p: dünya (dinlenme), e: esneklik (m). Dal ve yaprak aynı alanı okur; bağlantı kopmaz.
vec3 agacSalla(vec3 p,float e,float T){
  float g=agacEsinti(p,T)*(.4+.6*uRuzgar.w),h=.30+.17*uRuzgar.z,f=dot(p.xz,uRuzgar.xy); vec3 w=vec3(uRuzgar.x,0.,uRuzgar.y),y=vec3(-w.z,0.,w.x);
  vec3 d=w*(.085*g+.022*sin(T*1.25-f*.55+p.y*.35))+y*.024*sin(T*1.6+p.y*.6+f*.4)+vec3(0,1,0)*(.020*sin(T*2.05+dot(p,vec3(.8,.3,.9)))-.016*g);
  return d*e*h;
}
// Deliğe eğilme: R ile ölçekli, dalın esnekliği kadar.
vec3 agacCekim(vec3 p,float e,vec4 delik,out float k){ vec3 d=delik.xyz-p; float L=length(d)+1e-4,x=delik.w/L; k=1.-exp(-9.*x*x); return d/L*min(e*(.9*k+.8*x*x),L*.6); }
`);

// Köşe tarafı. Girdiler: 0 aY (konum) 1 aE (eğim) 2 iK (konum+boy) 3 iQ (dördey) 4 iV (ton,r1,r2,gök) 5 iD (esneklik,kopma,kıvrım,tür)
parca('yaprakKose', /* glsl */`
#include <agacHareket>
layout(location=0) in vec3 aY; layout(location=1) in vec2 aE; layout(location=2) in vec4 iK; layout(location=3) in vec4 iQ; layout(location=4) in vec4 iV; layout(location=5) in vec4 iD;
uniform float uYapOlcek; // LOD: az yaprak çizilirken boy çarpanı
vec4 qYay(vec3 a,vec3 b,float k){ vec3 c=cross(a,b); float d=dot(a,b); vec4 q=normalize(vec4(c,1.+d+1e-3)); return normalize(mix(vec4(0,0,0,1),q,k)); }
#ifdef UCAN
uniform vec4 uUcan; // yer y, taç yarıçapı, taç alt y, taç üst y
#endif
void yaprakYer(float T,vec4 delik,out vec3 p,out vec3 n,out vec3 kok){
  float b=iK.w*uYapOlcek,kv=iD.z,e=iD.x*4.; vec3 v=vec3(aY.xy,aY.z),g=vec3(-aE,1.);
  // kıvrım: kuruyan yaprak kenardan ve uçtan içe döner
  float cx=(kv-.25)*1.5,cy=-(.10+.55*kv*(iV.y-.25)),cz=(iV.z-.5)*.5,yerde=step(.002,iD.w); // yerde: tur>0, konum dünyada, kenarlar yukarı kıvrık
  if(yerde>.5){ float up=qdon(normalize(iQ),vec3(0,0,1)).y<0.?-1.:1.; cx=up*(.08+.55*kv); cy=up*(.03+.40*kv*iV.y); cz*=.6; } if(aY.y>-.1){ v.z+=cx*v.x*v.x+cy*v.y*v.y+cz*v.x*v.y; g.xy-=vec2(2.*cx*v.x+cz*v.y,2.*cy*v.y+cz*v.x); }
  vec4 q=normalize(iQ); vec3 k=iK.xyz; float isAgac=step(.001,iD.x);
#ifdef UCAN
  float P=9.+9.*iV.y,t0=T/P+iV.z*7.,dv=floor(t0),t=(t0-dv)*P; vec3 h=h33(vec3(float(gl_InstanceID)+.5,dv,3.7)); float a=h.x*6.2832,r=sqrt(h.y)*uUcan.y*.9; float y0=mix(uUcan.z,uUcan.w,h.z),vy=.75+.5*iV.y,tl=(y0-uUcan.x)/vy,tt=min(t,tl),fr=1.5+1.3*iV.z;
  float dn=smoothstep(tl-.5,tl,t); float sal=.42*(1.-dn); k=vec3(cos(a)*r,y0-vy*tt+.10*cos(2.*fr*tt)*(1.-dn)+.03,sin(a)*r)+vec3(uRuzgar.x,0.,uRuzgar.y)*tt*(.25+.12*uRuzgar.z)+vec3(sin(fr*tt)*cos(a*3.),0.,sin(fr*tt)*sin(a*3.))*sal;
  vec4 qs=vec4(0.,sin(a),0.,cos(a)); float eg=(1.-dn)*(.75*cos(fr*tt)); vec3 ek=vec3(-sin(a*3.),0.,cos(a*3.)); vec4 q1=vec4(ek*sin(eg*.5),cos(eg*.5)); float dy=tt*(1.3+2.*h.y); vec4 q2=vec4(0.,sin(dy),0.,cos(dy));
  vec4 yat=vec4(-.7071,0.,0.,.7071); // üst yüz yukarı
  vec3 lv=v*b,ln=normalize(g); lv=qdon(q1,qdon(q2,qdon(yat,lv))); ln=qdon(q1,qdon(q2,qdon(yat,ln))); float gor=smoothstep(0.,.35,t)*(1.-smoothstep(P-.8,P,t)); if(tl>P-1.) gor*=1.-smoothstep(P-1.6,P-.8,t);
  kok=uAgac.xyz+k; vec3 c=delik.xyz-kok; float L=length(c),x=delik.w/L; p=kok+lv*gor+c/L*min(L*.7,2.2*delik.w*x); n=ln; return;
#else
  kok=yerde>.5?k:uAgac.xyz+agacDon(k); float gs=agacEsinti(kok,T);
  if(isAgac>.5){ // sapı çevresinde titreme ve başını sallama
    float w=5.+4.5*iV.y,ga=(.05+.30*gs*gs)*(.4+.12*uRuzgar.z)*(.5+iV.z); float a=ga*sin(T*w+iV.y*40.),d=ga*.6*sin(T*w*.61+iV.z*50.)-.10*gs;
    v.y+=.34; float c=cos(a),s=sin(a); v.xz=vec2(c*v.x+s*v.z,-s*v.x+c*v.z); g.xz=vec2(c*g.x+s*g.z,-s*g.x+c*g.z); c=cos(d); s=sin(d); v.yz=vec2(c*v.y-s*v.z,s*v.y+c*v.z); g.yz=vec2(c*g.y-s*g.z,s*g.y+c*g.z);
  }
  vec3 lv=qdon(q,v*b),ln=qdon(q,normalize(g)),uy=qdon(q,vec3(0,1,0)); if(yerde<.5){ lv=agacDon(lv); ln=agacDon(ln); uy=agacDon(uy); } float kc; vec3 ck=agacCekim(kok,max(e,isAgac>.5?0.:.05),delik,kc); vec3 de=normalize(delik.xyz-kok+1e-4);
  vec4 qc=qYay(uy,de,kc*.9*(isAgac>.5?1.:.35)); lv=qdon(qc,lv); ln=qdon(qc,ln); if(isAgac>.5) kok+=agacSalla(kok,e,T); kok+=ck; p=kok+lv; n=ln;
#endif
}
void yaprakTam(float T,vec4 delik,out vec3 p,out vec3 n,out float isi,out float yok){ vec3 kok; yaprakYer(T,delik,p,n,kok); isi=0.; yok=0.;
#ifdef YUTMA
  if(uAgacYut.x<1e8||uAgacYut.z>0.){ Nesne o=agacNesne(iD.y); yut(p,n,kok,normalize(p-kok+1e-4),vec4(iV.yz,fract(iV.y*37.3+iV.z*11.),fract(iV.z*91.7)),7,o,T,delik,uDisk.xyz,isi,yok); }
#endif
}
`);

// Renk: u aya koordinatı (dip 0, uç 1), v (ton, r1, r2, gök). ge: arkadan ışık alınca görünen renk.
parca('yaprakYuz', /* glsl */`
vec3 yaprakTon(float t){ vec3 r=mix(vec3(.050,.105,.018),vec3(.18,.19,.026),smoothstep(.0,.28,t)); r=mix(r,vec3(.43,.275,.034),smoothstep(.25,.50,t)); r=mix(r,vec3(.40,.155,.024),smoothstep(.56,.76,t)); return mix(r,vec3(.150,.068,.028),smoothstep(.78,1.0,t)); }
vec3 yaprakGec(float t){ vec3 r=mix(vec3(.12,.21,.014),vec3(.42,.37,.020),smoothstep(.0,.28,t)); r=mix(r,vec3(.82,.46,.026),smoothstep(.25,.50,t)); r=mix(r,vec3(.76,.235,.016),smoothstep(.56,.76,t)); return mix(r,vec3(.22,.080,.018),smoothstep(.78,1.0,t)); }
void yaprakYuzey(vec2 u,vec4 v,bool on,out vec3 al,out vec3 ge,out float pu,out vec2 eg){
  vec2 a=vec2(abs(u.x),u.y); float px=max(length(dFdx(u)),length(dFdy(u)))+1e-5; float bs=u.x<0.?1.7:0.;
  if(u.y<-.09||(u.y<.0&&a.x<.02)){ al=mix(vec3(.17,.12,.045),vec3(.24,.09,.035),v.y); ge=al*.5; pu=.6; eg=vec2(0); return; } // sap
  // birincil damarlar
  const vec2 Y0=vec2(0.,1.),Y1=vec2(.6727,.7399),Y2=vec2(.9806,.1961); vec2 y=Y0; float an=atan(a.x,a.y+.02); y=an<.36?Y0:an<1.02?Y1:Y2; float s=dot(a,y),t=abs(a.x*y.y-a.y*y.x),uz=an<.36?1.:an<1.02?.89:.51;
  float w=.013*(1.05-s/uz)+.002,d1=smoothstep(w+px,w-px*.5,t)*min(1.,w*2./px);
  // ikinciller: balıksırtı; üçüncüller: ağ
  float c=(s-t*.95+bs*.02)*9.+v.y*3.,fc=abs(fract(c)-.5)/9.,w2=.0048,d2=smoothstep(w2+px,w2-px*.5,fc)*min(1.,w2*2./px)*smoothstep(.0,.05,t)*smoothstep(.36,.12,t); float ag=px<.02?gur(u*42.+v.yz*30.):.5; float d3=smoothstep(.10,.0,abs(ag-.5))*(1.-smoothstep(.006,.02,px))*.5;
  float n1=px<.12?gur(u*5.5+v.yz*41.):.5,n2=px<.05?gur(u*17.+v.zy*23.):.5; float ken=smoothstep(.10,.40,t)+smoothstep(.62,1.,s/uz)*.8;
  float to=v.x+(ken*.20-.07)*smoothstep(.12,.45,v.x)+(n1-.5)*.26+(n2-.5)*.10-(d1*.10+d2*.05)*step(v.x,.7); to=clamp(to,0.,1.);
  al=yaprakTon(to); ge=yaprakGec(to); float n4=px<.04?gur(u*11.+v.zy*57.):.5,leke=smoothstep(.60,.84,n4*.55+n2*.25+ken*.10+v.x*.16)*smoothstep(.25,.7,v.x); al=mix(al,vec3(.12,.055,.024),leke*.7); ge=mix(ge,vec3(.13,.040,.010),leke*.75); // kuru lekeler
  float dm=max(d1,d2*.55); al=mix(al,al*1.25+vec3(.05,.045,.01),dm*.6); ge*=1.-.55*d1-.32*d2-.14*d3; ge*=.86+.28*n2;
  if(!on){ al=mix(al,vec3(parlaklik(al))*vec3(1.05,1.,.8),.30)*1.12+.012; pu=.72; } else pu=.46+.16*n2+.12*smoothstep(.7,1.,v.x);
  float br=.9+.2*v.z; al*=br; ge*=br;
  float k=on?1.:-1.; eg=k*vec2((n2-.5)*.35,(n1-.5)*.35)*(1.-smoothstep(.02,.08,px)); eg.x+=k*d1*.25*sign(a.x*y.y-a.y*y.x); eg*=.8;
}
`);
