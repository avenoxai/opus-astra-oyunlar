// Sokak aralığından sızan ışık. Gözden ilk yüzeye kadar aynı gölge
// haritasında yürüyerek havadaki aydınlık kolonları hesapla.
in vec2 uv;
out vec4 cikti;
uniform highp sampler2DShadow golge;
uniform highp sampler2D derin;
uniform mat3 bakis;
uniform mat4 isik;
uniform vec2 yakin;
void main(){
  float d=delik.w;
  vec3 v=bakis*vec3(uv*2.-1.,1.);
  float z=texture(derin,uv).r;
  float yol=min(11.46*d,yakin.x/(1.-yakin.y*z));
  float h=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 ilk=(isik*vec4(kamera,1.)).xyz*.5+.5;
  vec3 son=(isik*vec4(v*.5*yol,0.)).xyz;
  float dolu=0.,acik=0.;
  const int N=34;
  for(int i=0;i<N;i++){
    float f=(float(i)+h)/float(N);
    vec3 p=ilk+son*f;
    float alan=1.-smoothstep(.42,.486,max(abs(p.x-.5),abs(p.y-.5)));
    float s=texture(golge,p);
    float y=kamera.y+yol*v.y*f;
    float w=alan*(1.-.81*smoothstep(2.89,7.4,y))*(1.-.31*f);
    float tumsek=max(0.,1.-abs((y-2.7)*.519));
    // Tozun çoğu alçak dallarla tramvay arasında asılı kalır.
    w*=.59+.74*tumsek;
    dolu+=w;acik+=w*s;
  }
  vec3 yon=normalize(v);
  float kos=max(0.,dot(yon,gunes));
  float dagil=.198+2.59*pow(kos,3.34)+2.56*pow(kos,21.);
  float alan=smoothstep(.33,1.14,d)*(1.-smoothstep(5.41,11.76,d));
  float vis=alan*yol*length(v)/(float(N)*max(.73,.46*d));
  float havaMiktari=1.-exp(-.024*vis*dolu);
  float aydinlik=acik/max(.001,dolu);
  float basik=smoothstep(.073,.587,aydinlik);
  float tavan=mix(aydinlik,basik,.57);
  vec3 isil=vec3(1.,.634,.329)*dagil*tavan+vec3(.016,.021,.032);
  cikti=vec4(isil*havaMiktari,havaMiktari*.47);
}
