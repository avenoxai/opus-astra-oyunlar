// Gökteki kamburun yavrusu. Ölçü baştan kuyruğa bir gövde boyu.
// x burun, y sırt, z yakın yüzgeç. Her noktanın dördüncü değeri eklem sırası.
import * as T from 'three';

const {cos,sin,PI,min,max,abs,hypot,sign,pow}=Math;
const tam=PI*2;
const kis=x=>min(1,max(0,x));
const yum=(a,b,x)=>{const s=kis((x-a)/(b-a));return s*s*(3-2*s);};
const us=(x,k)=>sign(x)*pow(abs(x),k);
const arasi=(a,b,k)=>a+(b-a)*k;
export const BURUN=.505;
export const BEL=.854;
export const BOY=96,KOL=32,KUYRUK=32;
export const ADET=BOY+2*KOL+2*KUYRUK;
const omur=d=>kis(d/BEL)*(BOY-1);

// Yetişkinin kesit yöntemi. Komşu kesitlerin eğiminden yumuşak, taşmasız bir eğri.
function kesit(A){
  const son=A.length-1;
  const hiz=A.map((b,i)=>{
    const a=A[max(0,i-1)],c=A[min(son,i+1)];
    return b.map((v,k)=>{
      if(!i)return (c[k]-v)/(c[0]-b[0]);
      if(i===son)return (v-a[k])/(b[0]-a[0]);
      const h=(v-a[k])/(b[0]-a[0]),j=(c[k]-v)/(c[0]-b[0]);
      return h*j>0?2*h*j/(h+j):0;
    });
  });
  return x=>{
    let i=0;
    while(i<son-1&&A[i+1][0]<x)i++;
    const b=A[i],c=A[i+1],db=hiz[i],dc=hiz[i+1],h=c[0]-b[0];
    const t=kis((x-b[0])/h),s=1-t;
    const d0=s*s*(1+2*t),d1=t*t*(1+2*s),e0=t*s*s*h,e1=-t*t*s*h;
    const o=[];
    for(let k=1;k<b.length;k++)o.push(d0*b[k]+d1*c[k]+e0*db[k]+e1*dc[k]);
    return o;
  };
}

// Alın geniş, alt çene tok. Ağız ucu gözün biraz önünde yukarı döner.
// Burundan uzaklık, sırt, ağız çizgisi, karın, yarı genişlik.
const govde=kesit([
  [0,     .0033, .0030, .0027,.0001],
  [.003,  .0220, .0010,-.0190,.0230],
  [.012,  .0400,-.0020,-.0360,.0460],
  [.023,  .0510,-.0050,-.0490,.0590],
  [.046,  .0660,-.0110,-.0660,.0780],
  [.078,  .0800,-.0180,-.0810,.0960],
  [.119,  .0960,-.0230,-.0990,.1100],
  [.155,  .1110,-.0250,-.1140,.1220],
  [.194,  .1290,-.0230,-.1270,.1310],
  [.238,  .1440,-.0140,-.1380,.1380],
  [.286,  .1510,-.0020,-.1450,.1430],
  [.333,  .1560, .0000,-.1480,.1450],
  [.396,  .1520,-.0010,-.1450,.1390],
  [.463,  .1380,-.0010,-.1340,.1260],
  [.521,  .1240, .0010,-.1190,.1110],
  [.598,  .1010, .0030,-.0940,.0900],
  [.631,  .0940, .0020,-.0810,.0760],
  [.686,  .0700,-.0020,-.0640,.0590],
  [.754,  .0440,-.0040,-.0390,.0370],
  [.812,  .0270,-.0020,-.0230,.0230],
  [.846,  .0220,-.0010,-.0190,.0210],
  [.871,  .0180,-.0002,-.0130,.0260],
  [.905,  .0003, .0000,-.0002,.0001]
]);
function deri(d,a){
  const [ust,agiz,alt,en]=govde(d);
  const c=cos(a),s=sin(a);
  const bas=yum(.376,.222,d)*yum(0,.032,d);
  const u=us(s,1+bas*(s>0?-.117:.064));
  const y=agiz+(s>0?ust-agiz:agiz-alt)*u;
  const z=en*us(c,1-(s>0?.205:.1)*bas);
  const bombe=bas*(.004*Math.exp(-((s+.084)**2)/.018)-.002*Math.exp(-s*s/.003));
  return [BURUN-d,y,z+sign(c)*bombe,omur(d)];
}

