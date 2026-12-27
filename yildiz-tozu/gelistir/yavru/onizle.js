import * as T from 'three';
import {sinifKur} from '../sinif/index.js';
import {yavruKur} from './index.js';

const kis=x=>Math.min(1,Math.max(0,x));
const yum=(a,b,t)=>{const k=kis((t-a)/(b-a));return k*k*(3.-2.*k);};
async function basla(){
  const canvas=document.querySelector('canvas');
  const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false});
  r.autoClear=false;
  let w,h,sinif;
  function boyut(){
    const v=Math.min(devicePixelRatio||1,1920/Math.max(innerWidth,innerHeight));
    w=Math.round(innerWidth*v);h=Math.round(innerHeight*v);
    r.setSize(w,h,false);sinif?.boyut(w,h);
  }
  boyut();addEventListener('resize',boyut);
  sinif=await sinifKur(r,{w,h});
  const yavru=yavruKur(r);
  await yavru.hazir;
  const durum=window.durum={sahne:'Yavru'};
  function ciz(t){
    const k=t%12;
    const uzak=.698*(1.-yum(.01,1.34,k));
    sinif.ciz({t,uzak});
    const oda=sinif.tahta({uzak});
    const yakin=yum(5,6.53,k)*(1.-yum(9.3,10.76,k));
    const boy=(.14+.323*yakin)*oda.k;
    const x=oda.x+.32*oda.k*(1-yakin);
    const y=oda.y-.24*oda.k*(1-yakin);
    const isik=yum(7.37,8.66,k)*(1.-yum(10.35,11.62,k));
    const nefes=(k>1.76&&k<1.88||k>6.66&&k<6.78||k>8.44&&k<8.56)?1:0;
    const don=.046*Math.sin(1.32*t)-.085*yakin;
    if(k>=3.31&&k<4.96){
      yavru.ciz({t,x:.12,y:.49,boy:.049});
      yavru.ciz({t,x:.33,y:.49,boy:.117});
      yavru.ciz({t,x:.695,y:.49,boy:.243,yon:1});
    }else yavru.ciz({t,x,y,boy,don,isik,nefes});
    Object.assign(durum,{t,boy,isik,nefes});
  }
  ciz(0);
  const bas=performance.now();
  window.hazir=true;
  function kare(ani){ciz((ani-bas)*.001);requestAnimationFrame(kare);}
  requestAnimationFrame(kare);
}
basla();
