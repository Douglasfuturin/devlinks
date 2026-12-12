import * as THREE from "https://esm.sh/three@0.170.0"

/**
 * Halo Ring Hero, ported to a static page.
 * One clock drives the camera, the cards, the sky, the odometer and the frame.
 * Pictures are local Ultra Studio covers. Nothing is loaded from a third-party host.
 */

const T = {
  markIn: [0, 0.65],
  countRise: [0, 0.25],
  count: [0.05, 0.8],
  build: [0.1, 1.87],
  pop: 0.3,
  sky: [2.02, 2.45],
  countOut: [2.15, 2.5],
  dive: [2.0, 2.85],
  shrink: [2.2, 2.95],
  suffix: [3.1, 3.4],
  frame: [3.15, 3.55],
  links: [3.2, 3.45],
  line1: [3.2, 3.55],
  line2: [3.38, 3.73],
  stats: [3.55, 4.6],
  underline: [3.7, 4.2],
  idle: 3.0,
  end: 4.7,
}

const STATS = [
  { value: 10, suffix: "+", label: "Nichos reais" },
  { value: 4, label: "Skills no kit" },
  { value: 100, suffix: "%", label: "Editável" },
]

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const span = (t, ab) => clamp01((t - ab[0]) / (ab[1] - ab[0]))
const lerp = (a, b, k) => a + (b - a) * k
const easeOut3 = (x) => 1 - Math.pow(1 - x, 3)
const easeInOut3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const easeOutBack = (x) => {
  const c1 = 1.4
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

const BUILD_KNOTS = [
  [0, 0.1],
  [0.4, 0.6],
  [0.8, 1.5],
  [1, 1.87 - 0.3],
]
function cardStart(k, n) {
  const f = n <= 1 ? 0 : k / (n - 1)
  for (let i = 1; i < BUILD_KNOTS.length; i++) {
    const [f0, t0] = BUILD_KNOTS[i - 1]
    const [f1, t1] = BUILD_KNOTS[i]
    if (f <= f1) return lerp(t0, t1, (f - f0) / (f1 - f0))
  }
  return BUILD_KNOTS[BUILD_KNOTS.length - 1][1]
}
function cardShown(t, k, n) {
  return clamp01((t - cardStart(k, n)) / T.pop)
}
function countAt(t) {
  return 100 * easeOut3(span(t, T.count))
}
function odometer(c, place) {
  const unit = Math.pow(10, place)
  const whole = Math.floor(c / unit)
  const carry = Math.max(0, (c % unit) - (unit - 1))
  const v = (whole % 10) + carry
  return c >= 100 && place === 2 ? 1 : v
}

const YAW_BUILD = 0.16
const YAW_RAMP = [T.dive[0], T.idle + 0.45]
function yawSpeed(t, slot) {
  if (t <= T.build[0]) return 0
  const start = easeOut3(clamp01((t - T.build[0]) / 0.5))
  const k = easeInOut3(span(t, YAW_RAMP))
  return start * lerp(YAW_BUILD, slot / 0.9, k)
}
function ringYaw(t, slot) {
  const end = Math.min(t, YAW_RAMP[1])
  let yaw = 0
  if (end > T.build[0]) {
    const steps = 48
    const a = T.build[0]
    const h = (end - a) / steps
    let acc = yawSpeed(a, slot) + yawSpeed(end, slot)
    for (let i = 1; i < steps; i++) acc += yawSpeed(a + i * h, slot) * (i % 2 ? 4 : 2)
    yaw = (acc * h) / 3
  }
  if (t > YAW_RAMP[1]) yaw += (slot / 0.9) * (t - YAW_RAMP[1])
  return yaw
}

function cameraAt(t, outside, inside) {
  const pq = span(t, [T.build[0], T.dive[1]])
  const pull = lerp(0.86, 1, pq * (2 - pq))
  const s = easeInOut3(span(t, T.dive))
  const drop = Math.pow(s, 1.6)
  return {
    px: lerp(outside.px * pull, inside.px, s),
    py: lerp(outside.py * pull, inside.py, drop),
    pz: lerp(outside.pz * pull, inside.pz, s),
    tx: lerp(outside.tx, inside.tx, s),
    ty: lerp(outside.ty, inside.ty, s),
    tz: lerp(outside.tz, inside.tz, s),
    vfov: lerp(outside.vfov, inside.vfov, easeInOut3(clamp01((s - 0.5) / 0.5))),
    roll: lerp(outside.roll, inside.roll, s),
  }
}

const RING_R = 1

function cardGeometry(R, w, h, seg) {
  const pos = []
  const uv = []
  const idx = []
  for (let j = 0; j <= 1; j++) {
    for (let i = 0; i <= seg; i++) {
      const u = i / seg - 0.5
      const phi = (-u * w) / R
      pos.push(R * Math.sin(phi), (j - 0.5) * h, R * Math.cos(phi) - R)
      uv.push(u + 0.5, j)
    }
  }
  for (let i = 0; i < seg; i++) {
    const a = i
    const b = i + 1
    const c = i + seg + 1
    const d = i + seg + 2
    idx.push(a, c, b, b, c, d)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

function cardCanvas(img) {
  const W = 432
  const H = 540
  const c = document.createElement("canvas")
  c.width = W
  c.height = H
  const x = c.getContext("2d")
  if (!x) return c
  const r = 22
  x.beginPath()
  x.moveTo(r, 0)
  x.arcTo(W, 0, W, H, r)
  x.arcTo(W, H, 0, H, r)
  x.arcTo(0, H, 0, 0, r)
  x.arcTo(0, 0, W, 0, r)
  x.closePath()
  x.clip()
  x.fillStyle = "#141110"
  x.fillRect(0, 0, W, H)
  if (img && img.naturalWidth) {
    const s = Math.min(W / img.naturalWidth, H / img.naturalHeight)
    const dw = img.naturalWidth * s
    const dh = img.naturalHeight * s
    x.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh)
  }
  return c
}

function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image()
    im.decoding = "async"
    im.onload = () => resolve(im)
    im.onerror = () => resolve(null)
    im.src = src
  })
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export const HALO_CARDS = [
  "assets/mila-cover.webp",
  "assets/dittu-cover.webp",
  "assets/medicos-cover.webp",
  "assets/personal-cover.webp",
  "assets/dentistas-cover.webp",
  "assets/imobiliaria-cover.webp",
  "assets/fisio-cover.webp",
  "assets/cabelo-cover.webp",
  "assets/manicures-cover.webp",
  "assets/vertice-cover.webp",
  "assets/mila-cover.webp",
  "assets/dittu-mosaic.webp",
  "assets/vertice-mosaic.webp",
  "assets/mila-mosaic.webp",
  "assets/dittu-cover.webp",
  "assets/medicos-cover.webp",
  "assets/dentistas-cover.webp",
  "assets/personal-cover.webp",
  "assets/imobiliaria-cover.webp",
  "assets/fisio-cover.webp",
  "assets/manicures-cover.webp",
  "assets/cabelo-cover.webp",
  "assets/vertice-cover.webp",
  "assets/estetica-cover.webp",
]

