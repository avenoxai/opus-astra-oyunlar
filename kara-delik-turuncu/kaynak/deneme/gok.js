// Gökyüzü denemesi: deniz + uzak tepeler. Sahneler D tuşuyla sırayla.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js';
import { gokKur } from '../gok/gok.js';
try {
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const G = glKur(c), K = kareKur(G); if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT);
  const t0 = performance.now(), Gk = gokKur(G, { kalite: W < 1000 ? 0 : 1 });
  const P = G.program({ ad: 'gok-deneme', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
#include <gok>
#include <gokkup>
uniform float uPoz,uKupBak;in vec2 vUv;out vec4 o;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
float sirt(float a,float s){return fbm(vec2(a*s,s*3.7),6);}
void main(){
 vec2 ek=(vUv*2.-1.)/vec2(uI[0][0],uI[1][1]);vec3 r,y=normalize(vec3(uG[0][0],uG[1][0],uG[2][0])*ek.x+vec3(uG[0][1],uG[1][1],uG[2][1])*ek.y-vec3(uG[0][2],uG[1][2],uG[2][2]));float az=atan(y.x,-y.z),h=uKam.y+1.6;vec3 L=uGunes.xyz;
 if(uKupBak>.5&&vUv.y<.3){r=gokKup(normalize(vec3(cos(vUv.x*6.28),(vUv.y/.3-.5)*2.,sin(vUv.x*6.28))),floor(vUv.x*6.)/5.);}
 else{
 r=gokRengi(y);vec4 bl=gokBulut(y);r+=gunesDiski(y)*bl.a*bl.a;
 if(h<20000.){
  if(y.y<0.){float t=h/-y.y;vec3 p=uKam.xyz+y*t;
   vec2 e=vec2(0);float a=1.,f=.35;vec2 q=p.xz;float so=1./(1.+t*.0025);for(int i=0;i<6;i++){float ph=float(i)*1.7;vec2 d=vec2(cos(ph),sin(ph));e+=(vec2(gur(q*f+d*uZaman.x*.6),gur(q*f+41.-d*uZaman.x*.5))-.5)*a*min(1.,40./(t*f*.12+1.));f*=1.9;a*=.86;}
   vec3 N=normalize(vec3(e.x*.22,1.,e.y*.22)),V=-y,R=reflect(y,N);R.y=abs(R.y)+.01;R=normalize(R);float F=.02+.98*pow(1.-max(dot(N,V),0.05),5.);F=min(F,.75);
   float pr=mix(.12,.38,1.-so);vec3 su=mix(gokKup(R,pr),gokRengiYalin(R),.4*so)*F+vec3(.010,.030,.036)*shIsik(uSH,vec3(0,1,0));
   vec3 Hh=normalize(V+L);float nh=max(dot(N,Hh),0.),rg=mix(.018,.05,1.-so);su+=uGunesI.rgb*D_ggx(nh,rg)*.25*(.02+.98*pow(1.-max(dot(V,Hh),0.),5.))*step(0.,L.y)/max(.15,dot(N,V)*4.);
   r=hava(su,uKam.xyz,p);}
  for(int k=3;k>=0;k--){float D=float[4](1400.,3200.,7000.,15000.)[k],hg=float[4](26.,95.,210.,430.)[k];float n=sirt(az,float[4](7.,6.,5.,4.)[k]);float mask=smoothstep(.40,.72,gur(vec2(az*1.4,float(k)*9.+2.)));
   float yk=(n*1.3-.1)*hg*mask;if(k<2)yk+=step(.52,h12(vec2(floor(az*D*.06),3.)))*mask*(5.+9.*h12(vec2(floor(az*D*.06),7.)));if(k==1&&mask>.5){float c1=abs(fract(az*3.)-.5)*D/3.;yk+=c1<14.?sqrt(196.-c1*c1)*1.1+12.:0.;float c2=min(abs(c1-24.),abs(c1-33.));yk+=c2<1.4?46.:0.;}
   float yy=-1.6+yk;vec2 dd=normalize(y.xz);float t=D/length(y.xz);vec3 p=uKam.xyz+y*t;if(p.y<yy&&p.y>-1.6&&yk>1.){vec3 N=normalize(vec3(-dd.x,.6,-dd.y));vec3 al=vec3(.09,.085,.07);vec3 q=al*(shIsik(uSH,N)+uGunesI.rgb/PI*max(0.,dot(N,L)));if(uGunesI.w>.3&&k<3){vec2 w=floor(vec2(az*D*.12,p.y*.18));q+=vec3(1.,.62,.28)*.22*step(.86,h12(w+float(k)))*uGunesI.w;}r=hava(q,uKam.xyz,p);}}
 }}
 r=aces(r*uPoz*.8);r=pow(r,vec3(1./2.2));o=vec4(r+(ign(gl_FragCoord.xy,uZaman.w)-.5)/255.,1.);}` });
  const D = Math.PI / 180, yon = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D)];
  // [güneş yüksekliği, kamera yüksekliği m, bakış azimutu, bakış yüksekliği, fov, küp göster]
  const SAHNE = [[14, 4, 250, 13, 50], [5, 4, 254, 11, 50], [1, 4, 256, 11, 50], [-1.5, 4, 262, 13, 55], [-4, 4, 265, 14, 55], [-12, 4, 190, 20, 60], [2, 100000, 262, -12, 50], [14, 4, 118, 17, 45], [-1.5, 4, 85, 14, 55], [14, 4, 250, 60, 75, 1], [3, 5500, 262, -3, 60], [40, 300000, 230, -24, 60]];
  let kare0 = 0, no = -1, ilk = 0, el = 14; let istek = 0; addEventListener('keydown', e => { if (e.code === 'KeyD' && !e.repeat) istek++; });
  window.gokSahne = SAHNE; G.olcAcik = true;
  const kare = () => {
    const sn = (performance.now() - ilk) / 1000, i = Math.min(SAHNE.length - 1, istek), s = SAHNE[i], yeni = i !== no; no = i;
    const gun = yon(250, s[0]), goz = [0, s[1], 0], f = s[4] * D, bak = M.topla(goz, yon(s[2], s[3])), uG = M.mBak(goz, bak, [0, 1, 0]), uI = M.mBakis(f, W / H, .1, G.tersZ), uGI = M.mCarp(uI, uG);
    const T = 40 + sn, I = Gk.guncelle({ T, gunes: gun, kamYukseklik: s[1] + 1.6, piksel: f / H, hemen: yeni });
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uKam', [...goz, .1]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, T, kare0++]).ata('uGunes', [...gun, .0047]).ata('uGunesI', [...I.gunes, I.gece]); I.sh.forEach((v, q) => K.ata('uSH', [...v, 0], q * 4)); K.yukle();
    G.olc('sahne', () => G.gecis(P, { ...Gk.uniformlar(), uPoz: I.pozlama, uKupBak: s[5] ? 1 : 0 }, null)); G.olcTopla();
    window.durum = { cap_m: 0, yutulan: i, sureler: G.sureler, kurulum: window.kurulum };
    if (!ilk) { ilk = performance.now(); window.kurulum = Math.round(ilk - t0); }
    window.hazir = true; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
