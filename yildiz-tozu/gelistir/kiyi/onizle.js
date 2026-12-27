import * as THREE from 'three';
import { kiyiKur } from './index.js';

const kis=v=>Math.max(0,Math.min(1,v));
const yum=v=>{const x=kis(v);return x*x*(3.-2.*x);};

async function onizle(){
  const canvas=document.querySelector('canvas')||document.body.appendChild(document.createElement('canvas'));
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:block;z-index:2000';
  const r=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false});
  r.autoClear=false;
  let kiyi,w,h;
  function boyut(){
    const oran=Math.min(devicePixelRatio,1920/Math.max(innerWidth,innerHeight));
    w=Math.round(innerWidth*oran);h=Math.round(innerHeight*oran);
    r.setSize(w,h,false);
    kiyi?.boyut(w,h);
  }
  boyut();
  kiyi=await kiyiKur(r,{w,h});
  addEventListener('resize',boyut);
  const durum=window.durum={sahne:'Boğaz',w,h,gecis:0,t:0};
  kiyi.ciz({});
  const bas=performance.now();
  window.hazir=true;
  function kare(now){
    const t=Math.max(0,(now-bas)*.001)%12;
    const gecis=yum((t-3.86)/2.95);
    const ayisigi=yum((t-.39)/.92);
    const sol=kis((t-.6)/1.82),sag=kis((t-1.86)/1.77);
    const doluluk=gecis<.27?.5*(sol+sag):kis((t-7.16)/3.78);
    const isiklar=ayisigi>0?(gecis<.27?[
      {x:.48,y:.14,r:.026,guc:.76},
      {x:.14,y:.58,r:.066,guc:.28+.72*sol},
      {x:.86,y:.65,r:.061,guc:.28+.72*sag}
    ]:[
      {x:.79,y:.48,r:.031,guc:.76},
      {x:.16,y:.20,r:.073,guc:.28+.72*doluluk}
    ]):null;
    kiyi.ciz({t,gecis,doluluk,ayisigi,isiklar});
    durum.t=t;
    durum.gecis=gecis;
    durum.doluluk=doluluk;
    durum.ayisigi=ayisigi;
    requestAnimationFrame(kare);
  }
  requestAnimationFrame(kare);
}
onizle().catch(e=>console.error(e));
