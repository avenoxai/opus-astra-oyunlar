// Var olan sesleri kırpıp oyuna uygun düzeye ve boyuta getirir.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';

const klasor = import.meta.dirname;
function kes(no,ad,filtre) {
  const dosya = resolve(klasor,'../../uretim',String(no).padStart(3,'0'),'0.wav');
  execFileSync('ffmpeg',['-nostdin','-hide_banner','-v','error','-y','-i',dosya,
    '-filter_complex',filtre,'-map','[sonuc]','-vn','-ac','1','-ar','48000','-c:a','aac',
    '-b:a','128k','-map_metadata','-1','-movflags','+faststart',resolve(klasor,ad+'.m4a')]);
}

// Boğaz vapurunda iki boru ve hafif bir üst ses. Aynı tek düdüğü ayrı
// perdelere taşıyıp aralarına küçük açılış farkları koyuyoruz.
kes(6,'vapur',`
  [0:a]atrim=end=3.6,highpass=f=165,lowpass=f=7500,asplit=3[a][b][c];
  [a]asetrate=11580,aresample=48000,atempo=1.8,atempo=1.72,volume=0.62,afade=t=in:d=0.44[bir];
  [b]asetrate=17330,aresample=48000,atempo=1.44,atempo=1.438,volume=0.34,afade=t=in:d=0.51,adelay=57[iki];
  [c]asetrate=23160,aresample=48000,atempo=1.535,volume=0.15,afade=t=in:d=0.53,adelay=33[uc];
  [bir][iki][uc]amix=inputs=3:normalize=0:duration=longest,
    lowpass=f=850,afade=t=out:st=3.15:d=1.3,atrim=end=4.5[sonuc]`);

// Derin katmanda çok pes uğultu, orta frekansları maskelemesin.
kes(7,'govde',`
  [0:a]atrim=start=1.75:end=7.5,asetpts=PTS-STARTPTS,
    highpass=f=37,lowshelf=f=91:g=-5.5,equalizer=f=145:w=0.87:g=3.6,
    acompressor=threshold=0.135:ratio=2.25:attack=36:release=175:makeup=1.6,
    afade=t=in:d=0.32,afade=t=out:st=4.94:d=0.81[sonuc]`);

// Kıyı sesini 0,85 sn üst üste bindir. Döngü 9,15 sn, iki yanında
// çözücü payı bırak. En yakın damlanın bile tizini yumuşat.
kes(8,'rihtim',`
  [0:a]highpass=f=73,lowpass=f=8300,equalizer=f=890:w=0.81:g=-1.7,
    acompressor=threshold=0.058:ratio=2.35:attack=8:release=150:makeup=1.3,
    alimiter=limit=0.61:level=false:latency=true,asplit=2[a][b];
  [a][b]acrossfade=d=0.85:c1=qsin:c2=qsin,atrim=start=1:end=10.65,asetpts=PTS-STARTPTS[sonuc]`);

// Tek martı hecesi. İkinci ve üçüncü sesin geldiği yer oyunda değişir.
kes(9,'marti',`
  [0:a]atrim=start=3.19:end=4.19,asetpts=PTS-STARTPTS,highpass=f=430,lowpass=f=4400,
    equalizer=f=3030:w=1.05:g=-3.8,acompressor=threshold=0.17:ratio=2.4:attack=4:release=135,
    afade=t=in:d=0.075,afade=t=out:st=0.56:d=0.44[sonuc]`);

// Balinanın ince iniltisi. Telefonda da seçilmesi için ikincil
// tınılara az yer aç, ana sesin tepesini yumuşat.
kes(10,'inilti',`
  [0:a]atrim=end=6.74,highpass=f=166,highshelf=f=560:g=4.7,
    acompressor=threshold=0.23:ratio=1.8:attack=24:release=255,
    afade=t=in:d=0.13,afade=t=out:st=5.52:d=1.22[sonuc]`);
