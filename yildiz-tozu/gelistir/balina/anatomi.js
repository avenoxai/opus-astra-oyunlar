// Metre yerine yüzme ekseni boyunca bir gövde boyu kullanılır.
// x burna, y sırta, z sağ yüzgece bakar. Son iki değer eklem ve açıklıktır.
import * as T from 'three';

const {sin,cos,PI,pow,abs,sqrt,sign,hypot,min,max}=Math;
const TAU=PI*2;
const kis=x=>min(1,max(0,x));
const yum=(a,b,x)=>{ const t=kis((x-a)/(b-a));return t*t*(3-2*t); };
const kar=(a,b,t)=>a+(b-a)*t;
const us=(a,b)=>sign(a)*pow(abs(a),b);

// Her iki komşu aralığın eğimlerine bakan taşmasız kübik kesitler.
function bicim(A){
  const son=A.length-1;
  const hiz=A.map((b,i)=>{
    const a=A[max(0,i-1)], c=A[min(son,i+1)];
    return b.map((y,k)=>{
      if(!i)return (c[k]-y)/(c[0]-b[0]);
      if(i===son)return (y-a[k])/(b[0]-a[0]);
      const h=(y-a[k])/(b[0]-a[0]),j=(c[k]-y)/(c[0]-b[0]);
      return h*j>0?2*h*j/(h+j):0;
    });
  });
  return (x)=>{
    let i=0;
    while(i<son-1&&A[i+1][0]<x)i++;
    const b=A[i], c=A[i+1], db=hiz[i], dc=hiz[i+1], h=c[0]-b[0];
    const t=kis((x-b[0])/h), s=1-t;
    const d0=s*s*(1+2*t), d1=t*t*(1+2*s), e0=t*s*s*h, e1=-t*t*s*h;
    const o=[];
    for(let k=1;k<b.length;k++)o.push(d0*b[k]+d1*c[k]+e0*db[k]+e1*dc[k]);
    return o;
  };
}

// Burundan pedinküle olan uzaklık, sırt, dudak çizgisi, karın, yarı genişlik.
const govde=bicim([
 [0,     .0063, .006, .0057,.0002],
 [.003,  .014, .004,-.003, .014],
 [.011,  .019, .002,-.011, .029],
 [.026,  .025,-.002,-.021, .044],
 [.057,  .032,-.003,-.034, .059],
 [.100,  .046, .003,-.050, .072],
 [.140,  .063, .012,-.064, .082],
 [.188,  .083, .018,-.078, .092],
 [.230,  .094, .015,-.089, .099],
 [.277,  .102, .004,-.099, .103],
 [.314,  .106,-.006,-.104, .104],
 [.375,  .109,-.009,-.107, .101],
 [.450,  .103,-.008,-.102, .094],
 [.535,  .090,-.006,-.090, .081],
 [.615,  .078,-.003,-.075, .067],
 [.659,  .075,-.002,-.064, .057],
 [.709,  .062, 0.,  -.051, .046],
 [.761,  .046, .002,-.037, .035],
 [.816,  .033, .003,-.024, .022],
 [.861,  .026, .004,-.016, .014],
 [.892,  .021, .004,-.012, .015],
 [.917,  .018, .004,-.010, .023],
 [.942,  .011, .004,-.004, .020],
 [.956,  .004, .004, .004, .0001]
]);

function deri(d,a){
  const [sirt,agiz,gobek,en]=govde(d);
  const c=cos(a),s=sin(a);
  const bas=(1-yum(.225,.384,d))*yum(0.,.04,d);
  const boyun=yum(.59,.87,d);
  const u=us(s,(s>0?.86:1.11)*bas+(1-bas)*(1+boyun*.16));
  const y=agiz+(s>0?sirt-agiz:agiz-gobek)*u;
  // Çene çıkıntısı ve ince ağız aralığı.
  const bombe=bas*(.0036*Math.exp(-((s+.114)**2)/.013)-.0019*Math.exp(-s*s/.0013));
  const cizgi=boyun*.0039*(1-yum(.885,.94,d))*us(s,9);
  const z=en*us(c,1-(s>0?.27:.11)*bas+boyun*.13) + sign(c)*bombe;
  return [.505-d,y+cizgi,z,0,0];
}

// İki deliğin arasındaki sırt.
export const SOLUK=deri(.201,PI*.5);

