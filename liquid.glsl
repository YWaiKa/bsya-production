uniform sampler2D ripple; uniform float progress;
varying vec2 v;
uniform float t,aspect;
uniform vec2 light;
float band(float x,float width){float a=x/width;return 1./(1.+a*a);}
void main(){
 vec2 p=(v-.5)*vec2(min(aspect,2.),1.);
 vec2 d=(v-light)*vec2(aspect,1.);
 float touch=exp(-dot(d,d)*6.);
 float time=t*.42;
 p+=.065*(light-.5)+touch*vec2(.085,-.075);
 vec2 wake=texture2D(ripple,v).rg-vec2(128./255.);
 p+=wake*.23;
 p*=1.+progress*.48;
 p.y+=progress*.19*sin(p.x*6.-time*2.);
 float x=p.x,y=p.y;
 // Fold the surface twice, then light its changing slopes with elongated softboxes.
 float a=y+.21*sin(3.2*x+time)+.12*sin(4.6*y-2.2*x+time*.72);
 float b=x+.23*cos(4.5*a-1.6*x-time*.8);
 float h=a+.145*sin(5.*b+1.5*a-time*1.24)+.04*cos(9.*a-3.*b+time);
 float slope=sin(9.*h+1.3*sin(4.*b+time))+.38*sin(13.*a+2.*x-time);
 float r=slope+.32*sin(4.*x-time*.6);
 vec3 violet=vec3(.486,.227,.929),blue=vec3(.231,.51,.965);
 vec3 tint=mix(violet,blue,.5+.5*sin(3.5*b+3.*a+time));
 float shade=.42+.58*smoothstep(-.8,.65,cos(5.*a-3.*x+time));
 vec3 c=vec3(.014,.014,.032);
 c+=tint*(.16*band(r-.32,.45)+.25*band(r+.66,.28)+.68*band(r-.57,.095))*shade;
 c+=mix(tint,vec3(.89,.94,1.),.6)*shade*(1.15*band(r-.64,.034)+.31*band(r+.76,.036));
 c+=tint*band(r+.9,.07)*.38;
 float split=.009+.05*length(wake)+.013*progress;
 vec3 rim=vec3(band(r-.68-split,.013),band(r-.68,.013),band(r-.68+split,.013));
 c+=rim*shade*.76;
 c+=tint*(.16+.42*progress)*exp(-abs(r-.55)*2.)+.5*length(wake)*tint;
 c+=.24*tint*touch;
 c*=.64+.36*cos(3.*h-2.*b);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 gl_FragColor=vec4(c+.021*(grain-.5),1.);
}

