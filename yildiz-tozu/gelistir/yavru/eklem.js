// Çizik, pul, göz ve yüzey aynı omurga ve yüzgeç eklemlerine bağlıdır.
// Az sayıda kesit dönüşümünü bir kez hesaplayıp bütün vuruşlara paylaştır.
import * as T from 'three';
import {BURUN,BEL,BOY,KOL,KUYRUK,ADET,GOZ,GOZ_YAN} from './bicim.js';
const {sin,cos,exp,max,min,atan}=Math;
export const ODAK=2.85;

export function iskelet(sinir){
  const A=new T.Matrix4(),B=new T.Matrix4(),C=new T.Matrix4();
  const kamera=new T.Matrix4(),bel=new T.Matrix4(),kol=new T.Matrix4(),pala=new T.Matrix4();
  const d=new Float32Array(ADET*12);
  const kemik=new T.DataTexture(d,ADET,3,T.RGBAFormat,T.FloatType);
  kemik.magFilter=kemik.minFilter=T.NearestFilter;
  function yaz(k,m){
    const b=m.elements;
    for(let i=0;i<3;i++){
      const a=4*(k+i*ADET);
      d[a]=b[i];d[a+1]=b[i+4];d[a+2]=b[i+8];d[a+3]=b[i+12];
    }
  }
  function oku(p,i){
    const j=Math.floor(p[3]),a=4*(j+i*ADET);
    const l=d[a]*p[0]+d[a+1]*p[1]+d[a+2]*p[2]+d[a+3];
    if(p[3]===j)return l;
    const r=d[a+4]*p[0]+d[a+5]*p[1]+d[a+6]*p[2]+d[a+7];
    return l+(r-l)*(p[3]-j);
  }
  function nokta(p,son){
    const z=oku(p,2),q=ODAK/(ODAK-z);
    return son.set(q*oku(p,0),q*oku(p,1),z);
  }
  const mercek=new T.Vector3(),goz=new T.Vector3(),yon=new T.Vector2(),q=new T.Vector3();
  const soluk=new T.Vector2();
  let son=-1e3,once=0,eskiT=-1e3;
  function guncelle(t,isik,nefes){
    if(t<eskiT){son=-1e3;once=0;}
    if(nefes>.018&&(once<=.018||t-son>1.16)){
      son=t;soluk.y=nefes;
    }
    soluk.x=t-son;
    if(soluk.x<.387)soluk.y=max(nefes,soluk.y);
    else if(soluk.x>1.08)soluk.y=0;
    eskiT=t;once=nefes;
    const esinti=soluk.y*exp(-34*(soluk.x-.21)**2);
    const faz=1.87*t+.26*sin(.83*t)+.22*isik;
    const h=.62+.62*isik;
    // Az bir baş eğimi ve göğsün nefesle yükselmesi.
    const bas=.031+.025*sin(1.1*t+.22)+.033*h*sin(faz-.74)+.077*esinti;
    const yatis=.114+.038*sin(.68*t-.32)+.051*h*sin(faz+.47);
    const aci=.317+.045*sin(.871*t+.26)+.039*h*cos(faz-.65);
    kamera.makeRotationZ(bas);
    kamera.premultiply(B.makeRotationX(-yatis));
    kamera.premultiply(B.makeRotationY(-aci));
    kamera.setPosition(0,.004*sin(faz-.2)+.0035*esinti,0);

    // Kuyruktan önce, aşağı vuruş başın ilerleyişini izler.
    for(let i=0;i<BOY;i++){
      const x=BURUN-BEL*i/(BOY-1),v=max(.0,.039-x);
      const a=faz-4.53*v+.27,kuvvet=.361*h;
      const y=v*v*(.438+kuvvet*sin(a));
      const egim=atan(-.876*v+kuvvet*v*(4.53*v*cos(a)-2.*sin(a)));
      const z=.125*v*v*cos(a-.39);
      A.makeTranslation(-x,0,0).premultiply(B.makeRotationZ(egim));
      A.premultiply(B.makeTranslation(x+.342*v*v*v*(.57+.45*sin(a)),y,z));
      A.premultiply(kamera);
      if(i===39)kol.copy(A);
      if(i===BOY-1)bel.copy(A);
      yaz(i,A);
    }

    for(const k of [-1,1]){
      // Yakın yüzgeç suyu geriye süpürür, bilek ve parmaklar gecikerek izler.
      for(let i=0;i<KOL;i++){
        const u=i/(KOL-1);
        const itme=k>0 ? .478+.24*h*sin(faz+.76-.89*u)
                        : 1.006+.128*h*sin(faz+1.74-.6*u);
        const ac=(k>0?.077:.303)+.113*h*sin(faz-.91*u+.32*k);
        A.makeTranslation(-.136,.041,-.102*k);
        A.premultiply(B.makeRotationZ(ac));
        A.premultiply(B.makeRotationX(-itme*k));
        A.premultiply(B.makeTranslation(.136,-.041+.018*u*u*sin(faz+1.6),.102*k));
        A.premultiply(kol);
        yaz(BOY+(k<0?KOL:0)+i,A);
      }
      // Her kuyruk lopunun ucu suyun direnciyle kökten sonra döner.
      for(let i=0;i<KUYRUK;i++){
        const u=i/(KUYRUK-1);
        const ac=-.745-.079*h*cos(faz-1.16)-.106*u;
        const fir=.128+.151*h*cos(faz-2.18-u*.44);
        C.makeTranslation(.348,0,0).premultiply(B.makeRotationX(ac));
        C.premultiply(B.makeRotationZ(fir));
        C.premultiply(B.makeTranslation(-.348,.012*u*u*sin(faz-1.6),0));
        pala.multiplyMatrices(bel,C);
        yaz(BOY+2*KOL+(k<0?KUYRUK:0)+i,pala);
      }
    }
    kemik.needsUpdate=true;
    // Burun ve palaların en dış noktaları arasındaki açıklığı sabit tut.
    let sol=1,sag=-1;
    for(const p of sinir){
      const x=oku(p,0)*ODAK/(ODAK-oku(p,2));
      sol=min(sol,x);sag=max(sag,x);
    }
    mercek.set(.5*(sol+sag),0,1/(sag-sol));
    nokta(GOZ,goz);nokta(GOZ_YAN,q);
    yon.set(q.x-goz.x,q.y-goz.y).normalize();
  }
  return {kemik,mercek,goz,yon,soluk,guncelle};
}