const goyle=kesit([
  [0,    .138,.034,.017],
  [.068, .135,.039,.018],
  [.17,  .127,.038,.018],
  [.29,  .105,.039,.017],
  [.41,  .077,.040,.016],
  [.52,  .048,.037,.014],
  [.65,  .018,.031,.012],
  [.77, -.016,.027,.009],
  [.88, -.055,.021,.006],
  [.95, -.083,.013,.004],
  [.99, -.102,.006,.002],
  [1,   -.110,.0002,.0002]
]);
function yuzgec(u,a,k){
  const [x,en,yuk]=goyle(u),c=cos(a),s=sin(a);
  const e=yum(.09,.21,u)*yum(.963,.80,u);
  const yumru=e*(c>0?.0064*pow(.5+.5*sin(53.*u+.73*cos(17.*u)),2.2):.0024*sin(66.*u));
  const y=-.041-.237*u+.027*sin(tam*u)*u;
  const z=k*(.102+yuk*s*(1+.18*c)-.005*c*e+.024*sin(PI*u));
  return [x+.022*sin(PI*u)+(en+yumru)*c,y,z,BOY+(k<0?KOL:0)+(KOL-1)*u];
}

const pala=kesit([
  [0,   -.301,-.393,.022],
  [.08, -.304,-.431,.022],
  [.18, -.309,-.445,.020],
  [.29, -.319,-.446,.019],
  [.47, -.338,-.436,.015],
  [.62, -.361,-.432,.012],
  [.76, -.391,-.439,.008],
  [.87, -.429,-.451,.006],
  [.94, -.460,-.471,.004],
  [.99, -.492,-.497,.002],
  [1,   -.505,-.505,.0001]
]);
function kuyruk(u,a,k){
  const [on,arka,r]=pala(u),c=cos(a),s=sin(a);
  const e=yum(0.,.12,u)*yum(.88,.73,u);
  const dis=.0025*e*(sin(u*57.+.6*sin(u*17.))+.57*cos(u*102.));
  const x=arasi(arka+(c<0?dis:0),on,.5+.5*c);
  const y=.004+r*s*(1.+.175*c)+(k>0?.019:-.013)*u*u-.028*u*(1.-u)*c;
  const z=k*(.207*u+.019*sin(PI*u));
  return [x,y,z,BOY+2*KOL+(k<0?KUYRUK:0)+(KUYRUK-1)*u];
}
const sirtKesit=kesit([
  [0,   -.031,-.201,.086,.024],
  [.24, -.074,-.189,.103,.017],
  [.47, -.104,-.166,.119,.012],
  [.68, -.123,-.155,.132,.008],
  [.84, -.142,-.157,.143,.005],
  [.97, -.156,-.162,.149,.002],
  [1,   -.164,-.164,.149,.0001]
]);
function sirt(u,a){
  const [on,arka,y,r]=sirtKesit(u);
  const x=arasi(arka,on,.5+.5*cos(a));
  return [x,y-.033*(1-u)**2-.012*(1-u)*(.5-.5*cos(a)),sin(a)*r,omur(BURUN-x)];
}

export const SOLUK=deri(.209,PI*.5);
export const GOZ=deri(.303,.235);
export const GOZ_YAN=deri(.279,.243);

