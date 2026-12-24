/* Mesin netral-spesies: SDF -> mesh, bulu prosedural, rangka pose, IK kaki.
   Spesies mendaftar lewat Spesies.daftar(id, modul). Mesin ini tidak tahu apa itu anjing atau kucing. */
const Spesies = { semua: {}, urutan: [], daftar(id, m) { m.id = id; this.semua[id] = m; this.urutan.push(id); } };
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), frac = x => x - Math.floor(x);
const PARAM = ['bl', 'bw', 'bh', 'ch', 'fur', 'll', 'lt', 'hs', 'hl', 'hw', 'sn', 'mz', 'es', 'tl'];

/* ---------- SDF ---------- */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  x -= cx; y -= cy; z -= cz;
  const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = Math.sqrt(d * d + e * e + f * f);
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
const rbox = (x, y, z, cx, cy, cz, hx, hy, hz, r) => {
  const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r, c = Math.abs(z - cz) - hz + r;
  const A = Math.max(a, 0), B = Math.max(b, 0), C = Math.max(c, 0);
  return Math.sqrt(A * A + B * B + C * C) + Math.min(Math.max(a, b, c), 0) - r;
};
const hash3 = (x, y, z) => frac(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
const noise3 = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z);
  const L = (dz) => mix(mix(hash3(X, Y, Z + dz), hash3(X + 1, Y, Z + dz), u), mix(hash3(X, Y + 1, Z + dz), hash3(X + 1, Y + 1, Z + dz), u), v);
  return mix(L(0), L(1), w);
};
/* Surface nets: satu titik per sel yang memotong permukaan, lalu dijahit jadi segi empat. */
function meshSDF(f, lo, hi, cell) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[id(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0; const g = [];
    for (let q = 0; q < 8; q++) g.push(F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && (g[q] < 0) !== (g[q | b] < 0)) {
      const t = g[q] / (g[q] - g[q | b]); c++;
      x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2) + (b === 4 ? t : 0);
    }
    if (c) { V[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell); }
  }
  const quad = (a, b, c, d, flip) => { if (Math.min(a, b, c, d) < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !s);
    if (s !== F[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !s);
    if (s !== F[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !s);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
  return geo;
}
const setBind = (g, f) => {
  const p = g.attributes.position, b = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const r = f ? f(p.getX(i), p.getY(i), p.getZ(i), i) : [p.getX(i), p.getY(i), p.getZ(i)]; b.set(r, i * 3); }
  g.setAttribute('bind', new THREE.BufferAttribute(b, 3)); return g;
};

/* ---------- Bulu: satu shader, dihitung di ruang badan sehingga pola tidak pernah punya sambungan ---------- */
const POLA = { polos: 0, tabby: 1, calico: 2, tuxedo: 3, point: 4, totol: 5, shiba: 6, sadel: 7, bicolor: 8, topeng: 9, dutch: 10 };
const BAJU = { polos: 0, lonceng: 1, syal: 2, batik: 3, lebah: 4, hujan: 5, pesta: 6 };
/* bagian yang bisa dicat sendiri; urutannya sama dengan uCat di shader */
const BAGIAN = ['badan', 'kepala', 'telinga', 'kaki', 'tapak', 'ekor', 'perut', 'ujung'];
const GLSL = `
uniform vec4 uCat[8]; uniform float uShell,uBulu,uHalfF,uSalju;
uniform highp sampler3D uVol; uniform float uVon; uniform vec3 uVo,uVs;
vec3 coretan(vec3 c,vec3 b,float g){ if(uVon<.5) return c; vec4 k=texture(uVol,(b-uVo)*uVs); return k.a>.5?k.rgb/k.a*g:c; }
uniform int uPart,uPat,uBaju; uniform vec3 uC1,uC2,uC3,uIris,uNoseC; uniform float uSeed,uBlink,uPupil,uEl,uSn,uPhotoOn,uToonEye; uniform vec4 uEye; uniform vec3 uNose;
uniform sampler2D uPhoto; uniform mat3 uFaceM; uniform vec3 uFurM;
varying vec3 vB; varying vec3 vN0;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 mir(vec2 u){return abs(fract(u*.5)*2.-1.);}
vec3 furTex(vec3 b,vec3 n){vec3 a=abs(n);vec2 u=a.y>a.x&&a.y>a.z?b.xz:(a.x>a.z?b.zy:b.xy);return texture2D(uPhoto,uFurM.xy+(mir(u*1.3+.5)-.5)*uFurM.z*2.*vec2(1.,1.)).rgb;}
float spots(vec3 p,float s,out float ring){vec3 q=p*s,i=floor(q);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),c=i+o;vec3 r=o+vec3(h31(c+uSeed),h31(c+7.7),h31(c+3.3))-fract(q);d=min(d,length(r)*(.8+.7*h31(c+1.3)));}ring=smoothstep(.16,.2,d)*(1.-smoothstep(.36,.42,d));return 1.-smoothstep(.36,.42,d);}
/* helaian bulu: tiap lapis cangkang hanya menyisakan piksel yang helaiannya masih setinggi lapis itu */
bool botak(vec3 b,vec3 n){
  if(uPart==1&&n.z>-.05){ float f=length(vec2(b.x*.86,(b.y-uEye.y+.07)*1.05)); if(f<.4-.05*uBulu+.05*(vn(b*17.)-.5)) return true; if(uEl<.5&&b.z>uSn-uEye.w-.2) return true; }
  if(uPart==0&&uBaju>=3&&uBaju<=5&&abs(b.z)<uHalfF*.6) return true;
  float s=.62*vn(b*vec3(25.,11.,21.)+uSeed)+.38*vn(b*vec3(50.,20.,42.)); return s<.2+uShell*.46;
}
vec3 coat(vec3 b,vec3 n){
  float N=vn(b*3.+uSeed),dark=0.,lite=0.; vec3 c=uC1; bool head=uPart==1; float ax=abs(b.x);
  float fr=smoothstep(.05,.3,n.z);
  if(uPart==0) lite=smoothstep(-.25,-.6,n.y);
  if(head) lite=fr*(1.-smoothstep(.17,.23,length(vec2(b.x*.95,(b.y-uNose.x+.04)*1.15))));
  if(head&&uEl<.5&&b.z>uSn-uEye.w-.17&&b.y<uEye.y-.1) lite=1.;
  if(uPart==4) lite=1.;
  if(uPat==1){ c=mix(uC1,uC3,lite*.75);
    if(uPart==0) dark=smoothstep(.15,.45,sin(b.z*15.+N*3.5+ax*2.))*smoothstep(-.25,.0,b.y)+step(ax,.05)*step(.5,n.y), dark*=1.-smoothstep(.45,.75,-n.z);
    if(uPart==3) dark=smoothstep(.2,.5,sin(b.y*21.+N*2.))*step(.12,b.y);
    if(uPart==5) dark=smoothstep(.0,.4,sin(b.z*26.))+step(.88,b.z);
    if(head){float t=b.y-uEye.y; dark=step(.13,t)*smoothstep(.1,.5,cos(b.x*30.))*step(ax,.27)+step(.27,ax)*smoothstep(.3,.6,sin(b.y*24.+ax*9.+1.5))*step(b.y,.3)*(1.-step(.62,ax*step(.5,n.z)));dark*=(1.-lite)*smoothstep(.25,.4,vn(b*5.+uSeed));}
    c=mix(c,uC2,clamp(dark,0.,1.)*.85);
  } else if(uPat==2){ float a=vn(b*vec3(1.9,2.2,2.1)+uSeed*3.),d=vn(b*2.3+uSeed*5.+9.); if(uPart==5){a=vn(vec3(b.z*3.+uSeed,1.,1.));d=vn(vec3(b.z*2.5,uSeed,4.));}
    if(head){a+=b.x*.55+.12*step(uEye.y,b.y);d+=-b.x*.55+.12*step(uEye.y,b.y);} if(uPart==2){a=b.x>0.?1.:0.;d=1.-a;}
    c=uC3; if(uPart!=4&&!(uPart==3&&b.y<.22)&&lite<.5){ if(a>.55)c=uC1; if(d>.6)c=uC2; }
  } else if(uPat==3){ float w=lite; if(uPart==0) w=max(w,smoothstep(.15,.35,n.z)*step(b.y,.2)); if(uPart==3) w=step(b.y,.16); if(head) w=max(w,fr*(1.-smoothstep(.0,.03,ax-.035-max(0.,uEye.y+.02-b.y)*.55))*step(b.y,uEye.y+.02)); c=mix(uC1,uC3,step(.5,w));
  } else if(uPat==4||uPat==8){ float p=0.; if(uPart==2||uPart==5)p=1.; if(uPart==3)p=1.-smoothstep(.1,.5,b.y); if(uPart==4)p=1.; if(head)p=fr*(1.-smoothstep(.16,.36,length(vec2(b.x,(b.y-uNose.x-.06)*.9)))); if(uPart==0)p=.18*smoothstep(.1,.8,n.y);
    c=mix(uC1,uC2,p); if(uPat==8){ if(head)c=mix(mix(uC1,uC2,fr*(1.-smoothstep(.2,.42,length(vec2(b.x,b.y-uEye.y))))),uC3,fr*step(ax,.03+max(0.,uEye.y+.17-b.y)*.5)); if(uPart==4||(uPart==3&&b.y<.3))c=uC3; if(uPart==0)c=mix(c,uC3,step(.3,n.z)); }
  } else if(uPat==5){ float r; float s=spots(b*vec3(1.,1.,.85)+(uPart==5?vec3(0.,0.,b.z*2.):vec3(0.)),head?5.2:3.7,r); c=mix(uC1,uC3,lite*(uC3==uC1?0.:.8)); if(uPart!=2)c=mix(c,mix(uC1,uC2,.35),s*(1.-r)*.9); c=mix(c,uC2,(uPart==2?.75:(uC3==uC1?s:r))*(1.-lite*.8)); if(uPart==5&&b.z>.88)c=uC2;
  } else if(uPat==6){ float w=lite; if(uPart==0)w=max(w,step(.45,n.z)*step(b.y,.1)); if(uPart==3)w=step(b.y,.2); if(uPart==5)w=step(.8,b.z); if(head)w=max(w,max(fr*step(length(vec2(ax-.3,b.y+.18)),.17),fr*(1.-smoothstep(.0,.05,length(vec2(ax-uEye.x*.8,(b.y-uEye.y-.14)*1.6))-.05)))); c=mix(uC1,uC3,step(.5,w));
  } else if(uPat==7){ float e=N*.25; if(uPart==0)c=mix(uC1,uC2,step(-.02,b.y+e-.12)); if(uPart==5)c=mix(uC2,uC3,step(.8,b.z)); if(uPart==2)c=uC2; if(uPart==3)c=b.y<.3?uC3:uC1; if(uPart==4)c=uC3; if(head){float m=ax*1.1+max(0.,b.y-uEye.y)*1.9; c=mix(uC3,uC2,step(.30,m)*step(-.12,b.y+ax*.3)); if(uC1!=uC3)c=mix(uC1,uC3,max(lite,fr*step(ax,.05)));} if(uPart==0&&lite>.5)c=uC3;
  } else if(uPat==9){ c=uC1; if(uPart==2)c=uC2; if(head)c=mix(c,uC2,smoothstep(.3,.6,fr*(1.-smoothstep(.16,.3,length(vec2(b.x*.9,b.y-uNose.x+.03)))))); }
  else if(uPat==10){ c=uC1; float w=lite; if(uPart==0) w=step(.02+N*.06,b.z); if(uPart==3) w=b.z>0.?1.:step(b.y,.14); if(head) w=max(step(.5,lite),fr*step(ax,.035+max(0.,uEye.y+.12-b.y)*.42)); if(uPart==4) w=1.; c=mix(uC1,uC3,step(.5,w)); }
  float serat=.93+.14*vn(b*vec3(26.,13.,20.))+.05*(N-.5); c*=serat;
  if(uPart==2&&n.z>.45&&uFurM.z>=0.){ if(vB.z>.5) c=mix(c,vec3(.93,.62,.6),.75); }
  if(uPhotoOn>.5&&!(uPart==2&&vB.z>.5)) c=furTex(b,n);
  /* cat per bagian: setelah foto dan corak, sebelum wajah */
  if(!(uPart==2&&vB.z>.5)){
    vec4 k=uPart==0?uCat[0]:uPart==1?uCat[1]:uPart==2?uCat[2]:uPart==3?uCat[3]:uPart==4?uCat[4]:uCat[5]; c=mix(c,k.rgb*serat,k.a);
    if(uPart==0) c=mix(c,uCat[6].rgb*serat,uCat[6].a*smoothstep(-.2,-.45,n.y));
    if(uPart==5) c=mix(c,uCat[7].rgb*serat,uCat[7].a*step(.76,b.z));
  }
  if(!head) c=coretan(c,b,serat);
  if(head){
    if(uPhotoOn>.5){ vec2 u=(uFaceM*vec3(b.xy,1.)).xy; float m=smoothstep(.02,.4,n.z)*(1.-smoothstep(.4,.56,length(vec2(b.x*.95,b.y-.02))))*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); c=mix(c,texture2D(uPhoto,u).rgb,m); }
    c=coretan(c,b,serat);
    if(n.z>.02){
      bool toon=uPhotoOn<.5||uToonEye>.5; vec2 e=vec2(ax-uEye.x,b.y-uEye.y); float slant=uEl>.5?e.x*uEye.w:0.; e.y-=slant; float r=uEye.z,open=max(1.-uBlink,.0);
      bool muka=n.z>(uEl<-.5?.12:.45)&&b.z<uSn-(uEl>.5?-.1:uEye.w); if(!muka){} else if(open<.25){ if(abs(e.x)<r&&abs(e.y+.35*r-(e.x*e.x)/r*.6)<.02) c*=.32; }
      else if(toon){ float d=length(vec2(e.x,e.y/(open*.98))); if(d<r+.022) c=uC2*.18; if(d<r){ if(uEl>.5){ c=mix(uIris,uIris*1.25,step(e.y,0.)); if(length(vec2(e.x/mix(.2,.72,uPupil),e.y/(open*.95)))<r) c=vec3(.05,.05,.07);} else c=uEl<-.5&&length(e)>r*.66?uIris:vec3(.07,.05,.05); vec2 hl=vec2(b.x-sign(b.x)*uEye.x+r*.35,b.y-uEye.y-r*.38); if(max(abs(hl.x),abs(hl.y))<r*.26) c=vec3(1.); } }
      if(toon){ float ny=b.y-uNose.x,front=step(uSn-.22,b.z); bool nose=abs(uEl)>.5?(ny<.028&&ny>-.05&&ax<uNose.y*(1.+ny/.055)):(length(vec2(b.x/uNose.y,(ny-.01)/(uNose.y*.72)))<1.);
        if(front>.5){ if(nose) c=uNoseC*(ny>.012?1.25:1.); else { float my=ny+.05; if(ax<.013&&my<0.&&my>-.05) c*=.3; float q=length(vec2(ax-.055,my+.04)); if(q<.066&&q>.042&&my<-.04) c*=.3; } } }
    }
  }
  if(uSalju>.02&&!(head&&n.z>.45)&&n.y*.72+.36*vn(b*10.)>1.02-uSalju*.42) c=vec3(.95,.975,1.);
  return c;
}
vec3 kain(vec3 b,vec3 n){
  if(uBaju==3){ vec2 u=fract(vec2(abs(n.y)>.75?b.x:b.y,b.z)*3.)-.5; vec2 a=abs(u); float d=min(length(vec2((a.x+a.y-.36)*1.,(a.x-a.y)*1.9)),1.); vec3 c=vec3(.23,.12,.08); if(d<.24)c=vec3(.93,.80,.58); if(d<.09)c=vec3(.62,.31,.12); if(max(a.x,a.y)<.06)c=vec3(.93,.8,.58); return c; }
  if(uBaju==4) return sin(b.z*11.+.8)>0.?vec3(.98,.76,.13):vec3(.13,.1,.1);
  if(uBaju==5){ vec3 c=vec3(.99,.78,.12); if(n.y>.4&&abs(b.x)<.03)c*=.72; return c; }
  return sin(b.y*20.+b.x*20.+b.z*20.)>0.?vec3(.85,.22,.2):vec3(.97,.93,.86);
}`;
const KOSONG3 = (() => { const t = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; })();
/* kanvas lukis: satu volume kecil per bagian badan. Koordinatnya dinormalkan ke kotak bagian itu, jadi coretan ikut melar saat bentuk diubah.
   Satu totol = 4 byte: bagian, x, y, z. Urutan bagian: badan, kepala, 4 kaki, telinga kiri, telinga kanan, ekor */
const RES = [[44, 44, 72], [52, 48, 48], [16, 32, 16], [16, 32, 16], [16, 32, 16], [16, 32, 16], [28, 28, 1], [28, 28, 1], [10, 10, 56]];
const CERMIN = [0, 1, 3, 2, 5, 4, 7, 6, 8];
const totolKe = a => { let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }, totolDari = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function bahan(U, part, extra) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const own = Object.assign({ uPart: { value: part }, uArch: { value: 0 }, uHalf: { value: 1 }, uHalfF: { value: 1 }, uShell: { value: 0 }, uBulu: { value: 0 }, uVol: { value: KOSONG3 }, uVon: { value: 0 }, uVo: { value: new THREE.Vector3() }, uVs: { value: new THREE.Vector3(1, 1, 1) } }, extra);
  m.userData.u = own;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bind;varying vec3 vB;varying vec3 vN0;uniform float uArch,uHalf,uShell,uBulu;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=bind;vN0=normal;if(uShell>0.){float L=uShell*uBulu*.13;transformed+=normal*L+vec3(0.,-.55,-.25)*L*uShell;}transformed.y+=uArch*max(0.,1.-position.z*position.z/(uHalf*uHalf));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', 'vec3 N0=normalize(vN0);if(uShell>0.&&botak(vB,N0))discard;diffuseColor.rgb=uPart==7?kain(vB,N0):coat(vB,N0);if(uShell>0.)diffuseColor.rgb*=.8+.27*uShell;');
  };
  m.customProgramCacheKey = () => 'bulu';
  return m;
}
const POLOS1 = (() => { const t = new THREE.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1); t.needsUpdate = true; return t; })();

