import {TAU,tohumlu} from './bicim.js'

// Aynı kırığa ait iki komşu üçgenin köşeleri birbirinden kopmamalı.
// Her kesişim köşesinin konumunu, normalini, yüzey rengini ve UV'sini taşı.
const adim=19
function ara(a,b,t){
  const o=Array(adim)
  for(let i=0;i<adim;i++)o[i]=a[i]+(b[i]-a[i])*t
  return o
}
function ayir(yuz,x,y,z,k){
  const sol=[],sag=[]
  let a=yuz[yuz.length-1],u=a[0]*x+a[1]*y+a[2]*z-k
  for(const b of yuz){
    const v=b[0]*x+b[1]*y+b[2]*z-k
    if((u>0)!==(v>0)){
      const m=ara(a,b,u/(u-v))
      sol.push(m);sag.push(m)
    }
    if(v>0)sag.push(b)
    else sol.push(b)
    a=b;u=v
  }
  return [sol,sag]
}
function hucreler(ad){
  const r=tohumlu(248)
  const merkez=[]
  if(ad==='bardak'){
    for(let j=0;j<6;j++){
      const n=8+Math.floor(r()*5)
      for(let k=0;k<n;k++){
        const a=TAU*(k+.8*r()+j*.48)/n
        const y=(j+.15+.7*r())*.0155
        const rad=.019+.007*Math.sin(y*86)
        merkez.push([Math.cos(a)*rad,y,Math.sin(a)*rad])
      }
    }
    // Boğazı boydan boya geçen birkaç uzun kırıkla, tabana
    // doğru sıklaşan küçük parçalar aynı yüzeyi paylaşır.
    for(const [x,y,z,r] of [[.011,.047,.014,.024],[-.005,.079,.024,.021],[-.02,.022,-.012,.019]]){
      for(let j=merkez.length-1;j>=0;j--){
        const [a,b,c]=merkez[j]
        if((a-x)**2+.665*(b-y)**2+(c-z)**2<r*r)merkez.splice(j,1)
      }
      merkez.push([x,y,z])
    }
    merkez.push([0,.004,0])
  }else{
    for(let i=0;i<3;i++){
      const n=[5,11,17][i]
      for(let j=0;j<n;j++){
        const a=(j+.8*r())*TAU/n,k=.012+.021*i+.008*(r()-.5)
        merkez.push([k*Math.cos(a),.004+.0016*i,k*Math.sin(a)])
      }
    }
  }
  return merkez.map(v=>{
    const [x,y,z]=v
    const komsu=[]
    for(const u of merkez){
      if(u===v)continue
      const dx=u[0]-x,dy=u[1]-y,dz=u[2]-z
      const d2=dx*dx+dy*dy+dz*dz
      komsu.push({x:dx,y:dy,z:dz,k:dx*x+dy*y+dz*z+.5*d2,d2})
    }
    komsu.sort((a,b)=>a.d2-b.d2)
    return {v,komsu}
  })
}
function enYakin(c,p){
  let en=Infinity,son=0
  for(let j=0;j<c.length;j++){
    const v=c[j].v,x=v[0]-p[0],y=v[1]-p[1],z=v[2]-p[2]
    const d=x*x+y*y+z*z
    if(d<en){en=d;son=j}
  }
  return son
}
export function kes(ad,b){
  const c=hucreler(ad)
  const cam=ad==='bardak'
  const veri=b.veri
  let d=new Float32Array(veri.length*2),k=0
  function nokta(p,merkez){
    if(k+adim>d.length){const t=new Float32Array(2*d.length);t.set(d);d=t}
    for(let i=0;i<adim;i++)d[k+i]=p[i]
    d[k+14]=merkez[0];d[k+15]=merkez[1];d[k+16]=merkez[2]
    k+=adim
  }
  // İki komşu hücrenin ortak düzlemi boyunca kesit duvarı uzat.
  // Dış ve iç yüzeyin normallerini düzleme yatırarak cidarın iki
  // tarafından da ortasına kadar gel. Tabaktaki ince sır basılmaz.
  function kirikKenar(a,b,h){
    if(!Array.isArray(a)||!Array.isArray(b))return
    if(!cam&&Math.abs(a[10]-.18)>.0001)return
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    if(dx*dx+dy*dy+dz*dz<.000022**2)return
    for(const k of h.komsu){
      const {x,y,z}=k
      if(Math.abs(x*a[0]+y*a[1]+z*a[2]-k.k)>1e-10)continue
      if(Math.abs(x*b[0]+y*b[1]+z*b[2]-k.k)>1e-10)continue
      const s=1/Math.sqrt(k.d2),nx=x*s,ny=y*s,nz=z*s
      // Kısa parçaların uçlarındaki normaller birbirine doğru eğilebilir.
      // Tek dikme kullanmak ince duvarın iki ucunun kesişmesini önler.
      const tx=ny*dz-nz*dy,ty=nz*dx-nx*dz,tz=nx*dy-ny*dx
      const ul=Math.hypot(tx,ty,tz)
      if(ul<1e-8)continue
      const egim=(tx*(a[3]+b[3])+ty*(a[4]+b[4])+tz*(a[5]+b[5]))/(ul*2)
      const bol=(egim>0?-1:1)/(ul*Math.max(.7,Math.abs(egim)))
      function kenar(p,t){
        const q=p.slice()
        const kalin=cam?.00103+.00161*Math.max(0,1-p[1]/.009):.00179
        const u=t*kalin*bol
        q[0]+=u*tx;q[1]+=u*ty;q[2]+=u*tz
        q[3]=nx;q[4]=ny;q[5]=nz
        q[10]=cam?.093:.78;q[11]=cam?.32:0;q[12]=0;q[13]=cam?47:48
        q[17]=t;q[18]=h.v[0]*91.+h.v[1]*118.+h.v[2]*51.
        return q
      }
      const l=kenar(a,0),r=kenar(b,0),m=kenar(b,1),n=kenar(a,1)
      for(const p of bol>0?[l,r,m,m,n,l]:[l,n,m,m,r,l])nokta(p,h.v)
      break
    }
  }
  function ekle(yuz,h){
    for(let i=2;i<yuz.length;i++){
      nokta(yuz[0],h.v);nokta(yuz[i-1],h.v);nokta(yuz[i],h.v)
    }
    for(let i=0;i<yuz.length;i++)kirikKenar(yuz[i],yuz[(i+1)%yuz.length],h)
  }
  function kesit(yuz,derinlik){
    if(yuz.length<3)return
    const id=enYakin(c,yuz[0]),h=c[id]
    let tam=true
    for(let i=1;i<yuz.length;i++)if(enYakin(c,yuz[i])!==id){tam=false;break}
    if(tam||derinlik>14){
      ekle(yuz,h)
      return
    }
    let kalan=yuz
    for(const duzlem of h.komsu){
      const {x,y,z,k}=duzlem
      let dis=false
      for(const p of kalan){
        if(p[0]*x+p[1]*y+p[2]*z>k+1e-11){dis=true;break}
      }
      if(!dis)continue
      const [ic,parca]=ayir(kalan,x,y,z,k)
      if(parca.length>=3){
        let en=0,ilk=0
        for(let i=0;i<parca.length;i++){
          const p=parca[i]
          const l=p[0]*x+p[1]*y+p[2]*z-k
          if(l>en){en=l;ilk=i}
        }
        if(ilk)parca.push(...parca.splice(0,ilk))
        kesit(parca,derinlik+1)
      }
      kalan=ic
      if(kalan.length<3)break
    }
    if(kalan.length>=3)ekle(kalan,h)
  }
  for(let i=0;i<veri.length;i+=adim*3){
    const uc=[veri.subarray(i,i+adim),veri.subarray(i+adim,i+adim*2),veri.subarray(i+adim*2,i+adim*3)]
    kesit(uc,0)
  }
  return {...b,n:k/adim,veri:d.subarray(0,k)}
}
// Çıtalar Z boyunca dokuz şerit. Ahşap lifinin iki tarafını aynı eksene bağla.
export function eksenler(ad,b){
  const a=b.veri
  for(let i=0;i<a.length;i+=adim*3){
    let x=a[i+14],y=a[i+15],z=a[i+16]
    if(ad==='masa'){
      if(y>.725&&a[i+12]===3){
        const j=Math.floor((z+.439)/(.878/9))
        x=0;y=.744;z=(j-4)*(.878/9)
      }else if(y>.69){
        const k=Math.round(Math.atan2(z,x)*8/Math.PI)*Math.PI/8
        x=.414*Math.cos(k);z=.414*Math.sin(k);y=.725
      }else{
        x=Math.round(x/.16)*.16;z=Math.round(z/.16)*.16;y=y<.18?.082:.45
      }
    }else if(ad==='simit'){
      if(a[i+13]===56||a[i+13]===57)continue
      const k=Math.round(Math.atan2(z,x)*7/Math.PI)*Math.PI/7
      x=.074*Math.cos(k);z=.074*Math.sin(k);y=.018
    }else continue
    for(let j=0;j<3;j++){
      a[i+adim*j+14]=x;a[i+adim*j+15]=y;a[i+adim*j+16]=z
    }
  }
}

