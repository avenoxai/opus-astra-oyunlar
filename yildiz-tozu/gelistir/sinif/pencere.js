// Pencerede odak dışındaki sırtlar, kiremit çatılar ve ağaçlar.
// Katların uzaklığını göz konumuna ekleyince kamera yürüdüğünde
// evler tepelere kıyasla daha hızlı yer değiştirir.
import * as THREE from 'three';
import { gurultu } from '../../referans/tebesir/src/cekirdek/glsl.js';

export function ufukKur(b) {
  const g = new THREE.PlaneGeometry(12, 5);
  g.rotateY(Math.PI/2);
  g.translate(-4.72,1.65,4.7);
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {uKam: b.U.uKam,gAy:b.isik.U.gAy},
    vertexShader:`
      out vec3 p;
      void main(){
        p = position;
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      precision highp float;
      precision highp int;
      uniform vec3 uKam;
      uniform float gAy;
      in vec3 p;
      out vec4 o;
      ${gurultu}
      float yum(float h, float r) { return 1.-smoothstep(-r,r,h); }
      void main() {
        vec3 d = (p-uKam)/max(.01,uKam.x-p.x);
        float h = d.y;
        vec3 a = mix(vec3(2.45,1.52,.91),vec3(.87,.89,1.06),smoothstep(-.06,.52,h));
        float bulut = fbm2(vec2(d.z*2.,d.y*19.),4);
        a += (bulut+.16)*.28*vec3(1.,.72,.54);
        vec3 gece=vec3(0.);
        if(gAy>0.){
          gece=mix(vec3(.075,.169,.31),vec3(.009,.019,.079),smoothstep(.01,.27,h));
          gece+=vec3(.029,.061,.13)*(.41+bulut);
          vec2 gog=d.zy*vec2(37.,35.);
          vec3 yz=rast3(ivec3(ivec2(floor(gog)),488));
          vec2 uzak=fract(gog)-yz.xy*.73-.135;
          float nokta=dot(uzak,uzak);
          gece+=smoothstep(.71,.93,yz.z)*(exp(-114.*nokta)+.11*exp(-17.*nokta))*vec3(.71,.84,1.);
        }
        for(int i=0; i<3; i++) {
          float k = float(i);
          float X = d.z + uKam.z/(350.-100.*k);
          float tepe = .074-.041*k+.047*fbm2(vec2(8.*X+4.*k,k+18.),4);
          tepe += .009*dg2(vec2(440.*X,46.+k));
          vec3 zemin = mix(vec3(1.31,.89,.68), vec3(.47,.36,.26), k*.5);
          a = mix(a, zemin, yum(h-tepe,.011-k*.002));
          if(gAy>0.){
            vec3 dag=mix(vec3(.033,.071,.151),vec3(.006,.012,.031),k*.5);
            gece=mix(gece,dag,yum(h-tepe,.011-k*.002));
          }
        }
        for (int i=0; i<3; i++) {
          float k = float(i), m = 47.-k*14.;
          float X = (d.z+uKam.z/(85.-k*29.))*m;
          float x = fract(X);
          vec3 z = rast3(ivec3(int(floor(X)),i,12));
          float duvar = .006-.035*k + .023*z.x;
          float cati = (.5-abs(x-.5))*(.019+.013*k);
          vec3 siva = mix(vec3(1.19,.94,.75),vec3(.55,.40,.29),z.y);
          vec3 kiremit = mix(vec3(.51,.26,.17),vec3(.76,.49,.33),z.z);
          vec3 ev = mix(siva,kiremit,smoothstep(-.004,.000,h-duvar));
          float baca = yum(abs(x-.23)-.065,.035)*.012;
          a = mix(a,ev,yum(h-duvar-max(cati,baca),.0045));
          if(gAy>0.){
            vec2 od=vec2(x*(2.+k),(duvar-h)*46.);
            vec3 r=rast3(ivec3(int(floor(X))*9+int(floor(od.x)),int(floor(od.y)),76+i));
            vec2 q=fract(od)-.5;
            float ic=(.18+.84*r.y)*smoothstep(.45,.79,r.x)*smoothstep(.0,.007,duvar-h);
            float cam=exp(-12.*dot(q,q))+.18*exp(-4.*dot(q,q));
            vec3 lamba=mix(vec3(1.,.48,.102),vec3(.85,.75,.61),r.z);
            vec3 geceEv=mix(vec3(.008,.017,.041),vec3(.020,.034,.062),z.y);
            geceEv+=lamba*cam*ic;
            gece=mix(gece,geceEv,yum(h-duvar-max(cati,baca),.0045));
          }
        }
        float X = d.z + uKam.z/19.;
        float dallar = .031*fbm2(vec2(60.*X, 15.4),4);
        float agac = max(0.,1.-abs(fract(6.2*X)-.45)*10.);
        float y = h+.08-.151*pow(agac,.42)-dallar;
        vec3 yaprak = mix(vec3(.19,.17,.09),vec3(.39,.35,.14),dg2(189.*d.zy));
        a = mix(a,yaprak,yum(y,.006));
        gece=mix(gece,vec3(.006,.014,.032),yum(y,.006));
        o = vec4(mix(a+vec3(.17,.11,.06),gece,gAy),1.);
      }`
  });
  const dis = new THREE.Mesh(g,m);
  dis.renderOrder = 1;
  b.sahne.add(dis);
}
