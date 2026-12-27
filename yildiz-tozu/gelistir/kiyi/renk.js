import { Gecis } from '../../referans/tebesir/src/cekirdek/motor.js';

// HDR yansımalar ve lambalardan mercek parıltısı. Ton eğrisi, filmin AgX uyarlamasından.
export function renkKur(hedef,b) {
  const u={
    t:{value:hedef.texture},
    saat:b.U.uTa,
    gecis:b.gok.uGecis
  };
  return new Gecis(`
  precision highp float;
  in vec2 vUv;
  out vec4 o;
  uniform highp sampler2D t;
  uniform float saat, gecis;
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
    vec2 p=vUv-.5;
    vec2 texel=1./vec2(textureSize(t,0));
    vec3 c=textureLod(t,vUv,0.).rgb;
    vec3 yakin=textureLod(t,vUv,1.1).rgb;
    vec3 ince=textureLod(t,vUv,2.6).rgb;
    vec3 orta=textureLod(t,vUv,4.2).rgb;
    vec3 genis=textureLod(t,vUv,6.5).rgb;
    vec3 haleler=vec3(1.,.91,.81)*(.08*ince+.091*orta+.094*genis);
    c=mix(c,yakin,.115)+haleler;
    c*=1.-.39*smoothstep(.05,.53,dot(p,p));
    vec3 renk=ton(c*mix(1.60,1.54,gecis))+vec3(.00092,.0016,.0038);
    renk=mix(12.92*renk,1.055*pow(max(renk,vec3(1e-7)),vec3(1./2.4))-.055,step(.0031308,renk));
    float tohum=mod(floor(saat*24.),173.);
    float film=rn(gl_FragCoord.xy+.37*tohum)+rn(gl_FragCoord.xy*.72+11.4*tohum)-1.;
    renk+=film*.011+(rn(gl_FragCoord.xy-11.)-.5)*.008;
    o=vec4(clamp(renk,0.,1.),1.);
  }`,u);
}
