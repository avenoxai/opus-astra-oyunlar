import {kar,kis,yum,sin,cos,tam} from '../oyna/matematik.js'

const gunduz=0xffc14b,gece=0x54deff
// İki derste kazanılan yıldızlar aynı tahtaya döner. Önce geldikleri
// takımyıldızın konumunda yanar, sonra toplamın iki yanında buluşurlar.
export function tahtada(b,d,t,sure) {
  if(sure>5.6||d.cizgi)return
  const p=d.puanYeri
  const s=p.s,W=d.W
  for(let i=0;i<36;i++){
    const geceMi=i>=18
    const j=i%18
    const a=d.takimlar[Math.floor(j/3)]
    const q=a?.yildiz[j%3]
    if(!q)continue
    const u=kis((sure-.35-j*.081-Number(geceMi)*.118)/1.79)
    const v=yum(0,1,u),k=sin(u*Math.PI)
    const alfa=yum(0,.24,u)*(1-yum(4.08,5.6,sure))
    if(alfa<.001)continue
    const ac=tam*(.5+(geceMi?1:-1)*(.116+j*.0226))
    const X=p.x+cos(ac)*112*s,Y=p.y+sin(ac)*51*s
    const x=kar(a.x*W+q.x,X,v)+(geceMi?-1:1)*.051*W*k
    const y=kar(a.y*1000+q.y,Y,v)-k*(112+46*sin(j))*s
    const ton=geceMi?gece:gunduz
    const r=(8+11*k+4*sin(t*5+j))*s
    b.isik(x,y,r*1.38,ton,.89*alfa,1,1,t*.6+j)
    b.isik(x,y,r*2,ton,.65*alfa)
  }
}

// Gökteki iki sürü ayrı yönlerde yüzer. Yeni bir çizgi olunca
// gerçek yay uzunluğu boyunca ilerler, silinmiş aralığın üstünden geçmez.
export function gokte(b,d,t,dt,alfa) {
  const s=d.s,W=d.W,y=d.takip
  const yol=y&&y.b-y.a>186*s
  const r=yol?yum(.13,1.48,t-y.t):0
  const can=d.isiklar??=Array.from({length:36},()=>({}))
  for(let i=0;i<36;i++){
    const j=i%18,yon=i>=18?-1:1
    const a=tam*(j/18+.078*yon)+yon*.116*t
    let x=.5+(.412+.03*cos(2*a+t*.14))*cos(a)
    let z=.45+(.317+.076*sin(3*a-t*.22))*sin(a)
    const k=can[i],faz=2.1*t+i*3.52
    if(yol&&r>.001) {
      const uzun=kis((y.b-y.a)/(284*s),1.87,12)
      const f=(t-y.t)/uzun+j/18
      const p=d.konum(.5-.5*cos(Math.PI*f)*yon)
      x=kar(x,p.x+cos(faz)*22*s/W,r)
      z=kar(z,p.y+sin(faz)*s*.018,r)
    }
    const u=1-Math.exp(-dt*(4.13+11*r))
    k.x=kar(k.x??x,x,u);k.z=kar(k.z??z,z,u)
    const luz=(.84+.22*cos(faz))*(1-.72*r)
    const ton=i>=18?gece:gunduz
    const q=s*(20+5*sin(5*a))*luz
    const v=alfa*(d.aktif?.3:.82)
    b.isik(W*k.x,k.z*1000,q*1.33,ton,v,1,1,a)
    b.isik(W*k.x,k.z*1000,q*2.05,ton,.56*v)
  }
}
