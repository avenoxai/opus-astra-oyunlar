in vec2 uv;
out vec4 cikti;
uniform highp sampler2D sahne;
uniform highp sampler2D derin;
uniform vec4 odak;
vec3 nokta(vec2 t,vec2 f){
  float d=texture(derin,t).r;
  float z=odak.x/(1.-odak.y*d);
  return vec3((t-.5)*f,-1.)*z;
}
void main(){
  vec3 c=texture(sahne,uv).rgb;
  vec2 f=odak.z*vec2(ekran.x/ekran.y,1.);
  vec3 p=nokta(uv,f);
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float r=delik.w*.32;
  float iz=clamp(r/(-p.z*f.y),.003,.072);
  float tur=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)))*2.39996;
  vec2 k=vec2(cos(tur),sin(tur));
  float oc=0.;
  for(int j=0;j<10;j++){
    float len=.087+.089*float(j);
    vec3 q=nokta(uv+k*vec2(ekran.y/ekran.x,1.)*(iz*len*len),f)-p;
    float d=length(q);
    oc+=max(.0,(dot(n,q)-.004*r)/max(d,1e-7)-.081)*max(0.,1.-d/r);
    k=mat2(-.73737,.67549,-.67549,-.73737)*k;
  }
  // Şehir uzaktayken yarıçap birkaç piksele iner, derinlik satırları ufukta çizgi çizgi gölge olurdu.
  oc*=mix(1.,smoothstep(3.,11.,r/(-p.z*f.y)*ekran.y),smoothstep(8.,30.,delik.w));
  float a=clamp(1.-.255*oc,.36,1.);
  cikti=vec4(c,a);
}
