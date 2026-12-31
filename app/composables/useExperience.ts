import * as THREE from 'three'
import { AMPLITUDE, DAMPING, ROTATION, TIERS, damp, followProgress, initialQuality, nextQuality } from '../utils/motion'
import { constellations, morphSegment } from './morph'

/**
 * Moteur de l'expérience WebGL.
 * Découplé de Vue : on l'instancie avec un canvas et une fonction qui fournit
 * la progression de scroll [0..1]. Retourne { dispose } pour le nettoyage.
 *
 * Tout ce qui touche au DOM interactif (Lenis, SplitType, curseur, Atropos)
 * est géré côté composants/plugins, PAS ici — ce module ne fait que la 3D.
 */
export interface ExperienceHandle {
  dispose: () => void
  setMouseScreen: (x: number, y: number) => void
  /** Bascule le rendu entre thème sombre (additif) et clair (normal). */
  setTheme: (theme: 'dark' | 'light') => void
  /** Décale la scène à l'écran (fraction de largeur, négatif = gauche), lissé. */
  setShift: (x: number) => void
  /** Intensité du réseau neuronal (0..1), section IA. */
  setLinks: (x: number) => void
}

export function createExperience(
  canvas: HTMLCanvasElement,
  getProgress: () => number,
  opts: { reducedMotion?: boolean; theme?: 'dark' | 'light'; onFps?: (fps: number) => void; /** Première image rendue. */ onReady?: () => void } = {},
): ExperienceHandle {
  const reduce = opts.reducedMotion ?? false
  let onReady = opts.onReady
  // Réseau neuronal (liens + pulses + halo) : visible seulement quand la page
  // le demande par setLinks (section IA, ordinateur). false le retire partout.
  const NEURAL = true

  // Densité adaptative (mémoire / type de pointeur) — format allégé : ~1500
  // particules par défaut (au lieu de 5000), moins sur mobile / peu de RAM.
  const anyNav = navigator as Navigator & { deviceMemory?: number }
  const COUNT =
    anyNav.deviceMemory && anyNav.deviceMemory <= 4
      ? 1400
      : matchMedia('(pointer:coarse)').matches
        ? 1800
        : 2400

  /* ---- États de forme (nébuleuse → sphère → constellations → grille → tore) ---- */
  const STATES = 5
  const targets: Float32Array[] = []
  for (let s = 0; s < STATES; s++) targets.push(new Float32Array(COUNT * 3))
  const rand = (a: number, b: number) => a + Math.random() * (b - a)
  const grid = Math.ceil(Math.cbrt(COUNT))
  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3
    let r = rand(6, 16), th = Math.random() * Math.PI * 2, ph = Math.acos(rand(-1, 1))
    targets[0][i3] = r * Math.sin(ph) * Math.cos(th)
    targets[0][i3 + 1] = r * Math.sin(ph) * Math.sin(th)
    targets[0][i3 + 2] = r * Math.cos(ph)
    const y = 1 - (i / (COUNT - 1)) * 2, rad = Math.sqrt(1 - y * y), phi = i * 2.399963
    targets[1][i3] = Math.cos(phi) * rad * 9
    targets[1][i3 + 1] = y * 9
    targets[1][i3 + 2] = Math.sin(phi) * rad * 9
    const gx = i % grid, gy = Math.floor(i / grid) % grid, gz = Math.floor(i / (grid * grid))
    const sp = 1.7, off = (grid - 1) * sp / 2
    targets[3][i3] = gx * sp - off
    targets[3][i3 + 1] = gy * sp - off
    targets[3][i3 + 2] = gz * sp - off
    const u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2, R = 9, rr = 3.4
    targets[4][i3] = (R + rr * Math.cos(v)) * Math.cos(u)
    targets[4][i3 + 1] = (R + rr * Math.cos(v)) * Math.sin(u)
    targets[4][i3 + 2] = rr * Math.sin(v)
  }
  targets[2] = constellations(COUNT)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x060810, 0.015)
  const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 300)
  camera.position.set(0, 0, 34)

  const geo = new THREE.InstancedBufferGeometry()
  const base = new THREE.PlaneGeometry(0.17, 0.17)
  geo.index = base.index
  geo.attributes.position = base.attributes.position
  geo.attributes.uv = base.attributes.uv
  const names = ['t0', 't1', 't2', 't3', 't4']
  for (let s = 0; s < STATES; s++)
    geo.setAttribute(names[s], new THREE.InstancedBufferAttribute(targets[s], 3))
  const seed = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) seed[i] = Math.random()
  geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 1))
  geo.instanceCount = COUNT

  const uniforms = {
    uProg: { value: 0 }, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() },
    // Climat par section (C1) : turbulence de la dérive + virage chaud de couleur,
    // lissés vers une cible dérivée de la progression dans la boucle.
    uTurb: { value: 0.2 }, uWarm: { value: 0 },
    // Thème : 1 = sombre (blending additif, couleurs survolténées), 0 = clair
    // (blending normal, teinte approfondie pour rester lisible sur fond clair).
    uDark: { value: 1 },
    uColA: { value: new THREE.Color('#0A2A4A') },
    uColB: { value: new THREE.Color('#00E5C7') },
    uColC: { value: new THREE.Color('#6C4BFF') },
    uColD: { value: new THREE.Color('#FFB347') },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 t0,t1,t2,t3,t4;attribute float seed;
      uniform float uProg,uTime,uTurb;uniform vec2 uMouse;
      varying float vDepth,vSeed,vGlow;varying vec2 vUvq;
      vec3 statePos(float p){float g=p*4.0;int i=int(floor(g));float f=fract(g);f=f*f*(3.0-2.0*f);
        vec3 a,b;if(i==0){a=t0;b=t1;}else if(i==1){a=t1;b=t2;}else if(i==2){a=t2;b=t3;}else{a=t3;b=t4;}return mix(a,b,f);}
      void main(){
        vUvq=uv;
        vec3 ip=statePos(clamp(uProg,0.0,0.999));
        float turb=0.6+uTurb*1.8;
        ip.x+=sin(uTime*0.5+seed*6.28)*0.12*turb;ip.y+=cos(uTime*0.4+seed*6.28)*0.12*turb;
        ip.xy+=uMouse*${AMPLITUDE.pointer.toFixed(2)}*(0.4+seed*0.6);
        vec4 mv=modelViewMatrix*vec4(ip,1.0);vDepth=-mv.z;vSeed=seed;
        float far=smoothstep(20.0,70.0,vDepth);vGlow=far;
        float scale=(1.0+seed*0.6)*(1.0+far*0.8);
        mv.xy+=position.xy*scale;
        gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `
      precision mediump float;
      uniform vec3 uColA,uColB,uColC,uColD;uniform float uWarm,uDark;
      varying float vDepth,vSeed,vGlow;varying vec2 vUvq;
      void main(){
        float rad=length(vUvq-0.5)*2.0;
        // Point net : cœur plein jusqu'à 0.15, bord franc jusqu'à 0.55 (au lieu
        // d'un dégradé sur tout le quad qui rendait les particules floues).
        float glow=1.0-smoothstep(0.15,0.55,rad);
        float d=clamp(vDepth/70.0,0.0,1.0);
        vec3 col=mix(uColB,uColC,smoothstep(0.15,0.55,d));
        col=mix(col,uColA,smoothstep(0.55,1.0,d));
        col=mix(col,uColD,uWarm*0.32);
        // Luminosité renforcée (compense l'absence de bloom) pour un nuage bien lisible
        float a=((1.0-d)*1.15+0.22)*(0.55+vSeed*0.45);
        a=mix(a,a*0.6,vGlow);a*=glow;
        // Sombre : blending additif → couleurs survolténées. Clair : blending
        // normal → teinte approfondie + alpha du cœur remonté pour la densité.
        vec3 addCol=col*(1.35+vGlow*0.7);
        vec3 litCol=col*0.70;
        vec3 outCol=mix(litCol,addCol,uDark);
        float aOut=mix(min(a*1.7,0.92),a,uDark);
        gl_FragColor=vec4(outCol,aOut);}`,
  })
  const mesh = new THREE.Mesh(geo, mat)
  scene.add(mesh)

  /* ---- Champ d'étoiles lointain ---- */
  const STAR = matchMedia('(pointer:coarse)').matches ? 300 : 600
  const starGeo = new THREE.BufferGeometry()
  const starArr = new Float32Array(STAR * 3)
  for (let i = 0; i < STAR; i++) {
    const r = 60 + Math.random() * 90, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1)
    starArr[i * 3] = r * Math.sin(ph) * Math.cos(th)
    starArr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th)
    starArr[i * 3 + 2] = r * Math.cos(ph) - 40
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starArr, 3))
  const starMat = new THREE.PointsMaterial({
    color: 0x2a4a7a, size: 0.35, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
  })
  const stars = new THREE.Points(starGeo, starMat)
  scene.add(stars)

  /* ---- Système neuronal ---- */
  const NODES = Math.min(140, Math.floor(COUNT * 0.03))
  const nodeIdx: number[] = []
  for (let i = 0; i < NODES; i++) nodeIdx.push(Math.floor(Math.random() * COUNT))
  const st = targets
  const nodePos = new Float32Array(NODES * 3)
  // Jitter par nœud (ressort amorti). Un pulse qui arrive donne une impulsion au
  // nœud ; il oscille brièvement puis se stabilise. Ce décalage s'ajoute aux
  // positions lues chaque frame (pulses, halo) pour un rendu organique.
  const nodeJit = new Float32Array(NODES * 3)
  const nodeVel = new Float32Array(NODES * 3)
  function springNodes(dt: number) {
    const k = 120, c = 22 // amorti critique (c ≥ 2√k) : retour au repos sans rebond
    for (let i = 0; i < NODES * 3; i++) {
      nodeVel[i] += (-k * nodeJit[i] - c * nodeVel[i]) * dt
      nodeJit[i] += nodeVel[i] * dt
    }
  }
  function kickNode(i: number, amp: number) {
    const o = i * 3
    nodeVel[o] += (Math.random() * 2 - 1) * amp
    nodeVel[o + 1] += (Math.random() * 2 - 1) * amp
    nodeVel[o + 2] += (Math.random() * 2 - 1) * amp
  }
  // Courbe « out » sans dépassement.
  const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
  function morphPos(idx: number, p: number, out: Float32Array, o: number) {
    const { i, f } = morphSegment(p, STATES)
    const a = st[i], b = st[i + 1], k = idx * 3
    out[o] = a[k] + (b[k] - a[k]) * f
    out[o + 1] = a[k + 1] + (b[k + 1] - a[k + 1]) * f
    out[o + 2] = a[k + 2] + (b[k + 2] - a[k + 2]) * f
  }
  const MAXLINK = NODES * 5
  const linkGeo = new THREE.BufferGeometry()
  const linkArr = new Float32Array(MAXLINK * 2 * 3)
  const linkCol = new Float32Array(MAXLINK * 2 * 3)
  // Couleur "au repos" des liens (avant surlignage hover) : on la conserve pour
  // pouvoir réappliquer proprement le boost sur les liens du nœud survolé.
  const linkColBase = new Float32Array(MAXLINK * 2 * 3)
  // Indices des deux nœuds de chaque lien : permet de rafraîchir les positions
  // des liens CHAQUE frame (jitter + répulsion curseur) sans recalculer la
  // topologie (qui, elle, ne change qu'au rythme du morph, toutes les 0.125 s).
  const linkA = new Int16Array(MAXLINK), linkB = new Int16Array(MAXLINK)
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkArr, 3))
  linkGeo.setAttribute('color', new THREE.BufferAttribute(linkCol, 3))
  const linkMat = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.32,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })
  const links = new THREE.LineSegments(linkGeo, linkMat)
  mesh.add(links)

  const cPrime = new THREE.Color('#00E5C7'), cIris = new THREE.Color('#6C4BFF')
  let adjacency: number[][] = []
  // Hover : nœud survolé + liens rattachés à chaque nœud (offsets dans le buffer),
  // pour surligner en O(deg) sans reparcourir tous les liens.
  let linkOfNode: number[][] = []
  let linkCount = 0, hlHover = -1
  interface Pulse { a: number; b: number; t: number; sp: number; hot: number }
  let pulses: Pulse[] = []
  const MAXPULSE = 48
  // Réapplique les couleurs de base puis booste les liens du nœud survolé.
  // Coût O(degré du nœud) : appelé seulement quand le nœud survolé change.
  function applyHoverHighlight() {
    linkCol.set(linkColBase.subarray(0, linkCount * 6))
    if (hoverNode >= 0 && linkOfNode[hoverNode]) {
      const ln = linkOfNode[hoverNode]
      for (let m = 0; m < ln.length; m++) {
        const co = ln[m] * 6
        for (let c = 0; c < 6; c++) linkCol[co + c] = Math.min(1, linkColBase[co + c] * 2.0)
      }
    }
    hlHover = hoverNode
    linkGeo.attributes.color.needsUpdate = true
  }
  function rebuildLinks(p: number) {
    for (let i = 0; i < NODES; i++) morphPos(nodeIdx[i], p, nodePos, i * 3)
    adjacency = Array.from({ length: NODES }, () => [] as number[])
    linkOfNode = Array.from({ length: NODES }, () => [] as number[])
    let n = 0
    const DTHR = 3.4, D2 = DTHR * DTHR
    for (let i = 0; i < NODES && n < MAXLINK; i++) {
      const ax = nodePos[i * 3], ay = nodePos[i * 3 + 1], az = nodePos[i * 3 + 2]
      for (let j = i + 1; j < NODES && n < MAXLINK; j++) {
        const dx = ax - nodePos[j * 3], dy = ay - nodePos[j * 3 + 1], dz = az - nodePos[j * 3 + 2]
        const d2 = dx * dx + dy * dy + dz * dz
        if (d2 < D2) {
          const t = 1 - Math.sqrt(d2) / DTHR, o = n * 6
          linkArr[o] = ax; linkArr[o + 1] = ay; linkArr[o + 2] = az
          linkArr[o + 3] = nodePos[j * 3]; linkArr[o + 4] = nodePos[j * 3 + 1]; linkArr[o + 5] = nodePos[j * 3 + 2]
          const r = cPrime.r + (cIris.r - cPrime.r) * t, g = cPrime.g + (cIris.g - cPrime.g) * t, b = cPrime.b + (cIris.b - cPrime.b) * t
          const co = n * 6, int = 0.25 + t * 0.75
          linkColBase[co] = r * int; linkColBase[co + 1] = g * int; linkColBase[co + 2] = b * int
          linkColBase[co + 3] = r * int; linkColBase[co + 4] = g * int; linkColBase[co + 5] = b * int
          adjacency[i].push(j); adjacency[j].push(i)
          linkOfNode[i].push(n); linkOfNode[j].push(n)
          linkA[n] = i; linkB[n] = j
          n++
        }
      }
    }
    linkCount = n
    linkGeo.setDrawRange(0, n * 2)
    linkGeo.attributes.position.needsUpdate = true
    hlHover = -1            // force la ré-application du surlignage sur le nouveau buffer
    applyHoverHighlight()
  }
  // Repositionne les liens chaque frame à partir de nodePos + nodeJit (jitter D2
  // + répulsion curseur D1) sans reconstruire la topologie. O(linkCount).
  function refreshLinkPositions() {
    for (let m = 0; m < linkCount; m++) {
      const i3 = linkA[m] * 3, j3 = linkB[m] * 3, o = m * 6
      linkArr[o] = nodePos[i3] + nodeJit[i3]
      linkArr[o + 1] = nodePos[i3 + 1] + nodeJit[i3 + 1]
      linkArr[o + 2] = nodePos[i3 + 2] + nodeJit[i3 + 2]
      linkArr[o + 3] = nodePos[j3] + nodeJit[j3]
      linkArr[o + 4] = nodePos[j3 + 1] + nodeJit[j3 + 1]
      linkArr[o + 5] = nodePos[j3 + 2] + nodeJit[j3 + 2]
    }
    linkGeo.attributes.position.needsUpdate = true
  }
  function fireFrom(i: number, hot: number) {
    const nb = adjacency[i]
    if (!nb || !nb.length) return
    const k = Math.min(nb.length, 3)
    for (let m = 0; m < k; m++) {
      if (pulses.length >= MAXPULSE) break
      pulses.push({ a: i, b: nb[m], t: 0, sp: 0.9 + Math.random() * 0.7, hot: hot || 1 })
    }
  }

  const pulseGeo = new THREE.BufferGeometry()
  const pulseArr = new Float32Array(MAXPULSE * 3)
  const pulseColArr = new Float32Array(MAXPULSE * 3)
  for (let i = 0; i < MAXPULSE; i++) pulseArr[i * 3] = 9999
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulseArr, 3))
  pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseColArr, 3))
  const pulseMat = new THREE.PointsMaterial({
    size: 0.6, vertexColors: true, transparent: true, opacity: 0.98,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
  })
  const pulsePts = new THREE.Points(pulseGeo, pulseMat)
  mesh.add(pulsePts)

  /* ---- Halo de survol : glow doux sur le nœud le plus proche du curseur ---- */
  const haloGeo = new THREE.BufferGeometry()
  const haloArr = new Float32Array(3)
  haloArr[0] = 9999
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloArr, 3))
  const haloUniforms = {
    uTime: { value: 0 }, uHover: { value: 0 },
    uPix: { value: Math.min(devicePixelRatio, 2) },
    uColor: { value: new THREE.Color('#00E5C7') },
  }
  const haloMat = new THREE.ShaderMaterial({
    uniforms: haloUniforms, transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime,uHover,uPix;varying float vH;
      void main(){vH=uHover;
        vec4 mv=modelViewMatrix*vec4(position,1.0);
        float pulse=0.92+0.08*sin(uTime*3.0);
        gl_PointSize=(420.0/max(1.0,-mv.z))*uPix*(0.55+0.45*uHover)*pulse;
        gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `
      precision mediump float;uniform vec3 uColor;varying float vH;
      void main(){float r=length(gl_PointCoord-0.5)*2.0;
        float core=smoothstep(1.0,0.0,r);float glow=pow(core,3.0);
        gl_FragColor=vec4(uColor*(1.0+glow*0.22),glow*vH*0.32);}`,
  })
  const haloPts = new THREE.Points(haloGeo, haloMat)
  haloPts.visible = false
  mesh.add(haloPts)

  links.visible = false; pulsePts.visible = false
  let linksTarget = 0, linksX = 0
  function setLinks(x: number) { linksTarget = NEURAL ? x : 0 }

  function updatePulses(dt: number) {
    for (let k = 0; k < MAXPULSE; k++) {
      const p = pulses[k]
      if (!p) { pulseArr[k * 3] = 9999; continue }
      p.t += dt * p.sp
      if (p.t >= 1) {
        // Arrivée : impulsion sur le nœud cible (il tressaille puis se stabilise)
        kickNode(p.b, 0.6 + (p.hot || 0) * 0.9)
        if (p.hot > 0.35 && Math.random() < 0.5) fireFrom(p.b, p.hot * 0.6)
        pulses.splice(k, 1); k--; continue
      }
      // Position spatiale sans dépassement + jitter des nœuds
      const ai = p.a * 3, bi = p.b * 3, tt = easeOut(p.t)
      const ax = nodePos[ai] + nodeJit[ai], ay = nodePos[ai + 1] + nodeJit[ai + 1], az = nodePos[ai + 2] + nodeJit[ai + 2]
      const bx = nodePos[bi] + nodeJit[bi], by = nodePos[bi + 1] + nodeJit[bi + 1], bz = nodePos[bi + 2] + nodeJit[bi + 2]
      pulseArr[k * 3] = ax + (bx - ax) * tt
      pulseArr[k * 3 + 1] = ay + (by - ay) * tt
      pulseArr[k * 3 + 2] = az + (bz - az) * tt
      const hot = p.hot || 0
      pulseColArr[k * 3] = cPrime.r * (0.6 + hot * 0.4) + cIris.r * (1 - hot) * 0.3
      pulseColArr[k * 3 + 1] = cPrime.g * (0.6 + hot * 0.4) + cIris.g * (1 - hot) * 0.3
      pulseColArr[k * 3 + 2] = cPrime.b * (0.6 + hot * 0.4) + cIris.b * (1 - hot) * 0.3
    }
    for (let k = pulses.length; k < MAXPULSE; k++) pulseArr[k * 3] = 9999
    pulseGeo.attributes.position.needsUpdate = true
    pulseGeo.attributes.color.needsUpdate = true
  }

  /* ---- Réactivité souris ---- */
  const mouseN = new THREE.Vector2()
  let mpx = innerWidth / 2, mpy = innerHeight / 2, moved = 0
  const _v = new THREE.Vector3()
  let fireCooldown = 0
  // État de survol : nœud le plus proche, cible et valeur lissée de l'intensité
  // du halo (0..1, fondue selon la distance curseur→nœud en pixels écran).
  let hoverNode = -1, hoverTarget = 0, hoverT = 0
  const smooth01 = (e0: number, e1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)
  }
  function setMouseScreen(x: number, y: number) {
    mpx = x; mpy = y; moved = 1
    mouseN.set((x / innerWidth - 0.5) * 2, -(y / innerHeight - 0.5) * 2)
  }
  // Répulsion curseur (D1) : rayon d'influence en pixels écran et intensité de
  // la force. Les nœuds proches du curseur sont poussés dans le plan local ;
  // le ressort amorti (springNodes) les ramène à leur position de morph.
  const REP_R = 175, PUSH = reduce ? 0 : 80
  function neuralMouse(dt: number) {
    fireCooldown -= dt
    if (!moved) { hoverNode = -1; hoverTarget = 0; return }
    // Nœud le plus proche du curseur (recalculé chaque frame, indépendamment du
    // cooldown de tir → le halo suit sans à-coups).
    let best = -1, bestD = 110 * 110
    for (let i = 0; i < NODES; i++) {
      _v.set(nodePos[i * 3] + nodeJit[i * 3], nodePos[i * 3 + 1] + nodeJit[i * 3 + 1], nodePos[i * 3 + 2] + nodeJit[i * 3 + 2])
      mesh.localToWorld(_v); _v.project(camera)
      if (_v.z > 1) continue
      const sx = (_v.x * 0.5 + 0.5) * innerWidth, sy = (-_v.y * 0.5 + 0.5) * innerHeight
      const dx = sx - mpx, dy = sy - mpy, d = dx * dx + dy * dy
      if (d < bestD) { bestD = d; best = i }
      // Puits de répulsion : pousse le nœud à l'opposé du curseur (plan local xy,
      // même convention que la réactivité des particules via uMouse).
      if (PUSH > 0 && d < REP_R * REP_R) {
        const dist = Math.sqrt(d) || 1, f = (1 - dist / REP_R) * PUSH * dt
        nodeVel[i * 3] += (dx / dist) * f
        nodeVel[i * 3 + 1] += (-dy / dist) * f
      }
    }
    hoverNode = best
    // Plein halo sous 70 px, fondu jusqu'à 110 px, nul au-delà.
    hoverTarget = best >= 0 ? 1 - smooth01(70, 110, Math.sqrt(bestD)) : 0
    // Tir de pulses (comportement existant) : seuil conservateur + cooldown.
    if (best >= 0 && fireCooldown <= 0 && bestD < 90 * 90) { fireFrom(best, 1); fireCooldown = 0.09 }
  }

  /* ---- Bloom maison (r-compatible, sans dépendance) ---- */
  const RT_SCALE = 0.5
  const bloomRT = new THREE.WebGLRenderTarget(innerWidth * RT_SCALE, innerHeight * RT_SCALE, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  })
  const bloomScene = new THREE.Scene()
  const bloomCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const bloomMat = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: bloomRT.texture },
      uTexel: { value: new THREE.Vector2(1 / (innerWidth * RT_SCALE), 1 / (innerHeight * RT_SCALE)) },
      uStrength: { value: 0.5 },
    },
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}`,
    fragmentShader: `precision mediump float;varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 uTexel;uniform float uStrength;
      void main(){float w[5];w[0]=0.204;w[1]=0.180;w[2]=0.124;w[3]=0.066;w[4]=0.028;
        vec3 s=texture2D(tDiffuse,vUv).rgb*w[0];
        for(int i=1;i<5;i++){float o=float(i)*1.5;
          s+=texture2D(tDiffuse,vUv+vec2(uTexel.x*o,0.0)).rgb*w[i];
          s+=texture2D(tDiffuse,vUv-vec2(uTexel.x*o,0.0)).rgb*w[i];
          s+=texture2D(tDiffuse,vUv+vec2(0.0,uTexel.y*o)).rgb*w[i];
          s+=texture2D(tDiffuse,vUv-vec2(0.0,uTexel.y*o)).rgb*w[i];}
        gl_FragColor=vec4(s*uStrength,1.0);}`,
  })
  const bloomQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bloomMat)
  bloomScene.add(bloomQuad)
  // Bloom désactivé par défaut (format allégé) : il double le rendu de scène par
  // frame. Peut être réactivé en passant BLOOM_DEFAULT à true. La dégradation FPS
  // passe par les paliers de résolution (nextQuality).
  const BLOOM_DEFAULT = false
  let bloomOn = BLOOM_DEFAULT
  function renderFrame() {
    if (bloomOn) {
      renderer.setRenderTarget(bloomRT); renderer.clear(); renderer.render(scene, camera)
      renderer.setRenderTarget(null)
    }
    renderer.clear(); renderer.render(scene, camera)
    if (bloomOn) { renderer.autoClear = false; renderer.render(bloomScene, bloomCam); renderer.autoClear = true }
  }

  /* ---- CameraRig ---- */
  interface CamKey { p: number; pos: [number, number, number]; look: [number, number, number] }
  const keys: CamKey[] = [
    { p: 0, pos: [0, 0, 34], look: [0, 0, 0] },
    { p: 0.25, pos: [13, 4, 26], look: [0, 0, 0] },
    { p: 0.5, pos: [0, 2, 32], look: [0, 0, 0] },
    { p: 0.75, pos: [0, 2, 28], look: [0, 0, 0] },
    { p: 1, pos: [9, 6, 22], look: [0, 0, 0] },
  ]
  const tP = new THREE.Vector3(), tL = new THREE.Vector3(), _dir = new THREE.Vector3()
  function rigCamera(p: number) {
    let a: CamKey = keys[0]!, b: CamKey = keys[keys.length - 1]!
    for (let i = 0; i < keys.length - 1; i++) {
      const ki = keys[i]!, kn = keys[i + 1]!
      if (p >= ki.p && p <= kn.p) { a = ki; b = kn; break }
    }
    const f = (p - a.p) / Math.max(1e-4, b.p - a.p), s = f * f * (3 - 2 * f)
    tP.set(a.pos[0] + (b.pos[0] - a.pos[0]) * s, a.pos[1] + (b.pos[1] - a.pos[1]) * s, a.pos[2] + (b.pos[2] - a.pos[2]) * s)
    tL.set(a.look[0] + (b.look[0] - a.look[0]) * s, a.look[1] + (b.look[1] - a.look[1]) * s, a.look[2] + (b.look[2] - a.look[2]) * s)
    if (!reduce) {
      const t = uniforms.uTime.value
      // Caméra à l'épaule : micro-oscillation basse fréquence (deux harmoniques)
      const a1 = AMPLITUDE.shoulder, a2 = a1 / 3
      tP.x += Math.sin(t * 0.7) * a1 + Math.sin(t * 1.9) * a2
      tP.y += Math.cos(t * 0.9) * a1 + Math.cos(t * 2.3) * a2
      // Dolly punch-in à l'approche du CTA (fin de page) : la caméra se rapproche
      _dir.copy(tL).sub(tP).normalize()
      tP.addScaledVector(_dir, smooth01(0.85, 1, p) * 2.2)
    }
    // Pas de second lissage : la caméra suit la progression déjà amortie.
    camera.position.copy(tP)
    camera.lookAt(tL)
  }

  /* ---- Boucle + pause hors viewport / onglet caché ---- */
  // La boucle est en pause si le canvas quitte le viewport OU si l'onglet est
  // masqué (visibilitychange) — économise CPU/GPU et batterie.
  let inView = true, docHidden = document.hidden, paused = docHidden
  const updatePause = () => { paused = !inView || docHidden }
  const io = new IntersectionObserver((es) => { inView = es[0]?.isIntersecting ?? true; updatePause() }, { threshold: 0 })
  io.observe(canvas)
  const onVisibility = () => { docHidden = document.hidden; updatePause() }
  document.addEventListener('visibilitychange', onVisibility)

  // Mouvement réduit : dernière image dessinée ; on ne redessine que si elle change.
  let drawn = ''
  const onRestored = () => { drawn = '' }
  canvas.addEventListener('webglcontextrestored', onRestored)
  let gp = 0, time = 0, last = performance.now(), frames = 0, facc = 0, linkTimer = 0
  let raf = 0
  // Qualité adaptative réversible : paliers de résolution (nextQuality), le réseau
  // neuronal est coupé au dernier.
  let quality = initialQuality, neuralOn = false
  const pixelRatio = () => Math.min(devicePixelRatio, 2) * TIERS[quality.tier]!
  function applyResolution() {
    renderer.setPixelRatio(pixelRatio())
    renderer.setSize(innerWidth, innerHeight)
    haloUniforms.uPix.value = pixelRatio()
  }
  function applyQuality() {
    bloomOn = BLOOM_DEFAULT && quality.tier < 1
    const wasOff = !neuralOn
    neuralOn = linksX > 0 && quality.tier < 2 && !quality.lite
    links.visible = neuralOn
    pulsePts.visible = neuralOn && !reduce
    if (!neuralOn) haloPts.visible = false
    if (neuralOn && wasOff) rebuildLinks(gp) // resynchronise les lignes à la reprise
  }
  function loop(now: number) {
    raf = requestAnimationFrame(loop)
    // dt borné : après une pause (onglet caché), (now - last) peut être énorme
    // → on plafonne pour éviter un saut de simulation à la reprise.
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    if (paused) return
    // Temps cumulé des seules images rendues : pas de saut de dérive au retour.
    // Mouvement réduit : pas de dérive ni de lissage, la scène ne suit que le défilement.
    if (!reduce) time += dt
    gp = reduce ? getProgress() : followProgress(gp, getProgress(), time, dt)
    uniforms.uProg.value = gp
    uniforms.uTime.value = time
    const pointer = uniforms.uMouse.value
    if (!reduce) {
      pointer.x = damp(pointer.x, mouseN.x, DAMPING.pointer, dt)
      pointer.y = damp(pointer.y, mouseN.y, DAMPING.pointer, dt)
      stars.position.set(pointer.x, pointer.y, 0).multiplyScalar(AMPLITUDE.pointer * AMPLITUDE.stars)
    }
    // Climat (C1) : turbulence maximale au cœur des transitions de forme (calme
    // quand la forme est posée) ; virage chaud qui monte dans le dernier tiers.
    const seg = gp * 4, trans = Math.abs(Math.sin(seg * Math.PI))
    const turbTarget = 0.15 + 0.85 * trans, warmTarget = Math.max(0, (gp - 0.625) / 0.375)
    uniforms.uTurb.value = reduce ? turbTarget : damp(uniforms.uTurb.value, turbTarget, DAMPING.climate, dt)
    uniforms.uWarm.value = reduce ? warmTarget : damp(uniforms.uWarm.value, warmTarget, DAMPING.climate, dt)
    if (!reduce) mesh.rotation.y += ROTATION * dt
    rigCamera(gp)
    if (shift !== shiftTarget) {
      shift = reduce ? shiftTarget : damp(shift, shiftTarget, DAMPING.shift, dt)
      if (Math.abs(shiftTarget - shift) < 1e-4) shift = shiftTarget
      applyShift()
    }
    if (linksX !== linksTarget) {
      linksX = reduce ? linksTarget : damp(linksX, linksTarget, DAMPING.climate, dt)
      if (Math.abs(linksTarget - linksX) < 0.01) linksX = linksTarget
      linkMat.opacity = 0.32 * linksX
      pulseMat.opacity = 0.98 * linksX
      if ((linksX > 0 && quality.tier < 2 && !quality.lite) !== neuralOn) applyQuality()
    }
    if (neuralOn) {
      linkTimer += dt
      if (linkTimer >= 0.125) { linkTimer = 0; rebuildLinks(gp) }
      // Mouvement réduit : liens statiques, sans impulsion ni réaction au curseur.
      if (!reduce) { neuralMouse(dt); springNodes(dt); updatePulses(dt) }
      refreshLinkPositions()
      // Surlignage des liens du nœud survolé (uniquement au changement).
      if (hoverNode !== hlHover) applyHoverHighlight()
      // Halo lissé qui suit le nœud actif.
      hoverT += (hoverTarget - hoverT) * Math.min(1, dt * 8)
      haloUniforms.uHover.value = hoverT
      haloUniforms.uTime.value = uniforms.uTime.value
      const haloVis = hoverT > 0.01 && hoverNode >= 0
      haloPts.visible = haloVis
      if (haloVis) {
        haloArr[0] = nodePos[hoverNode * 3] + nodeJit[hoverNode * 3]
        haloArr[1] = nodePos[hoverNode * 3 + 1] + nodeJit[hoverNode * 3 + 1]
        haloArr[2] = nodePos[hoverNode * 3 + 2] + nodeJit[hoverNode * 3 + 2]
        haloGeo.attributes.position.needsUpdate = true
      }
    }
    if (reduce) {
      const state = `${gp}|${shift}|${linksX}`
      if (state === drawn) return // rien n'a bougé : image conservée, pas de mesure de cadence
      drawn = state
    }
    renderFrame()
    onReady?.(); onReady = undefined
    facc += dt; frames++
    if (facc >= 0.5) {
      const f = Math.round(frames / facc)
      opts.onFps?.(f)
      const was = quality
      quality = nextQuality(quality, f)
      if (quality.tier !== was.tier || quality.lite !== was.lite) { applyResolution(); applyQuality(); renderFrame() } // redimensionner vide le canvas
      frames = 0; facc = 0
    }
  }
  raf = requestAnimationFrame(loop)

  /* ---- Décentrage optique (lens shift) ----
     setViewOffset décale la fenêtre de projection sans bouger la caméra : la
     forme glisse à l'écran, perspective et raycast souris restent cohérents. */
  let shift = 0, shiftTarget = 0
  function applyShift() {
    if (shift === 0) camera.clearViewOffset()
    else camera.setViewOffset(innerWidth, innerHeight, -shift * innerWidth, 0, innerWidth, innerHeight)
  }
  function setShift(x: number) { shiftTarget = x }

  function onResize() {
    applyResolution() // taille et densité relues (changement d'écran compris)
    drawn = ''
    bloomRT.setSize(innerWidth * RT_SCALE, innerHeight * RT_SCALE)
    bloomMat.uniforms.uTexel!.value.set(1 / (innerWidth * RT_SCALE), 1 / (innerHeight * RT_SCALE))
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    applyShift()
  }
  addEventListener('resize', onResize)

  /* ---- Thème clair / sombre ----
     Le canvas est en alpha:true : il laisse voir le fond CSS (var(--bg)). En
     sombre, blending additif sur fond quasi-noir. En clair, on passe en blending
     normal (l'additif est invisible/lavé sur fond clair), on approfondit la
     teinte (uDark=0) et on ajuste le brouillard + le champ d'étoiles. */
  function setTheme(theme: 'dark' | 'light') {
    const dark = theme !== 'light'
    drawn = ''
    uniforms.uDark.value = dark ? 1 : 0
    mat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    mat.needsUpdate = true
    for (const m of [linkMat, pulseMat]) {
      m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
      m.needsUpdate = true
    }
    ;(scene.fog as THREE.FogExp2).color.setHex(dark ? 0x060810 : 0xeef1f6)
    starMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending
    starMat.color.setHex(dark ? 0x2a4a7a : 0x9aa7bf)
    starMat.opacity = dark ? 0.5 : 0.6
    starMat.needsUpdate = true
  }
  if (opts.theme) setTheme(opts.theme)

  /* ---- Nettoyage complet (appelé au démontage du composant) ---- */
  function dispose() {
    cancelAnimationFrame(raf)
    removeEventListener('resize', onResize)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    document.removeEventListener('visibilitychange', onVisibility)
    io.disconnect()
    geo.dispose(); base.dispose(); mat.dispose()
    starGeo.dispose(); starMat.dispose()
    linkGeo.dispose(); linkMat.dispose()
    pulseGeo.dispose(); pulseMat.dispose()
    haloGeo.dispose(); haloMat.dispose()
    bloomRT.dispose(); bloomMat.dispose(); bloomQuad.geometry.dispose()
    renderer.dispose()
    renderer.forceContextLoss() // libère le contexte sans attendre le ramasse-miettes
  }

  return { dispose, setMouseScreen, setTheme, setShift, setLinks }
}