export function cizim(){
  let tohum=9620457;
  const R=()=>((tohum=Math.imul(tohum,1664525)+1013904223|0)>>>0)/4294967296;
  const P=[],K=[],B=[],Ix=[],dikis=[],sinir=[];
  function kes(fn,n,m,tur){
    const bas=P.length/3;
    for(let i=0;i<=n;i++){
      const u=.5-.5*cos(i*PI/n);
      const a=P.length/3;
      for(let j=0;j<=m;j++){
        const aci=(j/m-.5)*tam;
        const p=fn(u,aci);
        P.push(p[0],p[1],p[2]);K.push(p[3]);B.push(u,sin(aci),tur);
        if((tur===0&&u<.087||tur===2&&u>.55)&&j%3===0)sinir.push(p);
        if(i<n&&j<m){
          const q=bas+i*(m+1)+j;
          Ix.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1);
        }
      }
      dikis.push(a,a+m);
    }
  }
  kes((u,a)=>deri(.905*u,a),94,54,0);
  kes(sirt,21,13,3);
  for(const k of [-1,1]){
    kes((u,a)=>yuzgec(u,a,k),63,18,1);
    kes((u,a)=>kuyruk(u,a,k),61,18,2);
  }

  const ciz=[],ek=[],yon=[],renk=[],ix=[];
  const taz=[],ek2=[],z=[];
  function benek(p,boy,guc,tur=0){
    taz.push(p[0],p[1],p[2]);ek2.push(p[3]);
    z.push(boy,guc,tur,R());
  }
  // Dışa taşan narin çizgiler de kesitlere bağlı. Basınç ve ara boşluklar
  // hareketle değişmesin diye her vuruşta ayrı ama sabit bir tohum var.
  function vurus(fn,adet,en=1,guc=1,tur=0){
    const ilk=ciz.length/3,uzay=441*R();
    const d=[];
    let yol=0;
    for(let i=0;i<=adet;i++)d.push(fn(i/adet));
    for(let i=0;i<=adet;i++){
      const a=d[max(0,i-1)],p=d[i],b=d[min(adet,i+1)],u=i/adet;
      const q=ilk+i*2;
      yol+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);
      const kalin=(.85+.14*sin(5.4*u+uzay)+.049*cos(23.*u+uzay*3)+.081*R())*
        (.14+.86*yum(0,.08,u)*yum(1,.90,u));
      for(const k of [-1,1]){
        ciz.push(p[0],p[1],p[2]);ek.push(p[3]);
        yon.push(b[0]-a[0],b[1]-a[1],b[2]-a[2],b[3]-a[3]);
        renk.push(k*kalin*en,uzay+yol*600,guc,tur);
      }
      if(i<adet)ix.push(q,q+1,q+2,q+1,q+3,q+2);
    }
  }
  function tarama(fn,n,a,b,tur=1){
    for(let i=0;i<n;i++){
      const bas=R(),u=R(),s=(R()-.5)*.18;
      vurus(t=>fn(bas,t,u,s),8,a+R()*(b-a),.19+R()*.42,tur);
    }
  }
  // Ağzın ince, hafif yukarı dönen birleşimi ve altındaki sıcak beyaz tebeşir.
  const dudak=(t,a)=>deri(.002+.281*t,a+.058*yum(.76,1.,t));
  vurus(t=>dudak(t,-.047),71,5.59,.94,0);
  vurus(t=>dudak(t,.012),71,6.85,1,2);
  vurus(t=>dudak(t,.076),71,2.56,.8,1);
  vurus(t=>dudak(t,-.053),71,3.58,1,0);
  vurus(t=>dudak(.023+.47*t,-.111),35,1.42,.74,1);

  // Yavrunun kısa ve seyrek boğaz kıvrımları. Kalın çizgi ışıklı kenar, ince çizgi oyuk.
  for(let j=0;j<6;j++){
    const k=j/5;
    const d0=.012+.045*(1.-k),d1=.417+.172*k;
    const c=(t,a)=>deri(arasi(d0,d1,t),a-.229-1.077*k-(1.-k)*(.658*t*t)+.014*sin(t*6.73+j));
    vurus(t=>c(t,.004),74,5.3,.82,2);
    vurus(t=>c(t,-.026),74,2.85+.51*R(),.96-.12*k,3);
    vurus(t=>c(.37*t+.11,-.058),39,1.86,.87,1);
  }
  // Dosdoğru bakınca seçilen parça parça gölgeler ve çene yumruları.
  for(const aci of [.258,.797,-.204]){
    for(let j=0;j<7;j++){
      const d=.016+.026*(j+.62*R());
      const a=aci+(R()-.5)*.22;
      const L=.0028+.0038*R();
      const yumru=t=>deri(d+L*cos(PI*t),a+.054*sin(PI*t));
      vurus(t=>yumru(2*t),12,3.5,.56,2);
      vurus(yumru,9,2.4,.93,0);
      benek(deri(d,a),2.5+.9*R(),.81);
    }
  }
  vurus(t=>deri(.244+.124*t,.236+.237*sin(PI*t)),33,2.05,.84,1);
  vurus(t=>deri(.271+.105*t,.124-.107*sin(PI*t)),34,1.73,.52,1);
  vurus(t=>deri(.211+.013*cos(t*tam),1.409+.03*sin(t*tam)),24,3.51,.87,2);
  vurus(t=>deri(.211+.017*cos(t*PI),1.409+.06*sin(t*PI)),16,2.64,.77,1);

  // Sırt, kuyruk sapı ve omuz boyunca aynı yönde kırık vuruşlar.
  for(let j=0;j<5;j++){
    const yuk=1.53-.041*j;
    vurus(t=>deri(.011+.817*t,yuk+.032*sin(24*t+j)),119,1.53+R()*2,.36+.11*j,j===2?0:1);
  }
  tarama((u,t,a,k)=>deri(.02+u*.718+.104*t,.26+.878*a+k*t),99,.81,2.57);
  tarama((u,t,a,k)=>deri(.26+.433*u+.03*t,-.85+.941*a+k*t*1.39),87,.78,1.79);
  vurus(t=>deri(.323+.48*t,.413+.131*sin(t*4.82)),65,2.11,.48,1);
  vurus(t=>deri(.405+.397*t,.298+.067*cos(t*4.83)),56,1.57,.49,1);
  vurus(t=>deri(.468+.361*t,-.792-.24*sin(t*3.73)),72,2.12,.61,1);
  for(const a of [0,PI])vurus(t=>sirt(t,a),29,2.56,.91,0);

  for(const k of [-1,1]){
    for(const a of [0,PI]){
      vurus(t=>yuzgec(t,a,k),98,4.8,.93,0);
      vurus(t=>yuzgec(t,a+.28,k),98,1.89,.91,1);
      vurus(t=>kuyruk(t,a,k),98,4.76,.97,0);
      vurus(t=>kuyruk(t,a+.37,k),98,2.25,.91,1);
    }
    tarama((u,t,a,s)=>yuzgec(.12+.68*u+.136*t,PI*(a+s*t),k),29,.87,2.24);
    tarama((u,t,a,s)=>kuyruk(.1+.71*u+.108*t,PI*(a+s*t)*k,k),32,.96,2.34);
    for(let i=0;i<8;i++){
      const s=R()*.3;
      vurus(t=>yuzgec(s+(.95-s)*t,(i+.8)*PI/9+.15*sin(PI*t),k),36,.98+2*R(),.27+.23*R(),1);
    }
    for(let i=0;i<18;i++){
      const d=.073+R()*.82;
      vurus(t=>kuyruk(d-.029*t,k*(PI-1.04*t),k),11,1.67,.51,1);
    }
  }

  function un(fn,n){
    for(let i=0;i<n;i++){
      const p=fn(R(),tam*R());
      const b=R();
      benek(p,.83+R()**3*2.54,.21+.53*R(),b>.989?1:0);
    }
  }
  un((d,a)=>deri(.878*d,a),3820);
  for(const k of [-1,1]){
    un((d,a)=>yuzgec(d,a,k),652);
    un((d,a)=>kuyruk(d,a,k),519);
  }
  // Üç açık benek yanakta kalır, diğerleri ışıkla birlikte kıpırdayabilir.
  for(const [d,a,s] of [[.254,.18,4.2],[.243,.299,3.1],[.265,.094,3.6],[.278,.507,5.2],[.363,.344,4.7]]){
    benek(deri(d,a),s,.97,1);
  }
  for(let j=0;j<134;j++){
    const p=j%4===0?deri(.02+.8*R(),1.4):kuyruk(R(),R()*tam,j%2===0?1:-1);
    benek(p,.77+R()**2*2.8,.36+.52*R(),2);
  }
  for(const [d,a,s] of [[.171,1.14,1.37],[.378,.861,1.15],[.483,.394,1.51],[.588,.58,.91],[.749,.211,1.3]]){
    benek(deri(d,a),s,.94,3);
  }
  benek(yuzgec(.745,.8,1),1.25,.95,3);
  benek(kuyruk(.716,1.4,1),1.55,.91,3);
  for(let i=0;i<191;i++)benek(SOLUK,1.63+R()**3*4.7,.67+.33*R(),4);

  function geometri(pos,kemik){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('omur',new T.Float32BufferAttribute(kemik,1));
    return g;
  }
  const ten=geometri(P,K);ten.setIndex(Ix);
  ten.setAttribute('bolge',new T.Float32BufferAttribute(B,3));
  ten.computeVertexNormals();
  const n=ten.getAttribute('normal');
  for(let i=0;i<dikis.length;i+=2){
    const a=dikis[i],b=dikis[i+1],x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b);
    const l=hypot(x,y,z)||1;
    n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);
  }
  const hat=geometri(ciz,ek);hat.setIndex(ix);
  hat.setAttribute('yon',new T.Float32BufferAttribute(yon,4));
  hat.setAttribute('oz',new T.Float32BufferAttribute(renk,4));
  const toz=geometri(taz,ek2);toz.setAttribute('oz',new T.Float32BufferAttribute(z,4));
  return {ten,hat,toz,sinir};
}
