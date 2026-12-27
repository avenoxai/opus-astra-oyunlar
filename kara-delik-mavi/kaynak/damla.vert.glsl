vec3 savur(vec3 v,vec3 yon,float t){
  float c=cos(t);
  return v*c+(1.-c)*dot(v,yon)*yon+sin(t)*cross(yon,v);
}
vec3 damla(vec3 taban,vec3 v,vec3 w,float d,float boy,float s){
  // Çayın yüzünden kopan, yüzey gerilimiyle boncuklanan küçük kütleler.
  float m=min(d,boy);
  float h=sin(3.141593*s);
  vec3 kuyruk=taban-delik.xyz;
  float a=6.283185*w.x;
  vec2 r=vec2(sin(a),cos(a));
  kuyruk.xz+=r*m*(.085+w.z*.211)*(1.-.76*h);
  kuyruk.y+=boy*(.34+.604*v.y);
  float ust=smoothstep(.56,.84,v.y);
  vec2 cek=normalize(delik.xz-taban.xz+vec2(.00001));
  float siper=h*ust*smoothstep(.1,.54,w.x);
  kuyruk.y+=.612*m*h;
  kuyruk.y+=m*siper*(.32+.192*w.z);
  kuyruk.xz+=m*siper*(.31*cek+.43*r);
  kuyruk.y+=m*h*(.87*w.y-.29);
  kuyruk.xz+=m*h*(vec2(v.x,v.z)-.5)*.85;
  float q=(4.98+1.61*(w.z-.52))*pow(s,1.61);
  vec3 v1=savur(kuyruk,normalize(vec3(.19,.818,.614)),q);
  v1.y+=h*m*.29;
  return delik.xyz+v1*(1.-s);
}