// Her tahta önce tek parça kalkar. Lif boyunca farklı yönlerde kesilen
// küçük parçaların kesit yüzeyleri, ayrıldıklarında açıkta kalır.
export function lifler(b){
  const d=b.veri,son=[],boy=.878/9,r=tohumlu(290)
  const kesimler=[]
  for(let j=0;j<9;j++){
    const z=(j-4)*boy
    const u=Math.sqrt(.439*.439-z*z)
    const say=j===0||j===8?3:5
    const bol=[]
    for(let i=1;i<say;i++){
      const a=(r()-.5)*1.28
      const c=(r()-.5)*1.37
      const x=u*(2*(i+r()*.32-.16)/say-1)
      bol.push({a,c,x,k:x+a*.744+c*z})
    }
    kesimler.push({z,u,bol})
  }
  function nokta(p,x,z){
    for(let v=0;v<adim;v++)son.push(p[v])
    let k=son.length-adim+14
    son[k]=x;son[k+1]=.744;son[k+2]=z
  }
  function cokgen(yuz,x,z){
    for(let k=2;k<yuz.length;k++){
      nokta(yuz[0],x,z);nokta(yuz[k-1],x,z);nokta(yuz[k],x,z)
    }
  }
  for(let i=0;i<d.length;i+=adim*3){
    if(d[i+12]!==3||d[i+15]<.725){
      for(let v=0;v<adim*3;v++)son.push(d[i+v])
      continue
    }
    let yuz=[d.subarray(i,i+adim),d.subarray(i+adim,i+2*adim),d.subarray(i+2*adim,i+3*adim)]
    const j=Math.min(8,Math.max(0,Math.floor((d[i+16]+.439)/boy)))
    const {u,z,bol}=kesimler[j]
    let sol=-u
    for(let k=0;k<bol.length;k++){
      const e=bol[k]
      const [ilk,kalan]=ayir(yuz,1,e.a,e.c,e.k)
      const eks=(sol+e.x)/2
      cokgen(ilk,eks,z)
      if(d[i+4]>.96&&ilk.length>1&&kalan.length>1){
        const kenar=ilk.filter(p=>Math.abs(p[0]+e.a*p[1]+e.c*p[2]-e.k)<1.e-6)
        if(kenar.length===2)for(let h of [-1,1]){
          const [p,q]=kenar.map(p=>Array.from(p))
          for(const n of [p,q]){
            n[3]=h;n[4]=e.a*h;n[5]=e.c*h
            n[6]*=1.29;n[7]*=1.86;n[8]*=2.21
          }
          const m=[...p],n=[...q]
          m[1]=n[1]=.726
          m[0]+=e.a*(p[1]-.726);n[0]+=e.a*(q[1]-.726)
          const vak=(e.x+(bol[k+1]?.x??u))*.5
          cokgen(h>0?[p,q,n,m]:[q,p,m,n],h>0?eks:vak,z)
        }
      }
      sol=e.x;yuz=kalan
      if(yuz.length<3)break
    }
    cokgen(yuz,(sol+u)/2,z)
  }
  b.veri=new Float32Array(son);b.n=son.length/adim
}

