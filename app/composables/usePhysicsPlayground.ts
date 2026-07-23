import * as THREE from 'three'

/**
 * Bac à sable physique (D3) : petite scène three.js autonome pilotée par Rapier
 * (WASM). Des « modules » cubiques tombent, s'empilent et se percutent ; à la
 * souris on peut les saisir et les lancer. Totalement découplé de Vue et de
 * l'expérience principale (`useExperience`). L'import de Rapier est fait par
 * l'appelant (lazy, client-only) et le module est passé ici.
 *
 * Retourne `dispose()` pour un nettoyage complet (à appeler au démontage).
 */
export interface PhysicsHandle {
  dispose: () => void
}

// Type minimal du module Rapier (évite d'exiger les types au build SSR).
type RapierModule = typeof import('@dimforge/rapier3d-compat')

export function createPhysicsPlayground(
  RAPIER: RapierModule,
  canvas: HTMLCanvasElement,
  opts: { count?: number; enableDrag?: boolean } = {},
): PhysicsHandle {
  const COUNT = opts.count ?? 7
  const enableDrag = opts.enableDrag ?? true

  const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(w, h, false)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100)
  camera.position.set(0, 5.5, 19)
  camera.lookAt(0, 4, 0)

  scene.add(new THREE.AmbientLight(0x8fb7ff, 0.55))
  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(6, 12, 8)
  scene.add(key)
  const fill = new THREE.PointLight(0x00e5c7, 0.6, 60)
  fill.position.set(-8, 6, 6)
  scene.add(fill)

  /* ---- Monde Rapier ---- */
  const world = new RAPIER.World({ x: 0, y: -18, z: 0 })

  // Enceinte : sol + murs (statiques) pour garder les modules dans le cadre.
  const BOUND_X = 8.5, BOUND_Z = 2.4
  const addStatic = (hx: number, hy: number, hz: number, px: number, py: number, pz: number) => {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(px, py, pz))
    world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setRestitution(0.2).setFriction(0.9), body)
  }
  addStatic(BOUND_X, 0.5, BOUND_Z, 0, -0.5, 0)          // sol (haut à y=0)
  addStatic(0.5, 12, BOUND_Z, -BOUND_X, 12, 0)          // mur gauche
  addStatic(0.5, 12, BOUND_Z, BOUND_X, 12, 0)           // mur droit
  addStatic(BOUND_X, 12, 0.5, 0, 12, -BOUND_Z)          // fond
  addStatic(BOUND_X, 12, 0.5, 0, 12, BOUND_Z)           // avant (invisible)

  // Sol visible (grille discrète) pour ancrer la scène.
  const floor = new THREE.GridHelper(BOUND_X * 2, 16, 0x1c3a5a, 0x122238)
  ;(floor.material as THREE.Material).transparent = true
  ;(floor.material as THREE.Material).opacity = 0.5
  scene.add(floor)

  /* ---- Modules (cubes dynamiques) ---- */
  const HALF = 0.72
  const geo = new THREE.BoxGeometry(HALF * 2, HALF * 2, HALF * 2)
  const edgeGeo = new THREE.EdgesGeometry(geo)
  const palette = [0x00e5c7, 0x6c4bff, 0x12b8ff]
  interface Cube { mesh: THREE.Mesh; body: import('@dimforge/rapier3d-compat').RigidBody }
  const cubes: Cube[] = []
  const materials: THREE.Material[] = []
  const lineMats: THREE.Material[] = []
  for (let i = 0; i < COUNT; i++) {
    const col = palette[i % palette.length]!
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0b0f1a, emissive: col, emissiveIntensity: 0.16, metalness: 0.2, roughness: 0.55, transparent: true, opacity: 0.92,
    })
    materials.push(mat)
    const mesh = new THREE.Mesh(geo, mat)
    const lineMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.8 })
    lineMats.push(lineMat)
    mesh.add(new THREE.LineSegments(edgeGeo, lineMat))
    scene.add(mesh)

    const px = (Math.random() - 0.5) * (BOUND_X * 1.2), py = 4 + Math.random() * 7, pz = (Math.random() - 0.5) * BOUND_Z
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(px, py, pz)
        .setLinearDamping(0.15).setAngularDamping(0.35)
        .setRotation(new RAPIER.Quaternion(Math.random() * 0.3, Math.random() * 0.3, Math.random() * 0.3, 1)),
    )
    world.createCollider(RAPIER.ColliderDesc.cuboid(HALF, HALF, HALF).setRestitution(0.35).setFriction(0.85).setDensity(1), body)
    cubes.push({ mesh, body })
  }

  /* ---- Saisie / lancer à la souris ---- */
  const raycaster = new THREE.Raycaster()
  const ptr = new THREE.Vector2()
  const plane = new THREE.Plane()
  const camDir = new THREE.Vector3()
  const hitPoint = new THREE.Vector3()
  const target = new THREE.Vector3()
  let dragging: Cube | null = null

  const setPtr = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }
  const onDown = (e: PointerEvent) => {
    setPtr(e)
    raycaster.setFromCamera(ptr, camera)
    const hit = raycaster.intersectObjects(cubes.map(c => c.mesh), false)[0]
    if (!hit) return
    dragging = cubes.find(c => c.mesh === hit.object) ?? null
    if (dragging) {
      canvas.setPointerCapture(e.pointerId)
      dragging.body.setAngularDamping(2)
    }
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    setPtr(e)
    raycaster.setFromCamera(ptr, camera)
    // Plan de drag perpendiculaire à la caméra, passant par la position du cube.
    const t = dragging.body.translation()
    hitPoint.set(t.x, t.y, t.z)
    camera.getWorldDirection(camDir)
    plane.setFromNormalAndCoplanarPoint(camDir, hitPoint)
    if (raycaster.ray.intersectPlane(plane, target)) {
      // Ressort : vitesse proportionnelle à l'écart (suit le curseur, lançable).
      const body = dragging.body
      body.wakeUp()
      body.setLinvel({ x: (target.x - t.x) * 14, y: (target.y - t.y) * 14, z: (target.z - t.z) * 14 }, true)
    }
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging.body.setAngularDamping(0.35)
    try { canvas.releasePointerCapture(e.pointerId) } catch { /* déjà relâché */ }
    dragging = null
  }
  if (enableDrag) {
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
  }

  /* ---- Boucle (pause hors viewport) ---- */
  const _q = new THREE.Quaternion()
  let paused = false
  const io = new IntersectionObserver((es) => { paused = !(es[0]?.isIntersecting ?? true) }, { threshold: 0 })
  io.observe(canvas)
  let raf = 0
  const loop = () => {
    raf = requestAnimationFrame(loop)
    if (paused) return
    world.step()
    for (const c of cubes) {
      const t = c.body.translation(), r = c.body.rotation()
      c.mesh.position.set(t.x, t.y, t.z)
      c.mesh.quaternion.copy(_q.set(r.x, r.y, r.z, r.w))
    }
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(loop)

  const onResize = () => {
    const nw = Math.max(1, canvas.clientWidth), nh = Math.max(1, canvas.clientHeight)
    renderer.setSize(nw, nh, false)
    camera.aspect = nw / nh
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', onResize)

  function dispose() {
    cancelAnimationFrame(raf)
    io.disconnect()
    removeEventListener('resize', onResize)
    if (enableDrag) {
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
    }
    geo.dispose(); edgeGeo.dispose()
    materials.forEach(m => m.dispose()); lineMats.forEach(m => m.dispose())
    ;(floor.material as THREE.Material).dispose(); floor.geometry.dispose()
    renderer.dispose()
    world.free()
  }

  return { dispose }
}
