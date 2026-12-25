// Page Linux : les dix transitions de fond du shell, réécrites en WebGL pour le navigateur.
{
const bloc = document.getElementById("fonds"), ecran = bloc.querySelector(".ecran"), toile = ecran.querySelector("canvas"), choix = document.getElementById("transitions");
const barre = ecran.querySelector(".barre-shell"), heure = barre.querySelector("time");
const FONDS = [["foret", "Forêt"], ["nuit", "Minuit"], ["mer", "Océan"], ["dunes", "Braise"], ["soleil", "Cerise"]];
const EFFETS = anglais
  ? ["Fade", "Wipe", "Circle", "Swipe", "Paint", "Fluid wave", "Venetian blinds", "Clock sweep", "Hex grid", "Ink bleed"]
  : ["Fondu", "Ouverture", "Cercle", "Balayage", "Peinture", "Vague fluide", "Stores vénitiens", "Balayage horaire", "Grille hexagonale", "Diffusion d'encre"];
const DUREES = [900, 1000, 1100, 1000, 1700, 1500, 1300, 1400, 1700, 1900];
const [L, H] = matchMedia("(max-width:600px)").matches ? [960, 960] : [1600, 900];

const SOMMETS = "attribute vec2 s;varying vec2 v;void main(){v=s*.5+.5;gl_Position=vec4(s,0.,1.);}";
const FRAGMENTS = `precision highp float;
varying vec2 v;uniform sampler2D a,b;uniform float t,asp;uniform int mode;uniform vec2 o;uniform vec3 lueur;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7+1.)*.08;}
void main(){
  vec2 p=vec2(v.x*asp,v.y),c=vec2(o.x*asp,o.y),ua=v,ub=v;
  float d=distance(p,c),R=length(vec2(max(c.x,asp-c.x),max(c.y,1.-c.y))),m=t,e=0.;
  if(mode==1){float x=abs(v.x-.5)*2.,k=t*1.04;m=1.-smoothstep(k-.03,k,x);ua.x+=(v.x<.5?1.:-1.)*t*.06;ub=(v-.5)*(1.+.12*(1.-t))+.5;}
  else if(mode==2){float r=t*(R+.06);m=1.-smoothstep(r-.012,r,d);e=smoothstep(.07,0.,abs(d-r))*.5;ub=c/vec2(asp,1.)+(v-c/vec2(asp,1.))*(1.-.12*(1.-t));}
  else if(mode==3){float x=v.x*.8+(1.-v.y)*.2,k=t*1.12;m=1.-smoothstep(k-.12,k,x);ua.x-=t*.08;ub.x+=(1.-t)*.08;}
  else if(mode==4){
    vec2 g=floor(p*26.),q=fract(p*26.)-.5;float s=9.;
    for(int i=0;i<6;i++){vec2 z=vec2(h(vec2(float(i),3.7))*asp,h(vec2(float(i),9.1)));s=min(s,distance((g+.5)/26.,z)+float(i)*.05);}
    float k=clamp((t*1.25-s*.9-h(g)*.22)*7.,0.,1.);m=step(max(abs(q.x),abs(q.y)),k*.52);e=(1.-k)*step(.001,k)*m;}
  else if(mode==5){
    float f=v.x+.09*sin(v.y*5.+t*5.)+.035*sin(v.y*13.-t*8.),k=t*1.3-.13,z=f-k;m=1.-smoothstep(-.004,.004,z);
    float w=exp(-z*z*70.)*sin(3.14159*t);ua+=vec2(w*.12,w*.03*sin(v.y*20.));ub+=vec2(-w*.10,w*.02*cos(v.y*16.));e=smoothstep(.022,0.,abs(z))*.8;}
  else if(mode==6){float N=14.,i=floor(v.x*N),k=clamp(t*1.7-i/N*.7,0.,1.);float x=abs(fract(v.x*N)-.5)*2.;m=step(x,k);ua.x+=(fract(v.x*N)-.5)/N*k;e=(1.-k)*step(.001,k)*m*.35;}
  else if(mode==7){float g=atan(p.x-c.x,p.y-c.y)/6.28318;g=g<0.?g+1.:g;float z=g-t;m=step(z,0.);e=z<0.?exp(z*26.)*.55*step(.001,1.-t):0.;}
  else if(mode==8){
    vec2 r=vec2(1.,1.732),q=p*13.,x1=mod(q,r)-r*.5,x2=mod(q-r*.5,r)-r*.5;vec2 g=dot(x1,x1)<dot(x2,x2)?x1:x2;vec2 id=(q-g)/13.;
    vec2 u=abs(g);float x=max(dot(u,vec2(.5,.866)),u.x),k=clamp((t*1.75-distance(id,c)/R)*1.7,0.,1.);k=k*k*(3.-2.*k);
    m=step(x,k*.505);float l=sin(k*3.14159);ub+=g/13./vec2(asp,1.)*-.6*l;ua+=g/13./vec2(asp,1.)*.35*l;e=l*smoothstep(.12,0.,abs(x-k*.5))*.9;}
  else if(mode==9){
    float q=fbm(p*3.2+vec2(t*.25,0.)),w=fbm(p*9.+q*2.),z=d/R+(q-.5)*.75+(w-.5)*.16,k=t*1.7-.4;m=1.-smoothstep(k-.05,k+.01,z);
    float l=smoothstep(.16,0.,abs(z-k));ua+=(vec2(q,w)-.5)*l*.05;e=l*.38*(1.-t);}
  vec3 A=texture2D(a,clamp(ua,0.,1.)).rgb,B=texture2D(b,clamp(ub,0.,1.)).rgb;
  float vie=step(.0001,t)*step(t,.9999);
  gl_FragColor=vec4(t>=.9999?texture2D(b,v).rgb:mix(A,B,m)+lueur*e*vie*.55,1.);
}`;

let pret = false, gl, u, textures, courant = 0, effet = 8, enCours = null, aleatoire = anime, attente, visible = false;
const boutons = [];
const colorer = i => {
  const c = themes[FONDS[i][1]];
  ["--fond", "--panneau", "--champ", "--texte", "--texte2", "--accent"].forEach((n, k) => barre.style.setProperty(n, c[k]));
};
const montrer = t => {
  gl.uniform1f(u.t, t);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
const lier = (unite, i) => { gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, textures[i]); };

function demarrer() {
  pret = true;
  toile.width = L; toile.height = H;
  gl = toile.getContext("webgl", { antialias: false, alpha: false });
  const feuille = document.createElement("canvas");
  feuille.width = L; feuille.height = H;
  const p = feuille.getContext("2d");
  if (!gl) { // Sans WebGL : une image fixe
    const q = toile.getContext("2d");
    if (q) paysage(q, L, H, themes[FONDS[0][1]], FONDS[0][0]);
    choix.hidden = true;
    return;
  }
  const prog = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, FRAGMENTS]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, "s"), 2, gl.FLOAT, false, 0, 0);
  u = Object.fromEntries(["a", "b", "t", "asp", "mode", "o", "lueur"].map(n => [n, gl.getUniformLocation(prog, n)]));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  textures = FONDS.map(([genre, theme]) => {
    paysage(p, L, H, themes[theme], genre);
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, feuille);
    for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    return x;
  });
  gl.uniform1i(u.a, 0); gl.uniform1i(u.b, 1); gl.uniform1f(u.asp, L / H);
  gl.viewport(0, 0, L, H);
  lier(0, 0); lier(1, 0); montrer(1);
}

