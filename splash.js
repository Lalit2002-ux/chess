(() => {
  window.startChessSplash = (splash, onEnd) => {
    const music = splash.querySelector('audio');
    const musicButton = splash.querySelector('#splash-music');
    const skipButton = splash.querySelector('#skip-splash');
    const events = new AbortController();
    const filmEvents = new AbortController();
    const startTime = performance.now();
    let finished = false;
    let musicAttempt = 0;
    let finishTimer = setTimeout(finish, 8350);

    function stopMusic() {
      musicAttempt++;
      music.pause();
      musicButton.setAttribute('aria-pressed', 'false');
    }

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(finishTimer);
      stopMusic();
      events.abort();
      filmEvents.abort();
      onEnd();
    }

    async function playMusic() {
      const attempt = ++musicAttempt;
      try {
        const elapsed = (performance.now() - startTime) / 1000;
        if (elapsed >= music.duration) return;
        music.currentTime = elapsed;
        await music.play();
        if (attempt === musicAttempt) musicButton.setAttribute('aria-pressed', 'true');
      } catch {
        if (attempt === musicAttempt) musicButton.setAttribute('aria-pressed', 'false');
      }
    }

    skipButton.onclick = finish;
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') finish();
    }, { signal: events.signal });

    musicButton.hidden = false;
    musicButton.addEventListener('click', () => {
      if (music.paused) playMusic();
      else stopMusic();
    }, { signal: events.signal });
    music.addEventListener('ended', stopMusic, { signal: events.signal });
    music.addEventListener('error', () => {
      musicButton.hidden = true;
    }, { signal: events.signal });
    if (music.error) musicButton.hidden = true;
    else playMusic();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function showFallback() {
      filmEvents.abort();
      splash.classList.remove('splash-film', 'splash-film-finished');
      splash.querySelector('.splash-caption').textContent = '';
    }

    const script = document.createElement('script');
    script.src = './three-r128.min.js';
    script.addEventListener('load', () => {
      if (performance.now() - startTime > 1800 || !window.THREE) return;
      try {
        splash.classList.add('splash-film');
        playChessFilm(window.THREE, splash, filmEvents.signal, finish, showFallback);
        clearTimeout(finishTimer);
        finishTimer = setTimeout(finish, 9300);
      } catch {
        showFallback();
      }
    }, { signal: events.signal });
    events.signal.addEventListener('abort', () => script.remove(), { once: true });
    document.head.append(script);
  };

  // The supplied chess scene runs inside the splash and owns its renderer.
  function playChessFilm(THREE, splash, signal, onEnd, onUnavailable) {
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);

    /* ---------- scene ---------- */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const stage = splash.querySelector('.splash-art');
    const canvas = renderer.domElement;
    let animationFrame;
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(animationFrame);
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    }, { once: true });
    canvas.addEventListener('webglcontextlost', onUnavailable, { signal });
    stage.append(canvas);
    const scene=new THREE.Scene();
    scene.background=new THREE.Color(0x030303); scene.fog=new THREE.FogExp2(0x030303,.055);
    const lin=c=>new THREE.Color(c).convertSRGBToLinear();
    // a virtual photo studio, used only for realistic reflections
    const studio=new THREE.Scene();studio.background=new THREE.Color(0x020202);
    [[0,9,0,8,8,3,0xfff1dc],[-9,3,2,1.5,7,5,0xffd2a0],[9,4,-3,1,8,4,0xbcd4ff],[0,3,-10,10,1,2,0xffffff],[3,2,10,4,3,.6,0xffe8c8]].forEach(([x,y,z,w,h,i,c])=>{
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:lin(c).multiplyScalar(i),side:THREE.DoubleSide}));
      m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m);});
    const generator = new THREE.PMREMGenerator(renderer);
    const environment = generator.fromScene(studio, .04);
    generator.dispose();
    studio.children.forEach(object => {
      object.geometry.dispose();
      object.material.dispose();
    });
    scene.environment = environment.texture;
    signal.addEventListener('abort', () => environment.dispose(), { once: true });
    const camera=new THREE.PerspectiveCamera(27,1,.5,80);
    function resize() {
      const { clientWidth: width, clientHeight: height } = stage;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize, { signal });
    resize();

    const amb=new THREE.HemisphereLight(0x9fb0cc,0x1a0f06,0); scene.add(amb);
    const key=new THREE.SpotLight(0xffd9a0,0,60,.6,.6,1); key.position.set(6,13,7); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-.0005; scene.add(key,key.target);
    const rim=new THREE.DirectionalLight(0xaac4ff,0); rim.position.set(-7,5,-9); scene.add(rim);
    const spot=new THREE.SpotLight(0xfff0d0,0,30,.22,.8,1); spot.position.set(0,9,6); scene.add(spot,spot.target);

    /* ---------- wood, board and table ---------- */
    function wood(base,grain,strength,lines){
      const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
      g.fillStyle=base;g.fillRect(0,0,512,512);
      for(let i=0;i<lines;i++){const x=Math.random()*540-14,w=.4+Math.random()*3.5,a=Math.random()*9,ph=Math.random()*6;
        g.strokeStyle=grain;g.globalAlpha=Math.random()*strength;g.lineWidth=w;g.beginPath();
        for(let y=0;y<=512;y+=16){const px=x+Math.sin(y*.012+ph)*a;y?g.lineTo(px,y):g.moveTo(px,y);}g.stroke();}
      g.globalAlpha=.09;for(let i=0;i<9000;i++){g.fillStyle=i%2?'#000':'#fff';g.fillRect(Math.random()*512,Math.random()*512,1,2+Math.random()*5);}
      const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
    }
    const maple=wood('#cfa56c','#7a4f22',.3,170), walnut=wood('#4a2a18','#140904',.6,190),
          boxwood=wood('#d8b77f','#8a5a26',.26,120), ebony=wood('#17120f','#4a3426',.35,110);
    const varnish=(map,rough,coat=1)=>new THREE.MeshPhysicalMaterial({map,roughness:rough,metalness:0,clearcoat:coat,clearcoatRoughness:.12,envMapIntensity:.55});
    const mesh=(g,m,parent=scene)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
    for(let f=0;f<8;f++)for(let r=0;r<8;r++){
      const t=((f+r)%2?maple:walnut).clone();t.needsUpdate=true;t.repeat.set(.45,.45);t.offset.set(Math.random(),Math.random());
      mesh(new THREE.BoxGeometry(.998,.2,.998),varnish(t,.38,.6)).position.set(f-3.5,-.1,3.5-r);}
    const frame=walnut.clone();frame.needsUpdate=true;frame.repeat.set(3,3);
    mesh(new THREE.BoxGeometry(9.2,.36,9.2),varnish(frame,.3)).position.y=-.23;
    const inlay=new THREE.MeshStandardMaterial({color:lin(0xb89650),roughness:.3,metalness:1});
    [[0,4.08,8.2,.03],[0,-4.08,8.2,.03],[4.08,0,.03,8.2],[-4.08,0,.03,8.2]].forEach(a=>mesh(new THREE.BoxGeometry(a[2],.02,a[3]),inlay).position.set(a[0],-.052,a[1]));
    const table=walnut.clone();table.needsUpdate=true;table.repeat.set(6,6);
    const tm=mesh(new THREE.PlaneGeometry(50,50),new THREE.MeshStandardMaterial({map:table,roughness:.95,envMapIntensity:.08}));tm.rotation.x=-Math.PI/2;tm.position.y=-.42;tm.material.color.setScalar(.35);
    // soft contact shadow under every piece
    const sc=document.createElement('canvas');sc.width=sc.height=128;const sg=sc.getContext('2d'),gr=sg.createRadialGradient(64,64,20,64,64,64);
    gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=gr;sg.fillRect(0,0,128,128);
    const contact=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false});

    /* ---------- pieces (turned wood, drawn in code) ---------- */
    // L = straight cut, C = curve [controlX,controlY,x,y]
    const BASE=[['L',0,0],['L',.34,0],['C',.39,0,.39,.04],['C',.39,.08,.34,.09],['L',.34,.12],['C',.37,.16,.29,.18],['L',.26,.2]];
    const collar=(y,r)=>[['L',r,y],['C',r+.04,y+.03,r,y+.06],['L',r*.6,y+.08]];
    const TOP={
     p:[['C',.12,.28,.11,.46],...collar(.47,.19),['L',.09,.57],['C',.19,.62,.17,.71],['C',.15,.83,0,.83]],
     r:[['C',.19,.3,.19,.6],...collar(.6,.25),['L',.21,.69],['L',.27,.73],['L',.27,.82],['L',0,.82]],
     n:[['C',.3,.22,.27,.27],['L',.27,.31],['L',0,.31]],
     b:[['C',.12,.32,.11,.66],...collar(.66,.22),['L',.1,.76],['C',.22,.86,.14,1],['C',.1,1.1,.03,1.14],['L',0,1.14]],
     q:[['C',.11,.4,.12,.88],...collar(.88,.23),['L',.13,.98],['C',.15,1.1,.26,1.25],['L',.22,1.26],['C',.14,1.2,.08,1.31],['L',0,1.32]],
     k:[['C',.12,.4,.13,.93],...collar(.93,.24),['L',.14,1.03],['C',.17,1.15,.25,1.3],['C',.18,1.33,.07,1.36],['L',.07,1.39],['L',0,1.39]]};
    function lathe(list){
      const out=[new THREE.Vector2(0,0)];let prev=out[0];
      list.forEach(c=>{const end=new THREE.Vector2(c[c.length-2],c[c.length-1]);
        if(c[0]==='C')new THREE.QuadraticBezierCurve(prev,new THREE.Vector2(c[1],c[2]),end).getPoints(10).slice(1).forEach(v=>out.push(v));
        else out.push(end);
        out.push(end.clone());prev=end;});   // doubled point = sharp edge
      return new THREE.LatheGeometry(out,72);
    }
    function horse(){
      const s=new THREE.Shape();
      s.moveTo(-.21,0);s.lineTo(.2,0);s.bezierCurveTo(.24,.16,.2,.3,.06,.42);s.quadraticCurveTo(.16,.43,.24,.37);
      s.quadraticCurveTo(.33,.31,.38,.4);s.quadraticCurveTo(.42,.48,.35,.54);s.bezierCurveTo(.25,.6,.17,.67,.12,.75);
      s.lineTo(.09,.92);s.lineTo(.02,.8);s.lineTo(-.04,.89);s.lineTo(-.07,.76);s.bezierCurveTo(-.29,.66,-.31,.3,-.21,0);
      const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.035,bevelThickness:.06,bevelSegments:8,curveSegments:32});
      g.translate(0,0,-.07);
      const a=g.attributes.position;   // thick neck, slim muzzle and ears
      for(let i=0;i<a.count;i++){const y=a.getY(i),x=a.getX(i);a.setZ(i,a.getZ(i)*(1.45-.55*Math.min(y/.9,1)-Math.max(0,x-.1)*.9));}
      g.computeVertexNormals();return g;
    }
    const felt=new THREE.MeshStandardMaterial({color:lin(0x0e3b24),roughness:1});
    function makePiece(type,white){
      const t=(white?boxwood:ebony).clone();t.needsUpdate=true;t.offset.set(Math.random(),Math.random());
      const m=varnish(t,white?.36:.26);
      const g=new THREE.Group(), add=(geo,x=0,y=0,z=0,mat=m)=>{const o=mesh(geo,mat,g);o.position.set(x,y,z);return o;};
      add(lathe(BASE.concat(TOP[type])));
      add(new THREE.CylinderGeometry(.37,.37,.02,48),0,.008,0,felt);
      if(type==='r')for(let i=0;i<6;i++){const sh=new THREE.CylinderGeometry(.27,.27,.12,10,1,false,i*Math.PI/3,Math.PI/4.4);
        add(sh,0,.87);}
      if(type==='b'){add(new THREE.SphereGeometry(.055,24,16),0,1.18);add(new THREE.BoxGeometry(.025,.2,.34),.04,.96,0,felt).rotation.z=.5;}
      if(type==='q'){for(let i=0;i<10;i++){const a=i*Math.PI/5;add(new THREE.SphereGeometry(.036,16,12),Math.sin(a)*.24,1.27,Math.cos(a)*.24);}add(new THREE.SphereGeometry(.07,24,16),0,1.37);}
      if(type==='k'){add(new THREE.BoxGeometry(.07,.28,.07),0,1.52);add(new THREE.BoxGeometry(.22,.07,.07),0,1.55);}
      if(type==='n'){add(horse(),0,.3);g.rotation.y=white?Math.PI/2:-Math.PI/2;
        [-1,1].forEach(z=>add(new THREE.SphereGeometry(.025,12,8),.16,.97,z*.095,felt));}
      const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),contact);sh.rotation.x=-Math.PI/2;sh.position.y=.004;g.add(sh);
      scene.add(g);return g;
    }
    const sq=s=>V(s.charCodeAt(0)-97-3.5,0,3.5-(s[1]-1));
    const pieces={};
    function setup(){
      [...'rnbqkbnr'].forEach((t,i)=>{const f='abcdefgh'[i];
        [[f+1,t,true],[f+2,'p',true],[f+7,'p',false],[f+8,t,false]].forEach(([s,type,w])=>{const p=makePiece(type,w);p.position.copy(sq(s));pieces[s]=p;});});
    }

    /* ---------- dust, debris ---------- */
    const dustGeo=new THREE.BufferGeometry(), dp=[];
    for(let i=0;i<500;i++)dp.push((Math.random()-.5)*18,Math.random()*7,(Math.random()-.5)*18);
    dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));
    const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffd477,size:.018,transparent:true,opacity:.35}));scene.add(dust);
    const debris=[];
    function knock(p){
      debris.push({d:p,v:V(1.6+Math.random(),2.2,(Math.random()-.5)*2),life:1.6});
    }

    /* ---------- animation engine ---------- */
    const tweens = [];
    let shake = 0, slow = 1;
    const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    function tween(dur,fn){return new Promise(res=>tweens.push({t:0,dur,fn,res}));}
    const wait=s=>tween(s,()=>{});
    const camPos=V(0,6,12),camAt=V(0,0,0);
    function shot(p,a,dur){const p0=camPos.clone(),a0=camAt.clone(),p1=V(...p),a1=V(...a);
      if(!dur){camPos.copy(p1);camAt.copy(a1);return Promise.resolve();}
      return tween(dur,t=>{camPos.lerpVectors(p0,p1,ease(t));camAt.lerpVectors(a0,a1,ease(t));});}
    function lights(k,a,r,s,dur){const v=[key.intensity,amb.intensity,rim.intensity,spot.intensity],to=[k,a,r,s];
      return tween(dur,t=>[key,amb,rim,spot].forEach((l,i)=>l.intensity=v[i]+(to[i]-v[i])*t));}
    const caption = splash.querySelector('.splash-caption');
    function say(text) {
      caption.classList.remove('on');
      void caption.offsetWidth;
      caption.textContent = text;
      caption.classList.toggle('on', Boolean(text));
    }

    async function move(from,to,high){
      const p=pieces[from],victim=pieces[to],a=sq(from),b=sq(to),h=high||.35;
      delete pieces[from];pieces[to]=p;
      await tween(.5,t=>{const e=ease(t);p.position.lerpVectors(a,b,e);p.position.y=Math.sin(Math.PI*e)*h;});
      shake=.07;
      if(victim){knock(victim);shake=.3;}
    }

    /* ---------- cinematic sequence ---------- */
    function place(from,to){const p=pieces[from];delete pieces[from];if(pieces[to])scene.remove(pieces[to]);pieces[to]=p;p.position.copy(sq(to));}
    async function film(){
      setup();
      key.intensity=amb.intensity=rim.intensity=0;
      spot.target.position.copy(sq('e1'));spot.position.set(1.5,7,5.5);

      // 1. king in the spotlight
      shot([1.8,1.3,6.8],[.5,.9,3.5]);lights(0,.05,.5,2.2,.6);say('ONE BOARD.');
      await shot([-.4,1.7,6.2],[.5,.8,3.5],1.5);

      // 2. fast sweep past the armies
      lights(1.1,.05,.5,0,.3);say('TWO ARMIES.');
      shot([-6,1.7,5],[-1,.4,3]);await shot([5,2.1,5.2],[1,.3,2.6],1.4);

      // 3. the strike (jump to the winning position)
      [['e2','e4'],['e7','e5'],['f1','c4'],['b8','c6'],['d1','h5'],['g8','f6']].forEach(m=>place(...m));
      say('ONE MOVE.');lights(1,.04,.8,0,.3);
      shot([6,4.5,3],[1,.3,-1.5]);await shot([4,2.4,0],[1.2,.6,-2.8],1.1);
      say('');await move('h5','f7',1.8);

      // 4. the king falls in slow motion
      say('CHECKMATE.');
      const king=pieces.e8,x=king.position.x,z=king.position.z;
      shot([-1.8,2.3,-.8],[.8,.4,-3.5],.6);slow=.6;
      await tween(.8,t=>{const a=t*t*Math.PI/2.15;king.rotation.z=a;king.position.set(x-Math.sin(a)*.3,Math.sin(a)*.3,z);});
      slow=1;shake=.35;await wait(.4);

      // 5. logo
      say('');
      splash.classList.add('splash-film-finished');
      lights(1,.05,.6,0,.6);shot([0,4.5,11],[0,1.6,0],1.5);
      await wait(2);
      onEnd();
    }

    /* ---------- film camera: lens blur, grain and colour ---------- */
    function makeFilmCamera() {
      if (!renderer.capabilities.isWebGL2) {
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        return () => renderer.render(scene, camera);
      }

      const type = renderer.extensions.has('EXT_color_buffer_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
      const rt = new THREE.WebGLRenderTarget(1, 1, { type });
      rt.depthTexture=new THREE.DepthTexture();rt.depthTexture.type=THREE.UnsignedIntType;
      const post=new THREE.ShaderMaterial({uniforms:{tex:{value:rt.texture},dep:{value:rt.depthTexture},res:{value:new THREE.Vector2()},
        focus:{value:8},time:{value:0},near:{value:camera.near},far:{value:camera.far}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D tex,dep;uniform vec2 res;uniform float focus,time,near,far;
      float dist(vec2 p){float z=texture2D(dep,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
      float coc(float d){return clamp(abs(d-focus)/d*3.2,0.,1.)*res.y*.016;}
      void main(){
        float d=dist(v),r=coc(d);vec3 sum=texture2D(tex,v).rgb;float w=1.;
        for(int i=1;i<16;i++){
          float a=float(i)*2.39996,k=sqrt(float(i)/16.);vec2 dir=vec2(cos(a),sin(a))*k/res;
          vec2 q=v+dir*res.y*.016;float qd=dist(q),qr=coc(qd);if(qd>d)qr=min(qr,r);
          float m=smoothstep(k*res.y*.016-1.5,k*res.y*.016+1.5,qr);
          sum+=mix(sum/w,texture2D(tex,q).rgb,m);w+=1.;
        }
        vec3 c=sum/w*.62;
        c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
        c=pow(c,vec3(1./2.2));
        c*=1.-.55*pow(length(v-.5)*1.25,2.5);
        c+=(fract(sin(dot(v*res+fract(time)*91.7,vec2(12.9898,78.233)))*43758.5453)-.5)*.045;
        gl_FragColor=vec4(c,1.);
      }`,depthTest:false,depthWrite:false});
      const quad = new THREE.Scene();
      const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const plane = new THREE.PlaneGeometry(2, 2);
      quad.add(new THREE.Mesh(plane, post));
      const size = new THREE.Vector2();
      function sizeRT() {
        renderer.getDrawingBufferSize(size);
        rt.setSize(size.x, size.y);
        post.uniforms.res.value.copy(size);
      }
      window.addEventListener('resize', sizeRT, { signal });
      signal.addEventListener('abort', () => {
        rt.dispose();
        post.dispose();
        plane.dispose();
      }, { once: true });
      sizeRT();

      return now => {
        post.uniforms.focus.value = camera.position.distanceTo(camAt);
        post.uniforms.time.value = now;
        renderer.setRenderTarget(rt);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(quad, qcam);
      };
    }

    const render = makeFilmCamera();

    /* ---------- loop ---------- */
    const clock=new THREE.Clock();
    function loop(){
      const raw=Math.min(clock.getDelta(),.25),dt=raw*slow,now=clock.elapsedTime;
      for(const w of tweens.slice()){
        w.t+=dt;const t=Math.min(w.t/w.dur,1);w.fn(t);
        if(t===1){tweens.splice(tweens.indexOf(w),1);w.res();}
      }
      for(let i=debris.length-1;i>=0;i--){const o=debris[i];o.v.y-=9*dt;o.d.position.addScaledVector(o.v,dt);o.d.rotation.x+=6*dt;o.d.rotation.y+=4*dt;
        if(o.d.position.y<.04){o.d.position.y=.04;o.v.multiplyScalar(.5);o.v.y=Math.abs(o.v.y);}
        if((o.life-=dt)<0){scene.remove(o.d);debris.splice(i,1);}}
      dust.rotation.y+=dt*.02;

      // Pull back to keep pieces in frame on portrait displays.
      const far=1.12*Math.max(1,Math.pow(1.3/camera.aspect,.6));
      camera.position.copy(camPos).sub(camAt).multiplyScalar(far).add(camAt);
      camera.position.x+=(Math.random()-.5)*shake;
      camera.position.y+=(Math.random()-.5)*shake;
      // gentle hand-held movement
      camera.position.x+=Math.sin(now*1.7)*.018+Math.sin(now*3.1)*.008;camera.position.y+=Math.sin(now*2.3)*.012;
      camera.lookAt(camAt);shake*=.9;
      render(now);
      animationFrame = requestAnimationFrame(() => {
        try {
          loop();
        } catch {
          onUnavailable();
        }
      });
    }

    film().catch(onUnavailable);
    loop();
  }
})();
