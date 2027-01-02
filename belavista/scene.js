// A small neighbourhood in a Caribbean sea, drawn with WebGL 2 and nothing else.
// Everything is a box, a drum, a ball or a cone, placed once by build() and drawn as instances. The sea is one shader.
const SKY = `
uniform float uNight; uniform float uTime;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 hash2(vec2 p){ return vec2(hash(p),hash(p+17.7)); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
// Light through moving water: the bright seams between slow cells.
float cells(vec2 p,float t){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=hash2(i+g); o=.5+.42*sin(t+6.283*o);
    float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; }
  return 1.-smoothstep(0.,.22,b-a); }
float caustic(vec2 p,float t){ vec2 w=vec2(noise(p*.7+t*.12),noise(p*.7-t*.1+9.))*1.3;
  return cells(p+w,t*.8)*.62+cells(p*1.9-w+4.,t)*.38; }
uniform highp sampler2DShadow uShade; uniform mat4 uSun;
float lit(vec3 p){ vec3 s=(uSun*vec4(p,1.)).xyz*.5+.5; if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
  float a=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)a+=texture(uShade,vec3(s.xy+vec2(x,y)/1700.,s.z-.0016)); return a/9.; }
`;
const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
const SOLID_V = HEAD + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in mat4 iM; layout(location=6) in vec4 iCol; layout(location=7) in float iGroup;
uniform mat4 uVP; uniform float uHop[24]; out vec3 vP; out vec3 vN; out vec3 vL; flat out vec4 vCol;
void main(){ mat3 m=mat3(iM); vec4 p=iM*vec4(aPos,1.); float h=uHop[int(iGroup)]; p.y+=h*.55*smoothstep(-.2,2.5,p.y);
  vP=p.xyz; vL=aPos; vN=normalize(m*(aNor/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); vCol=iCol; gl_Position=uVP*p; }`;
const SOLID_F = HEAD + SKY + `
in vec3 vP; in vec3 vN; in vec3 vL; flat in vec4 vCol; uniform vec3 uTo; out vec4 o;
void main(){ vec3 n=normalize(vN),c=vCol.rgb; int k=int(vCol.a+.5); float glow=0.;
  if(k==1){ // glass, with frames; some rooms are lit at night
    float u=abs(n.x)>.5?vP.z:vP.x; vec2 q=vec2(u/.36,vP.y/.42),r=floor(q),f=fract(q); float on=step(.5,hash(r+floor(n.xz*3.)+3.));
    c=mix(c,vec3(.45,.88,.93),.16+.24*hash(r+7.)); c=mix(c,vec3(.94,1.,.99),step(.88,f.x)*.75);
    glow=on*uNight*(1.-step(.88,f.x)); c=mix(c,vec3(1.,.80,.36),glow); }
  if(k==2){ float w=caustic(vP.xz*2.6,uTime); c+=w*.34*(1.-.5*uNight); glow=uNight*.55; }
  if(k==3){ glow=1.; }
  if(k==4){ vec3 q=vL*5.; float l=noise(q.xy+q.z*1.3)+.5*noise(q.zx*2.+q.y); c=mix(vec3(.10,.58,.93),mix(vec3(.24,.80,.42),vec3(.98,.85,.52),step(l,.80)),smoothstep(.70,.73,l)); }
  if(k==5){ c*=.88+.26*noise(vP.xz*7.+vP.y*9.); }
  vec3 S=normalize(vec3(-.52,.92,.34)); float d=max(dot(n,S),0.); float s=d>0.?lit(vP+n*.03):0.;
  vec3 day=c*(mix(vec3(.62,.72,.78),vec3(.76,.85,.90),n.y*.5+.5)+vec3(.44,.36,.22)*d*s);
  vec3 moon=c*(vec3(.20,.27,.46)+vec3(.20,.26,.36)*d*s)+vec3(.20,.12,.03)*c*smoothstep(1.6,0.,vP.y);
  vec3 a=mix(day,moon,uNight); a=mix(a,c,glow); o=vec4(a,1.); }`;
const SEA_V = HEAD + `uniform mat4 uInv; out vec3 vA; out vec3 vB; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  vec4 a=uInv*vec4(p,-1.,1.),b=uInv*vec4(p,1.,1.); vA=a.xyz; vB=b.xyz-a.xyz; gl_Position=vec4(p,0.,1.); }`;
const SEA_F = HEAD + SKY + `
in vec3 vA; in vec3 vB; uniform vec3 uRing[8]; out vec4 o;
float shore(vec2 p){ float a=atan(p.y,p.x); vec2 q=abs(p); float r=pow(pow(q.x,3.2)+pow(q.y,3.2),1./3.2); return r-6.15-.38*sin(a*3.+.6)-.22*sin(a*5.+2.)-.25*noise(p*.8); }
void main(){ vec3 P=vA-vB*(vA.y/vB.y); vec2 p=P.xz; float t=uTime,sd=shore(p);
  float ring=0.; vec2 push=vec2(0.); for(int i=0;i<8;i++){ float age=t-uRing[i].z; if(age<0.||age>3.2)continue; vec2 e=p-uRing[i].xy; float l=length(e),w=l-age*1.9;
    float r=exp(-w*w*9.)*(1.-age/3.2); ring+=r; push+=normalize(e+1e-4)*r*.5; }
  vec2 q=p+push; float dd=sd+.5*noise(q*.45+t*.05)-.25;
  vec3 c=mix(vec3(.66,.98,.90),vec3(.20,.90,.85),smoothstep(0.,1.3,dd)); c=mix(c,vec3(0.,.775,.850),smoothstep(1.,3.6,dd));
  c=mix(c,vec3(0.,.610,.790),smoothstep(3.,8.5,dd)); c=mix(c,vec3(0.,.475,.715),smoothstep(7.,17.,dd));
  float reef=smoothstep(.60,.78,noise(q*.33+3.))*smoothstep(1.6,4.,dd)*(1.-smoothstep(9.,14.,dd)); c=mix(c,vec3(0.,.52,.66),reef*.45);
  float k=caustic(q*.82,t*.9); c+=vec3(.62,.80,.72)*k*mix(.30,.05,smoothstep(.5,8.5,dd))*(1.-.65*uNight);
  float tide=.22+.17*sin(t*.9+noise(p*.6)*5.); float foam=smoothstep(.13,.02,abs(sd-tide))*.95;
  foam=max(foam,smoothstep(.10,.0,abs(sd-tide-.62-.2*sin(t*.5+p.x)))*smoothstep(.42,.62,noise(p*2.4+t*.15))*.75); foam=max(foam,ring*.55);
  c=mix(c,vec3(.97,1.,.99),foam);
  vec3 sand=vec3(1.,.905,.735)*(.965+.05*noise(p*15.)); sand=mix(vec3(.90,.80,.62),sand,smoothstep(.02,.5,-sd+tide*.4));
  c=mix(sand,c,smoothstep(-.02,.05,sd-tide*.35));
  float s=lit(vec3(p.x,0.,p.y)); c*=mix(vec3(.60,.76,.84),vec3(1.),s);
  vec3 dark=c*vec3(.10,.23,.46)+vec3(.015,.05,.12); dark+=vec3(.95,.62,.22)*exp(-max(sd+1.,0.)*.55)*.20*(.7+.6*k); dark+=foam*vec3(.18,.28,.36);
  o=vec4(mix(c,dark,uNight),1.); }`;
const SHADE_V = HEAD + `layout(location=0) in vec3 aPos; layout(location=2) in mat4 iM; layout(location=7) in float iGroup; uniform mat4 uSun; uniform float uHop[24];
void main(){ vec4 p=iM*vec4(aPos,1.); p.y+=uHop[int(iGroup)]*.55*smoothstep(-.2,2.5,p.y); gl_Position=uSun*p; }`;

// ---- a little algebra (column-major)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const at = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const big = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const turnY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const turnZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const all = (...m) => m.reduce(mul);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
/** A camera without perspective: looks along -back at `mid`, `half` units tall each way. */
function ortho(back, mid, halfW, halfH, deep) {
  const z = unit(back), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
  const row = (v, h) => [v[0] / h, v[1] / h, v[2] / h, -dot(v, mid) / h];
  const X = row(x, halfW), Y = row(y, halfH), Z = row(z, -deep);
  return { m: new Float32Array([X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, X[3], Y[3], Z[3], 1]), x, y, z, mid, halfW, halfH, deep };
}
const undo = (c) => new Float32Array([...c.x.map((v) => v * c.halfW), 0, ...c.y.map((v) => v * c.halfH), 0, ...c.z.map((v) => -v * c.deep), 0, ...c.mid, 1]);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

// ---- the four shapes
function shapes() {
  const box = [], drum = [], ball = [], cone = [], N = 20;
  for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) for (const s of [1, -1]) {
    const p = (a, b) => [0, 1, 2].map((i) => (n[i] * s + u[i] * a * s + v[i] * b) / 2), m = n.map((e) => e * s);
    for (const c of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) box.push(...p(...c), ...m);
  }
  const ringAt = (i) => [Math.cos(i / N * 2 * Math.PI), Math.sin(i / N * 2 * Math.PI)];
  for (let i = 0; i < N; i++) {
    const [a, b] = ringAt(i), [c, d] = ringAt(i + 1), h = .5;
    const V = (x, y, z, ...n) => [x * .5, y * h * 2, z * .5, ...n];
    drum.push(...V(a, -.5, b, a, 0, b), ...V(a, .5, b, a, 0, b), ...V(c, .5, d, c, 0, d), ...V(a, -.5, b, a, 0, b), ...V(c, .5, d, c, 0, d), ...V(c, -.5, d, c, 0, d));
    drum.push(...V(0, .5, 0, 0, 1, 0), ...V(c, .5, d, 0, 1, 0), ...V(a, .5, b, 0, 1, 0));
    const k = .894, y = .447;
    cone.push(...V(a, -.5, b, a * k, y, b * k), ...V(0, .5, 0, (a + c) / 2 * k, y, (b + d) / 2 * k), ...V(c, -.5, d, c * k, y, d * k));
    cone.push(...V(0, -.5, 0, 0, -1, 0), ...V(a, -.5, b, 0, -1, 0), ...V(c, -.5, d, 0, -1, 0));
    for (let j = 0; j < 12; j++) {
      const S = (u, v) => { const [x, z] = ringAt(u), t = v / 12 * Math.PI, n = [x * Math.sin(t), Math.cos(t), z * Math.sin(t)]; return [...n.map((e) => e / 2), ...n]; };
      ball.push(...S(i, j), ...S(i + 1, j), ...S(i + 1, j + 1), ...S(i, j), ...S(i + 1, j + 1), ...S(i, j + 1));
    }
  }
  return { box, drum, ball, cone };
}

// ---- the neighbourhood
const C = { wall: '#FFFFFF', shade: '#E4FBF8', glass: '#0A6E93', pool: '#25DCD6', coral: '#FF5B4A', sun: '#FFC83A', pink: '#FF9DB0', leaf: '#19B47C', leaf2: '#0E9A72', trunk: '#A8714A', walk: '#F3F6EE', road: '#4F7F92', rock: '#33404F', rock2: '#46566A', wood: '#D9A066', sea: '#0095C4' };
const PLAIN = 0, GLASS = 1, POOL = 2, LIGHT = 3, WORLD = 4, LEAF = 5;
const FLOOR = .42;

function build() {
  const put = { box: [], drum: [], ball: [], cone: [] }, blocks = [];
  let group = 0;
  const add = (shape, m, colour, kind = PLAIN) => { const one = { m, colour: hex(colour), kind, group }; put[shape].push(one); return one; };
  const box = (x, y, z, w, h, d, c, k) => add('box', mul(at(x, y + h / 2, z), big(w, h, d)), c, k); // y is the foot
  const drum = (x, y, z, r, h, c, k) => add('drum', mul(at(x, y + h / 2, z), big(r * 2, h, r * 2)), c, k);
  const ball = (x, y, z, r, c, k, flat = 1) => add('ball', mul(at(x, y, z), big(r * 2, r * 2 * flat, r * 2)), c, k);
  const palm = (x, z, h = 1.25, y = .02) => {
    drum(x, y, z, .055, h, C.trunk);
    for (let i = 0; i < 7; i++) add('ball', all(at(x, y + h, z), turnY(i * .898 + x), turnZ(-.42 - .16 * (i % 2)), at(.34, 0, 0), big(.78, .07, .22)), i % 2 ? C.leaf : C.leaf2, LEAF);
  };
  const tree = (x, z, c = C.leaf, s = 1, y = .16) => { drum(x, y, z, .05 * s, .5 * s, C.trunk); ball(x, y + .68 * s, z, .33 * s, c, LEAF); ball(x + .2 * s, y + .52 * s, z + .1 * s, .23 * s, c, LEAF); ball(x - .17 * s, y + .55 * s, z - .12 * s, .24 * s, c, LEAF); };
  // A residential building as the studio's mark has it: slabs that turn the corner, two solid walls, a pool on the roof.
  const condo = (x, z, w, d, floors, c, { pool = true, glass = C.glass, plants = 0 } = {}) => {
    group = blocks.length + 1;
    const y = .16, h = floors * FLOOR + .16;
    box(x, y, z, w - .22, h, d - .22, glass, GLASS);
    for (let i = 0; i <= floors; i++) box(x, y + i * FLOOR, z, w, .17, d, c);
    for (const s of [1, -1]) { box(x + s * (w / 2 - .12), y, z - s * (d / 2 - .12), .242, h + .16, .242, c); }
    for (const s of [1, -1]) { box(x, y + h, z + s * (d / 2 - .05), w, .16, .1, c); box(x + s * (w / 2 - .05), y + h, z, .1, .16, d, c); }
    if (pool) box(x, y + h, z, w * .62, .1, d * .62, C.pool, POOL);
    for (let i = 0; i < plants; i++) { const s = i % 2 ? 1 : -1, f = 1 + (i * 3) % floors; const o = (i % 4) * .32 - .5; if (i % 3) box(x + o * w * .7, y + f * FLOOR + .15, z + s * (d / 2 - .07), .34, .13, .13, C.leaf, LEAF); else box(x + s * (w / 2 - .07), y + f * FLOOR + .15, z + o * d * .7, .13, .13, .34, C.leaf2, LEAF); }
    const b = { x, z, w, d, top: y + h, group }; blocks.push(b); return b;
  };

  // Ground: pavement with round corners, two streets that cross, and their marks.
  for (const [w, d] of [[9.6, 8.2], [8.2, 9.6]]) box(0, 0, 0, w, .12, d, C.walk);
  for (const a of [-1, 1]) for (const b of [-1, 1]) drum(a * 4.1, 0, b * 4.1, .7, .12, C.walk);
  box(0, .02, 0, 9.62, .105, 1, C.road); box(0, .02, 0, 1, .105, 9.62, C.road);
  for (let i = -4.4; i < 4.6; i += .62) if (Math.abs(i) > .9) { box(i, .1, 0, .3, .032, .05, C.wall); box(0, .1, i, .05, .032, .3, C.wall); }
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { box(i * .19, .1, s * .72, .1, .032, .3, C.wall); box(s * .72, .1, i * .19, .3, .032, .1, C.wall); }

  // Behind: the tall one, and a coral neighbour.
  condo(-2.95, -2.95, 2.1, 2.1, 9, C.wall, { plants: 12 });
  condo(-1.35, -1.55, 1.25, 1.25, 3, C.coral, { pool: false });
  condo(-3.3, -1.25, 1.3, 1.1, 2, C.sun, { pool: false });
  // To the right: the roof where a small planet is growing.
  const agi = condo(2.55, -2.75, 1.95, 1.95, 5, C.wall, { pool: false, plants: 8 });
  // A corner shop with an awning.
  group = blocks.length + 1; blocks.push({ x: 1.45, z: -1.2, w: 1.3, d: .9, top: .85, group });
  box(1.45, .12, -1.25, 1.3, .7, .8, C.wall); box(1.45, .2, -.84, 1.1, .42, .03, C.glass, GLASS);
  for (let i = 0; i < 7; i++) add('box', all(at(.9 + i * .183, .74, -.68), new Float32Array([1, 0, 0, 0, 0, .9, -.44, 0, 0, .44, .9, 0, 0, 0, 0, 1]), big(.183, .05, .42)), i % 2 ? C.wall : C.coral);
  condo(3.75, -1.3, .95, .95, 3, C.pink, { pool: false });
  // To the left: basalt, with the mountain on it.
  const sis = condo(-2.65, 2.55, 2.5, 1.7, 3, C.rock2, { pool: false, glass: '#16202C' });
  for (let i = 0; i < 25; i++) { const u = (i + .5) / 25, h = .06 + .82 * (.5 - .5 * Math.cos(u * 2 * Math.PI)); box(sis.x - 1.15 + u * 2.3, sis.top, sis.z, .0935, h, .9, i % 2 ? C.rock : '#2C3846'); }
  condo(-1.3, 3.95, 1, .95, 1, C.wall, { pool: false });
  // In front: a pitch, a pool, low roofs and trees.
  group = 0;
  box(2.1, .12, 1.75, 2.5, .04, 1.6, '#2CC37E');
  for (const [x, z, w, d] of [[2.1, 1.02, 2.3, .04], [2.1, 2.48, 2.3, .04], [.97, 1.75, .04, 1.5], [3.23, 1.75, .04, 1.5], [2.1, 1.75, .04, 1.5]]) box(x, .13, z, w, .04, d, C.wall);
  add('drum', mul(at(2.1, .15, 1.75), big(.62, .034, .62)), C.wall); add('drum', mul(at(2.1, .152, 1.75), big(.54, .034, .54)), '#2CC37E');
  condo(1.55, 3.65, 1.35, 1.1, 2, C.sun);
  condo(3.65, 3.55, 1.15, 1.25, 3, C.wall, { plants: 5 });
  group = 0;
  for (const [x, z, c, s] of [[-.95, -3.6, C.sun, 1.1], [-1.6, -2.75, C.leaf, 1], [.85, -3.7, C.leaf, 1.1], [1.0, -2.3, C.pink, 1], [-4.3, -4.0, C.leaf2, .9], [-4.35, .85, C.leaf, 1], [-.85, 1.1, C.sun, .95], [-3.9, 4.2, C.leaf2, 1], [2.65, 3.1, C.pink, .85], [3.75, 1.2, C.leaf, 1], [3.8, 2.3, C.leaf2, .85], [.85, 4.25, C.leaf, .9], [4.25, -3.9, C.sun, 1], [-2.4, .95, C.pink, .9], [2.65, 4.3, C.leaf, .8]]) tree(x, z, c, s);
  // The beach: palms, parasols, towels, a pier.
  for (const [x, z, h] of [[5.35, 1.6, 1.4], [5.55, 2.5, 1.1], [1.2, 5.5, 1.35], [-2.5, 5.45, 1.5], [-3.3, 5.6, 1.15], [-5.5, 1.2, 1.4], [5.45, -3.1, 1.5], [-5.4, -3.2, 1.25], [4.9, 4.9, 1.4], [.2, -5.55, 1.3]]) palm(x, z, h);
  for (const [x, z, c] of [[5.6, -.9, C.coral], [5.75, .5, C.sun], [2.4, 5.65, C.coral], [3.5, 5.6, C.pink], [-.9, 5.75, C.sun], [-5.65, 2.6, C.coral]]) {
    drum(x, 0, z, .025, .62, C.wall); add('cone', mul(at(x, .68, z), big(.92, .26, .92)), c); box(x + .42, .01, z + .34, .24, .03, .56, c === C.coral ? C.sun : C.coral);
  }
  for (let i = 0; i < 9; i++) box(6.0 + i * .3, .12, -2, .26, .05, .7, C.wood);
  for (const x of [6.2, 7.3, 8.3]) for (const s of [-1, 1]) drum(x, -.1, -2 + s * .33, .04, .36, C.trunk);

  // What moves. Each is placed again every frame.
  const move = [], still = { add, all };
  const alive = (shape, colour, kind, place) => { const one = add(shape, at(0, -9, 0), colour, kind); move.push((t) => { one.m = place(t); }); };
  { // The planet, its trees and its two moons
    const o = [agi.x, agi.top + 1.18, agi.z]; group = agi.group;
    drum(agi.x, agi.top, agi.z, .5, .12, C.sun); drum(agi.x, agi.top, agi.z, .1, .42, C.wall);
    const spin = (t) => all(at(o[0], o[1] + .07 * Math.sin(t * 1.1), o[2]), turnZ(.35), turnY(t * .32));
    alive('ball', '#2CC37E', WORLD, (t) => mul(spin(t), big(1.66, 1.66, 1.66)));
    for (let i = 0; i < 16; i++) { const a = i * 2.4, b = Math.asin(1 - (i + .5) / 8); alive(i % 4 ? 'cone' : 'ball', i % 4 ? (i % 2 ? C.leaf : C.leaf2) : C.coral, PLAIN, (t) => all(spin(t), turnY(a), turnZ(b), at(.92, 0, 0), turnZ(-Math.PI / 2), big(.2, i % 4 ? .32 : .16, .2))); }
    alive('ball', C.wall, PLAIN, (t) => mul(at(o[0] + 1.35 * Math.cos(t * .7), o[1] + .35 * Math.sin(t * .7), o[2] + 1.35 * Math.sin(t * .7)), big(.24, .24, .24)));
  }
  { // The stone, up and back again, under its eclipse
    group = sis.group;
    const where = (t) => { const p = (t * .13) % 1; return p < .66 ? .1 + .4 * (p / .66) : .1 + .4 * (1 - ((p - .66) / .34) ** 2); };
    const ground = (u) => sis.top + .06 + .82 * (.5 - .5 * Math.cos(u * 2 * Math.PI));
    alive('ball', '#8C97A6', LEAF, (t) => { const u = where(t); return all(at(sis.x - 1.15 + u * 2.3, ground(u) + .3, sis.z), turnZ(-u * 9), big(.62, .62, .62)); });
    alive('drum', C.sun, LIGHT, (t) => { const u = where(t); return all(at(sis.x - 1.15 + u * 2.3, ground(u) + .3, sis.z), turnZ(-u * 9), big(.24, .24, .635)); });
    const hang = (t) => at(sis.x + .15, sis.top + 2.05 + .06 * Math.sin(t * .9), sis.z);
    alive('ball', '#0B0D16', LIGHT, (t) => mul(hang(t), big(.66, .66, .66)));
    alive('drum', '#FF9A3D', LIGHT, (t) => all(hang(t), turnZ(.22), big(1.42, .02, 1.42)));
    alive('drum', '#FFD27A', LIGHT, (t) => all(hang(t), turnZ(.22), big(1.08, .032, 1.08)));
  }
  group = 0;
  // Cars, which come over one edge of the pavement and leave by the other
  [[C.coral, .22, 0, 1], [C.wall, .22, 5.2, -1], [C.sun, .22, 2.4, 1], [C.pool, .22, 7, -1]].forEach(([c, lane, late, way], i) => {
    const place = (t) => { const s = ((t * .85 + late * 1.3) % 11) - 5.5, fit = Math.max(0, Math.min(1, (4.7 - Math.abs(s)) * 3)); return [all(at(i < 2 ? s * way : lane * way, .13, i < 2 ? -lane * way : s * way), turnY(i < 2 ? 0 : Math.PI / 2)), fit]; };
    alive('box', c, PLAIN, (t) => { const [m, f] = place(t); return all(m, at(0, .11, 0), big(.5 * f, .15 * f, .25 * f)); });
    alive('box', C.glass, PLAIN, (t) => { const [m, f] = place(t); return all(m, at(0, .23, 0), big(.27 * f, .13 * f, .22 * f)); });
  });
  // Two boats with sails
  for (const [r, late, way, c] of [[8.9, 1.0, .055, C.coral], [11.5, 3.9, -.04, C.sun]]) {
    const on = (t) => { const a = late + t * way; return all(at(r * Math.cos(a), .05 + .03 * Math.sin(t * 1.7), r * Math.sin(a)), turnY(-a - Math.PI / 2 * Math.sign(way)), turnZ(.05 * Math.sin(t * 1.3))); };
    alive('ball', C.wall, PLAIN, (t) => mul(on(t), big(1.25, .34, .46)));
    alive('box', C.wood, PLAIN, (t) => all(on(t), at(0, .13, 0), big(.8, .06, .26)));
    alive('drum', C.trunk, PLAIN, (t) => all(on(t), at(.08, .8, 0), big(.04, 1.4, .04)));
    alive('cone', c, PLAIN, (t) => all(on(t), at(-.14, .85, 0), big(.72, 1.15, .05)));
    alive('cone', C.wall, PLAIN, (t) => all(on(t), at(.33, .7, 0), big(.4, .82, .05)));
  }
  // Gulls
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) alive('ball', C.wall, PLAIN, (t) => { const a = t * .16 + i * .3, r = 7 + i * .55; return all(at(r * Math.cos(a), 4.1 + i * .3, r * Math.sin(a)), turnY(-a), turnZ(s * (.2 + .45 * Math.sin(t * 6 + i))), at(s * .17, 0, 0), big(.38, .035, .13)); });
  return { put, blocks, move, agi, sis };
}

export function neighbourhood(canvas, { onFrame = () => {}, still = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: still });
  if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const at = {}; return { use: () => gl.useProgram(p), u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
  };
  const solid = program(SOLID_V, SOLID_F), sea = program(SEA_V, SEA_F), shade = program(SHADE_V, HEAD + 'void main(){}');
  if (!solid || !sea || !shade) return null;

  const town = build(), forms = shapes(), draws = [];
  for (const [name, list] of Object.entries(town.put)) {
    const vao = gl.createVertexArray(), mesh = gl.createBuffer(), buffer = gl.createBuffer(), data = new Float32Array(list.length * 21);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, mesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(forms[name]), gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, i < 5 ? 4 : 1, gl.FLOAT, false, 84, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
    draws.push({ vao, buffer, data, list, count: forms[name].length / 6 });
  }
  const SIZE = 2048, map = gl.createTexture(), frame = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
  for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0); gl.drawBuffers([gl.NONE]);
  const sun = ortho([-.52, .92, .34], [0, 0, 0], 11, 11, 16).m;

  const me = { yaw: .72, spin: 0, night: 0, wantNight: 0, time: 3, hops: Array.from({ length: 24 }, () => ({ at: -9 })), rings: new Float32Array(24).fill(-99), ring: 0, lens: null, view: { x: 0, y: 0, half: 8 } };
  const hop = new Float32Array(24);
  function draw() {
    const w = canvas.width, h = canvas.height, t = me.time;
    for (const f of town.move) f(t);
    for (const d of draws) {
      d.list.forEach((one, i) => { d.data.set(one.m, i * 21); d.data.set(one.colour, i * 21 + 16); d.data[i * 21 + 19] = one.kind; d.data[i * 21 + 20] = one.group; });
      gl.bindBuffer(gl.ARRAY_BUFFER, d.buffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.data);
    }
    me.hops.forEach((one, i) => { const a = t - one.at; hop[i] = a > 0 && a < 1.6 ? Math.sin(a * 9) * Math.exp(-a * 3.2) : 0; });
    const back = [Math.sin(me.yaw) * .80, .62, Math.cos(me.yaw) * .80];
    const half = me.view.half, lens = ortho(back, [0, 1.3, 0], half * w / h, half, 40);
    lens.mid = [0, 1, 2].map((i) => [0, 1.3, 0][i] - lens.x[i] * me.view.x * lens.halfW - lens.y[i] * me.view.y * half);
    me.lens = Object.assign(ortho(back, lens.mid, lens.halfW, half, 40));
    const pass = (p) => { p.use(); gl.uniformMatrix4fv(p.u('uSun'), false, sun); gl.uniform1fv(p.u('uHop'), hop); };
    const things = () => { for (const d of draws) { gl.bindVertexArray(d.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, d.count, d.list.length); } };
    gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, SIZE, SIZE); gl.clear(gl.DEPTH_BUFFER_BIT); pass(shade); things();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); sea.use(); gl.uniformMatrix4fv(sea.u('uSun'), false, sun); gl.uniformMatrix4fv(sea.u('uInv'), false, undo(me.lens));
    gl.uniform1f(sea.u('uTime'), t); gl.uniform1f(sea.u('uNight'), me.night); gl.uniform3fv(sea.u('uRing'), me.rings); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); pass(solid); gl.uniformMatrix4fv(solid.u('uVP'), false, me.lens.m); gl.uniform1f(solid.u('uTime'), t); gl.uniform1f(solid.u('uNight'), me.night); things();
    onFrame(me);
  }
  /** Where a point of the world is on the canvas, from 0 to 1. */
  me.see = ([x, y, z]) => { const m = me.lens.m; return [.5 + .5 * (m[0] * x + m[4] * y + m[8] * z + m[12]), .5 - .5 * (m[1] * x + m[5] * y + m[9] * z + m[13])]; };
  /** A press at (x, y), from 0 to 1: a building hops, water rings. */
  me.touch = (x, y) => {
    const L = me.lens, a = [0, 1, 2].map((i) => L.mid[i] + L.x[i] * (x * 2 - 1) * L.halfW + L.y[i] * (1 - y * 2) * L.halfH + L.z[i] * 30), d = L.z.map((v) => -v);
    let best = null, near = 1e9;
    for (const b of town.blocks) {
      let lo = 0, hi = 1e9;
      for (const [o, v, p, q] of [[a[0], d[0], b.x - b.w / 2, b.x + b.w / 2], [a[1], d[1], 0, b.top + .3], [a[2], d[2], b.z - b.d / 2, b.z + b.d / 2]]) { const s = (p - o) / v, e = (q - o) / v; lo = Math.max(lo, Math.min(s, e)); hi = Math.min(hi, Math.max(s, e)); }
      if (lo < hi && lo < near) { near = lo; best = b; }
    }
    if (best) me.hops[best.group].at = me.time;
    else { const k = -a[1] / d[1]; me.rings.set([a[0] + d[0] * k, a[2] + d[2] * k, me.time], me.ring * 3); me.ring = (me.ring + 1) % 8; }
    return best;
  };
  me.agi = [town.agi.x, town.agi.top + 2.35, town.agi.z]; me.sis = [town.sis.x + .15, town.sis.top + 2.6, town.sis.z];
  me.draw = draw; me.town = town;
  return me;
}
