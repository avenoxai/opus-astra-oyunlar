// Yerdeki yapraklar: altındaki zemin gevşeyince yaprak da kalkıp deliğe akar. Ağaç modülünün yaprak programı, köşe tarafına bu ek yapılarak ikinci kez derlenir.
import { SON_G } from '../agac/agac.js'; import { GEC } from './glsl.js';
const EK = /* glsl */`
#include <zeminIz>
void zYaprak(float T,vec4 dl,out vec3 p,out vec3 n,out float isi,out float yok){yaprakTam(T,dl,p,n,isi,yok);if(uZemA.x<.5||iD.w<.002)return;vec2 z=izOku(iK.xz);float t0=min(z.x+.05+.55*iV.y,z.y+.3*iV.z);if(T<t0)return;
  vec4 dk=yolOku(t0-${GEC});Nesne o;o.konum=iK.xyz;o.olcek=1.;o.donme=vec4(0,0,0,1);o.tYut=t0;o.sure=1.25+.5*iV.z;o.hasar=0.;o.tohum=fract(iV.y*3.7);o.delikK=dk.xyz;o.delikR=abs(dk.w);o.hiz=vec3(0);o.bayrak=0.;o.renk=vec4(1,1,1,0);
  yut(p,n,iK.xyz,normalize(p-iK.xyz+1e-4),vec4(iV.yz,fract(iV.y*37.3+iV.z*11.),fract(iV.z*91.7)),7,o,T,dl,uDisk.xyz,isi,yok);isi*=.4;}
void main(){`;
export function yaprakKur(G, agac, u) {
  const A = agac.A, son = SON_G.replace('void agacSon(AYuz s){', '#include <onuAc>\nvoid agacSon(AYuz s){ if(onuAc(s.P)) discard;'), eski = G.program; let P = null;
  G.program = (o) => { if (o.ad !== 'çınar yaprak') return { bitti: () => true }; const vs = o.vs.replace('void main(){', EK).replaceAll('yaprakTam(uZaman', 'zYaprak(uZaman'); return P = eski({ ...o, ad: 'yer yaprağı', vs }); };
  try { A.programlar(son); } finally { G.program = eski; } if (!P) throw new Error('yaprak programı bulunamadı');
  const ciz = A.cizObek; A.cizObek = (p, ob, o, adet) => o.uCizM || !u.uZemA[0] ? ciz(p, ob, o, adet) : ciz(P, ob, { ...o, ...u }, adet); return P;
}