// İskele çatısını ve döşemeyi taşıyıcılar arasında kes. Böylece tek bir
// kiriş savuşturulduğunda aynı gözdeki kiremit, kemer ve oluklar birlikte döner.
export function kirisler(b){
  const d=b.veri
  let sonuc=new Float32Array(d.length*2),say=0
  const xler=Array.from({length:10},(_,i)=>3.15*(i-4.5))
  const zler=Array.from({length:7},(_,i)=>3.2*(i-3)-11)
  const yler=[.036,4.652,7.161]
  const aralar=[xler,yler,zler]
  const kat=[-.47,2.34,5.81,7.81]
  function parca(yuz,k,x,y,z){
    if(yuz.length<3)return
    if(k===3){
      if(say+3*adim*yuz.length>=sonuc.length){
        const ilk=sonuc
        sonuc=new Float32Array(ilk.length*2)
        sonuc.set(ilk)
      }
      for(let j=2;j<yuz.length;j++){
        for(let w=0;w<3;w++){
          sonuc.set(yuz[w?j-2+w:0],say)
          sonuc[say+14]=x;sonuc[say+15]=y;sonuc[say+16]=z
          say+=adim
        }
      }
      return
    }
    let bas=Infinity,son=-Infinity
    for(const p of yuz){bas=Math.min(bas,p[k]);son=Math.max(son,p[k])}
    const kesim=aralar[k]
    let i=0
    while(i<kesim.length&&bas>=kesim[i]-1e-6)i++
    for(;;i++){
      const devam=i<kesim.length&&kesim[i]<son-1.e-6
      const [sol,sag]=devam?ayir(yuz,+(k===0),+(k===1),+(k===2),kesim[i]):[yuz,null]
      if(k===0)parca(sol,1,3.15*(i-5),0,0)
      else if(k===1)parca(sol,2,x,kat[i],0)
      else parca(sol,3,x,y,3.2*(i-3.5)-11)
      if(!devam||sag.length<3)break
      yuz=sag
    }
  }
  for(let i=0;i<d.length;i+=adim*3){
    parca([d.subarray(i,i+adim),d.subarray(i+adim,i+2*adim),d.subarray(i+2*adim,i+3*adim)],0,0,0,0)
  }
  b.veri=sonuc.subarray(0,say);b.n=say/adim
}
