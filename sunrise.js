/* The sunrise behind the header and the closing section: the night side of Earth from low orbit,
   drawn in WebGL, with the agents' logos circling it. Scrolling and the pointer move near and far
   things by different amounts, and the sun climbs as you scroll. */
{
/* R canvas size, K canvas pixels per CSS pixel, M pointer -1..1, T seconds, S scroll in CSS pixels,
   Q 1 = words in the middle (keep the stars quiet there), C planet: x, y, radius, how far right the sun is */
const SHADER = `precision highp float;uniform vec2 R,M;uniform float T,K,S,Q;uniform vec4 C;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.04+7.3;a*=.5;}return s;}
vec3 c(float r,float g,float b){return vec3(r,g,b)/255.;}
float dots(vec2 p,float cell,float keep,float sz){vec2 g=floor(p/cell),f=fract(p/cell);float r=h(g);vec2 o=vec2(h(g+7.),h(g+13.))*.7+.15;float d=length(f-o)*cell;return step(keep,r)*smoothstep(sz,0.,d)*(.65+.35*sin(T*(.8+2.*h(g+3.))+r*50.));}
/* deep space: three depths of stars and a faint band of dust */
vec3 space(vec2 p,vec2 WH,vec3 lo,vec3 hi,vec3 dust){
  vec3 col=mix(lo,hi,smoothstep(0.,WH.y*.72,p.y));
  vec2 b=(p-WH*.5)/WH.y;float band=exp(-pow(b.y*1.15+b.x*.42+.16,2.)*9.);
  float d=fb(vec3(p*.0026+M*.012-vec2(0.,S*.0012),3.));
  col+=dust*(band*smoothstep(.36,.82,d)*.42+smoothstep(.55,.9,d)*.1);
  float quiet=Q>.5?mix(.16,1.,smoothstep(.2,.36,abs(p.x/WH.x-.5))):.6;
  col+=quiet*(dots(p+M*4.-vec2(0.,S*.74),15.,.86-band*.12,.95)*.45+dots(p+M*11.-vec2(0.,S*.6)+91.,47.,.8,1.45)*.8*c(205.,224.,255.)+dots(p+M*24.-vec2(0.,S*.44)+37.,127.,.78,2.)*c(255.,238.,220.));
  return col;}
vec4 done(vec3 col){vec3 o=max(col-.72,0.);col=min(col,.72)+.28*(1.-exp(-o*2.6));return vec4(col+(h(gl_FragCoord.xy)-.5)/170.,1.);}
/* an Earth-like surface; returns the lit colour */
vec3 earth(vec3 N,vec3 P,vec3 Ld,float detail){
  float ld=fb(P*detail+3.),land=smoothstep(.485,.51,ld),dry=smoothstep(.45,.66,n(P*detail*1.7+9.));
  vec3 q=P*detail*1.6;float sw=fb(q*.8+T*.003);float cl=smoothstep(.47,.76,fb(q+vec3(sw*2.4,sw*1.2,T*.006)));
  float nl=dot(N,Ld),day=smoothstep(-.06,.28,nl);
  vec3 sea=mix(c(6.,30.,92.),c(12.,80.,182.),day),gr=mix(c(58.,104.,84.),c(176.,158.,122.),dry);
  vec3 lit=mix(mix(sea,gr,land*.9),c(240.,247.,255.),cl*.88)*(.12+1.15*max(nl,0.));
  vec3 Hv=normalize(Ld+vec3(0,0,1));lit+=c(255.,236.,206.)*pow(max(dot(N,Hv),0.),18.)*(1.-land)*(1.-cl)*.13*day;
  vec3 ngt=mix(c(5.,16.,50.),c(10.,25.,62.),land)+c(46.,80.,150.)*cl*.34;
  float where=smoothstep(.4,.82,n(P*detail*3.4+5.));where=pow(where,1.5)*(.45+1.1*n(P*detail*11.))*1.25*land;
  float veins=pow(1.-abs(2.*n(P*detail*15.)-1.),7.)*.55+pow(1.-abs(2.*n(P*detail*34.+3.)-1.),6.)*.4;
  float pts=pow(n(P*detail*86.),6.)*8.+pow(n(P*detail*31.+4.),8.)*5.;
  ngt+=c(255.,186.,108.)*where*(pts*.62+veins*(.25+pts))*(1.-cl*.85);
  return mix(ngt,lit,day);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,WH=R/K;float W=WH.x,up=clamp(S/520.,0.,1.);
  float rad=C.z;vec2 ce=vec2(C.x-M.x*16.,C.y+S*.3-M.y*10.),q=(p-ce)/rad;float len=length(q);
  float sx=C.w;vec2 sd=vec2(sx,-sqrt(1.-sx*sx));float toward=dot(q/len,sd),near=smoothstep(.7,1.,toward);
  vec3 col=space(p,WH,c(3.,6.,19.),c(9.,22.,60.),c(52.,84.,176.));
  float d=(len-1.)*rad,glow=.75+.5*up;
  if(d>-3.){float dd=max(d,0.)/clamp(W/900.,.5,1.),lit=.13+.87*pow(near,1.7)*glow;
    col+=c(58.,142.,255.)*(exp(-dd/9.)*1.35+exp(-dd/38.)*.62+exp(-dd/140.)*.22)*lit+c(200.,232.,255.)*exp(-dd/2.6)*.8*lit;
    col+=c(255.,140.,84.)*exp(-dd/17.)*pow(near,7.)*.55*glow;}
  if(len<1.){float z=sqrt(1.-len*len);vec3 N=vec3(q.x,-q.y,z);float a=T*.0065+S*.0002,t=.92;
    vec3 P=vec3(N.x,N.y*cos(t)-N.z*sin(t),N.y*sin(t)+N.z*cos(t));P=vec3(P.x*cos(a)+P.z*sin(a),P.y,-P.x*sin(a)+P.z*cos(a));
    vec3 Ld=normalize(vec3(sx*.75,.31+.2*up,-.92));vec3 s=earth(N,P,Ld,5.4);
    float rim=pow(1.-z,3.4);s+=c(58.,142.,255.)*rim*(.2+1.35*pow(near,1.5)*glow)+c(255.,150.,96.)*pow(near,9.)*rim*.6;
    col=mix(col,s,smoothstep(0.,1.6/(rad*K),1.-len));}
  vec2 sp=ce+sd*(rad-3.+22.*up);float ds=length(p-sp)/clamp(W/900.,.42,1.),br=.985+.015*sin(T*.7);vec2 v=p-sp;vec2 tn=vec2(-sd.y,sd.x);
  float hid=smoothstep(-26.,6.,d);
  col+=(c(255.,247.,232.)*(exp(-ds*ds/(260.+420.*up))*3.2+exp(-ds/38.)*1.05)+c(255.,196.,140.)*exp(-ds/140.)*.55+c(110.,164.,255.)*exp(-ds/330.)*.24)*br*glow*mix(.35,1.,hid);
  col+=c(255.,226.,196.)*exp(-abs(dot(v,sd))/2.6)*exp(-abs(dot(v,tn))/(120.+90.*up))*.5*glow;
  gl_FragColor=done(col);}`;
const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}";
const LOGOS = ["claude.png", "codex-color.png", "hermes.png", "omp-icon.svg", "droid.svg"];
const SPEED = [.0125, .0095, .0072];  // laps per second on each orbit, nearest first

