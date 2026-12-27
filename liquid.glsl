uniform sampler2D ripple;
uniform float progress, t, aspect;
uniform vec2 light;
varying vec2 v;

float beam(float d, float spread) {
  float x = d / spread;
  return 1. / (1. + x*x);
}

// Each coordinate across the sweep is one polished flute. Derivatives
// soften its rims before a projected edge becomes smaller than a pixel.
vec3 ribbon(vec3 base, vec2 p, float time, float layer) {
  float y = p.y;
  float bend = y * 5.2 + layer * 1.85 + .34*sin(time + layer);
  float sweep = .32*sin(bend) + .13*sin(2.1*bend+.5+time*.36);
  float x = p.x - sweep - y*.32;
  float width = .245 + .085*cos(bend*1.35 - .25) + .032*sin(9.*y+time);
  float s = x / width;
  float z = 1. - abs(s);
  float u = .5 + .5*s;
  float rib = u * 30.;
  float pixel = max(.001, fwidth(rib));
  float local = fract(rib);
  float n = local*2.-1.;
  float edge = min(local,1.-local);
  float aa = 1. - smoothstep(.28, 1.1, pixel);
  float ridge = beam(edge, .052+pixel*.38) * aa;
  float bevel = n*(.5+n*n*.5);
  float tilt = (1.-.86*layer) * (.62*cos(bend) + .4*cos(2.1*bend+.5+time*.36));
  float normal = (u-.5)*1.62 + tilt + bevel*.162*aa;
  float a = normal + .18*sin(12.*y + time + 1.6*s);
  float key = beam(a-.48,.125) + .36*beam(a-.56,.026);
  float fill = beam(a+.525,.19);
  float rim = beam(a+.215,.022);
  float glint = beam(a+.76,.04) + beam(a-.82,.035);
  vec3 ice = vec3(.83,.90,1.);
  vec3 lilac = vec3(.665,.47,1.);
  vec3 tint = mix(vec3(.2,.25,.98),vec3(.62,.19,.99),.5+.5*sin(5.*y + time + s*1.6));
  vec3 color = vec3(.01,.012,.026) + tint * (.066+.07*normal*normal);
  color += (.65*ice+.12*tint) * key + fill * tint*.93 + rim * lilac*.55;
  color += mix(tint,ice,.7)*glint*.74;
  color *= 1. - aa*(.48*pow(max(0.,-n),1.1) + .27*smoothstep(.78,.97,local));
  color += ridge * (tint*.45 + ice*(.22+key*.42+fill*.45));
  color += (.35*tint+.65*ice)*beam(z,.006);
  float occlusion = .57 + .43*smoothstep(-.4,.35,cos(1.47*bend-.3*s+layer));
  color *= occlusion * (1.-layer*.40);
  base += tint*.12*beam(z,.19);
  float inside = smoothstep(-fwidth(s),fwidth(s),z);
  return mix(base,color,inside);
}

void main(){
  float time = t*.35;
  float mobile = 1.-smoothstep(.55,1.3,aspect);
  float span = mix(min(aspect,2.1),.98,mobile);
  vec2 p = (v - vec2(.752, .51))*vec2(span, 1.);
  vec2 delta = (v-light)*vec2(aspect,1.);
  float touch = exp(-dot(delta,delta)*6.);
  vec2 wake = texture2D(ripple,v).rg - vec2(128./255.);
  p += .094*(light-.5) + touch*vec2(.055,-.038) + .215*wake;
  p *= 1. + progress*.38;
  p.x += progress*.15*sin(8.*p.y - time*2.);
  p.y += .038*sin(time*.8);
  vec3 color = vec3(.022,.021,.045);
  color += vec3(.068,.022,.16) * exp(-length(p)*2.1);
  color = ribbon(color,p+vec2(-.24,.19),time*.8,1.);
  color = ribbon(color,p,time,0.);
  color += vec3(.14,.08,.36)*touch*.39;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  gl_FragColor=vec4(color+.026*(grain-.5),1.);
}