// Passe au fond suivant avec l'effet n, depuis le point (x, y) de l'image
function changer(n, x = .5, y = .5) {
  if (!gl) return;
  cancelAnimationFrame(enCours); clearTimeout(attente);
  effet = n;
  boutons.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
  const suivant = (courant + 1) % FONDS.length;
  lier(0, courant); lier(1, suivant);
  courant = suivant;
  colorer(courant);
  gl.uniform1i(u.mode, n); gl.uniform2f(u.o, x, 1 - y);
  gl.uniform3f(u.lueur, ...rvb(themes[FONDS[courant][1]][5]).map(k => k / 255));
  if (!anime) return montrer(1);
  const debut = performance.now();
  const trame = maintenant => {
    const k = Math.min(1, Math.max(0, (maintenant - debut) / DUREES[n]));
    montrer(k === 1 ? 1 : k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
    if (k < 1) enCours = requestAnimationFrame(trame);
    else programmer();
  };
  enCours = requestAnimationFrame(trame);
}
function programmer() {
  clearTimeout(attente);
  if (aleatoire && visible) attente = setTimeout(() => {
    let n; do n = Math.floor(Math.random() * EFFETS.length); while (n === effet || !n);
    changer(n, .15 + Math.random() * .7, .2 + Math.random() * .6);
  }, 1500);
}
const hasard = document.createElement("button");
const regler = oui => { aleatoire = oui; hasard.setAttribute("aria-pressed", oui); programmer(); };
EFFETS.forEach((nom, i) => {
  const b = document.createElement("button");
  b.textContent = nom;
  b.setAttribute("aria-pressed", false);
  b.onclick = () => { regler(false); changer(i); };
  boutons.push(b); choix.append(b);
});
hasard.textContent = anglais ? "Random" : "Aléatoire";
hasard.className = "hasard";
hasard.onclick = () => regler(!aleatoire);
choix.append(hasard);
hasard.setAttribute("aria-pressed", aleatoire);
colorer(0);
// Un clic dans l'image lance la transition à cet endroit
toile.onclick = e => {
  const r = toile.getBoundingClientRect();
  regler(false);
  changer([2, 7, 8, 9][Math.floor(Math.random() * 4)], (e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height);
};
const horloge = () => { heure.textContent = new Date().toLocaleTimeString(anglais ? "en-US" : "fr-FR", { hour: "2-digit", minute: "2-digit" }); };
horloge(); setInterval(horloge, 5000);
new IntersectionObserver((l, o) => { const e = l.at(-1); if (e.isIntersecting) { o.disconnect(); demarrer(); } }, { rootMargin: "500px" }).observe(ecran);
new IntersectionObserver((l) => { const e = l.at(-1); visible = e.isIntersecting && pret; if (visible) programmer(); else clearTimeout(attente); }, { threshold: .35 }).observe(ecran);
}
