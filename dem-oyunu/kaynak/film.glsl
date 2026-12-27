in vec2 uv;
out vec4 cikti;
uniform highp sampler2D kaynak;
uniform highp sampler2D par;
uniform highp sampler2D hale;
uniform vec4 akim;
vec3 film(vec3 x){
  x=max(vec3(0),x-.003);
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),.0,1.);
}
float parlak(vec3 a){
  float c=dot(a,vec3(.286,.6,.114));
  return c/(1.+c);
}
vec3 kenar(vec2 t){
  vec3 c=texture(kaynak,t).rgb;
  vec2 o=.78/ekran;
  vec2 p=vec2(o.x,-o.y);
  vec3 a=texture(kaynak,t+o).rgb,b=texture(kaynak,t-o).rgb;
  vec3 d=texture(kaynak,t+p).rgb,e=texture(kaynak,t-p).rgb;
  float aa=parlak(a),bb=parlak(b),dd=parlak(d),ee=parlak(e),cc=parlak(c);
  float alt=min(min(aa,bb),min(dd,ee)),ust=max(max(aa,bb),max(dd,ee));
  float sinir=max(ust,cc)-min(alt,cc);
  if(sinir<.051)return c;
  vec2 yon=vec2(dd+bb-aa-ee,aa+dd-bb-ee);
  vec2 delta=yon/(max(abs(yon.x),abs(yon.y))+.0001)/ekran;
  vec3 yay=.5*(texture(kaynak,t+delta*.674).rgb+texture(kaynak,t-delta*.674).rgb);
  vec3 yumusak=(a+b+d+e)*.25;
  vec3 outlier=abs(parlak(yay)-cc)>.81*sinir?c:yay;
  vec3 sonuc=mix(c,outlier,.68);
  float yer=abs(cc-(aa+bb+dd+ee)*.25);
  return mix(sonuc,yumusak,.31*smoothstep(.036,.31,yer));
}
void main(){
  vec3 c=kenar(uv);
  c=temiz(c);
  vec3 a=temiz(texture(par,uv).rgb);
  vec3 b=temiz(texture(hale,uv).rgb);
  c+=.136*a+.208*b;
  float vin=dot(uv-.5,uv-.5);
  c*=1.-vin*.76;
  c=mix(c,c*vec3(.47,1.04,1.35)+vec3(.006,.028,.05)*vin,akim.x);
  c=pow(film(c*.78),vec3(.45454));
  c=c*vec3(1.018,.992,.97)+vec3(.004,.009,.018);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+floor(zaman*24.)*.1092));
  cikti=vec4(c+(grain-.5)*.013,1.);
}
