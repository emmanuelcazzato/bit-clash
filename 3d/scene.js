// Bit Clash, essai 3D : décor, personnages, effets et caméra (Three.js).
// Unités : un personnage au repos mesure 3,4. Sol à y = 0, combat dans le plan z = 0.
const Stage = (() => {
  const T = THREE, V3 = (x, y, z) => new T.Vector3(x, y, z);
  const GOLD = 0xf2c14e, SIG = { ada: 0xff5d6c, turing: 0xffe2a0, hopper: 0x8fb8ff, shannon: 0xffe066, hamilton: 0x2ec4c4, vonneumann: 0x5fd0ff }, PLAYER = [0xf08a4b, 0x4fb6ff];
  const PX = 3.4 / 900;
  let res = 1, ren, scene, cam, composer, bloom, W = 1, H = 1, high = true, reduced = false, time = 0, world = 1, sep = 3.3;
  const L = [0, 1, 2, 3].map(() => ({ p: V3(0, -50, 0), c: new T.Color(0, 0, 0), life: 0, max: 1, base: new T.Color(0, 0, 0) }));
  const LU = { uLP: { value: L.map(l => l.p) }, uLC: { value: L.map(l => l.c) }, uT: { value: 0 } };
  const LIGHTS = 'uniform vec3 uLP[4]; uniform vec3 uLC[4]; uniform float uT;';
  const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  const FOGC = 'vec3(0.012,0.022,0.075)';
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);

  function canvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  // ------------------------------------------------------------ décor : l'intérieur d'un ordinateur, la nuit
  function buildWorld() {
    // circuit imprimé : rouge = piste, vert = pastille, bleu = avancement du courant le long de la piste
    const pcb = canvasTex(2048, 1024, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
      const rand = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
      for (let k = 0; k < 120; k++) {
        let x = Math.round(rand() * 64) * 32, y = Math.round(rand() * 32) * 32, dir = Math.floor(rand() * 4) * 2, ph = rand() * 255;
        const lw = rand() < .2 ? 9 : 4, n = 4 + Math.floor(rand() * 6), pts = [[x, y]];
        for (let i = 0; i < n; i++) {
          const len = 32 * (1 + Math.floor(rand() * 4)), a = dir * Math.PI / 4, dx = Math.round(Math.cos(a)) * len, dy = Math.round(Math.sin(a)) * len;
          for (let s = 0; s < 8; s++) {
            g.strokeStyle = `rgb(255,0,${Math.floor((ph += 3) % 256)})`; g.lineWidth = lw;
            g.beginPath(); g.moveTo(x + dx * s / 8, y + dy * s / 8); g.lineTo(x + dx * (s + 1) / 8, y + dy * (s + 1) / 8); g.stroke();
          }
          x += dx; y += dy; pts.push([x, y]); dir = (dir + (rand() < .5 ? 1 : 7)) % 8;
        }
        for (const p of [pts[0], pts[pts.length - 1]]) {
          g.fillStyle = 'rgb(255,255,0)'; g.beginPath(); g.arc(p[0], p[1], 12, 0, 7); g.fill();
          g.fillStyle = '#000'; g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill();
        }
      }
    }, false);
    pcb.wrapS = pcb.wrapT = T.RepeatWrapping; pcb.anisotropy = 8;
    const floor = new T.Mesh(new T.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: { ...LU, m: { value: pcb } },
      vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `${LIGHTS} uniform sampler2D m; varying vec3 w;
        void main(){ vec3 t=texture2D(m,w.xz/vec2(26.,13.)+vec2(.5,.62)).rgb;
          float d=length(w.xz*vec2(.8,1.)); float pool=exp(-d*d*.028);
          vec3 col=vec3(.004,.011,.04)+vec3(.02,.05,.15)*pool;
          float pulse=pow(max(0.,1.-abs(fract(t.b-uT*.35)-.5)*9.),2.);
          vec3 gold=vec3(1.,.55,.10);
          col=mix(col,gold*(.10+.22*pool),t.r*.9); col+=gold*t.r*pulse*1.5; col+=gold*t.g*.25*(.6+.4*sin(uT*2.+w.x*3.));
          vec3 v=normalize(cameraPosition-w);
          for(int i=0;i<4;i++){ vec3 l=uLP[i]-w; float a=1./(1.+dot(l,l)*.35); vec3 hv=normalize(normalize(l)+v);
            col+=uLC[i]*(a*.16*(1.+t.r*2.)+pow(max(hv.y,0.),90.)*a*2.); }
          float f=clamp((length(cameraPosition-w)-14.)/34.,0.,1.); col=mix(col,${FOGC},f);
          gl_FragColor=vec4(col,1.); ${END} }`
    }));
    scene.add(floor);
    // la ville de puces : barrettes mémoire et circuits intégrés avec leurs voyants
    const N = 150, city = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), new T.ShaderMaterial({
      uniforms: LU,
      vertexShader: `attribute float seed; varying vec3 vp; varying vec3 vs; varying vec3 vn; varying float vd; varying float se; varying vec3 vw;
        void main(){ vs=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vp=position; vn=normal; se=seed;
          vec4 p=modelMatrix*instanceMatrix*vec4(position,1.); vw=p.xyz; vec4 q=viewMatrix*p; vd=-q.z; gl_Position=projectionMatrix*q; }`,
      fragmentShader: `${LIGHTS} varying vec3 vp; varying vec3 vs; varying vec3 vn; varying float vd; varying float se; varying vec3 vw;
        float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+se*17.)*43758.5); }
        void main(){ vec2 u=abs(vn.x)>.5?vec2(vp.z*vs.z,vp.y*vs.y):abs(vn.y)>.5?vec2(vp.x*vs.x,vp.z*vs.z):vec2(vp.x*vs.x,vp.y*vs.y);
          vec2 hs=abs(vn.x)>.5?vec2(vs.z*.5,vs.y):abs(vn.y)>.5?vec2(vs.x,vs.z)*.5:vec2(vs.x*.5,vs.y);
          vec3 col=vec3(.006,.013,.045)*(1.+1.1*smoothstep(3.,0.,u.y)*step(abs(vn.y),.5))*(abs(vn.y)>.5?1.7:abs(vn.x)>.5?.7:1.);
          float ex=hs.x-abs(u.x); float ey=abs(vn.y)>.5?hs.y-abs(u.y):hs.y-u.y; float e=min(ex,ey);
          col+=vec3(.07,.17,.5)*smoothstep(.06,.02,e)*.34;
          if(vn.z>.5){ vec2 c=u*vec2(2.6,3.2); vec2 id=floor(c); vec2 f=fract(c); float r=h(id);
            float on=step(.80,r)*step(.3,.5+.5*sin(uT*(1.+r*3.)+r*60.)); float box=step(.28,f.x)*step(f.x,.72)*step(.34,f.y)*step(f.y,.66);
            vec3 lc=r>.94?vec3(1.,.25,.3):r>.89?vec3(.2,.8,1.):vec3(1.,.6,.15); if(e>.15) col+=lc*on*box*1.5;
            float foot=step(u.y,.42)*step(.5,fract(u.x*3.2)); col+=vec3(1.,.55,.1)*foot*.2; }
          for(int i=0;i<4;i++){ vec3 l=uLP[i]-vw; col+=uLC[i]*max(dot(normalize(l),vn),0.)/(1.+dot(l,l)*.12)*.12; }
          float fg=clamp((vd-15.)/40.,0.,1.); col=mix(col,${FOGC}*1.2+vec3(.02,.015,.05)*clamp(vw.y/14.,0.,1.),fg*.88);
          gl_FragColor=vec4(col,1.); ${END} }`
    }), N);
    const m4 = new T.Matrix4(), seeds = new Float32Array(N); let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) {
      const z = -5.5 - Math.pow(R(), .8) * 34; let x = (R() - .5) * (22 + -z * 1.5);
      const near = clamp((-z - 5) / 28); let h = 1 + R() * 3 + near * R() * 9; if (Math.abs(x) < 5 + near * 3) h = Math.min(h, 1.2 + near * 2.2);
      m4.makeScale(1 + R() * 2.2, h, .5 + R() * 1.5); m4.setPosition(x, 0, z); city.setMatrixAt(i, m4); seeds[i] = R() * 10;
    }
    city.geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 1)); city.frustumCulled = false; scene.add(city);
    // le grand ventilateur qui sert de lune
    const fan = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShaderMaterial({
      uniforms: { ...LU, heat: heat }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uT; uniform float heat; varying vec2 u;
        void main(){ float r=length(u); float a=atan(u.y,u.x); vec3 warm=mix(vec3(1.,.62,.22),vec3(1.,.2,.16),heat);
          float disc=smoothstep(.60,.59,r); float sp=a+uT*(.35+heat*1.6)+r*1.5; float blade=smoothstep(-.25,-.1,sin(sp*7.));
          float glow=exp(-r*3.4)*.75; vec3 col=mix(vec3(.15,.25,.75),warm,disc)*glow*.8;
          float lit=disc*(1.-blade)*smoothstep(.12,.14,r); col+=warm*lit*(1.05-r*.9);
          col+=warm*disc*blade*.05; col+=warm*(smoothstep(.63,.62,r)*smoothstep(.595,.605,r))*1.2;
          col+=warm*smoothstep(.012,.0,abs(r-.13))*1.;
          float al=max(disc,glow*1.3*smoothstep(1.,.6,r)); gl_FragColor=vec4(col,clamp(al,0.,1.)); ${END} }`
    }));
    fan.position.set(0, 9.5, -44); fan.renderOrder = -2; scene.add(fan);
    // faisceaux de lumière
    for (let i = 0; i < 5; i++) {
      const s = new T.Mesh(new T.PlaneGeometry(3.2, 26), new T.ShaderMaterial({
        uniforms: { uT: LU.uT, k: { value: i * 1.7 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: 'varying vec2 u; void main(){ u=uv; vec3 p=position; p.x*=mix(1.8,.35,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
        fragmentShader: `uniform float uT; uniform float k; varying vec2 u; void main(){ float a=sin(u.x*3.1416)*pow(u.y,.6)*(.6+.4*sin(uT*.5+k)); gl_FragColor=vec4(vec3(1.,.6,.25)*a*.055,1.); ${END} }`
      }));
      s.position.set(-10 + i * 5, 8, -12 - (i % 2) * 5); s.rotation.z = (i - 2) * .13; s.renderOrder = -1; scene.add(s);
    }
    // cadre du premier plan : condensateurs flous
    const cap = new T.MeshBasicMaterial({ color: 0x050a1c }), ring = new T.MeshBasicMaterial({ color: 0x2b4fa8 });
    for (const [x, z, h, q] of [[-8.2, 2.4, 2.6, .8], [8.4, 2.1, 3.1, .9], [-9.8, .6, 3.8, 1], [10, .4, 2.4, 1]]) {
      const c = new T.Mesh(new T.CylinderGeometry(q, q, h, 28), cap); c.position.set(x, h / 2, z); scene.add(c);
      const t = new T.Mesh(new T.TorusGeometry(q, .025, 6, 40).rotateX(Math.PI / 2), ring); t.position.set(x, h, z); scene.add(t);
    }
    // poussières
    const g = new T.BufferGeometry(), P = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { P[i * 3] = rnd(-12, 12); P[i * 3 + 1] = rnd(0, 8); P[i * 3 + 2] = rnd(-10, 5); }
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    const dust = new T.Points(g, new T.ShaderMaterial({
      uniforms: { uT: LU.uT, px: pxr }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'uniform float uT; uniform float px; varying float a; void main(){ vec3 p=position; p.y=mod(p.y+uT*.12+sin(uT*.3+p.x)*.2,8.); p.x+=sin(uT*.2+position.z*3.)*.5; vec4 q=modelViewMatrix*vec4(p,1.); a=.5+.5*sin(uT+position.x*9.); gl_PointSize=px*34./-q.z; gl_Position=projectionMatrix*q; }',
      fragmentShader: `varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.75,.4)*a*smoothstep(.5,0.,d)*.5,1.); ${END} }`
    })); dust.frustumCulled = false; scene.add(dust);
  }
  const heat = { value: 0 }, pxr = { value: 1 };

  // ------------------------------------------------------------ combattants : dessins éclairés et déformés
  const texs = {}, fighters = [];
  const FV = `uniform vec4 P; uniform float flip; uniform float mir; uniform float bend; uniform float sq; uniform float br; uniform float tilt; varying vec2 u; varying vec3 w; varying float h;
    void main(){ u=uv; vec3 p=vec3((uv.x*P.x-P.z)*${PX.toFixed(6)}, (P.w-(1.-uv.y)*P.y)*${PX.toFixed(6)}, 0.); h=clamp(p.y/3.4,0.,1.2);
      p.x*=flip; p.y*=sq*(1.+br*.012*smoothstep(.1,.8,h)); p.x*=mix(1.,1./sq,.8)*(1.+br*.01*smoothstep(.45,.7,h)*smoothstep(1.,.75,h));
      p.x+=bend*h*h*flip; float c=cos(tilt*flip),s=sin(tilt*flip); p.xy=mat2(c,s,-s,c)*p.xy; p.y*=mir;
      vec4 q=modelMatrix*vec4(p,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }`;
  const FF = `${LIGHTS} uniform sampler2D m; uniform vec4 P; uniform float flip; uniform float mir; uniform vec3 flash; uniform float fl; uniform float al; uniform float ghost; uniform vec3 aura; varying vec2 u; varying vec3 w; varying float h;
    void main(){ vec4 t=texture2D(m,u); if(t.a<.02) discard; vec2 e=9./P.xy;
      vec2 n=vec2(texture2D(m,u-vec2(e.x,0.)).a-texture2D(m,u+vec2(e.x,0.)).a, texture2D(m,u-vec2(0.,e.y)).a-texture2D(m,u+vec2(0.,e.y)).a); n.x*=flip; n=-n; n=-n;
      vec3 col=t.rgb*vec3(.80,.84,1.0);
      float back=max(n.y,0.)*.8+abs(n.x)*.35; col+=vec3(1.,.62,.25)*back*.30*h;
      for(int i=0;i<4;i++){ vec3 l=uLP[i]-w; float a=1./(1.+dot(l,l)*.22); vec2 d=normalize(l.xy+1e-4); col+=uLC[i]*a*(t.rgb*.3+max(dot(n,d),0.)*.62); }
      col+=aura*(abs(n.x)+max(n.y,0.));
      col=mix(col,flash,fl); float a=t.a*al;
      if(ghost>.5){ col=aura*1.4*(.35+t.g); }
      if(mir<0.){ a*=.34*(1.-smoothstep(0.,.75,h)); col*=vec3(.55,.7,1.1); }
      gl_FragColor=vec4(col,a); ${END} }`;
  const plane = new Map();
  function fmat() {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, vertexShader: FV, fragmentShader: FF,
      uniforms: { ...LU, m: { value: null }, P: { value: new T.Vector4(1, 1, 0, 0) }, flip: { value: 1 }, mir: { value: 1 }, bend: { value: 0 }, sq: { value: 1 }, br: { value: 0 }, tilt: { value: 0 }, flash: { value: new T.Color(1, 1, 1) }, fl: { value: 0 }, al: { value: 1 }, ghost: { value: 0 }, aura: { value: new T.Color(0, 0, 0) } } });
  }
  function buildFighter(i, id) {
    const geo = plane.get('f') || plane.set('f', new T.PlaneGeometry(1, 1, 10, 22)).get('f');
    const mesh = new T.Mesh(geo, fmat()), ref = new T.Mesh(geo, fmat()), ghosts = [];
    mesh.renderOrder = 10; ref.renderOrder = 2; ref.material.uniforms.mir.value = -1; mesh.frustumCulled = ref.frustumCulled = false; scene.add(ref, mesh);
    for (let k = 0; k < 6; k++) { const g = new T.Mesh(geo, fmat()); g.material.blending = T.AdditiveBlending; g.material.uniforms.ghost.value = 1; g.renderOrder = 8; g.frustumCulled = false; g.visible = false; g.life = 0; scene.add(g); ghosts.push(g); }
    const sh = new T.Mesh(new T.PlaneGeometry(2.6, .9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: softTex(), color: 0x000000, transparent: true, opacity: .75, depthWrite: false }));
    sh.position.y = .01; sh.renderOrder = 3; scene.add(sh);
    const F = { i, id, side: i ? 1 : -1, mesh, ref, ghosts, sh, pose: 'repos', x: 0, y: 0, vx: 0, sq: 1, vsq: 0, bend: 0, vb: 0, bendT: 0, tilt: 0, tiltT: 0, fl: 0, aura: 0, dash: 0, dashT: 0, gt: 0, talk: 0, stun: 0 };
    for (const o of [mesh, ref, ...ghosts]) o.material.uniforms.flip.value = i ? -1 : 1;
    fighters[i] = F; setPose(i, 'repos'); return F;
  }
  function uniP(mat, id, pose) { const p = POSES[id][pose], u = mat.uniforms; u.m.value = texs[id + pose]; u.P.value.set(p.w, p.h, p.ax, p.ay); }
  function setPose(i, pose) { const F = fighters[i]; F.pose = pose; uniP(F.mesh.material, F.id, pose); uniP(F.ref.material, F.id, pose); }
  function stepFighter(F, dt, rdt) {
    const u = F.mesh.material.uniforms, idle = F.pose === 'repos';
    // ressorts : écrasement et flexion
    F.vsq += ((1 - F.sq) * 260 - F.vsq * 15) * dt; F.sq = clamp(F.sq + F.vsq * dt, .6, 1.4);
    F.vb += ((F.bendT - F.bend) * 150 - F.vb * 11) * dt; F.bend += F.vb * dt;
    F.tilt = lerp(F.tilt, F.tiltT, 1 - Math.exp(-dt * 12)); F.dash = lerp(F.dash, F.dashT, 1 - Math.exp(-dt * 11));
    F.fl = Math.max(0, F.fl - rdt * 6); F.aura = Math.max(0, F.aura - rdt * 1.4); F.stun = Math.max(0, F.stun - rdt);
    const wob = idle && !reduced ? Math.sin(time * 2.1 + F.i * 1.3) : 0, step = idle && !reduced ? Math.sin(time * 1.3 + F.i * 2) : 0;
    F.x = F.side * sep - F.side * F.dash + step * .05;
    u.br.value = wob; u.bend.value = F.bend + step * .05 + (F.stun ? Math.sin(time * 9) * .16 : 0) + (F.talk > 0 ? Math.sin(time * 14) * .02 : 0); F.talk -= rdt;
    u.sq.value = F.sq * (F.talk > 0 ? 1 + Math.sin(time * 17) * .006 : 1); u.tilt.value = F.tilt; u.fl.value = F.fl;
    u.aura.value.set(SIG[F.id]).multiplyScalar(F.aura);
    F.mesh.position.set(F.x, F.y, 0); F.ref.position.set(F.x, -F.y, 0);
    const v = F.ref.material.uniforms; for (const k of ['br', 'bend', 'sq', 'tilt', 'fl']) v[k].value = u[k].value; v.aura.value.copy(u.aura.value);
    F.sh.position.x = F.x; F.sh.scale.x = F.pose === 'ko' ? 1.7 : F.pose === 'attaque' ? 1.35 : 1;
    // traînée
    if (F.gt > 0) { F.gt -= rdt; F.ga = (F.ga || 0) - rdt; if (F.ga <= 0) { F.ga = .035; const g = F.ghosts.find(g => !g.visible); if (g) { uniP(g.material, F.id, F.pose); for (const k of ['bend', 'sq', 'tilt']) g.material.uniforms[k].value = u[k].value; g.position.set(F.x, F.y, -.05); g.material.uniforms.aura.value.set(SIG[F.id]); g.life = 1; g.visible = true; } } }
    for (const g of F.ghosts) if (g.visible) { g.life -= rdt * 3.4; g.material.uniforms.al.value = Math.max(0, g.life) * .45; if (g.life <= 0) g.visible = false; }
  }

  // ------------------------------------------------------------ textures d'effets
  let _soft; const softTex = () => _soft || (_soft = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const glyphs = {};
  function glyph(s) { return glyphs[s] || (glyphs[s] = canvasTex(192, 192, g => { g.fillStyle = '#fff'; g.font = `700 ${s.length > 2 ? 96 : 140}px "Atkinson Hyperlegible",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 96, 104); })); }
  let _burst; const burstTex = () => _burst || (_burst = canvasTex(256, 256, g => {
    const star = (R, r, c, off) => { g.beginPath(); for (let k = 0; k < 28; k++) { const a = k / 28 * 6.283 + off, q = (k % 2 ? r : R * (.78 + .22 * Math.abs(Math.sin(k * 2.7)))); g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); };
    star(126, 74, '#0e0b1f', 0); star(114, 66, '#f2c14e', 0); star(84, 46, '#fff6dc', .1);
  }));
  const sprite = (map, color, order, add = true) => { const m = new T.Mesh(plane.get('q') || plane.set('q', new T.PlaneGeometry(1, 1)).get('q'), new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, depthTest: false, blending: add ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide })); m.renderOrder = order; m.visible = false; scene.add(m); return m; };

  // ------------------------------------------------------------ les bits au-dessus de la tête : ils s'allument, puis partent en projectiles
  const bits = [[], []], shots = [];
  function buildBits() {
    for (const i of [0, 1]) for (let k = 0; k < 8; k++) { const d = sprite(glyph('0'), 0xffffff, 12), g = sprite(softTex(), PLAYER[i], 11); bits[i].push({ d, g, on: false, vis: 0, visT: 0, pop: 0, k }); }
    for (let k = 0; k < 10; k++) shots.push({ on: false, core: sprite(softTex(), 0xffffff, 15), halo: sprite(softTex(), GOLD, 14), lab: sprite(glyph('1'), 0x0e0b1f, 16, false), from: V3(0, 0, 0), to: V3(0, 0, 0), u: 0, w: 1 });
  }
  let nb = [4, 4], bitsShow = [false, false];
  function setBits(i, v, n) { nb[i] = n; for (let k = 0; k < 8; k++) { const b = bits[i][k], on = k < n && !!(v & (1 << (n - 1 - k))); if (on !== b.on) { b.pop = 1; b.on = on; } b.d.material.map = glyph(on ? '1' : '0'); b.visT = bitsShow[i] && k < n ? 1 : 0; } }
  function showBits(i, on) { bitsShow[i] = on; for (const b of bits[i]) b.visT = on && b.k < nb[i] ? 1 : 0; if (!on) for (const b of bits[i]) b.vis = 0; }
  function bitPos(i, k) { const n = nb[i], step = (n === 8 ? .47 : .72) * (sep < 2 ? .52 : 1), F = fighters[i], a = k - (n - 1) / 2; return V3(F.side * sep + a * step, 3.98 + Math.sin(time * 1.6 + k * .6) * (reduced ? 0 : .05), .1); }
  function stepBits(rdt) {
    for (const i of [0, 1]) for (const b of bits[i]) {
      b.vis = lerp(b.vis, b.visT, 1 - Math.exp(-rdt * 10)); b.pop = Math.max(0, b.pop - rdt * 4); const vis = b.vis > .02; b.d.visible = vis; b.g.visible = vis && b.on; if (!vis) continue;
      const p = bitPos(i, b.k), s = (nb[i] === 8 ? .62 : .9) * (sep < 2 ? .62 : 1) * (1 + b.pop * .6) * b.vis; b.d.position.copy(p); b.d.scale.setScalar(s); b.d.material.opacity = b.vis;
      if (b.on) b.d.material.color.setRGB(1.6, 1.25, .6); else b.d.material.color.setRGB(.16, .2, .42);
      b.g.position.copy(p); b.g.position.z = 0; b.g.scale.setScalar(s * 1.9); b.g.material.opacity = .4 * b.vis;
      for (const m of [b.d, b.g]) m.quaternion.copy(cam.quaternion);
    }
  }
  const tmpC = new T.Color();
  function light(p, color, power, life) { let l = L[0]; for (const q of L) if (q.life / q.max < l.life / l.max) l = q; l.p.copy(p); l.base.set(color).multiplyScalar(power); l.life = l.max = life; return l; }
  // un projectile par bit allumé : plus le poids est grand, plus la boule est grosse
  function launch(i, weights, n) {
    const F = fighters[i], D = fighters[1 - i];
    weights.forEach((w, j) => { const s = shots[j]; s.on = true; s.w = w; s.u = 0; s.i = i; s.color = PLAYER[i]; s.size = .5 + .13 * Math.log2(w) * (n === 8 ? .75 : 1.25);
      if (sep < 2) s.size *= .72; const k = n - 1 - Math.log2(w); s.from.copy(bitPos(i, k)); s.lane = weights.length > 1 ? j / (weights.length - 1) - .5 : 0; s.to.set(D.x + F.side * .25, 1.9 - s.lane * 1.7, .2); s.hand = V3(F.x - F.side * .9, 2, .2); s.lab.material.map = glyph(String(w)); s.delay = j * .07; s.t = 0; });
  }
  function shotPos(s, u, out) { // main -> cible, en éventail
    const a = u < .2 ? u / .2 : 1; if (u < .2) { out.lerpVectors(s.from, s.hand, a * a); return out; }
    const v = (u - .2) / .8; out.lerpVectors(s.hand, s.to, v); out.y += Math.sin(v * 3.14) * (.25 - s.lane * 1.5); out.z += Math.sin(v * 3.14) * s.lane * 1.2; return out;
  }
  function stepShots(rdt) {
    for (const s of shots) {
      for (const m of [s.core, s.halo, s.lab]) m.visible = s.on; if (!s.on) continue;
      s.t += rdt; const p = shotPos(s, s.u, s.core.position), q = 1 + Math.sin(time * 22 + s.w) * .06;
      s.core.scale.setScalar(s.size * 1.5 * q); s.halo.position.copy(p); s.halo.scale.setScalar(s.size * 2.9 * q); s.halo.material.color.set(s.color); s.halo.material.opacity = .5; s.lab.position.copy(p); s.lab.scale.setScalar(s.size * .95);
      for (const m of [s.core, s.halo, s.lab]) m.quaternion.copy(cam.quaternion);
      s.em = (s.em || 0) + rdt; if (s.em > .02) { s.em = 0; spark(p, s.color, 1, .5, .5, .13); }
    }
    const act = shots.filter(s => s.on); if (act.length) { const b = act.reduce((a, s) => s.size > a.size ? s : a); const l = L[3]; l.p.copy(b.core.position); l.base.set(b.color).multiplyScalar(2.2 + b.size); l.life = l.max = .12; }
  }

  // ------------------------------------------------------------ particules : étincelles, 0 et 1, cartes
  const NP = 1400, PP = { x: new Float32Array(NP * 3), v: new Float32Array(NP * 3), c: new Float32Array(NP * 3), a: new Float32Array(NP * 4), life: new Float32Array(NP), max: new Float32Array(NP), s0: new Float32Array(NP), g: new Float32Array(NP) }; let pi = 0, pts;
  function buildParticles() {
    const atlas = canvasTex(256, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.font = '700 56px "Atkinson Hyperlegible",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0', 96, 35); g.fillText('1', 160, 35);
      g.fillStyle = '#f4e6c0'; g.fillRect(200, 6, 48, 52); g.globalCompositeOperation = 'destination-out'; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x * 7 + y * 5) % 3) g.fillRect(205 + x * 8.5, 11 + y * 9, 4, 6); }, false);
    const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', PP.x, 3], ['c', PP.c, 3], ['a', PP.a, 4]]) { const b = new T.BufferAttribute(a, k); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); }
    pts = new T.Points(g, new T.ShaderMaterial({ uniforms: { m: { value: atlas }, px: pxr }, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute vec3 c; attribute vec4 a; uniform float px; varying vec3 vc; varying vec3 va; void main(){ vc=c; va=vec3(a.y,a.z,a.w); vec4 q=modelViewMatrix*vec4(position,1.); gl_PointSize=a.x*px*1000./max(.5,-q.z); gl_Position=a.y<=0.?vec4(2.,2.,2.,1.):projectionMatrix*q; }',
      fragmentShader: `uniform sampler2D m; varying vec3 vc; varying vec3 va; void main(){ vec2 p=gl_PointCoord-.5; float s=sin(va.z),c=cos(va.z); p=mat2(c,-s,s,c)*p+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.) discard; vec4 t=texture2D(m,vec2((p.x+va.y)/4.,1.-p.y)); gl_FragColor=vec4(vc*t.rgb*t.a*va.x,1.); ${END} }` }));
    pts.frustumCulled = false; pts.renderOrder = 18; scene.add(pts);
  }
  function emit(x, y, z, vx, vy, vz, col, size, life, kind, grav) { const i = pi = (pi + 1) % NP; PP.x.set([x, y, z], i * 3); PP.v.set([vx, vy, vz], i * 3); tmpC.set(col); PP.c.set([tmpC.r * .9, tmpC.g * .9, tmpC.b * .9], i * 3); PP.a[i * 4 + 2] = kind; PP.a[i * 4 + 3] = rnd(0, 6); PP.life[i] = PP.max[i] = life; PP.s0[i] = size; PP.g[i] = grav; }
  function spark(p, col, n, sp, life, size, up = 0) { if (reduced) n = Math.ceil(n * .3); for (let k = 0; k < n; k++) { const a = rnd(0, 6.283), e = rnd(-1, 1), q = rnd(.2, 1) * sp; emit(p.x, p.y, p.z, Math.cos(a) * q, Math.sin(a) * q + up, e * q, col, size * rnd(.5, 1.2), life * rnd(.5, 1.1), 0, -3); } }
  function digits(p, col, n, sp) { if (reduced) n = Math.ceil(n * .25); for (let k = 0; k < n; k++) { const a = rnd(0, 6.283), q = rnd(.3, 1) * sp; emit(p.x, p.y, p.z, Math.cos(a) * q, Math.sin(a) * q + 2, rnd(-1, 2) * sp * .3, col, rnd(.16, .34), rnd(.7, 1.5), 1 + (Math.random() < .5 ? 0 : 1), -9); } }
  function cardRain(x, col = 0x9a7a48) { for (let k = 0; k < (reduced ? 12 : 46); k++) emit(x + rnd(-1.8, 1.8), rnd(5.5, 12), rnd(-1, 1.4), rnd(-.4, .4), rnd(-9, -7), 0, col, rnd(.4, .65), rnd(1.2, 1.7), 3, -6); }
  function stepParticles(dt) {
    for (let i = 0; i < NP; i++) { if (PP.life[i] <= 0) { PP.a[i * 4 + 1] = 0; continue; } PP.life[i] -= dt; const j = i * 3, dr = Math.exp(-dt * 1.6); PP.v[j] *= dr; PP.v[j + 2] *= dr; PP.v[j + 1] += PP.g[i] * dt; for (let k = 0; k < 3; k++) PP.x[j + k] += PP.v[j + k] * dt;
      if (PP.x[j + 1] < .06) { PP.x[j + 1] = .06; PP.v[j + 1] *= -.45; PP.v[j] *= .7; } const f = clamp(PP.life[i] / PP.max[i]); PP.a[i * 4] = PP.s0[i] * (PP.a[i * 4 + 2] ? 1 : .4 + .6 * f); PP.a[i * 4 + 1] = Math.min(1, f * 2.5); if (PP.a[i * 4 + 2]) PP.a[i * 4 + 3] += dt * 5; }
    for (const k of ['position', 'c', 'a']) pts.geometry.attributes[k].needsUpdate = true;
  }
  // anneaux de choc, éclats de BD, bouclier, ruban
  const rings = [], bursts = []; let shield, tape;
  function buildFx() {
    for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.RingGeometry(.86, 1, 64), new T.MeshBasicMaterial({ color: GOLD, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.renderOrder = 13; m.visible = false; scene.add(m); rings.push({ m, t: 1 }); }
    for (let k = 0; k < 5; k++) bursts.push({ m: sprite(burstTex(), 0xffffff, 17, false), t: 1 });
    shield = new T.Mesh(new T.CircleGeometry(2.15, 48), new T.ShaderMaterial({ uniforms: { uT: LU.uT, k: { value: 0 }, hit: { value: 0 }, c: { value: new T.Color(GOLD) } }, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float uT; uniform float k; uniform float hit; uniform vec3 c; varying vec2 u;
        float hex(vec2 p){ p.x*=1.1547; p.y+=mod(floor(p.x),2.)*.5; p=abs(fract(p)-.5); return abs(max(p.x*1.5+p.y,p.y*2.)-1.); }
        void main(){ float r=length(u); float e=smoothstep(.12,.0,hex(u*7.)); float a=(e*.34*r*r+smoothstep(.07,0.,abs(r-.93))*.9+hit*.12*r)*smoothstep(1.,.97,r); a*=smoothstep(k*1.3,k*1.3-.25,r)*step(.01,k); gl_FragColor=vec4(c*a,1.); ${END} }` }));
    shield.renderOrder = 13; shield.visible = false; scene.add(shield); shield.kT = 0;
    const tt = canvasTex(1024, 64, g => { g.fillStyle = '#f4e6c0'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#5a4322'; g.fillRect(0, 0, 1024, 3); g.fillRect(0, 61, 1024, 3); g.font = '700 46px "Atkinson Hyperlegible",sans-serif'; g.textAlign = 'center'; for (let k = 0; k < 16; k++) { g.fillRect(k * 64, 0, 3, 64); g.fillText('0110100111010010'[k], k * 64 + 33, 49); } });
    tt.wrapS = T.RepeatWrapping; tape = new T.Group(); for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.CylinderGeometry(1, 1, .34, 40, 1, true), new T.MeshBasicMaterial({ map: tt, side: T.DoubleSide, transparent: true, depthTest: false })); m.renderOrder = 11; m.position.y = .6 + k * .62; m.rotation.z = (k % 2 ? .16 : -.16); tape.add(m); } tape.visible = false; tape.t = 0; scene.add(tape);
  }
  function ring(p, col, size, flat) { const r = rings.reduce((a, b) => b.t > a.t ? b : a); r.t = 0; r.size = size; r.m.position.copy(p); r.m.material.color.set(col); r.flat = flat; }
  function burst(p, size) { const b = bursts.reduce((a, c) => c.t > a.t ? c : a); b.t = 0; b.size = size; b.m.position.copy(p); b.rot = rnd(0, 6); }
  function setShield(i, on, col = GOLD) { if (on) { const F = fighters[i]; shield.position.set(F.x - F.side * .55, 1.8, .15); shield.rotation.y = F.side * .55; shield.material.uniforms.c.value.set(col); } shield.kT = on ? 1 : 0; }
  function bind(i, sec) { tape.t = sec; tape.i = i; }
  function stepFx(rdt) {
    for (const r of rings) { r.t += rdt * 2.4; r.m.visible = r.t < 1; if (r.t < 1) { const e = 1 - Math.pow(1 - r.t, 3); r.m.scale.setScalar(.2 + e * r.size); r.m.material.opacity = (1 - r.t) * .55; if (r.flat) r.m.rotation.set(-Math.PI / 2, 0, 0); else r.m.quaternion.copy(cam.quaternion); } }
    for (const b of bursts) { b.t += rdt * 5.5; b.m.visible = b.t < 1; if (b.t < 1) { b.m.quaternion.copy(cam.quaternion); b.m.rotateZ(b.rot); b.m.scale.setScalar(b.size * (.5 + .7 * Math.pow(b.t, .4))); b.m.material.opacity = 1 - Math.pow(b.t, 3); } }
    const u = shield.material.uniforms; u.k.value = lerp(u.k.value, shield.kT, 1 - Math.exp(-rdt * (shield.kT ? 16 : 8))); u.hit.value = Math.max(0, u.hit.value - rdt * 4); shield.visible = u.k.value > .02;
    tape.t -= rdt; tape.visible = tape.t > 0; if (tape.visible) { const F = fighters[tape.i]; tape.position.set(F.x, 0, 0); tape.children.forEach((m, k) => { m.rotation.y = time * (k % 2 ? 2.4 : -2); const s = 1 + .5 * 0; m.scale.set(s, 1, s); m.material.opacity = clamp(tape.t * 3); }); }
    for (const l of L) { l.life = Math.max(0, l.life - rdt); l.c.copy(l.base).multiplyScalar(l.life / l.max); }
  }

  // ------------------------------------------------------------ caméra
  const C = { pos: V3(0, 2.2, 12), look: V3(0, 1.55, 0), fov: 35, tp: V3(0, 2.2, 12), tl: V3(0, 1.55, 0), tf: 35, sp: 3, roll: 0, tr: 0, trauma: 0, base: 12 };
  function layout() { const a = W / H, t = Math.tan(35 * Math.PI / 360); sep = a > 1.15 ? 3.3 : a > .8 ? 2.5 : 1.32; const hw = sep + (a > 1.15 ? 1.75 : a > .8 ? 1.5 : 1.0); C.base = Math.max(7.6 / 2 / t, hw / (t * a)); C.ly = H < 520 ? 1.75 : 1.5; }
  function shot(name, i = 0, sp = 4) {
    const F = fighters[i], s = F ? F.side : 1, k = W / H < .8 ? 1.25 : 1; C.sp = sp; C.tr = 0; C.tf = 35;
    if (reduced && name !== 'menu') name = 'base';
    if (name === 'base') { C.tp.set(0, 2.25, C.base); C.tl.set(0, C.ly, 0); }
    if (name === 'menu') { const wd = W / H > 1.15, o = wd ? -1.6 : 0; C.tp.set(o * .6, 1.35, C.base * (wd ? .92 : 1)); C.tl.set(o, wd ? 1.35 : -.4, 0); }
    if (name === 'attack') { C.tp.set(s * (sep - 1.6), 1.7, 7.2 * k); C.tl.set(s * (sep - .9), 1.75, 0); C.tr = s * .05; }
    if (name === 'follow') { C.tp.set(-s * .6, 2.0, C.base * .86); C.tl.set(-s * .7, 1.55, 0); C.tr = -s * .025; }
    if (name === 'impact') { C.tp.set(-s * (sep - 1.2), 1.75, 7.8 * k); C.tl.set(-s * (sep - .5), 1.5, 0); C.tr = -s * .07; }
    if (name === 'close') { C.tp.set(s * (sep - .5), 2.35, 4.6 * k); C.tl.set(s * (sep - .12), 2.45, 0); C.tr = s * .06; C.tf = 32; }
    if (name === 'ko') { C.tp.set(s * (sep - .4), 1.0, 6.2 * k); C.tl.set(s * (sep - .1), 1.1, 0); C.tr = s * .09; }
    if (name === 'phone') { C.tp.set(0, 2.1, 7.2 * k); C.tl.set(0, 2.05, 2); }
    if (name === 'win') { C.tp.set(s * (sep - 1.5), 1.35, 6.6 * k); C.tl.set(s * sep - (W / H > 1.15 ? 1.5 : 0), W / H > 1.15 ? 1.8 : .9, 0); C.tr = 0; }
  }
  // le téléphone géant de Binargram : il monte entre les combattants et s'allume
  let phone; function showPhone(on) {
    if (!phone) { const t = canvasTex(512, 1024, g => { const rr = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); }; rr(6, 6, 500, 1012, 74, '#5b66a0'); rr(14, 14, 484, 996, 68, '#0b0f24'); const l = g.createLinearGradient(0, 100, 512, 900); l.addColorStop(0, '#35e0ff'); l.addColorStop(.45, '#8b5cf6'); l.addColorStop(.75, '#ff4f9a'); l.addColorStop(1, '#ffd166'); rr(36, 36, 440, 952, 50, l); g.lineWidth = 22; g.strokeStyle = '#fff'; g.beginPath(); g.arc(256, 480, 128, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '700 150px "Atkinson Hyperlegible",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('01', 256, 490); g.font = '700 62px "Atkinson Hyperlegible",sans-serif'; g.fillText('Binargram', 256, 720); });
      phone = sprite(t, 0xffffff, 20, false); phone.g = sprite(softTex(), 0x8b5cf6, 19); phone.scale.set(1.9, 3.8, 1); phone.k = 0; }
    phone.t = on ? 1 : 0; if (on) { phone.k = 0; light(V3(0, 2.5, 2), 0xb070ff, 4, 1.6); } }
  function stepPhone(dt) { if (!phone) return; phone.k = lerp(phone.k, phone.t, 1 - Math.exp(-dt * 5)); const k = phone.k; phone.visible = phone.g.visible = k > .02; phone.position.set(0, -2.6 + 4.6 * k, 2); phone.rotation.set(0, (1 - k) * 5 + Math.sin(time) * .08, 0); phone.g.position.set(0, phone.position.y, 1.9); phone.g.scale.set(6 * k, 8 * k, 1); phone.g.material.opacity = .45 * k; }
  function shake(v) { if (!reduced) C.trauma = Math.min(1, C.trauma + v); }
  function stepCam(rdt) {
    const e = 1 - Math.exp(-rdt * C.sp); C.pos.lerp(C.tp, e); C.look.lerp(C.tl, e); C.fov = lerp(C.fov, C.tf, e); C.roll = lerp(C.roll, C.tr, e); C.trauma = Math.max(0, C.trauma - rdt * 1.9);
    const s = C.trauma * C.trauma * .32, q = reduced ? 0 : 1; cam.position.set(C.pos.x + Math.sin(time * .35) * .18 * q + (Math.random() - .5) * s, C.pos.y + Math.sin(time * .5) * .06 * q + (Math.random() - .5) * s, C.pos.z);
    cam.fov = C.fov; cam.lookAt(C.look); cam.rotateZ(C.roll + (Math.random() - .5) * s * .12); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  // ------------------------------------------------------------ vie de la scène
  // les dessins d'un pionnier ne sont chargés que s'il est choisi
  const ld = new T.TextureLoader(), loads = {};
  function loadChar(id, tick) { return loads[id] || (loads[id] = Promise.all(Object.keys(POSES[id]).map(p => ld.loadAsync('assets/' + POSES[id][p].f).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; texs[id + p] = t; tick && tick(); }))).catch(e => { delete loads[id]; throw e; })); }
  async function setChar(i, id) { want[i] = id; await loadChar(id); if (want[i] !== id) return; const F = fighters[i]; if (F.id === id) return; F.id = id; F.ghosts.forEach(g => { g.visible = false; }); setPose(i, 'repos'); F.vsq = 2.5; F.aura = .8; }
  const want = [];
  // éclair en zigzag entre deux points
  function bolt(a, b, col) { for (let q = 0; q < 3; q++) { let ox = 0, oy = 0; for (let k = 0; k <= 46; k++) { const t = k / 46, e = Math.sin(t * 3.14); if (k % 5 === 0) { ox = rnd(-.45, .45) * e; oy = rnd(-.6, .6) * e; } emit(a.x + (b.x - a.x) * t + ox, a.y + (b.y - a.y) * t + oy, .3, rnd(-.4, .4), rnd(-.4, .4), 0, col, .3, rnd(.25, .5), 0, 0); } } }
  function rise(x, col, kind = 0) { for (let k = 0; k < (reduced ? 12 : 60); k++) { const a = rnd(0, 6.3); emit(x + Math.cos(a) * 1.1, rnd(0, 1), Math.sin(a) * .6, 0, rnd(2, 5), 0, col, kind ? .3 : .16, rnd(.7, 1.4), kind ? kind + k % 2 : 0, 0); } }
  async function init(canvas, opts) {
    reduced = !!opts.reduced; ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); ren.toneMapping = T.NeutralToneMapping;
    scene = new T.Scene(); scene.background = new T.Color(.012, .022, .075); cam = new T.PerspectiveCamera(35, 1, .1, 120);
    await Promise.all(opts.ids.map(id => loadChar(id, () => opts.progress && opts.progress(Object.keys(texs).length / 8))));
    buildWorld(); buildFighter(0, opts.ids[0]); buildFighter(1, opts.ids[1]); buildBits(); buildParticles(); buildFx();
    resize(); shot('menu', 0, 3); C.pos.copy(C.tp); C.look.copy(C.tl); setQuality(opts.high !== false);
  }
  function setQuality(h) { high = h; if (composer) { composer.dispose(); bloom.dispose(); composer = null; } if (h) { composer = new T.EffectComposer(ren); composer.addPass(new T.RenderPass(scene, cam)); bloom = new T.UnrealBloomPass(new T.Vector2(W, H), .3, .45, .88); composer.addPass(bloom); composer.addPass(new T.OutputPass()); } resize(); }
  function resize() { W = innerWidth; H = innerHeight; const pr = Math.min(devicePixelRatio || 1, high ? 1.75 : 1) * res; ren.setPixelRatio(pr); ren.setSize(W, H, false); if (composer) { composer.setPixelRatio(pr); composer.setSize(W, H); } cam.aspect = W / H; pxr.value = pr * H / 900; layout(); }
  function lowerRes() { if (res > .5) { res = Math.max(.5, res - .2); resize(); } }
  function step(rdt) { const dt = rdt * world; time += dt; LU.uT.value = time; for (const F of fighters) stepFighter(F, dt, rdt); stepShots(rdt); stepParticles(dt); stepFx(rdt); stepPhone(rdt); stepCam(rdt); stepBits(rdt); }
  function render() { if (composer) composer.render(); else ren.render(scene, cam); }
  function project(x, y, z = 0) { const v = V3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; }
  return { init, showPhone, setChar, bolt, rise, step, render, resize, setQuality, lowerRes, isHigh: () => high, setReduced: v => { reduced = v; }, setPose, fighters, shot, shake, setBits, showBits, launch, shots, spark, digits, cardRain, ring, burst, light, setShield, hitShield: () => { shield.material.uniforms.hit.value = 1; }, bind, project, V3, PLAYER, SIG, GOLD, setWorld: v => { world = v; }, setHeat: v => { heat.value = v; }, get sep() { return sep; }, C, info: () => ren.info };
})();