function mount(root, cards) {
  const sceneEl = root.querySelector(".hrh-scene")
  const canvas = root.querySelector(".hrh-canvas")
  const skyEl = root.querySelector(".hrh-sky")
  const coverEl = root.querySelector(".hrh-cover")
  const markEl = root.querySelector(".hrh-mark")
  const countEl = root.querySelector(".hrh-count")
  const navEl = root.querySelector(".hrh-nav")
  const barEl = root.querySelector(".hrh-bar")
  const hintEl = root.querySelector(".hrh-hint")
  if (!sceneEl || !canvas) return () => {}

  const reduced = reducedMotion()
  const n = Math.max(3, cards.length)
  let built = null
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 2, 0.02, 60)
    const ring = new THREE.Group()
    scene.add(ring)
    const w = ((2 * Math.PI * RING_R) / n) * 0.9
    const h = (w * 5) / 4
    const geo = cardGeometry(RING_R, w, h, 18)
    const meshes = []
    const mats = []
    for (let k = 0; k < n; k++) {
      const mat = new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        color: 0xffffff,
      })
      const mesh = new THREE.Mesh(geo, mat)
      const theta = (k / n) * Math.PI * 2
      mesh.position.set(RING_R * Math.sin(theta), 0, RING_R * Math.cos(theta))
      mesh.rotation.y = theta
      mesh.visible = false
      ring.add(mesh)
      meshes.push(mesh)
      mats.push(mat)
    }
    built = {
      renderer,
      scene,
      camera,
      ring,
      cards: meshes,
      mats,
      dispose() {
        geo.dispose()
        mats.forEach((m) => {
          m.map?.dispose()
          m.dispose()
        })
        renderer.dispose()
      },
    }
    root.dataset.webgl = "1"
  } catch (error) {
    built = null
    root.dataset.fallback = "1"
  }

  let W = 1
  let H = 1
  let navH = 56
  let barH = 120
  const measure = () => {
    const r = root.getBoundingClientRect()
    W = Math.max(1, r.width)
    H = Math.max(1, r.height)
    navH = Math.round(Math.min(64, Math.max(46, H * 0.07)))
    const narrow = W <= 720
    barH = Math.round(narrow ? Math.min(240, Math.max(176, H * 0.28)) : Math.min(170, Math.max(104, H * 0.178)))
    root.style.setProperty("--hrh-nav", navH + "px")
    root.style.setProperty("--hrh-bar", barH + "px")
    if (built) {
      built.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      built.renderer.setSize(W, H, false)
      built.camera.aspect = W / H
    }
  }
  measure()

  const framings = () => {
    const aspect = W / H
    const frac = aspect > 1.2 ? 0.5 : aspect > 0.8 ? 0.66 : 0.8
    const vfovOut = 30
    const tv = Math.tan(((vfovOut / 2) * Math.PI) / 180)
    const halfW = (2 * RING_R) / frac / 2
    let D = halfW / (aspect * tv)
    D = Math.max(D, (RING_R * 1.35) / tv)
    const el = (37 * Math.PI) / 180
    const outside = {
      px: 0,
      py: D * Math.sin(el),
      pz: D * Math.cos(el),
      tx: aspect > 1.2 ? 0.1 : 0,
      ty: -0.04,
      tz: 0,
      vfov: vfovOut,
      roll: 0.13,
    }
    const insetH = Math.max(1, H - navH - barH)
    const insetAspect = W / insetH
    const hfov = 128
    const th = Math.tan(((hfov / 2) * Math.PI) / 180)
    const tvIn = Math.min(th / Math.max(0.3, insetAspect), 0.85)
    const vInFull = (2 * Math.atan(tvIn * (H / insetH)) * 180) / Math.PI
    const inside = {
      px: 0,
      py: 0,
      pz: 0.12 * RING_R,
      tx: 0,
      ty: 0,
      tz: -RING_R,
      vfov: Math.min(160, vInFull),
      roll: 0,
    }
    return { outside, inside }
  }
  let frame = framings()

  let alive = true
  let ready = false
  let startAt = -1
  const cardImgs = cards.map(loadImage)
  const cap = new Promise((resolve) => setTimeout(() => resolve(null), 5000))
  Promise.race([Promise.all(cardImgs), cap]).then(async () => {
    if (!alive || !built) {
      ready = true
      startAt = performance.now()
      root.dataset.ready = "1"
      return
    }
    const maxAniso = built.renderer.capabilities.getMaxAnisotropy()
    for (let k = 0; k < n; k++) {
      const img = await Promise.race([cardImgs[k % cardImgs.length], Promise.resolve(null)])
      const tex = new THREE.CanvasTexture(cardCanvas(img))
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = Math.min(8, maxAniso)
      built.mats[k].map = tex
      built.mats[k].needsUpdate = true
    }
    ready = true
    startAt = performance.now()
    root.dataset.ready = "1"
  })

  let drag = 0
  let vel = 0
  let dragging = false
  let lastX = 0
  let lastT = 0
  const onDown = (e) => {
    if (reduced || clock() < T.idle) return
    dragging = true
    lastX = e.clientX
    lastT = performance.now()
    vel = 0
    sceneEl.setPointerCapture(e.pointerId)
    sceneEl.setAttribute("data-drag", "")
  }
  const onMove = (e) => {
    if (!dragging) return
    const now = performance.now()
    const dx = e.clientX - lastX
    const d = (dx / Math.max(320, W)) * 2.4
    drag += d
    vel = d / Math.max(8, now - lastT)
    lastX = e.clientX
    lastT = now
  }
  const onUp = (e) => {
    if (!dragging) return
    dragging = false
    sceneEl.removeAttribute("data-drag")
    if (sceneEl.hasPointerCapture(e.pointerId)) sceneEl.releasePointerCapture(e.pointerId)
  }
  sceneEl.addEventListener("pointerdown", onDown)
  sceneEl.addEventListener("pointermove", onMove)
  sceneEl.addEventListener("pointerup", onUp)
  sceneEl.addEventListener("pointercancel", onUp)

  const clock = () => {
    if (!ready) return 0
    if (reduced) return T.end + 2
    return (performance.now() - startAt) / 1000
  }

  const letters = markEl ? Array.from(markEl.querySelectorAll("[data-l]")) : []
  const extras = markEl ? Array.from(markEl.querySelectorAll("[data-x]")) : []
  const cols = countEl ? Array.from(countEl.querySelectorAll("[data-c]")) : []
  const navItems = navEl ? Array.from(navEl.querySelectorAll("[data-n]")) : []
  const lines = barEl ? Array.from(barEl.querySelectorAll("[data-line]")) : []
  const unders = barEl ? Array.from(barEl.querySelectorAll("[data-u]")) : []
  const statEls = barEl ? Array.from(barEl.querySelectorAll("[data-s]")) : []
  const slot = (Math.PI * 2) / n

  let raf = 0
  let visible = true
  let lastFrame = performance.now()
  const draw = () => {
    raf = 0
    const now = performance.now()
    const dt = Math.min(0.05, (now - lastFrame) / 1000)
    lastFrame = now
    const t = clock()

    if (markEl) {
      const big = Math.min(58, Math.max(30, W * 0.034))
      const small = W < 480 ? 14 : 15
      const k = easeInOut3(span(t, T.shrink))
      const fs = lerp(big, small, k)
      markEl.style.fontSize = fs.toFixed(2) + "px"
      const topBig = Math.round(H * 0.045)
      const topNav = (navH - small) / 2 - small * 0.06
      markEl.style.top = lerp(topBig, topNav, k).toFixed(2) + "px"
      letters.forEach((el, i) => {
        const p = easeOut3(clamp01((t - T.markIn[0] - i * 0.09) / 0.4))
        el.style.transform = "translateY(" + ((1 - p) * 110).toFixed(1) + "%)"
      })
      extras.forEach((el, i) => {
        const p = easeOut3(clamp01((t - T.suffix[0] - i * 0.035) / 0.28))
        el.style.transform = "translateY(" + ((1 - p) * 110).toFixed(1) + "%)"
        const box = el.parentElement
        if (box) box.style.maxWidth = p >= 1 ? "none" : (p * 1.1).toFixed(3) + "em"
      })
      root.style.setProperty("--hrh-markw", Math.round(markEl.offsetWidth) + "px")
    }

    if (countEl) {
      const c = countAt(t)
      const rise = easeOut3(span(t, T.countRise))
      const out = span(t, T.countOut)
      countEl.style.opacity = (rise * (1 - out)).toFixed(3)
      countEl.style.transform = "translateY(" + ((1 - rise) * 40 + out * -12).toFixed(1) + "px)"
      countEl.style.visibility = out >= 1 || t <= 0 ? "hidden" : "visible"
      cols.forEach((el, i) => {
        el.style.transform = "translateY(" + (-odometer(c, 2 - i) * (100 / 11)).toFixed(3) + "%)"
      })
    }

    const skyK = easeOut3(span(t, T.sky))
    if (skyEl) skyEl.style.opacity = skyK.toFixed(3)
    if (coverEl) coverEl.style.opacity = (1 - skyK).toFixed(3)

    const fk = easeOut3(span(t, T.frame))
    const side = Math.round(lerp(0, W <= 720 ? 8 : 12, fk))
    sceneEl.style.clipPath =
      "inset(" +
      lerp(0, navH, fk).toFixed(1) +
      "px " +
      side +
      "px " +
      lerp(0, barH, fk).toFixed(1) +
      "px " +
      side +
      "px round " +
      lerp(0, 14, fk).toFixed(1) +
      "px)"
    if (t >= T.idle && !reduced) sceneEl.setAttribute("data-live", "")
    else sceneEl.removeAttribute("data-live")

    navItems.forEach((el, i) => {
      const p = easeOut3(clamp01((t - T.links[0] - i * 0.05) / 0.3))
      if (p >= 1) {
        el.style.opacity = ""
        el.style.transform = ""
        el.style.visibility = ""
        el.setAttribute("data-done", "")
        return
      }
      el.removeAttribute("data-done")
      el.style.opacity = (p * 0.86).toFixed(3)
      el.style.transform = "translateY(" + ((1 - p) * 8).toFixed(1) + "px)"
      el.style.visibility = p > 0 ? "visible" : "hidden"
    })
    lines.forEach((el, i) => {
      const p = easeOut3(span(t, i === 0 ? T.line1 : T.line2))
      el.style.transform = "translateY(" + ((1 - p) * 105).toFixed(1) + "%)"
    })
    unders.forEach((el, i) => {
      const p = easeInOut3(clamp01((t - T.underline[0] - i * 0.08) / 0.4))
      el.style.backgroundSize = (p * 100).toFixed(1) + "% 1px"
      const sup = el.firstElementChild
      if (sup) sup.style.opacity = (p * 0.75).toFixed(3)
    })
    statEls.forEach((el, i) => {
      const st = STATS[i]
      if (!st) return
      const p = easeOut3(span(t, T.stats))
      const shown = span(t, [T.stats[0] - 0.12, T.stats[0] + 0.1])
      const num = el.querySelector("b")
      if (num) num.textContent = (st.value * p).toFixed(st.decimals || 0) + (st.suffix || "")
      el.style.opacity = shown.toFixed(3)
      el.style.transform = "translateY(" + ((1 - shown) * 8).toFixed(1) + "px)"
    })
    if (hintEl) {
      const p = easeOut3(span(t, [T.end - 0.2, T.end + 0.25]))
      hintEl.style.opacity = (p * 0.78).toFixed(3)
    }

    if (built) {
      const { renderer, scene, camera, ring, cards: meshes, mats } = built
      if (!dragging) {
        drag += vel * dt * 1000
        vel *= Math.pow(0.0025, dt)
      }
      ring.rotation.y = ringYaw(reduced ? 0 : t, slot) + drag
      root.dataset.yaw = ring.rotation.y.toFixed(4)
      const cam = cameraAt(t, frame.outside, frame.inside)
      ring.rotation.z = cam.roll
      camera.fov = cam.vfov
      camera.position.set(cam.px, cam.py, cam.pz)
      camera.lookAt(cam.tx, cam.ty, cam.tz)
      const centre = lerp(H / 2, (navH + (H - barH)) / 2, fk)
      camera.setViewOffset(W, H, 0, H / 2 - centre, W, H)
      camera.updateProjectionMatrix()
      for (let k = 0; k < meshes.length; k++) {
        const p = cardShown(t, k, meshes.length)
        const mesh = meshes[k]
        mesh.visible = p > 0
        if (!mesh.visible) continue
        const s = lerp(0.55, 1, easeOutBack(p))
        mesh.scale.set(s, s, s)
        mesh.rotation.x = 0
        mesh.rotation.z = (1 - easeOut3(p)) * -0.32
        mats[k].opacity = Math.min(1, p * 3)
        mesh.position.y = (1 - easeOut3(p)) * -0.08
      }
      renderer.render(scene, camera)
    }

    const moving = !reduced && (t < T.end + 1 || dragging || Math.abs(vel) > 1e-5 || t >= T.idle)
    if (visible && (moving || !ready)) raf = requestAnimationFrame(draw)
  }

  const kick = () => {
    if (!raf && visible) {
      lastFrame = performance.now()
      raf = requestAnimationFrame(draw)
    }
  }
  kick()

  const ro = new ResizeObserver(() => {
    measure()
    frame = framings()
    if (!raf) draw()
  })
  ro.observe(root)
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    if (visible) kick()
  })
  io.observe(root)

  return () => {
    alive = false
    if (raf) cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    sceneEl.removeEventListener("pointerdown", onDown)
    sceneEl.removeEventListener("pointermove", onMove)
    sceneEl.removeEventListener("pointerup", onUp)
    sceneEl.removeEventListener("pointercancel", onUp)
    built?.dispose()
  }
}

export function startHalo(root) {
  if (!root) return
  let stop = () => {}
  const boot = () => {
    stop()
    root.removeAttribute("data-ready")
    stop = mount(root, HALO_CARDS)
  }
  const replay = root.querySelector("[data-replay]")
  if (replay) replay.addEventListener("click", boot)
  boot()
}
