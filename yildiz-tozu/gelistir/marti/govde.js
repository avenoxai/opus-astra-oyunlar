// Yerel eksenlerde ileri +X, yukarı +Y, iki yana açılan kanatlar ±Z.
// Ölçüler metre, iki kanat ucu arası 1,54 m.
import * as THREE from 'three';

const TAU=Math.PI*2;
const kar=(a,b,t)=>a+(b-a)*t;
const kis=v=>Math.max(0,Math.min(1,v));
const yum=v=>{const q=kis(v);return q*q*(3.-2.*q);};
const beyaz=[.933,.949,.958],kirik=[.827,.842,.846],sirt=[.44,.51,.60],
      siyah=[.048,.057,.071],sari=[1.,.637,.124],pas=[.776,.237,.042];
function renk(a,b,t){return [kar(a[0],b[0],t),kar(a[1],b[1],t),kar(a[2],b[2],t)];}

class Ag {
  p=[]; c=[]; uv=[]; indis=[];
  // Parça, malzeme, tüy boyu, tüyün orta sapına uzaklık.
  kapla(n,m,parca,tur,nokta){
    const ilk=this.p.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,renk,u=0,v=0]=nokta(i/n,j/m);
      this.p.push(x,y,z);
      this.c.push(...renk);
      this.uv.push(parca,tur,u,v);
      if(i<n&&j<m){
        const q=ilk+j*(n+1)+i;
        this.indis.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2);
      }
    }
  }
  top(merkez,r,boya,parca,tur,n=12){
    this.kapla(n,n>>1,parca,tur,(u,v)=>{
      const a=TAU*u,b=(v-.5)*Math.PI,k=Math.cos(b);
      return [merkez[0]+Math.cos(a)*k*r[0],merkez[1]+Math.sin(b)*r[1],merkez[2]+Math.sin(a)*k*r[2],boya];
    });
  }
  // Boyuna kesitlerin etrafında kapalı yüzey.
  kilif(kesit,n,parca,tur,boya){
    this.kapla(n,kesit.length-1,parca,tur,(u,v)=>{
      const [x,y,yr,zr]=kesit[Math.round(v*(kesit.length-1))];
      const dy=Math.cos(u*TAU),dz=Math.sin(u*TAU);
      return [x,y+dy*yr,dz*zr,boya(x,y,dy,dz),u,v];
    });
  }
  yapi(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('renk',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('ayrinti',new THREE.Float32BufferAttribute(this.uv,4));
    g.setIndex(this.indis);
    g.computeVertexNormals();
    return g;
  }
}

function govde(a,yakin){
  const n=yakin?28:12;
  // Baş ve gerdan aynı deride. Dönüş ağırlığı ensede kademeli artar.
  a.kilif([
    [-.225,-.009,.003,.004],[-.193,-.01,.026,.032],[-.153,-.008,.044,.048],
    [-.081,-.004,.061,.063],[-.015,-.002,.069,.071],[.044,.000,.072,.069],
    [.081,.012,.063,.059],[.102,.022,.058,.053],[.118,.034,.057,.051],
    [.137,.048,.058,.052],[.157,.058,.057,.055],[.177,.062,.056,.055],
    [.195,.063,.052,.052],[.208,.061,.047,.047],[.224,.060,.037,.037],
    [.234,.060,.027,.026],[.242,.058,.01,.014]
  ],n,3,0,(x,y,d)=>{
    const q=yum((d+.1)*1.6)*yum((.110-x)/.105);
    return renk(renk(kirik,beyaz,yum(d+1.1)),sirt,q);
  });
  // Üst gaga ucu alta kıvrılır. Alt çenedeki kırmızı benek ayrı.
  a.kilif([
    [.214,.062,.014,.026],[.233,.064,.012,.020],[.268,.062,.0098,.014],
    [.298,.060,.0084,.011],[.309,.058,.0072,.009],[.315,.054,.006,.006],
    [.318,.047,.0038,.004],[.317,.041,.001,.001]
  ],yakin?16:8,3,3,(x,y,d)=>renk([.85,.402,.012],sari,yum((d+.92)*.81)));
  a.kilif([
    [.216,.047,.012,.024],[.237,.045,.0084,.018],[.267,.044,.0066,.012],
    [.287,.043,.0083,.011],[.305,.044,.006,.008],[.313,.045,.002,.004],
    [.314,.046,.0004,.001]
  ],yakin?14:8,3,3,(x,y,d)=>{
    const f=Math.exp(-(((x-.287)/.015)**2));
    return renk([.965,.558,.07],pas,f);
  });
  if(yakin){
    a.kilif([[.23,.052,.0007,.019],[.276,.051,.0013,.014],[.306,.049,.0008,.006]],10,3,3,()=>[.26,.117,.038]);
  }
  for(const s of [-1,1]){
    const z=s*.050;
    if(yakin){
      a.top([.191,.073,z],[.0138,.011,.0053],[.566,.201,.064],3,3,16);
      a.top([.192,.073,s*.052],[.0105,.0096,.005],[.864,.761,.437],3,2,16);
      a.top([.262,.062,s*.015],[.009,.0019,.0014],[.153,.077,.022],3,2,10);
      a.top([.189,.076,s*.057],[.00195,.00155,.0012],[.99,.99,1.],3,2,8);
    }
    a.top([.192,.073,s*.0546],[.0078,.0078,.0032],[.022,.018,.011],3,2,yakin?18:8);
    // Tarsus geriye yatırılmış, yüzgeçli parmaklar kuyruğun altında.
    const x0=-.11;
    a.kapla(8,3,4,3,(u,v)=>{
      const k=TAU*u;
      return [x0-.076*v,-.041+.006*v+.0041*Math.cos(k),s*.024+.0042*Math.sin(k),[.614,.303,.095]];
    });
    a.kapla(8,4,4,3,(u,v)=>{
      const q=2*u-1;
      const perde=.5-.5*Math.cos(2*q*Math.PI);
      return [-.184-(.048-.011*perde-.007*q*q)*v,-.035+.007*v+.0017*perde,s*(.024+q*.014*v),[.719,.322,.079]];
    });
  }
}

