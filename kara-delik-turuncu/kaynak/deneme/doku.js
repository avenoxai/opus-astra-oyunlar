// Doku denemesi: ızgara, yakın plan ışıklı numuneler, küre+düzlem sahnesi. Görünümler `liste` sırasıyla saniyede bir değişir.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import { dokuKur, MALZEME } from '../doku/doku.js'; import SECIM from '../doku/deneme-secim.json';
try {
  const c = document.getElementById('tuval'), W = c.width = Math.round(innerWidth * devicePixelRatio), H = c.height = Math.round(innerHeight * devicePixelRatio);
  const G = glKur(c); kareKur(G); G.olcAcik = true; const tel = innerWidth < 700, t0 = performance.now(), D = dokuKur(G, { boyut: tel ? 512 : 1024, bekle: !tel }); let kareSay = 0; // telefonda kareye bölünmüş üretim denenir
  const y = document.createElement('canvas'); y.width = W; y.height = H; y.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'; document.body.appendChild(y); const x2 = y.getContext('2d');
  const yaz = (s, x, y, b = 15) => { x2.font = `600 ${b}px sans-serif`; x2.fillStyle = 'rgba(0,0,0,.65)'; x2.fillRect(x, y, x2.measureText(s).width + 10, b + 7); x2.fillStyle = '#fff'; x2.fillText(s, x + 5, y + b + 1); };
  const ORTAM = `#include <ortak>
#include <doku>
const vec3 GI=vec3(1.,.78,.52)*8.;uniform vec3 uGun;
vec3 gok(vec3 d,float r){float u=d.y;vec3 c=mix(vec3(1.15,.80,.52),vec3(.30,.48,.85),smoothstep(-.05-.3*r,.55+.3*r,u));c=mix(c,vec3(.20,.17,.13),smoothstep(.05+.35*r,-.06-.35*r,u));float g=max(dot(d,uGun),0.);c+=vec3(1.,.6,.3)*(.8*pow(g,mix(24.,3.,r))+.4*pow(g,4.));return c;}
vec3 ort(vec3 n){return mix(vec3(.26,.21,.16),mix(vec3(.62,.60,.62),vec3(.55,.68,.95),max(n.y,0.)),smoothstep(-.8,.7,n.y))*.95;}
vec3 golgele(vec3 N,vec3 V,vec3 al,float r,float ao,float metal,float golge){vec3 f0=mix(vec3(.04),al,metal),yd=al*(1.-metal);vec3 R=reflect(-V,N);float nv=abs(dot(N,V))+1e-3;
  return isikla(N,V,uGun,yd,f0,r)*GI*golge+ort(N)*yd*ao+gok(R,r)*ortamBRDF(f0,r,nv)*mix(ao,1.,.25*metal);}
vec3 ton(vec3 x){x*=.52;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}`;
  const izgara = G.program({ ad: 'izgara', fs: `${ORTAM}
in vec2 vUv;out vec4 o;void main(){vec2 q=vec2(vUv.x*9.,(1.-vUv.y)*4.);ivec2 i=ivec2(q);int k=i.y*9+i.x;vec2 f=fract(q);f.y=1.-f.y;vec2 k2=vec2(${W}./9.,${H}./4.);vec2 m=f*k2/k2.x/uMalzeme[k].x;vec3 a,n;float r,ao,h;dokuOku(k,m,a,n,r,ao,h);o=vec4(pow(a*mix(.55,1.,ao),vec3(1./2.2)),1.);if(min(f.x*k2.x,f.y*k2.y)<2.)o=vec4(0,0,0,1);}` });
  // sekme 0: ışıklı, 1: çıplak albedo, 2: normal, 3: pürüz/ao/yükseklik
  const yakin = G.program({ ad: 'yakin', fs: `${ORTAM}
uniform int uK[6];uniform float uOlcek;uniform int uTur;in vec2 vUv;out vec4 o;void main(){vec2 px=vec2(gl_FragCoord.x,gl_FragCoord.y);vec2 q=vec2(vUv.x*3.,(1.-vUv.y)*2.);ivec2 i=ivec2(q);int k=uK[i.y*3+i.x];vec2 f=fract(q);f.y=1.-f.y;vec2 k2=vec2(${W}./3.,${H}./2.);vec2 m=f*k2*uOlcek/${D.boyut}./uMalzeme[k].x;
  vec3 a,n;float r,ao,h;dokuOkuR(k,m,a,n,r,ao,h);vec2 mm=px*uOlcek/${D.boyut}./uMalzeme[k].x;dokuAyrinti(k,m,dFdx(mm),dFdy(mm),a,n,r);
  vec3 N=normalize(vec3(n.x,n.z,-n.y)),V=normalize(vec3((.5-f.x)*.5,1.,(f.y-.5)*.5+.35));vec3 c=ton(golgele(N,V,a,r,ao,uMalzeme[k].w,smoothstep(0.,.25,ao+.1)));
  if(uTur==1)c=pow(a,vec3(1./2.2));if(uTur==2)c=n*.5+.5;if(uTur==3)c=vec3(r,ao,h);o=vec4(c,1.);if(min(f.x*k2.x,f.y*k2.y)<2.)o=vec4(0,0,0,1);}` });
  const sahne = G.program({ ad: 'sahne', fs: `${ORTAM}
uniform int uK[7];in vec2 vUv;out vec4 o;const vec3 O=vec3(0.,.46,1.75);
vec3 mrk(int i){return vec3((float(i)-2.)*.46,.2,0.);}
float kure(vec3 p,vec3 d,vec3 c,float r){vec3 q=p-c;float b=dot(q,d),e=dot(q,q)-r*r,h=b*b-e;return h<0.?-1.:-b-sqrt(h);}
float gol(vec3 p){float g=1.;for(int i=0;i<5;i++){vec3 q=mrk(i)-p;float t=dot(q,uGun);if(t>0.){float d=length(q-uGun*t)-.2;g=min(g,smoothstep(-.012*t-.002,.012*t+.002,d));}}return g;}
void main(){vec2 s=(vUv*2.-1.)*vec2(${(W / H).toFixed(4)},1.);vec3 d=normalize(vec3(s*.42+vec2(0,-.13),-1.));float t=1e9;int id=-1;vec3 N=vec3(0,1,0);
  float tz=-O.y/d.y;if(d.y<0.){t=tz;id=5;}float td=(-.62-O.z)/d.z;if(td<t&&td>0.){t=td;id=6;N=vec3(0,0,1);}
  for(int i=0;i<5;i++){float h=kure(O,d,mrk(i),.2);if(h>0.&&h<t){t=h;id=i;N=normalize(O+d*h-mrk(i));}}
  if(id<0){o=vec4(ton(gok(d,.0)),1.);return;}vec3 p=O+d*t,V=-d;int k=uK[id];vec3 a,n;float r,ao,h;dokuOkuUc(k,id<5?p-mrk(id)*vec3(1,1,1)+float(id)*.13:p,N,a,n,r,ao,h);
  float oc=1.;if(id==5)for(int i=0;i<5;i++){vec3 q=mrk(i)-p;float l=length(q);oc*=1.-.9*max(0.,q.y/l)*.04/(l*l);}if(id<5)oc=.55+.45*smoothstep(-1.,.4,N.y);
  o=vec4(ton(golgele(n,V,a,r,ao*oc,uMalzeme[k].w,gol(p+N*.002))),1.);}` });
  const gYak = [-.70, .40, -.58]; const g0 = [-.62, .38, .5], gl_ = Math.hypot(...g0), uGun = g0.map(v => v / gl_), no = (a) => MALZEME.findIndex(m => m.ad === a); let sira = 0; addEventListener('keydown', (e) => { if (e.code === 'KeyN') sira++; }); let son = -1, ilk = 0, say = 0;
  const kare = (t) => {
    ilk = ilk || t; const v = Math.min(SECIM.liste.length - 1, sira), S = SECIM.liste[v];
    const ks = S.k ? S.k.map(a => typeof a === 'number' ? a : no(a)) : null;
    if (S.tur === 'izgara') G.gecis(izgara, { ...D.uniform, uGun }, null); else if (S.tur === 'sahne') G.gecis(sahne, { ...D.uniform, uGun, uK: ks }, null); else G.gecis(yakin, { ...D.uniform, uGun: gYak, uK: ks, uOlcek: S.olcek || 1, uTur: S.goster || 0 }, null);
    if (v !== son) { son = v; x2.clearRect(0, 0, W, H);
      if (S.tur === 'izgara') MALZEME.forEach((m, i) => yaz(`${i} ${m.ad}`, (i % 9) * W / 9 + 4, Math.floor(i / 9) * H / 4 + 4, 14)); else if (S.tur === 'sahne') yaz(S.k.join('  '), 8, 8); else ks.forEach((k, i) => yaz(`${k} ${MALZEME[k] ? MALZEME[k].ad : 'ayrinti'}`, (i % 3) * W / 3 + 6, Math.floor(i / 3) * H / 2 + 6)); }
    G.olcTopla(); if (++say === 20) { window.dokuSure = G.sureler; } window.durum = { cap_m: 0, yutulan: 0, derle: D.sure.derle, toplam: D.sure.toplam }; window.hazir = true; requestAnimationFrame(kare);
  };
  // ilk kareden önce kartın üretimi gerçekten bitirmesini bekle ve süreyi yaz
  const cit = G.gl.fenceSync(G.gl.SYNC_GPU_COMMANDS_COMPLETE, 0); G.gl.flush();
  const bekle = () => { G.olcTopla(); if (!D.ilerle(3)) { kareSay++; return requestAnimationFrame(bekle); } if (G.gl.clientWaitSync(cit, 0, 0) === G.gl.TIMEOUT_EXPIRED) return setTimeout(bekle, 4); const top = performance.now() - t0; setTimeout(() => { G.olcTopla(); const s = SUR(); console.warn(`doku: ${D.boyut}, ${kareSay} kare, derleme ${D.sure.derle.toFixed(0)} ms, js cizim ${D.sure.cizim.toFixed(0)} ms, kart bitis ${top.toFixed(0)} ms; ${s}`); requestAnimationFrame(kare); }, 60); };
  const topla = {}; const eski = G.olc; const SUR = () => { const e = Object.entries(G.sureler); return `toplam ${e.reduce((a, [, v]) => a + v.son, 0).toFixed(0)} ms: ` + e.map(([k, v]) => `${k}=${v.son.toFixed(1)}`).join(', '); }; bekle();
} catch (e) { console.error(e.stack || e); window.hazir = true; }