const kolKesit=bicim([
  [0,    .139,.029,.0148],
  [.070, .134,.035,.0160],
  [.18,  .131,.032,.0168],
  [.31,  .120,.034,.0153],
  [.43,  .110,.036,.0137],
  [.53,  .095,.030,.0116],
  [.65,  .078,.026,.0094],
  [.77,  .049,.021,.0065],
  [.89,  .016,.015,.0048],
  [.97, -.013,.009,.0027],
  [1,   -.028,.0002,.0002]
]);

function yuzgec(u,a,k){
  const [orta,en,yuk]=kolKesit(u), c=cos(a), s=sin(a);
  const ek=yum(0.,.15,u)*(1-yum(.85,.99,u));
  // Uzun göğüs yüzgecinin ön kenarında yuvarlak yumrular, arkasında ufak oyuklar.
  const dis=ek*(c>0?.0051*pow(.5+.5*sin(58*u+.3*cos(25*u)),2.5):.00165*sin(82*u));
  const x=orta+(en*1.125+dis)*c;
  const gen=.292*u-.013*sin(PI*u);
  const p=yuk*us(s,.92)*(1.+.25*c);
  return [x,-.022-gen,k*(.078+p+(-.009*c+.016*sin(u*PI))*ek),k,u];
}

const kuyrukKesit=bicim([
  [0,    -.369,-.450,.017],
  [.065, -.368,-.478,.016],
  [.16,  -.371,-.491,.015],
  [.28,  -.376,-.490,.014],
  [.43,  -.386,-.483,.011],
  [.60,  -.402,-.476,.0088],
  [.74,  -.425,-.478,.0065],
  [.86,  -.451,-.485,.0045],
  [.94,  -.477,-.496,.0035],
  [.98,  -.501,-.512,.0023],
  [1,    -.528,-.528,.0001]
]);
function kuyruk(u,a,k){
  const [on,arka,r]=kuyrukKesit(u), c=cos(a), s=sin(a);
  const bicak=.00137*(.7*sin(u*113+.83*sin(u*37))+sin(u*62))*yum(0,.09,u)*(1.-yum(.82,.99,u));
  const x=kar(arka+(c<0?bicak:0),on,(1+c)*.5);
  const y=.004+r*s*(1.+.31*c)+.006*u+.009*u*u+.002*cos(u*6.)-.024*u*(1.-u)*c;
  return [x,y,k*(.194*u+.012*sin(u*PI)),2*k,u];
}

const sirtKesit=bicim([
  [0,   -.056,-.215,.081,.0158],
  [.22, -.106,-.211,.087,.012],
  [.46, -.134,-.193,.095,.0088],
  [.72, -.152,-.181,.105,.006],
  [.90, -.165,-.180,.111,.0036],
  [1,   -.181,-.181,.114,.0001]
]);
function sirt(u,a){
  const [on,arka,y,r]=sirtKesit(u);
  const x=kar(arka,on,.5+.5*cos(a));
  return [x,y-.029*(1-u)**2-.012*(1.-u)*(.5-.5*cos(a)),sin(a)*r,3,u];
}
const cift=(a,k)=>k===1?a:PI-a;
const uzat=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z,p[3],p[4]];
const yaklas=(a,b,k)=>[kar(a[0],b[0],k),kar(a[1],b[1],k),kar(a[2],b[2],k),a[3],kar(a[4],b[4],k)];

