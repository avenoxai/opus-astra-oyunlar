// Örnek deneme sayfası: Kare bloğu, ters-Z kamera, zemin ışını. Kendi sayfanı bundan türet.
import { glKur } from '../cekirdek/gl.js'; import { kareKur } from '../cekirdek/kare.js'; import * as M from '../cekirdek/mat.js';
try {
  const c = document.getElementById('tuval'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const G = glKur(c), K = kareKur(G); if (G.tersZ) G.ek.EXT_clip_control.clipControlEXT(G.ek.EXT_clip_control.LOWER_LEFT_EXT, G.ek.EXT_clip_control.ZERO_TO_ONE_EXT); // ters-Z: derinlik temizle 0, test GREATER
  const P = G.program({ ad: 'bos', fs: `#include <Kare>
#include <ortak>
#include <derinlik>
in vec2 vUv; out vec4 o; void main(){ vec3 y=pikselYon(vUv); vec3 r=mix(vec3(.9,.6,.4),vec3(.2,.35,.7),smoothstep(-.1,.6,y.y)); if(y.y<0.){ vec3 p=uKam.xyz-y*uKam.y/y.y; r=vec3(.5)*mix(.4,1.,mod(floor(p.x*10.)+floor(p.z*10.),2.)); } o=vec4(pow(r,vec3(1./2.2)),1.); }` });
  const kare = (t) => {
    const T = t / 1000, goz = [Math.sin(T * .2) * .6, .35, Math.cos(T * .2) * .6], uG = M.mBak(goz, [0, .05, 0], [0, 1, 0]), uI = M.mBakis(40 * Math.PI / 180, W / H, .01, G.tersZ), uGI = M.mCarp(uI, uG);
    K.ata('uG', uG).ata('uI', uI).ata('uGI', uGI).ata('uGIt', M.mTers(uGI)).ata('uGI0', uGI).ata('uKam', [...goz, .01]).ata('uEkran', [W, H, 1 / W, 1 / H]).ata('uZaman', [T, T - 1 / 60, T, 0]).yukle();
    G.gecis(P, {}, null); window.durum = { cap_m: 0, yutulan: 0 }; window.hazir = true; requestAnimationFrame(kare);
  }; requestAnimationFrame(kare);
} catch (e) { console.error(e.stack || e); window.hazir = true; }
