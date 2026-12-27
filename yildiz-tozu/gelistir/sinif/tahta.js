// Tahtanın el değmemiş katı. Yeni yazılar ayrı çizildiği için bu malzeme
// ancak mercek değiştiğinde yeniden ışıklandırılır.
import * as THREE from 'three';
import { TAHTA as A } from './olcu.js';
import { yuzeyYap, TOZ_EN } from './yuzey.js';
import { cerceveKur } from './cerceve.js';
import { gurultu, isik } from '../../referans/tebesir/src/cekirdek/glsl.js';

export function tahtaKur(b) {
  const en = A.x1 - A.x0, boy = A.y1 - A.y0;
  const h = b.motor.w * b.motor.h < 920000 ? 768 : 1024;
  const y = yuzeyYap(b, 3 * h, h);
  const u = {
    ...b.isik.U,
    uKam: b.U.uKam,
    uYeni: { value: .78 },
    izler: { value: y.texture }
  };

  const g = new THREE.PlaneGeometry(en, boy);
  g.translate(0, (A.y0 + A.y1) * .5, A.z);
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: u,
    vertexShader: `
      out vec3 wp;
      out vec2 q;
      void main() {
        wp = position;
        q = uv;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      precision highp float;
      precision highp int;
      uniform vec3 uKam;
      uniform sampler2D izler;
      in vec3 wp;
      in vec2 q;
      out vec4 o;
      ${b.isikGLSL}
      ${gurultu}
      ${isik}

      // Oluk ve ahşap kenar güneş hizasından bakınca boyaya taşar.
      float acik(vec2 xy, float piksel) {
        vec2 kesim = xy + gYon.xy / gYon.z * ${(A.cerceveZ - A.z).toFixed(3)};
        vec2 ac = min(kesim - vec2(${A.x0}, ${A.y0}), vec2(${A.x1}, ${A.y1}) - kesim);
        return smoothstep(-piksel, piksel, ac.x) * smoothstep(-piksel, piksel, ac.y);
      }

      void main() {
        vec2 p = wp.xy;
        vec3 v = normalize(uKam - wp);
        vec4 y = texture(izler, q);
        vec2 kenar = min(q, 1.-q) * vec2(${en.toFixed(3)}, ${boy.toFixed(3)});
        float ao = 1.-.46*exp(-min(kenar.x,kenar.y)/.021);
        float mm = max(length(dFdx(p)),length(dFdy(p)));
        float d = abs(abs(p.x)-.7);
        float yarik = 1. - smoothstep(.0002,.00095+mm*.65,d);
        float dudak = exp(-pow(abs(d-.0018)/(.0011+mm*.18),2.));
        float eski = y.r*y.r*${TOZ_EN.toFixed(3)};
        float iz = y.g*2.-1.;
        float pul = dg2(p*480.)*.54 + dg2(p*190.)*.46;
        float tane = rast(ivec2(floor(p*2700.)));
        float toz = clamp(eski*(.53+12.*eski) + .017*yarik + .007*dudak,0.,.7);
        toz *= .60+.52*pul+.27*tane;
        vec3 boya = vec3(.0145,.027,.026)*(.69+.64*y.a)*(.88+.23*pul);
        boya += max(iz,0.)*vec3(.038,.046,.043);
        boya *= 1.-.45 * max(-iz,0.);
        vec3 c = mix(boya, vec3(.78,.77,.72),toz);
        c *= 1.-.75*yarik;

        vec3 n = normalize(vec3(.009*(dg2(p*3.1)-.5),.012*(dg2(p*3.3+5.)-.5),1.));
        float g = acik(p, .0007+mm*.45) * gPencere(wp, gYari());
        vec3 giren = g * gRenk * gGun;
        vec3 L = c * (ortam(wp,n)*ao + giren * max(dot(gYon,n),0.) * .31831);
        float pu = mix(.61,.48,y.a) - .1*max(-iz,0.);
        vec3 r = reflect(-v,n);
        float f = .030 + .97*pow(1.-max(dot(n,v),0.),5.);
        vec3 parilti = .17 * pbr(n,v,gYon,vec3(0.),0.,pu,giren);
        parilti += f*.40*pencereYansi(wp,r,pu+.13);
        parilti += (f+.012)*ortam(wp,r)*vec3(.56,.72,.74);
        L += parilti * (1.-.75*yarik) * ao * (1.-toz);
        L += mix(vec3(.0012,.0036,.0042),vec3(.00059,.0026,.0057),gAy) * ao * (.74 + .5*y.a);
        o = vec4(max(L,0.),1.);
      }`
  });
  const tahta = new THREE.Mesh(g,m);
  tahta.renderOrder = -5;
  b.sahne.add(tahta, ...cerceveKur(b,u));
  return y;
}
