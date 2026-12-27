// Dünyaya eklenen yemler ve her turu ötekinden ayıran dağılım.
import {tohumlu} from './bicim.js'
const TAU=Math.PI*2,{sin,cos,hypot}=Math
// Masadakilerin eşiği (metre) ve besini (başlangıç alanının katı)
const masaDegeri={seker:[.02,.13],zar:[.026,.16],bardak:[.066,.55],kasik:[.085,.45],tabak:[.105,.55],dem:[.098,.6],simit:[.15,1.1],pecete:[.17,1],saat:[.2,.7]}
export function ekYemek(motor,kur,liste){
  const {koy}=kur
  const h=.76,ek=kur.ek=[]
  const seker=(x,z,a)=>ek.push(koy('seker',x,h,z,.024,.02,.028,'toz',{a,s:1.7}))
  const zar=(x,z,a)=>ek.push(koy('zar',x,h,z,.028,.026,.034,'tas',{a,s:1.45}))
  for(let i=0;i<7;i++)seker(-.075+.036*i,.115+.02*sin(i*.9),i)
  for(let i=0;i<6;i++)seker(.2+.03*cos(i),-.06-.035*i,i*2)
  for(let i=0;i<6;i++)seker(-.26+.012*i,-.02+.036*i,i*3)
  for(let i=0;i<5;i++)zar(-.2+.04*i,-.07-.012*i,i*1.3)
  for(let i=0;i<4;i++)zar(.06+.045*i,.2-.008*i*i,i)
  for(let i=0;i<5;i++)seker(.03+.05*i,-.3+.02*i,i)
  const cay=(x,z)=>ek.push(koy('dem',x,h,z,.122,.12,.099,'cam'))
  cay(-.15,.24);cay(.21,.17);cay(-.24,-.26)
  for(const o of liste){
    const v=o.y>=.76&&o.y<.77&&hypot(o.x,o.z)<.4&&masaDegeri[o.ad]
    if(!v)continue
    o.esik=v[0];o.besin=v[1]*.075*.075
    if(o.ad==='seker'){o.s=1.7;o.boy=.024}
    if(o.ad==='zar'){o.s=1.45;o.boy=.028}
  }
}
