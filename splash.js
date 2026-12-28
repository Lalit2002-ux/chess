/* Cinematic splash for the chess game.
   Everything on screen is a pure function of film time, and film time follows the
   soundtrack (75 bpm: one beat = 0.8 s), so picture and sound cannot drift apart. */
(() => {
  const LENGTH = 19.2;
  const STRIKE = 11.2, KING_HIT = 14.4, TITLE = 15.2;
  const CAPTIONS = [[3.6, 5.5, 'Two armies'], [8.95, 10.35, 'One move'], [13.0, 14.95, 'Checkmate']];

  const CSS = `
@font-face{font-family:SplashCinzel;font-weight:600;src:url(data:font/woff2;base64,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) format("woff2")}
#splash .splash-controls{display:none}
#splash.cine{background:#000}
#splash.cine .splash-tableau{display:none}
#splash.cine .splash-art{background:#000}
#splash.cine .splash-shade{background:linear-gradient(0deg,#000b,transparent 38%);opacity:.75}
#splash.cine .splash-letterbox{border-block-width:clamp(14px,7vh,84px);border-color:#000;transition:border-width 1.4s cubic-bezier(.2,.7,.2,1)}
#splash.cine.cine-title .splash-letterbox{border-block-width:0}
#splash.cine .splash-caption{bottom:clamp(88px,15vh,150px);font:600 clamp(17px,3.1vw,40px)/1.2 SplashCinzel,Georgia,serif;letter-spacing:.34em;padding-left:.34em;text-transform:uppercase;color:#f3e6cb;text-shadow:0 0 28px #000,0 2px 10px #000;opacity:0;transition:opacity .35s;animation:none}
#splash.cine .splash-caption.on{opacity:1;animation:cine-track 2.4s cubic-bezier(.15,.6,.3,1) both}
@keyframes cine-track{from{letter-spacing:.24em}to{letter-spacing:.37em}}
#splash.cine .splash-caption i{font-style:normal;white-space:pre;display:inline-block;animation:cine-letter .6s calc(var(--i)*38ms) cubic-bezier(.2,.7,.2,1) both}
@keyframes cine-letter{from{opacity:0;filter:blur(9px);translate:0 .28em}}
#splash.cine .splash-heading{bottom:auto;top:50%;translate:0 -50%;opacity:0}
#splash.cine.cine-title .splash-heading{opacity:1}
#splash.cine #splash-title{font:600 clamp(54px,15vw,220px)/1.05 SplashCinzel,Georgia,serif;letter-spacing:0;padding:0;text-transform:uppercase;text-shadow:none;animation:none;display:flex;justify-content:center;gap:.15em;perspective:900px;filter:drop-shadow(0 3px 3px #000c) drop-shadow(0 0 26px #000a)}
#splash.cine #splash-title i{font-style:normal;color:transparent;background:linear-gradient(105deg,transparent 40%,#fffef8 50%,transparent 60%) 140% 0/300% 100% no-repeat,linear-gradient(180deg,#fff6da 12%,#edcb86 40%,#94622a 55%,#f3d798 70%,#b98a45 92%);-webkit-background-clip:text;background-clip:text}
#splash.cine.cine-title #splash-title i{animation:cine-rise 1.1s calc(var(--i)*85ms) cubic-bezier(.13,.8,.2,1) both,cine-sheen 1.1s calc(.95s + var(--i)*130ms) ease-in-out both}
@keyframes cine-rise{from{opacity:0;transform:translateY(.38em) rotateX(-75deg) scale(1.25);filter:blur(14px) brightness(1.5)}55%{filter:blur(0) brightness(1.15)}to{opacity:1;transform:none;filter:none}}
@keyframes cine-sheen{from{background-position:140% 0,0 0}to{background-position:-40% 0,0 0}}
#splash.cine.cine-title .splash-heading{animation:cine-drift 4s linear both}
@keyframes cine-drift{from{scale:.965}to{scale:1.035}}
#splash.cine .splash-heading::after{content:"";display:block;height:2px;width:min(62vw,820px);margin:clamp(10px,2.2vh,24px) auto 0;background:linear-gradient(90deg,transparent,#f3d798 30%,#fff8e2 50%,#f3d798 70%,transparent);scale:0 1}
#splash.cine.cine-title .splash-heading::after{animation:cine-line 1.5s .5s cubic-bezier(.15,.75,.2,1) both}
@keyframes cine-line{from{scale:0 1;opacity:0}to{scale:1 1;opacity:.85}}
.cine-fade{position:absolute;inset:0;z-index:3;background:#f1eee5;opacity:0;pointer-events:none}
`;

  // One element per letter, read by screen readers as a single word.
  function letters(el, text) {
    el.replaceChildren(...[...text].map((c, n) => {
      const i = document.createElement('i');
      i.textContent = c;
      i.setAttribute('aria-hidden', 'true');
      i.style.setProperty('--i', n);
      return i;
    }));
  }

  window.startChessSplash = (splash, onEnd) => {
    const $ = s => splash.querySelector(s);
    const music = $('audio'), soundButton = $('#splash-music'), caption = $('.splash-caption');
    const events = new AbortController(), { signal } = events;
    let finished = false, film, frame, timer;
    const plainTitle = () => { const h = $('#splash-title'); if (h.hasAttribute('aria-label')) { h.textContent = h.getAttribute('aria-label'); h.removeAttribute('aria-label'); } };

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.append(style);

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      music.pause();
      events.abort();
      film?.dispose();
      onEnd();
      plainTitle();
      style.remove();
    }
    $('#skip-splash').onclick = finish;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, { signal });
    soundButton.hidden = true;

    // The game's still artwork stands in when the film cannot or should not run.
    function still() {
      cancelAnimationFrame(frame);
      film?.dispose();
      film = null;
      music.pause();
      plainTitle();
      splash.classList.remove('cine', 'cine-title');
      splash.querySelectorAll('.cine-fade').forEach(e => e.remove());
      caption.textContent = '';
      soundButton.hidden = true;
      clearTimeout(timer);
      timer = setTimeout(finish, 4000);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return still();

    splash.classList.add('cine');
    const heading = $('#splash-title'), title = heading.textContent;
    heading.setAttribute('aria-label', title);
    letters(heading, title);
    const fade = document.createElement('div');
    fade.className = 'cine-fade';
    splash.append(fade);

    // Hold the whole score in memory, so it can be joined at any point.
    let scoreUrl;
    const source = music.dataset.source || (music.dataset.source = music.src);
    const score = fetch(source).then(r => r.ok ? r.blob() : Promise.reject()).then(b => {
      if (finished) return;
      scoreUrl = URL.createObjectURL(b);
      music.src = scoreUrl;
      signal.addEventListener('abort', () => URL.revokeObjectURL(scoreUrl));
    }).catch(() => {});

    const script = document.createElement('script');
    script.src = './three-r128.min.js';
    timer = setTimeout(still, 12000);
    script.onerror = () => { if (!finished) still(); };
    script.onload = async () => {
      if (finished) return;
      try {
        film = await makeFilm(window.THREE, $('.splash-art'), () => finished, still);
        if (finished) return film?.dispose();
        await Promise.race([score, new Promise(r => setTimeout(r, 2500))]);
        if (finished) return;
        clearTimeout(timer);
        roll();
      } catch (error) {
        console.warn('Splash film unavailable:', error);
        if (!finished) still();
      }
    };
    document.head.append(script);
    signal.addEventListener('abort', () => script.remove());

    // The film starts by itself. Where the browser blocks sound until the visitor
    // touches the page, it plays silently and the score joins in on the first tap or key.
    function roll() {
      let base = 0, shown = null, last = performance.now(), idle = 0, playing = false, heard = false, trying = false, fixed = 0;
      const now_ = () => (performance.now() - base) / 1000;
      const start = () => { if (playing || finished) return; playing = true; base = performance.now(); frame = requestAnimationFrame(tick); };
      const join = () => {
        if (heard || trying || finished || !playing) return;
        trying = true;
        music.currentTime = now_();
        music.play().then(() => { if (!finished) { music.currentTime = now_(); heard = true; } }, () => {}).finally(() => { trying = false; });
      };
      for (const type of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(type, join, { signal });
      document.addEventListener('visibilitychange', () => {
        if (!playing) return;
        if (document.hidden) { idle = performance.now(); music.pause(); }
        else { base += performance.now() - idle; if (heard) music.play().catch(() => {}); }
      }, { signal });

      const tick = now => {
        if (finished || !film) return;
        frame = requestAnimationFrame(tick);
        const gap = now - last;
        last = now;
        film.pace(gap);
        let t = (now - base) / 1000;
        if (heard && !music.paused && !music.ended && !music.seeking && music.currentTime > 0) {
          const off = music.currentTime - t;
          // Small drift: ease the picture to the sound. Large gap: move the sound, never the picture.
          if (Math.abs(off) < .25) base -= off * 60;
          else if (now - fixed > 1000) { fixed = now; music.currentTime = t; }
          t = (now - base) / 1000;
        }
        t = Math.max(0, t);
        if (t >= LENGTH) return finish();
        film.render(t);
        const line = CAPTIONS.find(c => t >= c[0] && t < c[1]);
        if (line !== shown) {
          shown = line;
          caption.classList.remove('on');
          if (line) { void caption.offsetWidth; letters(caption, line[2]); caption.classList.add('on'); }
        }
        splash.classList.toggle('cine-title', t >= TITLE);
        fade.style.opacity = Math.max(0, Math.min(1, (t - 18.45) / .7));
      };
      music.muted = false;
      music.currentTime = 0;
      music.play().then(() => {
        if (finished) return;
        if (playing) music.currentTime = now_();
        heard = true;
        start();
      }, start);
      setTimeout(start, 700);
    }
  };

  /* ================================================================ the film */
  async function makeFilm(THREE, stage, cancelled, onLost) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const mix = (a, b, t) => a + (b - a) * t;
    const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const breathe = () => new Promise(r => setTimeout(r));
    let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL 2 is needed');
    const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
    if (!renderer.extensions.get('EXT_color_buffer_float')) throw new Error('HDR targets are needed');
    renderer.extensions.get('OES_texture_float_linear');
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0x000000, 1);
    stage.append(canvas);
    let disposed = false;
    canvas.addEventListener('webglcontextlost', () => { if (!disposed) onLost(); });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 2, .15, 60);
    const mirror = new THREE.PerspectiveCamera(30, 2, .15, 60);
    mirror.matrixAutoUpdate = false;
    const lin = c => new THREE.Color(c).convertSRGBToLinear();

    /* ---------- reflections of a dark studio with softboxes ---------- */
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x010101);
    [[0, 9, -2, 7, 5, 3.2, 0xffe9cc], [-9, 4, 1, 1.2, 8, 6, 0xffcf98], [9, 4, -4, 1.1, 9, 5, 0xa9c6ff], [1, 3, -10, 9, .7, 3, 0xdfe9ff], [4, 2, 10, 3, 1.6, .8, 0xffe2bd]].forEach(([x, y, z, w, h, k, c]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
    });
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, .02);
    pmrem.dispose();
    scene.environment = environment.texture;

    /* ---------- lights ---------- */
    const key = new THREE.SpotLight(0xffffff, 0, 0, .5, .7, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -.0003;
    key.shadow.normalBias = .012;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 26;
    const rim = new THREE.DirectionalLight(0x9dbcff, 0);
    const fill = new THREE.HemisphereLight(0xaebddd, 0x2a1609, 0);
    scene.add(key, key.target, rim, rim.target, fill);

    /* ---------- solid wood: the grain runs through each piece ---------- */
    const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
    const WOOD = NOISE + `
vec4 wood(vec3 p,vec3 a,vec3 b,float freq,float s){ // grain along y; rgb colour, w roughness offset
  vec3 q=p+vec3(s*3.7,s*1.9,s*2.3);
  float w=n3(q*vec3(2.,.25,2.))*1.0+n3(q*vec3(8.,.5,8.))*.14;
  float ring=length(p.xz+vec2(.75+.4*fract(s*7.1),.4*fract(s*3.3)-.2))*freq+w*3.;
  float r=fract(ring);r=smoothstep(.05,.8,r)*(1.-smoothstep(.86,1.,r));
  float fw=length(fwidth(p))*70.;float fine=1.-smoothstep(.35,1.2,fw);
  float fib=mix(.5,n3(q*vec3(120.,2.5,120.))*.65+n3(q*vec3(46.,1.2,46.))*.35,fine);
  float pore=smoothstep(.70,.95,n3(q*vec3(170.,7.,170.)))*fine;
  vec3 c=mix(a,b,clamp(r*.42+(fib-.5)*.5+(n3(q*vec3(5.,.3,5.))-.5)*.3,0.,1.));
  c*=1.-pore*.2;return vec4(c,(fib-.5)*.10+pore*.12);}`;
    const materials = [];
    function woodMaterial(a, b, freq, rough, s, env) {
      const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: rough, metalness: 0, clearcoat: .75, clearcoatRoughness: .16 });
      m.userData.env = env;
      const u = { wa: { value: lin(a) }, wb: { value: lin(b) }, wf: { value: freq }, ws: { value: s } };
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 wa,wb;uniform float wf,ws;' + WOOD)
          .replace('#include <map_fragment>', 'vec4 wd=wood(vO,wa,wb,wf,ws);diffuseColor.rgb=wd.rgb*mix(.45,1.,smoothstep(0.,.16,vO.y));')
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness+wd.w,.05,1.);');
      };
      m.customProgramCacheKey = () => 'wood';
      materials.push(m);
      return m;
    }
    const boxwood = s => woodMaterial('#dcb17a', '#9c6630', 13, .34, s, .6);
    const ebony = s => woodMaterial('#2a1a12', '#0d0705', 11, .30, s, .8);

    /* ---------- board: one slab, shaded square by square ---------- */
    const feet = Array.from({ length: 33 }, () => V(0, 0, 0));
    const boardUniforms = { feet: { value: feet }, refl: { value: null }, screen: { value: new THREE.Vector2() }, gloss: { value: 1 } };
    const boardMaterial = new THREE.MeshPhysicalMaterial({ roughness: .52, clearcoat: 0 });
    boardMaterial.userData.env = .22;
    materials.push(boardMaterial);
    boardMaterial.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, boardUniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 feet[33];uniform sampler2D refl;uniform vec2 screen;uniform float gloss;float bAO,bGroove,bGrain;' + WOOD)
        .replace('#include <map_fragment>', `
          vec2 c=vO.xz+4.;vec2 id=floor(c);vec2 e=min(fract(c),1.-fract(c));float edge=min(e.x,e.y);
          bool inside=max(abs(vO.x),abs(vO.z))<4.;float s=h3(vec3(id,3.))*17.;
          bool light=mod(id.x+id.y,2.)>.5;
          vec4 wd=inside?wood(vO.yxz+vec3(0.,s,0.),light?vec3(.44,.27,.13):vec3(.095,.040,.018),light?vec3(.25,.13,.055):vec3(.030,.012,.006),5.,s)
                        :wood(abs(vO.x)>abs(vO.z)?vO.xzy:vO.zxy,vec3(.075,.030,.014),vec3(.022,.009,.005),5.,2.);
          float m=max(abs(vO.x),abs(vO.z));
          float brass=1.-smoothstep(.012,.02,abs(m-4.09));
          bGroove=inside?smoothstep(0.,.012,edge):1.;bGrain=wd.w;
          bAO=1.;for(int i=0;i<33;i++){float d=length(vO.xz-feet[i].xy);bAO*=1.-feet[i].z*.8*exp(-max(0.,d-.22)*max(0.,d-.22)*26.);}
          diffuseColor.rgb=mix(wd.rgb*mix(.35,1.,bGroove),vec3(.75,.48,.17),brass)*bAO;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness+wd.w,.05,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=brass;')
        .replace('#include <tonemapping_fragment>', `
          {vec2 uv=gl_FragCoord.xy/screen;uv.y=1.-uv.y;uv+=bGrain*vec2(.02,.05);
          float dist=length(vViewPosition);vec3 rc=vec3(0.);float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.28;
          for(int i=0;i<8;i++){float k=(float(i)+.5)/8.;float an=a+float(i)*2.4;rc+=min(texture2D(refl,uv+vec2(cos(an),sin(an)*1.6)*sqrt(k)*.007).rgb,vec3(4.));}
          float nv=clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.);
          float fr=.05+.65*pow(1.-nv,4.);
          gl_FragColor.rgb+=rc/8.*fr*gloss*bGroove*(inside?1.:.6)*step(.5,normalize(vNormal).y+1.);gl_FragColor.rgb*=mix(1.,bAO,.5);}
          #include <tonemapping_fragment>`);
    };
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.3, .34, 9.3), boardMaterial);
    board.position.y = -.17;
    board.receiveShadow = board.castShadow = true;
    const table = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshLambertMaterial({ color: lin('#120b08') }));
    table.rotation.x = -Math.PI / 2;
    table.position.y = -.34;
    table.receiveShadow = true;
    table.material.userData.env = .1;
    materials.push(table.material);
    scene.add(board, table);
    const underside = [board, table];

    /* ---------- modelling helpers ---------- */
    // Surface nets: turns a distance field into a smooth mesh.
    function sculpt(sdf, lo, hi, h) {
      const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + 1), [nx, ny, nz] = n;
      const f = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[at(i, j, k)] = sdf(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
      const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], idx = [];
      const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const v = []; let inside = 0;
        for (let c = 0; c < 8; c++) { v[c] = f[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) inside++; }
        if (!inside || inside === 8) continue;
        let x = 0, y = 0, z = 0, m = 0;
        for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) {
          const t = v[a] / (v[a] - v[b]);
          x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); m++;
        }
        x = lo[0] + (i + x / m) * h; y = lo[1] + (j + y / m) * h; z = lo[2] + (k + z / m) * h;
        cell[at(i, j, k)] = pos.length / 3;
        pos.push(x, y, z);
        const e = h * .6, gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
        nor.push(gx / l, gy / l, gz / l);
      }
      const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const s = f[at(i, j, k)] < 0;
        if (s !== f[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s);
        if (s !== f[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s);
        if (s !== f[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      return g;
    }
    function merge(list) {
      const flat = list.map(g => g.index ? g.toNonIndexed() : g), out = new THREE.BufferGeometry();
      for (const name of ['position', 'normal']) {
        const a = new Float32Array(flat.reduce((s, g) => s + g.attributes[name].array.length, 0));
        let o = 0;
        for (const g of flat) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
        out.setAttribute(name, new THREE.BufferAttribute(a, 3));
      }
      return out;
    }
    // Turned profile. L = line, C = curve [cx,cy,x,y], B = half-round bead [radius,y0,y1,bulge]
    function profile(cmds) {
      const p = [[0, 0]];
      let cur = [0, 0];
      const end = q => { p.push(q, q); cur = q; };
      for (const [k, ...a] of cmds) {
        if (k === 'L') end(a);
        if (k === 'C') { const s = cur; for (let i = 1; i < 14; i++) { const t = i / 14, u = 1 - t; p.push([u * u * s[0] + 2 * u * t * a[0] + t * t * a[2], u * u * s[1] + 2 * u * t * a[1] + t * t * a[3]]); } end([a[2], a[3]]); }
        if (k === 'B') { const [r, y0, y1, w] = a; end([r, y0]); for (let i = 1; i < 10; i++) { const h = Math.PI * i / 10; p.push([r + Math.sin(h) * w, mix(y0, y1, (1 - Math.cos(h)) / 2)]); } end([r, y1]); }
      }
      return p;
    }
    const lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 80);
    const ball = (r, y) => new THREE.SphereGeometry(r, 32, 20).translate(0, y, 0);
    const foot = (s, h) => [['L', .335 * s, 0], ['B', .335 * s, .012, .085, .028], ['L', .325 * s, .1], ['C', .325 * s, .15, .27 * s, .17], ['B', .262 * s, .178, .215, .018], ['L', .24 * s, .23]];

    const pawnCmds = [...foot(.86), ['C', .115, .30, .1, .52], ['B', .1, .535, .56, .012], ['L', .175, .575], ['B', .175, .575, .612, .012], ['L', .1, .632], ...(() => { const o = []; for (let i = 0; i <= 14; i++) { const a = -1.0 + (Math.PI / 2 + 1.0) * i / 14; o.push(['L', Math.max(0, Math.cos(a) * .158), .765 + Math.sin(a) * .158]); } return o; })()];
    const pawnProfile = profile(pawnCmds).filter((q, i, a) => !(i && q[1] > .64 && q[0] === a[i - 1][0] && q[1] === a[i - 1][1]));
    const G = {};
    G.p = lathe(pawnProfile);

    // rook
    G.r = (() => {
      const body = lathe(profile([...foot(.97), ['C', .17, .32, .165, .66], ['B', .165, .67, .70, .014], ['L', .235, .74], ['L', .245, .80], ['L', .245, .85], ['L', .165, .85], ['L', .155, .80], ['L', 0, .80]]));
      const parts = [body];
      for (let i = 0; i < 6; i++) {
        const s = new THREE.Shape(), a0 = i * Math.PI / 3, a1 = a0 + .74;
        s.absarc(0, 0, .243, a0, a1, false); s.absarc(0, 0, .168, a1, a0, true);
        parts.push(new THREE.ExtrudeGeometry(s, { depth: .075, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, .85, 0));
      }
      return merge(parts);
    })();

    // knight, sculpted facing +x
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
    const limb = (x, y, z, a, b) => { // a,b = [x,y,z,r]
      const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
      const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
      return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - mix(a[3], b[3], h);
    };
    function horse(x, y, z) {
      z = Math.abs(z);
      const zn = z * 1.12;
      let d = limb(x, y, zn, [.0, .24, 0, .235], [-.07, .52, 0, .175]);
      d = smin(d, limb(x, y, zn, [-.07, .52, 0, .175], [-.085, .80, 0, .135]), .06);
      d = smin(d, limb(x, y, zn, [-.085, .80, 0, .135], [.0, .985, 0, .112]), .06);
      d = smin(d, limb(x, y, zn, [.10, .34, 0, .13], [.02, .60, 0, .10]), .1);          // chest
      let hd = limb(x, y, z * 1.18, [.0, .985, 0, .115], [.285, .80, 0, .070]);          // skull to muzzle
      hd = smin(hd, limb(x, y, z * 1.35, [.05, .905, 0, .125], [.10, .875, 0, .115]), .035); // cheek
      hd = smin(hd, limb(x, y, z * 1.1, [.285, .79, 0, .066], [.315, .755, 0, .058]), .04);  // nose
      hd = smin(hd, limb(x, y, z * 1.3, [.16, .79, 0, .06], [.268, .722, 0, .038]), .03);    // jaw
      hd = smin(hd, limb(x, y, z, [.075, 1.012, .058, .03], [.155, .965, .066, .02]), .03);  // brow
      d = smin(d, hd, .05);
      // mane: a crest with carved locks
      const crest = Math.min(limb(x, y, z * .95, [.045, 1.10, 0, .03], [-.115, 1.03, 0, .05]), limb(x, y, z * .95, [-.115, 1.03, 0, .05], [-.225, .80, 0, .055]), limb(x, y, z * .95, [-.225, .80, 0, .055], [-.225, .50, 0, .05]));
      const along = Math.atan2(y - .72, x - .12);
      d = smin(d, crest + .011 * Math.sin(along * 34 + z * 40), .022);
      d = smin(d, limb(x, y, z, [-.015, 1.07, .052, .038], [.018, 1.205, .062, .008]), .02); // ears
      d = Math.max(d, -limb(x, y, z, [.012, 1.10, .083, .016], [.028, 1.17, .078, .006]));
      d = Math.max(d, -limb(x, y, z, [.112, .957, .108, .030], [.135, .945, .104, .022]));   // eye socket
      d = Math.min(d, Math.hypot(x - .121, y - .953, z - .079) - .025);
      d = Math.max(d, -limb(x, y, z, [.345, .782, .046, .013], [.33, .80, .058, .008]));     // nostril
      d = Math.max(d, -limb(x, y, z, [.39, .735, 0, .008], [.235, .768, 0, .007]) - (z > .1 ? 1 : 0)); // mouth
      d = Math.max(d, -limb(x, y, z, [.39, .735, .06, .008], [.235, .768, .075, .007]));
      return Math.max(d, .215 - y);
    }
    G.n = merge([lathe(profile([...foot(.97), ['L', .235, .245], ['L', 0, .25]])), sculpt(horse, [-.33, .2, -.27], [.42, 1.24, .27], .0115)]);
    await breathe();

    // bishop, with a real cut in the mitre
    G.b = (() => {
      const head = (x, y, z) => {
        const r = Math.hypot(x, z);
        let d = smin(Math.hypot(r, (y - .955) * .88) - .148, limb(r, y, 0, [0, 1.0, 0, .12], [0, 1.145, 0, .022]), .05);
        d = smin(d, Math.hypot(r, y - 1.185) - .043, .012);
        const u = (x - .02) * .5 + (y - 1.02) * .866, w = (x - .02) * .866 - (y - 1.02) * .5;
        const slot = Math.max(Math.abs(w) - .013, -u - .035);
        return Math.max(d, -slot, .82 - y);
      };
      return merge([lathe(profile([...foot(.95), ['C', .12, .33, .095, .70], ['B', .1, .71, .735, .012], ['L', .19, .755], ['B', .19, .755, .79, .012], ['L', .11, .81], ['L', .1, .84], ['L', 0, .845]])), sculpt(head, [-.18, .8, -.18], [.18, 1.25, .18], .0085)]);
    })();

    // queen: flared cup with a scalloped rim
    G.q = (() => {
      const g = lathe(profile([...foot(1.03), ['C', .13, .38, .105, .92], ['B', .11, .93, .96, .014], ['L', .205, .98], ['B', .205, .98, 1.02, .013], ['L', .12, 1.04], ['B', .115, 1.05, 1.075, .01], ['C', .12, 1.22, .222, 1.36], ['L', .205, 1.372], ['C', .17, 1.31, .13, 1.32], ['C', .1, 1.415, 0, 1.425]]));
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), k = smooth(1.27, 1.36, y) * smooth(.15, .2, r);
        if (k) { const c = Math.abs(Math.cos(Math.atan2(z, x) * 4.5)); p.setY(i, y - k * .06 * (1 - Math.sqrt(c))); }
      }
      g.computeVertexNormals();
      return merge([g, ball(.055, 1.46)]);
    })();

    // king: closed crown and a flared cross
    G.k = (() => {
      const g = lathe(profile([...foot(1.05), ['C', .14, .40, .115, 1.0], ['B', .12, 1.01, 1.04, .014], ['L', .215, 1.06], ['B', .215, 1.06, 1.102, .014], ['L', .13, 1.122], ['B', .125, 1.13, 1.155, .01], ['C', .135, 1.30, .212, 1.42], ['B', .212, 1.42, 1.445, .008], ['C', .16, 1.50, .055, 1.515], ['B', .04, 1.515, 1.55, .016], ['L', 0, 1.555]]));
      const s = new THREE.Shape(), w = .02, f = .052, L = .1;
      const arm = [[w, w], [f, L], [-f, L], [-w, w]];
      for (let q = 0; q < 4; q++) arm.forEach(([x, y], i) => { const a = q * Math.PI / 2, X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a); !q && !i ? s.moveTo(X, Y) : s.lineTo(X, Y); });
      return merge([g, new THREE.ExtrudeGeometry(s, { depth: .034, bevelEnabled: true, bevelSize: .009, bevelThickness: .012, bevelSegments: 4 }).translate(0, 1.655, -.017)]);
    })();
    await breathe();
    if (cancelled()) { renderer.dispose(); return null; }

    /* ---------- set the board ---------- */
    const sq = s => [s.charCodeAt(0) - 97 - 3.5, 3.5 - (s[1] - 1)];
    const pieces = {}, all = [];
    [...'rnbqkbnr'].forEach((type, i) => {
      const f = 'abcdefgh'[i];
      for (const [s, t, white] of [[f + 1, type, 1], [f + 2, 'p', 1], [f + 7, 'p', 0], [f + 8, type, 0]]) {
        const m = new THREE.Mesh(G[t], (white ? boxwood : ebony)(rnd() * 20 + 1)), [x, z] = sq(s);
        m.castShadow = m.receiveShadow = true;
        m.rotation.y = t === 'n' ? (white ? 1 : -1) * Math.PI / 2 + (rnd() - .5) * .16 : t === 'b' ? (white ? -.5 : 2.4) : t === 'k' ? 0 : rnd() * 6;
        m.position.set(x, 0, z);
        scene.add(m);
        pieces[s] = m;
        all.push(m);
      }
    });
    const MOVES = [ // the scholar's mate; [from, to, start, landing, height]
      ['e2', 'e4', 5.62, 6.0, .38], ['e7', 'e5', 6.42, 6.8, .38], ['f1', 'c4', 7.12, 7.6, .06], ['b8', 'c6', 7.99, 8.0, 0], ['d1', 'h5', 7.99, 8.0, 0], ['g8', 'f6', 7.98, 8.4, .95]
    ].map(([a, b, t0, t1, h]) => ({ m: pieces[a], a: sq(a), b: sq(b), t0, t1, h }));
    const queen = pieces.d1, king = pieces.e8, victim = pieces.f7;
    king.rotation.order = 'XYZ';
    const felt = new THREE.Mesh(new THREE.CircleGeometry(.34, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: lin('#123a26'), roughness: 1 }));
    felt.position.y = -.001;
    felt.material.userData.env = .3;
    materials.push(felt.material);
    king.add(felt);

    /* ---------- the captured pawn breaks into solid splinters ---------- */
    const shards = [];
    {
      const outline = pawnProfile, res = .01, W = 45, H = 100, field = new Float32Array(W * H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const r = i * res, y = j * res - .03; let d = 9, inside = false;
        for (let k = 0; k < outline.length; k++) {
          const a = outline[k], b = outline[(k + 1) % outline.length], bx = b[0] - a[0], by = b[1] - a[1], l = bx * bx + by * by;
          const h = l ? clamp(((r - a[0]) * bx + (y - a[1]) * by) / l) : 0;
          if (!(a[0] === 0 && b[0] === 0)) d = Math.min(d, Math.hypot(r - a[0] - bx * h, y - a[1] - by * h));
          if (a[1] > y !== b[1] > y && r < bx * (y - a[1]) / by + a[0]) inside = !inside;
        }
        field[i + W * j] = inside ? -d : d;
      }
      const pawn = (x, y, z) => {
        const u = Math.min(W - 1.01, Math.hypot(x, z) / res), v = clamp((y + .03) / res, 0, H - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, o = i + W * j;
        return mix(mix(field[o], field[o + 1], a), mix(field[o + W], field[o + W + 1], a), b);
      };
      const seeds = [];
      while (seeds.length < 30) { const p = [(rnd() - .5) * .6, rnd() * .93, (rnd() - .5) * .6]; if (pawn(...p) < -.012) seeds.push(p); }
      const cut = (p, k) => { // splinters are longer along the grain
        let d = -9; const s = seeds[k], g = [1, .45, 1];
        for (let i = 0; i < seeds.length; i++) if (i !== k) {
          const q = seeds[i], nx = (q[0] - s[0]), ny = (q[1] - s[1]) * g[1], nz = (q[2] - s[2]), l = Math.hypot(nx, ny, nz);
          d = Math.max(d, ((p[0] - (q[0] + s[0]) / 2) * nx + (p[1] - (q[1] + s[1]) / 2) * ny + (p[2] - (q[2] + s[2]) / 2) * nz) / l);
        }
        return d + .004 * Math.sin(p[0] * 160 + p[2] * 110 + k) ;
      };
      const wood = victim.material, dir = V(-1, 0, -1).normalize(), [px, pz] = sq('f7');
      for (let k = 0; k < seeds.length; k++) {
        const s = seeds[k], g = sculpt((x, y, z) => Math.max(pawn(x, y, z), cut([x, y, z], k)), s.map((v, i) => v - (i === 1 ? .32 : .22)), s.map((v, i) => v + (i === 1 ? .32 : .22)), .0165);
        if (!g.index.count) continue;
        g.computeBoundingBox();
        const c = g.boundingBox.getCenter(V(0, 0, 0)), size = g.boundingBox.getSize(V(0, 0, 0)).length() * .28;
        const m = new THREE.Mesh(g, wood);
        m.castShadow = m.receiveShadow = true;
        const pivot = new THREE.Group();
        m.position.copy(c).negate();
        pivot.add(m);
        scene.add(pivot);
        // bake the flight at 120 Hz so it can be read at any film time
        const pos = V(px, 0, pz).add(c), out = V(c.x, 0, c.z).multiplyScalar(5);
        const vel = dir.clone().multiplyScalar(1.6 + rnd() * 2.2).add(out).add(V((rnd() - .5) * 1.6, 1.0 + rnd() * 2.6 + c.y * 1.2, (rnd() - .5) * 1.6));
        const axis = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), q = new THREE.Quaternion(), dq = new THREE.Quaternion();
        let spin = 4 + rnd() * 13;
        const path = [];
        for (let i = 0; i < 360; i++) {
          path.push(pos.x, pos.y, pos.z, q.x, q.y, q.z, q.w);
          vel.y -= 9.8 / 120;
          pos.addScaledVector(vel, 1 / 120);
          if (pos.y < size) { pos.y = size; if (vel.y < 0) vel.y *= -.34; vel.x *= .72; vel.z *= .72; spin *= .6; if (Math.abs(vel.y) < .12) spin *= .5; }
          q.premultiply(dq.setFromAxisAngle(axis, spin / 120));
        }
        const [ex, , ez] = path.slice(-7);
        shards.push({ pivot, path, clear: Math.abs(ex - .5) > .75 || ez < -4.4 || ez > -1.2 });
        if (k % 8 === 7) await breathe();
      }
    }
    const CHIPS = 420, chips = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.013).scale(.7, 2.4, .7), new THREE.MeshStandardMaterial({ color: lin('#8a5a34'), roughness: .8 }), CHIPS);
    chips.material.userData.env = .4;
    materials.push(chips.material);
    chips.frustumCulled = false;
    const chipData = Array.from({ length: CHIPS }, () => {
      const a = rnd() * 6.283, s = .4 + rnd() * rnd() * 5;
      return { p: [1.5 + (rnd() - .5) * .3, .15 + rnd() * .6, -2.5 + (rnd() - .5) * .3], v: [Math.cos(a) * s * .7 - 1.3, .6 + rnd() * 3.8, Math.sin(a) * s * .7 - 1.3], ax: V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), w: 10 + rnd() * 30, s: .4 + rnd() * 1.3 };
    });
    scene.add(chips);

    /* ---------- dust in the light ---------- */
    const DUST = 900, dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: DUST * 3 }, (_, i) => i % 3 === 1 ? rnd() * 4 : (rnd() - .5) * 12), 3));
    dustGeometry.setAttribute('k', new THREE.Float32BufferAttribute(Array.from({ length: DUST }, rnd), 1));
    const dustMaterial = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, px: { value: 1 }, amount: { value: 1 }, col: { value: lin('#ffd9a0') } },
      vertexShader: 'attribute float k;uniform float t,px;varying float a;void main(){vec3 p=position;p.x+=sin(t*.13+k*40.)*.5;p.y=mod(p.y+t*.05*(k-.3),4.);p.z+=cos(t*.11+k*70.)*.5;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=(.35+.65*sin(t*(.6+k)+k*90.))*smoothstep(.4,1.2,-m.z);gl_PointSize=px*(.006+.008*k)/-m.z;}',
      fragmentShader: 'uniform vec3 col;uniform float amount;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col*max(0.,a)*amount*exp(-d*d*4.),1.);}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    dust.frustumCulled = false;
    scene.add(dust);

    // golden embers that rise with the title
    const EMBERS = 260, emberGeometry = new THREE.BufferGeometry();
    emberGeometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: EMBERS * 3 }, (_, i) => i % 3 === 1 ? rnd() : (rnd() - .5) * 7), 3));
    emberGeometry.setAttribute('k', new THREE.Float32BufferAttribute(Array.from({ length: EMBERS }, rnd), 1));
    const emberMaterial = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, px: { value: 1 } },
      vertexShader: 'attribute float k;uniform float t,px;varying float a;void main(){float life=1.6+k*2.2,q=t-k*1.1;float u=mod(q,life)/life;vec3 p=position;p.y=p.y*.4+u*(1.2+k*1.8);p.x+=sin(q*(1.+k)+k*50.)*.22*u+u*.3;p.z=p.z*.8-1.6+cos(q*1.3+k*80.)*.2*u;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=step(0.,q)*smoothstep(0.,.12,u)*(1.-smoothstep(.45,1.,u))*(.6+.4*sin(q*18.+k*99.));gl_PointSize=px*(.007+.010*k*k)/-m.z;}',
      fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.48,.14)*a*7.*exp(-d*d*5.),1.);}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const embers = new THREE.Points(emberGeometry, emberMaterial);
    embers.frustumCulled = false;
    scene.add(embers);

    // puff of wood dust at the strike
    const puffMaterial = new THREE.ShaderMaterial({
      uniforms: { dense: { value: .5 }, tau: { value: 0 }, lit: { value: 1 } },
      vertexShader: 'varying vec2 u;varying float s;uniform float tau;void main(){u=uv;s=instanceMatrix[3].w;vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);float k=length(instanceMatrix[0].xyz);c.xy+=position.xy*k;gl_Position=projectionMatrix*c;s=k;}',
      fragmentShader: NOISE + 'varying vec2 u;varying float s;uniform float tau,lit,dense;void main(){vec2 p=u*2.-1.;float d=dot(p,p);float n=n3(vec3(u*3.+s*9.,tau*.8))*.65+n3(vec3(u*8.+s*5.,tau))*.35;float a=smoothstep(1.,.1,d)*smoothstep(.25,.85,n+.25*(1.-d))*exp(-tau*2.6)*dense;gl_FragColor=vec4(vec3(.42,.30,.19)*lit,a);}',
      transparent: true, depthWrite: false
    });
    const PUFFS = 22, puffs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), puffMaterial, PUFFS);
    puffs.frustumCulled = false;
    const puffData = Array.from({ length: PUFFS }, () => ({ v: V((rnd() - .5) * 1.8 - .5, rnd() * .8, (rnd() - .5) * 1.8 - .5), h: rnd() * .5, s: .3 + rnd() * .35 }));
    scene.add(puffs);

    /* ---------- camera work: each shot returns where to look and how it is lit ---------- */
    const q5 = sq('h5'), q7 = sq('f7'), runDir = [(q7[0] - q5[0]) / Math.SQRT2 / 2, (q7[1] - q5[1]) / Math.SQRT2 / 2], RUN = 2 * Math.SQRT2, TOUCH = RUN - .56;
    function queenAt(t) { // distance travelled along the diagonal
      if (t < 10.45) return 0;
      if (t < STRIKE) return TOUCH * Math.pow((t - 10.45) / (STRIKE - 10.45), 2.3);
      return mix(TOUCH, RUN, 1 - Math.pow(1 - clamp((t - STRIKE) / 1.25), 2.2));
    }
    const WARM = '#ffcf94', GOLD = '#ffc27a', PALE = '#fff0d8', COLD = '#c3d2f5';
    const SHOTS = [
      [0, 3.2, (t, u) => { // light finds the king's crown
        const e = smooth(0, 1, u), a = mix(-2.3, -.6, smooth(.05, 1, u));
        return { pos: [mix(-.75, .1, e), mix(1.28, 1.62, e), mix(5.9, 5.45, e)], at: [mix(.62, .5, e), mix(1.32, 1.46, e), 3.5], fov: 24, focus: mix(2.55, 1.9, e), kpos: [.5 + Math.sin(a) * 7, 6.5, 3.5 + Math.cos(a) * -7], kat: [.5, .9, 3.5], kang: .3, kint: 2.6 * smooth(.02, .45, u), kcol: GOLD, rim: .5 * smooth(.3, 1, u), rpos: [5, 3, -6], fill: .015, env: .5 * smooth(0, .6, u) + .06, vol: .9, blur: 1.1, exp: 1.15 };
      }],
      [3.2, 5.6, (t, u) => { // the armies revealed, backlit
        const e = 1 - Math.pow(1 - u, 2.2);
        // on a phone held upright, look over the white army towards the black one
        if (camera.aspect < 1) return { pos: [mix(-.9, .1, e), mix(1.7, 2.9, e), mix(8.4, 7.3, e)], at: [0, mix(.7, .2, e), 0], fov: 32, focus: mix(5.2, 6.2, e), kpos: [-1.5, 6.5, -9], kat: [0, 0, .3], kang: .48, kint: 3, kcol: WARM, rim: .6, rpos: [5, 4, -6], fill: .03, env: .75, vol: 1.1, blur: .6, exp: 1.0 + .9 * Math.exp(-(t - 3.2) * 7) };
        return { pos: [mix(-7.4, -5.5, e), mix(.4, .86, e), mix(.5, .05, e)], at: [0, mix(.8, .58, e), 0], fov: 46, focus: 3.6, kpos: [9, 5.2, -.6], kat: [-1, 0, 0], kang: .44, kint: 2.7, kcol: WARM, rim: .55, rpos: [-4, 5, 7], fill: .03, env: .75, vol: 1.25, blur: .5, exp: 1.0 + .9 * Math.exp(-(t - 3.2) * 7) };
      }],
      [5.6, 6.4, (t, u) => ({ pos: [mix(2.0, 1.75, u), .42, mix(-1.35, -1.1, u)], at: [.52, .48, .75], fov: 30, focus: 2.4, kpos: [-4, 7, 6], kat: [.5, 0, .8], kang: .36, kint: 3, kcol: WARM, rim: .7, rpos: [6, 3, 4], fill: .04, env: .6, vol: .9, blur: .9, exp: 1.05 })],
      [6.4, 7.2, (t, u) => ({ pos: [mix(-.75, -.5, u), .62, mix(1.75, 1.5, u)], at: [.5, .42, -.6], fov: 30, focus: 2.35, kpos: [5, 7, -6], kat: [.3, 0, -.6], kang: .4, kint: 3.4, kcol: PALE, rim: .7, rpos: [-6, 3, -3], fill: .04, env: .75, vol: .9, blur: .9, exp: 1.1 })],
      [7.2, 8.0, (t, u) => ({ pos: [mix(-3.35, -3.1, u), .55, mix(-1.35, -1.05, u)], at: [-1.35, .68, .75], fov: 31, focus: 2.55, kpos: [4, 7.5, 5], kat: [-1, 0, .8], kang: .38, kint: 3, kcol: WARM, rim: .7, rpos: [-5, 3, 6], fill: .04, env: .6, vol: .9, blur: .9, exp: 1.05 })],
      [8.0, 8.8, (t, u) => ({ pos: [mix(2.55, 2.35, u), .5, mix(.75, .5, u)], at: [1.5, .78 + .55 * (1 - smooth(8.15, 8.42, t)), -1.5], fov: 33, focus: 2.2, kpos: [5, 7.5, -5], kat: [1.5, .2, -1.8], kang: .36, kint: 2.4, kcol: WARM, rim: .7, rpos: [-6, 3, -4], fill: .02, env: .5, vol: .4, blur: .9, exp: .95 })],
      [8.8, 10.4, (t, u) => { // over the queen's shoulder; focus travels to the king
        const e = smooth(0, 1, u), r = smooth(.42, .72, u);
        return { pos: [mix(4.75, 4.45, e), mix(1.42, 1.36, e), mix(1.25, .85, e)], at: [mix(2.9, 2.75, e), 1.12, -1.2], fov: 27, focus: mix(1.95, 5.7, r), kpos: [-3, 8, 3], kat: [2, .4, -1.8], kang: .42, kint: 2.6, kcol: WARM, rim: .8, rpos: [2, 4, -8], fill: .035, env: .65, vol: .9, blur: 1.3, exp: 1.05 };
      }],
      [10.4, STRIKE, (t, u) => { // the run
        const s = queenAt(t), x = q5[0] + runDir[0] * s, z = q5[1] + runDir[1] * s;
        return { pos: [x + mix(1.05, .75, u), mix(.42, .6, u), z + mix(1.75, 1.35, u)], at: [x - .45, .62, z - .55], fov: mix(38, 50, u * u), focus: 1.95, kpos: [-3, 8, 3], kat: [2, .3, -1.8], kang: .42, kint: 3, kcol: WARM, rim: .9, rpos: [2, 4, -8], fill: .04, env: .7, vol: .8, blur: .8, exp: 1.05, roll: -.07 * u };
      }],
      [STRIKE, 12.8, (t, u) => { // impact in slow motion
        const a = mix(2.42, 2.12, smooth(0, 1, u)), r = mix(2.35, 2.15, u);
        return { pos: [1.35 + Math.cos(a) * r, mix(.5, .82, u), -2.45 + Math.sin(a) * r], at: [1.3, mix(.52, .5, u), -2.55], fov: 35, focus: mix(2.2, 2.05, u), kpos: [5.5, 6, 1.5], kat: [1.2, .3, -2.6], kang: .34, kint: 4.2, kcol: PALE, rim: .6, rpos: [-6, 4, -5], fill: .05, env: .8, vol: 1.1, blur: .7, exp: 1.1 + 2.6 * Math.exp(-(t - STRIKE) * 16), roll: .03 * (1 - u) };
      }],
      [12.8, TITLE, (t, u) => ({ // the king falls towards us
        pos: [mix(-1.25, -1.0, u), mix(.42, .5, u), mix(-.1, -.35, u)], at: [mix(.55, .6, u), mix(.95, .42, smooth(.4, .72, u)), mix(-3.3, -2.5, smooth(.4, .72, u))], fov: 32, focus: mix(3.6, 2.3, smooth(.42, .72, u)), kpos: [3.5, 8, -7.5], kat: [.5, .2, -2.8], kang: .34, kint: 4.4, kcol: PALE, rim: .9, rpos: [-6, 4, -5], fill: .05, env: .75, vol: 1.0, blur: .7, exp: 1.05 })],
      [TITLE, 99, t => { // title
        const e = 1 - Math.pow(1 - clamp((t - TITLE) / 4), 2.4);
        return { pos: [mix(-.7, .1, e), mix(1.0, 3.1, e), mix(.5, 2.2, e)], at: [.85, mix(.45, .15, e), -2.3], fov: 34, focus: mix(2.9, 5.2, e), kpos: [3.5, 8.5, -7.5], kat: [.8, 0, -2.2], kang: .36, kint: 3.4, kcol: GOLD, rim: .6, rpos: [-6, 4, -5], fill: .035, env: .6, vol: 1.6, blur: .8, exp: mix(1.35, .36, smooth(0, .8, t - TITLE)) };
      }]
    ];
    const HITS = [[3.2, .035, 5], [6.0, .022, 9], [6.8, .022, 9], [7.6, .02, 9], [8.4, .035, 9], [STRIKE, .085, 3.4], [KING_HIT, .04, 7], [TITLE, .02, 4]];

    const THUDS = [[6.0, 'e4', .035], [6.8, 'e5', .035], [7.6, 'c4', .03], [8.4, 'f6', .07], [STRIKE, 'f7', .13], [KING_HIT, 'e7', .09]].map(([t, q, k]) => [t, ...sq(q), k]);
    /* ---------- pose everything for time t ---------- */
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1);
    function pose(t) {
      for (const { m, a, b, t0, t1, h } of MOVES) {
        const u = clamp((t - t0) / (t1 - t0)), e = u * u * (3 - 2 * u) * .35 + u * .65, after = t - t1;
        m.position.set(mix(a[0], b[0], e), h * 4 * u * (1 - u) + (after > 0 && after < .14 ? .018 * Math.sin(after / .14 * Math.PI) : 0), mix(a[1], b[1], e));
      }
      if (t >= 8) {
        const s = queenAt(t);
        queen.position.set(q5[0] + runDir[0] * s, 0, q5[1] + runDir[1] * s);
        const lean = t < STRIKE ? .10 * smooth(10.4, 10.9, t) : .10 * Math.cos((t - STRIKE) * 5) * Math.exp(-(t - STRIKE) * 2.6);
        queen.quaternion.setFromAxisAngle(P.set(-runDir[1], 0, runDir[0]).normalize(), lean);
        queen.position.y = Math.abs(lean) * .3;
      } else queen.quaternion.identity();

      // king: two wobbles, then he goes over his front edge
      let a = 0;
      if (t > 12.8) {
        const w = clamp((t - 12.85) / .75);
        a = .055 * Math.sin(w * Math.PI * 2) * Math.sin(w * Math.PI);
        if (t > 13.3) { const f = clamp((t - 13.3) / (KING_HIT - 13.3)); a += 1.68 * (.12 * f * f + .88 * Math.pow(f, 4.2)); }
        const b = t - KING_HIT;
        if (b > 0) a -= .10 * Math.abs(Math.sin(b * Math.PI / .22)) * Math.exp(-b * 9);
      }
      const R = .38, k = a >= 0 ? 1 : -1; // pivot on the base edge
      king.rotation.set(a, 0, t > KING_HIT ? -.10 * (1 - Math.exp(-(t - KING_HIT) * 4)) : 0);
      const [kx, kz] = sq('e8');
      king.position.set(kx, Math.sin(Math.abs(a)) * R, kz + k * R - k * Math.cos(a) * R);

      const T = t - STRIKE, broken = T >= 0;
      victim.visible = !broken;
      const tau = t > 12.8 ? 2.9 : .17 * T + .55 * Math.pow(Math.max(0, T - .95), 2) + .05 * (1 - Math.exp(-T * 14));
      for (const { pivot, path, clear } of shards) {
        pivot.visible = broken && (clear || t < 12.8); // keep the king's landing clear
        if (!pivot.visible) continue;
        const f = clamp(tau * 120, 0, 358.9), i = f | 0, o = i * 7, u = f - i;
        pivot.position.set(mix(path[o], path[o + 7], u), mix(path[o + 1], path[o + 8], u), mix(path[o + 2], path[o + 9], u));
        pivot.quaternion.set(path[o + 3], path[o + 4], path[o + 5], path[o + 6]).slerp(Q.set(path[o + 10], path[o + 11], path[o + 12], path[o + 13]), u);
      }
      chips.visible = broken;
      if (broken) {
        chipData.forEach((c, i) => {
          const land = (c.v[1] + Math.sqrt(c.v[1] * c.v[1] + 19.6 * (c.p[1] - .012))) / 9.8, s = Math.min(tau, land);
          M.compose(P.set(c.p[0] + c.v[0] * s, c.p[1] + c.v[1] * s - 4.9 * s * s, c.p[2] + c.v[2] * s), Q.setFromAxisAngle(c.ax, c.w * s), S.setScalar(c.s));
          chips.setMatrixAt(i, M);
        });
        chips.instanceMatrix.needsUpdate = true;
      }
      const thud = THUDS.find(h => t >= h[0] && t < h[0] + 1.6), strike = thud && thud[0] === STRIKE;
      puffs.visible = Boolean(thud);
      if (thud) {
        const life = strike ? tau : (t - thud[0]) * .75, g = 1 - Math.exp(-life * 5), king_ = thud[0] === KING_HIT;
        puffData.forEach((c, i) => {
          const a = i / PUFFS * 6.283 + c.h, out = (king_ ? .45 : .3) + g * (.35 + c.s * .7);
          M.identity();
          if (strike) M.makeScale(1, 1, 1).multiplyScalar(c.s * (.5 + 2.2 * g)).setPosition(1.5 + c.v.x * g * .55, .3 + c.h + c.v.y * g * .5, -2.5 + c.v.z * g * .55);
          else M.multiplyScalar(c.s * (.35 + 1.1 * g)).setPosition(thud[1] + Math.cos(a) * out, .05 + c.h * .22 * g, thud[2] + Math.sin(a) * out * (king_ ? 1.8 : 1));
          M.elements[15] = 1;
          puffs.setMatrixAt(i, M);
        });
        puffs.instanceMatrix.needsUpdate = true;
        puffMaterial.uniforms.tau.value = life;
        puffMaterial.uniforms.dense.value = strike ? .5 : king_ ? .34 : .2;
      }
      // a heavy landing makes the pieces around it jump and rattle
      for (const m of all) {
        if (m === king || m === queen || m === victim || MOVES.some(v => v.m === m && t >= v.t0 && t < v.t1 + .15)) continue;
        let hop = 0, tilt = 0;
        for (const [at, x, z, k] of THUDS) {
          const e = t - at;
          if (e < 0 || e > 1.3) continue;
          const d = Math.hypot(m.position.x - x, m.position.z - z), late = e - d * .018, a = k * Math.exp(-d * .55);
          if (late > 0) { hop += a * .5 * Math.max(0, Math.sin(late * 34)) * Math.exp(-late * 11); tilt += a * Math.sin(late * 27 + d * 3) * Math.exp(-late * 5.5); }
        }
        if (!m.userData.rest) m.userData.rest = m.quaternion.clone();
        m.position.y += hop - (m.userData.hop || 0) * (MOVES.some(v => v.m === m) ? 0 : 1);
        m.userData.hop = hop;
        m.quaternion.setFromAxisAngle(P.set(Math.sin(m.id), 0, Math.cos(m.id)), tilt).multiply(m.userData.rest);
      }
      all.forEach((m, i) => feet[i].set(m.position.x, m.position.z, m.visible && (m !== king || a < .2) ? clamp(1 - m.position.y * 3) : 0));
      feet[32].set(kx, -2.5, smooth(1.2, 1.6, a) * .8);
    }

    /* ---------- lens and film stock ---------- */
    const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 v;' + fragmentShader, depthTest: false, depthWrite: false });
    const target = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    const main = new THREE.WebGLMultisampleRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    main.samples = 4;
    main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const reflection = target({ depthBuffer: true }), half = target(), lens0 = target(), film = target(), graded = target({ type: THREE.UnsignedByteType }), streak = target(), streak2 = target(), haze = target(), haze2 = target(), lens = target();
    const glow = [4, 8, 16, 32].map(d => ({ d, a: target(), b: target() }));
    boardUniforms.refl.value = reflection.texture;
    const U = { dep: { value: main.depthTexture }, near: { value: camera.near }, far: { value: camera.far }, focus: { value: 3 }, blur: { value: 1 }, asp: { value: 2 } };
    const LENS = `uniform sampler2D dep;uniform float near,far,focus,blur,asp;
      float dist(vec2 p){float z=texture2D(dep,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
      float coc(float d){return clamp((abs(d-focus)/d-.035)*.028*blur,0.,.017);}`;
    const hazePass = pass({
      ...U, ip: { value: new THREE.Matrix4() }, cw: { value: new THREE.Matrix4() }, sm: { value: null }, smx: { value: new THREE.Matrix4() },
      lp: { value: V(0, 0, 0) }, ld: { value: V(0, 0, 0) }, lc: { value: new THREE.Color() }, cone: { value: new THREE.Vector2() }, amt: { value: 1 }, t: { value: 0 }, eye: { value: V(0, 0, 0) }
    }, NOISE + `uniform sampler2D dep,sm;uniform float near,far,amt,t;uniform mat4 ip,cw,smx;uniform vec3 lp,ld,lc,eye;uniform vec2 cone;
      void main(){
        float z=texture2D(dep,v).x;vec4 p=ip*vec4(vec3(v,z)*2.-1.,1.);p/=p.w;vec3 w=(cw*p).xyz;vec3 ray=w-eye;float L=min(length(ray),17.);ray=normalize(ray);
        float st=L/28.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 sum=vec3(0.);
        for(int i=0;i<28;i++){
          vec3 q=eye+ray*st*(float(i)+j);if(q.y<-.34)break;vec3 l=q-lp;float c=dot(normalize(l),ld);float a=smoothstep(cone.x,cone.y,c);if(a<=0.)continue;
          vec4 s=smx*vec4(q,1.);s.xyz/=s.w;float dz=dot(texture2D(sm,s.xy),vec4(1./16777216.,1./65536.,1./256.,1.)*(255./256.));
          float lit=step(s.z-.0006,dz);float dens=.35+.9*n3(q*1.3+vec3(t*.12,-t*.05,t*.07))+.35*n3(q*4.+t*.1);
          float g=dot(ray,normalize(lp-q));float ph=.25+1.6*pow(max(0.,g)*.5+.5,6.);
          sum+=lc*a*lit*dens*ph*exp(-q.y*.18);
        }
        gl_FragColor=vec4(sum*st*amt*.016,1.);}`);
    const softPass = pass({ tex: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D tex;uniform vec2 px;void main(){vec4 c=vec4(0.);float w=0.;for(int i=-3;i<=3;i++){float k=exp(-float(i*i)*.18);c+=texture2D(tex,v+px*float(i))*k;w+=k;}gl_FragColor=c/w;}');
    const halfPass = pass({ tex: { value: main.texture }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D tex;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec3 c=min(texture2D(tex,v+px*(vec2(float(i-(i/2)*2),float(i/2))-.5)*1.5).rgb,vec3(20.));float k=1./(1.+max(c.r,max(c.g,c.b))*.25);s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}');
    const lensPass = pass({ ...U, tex: { value: half.texture } }, LENS + `uniform sampler2D tex;
      void main(){
        float d=dist(v),r=coc(d);vec3 sum=min(texture2D(tex,v).rgb,vec3(24.));float w=1.,fg=0.;
        for(int i=1;i<=72;i++){
          float k=sqrt(float(i)/72.),a=float(i)*2.39996;vec2 o=vec2(cos(a)/asp,sin(a))*k*.017;
          float qd=dist(v+o),qr=coc(qd);if(qd>d)qr=min(qr,r*1.6);
          float m=smoothstep(k*.017-.0016,k*.017+.0008,qr);
          vec3 c=min(texture2D(tex,v+o).rgb,vec3(24.));float hl=1.+min(3.,dot(c,vec3(.3))*.7);
          sum+=mix(sum/w,c,m)*mix(1.,hl,m);w+=mix(1.,hl,m);if(qd<d-.12)fg+=m*step(.002,qr);
        }
        gl_FragColor=vec4(sum/w,clamp(max(r/.0032,fg/12.),0.,1.));}`);
    // closes the gaps between lens samples, so highlights become smooth discs
    const fillPass = pass({ ...U, tex: { value: lens0.texture } }, LENS + `uniform sampler2D tex;
      void main(){vec4 c=texture2D(tex,v);float k=max(coc(dist(v))/.017,c.a*.35)*.0030;vec4 s=c;float w=1.;
        for(int i=0;i<12;i++){float a=float(i)*2.0944+(i>5?1.047:0.)*1.,q=i>5?1.:.55;a=float(i)*1.0472+(i>5?.5236:0.);vec4 x=texture2D(tex,v+vec2(cos(a)/asp,sin(a))*k*q);float m=1.-min(1.,abs(x.a-c.a)*1.5);s+=x*m;w+=m;}
        gl_FragColor=s/w;}`);
    // 180-degree shutter: blur along the true path of the camera and of the piece in motion
    const shutterPass = pass({ dep: U.dep, tex: { value: main.texture }, lens: { value: lens.texture }, ip: { value: new THREE.Matrix4() }, old: { value: new THREE.Matrix4() }, heroInv: { value: new THREE.Matrix4() }, heroOld: { value: new THREE.Matrix4() }, hero: { value: 0 } },
      `uniform sampler2D dep,tex,lens;uniform mat4 ip,old,heroInv,heroOld;uniform float hero;
      vec3 pic(vec2 p){vec4 b=texture2D(lens,p);return mix(texture2D(tex,p).rgb,b.rgb,smoothstep(.12,.7,b.a));}
      void main(){
        vec4 w=ip*vec4(vec3(v,texture2D(dep,v).x)*2.-1.,1.);w/=w.w;vec4 q=heroInv*w;
        if(hero>.5&&length(q.xz)<.42&&q.y>.004&&q.y<1.85)w=heroOld*q;
        vec4 o=old*w;vec2 d=(v-(o.xy/o.w*.5+.5));float l=length(d);if(l>.05)d*=.05/l;
        vec3 c=pic(v);
        if(l>.0007){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;for(int i=0;i<12;i++)c+=pic(clamp(v+d*((float(i)+.5+j)/12.-.5),0.,1.));c/=13.;}
        gl_FragColor=vec4(c,1.);}`);
    const brightPass = pass({ tex: { value: null }, hz: { value: haze.texture } }, 'uniform sampler2D tex,hz;void main(){vec3 c=min(texture2D(tex,v).rgb+texture2D(hz,v).rgb*.5,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,2.4,l),1.);}');
    const copyPass = pass({ tex: { value: null } }, 'uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,v);}');
    const finalPass = pass({
      tex: { value: film.texture }, streak: { value: streak.texture }, hz: { value: haze.texture }, g0: { value: glow[0].a.texture }, g1: { value: glow[1].a.texture }, g2: { value: glow[2].a.texture }, g3: { value: glow[3].a.texture },
      exposure: { value: 1 }, t: { value: 0 }, res: { value: new THREE.Vector2() }, black: { value: 0 }
    }, `uniform sampler2D tex,streak,hz,g0,g1,g2,g3;uniform float exposure,t,black;uniform vec2 res;
      
      void main(){
        vec2 c=v-.5;float r2=dot(c,c);vec2 ca=c*r2*.006;
        vec3 x=vec3(texture2D(tex,v+ca).r,texture2D(tex,v).g,texture2D(tex,v-ca).b);
        x+=texture2D(hz,v).rgb;
        x+=(texture2D(g0,v).rgb*.30+texture2D(g1,v).rgb*.28+texture2D(g2,v).rgb*.26+texture2D(g3,v).rgb*.30)*vec3(1.,.93,.84);
        x+=texture2D(streak,v).rgb*vec3(.55,.75,1.15)*.16;
        x*=exposure*(1.-1.15*r2);
        x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
        float l=dot(x,vec3(.2126,.7152,.0722));
        x=mix(x,x*vec3(.92,1.0,1.08),(1.-smoothstep(0.,.35,l))*.6);x=mix(x,x*vec3(1.05,1.0,.92),smoothstep(.3,.9,l));x=mix(vec3(l),x,1.06);
        x=pow(max(x,0.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.28);
        gl_FragColor=vec4(x*black,1.);}`);
    // smooths stair-stepped edges, then adds film grain on top
    const edgePass = pass({ tex: { value: graded.texture }, res: finalPass.uniforms.res, t: finalPass.uniforms.t, black: finalPass.uniforms.black }, `uniform sampler2D tex;uniform vec2 res;uniform float t,black;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
      void main(){
        vec2 p=1./res;vec3 m=texture2D(tex,v).rgb;float a=L(texture2D(tex,v+vec2(-p.x,-p.y)).rgb),b=L(texture2D(tex,v+vec2(p.x,-p.y)).rgb),c=L(texture2D(tex,v+vec2(-p.x,p.y)).rgb),d=L(texture2D(tex,v+p).rgb),e=L(m);
        float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
        if(hi-lo>max(.03,hi*.09)){
          vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+k),-8.,8.)*p;
          vec3 A=.5*(texture2D(tex,v+g*(-.16667)).rgb+texture2D(tex,v+g*.16667).rgb),B=A*.5+.25*(texture2D(tex,v-g*.5).rgb+texture2D(tex,v+g*.5).rgb);float l=L(B);m=(l<lo||l>hi)?A:B;}
        float n=h(v*res+fract(t*7.13)*517.)+h(v*res*.5+fract(t*3.71)*811.)-1.;m+=n*.024*(1.-.6*L(m))*black;
        gl_FragColor=vec4(m,1.);}`);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), finalPass), flat = new THREE.Scene(), eye2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad.frustumCulled = false;
    flat.add(quad);
    const draw = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(flat, eye2); };
    const soften = (a, b, w, h) => {
      softPass.uniforms.tex.value = a.texture; softPass.uniforms.px.value.set(1.15 / w, 0); draw(softPass, b);
      softPass.uniforms.tex.value = b.texture; softPass.uniforms.px.value.set(0, 1.15 / h); draw(softPass, a);
    };

    /* ---------- size, and automatic quality ---------- */
    let scale = Math.min(devicePixelRatio || 1, 1.5), W = 0, H = 0;
    function resize() {
      const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight, cap = Math.min(1, Math.sqrt(2.6e6 / (w * h * scale * scale)));
      W = Math.max(2, Math.round(w * scale * cap)); H = Math.max(2, Math.round(h * scale * cap));
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
      main.setSize(W, H);
      reflection.setSize(W >> 1, H >> 1);
      for (const x of [half, lens0, lens]) x.setSize(W >> 1, H >> 1);
      film.setSize(W, H); graded.setSize(W, H);
      streak.setSize(W >> 3, H >> 3); streak2.setSize(W >> 3, H >> 3);
      haze.setSize(W >> 2, H >> 2);
      haze2.setSize(W >> 2, H >> 2);
      glow.forEach(g => { g.w = Math.max(1, W / g.d | 0); g.h = Math.max(1, H / g.d | 0); g.a.setSize(g.w, g.h); g.b.setSize(g.w, g.h); });
      boardUniforms.screen.value.set(W, H);
      finalPass.uniforms.res.value.set(W, H);
      camera.aspect = w / h;
      U.asp.value = w / h;
      dustMaterial.uniforms.px.value = emberMaterial.uniforms.px.value = H * 2;
    }
    resize();
    addEventListener('resize', resize);
    let slow = 0, seen = 0;
    function pace(gap) { // drop resolution, never frames, on slower machines
      if (++seen < 12 || gap > 400) return;
      slow = gap > 25 ? slow + 1 : Math.max(0, slow - .5);
      if (slow > 9 && scale > .5) { scale = Math.max(.5, scale * .8); slow = 0; seen = 0; resize(); }
    }

    const noise = (t, k) => Math.sin(t * 1.7 + k) * .5 + Math.sin(t * 2.9 + k * 2.3) * .3 + Math.sin(t * 5.3 + k * 4.1) * .2;
    const FLIP = new THREE.Matrix4().makeScale(1, -1, 1), at = V(0, 0, 0);
    function aim(s, t) {
      const tall = Math.pow(Math.max(1, 1.55 / camera.aspect), .75);
      camera.fov = 2 * Math.atan(Math.tan(s.fov * Math.PI / 360) * tall) * 180 / Math.PI;
      camera.position.set(...s.pos);
      let jolt = 0;
      for (const [h, k, d] of HITS) if (t >= h) jolt += k * Math.exp(-(t - h) * d);
      camera.position.x += noise(t, 1) * .008 + Math.sin(t * 71) * jolt;
      camera.position.y += noise(t, 5) * .007 + Math.sin(t * 83 + 1) * jolt;
      camera.lookAt(at.set(...s.at));
      camera.rotateZ((s.roll || 0) + Math.sin(t * 63) * jolt * .25);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }
    const heroBefore = new THREE.Matrix4(), viewBefore = new THREE.Matrix4();
    function heroAt(t) {
      if (t >= 12.8) return king;
      if (t >= 8.8) return queen;
      return (MOVES.find(m => m.h && t >= m.t0 - .1 && t < m.t1 + .3) || {}).m || null;
    }
    function shoot(s, t, black, before, hero) {
      aim(s, t);
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      mirror.matrix.copy(FLIP).multiply(camera.matrixWorld).multiply(FLIP);
      mirror.updateMatrixWorld(true);

      key.position.set(...s.kpos); key.target.position.set(...s.kat);
      key.angle = s.kang; key.intensity = s.kint * .5; key.color.copy(lin(s.kcol));
      rim.position.set(...s.rpos); rim.intensity = s.rim; rim.color.copy(lin(COLD));
      fill.intensity = s.fill * 3;
      for (const m of materials) m.envMapIntensity = (m.userData.env || .5) * s.env;
      embers.visible = t >= TITLE;
      emberMaterial.uniforms.t.value = t - TITLE;
      dustMaterial.uniforms.t.value = t;
      dustMaterial.uniforms.amount.value = s.kint * .3;
      puffMaterial.uniforms.lit.value = s.kint * .2;

      renderer.shadowMap.needsUpdate = true;
      underside.forEach(m => { m.visible = false; });
      renderer.setRenderTarget(reflection);
      renderer.render(scene, mirror);
      underside.forEach(m => { m.visible = true; });
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);

      U.focus.value = s.focus; U.blur.value = s.blur;
      const h = hazePass.uniforms;
      h.ip.value.copy(camera.projectionMatrixInverse); h.cw.value.copy(camera.matrixWorld); h.eye.value.copy(camera.position);
      h.sm.value = key.shadow.map.texture; h.smx.value.copy(key.shadow.matrix);
      h.lp.value.copy(key.position); h.ld.value.copy(key.target.position).sub(key.position).normalize();
      h.lc.value.copy(key.color).multiplyScalar(key.intensity); h.cone.value.set(Math.cos(s.kang), Math.cos(s.kang * .45)); h.amt.value = s.vol * .42; h.t.value = t;
      draw(hazePass, haze); soften(haze, haze2, W >> 2, H >> 2);
      halfPass.uniforms.px.value.set(1 / W, 1 / H);
      draw(halfPass, half);
      draw(lensPass, lens0);
      draw(fillPass, lens);
      const sh = shutterPass.uniforms;
      sh.ip.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
      sh.old.value.copy(before || sh.old.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      sh.hero.value = hero ? 1 : 0;
      if (hero) { hero.updateMatrixWorld(); sh.heroInv.value.copy(hero.matrixWorld).invert(); sh.heroOld.value.copy(heroBefore); }
      draw(shutterPass, film);
      brightPass.uniforms.tex.value = lens.texture;
      glow.forEach((g, i) => {
        if (i) copyPass.uniforms.tex.value = glow[i - 1].a.texture;
        draw(i ? copyPass : brightPass, g.a);
        soften(g.a, g.b, g.w, g.h);
      });
      softPass.uniforms.tex.value = glow[1].a.texture; softPass.uniforms.px.value.set(.012, 0); draw(softPass, streak2);
      softPass.uniforms.tex.value = streak2.texture; softPass.uniforms.px.value.set(.045, 0); draw(softPass, streak);
      finalPass.uniforms.exposure.value = s.exp; finalPass.uniforms.t.value = t; finalPass.uniforms.black.value = black;
      draw(finalPass, graded);
      draw(edgePass, null);
    }

    function render(t) {
      const [a, b, fn] = SHOTS.find(s => t < s[1]), hero = heroAt(t), was = Math.max(a, t - 1 / 48);
      pose(was);
      if (hero) { hero.updateMatrixWorld(); heroBefore.copy(hero.matrixWorld); }
      aim(fn(was, (was - a) / (b - a)), was);
      viewBefore.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      pose(t);
      shoot(fn(t, (t - a) / (b - a)), t, smooth(0, .7, t), viewBefore, hero);
    }
    // Compile every shader and upload every mesh before the first visible frame.
    pose(STRIKE + .2);
    shoot(SHOTS[8][2](STRIKE + .2, .1), STRIKE + .2, 0);
    await breathe();

    function dispose() {
      if (disposed) return;
      disposed = true;
      removeEventListener('resize', resize);
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    }
    return { render, pace, dispose };
  }
  if (window.CHESS_SPLASH_TEST) window.makeChessFilm = makeFilm;
})();