export function heykel(){
  let tohum=43697571;
  const R=()=>((tohum=Math.imul(1664525,tohum)+1013904223|0)>>>0)/4294967296;
  const pos=[],es=[],uv=[],ix=[],duzelt=[];
  const ciz=[],ck=[],yon=[],boya=[],ckix=[];
  const toz=[],te=[],tane=[],is=[],ie=[],ip=[];

  // Dikişlerden kopmayan kapalı 3B kesitler.
  function ag(fn,n,m){
    const bas=pos.length/3;
    for(let i=0;i<=n;i++){
      const u=.5-.5*cos(PI*i/n);
      const ilk=pos.length/3;
      for(let j=0;j<=m;j++){
        const v=j/m,a=(v-.5)*TAU;
        const p=fn(u,a);
        pos.push(p[0],p[1],p[2]);
        es.push(p[3],p[4]);uv.push(u,v);
        if(i<n&&j<m){
          const q=bas+i*(m+1)+j;
          ix.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1);
        }
      }
      duzelt.push(ilk,ilk+m);
    }
  }
  ag((u,a)=>deri(.956*u,a),132,76);
  for(const k of [-1,1]){
    ag((u,a)=>yuzgec(u,a,k),86,27);
    ag((u,a)=>kuyruk(u,a,k),79,22);
  }
  ag(sirt,23,18);

  // Türler: 0 tebeşir, 1 çukur, 2 yaldız, 3 karın çizgisi, 4 beyaz vurgular.
  function vurus(fn,n,en=1,op=1,tur=0,arti=0){
    const ilk=ciz.length/3;
    const t0=73*R();
    let son,uz=0;
    const ps=[];
    for(let i=0;i<=n;i++){
      const p=fn(i/n);
      ps.push(p);
      if(i)uz+=hypot(p[0]-son[0],p[1]-son[1],p[2]-son[2]);
      son=p;
    }
    let d=0;
    for(let i=0;i<=n;i++){
      const a=ps[max(0,i-1)],p=ps[i],b=ps[min(n,i+1)], q=ilk+2*i;
      if(i)d+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);
      const f=d/max(uz,1e-6);
      const h=(.81+.16*sin(4.62*f+t0)+.081*cos(16*f+3*t0)+.077*R())*
        (arti?1.:.16+.84*yum(0,.079,f)*(1.-yum(.90,1.,f)));
      for(let k=-1;k<=1;k+=2){
        ciz.push(p[0],p[1],p[2]);ck.push(p[3],p[4]);
        yon.push(b[0]-a[0],b[1]-a[1],b[2]-a[2],b[4]-a[4]);
        boya.push(k*en*h,t0+d*1000,tur,op);
      }
      if(i<n)ckix.push(q,q+1,q+2,q+1,q+3,q+2);
    }
  }
  function parcacik(p,boy,op,tur=0){
    const tohum=R();
    if(tur<=8){
      toz.push(p[0],p[1],p[2]);
      te.push(p[3],p[4]);
      tane.push(boy,op,tur,tohum);
    }
    if(tur===3 || tur===4 || tur===7 || tur===9){
      is.push(p[0],p[1],p[2]);
      ie.push(p[3],p[4]);
      ip.push(boy,op,tur,tohum);
    }
  }
  function tozla(fn,n,boy=1,op=1){
    for(let i=0;i<n;i++){
      const u=R(), a=R()*TAU;
      const p=fn(u,a);
      const j=R();
      const tur=j<.005?4:j<.014?3:j<.050?2:j<.162?1:0;
      const r=tur===4?.006:.00026;
      const boyut=tur===3?8.+R()*11.8:tur===2?1.13+R()*1.81:tur===1?1.5+R()*2.26:.58+1.41*R()**1.3;
      const vurgu=tur===4?.32:tur===2?.86:tur===3?.38:.36+.61*R();
      parcacik(uzat(p,(R()-.5)*r,(R()-.5)*r,(R()-.5)*r),boyut*boy,vurgu*op,tur);
    }
  }
  // Burun, ense ve karın daha geniş bir alana sahip.
  tozla((u,a)=>deri(.936*u**1.14,a),30500,1,.76);
  for(const k of [-1,1]){
    tozla((u,a)=>yuzgec(u,a,k),4000,.94,.96);
    tozla((u,a)=>kuyruk(u,a,k),3200,.96,.93);
  }
  tozla(sirt,760,.89,.94);

  // Gövdenin kıvrımına sarılan boylamlar, sürtünmüş kısa uçlar.
  for(const k of [-1,1]){
    for(let j=0;j<38;j++){
      const d=.035+.845*R(), l=(.012+.131*R())*(.48+.52*yum(.92,.45,d));
      const w=.17+R()*1.29;
      const f=(R()-.5)*.097;
      vurus(t=>deri(d+l*t,cift(w+f*sin(PI*t),k)),21,.43+.78*R(),.13+.38*R(),j%6===0?2:0);
    }
    vurus(t=>deri(.121+.736*t,cift(.66+.26*sin(t*4.7)+.05*cos(t*11.),k)),93,1.68,.34,0);
    vurus(t=>deri(.239+.624*t,cift(.39+.22*sin(t*5.8)+.06*cos(t*14.),k)),89,.85,.39,2);
    // Üst dudaktan ağız kenarının sonuna uzanan iki kavis.
    const levre=t=>deri(.001+.33*t,cift(.003-.08*yum(.931,1.,t),k));
    vurus(levre,90,5.5,.89,1);
    vurus(t=>deri(.002+.326*t,cift(.029-.055*yum(.88,1.,t),k)),84,2.61,.98,4);
    vurus(t=>deri(.002+.329*t,cift(-.082-.025*cos(PI*t),k)),84,1.73,.84,0);
    vurus(t=>deri(.028+.197*t,cift(-.047-.015*cos(PI*t),k)),64,.87,.89,2);
    // Dudak kenarında belirgin, ters taranmış tebeşir artıkları.
    for(let j=0;j<67;j++){
      const a=.01+R()*.278;
      const l=.001+R()*.009;
      vurus(t=>deri(a+l*t,cift(-.11-.086*t,k)),5,.61+R()*.82,.21+.39*R(),0);
    }
    // Uzun boğaz olukları, çenenin altından göbeğin ortasına uzanır.
    for(let j=0;j<11;j++){
      const f=(j+.12)/11;
      const d0=.011+.10*(1.-f)**2,d1=.434+.15*f+(R()-.5)*.029;
      const eg=t=>-.188-1.305*f-(1.-f)*(.063+.69*t*t)+.021*sin(PI*t*2.2+j*.21)-.021*cos(t*5.5);
      const iz=(t,a)=>deri(kar(d0,d1,t),cift(eg(t)+a,k));
      vurus(t=>iz(t,-.011),83,2.89+.56*R(),.63,1);
      vurus(t=>iz(t,.009),83,1.86+R()*.59,.91-.24*f,3);
      if(!(j%3))vurus(t=>iz(.235*t+.112,-.044),24,.77,.79,2);
      vurus(t=>iz(.38*t+.03,.026),33,.89,.58,4);
    }

    // Balinanın yakın gözü. İnce göz kapakları, çukur ve canlı bir yansıma.
    const goz=(p,q)=>{const b=deri(.309-p,cift(.089+q,k));return uzat(b,0,0,k*.001);};
    const kapak=(a,r=1)=>goz(cos(a)*.0113*r,(sin(a)*.065+.013*cos(a))*r);
    for(let j=0;j<3;j++)vurus(t=>kapak(TAU*t,.38+.27*j),32,5.2,.99,1,1);
    vurus(t=>kapak(PI*t,1.21),25,2.1,.91,4);
    vurus(t=>kapak(PI*t+PI,1.07),25,1.41,.82,0);
    vurus(t=>kapak(PI*t+.05,1.62),20,.94,.83,2);
    vurus(t=>kapak(PI*t+.34,2.27),22,.87,.61,0);
    const merkez=goz(.0013,.001);
    parcacik(merkez,55.,.53,7);
    parcacik(merkez,11.7,1.,6);
    parcacik(uzat(merkez,.0018,.0016,k*.0001),3.9,1.,5);

    // Ağzın çevresinde duyarlı yumrular.
    for(let l=0;l<3;l++){
      const r0=[.22,.925,-.26][l];
      const adet=l===2?9:11;
      for(let j=0;j<adet;j++){
        const d=.008+(j+R()*.44)*(.197/adet);
        const eg=r0+(R()-.5)*.20;
        const mer=deri(d,cift(eg,k));
        const boy=.002+.0022*R();
        const ay=(t,r=1)=>deri(d+cos(t)*boy*r,cift(eg+.055*r*sin(t),k));
        vurus(t=>ay(TAU*t),16,1.76,.69,1,1);
        vurus(t=>ay(PI*t+.24),10,1.54,.93,4);
        parcacik(mer,boy*1100,.72,0);
      }
    }
    // Başın yukarısındaki iki soluk deliği ve kenarları.
    const nefes=(t,r=1)=>deri(.201+.012*cos(TAU*t)*r,cift(1.41+.036*sin(TAU*t)*r,k));
    vurus(t=>nefes(t),24,3.,.84,1,1);
    vurus(t=>nefes(.63*t,1.5),16,1.63,.89,0);

    // Yüzgecin önündeki çıkıntılar, uçtaki oyuklar ve unlanmış sırt.
    for(const a of [0,PI]){
      vurus(t=>yuzgec(t,a,k),126,2.51,.955,4);
      vurus(t=>yuzgec(t,a+.14,k),107,1.37,.72,0);
      vurus(t=>yuzgec(t,a-.19,k),107,.97,.57,2);
    }
    for(let i=0;i<13;i++){
      const a=TAU*(i+.56)/13;
      const d=.03+R()*.28, e=d+(.94-d)*(.44+.56*R());
      vurus(t=>yuzgec(kar(d,e,t),a+.163*sin(PI*t),k),54,.91+R()*1.34,.24+.38*R(),i===2?2:0);
    }
    for(let i=0;i<41;i++){
      const a=R()*.43+.099,d=.18+.77*R();
      vurus(t=>yuzgec(d+t*.026,a+.1*t,k),7,.67+.7*R(),.35+.43*R(),4);
    }
    // Kuyruk yüzgecinin dış çizgisi, çentiği ve alt benekleri.
    vurus(t=>kuyruk(t,0,k),109,2.11,.94,4);
    vurus(t=>kuyruk(t,PI,k),109,2.57,.97,4);
    vurus(t=>kuyruk(t,PI-.24,k),109,1.08,.86,2);
    for(let i=0;i<16;i++){
      const a=TAU*(i+.22)/16,d=R()*.33;
      vurus(t=>kuyruk(d+(.974-d)*t,a+.25*sin(PI*t),k),37,1.06+.56*R(),.23+.35*R(),0);
    }
    for(let i=0;i<62;i++){
      const d=.05+.917*R(),l=.31+.97*R();
      vurus(t=>kuyruk(d-.033*t,PI+(k>0?1:-1)*l*t,k),8,.82+.87*R(),.26+.42*R(),0);
    }
    // Hafifçe ayrılmış boya parçacıkları, kuyruk hareketinin izini sürer.
    for(let i=0;i<1740;i++){
      const p=i%3?kuyruk(R(),TAU*R(),k):deri(.10+.76*R(),cift(PI*.5+.21*(R()-.5),k));
      parcacik(p,.44+R()**2*1.8,.32+.48*R(),8);
    }
  }
  // Omurga üzerindeki kambur ve sırt yüzgeci.
  vurus(t=>deri(.013+.853*t,PI*.5),155,2.31,.936,4);
  for(let j=0;j<4;j++){
    const a=PI*.5+.052*(j-1);
    vurus(t=>deri(.053+.731*t,a+.02*cos(21*t)),142,.58+.77*R(),.43+.24*R(),0);
  }
  for(const a of [0,PI])vurus(t=>sirt(t,a),42,1.98,.95,4);
  // Sırttan ve yüzgeç uçlarından dağılan ışık.
  for(let j=0;j<57;j++){
    const u=.007+.93*(j+.7*R())/57;
    parcacik(deri(u,1.57+.12*(R()-.5)),65.+R()*103.,.026+.031*R(),9);
    if(j%2)parcacik(deri(.693*u,-1.35),73.+R()*80.,.027+.014*R(),9);
    if(j%3===0){
      parcacik(yuzgec(u,PI,1),56.+R()*74.,.035+.027*R(),9);
      parcacik(kuyruk(u,0,1),55.+R()*77.,.047+.031*R(),9);
    }
  }

  function geo(d,k){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(d,3));
    g.setAttribute('eklem',new T.Float32BufferAttribute(k,2));
    return g;
  }
  const ten=geo(pos,es);
  ten.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ten.setIndex(ix);
  ten.computeVertexNormals();
  const nm=ten.getAttribute('normal');
  for(let i=0;i<duzelt.length;i+=2){
    const a=duzelt[i],b=duzelt[i+1],x=nm.getX(a)+nm.getX(b),y=nm.getY(a)+nm.getY(b),z=nm.getZ(a)+nm.getZ(b);
    const l=hypot(x,y,z)||1;
    nm.setXYZ(a,x/l,y/l,z/l);
    nm.setXYZ(b,x/l,y/l,z/l);
  }
  const cizgi=geo(ciz,ck);
  cizgi.setAttribute('ileri',new T.Float32BufferAttribute(yon,4));
  cizgi.setAttribute('basinc',new T.Float32BufferAttribute(boya,4));
  cizgi.setIndex(ckix);
  const taneler=geo(toz,te);
  taneler.setAttribute('oz',new T.Float32BufferAttribute(tane,4));
  const parilti=geo(is,ie);
  parilti.setAttribute('oz',new T.Float32BufferAttribute(ip,4));
  return {ten,cizgi,taneler,parilti};
}
