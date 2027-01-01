import { theme } from './scene.js?v=__DECK_VERSION__';
import { mountScene, createCardMaterials, updateGrating } from './tarot-engine-c2.js?v=__DECK_VERSION__';
const q = (s) => document.querySelector(s),
  cover = q('.cover'),
  stage = q('.stage'),
  opener = q('#spread'),
  menu = q('#choices'),
  back = q('#return'),
  links = [...menu.querySelectorAll('a')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  mix = (a, b, x) => a + (b - a) * x;
// Opening, focus, and departure are driven by the same frame loop as the foil.
let target = false,
  hover = -1,
  chosen = -1,
  run = 0,
  depart = 0,
  fall = false,
  nav;
const focus = [0, 0, 0],
  keyfocus = () => links.indexOf(document.activeElement);
let refreshStill;
function toggle(open, keyboard = false) {
  if (chosen !== -1) return;
  target = open;
  if (reduced.matches) refreshStill?.();
  hover = -1;
  opener.setAttribute('aria-expanded', open);
  cover.classList.toggle('choosing', open);
  menu.inert = !open;
  opener.inert = open;
  if (open && keyboard) links[1].focus({ preventScroll: true });
  if (!open && keyboard) opener.focus({ preventScroll: true });
}
opener.onclick = (e) => toggle(true, e.detail === 0);
back.onclick = () => toggle(false, true);
window.addEventListener('keydown', (e) => {
  if (!target || !q('#c2-index').hidden) return;
  if (e.key === 'Escape') {
    if (chosen !== -1) resetExit();
    else toggle(false, true);
  }
  if (keyfocus() !== -1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    links[(keyfocus() + (e.key === 'ArrowLeft' ? 2 : 1)) % 3].focus({ preventScroll: true });
  }
});
links.forEach((a, i) => {
  a.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') hover = i;
  };
  a.onpointerleave = () => {
    if (hover === i) hover = -1;
  };
  a.onfocus = () => (hover = i);
  a.onblur = () => (hover = -1);
  a.onclick = (e) => {
    if (run < 0.8 && !reduced.matches && !fall && e.detail > 0) {
      e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0 || reduced.matches || fall) return;
    e.preventDefault();
    if (chosen !== -1) return;
    startExit(i);
  };
});
const incoming = document.createElement('div');
incoming.id = 'arrival';
incoming.setAttribute('aria-hidden', 'true');
cover.appendChild(incoming);
const chapters = ['03', '02', '04'];
// Align the incoming heading with the destination while the live chapter loads.
function startExit(i) {
  chosen = i;
  depart = 0;
  cover.classList.add('departing');
  cover.style.setProperty('--rise', '0');
  incoming.innerHTML =
    '<div class="page-head"><p class="eyebrow">Tab ' +
    chapters[i] +
    '</p><h1></h1>' +
    (i === 1
      ? '<p class="research-lede">What do people understand from the cues we give them? I study that question through experiments, think-aloud sessions and game design.</p>'
      : '') +
    '</div><div class="intro-band"><span class="group-label">' +
    ['Featured Work', 'Selected Research', '2D'][i] +
    '</span></div>';
  incoming.querySelector('h1').textContent = links[i].textContent;
  nav = setTimeout(() => location.assign(links[i].href), 1420);
}
function resetExit() {
  clearTimeout(nav);
  chosen = -1;
  depart = 0;
  cover.classList.remove('departing');
  incoming.replaceChildren();
  cover.style.setProperty('--rise', '0');
}
window.addEventListener('pagehide', resetExit);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) resetExit();
});
window.addEventListener(
  'wheel',
  (e) => {
    if (chosen !== -1 && Math.abs(e.deltaY) > 12) resetExit();
  },
  { passive: true },
);
window.addEventListener(
  'scroll',
  () => {
    if (target && scrollY > cover.offsetHeight * 0.33) toggle(false);
  },
  { passive: true },
);
const lines = [
  ['Digital &', 'tabletop games'],
  ['Psychology &', 'game studies'],
  ['Illustration &', '3D modeling'],
];
const names = [['Game', 'Design'], ['Research'], ['2D & 3D', 'Art']];
for (const [i, a] of links.entries()) {
  a.setAttribute('aria-label', a.textContent + ' — ' + lines[i].join(' '));
  a.dataset.caption = lines[i].join(' ');
}
const fontsReady = Promise.allSettled([
  document.fonts.load('600 100px Cormorant'),
  document.fonts.load('400 78px Grenze'),
]);
function labels(THREE, i, compact = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1994;
  const ctx = c.getContext('2d');
  function paint() {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(512, 787);
    ctx.scale(1, 0.74);
    const halo = ctx.createRadialGradient(0, 0, 30, 0, 0, 479);
    halo.addColorStop(0, 'rgba(6,11,18,.83)');
    halo.addColorStop(0.55, 'rgba(8,12,17,.63)');
    halo.addColorStop(1, 'rgba(5,10,12,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-512, -512, 1024, 1024);
    ctx.restore();
    ctx.fillStyle = '#fff2d1';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    const title = names[i],
      size = title.length === 1 ? 218 : 224;
    ctx.font = '600 ' + size + 'px Cormorant,serif';
    title.forEach((line, j) =>
      ctx.fillText(line, 512, title.length === 1 ? 854 : 742 + j * 191, compact ? 875 : 838),
    );
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#261909';
    if (compact) {
      ctx.font = '600 173px Cormorant,serif';
      ctx.fillText(['III', 'II', 'IV'][i], 512, 1711);
    } else {
      ctx.font = '400 104px Grenze,serif';
      lines[i].forEach((line, j) => ctx.fillText(line, 512, 1660 + j * 98, 761));
    }
  }
  paint();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  fontsReady.then(() => {
    paint();
    tex.needsUpdate = true;
  });
  const ink = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1, 1476 / 758), ink);
  tag.position.z = 0.012;
  tag.renderOrder = 2;
  return tag;
}
// Each card uses one burn mask for the gilded face, bevel, lettering and flying embers.
const fireField = `
float hsh(vec2 s){vec3 p=fract(s.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noiseF(vec2 v){vec2 i=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}
float field(vec2 p,float seed){
 vec2 s=p+vec2(15.82*seed,-.44*seed);
 float n=noiseF(s*4.2)*.3+noiseF(s*10.)*.125+noiseF(s*28.)*.068+noiseF(s*71.)*.035+noiseF(s*155.)*.018;
 float d=min(.5-abs(p.x),.974-abs(p.y));
 return n+.31*(p.y+.974)+.37*d+.065*sin(4.*p.x+seed);
}
`;
function fireMaterial(mat, params, isInk = false) {
  const prior = mat.onBeforeCompile,
    program = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => program + '-embers-' + isInk;
  mat.onBeforeCompile = function (shader, r) {
    prior.call(this, shader, r);
    Object.assign(shader.uniforms, params);
    shader.vertexShader =
      'varying vec2 vPaper;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaper=position.xy;');
    shader.fragmentShader =
      'varying vec2 vPaper; uniform float uFire,uInk,uSeed;\n' +
      fireField +
      '\n' +
      shader.fragmentShader
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
    float burn=1.;
    if(uFire>0.0){ burn=field(vPaper,uSeed)-uFire*1.55; if(burn<0.)discard; }`,
        )
        .replace(
          '#include <opaque_fragment>',
          (isInk
            ? `
    float lead= vPaper.y>-.43 ? (.46-.27*vPaper.y+.24*vPaper.x) : (.85-.4*(vPaper.y+.65)+.07*vPaper.x);
    float inkDelta=uInk-lead-.049*noiseF(vPaper*25.);
    diffuseColor.a*=smoothstep(-.1,.095,inkDelta)*smoothstep(.025,.09,burn);
    if(vPaper.y>-.43)outgoingLight+=vec3(1.,.52,.12)*1.48*exp(-abs(inkDelta-.03)*19.);
   `
            : `
    if(burn<.145){
     float f=exp(-burn*48.);
     outgoingLight=outgoingLight*smoothstep(.034,.135,burn)+vec3(1.,.145,.012)*4.*f+vec3(1.,.71,.25)*5.5*f*f*f;
    }`) + '\n#include <opaque_fragment>',
        );
  };
}
function embers(THREE, mesh, params) {
  // Emit from the exact instant the ragged burn edge reaches each point.
  let seed = params.uSeed.value * 125 + 310;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = new Float32Array(3 * 760),
    seeds = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = rand() - 0.5;
    pos[i + 1] = (rand() - 0.5) * 1.938;
    pos[i + 2] = 0.025;
    seeds.set([rand(), rand(), rand()], i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
  const m = new THREE.ShaderMaterial({
    uniforms: params,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader:
      fireField +
      `
   attribute vec3 seed;uniform float uFire,uSeed;varying float alpha,hot;
   void main(){
    float life=uFire*1.55-field(position.xy,uSeed);
    float age=max(life,0.);hot=seed.x;
    alpha=step(0.,life)*(1.-smoothstep(.01,.19+seed.z*.65,age));
    vec3 p=position;
    p.y+=(.33+seed.z*1.9)*age+age*age*.9;
    p.x+=age*(seed.y-.5)*1.9+.055*sin(age*13.+seed.x*10.)*smoothstep(0.,.12,age);
    p.z+=age*(seed.x+.45);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=(1.9+4.*pow(seed.x,3.))*alpha;
   }`,
    fragmentShader: `varying float alpha,hot;
    void main(){vec2 u=gl_PointCoord-.5;u.x*=1.35;float d=dot(u,u);
    gl_FragColor=vec4(mix(vec3(1.,.17,.012),vec3(1.,.68,.23),hot)*2.2,alpha*exp(-d*12.));}`,
  });
  const cloud = new THREE.Points(g, m);
  cloud.frustumCulled = false;
  cloud.renderOrder = 4;
  cloud.visible = false;
  mesh.add(cloud);
  return cloud;
}

const stack = [
  [-0.139, 0.104, -0.05, 0.173],
  [0, 0, 0, -0.042],
  [0.09, -0.077, -0.106, -0.103],
];
// The prompt is part of the front card. The existing Explore work button
// already covers the whole stack and handles taps, clicks and keyboard input.
function coverPrompt(THREE) {
  const touch = matchMedia('(pointer: coarse)');
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  function paint() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.font = '600 146px Cormorant, serif';
    ctx.fillStyle = '#352515';
    ctx.fillText(touch.matches ? 'Tap here' : 'Click here', 384, 141, 707);
    map.needsUpdate = true;
    if (reduced.matches) refreshStill?.();
  }
  paint();
  fontsReady.then(paint);
  touch.addEventListener('change', paint);
  const ink = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  const prompt = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), ink);
  prompt.position.set(0, -0.666, 0.012);
  prompt.renderOrder = 2;
  return prompt;
}
function augment(ctx) {
  const { THREE, rig, cardPivot, camera, renderer, cardUniforms } = ctx;
  const orig = theme.extras(ctx),
    main = cardPivot.children[0],
    mat = main.material[0];
  const maps = mat.iridescenceMap
    ? { base: mat.map.image, surface: mat.roughnessMap.image, foil: mat.iridescenceMap.image }
    : null;
  const prompt = coverPrompt(THREE);
  main.add(prompt);
  const key = ctx.scene.children.find((x) => x.isSpotLight);
  const motes = ctx.scene.children.find((x) => x.isPoints && x.material.uniforms?.uMode?.value === 2);
  let spotlight = 0;
  const fan = links.map((link, i) => {
    let mesh = main,
      uniforms = null;
    if (i !== 1) {
      const built = createCardMaterials(mat.map.image, renderer, theme, maps);
      uniforms = built.uniforms;
      mesh = new THREE.Mesh(main.geometry, built.materials);
      rig.add(mesh);
      mesh.visible = false;
    }
    const ink = labels(THREE, i),
      number = labels(THREE, i, true);
    mesh.add(ink, number);
    ink.visible = number.visible = false;
    const light = i === 1 ? null : new THREE.SpotLight(0xeef3f6, 0, 0, 0.15, 0.9, 0);
    if (light) {
      ctx.scene.add(light);
      light.target = mesh;
    }
    const fx = { uFire: { value: 0 }, uInk: { value: 0 }, uSeed: { value: 1 + i } };
    for (const material of mesh.material) fireMaterial(material, fx);
    for (const tag of [ink, number]) fireMaterial(tag.material, fx, true);
    const ash = embers(THREE, mesh, fx);
    return { mesh, uniforms, ink, number, light, link, fx, ash };
  });
  const projected = new THREE.Vector3();
  let last = performance.now();
  return {
    update(st, k, t, dt) {
      orig.update(st, k, t, dt);
      const now = performance.now();
      dt = Math.min(chosen === -1 ? 0.12 : 1.42, (now - last) / 1000);
      last = now;
      run = reduced.matches ? 0 : clamp(run + ((target ? 1 : -1) * dt) / 0.74);
      // Leave the plaque clear before the chapter descriptions appear.
      prompt.material.opacity = reduced.matches
        ? Number(!target)
        : smooth((t - theme.intro.revealEnd) / 0.3) * (1 - smooth(run / 0.2));
      prompt.visible = prompt.material.opacity > 0;
      cardPivot.rotation.z += stack[1][3];
      const motion = cardPivot.rotation.clone(),
        base = cardPivot.position.clone();
      const stackQuat = cardPivot.quaternion.clone();
      if (run === 0) {
        focus.fill(0);
        spotlight = 0;
        orig.beam.position.x = 0.1;
        orig.pool.position.x = 0;
        key.position.x = 0.2;
        key.target.position.x = 0;
        if (motes) motes.material.uniforms.uDustX.value = 0;
        for (const a of fan) {
          a.fx.uFire.value = 0;
          a.ash.visible = false;
        }
        for (let i of [0, 2]) {
          const side = i - 1,
            { mesh, light, uniforms, ink, number } = fan[i];
          mesh.visible = true;
          ink.visible = number.visible = false;
          light.intensity = 0;
          mesh.position
            .set(...stack[i].slice(0, 3))
            .applyQuaternion(stackQuat)
            .add(base);
          mesh.quaternion.copy(stackQuat);
          mesh.rotateZ(stack[i][3] - stack[1][3]);
          mesh.scale.setScalar(1);
          uniforms.uReveal.value = cardUniforms.uReveal.value;
          uniforms.uGlow.value = cardUniforms.uGlow.value;
          uniforms.uSweep.value = -3;
          mesh.updateWorldMatrix(true, false);
          updateGrating(uniforms, mesh, camera);
        }
        fan[1].ink.visible = fan[1].number.visible = false;
        return;
      }
      const u = smooth(run),
        aspect = st.aspect,
        small = aspect <= 1 || innerWidth <= 760;
      const h = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / rig.scale.x;
      const w = h * aspect,
        spacing = Math.min(h * 0.39, w * (small ? 0.305 : 0.283)),
        size = Math.min(h * (small && w / h < 0.89 ? 0.185 : 0.251), spacing * (small ? 0.834 : 0.784));
      const y = (0.5 - (small ? 0.425 : 0.465)) * h - (rig.position.y - 0.18) / rig.scale.x;
      depart = chosen === -1 ? 0 : Math.min(1.42, depart + dt);
      const ex = smooth((depart - 0.18) / 0.62),
        risePage = smooth((depart - 0.57) / 0.76);
      if (chosen !== -1) {
        cover.style.setProperty('--rise', risePage.toFixed(5));
        cover.style.setProperty('--nav', smooth((depart - 0.91) / 0.34));
      }
      const aim = chosen === -1 ? hover : chosen;
      const goal = (aim < 0 ? 0 : aim - 1) * spacing * rig.scale.x * u * (1 - ex);
      spotlight = mix(spotlight, goal, 1 - Math.exp(-13 * dt));
      orig.beam.position.x = 0.1 + spotlight;
      orig.pool.position.x = spotlight;
      key.position.x = 0.2 + spotlight;
      key.target.position.x = spotlight;
      key.target.updateMatrixWorld();
      if (motes) motes.material.uniforms.uDustX.value = spotlight;
      orig.beam.material.uniforms.uA.value *= 1 + u * 0.42;
      orig.pool.material.uniforms.uA.value *= 1 + u * 0.42;
      camera.updateMatrixWorld();
      for (const [i, { mesh, uniforms, link, ink, number, light, fx, ash }] of fan.entries()) {
        const side = i - 1,
          group = side ? mesh : cardPivot;
        const lift = (focus[i] = mix(focus[i], aim === i ? 1 : 0, 1 - Math.exp(-14 * dt)));
        const picked = chosen === i,
          slide = side * spacing * (u + 0.05 * Math.sin(Math.PI * u));
        const rise = lift * 0.04 * h;
        group.visible = true;
        group.position.x = slide * (picked ? 1 - ex : 1);
        group.position.y =
          mix(
            Math.sin(0.45 * t) * 0.03,
            y +
              rise -
              0.023 * h * Math.abs(side) +
              0.018 * h * Math.sin(t * 0.85 + i) +
              0.06 * h * Math.sin(Math.PI * u) * Math.abs(side),
            u,
          ) + (picked ? h * risePage * 0.96 : 0);
        group.position.z =
          (side ? -0.04 : 0) + u * (lift * 0.69 - Math.abs(side) * 0.13) + ex * (picked ? 0.28 : -0.21);
        group.scale.setScalar(mix(1, size, u) * (1 + lift * 0.055) * (1 + ex * (picked ? 0.065 : 0)));
        const ry = motion.y,
          rx = motion.x;
        group.rotation.set(
          mix(rx, 0.035 - st.py * 0.19 + 0.055 * Math.sin(t * 0.91 + i), u),
          mix(
            ry,
            -side * 0.18 * (1 - lift) + st.px * 0.29 + 0.16 * Math.sin(t * 0.93 + i * 1.51) + lift * 0.16,
            u,
          ) +
            side * 0.45 * Math.sin(Math.PI * u),
          mix(stack[i][3], -side * 0.095 * (1 - lift) * (1 - ex), u),
        );
        if (side) {
          const closed = new THREE.Vector3(...stack[i].slice(0, 3)).applyQuaternion(stackQuat).add(base);
          group.position.x += closed.x * (1 - u);
          group.position.y += (closed.y - base.y) * (1 - u);
          group.position.z += (closed.z + 0.04) * (1 - u) - 0.58 * Math.sin(Math.PI * u);

          uniforms.uReveal.value = cardUniforms.uReveal.value;
          uniforms.uGlow.value = cardUniforms.uGlow.value;
        }
        const compact = (size / w) * cover.clientWidth < 146;
        link.classList.toggle('tiny', compact);
        ink.visible = !compact;
        number.visible = compact;
        const burn = picked || chosen < 0 ? 0 : Math.max(0, (depart - 0.025 - (i === 0 ? 0 : 0.05)) / 0.75);
        fx.uFire.value = burn;
        ash.visible = burn > 0 && burn < 1.52;
        fx.uInk.value = 1.18 * smooth((run - 0.17 - 0.055 * Math.abs(side)) / 0.76);
        link.style.setProperty('--print', smooth((run - 0.64) / 0.28));
        ink.material.opacity = number.material.opacity = smooth((run - 0.21) / 0.31);
        if (light) {
          light.position.set(group.position.x * rig.scale.x, 5.2, 1.6);
          light.intensity = (2.8 - 2.4 * lift) * smooth((run - 0.48) / 0.52);
        }
        if (uniforms) {
          uniforms.uSweep.value = -3;
          mesh.updateWorldMatrix(true, false);
          updateGrating(uniforms, mesh, camera);
        }
        mesh.updateWorldMatrix(true, false);
        if (!side) updateGrating(cardUniforms, main, camera);
        projected.setFromMatrixPosition(mesh.matrixWorld).project(camera);
        link.style.setProperty('--x', (small ? 50 + ((side * spacing) / w) * 100 : (projected.x + 1) * 50) + '%');
        link.style.setProperty('--y', (small ? 44.5 : (1 - projected.y) * 50) + '%');
        link.style.setProperty('--cw', (100 * size) / w + '%');
        link.style.setProperty('--ch', (100 * size * 1.95) / h + '%');
      }
    },
  };
}
function fallback() {
  fall = true;
  cover.classList.add('flat');
  document.documentElement.classList.remove('tl-driven');
  document.documentElement.classList.add('scene-lit');
  stage.classList.add('no-webgl');
}
mountScene(stage, { ...theme, extras: augment })
  .then((r) => {
    if (!r) fallback();
    else {
      // Reduced motion renders one frame at a time. Refresh when the legend changes.
      refreshStill = () => {
        if (!r.state.visible || document.hidden) return;
        r.stop();
        r.start();
      };
      if (reduced.matches) {
        cover.classList.add('flat');
        document.documentElement.classList.add('scene-lit');
      }
      opener.disabled = false;
    }
  })
  .catch((e) => {
    console.warn(e);
    fallback();
  })
  .finally(() => {
    opener.disabled = false;
  });
reduced.addEventListener('change', () => {
  cover.classList.toggle('flat', reduced.matches || fall);
  if (reduced.matches) document.documentElement.classList.add('scene-lit');
});
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    cover.style.setProperty('--px', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
    cover.style.setProperty('--py', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
  },
  { passive: true },
);
setTimeout(() => document.documentElement.classList.add('scene-lit'), 6000);
