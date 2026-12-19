/* Renderer Canvas 2D. O preview e o export usam o mesmo desenho. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})
  const images = new Map()
  let scratch = null
  let noise = null

  M.loadImage = function loadImage(src) {
    if (!src) return Promise.resolve(null)
    if (images.has(src)) return images.get(src)
    const pending = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = src
    })
    images.set(src, pending)
    return pending
  }

  function scratch2d(w, h) {
    if (!scratch) scratch = document.createElement("canvas")
    const width = Math.max(1, Math.ceil(w))
    const height = Math.max(1, Math.ceil(h))
    if (scratch.width !== width) scratch.width = width
    if (scratch.height !== height) scratch.height = height
    const ctx = scratch.getContext("2d")
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.filter = "none"
    ctx.globalAlpha = 1
    return ctx
  }

  function noiseTile() {
    if (noise) return noise
    noise = document.createElement("canvas")
    noise.width = 140
    noise.height = 140
    const ctx = noise.getContext("2d")
    const data = ctx.createImageData(140, 140)
    for (let i = 0; i < data.data.length; i += 4) {
      const v = (Math.random() * 255) | 0
      data.data[i] = v
      data.data[i + 1] = v
      data.data[i + 2] = v
      data.data[i + 3] = 255
    }
    ctx.putImageData(data, 0, 0)
    return noise
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r || 0, w / 2, h / 2))
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
  }

  function rad(ctx, x, y, radius, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function paintScene(ctx, scene, x, y, w, h, pal) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()
    const bg = ctx.createLinearGradient(x, y, x + w, y + h)
    bg.addColorStop(0, pal.bg2 || pal.bg)
    bg.addColorStop(1, pal.bg)
    ctx.fillStyle = bg
    ctx.fillRect(x, y, w, h)

    if (scene === "glow") {
      rad(ctx, x + w * 0.78, y + h * 0.22, w * 0.62, pal.accent, 0.85)
      rad(ctx, x + w * 0.18, y + h * 0.8, w * 0.5, pal.accent2, 0.7)
      for (let i = 0; i < 8; i++) {
        ctx.beginPath()
        ctx.fillStyle = i % 2 ? pal.accent : "#f4fff8"
        ctx.globalAlpha = 0.22
        ctx.arc(x + w * 0.12 + i * w * 0.1, y + h * 0.58 + Math.sin(i * 1.3) * h * 0.1, w * 0.055, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    } else if (scene === "interior") {
      ctx.fillStyle = "#f3e2cf"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "rgba(255,244,220,.85)"
      ctx.fillRect(x + w * 0.08, y, w * 0.28, h)
      ctx.fillStyle = "#e7d2bc"
      roundRect(ctx, x + w * 0.06, y + h * 0.58, w * 0.88, h * 0.28, 28)
      ctx.fill()
      ctx.fillStyle = "#d7b89a"
      roundRect(ctx, x + w * 0.1, y + h * 0.5, w * 0.34, h * 0.16, 16)
      ctx.fill()
      ctx.fillStyle = "#c4623a"
      ctx.globalAlpha = 0.35
      ctx.fillRect(x + w * 0.62, y + h * 0.08, w * 0.1, h * 0.42)
      ctx.globalAlpha = 1
    } else if (scene === "pop") {
      ctx.fillStyle = pal.bg
      ctx.fillRect(x, y, w, h)
      ctx.save()
      ctx.translate(x + w * 0.35, y + h * 0.4)
      ctx.rotate(-0.18)
      ctx.fillStyle = pal.accent2
      ctx.fillRect(-w * 0.28, -h * 0.18, w * 0.56, h * 0.36)
      ctx.restore()
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(x + w * 0.72, y + h * 0.3, w * 0.18, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.ink
      ctx.fillRect(x + w * 0.08, y + h * 0.62, w * 0.42, h * 0.1)
    } else if (scene === "cutout") {
      ctx.fillStyle = pal.card
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.42, Math.min(w, h) * 0.28, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.bg2
      roundRect(ctx, x + w * 0.18, y + h * 0.58, w * 0.64, h * 0.28, 40)
      ctx.fill()
    } else if (scene === "clinic") {
      ctx.fillStyle = "#f7fbfa"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#f0d2c4"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.52, y + h * 0.46, w * 0.28, h * 0.34, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = Math.max(2, w * 0.012)
      ctx.beginPath()
      ctx.moveTo(x + w * 0.5, y + h * 0.18)
      ctx.lineTo(x + w * 0.5, y + h * 0.38)
      ctx.moveTo(x + w * 0.4, y + h * 0.28)
      ctx.lineTo(x + w * 0.6, y + h * 0.28)
      ctx.stroke()
    } else if (scene === "ivory") {
      ctx.fillStyle = "#fbf7f0"
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = Math.max(2, w * 0.015)
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.48, Math.min(w, h) * 0.28, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.48, Math.min(w, h) * 0.18, 0, Math.PI * 2)
      ctx.stroke()
    } else if (scene === "skyline") {
      const sky = ctx.createLinearGradient(x, y, x, y + h)
      sky.addColorStop(0, "#243044")
      sky.addColorStop(0.55, "#8C6232")
      sky.addColorStop(1, "#120E0A")
      ctx.fillStyle = sky
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#0C0C0C"
      const blocks = [0.08, 0.22, 0.38, 0.52, 0.66, 0.8]
      blocks.forEach((bx, i) => {
        const bh = h * (0.18 + (i % 3) * 0.1)
        ctx.fillRect(x + w * bx, y + h * 0.62 - bh, w * 0.12, bh + h * 0.4)
      })
      ctx.fillStyle = pal.accent
      ctx.fillRect(x, y + h * 0.62, w, Math.max(2, h * 0.008))
    } else if (scene === "sport") {
      ctx.fillStyle = "#101010"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = pal.accent
      ctx.save()
      ctx.translate(x + w * 0.15, y)
      ctx.rotate(-0.35)
      ctx.fillRect(0, h * 0.2, w * 0.18, h * 1.1)
      ctx.restore()
      ctx.fillStyle = "#1c1c1c"
      roundRect(ctx, x + w * 0.28, y + h * 0.22, w * 0.5, h * 0.62, w * 0.08)
      ctx.fill()
    } else if (scene === "botanical") {
      ctx.fillStyle = "#e7f2e4"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#b7d2b4"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.3, y + h * 0.4, w * 0.32, h * 0.28, -0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#f2d7c4"
      ctx.beginPath()
      ctx.arc(x + w * 0.62, y + h * 0.42, Math.min(w, h) * 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.accent
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(x + w * 0.74, y + h * 0.7, w * 0.16, h * 0.08, 0.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    } else if (scene === "fashion") {
      ctx.fillStyle = "#2a2725"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#cbb39a"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.5, y + h * 0.42, w * 0.28, h * 0.36, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#1a1918"
      ctx.fillRect(x, y + h * 0.72, w, h * 0.28)
      ctx.fillStyle = pal.accent
      ctx.fillRect(x + w * 0.2, y + h * 0.72, w * 0.6, Math.max(3, h * 0.01))
    } else if (scene === "impacto") {
      ctx.fillStyle = "#120e0c"
      ctx.fillRect(x, y, w, h)
      rad(ctx, x + w * 0.55, y + h * 0.28, w * 0.55, "#c47a4a", 0.55)
      ctx.fillStyle = "#1a120f"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.5, y + h * 0.34, w * 0.22, h * 0.28, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#3a241c"
      ctx.fillRect(x + w * 0.28, y + h * 0.48, w * 0.44, h * 0.52)
    } else if (scene === "bastidor") {
      ctx.fillStyle = "#161311"
      ctx.fillRect(x, y, w, h)
      rad(ctx, x + w * 0.22, y + h * 0.4, w * 0.48, "#e7b089", 0.35)
      ctx.fillStyle = "#2a211c"
      roundRect(ctx, x + w * 0.18, y + h * 0.22, w * 0.38, h * 0.5, 18)
      ctx.fill()
    } else if (scene === "splitL") {
      ctx.fillStyle = "#e7d7c4"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#f4e6d4"
      ctx.fillRect(x, y, w * 0.35, h)
      ctx.fillStyle = "#c9a88a"
      roundRect(ctx, x + w * 0.12, y + h * 0.42, w * 0.7, h * 0.28, 20)
      ctx.fill()
      ctx.fillStyle = "#8c5a3c"
      ctx.fillRect(x + w * 0.62, y + h * 0.12, w * 0.08, h * 0.36)
    } else if (scene === "splitR") {
      ctx.fillStyle = "#1c2430"
      ctx.fillRect(x, y, w, h)
      rad(ctx, x + w * 0.6, y + h * 0.3, w * 0.5, "#d7e4ea", 0.4)
      ctx.fillStyle = "#cbb6a2"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.48, y + h * 0.42, w * 0.22, h * 0.3, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#10161c"
      ctx.fillRect(x, y + h * 0.72, w, h * 0.28)
    } else if (scene === "claro") {
      ctx.fillStyle = "#f3efe8"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "rgba(255,248,236,.9)"
      ctx.fillRect(x + w * 0.08, y, w * 0.28, h)
      ctx.fillStyle = "#e4d5c4"
      roundRect(ctx, x + w * 0.08, y + h * 0.55, w * 0.84, h * 0.22, 24)
      ctx.fill()
      ctx.fillStyle = "#b7cbb8"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.78, y + h * 0.38, w * 0.12, h * 0.16, 0.4, 0, Math.PI * 2)
      ctx.fill()
    } else if (scene === "schema") {
      ctx.fillStyle = pal.bg
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = pal.accent
      ctx.globalAlpha = 0.8
      ctx.lineWidth = Math.max(1.5, w * 0.004)
      ctx.strokeRect(x + w * 0.12, y + h * 0.16, w * 0.76, h * 0.68)
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.18, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x + w * 0.5, y + h * 0.2)
      ctx.lineTo(x + w * 0.5, y + h * 0.8)
      ctx.moveTo(x + w * 0.2, y + h * 0.5)
      ctx.lineTo(x + w * 0.8, y + h * 0.5)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  const videoPool = new Map()
  M.videoEl = function videoEl(src) {
    if (!src) return null
    let video = videoPool.get(src)
    if (!video) {
      video = document.createElement("video")
      video.crossOrigin = "anonymous"
      video.playsInline = true
      video.preload = "auto"
      video.muted = true
      video.src = src
      videoPool.set(src, video)
    }
    return video
  }

  function paintMotion(ctx, kind, w, h, time, pal) {
    const t = time || 0
    ctx.save()
    ctx.fillStyle = "#120e0c"
    ctx.fillRect(0, 0, w, h)
    if (kind === "grade") {
      ctx.strokeStyle = "rgba(240,74,20,.45)"
      ctx.lineWidth = 1
      const gap = Math.max(18, w / 18)
      const shift = (t * 40) % gap
      for (let x = -gap + shift; x < w + gap; x += gap) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = -gap + shift; y < h + gap; y += gap) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      ctx.fillStyle = "#f04a14"
      ctx.globalAlpha = 0.85
      ctx.fillRect(w * 0.12, h * 0.18, w * 0.22, 8)
    } else if (kind === "particulas") {
      for (let i = 0; i < 36; i++) {
        const speed = 18 + (i % 5) * 12
        const x = ((i * 97 + t * speed) % (w + 40)) - 20
        const y = (i * 53) % h
        ctx.globalAlpha = 0.25 + (i % 4) * 0.15
        ctx.fillStyle = i % 3 === 0 ? "#f04a14" : "#f7f4ef"
        ctx.beginPath()
        ctx.arc(x, y, 2 + (i % 4), 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      const pulse = 0.45 + 0.28 * Math.sin(t * 2.1)
      rad(ctx, w * 0.5, h * 0.38, w * pulse, (pal && pal.accent) || "#f04a14", 0.85)
      ctx.fillStyle = "#1a120f"
      ctx.globalAlpha = 0.9
      ctx.beginPath()
      ctx.ellipse(w * 0.5, h * 0.36 + Math.sin(t) * 8, w * 0.2, h * 0.24, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  function textEntrance(env) {
    const still = { alpha: 1, x: 0, y: 0, scale: 1 }
    if (!env.opts || !env.opts.animate) return still
    const kind = (env.project.video && env.project.video.textAnim) || "none"
    if (kind === "none") return still
    const t = Math.min(1, Math.max(0, (env.opts.time || 0) / 0.6))
    const e = 1 - Math.pow(1 - t, 3)
    if (kind === "slide") return { alpha: e, x: (1 - e) * -42 * env.s, y: 0, scale: 1 }
    if (kind === "zoom") return { alpha: e, x: 0, y: 0, scale: 0.92 + 0.08 * e }
    if (kind === "progressive") return { alpha: 0.35 + 0.65 * e, x: 0, y: (1 - e) * 12 * env.s, scale: 1 }
    return { alpha: e, x: 0, y: (1 - e) * 34 * env.s, scale: 1 }
  }

  function drawNewsChrome(env) {
    const video = env.project.video || {}
    if (env.project.format !== "video" && !video.newsBar && !video.newsBadge) return
    if (!video.newsBar && !video.newsBadge) return
    const { ctx, w, s } = env
    const count = Math.max(1, (env.project.slides || []).length)
    const index = env.opts.slideIndex || 0
    const progress = env.opts.progress == null ? 1 : env.opts.progress
    if (video.newsBar) {
      const gap = 6 * s
      const barW = (w - 48 * s - gap * (count - 1)) / count
      const y = 14 * s
      for (let i = 0; i < count; i++) {
        const x = 24 * s + i * (barW + gap)
        ctx.fillStyle = "rgba(255,255,255,.28)"
        ctx.fillRect(x, y, barW, 4 * s)
        const fill = i < index ? 1 : i === index ? progress : 0
        if (fill > 0) {
          ctx.fillStyle = "#ffffff"
          ctx.fillRect(x, y, barW * fill, 4 * s)
        }
      }
    }
    if (video.newsBadge) {
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin((env.opts.time || 0) * 5))
      const label = video.badgeText || "AGORA"
      ctx.save()
      ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
      const tw = ctx.measureText(label).width
      const x = w - tw - 56 * s
      const y = 36 * s
      ctx.fillStyle = "rgba(0,0,0,.45)"
      roundRect(ctx, x - 16 * s, y - 14 * s, tw + 36 * s, 28 * s, 14 * s)
      ctx.fill()
      ctx.fillStyle = "#f04a14"
      ctx.globalAlpha = pulse
      ctx.beginPath()
      ctx.arc(x - 4 * s, y, 4 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = "#fff"
      ctx.textBaseline = "middle"
      ctx.fillText(label, x + 6 * s, y)
      ctx.restore()
    }
  }

  function paintPhoto(env, area, rotation, pack) {
    pack = pack || {}
    const media = pack.media || env.slide.media || M.defaultMedia()
    const s = env.s
    const padTop = (media.padTop || 0) * s
    const padBottom = (media.padBottom || 0) * s
    const box = {
      x: area.x,
      y: area.y + padTop,
      w: Math.max(8, area.w),
      h: Math.max(8, area.h - padTop - padBottom),
    }
    const radius = (media.radius || 0) > 0 ? media.radius * s : area.radius || 0
    const ken = 1 + ((env.opts && env.opts.ken) || 0) * 0.08
    const scale = (media.scale || 1) * ken
    const local = scratch2d(box.w, box.h)
    const filter = [
      `blur(${Math.max(0, media.blur || 0)}px)`,
      `saturate(${media.saturation == null ? 1 : media.saturation})`,
      `brightness(${media.brightness == null ? 1 : media.brightness})`,
      `contrast(${media.contrast == null ? 1 : media.contrast})`,
    ].join(" ")
    local.filter = filter
    local.save()
    local.translate(box.w / 2 + (media.x || 0) * box.w, box.h / 2 + (media.y || 0) * box.h)
    local.scale(scale, scale)
    local.translate(-box.w / 2, -box.h / 2)
    const photo = pack.img !== undefined ? pack.img : env.img
    const videoSrc = media.kind === "video" ? media.videoUrl || "" : ""
    const video = videoSrc && M.videoEl ? M.videoEl(videoSrc) : null
    if (video) {
      video.muted = media.muted !== false
      video.loop = media.loop !== false
      const rate = Number(media.speed) || 1
      if (video.playbackRate !== rate) video.playbackRate = rate
    }
    let drewVideo = false
    if (video && video.readyState >= 2) {
      try {
        const iw = video.videoWidth || box.w
        const ih = video.videoHeight || box.h
        const cover = Math.max(box.w / iw, box.h / ih)
        const dw = iw * cover
        const dh = ih * cover
        local.drawImage(video, (box.w - dw) / 2, (box.h - dh) / 2, dw, dh)
        drewVideo = true
      } catch (error) {
        drewVideo = false
      }
    }
    if (drewVideo) {
      /* frame do vídeo */
    } else if ((media.kind === "motion" && media.motion) || (media.kind === "video" && media.motion)) {
      paintMotion(local, media.motion, box.w, box.h, (env.opts && env.opts.time) || 0, env.pal)
    } else if (photo) {
      const iw = photo.width
      const ih = photo.height
      const cover = Math.max(box.w / iw, box.h / ih)
      const dw = iw * cover
      const dh = ih * cover
      local.drawImage(photo, (box.w - dw) / 2, (box.h - dh) / 2, dw, dh)
    } else {
      paintScene(local, pack.scene || area.scene || env.template.scene, 0, 0, box.w, box.h, env.pal)
    }
    local.restore()
    local.filter = "none"

    const ctx = env.ctx
    ctx.save()
    if (rotation) {
      const cx = box.x + box.w / 2
      const cy = box.y + box.h / 2
      ctx.translate(cx, cy)
      ctx.rotate(rotation)
      ctx.translate(-cx, -cy)
    }
    roundRect(ctx, box.x, box.y, box.w, box.h, radius)
    ctx.clip()
    ctx.globalAlpha = media.opacity == null ? 1 : media.opacity
    ctx.drawImage(scratch, box.x, box.y, box.w, box.h)
    ctx.restore()
    if (!pack.silent) {
      env.regions.push({
        id: pack.region || "media",
        label: pack.label || "Foto",
        x: area.x,
        y: area.y,
        w: area.w,
        h: area.h,
      })
    }
  }

  function paintOverlay(ctx, w, h, mode, opacity) {
    if (!mode || mode === "none" || !opacity) return
    ctx.save()
    if (mode === "bottom") {
      const g = ctx.createLinearGradient(0, h * 0.28, 0, h)
      g.addColorStop(0, "rgba(0,0,0,0)")
      g.addColorStop(0.55, "rgba(0,0,0," + opacity * 0.35 + ")")
      g.addColorStop(1, "rgba(0,0,0," + opacity + ")")
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    } else if (mode === "light") {
      ctx.fillStyle = "rgba(255,250,244," + opacity + ")"
      ctx.fillRect(0, 0, w, h)
    } else if (mode === "full-dark") {
      ctx.fillStyle = "rgba(0,0,0," + opacity + ")"
      ctx.fillRect(0, 0, w, h)
    }
    ctx.restore()
  }

  function paintTexture(ctx, w, h, kind, s, color) {
    if (!kind || kind === "none") return
    const ink = color || "rgba(17,17,17,.4)"
    ctx.save()
    if (kind === "noise") {
      ctx.globalAlpha = 0.16
      const tile = noiseTile()
      const pattern = ctx.createPattern(tile, "repeat")
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, w, h)
    } else if (kind === "grid") {
      ctx.globalAlpha = 0.35
      ctx.strokeStyle = ink
      ctx.lineWidth = 1
      const gap = 56 * s
      for (let x = gap; x < w; x += gap) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = gap; y < h; y += gap) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
    } else if (kind === "halftone") {
      ctx.fillStyle = ink
      const gap = 22 * s
      for (let y = gap; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          ctx.globalAlpha = 0.05 + ((x + y) % 5) * 0.015
          ctx.beginPath()
          ctx.arc(x, y, 1.6 * s, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.restore()
  }

  function fontOf(style, size, italic) {
    const weight = style.weight || (style.bold ? 700 : 500)
    const posture = italic || style.italic ? "italic" : "normal"
    return posture + " " + weight + " " + size + "px " + M.fontStack(style.font)
  }

  function markedWords(text, upper) {
    const raw = String(text || "")
    const chunks = []
    const re = /\*([^*]+)\*/g
    let last = 0
    let match
    while ((match = re.exec(raw))) {
      if (match.index > last) chunks.push({ text: raw.slice(last, match.index), accent: false })
      chunks.push({ text: match[1], accent: true })
      last = match.index + match[0].length
    }
    if (last < raw.length) chunks.push({ text: raw.slice(last), accent: false })
    const words = []
    chunks.forEach((chunk) => {
      const value = upper ? chunk.text.toUpperCase() : chunk.text
      value.split(/\s+/).filter(Boolean).forEach((word) => words.push({ word: word, accent: chunk.accent }))
    })
    return words
  }

  function drawRich(env, text, highlight, box, style, color, accent, regionId) {
    const ctx = env.ctx
    ctx.letterSpacing = "0px"
    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    const tokens = markedWords(text, style.upper)
    const needle = String(highlight || "").replace(/\*/g, "").trim()
    const needleCmp = (style.upper ? needle.toUpperCase() : needle).toLowerCase()
    if (!tokens.length) {
      if (regionId) env.regions.push({ id: regionId, label: "Título", x: box.x, y: box.y, w: box.w, h: 8 })
      return { x: box.x, y: box.y, w: box.w, h: 0 }
    }
    const s = env.s
    let size = (style.weight ? style.size : style.size) * s * (env.short ? 0.8 : 1)
    const min = 22 * s
    const maxWidth = box.w
    let lines = []
    let lineHeight = size
    const spaceWords = tokens

    function wrap(fontSize) {
      ctx.save()
      ctx.font = fontOf(style, fontSize, false)
      ctx.letterSpacing = (style.tracking || 0) * s * (fontSize / (style.size * s || 1)) + "px"
      const space = ctx.measureText(" ").width
      const built = []
      let current = []
      let width = 0
      spaceWords.forEach((token) => {
        const wordWidth = ctx.measureText(token.word).width
        const next = current.length ? width + space + wordWidth : wordWidth
        if (current.length && next > maxWidth) {
          built.push(current)
          current = [token]
          width = wordWidth
        } else {
          current.push(token)
          width = next
        }
      })
      if (current.length) built.push(current)
      ctx.restore()
      return { built, lh: fontSize * (style.lineHeight || 1) }
    }

    let packed = wrap(size)
    while (size > min && packed.built.length * packed.lh > box.h) {
      size -= 2 * s
      packed = wrap(size)
    }
    lines = packed.built
    lineHeight = packed.lh

    let hStart = -1
    let hEnd = -1
    if (needleCmp) {
      const joined = spaceWords.map((token) => token.word).join(" ")
      const at = joined.toLowerCase().indexOf(needleCmp)
      if (at >= 0) {
        let cursor = 0
        spaceWords.forEach((token, index) => {
          const end = cursor + token.word.length
          if (end > at && cursor < at + needleCmp.length) {
            if (hStart < 0) hStart = index
            hEnd = index
          }
          cursor = end + 1
        })
      }
    }

    ctx.save()
    ctx.textBaseline = "top"
    const ent = textEntrance(env)
    ctx.translate(box.x + box.w / 2, box.y + box.h / 2)
    ctx.scale(ent.scale, ent.scale)
    ctx.translate(-(box.x + box.w / 2), -(box.y + box.h / 2))
    ctx.translate(ent.x, ent.y)
    ctx.globalAlpha *= ent.alpha
    let wordIndex = 0
    let y = box.y
    lines.forEach((line) => {
      const widths = line.map((token, index) => {
        const on = token.accent || (wordIndex + index >= hStart && wordIndex + index <= hEnd && hStart >= 0)
        ctx.font = fontOf(style, size, on)
        ctx.letterSpacing = (style.tracking || 0) * s * (size / (style.size * s || 1)) + "px"
        return ctx.measureText(token.word).width
      })
      ctx.font = fontOf(style, size, false)
      const space = ctx.measureText(" ").width
      const lineWidth = widths.reduce((sum, value) => sum + value, 0) + space * Math.max(0, line.length - 1)
      let x = box.x
      if (style.align === "center") x = box.x + (box.w - lineWidth) / 2
      if (style.align === "right") x = box.x + box.w - lineWidth
      line.forEach((token, index) => {
        const on = token.accent || (wordIndex >= hStart && wordIndex <= hEnd && hStart >= 0)
        ctx.font = fontOf(style, size, on)
        ctx.fillStyle = on ? accent : color
        ctx.fillText(token.word, x, y)
        x += widths[index] + space + (on ? 8 * s : 0)
        wordIndex += 1
      })
      y += lineHeight
    })
    ctx.restore()
    const bounds = { x: box.x, y: box.y, w: box.w, h: Math.max(lineHeight, y - box.y) }
    if (regionId) env.regions.push(Object.assign({ id: regionId, label: regionId === "body" ? "Corpo" : "Título" }, bounds))
    return bounds
  }

  function tracked(ctx, text, x, y, size, color, stack, align, spacing) {
    ctx.save()
    ctx.fillStyle = color
    ctx.font = "600 " + size + "px " + stack
    ctx.letterSpacing = (spacing == null ? size * 0.16 : spacing) + "px"
    ctx.textAlign = align || "left"
    ctx.textBaseline = "top"
    ctx.fillText(text, x, y)
    ctx.restore()
  }

  function drawFooter(env, color) {
    if (env.opts && env.opts.skipFooter) return
    const ctx = env.ctx
    const s = env.s
    const y = env.h - 48 * s
    ctx.save()
    ctx.fillStyle = color
    ctx.font = "600 " + 20 * s + "px " + M.fontStack("Inter")
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.letterSpacing = "0px"
    ctx.fillText(env.project.brand.handle || "", 56 * s, y)
    const hide =
      env.template.noSwipe ||
      !env.project.brand.showSwipe ||
      (env.opts && env.opts.isLast)
    if (!hide) {
      const label = "arrasta pro lado  →"
      ctx.font = "600 " + 18 * s + "px " + M.fontStack("Inter")
      const tw = ctx.measureText(label).width
      const pw = tw + 36 * s
      const ph = 44 * s
      const px = env.w - 48 * s - pw
      roundRect(ctx, px, y - ph / 2, pw, ph, ph / 2)
      ctx.lineWidth = 1.5 * s
      ctx.strokeStyle = color
      ctx.stroke()
      ctx.fillText(label, px + 18 * s, y)
    }
    ctx.restore()
  }

  function modes(env) {
    const colors = env.slide.colors || {}
    return {
      overlay: colors.overlay || env.template.overlay,
      opacity: colors.overlayOpacity == null ? env.template.overlayOpacity : colors.overlayOpacity,
      texture: colors.texture || env.template.texture || "none",
    }
  }

  function ink(style, fallback) {
    if (style && style.customColor && style.color) return style.color
    return fallback
  }

  function chromeOf(env) {
    const base = (env.template && env.template.chrome) || {}
    return Object.assign({
      topLeft: "Powered by Ultra Studio",
      topCenter: "@seuhandle",
      topRight: "01 //",
      eyebrow: "Por dentro dos bastidores",
      pill: "IA e ferramentas",
      category: "ESTUDO DE CASO",
      verified: true,
      divider: true,
      cardColor: "#F5F3EE",
      baseColor: "#000000",
      handle: (env.project.brand && env.project.brand.handle) || "@seuhandle",
    }, base, env.slide.chrome || {})
  }

  function slot(env, id) {
    return (env.slide.layout && env.slide.layout[id]) || {}
  }

  function hiddenSlot(env, id) {
    return slot(env, id).visible === false
  }

  function shift(env, id, x, y) {
    const node = slot(env, id)
    return { x: x + (node.dx || 0), y: y + (node.dy || 0), node: node }
  }

  function strengthOf(env) {
    const value = env.slide.layout && env.slide.layout.gradient
    return value == null ? 1 : Number(value)
  }

  function grade(ctx, w, h, stops, strength) {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    stops.forEach((stop) => {
      g.addColorStop(stop.at, "rgba(" + stop.rgb + "," + Math.max(0, Math.min(1, stop.a * strength)) + ")")
    })
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  function drawMetaBar(env, color) {
    if (hiddenSlot(env, "bar")) return
    const chrome = chromeOf(env)
    const { ctx, w, s } = env
    const pos = shift(env, "bar", 48 * s, 42 * s)
    ctx.save()
    ctx.font = "600 " + (15 * s) + "px " + M.fontStack("Inter")
    ctx.fillStyle = color || "rgba(255,255,255,.94)"
    ctx.textBaseline = "middle"
    ctx.shadowColor = color ? "rgba(0,0,0,0)" : "rgba(0,0,0,.55)"
    ctx.shadowBlur = color ? 0 : 8 * s
    ctx.textAlign = "left"
    ctx.fillText(chrome.topLeft || "", pos.x, pos.y)
    ctx.textAlign = "center"
    ctx.fillText(chrome.topCenter || "", w / 2 + (pos.node.dx || 0), pos.y)
    ctx.textAlign = "right"
    ctx.fillText(chrome.topRight || "", w - 48 * s + (pos.node.dx || 0), pos.y)
    ctx.restore()
    env.regions.push({
      id: "bar",
      label: "Barra Topo",
      x: 20 * s + (pos.node.dx || 0),
      y: pos.y - 20 * s,
      w: w - 40 * s,
      h: 40 * s,
    })
  }

  function drawAuthor(env, x, y, color) {
    if (hiddenSlot(env, "author")) return null
    const pos = shift(env, "author", x, y)
    const s = env.s
    const ctx = env.ctx
    const chrome = chromeOf(env)
    const radius = 22 * s
    ctx.save()
    ctx.beginPath()
    ctx.arc(pos.x + radius, pos.y, radius, 0, Math.PI * 2)
    ctx.fillStyle = "#F04E23"
    ctx.fill()
    if (env.avatar) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(pos.x + radius, pos.y, radius - s, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(env.avatar, pos.x + s, pos.y - radius + s, (radius - s) * 2, (radius - s) * 2)
      ctx.restore()
    } else {
      ctx.fillStyle = "#fff"
      ctx.beginPath()
      ctx.moveTo(pos.x + radius, pos.y - 8 * s)
      ctx.lineTo(pos.x + radius + 7 * s, pos.y)
      ctx.lineTo(pos.x + radius, pos.y + 8 * s)
      ctx.lineTo(pos.x + radius - 7 * s, pos.y)
      ctx.closePath()
      ctx.fill()
    }
    const handle = chrome.handle || "@seuhandle"
    ctx.font = "700 " + 18 * s + "px " + M.fontStack("Inter")
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.fillStyle = color
    const textX = pos.x + radius * 2 + 12 * s
    ctx.fillText(handle, textX, pos.y)
    const textW = ctx.measureText(handle).width
    let width = textX + textW - pos.x
    if (chrome.verified !== false) {
      const bx = textX + textW + 8 * s
      ctx.beginPath()
      ctx.arc(bx + 9 * s, pos.y, 9 * s, 0, Math.PI * 2)
      ctx.fillStyle = "#1D9BF0"
      ctx.fill()
      ctx.strokeStyle = "#fff"
      ctx.lineWidth = 1.7 * s
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(bx + 4.5 * s, pos.y)
      ctx.lineTo(bx + 8 * s, pos.y + 3.5 * s)
      ctx.lineTo(bx + 14 * s, pos.y - 4 * s)
      ctx.stroke()
      width = bx + 20 * s - pos.x
    }
    ctx.restore()
    const box = { x: pos.x, y: pos.y - radius, w: width, h: radius * 2 }
    env.regions.push({ id: "author", label: "Autor", x: box.x, y: box.y, w: box.w, h: box.h })
    return box
  }

  function drawMovedText(env, id, box, style, color, accent) {
    const pos = shift(env, id, box.x, box.y)
    const width = pos.node.w ? env.w * (Number(pos.node.w) / 100) : box.w
    const x = style.align === "center" && !pos.node.dx ? (env.w - width) / 2 : pos.x
    const source = id === "body" ? env.slide.body : env.slide.headline
    return drawRich(env, source, env.slide.highlight, { x: x, y: pos.y, w: width, h: box.h }, style, color, accent, id)
  }

  function rule(ctx, x, y, w, color, weight) {
    ctx.save()
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, weight)
    ctx.restore()
  }

  const LAYOUTS = {
    "dark-glow"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const mode = modes(env)
      paintOverlay(ctx, w, h, mode.overlay, mode.opacity)
      paintTexture(ctx, w, h, mode.texture, s, "rgba(255,255,255,.35)")
      rad(ctx, w * 0.82, h * 0.16, w * 0.42, pal.accent, 0.35)
      tracked(ctx, project.brand.tag || "NOTA", 64 * s, 64 * s, 16 * s, pal.accent2, M.fontStack("Inter"), "left", 3 * s)
      tracked(ctx, slide.kicker || "01", 64 * s, 108 * s, 18 * s, pal.accent, M.fontStack("Instrument Serif"), "left", 0)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.52, w: w - 120 * s, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 16 * s, 120 * s, pal.accent2, 2 * s)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 32 * s, w: w - 160 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.text)
    },
    "editorial-claro"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, modes(env).texture, s)
      tracked(ctx, project.brand.name || "Editorial", 64 * s, 52 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.4 * s)
      tracked(ctx, slide.kicker + "  /  " + (project.brand.tag || "SÉRIE"), w - 64 * s, 52 * s, 14 * s, pal.muted, M.fontStack("Inter"), "right", 1.5 * s)
      const photoH = h * (env.short ? 0.36 : 0.42)
      paintPhoto(env, { x: 64 * s, y: 100 * s, w: w - 128 * s, h: photoH, radius: 18 * s })
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: 120 * s + photoH, w: w - 128 * s, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 12 * s, 88 * s, pal.accent, 3 * s)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 28 * s, w: w * 0.72, h: 150 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.ink)
    },
    "colagem-pop"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, "noise", s)
      ctx.save()
      ctx.translate(40 * s, 70 * s)
      ctx.rotate(-0.04)
      ctx.fillStyle = pal.accent
      ctx.fillRect(0, 0, 180 * s, 18 * s)
      ctx.restore()
      paintPhoto(env, { x: w * 0.34, y: 90 * s, w: w * 0.56, h: h * 0.46, radius: 10 * s }, -0.07)
      ctx.save()
      ctx.fillStyle = pal.accent2
      ctx.beginPath()
      ctx.arc(w * 0.3, 150 * s, 54 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 18 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(slide.kicker || "01", w * 0.3, 150 * s)
      ctx.restore()
      ctx.fillStyle = pal.ink
      roundRect(ctx, 48 * s, h * 0.58, w - 96 * s, h * 0.3, 18 * s)
      ctx.globalAlpha = 0.92
      ctx.fill()
      ctx.globalAlpha = 1
      const onDark = env.project.theme !== "light"
      const headColor = onDark ? pal.bg : "#fff"
      const head = drawRich(env, slide.headline, slide.highlight, { x: 72 * s, y: h * 0.6, w: w - 140 * s, h: h * 0.16 }, slide.headlineStyle, ink(slide.headlineStyle, headColor), pal.accent2, "headline")
      drawRich(env, slide.body, "", { x: 72 * s, y: head.y + head.h + 8 * s, w: w * 0.7, h: 90 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.accent), pal.accent2, "body")
      tracked(ctx, project.brand.handle || "", 64 * s, h - 52 * s, 18 * s, pal.ink, M.fontStack("Caveat"), "left", 0)
      if (!env.template.noSwipe && project.brand.showSwipe && !(env.opts && env.opts.isLast) && slide.role !== "cta") {
        tracked(ctx, "arrasta →", w - 64 * s, h - 52 * s, 22 * s, pal.accent, M.fontStack("Caveat"), "right", 0)
      }
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
    chapado(env) {
      const { ctx, w, h, s, pal, slide } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.save()
      ctx.globalAlpha = 0.16
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 420 * s + "px " + M.fontStack("Anton")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", 40 * s, 40 * s)
      ctx.restore()
      paintPhoto(env, { x: w * 0.52, y: h * 0.16, w: w * 0.4, h: h * 0.52, radius: 28 * s })
      const head = drawRich(env, slide.headline, slide.highlight, { x: 48 * s, y: h * 0.24, w: w * 0.46, h: h * 0.34 }, slide.headlineStyle, ink(slide.headlineStyle, "#fff"), pal.ink, "headline")
      drawRich(env, slide.body, "", { x: 48 * s, y: Math.max(head.y + head.h + 20 * s, h * 0.72), w: w * 0.78, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.card, "body")
      drawFooter(env, pal.card)
    },
    clinico(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = pal.accent
      ctx.fillRect(0, 0, 14 * s, h)
      tracked(ctx, "NOTA CLÍNICA", 64 * s, 64 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 3 * s)
      tracked(ctx, project.brand.name || "", w - 64 * s, 64 * s, 15 * s, pal.muted, M.fontStack("Inter"), "right", 1 * s)
      ctx.save()
      ctx.globalAlpha = 0.12
      ctx.fillStyle = pal.accent
      ctx.font = "500 " + 280 * s + "px " + M.fontStack("Instrument Serif")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", w - 360 * s, 120 * s)
      ctx.restore()
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.22, w: w - 140 * s, h: h * 0.28 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 16 * s, w - 128 * s, pal.line, 1)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 36 * s, w: w * 0.62, h: 180 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      paintPhoto(env, { x: w - 300 * s, y: h - 360 * s, w: 210 * s, h: 210 * s, radius: 105 * s })
      drawFooter(env, pal.accent)
    },
    "clean-luxury"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = pal.line
      ctx.lineWidth = 1.5 * s
      ctx.strokeRect(36 * s, 36 * s, w - 72 * s, h - 72 * s)
      ctx.strokeRect(48 * s, 48 * s, w - 96 * s, h - 96 * s)
      tracked(ctx, project.brand.name || "MAISON", w / 2, 78 * s, 16 * s, pal.accent, M.fontStack("Inter"), "center", 4 * s)
      paintPhoto(env, { x: w * 0.18, y: 130 * s, w: w * 0.64, h: h * (env.short ? 0.3 : 0.36), radius: 180 * s })
      const mode = modes(env)
      if (mode.overlay && mode.overlay !== "none") paintOverlay(ctx, w, h, mode.overlay, mode.opacity * 0.5)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 100 * s, y: h * 0.56, w: w - 200 * s, h: h * 0.18 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 140 * s, y: head.y + head.h + 16 * s, w: w - 280 * s, h: 120 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      tracked(ctx, slide.kicker || "", w / 2, h - 92 * s, 14 * s, pal.accent, M.fontStack("Inter"), "center", 3 * s)
      drawFooter(env, pal.ink)
    },
    "luxo-escuro"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: w * 0.42, h, radius: 0 })
      paintOverlay(ctx, w * 0.42, h, "full-dark", 0.15)
      ctx.fillStyle = pal.bg
      ctx.fillRect(w * 0.42, 0, w * 0.58, h)
      ctx.save()
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = 2 * s
      ctx.font = "700 " + (env.short ? 220 : 300) * s + "px " + M.fontStack("Bebas Neue")
      ctx.strokeText(slide.kicker || "01", w * 0.46, h * 0.2)
      ctx.restore()
      tracked(ctx, project.brand.tag || "ALTO PADRÃO", w * 0.48, h * 0.4, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.5 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: w * 0.48, y: h * 0.46, w: w * 0.46, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, w * 0.48, head.y + head.h + 12 * s, 100 * s, pal.accent, 2 * s)
      drawRich(env, slide.body, "", { x: w * 0.48, y: head.y + head.h + 28 * s, w: w * 0.44, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.accent)
    },
    "dark-sport"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const mode = modes(env)
      paintOverlay(ctx, w, h, mode.overlay, Math.max(mode.opacity, 0.45))
      paintTexture(ctx, w, h, mode.texture, s, pal.accent)
      ctx.fillStyle = pal.accent
      ctx.save()
      ctx.translate(0, h * 0.12)
      ctx.rotate(-0.08)
      ctx.fillRect(-40 * s, 0, w + 80 * s, 18 * s)
      ctx.restore()
      tracked(ctx, project.brand.tag || "TREINO", 56 * s, 56 * s, 16 * s, pal.accent, M.fontStack("Inter"), "left", 3 * s)
      ctx.fillStyle = pal.accent
      ctx.font = "700 " + 28 * s + "px " + M.fontStack("Anton")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", 56 * s, 96 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 56 * s, y: h * 0.5, w: w - 110 * s, h: h * 0.26 }, slide.headlineStyle, ink(slide.headlineStyle, "#fff"), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 56 * s, y: head.y + head.h + 16 * s, w: w - 140 * s, h: 120 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, "#fff")
    },
    botanico(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const card = { x: 64 * s, y: h * 0.2, w: w - 128 * s, h: h * (env.short ? 0.62 : 0.58) }
      ctx.save()
      roundRect(ctx, card.x, card.y, card.w, card.h, 36 * s)
      ctx.fillStyle = pal.card
      ctx.shadowColor = "rgba(20,40,30,.16)"
      ctx.shadowBlur = 30 * s
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = pal.line
      ctx.lineWidth = 1.5 * s
      ctx.stroke()
      ctx.restore()
      tracked(ctx, project.brand.name || "CASA", card.x + 36 * s, card.y + 32 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.6 * s)
      tracked(ctx, slide.kicker || "01", card.x + card.w - 36 * s, card.y + 32 * s, 15 * s, pal.muted, M.fontStack("Inter"), "right", 2 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: card.x + 36 * s, y: card.y + 90 * s, w: card.w - 72 * s, h: card.h * 0.42 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: card.x + 36 * s, y: head.y + head.h + 16 * s, w: card.w - 72 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.ink)
    },
    fashion(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      const mast = (project.brand.name || "REVISTA").toUpperCase()
      tracked(ctx, mast, w / 2, 36 * s, 42 * s, pal.text, M.fontStack("Playfair Display"), "center", 8 * s)
      rule(ctx, 48 * s, 96 * s, w - 96 * s, pal.line, 1)
      tracked(ctx, slide.kicker || "Nº 12", 56 * s, 108 * s, 14 * s, pal.accent, M.fontStack("Inter"), "left", 2 * s)
      tracked(ctx, project.brand.tag || "MODA", w - 56 * s, 108 * s, 14 * s, pal.muted, M.fontStack("Inter"), "right", 2 * s)
      const photoY = 150 * s
      const photoH = h * (env.short ? 0.4 : 0.5)
      paintPhoto(env, { x: 48 * s, y: photoY, w: w - 96 * s, h: photoH, radius: 8 * s })
      ctx.save()
      const fade = ctx.createLinearGradient(0, photoY + photoH * 0.45, 0, photoY + photoH)
      fade.addColorStop(0, "rgba(0,0,0,0)")
      fade.addColorStop(1, "rgba(0,0,0,.55)")
      ctx.fillStyle = fade
      ctx.fillRect(48 * s, photoY, w - 96 * s, photoH)
      ctx.restore()
      const head = drawRich(env, slide.headline, slide.highlight, { x: 56 * s, y: photoY + photoH - 20 * s, w: w - 120 * s, h: h * 0.16 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 56 * s, y: head.y + head.h + 12 * s, w: w * 0.7, h: 100 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.text)
    },
    threads(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      const card = { x: 54 * s, y: 70 * s, w: w - 108 * s, h: h - 140 * s }
      ctx.save()
      roundRect(ctx, card.x, card.y, card.w, card.h, 28 * s)
      ctx.fillStyle = pal.card
      ctx.shadowColor = "rgba(0,0,0,.08)"
      ctx.shadowBlur = 24 * s
      ctx.fill()
      ctx.restore()
      const avatar = 64 * s
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(card.x + 48 * s + avatar / 2, card.y + 48 * s + avatar / 2, avatar / 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 26 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      const initial = (project.brand.name || "N").trim().charAt(0).toUpperCase()
      ctx.fillText(initial, card.x + 48 * s + avatar / 2, card.y + 48 * s + avatar / 2)
      ctx.textAlign = "left"
      ctx.textBaseline = "top"
      ctx.fillStyle = pal.text
      ctx.font = "700 " + 26 * s + "px " + M.fontStack("Inter")
      ctx.fillText(project.brand.name || "Marca", card.x + 130 * s, card.y + 52 * s)
      ctx.fillStyle = pal.muted
      ctx.font = "500 " + 20 * s + "px " + M.fontStack("Inter")
      ctx.fillText(project.brand.handle || "", card.x + 130 * s, card.y + 84 * s)
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(card.x + card.w - 56 * s, card.y + 70 * s, 8 * s, 0, Math.PI * 2)
      ctx.fill()
      const head = drawRich(env, slide.headline, slide.highlight, { x: card.x + 40 * s, y: card.y + 150 * s, w: card.w - 80 * s, h: card.h * 0.34 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: card.x + 40 * s, y: head.y + head.h + 18 * s, w: card.w - 80 * s, h: 180 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      const iconY = card.y + card.h - 70 * s
      ctx.strokeStyle = pal.muted
      ctx.lineWidth = 2 * s
      ;[0, 1, 2].forEach((i) => {
        ctx.strokeRect(card.x + 48 * s + i * 70 * s, iconY, 28 * s, 22 * s)
      })
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
    blueprint(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, "grid", s, pal.accent)
      paintPhoto(env, { x: w * 0.52, y: h * 0.18, w: w * 0.4, h: h * 0.42, radius: 0 })
      const mark = 28 * s
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = 1.5 * s
      ;[[48 * s, 48 * s], [w - 48 * s, 48 * s], [48 * s, h - 48 * s], [w - 48 * s, h - 48 * s]].forEach(([x, y], index) => {
        ctx.beginPath()
        ctx.moveTo(x + (index % 2 ? -mark : mark), y)
        ctx.lineTo(x, y)
        ctx.lineTo(x, y + (index > 1 ? -mark : mark))
        ctx.stroke()
      })
      tracked(ctx, "SYS  /  " + (slide.kicker || "FIG. 01"), 64 * s, 72 * s, 16 * s, pal.accent, M.fontStack("Space Grotesk"), "left", 2 * s)
      tracked(ctx, project.brand.tag || "TECH", w - 64 * s, 72 * s, 16 * s, pal.muted, M.fontStack("Space Grotesk"), "right", 2 * s)
      ctx.fillStyle = pal.accent
      ctx.font = "600 " + 22 * s + "px " + M.fontStack("Space Grotesk")
      ctx.textBaseline = "top"
      ctx.fillText("> " + (project.brand.name || "sistema"), 64 * s, 120 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.48, w: w - 120 * s, h: h * 0.22 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 14 * s, w - 128 * s, pal.line, 1)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 32 * s, w: w - 140 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      tracked(ctx, "X " + Math.round(w) + "   Y " + Math.round(h), 64 * s, h - 64 * s, 14 * s, pal.accent, M.fontStack("Space Grotesk"), "left", 1.4 * s)
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
    "editorial-impacto"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = env.pal.accent || "#F04E23"
      ctx.fillStyle = "#050505"
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0, scene: "impacto" }, 0, { scene: "impacto", silent: true })
      grade(ctx, w, h, [
        { at: 0, rgb: "5,5,5", a: 0 },
        { at: 0.42, rgb: "5,5,5", a: 0 },
        { at: 0.84, rgb: "5,5,5", a: 1 },
        { at: 1, rgb: "5,5,5", a: 1 },
      ], strengthOf(env))
      drawMetaBar(env)
      const headBox = { x: 48 * s, y: h * (slide.role === "cover" ? 0.56 : 0.48), w: w - 96 * s, h: h * 0.3 }
      const head = drawMovedText(env, "headline", headBox, slide.headlineStyle, "#FFFFFF", accent)
      if (!hiddenSlot(env, "author")) {
        const chrome = chromeOf(env)
        ctx.save()
        ctx.font = "700 " + 18 * s + "px " + M.fontStack("Inter")
        const handle = chrome.handle || "@seuhandle"
        const tw = ctx.measureText(handle).width
        const block = 44 * s + 12 * s + tw + (chrome.verified === false ? 0 : 28 * s)
        ctx.restore()
        drawAuthor(env, (w - block) / 2, head.y - 78 * s, "#FFFFFF")
      }
      if (slide.body) {
        drawMovedText(env, "body", { x: 72 * s, y: head.y + head.h + 16 * s, w: w - 144 * s, h: 120 * s }, slide.bodyStyle, "rgba(255,255,255,.82)", accent)
      }
    },
    "editorial-esquerda"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = env.pal.accent || "#F04E23"
      ctx.fillStyle = "#050505"
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0 }, 0, { scene: "bastidor", silent: true })
      grade(ctx, w, h, [
        { at: 0.35, rgb: "0,0,0", a: 0 },
        { at: 0.92, rgb: "0,0,0", a: 1 },
        { at: 1, rgb: "0,0,0", a: 1 },
      ], strengthOf(env))
      drawMetaBar(env)
      const chrome = chromeOf(env)
      if (!hiddenSlot(env, "eyebrow")) {
        const pos = shift(env, "eyebrow", 56 * s, h * 0.62)
        ctx.save()
        ctx.fillStyle = accent
        ctx.fillRect(pos.x, pos.y, 36 * s, 2.5 * s)
        ctx.fillStyle = accent
        ctx.font = "700 " + 18 * s + "px " + M.fontStack("Inter")
        ctx.textBaseline = "middle"
        ctx.fillText(chrome.eyebrow || "", pos.x + 48 * s, pos.y + 1 * s)
        ctx.restore()
        env.regions.push({ id: "eyebrow", label: "Selo / Eyebrow", x: pos.x, y: pos.y - 16 * s, w: w * 0.7, h: 36 * s })
      }
      const head = drawMovedText(env, "headline", { x: 56 * s, y: h * 0.68, w: w - 120 * s, h: h * 0.18 }, slide.headlineStyle, "#FFFFFF", accent)
      if (slide.body) {
        drawMovedText(env, "body", { x: 56 * s, y: head.y + head.h + 12 * s, w: w * 0.72, h: 90 * s }, slide.bodyStyle, "rgba(255,255,255,.78)", accent)
      }
      drawAuthor(env, 56 * s, h - 64 * s, "#FFFFFF")
    },
    "editorial-split"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = env.pal.accent || "#F04E23"
      const chrome = chromeOf(env)
      const split = slot(env, "split")
      const photoH = h * ((split.height == null ? 60 : Number(split.height)) / 100)
      const cut = Math.max(0.2, Math.min(0.8, (split.cut == null ? 50 : Number(split.cut)) / 100))
      const gap = 3 * s
      ctx.fillStyle = chrome.baseColor || "#000000"
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: cut * w - gap / 2, h: photoH, radius: 0 }, 0, {
        scene: "splitL",
        img: env.img,
        media: env.slide.media,
        region: "photo-left",
        label: "Foto Esquerda",
      })
      paintPhoto(env, { x: cut * w + gap / 2, y: 0, w: w - cut * w - gap / 2, h: photoH, radius: 0 }, 0, {
        scene: "splitR",
        img: env.imgB || null,
        media: env.slide.mediaB || M.defaultMedia(),
        region: "photo-right",
        label: "Foto Direita",
      })
      ctx.fillStyle = "rgba(255,255,255,.72)"
      ctx.fillRect(cut * w - gap / 2, 0, gap, photoH)
      const fade = ctx.createLinearGradient(0, photoH * 0.72, 0, photoH)
      fade.addColorStop(0, "rgba(0,0,0,0)")
      fade.addColorStop(1, chrome.baseColor || "#000000")
      ctx.fillStyle = fade
      ctx.fillRect(0, photoH * 0.72, w, photoH * 0.28)
      drawMetaBar(env)
      env.regions.push({ id: "split", label: "Divisão Split", x: cut * w - 18 * s, y: 70 * s, w: 36 * s, h: photoH - 90 * s })
      let cursor = photoH + 28 * s
      if (chrome.pillVisible !== false && !hiddenSlot(env, "eyebrow")) {
        const pos = shift(env, "eyebrow", 56 * s, cursor)
        ctx.save()
        ctx.font = "800 " + 16 * s + "px " + M.fontStack("Inter")
        const label = chrome.pill || "IA e ferramentas"
        const tw = ctx.measureText(label).width
        const pw = tw + 28 * s
        const ph = 36 * s
        roundRect(ctx, pos.x, pos.y, pw, ph, ph / 2)
        ctx.fillStyle = accent
        ctx.fill()
        ctx.fillStyle = "#fff"
        ctx.textBaseline = "middle"
        ctx.fillText(label, pos.x + 14 * s, pos.y + ph / 2)
        ctx.restore()
        env.regions.push({ id: "eyebrow", label: "Selo / Eyebrow", x: pos.x, y: pos.y, w: pw, h: ph })
        cursor = pos.y + ph + 18 * s
      }
      const head = drawMovedText(env, "headline", { x: 56 * s, y: cursor, w: w - 112 * s, h: h - cursor - 90 * s }, slide.headlineStyle, "#FFFFFF", accent)
      if (slide.body) drawMovedText(env, "body", { x: 56 * s, y: head.y + head.h + 8 * s, w: w - 120 * s, h: 80 * s }, slide.bodyStyle, "rgba(255,255,255,.75)", accent)
      drawAuthor(env, 56 * s, h - 58 * s, "#FFFFFF")
    },
    "editorial-card-claro"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = env.pal.accent || "#F04E23"
      const chrome = chromeOf(env)
      ctx.fillStyle = "#e7e1d8"
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0 }, 0, { scene: "claro", silent: true })
      grade(ctx, w, h, [
        { at: 0.45, rgb: "20,16,12", a: 0 },
        { at: 1, rgb: "20,16,12", a: 0.28 },
      ], strengthOf(env))
      drawMetaBar(env)
      if (!hiddenSlot(env, "card")) {
        const node = slot(env, "card")
        const width = node.w ? w * (Number(node.w) / 100) : w - 72 * s
        const pos = shift(env, "card", (w - width) / 2, h * 0.6)
        const pad = (node.pad == null ? 36 : Number(node.pad)) * s
        const radius = (node.radius == null ? 28 : Number(node.radius)) * s
        const cardH = h * 0.32
        ctx.save()
        roundRect(ctx, pos.x, pos.y, width, cardH, radius)
        ctx.fillStyle = chrome.cardColor || "#F5F3EE"
        ctx.shadowColor = "rgba(17,17,17,.16)"
        ctx.shadowBlur = 28 * s
        ctx.fill()
        ctx.restore()
        env.regions.push({ id: "card", label: "Caixa / Card", x: pos.x, y: pos.y, w: width, h: cardH })
        const head = drawMovedText(env, "headline", { x: pos.x + pad, y: pos.y + pad, w: width - pad * 2, h: cardH * 0.48 }, slide.headlineStyle, "#111111", accent)
        let foot = head.y + head.h + 16 * s
        if (chrome.divider !== false) {
          ctx.fillStyle = "rgba(17,17,17,.12)"
          ctx.fillRect(pos.x + pad, foot, width - pad * 2, Math.max(1, s))
          foot += 18 * s
        }
        ctx.save()
        ctx.font = "600 " + 16 * s + "px " + M.fontStack("Inter")
        ctx.textBaseline = "top"
        ctx.fillStyle = "#5c564e"
        ctx.textAlign = "left"
        ctx.fillText(chrome.handle || "@seuhandle", pos.x + pad, foot)
        ctx.fillStyle = accent
        ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "right"
        ctx.fillText(chrome.category || "ESTUDO DE CASO", pos.x + width - pad, foot)
        ctx.restore()
        if (slide.body) {
          drawMovedText(env, "body", { x: pos.x + pad, y: head.y + head.h + 8 * s, w: width - pad * 2, h: 70 * s }, slide.bodyStyle, "#3a342e", accent)
        }
      }
    },
  }

  function slideItems(env) {
    const items = Array.isArray(env.slide.items) ? env.slide.items : []
    return items.filter((item) => item && (item.label || item.text)).slice(0, 6)
  }

  function drawSources(env, color) {
    const raw = String(env.slide.source || "").trim()
    if (!raw) return
    const label = /^fontes\s*:/i.test(raw) ? raw : "Fontes: " + raw
    const { ctx, w, h, s } = env
    const pos = shift(env, "source", 48 * s, h - 36 * s)
    ctx.save()
    ctx.fillStyle = color || "rgba(255,255,255,.62)"
    ctx.font = "600 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(label, pos.x, pos.y, w - 96 * s)
    ctx.restore()
    env.regions.push({ id: "source", label: "Fontes", x: pos.x, y: pos.y - 16 * s, w: w - 96 * s, h: 32 * s })
  }

  function itemsOrigin(env, x, y) {
    return shift(env, "items", x, y)
  }

  const INNER = {
    "contexto-escuro"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = "#F04E23"
      ctx.fillStyle = "#0A0A0A"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env)
      const head = drawMovedText(env, "headline", { x: 56 * s, y: 110 * s, w: w - 112 * s, h: h * 0.2 }, slide.headlineStyle, "#FFFFFF", accent)
      const mediaY = head.y + head.h + 28 * s
      const mediaH = Math.max(180 * s, h * 0.34)
      paintPhoto(env, { x: 56 * s, y: mediaY, w: w - 112 * s, h: mediaH, radius: 22 * s })
      const metric = String(slide.metric || "").trim()
      let cursor = mediaY + mediaH + 28 * s
      if (metric) {
        const pos = shift(env, "metric", 56 * s, cursor)
        ctx.save()
        ctx.fillStyle = accent
        ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
        ctx.textBaseline = "top"
        ctx.fillText(metric, pos.x, pos.y, w - 112 * s)
        ctx.restore()
        env.regions.push({ id: "metric", label: "Dado", x: pos.x, y: pos.y, w: w - 112 * s, h: 40 * s })
        cursor = pos.y + 48 * s
      }
      if (slide.body) drawMovedText(env, "body", { x: 56 * s, y: cursor, w: w - 112 * s, h: 90 * s }, slide.bodyStyle, "rgba(255,255,255,.78)", accent)
      drawSources(env, "rgba(255,255,255,.55)")
    },
    "timeline-laranja"(env) {
      const { ctx, w, h, s, slide } = env
      ctx.fillStyle = "#F04E23"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env, "#FFFFFF")
      drawMovedText(env, "headline", { x: 56 * s, y: 120 * s, w: w - 112 * s, h: h * 0.18 }, slide.headlineStyle, "#FFFFFF", "#111111")
      const items = slideItems(env)
      const origin = itemsOrigin(env, 48 * s, h * 0.46)
      const count = Math.max(1, items.length)
      const gap = 16 * s
      const col = (w - 96 * s - gap * (count - 1)) / count
      const lineY = origin.y + 28 * s
      ctx.save()
      ctx.strokeStyle = "rgba(255,255,255,.85)"
      ctx.lineWidth = 3 * s
      ctx.beginPath()
      ctx.moveTo(origin.x + 12 * s, lineY)
      ctx.lineTo(origin.x + (w - 96 * s) - 12 * s, lineY)
      ctx.stroke()
      items.forEach((item, index) => {
        const x = origin.x + index * (col + gap)
        ctx.fillStyle = "#FFFFFF"
        ctx.beginPath()
        ctx.arc(x + col / 2, lineY, 10 * s, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#111111"
        ctx.beginPath()
        ctx.arc(x + col / 2, lineY, 4 * s, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "center"
        ctx.textBaseline = "top"
        ctx.fillText(item.label || "", x + col / 2, lineY + 28 * s, col)
        ctx.font = "600 " + 18 * s + "px " + M.fontStack("Inter")
        const words = String(item.text || "").split(/\s+/)
        let line = ""
        let y = lineY + 72 * s
        words.forEach((word) => {
          const next = line ? line + " " + word : word
          if (ctx.measureText(next).width > col - 8 * s && line) {
            ctx.fillText(line, x + col / 2, y, col)
            line = word
            y += 24 * s
          } else line = next
        })
        if (line) ctx.fillText(line, x + col / 2, y, col)
      })
      ctx.restore()
      env.regions.push({ id: "items", label: "Marcos", x: origin.x, y: origin.y, w: w - 96 * s, h: h * 0.36 })
      if (slide.body) drawMovedText(env, "body", { x: 56 * s, y: h * 0.78, w: w - 112 * s, h: 70 * s }, slide.bodyStyle, "#FFFFFF", "#111111")
      drawSources(env, "rgba(255,255,255,.8)")
    },
    "timeline-clara"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = "#F04E23"
      ctx.fillStyle = "#F5F3EE"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env, "#111111")
      drawMovedText(env, "headline", { x: 56 * s, y: 108 * s, w: w - 112 * s, h: h * 0.16 }, slide.headlineStyle, "#111111", accent)
      const items = slideItems(env)
      const origin = itemsOrigin(env, 72 * s, 280 * s)
      const row = Math.min(150 * s, (h - origin.y - 90 * s) / Math.max(1, items.length))
      ctx.save()
      ctx.strokeStyle = accent
      ctx.lineWidth = 4 * s
      ctx.beginPath()
      ctx.moveTo(origin.x + 14 * s, origin.y + 8 * s)
      ctx.lineTo(origin.x + 14 * s, origin.y + row * Math.max(0, items.length - 1) + 18 * s)
      ctx.stroke()
      items.forEach((item, index) => {
        const y = origin.y + index * row
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(origin.x + 14 * s, y + 16 * s, 12 * s, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#F5F3EE"
        ctx.beginPath()
        ctx.arc(origin.x + 14 * s, y + 16 * s, 5 * s, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#111111"
        ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        ctx.fillText(item.label || "", origin.x + 48 * s, y, w - 160 * s)
        ctx.fillStyle = "#3a342e"
        ctx.font = "500 " + 22 * s + "px " + M.fontStack("Inter")
        ctx.fillText(item.text || "", origin.x + 48 * s, y + 40 * s, w - 170 * s)
      })
      ctx.restore()
      env.regions.push({ id: "items", label: "Marcos", x: origin.x, y: origin.y, w: w - 120 * s, h: row * Math.max(1, items.length) })
      drawSources(env, "rgba(17,17,17,.55)")
    },
    "infografico-passos"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = "#F04E23"
      ctx.fillStyle = "#0A0A0A"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env)
      drawMovedText(env, "headline", { x: 56 * s, y: 108 * s, w: w - 112 * s, h: h * 0.16 }, slide.headlineStyle, "#FFFFFF", accent)
      const items = slideItems(env)
      const origin = itemsOrigin(env, 56 * s, 300 * s)
      const gap = 28 * s
      const boxW = (w - 112 * s - gap) / 2
      const boxH = Math.min(220 * s, (h - origin.y - 80 * s - gap) / 2)
      items.slice(0, 4).forEach((item, index) => {
        const col = index % 2
        const row = Math.floor(index / 2)
        const x = origin.x + col * (boxW + gap)
        const y = origin.y + row * (boxH + gap)
        ctx.save()
        roundRect(ctx, x, y, boxW, boxH, 22 * s)
        ctx.strokeStyle = "rgba(255,255,255,.18)"
        ctx.lineWidth = 2 * s
        ctx.stroke()
        ctx.fillStyle = accent
        ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        ctx.fillText(item.label || String(index + 1).padStart(2, "0"), x + 24 * s, y + 24 * s)
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "600 " + 24 * s + "px " + M.fontStack("Inter")
        const words = String(item.text || "").split(/\s+/)
        let line = ""
        let ty = y + 78 * s
        words.forEach((word) => {
          const next = line ? line + " " + word : word
          if (ctx.measureText(next).width > boxW - 48 * s && line) {
            ctx.fillText(line, x + 24 * s, ty)
            line = word
            ty += 32 * s
          } else line = next
        })
        if (line) ctx.fillText(line, x + 24 * s, ty)
        ctx.restore()
        if (index < Math.min(items.length, 4) - 1) {
          const ax = col === 0 ? x + boxW + 4 * s : x + boxW / 2
          const ay = col === 0 ? y + boxH / 2 : y + boxH + 4 * s
          ctx.save()
          ctx.fillStyle = accent
          ctx.beginPath()
          if (col === 0) {
            ctx.moveTo(ax, ay - 8 * s)
            ctx.lineTo(ax + 16 * s, ay)
            ctx.lineTo(ax, ay + 8 * s)
          } else {
            ctx.moveTo(ax - 8 * s, ay)
            ctx.lineTo(ax, ay + 16 * s)
            ctx.lineTo(ax + 8 * s, ay)
          }
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      })
      env.regions.push({ id: "items", label: "Passos", x: origin.x, y: origin.y, w: w - 112 * s, h: boxH * 2 + gap })
      drawSources(env, "rgba(255,255,255,.55)")
    },
    "claro-midia"(env) {
      const { ctx, w, h, s, slide } = env
      const accent = "#F04E23"
      ctx.fillStyle = "#F5F3EE"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env, "#111111")
      const mediaH = h * (env.short ? 0.34 : 0.4)
      paintPhoto(env, { x: 56 * s, y: 100 * s, w: w - 112 * s, h: mediaH, radius: 28 * s })
      const head = drawMovedText(env, "headline", { x: 56 * s, y: 120 * s + mediaH, w: w - 112 * s, h: h * 0.16 }, slide.headlineStyle, "#111111", accent)
      if (slide.body) drawMovedText(env, "body", { x: 56 * s, y: head.y + head.h + 16 * s, w: w - 140 * s, h: 100 * s }, slide.bodyStyle, "#3a342e", accent)
      drawSources(env, "rgba(17,17,17,.55)")
    },
    "cta-editorial"(env) {
      const { ctx, w, h, s, slide } = env
      const orange = slide.ctaTone === "orange"
      const accent = orange ? "#111111" : "#F04E23"
      ctx.fillStyle = orange ? "#F04E23" : "#0A0A0A"
      ctx.fillRect(0, 0, w, h)
      drawMetaBar(env, "#FFFFFF")
      const head = drawMovedText(env, "headline", { x: 64 * s, y: h * 0.34, w: w - 128 * s, h: h * 0.24 }, slide.headlineStyle, "#FFFFFF", accent)
      if (slide.body) drawMovedText(env, "body", { x: 72 * s, y: head.y + head.h + 18 * s, w: w - 144 * s, h: 90 * s }, slide.bodyStyle, "rgba(255,255,255,.86)", accent)
      drawAuthor(env, 64 * s, h - 120 * s, "#FFFFFF")
      drawSources(env, "rgba(255,255,255,.7)")
    },
  }

  function slideIndexOf(env) {
    if (env.opts && env.opts.slideIndex != null) return env.opts.slideIndex
    return Math.max(0, (env.project.slides || []).indexOf(env.slide))
  }

  function paintStage(env, box, style) {
    if (style && M.paintMotionStyle) M.paintMotionStyle(env, style, box)
    else paintPhoto(env, { x: box.x, y: box.y, w: box.w, h: box.h, radius: 18 * env.s })
  }

  function drawCremeAzul(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const handle = (project.brand && project.brand.handle) || "@seuhandle"
    const accent = "#1E88E5"
    ctx.fillStyle = "#F3EFE6"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#141414"
    ctx.font = "700 " + 18 * s + "px " + M.fontStack("Plus Jakarta Sans")
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(handle, w / 2, 48 * s)
    if (slide.role === "cover") {
      ctx.save()
      ctx.translate(w - 92 * s, 92 * s)
      ctx.rotate(-0.18)
      roundRect(ctx, -28 * s, -28 * s, 56 * s, 56 * s, 16 * s)
      ctx.fillStyle = accent
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "800 " + 22 * s + "px " + M.fontStack("Inter")
      ctx.fillText("✦", 0, 2 * s)
      ctx.restore()
      drawMovedText(env, "headline", { x: 64 * s, y: h * 0.22, w: w - 128 * s, h: h * 0.28 }, slide.headlineStyle, "#141414", accent)
      ctx.fillStyle = accent
      ctx.font = "italic 600 " + 22 * s + "px " + M.fontStack("Playfair Display")
      ctx.textAlign = "center"
      ctx.fillText(slide.body || "[ prompt pronto no final ]", w / 2, h * 0.54)
      for (let i = 0; i < 4; i++) {
        ctx.save()
        ctx.translate(w * 0.28 + i * 130 * s, h * 0.74)
        ctx.rotate((-0.16 + i * 0.1))
        roundRect(ctx, -52 * s, -70 * s, 104 * s, 140 * s, 16 * s)
        ctx.fillStyle = i % 2 ? "#1E88E5" : "#151619"
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = accent
      ctx.font = "italic 700 " + 22 * s + "px " + M.fontStack("Playfair Display")
      ctx.textAlign = "right"
      ctx.fillText((slide.source || "salva") + " →", w - 48 * s, h - 48 * s)
      return
    }
    if (slide.role === "cta") {
      drawMovedText(env, "headline", { x: 64 * s, y: 120 * s, w: w - 128 * s, h: 160 * s }, slide.headlineStyle, "#141414", accent)
      roundRect(ctx, 72 * s, 340 * s, w - 144 * s, 420 * s, 28 * s)
      ctx.fillStyle = "#151619"
      ctx.shadowColor = "rgba(30,136,229,.45)"
      ctx.shadowBlur = 28 * s
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = accent
      ctx.lineWidth = 2 * s
      ctx.stroke()
      const items = (slide.items && slide.items.length ? slide.items : [{ label: slide.metric || "81.000", text: "alcance" }]).slice(0, 3)
      items.forEach((item, i) => {
        const x = 110 * s + i * 280 * s
        ctx.fillStyle = accent
        ctx.font = "800 " + 36 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.fillText(item.label || "", x, 460 * s)
        ctx.fillStyle = "rgba(255,255,255,.72)"
        ctx.font = "600 " + 18 * s + "px " + M.fontStack("Inter")
        ctx.fillText(item.text || "", x, 500 * s)
      })
      const pill = slide.body || "COMENTE CARROSSEL"
      ctx.font = "800 " + 18 * s + "px " + M.fontStack("Inter")
      const tw = ctx.measureText(pill).width
      roundRect(ctx, (w - tw) / 2 - 22 * s, h - 160 * s, tw + 44 * s, 48 * s, 24 * s)
      ctx.fillStyle = accent
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(pill, w / 2, h - 136 * s)
      return
    }
    const pill = String(index + 1).padStart(2, "0") + " / 08  ·  Passo"
    ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
    const pw = ctx.measureText(pill).width + 28 * s
    roundRect(ctx, 48 * s, 84 * s, pw, 34 * s, 17 * s)
    ctx.fillStyle = "#E7F1FB"
    ctx.fill()
    ctx.fillStyle = accent
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(pill, 62 * s, 101 * s)
    const headStyle = Object.assign({}, slide.headlineStyle, { align: "left", font: "Playfair Display" })
    const head = drawMovedText(env, "headline", { x: 48 * s, y: 140 * s, w: w - 96 * s, h: 150 * s }, headStyle, "#141414", accent)
    const frameY = head.y + head.h + 18 * s
    roundRect(ctx, 48 * s, frameY, w - 96 * s, 520 * s, 18 * s)
    ctx.fillStyle = "#151619"
    ctx.shadowColor = "rgba(20,20,20,.18)"
    ctx.shadowBlur = 24 * s
    ctx.fill()
    ctx.shadowBlur = 0
    const variant = index % 3
    if (variant === 1) {
      ctx.fillStyle = "#1E88E5"
      ctx.fillRect(72 * s, frameY + 28 * s, 8 * s, 460 * s)
      ctx.fillStyle = "rgba(255,255,255,.8)"
      ctx.font = "600 " + 18 * s + "px " + M.fontStack("Inter")
      ;["Contexto", "Pedido", "Formato"].forEach((label, i) => ctx.fillText(label, 100 * s, frameY + 70 * s + i * 48 * s))
    } else if (variant === 2) {
      for (let i = 0; i < 9; i++) {
        const gx = 80 * s + (i % 3) * 300 * s
        const gy = frameY + 36 * s + Math.floor(i / 3) * 150 * s
        roundRect(ctx, gx, gy, 270 * s, 130 * s, 14 * s)
        ctx.strokeStyle = accent
        ctx.lineWidth = 1.5 * s
        ctx.stroke()
      }
    } else {
      roundRect(ctx, 76 * s, frameY + 36 * s, w - 152 * s, 440 * s, 16 * s)
      ctx.strokeStyle = accent
      ctx.lineWidth = 2 * s
      ctx.stroke()
      ctx.fillStyle = "#F3EFE6"
      ctx.font = "500 " + 22 * s + "px " + M.fontStack("Plus Jakarta Sans")
      ctx.textAlign = "left"
      ctx.fillText(slide.body || "Cole o prompt aqui.", 104 * s, frameY + 80 * s, w - 220 * s)
    }
    drawMovedText(env, "body", { x: 48 * s, y: frameY + 540 * s, w: w - 96 * s, h: 70 * s }, slide.bodyStyle, "#141414", accent)
    ctx.fillStyle = "#141414"
    ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.fillText(handle, 48 * s, h - 42 * s)
    ctx.fillStyle = accent
    ctx.font = "italic 700 " + 18 * s + "px " + M.fontStack("Playfair Display")
    ctx.textAlign = "right"
    ctx.fillText(slide.source || "automate com IA", w - 48 * s, h - 42 * s)
  }

  function drawPromptLab(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const handle = (project.brand && project.brand.handle) || "@seuhandle"
    const accent = "#E8541A"
    if (slide.role === "cta") {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, "#FF6A1A")
      g.addColorStop(1, "#C8320A")
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      drawAuthor(env, 56 * s, 78 * s, "#FFFFFF")
      const headStyle = Object.assign({}, slide.headlineStyle, { align: "left", font: "Anton", upper: true })
      drawMovedText(env, "headline", { x: 56 * s, y: 180 * s, w: w - 112 * s, h: 220 * s }, headStyle, "#FFFFFF", "#FFD2C2")
      roundRect(ctx, 48 * s, h * 0.52, 220 * s, 280 * s, 22 * s)
      ctx.fillStyle = "#0A0A0A"
      ctx.fill()
      roundRect(ctx, w - 268 * s, h * 0.52, 220 * s, 280 * s, 22 * s)
      ctx.fill()
      paintPhoto(env, { x: 300 * s, y: h * 0.5, w: w - 600 * s, h: 320 * s, radius: 22 * s })
      return
    }
    ctx.fillStyle = "#F6F6F7"
    ctx.fillRect(0, 0, w, h)
    const sheen = ctx.createLinearGradient(0, 0, w, h)
    sheen.addColorStop(0, "rgba(255,255,255,.0)")
    sheen.addColorStop(0.45, "rgba(255,255,255,.7)")
    sheen.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#0B0B0C"
    ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(handle, 48 * s, 46 * s)
    ctx.textAlign = "center"
    ctx.fillRect(w / 2 - 10 * s, 36 * s, 20 * s, 20 * s)
    ctx.textAlign = "right"
    ctx.fillText(index + 1 + "/8", w - 48 * s, 46 * s)
    if (slide.role === "cover") {
      const word = String(slide.headline || "CLAUDE").replace(/\*/g, "").toUpperCase()
      const grad = ctx.createLinearGradient(48 * s, 0, w - 48 * s, 0)
      grad.addColorStop(0, "#1A1A1C")
      grad.addColorStop(1, "#5A2414")
      ctx.fillStyle = grad
      ctx.font = "800 " + 120 * s + "px " + M.fontStack("Anton")
      ctx.textAlign = "left"
      ctx.textBaseline = "top"
      ctx.fillText(word, 48 * s, 120 * s, w - 96 * s)
      env.regions.push({ id: "headline", label: "Título", x: 48 * s, y: 120 * s, w: w - 96 * s, h: 130 * s })
      ctx.fillStyle = "#0B0B0C"
      ctx.font = "800 " + 28 * s + "px " + M.fontStack("Anton")
      ctx.fillText(String(slide.body || "PROMPTS INSANOS PARA DESIGNERS").toUpperCase(), 48 * s, 270 * s, w - 96 * s)
      ctx.fillStyle = "#6b6b70"
      ctx.font = "500 " + 18 * s + "px " + M.fontStack("Inter")
      ctx.fillText(slide.source || "Um prompt por slide. A peça fala primeiro.", 48 * s, 318 * s, w - 96 * s)
      paintPhoto(env, { x: 48 * s, y: 380 * s, w: w - 96 * s, h: h - 460 * s, radius: 22 * s })
      ctx.fillStyle = "#E8541A"
      ctx.save()
      ctx.translate(78 * s, 400 * s)
      ctx.rotate(-0.2)
      ctx.fillRect(0, 0, 86 * s, 18 * s)
      ctx.restore()
      return
    }
    ctx.strokeStyle = "rgba(11,11,12,.18)"
    ctx.beginPath()
    ctx.moveTo(160 * s, 46 * s)
    ctx.lineTo(w - 110 * s, 46 * s)
    ctx.stroke()
    const pill = "PROMPT #" + index
    ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
    const pw = ctx.measureText(pill).width + 28 * s
    roundRect(ctx, (w - pw) / 2, 78 * s, pw, 34 * s, 17 * s)
    ctx.fillStyle = "#0B0B0C"
    ctx.fill()
    ctx.fillStyle = "#fff"
    ctx.textAlign = "center"
    ctx.fillText(pill, w / 2, 95 * s)
    const frame = { x: 48 * s, y: 140 * s, w: w - 96 * s, h: 620 * s }
    roundRect(ctx, frame.x, frame.y, frame.w, frame.h, 22 * s)
    ctx.fillStyle = "#0A0A0A"
    ctx.fill()
    roundRect(ctx, 36 * s, 124 * s, 64 * s, 64 * s, 16 * s)
    ctx.fillStyle = "#FFFFFF"
    ctx.fill()
    ctx.fillStyle = "#0B0B0C"
    ctx.fillRect(54 * s, 142 * s, 28 * s, 28 * s)
    const media = slide.media || {}
    if (media.src || media.kind === "video") paintPhoto(env, frame)
    else paintStage(env, frame, slide.animationStyle || "logo-timeline")
    roundRect(ctx, 48 * s, 790 * s, w - 96 * s, 150 * s, 16 * s)
    ctx.fillStyle = "#FFFFFF"
    ctx.fill()
    ctx.strokeStyle = "#18181B"
    ctx.lineWidth = 1.5 * s
    ctx.stroke()
    drawMovedText(env, "body", { x: 72 * s, y: 812 * s, w: w - 144 * s, h: 110 * s }, slide.bodyStyle, "#18181B", accent)
  }

  function drawMotionLab(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const handle = (project.brand && project.brand.handle) || "@seuhandle"
    const accent = "#E63950"
    ctx.fillStyle = "#F7F7F9"
    ctx.fillRect(0, 0, w, h)
    const curve = ctx.createRadialGradient(w * 0.8, h * 0.1, 20, w * 0.8, h * 0.1, w * 0.7)
    curve.addColorStop(0, "rgba(230,57,80,.10)")
    curve.addColorStop(1, "rgba(247,247,249,0)")
    ctx.fillStyle = curve
    ctx.fillRect(0, 0, w, h)
    if (slide.role === "cover") {
      ctx.fillStyle = "#111114"
      ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      ctx.fillText(handle, 48 * s, 48 * s)
      ctx.textAlign = "right"
      ctx.fillText("1/8", w - 48 * s, 48 * s)
      ctx.fillStyle = "#111114"
      ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "left"
      ctx.textBaseline = "top"
      ctx.fillText(String(slide.body || "PARE DE FAZER POST").toUpperCase(), 48 * s, 120 * s)
      const grad = ctx.createLinearGradient(48 * s, 0, w - 80 * s, 0)
      grad.addColorStop(0, "#E63950")
      grad.addColorStop(1, "#F04A14")
      ctx.fillStyle = grad
      ctx.font = "800 " + 128 * s + "px " + M.fontStack("Inter")
      ctx.textBaseline = "top"
      ctx.fillText(String(slide.headline || "PARADO").replace(/\*/g, "").toUpperCase(), 48 * s, 190 * s, w - 96 * s)
      env.regions.push({ id: "headline", label: "Título", x: 48 * s, y: 190 * s, w: w - 96 * s, h: 140 * s })
      ctx.fillStyle = "#E63950"
      ctx.font = "700 " + 24 * s + "px " + M.fontStack("Inter")
      ctx.fillText(slide.source || "O post parado some.", 48 * s, 360 * s, w - 96 * s)
      ctx.strokeStyle = accent
      ctx.lineWidth = 3 * s
      ctx.beginPath()
      ctx.moveTo(48 * s, 396 * s)
      ctx.quadraticCurveTo(180 * s, 412 * s, 280 * s, 392 * s)
      ctx.stroke()
      paintPhoto(env, { x: 48 * s, y: 460 * s, w: w - 96 * s, h: h - 540 * s, radius: 24 * s })
      ctx.fillStyle = "#111114"
      ctx.fillRect(72 * s, 484 * s, 70 * s, 16 * s)
      return
    }
    if (slide.role === "cta") {
      roundRect(ctx, 48 * s, 48 * s, 168 * s, 40 * s, 20 * s)
      ctx.fillStyle = accent
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText("ÚLTIMO DIA", 132 * s, 68 * s)
      drawMovedText(env, "headline", { x: 48 * s, y: 120 * s, w: w - 96 * s, h: 140 * s }, Object.assign({}, slide.headlineStyle, { align: "left" }), "#111114", accent)
      roundRect(ctx, 48 * s, 300 * s, w - 96 * s, 520 * s, 28 * s)
      ctx.fillStyle = "#0D0D0F"
      ctx.fill()
      const items = (slide.items || []).slice(0, 3)
      items.forEach((item, i) => {
        roundRect(ctx, 76 * s + i * 310 * s, 340 * s, 286 * s, 180 * s, 18 * s)
        ctx.fillStyle = "#1A1A1E"
        ctx.fill()
        ctx.fillStyle = accent
        ctx.font = "800 " + 16 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.fillText(item.label || "", 96 * s + i * 310 * s, 372 * s)
        ctx.fillStyle = "#fff"
        ctx.font = "700 " + 22 * s + "px " + M.fontStack("Inter")
        ctx.fillText(item.text || "", 96 * s + i * 310 * s, 420 * s, 240 * s)
      })
      ctx.fillStyle = "rgba(255,255,255,.45)"
      ctx.font = "700 " + 22 * s + "px " + M.fontStack("Inter")
      ctx.fillText(slide.source || "R$ 97", 80 * s, 600 * s)
      ctx.fillStyle = "#fff"
      ctx.font = "800 " + 48 * s + "px " + M.fontStack("Inter")
      ctx.fillText(slide.metric || "R$ 47", 80 * s, 660 * s)
      const cta = slide.body || "COMENTE PACK"
      ctx.font = "800 " + 18 * s + "px " + M.fontStack("Inter")
      const tw = ctx.measureText(cta).width
      roundRect(ctx, (w - tw) / 2 - 28 * s, h - 120 * s, tw + 56 * s, 52 * s, 26 * s)
      ctx.fillStyle = "#0D0D0F"
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(cta, w / 2, h - 94 * s)
      return
    }
    ctx.fillStyle = "#111114"
    ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(handle, 48 * s, 42 * s)
    ctx.strokeStyle = "rgba(17,17,20,.16)"
    ctx.beginPath()
    ctx.moveTo(170 * s, 42 * s)
    ctx.lineTo(w - 110 * s, 42 * s)
    ctx.stroke()
    ctx.textAlign = "right"
    ctx.fillText(index + 1 + "/8", w - 48 * s, 42 * s)
    const pill = "ANIMAÇÃO #" + index
    ctx.font = "800 " + 13 * s + "px " + M.fontStack("Inter")
    const pw = ctx.measureText(pill).width + 26 * s
    roundRect(ctx, 48 * s, 72 * s, pw, 32 * s, 16 * s)
    ctx.fillStyle = "#0D0D0F"
    ctx.fill()
    ctx.fillStyle = "#fff"
    ctx.textAlign = "left"
    ctx.fillText(pill, 61 * s, 88 * s)
    roundRect(ctx, w - 108 * s, 68 * s, 52 * s, 52 * s, 14 * s)
    ctx.fillStyle = "#0D0D0F"
    ctx.fill()
    ctx.strokeStyle = accent
    ctx.lineWidth = 2 * s
    ctx.beginPath()
    ctx.arc(w - 82 * s, 94 * s, 10 * s, 0, Math.PI * 2)
    ctx.stroke()
    drawMovedText(env, "headline", { x: 48 * s, y: 140 * s, w: w - 96 * s, h: 70 * s }, Object.assign({}, slide.headlineStyle, { align: "left", size: 40 }), "#111114", accent)
    drawMovedText(env, "body", { x: 48 * s, y: 214 * s, w: w - 96 * s, h: 64 * s }, slide.bodyStyle, "#3f3f46", accent)
    ctx.fillStyle = "#8a8a92"
    ctx.font = "600 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.fillText(slide.source || "Usa em: post", 48 * s, 292 * s)
    roundRect(ctx, 40 * s, 330 * s, w - 80 * s, 820 * s, 28 * s)
    ctx.fillStyle = "#0D0D0F"
    ctx.fill()
    const stage = { x: 64 * s, y: 354 * s, w: w - 128 * s, h: 560 * s }
    paintStage(env, stage, slide.animationStyle || "kinetic-text")
    roundRect(ctx, stage.x + stage.w - 168 * s, stage.y + 16 * s, 148 * s, 30 * s, 15 * s)
    ctx.fillStyle = "rgba(13,13,15,.72)"
    ctx.fill()
    ctx.fillStyle = "#fff"
    ctx.font = "800 " + 12 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "center"
    ctx.fillText("• " + (slide.metric || "LOOP 4S"), stage.x + stage.w - 94 * s, stage.y + 31 * s)
    ctx.fillStyle = "#F7F7F9"
    ctx.font = "800 " + 12 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "left"
    ctx.fillText("PROMPT · COLE NO CLAUDE", 72 * s, 950 * s)
    ctx.fillStyle = "rgba(255,255,255,.82)"
    ctx.font = "500 " + 16 * s + "px " + M.fontStack("Inter")
    ctx.fillText(slide.body || "Cole o prompt aqui.", 72 * s, 986 * s, w - 280 * s)
    roundRect(ctx, w - 196 * s, 968 * s, 112 * s, 40 * s, 20 * s)
    ctx.fillStyle = accent
    ctx.fill()
    ctx.fillStyle = "#fff"
    ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText("COPIAR", w - 140 * s, 988 * s)
    env.regions.push({ id: "copy-prompt", label: "Copiar prompt", x: w - 196 * s, y: 968 * s, w: 112 * s, h: 40 * s })
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.arc(w / 2 + (i - 3.5) * 22 * s, h - 42 * s, 5 * s, 0, Math.PI * 2)
      ctx.fillStyle = i === index ? accent : "rgba(17,17,20,.2)"
      ctx.fill()
    }
  }

  LAYOUTS["creme-azul"] = drawCremeAzul
  LAYOUTS["prompt-lab"] = drawPromptLab
  LAYOUTS["motion-lab"] = drawMotionLab

  function slideItemsOf(slide, fallback) {
    return slide.items && slide.items.length ? slide.items : fallback
  }

  function drawLuxo(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const total = (project.slides || []).length || 7
    const amber = "#FFB81C"
    ctx.fillStyle = "#0B0B0B"
    ctx.fillRect(0, 0, w, h)
    roundRect(ctx, 20 * s, 20 * s, w - 40 * s, h - 40 * s, 26 * s)
    ctx.fillStyle = "#151517"
    ctx.fill()
    ctx.strokeStyle = "rgba(255,255,255,.14)"
    ctx.lineWidth = 1 * s
    ctx.stroke()
    const cloud = ctx.createRadialGradient(w * 0.2, h * 0.15, 10, w * 0.2, h * 0.15, w * 0.45)
    cloud.addColorStop(0, "rgba(255,184,28,.16)")
    cloud.addColorStop(1, "rgba(21,21,23,0)")
    ctx.fillStyle = cloud
    ctx.fillRect(20 * s, 20 * s, w - 40 * s, h - 40 * s)
    ctx.fillStyle = "rgba(255,255,255,.7)"
    ctx.font = "600 " + 18 * s + "px " + M.fontStack("Outfit")
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText("-", 48 * s, 58 * s)
    ctx.textAlign = "right"
    ctx.fillText("x", w - 48 * s, 58 * s)
    const counter = String(index + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0")
    ctx.font = "700 " + 14 * s + "px " + M.fontStack("Outfit")
    const cw = ctx.measureText(counter).width + 28 * s
    roundRect(ctx, (w - cw) / 2, 40 * s, cw, 32 * s, 16 * s)
    ctx.fillStyle = "rgba(255,255,255,.08)"
    ctx.fill()
    ctx.fillStyle = "#fff"
    ctx.textAlign = "center"
    ctx.fillText(counter, w / 2, 56 * s)

    if (slide.role === "cover") {
      ctx.textBaseline = "top"
      ctx.fillStyle = "rgba(255,255,255,.8)"
      ctx.font = "400 " + 22 * s + "px " + M.fontStack("Outfit")
      ctx.textAlign = "left"
      ctx.fillText(String(slide.body || "publique com criterio").replace(/\*/g, ""), 64 * s, 120 * s)
      ctx.fillStyle = "#fff"
      ctx.shadowColor = "rgba(255,255,255,.35)"
      ctx.shadowBlur = 18 * s
      ctx.font = "800 " + 128 * s + "px " + M.fontStack("Anton")
      ctx.fillText(String(slide.headline || "CLAUDE").replace(/\*/g, "").toUpperCase(), 56 * s, 168 * s, w - 120 * s)
      ctx.shadowBlur = 0
      env.regions.push({ id: "headline", label: "Título", x: 56 * s, y: 200 * s, w: w - 120 * s, h: 140 * s })
      ctx.fillStyle = amber
      ctx.font = "400 " + 92 * s + "px " + M.fontStack("Great Vibes")
      ctx.fillText(slide.source || "camadas", 120 * s, 330 * s)
      paintPhoto(env, { x: w * 0.28, y: h * 0.48, w: w * 0.44, h: h * 0.38, radius: 180 * s })
      roundRect(ctx, w / 2 - 130 * s, h - 110 * s, 260 * s, 46 * s, 23 * s)
      ctx.fillStyle = "rgba(255,255,255,.1)"
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "600 " + 16 * s + "px " + M.fontStack("Outfit")
      ctx.textAlign = "center"
      ctx.fillText("arrasta pro lado", w / 2, h - 86 * s)
      return
    }

    ctx.fillStyle = "rgba(255,255,255,.72)"
    ctx.font = "400 " + 20 * s + "px " + M.fontStack("Outfit")
    ctx.textAlign = "left"
    ctx.fillText(slide.role === "cta" ? "Quer o pack?" : "Camada", 64 * s, 120 * s)
    drawMovedText(env, "headline", { x: 64 * s, y: 140 * s, w: w - 128 * s, h: 120 * s }, Object.assign({}, slide.headlineStyle, { align: "left", font: "Outfit", size: 42 }), "#FFFFFF", amber)

    if (index === 1) {
      const items = slideItemsOf(slide, [])
      items.slice(0, 5).forEach((item, i) => {
        const y = 300 * s + i * 28 * s
        ctx.save()
        ctx.translate(w * 0.42, y)
        ctx.transform(1, 0.18, -0.55, 0.72, 0, 0)
        roundRect(ctx, 0, 0, 280 * s, 150 * s, 18 * s)
        ctx.fillStyle = "rgba(255,255,255," + (0.08 + i * 0.03) + ")"
        ctx.fill()
        ctx.restore()
        ctx.beginPath()
        ctx.arc(120 * s, y + 70 * s, 22 * s, 0, Math.PI * 2)
        ctx.fillStyle = amber
        ctx.fill()
        ctx.fillStyle = "#1A1208"
        ctx.font = "800 " + 16 * s + "px " + M.fontStack("Outfit")
        ctx.textAlign = "center"
        ctx.fillText(item.label || String(5 - i), 120 * s, y + 76 * s)
        ctx.fillStyle = "#fff"
        ctx.textAlign = "left"
        ctx.font = "600 " + 18 * s + "px " + M.fontStack("Outfit")
        ctx.fillText(item.text || "", 156 * s, y + 76 * s)
      })
    } else if (index === 2) {
      ctx.save()
      ctx.translate(w * 0.5, h * 0.58)
      ctx.rotate(-0.08)
      roundRect(ctx, -210 * s, -260 * s, 420 * s, 520 * s, 28 * s)
      ctx.fillStyle = "#0E0E10"
      ctx.fill()
      ctx.strokeStyle = "rgba(255,184,28,.5)"
      ctx.stroke()
      ctx.restore()
      paintPhoto(env, { x: w * 0.34, y: h * 0.4, w: w * 0.32, h: h * 0.32, radius: 18 * s })
    } else if (index === 3) {
      ;[-0.16, 0, 0.16].forEach((rot, i) => {
        ctx.save()
        ctx.translate(w * (0.32 + i * 0.18), h * 0.62)
        ctx.rotate(rot)
        roundRect(ctx, -110 * s, -180 * s, 220 * s, 340 * s, 22 * s)
        ctx.fillStyle = i === 1 ? "#1C1C20" : "#121214"
        ctx.fill()
        ctx.strokeStyle = "rgba(255,184,28,.35)"
        ctx.stroke()
        ctx.restore()
      })
    } else if (index === 4) {
      slideItemsOf(slide, []).slice(0, 4).forEach((item, i) => {
        const y = 300 * s + i * 110 * s
        roundRect(ctx, 64 * s, y, w - 128 * s, 88 * s, 44 * s)
        ctx.fillStyle = i === 3 ? amber : "rgba(255,255,255,.08)"
        ctx.fill()
        ctx.beginPath()
        ctx.arc(112 * s, y + 44 * s, 22 * s, 0, Math.PI * 2)
        ctx.fillStyle = i === 3 ? "#fff" : amber
        ctx.fill()
        ctx.fillStyle = i === 3 ? amber : "#1A1208"
        ctx.font = "800 " + 16 * s + "px " + M.fontStack("Outfit")
        ctx.textAlign = "center"
        ctx.fillText(item.label || String(i + 1), 112 * s, y + 50 * s)
        ctx.fillStyle = i === 3 ? "#1A1208" : "#fff"
        ctx.textAlign = "left"
        ctx.font = "700 " + 22 * s + "px " + M.fontStack("Outfit")
        ctx.fillText(item.text || "", 156 * s, y + 52 * s)
      })
    } else if (index === 5) {
      roundRect(ctx, 80 * s, 340 * s, 520 * s, 320 * s, 18 * s)
      ctx.fillStyle = "#0E0E10"
      ctx.fill()
      roundRect(ctx, 620 * s, 420 * s, 180 * s, 320 * s, 24 * s)
      ctx.fillStyle = "#111114"
      ctx.fill()
      slideItemsOf(slide, []).slice(0, 3).forEach((item, i) => {
        roundRect(ctx, 80 * s + i * 180 * s, 690 * s, 160 * s, 40 * s, 20 * s)
        ctx.strokeStyle = amber
        ctx.stroke()
        ctx.fillStyle = "#fff"
        ctx.font = "600 " + 14 * s + "px " + M.fontStack("Outfit")
        ctx.textAlign = "center"
        ctx.fillText(item.text || "", 160 * s + i * 180 * s, 716 * s)
      })
      ctx.fillStyle = "rgba(255,255,255,.45)"
      ctx.font = "600 " + 22 * s + "px " + M.fontStack("Outfit")
      ctx.textAlign = "left"
      ctx.fillText(slide.source || "R$ 97", 80 * s, 790 * s)
      ctx.fillStyle = amber
      ctx.font = "800 " + 64 * s + "px " + M.fontStack("Anton")
      ctx.fillText(slide.metric || "R$ 47", 80 * s, 860 * s)
    } else {
      ctx.fillStyle = "#fff"
      ctx.font = "800 " + 110 * s + "px " + M.fontStack("Anton")
      ctx.fillText(String(slide.headline || "POSTS").replace(/\*/g, "").toUpperCase(), 64 * s, 280 * s)
      ctx.fillStyle = amber
      ctx.font = "400 " + 84 * s + "px " + M.fontStack("Great Vibes")
      ctx.fillText(slide.body || "Comenta", 180 * s, 250 * s)
      roundRect(ctx, 64 * s, h - 280 * s, w - 128 * s, 160 * s, 28 * s)
      ctx.fillStyle = "rgba(255,255,255,.08)"
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 28 * s + "px " + M.fontStack("Outfit")
      ctx.textAlign = "left"
      ctx.fillText(slide.source || "Pack", 96 * s, h - 190 * s)
    }
    if (slide.body && slide.role !== "cta") {
      drawMovedText(env, "body", { x: 64 * s, y: h - 120 * s, w: w - 128 * s, h: 60 * s }, slide.bodyStyle, "rgba(255,255,255,.75)", amber)
    }
  }

  function drawCreator(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const handle = (project.brand && project.brand.handle) || "@seuhandle"
    const pink = "#FF5FA2"
    if (slide.role === "cover") {
      paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0, scene: "claro" }, 0, { scene: "claro", silent: true })
      ctx.fillStyle = "rgba(255,255,255,.28)"
      ctx.fillRect(0, 0, w, h)
    } else {
      ctx.fillStyle = "#F7F7F7"
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = "#E6E6E6"
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 28 * s) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 0; y < h; y += 28 * s) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
    }
    ctx.beginPath()
    ctx.arc(56 * s, 52 * s, 16 * s, 0, Math.PI * 2)
    ctx.fillStyle = "#111"
    ctx.fill()
    ctx.fillStyle = "#111"
    ctx.font = "800 " + 16 * s + "px " + M.fontStack("Poppins")
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText((project.brand && project.brand.name) || "CLUB", 82 * s, 52 * s)
    ctx.fillStyle = "#555"
    ctx.font = "600 " + 14 * s + "px " + M.fontStack("Poppins")
    ctx.fillText(handle, 200 * s, 52 * s)
    if (slide.role === "cover") {
      roundRect(ctx, w - 168 * s, 34 * s, 112 * s, 36 * s, 18 * s)
      ctx.fillStyle = "#3B9AF5"
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.textAlign = "center"
      ctx.fillText(slide.source || "Follow", w - 112 * s, 52 * s)
      roundRect(ctx, 80 * s, 110 * s, 280 * s, 44 * s, 22 * s)
      ctx.fillStyle = "rgba(255,255,255,.72)"
      ctx.fill()
      ctx.fillStyle = "#111"
      ctx.font = "600 " + 14 * s + "px " + M.fontStack("Poppins")
      ctx.fillText(slide.body || "Do Not Disturb: On", 220 * s, 132 * s)
    }
    const head = drawMovedText(env, "headline", { x: 56 * s, y: slide.role === "cover" ? h * 0.58 : 120 * s, w: w - 112 * s, h: 180 * s }, Object.assign({}, slide.headlineStyle, { align: "left" }), "#111111", pink)
    if (slide.role !== "cover") {
      if (index % 2 === 0) {
        for (let i = 0; i < 6; i++) {
          const gx = 56 * s + (i % 3) * 320 * s
          const gy = head.y + head.h + 24 * s + Math.floor(i / 3) * 220 * s
          roundRect(ctx, gx, gy, 300 * s, 200 * s, 16 * s)
          ctx.fillStyle = i % 2 ? "#F9C6DD" : "#FFFFFF"
          ctx.fill()
        }
      } else {
        roundRect(ctx, w * 0.28, head.y + head.h + 20 * s, w * 0.44, h * 0.48, 36 * s)
        ctx.fillStyle = "#111"
        ctx.fill()
        roundRect(ctx, w * 0.31, head.y + head.h + 48 * s, w * 0.38, h * 0.4, 24 * s)
        ctx.fillStyle = "#fff"
        ctx.fill()
      }
      ctx.save()
      ctx.strokeStyle = pink
      ctx.setLineDash([8 * s, 6 * s])
      ctx.strokeRect(56 * s, head.y - 8 * s, Math.min(head.w, 420 * s), head.h + 8 * s)
      ctx.setLineDash([])
      ;[[56, head.y - 8], [56 + Math.min(head.w, 420 * s) / s, head.y - 8], [56, (head.y + head.h) / s], [56 + Math.min(head.w, 420 * s) / s, (head.y + head.h) / s]].forEach((pt) => {
        ctx.beginPath()
        ctx.arc(pt[0] * s, pt[1] * s, 6 * s, 0, Math.PI * 2)
        ctx.fillStyle = pink
        ctx.fill()
      })
      ctx.restore()
    }
    if (slide.body && slide.role !== "cover") drawMovedText(env, "body", { x: 56 * s, y: h - 90 * s, w: w - 112 * s, h: 50 * s }, slide.bodyStyle, "#333", pink)
  }

  function drawFeed(env) {
    const { ctx, w, h, s, slide } = env
    const index = slideIndexOf(env)
    paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0, scene: "bastidor" }, 0, { scene: "bastidor", silent: true })
    ctx.fillStyle = "rgba(43,33,24,.62)"
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "#fff"
    ctx.font = "700 " + 13 * s + "px " + M.fontStack("Inter")
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.fillText(slide.source || "CANVA GRATUITO", 40 * s, 42 * s)
    ctx.textAlign = "center"
    ctx.font = "italic 700 " + 16 * s + "px " + M.fontStack("Playfair Display")
    ctx.fillText("Feed autentico", w / 2, 42 * s)
    ctx.textAlign = "right"
    ctx.font = "700 " + 13 * s + "px " + M.fontStack("Inter")
    ctx.fillText(slide.role === "cover" ? slide.body || "POSTS VIRAIS" : String(index + 1).padStart(2, "0"), w - 40 * s, 42 * s)
    drawMovedText(env, "headline", { x: 56 * s, y: 120 * s, w: w - 112 * s, h: 150 * s }, Object.assign({}, slide.headlineStyle, { align: "left" }), "#F8EFA6", "#F8EFA6")
    ctx.strokeStyle = "#F8EFA6"
    ctx.lineWidth = 3 * s
    ctx.beginPath()
    ctx.moveTo(56 * s, 280 * s)
    ctx.lineTo(220 * s, 280 * s)
    ctx.stroke()
    if (slide.role === "cover") {
      ;[-0.12, 0, 0.12].forEach((rot, i) => {
        ctx.save()
        ctx.translate(w * (0.34 + i * 0.16), h * 0.58)
        ctx.rotate(rot)
        roundRect(ctx, -90 * s, -120 * s, 180 * s, 230 * s, 16 * s)
        ctx.fillStyle = "#F7F3EA"
        ctx.fill()
        ctx.restore()
      })
      roundRect(ctx, w / 2 - 150 * s, h - 120 * s, 300 * s, 48 * s, 24 * s)
      ctx.fillStyle = "rgba(0,0,0,.45)"
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ;["0.5", "1.4x", "2.5"].forEach((label, i) => ctx.fillText(label, w / 2 - 80 * s + i * 80 * s, h - 96 * s))
      return
    }
    roundRect(ctx, 70 * s, 340 * s, w - 140 * s, 520 * s, 18 * s)
    ctx.fillStyle = "#F7F3EA"
    ctx.fill()
    ctx.fillStyle = "#E7E1D6"
    ctx.fillRect(70 * s, 340 * s, w - 140 * s, 42 * s)
    ;["#FF5F57", "#FEBC2E", "#28C840"].forEach((color, i) => {
      ctx.beginPath()
      ctx.arc(98 * s + i * 22 * s, 361 * s, 6 * s, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    })
    drawMovedText(env, "body", { x: 100 * s, y: 420 * s, w: w - 200 * s, h: 160 * s }, slide.bodyStyle, "#2B2118", "#C265A8")
    const tag = slide.source || "+ Fotos com IA"
    ctx.font = "700 " + 16 * s + "px " + M.fontStack("Inter")
    const tw = ctx.measureText(tag).width + 28 * s
    roundRect(ctx, 100 * s, 640 * s, tw, 40 * s, 12 * s)
    ctx.strokeStyle = "#C265A8"
    ctx.setLineDash([6 * s, 4 * s])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = "#C265A8"
    ctx.textAlign = "left"
    ctx.fillText(tag, 114 * s, 666 * s)
    if (index === 2) {
      ctx.fillStyle = "#2B2118"
      ctx.font = "800 " + 28 * s + "px " + M.fontStack("Poppins")
      ctx.fillText("antes", 120 * s, 760 * s)
      ctx.fillText("depois", 420 * s, 760 * s)
      ctx.strokeStyle = "#C265A8"
      ctx.beginPath()
      ctx.moveTo(250 * s, 752 * s)
      ctx.lineTo(390 * s, 752 * s)
      ctx.stroke()
    }
  }

  function drawBordo(env) {
    const { ctx, w, h, s, slide, project } = env
    const index = slideIndexOf(env)
    const total = (project.slides || []).length || 8
    const bordo = "#7B1F2C"
    const cream = "#F2ECDD"
    const dark = slide.role !== "cover" && index % 2 === 0
    if (slide.role === "cover") {
      paintPhoto(env, { x: 0, y: 0, w: w, h: h, radius: 0, scene: "bastidor" }, 0, { scene: "bastidor", silent: true })
      ctx.fillStyle = "rgba(26,20,17,.28)"
      ctx.fillRect(0, 0, w, h)
      ctx.save()
      ctx.translate(48 * s, h * 0.46)
      ctx.rotate(-0.03)
      ctx.fillStyle = bordo
      ctx.fillRect(0, 0, w * 0.82, 78 * s)
      ctx.restore()
      drawMovedText(env, "headline", { x: 68 * s, y: h * 0.46, w: w * 0.76, h: 90 * s }, Object.assign({}, slide.headlineStyle, { align: "left", size: 36 }), "#FFFFFF", "#FFFFFF")
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 20 * s + "px " + M.fontStack("Poppins")
      ctx.textAlign = "right"
      ctx.fillText((slide.source || "desliza") + " ->", w - 48 * s, h - 48 * s)
      return
    }
    ctx.fillStyle = dark ? bordo : cream
    ctx.fillRect(0, 0, w, h)
    const ink = dark ? cream : "#1A1411"
    ctx.fillStyle = dark ? cream : bordo
    ctx.font = "700 " + 14 * s + "px " + M.fontStack("Poppins")
    ctx.textAlign = "left"
    ctx.fillText(((project.brand && project.brand.tag) || "PERFIL").toUpperCase(), 56 * s, 64 * s)
    ctx.fillRect(56 * s, 78 * s, 120 * s, 2 * s)
    drawMovedText(env, "headline", { x: 56 * s, y: 110 * s, w: w - 112 * s, h: 150 * s }, Object.assign({}, slide.headlineStyle, { align: "left" }), ink, dark ? "#FFFFFF" : bordo)
    if (slide.metric) {
      ctx.fillStyle = dark ? "rgba(242,236,221,.55)" : "#8a8178"
      ctx.font = "700 " + 28 * s + "px " + M.fontStack("Poppins")
      ctx.fillText(slide.source || "", 56 * s, 320 * s)
      const oldW = ctx.measureText(slide.source || "").width
      ctx.fillRect(56 * s, 312 * s, oldW, 2 * s)
      ctx.fillStyle = dark ? cream : bordo
      ctx.font = "800 " + 92 * s + "px " + M.fontStack("Poppins")
      ctx.fillText(slide.metric, 56 * s, 420 * s)
    }
    if (index === 2 || index === 5) {
      roundRect(ctx, 56 * s, 520 * s, w - 112 * s, 280 * s, 24 * s)
      ctx.fillStyle = "#1A1411"
      ctx.shadowColor = "rgba(0,0,0,.25)"
      ctx.shadowBlur = 24 * s
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 22 * s + "px " + M.fontStack("Poppins")
      ctx.fillText((project.brand && project.brand.handle) || "@seuhandle", 88 * s, 580 * s)
      ctx.font = "800 " + 48 * s + "px " + M.fontStack("Poppins")
      ctx.fillText(slide.metric || "34.000", 88 * s, 660 * s)
    }
    if (slide.body) drawMovedText(env, "body", { x: 56 * s, y: h - 180 * s, w: w - 112 * s, h: 70 * s }, slide.bodyStyle, ink, bordo)
    const gap = 8 * s
    const barW = (w - 112 * s - gap * (total - 1)) / total
    for (let i = 0; i < total; i++) {
      ctx.fillStyle = i <= index ? bordo : "rgba(26,20,17,.15)"
      if (dark) ctx.fillStyle = i <= index ? cream : "rgba(242,236,221,.25)"
      ctx.fillRect(56 * s + i * (barW + gap), h - 56 * s, barW, 8 * s)
    }
  }

  LAYOUTS["luxo-ambar"] = drawLuxo
  LAYOUTS["creator-rosa"] = drawCreator
  LAYOUTS["feed-moody"] = drawFeed
  LAYOUTS["bordo-creme"] = drawBordo

  M.paint = function paint(ctx, project, slide, w, h, opts) {
    const template = M.templateById(project.templateId)
    const pal = M.resolvePalette(project, slide, template)
    const env = {
      ctx,
      project,
      slide,
      w,
      h,
      s: w / 1080,
      short: h / w < 1.2,
      pal,
      template,
      img: opts && opts.img,
      imgB: opts && opts.imgB,
      avatar: opts && opts.avatar,
      opts: opts || {},
      regions: [],
    }
    ctx.save()
    ctx.textBaseline = "alphabetic"
    ctx.textAlign = "left"
    ctx.letterSpacing = "0px"
    ctx.filter = "none"
    ctx.globalAlpha = 1
    const layoutId = slide.layoutId || ""
    const inner = layoutId && layoutId !== "cover" ? INNER[layoutId] : null
    if (inner) inner(env)
    else {
      const draw = LAYOUTS[template.id] || LAYOUTS["dark-glow"]
      draw(env)
      if (!template.ownSequence) {
        const light = template.id === "editorial-card-claro"
        drawSources(env, light ? "rgba(17,17,17,.55)" : "rgba(255,255,255,.62)")
      }
    }
    drawNewsChrome(env)
    ctx.restore()
    return env.regions
  }

  M.paintCanvas = async function paintCanvas(canvas, project, slide, opts) {
    const ratio = M.RATIOS[project.ratio] || M.RATIOS["4:5"]
    const scale = (opts && opts.scale) || 1
    const dw = Math.max(1, Math.round(ratio.w * scale))
    const dh = Math.max(1, Math.round(ratio.h * scale))
    if (canvas.width !== dw) canvas.width = dw
    if (canvas.height !== dh) canvas.height = dh
    const ctx = canvas.getContext("2d")
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    const img = await M.loadImage(slide.media && slide.media.src)
    const imgB = await M.loadImage(slide.mediaB && slide.mediaB.src)
    const avatar = await M.loadImage(project.brand && project.brand.avatar)
    const regions = M.paint(ctx, project, slide, ratio.w, ratio.h, Object.assign({}, opts, { img: img, imgB: imgB, avatar: avatar }))
    return { regions, w: ratio.w, h: ratio.h }
  }
})(window)
