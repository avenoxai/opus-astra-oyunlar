// Her ışın ilk katı yüzeyde sonlanır. İç hacimde, sadece gün ışığını
// gören noktalar tozu parlatır. Hesap kenarları bozmadan küçültülür.
import * as THREE from 'three';
import { Gecis } from '../../referans/tebesir/src/cekirdek/motor.js';

export function huzmeKur(b,hedef) {
  const u = {
    ...b.isik.U, uKam:b.U.uKam,
    derinlik: {value:hedef.depthTexture},
    gorus: {value:new THREE.Vector4()},
    uzak: {value:0}
  };
  const rt = new THREE.WebGLRenderTarget(16,16,{
    depthBuffer:false,
    minFilter:THREE.LinearFilter, magFilter:THREE.LinearFilter
  });
  const gec = new Gecis(`
    precision highp float;
    precision highp int;
    in vec2 vUv;
    out vec4 o;
    uniform sampler2D derinlik;
    uniform vec4 gorus;
    uniform float uzak;
    uniform vec3 uKam;
    ${b.isikGLSL}
    void main() {
      float z = texture(derinlik,vUv).r;
      float mesafe = gorus.z*gorus.w/(gorus.w-z*(gorus.w-gorus.z));
      vec3 v = vec3((vUv-.5)*gorus.xy,-1.);
      int adet=gAy>0.?32:14;
      float aralik = min(mesafe,uKam.z)/float(adet);
      float ras = fract(52.9829*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
      float toplam = 0.,kat=0.;
      for (int i=0; i<adet; i++) {
        vec3 p = uKam+v*(float(i)+ras)*aralik;
        if (p.x < -4.) break;
        float g = gunesHizli(p);
        toplam += g;
        if(gAy>0.)kat+=.23*gUstCam(p)*mix(1.,.35,uzak);
        if(gAy>0.&&g>.0001){
          // Havadaki tozun yoğunluğu ve geçtiği camın izi ay ışığında ayrılır.
          float dis=(-4.18-p.x)/gYon.x;
          vec2 w=p.zy+dis*gYon.zy;
          vec2 uv=(w-vec2(1.6,.95))/vec2(7.2,1.8);
          vec2 cam=textureLod(gCam,uv,2.).rg;
          float gorus=exp(-.21*max(0.,p.x+3.84));
          float ac=.34+.66*smoothstep(1.06,2.59,w.y);
          float kol=pow(.5+.5*cos(5.65*(w.x+1.97*w.y)),3.);
          kat+=g*gorus*ac*(.84+.84*cam.r-.33*cam.g+.66*kol);
        }
      }
      float isik = (toplam/float(adet))*clamp(mesafe*.125,0.,1.);
      float yon = max(0.,dot(normalize(v),gYon));
      float ay=(kat/float(adet))*clamp(mesafe*.15,0.,1.);
      o = vec4(isik*(.9+.2*yon),clamp(mesafe*.12,0.,1.),ay,1.);
    }
  `,u);
  return {
    doku:rt.texture,
    ciz(kam,uzak) {
      u.uzak.value=uzak;
      u.derinlik.value=hedef.depthTexture;
      const f = 2*Math.tan(kam.fov*Math.PI/360);
      u.gorus.value.set(f*kam.aspect,f,kam.near,kam.far);
      const w = Math.max(2,hedef.width>>2), h = Math.max(2,hedef.height>>2);
      if (rt.width!==w || rt.height!==h) rt.setSize(w,h);
      gec.ciz(b.r,rt);
    },
    kapat(){ rt.dispose(); gec.m.dispose(); }
  };
}
