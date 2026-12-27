// Omurga suya karşı direnirken iskele tarafına yatış. Bağlantılar
// yukarıdan aşağı kopar, sac plaka ancak güverte açıldıktan sonra bükülür.
void gemiBuk(mat2 ry,inout vec3 pos,inout vec3 n){
  float t=olcek.w;
  float kat=uv.x;
  vec3 bukulme=vec3(0.);
  if(abs(uv.y)>.99){
    float no=floor(abs(uv.y));
    float f=clamp((fract(abs(uv.y))-.018)/.964,.0,1.);
    float dis=step(.0,uv.y);
    float kuv=.5+.5*sin(12.93*no+1.64);
    float an=.119+.109*kuv+.039*P.z/30.;
    float kop=smoothstep(an,an+.061,t);
    float yay=sin(3.14159*f)*smoothstep(.0,an,t);
    float buk=sin((t-an)*17.+no*.514);
    kat+=(kat<1.?2.:1.)*mix(f,dis,kop);
    bukulme=vec3(sign(P.x)*(.28+.47*kuv),(.5-dis)*kop*.32,(.32+.46*kop)*buk)*yay;
  }
  float yuk=clamp(kat*.25,0.,1.);
  float agir=kat==5.?.91:kat==6.?.56:yuk;
  float tut=t>0.?1.:his.w;
  float boy=clamp(P.z/32.5,-1.,1.);
  vec3 a=konum.xyz, H=delik.xyz, kol=a-H;
  float d=min(delik.w,39.);
  float v=sin(3.141593*tut);
  vec4 dip=omurga(t,tut,boy);
  float devir=smoothstep(.0,.358,t);
  float surt=smoothstep(.029,.377,t);
  float oyna=sin(28.*zaman+P.z*.065)*.014*(v+.68*sin(3.14159*devir));
  float firla=sin(3.14159*smoothstep(.037,.73,t));
  float devin=(kat==5.?.661:kat==4.?.456:kat==6.?-.345:.158)*surt;
  float egil=dip.y+devin*agir+oyna;
  float yat=dip.x-.14*yuk*devir;
  vec3 p=P*olcek.xyz+bukulme;
  n.xz=transpose(ry)*n.xz;
  p.xy=dondur(yat+egim.y)*p.xy;
  p.yz=dondur(egil+egim.x)*p.yz;
  n.xy=dondur(yat)*n.xy;
  n.yz=dondur(egil)*n.yz;
  mat2 ayna=ry*dondur(-dip.z);
  p.xz=ayna*p.xz;
  n.xz=ayna*n.xz;
  float bas=.216+.078*boy-.149*agir;
  float son=.921+.066*boy-.199*agir;
  float u=smoothstep(max(.0,bas),son,t);
  float atis=sin(3.14159*u);
  // Baş bodoslama tamamen kalkmadan önce filikalar iki yana ayrılır.
  if(kat==6.)p+=firla*vec3(4.18*sign(P.x),7.32,6.36);
  p.y+=dip.w;
  p.y+=surt*agir*(kat==4.?17.:kat==5.?15.:10.);
  p.x+=agir*surt*(kat==5.?7.2:-5.3);
  p.z-=agir*6.47*surt;
  float yumusak=1.-.55*u;
  vec3 once=kol+p*yumusak;
  once.y+=d*atis*(.62+.23*agir);
  once.xz+=vec2(.166,-.378)*d*atis;
  vec3 mil=normalize(vec3(.497,.92,.34));
  float aci=(3.25+1.68*agir)*u*u;
  pos=H+cevir(once,mil,aci)*(1.-u);
  n=cevir(n,mil,aci);
  sicak=.28*atis+.21*u+.088*surt;
}
