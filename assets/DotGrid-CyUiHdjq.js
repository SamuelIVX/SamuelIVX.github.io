import{r as Q,j as et,P as c}from"./index-BVFGZBPK.js";const gt=`#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aMotion;
layout(location = 2) in vec2 aState;

uniform vec2 uResolution;
uniform float uSize;
uniform float uSwell;
uniform float uStretch;
uniform float uGlow;

out vec2 vLocal;
out vec2 vPoint;
out float vLength;
out float vRadius;
out float vEnergy;

void main() {
  float energy = aState.x;
  float radius = 0.5 * uSize * aState.y * (1.0 + uSwell * energy);
  float speed = length(aMotion.zw);
  float angle = speed > 0.001 ? atan(aMotion.w, aMotion.z) : 0.0;
  float axis = floor(angle / 1.5707963 + 0.5) * 1.5707963;
  angle = axis + (angle - axis) * smoothstep(8.0, 70.0, speed);
  vec2 dir = vec2(cos(angle), sin(angle));
  float halfLength = min(uSize * 2.0, speed * uStretch * 0.02);
  float pad = radius * (1.0 + uGlow * energy * 2.5) + 2.0;
  vec2 local = aCorner * vec2(halfLength + pad, pad);
  vec2 point = aMotion.xy + dir * local.x + vec2(-dir.y, dir.x) * local.y;
  vLocal = local;
  vPoint = point;
  vLength = halfLength;
  vRadius = radius;
  vEnergy = energy;
  vec2 clip = point / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
`,yt=`#version 300 es
precision highp float;

in vec2 vLocal;
in vec2 vPoint;
in float vLength;
in float vRadius;
in float vEnergy;

uniform vec2 uResolution;
uniform vec3 uBase;
uniform vec3 uActive;
uniform float uGlow;
uniform float uOpacity;
uniform float uFade;
uniform int uShape;

out vec4 outColor;

float smootherstep01(float t) {
  t = clamp(t, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

void main() {
  float d;
  if (uShape == 1) {
    float corner = vRadius * 0.3;
    vec2 q = abs(vLocal) - vec2(vLength + vRadius, vRadius) + corner;
    d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  } else {
    d = length(vec2(max(abs(vLocal.x) - vLength, 0.0), vLocal.y)) - vRadius;
  }
  float aa = max(fwidth(d), 0.0001);
  float body = clamp(0.5 - d / aa, 0.0, 1.0);
  float halo = uGlow * vEnergy * 0.5 * exp(-max(d, 0.0) / max(vRadius * 1.3, 0.6));
  float alpha = body + (1.0 - body) * halo;
  vec3 color = mix(uBase, uActive, clamp(vEnergy * 1.2, 0.0, 1.0));
  float fade = 1.0;
  if (uFade > 0.0) {
    vec2 edge = min(vPoint, uResolution - vPoint) / (uFade * 0.4 * min(uResolution.x, uResolution.y));
    fade = smootherstep01(edge.x) * smootherstep01(edge.y);
  }
  alpha *= uOpacity * fade;
  outColor = vec4(color * alpha, alpha);
}
`,tt=p=>{const x=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(p).trim());if(!x)return[1,1,1];const P=x[1].length===3?x[1].replace(/./g,g=>g+g):x[1];return[0,2,4].map(g=>parseInt(P.slice(g,g+2),16)/255)},Re=p=>{const x=Math.min(1,Math.max(0,p));return x*x*x*(x*(x*6-15)+10)},bt=p=>{const P=p-1;return 1+P*P*((1.9+1)*P+1.9)},nt=(p,x,P)=>{const g=p.createShader(x);return p.shaderSource(g,P),p.compileShader(g),p.getShaderParameter(g,p.COMPILE_STATUS)?g:(console.error(p.getShaderInfoLog(g)),p.deleteShader(g),null)},wt=({dotSize:p=5,gap:x=18,baseColor:P="#3a3446",activeColor:g="#ffffff",proximity:Se=140,strength:rt=1,bounce:ot=.6,tension:at=.4,returnDuration:it=.8,shockRadius:st=320,shockStrength:ct=5,swell:Fe=.8,stretch:Le=.5,glow:Ee=.5,shape:Be="circle",fade:Pe=0,opacity:_e=1,intro:lt=!0,mouseInteraction:Oe=!0,clickShock:ut=!0,paused:Te=!1,dpr:ft,className:dt="",style:ht})=>{const De=Q.useRef(null),ce=Q.useRef(null),Ie={dotSize:p,gap:x,baseColor:P,activeColor:g,proximity:Se,strength:rt,bounce:ot,tension:at,returnDuration:it,shockRadius:st,shockStrength:ct,swell:Fe,stretch:Le,glow:Ee,shape:Be,fade:Pe,opacity:_e,intro:lt,mouseInteraction:Oe,clickShock:ut,paused:Te,dpr:ft},L=Q.useRef(Ie);return Q.useEffect(()=>{L.current=Ie}),Q.useEffect(()=>{const w=De.current;if(!w)return;const e=w.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return;let h=null,H=null,Z=null,V=null;const E={},Ce=()=>{h&&e.deleteProgram(h),H&&e.deleteVertexArray(H),Z&&e.deleteBuffer(Z),V&&e.deleteBuffer(V);const t=nt(e,e.VERTEX_SHADER,gt),n=nt(e,e.FRAGMENT_SHADER,yt);if(!t){console.error("[DotGrid] WebGL vertex shader compile failed — ambient grid disabled"),h=null;return}if(!n){console.error("[DotGrid] WebGL fragment shader compile failed — ambient grid disabled"),h=null;return}if(h=e.createProgram(),e.attachShader(h,t),e.attachShader(h,n),e.linkProgram(h),e.deleteShader(t),e.deleteShader(n),!e.getProgramParameter(h,e.LINK_STATUS)){console.error("[DotGrid] WebGL program link failed — ambient grid disabled",e.getProgramInfoLog(h)),e.deleteProgram(h),h=null;return}for(const o of["uResolution","uSize","uSwell","uStretch","uGlow","uBase","uActive","uOpacity","uFade","uShape"])E[o]=e.getUniformLocation(h,o);H=e.createVertexArray(),e.bindVertexArray(H),Z=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,Z),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),V=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,V),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,24,0),e.vertexAttribDivisor(1,1),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,2,e.FLOAT,!1,24,16),e.vertexAttribDivisor(2,1),e.bindVertexArray(null)};Ce();const le=window.matchMedia("(prefers-reduced-motion: reduce)");let $=le.matches;const m={width:0,height:0,left:0,top:0,ratio:1},y={count:0,cols:1,rows:1,cell:1,centerX:0,centerY:0,reach:1};let D=new Float32Array(0),s=new Float32Array(0),l=new Float32Array(0),re=new Float32Array(0),ue=new Float32Array(0),M=new Float32Array(0),fe=new Float32Array(0),I=new Float32Array(0);const r={x:0,y:0,vx:0,vy:0,time:0,inside:!1,presence:0},N=[];let S=L.current.intro&&!$?-1:null,de=!0,ge=!1,C=0,ye=0;const Ge=()=>{const{dotSize:t,gap:n}=L.current,o=Math.max(2,t+n),v=Math.max(1,Math.floor((m.width+n)/o)),F=Math.max(1,Math.floor((m.height+n)/o)),_=(m.width-(v*o-n))/2+t/2,R=(m.height-(F*o-n))/2+t/2,f=v*F;D=new Float32Array(f*2),s=new Float32Array(f*2),l=new Float32Array(f*2),re=new Float32Array(f*2),ue=new Float32Array(f*2),M=new Float32Array(f*4),fe=new Float32Array(f),I=new Float32Array(f*6);for(let A=0;A<F;A++)for(let d=0;d<v;d++){const O=(A*v+d)*2;D[O]=_+d*o,D[O+1]=R+A*o}Object.assign(y,{count:f,cols:v,rows:F,cell:o,centerX:m.width/2,centerY:m.height/2,reach:Math.hypot(m.width,m.height)/2}),e.bindBuffer(e.ARRAY_BUFFER,V),e.bufferData(e.ARRAY_BUFFER,I.byteLength,e.DYNAMIC_DRAW)},be=()=>{const t=w.getBoundingClientRect(),n=Math.min(L.current.dpr??window.devicePixelRatio??1,2),o=Math.max(1,Math.round(t.width)),v=Math.max(1,Math.round(t.height));Object.assign(m,{width:o,height:v,left:t.left,top:t.top,ratio:n}),w.width=Math.round(o*n),w.height=Math.round(v*n),Ge(),oe(performance.now())},mt=(t,n)=>{const o=L.current,v=$?0:1,F=1-.85*Math.min(1,Math.max(0,o.bounce)),_=4/(F*Math.max(.2,o.returnDuration)),R=_*_,f=2*F*_,A=Math.max(1,o.proximity),d=Math.hypot(r.vx,r.vy),O=o.mouseInteraction&&r.inside?6500*Math.tanh(d/900)*o.strength*v:0,he=d>.001?r.vx/d:0,me=d>.001?r.vy/d:0,G=y.cell*1.4,ae=650,k=N.map(u=>{const i=(n-u.start)/1e3*ae,b=Re(1-i/Math.max(1,o.shockRadius));return{...u,front:i,amplitude:b*o.shockStrength*y.cell*.24*v}}),T=(Math.max(0,o.tension)*900)**2/(y.cell*y.cell),K=Math.sqrt(T)*.06,pt=Math.sqrt(R+8*T)+f+8*K,$e=Math.min(24,Math.max(1,Math.ceil(t/Math.min(1/120,1.2/pt)))),Ae=t/$e;for(let u=0;u<y.count;u++){const i=u*2,b=D[i],a=D[i+1];let ee=0,te=0;if(O>0){const z=b+s[i]-r.x,ie=a+s[i+1]-r.y,Y=Math.hypot(z,ie);if(Y<A){const J=Re(1-Y/A)*O,ne=Y>.001?z/Y:0,se=Y>.001?ie/Y:0;ee+=J*(he+ne*.6),te+=J*(me+se*.6)}}let q=0,X=0,j=0,W=0;for(const z of k){if(z.amplitude<=0)continue;const ie=b-z.x,Y=a-z.y,J=Math.hypot(ie,Y),ne=(J-z.front)/G;if(Math.abs(ne)<3&&J>.001){const se=ie/J,Me=Y/J,Qe=Math.exp(-ne*ne),xe=z.amplitude*Qe,Ze=z.amplitude*2*ne*Qe/G*ae;q+=se*xe,X+=Me*xe,j+=se*Ze,W+=Me*Ze,ee+=se*xe*R*.35,te+=Me*xe*R*.35}}re[i]=ee,re[i+1]=te;const pe=u*4;M[pe]=q,M[pe+1]=X,M[pe+2]=j,M[pe+3]=W}const{cols:ve,rows:Ke}=y,U=ve*2;for(let u=0;u<$e;u++){for(let i=0;i<Ke;i++)for(let b=0;b<ve;b++){const a=(i*ve+b)*2;let ee=re[a]-R*s[a]-f*l[a],te=re[a+1]-R*s[a+1]-f*l[a+1];if(T>0){let q=-4*s[a],X=-4*s[a+1],j=-4*l[a],W=-4*l[a+1];b>0&&(q+=s[a-2],X+=s[a-1],j+=l[a-2],W+=l[a-1]),b<ve-1&&(q+=s[a+2],X+=s[a+3],j+=l[a+2],W+=l[a+3]),i>0&&(q+=s[a-U],X+=s[a-U+1],j+=l[a-U],W+=l[a-U+1]),i<Ke-1&&(q+=s[a+U],X+=s[a+U+1],j+=l[a+U],W+=l[a+U+1]),ee+=T*q+K*j,te+=T*X+K*W}ue[a]=l[a]+ee*Ae,ue[a+1]=l[a+1]+te*Ae}for(let i=0;i<s.length;i++)l[i]=ue[i],s[i]+=l[i]*Ae}for(let u=0;u<y.count;u++){const i=u*2,b=u*4;fe[u]=Math.min(1,Math.hypot(l[i]+M[b+2],l[i+1]+M[b+3])/380*.85+Math.hypot(s[i]+M[b],s[i+1]+M[b+1])/(y.cell*2.2)*.35)}for(let u=N.length-1;u>=0;u--)k[u].front>o.shockRadius+G*3&&N.splice(u,1);const Je=1-Math.exp(-t/.08);r.vx-=r.vx*Je,r.vy-=r.vy*Je;const xt=o.mouseInteraction&&r.inside?1:0;r.presence+=(xt-r.presence)*(1-Math.exp(-t/.2))},oe=t=>{if(!h)return;const n=L.current,o=Math.max(1,n.proximity),F=(S===null?1/0:S<0?0:(t-S)/1e3)*y.reach*1.25,_=y.cell*4;for(let A=0;A<y.count;A++){const d=A*2,O=A*4,he=D[d]+s[d]+M[O],me=D[d+1]+s[d+1]+M[O+1];let G=fe[A];if(r.presence>.001){const T=Math.hypot(he-r.x,me-r.y);T<o&&(G=Math.max(G,Re(1-T/o)*.4*r.presence))}let ae=1;if(S!==null){const T=Math.hypot(D[d]-y.centerX,D[d+1]-y.centerY),K=Math.min(1,Math.max(0,(F-T)/_));ae=K>=1?1:Math.max(0,bt(K)),G=Math.max(G,Math.sin(K*Math.PI)*.6)}const k=A*6;I[k]=he,I[k+1]=me,I[k+2]=l[d]+M[O+2],I[k+3]=l[d+1]+M[O+3],I[k+4]=G,I[k+5]=ae}const R=tt(n.baseColor),f=tt(n.activeColor);e.viewport(0,0,w.width,w.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(h),e.uniform2f(E.uResolution,m.width,m.height),e.uniform1f(E.uSize,Math.max(.5,n.dotSize)),e.uniform1f(E.uSwell,$?0:Math.max(0,n.swell)),e.uniform1f(E.uStretch,$?0:Math.max(0,n.stretch)),e.uniform1f(E.uGlow,Math.max(0,n.glow)),e.uniform3f(E.uBase,R[0],R[1],R[2]),e.uniform3f(E.uActive,f[0],f[1],f[2]),e.uniform1f(E.uOpacity,Math.min(1,Math.max(0,n.opacity))),e.uniform1f(E.uFade,Math.min(1,Math.max(0,n.fade))),e.uniform1i(E.uShape,n.shape==="square"?1:0),e.bindVertexArray(H),e.bindBuffer(e.ARRAY_BUFFER,V),e.bufferSubData(e.ARRAY_BUFFER,0,I),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,y.count),e.bindVertexArray(null)},vt=t=>{if(N.length)return!1;if(S!==null){if(S<0||(t-S)/1e3<1.6)return!1;S=null}if(Math.abs(r.vx)+Math.abs(r.vy)>1)return!1;const n=L.current.mouseInteraction&&r.inside?1:0;if(Math.abs(n-r.presence)>.002)return!1;for(let o=0;o<s.length;o++)if(Math.abs(s[o])>.02||Math.abs(l[o])>.5)return!1;return!0},ke=t=>{if(C=0,L.current.paused||!de||document.hidden)return;S!==null&&S<0&&(S=t);const n=Math.min(.05,(t-ye)/1e3||0);ye=t,mt(n,t),oe(t),vt(t)||(C=requestAnimationFrame(ke))},B=()=>{C||L.current.paused||!de||ge||(ye=performance.now(),C=requestAnimationFrame(ke))},ze=t=>{const n=w.getBoundingClientRect();return m.left=n.left,m.top=n.top,[t.clientX-n.left,t.clientY-n.top]},Ye=t=>{if(!L.current.mouseInteraction)return;const[n,o]=ze(t),v=n>=0&&o>=0&&n<=m.width&&o<=m.height,F=t.timeStamp||performance.now();if(v&&r.inside&&r.time){const _=Math.max(4,F-r.time)/1e3,R=(n-r.x)/_,f=(o-r.y)/_;r.vx+=(R-r.vx)*.6,r.vy+=(f-r.vy)*.6}else r.vx=0,r.vy=0;r.x=n,r.y=o,r.time=F,(v!==r.inside||v)&&(r.inside=v,B())},we=()=>{r.inside=!1,r.time=0,B()},Ve=t=>{t.relatedTarget||we()},Ne=t=>{if(!L.current.clickShock||$)return;const[n,o]=ze(t);n<0||o<0||n>m.width||o>m.height||(N.push({x:n,y:o,start:performance.now()}),N.length>6&&N.shift(),B())};window.addEventListener("pointermove",Ye,{passive:!0}),window.addEventListener("pointerdown",Ne,{passive:!0}),window.addEventListener("pointerout",Ve),window.addEventListener("blur",we);const Ue=t=>{t.preventDefault(),cancelAnimationFrame(C),C=0,ge=!0},qe=t=>{t.preventDefault(),Ce(),ge=!1,be(),B()};w.addEventListener("webglcontextlost",Ue,!1),w.addEventListener("webglcontextrestored",qe,!1);const Xe=new ResizeObserver(()=>{be(),B()});Xe.observe(w);const je=new IntersectionObserver(([t])=>{de=t.isIntersecting,de&&B()});je.observe(w);const We=()=>{document.hidden?(cancelAnimationFrame(C),C=0):B()};document.addEventListener("visibilitychange",We);const He=()=>{$=le.matches,$&&(s.fill(0),l.fill(0),fe.fill(0),r.vx=0,r.vy=0,r.presence=0,N.length=0,S=null),oe(performance.now()),B()};return le.addEventListener("change",He),be(),B(),ce.current={rebuild:()=>{Ge(),oe(performance.now()),B()},refresh:()=>{oe(performance.now()),B()}},()=>{cancelAnimationFrame(C),Xe.disconnect(),je.disconnect(),window.removeEventListener("pointermove",Ye),window.removeEventListener("pointerdown",Ne),window.removeEventListener("pointerout",Ve),window.removeEventListener("blur",we),w.removeEventListener("webglcontextlost",Ue,!1),w.removeEventListener("webglcontextrestored",qe,!1),document.removeEventListener("visibilitychange",We),le.removeEventListener("change",He),h&&e.deleteProgram(h),H&&e.deleteVertexArray(H),Z&&e.deleteBuffer(Z),V&&e.deleteBuffer(V),ce.current=null}},[]),Q.useEffect(()=>{ce.current?.rebuild()},[p,x]),Q.useEffect(()=>{ce.current?.refresh()},[P,g,Fe,Le,Ee,Be,Pe,_e,Te,Se,Oe]),et.jsx("div",{className:`dot-grid ${dt}`.trim(),style:ht,children:et.jsx("canvas",{ref:De,className:"dot-grid__canvas"})})};wt.propTypes={baseColor:c.string,activeColor:c.string,dotSize:c.number,gap:c.number,proximity:c.number,tension:c.number,swell:c.number,stretch:c.number,strength:c.number,bounce:c.number,returnDuration:c.number,shockRadius:c.number,shockStrength:c.number,glow:c.number,shape:c.oneOf(["circle","square"]),fade:c.number,opacity:c.number,intro:c.bool,mouseInteraction:c.bool,clickShock:c.bool,paused:c.bool,dpr:c.number,className:c.string,style:c.object};export{wt as default};