const calm = matchMedia("(prefers-reduced-motion:reduce)");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) };
const add = (parent, tag, cls = "") => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e };

/* The picture. Returns null when the browser can't draw it. */
const painter = (canvas, W, H) => {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SHADER]]) {
    const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries([..."RMTKSQC"].map(k => [k, gl.getUniformLocation(program, k)]));
  let K;
  const size = k => { K = k; canvas.width = W * K; canvas.height = H * K; gl.viewport(0, 0, canvas.width, canvas.height) };
  size(Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.5e6 / (W * H))));
  return {
    draw(t, mx, my, scroll, quiet, p) {
      gl.uniform2f(at.R, canvas.width, canvas.height); gl.uniform2f(at.M, mx, my); gl.uniform4f(at.C, p.x, p.y, p.r, p.sun);
      gl.uniform1f(at.T, t); gl.uniform1f(at.K, K); gl.uniform1f(at.S, scroll); gl.uniform1f(at.Q, quiet);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    softer() { if (K > .5) size(Math.max(.5, K * .75)) },  // fewer pixels for a slow graphics chip
    free() { gl.getExtension("WEBGL_lose_context")?.loseContext() },
  };
};

const scene = host => {
  const hero = host.dataset.sunrise == "hero", W = host.clientWidth, H = host.clientHeight, wide = W >= 1000;
  const size = (wide ? 52 : 34) * (hero ? 1 : .8), top = host.getBoundingClientRect().top, buttons = host.querySelector(".ctas").getBoundingClientRect();
  const palette = host.querySelector(".pal"), paletteTop = palette ? palette.getBoundingClientRect().top - top : H;
  const note = host.querySelector(".note")?.getBoundingClientRect(), noteTop = note ? note.top - top - size : H, noteEdge = note ? note.width / 2 + size : 0;
  const horizon = !hero ? H * .74 : wide ? H * .6 : buttons.top - top + buttons.height / 2 + 34;
  const r = Math.max(W * 1.12, 640), planet = { x: W / 2, y: horizon + r, r, sun: wide ? .335 : .2 };
  const orbits = hero ? (wide ? [48, 132, 240] : [40, 96]) : [40, 98];
  const span = Math.asin(Math.min(.9, (W / 2 + 90) / r)) * 2;  // the part of an orbit that is on screen

  const box = document.createElement("div"); box.className = "scene"; box.ariaHidden = "true";
  const canvas = add(box, "canvas"), paint = painter(canvas, W, H);
  host.classList.toggle("flat", !paint);
  if (!paint) canvas.remove();
  canvas.addEventListener("webglcontextlost", () => { if (box.isConnected) { canvas.remove(); host.classList.add("flat") } });
  box.insertAdjacentHTML("beforeend", `<svg><defs><linearGradient id="orbit-${host.dataset.sunrise}" gradientUnits="userSpaceOnUse" x2="${W}">${[[0, .42], [.22, .26], [.33, .04], [.67, .04], [.78, .26], [1, .42]].map(([o, v]) => `<stop offset="${o}" stop-color="#a9ccff" stop-opacity="${v}"/>`).join("")}</linearGradient></defs><g fill="none" stroke="url(#orbit-${host.dataset.sunrise})">${orbits.map(() => "<path/>").join("")}</g></svg>`);
  const paths = box.querySelectorAll("path");
  const sats = LOGOS.map(file => { const e = add(box, "div", "sat"); e.style.cssText = `width:${size}px;height:${size}px;margin:${-size / 2}px`; e.innerHTML = `<img src="assets/agent-logos/${file}" alt=""><i></i>`; return e });
  host.prepend(box);

  return {
    width: W, height: H, anchor: buttons.top - top, softer: () => paint?.softer(),
    remove() { box.remove(); paint?.free() },
    glow() { sats.forEach((e, i) => e.lastChild.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: 1800, delay: i * 120, easing: "ease-in-out" })) },
    draw(t, mx, my, scroll) {
      if (canvas.isConnected) paint.draw(t, mx, my, scroll, hero ? 1 : 0, planet);
      const put = (o, a) => { const R = r + orbits[o]; return [planet.x - mx * 24 + Math.sin(a) * R, planet.y + scroll * (.26 - o * .09) - my * (14 + o * 8) - Math.cos(a) * R] };
      paths.forEach((p, o) => { const R = r + orbits[o]; p.setAttribute("d", `M${put(o, -span / 2)}A${R} ${R} 0 0 1 ${put(o, span / 2)}`) });
      sats.forEach((e, i) => {
        const o = i % orbits.length, lap = (t * SPEED[o] * (wide ? 1 : 1.3) + i / 5 + o * .06) % 1, a = (lap - .5) * span, [x, y] = put(o, a), aside = Math.abs(x - W / 2);
        // a logo fades out before it reaches the words
        const show = !hero ? ease(210, 290, aside) : y >= paletteTop ? 1 : y > noteTop ? ease(noteEdge - 20, noteEdge, aside) : ease(wide ? 330 : 118, wide ? 382 : 170, aside);
        e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(a * 40).toFixed(1)}deg) scale(${1.04 - o * .1})`; e.style.opacity = show.toFixed(2);
      });
    },
  };
};

/* Moving it: only while it is on screen, the tab is open and nobody has paused it. */
const stages = [...document.querySelectorAll("[data-sunrise]")].map(host => ({ host, scene: scene(host), seen: false }));
const button = document.getElementById("still"), to = { x: 0, y: 0 }, at = { x: 0, y: 0, scroll: scrollY };
let paused = false, t = 20, last = 0, raf = 0, slow = 0;
const still = () => paused || calm.matches;
const draw = ({ host, scene }) => {
  if (calm.matches) return scene.draw(t, 0, 0, 0);
  const r = host.getBoundingClientRect(), hero = host.dataset.sunrise == "hero";
  scene.draw(t, at.x, at.y, hero ? at.scroll : clamp(innerHeight - r.top, 0, 2000) - Math.min(innerHeight, r.height));
};
const tick = now => {
  raf = 0;
  const gap = now - last, dt = Math.min(.05, gap / 1000), near = k => Math.min(1, dt * k); last = now; t += dt;
  at.x += (to.x - at.x) * near(4); at.y += (to.y - at.y) * near(4); at.scroll += (scrollY - at.scroll) * near(14);
  slow = gap > 24 && gap < 400 ? slow + 1 : Math.max(0, slow - 1);
  if (slow > 40) { slow = 0; stages.forEach(s => s.scene.softer()) }
  stages.forEach(s => s.seen && draw(s)); run();
};
const run = () => { if (!raf && !still() && !document.hidden && stages.some(s => s.seen)) { if (performance.now() - last > 200) last = performance.now(); raf = requestAnimationFrame(tick) } };
const redo = () => { stages.forEach(s => { s.scene.remove(); s.scene = scene(s.host); draw(s) }) };

stages.forEach(draw);
const seen = new IntersectionObserver(es => { for (const e of es) stages.find(s => s.host == e.target).seen = e.isIntersecting; run() });
stages.forEach(s => seen.observe(s.host));
let wait; const resized = new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { if (stages.some(({ host, scene }) => Math.abs(scene.width - host.clientWidth) > 1 || Math.abs(scene.height - host.clientHeight) > 60)) redo() }, 180) });
stages.forEach(s => resized.observe(s.host));
// The horizon sits by the buttons, which move if the font arrives late.
document.fonts?.ready.then(() => { if (stages.some(({ host, scene }) => Math.abs(host.querySelector(".ctas").getBoundingClientRect().top - host.getBoundingClientRect().top - scene.anchor) > 2)) redo() });
document.addEventListener("visibilitychange", run);
calm.addEventListener("change", () => { stages.forEach(draw); run() });
addEventListener("scroll", () => { if (still()) { at.scroll = scrollY; stages.forEach(s => s.seen && draw(s)) } }, { passive: true });
if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { to.x = e.clientX / innerWidth * 2 - 1; to.y = e.clientY / innerHeight * 2 - 1 }, { passive: true });
addEventListener("handed", () => { if (!still()) stages[0].scene.glow() });
button.addEventListener("click", () => { paused = !paused; button.setAttribute("aria-pressed", paused); run() });
}
