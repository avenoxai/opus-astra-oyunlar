// Sınıfın farklı merceklerle görünümü. Oyuna dahil edilmez.
import * as THREE from 'three';
import { sinifKur } from './index.js';
const yum=v=>{const x=Math.max(0,Math.min(1,v));return x*x*(3.-2.*x);};

async function onizle() {
  const canvas = document.querySelector('canvas') || document.body.appendChild(document.createElement('canvas'));
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;z-index:2000';
  const r = new THREE.WebGLRenderer({canvas, powerPreference:'high-performance', antialias:false});
  r.autoClear = false;
  let sinif, w, h;
  function boyut() {
    const oran = Math.min(devicePixelRatio,1920/Math.max(innerWidth,innerHeight));
    w = Math.round(innerWidth * oran);
    h = Math.round(innerHeight * oran);
    r.setSize(w,h,false);
    sinif?.boyut(w,h);
  }
  boyut();
  sinif = await sinifKur(r,{w,h});
  addEventListener('resize',boyut);
  const durum = window.durum = {sahne:'sınıf', w, h, uzak:0, t:0};
  sinif.ciz({});
  const bas = performance.now();
  window.hazir = true;
  function kare(now) {
    const t=Math.max(0,(now-bas)*.001)%12;
    const uzak=yum((t-4.12)/3.51);
    const ayisigi=yum((t-.66)/1.81)*(1.-yum((t-9.62)/1.82));
    sinif.ciz({t,uzak,ayisigi});
    durum.t = t;
    durum.uzak = uzak;
    durum.ayisigi=ayisigi;
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);
}
onizle().catch(e=>console.error(e));
