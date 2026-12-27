import * as THREE from 'three';
import { Gecis } from '../../referans/tebesir/src/cekirdek/motor.js';

// Filmin pozlama eğrisi. Tahtada azalan ışığı karanlıkta gözün alışacağı
// mavi bir düzenle birleştiriyoruz. Mercek ışığı parlaklığın kendisinden.
export function renkKur(hedef,huzme) {
  const u = {
    t: { value: hedef.texture },
    saat: { value: 0 },
    gece: { value: 0 },
    ay: { value: 0 },
    uzak: { value: 0 },
    hava: { value: huzme.doku },
    der: { value: hedef.depthTexture },
    kay: { value: new THREE.Vector2() }
  };
  const son = new Gecis(`
  precision highp float;
  in vec2 vUv;
  out vec4 o;
  uniform sampler2D t, hava, der;
  uniform vec2 kay;
  uniform float saat, gece, uzak, ay;
  vec3 egri(vec3 x) {
    vec3 a = x*x, b = a*a;
    return 15.5*b*a - 40.14*b*x + 31.96*b - 6.868*a*x + .4298*a + .1191*x - .00232;
  }
  vec3 ton(vec3 c) {
    const mat3 M = mat3(.842479,.042328,.042376,.078433,.878468,.078434,.079224,.079166,.879143);
    const mat3 I = mat3(1.196879,-.052897,-.052972,-.098021,1.151903,-.098043,-.099030,-.099030,1.151073);
    c = M*max(c,vec3(1e-9));
    c = egri(clamp((log2(c)+12.47393)/16.5,0.,1.));
    float l = dot(c,vec3(.2126,.7152,.0722));
    return pow(max(I*(l+1.25*(c-l)),0.),vec3(2.2));
  }
  float rn(vec2 p){
    vec3 q = fract(vec3(p.xyx)*.1031);
    q += dot(q,q.yzx + 33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main() {
    vec2 d = vUv-.5, uv = vUv-kay;
    float kenar = dot(d,d)*2.;
    vec3 c = textureLod(t,uv,0.).rgb;
    vec2 tx = 1./vec2(textureSize(t,0));
    if (uzak>.025) {
      float z = texture(der,uv).r;
      float D = .08*35./(35.-z*34.92);
      float odak = max(0.,1./D - 1./(2.65*exp(1.05*uzak)));
      float lod = clamp(1.2*log2(1.+4.*odak),0.,2.5);
      vec3 yumusak = textureLod(t,uv+vec2(tx.x,0.)*.58,lod).rgb
                    +textureLod(t,uv-vec2(tx.x,0.)*.58,lod).rgb
                    +textureLod(t,uv+vec2(0.,tx.y)*.58,lod).rgb
                    +textureLod(t,uv-vec2(0.,tx.y)*.58,lod).rgb;
      c = mix(c,yumusak*.25,smoothstep(.025,.18,uzak)*mix(.64,1.,smoothstep(.2,1.2,lod)));
    }
    vec3 yum = textureLod(t,uv,2.).rgb;
    vec3 genis = textureLod(t,uv,4.5).rgb;
    vec3 halo = textureLod(t,uv,6.5).rgb;
    float ritim = 1.+.017*sin(saat*.46)+.009*sin(saat*.17+.3);
    vec3 parilti=mix(vec3(1.,.84,.67),vec3(.72,.90,1.19),ay);
    c += (.038*yum+.039*genis+.063*halo)*mix(.55,1.,uzak)*parilti;
    if(ay>0.){
      float sicak=max(0.,genis.r-.79*genis.b)*.072+max(0.,halo.r-.66*halo.b)*.109;
      c+=vec3(1.,.39,.085)*sicak*ay;
    }
    vec2 ne = vec2(tx.x,-tx.y)*5.;
    vec3 tum = texture(hava,uv).rgb*2. + texture(hava,uv+ne).rgb + texture(hava,uv-ne).rgb
             + texture(hava,uv+ne*vec2(1.,-1.)).rgb + texture(hava,uv-ne*vec2(1.,-1.)).rgb;
    tum /= 6.;
    vec3 buhar = vec3(.048,.031,.016) * tum.x * mix(.31,1.,uzak);
    vec3 sacilma=vec3(.024,.119,.244)*tum.b*mix(.187,1.,uzak);
    c = c*(1.-.12*tum.y) + mix(buhar,sacilma,ay) +
      mix(vec3(.0045,.0041,.0035),vec3(.00073,.00167,.00461),ay)*tum.y;
    c += (.0021+.004*uzak)*mix(vec3(1.,.76,.56),vec3(.089,.31,.85),ay)*(.3+.7*(1.-vUv.x));
    c *= (1.-mix(.39,.57,uzak)*smoothstep(.04,.95,kenar))*ritim;
    vec3 gun = ton(c*1.36);
    vec3 aksam = (vec3(.0025,.006,.009) + .26*gun*vec3(.49,.61,1.))*(.95-.43*kenar);
    vec3 renk = mix(gun,aksam,gece);
    renk = mix(12.92*renk, 1.055*pow(max(renk,vec3(1e-7)),vec3(1./2.4))-.055, step(.0031308,renk));
    float tohum = mod(floor(saat*24.),173.);
    vec2 p = gl_FragCoord.xy;
    float film = rn(p+.37*tohum)+rn(p*.72+11.4*tohum)-1.;
    float dokulu = rn(p-11.)-.5;
    renk += (film*.020+dokulu*.023)*(1.-.45*gece);
    o = vec4(clamp(renk,0.,1.),1.);
  }`, u);
  return {
    ciz(r, rt, t, uzak, gece, dx, dy,ay) {
      u.saat.value = t;
      u.der.value = hedef.depthTexture;
      u.gece.value = gece;
      u.ay.value=ay;
      u.uzak.value = uzak;
      u.kay.value.set(dx,dy);
      son.ciz(r, rt);
    },
    kapat(){ son.m.dispose(); }
  };
}