const kesit=[
  [.028,.078,-.091,.016,.033],[.065,.103,-.12,.022,.035],[.09,.103,-.122,.027,.032],
  [.178,.082,-.119,.039,.022],[.255,.093,-.095,.051,.017],
  [.352,.125,-.051,.058,.013],[.421,.111,-.043,.061,.011],
  [.501,.073,-.055,.059,.009],[.560,.037,-.078,.053,.007],
  [.624,-.004,-.090,.049,.006],[.687,-.046,-.091,.038,.004],
  [.738,-.068,-.081,.023,.002],[.767,-.079,-.080,.012,.001]
];
function profil(z){
  let i=1;
  while(i<kesit.length-1&&kesit[i][0]<z)i++;
  const a=kesit[i-1],b=kesit[i];
  const t=kis((z-a[0])/(b[0]-a[0]));
  return [z,kar(a[1],b[1],t),kar(a[2],b[2],t),kar(a[3],b[3],t),kar(a[4],b[4],t)];
}

function kanat(a,s,yakin) {
  const n=yakin?46:19;
  a.kapla(yakin?18:10,n,1,0,(u,v)=>{
    const [z,on,arka,h,kal]=profil(kar(.028,.766,v));
    const q=.5-.5*Math.cos(u*TAU),ust=Math.sin(u*TAU);
    const y=h+kal*ust-.012*q*q;
    const taban=ust<0?beyaz:renk(sirt,[.643,.703,.735],.2+.4*v);
    const kapak=renk(taban,[.89,.896,.856],Math.exp(-q*21.)*.37);
    const siyahPayi=yum((v-.695+q*.085)/.188);
    return [kar(on,arka,q),y,s*z,renk(kapak,siyah,siyahPayi),q,ust];
  });

  // Kökten uca tek bir sapın iki yanında asimetrik birer telek.
  function telek(x0,z0,x1,z1,en,h0,h1,renk0,no,tur=1){
    const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz);
    a.kapla(yakin?6:2,yakin?13:5,1,1,(u,v)=>{
      const g=2*u-1;
      const m=1.-(1.-v)**1.42;
      const t=m-m*m*m*m*(.008*g*g+.0015*Math.cos(3.11*no))/l;
      const kat=1.-(tur===1?.53:.23)*yum((t-.71)/.31);
      const q=g*en*(.48+.55*yum(t*2.3))*(1.-.14*g)*kat*(1.+.053*Math.cos(no*1.79+s*.38));
      const x=x0+dx*t-q*dz/l+.005*t*(1.-t);
      const z=z0+dz*t+q*dx/l;
      let y=profil(z)[3]+kar(h0,h1,t)+.004*(1.-g*g)-.0015*g;
      y+=.0028*Math.sin(Math.PI*t+.36*no);
      let c=renk0;
      if(tur===1&&no<5){
        const karanlik=yum((z-.465+.025*g)/.142)*(1.-yum((t-.942)/.036));
        c=renk(kirik,siyah,karanlik);
        if(no<2)c=renk(c,beyaz,yum((t-.732)/.068)*(1.-yum((t-.841)/.037)));
      }else if(tur===1&&no<8)c=renk(c,siyah,.57*yum((t-.38)/.21)*(1.-yum((t-.87)/.1)));
      if(tur===2)c=renk(c,beyaz,yum((t-.71)/.25)*.87);
      return [x,y,z*s,c,t,g];
    });
  }

  // Dış kanat, on uzun el teleği. En uzun teleklerde açık aynalar.
  const birincil=[
    [-.078,.767],[-.105,.754],[-.128,.731],[-.145,.697],[-.160,.657],
    [-.163,.616],[-.157,.574],[-.145,.528],[-.134,.482],[-.121,.439]
  ];
  birincil.forEach(([x,z],i)=>{
    const c=renk([.273,.339,.403],[.57,.62,.664],i/9);
    telek(.093-i*.013,.376-i*.005,x,z,.0235+.002*i,-.007-.00046*i,-.018-.0011*i,c,i);
  });
  // Ön kol boyunca ikincil telekler ve üstte kiremit gibi örtü tüyleri.
  const adet=yakin?16:10;
  for(let i=0;i<adet;i++){
    const t=i/(adet-1);
    const z=kar(.058,.367,t),x=kar(-.162,-.119,t)-.026*Math.sin(Math.PI*t)+.004*Math.cos(2.48*i+s*.6);
    const c=renk([.566,.611,.677],[.649,.709,.733],.45+.4*Math.sin(i*3.2));
    telek(.015,z,x,z+.041,.020*16/adet,-.012,-.020,c,i,2);
    if(yakin) {
      const [_,on,arka,h,kal]=profil(z);
      telek(on*.68,z,arka-.014,z+.031,.019,kal*.8,-.006,renk(sirt,c,.71),i,3);
    }
  }
  if(!yakin)return;
  for(let i=0;i<3;i++){
    telek(.032,.034+i*.008,-.086-.025*i,.044+.018*i,.018,-.016,-.021,kirik,i,2);
  }
  // İki sıra alt örtü tüyü kanadın eğrisini alır. Dipleri derinin
  // içinde kalır, uçları bir sonraki sıranın üstüne yatar.
  for(let sira=0;sira<2;sira++){
    const n=sira===0?20:29;
    const aralik=.459/n;
    for(let i=0;i<n;i++){
      const z0=.058+i*aralik+.005*sira+.0017*Math.sin(i*3.67+s*1.2);
      const don=.017+.047*yum((z0-.236)/.23)+.005*Math.sin(2.27*i);
      const ton=.34+.24*Math.cos(i*7.78+2.4*sira);
      a.kapla(4,6,1,4,(u,t)=>{
        const g=2*u-1;
        const z=z0+don*t+g*aralik*(.694+.086*t+.051*Math.sin(i*3.1));
        const [,on,arka,h,kal]=profil(z);
        const q=kar(.29-.218*sira,.917-.315*sira,t)
          +t*t*(.035*Math.sin(i*3.774)+.046*Math.cos(i*.395+s*.27)-.066*g*g);
        const x=kar(on,arka,q);
        const rel=.005-.0115*t+.001*Math.sin(i*1.369)
          -.0022*sira-.0016*(1.-g*g);
        const y=h-.012*q*q-kal*Math.sqrt(4.*q*(1.-q))+rel;
        const d=yum((z-.49+q*.065)/.135);
        const c=renk(renk(kirik,beyaz,ton),[.25,.276,.309],d);
        return [x,y,s*z,c,t,g];
      });
    }
  }
}

function kuyruk(a,yakin){
  const n=yakin?12:8;
  for(let i=0;i<n;i++){
    const p=2*i/(n-1)-1;
    a.kapla(yakin?4:2,yakin?8:4,2,1,(u,t)=>{
      const g=u*2-1;
      const w=.0145*(12/n)*(.55+.55*t);
      const x=-.118-t*(.219-.025*p*p+.002*Math.sin(4*i))+.009*g*g*t*t*t*t;
      return [x,-.010+.023*t+.013*p*p*t-.002*g*g,
        (.028+.076*t)*p+g*w,renk(kirik,beyaz,.5+.33*t),t,g];
    });
  }
}

export function govdeKur(yakin) {
  const a=new Ag();
  govde(a,yakin);
  for(const s of [-1,1])kanat(a,s,yakin);
  kuyruk(a,yakin);
  return a.yapi();
}
