// Ekranlar: başlangıç, bitiş, skor, kazanç satırları, iki deliğin kıyası, kısa haber. Arayüz: KAPANIS-SOZLESME.md
import { boyYaz } from './arayuz.js';
const CSS = `
#ekr{position:absolute;inset:0;z-index:5;--tr:#ffb45a;--mv:#bfe0ff;--sag:max(34px,calc(env(safe-area-inset-right) + 18px));--ust:max(28px,calc(env(safe-area-inset-top) + 14px))}
#ust #imlec{z-index:60;transition:opacity .35s,width .22s,height .22s,margin .22s,border-color .22s,box-shadow .22s}
#ust.ekrA #olcek,#ust.ekrA #durak,#ust.ekrA #geri,#ust.ekrA #geriT,#ust.ekrA #ipucu,#ust.ekrA #tik,#ust.ekrA #goster,#ust.ekrA #son{opacity:0!important;pointer-events:none!important}
#ust.ekrA.ekrF #imlec{opacity:.95!important}
#ust.ekrA.ekrU #imlec{width:46px;height:46px;margin:-23px 0 0 -23px;border-color:#ffb45a;box-shadow:0 0 22px 2px rgba(255,160,70,.6)}
#ekr .ek{position:absolute;inset:0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .42s ease,visibility 0s .45s}
#ekr .ek.ac{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .9s ease}
#ekr .gol{position:absolute;inset:0;pointer-events:none}

#ekr .dg{-webkit-appearance:none;appearance:none;position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:15px;box-sizing:border-box;height:64px;min-width:216px;margin:0;padding:0 30px 0 24px;border:0;border-radius:32px;background:#fff;color:#140c06;font-family:inherit;font-size:22px;font-weight:600;letter-spacing:.015em;line-height:1;white-space:nowrap;cursor:none;pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;outline:0;box-shadow:0 0 0 0 rgba(255,180,90,0),0 12px 44px rgba(0,0,0,.42);transition:color .24s ease,box-shadow .3s ease,transform .2s cubic-bezier(.2,.8,.3,1)}
#ekr .ek:not(.ac) .dg{pointer-events:none}
#ekr .dg u{flex:none;position:relative;z-index:-1;width:24px;height:24px;border-radius:50%;background:#000;box-shadow:0 0 0 1.5px #fff,0 0 0 4px #ff9d3f,0 0 12px 5px rgba(255,150,60,.55);transition:transform .5s cubic-bezier(.3,.05,.2,1)}
#ekr .dg span{position:relative;transition:transform .42s cubic-bezier(.3,.05,.2,1)}
#ekr .dg:not(.iki).uz span,#ekr .dg:not(.iki):focus-visible span{transform:translateX(-16.5px)}
#ekr .dg:focus-visible{outline:2.5px solid #ffb45a;outline-offset:5px}
#ekr .dg:active,#ekr .dg.bas{transform:scale(.955)}
#ekr .dg.uz,#ekr .dg:focus-visible{color:#fff;box-shadow:0 0 0 2.5px #ffb45a,0 0 46px 4px rgba(255,150,60,.55)}
#ekr .dg.uz u,#ekr .dg:focus-visible u{transform:scale(19)}
#ekr .dg.iki{background:rgba(9,6,5,.46);color:#fff;font-weight:500;padding:0 30px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.72)}
#ekr .dg.iki u{display:none}
#ekr .dg.iki.uz,#ekr .dg.iki:focus-visible{background:#fff;color:#140c06;box-shadow:inset 0 0 0 1.5px #fff,0 0 30px rgba(255,255,255,.22)}

#eB{--W:min(25vw,45vh);--B:216px;--x:max(calc(15vw - var(--B) / 2),calc(env(safe-area-inset-left) + 24px))}
#eB .gol{background:radial-gradient(ellipse 56% 92% at 4% 52%,rgba(8,5,3,.84),rgba(8,5,3,.62) 38%,rgba(8,5,3,.24) 70%,rgba(8,5,3,0) 100%)}
#ekr .kat{position:absolute;pointer-events:none;transition:transform 1.1s cubic-bezier(.15,.7,.2,1),opacity 1.1s ease;will-change:transform}
#ekr .kat img{display:block;width:100%;height:100%;object-fit:cover}
/* arka1: çay masası ve İstanbul; ortadaki yumuşak pencereden canlı oyunun deliği görünür */
#eB .k1{inset:-2.5%;-webkit-mask-image:radial-gradient(ellipse 25% 44.5% at 52% 71%,transparent 54%,rgba(0,0,0,.55) 78%,#000 100%);mask-image:radial-gradient(ellipse 25% 44.5% at 52% 71%,transparent 54%,rgba(0,0,0,.55) 78%,#000 100%)}
#eB .k3{right:.5%;bottom:-1.5%;height:76%;width:38.5%}
#ekr .k3 img,#ekr .k4 img{object-fit:contain;object-position:50% 100%}
#eB.ac .k3 img{transform-origin:60% 95%;animation:ekrMarti 5.6s ease-in-out infinite} /* martı delikten yana hafifçe çekilir, ayakları yerinden oynamaz */
@keyframes ekrMarti{0%,100%{transform:rotate(.35deg)}45%{transform:rotate(-.75deg) translateX(-.25%)}60%{transform:rotate(-.6deg)}}
/* arka2: yutulan şehir; ortadaki boşlukta canlı oyunun halkası ya da öteki delik durur (boşluğun ortası ekranın %45,4'ü). Martı önde, solda */
#eS .k2{left:-2.5%;right:-2.5%;top:-11.7%;bottom:-2.5%;-webkit-mask-image:radial-gradient(circle 50vh at 50% 50%,transparent 37%,#000 43.5%);mask-image:radial-gradient(circle 50vh at 50% 50%,transparent 37%,#000 43.5%)}
#eS:not(.kzn) .k2{-webkit-mask-image:radial-gradient(ellipse 58vh 50vh at 50% 50%,transparent 40%,rgba(0,0,0,.8) 74%,#000 100%);mask-image:radial-gradient(ellipse 58vh 50vh at 50% 50%,transparent 40%,rgba(0,0,0,.8) 74%,#000 100%)}
#eS .k4{left:.5%;bottom:-13%;height:54%;width:28%;filter:brightness(.86)}
#ekr .k4 img{object-position:0 100%}
#eS .kt>.k4{display:none}
#eB .yz{position:absolute;left:var(--x);bottom:calc(30% + 64px);width:var(--W);transform-origin:72% 42%;transition:transform .45s cubic-bezier(.6,0,.95,.5),opacity .4s ease}
#eB h1{margin:0;font-size:0;line-height:0}
#eB h1 svg{display:block;width:100%;height:auto;overflow:visible}
#eB h1 .hr{filter:drop-shadow(0 2px 14px rgba(0,0,0,.4))}
#eB p{margin:clamp(12px,2.6vh,30px) 0 0;font-size:clamp(15px,2.15vh,26px);font-weight:500;letter-spacing:.035em;line-height:1.2;white-space:nowrap;text-shadow:0 1px 14px rgba(0,0,0,.7)}
#eB .dg{position:absolute;left:var(--x);top:70%;width:var(--B);margin-top:-32px}
#eB:not(.ac) .yz{transform:scale(.05) rotate(-24deg);opacity:0}
#eB.ac .yz{transition:none}
#eB.ac .hr path,#eB.ac .hr g{animation:ekrGel .95s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:calc(var(--i,0) * .055s + .15s)}
#eB.ac p{animation:ekrGel .9s cubic-bezier(.2,.7,.2,1) .75s backwards}
#eB.ac .dg{animation:ekrDg .8s cubic-bezier(.2,.7,.2,1) .9s backwards}
#eB .dn{animation:ekrDon 16s linear infinite}
/* "Oyna": ad ve düğme sarmal çizerek arkadaki gerçek deliğe yutulur (--gx,--gy: öğenin ortasından deliğe) */
#eB .yz,#eB .dg{will-change:transform,opacity} #eB .gol{will-change:opacity} /* katmanlar baştan ayrılır: tıklayınca ekran kartı beklemez */
#eB.yut .dn,#eB.yut .hr path,#eB.yut .hr g{animation:none} #eB.yut{opacity:1;visibility:visible;transition:none} #eB.yut .gol,#eB.yut .kat{opacity:0!important;transition:opacity .55s ease-in-out} #eB.yut .yz,#eB.yut .dg{transition:none;transform-origin:50% 50%;opacity:1;animation:ekrYut .74s cubic-bezier(.5,0,.8,.55) forwards} #eB.yut .dg{animation-duration:.6s} #eB.yut .dg{background:#000;color:#fff;box-shadow:0 0 0 2.5px #ffb45a,0 0 40px 4px rgba(255,150,60,.5)} #eB.yut .dg u{visibility:hidden}
@keyframes ekrYut{from{opacity:1;transform:translate(var(--gx),var(--gy)) rotate(0deg) translate(calc(var(--gx) * -1),calc(var(--gy) * -1)) scale(1)}72%{opacity:1}to{opacity:0;transform:translate(var(--gx),var(--gy)) rotate(96deg) translate(0px,0px) scale(.015)}}
@keyframes ekrGel{from{opacity:0;transform:translateY(9px)}}
@keyframes ekrDg{from{opacity:0}}
@keyframes ekrDon{to{transform:rotate(360deg)}}

#eS .gol{background:linear-gradient(to top,rgba(5,3,3,.92),rgba(5,3,3,.80) 24%,rgba(5,3,3,.42) 42%,rgba(5,3,3,0) 62%)}
#eS.kzn .gol{background:none}
#eS.gv .gol{background:radial-gradient(ellipse 40% 60% at 50% 100%,rgba(5,3,6,.95),rgba(5,3,6,.86) 42%,rgba(5,3,6,.42) 72%,rgba(5,3,6,0) 100%)}
#eS:not(.kzn) .kt{top:67.5%}
#eS .kt{position:absolute;left:max(16px,env(safe-area-inset-left));right:max(16px,env(safe-area-inset-right));top:65.5%;display:flex;flex-direction:column;align-items:center;text-align:center}
#eS h2{margin:0;font-size:clamp(28px,4.9vh,66px);font-weight:600;letter-spacing:.004em;line-height:1.1;text-shadow:0 2px 26px rgba(0,0,0,.7)}
#eS .al{text-wrap-style:balance;margin:.55em 0 0;font-size:clamp(14px,2vh,25px);font-weight:500;letter-spacing:.02em;line-height:1.3;opacity:.86;text-shadow:0 1px 12px rgba(0,0,0,.8)}
#eS .al:empty{display:none}
#eS .sk{display:flex;align-items:baseline;justify-content:center;gap:clamp(16px,1.7vw,30px);margin-top:clamp(8px,2vh,24px);font-variant-numeric:tabular-nums;text-shadow:0 1px 12px rgba(0,0,0,.8)}
#eS .sk div{display:flex;align-items:baseline;gap:.5em;font-size:clamp(14px,1.9vh,22px);white-space:nowrap}
#eS .sk em{font-style:normal;font-weight:500;letter-spacing:.03em;opacity:.72}
#eS .sk b{font-weight:600;font-size:1.32em;letter-spacing:.01em}
#eS .sk .rk em{opacity:1;color:var(--tr);font-weight:600}
#eS .dl{display:flex;gap:16px;margin-top:clamp(14px,3.1vh,38px)}
#eS .yok{display:none}
#eS.ac .kt>*{animation:ekrGel .85s cubic-bezier(.2,.7,.2,1) backwards}
#eS.ac .kt>:nth-child(1){animation-delay:.15s} #eS.ac .kt>:nth-child(2){animation-delay:.3s} #eS.ac .kt>:nth-child(3){animation-delay:.42s} #eS.ac .kt>:nth-child(4){animation-delay:.55s}

#eK{transform-origin:100% 0;position:absolute;right:var(--sag);top:var(--ust);text-align:right;opacity:0;transition:opacity .5s;text-shadow:0 1px 14px rgba(0,0,0,.65),0 0 3px rgba(0,0,0,.4)}
#eK.gor{opacity:1}
#eK>b{display:block;font-size:28px;font-weight:600;letter-spacing:.01em;line-height:1;font-variant-numeric:tabular-nums;transition:color .4s}
#eK>b.art{color:#ffdcae;transition-duration:.1s}
#eK>small{display:block;margin-top:7px;font-size:12.5px;font-weight:500;letter-spacing:.045em;line-height:1;opacity:.82;font-variant-numeric:tabular-nums}
#eK>small.rk{color:var(--tr);opacity:1;font-weight:600}
#eK>small:empty{display:none}
#eG{position:absolute;right:0;top:calc(100% + 15px);display:flex;flex-direction:column;align-items:flex-end;gap:7px}
#eG div{display:flex;align-items:baseline;gap:.5em;font-size:15.5px;font-weight:500;letter-spacing:.02em;line-height:1.1;white-space:nowrap;animation:ekrSat .32s cubic-bezier(.2,.8,.3,1) backwards;transition:opacity .35s,transform .35s}
#eG div b{font-weight:700;color:#ffd196;font-variant-numeric:tabular-nums}
#eG div.b{font-size:23px;font-weight:600}
#eG div.git{opacity:0;transform:translateY(5px)}
@keyframes ekrSat{from{opacity:0;transform:translateX(16px)}}

#eO{transform-origin:50% 0;position:absolute;left:50%;top:max(20px,calc(env(safe-area-inset-top) + 8px));width:0;display:flex;flex-direction:column;align-items:center;white-space:nowrap}
#eY{position:relative;display:flex;flex-direction:column;align-items:center;opacity:0;transform:translateY(-10px);transition:opacity .5s,transform .5s cubic-bezier(.2,.8,.3,1);text-shadow:0 1px 10px rgba(0,0,0,.75),0 0 3px rgba(0,0,0,.45)}
#eY.gor{opacity:1;transform:none}
#eY::before{content:"";position:absolute;z-index:-1;left:-34%;right:-34%;top:-46%;bottom:-40%;background:radial-gradient(closest-side,rgba(0,0,0,.5),rgba(0,0,0,.3) 55%,rgba(0,0,0,0));pointer-events:none}
#eY .sr{display:grid;grid-template-columns:104px auto 104px;align-items:end;column-gap:14px}
#eY .d{line-height:1;padding-bottom:3px} #eY .d.a{text-align:right}
#eY .d b{display:block;font-size:20px;font-weight:600;letter-spacing:.01em;font-variant-numeric:tabular-nums}
#eY .d small{display:block;margin-bottom:5px;font-size:12.5px;font-weight:500;letter-spacing:.05em;opacity:.85}
#eY .d.a b{color:#ffc987} #eY .d.o b{color:var(--mv)}
#eY .hl{display:flex;align-items:flex-end;justify-content:center;gap:9px;height:56px;min-width:100px}
#eY .hl i{flex:none;display:block;box-sizing:border-box;width:20px;height:20px;border-radius:50%;background:#000;border:3px solid #ffab4a;box-shadow:0 0 15px 1px rgba(255,160,70,.75)}
#eY .hl i+i{border-color:#cfe8ff;box-shadow:0 0 15px 1px rgba(90,165,255,.9)}
#eY .cz{position:relative;width:236px;height:2px;margin-top:8px;border-radius:1px;background:rgba(255,255,255,.28)}
#eY .cz i{position:absolute;top:0;height:2px;width:0;border-radius:1px;background:#ffb45a;box-shadow:0 0 8px rgba(255,160,70,.9);left:0}
#eY .cz i+i{left:auto;right:0;background:#cfe8ff;box-shadow:0 0 8px rgba(90,165,255,.95)}
#eY .hk{display:flex;align-items:center;gap:11px;margin-top:10px;font-size:15px;font-weight:600;letter-spacing:.02em;line-height:1}
#eY .hk b{display:inline-flex;align-items:center;gap:7px;padding:6px 12px 6px 10px;border-radius:14px;font-weight:600;background:rgba(0,0,0,.42)}
#eY .hk b::before{content:"";width:8px;height:8px;border-radius:50%;background:#ffb45a}
#eY .hk small{font-size:14px;font-weight:500;opacity:.95;font-variant-numeric:tabular-nums} #eY .hk small:empty{display:none}
#eY.teh .hk b{background:#ff5a3d;color:#1b0400;text-shadow:none;box-shadow:0 0 22px rgba(255,80,50,.55)}
#eY.teh .hk b::before{width:0;height:0;border-radius:0;background:none;border:5.5px solid transparent;border-top-width:0;border-bottom:9px solid #1b0400}
#eY.teh.yak .hk b{animation:ekrNb .62s ease-in-out infinite alternate}
@keyframes ekrNb{to{transform:scale(1.09);box-shadow:0 0 34px 4px rgba(255,80,50,.85)}}
#eH{text-wrap-style:balance;margin-top:14px;font-size:20px;font-weight:500;letter-spacing:.02em;line-height:1.25;text-align:center;opacity:0;transform:translateY(-6px);transition:opacity .4s,transform .4s,margin-top .5s cubic-bezier(.2,.8,.3,1);text-shadow:0 1px 14px rgba(0,0,0,.8),0 0 4px rgba(0,0,0,.5)}
#eH.gor{opacity:1;transform:none}
#eO.bos #eH{margin-top:-104px}
#ust.ekrA #eK,#ust.ekrA #eO{opacity:0;transition:opacity .3s}

@media(max-width:600px){
#ekr{--sag:max(16px,env(safe-area-inset-right));--ust:max(18px,calc(env(safe-area-inset-top) + 8px))}
#eK>b{font-size:22px} #eK>small{font-size:11.5px;margin-top:5px} #eG{top:calc(100% + 13px);transition:top .4s} #ekr.kyv #eG{top:calc(100% + 66px)} #ekr.hbr #eG{top:calc(100% + 142px)} #eG div{font-size:14px} #eG div.b{font-size:19px}
#eO{left:47%;top:max(14px,calc(env(safe-area-inset-top) + 4px))}
#eY .sr{grid-template-columns:58px auto 58px;column-gap:8px} #eY .d b{font-size:16px} #eY .d small{font-size:11.5px;margin-bottom:4px} #eY .hl{height:42px;min-width:76px;gap:6px} #eY .cz{width:176px;margin-top:7px} #eY .hk{font-size:14px;margin-top:8px;gap:8px} #eY .hk small{font-size:13px}
#eH{font-size:16px;white-space:normal;width:52vw;margin-left:88px} #eO.bos #eH{margin-top:-36px}
}
@media(max-height:480px){
#eB{--W:min(30vw,51vh);--B:184px} #ekr .dg{height:52px;min-width:184px;font-size:19px;border-radius:26px} #eB .dg{margin-top:-26px} #eB .yz{bottom:calc(30% + 40px)} #eB p{margin-top:10px}
#eS .kt,#eS:not(.kzn) .kt{top:auto;bottom:max(10px,env(safe-area-inset-bottom))} #eS h2{font-size:24px} #eS .al{font-size:13px;margin-top:3px} #eS .sk{margin-top:4px} #eS .sk div{font-size:13px} #eS .dl{margin-top:8px} #eS .dg{height:48px;min-width:172px;font-size:17px}
#eY .hl{height:40px} #eY .d b{font-size:17px} #eY .cz{margin-top:6px} #eY .hk{margin-top:7px;font-size:14px} #eO{top:10px} #eH{font-size:16px;white-space:normal;width:min(44vw,380px)} #eO.bos #eH{margin-top:-78px}
}
@media(max-aspect-ratio:1/1){
#eB{--W:min(66vw,34vh);--B:min(68vw,264px);--x:calc(50% - var(--B) / 2)}
#eB .yz{left:calc(50% - var(--W) / 2);bottom:auto;top:max(9.5%,calc(env(safe-area-inset-top) + 34px));text-align:center}
#eB .dg{top:86%}
#eB .gol{background:linear-gradient(to bottom,rgba(8,5,3,.70),rgba(8,5,3,.50) 24%,rgba(8,5,3,0) 44%),linear-gradient(to top,rgba(8,5,3,.72),rgba(8,5,3,.34) 17%,rgba(8,5,3,0) 34%)}
/* dikeyde İstanbul adın arkasında ufka kadar iner, altında canlı masa; martı o masanın üstünde */
#eB .k1{top:-1%;bottom:auto;height:78%;-webkit-mask-image:linear-gradient(to bottom,#000 43%,transparent 54%);mask-image:linear-gradient(to bottom,#000 43%,transparent 54%)}
#eB .k1 img{object-position:27% 50%}
#eB .k3{left:auto;right:-3%;width:47%;height:24.5%;bottom:36%}
#eS .k2{top:-2.5%;bottom:10.5%}
#eS.kzn .k2{-webkit-mask-image:linear-gradient(to top,transparent,#000 20%),radial-gradient(circle 50vh at 50% 50%,transparent 30%,#000 36.5%);mask-image:linear-gradient(to top,transparent,#000 20%),radial-gradient(circle 50vh at 50% 50%,transparent 30%,#000 36.5%);-webkit-mask-composite:source-in;mask-composite:intersect}
#eS:not(.kzn) .k2{-webkit-mask-image:linear-gradient(to top,transparent,#000 20%),radial-gradient(ellipse 58vh 50vh at 50% 50%,transparent 36%,rgba(0,0,0,.8) 70%,#000 100%);mask-image:linear-gradient(to top,transparent,#000 20%),radial-gradient(ellipse 58vh 50vh at 50% 50%,transparent 36%,rgba(0,0,0,.8) 70%,#000 100%);-webkit-mask-composite:source-in;mask-composite:intersect}
#eS.gv .gol{background:linear-gradient(to top,rgba(5,3,6,.95),rgba(5,3,6,.80) 30%,rgba(5,3,6,.30) 44%,rgba(5,3,6,0) 54%)}
#eS>.k4{display:none} #eS .kt>.k4{display:block;left:auto;right:3vw;bottom:100%;width:17vh;height:17vh;margin:0 0 -1.5vh} #eS .kt>.k4 img{object-position:100% 100%} /* dikeyde martı başlığın üstüne konar */
#eS:not(.kzn) .kt{top:auto;bottom:max(22px,calc(env(safe-area-inset-bottom) + 14px))} #ust.ekrK #kunye{opacity:0!important}
#eS .dl{flex-direction:column;align-items:center;gap:12px} #eS .dg{min-width:264px;height:56px}
}
@media(prefers-reduced-motion:reduce){#ekr *,#ekr *::before{animation:none!important;transition-duration:.01s!important} #eB .kat{transform:none!important}}
`;
/* Ad çizgiyle kurulur (yazı tipine bağlı değil). DELİK'in noktası oyundaki delik; İ'nin gövdesi ona doğru incelip akar. */
const AD = `<svg viewBox="0 0 334 257" role="img" aria-label="Kara Delik"><defs>
<clipPath id="ek1"><rect x="-4" y="0" width="342" height="100"/></clipPath><clipPath id="ek2"><rect x="-4" y="157" width="342" height="100"/></clipPath>
<linearGradient id="ek3" gradientUnits="userSpaceOnUse" x1="0" y1="146" x2="0" y2="212"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".38" stop-color="#ffd6a0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<radialGradient id="ek4"><stop offset=".3" stop-color="#ff9a3c" stop-opacity=".62"/><stop offset=".55" stop-color="#ff8a2c" stop-opacity=".2"/><stop offset="1" stop-color="#ff7a1c" stop-opacity="0"/></radialGradient>
<linearGradient id="ek5" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff3df"/><stop offset=".45" stop-color="#ffbd6b"/><stop offset="1" stop-color="#e8701a"/></linearGradient></defs>
<g class="hr" fill="none" stroke="#fff" stroke-width="11.5" stroke-miterlimit="12"><g clip-path="url(#ek1)"><path style="--i:0" d="M5.75-2V102M62-6L5.75 61M27 35L66 106"/><path style="--i:1" d="M63 106L105-8L147 106M80 67.5H130"/><path style="--i:2" d="M167.75 102V5.75H193a24.2 24.2 0 0 1 0 48.4H167.75M191 53L227 106"/><path style="--i:3" d="M239 106L281-8L323 106M256 67.5H306"/></g>
<g clip-path="url(#ek2)"><path style="--i:4" d="M5.75 162.75H30a44.25 44.25 0 0 1 0 88.5H5.75Z"/><path style="--i:5" d="M151 162.75H105.75V251.25H151M105.75 206H146"/><path style="--i:6" d="M176.75 155V251.25H219"/><path style="--i:8" d="M271.75 155V259M328 151L271.75 218M293 192L332 263"/></g></g>
<g class="hr"><path style="--i:7" fill="url(#ek3)" d="M235.75 257V207C235.75 185 240.7 172 240.7 148H242.3C242.3 172 247.25 185 247.25 207V257Z"/>
<g style="--i:9"><g transform="translate(241.5 129)"><circle r="50" fill="url(#ek4)"/><g class="dn"><circle r="18.6" fill="none" stroke="url(#ek5)" stroke-width="5.4"/></g><circle r="15.6" fill="#000"/><circle r="15.7" fill="none" stroke="#fff6e8" stroke-width="1.7"/><path transform="rotate(-9)" d="M-32 .6C-19 6.6 19 6.6 32-.6C19 2.4-19 2.9-32 .6Z" fill="url(#ek5)"/></g></g></g></svg>`;
const DUG = (n, ad) => `<button type="button" class="dg" data-n="${n}" aria-label="${ad}"><u></u><span>${ad}</span></button>`;
const HTML = `<div class="ek" id="eB" role="dialog" aria-label="Başlangıç"><div class="gol"></div><div class="yz"><h1>${AD}</h1><p>Çayın soğuyor.</p></div>${DUG('oyna', 'Oyna')}</div>
<div class="ek" id="eS" role="dialog" aria-label="Oyun bitti"><div class="gol"></div><div class="kt"><h2></h2><p class="al"></p><div class="sk"><div><em>Skor</em><b class="s1"></b></div><div class="s3"><em class="s4">En iyi</em><b class="s2"></b></div></div><div class="dl">${DUG('geri', 'Zamanı geri sar')}${DUG('bastan', 'Yeniden oyna')}</div></div></div>
<div id="eK"><b></b><small></small><div id="eG" aria-hidden="true"></div></div>
<div id="eO" class="bos"><div id="eY"><div class="sr"><div class="d a"><small>sen</small><b></b></div><div class="hl"><i></i><i></i></div><div class="d o"><small>öteki</small><b></b></div></div><div class="cz"><i></i><i></i></div><div class="hk"><b></b><small></small></div></div><div id="eH" role="status"></div></div>`;
const binlik = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const BOS = { classList: { add() {}, remove() {}, toggle() {} }, style: {}, setAttribute() {}, addEventListener() {}, appendChild() {} };
export function ekranKur({ kok, telefon, sec }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const e = document.createElement('div'); e.id = 'ekr'; e.innerHTML = HTML; kok.appendChild?.(e);
  const $ = (s) => (e.querySelector && e.querySelector(s)) || BOS, sakin = !!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches;
  /* yalnız değişince DOM'a dokunan yazıcılar */
  const metin = (el) => { let s = ''; return (v) => { if (v !== s) { s = v; el.textContent = v; } }; }, sinif = (el, c) => { let s = false; return (v) => { v = !!v; if (v !== s) { s = v; el.classList.toggle(c, v); } }; }, boyut = (el, k) => { let s = -1; return (v) => { if (Math.abs(v - s) > 0.2) { s = v; for (const a of k) el.style[a] = v.toFixed(1) + 'px'; } }; };
  const eB = $('#eB'), eS = $('#eS'), dug = { oyna: $('#eB .dg'), geri: $('#eS [data-n=geri]'), bastan: $('#eS [data-n=bastan]') }, durum = { acik: null, bir: null, an: -1e9 };
  const kokA = sinif(kok, 'ekrA'), kokU = sinif(kok, 'ekrU'), kokF = sinif(kok, 'ekrF'), kokK = sinif(kok, 'ekrK');
  const sectir = (n) => { const an = performance.now(); if (!durum.acik || an - durum.an < 700) return false; durum.an = an; sec(n); return true; };
  for (const n in dug) { const d = dug[n]; let id = null; const uz = sinif(d, 'uz'), bas = sinif(d, 'bas');
    const icinde = (o) => { const r = d.getBoundingClientRect?.(); return !r || !(r.width > 0) || (o.clientX >= r.left - 8 && o.clientX <= r.right + 8 && o.clientY >= r.top - 8 && o.clientY <= r.bottom + 8); };
    d.addEventListener?.('pointerdown', (o) => { if (o.button > 0) return; id = o.pointerId; bas(true); }); d.addEventListener?.('pointerup', (o) => { const t = id === o.pointerId && icinde(o); id = null; bas(false); if (o.pointerType === 'touch') uz(false); if (t) sectir(n); }); d.addEventListener?.('pointercancel', () => { id = null; bas(false); uz(false); });
    d.addEventListener?.('pointerenter', (o) => { if (o.pointerType !== 'touch') { uz(true); kokU(true); } }); d.addEventListener?.('pointerleave', () => { uz(false); bas(false); kokU(false); }); d.addEventListener?.('click', () => sectir(n)); d.birak = () => { uz(false); bas(false); kokU(false); id = null; if (globalThis.document?.activeElement === d) d.blur?.(); }; }
  /* üç görsel, dört yer: kaynak boşsa öğe hiç kurulmaz; bozuksa kaldırılır */
  const kat = {}, YER = { arka1: ['k1', -9, eB, 'arka1'], karakter: ['k3', -20, eB, 'karakter'], arka2: ['k2', -9, eS, 'arka2'], karakter2: ['k4', -18, eS, 'karakter'], karakter3: ['k4', 0, $('#eS .kt'), 'karakter'] };
  const gorsel = () => { const G = globalThis.window?.GORSEL; if (!G) return; for (const a in YER) { const [c, , ek, ad] = YER[a]; if (!G[ad] || kat[a]) continue; const k = document.createElement('div'), im = document.createElement('img'); k.className = 'kat ' + c; im.alt = ''; im.draggable = false; im.decoding = 'async'; if (k.style) k.style.opacity = '0'; im.onload = () => { k.style.opacity = '1'; if (a === 'arka2') eS.classList.add('gv'); }; im.onerror = () => { k.remove?.(); kat[a] = null; G[ad] = ''; /* açılmayan görselin yeri hiç yokmuş gibi: ana.js kadrajı ve döngüyü eski hâline alır */ }; k.appendChild?.(im); kat[a] = k; if (ek === eB || ek === eS) ek.insertBefore?.(k, $(ek === eB ? '#eB .gol' : '#eS .gol')); else ek.appendChild?.(k); im.src = G[ad]; } };
  const imlec = kok.querySelector?.('#imlec') || BOS;
  globalThis.addEventListener?.('pointermove', (o) => { if (o.pointerType === 'touch') { kokF(false); return; } if (!durum.acik) return; kokF(true); imlec.style.transform = `translate(${o.clientX}px,${o.clientY}px)`; if (sakin || telefon) return; const x = o.clientX / innerWidth * 2 - 1, y = o.clientY / innerHeight * 2 - 1; for (const a in kat) if (kat[a] && (YER[a][2] === eB) === (durum.acik === 'baslangic')) kat[a].style.transform = `translate3d(${(x * YER[a][1]).toFixed(1)}px,${(y * YER[a][1] * 0.45).toFixed(1)}px,0)`; }, { passive: true });
  const ac = (tur, bir) => { durum.acik = tur; durum.bir = bir; durum.an = tur === 'bitis' && !globalThis.window?.KURU ? performance.now() : -1e9; /* ekran açılırken basılan tuş düğme sayılmaz */ for (const n in dug) dug[n].birak?.(); eB.classList.toggle('ac', tur === 'baslangic'); eS.classList.toggle('ac', tur === 'bitis'); kokA(!!tur); if (tur !== 'bitis') kokK(false); };

  const E = { kok: e, get acik() { return durum.acik; } };
  E.baslangic = (v, h) => { /* h: kapanırken adın yutulacağı deliğin ekrandaki yeri {x, y} 0..1 */ if (v) { if (durum.acik === 'baslangic') return; gorsel(); eB.style.display = ''; eB.classList.remove('yut'); ac('baslangic', 'oyna'); } else if (durum.acik === 'baslangic') { if (h && !sakin && eB.getBoundingClientRect) { for (const x of [$('#eB .yz'), dug.oyna]) { const r = x.getBoundingClientRect?.(); if (!r || !(r.width > 0)) continue; x.style.setProperty?.('--gx', (h.x * innerWidth - r.left - r.width / 2).toFixed(1) + 'px'); x.style.setProperty?.('--gy', (h.y * innerHeight - r.top - r.height / 2).toFixed(1) + 'px'); } eB.classList.add('yut'); setTimeout(() => { if (durum.acik !== 'baslangic') eB.style.display = 'none'; }, 780); } ac(null, null); } };
  const bH = metin($('#eS h2')), bA = metin($('#eS .al')), b1 = metin($('#eS .s1')), b2 = metin($('#eS .s2')), b4 = metin($('#eS .s4')), bR = sinif($('#eS .s3'), 'rk'), bK = sinif(eS, 'kzn'), gY = sinif(dug.geri, 'yok'), iki = sinif(dug.bastan, 'iki');
  E.bitis = (d) => { if (!d) { if (durum.acik === 'bitis') ac(null, null); kokK(false); return; } const k = d.tur === 'kazandi', g = !k && !!d.geriHakki; bK(k); kokK(!k); bH(k ? 'Ay’ı yuttun.' : g ? 'Öteki seni yuttu.' : 'Öteki seni yine yuttu.'); bA(k || !d.o || !d.ben ? '' : `Buluştuğunuzda o ${d.o}, sen ${d.ben} boyundaydın.`); b1(binlik(d.skor || 0)); bR(d.rekor); b4(d.rekor ? 'Yeni rekor' : 'En iyi'); b2(d.rekor ? '' : binlik(Math.max(d.enIyi || 0, d.skor || 0))); gY(!g); iki(g); if (durum.acik === 'bitis') durum.bir = g ? 'geri' : 'bastan'; else ac('bitis', g ? 'geri' : 'bastan'); };
  E.birincil = () => { if (!durum.acik) return false; const o = globalThis.document?.activeElement, n = Object.keys(dug).find(x => dug[x] === o) || durum.bir; sectir(n); return true; };

  /* skor: görünen sayı hedefe akar */
  const sB = $('#eK>b'), sY = metin(sB), sA = sinif(sB, 'art'), sE = metin($('#eK>small')), sR = sinif($('#eK>small'), 'rk'), sG = sinif($('#eK'), 'gor'); let gos = 0, sonAn = 0;
  E.skor = ({ puan = 0, enIyi = 0, gor }) => { const an = performance.now(), dt = Math.min(0.1, Math.max(0, an - sonAn) / 1000), h = Math.round(puan) || 0; sonAn = an; sG(gor); if (!gor) gos = h; else if (gos !== h) { gos += (h - gos) * (1 - Math.exp(-dt * 8)); if (Math.abs(h - gos) < 0.6) gos = h; } sA(h - gos > 0.6); sY(binlik(gos)); const r = enIyi > 0 && h >= enIyi; sR(r); sE(r ? 'yeni rekor' : enIyi > 0 ? 'en iyi ' + binlik(enIyi) : ''); };
  /* kazanç satırları: en yenisi üstte */
  const gK = $('#eG'), sat = [], TEK = new Set(['Ay', 'Boğaz Köprüsü', 'Galata Kulesi']); /* parça parça yutulan tek şeyler sayılmaz */ const sil = (s, hemen) => { const i = sat.indexOf(s); if (i < 0) return; sat.splice(i, 1); clearTimeout(s.z); if (hemen) { s.el.remove?.(); return; } /* yer açmak için atılan satır solarken yer kaplamaz: büyükler aşağı itilmez */ s.el.classList.add('git'); setTimeout(() => s.el.remove?.(), 380); };
  E.kazanc = (ad, puan, buyuk, adet = 1) => { const an = performance.now(); let s = sat.find(x => x.ad === ad && an - x.an < 900); if (!s && !buyuk) { const k = sat.filter(x => !x.iri); if (sat.length - k.length > 2) return; if (k.length >= Math.max(1, Math.min(2, 3 - (sat.length - k.length))) && an - k[k.length - 1].dog < 450) { ad = 'karışık eşya'; s = sat.find(x => x.ad === ad && an - x.an < 900); } } /* kalabalıkta küçükler tek satırda toplanır, büyük lokmanın satırını itemez */ if (!s) { const el = document.createElement('div'); el.innerHTML = '<span></span><b></b>'; if (buyuk) el.className = 'b'; s = { ad, iri: !!buyuk, dog: an, n: 0, p: 0, el, a: el.querySelector?.('span') || BOS, b: el.querySelector?.('b') || BOS }; sat.push(s); if (gK.prepend) gK.prepend(el); else gK.appendChild?.(el); while (sat.length > 3) sil(sat.find(x => !x.iri) || sat[0], true); } s.n += adet; s.p += puan; s.an = an; s.a.textContent = ad + (s.n > 1 && !TEK.has(ad) ? ' ×' + binlik(s.n) : ''); s.b.textContent = '+' + binlik(s.p); clearTimeout(s.z); s.z = setTimeout(() => sil(s), buyuk ? 2700 : 1400); };
  /* kıyas: büyük olan hep aynı boyda çizilir, küçük olan gerçek oranında; çizgi iki uçtan ortaya dolar, dokununca buluşma */
  const Y = { g: sinif($('#eY'), 'gor'), bos: sinif($('#eO'), 'bos'), teh: sinif($('#eY'), 'teh'), yak: sinif($('#eY'), 'yak'), a: metin($('#eY .a b')), o: metin($('#eY .o b')), h: metin($('#eY .hk b')), k: metin($('#eY .hk small')), r1: boyut($('#eY .hl i'), ['width', 'height']), r2: boyut($('#eY .hl i+i'), ['width', 'height']), c1: boyut($('#eY .cz i'), ['width']), c2: boyut($('#eY .cz i+i'), ['width']) }, cz = $('#eY .cz'); let enK = 0, czG = null; $('#eO').classList.add('bos');
  E.kiyas = (d) => { Y.g(d); $bos(!d); if (!d) { enK = 0; return; } const b = Math.max(d.ben, d.o, 1e-6), dar = innerWidth < 600, kisa = innerHeight < 480, C = dar ? 42 : kisa ? 40 : 56, t = d.o > d.ben, v = d.kalan != null && isFinite(d.kalan); Y.r1(Math.max(9, d.ben / b * C)); Y.r2(Math.max(9, d.o / b * C)); Y.a(boyYaz(d.ben)); Y.o(boyYaz(d.o)); Y.teh(t); Y.h(t ? 'senden büyük' : d.ben < (d.varis || 0) ? 'şimdilik büyüksün' : 'sen büyüksün'); if (v !== czG) { czG = v; cz.style.visibility = v ? 'visible' : 'hidden'; } if (v) { const k = Math.max(0, d.kalan); enK = Math.max(enK, k, 6); const w = (1 - k / enK) * (dar ? 88 : 118); Y.c1(w); Y.c2(w); Y.k('buluşma ' + Math.ceil(k) + ' sn'); Y.yak(k < 6); } else { enK = 0; Y.k(''); Y.yak(false); } };
  let bosDur = true; const $bos = (v) => { if (v !== bosDur) { bosDur = v; $('#eO').classList.toggle('bos', v); e.classList.toggle('kyv', !v); } };
  const hE = $('#eH'), hY = metin(hE), hS = sinif(hE, 'gor'), hB = sinif(e, 'hbr'), hG = (v) => { hS(v); hB(v); }; let hZ = 0; E.haber = (m, sn = 3) => { clearTimeout(hZ); if (!m) { hG(false); return; } hY(m); hG(true); hZ = setTimeout(() => hG(false), sn * 1000); };
  /* kıyas en önemli bilgi: yüksek ekranda birlikte büyür */
  const olcekle = () => { const dar = innerWidth < 600 || innerHeight < 480, h = innerHeight || 900, k = dar ? 1 : Math.max(1, Math.min(2.4, h / 880, innerWidth / 700)), m = dar ? 1 : Math.min(2, Math.max(1, h / 1080)); $('#eO').style.transform = k > 1 ? `scale(${k.toFixed(3)})` : ''; $('#eK').style.transform = m > 1 ? `scale(${m.toFixed(3)})` : ''; }; olcekle(); globalThis.addEventListener?.('resize', olcekle);
  gorsel(); return E;
}
