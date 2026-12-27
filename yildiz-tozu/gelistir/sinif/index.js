// Kameranın baktığı duvar y=1,56 merkezli, en yakında 1,62 m yüksek.
// Dışa açılan hareket boyunca çizgi katmanı aynı düzlemde kalabilir.
import * as THREE from 'three';
import { Isik, isikGLSL } from './isik.js';
import { kur as odaKur } from './oda.js';
import { tahtaKur } from './tahta.js';
import { havaKur } from './hava.js';
import { huzmeKur } from './huzme.js';
import { ufukKur } from './pencere.js';
import { renkKur } from './renk.js';
import { diz, rastgele } from '../../referans/tebesir/src/yazi/yazi.js';

const BOY = 1.62, ORTA = 1.56;
const sinir = a => Math.max(0, Math.min(1,a));
const cok = a => Math.max(-1, Math.min(1,a));
const yukseklik = u => BOY*Math.exp(1.38*u);

export async function sinifKur(r,{w,h}) {
  const motor = { w, h };
  const U = {
    uTa: { value: 0 },
    uKam: { value: new THREE.Vector3() },
    uEkran: { value: new THREE.Vector2(w,h) }
  };
  const sahne = new THREE.Scene(), isik = new Isik(r);
  const b = { r, sahne, U, motor, isik, isikGLSL, yazi: { diz, rastgele } };
  const eski = r.autoClear;
  const eskiRenk = r.getClearColor(new THREE.Color());
  const eskiAlfa = r.getClearAlpha();
  r.autoClear = false;
  const odaHazir = odaKur(b);
  const doku = tahtaKur(b);
  const hava = havaKur(b);
  ufukKur(b);
  const oda = await odaHazir;
  const kam = new THREE.PerspectiveCamera(34, w/h, .08, 35);
  const hedef = new THREE.WebGLRenderTarget(w,h, {
    type: THREE.HalfFloatType,
    depthBuffer: true,
    depthTexture: new THREE.DepthTexture(w,h,THREE.UnsignedIntType),
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: true
  });
  const huzme = huzmeKur(b,hedef);
  const renk = renkKur(hedef,huzme);
  isik.saat(0);
  isik.once();
  r.setRenderTarget(null);
  r.setClearColor(eskiRenk,eskiAlfa);
  r.autoClear = eski;
  let sonUzak = -1, sonAy = 0;

  function boyut(w,h) {
    if (motor.w === w && motor.h === h) return;
    motor.w = w; motor.h = h;
    U.uEkran.value.set(w,h);
    hedef.setSize(w,h);
    kam.aspect = w/h;
    sonUzak = -1;
  }

  function tahta({uzak=0,x=0,y=0}={}) {
    const u = sinir(uzak), L = yukseklik(u);
    return {
      x: .5 - cok(x)*.0028,
      y: .5 - cok(y)*.0018 + (.086*u)/L,
      k: BOY/L
    };
  }

  // Oda, gölge ve ayna yalnız bakış mesafesi değiştiğinde çiziliyor.
  // Sabit mesafede hareket eden toz ve ışık perdeye sonradan eklenir.
  const gok = new THREE.Color(1.55,1.18,.91);
  const kayitRenk = new THREE.Color();
  function arka(t,u,ay) {
    if(sonAy!==ay){
      isik.saat(ay);
      isik.once();
      sonAy=ay;
    }
    const boy = yukseklik(u);
    kam.fov = 34 + 12*u;
    const d = .5*boy/Math.tan(kam.fov*Math.PI/360);
    kam.position.set(0,ORTA+.086*u,.04+d);
    kam.updateProjectionMatrix();
    kam.updateMatrixWorld();
    U.uKam.value.copy(kam.position);
    isik.salla(t);
    oda.hazirla(kam,t,u);
    r.setRenderTarget(hedef);
    r.setClearColor(gok,1);
    r.clear(true,true,false);
    r.render(sahne,kam);
    huzme.ciz(kam,u);
    r.setRenderTarget(null);
    sonUzak = u;
  }

  function ciz({t=0,uzak=0,gece=0,ayisigi=0,x=0,y=0,hedef:rt=null}={}) {
    const u = sinir(uzak), g = sinir(gece), ay=sinir(ayisigi);
    const dx = -cok(x)*.0028, dy = cok(y)*.0018;
    U.uTa.value = t;
    const eski = r.autoClear;
    r.autoClear = false;
    if (sonUzak !== u || sonAy!==ay) {
      r.getClearColor(kayitRenk);
      const alfa = r.getClearAlpha();
      arka(t,u,ay);
      r.setClearColor(kayitRenk,alfa);
    }
    r.setRenderTarget(rt);
    r.clearDepth();
    renk.ciz(r,rt,t,u,g,dx,dy,ay);
    hava.ciz(kam,dx,dy,u,g);
    r.autoClear = eski;
  }

  function kapat() {
    const eskiler = new Set();
    sahne.traverse(o => {
      if (o.material) eskiler.add(o.material);
      if (o.geometry) eskiler.add(o.geometry);
      if (o.isInstancedMesh) eskiler.add(o);
      const u = o.material?.uniforms;
      if (u?.isA) { eskiler.add(u.isA.value); eskiler.add(u.isB.value); }
    });
    for (const o of eskiler) o.dispose();
    for (const a of ['gSonda','gCam','gDal']) isik.U[a].value.dispose();
    isik.rt.dispose(); isik.m.dispose();
    hedef.dispose(); doku.dispose(); oda.kapat(); hava.kapat(); huzme.kapat(); renk.kapat();
  }

  // Gölge, ikinci bakış ve renk işlemesi derlenmeden oyuncu dokunduğunda
  // ilk hareket takılmasın. Bütün işler burada aynı malzemelerle yapılır.
  const tmp = new THREE.WebGLRenderTarget(16,16,{depthBuffer:false});
  ciz({uzak:.9,hedef:tmp});
  ciz({uzak:0,hedef:tmp});
  r.setRenderTarget(null);
  tmp.dispose();
  const gl = r.getContext();
  const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if (s) {
    gl.flush();
    while (gl.clientWaitSync(s,0,0) === gl.TIMEOUT_EXPIRED && !gl.isContextLost()) {
      await new Promise(resolve=>requestAnimationFrame(resolve));
    }
    gl.deleteSync(s);
  }

  return { ciz, boyut, tahta, kapat };
}