/* ---------- Pose ---------- */
const poseNol = () => ({ y: 0, z: 0, p: 0, r: 0, hp: 0, hr: 0, hy: 0, hd: 0, tl: 0, tc: 0, ta: 0, tf: 3, ts: 0, tb: 1, eb: 0, ec: 0, ar: 0, pu: .15, ll: 1, f: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] });
/* Langkah kaki: fase topang lalu ayun. off = urutan kaki DepanKiri, DepanKanan, BelakangKiri, BelakangKanan */
function langkah(P, t, o) {
  for (let i = 0; i < 4; i++) {
    const h = frac(t * o.f + o.off[i]);
    if (h < o.topang) P.f[i * 3 + 2] += mix(o.a, -o.a, h / o.topang);
    else { const q = (h - o.topang) / (1 - o.topang); P.f[i * 3 + 2] += mix(-o.a, o.a, q * q * (3 - 2 * q)); P.f[i * 3 + 1] += Math.sin(q * Math.PI) * o.h; }
    P.f[i * 3] += (i % 2 ? 1 : -1) * -(o.rapat || 0);
  }
  return P;
}

/* ---------- Hewan ---------- */
class Hewan {
  constructor(cfg) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.head = new THREE.Group(); this.root.add(this.body); this.body.add(this.head);
    this.act = 'diam'; this.t = Math.random() * 9; this.P = poseNol(); this.look = [0, 0]; this.lk = [0, 0]; this.blinkAt = 2; this.kesal = 0; this.suka = 0; this.ts = 0;
    const v = x => ({ value: x }), C = () => v(new THREE.Vector3());
    this.U = { uC1: C(), uC2: C(), uC3: C(), uIris: C(), uNoseC: C(), uPat: v(0), uBaju: v(0), uCat: v(BAGIAN.map(() => new THREE.Vector4())), uSalju: v(0), uSeed: v(1), uBlink: v(0), uPupil: v(.2), uEl: v(0), uSn: v(0), uPhotoOn: v(0), uToonEye: v(1), uEye: v(new THREE.Vector4()), uNose: C(), uPhoto: v(POLOS1), uFaceM: v(new THREE.Matrix3()), uFurM: v(new THREE.Vector3(.5, .5, .1)) };
    this.set(cfg);
  }
  buang(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); }); o.removeFromParent(); }
  mesh(g, m, par) { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; }
  set(cfg) {
    const S = Spesies.semua[cfg.sp], d = this.d = S.ukur(cfg.v, cfg), U = this.U; this.cfg = cfg; this.S = S;
    const col = (u, h) => { const c = new THREE.Color(h); u.value.set(c.r, c.g, c.b); };
    col(U.uC1, cfg.c[0]); col(U.uC2, cfg.c[1]); col(U.uC3, cfg.c[2]); col(U.uIris, cfg.iris); col(U.uNoseC, cfg.nose || S.hidung);
    BAGIAN.forEach((b, i) => { const h = cfg.cat?.[b], w = U.uCat.value[i]; if (h) { const c = new THREE.Color(h); w.set(c.r, c.g, c.b, (cfg.tebal ?? 100) / 100); } else w.set(0, 0, 0, 0); });
    U.uPat.value = POLA[cfg.pat] || 0; U.uBaju.value = BAJU[cfg.baju] || 0; U.uSeed.value = cfg.seed || 1; U.uEl.value = S.mata ?? (S.mataCelah ? 1 : 0);
    U.uEye.value.set(d.ex, d.ey, d.er, d.es || 0); U.uNose.value.set(d.ny, d.nw, 0); U.uSn.value = d.nz;
    this.lukisUlang(cfg.lukis || []);
    const key = JSON.stringify([cfg.sp, cfg.v, cfg.ear, cfg.tail, cfg.baju]); if (key === this.key) return; this.key = key;
    for (const o of [...this.body.children]) if (o !== this.head) this.buang(o);
    for (const o of [...this.head.children]) this.buang(o);
    for (const o of [...this.root.children]) if (o !== this.body) this.buang(o);
    const { bw, bh, bl, fur, ch, ll, lt } = d, q = cfg.kasar || 1;
    /* badan */
    const R = Math.min(bw, bh) * .47, amp = fur * .035;
    const nBulu = fur > .02 ? (x, y, z) => (noise3(x * 7 + 9, y * 4.5 + 9, z * 6 + 9) - .5) * amp * 2 - fur * .035 : () => 0;
    const badan = (x, y, z) => {
      let s = rbox(x, y, z, 0, 0, 0, bw / 2, bh / 2, bl / 2, R);
      s = smin(s, ell(x, y, z, 0, -bh * .04, bl * .3, bw * .53, bh * .56, bl * .23), .12);
      s = smin(s, ell(x, y, z, 0, -bh * .02, -bl * .3, bw * .55, bh * .54, bl * .24), .12);
      if (ch > .01) s = smin(s, ell(x, y, z, 0, -bh * (.1 + .18 * ch), 0, bw * (.42 + .32 * ch), bh * (.36 + .3 * ch), bl * .42), .16);
      s = smin(s, ell(x, y, z, 0, bh * .36, bl * .42, bw * .33, bh * .42, bl * .17), .16);
      if (d.pinggul) s = smin(s, ell(x, y, z, 0, bh * .05, -bl * .2, bw * .56, bh * .64, bl * .36), .12);
      if (d.surai) s = smin(s, ell(x, y, z, 0, bh * .12, bl * .46, bw * .52, bh * .62, .24), .1);
      return s + nBulu(x, y, z);
    };
    this.sdf = badan; const e = .12 + fur * .15 + .06, X = bw * .75 + e, Yb = bh * .85 + e, Z = bl * .62 + e, cell = .058 * q;
    const mb = this.mBody = bahan(U, 0); mb.userData.u.uHalf.value = bl * .62;
    this.bm = this.mesh(setBind(meshSDF(badan, [-X, -Yb, -Z], [X, Yb, Z], cell)), mb, this.body);
    /* baju: cangkang dari badan yang sama, jadi selalu pas di ukuran apa pun */
    this.mBaju = this.bajuMesh = null;
    if (['batik', 'lebah', 'hujan'].includes(cfg.baju)) {
      const za = -bl * .33, zb = bl * .36, g = meshSDF((x, y, z) => Math.max(badan(x, y, z) - .05, za - z, z - zb), [-X - .06, -Yb - .06, -Z], [X + .06, Yb + .06, Z], cell);
      this.mBaju = bahan(U, 7); this.mBaju.userData.u.uHalf.value = bl * .62; this.bajuMesh = this.mesh(setBind(g), this.mBaju, this.body);
    }
    /* kepala */
    const H = d.kepala, hc = this.hm = new THREE.Group(); hc.scale.setScalar(d.hs); hc.position.set(0, d.hy, d.hz); this.head.add(hc);
    this.head.position.set(0, bh * .34, bl * .47); this.headBase = this.head.position.clone();
    this.hmesh = this.mesh(setBind(meshSDF((x, y, z) => H(x, y, z) + nBulu(x, y, z) * d.furHead, [-.85, -.75, -.7], [.85, .8, .75 + d.nz], .05 * q)), bahan(U, 1), hc);
    this.ears = [];
    if (cfg.ear !== 'none') for (const s of [-1, 1]) {
      const E = d.telinga, g = this.telingaGeo(E), o = this.mesh(g, bahan(U, 2), hc); o.position.set(s * (E.x + (E.flap ? .1 : .03) * fur), E.y + (E.flap ? .02 : .085) * fur, (E.z || 0) + .03 * fur); if (s < 0) o.scale.x = -1;
      o.userData = { s, rx: E.rx || 0, rz: E.rz || 0 }; this.ears.push(o);
    }
    if (S.kumis) { const p = []; for (const s of [-1, 1]) for (const a of [-.03, .03, .09]) p.push(s * .15, d.ny - .07 + a * .5, d.nz - .05, s * .62, d.ny - .06 + a * 2.2, d.nz - .16); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); hc.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xfffdf5, transparent: true, opacity: .8 }))); }
    /* kaki: batang 1 satuan, diarahkan dan direntang dari pinggul ke tapak tiap frame */
    this.legs = []; this.Y0 = ll + bh * .36; const lx = bw * .3, lz = bl * .36;
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1, zz = i < 2 ? 1 : -1, r = lt * (1 + fur * .35), g = new THREE.CylinderGeometry(r * 1.35, r, 1, 9, 5); g.translate(0, -.5, 0);
      setBind(g, (x, y, z) => [x + s * lx, (1 + y) * (ll + bh * .2), z + zz * lz]);
      const leg = this.mesh(g, bahan(U, 3), this.root), pg = new THREE.SphereGeometry(1, 9, 7); pg.scale(r * 1.25, r * .85, r * 1.55 * (i > 1 && d.tapakB || 1)); setBind(pg, (x, y, z) => [x + s * lx, y + .05, z + zz * lz]);
      const paw = this.mesh(pg, bahan(U, 4), this.root); this.legs.push({ leg, paw, hip: new THREE.Vector3(s * lx, -bh * .16, zz * lz), foot: new THREE.Vector3(s * lx, r * .7, zz * lz) });
    }
    /* ekor: pipa yang titik-titiknya dihitung ulang tiap frame */
    this.tail = null;
    if (d.ekor && d.ekor.len > .02) {
      const n = 13, m = 8, g = new THREE.BufferGeometry(), idx = [], bind = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n * m + 1) * 3), 3));
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = j / m * 6.283; bind.push(Math.cos(a) * .1, Math.sin(a) * .1, i / (n - 1)); if (i < n - 1) { const A = i * m + j, B = i * m + (j + 1) % m; idx.push(A, A + m, B, B, A + m, B + m); } }
      bind.push(0, 0, 1); for (let j = 0; j < m; j++) idx.push((n - 1) * m + j, n * m, (n - 1) * m + (j + 1) % m);
      g.setIndex(idx); g.setAttribute('bind', new THREE.Float32BufferAttribute(bind, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n * m + 1) * 3), 3));
      this.tail = this.mesh(g, bahan(U, 5), this.body); this.tail.frustumCulled = false; this.tn = n; this.tm = m;
    }
    this.petakan(d); this.lebat(cfg, fur); this.aksesori(cfg, d); this.pose(0);
  }
  /* hubungkan tiap mesh dengan volume lukisnya; petak menyimpan kotak dan ukuran nyata bagian itu */
  petakan(d) {
    const sl = [[this.bm], [this.hmesh], ...this.legs.map(l => [l.leg, l.paw]), [this.ears[0]], [this.ears[1]], [this.tail]]; this.petak = [];
    sl.forEach((ms, i) => {
      ms = ms.filter(Boolean); if (!ms.length) return; const lo = [9, 9, 9], hi = [-9, -9, -9];
      for (const m of ms) { const b = m.geometry.attributes.bind; for (let j = 0; j < b.count; j++) for (let k = 0; k < 3; k++) { const v = b.array[j * 3 + k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } }
      const tel = i === 6 || i === 7, sz = lo.map((v, k) => { const p = (hi[k] - v) * .05 + .01; lo[k] = v - p; return hi[k] + p - lo[k]; }), sk = i === 1 || tel ? d.hs : 1;
      const m = i === 8 ? [d.ekor.r(.5) * 2.2, d.ekor.r(.5) * 2.2, d.ekor.len] : sz.map(v => v * sk); if (tel) m[2] = 0;
      this.petak[i] = { lo, sz, m, ms, tel }; for (const o of ms) { const u = o.material.userData.u; o.userData.petak = i; u.uVo.value.set(...lo); u.uVs.value.set(1 / sz[0], 1 / sz[1], tel ? 0 : 1 / sz[2]); if (tel) u.uVo.value.z = 0; }
      this.pasangVol(i);
    });
    const ada = this.petak.map((p, i) => p ? i : '').join(); if (this.ada != null && this.ada !== ada) this.tunda = this.cfg.lukis || []; this.ada = ada;
    if (this.tunda) { const t = this.tunda; this.tunda = null; this.lukisUlang(t, true); }
  }
  pasangVol(i) { const v = this.vol?.[i]; for (const o of this.petak[i]?.ms || []) { const u = o.material.userData.u; u.uVol.value = v || KOSONG3; u.uVon.value = v ? 1 : 0; } }
  bebasVol() { for (const v of this.vol || []) v?.dispose(); this.vol = []; }
  lukisUlang(L, paksa) {
    const k = L.map(g => g.c + g.r + g.d.length + g.d.slice(-12)).join(); if (k === this.lkey && !paksa) return; this.lkey = k; if (!this.petak) { this.tunda = L; return; }
    this.bebasVol(); for (const g of L) { const a = totolDari(g.d); for (let i = 0; i + 3 < a.length; i += 4) this.totol(a[i], a[i + 1] / 255, a[i + 2] / 255, a[i + 3] / 255, g.r, g.c); } this.petak.forEach((_, i) => this.pasangVol(i)); this.unggah();
  }
  unggah() { for (const i of this.kotor || []) if (this.vol[i]) this.vol[i].needsUpdate = true; this.kotor = new Set(); }
  /* satu totol kuas; c kosong berarti menghapus */
  totol(i, x, y, z, r, c) {
    const P = this.petak[i], n = RES[i]; if (!P) return; this.vol = this.vol || []; let v = this.vol[i];
    if (!v) { if (!c) return; v = this.vol[i] = new THREE.Data3DTexture(new Uint8Array(n[0] * n[1] * n[2] * 4), n[0], n[1], n[2]); v.minFilter = v.magFilter = THREE.LinearFilter; v.unpackAlignment = 1; this.pasangVol(i); }
    (this.kotor = this.kotor || new Set()).add(i); const D = v.image.data, q = [x, y, P.tel ? .5 : z], vx = Math.max(P.m[0] / n[0], P.m[1] / n[1], P.m[2] / n[2]), R = Math.max(r, vx * .7), a = [], b = [], w = c ? [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16)) : null;
    for (let k = 0; k < 3; k++) { const e = P.m[k] ? (R + vx) / P.m[k] : 1; a[k] = Math.max(0, Math.floor((q[k] - e) * n[k])); b[k] = Math.min(n[k] - 1, Math.ceil((q[k] + e) * n[k])); }
    for (let K = a[2]; K <= b[2]; K++) for (let J = a[1]; J <= b[1]; J++) for (let I = a[0]; I <= b[0]; I++) {
      const dx = ((I + .5) / n[0] - q[0]) * P.m[0], dy = ((J + .5) / n[1] - q[1]) * P.m[1], dz = ((K + .5) / n[2] - q[2]) * P.m[2], A = clamp((R - Math.sqrt(dx * dx + dy * dy + dz * dz)) / vx + .5, 0, 1); if (!A) continue;
      const o = (I + n[0] * (J + n[1] * K)) * 4, old = D[o + 3] / 255;
      if (!w) { const N = Math.min(old, 1 - A), f = old ? N / old : 0; for (let k = 0; k < 3; k++) D[o + k] *= f; D[o + 3] = N * 255; }
      else if (A > .5 || !old) { const N = Math.max(old, A); for (let k = 0; k < 3; k++) D[o + k] = w[k] * N; D[o + 3] = N * 255; }
    }
  }
  /* sinar -> titik di ruang lukis */
  titikLukis(ray) {
    const ms = []; for (const p of this.petak) if (p) ms.push(...p.ms); if (this.tail) this.tail.geometry.computeBoundingSphere(); const h = ray.intersectObjects(ms, false)[0]; if (!h) return null;
    const g = h.object.geometry, p = g.attributes.position, b = g.attributes.bind, V = j => new THREE.Vector3().fromBufferAttribute(p, j), l = h.object.worldToLocal(h.point.clone()), w = new THREE.Vector3(); THREE.Triangle.getBarycoord(l, V(h.face.a), V(h.face.b), V(h.face.c), w);
    const i = h.object.userData.petak, P = this.petak[i], q = [0, 1, 2].map(k => clamp((b.array[h.face.a * 3 + k] * w.x + b.array[h.face.b * 3 + k] * w.y + b.array[h.face.c * 3 + k] * w.z - P.lo[k]) / P.sz[k], 0, 1)); return { i, q, jarak: h.distance };
  }
  /* tumpuk salinan tembus-lubang di atas badan, kepala, ekor, dan kaki; geometri dan gerakannya dipakai bersama */
  lod(n) { if (n === this.lodN) return; this.lodN = n; for (const o of this.lapis) o.visible = n === 0 || o.userData.lapis % (n === 1 ? 2 : 4) === 0; }
  lebat(cfg, fur) {
    this.lapis = []; this.lodN = 0; if (fur < .12) return; const n = cfg.kasar ? 6 : 13, bagian = [this.bm, this.hmesh]; if (this.tail) bagian.push(this.tail); if (!cfg.kasar) for (const l of this.legs) bagian.push(l.leg);
    for (const m of bagian) { const u = m.material.userData.u, tebal = m === this.tail ? .7 : m === this.bm || m === this.hmesh ? 1 : .4; for (let i = 1; i <= n; i++) { const o = new THREE.Mesh(m.geometry, bahan(this.U, u.uPart.value)), w = o.material.userData.u; for (const q of ['uArch', 'uHalf', 'uVol', 'uVon', 'uVo', 'uVs']) w[q] = u[q]; w.uHalfF.value = u.uHalf.value; w.uShell.value = i / n; w.uBulu.value = fur * tebal; o.userData.lapis = i; this.lapis.push(o); o.receiveShadow = true; o.frustumCulled = m.frustumCulled; m.add(o); } }
  }
  telingaGeo(E) {
    let g;
    if (E.flap) { g = new THREE.SphereGeometry(1, 9, 8); g.scale(E.w * .32, E.h / 2, E.w * .62); g.translate(E.w * .1, -E.h * .42, 0); setBind(g, (x, y, z) => [x + .4, y + .3, 0]); return g; }
    /* daun telinga: segitiga cekung bertepi tebal; bind.z>.5 menandai sisi dalam yang merah muda */
    const n = 7, P = [], B = [], I = [], w = E.w / 2, h = E.h, bulat = E.bulat || 0;
    for (const [side, dz] of [[0, 1], [1, -1]]) for (let i = 0; i <= n; i++) for (let j = 0; j <= 6; j++) {
      const v = i / n, u = j / 3 - 1, W = w * mix(Math.pow(1 - v, .8), Math.sqrt(Math.max(0, 1 - v * v)), bulat) + .008, bend = (E.lipat || 0) * v * v;
      const x = u * W + v * (E.cond || 0) * w, y = v * h * (1 - Math.abs(bend) * .45), z = (dz > 0 ? (.012 - .07 * (1 - u * u) * (1 - v)) : -(.012 + .11 * (1 - u * u) * (1 - v))) + bend * h * .7;
      P.push(x, y, z * (E.w / .4)); const dalam = dz > 0 && Math.abs(u) < .75 && v < .8; B.push(x + .3, y + .35, dalam ? 1 : 0);
    }
    const c = (n + 1) * 7;
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j; I.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); const b = a + c; I.push(b, b + 7, b + 1, b + 1, b + 7, b + 8); }
    for (let i = 0; i < n; i++) for (const j of [0, 6]) { const a = i * 7 + j, b = a + c; j ? I.push(a, b, a + 7, a + 7, b, b + 7) : I.push(a, a + 7, b, a + 7, b + 7, b); }
    g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('bind', new THREE.Float32BufferAttribute(B, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  }
  /* pita leher: bidang miring dari tengkuk (belakang kepala) ke dada (bawah dagu), jari-jarinya diukur ke permukaan badan di tiap sudut */
  lingkarLeher(d, w, th, warna) {
    const T = new THREE.Vector3(0, d.bh * .5, d.bl * .47 - .3 * d.hs), F = new THREE.Vector3(0, Math.max(-d.bh * .3, d.bh * .34 - .2 * d.hs), d.bl * .54), D = F.clone().sub(T).normalize(), N = new THREE.Vector3(0, -D.z, D.y), X = new THREE.Vector3(1, 0, 0), c = T.clone().lerp(F, .5), f = this.sdf;
    for (let i = 0; i < 30 && f(c.x, c.y, c.z) > -.08; i++) { c.y *= .93; c.z -= .015; }
    const n = 48, jari = [], bulu = d.fur < .12 ? 0 : d.fur * .075;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, x = Math.cos(a), k = Math.sin(a); let r = .04; while (r < 1.4 && f(c.x + x * r, c.y + D.y * k * r, c.z + D.z * k * r) < 0) r += .012; jari.push(r); }
    const R = jari.map((_, i) => { let s = 0, m = 0; for (let j = -3; j <= 3; j++) { s += jari[(i + j + n) % n]; m = Math.max(m, jari[(i + j + n) % n]); } return Math.max(jari[i], (s / 7 + m) / 2) + bulu; });
    const P = [], C = [], I = [], m = 8, col = new THREE.Color();
    for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, e = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(D, Math.sin(a)); col.set(warna(i % n)); for (let j = 0; j < m; j++) { const q = j / m * 6.2832, p = c.clone().addScaledVector(e, R[i % n] + th * (Math.cos(q) * .75 + .3)).addScaledVector(N, w * Math.sin(q)); P.push(p.x, p.y, p.z); C.push(col.r, col.g, col.b); if (i < n) { const A = i * m + j, B = i * m + (j + 1) % m; I.push(A, B, A + m, B, B + m, A + m); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true;
    return { mesh: o, depan: (keluar, geser) => { const a = Math.PI / 2 - geser, i = Math.round(a / 6.2832 * n) % n; return c.clone().addScaledVector(X, Math.cos(a) * (R[i] + th + keluar)).addScaledVector(D, Math.sin(a) * (R[i] + th + keluar)); } };
  }
  aksesori(cfg, d) {
    const L = (c, e) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, e)), b = cfg.baju, put = (g, m, par, x, y, z, rx = 0, rz = 0) => { const o = this.mesh(g, m, par); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); return o; };
    const H = this.hm, atas = d.puncak; this.leher = null;
    if (['lonceng', 'syal', 'pesta'].includes(b)) {
      const G = this.leher = new THREE.Group(); this.body.add(G);
      const merah = 0xd7322d, krem = 0xfbf1dc, kuning = 0xf7c531;
      if (b === 'lonceng') { const q = this.lingkarLeher(d, .042, .035, () => merah), f = q.depan(.05, 0); G.add(q.mesh); put(new THREE.SphereGeometry(.082, 9, 8), L(kuning, { emissive: 0x4a3300 }), G, f.x, f.y - .06, f.z); put(new THREE.BoxGeometry(.02, .07, .03), L(0x4a3300), G, f.x, f.y - .095, f.z + .07); }
      if (b === 'syal') {
        const w = i => Math.floor(i / 3) % 2 ? krem : merah, q = this.lingkarLeher(d, .1, .085, w), f = q.depan(.05, .3); G.add(q.mesh); put(new THREE.SphereGeometry(.105, 8, 7), L(merah), G, f.x, f.y, f.z);
        for (const [x, n, r] of [[-.05, 4, -.1], [.07, 3, .16]]) { const e = new THREE.Group(); e.position.set(f.x + x, f.y - .04, f.z + .015); e.rotation.set(.12, 0, r); G.add(e); for (let i = 0; i < n; i++) put(new THREE.BoxGeometry(.12, .075, .05), L(i % 2 ? krem : merah), e, 0, -.06 - i * .075, 0); }
      }
      if (b === 'pesta') { const q = this.lingkarLeher(d, .03, .028, () => 0x1f8f8b), f = q.depan(.05, 0); G.add(q.mesh); for (const s of [-1, 1]) { const o = put(new THREE.ConeGeometry(.1, .19, 4), L(merah), G, f.x + s * .095, f.y, f.z, 0, s * 1.57); o.scale.z = .6; } put(new THREE.SphereGeometry(.05, 7, 6), L(kuning), G, f.x, f.y, f.z + .03); }
    }
    if (b === 'lebah') { for (const s of [-1, 1]) { put(new THREE.CylinderGeometry(.014, .014, .26, 5), L(0x221a1a), H, s * .11, atas + .1, .08, .25, -s * .3); put(new THREE.SphereGeometry(.05, 7, 6), L(0xf9c221), H, s * .15, atas + .24, .12); const wg = new THREE.SphereGeometry(1, 9, 6); wg.scale(.26, .03, .17); put(wg, L(0xeaf8ff, { transparent: true, opacity: .85 }), this.body, s * .26, d.bh * .62 + d.fur * .06, .05, 0, s * .5); } }
    if (b === 'hujan') { put(new THREE.CylinderGeometry(.27, .36, .2, 12), L(0xfcc71f), H, 0, atas + .1, 0); put(new THREE.CylinderGeometry(.36, .54, .07, 14), L(0xefb512), H, 0, atas, 0); }
    if (b === 'pesta') { put(new THREE.ConeGeometry(.17, .44, 10), L(0x1f8f8b), H, 0, atas + .2, .03, .06); put(new THREE.SphereGeometry(.065, 7, 6), L(0xf7c531), H, 0, atas + .43, .05); }
  }
  /* satu frame */
  pose(dt) {
    this.t += dt; const t = this.t, d = this.d, S = this.S, T = S.gerak(this.act, t, d, poseNol(), this), P = this.P, k = dt ? 1 - Math.exp(-dt * (this.act === 'lari' || this.act === 'jalan' || this.act === 'kibas' ? 24 : 9)) : 1;
    if (this.suka > 0) S.senang(T, t, this); if (this.kesal > 0) S.marah && S.marah(T, t, this);
    for (const q in T) if (q === 'f') for (let i = 0; i < 12; i++) P.f[i] += (T.f[i] - P.f[i]) * k; else P[q] += (T[q] - P[q]) * k;
    this.suka = Math.max(0, this.suka - dt); this.kesal = Math.max(0, this.kesal - dt);
    this.blinkAt -= dt; if (this.blinkAt < -.16) this.blinkAt = 2 + Math.random() * 4; const bl = this.blinkAt < 0 ? 1 : 0;
    this.U.uBlink.value = Math.max(bl, P.ec); this.U.uPupil.value = P.pu; if (S.hidungGerak) this.U.uNose.value.x = d.ny + (Math.sin(t * .7) > -.4 ? Math.sin(t * 15) * .009 : 0);
    const lk = 1 - Math.exp(-dt * 7); this.lk[0] += (this.look[0] - this.lk[0]) * lk; this.lk[1] += (this.look[1] - this.lk[1]) * lk;
    this.ts += dt * P.tf; /* fase ekor diintegrasi agar ganti kecepatan tidak melompat */
    const B = this.body; B.position.set(0, this.Y0 + P.y, P.z); B.rotation.set(P.p, 0, P.r); this.mBody.userData.u.uArch.value = P.ar; if (this.mBaju) this.mBaju.userData.u.uArch.value = P.ar;
    if (this.leher) this.leher.position.y = P.ar * .5;
    this.head.position.copy(this.headBase); this.head.position.y += P.hd; this.head.rotation.set(P.hp + this.lk[1], P.hy + this.lk[0], P.hr, 'YXZ');
    const tw = Math.sin(t * .9) > .985 ? Math.sin(t * 60) * .12 : 0;
    for (const o of this.ears) { const u = o.userData; o.rotation.set(u.rx - P.eb * .5 + (u.s > 0 ? tw : 0), 0, -u.s * (u.rz + P.eb * .75)); }
    B.updateMatrix(); const hip = new THREE.Vector3(), dir = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0);
    this.legs.forEach((g, i) => {
      hip.copy(g.hip); hip.y += P.ar * .6; hip.applyMatrix4(B.matrix); const ft = g.paw.position; ft.set(g.foot.x + P.f[i * 3], g.foot.y + Math.max(0, P.f[i * 3 + 1]), g.foot.z + P.f[i * 3 + 2]);
      dir.copy(ft).sub(hip); const len = Math.max(.02, dir.length()); g.leg.position.copy(hip); g.leg.quaternion.setFromUnitVectors(dn, dir.divideScalar(len)); g.leg.scale.set(1, len, 1);
    });
    if (this.tail) this.ekorPose(P);
  }
  ekorPose(P) {
    const E = this.d.ekor, n = this.tn, m = this.tm, a = this.tail.geometry.attributes.position.array, seg = E.len / (n - 1), d = this.d, cp = Math.cos(P.p), sp = Math.sin(P.p), Yb = this.Y0 + P.y;
    let x = 0, y = d.bh * .26, z = -d.bl * (d.ekorZ || .47), el = P.tl + E.lift, yaw = P.ts * 4.5, puf = P.tb; const up = new THREE.Vector3(), f = new THREE.Vector3(), s = new THREE.Vector3();
    const ring = (i, r) => { up.set(0, Math.cos(el), Math.sin(el)).normalize(); s.crossVectors(f, up).normalize(); up.crossVectors(s, f).normalize(); for (let j = 0; j < m; j++) { const q = j / m * 6.283, c = Math.cos(q) * r, w = Math.sin(q) * r, o = (i * m + j) * 3; a[o] = x + s.x * c + up.x * w; a[o + 1] = y + s.y * c + up.y * w; a[o + 2] = z + s.z * c + up.z * w; } };
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), w = yaw + Math.sin(this.ts - i * .32) * P.ta * (.3 + u);
      f.set(Math.sin(w) * Math.max(.25, Math.cos(el)), Math.sin(el), -Math.cos(w) * Math.cos(el)).normalize(); ring(i, E.r(u) * puf);
      x += f.x * seg; y += f.y * seg; z += f.z * seg; const lantai = (.08 - Yb + z * sp) / cp; if (y < lantai) { y = lantai; if (el < 0) el = 0; }
      el += (E.curl + P.tc) * (1 - (E.curlMulai || 0) > 1 - u ? 1 : 0) + (E.patah && i === E.patah[0] ? E.patah[1] : 0); yaw += P.ts;
    }
    const o = n * m * 3; a[o] = x; a[o + 1] = y; a[o + 2] = z; this.tail.geometry.attributes.position.needsUpdate = true; this.tail.geometry.computeVertexNormals();
  }
  foto(f) {
    const U = this.U; if (!f) { U.uPhotoOn.value = 0; return; }
    U.uPhoto.value = f.tex; U.uPhotoOn.value = 1; U.uToonEye.value = f.toon ? 1 : 0;
    /* tiga pin (mata kiri, mata kanan, hidung) menentukan afin kepala -> foto secara persis */
    const d = this.d, src = new THREE.Matrix3().set(-d.ex, d.ex, 0, d.ey, d.ey, d.ny, 1, 1, 1).invert(), [A, B, C] = f.pin;
    U.uFaceM.value.set(A[0], B[0], C[0], 1 - A[1], 1 - B[1], 1 - C[1], 0, 0, 1).multiply(src); U.uFurM.value.set(f.bulu[0], 1 - f.bulu[1], f.bulu[2]);
  }
}
