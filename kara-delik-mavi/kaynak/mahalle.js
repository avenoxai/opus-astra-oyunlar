// Metropolün uzaktan görülen sokak ağı, avlular, çatı renkleri ve
// aydınlık adaları. Bina izleri ve arazi ayrı katmanlar olarak kalır.
export function mahalleler(en=2048){
  const {cos,sin,min,max,sqrt,abs,floor,PI}=Math
  const a=new Uint8Array(en*en*4)
  let tohum=9082937
  function ras(){
    tohum^=tohum<<13;tohum^=tohum>>>17;tohum^=tohum<<5
    return (tohum>>>0)/4294967296
  }
  const kirp=x=>x<0?0:x>1?1:x
  const kes=x=>x-floor(x)
  const yuvarla=x=>abs(x-floor(x+.5))
  // Bir mahallenin ışığı duvar dibinde kesilmez. Sırtların yönü,
  // yapılaşma ve parklar farklı ölçekte devamlı alanlar izler.
  const arazi=new Float32Array(128*128)
  for(let i=0;i<arazi.length;i++)arazi[i]=ras()
  function alan(x,y,per){
    const a=floor(x),b=floor(y)
    const i=(a+per)%per,j=(i+1)%per,k=(b+per)%per*128,l=(k+128)%(per*128)
    let u=x-a,v=y-b
    u=u*u*(3.-2.*u);v=v*v*(3.-2.*v)
    return (1-v)*(arazi[k+i]+(arazi[k+j]-arazi[k+i])*u)+
      v*(arazi[l+i]+(arazi[l+j]-arazi[l+i])*u)
  }
  const n=32,k=n+2
  const kent=new Float32Array(k*k*10)
  for(let j=0;j<n;j++){
    for(let i=0;i<n;i++){
      const u=10*(1+i+k*(1+j)),a=ras()*PI
      kent[u]=ras()*.73+.135
      kent[u+1]=ras()*.73+.135
      kent[u+2]=cos(a);kent[u+3]=sin(a)
      kent[u+4]=35+ras()*44
      kent[u+5]=57+ras()*71
      kent[u+6]=ras()
      kent[u+7]=ras()
      kent[u+8]=.8+.2*ras()
      kent[u+9]=ras()*.16-.08
    }
  }
  for(let j=0;j<k;j++)for(let i=0;i<k;i++){
    const u=10*(i+j*k),v=10*(1+(i+n-1)%n+(1+(j+n-1)%n)*k)
    if(u!==v)kent.copyWithin(u,v,v+10)
  }
  for(let j=0;j<k;j++)for(let i=0;i<k;i++){
    const u=10*(i+j*k)
    kent[u]+=i-1;kent[u+1]+=j-1
  }
  const yon=new Int32Array([-k-1,-k,-k+1,-1,0,1,k-1,k,k+1].map(x=>x*10))
  const s=n/en
  let bas=0
  for(let j=0;j<en;j++){
    const y=(j+.5)*s
    const oy=sin(y*PI*.3125)*.08+cos(y*PI*.625)*.03
    for(let i=0;i<en;i++){
      const ux=(i+.5)*s
      const vadi=alan(ux*.25,y*.25,8)
      const tepe=alan(ux*.875+17.4,y*.875-9.5,28)
      const parcali=alan(ux*3.5-1.31,y*3.5+8.5,112)
      const X=ux+oy+.555*(vadi-.5)+.213*(tepe-.5)+.034*(parcali-.5)
      const Z=y+.086*sin(.25*PI*ux)+.31*(alan(ux*.625+4,y*.625+9,20)-.5)+.082*(alan(ux*2.+5.7,y*2.+1.3,64)-.5)
      const il=10*((floor(X)+n)%n+1+((floor(Z)+n)%n+1)*k)
      const x=X<0?X+n:X>=n?X-n:X,z=Z<0?Z+n:Z>=n?Z-n:Z
      let yakin=100,iki=100,kon=0,komsu=0
      for(let t=0;t<9;t++){
        const p=il+yon[t]
        const dx=x-kent[p],dz=z-kent[p+1],f=dx*dx+dz*dz
        if(f<yakin){iki=yakin;komsu=kon;kon=p;yakin=f}
        else if(f<iki){iki=f;komsu=p}
      }
      const p=kon,dx=x-kent[p],dz=z-kent[p+1]
      const sx=kent[p]-kent[komsu],sz=kent[p+1]-kent[komsu+1]
      const dis=(iki-yakin)*200/sqrt(sx*sx+sz*sz)
      const yogunluk=kirp((.41*vadi+.33*tepe+.26*parcali-.232)*2.77)
      const sol=kent[p+4],sag=kent[p+5],seviye=kent[p+8]*(.072+.981*yogunluk)
      const u=(dx*kent[p+2]+dz*kent[p+3])*400/sol
      const v=(dz*kent[p+2]-dx*kent[p+3])*400/sag
      const bX=floor(u),bZ=floor(v)
      const blok=kes((bX*13.117+bZ*7.863)*kent[p+6]+kent[p+7]*3.14)
      const sokak=min(yuvarla(u)*sol,yuvarla(v)*sag)
      const gecit=kirp(2.2*(kent[p+6]+kent[komsu+6]-.94))
      const ana=kirp(1.25-.128*dis)*(.14+.58*gecit)
      const yan=kirp(1.17-sokak*.167)
      const kuytu=kirp(1.-abs(sokak-6.6)*.189)
      const bina=blok>.087?kirp((min(dis+4.-7*gecit,sokak)-3.8)*.27):0
      const parsel=kes((floor(u*3)+floor(v*6)*.24)*12.275+kent[p+7]*57.)
      const dolu=seviye*(.21+.79*blok)
      const acik=bina*kirp((.891-abs(blok-.44)*.7)*(.43+parsel*.71+ras()*.27))
      const g=ras(),r=ras()
      const anaYol=ana*(.16+.76*seviye)
      const lamba=(yan*.537+.153*kuytu)*(.25+.8*r)*seviye
      a[bas++]=kirp(anaYol*(.33+.86*r)+lamba)*255
      a[bas++]=kirp(acik*(.21+.79*seviye)+.048*g)*255
      const pencere=g*g*g*g*g
      a[bas++]=kirp((.14+2.21*pencere)*dolu*(.24+.98*acik+.46*yan)+.19*anaYol*g)*255
      a[bas++]=kirp(.31*parsel+.29*blok+.17*g+.23*seviye)*255
    }
  }
  // Ana omurga ve iki yakaya devam eden viyadükler.
  const adim=12800/en
  function cadde(x0,z0,x1,z1,g){
    const u=(x0-2220)/adim+en*.5,v=(z0+1370)/adim+en*.5
    const dx=(x1-x0)/adim,dz=(z1-z0)/adim
    const boy=max(.0001,dx*dx+dz*dz)
    const r=g*34/adim
    for(let y=max(0,floor(min(v,v+dz)-r));y<min(en,max(v,v+dz)+r);y++){
      for(let x=max(0,floor(min(u,u+dx)-r));x<min(en,max(u,u+dx)+r);x++){
        const ox=x-u,oz=y-v,t=kirp((ox*dx+oz*dz)/boy)
        const d=sqrt((ox-t*dx)**2+(oz-t*dz)**2)*adim/g
        if(d>34)continue
        const etkin=kirp((14-d)*.183)*.81+.41*kirp(1.-d/34)
        const k=4*(y*en+x)
        a[k]=max(a[k],kirp(etkin*(.39+.71*ras())*(.63+.39*g))*255)
        a[k+1]*=1.-kirp(etkin)
        a[k+2]=max(a[k+2],kirp(etkin*ras()**2)*209)
      }
    }
  }
  function hat(g,...noktalar){
    const p=noktalar
    let x=p[0],z=p[1]
    function egri(a,b,c,d,u){
      return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
    }
    for(let i=2;i<p.length;i+=2){
      const a=max(0,i-4),b=i-2,c=i,d=min(p.length-2,i+2)
      const n=1+floor(Math.hypot(p[b]-p[c],p[b+1]-p[c+1])/71)
      for(let j=1;j<=n;j++){
        const u=j/n
        const vx=egri(p[a],p[b],p[c],p[d],u)
        const vz=egri(p[a+1],p[b+1],p[c+1],p[d+1],u)
        cadde(x,z,vx,vz,g)
        x=vx;z=vz
      }
    }
  }
  hat(1.09,1490,-7220,1570,-6460,1760,-5470,1840,-5290,2780,-4640,3220,-4050,3970,-3490,4640,-2880,5314,-2556,6210,-2124,6420,-1950,6500,-1650,6480,-1380,5820,740,5540,1650,5010,2410,4660,3440)
  hat(.77,-670,-330,30,-1120,550,-1930,1100,-2460,1980,-2740,2580,-3230,3150,-3980,3840,-5090,4180,-5910,4290,-6690)
  hat(.66,-770,-1960,420,-2930,710,-3360,1750,-3620,2250,-4130,2810,-4560,3530,-4750,4630,-5410)
  hat(.83,2380,2460,2790,1620,3450,1160,3590,840,4240,440,4830,100,5390,-120,5980,-740,6540,-1460,6890,-2180,8020,-2790)
  hat(.78,-4135,-940,-3490,-1350,-2720,-1210,-1900,-1450,-619,-1760,160,-2160,470,-2560,770,-3430,810,-3930,2220,-4240,2910,-4750,3440,-5460,3400,-6430,3580,-7620)
  hat(.48,-3440,-1320,-3050,-740,-2930,-90,-2320,740,-2100,1390,-2330,2030,-1930,2410,-1220,3640,-940,4770)
  hat(.58,-3150,-7720,-3030,-7310,-2520,-6600,-2280,-5380,-1830,-4390,-670,-3480,260,-3010,460,-2610,1240,-2300,1480,-1670,1430,-1420,1990,-960)
  hat(.63,-2960,-6790,-2270,-6570,-1410,-5790,-660,-5010,-30,-4950,550,-5220,1160,-5310,1980,-5420,3070,-5590,3480,-5470,4110,-4970)
  hat(.81,-3990,2890,-3350,2500,-2510,2310,-2160,2150,-1550,1640,-1320,1160,-610,440,-85,260,610,350,1330,690,1720,970)
  hat(.52,-2120,1330,-1810,1130,-1130,1070,-490,1260,320,1740,1020,1970,1960,2210,2260,2680,3730,3430,4690,3240,5250,3010,6650,2980,8180,3140)
  hat(.62,7710,-7350,6870,-6250,6680,-5690,6830,-5210,6420,-4450,6330,-3630,6490,-2870,6450,-1710,6750,-1100,6870,-320,7280,280,8310,850)
  hat(.49,6790,-5210,7460,-5460,8220,-5080)
  hat(.71,8270,1240,7660,1360,6780,980,5910,1390,5440,1350,5130,910,4160,740,3740,360,3310,-100,3000,-220)
  hat(.58,5800,4830,5960,4020,6580,3240,6720,2600,6860,2270,7250,1880,7690,1380,7630,570,7590,90,7260,-540,7180,-1320,7210,-2130,7620,-2600)
  hat(.45,120,-2090,420,-1800,1040,-1620,1460,-1660,1860,-1910,2120,-2360,2050,-2970,2330,-3260,2950,-3230,3350,-2930,3830,-2730,4330,-2950)
  hat(.46,-4190,-4350,-3430,-3570,-3150,-3030,-3080,-2020,-2720,-1200,-2040,-410,-1310,-380,-1170,-610,-650,-810,-210,-1480)
  hat(.43,150,-3060,-270,-3750,-180,-4340,370,-5110,220,-5760,860,-6220,1880,-6130,2320,-6510,2190,-7270)
  hat(.47,7310,-4630,6680,-4070,6380,-3950,5800,-3190,6110,-2450,6500,-1440,6220,-580,6230,370,5920,1350,6020,2210,5550,2870,4360,3610,3980,4650)
  return a
}
