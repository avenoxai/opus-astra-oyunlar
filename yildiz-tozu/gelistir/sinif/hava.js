// Yalnız ışığın içindeki zerrecikler görünür. Aynı pencere hesabı hem
// köşe gölgelendiricisinde hem de tahtanın üzerinde kullanılır.
import * as THREE from 'three';

export function havaKur(b) {
  const N = 8400, g = new THREE.BufferGeometry();
  const konum = new Float32Array(N*3);
  const tohum = new Float32Array(N*4);
  const rast = b.yazi.rastgele(1892);
  for (let i=0; i<N; i++) {
    konum[i*3]   = rast();
    konum[i*3+1] = rast();
    konum[i*3+2] = rast() * (i < N*.35 ? .40 : 1);
    for (let j=0; j<4; j++) tohum[i*4+j] = rast();
  }
  g.setAttribute('position', new THREE.BufferAttribute(konum,3));
  g.setAttribute('ras', new THREE.BufferAttribute(tohum,4));

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      ...b.isik.U, ...b.U, kay: {value: new THREE.Vector2()},
      uzak:{value:0}, gece:{value:0}
    },
    vertexShader: `
      precision highp float;
      precision highp int;
      in vec4 ras;
      uniform float uTa, uzak, gece;
      uniform vec2 kay, uEkran;
      ${b.isikGLSL}
      flat out vec2 isil;
      flat out vec3 ton;
      flat out float isaret;
      void main() {
        float t = uTa, faz = 6.283 * ras.x;
        vec3 a = fract(position + vec3(.0009+.002*ras.w,-.003*ras.x,-.001*ras.y)*t);
        vec3 p = vec3(-3.95,.12,.11) + a*vec3(7.9,3.12,7.36);
        vec3 r = sin(vec3(.43,.25,.37)*t + vec3(.6,2.8,9.63)*faz);
        p += r*vec3(.039,.051,.025) + .014*sin(3.0*r + faz);
        vec4 q = projectionMatrix*viewMatrix*vec4(p,1.);
        isil = vec2(0.);
        if (q.w < .15 || any(greaterThan(abs(q.xy),vec2(q.w*1.03)))) {
          gl_PointSize = 1.; gl_Position = vec4(2.); gl_Position.z = 3.; return;
        }
        float lamba=(1.-smoothstep(.12,.87,length(p-G_KURE)))*gAy;
        float ust=0.;
        if(gAy>0.)ust=gUstCam(p)*gAy;
        float g = max(max(gunesHizli(p),lamba),ust) * (1.-gece);
        float fade = smoothstep(.17,.53,q.w) * smoothstep(0.,.075,p.z-.06);
        fade *= 1.-smoothstep(.74,.99,1.-p.y*.25) * uzak;
        float optik = clamp((1./q.w-.29)*2.,0.,9.);
        float tane = .74 + 1.18*pow(ras.z,3.);
        float r2 = optik*optik + tane*tane;
        gl_PointSize = .5 + 2.*sqrt(r2)*clamp(uEkran.y/970., .68,1.5);
        float par = .35 + .48*pow(ras.w,3.) + .37*pow(abs(sin(.92*t*ras.y+faz)),8.);
        isaret=gAy*smoothstep(.968-.09*ust,1.,ras.w)*smoothstep(.19,.62,g);
        float kirp=.57+.43*pow(.5+.5*sin((1.+ras.z)*t*2.9+faz),5.);
        gl_PointSize*=1.+gAy*.24+isaret*1.36*kirp;
        par*=1.+gAy*.33+isaret*kirp+ust*.88*kirp;
        ton=mix(vec3(1.,.82,.53),mix(vec3(.33,.76,1.),vec3(.81,.91,1.),ras.y),gAy);
        ton=mix(ton,vec3(1.,.637,.203),lamba);
        isil = vec2(g*par*fade*mix(1.18,.28,uzak)*(.21+.79*tane*tane/r2),smoothstep(1.,2.,optik));
        q.xy += kay*q.w*2.;
        gl_Position = q;
      }`,
    fragmentShader: `
      precision highp float;
      flat in vec2 isil;
      flat in vec3 ton;
      flat in float isaret;
      out vec4 o;
      void main(){
        vec2 d = gl_PointCoord*2.-1.;
        float l = dot(d,d);
        float a = mix(exp(-3.2*l), .57*(1.-smoothstep(.48,1.,l)),isil.y);
        float e=exp(-29.*min(abs(d.x),abs(d.y))-2.9*l);
        a=mix(a,exp(-12.5*l)+.61*e,isaret);
        o = vec4(ton,a*isil.x*.73);
      }`
  });
  const kap = new THREE.Scene(), o = new THREE.Points(g,mat);
  o.frustumCulled = false;
  kap.add(o);
  return {
    ciz(kam, dx, dy, uzak, gece) {
      if (gece >= 1) return;
      mat.uniforms.kay.value.set(dx,dy);
      mat.uniforms.uzak.value = uzak;
      mat.uniforms.gece.value = gece;
      b.r.render(kap,kam);
    },
    kapat() { g.dispose(); mat.dispose(); }
  };
}
