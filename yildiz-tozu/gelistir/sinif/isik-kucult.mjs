// Çevrimdışı yeniden boyutlandırma. Kaynak dosyanın özgün paket biçimine,
// diğer bütün nesnelerin köşe ışıklarına ve modelin UV'lerine dokunmaz.
import fs from 'node:fs';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { ac, geo } from '../../referans/tebesir/src/sahne/sinif/yukle.js';

const yol = dosya => new URL(dosya, import.meta.url);
const veri = inflateRawSync(fs.readFileSync(yol('../../referans/tebesir/varlik/sinif_isik.bin')));
const ilk = 4+veri.readUInt32LE(0);
const baslik = JSON.parse(veri.subarray(4, ilk).toString('utf8'));
const {tab,adim} = baslik;
const parlaklik = Float64Array.from({length:4096}, (_,i) => i ? 2**(tab+i*adim) : 0);
const indis = l => l===0 ? 0 : Math.min(4095, Math.max(1,Math.round((Math.log2(l)-tab)/adim)));

// Duvar ve tavan köşelerindeki UV adaları birbirine çok yakın. İki kat
// küçülünce örnekleme yarıçapı da iki kat olur. Tam boşluk kadar taşırıp
// son geçerli ışık değerini dışa kopyalayalım.
const model = await ac(fs.readFileSync(yol('../../referans/tebesir/varlik/sinif.bin')));
const {uv1,mk} = geo(model,'kabuk').attributes;
const adalar = Array.from({length:6},()=>[Infinity,Infinity,-Infinity,-Infinity]);
for (let i=0; i<uv1.count; i++) {
  const a = adalar[mk.array[i*4]];
  if (!a) continue;
  const x=Math.round(uv1.getX(i)*baslik.atlas[0]-.5);
  const y=Math.round(uv1.getY(i)*baslik.atlas[1]-.5);
  a[0]=Math.min(a[0],x); a[1]=Math.min(a[1],y);
  a[2]=Math.max(a[2],x); a[3]=Math.max(a[3],y);
}
function kenarlariUzat(a,W,H) {
  const min=v=>Math.max(0,Math.floor((v-.5)/2)*2);
  const max=(v,L)=>Math.min(L-1,Math.ceil((v-.5)/2)*2+1);
  for (const [x0,y0,x1,y1] of adalar) {
    const sol=min(x0), sag=max(x1,W), alt=min(y0), ust=max(y1,H);
    for (let y=alt;y<=ust;y++) {
      const sy = Math.min(y1,Math.max(y0,y));
      for (let x=sol;x<=sag;x++) {
        if (x>=x0 && x<=x1 && sy===y) continue;
        const sx = Math.min(x1,Math.max(x0,x));
        a[y*W+x]=a[sy*W+sx];
      }
    }
  }
}

// Zigzag farklar taranırken sol ve üst komşuların eğimi tahmin edilir.
function tahmin(a,i,x,y,w) {
  if (y===0) return x ? a[i-1] : 0;
  if (x===0) return a[i-w];
  return a[i-1] + a[i-w] - a[i-w-1];
}

function kucult(paket, [H,W,C]) {
  if (H%2||W%2) throw Error('Doku boyutu tek');
  const w=W/2, h=H/2;
  const a = new Uint16Array(W*H);
  const b = new Uint16Array(w*h);
  const cikti = Buffer.alloc(w*h*C*2);
  for (let c=0; c<C; c++) {
    for (let y=0; y<H; y++) for (let x=0; x<W; x++) {
      const i=y*W+x, j=c*W*H+i;
      const z=paket[j]|(paket[j+C*W*H]<<8);
      a[i]=tahmin(a,i,x,y,W)+((z>>>1)^-(z&1));
    }
    kenarlariUzat(a,W,H);
    // Ortalama, gaması alınmış görüntüde veya logaritmada hesaplanmaz.
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const i=y*w+x, j=c*w*h+i, k=y*2*W+x*2;
      const top=parlaklik[a[k]]+parlaklik[a[k+1]]+parlaklik[a[k+W]]+parlaklik[a[k+W+1]];
      b[i]=indis(top*.25);
      const d=b[i]-tahmin(b,i,x,y,w);
      const z=(d<<1)^(d>>31);
      cikti[j]=z&255;
      cikti[j+C*w*h]=z>>>8;
    }
  }
  return cikti;
}

let konum=0;
const bloklar=[];
for(const [ad, kayit] of Object.entries(baslik.d)) {
  let paket=veri.subarray(ilk+kayit.o, ilk+kayit.o+kayit.n);
  if(ad==='kabukA'||ad==='kabukB') {
    paket=kucult(paket,kayit.boy);
    kayit.boy[0]/=2;
    kayit.boy[1]/=2;
  }
  kayit.o=konum;
  kayit.n=paket.length;
  konum+=paket.length;
  bloklar.push(paket);
}
baslik.atlas=baslik.atlas.map(x=>x/2);
const ust=Buffer.from(JSON.stringify(baslik)), boy=Buffer.alloc(4);
boy.writeUInt32LE(ust.length);
const zip=deflateRawSync(Buffer.concat([boy,ust,...bloklar]), {level:9});
fs.writeFileSync(yol('sinif_isik.bin'),zip);
console.log('Işık haritası',baslik.atlas.join(' x '),zip.length,'bayt');
